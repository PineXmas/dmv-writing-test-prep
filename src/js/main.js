import { FORMAT, isNewer, toNewest } from './save-formats.js';
import { keysOf, t } from './text.js';

const D = JSON.parse(document.getElementById('bank').textContent);
const Q = D.questions;
const KEY = 'vndmv.stats.v2', $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const icon = (n, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'ico' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + n); s.append(u); return s; };

/* ---------- stats on this device ---------- */
const IDS = new Set(Q.map(q => q.id));
// Keep only sane rows for questions that still exist (old or damaged data never shows as NaN or -200%).
const sane = R => { const T = {}, n = v => Number.isFinite(+v) && +v >= 0 ? Math.floor(+v) : 0;
  if (R && typeof R === 'object' && !Array.isArray(R)) for (const [id, x] of Object.entries(R)) { if (!IDS.has(id) || !x || typeof x !== 'object') continue; const s = n(x.s); if (!s) continue; T[id] = { s, w: Math.min(n(x.w), s), l: x.l === 0 || x.l === 1 ? x.l : null, k: n(x.k), t: n(x.t) }; }
  return T; };
let S = {}, unsaved = false; // unsaved: storage that can't save, so this tab's copy is the latest
let newer = false; // stats saved by a newer version: never read or overwritten, this visit counts in memory only
const load = () => { if (!unsaved && !newer) try { const saved = JSON.parse(localStorage.getItem(KEY) || '{}'); newer = isNewer(saved); if (!newer) S = sane(toNewest('stats', saved)); } catch (e) {} };
load();
// Every change reads the stats as saved now (another tab may have added to them), changes them and saves, in one go (Pine, Dec 25). Nothing else writes S.
const change = f => { load(); f(); if (newer) return; try { localStorage.setItem(KEY, JSON.stringify({ format: FORMAT, ...S })); unsaved = false; } catch (e) { unsaved = true; } };
const st = id => S[id] || { s: 0, w: 0, l: null, k: 0 };
const rate = id => { const x = st(id); return x.s ? x.w / x.s : null; };
const record = (...rows) => change(() => { for (const [id, ok] of rows) { const x = { ...st(id) }; x.s++; if (!ok) x.w++; x.l = ok ? 1 : 0; x.k = ok ? x.k + 1 : 0; x.t = Date.now(); S[id] = x; } });
const level = id => { const r = rate(id); if (r == null) return ''; if (r >= .5 || (st(id).l === 0 && st(id).s < 3)) return 'r'; if (r >= .2) return 'y'; return 'g'; };

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- drawings (own SVG, not copied) ---------- */
const ART = (() => {
  const oct = (cx, cy, r) => Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const word = k => esc(t(`art.words.${k}`)), alt = k => t(`art.alt.${k}`);
  const W = (vb, body, label) => `<svg viewBox="${vb}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const lamp = (cy, color, on, blink, arrow) => { const fill = on && !arrow ? color : '#3b3f3c'; let s = `<circle cx="30" cy="${cy}" r="14" fill="${fill}" ${on && blink && !arrow ? 'class="blink"' : ''}/>`; if (arrow) { const d = arrow === 'l' ? `M40 ${cy}H20M27 ${cy - 7}L20 ${cy}L27 ${cy + 7}` : `M20 ${cy}H40M33 ${cy - 7}L40 ${cy}L33 ${cy + 7}`; s += `<path d="${d}" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" ${blink ? 'class="blink"' : ''}/>`; } return s; };
  const light = (which, color, blink, arrow, label) => W('0 0 60 140', `<rect x="8" y="4" width="44" height="132" rx="9" fill="#1f2321"/>` + [[30, '#e53935', 'r'], [70, '#fbc02d', 'y'], [110, '#2e9d4d', 'g']].map(([cy, c, k]) => lamp(cy, c, k === which, blink, k === which ? arrow : null)).join(''), label);
  const diamond = (fill, inner) => `<polygon points="60,4 116,60 60,116 4,60" fill="${fill}" stroke="#111" stroke-width="3"/><polygon points="60,11 109,60 60,109 11,60" fill="none" stroke="#111" stroke-width="2"/>${inner}`;
  const car = (x, y, a, c, you) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-15" y="-8" width="30" height="16" rx="4" fill="${c}" stroke="#111" stroke-width="1"/><rect x="4" y="-6" width="6" height="12" rx="1.5" fill="#bcd7ee"/></g>` + (you ? `<text x="${x}" y="${a === 90 || a === -90 ? y + 27 : y - 13}" font-size="10" font-weight="700" text-anchor="middle" fill="#fff" stroke="#111" stroke-width="2.5" paint-order="stroke">${word('you')}</text>` : '');
  const YOU = '#1e63d6', OTHER = '#8c8f8d', ROAD = '#5a5f5c', GRASS = '#9cc08a';
  const cross = (extra) => `<rect width="200" height="200" fill="${GRASS}"/><rect x="0" y="70" width="200" height="60" fill="${ROAD}"/><rect x="70" y="0" width="60" height="200" fill="${ROAD}"/><path d="M0 100H64M136 100H200M100 0V64M100 136V200" stroke="#f2c230" stroke-width="2" stroke-dasharray="8 6"/>` + extra;
  const stopMini = (x, y) => `<polygon points="${oct(x, y, 8)}" fill="#c62828" stroke="#fff" stroke-width="1.5"/>`;
  const road2 = (lines, cars) => W('0 0 220 120', `<rect width="220" height="120" fill="${ROAD}"/><path d="M0 8H220M0 112H220" stroke="#fff" stroke-width="3"/>${lines}${cars}`, alt('lines'));
  const yl = (y, dash) => `<path d="M0 ${y}H220" stroke="#f2c230" stroke-width="4" ${dash ? 'stroke-dasharray="16 12"' : ''}/>`;
  const curb = (c, label) => W('0 0 220 110', `<rect width="220" height="40" fill="#cfd3cd"/><path d="M0 14H220M0 28H220" stroke="#b8bcb6"/><rect y="40" width="220" height="12" fill="${c}" stroke="#555" stroke-width=".5"/><rect y="52" width="220" height="58" fill="${ROAD}"/>${car(70, 72, 0, OTHER)}`, label);
  // Top-down, like the handbook figure "Parking on a Hill": road, curb with sidewalk (or only a shoulder), and which way the road slopes.
  // Wheels are drawn straight on purpose: the question asks which way to turn them, so the picture must not answer it.
  const pcar = (x, y, up) => `<g transform="translate(${x} ${y}) rotate(${up ? 0 : 180})"><rect x="-21" y="-30" width="8" height="15" rx="2" fill="#222"/><rect x="13" y="-30" width="8" height="15" rx="2" fill="#222"/><rect x="-21" y="15" width="8" height="15" rx="2" fill="#222"/><rect x="13" y="15" width="8" height="15" rx="2" fill="#222"/><rect x="-17" y="-38" width="34" height="76" rx="9" fill="${YOU}" stroke="#111"/><rect x="-13" y="-24" width="26" height="13" rx="3" fill="#bcd7ee"/><rect x="-13" y="16" width="26" height="9" rx="2" fill="#bcd7ee"/><rect x="-15" y="34" width="8" height="4" fill="#e53935"/><rect x="7" y="34" width="8" height="4" fill="#e53935"/><rect x="-15" y="-38" width="8" height="4" fill="#ffe082"/><rect x="7" y="-38" width="8" height="4" fill="#ffe082"/></g>`;
  const walk = (x) => `<g data-part="curb"><rect x="${x}" y="22" width="24" height="138" fill="#d6d8d3"/>${[40, 62, 84, 106, 128, 150].map(y => `<path d="M${x} ${y}H${x + 24}" stroke="#555" stroke-width="1.5"/>`).join('')}<path d="M${x === 40 ? 64 : x} 22V160" stroke="#f4f4f2" stroke-width="3"/></g>`;
  const slopeArrow = (x, up) => `<path d="M${x} ${up ? 132 : 50}V${up ? 56 : 126}" stroke="#1f2321" stroke-width="3"/><path d="M${x - 7} ${up ? 64 : 118}L${x} ${up ? 52 : 130}L${x + 7} ${up ? 64 : 118}" fill="none" stroke="#1f2321" stroke-width="3" stroke-linejoin="round"/>`;
  const hill = (kind, label) => {
    const top = `<rect width="200" height="22" fill="#f4f4f2"/>`;
    const title = k => `<text x="100" y="15" font-size="12" font-weight="700" text-anchor="middle" fill="#1f2321">${word(k)}</text>`;
    if (kind === 'down') return W('0 0 200 160', `<rect y="22" width="200" height="138" fill="${ROAD}"/><rect y="22" width="40" height="138" fill="${GRASS}"/>${walk(40)}${slopeArrow(20, false)}${pcar(89, 92, false)}${top}${title('downhillCurb')}`, label);
    if (kind === 'up') return W('0 0 200 160', `<rect y="22" width="200" height="138" fill="${ROAD}"/><rect x="160" y="22" width="40" height="138" fill="${GRASS}"/>${walk(136)}${slopeArrow(180, true)}${pcar(111, 92, true)}${top}${title('uphillCurb')}`, label);
    return W('0 0 200 160', `<rect y="22" width="200" height="138" fill="${ROAD}"/><rect x="150" y="22" width="50" height="138" fill="${GRASS}"/><path d="M150 22V160" stroke="#f4f4f2" stroke-width="2" stroke-dasharray="10 8"/><text x="175" y="96" font-size="9" text-anchor="middle" fill="#1f2321">${word('dirtShoulder')}</text>${pcar(125, 92, true)}${top}${title('noCurb')}`, label);
  };
  const bus = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-26" y="-10" width="52" height="20" rx="3" fill="#f5b800" stroke="#111"/><circle cx="-23" cy="-7" r="3" fill="#e53935" class="blink"/><circle cx="-23" cy="7" r="3" fill="#e53935" class="blink"/><circle cx="23" cy="-7" r="3" fill="#e53935" class="blink"/><circle cx="23" cy="7" r="3" fill="#e53935" class="blink"/></g>`;
  return {
    'tl-flash-red': light('r', '#e53935', true, null, alt('tl-flash-red')),
    'tl-flash-yellow': light('y', '#fbc02d', true, null, alt('tl-flash-yellow')),
    'tl-yellow': light('y', '#fbc02d', false, null, alt('tl-yellow')),
    'tl-red-arrow': light('r', '#e53935', false, 'r', alt('tl-red-arrow')),
    'tl-yellow-arrow': light('y', '#fbc02d', false, 'l', alt('tl-yellow-arrow')),
    'tl-flash-yellow-arrow': light('y', '#fbc02d', true, 'l', alt('tl-flash-yellow-arrow')),
    'tl-green-arrow': light('g', '#2e9d4d', false, 'l', alt('tl-green-arrow')),
    'tl-dark': light('', '', false, null, alt('tl-dark')),
    'stop': W('0 0 120 120', `<polygon points="${oct(60, 60, 56)}" fill="#fff"/><polygon points="${oct(60, 60, 52)}" fill="#c62828"/><text x="60" y="71" font-size="31" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif">STOP</text>`, alt('stop')),
    'yield': W('0 0 120 110', `<polygon points="6,8 114,8 60,104" fill="#c62828"/><polygon points="28,21 92,21 60,77" fill="#fff"/><text x="60" y="40" font-size="14" font-weight="800" fill="#c62828" text-anchor="middle" font-family="Arial,sans-serif">YIELD</text>`, alt('yield')),
    'school': W('0 0 120 120', `<polygon points="60,5 114,48 114,115 6,115 6,48" fill="#c5dc2b" stroke="#111" stroke-width="3"/><g fill="#111" stroke="#111" stroke-width="5" stroke-linecap="round"><circle cx="46" cy="50" r="7" stroke="none"/><circle cx="76" cy="46" r="8" stroke="none"/><path d="M46 60V82M46 82L38 100M46 82L54 100M46 66L36 76M76 56V82M76 82L68 102M76 82L84 102M76 62L88 74" fill="none"/></g>`, alt('school')),
    'railroad': W('0 0 120 120', `<circle cx="60" cy="60" r="54" fill="#f5c400" stroke="#111" stroke-width="4"/><path d="M28 28L92 92M92 28L28 92" stroke="#111" stroke-width="9"/><text x="24" y="69" font-size="22" font-weight="800" fill="#111" font-family="Arial,sans-serif">R</text><text x="82" y="69" font-size="22" font-weight="800" fill="#111" font-family="Arial,sans-serif">R</text>`, alt('railroad')),
    'warn': W('0 0 120 120', diamond('#f5c400', `<path d="M60 92V72c0-10 -14-10 -14-20s14-10 14-20V30" stroke="#111" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M50 34L60 22L70 34" fill="#111"/>`), alt('warn')),
    'curve-left': W('0 0 120 120', diamond('#f5c400', `<path d="M66 92V58H48" stroke="#111" stroke-width="10" fill="none"/><path d="M50 44L32 58L50 72Z" fill="#111"/>`), alt('curve-left')),
    // From the handbook figures on page 36 (MUTCD R3-4, R3-2, and the white "YIELD TO UPHILL TRAFFIC" sign).
    'no-uturn': W('0 0 120 120', `<rect x="3" y="3" width="114" height="114" rx="10" fill="#fff" stroke="#111" stroke-width="2"/><rect x="9" y="9" width="102" height="102" rx="6" fill="none" stroke="#111" stroke-width="3"/><path d="M72 94V50a14 14 0 0 0-28 0V74" fill="none" stroke="#111" stroke-width="11"/><path d="M33 72H55L44 92Z" fill="#111"/><circle cx="60" cy="60" r="43" fill="none" stroke="#e53935" stroke-width="9"/><path d="M30 30L90 90" stroke="#e53935" stroke-width="9"/>`, alt('no-uturn')),
    'no-left': W('0 0 120 120', `<rect x="3" y="3" width="114" height="114" rx="10" fill="#fff" stroke="#111" stroke-width="2"/><rect x="9" y="9" width="102" height="102" rx="6" fill="none" stroke="#111" stroke-width="3"/><path d="M70 94V58q0-12-12-12H50" fill="none" stroke="#111" stroke-width="11"/><path d="M52 33L33 46L52 59Z" fill="#111"/><circle cx="60" cy="60" r="43" fill="none" stroke="#e53935" stroke-width="9"/><path d="M30 30L90 90" stroke="#e53935" stroke-width="9"/>`, alt('no-left')),
    'yield-uphill': W('0 0 100 130', `<rect x="3" y="3" width="94" height="124" rx="8" fill="#fff" stroke="#111" stroke-width="2"/><rect x="8" y="8" width="84" height="114" rx="5" fill="none" stroke="#111" stroke-width="3"/><g font-family="Arial,sans-serif" font-weight="800" fill="#111" text-anchor="middle"><text x="50" y="40" font-size="21">YIELD</text><text x="50" y="62" font-size="15">TO</text><text x="50" y="86" font-size="16">UPHILL</text><text x="50" y="108" font-size="15">TRAFFIC</text></g>`, alt('yield-uphill')),
    'work-zone': W('0 0 120 120', diamond('#f28c00', `<text x="60" y="50" font-size="14" font-weight="800" fill="#111" text-anchor="middle" font-family="Arial,sans-serif">ROAD</text><text x="60" y="66" font-size="14" font-weight="800" fill="#111" text-anchor="middle" font-family="Arial,sans-serif">WORK</text><text x="60" y="82" font-size="12" font-weight="800" fill="#111" text-anchor="middle" font-family="Arial,sans-serif">AHEAD</text>`), alt('work-zone')),
    'mk-double-wide': road2(yl(48) + yl(72), car(60, 28, 180, OTHER) + car(150, 92, 0, YOU, 1)),
    'mk-double': road2(yl(56) + yl(64), car(60, 32, 180, OTHER) + car(150, 88, 0, YOU, 1)),
    'mk-broken-mine': road2(yl(56) + yl(64, 1), car(60, 32, 180, OTHER) + car(150, 88, 0, YOU, 1)),
    'mk-solid-mine': road2(yl(56, 1) + yl(64), car(60, 32, 180, OTHER) + car(150, 88, 0, YOU, 1)),
    'mk-white-broken': road2(`<path d="M0 60H220" stroke="#fff" stroke-width="4" stroke-dasharray="16 12"/>`, car(60, 34, 0, OTHER) + car(150, 86, 0, YOU, 1)),
    'curb-blue': curb('#1f5fbf', alt('curb-blue')),
    'curb-white': curb('#f7f7f7', alt('curb-white')),
    'curb-yellow': curb('#f5c400', alt('curb-yellow')),
    'curb-green': curb('#2f9a4b', alt('curb-green')),
    'crosshatch': W('0 0 220 120', `<rect width="220" height="120" fill="${ROAD}"/><path d="M20 10V110M80 10V110M120 10V110M180 10V110" stroke="#fff" stroke-width="3"/><path d="M80 10H120M80 110H120" stroke="#2a6fd6" stroke-width="3"/><g stroke="#2a6fd6" stroke-width="3"><path d="M80 30L100 10M80 55L120 15M80 80L120 40M80 105L120 65M95 110L120 85"/></g>${car(50, 60, 90, OTHER)}`, alt('crosshatch')),
    'sc-uncontrolled': W('0 0 200 200', cross(car(115, 160, -90, YOU, 1) + car(160, 85, 180, OTHER)), alt('sc-uncontrolled')),
    'sc-4way-stop': W('0 0 200 200', cross(stopMini(140, 145) + stopMini(55, 140) + stopMini(60, 55) + stopMini(145, 60) + car(115, 160, -90, YOU, 1) + car(160, 85, 180, OTHER) + car(85, 40, 90, OTHER)), alt('sc-4way-stop')),
    'sc-t': W('0 0 200 200', `<rect width="200" height="200" fill="${GRASS}"/><rect x="0" y="40" width="200" height="60" fill="${ROAD}"/><rect x="70" y="100" width="60" height="100" fill="${ROAD}"/><path d="M0 70H200M100 106V200" stroke="#f2c230" stroke-width="2" stroke-dasharray="8 6"/>` + car(115, 160, -90, YOU, 1) + car(40, 85, 0, OTHER), alt('sc-t')),
    'sc-roundabout': W('0 0 200 200', `<rect width="200" height="200" fill="${GRASS}"/><circle cx="100" cy="100" r="62" fill="${ROAD}"/><rect x="78" y="150" width="44" height="50" fill="${ROAD}"/><rect x="78" y="0" width="44" height="50" fill="${ROAD}"/><rect x="0" y="78" width="50" height="44" fill="${ROAD}"/><rect x="150" y="78" width="50" height="44" fill="${ROAD}"/><circle cx="100" cy="100" r="30" fill="${GRASS}" stroke="#fff" stroke-width="2"/><path d="M100 60a40 40 0 1 0 0.1 0" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 5" fill="none"/>` + car(112, 166, -90, YOU, 1) + car(148, 112, -60, OTHER), alt('sc-roundabout')),
    'sc-left-turn': W('0 0 200 200', cross(car(115, 160, -90, YOU, 1) + '<circle cx="108" cy="144" r="3" fill="#ffb300" class="blink"/>' + '<path d="M115 128 C115 100 95 92 70 92" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" fill="none"/>' + car(88, 40, 90, OTHER)), alt('sc-left-turn')),
    'sc-gridlock': W('0 0 200 200', cross(car(115, 165, -90, YOU, 1) + car(115, 52, -90, OTHER) + car(115, 19, -90, OTHER) /* the queue waits past the crossing, none inside it (review item 9) */ + `<rect x="150" y="140" width="16" height="40" rx="3" fill="#1f2321"/><circle cx="158" cy="148" r="4" fill="#3b3f3c"/><circle cx="158" cy="160" r="4" fill="#3b3f3c"/><circle cx="158" cy="172" r="4" fill="#2e9d4d"/>`), alt('sc-gridlock')),
    'sc-school-bus': W('0 0 220 120', `<rect width="220" height="120" fill="${ROAD}"/><path d="M0 8H220M0 112H220" stroke="#fff" stroke-width="3"/>${yl(56) + yl(64)}${bus(110, 32, 180)}<circle cx="70" cy="16" r="5" fill="#ff8a65"/>${car(190, 32, 180, OTHER) + car(40, 88, 0, YOU, 1)}`, alt('sc-school-bus')),
    'sc-school-bus-divided': W('0 0 220 128', `<rect width="220" height="128" fill="${ROAD}"/>` +
      // Divided highway, 2 lanes each way, as the handbook's rule describes; planted median (Pine's pick, Dec 16); markings per MUTCD (yellow edge line beside the median, white outer edge lines, white dashed lane lines).
      `<g data-part="median"><rect y="52" width="220" height="24" fill="${GRASS}"/><path d="M0 52.5H220M0 75.5H220" stroke="#d9d6cc" stroke-width="2"/><g data-part="plants"><circle cx="14" cy="64" r="6" fill="#5a9a45" stroke="#2f5a26" stroke-width="1"/><circle cx="12.2" cy="62.2" r="2.4" fill="#7cb862"/><circle cx="40" cy="64" r="6" fill="#5a9a45" stroke="#2f5a26" stroke-width="1"/><circle cx="38.2" cy="62.2" r="2.4" fill="#7cb862"/><circle cx="170" cy="64" r="6" fill="#5a9a45" stroke="#2f5a26" stroke-width="1"/><circle cx="168.2" cy="62.2" r="2.4" fill="#7cb862"/><circle cx="196" cy="64" r="6" fill="#5a9a45" stroke="#2f5a26" stroke-width="1"/><circle cx="194.2" cy="62.2" r="2.4" fill="#7cb862"/><circle cx="27" cy="64" r="9" fill="#3f7d2e" stroke="#2f5a26" stroke-width="1"/><circle cx="24.3" cy="61.3" r="3.6" fill="#5a9a45"/><circle cx="183" cy="64" r="9" fill="#3f7d2e" stroke="#2f5a26" stroke-width="1"/><circle cx="180.3" cy="61.3" r="3.6" fill="#5a9a45"/></g><rect x="72" y="57" width="76" height="14" rx="3" fill="${GRASS}"/><text x="110" y="67.5" font-size="9" font-weight="700" text-anchor="middle" fill="#2f4a26">${word('median')}</text></g>` +
      `<path data-part="edge-yellow" d="M0 49H220M0 79H220" stroke="#f2c200" stroke-width="2.5"/><path d="M0 3H220M0 125H220" stroke="#fff" stroke-width="2.5"/>` +
      `<path data-part="lane-line" d="M0 26H220M0 102H220" stroke="#fff" stroke-width="2" stroke-dasharray="12 10"/>` +
      `${bus(120, 14, 180)}${car(48, 114, 0, YOU, 1)}${car(150, 90, 0, OTHER)}`, alt('sc-school-bus-divided')),
    'sc-center-turn': W('0 0 220 140', `<rect width="220" height="140" fill="${ROAD}"/><path d="M0 8H220M0 132H220" stroke="#fff" stroke-width="3"/>${yl(48) + yl(54, 1) + yl(86, 1) + yl(92)}<path d="M60 76V66q0-6 -8-6h-8M44 56l-6 4 6 4M160 64v10q0 6 8 6h8M176 76l6 4-6 4" stroke="#fff" stroke-width="2.5" fill="none"/>${car(110, 28, 180, OTHER) + car(110, 112, 0, YOU, 1)}`, alt('sc-center-turn')),
    'sc-bike-lane': W('0 0 200 200', `<rect width="200" height="200" fill="${GRASS}"/><rect x="40" y="0" width="120" height="200" fill="${ROAD}"/><rect x="0" y="20" width="200" height="50" fill="${ROAD}"/><path d="M134 150V200" stroke="#fff" stroke-width="3"/><path d="M134 74V150" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><path d="M100 80V200" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/><g stroke="#fff" stroke-width="2" fill="none"><circle cx="140" cy="150" r="5"/><circle cx="154" cy="150" r="5"/><path d="M140 150l5-9h6l3 9M145 141l-2-4"/></g>${car(118, 165, -90, YOU, 1)}<circle cx="125" cy="151" r="3" fill="#ffb300" class="blink"/>`, alt('sc-bike-lane') /* review T-007: no drawn path (the old one cut across the solid line); bike lane line dashed before the corner, as MUTCD shows */),
    // Like the handbook's turn figure 5: two one-way streets, three lanes each, crosswalks and a ONE WAY sign at each corner.
    // No car is drawn in a lane on purpose: the question asks which lane to start from.
    'sc-oneway': (() => {
      // MUTCD ONE WAY sign: black panel, white arrow with the words on it; turned to point the way traffic goes.
      const sign = (x, y, dir) => `<g data-part="oneway-sign" transform="translate(${x} ${y}) rotate(${dir === 'up' ? -90 : 180})"><rect x="-21" y="-8" width="42" height="16" fill="#111" stroke="#fff" stroke-width="1"/><path d="M-18 -4H10V-7L19 0L10 7V4H-18Z" fill="#fff"/><text x="-5" y="2" font-size="5.4" font-weight="700" fill="#111" text-anchor="middle"${dir === 'left' ? ' transform="rotate(180 -5 0)"' : ''}>ONE WAY</text></g>`;
      const zebra = (horiz, at) => Array.from({ length: 9 }, (_, i) => 58 + i * 10).map(v => horiz ? `<rect x="${v}" y="${at}" width="5" height="10" fill="#fff"/>` : `<rect x="${at}" y="${v}" width="10" height="5" fill="#fff"/>`).join('');
      const lanes = `<path d="M85 0V44M115 0V44M85 156V200M115 156V200M0 85H44M0 115H44M156 85H200M156 115H200" stroke="#fff" stroke-width="2" stroke-dasharray="8 6"/>`;
      const arrows = `<g fill="#fff"><path d="M100 196v-18h-5l5-9 5 9h-5z"/><path d="M100 30v-18h-5l5-9 5 9h-5z"/><path d="M196 100h-18v-5l-9 5 9 5v-5z"/><path d="M34 100h-18v-5l-9 5 9 5v-5z"/></g>`;
      return W('0 0 200 200', `<rect width="200" height="200" fill="${GRASS}"/><rect x="55" width="90" height="200" fill="${ROAD}"/><rect y="55" width="200" height="90" fill="${ROAD}"/>${lanes}${zebra(true, 146)}${zebra(true, 44)}${zebra(false, 44)}${zebra(false, 146)}${arrows}${sign(28, 30, 'left')}${sign(172, 30, 'up')}${sign(28, 170, 'up')}${sign(172, 170, 'left')}`, alt('sc-oneway'));
    })(),
    'sc-rail-queue': W('0 0 200 220', `<rect width="200" height="220" fill="${GRASS}"/><rect x="70" y="0" width="60" height="220" fill="${ROAD}"/><rect x="0" y="10" width="200" height="40" fill="${ROAD}"/><g stroke="#6b4f2a" stroke-width="5"><path d="M74 118V146M86 118V146M98 118V146M110 118V146M122 118V146"/></g><path d="M0 124H200M0 140H200" stroke="#9aa09c" stroke-width="3"/><path d="M0 124H70M130 124H200M0 140H70M130 140H200" stroke="#9aa09c" stroke-width="3"/>` + car(115, 70, -90, OTHER) + car(115, 100, -90, OTHER) + car(115, 190, -90, YOU, 1), alt('sc-rail-queue')),
    'park-down-curb': hill('down', alt('park-down-curb')),
    'park-up-curb': hill('up', alt('park-up-curb')),
    'park-no-curb': hill('none', alt('park-no-curb')),
  };
})();
window.__ART = ART; // read by the automatic picture checks
const artFor = q => { if (!q.img || !ART[q.img]) return null; const scene = q.imgKind === 'scene'; const d = el('figure', 'art' + (scene ? ' scene' : '') + (q.img.startsWith('tl-') || ['stop','yield','school','railroad','warn','curve-left','work-zone'].includes(q.img) ? ' sm' : '')); d.style.margin = '10px 0 0'; d.innerHTML = ART[q.img]; const c = el('figcaption'); c.append(icon(scene ? 'pen' : 'img'), document.createTextNode(t(scene ? 'art.caption.scene' : 'art.caption.sign'))); d.append(c); return d; };

