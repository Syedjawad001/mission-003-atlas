// Project state assembly, staleness and reference helpers.
import fs from 'node:fs';
import { one, all, run, json } from './db.js';
import { config } from './config.js';
import { licenseLabel, commercialOk, providerName, cachedThumbFile, thumbnail } from './provider.js';
import { storage } from './storage.js';

export function refView(r, extra = {}) {
  const isUp = r.source === 'upload';
  return {
    id: r.id, source: r.source, provider: r.provider, providerName: isUp ? null : providerName(r.provider),
    providerId: r.provider_id, title: r.title || (isUp ? r.original_name : 'Untitled'), creator: r.creator, creatorUrl: r.creator_url,
    license: r.license, licenseLabel: licenseLabel(r.license, r.license_version), licenseUrl: r.license_url, commercial: commercialOk(r.license),
    landingUrl: r.landing_url, imageUrl: isUp ? `/api/refs/${r.id}/file` : r.image_url, width: r.width, height: r.height,
    thumb: isUp ? `/api/refs/${r.id}/thumb` : `/api/provider/thumb/${encodeURIComponent(r.provider_id)}`,
    colors: json(r.colors, []), tags: json(r.tags, []), creditNote: r.credit_note || '', available: !!r.available,
    usageMissing: !isUp && !r.license, originalName: r.original_name, createdAt: r.created_at, ...extra,
  };
}

// Path of an image file the server can read (for the AI engine): the small thumbnail when there is one.
// Provider images come from the thumbnail cache (fetched if this server instance doesn't have them yet);
// uploads come from storage (on Vercel, a /tmp copy of the private blob).
export async function refThumbPath(r) {
  if (r.source === 'upload') {
    const s = storage();
    const t = r.thumb_name && await s.localPath('thumbs', r.thumb_name).catch(() => null);
    if (t) return { thumbPath: t, thumbType: 'image/jpeg' };
    const o = r.file_name && await s.localPath('uploads', r.file_name).catch(() => null);
    return { thumbPath: o || null, thumbType: r.mime };
  }
  if (r.available) await thumbnail(r.provider_id).catch(() => {});
  const f = cachedThumbFile(r.provider, r.provider_id);
  return { thumbPath: f, thumbType: fs.existsSync(f + '.type') ? fs.readFileSync(f + '.type', 'utf8') : 'image/jpeg' };
}

export const projectRefs = (pid) => all(`SELECT r.*, pr.id AS pr_id, pr.note AS pr_note, pr.created_at AS pr_created, bi.section_id, bi.position AS bi_pos, bi.caption
  FROM project_refs pr JOIN refs r ON r.id = pr.ref_id LEFT JOIN board_items bi ON bi.project_ref_id = pr.id
  WHERE pr.project_id = ? ORDER BY pr.created_at DESC`, pid);

export const usable = (rows) => rows.filter(r => r.available);

export function snapshotOf(project, rows) {
  return { briefRev: project.brief_rev, refIds: rows.map(r => r.id).sort(), gone: rows.filter(r => !r.available).map(r => r.id).sort() };
}
export function staleReasons(project, rows, snap) {
  if (!snap) return [];
  const cur = new Set(rows.map(r => r.id)), was = new Set(snap.refIds);
  const reasons = [];
  if (project.brief_rev !== snap.briefRev) reasons.push('Your brief changed');
  const added = [...cur].filter(x => !was.has(x)).length, removed = [...was].filter(x => !cur.has(x)).length;
  if (added) reasons.push(`You've added ${added} reference${added === 1 ? '' : 's'} since this was made`);
  if (removed) reasons.push(`${removed} reference${removed === 1 ? '' : 's'} used here ${removed === 1 ? 'was' : 'were'} removed`);
  const gone = rows.filter(r => !r.available && was.has(r.id) && !snap.gone.includes(r.id)).length;
  if (gone) reasons.push(`${gone} source image${gone === 1 ? ' is' : 's are'} no longer available`);
  return reasons;
}

async function outputs(pid, kind, project, rows) {
  const list = await all('SELECT * FROM ai_outputs WHERE project_id = ? AND kind = ? ORDER BY created_at DESC', pid, kind);
  const pick = (st) => {
    const o = list.find(x => x.status === st); if (!o) return null;
    const snap = json(o.snapshot, null);
    return { id: o.id, status: o.status, engine: o.engine, createdAt: o.created_at, acceptedAt: o.accepted_at, sourceId: o.source_id, body: json(o.body, {}), snapshot: snap, stale: staleReasons(project, rows, snap) };
  };
  return { current: pick('current'), draft: pick('draft'), previous: pick('previous') };
}

// A running job older than the job deadline (plus a margin) was interrupted: its function ended without
// recording a result. It is shown as failed so the person can try again.
export const STALE_JOB_ERROR = 'This took too long. Please try again.';
export const staleCutoff = () => Date.now() - config.jobDeadlineMs - 30e3;
const isStale = (j) => j.status === 'running' && j.created_at <= staleCutoff();
/** Records interrupted jobs as failed (only if they are still 'running', so a finished result is never overwritten). */
export async function expireStaleJobs(where, ...args) {
  await run(`UPDATE jobs SET status = 'failed', error = ?, finished_at = ? WHERE status = 'running' AND created_at <= ? AND ${where}`, STALE_JOB_ERROR, Date.now(), staleCutoff(), ...args);
}

export async function projectState(project) {
  const rows = await projectRefs(project.id);
  const sections = await all('SELECT * FROM sections WHERE project_id = ? ORDER BY position', project.id);
  const refs = rows.map(r => refView(r, { note: r.pr_note, addedAt: r.pr_created, sectionId: r.section_id || null, position: r.bi_pos, caption: r.caption || '' }));
  const board = sections.map(s => ({ id: s.id, name: s.name, note: s.note, items: refs.filter(r => r.sectionId === s.id).sort((a, b) => a.position - b.position).map(r => r.id) }));
  const insights = await outputs(project.id, 'insights', project, rows);
  const direction = await outputs(project.id, 'direction', project, rows);
  if (direction.current && insights.current && direction.current.sourceId && direction.current.sourceId !== insights.current.id) direction.current.insightsChanged = true;
  const jobSql = "SELECT id, kind, status, error, created_at FROM jobs WHERE project_id = ? AND (status = 'running' OR finished_at > ?) ORDER BY created_at DESC";
  let jobs = await all(jobSql, project.id, Date.now() - 60e3);
  if (jobs.some(isStale)) { await expireStaleJobs('project_id = ?', project.id); jobs = await all(jobSql, project.id, Date.now() - 60e3); }
  return {
    project: { id: project.id, title: project.title, brief: json(project.brief, {}), briefRev: project.brief_rev, suggestions: json(project.suggestions, null), createdAt: project.created_at, updatedAt: project.updated_at },
    refs, board, insights, direction, jobs,
    counts: { total: rows.length, usable: usable(rows).length, uploaded: rows.filter(r => r.source === 'upload').length, provider: rows.filter(r => r.source === 'provider').length, onBoard: refs.filter(r => r.sectionId).length, threshold: config.threshold },
  };
}

export async function touch(pid) { await run('UPDATE projects SET updated_at = ? WHERE id = ?', Date.now(), pid); }
export const ownProject = (user, pid) => one('SELECT * FROM projects WHERE id = ? AND user_id = ?', pid, user.id);
