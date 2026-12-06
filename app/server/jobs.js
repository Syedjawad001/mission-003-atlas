// Background AI jobs (insights, creative direction).
// The request returns 202 with a job id at once; the work continues after the response. On Vercel, waitUntil keeps
// the function alive for it (up to the plan's 300 s limit), and a deadline below that limit records a clear failure.
// A job's status only ever changes from 'running': whichever of "result saved", "failed" or "timed out" happens
// first wins, atomically, so a result that arrives after a timeout is discarded and can't overwrite the failure.
import { waitUntil } from '@vercel/functions';
import { one, run, tx, id, now } from './db.js';
import { config } from './config.js';
import { expireStaleJobs, STALE_JOB_ERROR } from './projects.js';

export const TIMEOUT_ERROR = STALE_JOB_ERROR; // "This took too long. Please try again."
export class JobTimeout extends Error { constructor() { super(TIMEOUT_ERROR); } }
export class LateResult extends Error { constructor() { super('The job already ended; this result was discarded.'); } }

const settle = (jid, status, error) => run("UPDATE jobs SET status = ?, error = ?, finished_at = ? WHERE id = ? AND status = 'running'", status, error, now(), jid);

/**
 * Marks the job done, only if it is still running. Call it inside the same transaction that saves the result:
 * if the job already failed or timed out, it throws LateResult and the transaction (and the result) is rolled back.
 */
export async function claimJob(jid) {
  const r = await run("UPDATE jobs SET status = 'done', finished_at = ? WHERE id = ? AND status = 'running'", now(), jid);
  if (!r.changes) throw new LateResult();
}

/** Starts a job unless one of the same kind is already running for the project. Returns { busy } or { jid, done }. */
export async function startJob(projectId, kind, work, { deadlineMs = config.jobDeadlineMs } = {}) {
  await expireStaleJobs('project_id = ? AND kind = ?', projectId, kind);
  const jid = id('j_');
  const created = await tx(async () => {
    if (await one("SELECT 1 FROM jobs WHERE project_id = ? AND kind = ? AND status = 'running'", projectId, kind)) return false;
    await run('INSERT INTO jobs (id, project_id, kind, status, created_at) VALUES (?,?,?,?,?)', jid, projectId, kind, 'running', now());
    return true;
  });
  if (!created) return { busy: true };

  let timer;
  const deadline = new Promise((_, reject) => { timer = setTimeout(() => reject(new JobTimeout()), deadlineMs); });
  const done = Promise.race([Promise.resolve().then(() => work(jid)), deadline])
    .then(() => settle(jid, 'done', null)) // no-op when work() already claimed the job
    .catch((e) => {
      if (e instanceof LateResult) return;
      console.error(`[job ${kind}]`, e.message);
      return settle(jid, 'failed', e instanceof JobTimeout ? TIMEOUT_ERROR : (e.message || 'Something went wrong.'));
    })
    .catch((e) => console.error(`[job ${kind}] could not record the outcome:`, e.message))
    .finally(() => clearTimeout(timer));
  if (config.vercel) waitUntil(done);
  return { jid, done };
}