/* ---------- theme ---------- */
const setTheme = th => { if (th) document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme; document.querySelectorAll('[data-th]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === (th || '')))); try { localStorage.setItem('vndmv.theme', th); } catch (e) {} };
try { setTheme(localStorage.getItem('vndmv.theme') || ''); } catch (e) {}
document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => setTheme(b.dataset.th));

/* ---------- static info ---------- */
const F = D.testFormat, HB = D.handbook, URL_ = D.sourceUrls;
const HBYEAR = (HB.edition.match(/\d{4}/) || [''])[0];
$('edition').textContent = t('nav.edition', { year: HBYEAR });
$('a-hb').textContent = t('info.edition', { edition: HB.edition });
$('hb-link').href = HB.url;
$('a-fmt').textContent = t('info.format', { a: F.adult.questions, b: F.adult.passCorrect, c: F.minor.questions, d: F.minor.passCorrect });
const topics = [...new Set([...Q].sort((a, b) => a.no - b.no).map(q => q.topic))]; // handbook order, same as the numbers
const topicName = k => t(`topics.${k}`);
for (const box of ['b-topics', 'o-topics']) for (const k of topics) { const b = el('button', null, topicName(k)); b.type = 'button'; b.dataset.t = k; b.setAttribute('aria-pressed', 'false'); $(box).append(b); }
$('a-count').textContent = t('info.counts', { a: Q.length, b: topics.length, c: Q.filter(q => q.hot).length, d: Q.filter(q => q.official).length, e: Q.filter(q => q.img).length });
const sourceName = k => { const name = t(`sources.${k}`); if (!URL_[k]) return el('span', null, name); const a = el('a', null, name); a.href = URL_[k]; a.target = '_blank'; a.rel = 'noopener'; return a; };
for (const k of keysOf('sources')) { const p = el('p', 'small'); const n = Q.filter(q => q.sources.includes(k)).length; if (!n) continue; /* a source that gave no question isn't listed (review item 23) */ p.append(sourceName(k), el('span', 'mute', `  ${t('common.questions', { n })}` + (URL_[k] ? '' : ` ${t('info.noLink')}`))); $('a-src').append(p); }
const WHY = { outdated: 'info.outdated', conflict: 'info.conflict', not_in_handbook: 'info.notInHandbook' };
$('a-flagn').textContent = ` ${t('info.items', { n: D.removed.length })}`;
for (const f of D.removed) { const p = el('p', 'small'); p.append(el('b', null, t(WHY[f.status]) + ': '), document.createTextNode(t(`removed.${f.key}.claim`) + '. '), el('span', 'mute', t(`removed.${f.key}.note`))); $('a-flags').append(p); }
$('a-method').textContent = `${t('info.method')} ${t('info.pictures')}`;

/* ---------- nav ---------- */
const views = ['home', 'quiz', 'result', 'bank', 'stats', 'nums', 'about'];
const tabOf = { home: 'home', quiz: '', result: '', bank: 'bank', stats: 'home', nums: 'nums', about: '' }; // the test page, the result page and Cài đặt & Thông tin are pages of their own: no tab marked
let cur = 'home';
let toastT = 0;
const toast = txt => { const box = $('toast'); $('toast-t').textContent = txt; box.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { box.hidden = true; }, 4000); };
$('toast-x').onclick = () => { clearTimeout(toastT); $('toast').hidden = true; };
// "‹ Luyện thi" on the test page keeps the test; on the result page it ends the session (the saved settings are cleared).
$('h-back').onclick = () => show('home');
// On desktop the tab row sits under the header, so "‹ Luyện thi" moves down to the top of the test or result page (Pine, Dec 22).
const wide = window.matchMedia ? matchMedia('(min-width:760px)') : { matches: false };
const placeBack = v => { const b = $('h-back'), w = wide.matches && (v === 'quiz' || v === 'result'); b.classList.toggle('pback', w);
  const to = !w ? document.querySelector('header .wrap') : v === 'quiz' ? $('qhead') : $('v-result');
  if (b.parentNode !== to) { if (to.matches('header .wrap')) to.insertBefore(b, $('go-theme')); else to.prepend(b); } };
