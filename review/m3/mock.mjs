// The parts that don't exist yet, put into the real page from outside: src/ stays untouched.
export const NAMES = { vi: 'Tiếng Việt', en: 'English', es: 'Español' };
const WORDS = { vi: { change: 'Đổi ngôn ngữ', head: 'Ngôn ngữ' }, en: { change: 'Change language', head: 'Language' }, es: { change: 'Cambiar idioma', head: 'Idioma' } };
export const GLOBE = '<circle cx="12" cy="12" r="9"/><path d="M3.2 12h17.6M12 3c3.6 3.4 3.6 14.6 0 18M12 3c-3.6 3.4-3.6 14.6 0 18"/>';
export const CSS = `
#go-lang{margin-left:auto}#go-lang+#go-theme{margin-left:0}
header .wrap{position:relative;flex-wrap:nowrap}header .hico{flex:none}
/* English title on a phone: 2 = two lines (as it wraps), S = a little smaller, one line */
body.t-S header h1{font-size:1.28rem}
.lmenu{position:absolute;right:6px;top:100%;z-index:9;min-width:190px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:4px;box-shadow:0 6px 20px rgb(0 0 0 / .2)}
.lmenu button{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;min-height:48px;padding:0 12px;border:0;border-radius:8px;background:none;text-align:left;cursor:pointer}
.lmenu button[aria-checked=true]{color:var(--signtx);font-weight:600}
#go-lang[aria-expanded=true]{color:var(--signtx)}
header .hico.code{gap:5px;padding:0 6px;font:700 .95rem var(--cond)}
.lbox{border:2px solid currentColor;border-radius:7px;padding:4px 6px 2px;font:700 .95rem/1 var(--cond)}
.setrow+.setrow{margin-top:16px}`;
// icon: 'globe' (a menu), 'code' (globe + letters, a menu), 'letters' (the letters alone, switches at once)
export const addParts = (page, { lang, icon = 'globe', open = false, langs = ['vi', 'en'], title = lang === 'vi' ? '' : 'S' }) =>
  page.evaluate(([lang, icon, open, langs, title, NAMES, W, GLOBE, CSS]) => {
    const $ = id => document.getElementById(id), make = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
    document.head.append(make(`<style>${CSS}</style>`));
    if (title === 'short') document.querySelector('header h1').textContent = 'DMV Test Practice'; else if (title) document.body.classList.add(`t-${title}`);
    const globe = `<svg class="ico" viewBox="0 0 24 24">${GLOBE}</svg>`, code = lang.toUpperCase();
    const b = make(`<button class="btn quiet hico ${icon === 'code' ? 'code' : ''}" id="go-lang" aria-expanded="${open}" aria-label="${W[lang].change}">${icon === 'letters' ? `<span class="lbox">${code}</span>` : globe + (icon === 'code' ? code : '')}</button>`);
    $('go-theme').before(b);
    if (open) $('go-theme').after(make(`<div class="lmenu" role="menu">${langs.map(l => `<button role="menuitemradio" aria-checked="${l === lang}" lang="${l}">${NAMES[l]}${l === lang ? '<svg class="ico"><use href="#i-check"/></svg>' : ''}</button>`).join('')}</div>`));
    const panel = document.querySelector('#v-about .panel'); // Giao diện
    panel.prepend(make(`<div class="setrow" style="margin-bottom:16px"><h2>${W[lang].head}</h2><div class="seg">${langs.map(l => `<button aria-pressed="${l === lang}" lang="${l}">${NAMES[l]}</button>`).join('')}</div></div>`));
  }, [lang, icon, open, langs, title, NAMES, WORDS, GLOBE, CSS]);
