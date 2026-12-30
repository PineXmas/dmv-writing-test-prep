// TEMPORARY, taken off again: mockups of small touches from the app icon, laid over the app's own page. Each one shows only with its class on <html>.
import { readFileSync } from 'node:fs';
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const svg = (box, inside) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${box}'>${inside}</svg>`;
export const ICON = Object.fromEntries(['small', 'medium'].map(n => [n, 'data:image/svg+xml,' + encodeURIComponent(readFileSync(`review/icon/${n}.svg`, 'utf8'))]));

const check = `<path d='M4.3 8.5 7 11.1 11.7 5.6' fill='none' stroke='#fff' stroke-width='2.7' stroke-linecap='round' stroke-linejoin='round'/>`;
const cross = `<path d='M5.3 5.3 10.7 10.7M10.7 5.3 5.3 10.7' fill='none' stroke='#fff' stroke-width='2.5' stroke-linecap='round'/>`;
const shine = `<path d='M3.4 7.2A4.9 4.9 0 0 1 6.3 3.6' fill='none' stroke='#fff' stroke-opacity='.9' stroke-width='1.5' stroke-linecap='round'/>`;
const RED = '#ff7a63,#d9261f', YELLOW = '#ffe070,#f0a400', GREEN = '#4fe08d,#0b9a50';
const lamp = (mark, colours) => `${uri(svg('0 0 16 16', mark))} center/100% no-repeat,linear-gradient(140deg,${colours})`;

// The icon's light with one lamp on, for the result.
const G = (id, [a, b]) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const light = ok => {
  const flap = (y, s) => `<path transform="translate(20 ${y}) scale(${s} 1)" d="M11 0h6.2q1.4 0 .8 1.6l-2.6 6.8q-.5 1-1.8 1H11z" fill="url(#ty)" stroke="#232a27" stroke-width="1.6" stroke-linejoin="round"/>`;
  const off = (y, c) => `<circle cx="20" cy="${y}" r="7.6" fill="${c}"/>`;
  const on = (y, g, mark) => `<circle cx="20" cy="${y}" r="8.6" fill="url(#${g})"/><g transform="translate(${20 - 8.6} ${y - 8.6}) scale(1.075)">${mark}</g>`;
  return `<svg class="tlight" viewBox="0 0 40 68" aria-hidden="true"><defs>${G('ty', ['#ffe06a', '#f2a900'])}${G('tr', RED.split(','))}${G('tg', GREEN.split(','))}</defs>` +
    [8, 28, 48].map(y => flap(y, 1) + flap(y, -1)).join('') +
    `<rect x="5" y="1" width="30" height="66" rx="9" fill="#232a27"/><rect x="6.8" y="2.8" width="26.4" height="62.4" rx="7.4" fill="url(#ty)"/><rect x="9" y="5" width="22" height="58" rx="5.4" fill="#232a27"/>` +
    (ok ? off(15, '#5a2f2b') + off(34, '#5c4a1c') + on(53, 'tg', check) : on(15, 'tr', cross) + off(34, '#5c4a1c') + off(53, '#1f4d36')) + '</svg>';
};
// The icon's hills and road.
const hills = `<svg class="hills" viewBox="0 0 356 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<path class="h1" d="M0 120V54C60 32 112 42 162 60C216 78 264 38 356 22V120Z"/><path class="h2" d="M0 120V70C52 56 112 60 172 71C240 82 292 56 356 50V120Z"/><rect class="h3" y="76" width="356" height="44"/>
<path class="rd" d="M160 76h36l70 44H90z"/><path class="ed" d="M162.500 76h2L99 120h-6zM191.500 76h2L263 120h-6z"/><path class="ye" d="M177.200 79h1.600l.5 6h-2.600zM176.400 89h3.200l.8 9h-4.800zM175.200 102h5.600l1 10h-7.600z"/></svg>`;
// A plain pencil in the colours of the icon's.
const pencil = `<svg class="pencil" viewBox="0 0 64 64" aria-hidden="true"><defs>${G('py', ['#ffe47d', '#f2a900'])}${G('pw', ['#fff0d2', '#f3c788'])}</defs><g transform="rotate(38 32 32)" stroke-linejoin="round"><path d="M23 5h18v36L32 59 23 41z" fill="#232a27" stroke="#232a27" stroke-width="6"/><path d="M23 5h18v7H23z" fill="#ff7a63"/><path d="M23 14h18v26H23z" fill="url(#py)"/><path d="M23 42h18L32 59z" fill="url(#pw)"/><path d="M28.300 52h7.400L32 59z" fill="#5b4a36"/><path d="M27 18v13" stroke="#fff" stroke-opacity=".85" stroke-width="2.600" stroke-linecap="round"/></g></svg>`;

