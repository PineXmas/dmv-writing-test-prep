// Offline and "add to home screen": only on the GitHub Pages copy (and localhost, for the offline test). Other copies
// (opened from disk or in a frame) skip it. The worker (src/static/sw.js) sits beside the language folders and
// serves all of them.
const isSite = location.protocol === 'https:' && /\.github\.io$/.test(location.hostname);

export const startOffline = () => {
  if (!isSite && location.hostname !== 'localhost') return;
  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = 'manifest.webmanifest';
  document.head.append(link);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
};