// Above the title. The globe is the language icon; the bubbles hold a Vietnamese and an English letter.
const IMAGES = {
  globe: `<svg class="pimg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">${GLOBE}</svg>`,
  bubbles: `<svg class="pimg wide" viewBox="0 0 104 76" aria-hidden="true"><path d="M10 3h42a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8H26L14 54V43h-4a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8z" fill="var(--sign)"/><path d="M52 23h42a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-4v11L78 63H52a8 8 0 0 1-8-8V31a8 8 0 0 1 8-8z" fill="var(--surface)" stroke="var(--signtx)" stroke-width="3"/><text x="24" y="33" text-anchor="middle" font-family="Overpass" font-weight="800" font-size="27" fill="#fff">ă</text><text x="73" y="53" text-anchor="middle" font-family="Overpass" font-weight="800" font-size="27" fill="var(--signtx)">A</text></svg>`,
};
// The page at the main address for someone new. device = the phone's language, which comes first.
export const picker = (style, { device, design, langs = ['vi', 'en'], image = 'globe' }) => {
  const ABOUT = { vi: 'Luyện thi viết DMV California', en: 'California DMV written test practice', es: 'Práctica del examen teórico del DMV' };
  const order = [device, ...langs.filter(l => l !== device)], check = '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', go = '<svg class="ico" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
  const rows = design === 1
    ? order.map((l, i) => `<a class="lrow ${i ? '' : 'first'}" lang="${l}" href="${l}/"><span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span>${go}</a>`).join('')
    : order.map((l, i) => `<label class="lrow pick ${i ? '' : 'on'}" lang="${l}"><span><b>${NAMES[l]}</b><small>${ABOUT[l]}</small></span>${i ? '<i class="ring"></i>' : `<i class="ring on">${check}</i>`}</label>`).join('') + `<button class="btn primary block">${{ vi: 'Tiếp tục', en: 'Continue', es: 'Continuar' }[device]}</button>`;
  const title = { vi: 'Chọn ngôn ngữ', en: 'Choose your language', es: 'Elija su idioma' };
  const later = { vi: 'Đổi lúc nào cũng được bằng biểu tượng này.', en: 'Change it any time with this icon.' };
  return `<!doctype html><html lang="${device}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${style}
body{padding:0}main.pk{min-height:100vh;box-sizing:border-box;max-width:420px;margin:0 auto;padding:24px 14px;display:flex;flex-direction:column;justify-content:center;gap:10px}
.pk .logo{width:64px;height:64px;border-radius:14px;display:block;margin:0 auto 8px}
.pimg{width:72px;height:72px;display:block;margin:0 auto 10px;color:var(--signtx)}.pimg.wide{width:99px}
.pk h1{text-align:center;font-size:1.5rem;line-height:1.25;margin:0 0 14px}.pk h1 span{display:block;font:500 1rem/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:var(--mute)}
.lrow{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:76px;padding:12px 16px 12px 18px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);text-decoration:none;cursor:pointer}
.lrow b{display:block;font:700 1.25rem/1.2 var(--cond)}.lrow small{display:block;font-size:.88rem;color:var(--mute);margin-top:2px}.lrow .ico{color:var(--mute)}
.lrow.first{background:var(--sign);border-color:var(--sign);color:#fff;box-shadow:inset 0 0 0 3px var(--sign),inset 0 0 0 5px #fff}.lrow.first small,.lrow.first .ico{color:#fff}
.lrow.pick.on{border:2px solid var(--sign);padding:11px 15px 11px 17px}.ring{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;box-sizing:border-box}.ring.on{background:var(--sign);border-color:var(--sign)}.ring .ico{width:16px;height:16px;color:#fff}
.pk .btn.block{margin-top:6px}.pk .later{display:flex;gap:10px;align-items:center;justify-content:center;color:var(--mute);font-size:.88rem;margin:14px 0 0}.pk .later .ico{width:24px;height:24px}.pk .later span span{display:block}</style></head><body><main class="pk">
${IMAGES[image]}<h1>${title[device]}<span>${title[order[1]]}</span></h1>${rows}
<p class="later"><svg class="ico" viewBox="0 0 24 24">${GLOBE}</svg><span><span lang="${device}">${later[device]}</span><span lang="${order[1]}">${later[order[1]]}</span></span></p></main></body></html>`;
};
