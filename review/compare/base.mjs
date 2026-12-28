// The comparison's fixed side: version 1.27.3, built from its own commit into .compare/1.27.3/dist.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const COMMIT = 'b7157334c8b2ec51584dc851ac371b37d8a3d07e'; // Release 1.27.3
const dir = join(root, '.compare/1.27.3');
export const BASE = join(dir, 'dist'), RELEASED = join(dir, 'released'); // RELEASED keeps its own version number

export function buildBase() {
  const git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 28 });
  try { git('cat-file', '-e', `${COMMIT}^{commit}`); } catch { git('fetch', '-q', '--depth=1', 'origin', COMMIT); }
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  execFileSync('tar', ['-x', '-C', dir], { input: git('archive', COMMIT, 'package.json', 'src', 'scripts', 'data/question-bank.json', 'docs/og.png') });
  const build = () => execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: dir });
  build(); cpSync(BASE, RELEASED, { recursive: true });
  // The version number is the one difference we expect, so both sides get today's.
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  pkg.version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg));
  build();
}
if (process.argv[1] === fileURLToPath(import.meta.url) || !existsSync(BASE)) buildBase();