wide.addEventListener && wide.addEventListener('change', () => placeBack(cur));
const show = (v, fromHash) => {
  if (v === 'quiz' && !(quiz && !quiz.done)) v = 'home';
  if (v === 'result' && !(quiz && quiz.done)) v = 'home';
  const was = cur; cur = v;
  // Leaving the result page ends the test (Pine, Dec 22): its saved result goes; its settings go too,
  // unless one of its own buttons (Làm lại câu sai, Làm đề khác) starts the next test.
  if (was === 'result' && v !== 'result' && !(keyOf() && !mine())) { clearResult(); /* not when another tab has a test going: then they're its own */ if (v !== 'quiz') { setup = null; try { localStorage.removeItem(SKEY); } catch (e) {} } }
  if (was !== v) document.querySelectorAll('dialog[open]').forEach(d => d.close()); // e.g. the phone's back button while a dialog is open
  // Leaving an unfinished test: a short note says it was kept (Pine, Dec 21).
  if (was === 'quiz' && v !== 'quiz' && quiz && !quiz.done) toast(t('test.saved'));
  document.body.classList.toggle('onresult', v === 'result'); placeBack(v);
  if (v === 'quiz' || v === 'result') { clearTimeout(toastT); $('toast').hidden = true; } // the test is back on screen, or finished
  views.forEach(x => $('v-' + x).classList.toggle('hide', x !== v));
  document.body.classList.toggle('testing', v === 'quiz'); if (v === 'quiz') requestAnimationFrame(() => { syncHead(); syncScroll(); }); $('tname').textContent = v === 'quiz' && quiz ? nameOf(quiz) : '';
  document.querySelectorAll('nav.tabs button').forEach(b => { if (b.dataset.v === tabOf[v]) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (v === 'quiz') renderQ(); if (v === 'bank') renderBank(); if (v === 'stats') renderStats(); if (v === 'nums') renderNums(); if (v === 'home') renderHome();
  const want = v === 'home' ? '' : '#' + v;
  if (!fromHash && location.hash !== want) { try { history.pushState(null, '', want || location.pathname + location.search); } catch (e) {} }
  window.scrollTo(0, 0);
};
const fromHash = () => { const v = location.hash.slice(1); show(views.includes(v) ? v : 'home', true); };
// Back and Forward (Pine, Dec 22): with a box open, Back closes the box and stays on the page; Back never brings
// back the test page (only "Làm tiếp bài dang dở" does) or a result that was left. A reload still stays put.
window.addEventListener('popstate', () => {
  // Back with a box open: close the box, and put the page's own step back, so the page stays and nothing is lost.
  const open = document.querySelector('dialog[open]'); if (open) { open.close(); try { history.pushState(null, '', cur === 'home' ? location.pathname + location.search : '#' + cur); } catch (e) {} return; }
  let v = location.hash.slice(1); if (!views.includes(v)) v = 'home';
  if (v === 'quiz' || (v === 'result' && cur !== 'result')) { history.back(); return; } // skip it: one step further back
  show(v, true);
});
const openBox = d => d.showModal();
$('stats-back').onclick = () => show('home');
$('go-info2').onclick = () => show('about');
// Theme icon: one tap switches light/dark (the info page still offers "Theo máy").
const effTheme = () => document.documentElement.dataset.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const syncThemeIcon = () => { const dark = effTheme() === 'dark'; $('go-theme').querySelector('use').setAttribute('href', dark ? '#i-sun' : '#i-moon'); };
$('go-theme').onclick = () => { setTheme(effTheme() === 'dark' ? 'light' : 'dark'); syncThemeIcon(); };
document.querySelectorAll('[data-th]').forEach(b => b.addEventListener('click', syncThemeIcon)); syncThemeIcon();
document.querySelectorAll('nav.tabs button').forEach(b => b.onclick = () => show(b.dataset.v)); // a tab always opens its own page; an unfinished test comes back only through "Làm tiếp bài dang dở" (Pine, Dec 21)

/* ---------- shared bits ---------- */
const chipsFor = (q, light) => { const d = el('div', 'chips'); const c = (txt, hot) => d.append(el('span', 'chip' + (light ? ' l' : '') + (hot ? ' hot' : ''), txt)); c(topicName(q.topic)); if (q.hot) c(t('bank.common'), 1); if (q.official) c(t('bank.dmvSample')); return d; };
const refFor = q => { const box = el('div', 'refbox'); const r = q.ref || {}; // Pine's three lines (Dec 22): Mở <link> / part, page / Trích dẫn
  const p1 = el('p', 'ropen', `${t('reference.open')} `); const a = el('a', null, t('reference.handbook', { year: HBYEAR })); a.href = HB.url; a.target = '_blank'; a.rel = 'noopener'; p1.append(a); box.append(p1);
  const where = [r.part, r.section].filter(Boolean).join(', ') + (r.page ? `, ${t('reference.page', { n: r.page })}` : ''); if (where) box.append(el('p', 'rwhere', where));
  if (r.quote) { const p3 = el('p', 'quote'); p3.append(el('b', null, `${t('reference.quote')} `), el('span', null, '“' + r.quote + '”')); box.append(p3); } return box; };
const more = q => { const d = el('details', 'more'); d.append(el('summary', null, t('reference.title')), refFor(q)); return d; };
const optBtn = (q, oi, k) => { const b = el('button', 'opt'); b.dataset.oi = oi; const kk = el('span', 'k', 'ABCDE'[k]); b.append(kk, el('span', 't', q.options[oi])); return b; };
const right = (q, oi) => oi === q.answer;
const markOpts = (box, pick, q) => { [...box.children].forEach(b => { const oi = +b.dataset.oi; b.disabled = true; if (right(q, oi)) { b.classList.add('right'); b.append(icon('check')); } else if (oi === pick) { b.classList.add('wrong'); b.append(icon('x')); } }); };

/* ---------- quiz ---------- */
let quiz = null;
const QKEY = 'vndmv.quiz.v2';
try { ['vndmv.stats.v1', 'vndmv.quiz.v1', 'vndmv.custom.v1'].forEach(k => localStorage.removeItem(k)); } catch (e) {} // numbering changed in 1.5.0; Tự tạo đề choices are no longer saved (Pine, Dec 25)
const saveQuiz = () => { if (!quiz || quiz.done) return; try { localStorage.setItem(QKEY, JSON.stringify({ format: FORMAT, ids: quiz.list.map(x => x.q.id), alts: quiz.list.map(x => x.alt || null), order: quiz.list.map(x => x.order), picks: quiz.list.map(x => x.pick), i: quiz.i, instant: quiz.instant, pass: quiz.pass || null, kind: quiz.kind || '', ...(quiz.topics && { topics: quiz.topics }) })); } catch (e) {} };
const clearQuiz = () => { try { localStorage.removeItem(QKEY); } catch (e) {} };
// The unfinished test is locked to one tab (Pine, Dec 23): the tab that last starts or continues it holds the key, and
// a tab without the key saves nothing to it. Stats have no lock: see change().
const LOCK = 'vndmv.lock.v1', me = JSON.stringify(Date.now().toString(36) + Math.random().toString(36).slice(2));
let noLock = false; // storage that can't save: one tab is all there is
const take = () => { try { localStorage.setItem(LOCK, me); } catch (e) { noLock = true; } };
const keyOf = () => { try { return localStorage.getItem(LOCK); } catch (e) { return null; } };
const mine = () => noLock || keyOf() === me;
const free = () => { if (keyOf() === me) try { localStorage.removeItem(LOCK); } catch (e) {} };
const lost = () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); openBox($('lock-ask')); $('lock-here').focus(); return true; };
const locked = () => !!(quiz && !quiz.done && !mine()) && lost(); // true = stop: this tab lost the test to another tab
// Số cần nhớ questions draw their 2 wrong answers from a pool each time (Pine, Dec 20/22), so the right number has to be remembered, not guessed.
const okAlt = (q, a) => !!(q.pool && Array.isArray(a) && a.length === 2 && a[0] !== a[1] && a.every(n => Number.isInteger(n) && n >= 0 && n < q.pool.length));
const pickAlt = q => { if (!q.pool || q.pool.length < 2) return null; const i = Math.floor(Math.random() * q.pool.length); let j = Math.floor(Math.random() * (q.pool.length - 1)); if (j >= i) j++; return [i, j]; };
const withPool = (q, alt) => okAlt(q, alt) ? Object.assign(Object.create(q), { options: [q.options[q.answer], q.pool[alt[0]], q.pool[alt[1]]], answer: 0, base: q }) : q;
const qItem = (b, alt, order, pick) => { const q = withPool(b, alt); return { q, alt: q === b ? null : alt, order: Array.isArray(order) && order.length === q.options.length ? order : shuffle(q.options.map((_, i) => i)), pick: pick ?? null }; };
const start = (list, o) => { if (!list.length) return; quiz = { list: list.map(q => { const b = q.base || q; return qItem(b, pickAlt(b)); }), i: 0, ...o, done: false }; take(); saveQuiz(); show('quiz'); };
const renderDots = () => { const d = $('qdots'); d.replaceChildren(); d.classList.toggle('bar', quiz.list.length > 40); quiz.list.forEach((x, i) => { const c = el('i'); if (x.pick != null) c.className = quiz.instant ? (right(x.q, x.pick) ? 'ok' : 'no') : 'done'; if (i === quiz.i) c.classList.add('cur'); d.append(c); }); };
const renderQ = () => {
  const it = quiz.list[quiz.i], q = it.q, n = quiz.list.length;
  // the (i) of a test from Tự tạo đề: its topics only (Pine, Dec 22)
  const T = quiz.topics, pills = el('div', 'pills'); if (T) pills.append(...(T.length ? topics.filter(k => T.includes(k)).map(topicName) : [t('bank.allTopics')]).map(x => el('span', null, x)));
  $('q-set').classList.toggle('hide', !T); $('q-setinfo').replaceChildren(...(T ? [el('div', null, t('bank.topic')), pills] : [])); $('q-setinfo').classList.add('hide'); $('q-set').setAttribute('aria-expanded', 'false');
  $('qlbl').textContent = nameOf(quiz); $('qpos').textContent = t('test.position', { i: quiz.i + 1, n }); renderDots(); $('qchips').classList.add('hide'); $('q-info').setAttribute('aria-expanded', 'false');
  $('qchips').replaceChildren(...chipsFor(q, true).children); $('qtext').textContent = q.q;
  const art = artFor(q); $('qart').replaceChildren(...(art ? [art] : []));
  const box = $('qopts'); box.replaceChildren(); $('qfb').replaceChildren();
  it.order.forEach((oi, k) => { const b = optBtn(q, oi, k); b.onclick = e => { if (e.detail > 1) return; pick(oi); }; /* the second tap of a double tap on Câu tiếp theo must not answer the next question */ box.append(b); });
  $('q-next').disabled = it.pick == null; $('q-next').textContent = t(quiz.i === n - 1 ? 'test.submit' : 'test.next');
  if (it.pick != null) paint(it);
};
const paint = it => {
  const box = $('qopts');
  if (!quiz.instant) { [...box.children].forEach(b => b.classList.toggle('sel', +b.dataset.oi === it.pick)); return; }
  markOpts(box, it.pick, it.q);
  const ok = right(it.q, it.pick), v = el('div', 'verdict'), h = el('div', 'v ' + (ok ? 'ok' : 'no'));
  h.append(icon(ok ? 'check' : 'x'), document.createTextNode(t(ok ? 'common.right' : 'common.wrong')));
  v.append(h, el('p', null, it.q.explain), more(it.q)); $('qfb').replaceChildren(v);
};
const pick = oi => { if (locked()) return; const it = quiz.list[quiz.i]; if (quiz.instant && it.pick != null) return; const first = it.pick == null; it.pick = oi; if (quiz.instant && first) record([it.q.id, right(it.q, oi)]); $('q-next').disabled = false; paint(it); renderDots(); saveQuiz(); };
const next = () => { if (!quiz || quiz.list[quiz.i].pick == null || locked()) return; if (quiz.i < quiz.list.length - 1) { quiz.i++; saveQuiz(); renderQ(); window.scrollTo(0, 0); } else finish(); };
$('q-next').onclick = next;
// Stopping a test with answers asks first in a regular confirm dialog, so one stray tap can't end it.
const stopNow = () => { if (locked()) return; if (quiz.list.some(x => x.pick != null)) { quiz.early = quiz.list.length; quiz.list = quiz.list.filter(x => x.pick != null); finish(); } else { quiz = null; clearQuiz(); free(); show('home'); } };
$('q-quit').onclick = () => {
  if (locked()) return;
  // Always asks first, even with nothing answered (Pine, Dec 21).
  const n = quiz.list.filter(x => x.pick != null).length;
  $('quit-p').textContent = n ? t('test.stopSome', { i: n, n: quiz.list.length }) : t('test.stopNone');
  $('quit-yes').textContent = t(n ? 'test.stopScore' : 'test.stop');
  openBox($('quit-ask')); $('quit-no').focus();
};
$('quit-no').onclick = () => $('quit-ask').close();
$('quit-yes').onclick = () => { $('quit-ask').close(); stopNow(); };
// Not with Ctrl/Cmd/Alt (copying the question must not answer it), not behind an open box; Enter on a focused button or link is that button's own.
document.addEventListener('keydown', e => { if ($('v-quiz').classList.contains('hide') || !quiz || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const m = { '1': 0, '2': 1, '3': 2, a: 0, b: 1, c: 2 }[e.key.toLowerCase()]; if (m != null) { const b = $('qopts').children[m]; if (b && !b.disabled) b.click(); } else if (e.key === 'Enter' && !$('q-next').disabled && !(e.target.closest && e.target.closest('summary, a, button:not(.opt)'))) { e.preventDefault(); next(); } });

const RKEY = 'vndmv.result.v1';
const clearResult = () => { try { localStorage.removeItem(RKEY); } catch (e) {} };
const saveResult = () => { try { localStorage.setItem(RKEY, JSON.stringify({ format: FORMAT, ids: quiz.list.map(x => x.q.id), alts: quiz.list.map(x => x.alt || null), order: quiz.list.map(x => x.order), picks: quiz.list.map(x => x.pick), early: quiz.early || 0, pass: quiz.pass || null, kind: quiz.kind || '', ...(quiz.topics && { topics: quiz.topics }) })); } catch (e) {} };
const finish = () => {
  if (locked()) return;
  if (!quiz.instant) record(...quiz.list.map(x => [x.q.id, right(x.q, x.pick)]));
  quiz.done = true; clearQuiz(); free(); saveResult(); renderResult(); show('result');
};
// The result page, kept on a reload or a new visit until it is left (Pine, Dec 22).
const renderResult = () => {
  const n = quiz.list.length, nr = quiz.list.filter(x => right(x.q, x.pick)).length, need = quiz.early ? Math.ceil(n * .8) : (quiz.pass || Math.ceil(n * .8)), passed = nr >= need;
  const h = $('r-head'), C = 2 * Math.PI * 40, ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.setAttribute('viewBox', '0 0 100 100'); ring.setAttribute('class', 'ring ' + (passed ? 'pass' : 'fail'));
  ring.innerHTML = `<circle cx="50" cy="50" r="40" class="trk"/><circle cx="50" cy="50" r="40" class="val" stroke-dasharray="${C * nr / n} ${C}" transform="rotate(-90 50 50)"/><text x="50" y="47" text-anchor="middle" class="big">${nr}</text><text x="50" y="66" text-anchor="middle" class="sm">/ ${n}</text>`;
  const side = el('div', 'rside'), res = el('div', 'rres ' + (passed ? 'pass' : 'fail')); res.append(icon(passed ? 'check' : 'x'), el('span', null, t(passed ? 'result.pass' : 'result.fail')));
  side.append(el('div', 'rname', nameOf(quiz)), el('div', 'rneed', t('result.need', { i: need, n }))); if (quiz.early) side.append(el('div', 'rneed', t('result.stoppedAfter', { i: n, n: quiz.early }))); side.append(res);
  const top = el('div', 'rtop'); top.append(side, ring); h.replaceChildren(top);
  const wrong = quiz.list.filter(x => !right(x.q, x.pick)); $('r-wrong').disabled = !wrong.length;
  const l = $('r-list'); l.replaceChildren();
  const item = x => {
    const d = el('details', 'ritem'), s = el('summary'); const ok = right(x.q, x.pick);
    const ic = icon(ok ? 'check' : 'x'); ic.style.color = ok ? 'var(--ok)' : 'var(--bad)';
    const txt = el('div'); const qt = el('div'); qt.append(el('span', 'qid', '#' + x.q.no), ' ' + x.q.q); txt.append(qt); if (!ok) { const a = el('div', 'ans'); a.append(el('span', 'fail', t('result.yourAnswer', { text: x.q.options[x.pick] }))); a.append(el('br'), el('span', 'pass', t('result.rightAnswer', { text: x.q.options[x.q.answer] }))); txt.append(a); }
    s.append(ic, txt); const body = el('div', 'body'); const art = artFor(x.q); if (art) body.append(art); if (ok) body.append(el('p', 'pass small', t('result.rightAnswer', { text: x.q.options[x.q.answer] }))); body.append(el('p', 'small', x.q.explain), refFor(x.q)); d.append(s, body); return d;
  };
  const group = (title, list, open, cls) => { if (!list.length) return; const g = el('details', 'rgrp ' + cls); g.open = open; const s = el('summary'); s.append(el('span', null, title), el('b', null, String(list.length))); const box = el('div', 'rgbody'); list.forEach(x => box.append(item(x))); g.append(s, box); l.append(g); };
  group(t('result.wrongGroup'), wrong, true, 'bad'); group(t('result.rightGroup'), quiz.list.filter(x => right(x.q, x.pick)), !wrong.length, 'good');
  quiz.lastWrong = wrong.map(x => x.q);
};
// Làm lại câu sai only repeats the last round's wrong questions; it never changes the saved test settings (Pine, Dec 21).
const goWrong = () => { const w = quiz.lastWrong; if (w && w.length) start(shuffle(w), { instant: true, kind: 'wrong' }); };
$('r-wrong').onclick = e => { if (e.detail < 2) guard(goWrong)(); }; // asks first if another tab has a test going
// Làm đề khác always runs the saved settings again.
$('r-again').onclick = e => { if (e.detail > 1) return; if (setup) guard(() => runSetup(setup))(); else show('home'); };

// Tùy chỉnh đề state. Default (Pine): 20 random questions from every topic, answers after each question.
const opt = { topics: new Set(), all: false, instant: true };
const pool = () => Q.filter(q => (!opt.topics.size || opt.topics.has(q.topic)) && (!$('common').checked || q.hot) && (!$('o-nums').checked || q.fact));
$('n').max = Q.length;
const want = () => Math.max(1, Math.min(parseInt($('n').value, 10) || 20, Q.length));
const num = () => opt.all ? pool().length : Math.min(want(), pool().length);
const NUMS = Q.filter(q => q.fact);
// Test settings: fixed when a test starts from a Luyện thi choice, kept (also across reloads) until another Luyện thi choice starts a test.
const SKEY = 'vndmv.setup.v1'; let setup = null;
try { setup = toNewest('setup', JSON.parse(localStorage.getItem(SKEY) || 'null')); } catch (e) { setup = null; }
// Test names come from this fixed list so they stay short on the test page (Pine, Dec 21).
const NAMES = { rand: 'names.random', nums: 'names.numbers', custom: 'names.custom', adult: 'names.exam', minor: 'names.exam', wrong: 'names.wrong' };
// A test stopped early keeps the count it started with ("Ôn 20 câu yếu").
const nameOf = x => x.kind === 'weak' ? t('names.weak', { n: x.early || x.list.length }) : t(NAMES[x.kind] || 'test.current');
const customPool = c => Q.filter(q => (!c.topics.length || c.topics.includes(q.topic)) && (!c.common || q.hot) && (!c.nums || q.fact));
const runSetup = s => {
  const o = { kind: s.kind, instant: true };
  if (s.kind === 'rand') return start(shuffle(Q).slice(0, 20), o);
  if (s.kind === 'nums') return start(shuffle(NUMS).slice(0, 20), o);
  if (s.kind === 'weak') { const L = shuffle(weakList()).slice(0, s.n); if (!L.length) return openWeak(); /* Làm đề khác with none left: the box says so */ return start(L, o); }
  if (s.kind === 'adult' || s.kind === 'minor') return start(shuffle(Q.filter(q => !q.age || q.age === s.kind)).slice(0, F[s.kind].questions) /* age-only questions stay in their own age's Thi thử (review item 10) */, { ...o, instant: false, pass: F[s.kind].passCorrect });
  if (s.kind === 'custom') { const p = customPool(s.c), n = s.c.all ? p.length : Math.min(s.c.n, p.length); return start(shuffle(p).slice(0, n), { ...o, instant: s.c.instant, topics: s.c.topics }); }
  show('home');
};
// The one place a Luyện thi choice starts, so the one place it asks about an unfinished test: after Bắt đầu, with the chosen settings kept in s (Pine, Dec 25).
const startSetup = s => guard(() => { setup = s; try { localStorage.setItem(SKEY, JSON.stringify({ format: FORMAT, ...s })); } catch (e) {} runSetup(s); })();
const goRand = () => startSetup({ kind: 'rand' });
const goNums = () => startSetup({ kind: 'nums' });
const goCustom = () => startSetup({ kind: 'custom', c: { topics: [...opt.topics], all: opt.all, n: want(), instant: opt.instant, common: $('common').checked, nums: $('o-nums').checked } });
const renderNums = () => {
  $('nums-intro').textContent = t('numbers.intro', { n: NUMS.length });
  const box = $('nums-list'); box.textContent = '';
  for (const k of topics) {
    const L = NUMS.filter(q => q.topic === k).sort((a, b) => a.no - b.no); if (!L.length) continue;
    box.append(el('h3', 'tsep', topicName(k)));
    for (const q of L) { const r = el('div', 'nrow'), w = el('span', 'nw', q.fact.what); w.append(el('small', 'mute', '#' + q.no)); r.append(w, el('b', 'nv', q.fact.value)); box.append(r); }
  }
};
// Starting anything while a test is unfinished asks first; the old test is dropped only when the new one starts.
const busy = () => !!(quiz && !quiz.done); let pending = null;
const refresh = () => { if (!(quiz && quiz.done)) quiz = fromSlot(); }; // read the unfinished test again, unless a result is on screen
const guard = f => () => { const s = fromSlot(); /* the saved test now, maybe from another tab */ if (s) { pending = f; $('busy-p').textContent = t('busy.named', { name: nameOf(s), i: s.list.filter(x => x.pick != null).length, n: s.list.length }); openBox($('busy-ask')); $('busy-no').focus(); } else f(); };
$('busy-no').onclick = () => { pending = null; $('busy-ask').close(); };
$('busy-yes').onclick = () => { $('busy-ask').close(); const f = pending; pending = null; if (f) f(); };
// Ôn câu yếu: only red/orange questions; each count is offered only when there are enough of them.
const weakList = () => Q.filter(q => ['r', 'y'].includes(level(q.id)));
const goWeakN = n => startSetup({ kind: 'weak', n });
const openWeak = () => {
  const W = weakList().length, seg = $('weak-seg'); seg.replaceChildren();
  $('weak-p').textContent = W ? t('weak.have', { n: W }) : t('weak.none');
  seg.classList.toggle('hide', !W); $('weak-yes').classList.toggle('hide', !W); $('weak-no').textContent = t(W ? 'common.cancel' : 'common.close'); $('weak-own').classList.add('hide');
  const opts = [10, 20, 50].map(n => ({ n, label: String(n), ok: W >= n })).concat([{ n: W, label: t('weak.all', { n: W }), ok: W > 0 }, { n: 0, label: t('weak.own'), ok: W > 0, own: true }]);
  let pick = [...opts.slice(0, 3)].reverse().find(o => o.ok && o.n <= 20) || opts[3];
  const inp = $('weak-n'); inp.max = W; inp.value = Math.min(W, 15);
  for (const o of opts) { const b = el('button', null, o.label); b.type = 'button'; b.disabled = !o.ok; b.setAttribute('aria-pressed', String(o === pick)); b.onclick = () => { pick = o; seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('weak-own').classList.toggle('hide', !o.own); if (o.own) inp.focus(); }; seg.append(b); }
  $('weak-yes').onclick = () => { const n = pick.own ? Math.max(1, Math.min(W, Math.round(+inp.value || 0))) : pick.n; $('weak-ask').close(); goWeakN(n); };
  openBox($('weak-ask'));
};
$('weak-no').onclick = () => $('weak-ask').close();
const openCustom = () => { resetCustom(); openBox($('custom-ask')); }; // always opens on the defaults (Pine, Dec 25)
$('custom-no').onclick = () => $('custom-ask').close();
$('custom-yes').onclick = () => { $('custom-ask').close(); goCustom(); };
$('o-nums').addEventListener('input', () => syncRandTitle());
$('go-rand').onclick = goRand; $('go-numsP').onclick = goNums; $('go-nums').onclick = goNums;
$('go-weak').onclick = openWeak; $('go-custom').onclick = openCustom;
// Làm tiếp and the note's "Tiếp tục ở tab này" open the test as saved now and take the key; if it ended elsewhere, Luyện thi.
const resume = () => { $('lock-ask').close(); refresh(); if (busy()) take(); show(busy() ? 'quiz' : 'home'); };
$('go-resume').onclick = resume; $('lock-here').onclick = resume;
$('lock-home').onclick = () => { $('lock-ask').close(); refresh(); show('home'); };
// Another tab took the key or changed the saved test: a test page shows the note; Luyện thi shows what's saved now.
const recheck = () => { if (cur === 'quiz') locked(); else if (cur === 'home') { refresh(); renderHome(); } };
// Another tab saved the stats: refresh the numbers on screen and nothing else, so the person stays where they are (Pine, Dec 25).
const syncStats = () => {
  const was = JSON.stringify(S); load(); if (JSON.stringify(S) === was) return;
  if (cur === 'bank') return freshBank();
  if (cur !== 'home' && cur !== 'stats') return;
  const y = window.scrollY, a = document.activeElement, back = !a ? '' : a.dataset.no ? `.srow[data-no="${a.dataset.no}"]` : a.id === 'go-stats' ? '#go-stats' : a.matches('#home-sum summary') ? '#home-sum summary' : '';
  if (cur === 'home') renderSum(); else renderStats();
  const f = back && document.querySelector(back); if (f) f.focus({ preventScroll: true }); // keyboard users keep their place
  window.scrollTo(0, y);
};
addEventListener('storage', e => { if (e.key === KEY) syncStats(); else if (e.key === LOCK || e.key === QKEY) recheck(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { syncStats(); recheck(); } }); // a phone may freeze a tab in the background, and it hears nothing then
// Test page: the header and the top block (down to the dots) stay put; a soft edge shows once the page scrolls under them.
const hdr = document.querySelector('header');
const syncHead = () => document.documentElement.style.setProperty('--hh', hdr.offsetHeight + 'px');
const syncScroll = () => document.body.classList.toggle('scrolled', window.scrollY > 4);
addEventListener('resize', syncHead); addEventListener('scroll', syncScroll, { passive: true });
// The (i) next to "Đề tự chọn": a small popup that closes on a tap anywhere else or on Esc.
const closePop = () => { $('q-setinfo').classList.add('hide'); $('q-set').setAttribute('aria-expanded', 'false'); };
$('q-set').onclick = e => { e.stopPropagation(); const open = $('q-setinfo').classList.toggle('hide') === false; $('q-set').setAttribute('aria-expanded', String(open)); };
document.addEventListener('click', e => { if (!e.target.closest('#q-setinfo')) closePop(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
$('q-info').onclick = () => { const open = $('qchips').classList.toggle('hide') === false; $('q-info').setAttribute('aria-expanded', String(open)); };
// Thi thử opens a short check first: pick the age group (remembered), then start. Nothing starts by accident.
const AGE = 'vndmv.age.v1';
let age = 'adult'; try { age = JSON.parse(localStorage.getItem(AGE) || '"adult"') === 'minor' ? 'minor' : 'adult'; } catch (e) {}
const setAge = a => {
  age = a; try { localStorage.setItem(AGE, JSON.stringify(a)); } catch (e) {}
  $('age-seg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.age === a)));
  const f = F[a];
  $('exam-fmt').textContent = t('exam.format', { n: f.questions, i: f.passCorrect });
};
$('age-seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setAge(b.dataset.age); });
setAge(age);
$('go-adult').onclick = () => { openBox($('exam-ask')); $('exam-yes').focus(); };
$('exam-no').onclick = () => $('exam-ask').close();
$('exam-yes').onclick = () => { $('exam-ask').close(); startSetup({ kind: age }); };
// The main button says what it will start; the line under "Số câu" says how many match and what the test will take.
const syncRandTitle = () => {
  const Y = pool().length, n = num(), hot = $('common').checked, T = [...opt.topics];
  $('custom-yes').textContent = !Y ? t('common.start') : t('custom.startCount', { n });
  $('o-tcount').textContent = Y ? t('custom.match', { n: Y }) : t('custom.noMatch');
  $('o-count').textContent = !Y ? ''
    : opt.all ? t('custom.willHave', { n: Y })
    : want() > Y ? t('custom.tooFew', { n: Y }) : t('custom.random', { i: n, n: Y });
  // counts larger than what's there are greyed out; the test then takes them all
  const effAll = opt.all || (Y && want() > Y);
  $('o-nseg').querySelectorAll('button').forEach(b => { const v = b.dataset.n; b.disabled = v !== 'all' && +v > Y; b.setAttribute('aria-pressed', String(effAll ? v === 'all' : +v === want())); });
  const changed = [(opt.all || want() !== 20) && 'n', T.length && 't', hot && 'h', $('o-nums').checked && 's', !opt.instant && 'i'].filter(Boolean);
  $('o-reset').classList.toggle('hide', !changed.length);
  $('custom-yes').disabled = !Y;
};
const pressOnly = (box, b) => box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
$('o-topics').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset.t;
  if (!k) opt.topics.clear(); else if (opt.topics.has(k)) opt.topics.delete(k); else opt.topics.add(k);
  $('o-topics').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.t ? opt.topics.has(x.dataset.t) : !opt.topics.size)));
  syncRandTitle();
});
$('o-nseg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; opt.all = b.dataset.n === 'all'; if (!opt.all) $('n').value = b.dataset.n; pressOnly($('o-nseg'), b); syncRandTitle(); });
$('n').addEventListener('input', () => { opt.all = false; const v = String(want()); $('o-nseg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.n === v))); syncRandTitle(); });
const setInstant = on => { opt.instant = on; $('o-inst-y').setAttribute('aria-pressed', String(on)); $('o-inst-n').setAttribute('aria-pressed', String(!on)); syncRandTitle(); };
$('o-inst-y').onclick = () => setInstant(true); $('o-inst-n').onclick = () => setInstant(false);
const resetCustom = () => { opt.topics.clear(); opt.all = false; $('n').value = '20'; $('common').checked = false; $('o-nums').checked = false; $('o-topics').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(!x.dataset.t))); pressOnly($('o-nseg'), $('o-nseg').querySelector('[data-n="20"]')); setInstant(true); };
$('o-reset').onclick = resetCustom;
$('common').addEventListener('input', syncRandTitle);


/* ---------- home summary ---------- */
const summary = () => { const seen = Q.filter(q => st(q.id).s), tot = seen.reduce((a, q) => a + st(q.id).s, 0), w = seen.reduce((a, q) => a + st(q.id).w, 0); return { seen: seen.length, tot, w }; };
const renderHome = () => {
  const on = busy(); $('go-resume').classList.toggle('hide', !on);
  if (on) $('resume-n').textContent = `${nameOf(quiz)} · ${quiz.list.filter(x => x.pick != null).length}/${quiz.list.length}`;
  renderSum();
};
const renderSum = () => {
  const s = summary(), h = $('home-sum'), head = el('div', 'sumhead'); head.append(el('h2', null, t('home.progress'))); h.replaceChildren(head);
  if (!s.seen) { h.append(el('p', 'mute small', t('home.noHistory'))); return; }
  const b = el('button', 'btn quiet', t('home.stats')); b.id = 'go-stats'; b.onclick = () => show('stats');
  const g = el('div', 'stats3'); const box = (v, k) => { const d = el('div'); d.append(el('b', null, v), el('span', null, t(k))); g.append(d); };
  box(`${s.seen}/${Q.length}`, 'home.answered'); box(Math.round(100 * (1 - s.w / s.tot)) + '%', 'home.correct'); box(String(weakList().length), 'home.weakCount'); h.append(g);
  const m = el('div', 'meter'), i = el('i'); i.style.width = (100 * s.seen / Q.length) + '%'; m.append(i); h.append(m);
  // Tiến độ folds to one line (Pine, Dec 22); open on desktop, and it stays as the person left it during a visit.
  const d = el('details'); d.open = homeOpen ?? wide.matches; d.ontoggle = () => { homeOpen = d.open; };
  const sm = el('summary'), pc = s.seen / Q.length, ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ring.setAttribute('class', 'sring'); ring.setAttribute('viewBox', '0 0 36 36'); ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = `<circle cx="18" cy="18" r="15"/><circle class="f" cx="18" cy="18" r="15" stroke-dasharray="${(pc * 94.25).toFixed(2)} 94.25"/>`; // a small ring for x/206 (Pine picked M1b, Dec 22)
  sm.append(ring, el('b', null, t('home.progress')), el('span', 'snum', t('common.ofQuestions', { i: s.seen, n: Q.length })), icon('chev', 'chev'));
  const foot = el('div', 'sumfoot'); foot.append(b); d.append(sm, g, m, foot); h.replaceChildren(d);
};
let homeOpen = null;

/* ---------- question bank ---------- */
try { localStorage.removeItem('vndmv.bankView.v1'); } catch (e) {} // the Theo chủ đề view was dropped (Pine, Dec 21)
let learn = false; const filt = { img: false, hot: false, weak: false, dmv: false, scene: false };
$('b-ftoggle').onclick = () => { const h = $('b-filters').classList.toggle('hide'); $('b-ftoggle').setAttribute('aria-expanded', String(!h)); };
$('m-test').onclick = () => { learn = false; $('m-test').setAttribute('aria-pressed', 'true'); $('m-learn').setAttribute('aria-pressed', 'false'); renderBank(); };
$('m-learn').onclick = () => { learn = true; $('m-learn').setAttribute('aria-pressed', 'true'); $('m-test').setAttribute('aria-pressed', 'false'); renderBank(); };
document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filt[b.dataset.f] = !filt[b.dataset.f]; b.setAttribute('aria-pressed', String(filt[b.dataset.f])); renderBank(); });
const tried = (p, q) => { const x = st(q.id); p.hidden = !x.s; p.textContent = x.s ? t('bank.history', { n: x.s, i: x.w }) : ''; };
const dotOf = (i, q) => { const lv = level(q.id); i.className = 'dot' + (lv ? ' ' + lv : ''); return i; };
let rows = []; // the questions listed now
const bankBody = (q, body) => {
  body.replaceChildren(chipsFor(q, true)); const art = artFor(q); if (art) body.append(art);
  body.append(el('p', 'optcap', t(learn ? 'bank.choices' : 'bank.chooseOne')));
  const box = el('div', 'options'); const order = shuffle(q.options.map((_, i) => i));
  order.forEach((oi, k) => { const b = optBtn(q, oi, k); box.append(b); if (!learn) b.onclick = () => { const ok = right(q, oi); markOpts(box, oi, q); record([q.id, ok]); const v = el('div', 'verdict'), h = el('div', 'v ' + (ok ? 'ok' : 'no')); h.append(icon(ok ? 'check' : 'x'), document.createTextNode(t(ok ? 'common.right' : 'common.wrong'))); v.append(h, el('p', null, q.explain), more(q)); body.append(v); }; });
  body.append(box);
  if (learn) { markOpts(box, -1, q); const v = el('div', 'verdict'); v.append(el('p', null, q.explain), more(q)); body.append(v); }
  const p = el('p', 'mute small tried'); tried(p, q); body.append(p);
};
try { localStorage.removeItem('vndmv.bank.open.v1'); } catch (e) {}
const btopics = new Set(); let bsort = 'id'; const shutTopics = new Set(topics); // topics start folded (review item 13); a search or filter opens them
const noWrong = () => { const s = summary(); return !s.seen || !s.w; };
const syncBankControls = () => {
  $('b-topics').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.t ? btopics.has(x.dataset.t) : !btopics.size)));
  $('b-tn').textContent = btopics.size ? ` ${t('bank.picked', { n: btopics.size })}` : ''; // so a scrolled chip list still says how many
  $('b-tsum').replaceChildren(...(btopics.size ? topics.filter(k => btopics.has(k)).map(topicName) : [t('bank.allTopics')]).map(x => el('span', 'tch', x)));
  $('b-tdet').querySelector('.tedit').lastChild.textContent = t($('b-tdet').open ? 'bank.done' : 'bank.pick');
  // "Sai nhiều nhất" and "Hay sai" need practice history: greyed, with one hint, only while there is none.
  // Also greyed, with its own hint, when there is history but no wrong answer yet (Pine, Dec 21).
  const sm = summary(), off = noWrong(); $('b-nohist').classList.toggle('hide', !off);
  $('b-nohist').textContent = t(!sm.seen ? 'bank.needBoth' : 'bank.needWrong');
  if (off) { if (bsort === 'hard') bsort = 'id'; filt.weak = false; }
  $('b-sort').querySelector('[value="hard"]').disabled = off; document.querySelector('[data-f="weak"]').disabled = off;
  $('b-sort').value = bsort;
  document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(filt[b.dataset.f])));
};
// Stats changed in another tab: new dots and "Bạn đã làm" lines only. The list keeps its order and rows until the next filter, sort or visit.
const freshBank = () => {
  for (const r of rows) { dotOf(r.dot, r.q); const p = r.body.querySelector('.tried'); if (p) tried(p, r.q); }
  if (!(noWrong() && (bsort === 'hard' || filt.weak))) syncBankControls(); // a filter in use stays on, even with its history cleared
};
const renderBank = () => {
  syncBankControls();
  const term = $('b-q').value.trim().toLowerCase(), so = bsort;
  const idm = term.match(/^#?(\d{1,3})$/), byNum = idm ? +idm[1] : null;
  let L = Q.filter(q => (!btopics.size || btopics.has(q.topic)) && (!term || (byNum != null ? q.no === byNum : (q.q + ' ' + q.options.join(' ')).toLowerCase().includes(term))) && (!filt.img || q.img) && (!filt.hot || q.hot) && (!filt.weak || ['r', 'y'].includes(level(q.id))) && (!filt.dmv || q.official) && (!filt.scene || q.imgKind === 'scene'));
  const nf = Object.values(filt).filter(Boolean).length + (btopics.size ? 1 : 0) + (so !== 'id' ? 1 : 0); $('b-fn').textContent = nf ? ` (${nf})` : '';
  const narrowed = !!(term || nf);
  L.sort((a, b) => a.no - b.no);
  if (so === 'hard') L.sort((a, b) => (rate(b.id) ?? -1) - (rate(a.id) ?? -1) || st(b.id).w - st(a.id).w);
  if (so === 'unseen') L.sort((a, b) => st(a.id).s - st(b.id).s);
  if (so === 'freq') L.sort((a, b) => b.hot - a.hot || b.official - a.official || b.sourceCount - a.sourceCount);
  // One count bar (Pine, Dec 21): plain with no filter; tinted, with the reset button, while filtering.
  // A sort alone hides nothing, so it keeps the plain bar.
  const filtered = !!(term || btopics.size || Object.values(filt).some(Boolean));
  $('b-count').replaceChildren(...(filtered ? [(() => { const s = el('span', 'fmark'); s.append(icon('filter'), el('span', 'vh', `${t('bank.filtering')} `), t('common.ofQuestions', { i: L.length, n: Q.length })); return s; })()] : [t('common.questions', { n: L.length })])); $('b-cbar').classList.toggle('on', filtered); $('b-reset').hidden = !filtered;
  // Theo số câu keeps the topic groups (each opens and closes); every other sort is one plain list (Pine, Dec 21).
  const grouped = so === 'id' && L.length > 1; $('b-fold').classList.toggle('hide', !grouped);
  const list = $('b-list'); list.replaceChildren(); rows = [];
  if (!L.length) { list.append(el('p', 'mute', t(filt.weak && !term && nf === 1 ? 'bank.noWeak' : 'bank.noMatch'))); return; }
  let lastT = null, grp = list;
  for (const q of L) {
    if (grouped && q.topic !== lastT) {
      lastT = q.topic; const topic = q.topic, n = L.filter(x => x.topic === topic).length, open = narrowed || !shutTopics.has(topic);
      const hd = el('h3', 'tsep'), b = el('button', 'tgt'); b.type = 'button'; b.setAttribute('aria-expanded', String(open));
      b.append(icon('chev', 'chev'), el('span', 'ttl', topicName(topic)), el('span', null, t('common.questions', { n }))); hd.append(b);
      grp = el('section', 'tblk' + (open ? '' : ' shut')); grp.dataset.topic = topic; grp.append(hd); list.append(grp);
      const g = grp; b.onclick = () => { const shut = g.classList.toggle('shut'); b.setAttribute('aria-expanded', String(!shut)); if (shut) shutTopics.add(topic); else shutTopics.delete(topic); };
    }
    const d = el('details', 'ritem'), s = el('summary'), dot = dotOf(el('i'), q);
    const row = el('div'); row.append(document.createTextNode(q.q));
    // Only the icon: the Ghi chú legend says what each icon means.
    if (q.img) { const sc = q.imgKind === 'scene', m = el('span', 'qmeta'); m.title = t(sc ? 'bank.scene' : 'bank.signPicture'); m.setAttribute('aria-label', m.title); m.append(icon(sc ? 'pen' : 'img')); row.append(m); }
    s.append(el('span', 'qid', '#' + q.no), dot, row); const body = el('div', 'body'); rows.push({ q, dot, body });
    d.append(s, body); d.addEventListener('toggle', () => { if (d.open) bankBody(q, body); });
    grp.append(d);
  }
};
$('b-q').addEventListener('input', renderBank);
$('b-tdet').addEventListener('toggle', () => { $('b-tdet').querySelector('.tedit').lastChild.textContent = t($('b-tdet').open ? 'bank.done' : 'bank.pick'); });
$('b-topics').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.t; if (!k) btopics.clear(); else if (btopics.has(k)) btopics.delete(k); else btopics.add(k); renderBank(); });
$('b-sort').addEventListener('change', () => { bsort = $('b-sort').value; renderBank(); });
$('b-openall').onclick = () => { shutTopics.clear(); renderBank(); };
$('b-closeall').onclick = () => { topics.forEach(k => shutTopics.add(k)); renderBank(); };
// One tap clears search, topics, sort and every filter chip (Pine's wording for the button).
const resetBank = () => { $('b-q').value = ''; btopics.clear(); bsort = 'id'; Object.keys(filt).forEach(k => { filt[k] = false; }); };
$('b-reset').onclick = () => { resetBank(); renderBank(); };

