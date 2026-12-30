// The comparison's fixed side: the release named in WAS, built from its own commit into .compare/<version>/dist. And the
// releases that people may still have on their phone, for the update test. Before the next big change: name the last one here.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const COMMITS = { '1.28.2': 'ac9d657d6ed75f4c2b998e5ef5d1b8e887d0f32d', '1.29.0': 'c428fe2a3c3b0da08da23dca2fad72c0be956720', '1.30.1': '7467b38256357d45709f3f9054bc7fb301305ca1', '1.31.0': '06f0b34f67a843b442d73d5580f007b30d9ab426' };
export const WAS = '1.31.0';
const folder = version => join(root, '.compare', version);
export const BASE = join(folder(WAS), 'dist');
export const RELEASED = Object.fromEntries(Object.keys(COMMITS).map(v => [v, join(folder(v), 'released')])); // with their own version number

export function buildBase() {
  const git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 28 });
  for (const [version, commit] of Object.entries(COMMITS)) {
    const dir = folder(version), build = () => execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: dir });
    try { git('cat-file', '-e', `${commit}^{commit}`); } catch { git('fetch', '-q', '--depth=1', 'origin', commit); }
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    execFileSync('tar', ['-x', '-C', dir], { input: git('archive', commit, 'package.json', 'src', 'scripts', 'data/bank.json', 'data/locales') });
    build(); cpSync(join(dir, 'dist'), RELEASED[version], { recursive: true });
    // The version number is the one difference we expect, so both sides of the comparison get today's.
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    pkg.version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
    writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg));
    build();
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url) || !existsSync(BASE)) buildBase();
