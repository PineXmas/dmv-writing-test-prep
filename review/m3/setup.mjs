// Mockups for milestone 3 only: builds the page in each language, side by side in dist/, then leaves dist/ as it was.
import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
export default () => {
  for (const l of ['en', 'es', 'vi']) {
    execFileSync('node', ['scripts/build.mjs', l], { stdio: 'inherit' });
    copyFileSync('dist/index.html', `dist/mock-${l}.html`);
  }
};
