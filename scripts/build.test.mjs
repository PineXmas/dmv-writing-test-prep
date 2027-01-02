// Proves that the build puts texts in safely and stops when one is missing (no browser, no AI).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { liveLanguages } from './lib/bank.mjs';
import { fill } from './lib/fill.mjs';

const ui = { a: { odd: 'R&D <b> "x" `y` ${z \\', n: 'Câu {i}', two: '{n} câu, {i} đúng', empty: ' ' } };
const at = src => fill(src, { ui, values: { lang: 'vi' } });
const stops = (src, what) => assert.throws(() => at(src), new RegExp(what));

assert.equal(at('<p title="{{a.odd}}">{{lang}}'), '<p title="R&amp;D &lt;b> &quot;x&quot; `y` ${z \\">vi');
assert.equal(JSON.parse(at('{{json:a.odd}}')), ui.a.odd);
assert.ok(!at('{{json:a.odd}}').includes('<'));
assert.equal(at('{{a.n|i=<b>5</b>}}'), 'Câu <b>5</b>');
assert.equal(at('{{a.two|i=3|n=5}}'), '5 câu, 3 đúng');
stops('{{a.two|i=3}}', 'has the places i,n, the page fills i');
stops('{{a.gone}}', 'no text for "a.gone"');
stops('{{a.empty}}', 'no text for "a.empty"');
stops('{{a.n}}', 'has the places i');
stops('{{a.odd|i=5}}', 'fills i');
stops('{{gone}}', 'no value for');
stops('{{a.odd }}', 'not filled');

// No language goes live untested: the browser tests run once for every live one, on GitHub and with npm test.
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
assert.deepEqual(/^\s+lang: \[(.*)\]$/m.exec(read('.github/workflows/ci.yml'))[1].split(', '), liveLanguages());
const others = [...JSON.parse(read('package.json')).scripts.test.matchAll(/PAGE_LANG=(\w+)/g)].map(m => m[1]);
assert.deepEqual(['vi', ...others], liveLanguages());
console.log('✓ build: labels are escaped, a missing one stops it, and every live language is tested');
