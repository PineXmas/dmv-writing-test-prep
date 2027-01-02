// Proves the code check catches each kind of mistake (no browser, no AI).
import { checkCode, onlyChosenTheme, readSources, readUis, writtenTwice } from './check-code.mjs';

const cases = [
  [
    'a label written in the code',
    ({ files }) => {
      files['js/main.js'] += "\nalert('Đúng');";
    },
    'words in the code',
  ],
  [
    'a label written in the page',
    ({ files }) => {
      files['index.html'] += '<p>Đúng</p>';
    },
    'words in the code',
  ],
  [
    'an English word set as a text',
    ({ files }) => {
      files['js/main.js'] += "\ndocument.title = 'Stop';";
    },
    'words in the code',
  ],
  [
    'a small English word set as a text',
    ({ files }) => {
      files['js/main.js'] += "\ndocument.body.append('stop');";
    },
    'words in the code',
  ],
  [
    'an English word given to a piece of the page',
    ({ files }) => {
      files['js/pages/stats.js'] += "\nel('p', 'mute', 'none yet');";
    },
    'words in the code',
  ],
  [
    'an English word beside a number',
    ({ files }) => {
      files['js/main.js'] += '\nconst label = n => `Question ${n}`;';
    },
    'words in the code',
  ],
  [
    'an English word in HTML inside the code',
    ({ files }) => {
      files['js/pages/result.js'] += '\nconst html = \'<text x="5">of</text>\';';
    },
    'words in the code',
  ],
  [
    'a Spanish word in the code',
    ({ files }) => {
      files['js/main.js'] += "\nconst word = 'señal';";
    },
    'words in the code',
  ],
  [
    'an English word in the page',
    ({ files }) => {
      files['index.html'] += '<p>start the test</p>';
    },
    'words in the code',
  ],
  [
    'an English label for screen readers',
    ({ files }) => {
      files['index.html'] += '<button aria-label="close"></button>';
    },
    'words in the code',
  ],
  [
    'an English word in the slow screen',
    ({ files }) => {
      files['static/slow.html'] += '<b>wait</b>';
    },
    'words in the code',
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
    'a text the build asks for that does not exist',
    s => {
      s.build += "\nlabel(ui, 'head.gone');";
    },
    'there is no text "head.gone"',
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
  const got = checkCode(s.files, s.ui, s.build);
  if (got.length === 1 && got[0].includes(want)) console.log(`✓ code check catches: ${name}`);
  else {
    console.error(`✘ ${name}: expected only "${want}", got\n${got.join('\n')}`);
    failed++;
  }
}
{
  const s = readSources();
  s.files['js/main.js'] += '\n// Đúng là một ghi chú\n';
  if (checkCode(s.files, s.ui, s.build).length) {
    console.error('✘ a comment may hold Vietnamese');
    failed++;
  }
}
{
  const uis = readUis();
  uis.forEach(ui => (ui.exam.go = `${ui.common.start} ›`));
  const got = writtenTwice(uis);
  if (got.length === 1 && got[0].includes('"exam.go" says the same as "common.start"'))
    console.log('✓ code check catches: a label written twice');
  else {
    console.error(`✘ a label written twice: got\n${got.join('\n')}`);
    failed++;
  }
  // the same in one language only, such as Đóng for Cancel and Close, is fine
  const some = readUis();
  some[0].exam.go = some[0].common.start;
  some[1].exam.go = some[2].exam.go = 'Go';
  if (writtenTwice(some).length) {
    console.error('✘ two labels may read the same in one language');
    failed++;
  }
}
{
  const { css } = readSources(),
    got = onlyChosenTheme(`${css}\n[data-theme=dark] .box{color:red}`);
  if (got.length === 1 && got[0].includes('[data-theme=dark] .box{color:red}'))
    console.log('✓ code check catches: a dark colour that "Theo máy" never gets');
  else {
    console.error(`✘ a dark colour only for the chosen theme: got\n${got.join('\n')}`);
    failed++;
  }
}
if (failed) process.exit(1);
