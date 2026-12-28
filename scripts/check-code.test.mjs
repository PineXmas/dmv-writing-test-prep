// Proves the code check catches each kind of mistake (no browser, no AI).
import { checkCode, readSources } from './check-code.mjs';

const cases = [
  [
    'a label written in the code',
    ({ files }) => {
      files['js/main.js'] += "\nalert('Đúng');";
    },
    'Vietnamese in the code',
  ],
  [
    'a label written in the page',
    ({ files }) => {
      files['index.html'] += '<p>Đúng</p>';
    },
    'Vietnamese in the code',
  ],
  [
    'a text that does not exist',
    ({ files }) => {
      files['js/main.js'] += "\nt(ok ? 'test.nxet' : 'test.next');";
    },
    'no text "test.nxet"',
  ],
  [
    'a text in the page that does not exist',
    ({ files }) => {
      files['index.html'] += '{{home.gone}}';
    },
    'no text "home.gone"',
  ],
  [
    'a group of texts that does not exist',
    ({ files }) => {
      files['js/main.js'] += '\nt(`art.wrods.${k}`);';
    },
    'no texts "art.wrods.…"',
  ],
  [
    'a text nothing uses',
    ({ ui }) => {
      ui.home.extra = 'x';
    },
    '"home.extra" is not used',
  ],
  [
    'a file that uses a later layer',
    ({ files }) => {
      files['js/nav.js'] += "\nimport { homePage } from './pages/home.js'; homePage.open();";
    },
    'js/pages/home.js, which is in a later layer',
  ],
  [
    'logic that touches the screen',
    ({ files }) => {
      files['js/session.js'] += '\ndocument.title = 1;';
    },
    'must not touch the screen',
  ],
  [
    'a file outside the layers',
    ({ files }) => {
      files['js/extra.js'] = 'export const x = 1;';
    },
    'not in a layer',
  ],
];
let failed = 0;
for (const [name, breakIt, want] of cases) {
  const s = readSources();
  breakIt(s);
  const got = checkCode(s.files, s.ui);
  if (got.length === 1 && got[0].includes(want)) console.log(`✓ code check catches: ${name}`);
  else {
    console.error(`✘ ${name}: expected only "${want}", got\n${got.join('\n')}`);
    failed++;
  }
}
{
  const s = readSources();
  s.files['js/main.js'] += '\n// Đúng là một ghi chú\n';
  if (checkCode(s.files, s.ui).length) {
    console.error('✘ a comment may hold Vietnamese');
    failed++;
  }
}
if (failed) process.exit(1);
