// TEMPORARY mockup code (Dec 30), taken off again: the Luyện thi tiles and the question list in Thống kê, laid over the real page.
export const HOME = {
  today: '',
  // Pine's idea: today's tile, the icon moved to the left of the text
  A: `.split .choice{min-height:64px;padding:10px 12px;justify-content:center}.split .choice b{flex-direction:row;align-items:center;gap:10px}.split .choice b .ico{flex:none}`,
  // same, icon box smaller, so the text gets more room
  B: `.split .choice{min-height:60px;padding:10px 8px 10px 10px;justify-content:center}.split .choice b{flex-direction:row;align-items:center;gap:8px}.split .choice b .ico{flex:none;width:20px;height:20px;padding:5px;border-radius:8px}`,
};
const LIST = `
#v-stats details.panel.ritem{margin:0 0 12px;border-radius:14px}
#v-stats details.panel.ritem[open]{border:1px solid var(--line);box-shadow:none;margin:0 0 12px}
#v-stats details.panel>summary{padding:14px 16px;align-items:center;min-height:52px;background:none;border:0;position:static}
#v-stats details.panel>summary b{font:700 1.1rem/1.2 var(--cond);flex:1}
#v-stats details.panel>summary .chev{transform:rotate(90deg);color:var(--mute);width:20px;height:20px}
#v-stats details.panel[open]>summary .chev{transform:rotate(-90deg)}
#v-stats details.panel>.body{padding:0 16px 14px}
.mk .chipsrow{display:flex;gap:6px;flex-wrap:wrap}
.mk .sortrow{display:flex;align-items:center;gap:10px;margin:10px 0 0;font-size:.88rem;color:var(--mute)}
.mk .sortrow select{flex:1;min-width:0;font-size:.95rem;color:var(--ink)}
.mk .legend{margin:12px 0 2px;gap:4px 12px}
.mk .one{display:flex;width:100%;gap:10px;text-align:left;align-items:flex-start;background:none;border:0;border-top:1px solid var(--line);padding:12px 0;cursor:pointer;color:inherit;min-height:44px}
.mk .one .tx{flex:1;min-width:0;line-height:1.4}
.mk .one .two{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mk .one .mt{display:flex;flex-wrap:wrap;gap:0 6px;align-items:center;color:var(--mute);font-size:.82rem;margin-top:3px}
.mk .one .mt b{color:var(--ink);font-weight:600}
.mk .one>.chev{flex:none;width:16px;height:16px;color:var(--mute);align-self:center}
.mk .score{flex:none;min-width:58px;text-align:right;align-self:center;font-size:.74rem;color:var(--mute);line-height:1.25}
.mk .score b{display:flex;justify-content:flex-end;align-items:center;gap:6px;font:700 1.2rem/1.2 var(--cond);color:var(--ink);font-variant-numeric:tabular-nums}
.mk .score .dot{margin:0}
.mk .cards{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.mk .cards .one{border:1px solid var(--line);border-radius:12px;padding:11px 12px}
.mk h2{margin:0}
.mk .ghead{display:flex;width:100%;align-items:center;gap:10px;min-height:50px;background:none;border:0;border-top:1px solid var(--line);padding:0;color:inherit;text-align:left;cursor:pointer;font:600 1rem/1.2 inherit}
.mk .ghead .dot{margin:0;transform:scale(1.25)}
.mk .ghead b{flex:1;font-weight:700}
.mk .ghead .cnt{color:var(--mute);font-variant-numeric:tabular-nums}
.mk .ghead .chev{width:20px;height:20px;color:var(--mute);transform:rotate(90deg)}
.mk .ghead.on .chev{transform:rotate(-90deg)}
.mk .gb{background:var(--soft);border-radius:12px;padding:0 12px;margin:0 0 10px}
.mk .gb .one:first-child{border-top:0}
.mk .hd{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:10px}
.mk .hd h2{flex:1 0 auto}
#v-stats .mk #s-reset{padding-left:0}
.mk .hd select{max-width:100%;font-size:.88rem;min-height:40px}

.mk .ln{display:flex;align-items:baseline;gap:4px 8px;color:var(--mute);font-size:.82rem;margin-top:3px;font-variant-numeric:tabular-nums}
.mk .ln .lt{flex:1;min-width:0}
.mk .ln .sc{flex:none;color:var(--ink);font-weight:600}
.mk .ln .no{flex:none}
.mk .no3{color:var(--mute);font:700 .85rem/1 var(--cond);margin-right:7px;font-variant-numeric:tabular-nums}
.mk .gb .tx{display:block}
`;
export const wearHome = (page, v) => page.evaluate(css => { let s = document.getElementById('mock'); if (!s) document.head.append((s = Object.assign(document.createElement('style'), { id: 'mock' }))); s.textContent = css; }, HOME[v]);
// rows: [{ no, q, s, w, l, k, lv }]; W: words
export const wearStats = (page, v, rows, W, open = ['r']) => page.evaluate(([v, rows, W, css, open]) => {
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const ico = (n, c) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'ico ' + (c || '')); s.innerHTML = `<use href="#i-${n}"/>`; return s; };
  const dot = l => el('i', 'dot' + (l ? ' ' + l : ''));
  const box = document.querySelector('#v-stats details.panel'), foot = [...box.querySelectorAll('.body > p, .body > .row:last-child')], sum = box.querySelector('summary');
  sum.append(ico('chev', 'chev'));
  const last = x => (x.l === 0 ? W.lastWrong : W.lastRight);
  const tried = rows.filter(x => x.s).sort((a, b) => b.w - a.w || b.w / b.s - a.w / a.s || a.no - b.no);
  const sort = () => document.getElementById('s-sort'), body = box.querySelector('.body');
  const chips = () => { const c = el('div', 'fchips'); W.filters.forEach((f, i) => { const b = el('button', null, f); b.setAttribute('aria-pressed', String(!i)); c.append(b); }); return c; };
  const sortRow = () => { const r = el('label', 'sortrow', W.sort); r.append(sort()); return r; };
  const legend = document.getElementById('s-legend'); legend.removeAttribute('style');
  const line = (x, { shape, two = false, chev } = {}) => {
    const b = el('button', 'one'), tx = el('span', 'tx'), mt = el('span', 'mt');
    tx.append(el('span', two ? 'two' : '', x.q)); mt.append(el('span', null, '#' + x.no));
    if (x.s) mt.append('·', el('b', null, W.wrong.replace('{i}', x.w).replace('{n}', x.s))); if (x.s > 1) mt.append('·', el('span', null, last(x)));
    tx.append(mt); if (shape) b.append(dot(x.lv)); b.append(tx); if (chev) b.append(ico('chev', 'chev')); return b;
  };
  const row2 = x => {
    const b = el('button', 'one'), tx = el('span', 'tx'), ln = el('span', 'ln'), sc = x.s ? el('span', 'sc', W.wrong.replace('{i}', x.w).replace('{n}', x.s)) : null, was = x.s > 1 ? last(x) : '', no = '#' + x.no;
    if (v === 'E3') tx.append(el('span', 'no3', no)); tx.append(x.q);
    if (v === 'E1') ln.append(el('span', 'lt', was ? `${no} · ${was}` : no), sc || '');
    if (v === 'E2') ln.append(el('span', 'lt', was), el('span', 'no', no + (sc ? ' ·' : '')), sc || '');
    if (v === 'E3') { if (sc) ln.append(el('span', 'lt', was), sc); }
    if (ln.childNodes.length && ln.textContent) tx.append(ln); b.append(tx); return b;
  };
  const wrap = el('div', 'mk');
  if (v === 'C') wrap.append(chips(), sortRow(), legend, ...tried.map(x => line(x, { shape: true, two: false })));
  if (v === 'D') {
    const cards = el('div', 'cards');
    for (const x of tried) { const b = el('button', 'one'), tx = el('span', 'tx'), mt = el('span', 'mt'), sc = el('span', 'score'), n = el('b'); tx.append(el('span', '', x.q)); mt.append(el('span', null, '#' + x.no), '·', el('span', null, last(x))); tx.append(mt); n.append(dot(x.lv), `${x.w}/${x.s}`); sc.append(n, W.times); b.append(tx, sc); cards.append(b); }
    wrap.append(chips(), sortRow(), legend, cards);
  }
  if (v[0] === 'E') {
    const p = el('div', 'panel mk'), hd = el('div', 'hd'); hd.append(el('h2', null, sum.querySelector('b').textContent)); p.append(hd);
    for (const [k, name] of [['r', W.weak], ['y', W.mixed], ['g', W.good], ['', W.new]]) {
      const list = (k ? tried : rows).filter(x => x.lv === k); if (!list.length) continue;
      const on = open.includes(k), h = el('button', 'ghead' + (on ? ' on' : '')); h.append(dot(k), el('b', null, name), el('span', 'cnt', String(list.length)), ico('chev', 'chev')); p.append(h);
      if (on) { const g = el('div', 'gb'); g.append(...list.map(x => row2(x))); p.append(g); }
    }
    const f = el('div'); f.style.marginTop = '10px'; f.append(...foot); p.append(f); box.replaceWith(p); return;
  }
  body.replaceChildren(wrap, ...foot);
}, [v, rows, W, LIST, open]);