/* ---------- stats ---------- */
const renderStats = () => {
  const s = summary(), h = $('s-sum'); h.replaceChildren(el('h2', null, t('stats.overview')));
  if (!s.seen) h.append(el('p', 'mute small', t('stats.empty')));
  else { const g = el('div', 'stats3'); const box = (v, k) => { const d = el('div'); d.append(el('b', null, v), el('span', null, t(k))); g.append(d); }; box(`${s.seen}/${Q.length}`, 'stats.boxSeen'); box(String(s.tot), 'stats.boxAnswers'); box(Math.round(100 * (1 - s.w / s.tot)) + '%', 'stats.boxCorrect') /* same measure as Tiến độ (review item 20) */; box(String(weakList().length), 'stats.boxWeak'); h.append(g); }
  const tp = $('s-topics'); tp.replaceChildren(el('h2', null, t('stats.weakTopics')));
  const bt = topics.map(k => { const qs = Q.filter(q => q.topic === k && st(q.id).s), tot = qs.reduce((a, q) => a + st(q.id).s, 0), w = qs.reduce((a, q) => a + st(q.id).w, 0); return { k, tot, r: tot ? w / tot : 0 }; }).filter(x => x.tot).sort((a, b) => b.r - a.r);
  if (!bt.length) tp.append(el('p', 'mute small', t('stats.later')));
  for (const x of bt) { const row = el('div', 'tbar'), m = el('div', 'meter'), i = el('i'); i.style.width = Math.round(100 * x.r) + '%'; m.append(i); row.append(el('span', null, topicName(x.k)), m, el('span', 'mute', Math.round(100 * x.r) + '%')); tp.append(row); }
  const f = $('s-filter').value;
  const L = Q.filter(q => f === 'all' || (f === 'seen' ? st(q.id).s : st(q.id).w)).map(q => { const x = st(q.id); return { q, id: q.id, no: q.no, seen: x.s, rate: x.s ? x.w / x.s : -1, wrong: x.w, last: x.l == null ? -1 : x.l, streak: x.k || 0 }; });
  const so = $('s-sort').value;
  const cmp = { rate: (a, b) => b.rate - a.rate || b.wrong - a.wrong || a.no - b.no, id: (a, b) => a.no - b.no, seen: (a, b) => b.seen - a.seen || a.no - b.no, streak: (a, b) => (a.seen ? 0 : 1) - (b.seen ? 0 : 1) || a.streak - b.streak || b.rate - a.rate || a.no - b.no }[so];
  L.sort(cmp);
  const tb = $('s-body'); tb.replaceChildren();
  if (!L.length) tb.append(el('p', 'mute small', t('stats.none')));
  for (const r of L) {
    const b = el('button', 'srow'); b.dataset.no = r.no;
    const lv = level(r.id), qt = el('span', 'qt');
    qt.append(document.createTextNode(r.q.q), el('span', 'sline', r.seen ? t(r.last ? 'stats.lineRight' : 'stats.lineWrong', { n: r.seen, i: r.wrong, p: Math.round(100 * r.rate) }) + (r.streak > 1 ? ` ${t('stats.streak', { n: r.streak })}` : '') : t('level.new')));
    b.append(el('span', 'qid', '#' + r.no), el('i', 'dot' + (lv ? ' ' + lv : '')), qt);
    b.onclick = () => openInBank(r.q); tb.append(b);
  }
};
const openInBank = q => { resetBank(); $('b-q').value = '#' + q.no; show('bank'); const first = $('b-list').querySelector('details'); if (first) first.open = true; };
$('s-sort').oninput = renderStats;
$('s-filter').oninput = renderStats;
$('s-reset').onclick = () => { $('s-confirm').classList.remove('hide'); $('s-reset').classList.add('hide'); };
$('s-no').onclick = () => { $('s-confirm').classList.add('hide'); $('s-reset').classList.remove('hide'); };
$('s-yes').onclick = () => { change(() => { S = {}; }); $('s-no').onclick(); renderStats(); };

