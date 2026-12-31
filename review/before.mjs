// TEMPORARY: builds 1.34.1 into .compare/live/dist.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
export default () => {
  const root = resolve('.'), dir = join(root, '.compare/live'), git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 28 }), c = '6a2b5c2';
  const full = git('ls-remote', 'origin', 'refs/heads/main').toString().slice(0, 40); if (!full.startsWith(c)) throw new Error('main moved: ' + full);
  git('fetch', '-q', '--depth=1', 'origin', full); mkdirSync(dir, { recursive: true });
  execFileSync('tar', ['-x', '-C', dir], { input: git('archive', full, 'package.json', 'src', 'scripts', 'data') }); execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: dir });
};
