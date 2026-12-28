// Git runs this before every push (.githooks/pre-push). A push to main goes through only when that exact commit has
// passed the `check` job on GitHub and holds everything that main has now, as the merge block will ask. When it can't
// find out, it refuses.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const API = process.env.PUSH_CHECK_API || 'https://api.github.com'; // the test has its own
const repo = process.argv[3]
  .replace(/\.git\/?$/, '')
  .split(/[/:]/)
  .slice(-2)
  .join('/'); // from the address that git pushes to
const run = (tool, ...args) => execFileSync(tool, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

// What is wrong with putting this commit on main, and what to do; or nothing.
const problem = (commit, main) => {
  if (/^0+$/.test(commit)) return 'this would delete main.';
  try {
    run('git', 'merge-base', '--is-ancestor', main, commit);
  } catch {
    return "main has commits that yours doesn't. Run `git fetch origin main`, merge origin/main into your branch, push the branch and wait for its check.";
  }
  let check;
  try {
    const runs = JSON.parse(
      run(
        'curl',
        '-sSf',
        '--max-time',
        '20',
        `${API}/repos/${repo}/commits/${commit}/check-runs?check_name=check&per_page=100`,
      ),
    ).check_runs;
    check = runs
      .filter(r => r.name === 'check' && r.head_sha === commit && r.app.slug === 'github-actions')
      .sort((a, b) => b.id - a.id)[0];
  } catch {
    return "GitHub didn't say whether this commit passed its check. Push it to a claude/... branch if you haven't, or try again in a minute.";
  }
  if (!check) return 'this commit has no check. Push it to a claude/... branch and wait until `check` is green.';
  if (check.status !== 'completed') return "this commit's check is still running. Wait until it is green.";
  if (check.conclusion !== 'success')
    return `this commit's check ended with "${check.conclusion}". Fix it on a claude/... branch and wait until \`check\` is green.`;
};

// Git gives one line per branch: its name here, the commit, its name on GitHub, the commit there now.
for (const line of readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
  const [, commit, branch, there] = line.split(' ');
  const bad = branch === 'refs/heads/main' && problem(commit, there);
  if (bad) {
    console.error(`Push to main refused: ${bad}`);
    process.exit(1);
  }
}