// The unfinished test as saved now (another tab may have changed it since this one loaded).
const fromSlot = () => { try { const r = toNewest('quiz', JSON.parse(localStorage.getItem(QKEY) || 'null')); const byId = new Map(Q.map(q => [q.id, q]));
  if (r && Array.isArray(r.ids) && r.ids.length && r.ids.every(id => byId.has(id))) {
    return { list: r.ids.map((id, k) => qItem(byId.get(id), (r.alts || [])[k], r.order[k], r.picks[k])), i: Math.min(r.i || 0, r.ids.length - 1), instant: !!r.instant, pass: r.pass || undefined, kind: r.kind, topics: Array.isArray(r.topics) ? r.topics : undefined, done: false };
  } } catch (e) { clearQuiz(); } return null; };
quiz = fromSlot();
// Restore the saved result (it wins over the address).
try { const saved = JSON.parse(localStorage.getItem(RKEY) || 'null'), r = toNewest('result', saved); const byId = new Map(Q.map(q => [q.id, q]));
  if (r && Array.isArray(r.ids) && r.ids.length && r.ids.every(id => byId.has(id)) && !busy()) {
    quiz = { list: r.ids.map((id, k) => qItem(byId.get(id), (r.alts || [])[k], r.order[k], r.picks[k])), i: 0, instant: true, pass: r.pass || undefined, early: r.early || 0, kind: r.kind, topics: Array.isArray(r.topics) ? r.topics : undefined, done: true };
    renderResult(); try { history.replaceState(null, '', '#result'); } catch (e) {}
  } else if (!isNewer(saved)) clearResult(); } catch (e) { clearResult(); }
fromHash();
if (cur === 'quiz') take(); // a reload, a copied tab or a phone reopening the test page carries on the saved test
// Offline + "add to home screen" only on the GitHub Pages copy (and localhost, for the offline test). Other copies (opened from disk or in a frame) skip it.
if ((location.protocol === 'https:' && /\.github\.io$/.test(location.hostname)) || location.hostname === 'localhost') {
  const ml = document.createElement('link'); ml.rel = 'manifest'; ml.href = 'manifest.webmanifest'; document.head.append(ml);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
