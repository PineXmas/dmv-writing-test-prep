// Proves that the build puts texts in safely and stops when one is missing (no browser, no AI).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGUAGES } from './lib/bank.mjs';
import { fill } from './lib/fill.mjs';

const ui = { a: { odd: 'R&D <b> "x" `y` ${z \\', n: 'Câu {i}', empty: ' ' } };
const at = src => fill(src, { ui, values: { lang: 'vi' } });
const stops = (src, what) => assert.throws(() => at(src), new RegExp(what));

assert.equal(at('<p title="{{a.odd}}">{{lang}}'), '<p title="R&amp;D &lt;b> &quot;x&quot; `y` ${z \\">vi');
assert.equal(JSON.parse(at('{{json:a.odd}}')), ui.a.odd);
assert.ok(!at('{{json:a.odd}}').includes('<'));
assert.equal(at('{{a.n|i=<b>5</b>}}'), 'Câu <b>5</b>');
stops('{{a.gone}}', 'no text for "a.gone"');
stops('{{a.empty}}', 'no text for "a.empty"');
stops('{{a.n}}', 'has the places i');
stops('{{a.odd|i=5}}', 'fills i');
stops('{{gone}}', 'no value for');
stops('{{a.odd }}', 'not filled');

// No language goes live untested: the browser tests on GitHub run once for every one there is.
const ci = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
assert.deepEqual(/^\s+lang: \[(.*)\]$/m.exec(ci)[1].split(', '), Object.keys(LANGUAGES));
console.log('✓ build: labels are escaped, a missing one stops it, and every language is in the automatic run');
