// Random-tap stress test ("monkey"): taps, types and presses keys at random for a few hundred
// steps, and after every step checks that the page is still healthy.
// Deterministic: the random choices come from fixed seeds, and the page's own Math.random is
// seeded too, so a failure replays exactly. No AI, no network. Runs with the other checks.
import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const PAGE = pathToFileURL(resolve('dist/index.html')).href;
const SEEDS = [11, 2026, 90210];
const STEPS = 220;
const VIEWS = ['home', 'quiz', 'result', 'bank', 'stats', 'nums', 'about'];

const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const WORDS = ['đèn', 'xe buýt', '59', '#12', 'zzz', 'bùng binh', ' ', 'dốc'];
const KEYS = ['Tab', 'Enter', 'Escape', '1', '2', '3', 'ArrowDown', 'Space'];

for (const seed of SEEDS) {
  test(`random taps (seed ${seed}) never break the page`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('popup', p => p.close()); // a source link may open a tab; close it and go on
    await page.addInitScript(s => { let x = s >>> 0; Math.random = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 2 ** 32; }; }, seed);
    await page.goto(PAGE);
    const r = rng(seed), pick = a => a[Math.floor(r() * a.length)];
    const log = [];

    for (let step = 0; step < STEPS; step++) {
      const roll = r();
      if (roll < 0.04) { log.push('reload'); await page.reload(); }
      else if (roll < 0.08) { log.push('back'); await page.goBack().catch(() => {}); if (!page.url().startsWith('file:')) await page.goto(PAGE); }
      else if (roll < 0.14) { const k = pick(KEYS); log.push('key ' + k); await page.keyboard.press(k); }
      else {
        // Everything a person could tap right now; inside an open dialog, only the dialog.
        const n = await page.evaluate(() => {
          document.querySelectorAll('[data-monkey]').forEach(e => e.removeAttribute('data-monkey'));
          const dlg = document.querySelector('dialog[open]'), root = dlg || document;
          // Tick boxes and radio buttons are styled, so a person taps their label, not the hidden box.
          const els = [...root.querySelectorAll('button, summary, select, input, a[href], label')].filter(e => {
            if (e.disabled || e.closest('[inert]')) return false;
            if (e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type)) return false;
            if (e.tagName === 'LABEL') { const c = e.control; if (!c || !/^(checkbox|radio)$/.test(c.type) || c.disabled) return false; }
            if (e.tagName === 'A' && (e.target === '_blank' || /^https?:/.test(e.getAttribute('href')))) return false;
            // Same rule a person's eye uses: skip what's inside a closed section or otherwise not shown.
            const b = e.getBoundingClientRect();
            return b.width > 0 && b.height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true });
          });
          els.forEach((e, i) => e.setAttribute('data-monkey', i)); return els.length;
        });
        expect(n, `something to tap at step ${step}\n${log.slice(-12).join('\n')}\n${await page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(d => d.id).join(',') + ' | ' + location.hash)}`).toBeGreaterThan(0);
        const el = page.locator(`[data-monkey="${Math.floor(r() * n)}"]`);
        const desc = await el.evaluate(e => `${e.tagName.toLowerCase()}#${e.id || ''} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 40)}"`);
        const tag = desc.split('#')[0];
        log.push('tap ' + desc);
        if (tag === 'select') {
          const opts = await el.locator('option').evaluateAll(os => os.filter(o => !o.disabled).map(o => o.value));
          await el.selectOption(pick(opts));
        } else if (tag === 'input') {
          const type = await el.getAttribute('type');
          if (type === 'search' || type === 'text' || !type) await el.fill(pick(WORDS)); else await el.click({ timeout: 4000 });
        } else {
          // Must be tappable: a covered or frozen control fails here, with the step log.
          await el.click({ timeout: 4000 }).catch(e => { throw new Error(`could not tap ${desc} at step ${step}\n${log.slice(-12).join('\n')}\n${e.message}`); });
        }
      }

      // Health checks after every step.
      const s = await page.evaluate(views => {
        const shown = views.filter(v => { const e = document.getElementById('v-' + v); return e && !e.classList.contains('hide'); });
        const cur = document.querySelectorAll('nav.tabs button[aria-current="page"]').length;
        const q = document.getElementById('qtext');
        let storeOk = true; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('vndmv.') && k !== 'vndmv.theme') JSON.parse(localStorage.getItem(k)); } } catch (e) { storeOk = false; }
        return { shown, cur, wide: document.documentElement.scrollWidth - innerWidth, qtext: q ? q.textContent.trim() : '', qpos: (document.getElementById('qpos') || {}).textContent || '', storeOk, dialogs: document.querySelectorAll('dialog[open]').length };
      }, VIEWS);
      const where = `step ${step}\n${log.slice(-12).join('\n')}`;
      expect(errors, `no script errors (${where})`).toEqual([]);
      expect(s.shown.length, `exactly one screen shown, got ${s.shown.join(',')} (${where})`).toBe(1);
      expect(s.cur, `at most one bottom tab marked current (${where})`).toBeLessThanOrEqual(1);
      // The test page, the result page and Cài đặt & Thông tin are pages of their own, so no tab is marked there; every other page marks one.
      expect(s.cur, `the right number of tabs marked current (${where})`).toBe(['quiz', 'result', 'about'].includes(s.shown[0]) ? 0 : 1);
      expect(s.wide, `nothing wider than the screen (${where})`).toBeLessThanOrEqual(1);
      expect(s.storeOk, `saved data still reads back (${where})`).toBe(true);
      expect(s.dialogs, `at most one dialog open (${where})`).toBeLessThanOrEqual(1);
      if (s.shown[0] === 'quiz') {
        expect(s.qtext, `a question is shown during a test (${where})`).not.toBe('');
        const m = s.qpos.match(/^Câu (\d+)\/(\d+)$/);
        expect(m && +m[1] >= 1 && +m[1] <= +m[2], `question position looks right: "${s.qpos}" (${where})`).toBeTruthy();
      }
    }
  });
}
