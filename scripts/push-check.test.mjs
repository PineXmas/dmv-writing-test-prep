// Proves the push check with real pushes: to a throwaway repository on this computer, beside a stand-in for GitHub's
// list of checks.
import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'push-check-')),
  here = join(dir, 'here'),
  remote = join(dir, 'owner', 'repo.git');
const checks = {}; // commit: its `check` runs, oldest first; a number is an error from GitHub
const asked = [];
const server = createServer((req, res) => {
  asked.push(req.url);
  const commit = req.url.match(/^\/repos\/owner\/repo\/commits\/(\w+)\/check-runs\?/)?.[1],
    runs = checks[commit] ?? [];
  if (!commit || !Array.isArray(runs)) {
    res.writeHead(runs || 404);
    return res.end();
  }
  res.end(
    JSON.stringify({
      check_runs: runs.map((r, i) => ({
        id: i + 1,
        name: 'check',
        head_sha: commit,
        status: 'completed',
        conclusion: 'success',
        app: { slug: 'github-actions' },
        ...r,
      })),
    }),
  );
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const env = {
  ...process.env,
  PUSH_CHECK_API: `http://127.0.0.1:${server.address().port}`,
  NO_PROXY: '127.0.0.1',
  no_proxy: '127.0.0.1',
  GIT_CONFIG_GLOBAL: join(dir, 'none'),
  GIT_CONFIG_NOSYSTEM: '1',
};
for (const k of Object.keys(env)) if (/^GIT_(DIR|WORK_TREE|INDEX_FILE|PREFIX)$/.test(k)) delete env[k];
const git = (...args) =>
  new Promise((yes, no) =>
    execFile('git', args, { cwd: here, env }, (e, out, err) => (e ? no(new Error(err)) : yes(out.trim()))),
  );
let n = 0;
const commit = async () => {
  await git('-c', 'user.name=t', '-c', 'user.email=t@example.com', 'commit', '-q', '--allow-empty', '-m', `c${++n}`);
  return git('rev-parse', 'HEAD');
};

const bad = [];
const refused = async (what, says, ...args) => {
  const was = await git('ls-remote', remote);
  try {
    await git('push', remote, ...args);
    bad.push(`${what}: went through`);
  } catch (e) {
    if (!e.message.includes(`Push to main refused: ${says}`)) bad.push(`${what}: ${e.message}`);
  }
  if ((await git('ls-remote', remote)) !== was) bad.push(`${what}: changed the remote`);
};
const passes = async (what, ...args) => {
  try {
    await git('push', remote, ...args);
  } catch (e) {
    bad.push(`${what}: ${e.message}`);
  }
};

try {
  mkdirSync(here);
  mkdirSync(remote, { recursive: true });
  for (const f of ['.githooks', 'scripts/push-check.mjs']) cpSync(f, join(here, f), { recursive: true });
  await git('init', '-q', '-b', 'work');
  await git('init', '-q', '--bare', remote);
  const first = await commit();
  await git('push', remote, 'HEAD:main');
  await git('config', 'core.hooksPath', '.githooks');

  const next = await commit();
  await refused('no check yet', 'this commit has no check', 'HEAD:main');
  await passes('another branch, unchecked', 'HEAD:work');
  if (asked.length !== 1) bad.push(`a push to another branch asked GitHub: ${asked}`);
  checks[next] = [{ app: { slug: 'someone-else' } }, { name: 'compare' }];
  await refused('a check by someone else', 'this commit has no check', 'HEAD:main');
  checks[next] = [{ status: 'in_progress', conclusion: null }];
  await refused('still running', "this commit's check is still running", 'HEAD:main');
  checks[next] = [{}, { conclusion: 'failure' }];
  await refused('green, then red', 'this commit\'s check ended with "failure"', 'HEAD:main');
  checks[next] = 500;
  await refused('GitHub down', "GitHub didn't say", 'HEAD:main');
  checks[next] = [{ conclusion: 'failure' }, {}];
  await refused('main beside another branch', 'this commit has no check', 'HEAD:work', `${await commit()}:main`);
  await refused('deleting main', 'this would delete main', ':main');
  await passes('checked', `${next}:main`);

  await git('checkout', '-q', '-b', 'aside', first);
  checks[await commit()] = [{}];
  await refused(
    'checked and forced, but without what main has now',
    "main has commits that yours doesn't",
    '--force',
    'HEAD:main',
  );
} finally {
  server.close();
  rmSync(dir, { recursive: true, force: true });
}

if (bad.length) {
  console.error('push check: ' + bad.join('\npush check: '));
  process.exit(1);
}
console.log('push check OK: a commit goes to main only with its own green check and all of main in it');
