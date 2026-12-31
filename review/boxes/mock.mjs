// TEMPORARY mockup, taken off again: the boxes and the shared "Loại câu hỏi" filter as they could look.
const PICK = '--pick:light-dark(#dcefe3,#1c3f2e)';
export const CSS = {
  // 1 and 2: same edges, equal or stacked action buttons, 24 px above them
  A: `dialog.ask{width:min(92vw,380px)}dialog.ask.wide{width:min(94vw,440px)}dialog.ask#lock-ask{width:min(92vw,380px)}
  dialog.ask p{margin-bottom:12px}dialog.ask .seg{margin:0 0 8px!important}dialog.ask .seg + p{margin-bottom:0}
  dialog.ask>.row,dialog.ask#lock-ask>.row{display:flex;flex-direction:row;flex-wrap:wrap-reverse;gap:8px;margin-top:24px}
  dialog.ask>.row .btn,dialog.ask#lock-ask>.row .btn{flex:1 1 calc(50% - 5px);width:auto;min-width:fit-content;padding:10px 12px;justify-content:center;text-align:center;white-space:nowrap}
  dialog.ask .seg{display:flex;flex-wrap:nowrap}dialog.ask .seg button{flex:1 1 auto;justify-content:center;padding:0 6px}
  #age-seg button,#age-seg:lang(es) button{flex:1 1 0;padding:0 4px}
  #weak-seg,#weak-seg:lang(es){flex-wrap:wrap}#weak-seg>span{display:flex;flex:1 1 auto}#weak-seg>span button{flex:1 1 0;padding:0 10px}
  #custom-ask .ogrp .seg{margin:0!important}#custom-ask .ogrp .row .seg{flex:1 1 auto}#custom-ask .fchips{gap:8px}`,
  // the action buttons of the tall box stay in view
  S: `#custom-ask>.row{position:sticky;bottom:0;margin:16px -18px -18px!important;padding:14px 18px 18px;background:var(--surface);border-top:1px solid var(--line);z-index:2}`,
  // option: a thin line above the action buttons
  L: `dialog.ask>.row,dialog.ask#lock-ask>.row{margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}`,
  // option: a paler chosen choice
  P: `:root{${PICK}}.seg button[aria-pressed=true]{background:var(--pick);color:var(--langtx);font-weight:700;box-shadow:inset 0 0 0 1.5px var(--sign);border-radius:7px}
  .tchips button[aria-pressed=true],.fchips button[aria-pressed=true]{background:var(--pick);color:var(--langtx);border-color:var(--sign);box-shadow:inset 0 0 0 .5px var(--sign);font-weight:700}`,
};
export const css = (page, ...names) => page.evaluate(all => {
  document.querySelectorAll('style.mock').forEach(s => s.remove());
  for (const c of all) { const s = document.createElement('style'); s.className = 'mock'; s.textContent = c; document.head.append(s); }
}, names.map(n => CSS[n]));
export const TEXT = {
  vi: { nums: 'Có số cần nhớ', gray: '"Hay sai" dùng được sau khi bạn làm bài.', none: null },
  en: { nums: 'With key number', gray: '"Often missed" works once you\'ve answered some questions.', none: 'No questions match. Add a topic or remove a choice.' },
  es: { nums: 'Con números clave', gray: '"Muchos errores" funciona después de contestar preguntas.', none: 'Ninguna pregunta coincide. Agregue un tema o quite una opción.' },
};
export const twoRows = page => page.evaluate(() => { const s = document.querySelector('#weak-seg'), b = [...s.children]; for (const part of [b.slice(0, 3), b.slice(3)]) { const g = document.createElement('span'); g.append(...part); s.append(g); } });
export const chip = (page, text) => page.evaluate(text => { const b = document.querySelector('#b-filters [data-f="scene"]').cloneNode(); b.dataset.f = 'nums'; b.textContent = text; document.querySelector('#b-filters .fchips').append(b); }, text);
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
  if (on.length) $('o-reset').classList.remove('hide');
}, [on, x]);
