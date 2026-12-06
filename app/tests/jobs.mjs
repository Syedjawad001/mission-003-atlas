// Background job safeguards (insights / creative direction), on the active database driver.
// - a job that finishes in time is recorded as done, with its result
// - a job that runs past its deadline is recorded as failed, and its late result can never overwrite that
// - errors are recorded with their message; a second start while one is running is refused
// - a job left "running" by an ended function is expired when read, without touching finished jobs
// Run: node tests/jobs.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-jobs-'));
Object.assign(process.env, { ATLAS_DATA_DIR: dataDir, ATLAS_IMAGE_PROVIDER: 'fixture', ANTHROPIC_API_KEY: '' });
const results = [];
const ok = (name, cond, extra = '') => { results.push(!!cond); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const db = await import('../server/db.js');
const { startJob, claimJob, TIMEOUT_ERROR } = await import('../server/jobs.js');
const { projectState } = await import('../server/projects.js');
const { config } = await import('../server/config.js');
const driver = await db.driverName();

// What the app does when an AI result arrives (server/app.js saveOutput): claim the job and save, atomically.
const save = (jid, pid, label) => db.tx(async () => {
  await claimJob(jid);
  await db.run("INSERT INTO ai_outputs (id, project_id, kind, status, snapshot, body, engine, created_at) VALUES (?,?,'insights','draft','{}',?,'offline',?)", db.id('o_'), pid, JSON.stringify({ label }), Date.now());
});
const job = (jid) => db.one('SELECT * FROM jobs WHERE id = ?', jid);
const outputs = (pid) => db.all('SELECT body FROM ai_outputs WHERE project_id = ?', pid);

try {
  await db.run("INSERT INTO users (id, email, name, password_hash, created_at) VALUES ('u_1', 'j@example.com', 'J', 'x', 0)");
  for (const p of ['p_ok', 'p_late', 'p_err', 'p_stale', 'p_race']) await db.run("INSERT INTO projects (id, user_id, title, created_at, updated_at) VALUES (?, 'u_1', 'T', 0, 0)", p);

  // 1. Finishes in time.
  let j = await startJob('p_ok', 'insights', async (jid) => { await sleep(30); await save(jid, 'p_ok', 'on time'); }, { deadlineMs: 1000 });
  ok(`[${driver}] a job starts as running`, (await job(j.jid)).status === 'running');
  const busy = await startJob('p_ok', 'insights', async () => {}, { deadlineMs: 1000 });
  ok(`[${driver}] a second start while running is refused`, busy.busy === true);
  await j.done;
  let row = await job(j.jid);
  ok(`[${driver}] a job that finishes in time is done, with its result`, row.status === 'done' && row.finished_at && (await outputs('p_ok')).length === 1);

  // 2. Runs past the deadline; its result arrives later.
  let lateSaveError = null;
  j = await startJob('p_late', 'insights', async (jid) => { await sleep(300); try { await save(jid, 'p_late', 'late'); } catch (e) { lateSaveError = e; throw e; } }, { deadlineMs: 100 });
  await j.done;
  row = await job(j.jid);
  ok(`[${driver}] a job past its deadline is failed with a clear message`, row.status === 'failed' && row.error === TIMEOUT_ERROR, row.error);
  await sleep(350); // let the slow work finish and try to save
  row = await job(j.jid);
  ok(`[${driver}] the late result does not overwrite the failure`, row.status === 'failed' && row.error === TIMEOUT_ERROR);
  ok(`[${driver}] the late result is discarded, not saved`, (await outputs('p_late')).length === 0 && lateSaveError?.constructor?.name === 'LateResult');
  const again = await startJob('p_late', 'insights', async (jid) => save(jid, 'p_late', 'retry'), { deadlineMs: 1000 });
  await again.done;
  ok(`[${driver}] trying again after a timeout works`, (await job(again.jid)).status === 'done' && (await outputs('p_late')).length === 1);

  // 3. Fails with an error.
  j = await startJob('p_err', 'direction', async () => { throw new Error('The AI service is busy. Please try again.'); }, { deadlineMs: 1000 });
  await j.done;
  row = await job(j.jid);
  ok(`[${driver}] an error is recorded with its message`, row.status === 'failed' && row.error === 'The AI service is busy. Please try again.');

  // 4. Deadline and save at almost the same moment: exactly one outcome wins.
  j = await startJob('p_race', 'insights', async (jid) => { await sleep(60); await save(jid, 'p_race', 'race'); }, { deadlineMs: 60 });
  await j.done; await sleep(100);
  row = await job(j.jid); const outs = (await outputs('p_race')).length;
  ok(`[${driver}] a near-simultaneous timeout and save never leave a failed job with a result`, (row.status === 'done' && outs === 1) || (row.status === 'failed' && outs === 0), `${row.status}, ${outs} output(s)`);

  // 5. A job left "running" when its function ended (older than the deadline + margin).
  const old = Date.now() - config.jobDeadlineMs - 60e3;
  await db.run("INSERT INTO jobs (id, project_id, kind, status, created_at) VALUES ('j_stale', 'p_stale', 'insights', 'running', ?)", old);
  await db.run("INSERT INTO jobs (id, project_id, kind, status, created_at, finished_at) VALUES ('j_doneold', 'p_stale', 'direction', 'done', ?, ?)", old, old + 1000);
  await db.run("INSERT INTO jobs (id, project_id, kind, status, created_at) VALUES ('j_fresh', 'p_stale', 'direction', 'running', ?)", Date.now());
  const state = await projectState(await db.one("SELECT * FROM projects WHERE id = 'p_stale'"));
  const shown = state.jobs.find(x => x.id === 'j_stale');
  ok(`[${driver}] an interrupted job is shown as failed so it can be retried`, shown?.status === 'failed' && shown.error === TIMEOUT_ERROR);
  ok(`[${driver}] the interruption is recorded once in the database`, (await job('j_stale')).status === 'failed' && (await job('j_stale')).finished_at > old);
  ok(`[${driver}] finished and recent running jobs are untouched`, (await job('j_doneold')).status === 'done' && (await job('j_fresh')).status === 'running');
  await db.run("UPDATE jobs SET status = 'running', error = NULL, finished_at = NULL WHERE id = 'j_stale'");
  j = await startJob('p_stale', 'insights', async (jid) => save(jid, 'p_stale', 'new'), { deadlineMs: 1000 });
  ok(`[${driver}] an interrupted job doesn't block a new one`, !j.busy && (await job('j_stale')).status === 'failed');
  await j.done;

} catch (e) { ok('unexpected error: ' + e.stack, false); }
finally { await db.close().catch(() => {}); fs.rmSync(dataDir, { recursive: true, force: true }); }

const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed`);
process.exit(passed === results.length ? 0 : 1);
