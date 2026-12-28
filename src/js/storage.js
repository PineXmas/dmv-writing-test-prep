// Safe read and write of what the browser keeps. A browser that can't save never breaks the page.
export const readText = key => { try { return localStorage.getItem(key); } catch (e) { return null; } };
// Null when nothing is saved, undefined when it's damaged or can't be read.
export const readJson = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return undefined; } };
// True when it was saved.
export const write = (key, text) => { try { localStorage.setItem(key, text); return true; } catch (e) { return false; } };
export const remove = key => { try { localStorage.removeItem(key); } catch (e) {} };
