// TEMPORARY mockup, taken off again: the boxes and the shared "Loại câu hỏi" filter as they could look.
const PICK = '--pick:light-dark(#dcefe3,#1c3f2e)';
export const CSS = {
  // 1 and 2: same edges, equal or stacked action buttons, 24 px above them
  A: `dialog.ask,dialog.ask.wide,dialog.ask#lock-ask{width:min(94vw,440px);max-width:none}
  dialog.ask p{margin:0 0 12px}dialog.ask p.olab{margin:0 0 8px}dialog.ask .seg{display:flex;flex-wrap:nowrap;margin:0!important}dialog.ask .seg + p{margin:8px 0 0}#custom-ask .ocount{margin:8px 0 0}
  dialog.ask .seg button{flex:1 1 auto;justify-content:center;padding:0 6px}#age-seg button,#age-seg:lang(es) button{flex:1 1 0;padding:0 4px}
  #weak-seg,#weak-seg:lang(es){flex-wrap:wrap;gap:1px;background:var(--line)}#weak-seg>span{display:flex;flex:1 1 auto;gap:1px}#weak-seg>span button{flex:1 1 0;padding:0 10px;background-color:var(--surface)}#weak-seg>span button[aria-pressed=true]{background-color:var(--sign)}#weak-ask .field{margin-top:8px}#weak-seg button:disabled{opacity:1!important;color:color-mix(in srgb,var(--ink) 40%,transparent)}
  #custom-ask .ogrp .row .seg{flex:1 1 auto}.fchips button{padding:0 10px}
  dialog.ask>.row,dialog.ask#lock-ask>.row,.rbtns{display:flex;flex-direction:row;flex-wrap:wrap-reverse;gap:8px;margin-top:24px}.rbtns{flex-wrap:wrap}
  dialog.ask>.row .btn,dialog.ask#lock-ask>.row .btn,.rbtns .btn{flex:1 1 calc(50% - 4.1px);width:auto;min-width:fit-content;padding:10px 8px;justify-content:center;text-align:center;white-space:nowrap}
  @media(max-width:359.98px){dialog.ask>.row .btn,.rbtns .btn{font-size:.92rem;padding:10px 6px}}
  #v-about .seg{display:flex}#v-about .seg button{flex:1 1 auto;padding:0 6px}
  #s-confirm:not(.hide){display:flex;gap:8px;width:100%}#s-confirm .btn{flex:1 1 0;justify-content:center;white-space:nowrap;padding:10px 8px;min-height:48px;border-color:var(--line);color:var(--ink);font-weight:600}`,
  // the action buttons of the tall box stay in view
  S: `#custom-ask>.row{position:sticky;bottom:-18px;margin:16px -18px -18px!important;padding:14px 18px 18px;background:var(--surface);border-top:1px solid var(--line);z-index:2}`,
  // round 2: the solid green "Hiện toàn bộ câu hỏi"
  G: `#b-cbar.on #b-reset{background:var(--sign);border:1px solid var(--sign);color:#fff;font-weight:600}`,
  // round 2, found by measuring: 48 px for every button but the header's two, 24 px above every pair, the picker's chosen language
  C: `.fchips button{padding:0 9px}`,
  R: `#q-quit,#stats-back,#s-reset,#home-sum .btn{min-height:48px!important}#home-sum .btn{min-width:64px}.rbtns{margin-top:24px}#s-each>.row{margin-top:24px}`,
  O: `.rbtns{margin-top:16px}`,
  K: `:root{${PICK}}.picker label:has(:checked){background:var(--pick)}`,
  W: `.box{width:min(100%,440px)!important}h1{margin-bottom:24px!important}.row{flex-direction:row!important;flex-wrap:wrap-reverse;gap:8px!important}button{flex:1 1 calc(50% - 4.1px)!important;width:auto!important;min-width:fit-content;padding:10px 8px!important;white-space:nowrap}`,
  // option: a thin line above the action buttons
  L: `dialog.ask>.row,dialog.ask#lock-ask>.row{margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}`,
  // option: a paler chosen choice
  P: `:root{${PICK}}.seg button[aria-pressed=true]{background-color:var(--pick)!important;color:var(--langtx);font-weight:700;box-shadow:inset 0 0 0 1.5px var(--sign);border-radius:7px}
  .tchips button[aria-pressed=true],.fchips button[aria-pressed=true]{background:var(--pick);color:var(--langtx);border-color:var(--sign);box-shadow:inset 0 0 0 .5px var(--sign)}.fchips button[aria-pressed=true]{font-weight:400;-webkit-text-stroke:.45px currentColor}`,
};
export const css = (page, ...names) => page.evaluate(all => {
  document.querySelectorAll('style.mock').forEach(s => s.remove());
  for (const c of all) { const s = document.createElement('style'); s.className = 'mock'; s.textContent = c; document.head.append(s); }
}, names.map(n => CSS[n]));
export const TEXT = {
  vi: { sit: 'Xử lý tình huống', pic: 'Câu hỏi có hình', nums: 'Có số cần nhớ', gray: '"Hay sai" dùng được sau khi bạn làm bài.', none: null },
  en: { sit: 'Road situations', pic: 'Question with a picture', nums: 'With key number', gray: '"Often missed" works once you\'ve answered some questions.', none: 'No questions match. Add a topic or remove a choice.' },
  es: { sit: 'Situaciones de manejo', pic: 'Pregunta con imagen', nums: 'Con números clave', gray: '"Muchos errores" funciona después de contestar preguntas.', none: 'Ninguna pregunta coincide. Agregue un tema o quite una opción.' },
};
export const twoRows = page => page.evaluate(() => { const s = document.querySelector('#weak-seg'), b = [...s.children]; for (const part of [b.slice(0, 3), b.slice(3)]) { const g = document.createElement('span'); g.append(...part); s.append(g); } });
export const chip = (page, X) => page.evaluate(X => {
  const box = document.querySelector('#b-filters .fchips'), by = k => box.querySelector(`[data-f="${k}"]`), scene = by('scene'), n = scene.cloneNode();
  n.dataset.f = 'nums'; n.textContent = X.nums; scene.dataset.f = 'situation'; scene.textContent = X.sit; by('hot').after(n); // Có hình, Thường gặp, Có số cần nhớ / Hay sai, Đề mẫu DMV, Xử lý tình huống
}, X);
// one picture icon: the list, Ghi chú and the captions
export const oneIcon = (page, X) => page.evaluate(X => {
  document.querySelectorAll('.qmeta use, figcaption use').forEach(u => u.setAttribute('href', '#i-img'));
  const prev = document.querySelector('#b-gfold .gprev'), leg = document.querySelector('#b-legend'); prev.lastElementChild.remove(); leg.lastElementChild.remove(); leg.lastElementChild.lastChild.textContent = X.pic;
}, X);
export const chip5 = (page, X) => page.evaluate(X => { const s = document.querySelector('#b-filters [data-f="scene"]'); s.dataset.f = 'nums'; s.textContent = X.nums; }, X);
export const both = (page, count) => page.evaluate(count => { document.querySelector('[data-f="nums"]').setAttribute('aria-pressed', 'true'); document.getElementById('b-fn').textContent = ' (2)'; const m = document.querySelector('#b-count .fmark'); m.lastChild.textContent = count; }, count);
// the filter in Tự tạo đề, in place of the two checkboxes; on: the chosen chips
export const filter = (page, on, x) => page.evaluate(([on, x]) => {
  const $ = id => document.getElementById(id), box = document.querySelector('#custom-ask'), first = box.querySelector('.ogrp');
  box.querySelectorAll('.field').forEach(f => { f.style.display = 'none'; });
  let g = $('mock-kind');
  if (!g) { g = document.createElement('div'); g.className = 'ogrp'; g.id = 'mock-kind'; const old = document.querySelector('#b-filters .fgrp:last-of-type'); g.append(old.querySelector('.olab').cloneNode(true), old.querySelector('.fchips').cloneNode(true)); const p = document.createElement('p'); p.className = 'mute small'; p.style.margin = '8px 0 0'; g.append(p, $('o-tcount')); first.after(g); }
  const weak = g.querySelector('[data-f="weak"]'); weak.disabled = !!x.gray; g.querySelector('.mute').textContent = x.gray || ''; g.querySelector('.mute').hidden = !x.gray;
  g.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(on.includes(b.dataset.f))));
  for (const [id, k] of [['common', 'hot'], ['o-nums', 'nums']]) { $(id).checked = on.includes(k) && !x.none; $(id).dispatchEvent(new Event('input')); } // the real counts
  if (x.none) { $('o-tcount').textContent = x.none; $('o-count').textContent = ''; $('custom-yes').textContent = x.start; $('custom-yes').disabled = true; document.querySelectorAll('#o-nseg button').forEach(b => { b.disabled = b.dataset.n !== 'all'; }); }
  else $('custom-yes').textContent = x.start + ' (' + $('custom-yes').textContent.match(/\d+/)[0] + ')';
  if (on.length) $('o-reset').classList.remove('hide');
}, [on, x]);
