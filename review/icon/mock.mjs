// TEMPORARY, taken off again: the pencil on the main button, laid over the app's own page. Each variant shows only with its class on <html>.
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const G = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// Upright, tip down, 24 wide and 72 high.
const body = `<path d="M3 3h18v46L12 69 3 49z" fill="#232a27" stroke="#232a27" stroke-width="5.500" stroke-linejoin="round"/><path d="M3 3h18v7H3z" fill="#ff7a63"/><path d="M3 12h18v36H3z" fill="url(#y)"/><path d="M3 50h18L12 69z" fill="url(#w)"/><path d="M8.300 61.200h7.400L12 69z" fill="#5b4a36"/><path d="M7 16v18" stroke="#fff" stroke-opacity=".85" stroke-width="2.600" stroke-linecap="round"/>`;
const pencil = (box, turn) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><defs>${G('y', '#ffe47d', '#f2a900')}${G('w', '#fff0d2', '#f3c788')}</defs><g transform="${turn}">${body}</g></svg>`);
const tilted = pencil('-38 -38 76 76', 'rotate(40) translate(-12 -36)'), steep = pencil('-38 -38 76 76', 'rotate(28) translate(-12 -36)');
const line = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 6" preserveAspectRatio="none"><path d="M2 3H228" stroke="#ffc81e" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 10"/></svg>`);
const sliders = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"><path d="M4 7h7M17 7h3M4 17h3M13 17h7"/><circle cx="14" cy="7" r="2.600"/><circle cx="10" cy="17" r="2.600"/></svg>');
export const CSS = `
#go-rand{position:relative}
/* A: in the circle, no play sign */
.p-A #go-rand .go .ico{display:none}.p-A #go-rand .go{background:${tilted} center/36px no-repeat #fff}
/* B: before the text, the play sign without its circle */
.p-B #go-rand{justify-content:flex-start;gap:8px;padding-left:12px}.p-B #go-rand::before{content:"";flex:none;width:38px;height:44px;background:${tilted} center/46px no-repeat}.p-B #go-rand>div{flex:1}
.p-B #go-rand .go{background:none;color:#fff;width:28px}.p-B #go-rand .go .ico{margin:0}
/* C: big, leaning in the right corner, no play sign */
.p-C #go-rand{overflow:hidden}.p-C #go-rand .go{visibility:hidden}.p-C #go-rand::after{content:"";position:absolute;right:-13px;top:-20px;width:104px;height:104px;background:${tilted} center/contain no-repeat}
/* D: behind the play circle */
.p-D #go-rand .go{position:relative}.p-D #go-rand .go::before{content:"";position:absolute;z-index:-1;inset:-19px;background:${tilted} center/contain no-repeat}.p-D #go-rand{isolation:isolate}
.p-D #go-rand .go::after{content:"";position:absolute;inset:0;border-radius:50%;background:#fff;z-index:-1}.p-D #go-rand .go{background:none}
/* E: draws a lane line under the text */
.p-E #go-rand>div{position:relative;padding-bottom:9px;margin-bottom:-3px}.p-E #go-rand>div::after{content:"";position:absolute;left:0;right:4px;bottom:-3px;height:5px;background:${line} left/100% 100% no-repeat}
.p-E #go-rand>div::before{content:"";position:absolute;right:-23px;bottom:-6px;width:32px;height:32px;background:${steep} center/contain no-repeat;z-index:1}
/* another picture on Tu tao de, so there is one pencil */
.slid #go-custom use{display:none}.slid #go-custom .ico{background:none;position:relative}.slid #go-custom b::before{content:"";position:absolute;left:20px;top:20px;width:26px;height:26px;background:currentColor;color:var(--signtx);-webkit-mask:${sliders} center/contain;mask:${sliders} center/contain}
/* the title icon beside two lines, the language button staying on the right */
.ticon{display:none}.p-T .ticon{display:block;width:40px;height:40px;flex:none;margin-right:6px}
`;
export const lay = page => page.evaluate(css => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); document.querySelector('header .brand').insertAdjacentHTML('beforebegin', '<i class="ticon"></i>'); }, CSS);
export const wear = (page, v) => page.evaluate(v => { document.documentElement.className = v ? 'p-' + v.replace('2', ' slid') : ''; }, v);
