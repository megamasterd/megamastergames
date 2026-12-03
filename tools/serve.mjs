// A tiny local server for docs/ (or another copy of it), as GitHub Pages serves it (404.html for a missing path). Used by
// the checks.   import { serve } from './serve.mjs'; const { base, close } = await serve(0[, root]);
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '': 'text/plain; charset=utf-8' };
export async function serve(port = 0, root = DOCS) {
  const server = http.createServer((q, r) => {
    let u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (u.endsWith('/')) u += 'index.html';
    const f = path.join(root, u);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      r.writeHead(404, { 'content-type': TYPES['.html'] }); fs.createReadStream(path.join(root, '404.html')).pipe(r); return;
    }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => server.listen(port, '127.0.0.1', ok));
  return { base: 'http://127.0.0.1:' + server.address().port + '/', close: () => server.close() };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { base } = await serve(+process.argv[2] || 8790);
  console.log('serving docs/ at ' + base);
}
