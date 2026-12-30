// Runs in the page: numbers everything a person could tap right now (data-monkey) and returns how many there are.
// Inside an open dialog, only the dialog counts.
export const markTappable = () => {
  document.querySelectorAll('[data-monkey]').forEach(e => e.removeAttribute('data-monkey'));
  const dlg = document.querySelector('dialog[open]'), root = dlg || document;
  const menu = document.querySelector('.lmenu:not([hidden])')?.getBoundingClientRect();
  // Tick boxes and radio buttons are styled, so a person taps their label, not the hidden box.
  const els = [...root.querySelectorAll('button, summary, select, input, a[href], label')].filter(e => {
    if (e.disabled || e.closest('[inert]')) return false;
    if (e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type)) return false;
    if (e.tagName === 'LABEL') { const c = e.control; if (!c || !/^(checkbox|radio)$/.test(c.type) || c.disabled) return false; }
    if (e.dataset.lang) return false; // another language has other words: tests/language.spec.mjs
    if (e.tagName === 'A' && (e.target === '_blank' || /^https?:/.test(e.getAttribute('href')))) return false;
    // Same rule a person's eye uses: skip what's inside a closed section or otherwise not shown.
    const b = e.getBoundingClientRect();
    // Under the open list of languages: a tap there would be on the list.
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    if (menu && x > menu.left && x < menu.right && y > menu.top && y < menu.bottom) return false;
    return b.width > 0 && b.height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true });
  });
  els.forEach((e, i) => e.setAttribute('data-monkey', i)); return els.length;
};
