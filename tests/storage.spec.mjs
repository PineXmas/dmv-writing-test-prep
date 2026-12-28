// src/js/storage.js by itself, no page: docs/BEHAVIOR.md, When the phone can't save. Two copies of the file are two tabs on one phone.
import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

let phone, full, blocked, n = 0;
test.beforeEach(() => {
  phone = new Map(); full = blocked = false;
  const api = {
    getItem: k => phone.get(k) ?? null, removeItem: k => { phone.delete(k); },
    setItem: (k, v) => { if (full) throw new Error('QuotaExceededError'); phone.set(k, String(v)); },
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => { if (blocked) throw new Error('SecurityError'); return api; } });
});
const newTab = () => import(`${pathToFileURL(resolve('src/js/storage.js')).href}?tab=${++n}`);
const random = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };

test('while the phone can save, two tabs share it like plain localStorage', async () => {
  const tabs = [await newTab(), await newTab()], want = new Map(), r = random(28), pick = a => a[Math.floor(r() * a.length)];
  for (let i = 0; i < 1500; i++) {
    const { write, remove, removeIf, readText } = pick(tabs), key = pick(['a', 'b']), text = pick(['1', '2', '']), act = r();
    if (act < 0.4) { write(key, text); want.set(key, text); } else if (act < 0.5) { remove(key); want.delete(key); } else if (act < 0.6) { removeIf(key, text); if (want.get(key) === text) want.delete(key); }
    for (const t of tabs) expect(t.readText(key)).toBe(want.get(key) ?? null);
    expect(readText(key)).toBe(phone.get(key) ?? null);
  }
});

test('one tab always reads what it saved last, whether the phone is full or not', async () => {
  const { write, remove, removeIf, readText } = await newTab(), want = new Map(), r = random(1281), pick = a => a[Math.floor(r() * a.length)];
  for (let i = 0; i < 1500; i++) {
    if (r() < 0.1) full = !full;
    const key = pick(['a', 'b']), text = String(i), act = r();
    if (act < 0.5) { write(key, text); want.set(key, text); if (!full) expect(phone.get(key)).toBe(text); } else if (act < 0.6) { remove(key); want.delete(key); } else if (act < 0.7) { write('key', 'me'); expect(readText('key')).toBe('me'); removeIf('key', 'other'); expect(readText('key')).toBe('me'); removeIf('key', 'me'); expect(readText('key')).toBe(null); }
    for (const k of ['a', 'b']) expect(readText(k)).toBe(want.get(k) ?? null);
  }
});

test('storage blocked for reading too: saves, reads and removes work in memory', async () => {
  phone.set('a', 'older'); blocked = true;
  const { write, remove, readText, readJson } = await newTab();
  expect(readText('a')).toBe(null); expect(readJson('a')).toBe(null);
  write('a', '{"x":1}'); expect(readJson('a')).toEqual({ x: 1 });
  remove('a'); expect(readText('a')).toBe(null);
});

test('an older copy on the phone never comes back, not even after a remove', async () => {
  const { write, remove, readText } = await newTab();
  write('a', 'older'); full = true; write('a', 'latest');
  expect(phone.get('a')).toBe('older'); expect(readText('a')).toBe('latest');
  remove('a'); expect(readText('a')).toBe(null); expect(phone.size).toBe(0);
});

test('another tab: its later save wins, its remove doesn\'t touch what this tab holds', async () => {
  const [a, b] = [await newTab(), await newTab()];
  a.write('x', 'from a'); full = true; b.write('x', 'from b');
  expect(a.readText('x')).toBe('from a'); expect(b.readText('x')).toBe('from b');
  a.remove('x'); expect(b.readText('x')).toBe('from b');
  full = false; a.write('x', 'a again'); expect(b.readText('x')).toBe('a again');
});

test('removeIf never deletes what another tab saved, only this tab\'s own copy in memory', async () => {
  const [a, b] = [await newTab(), await newTab()];
  a.write('key', 'a'); full = true; b.write('key', 'b');
  b.removeIf('key', 'b'); expect(phone.get('key')).toBe('a'); expect(b.readText('key')).toBe('a');
  a.write('key', 'a later'); a.removeIf('key', 'a'); expect(phone.size).toBe(0); expect(a.readText('key')).toBe('a later');
});

test('readJson: null for nothing, undefined for damaged', async () => {
  const { readJson } = await newTab(); phone.set('bad', '{oops');
  expect(readJson('none')).toBe(null); expect(readJson('bad')).toBe(undefined);
});