export const CSS = `
.appicon,.hills,.pencil,.tlight,.bigicon{display:none}
/* 1 title */
.t-title .appicon{display:block;width:40px;height:40px;border-radius:10px;flex:none;margin-right:6px}
@media(max-width:374.98px){.t-title .appicon{display:none}}
@media(min-width:375px) and (max-width:479.98px){.t-title body:not(.testing,.onresult) header .wrap{display:grid;grid-template-columns:auto 1fr auto!important;gap:0}
.t-title body:not(.testing,.onresult) header .appicon{grid-area:1/1;align-self:center;margin-right:10px}.t-title body:not(.testing,.onresult) header .brand{grid-area:1/2}
.t-title body:not(.testing,.onresult) #go-theme{grid-area:1/3!important;align-self:start;margin-top:-10px}.t-title body:not(.testing,.onresult) #go-lang{grid-area:2/2!important;justify-self:start;margin:-4px 0 -9px;position:relative}.t-title #v-home{min-height:calc(100dvh - 156px)}}
.t-title body.testing .appicon,.t-title body.onresult .appicon{display:none}
/* 2 picker */
.t-picker .bigicon{display:block;width:104px;height:104px;border-radius:24px;margin:0 auto 12px}.t-picker .picker .bubbles{display:none}
/* 3 signal strip */
.t-strip #qdots:not(.bar){padding:3.5px 7.5px;border:1.5px solid transparent;background:linear-gradient(160deg,#3d4844,#171d1b) padding-box,linear-gradient(160deg,#ffe06a,#f2a900) border-box;box-shadow:0 0 0 1.5px #232a27}
.t-strip #qdots:not(.bar) i.ok{background:${lamp(check, GREEN)};box-shadow:none}
.t-strip #qdots:not(.bar) i.no{background:${lamp(cross, RED)};box-shadow:none}
.t-strip #qdots:not(.bar) i.cur{background:${lamp(shine, YELLOW)};box-shadow:0 0 6px rgb(255 200 40 / .75)}
/* 4 hills */
.t-hills #v-home .hillbox{flex:1 1 0;min-height:0;max-height:120px;margin:auto 0 -12px;container-type:size;-webkit-mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
.hillbox{pointer-events:none}.t-hills #home-sum{margin-top:0!important;position:relative}
.t-hills #v-home .split{margin-bottom:8px}
@container (min-height:64px){.t-hills .hills{display:block;width:100%;height:100%}}
.hills .h1{fill:light-dark(#d3e8dc,#19302a)}.hills .h2{fill:light-dark(#bcddca,#1b3b30)}.hills .h3{fill:light-dark(#a5d0b8,#1d4536)}.hills .rd{fill:light-dark(#8b9893,#333c39)}.hills .ed{fill:light-dark(#fff,#8d9995)}.hills .ye{fill:light-dark(#ffd23f,#c79a1c)}
@media(min-width:760px){.t-hills #v-home .hillbox{display:none}}
/* 5 result */
.t-result .rres .ico{display:none}.t-result .tlight{display:block;width:34px;height:58px;margin:0 2px 0 -2px}.t-result .rres{padding-top:8px;gap:10px}
/* 6 pencil */
.t-pencil .pencil{display:block;width:44px;height:44px;flex:none}.t-pencil #home-sum:has(.pencil){display:grid;grid-template-columns:1fr auto;align-items:center}.t-pencil #home-sum .pencil{grid-area:1/2/3/3}
/* 7 lane */
.t-lane #home-sum .meter,.t-lane .dots.bar{box-shadow:none;border-block:1px solid light-dark(#fff,#aab4b0);height:12px;border-radius:0;outline:1.5px solid var(--road)}
.t-lane #home-sum .meter::after,.t-lane .dots.bar::after{background:repeating-linear-gradient(90deg,#ffc81e 0 14px,transparent 14px 26px);opacity:1}
.t-lane #home-sum .meter i{border-radius:0}
`;
// Puts in what the touches need; safe to call again after the page redraws a part.
export const lay = page => page.evaluate(({ css, icon, hills, pencil, pass, fail }) => {
  const $ = s => document.querySelector(s), add = (h, where, el) => { if (el) el.insertAdjacentHTML(where, h); };
  if (!$('#mock')) { const s = document.createElement('style'); s.id = 'mock'; s.textContent = css; document.head.append(s); }
  if (!$('.appicon')) add(`<img class="appicon" src="${icon.small}" alt="">`, 'beforebegin', $('header .brand'));
  if (!$('.bigicon')) add(`<img class="bigicon" src="${icon.medium}" alt="">`, 'beforebegin', $('.bubbles'));
  if (!$('.hillbox')) add(`<div class="hillbox">${hills}</div>`, 'beforebegin', $('#home-sum'));
  if (!$('.pencil') && $('#home-sum > .sumhead')) add(pencil, 'beforeend', $('#home-sum'));
  const r = $('.rres'); if (r && !$('.tlight')) add(r.classList.contains('pass') ? pass : fail, 'afterbegin', r);
}, { css: CSS, icon: ICON, hills, pencil, pass: light(true), fail: light(false) });
export const wear = (page, ...touches) => page.evaluate(t => { document.documentElement.className = t.map(x => 't-' + x).join(' '); }, touches);
