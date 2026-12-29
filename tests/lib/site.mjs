// dist/ served over http like GitHub Pages, at …/app/, for what a page opened from disk can't do: the offline worker,
// saved copies, and addresses without index.html.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
export async function openSite() {
  const server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/app\//, '');
    if (/^[a-z]{2}$/.test(path)) { res.writeHead(301, { location: `/app/${path}/` }); return res.end(); }
    if (!path || path.endsWith('/')) path += 'index.html';
    try { const body = readFileSync(resolve('dist', path)); res.writeHead(200, { 'content-type': TYPES[path.split('.').pop()] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(r => server.listen(0, 'localhost', r));
  return { url: `http://localhost:${server.address().port}/app/`, close: () => { server.closeAllConnections(); server.close(); } };
}
