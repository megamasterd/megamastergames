// Builds mocks/preview.html: the page in docs/ as a private claude.ai Artifact can show it, for Rory to try before it goes
// live. The same page and CSS; only what the Artifact's own rules need changes: the page's head and its content policy
// come out (the Artifact has its own), and the fonts go inline (an Artifact may not fetch font files). The pictures stay
// files published beside it (publish with files: art/*). Run from this folder: node tools/build-preview.mjs "<title>"
import fs from 'node:fs';
import path from 'node:path';
import { DOCS } from './serve.mjs';
const ROOT = path.resolve(DOCS, '..'), title = process.argv[2] || 'Front page preview';
let html = fs.readFileSync(path.join(DOCS, 'index.html'), 'utf8');
const style = html.slice(html.indexOf('<style>'), html.indexOf('</style>') + 8)
  .replace(/url\((fonts\/[^)]+\.woff2)\)/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(DOCS, f)).toString('base64')})`);
const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));
const out = `<title>${title}</title>\n${style}\n${body}`;
fs.writeFileSync(path.join(ROOT, 'mocks', 'preview.html'), out);
console.log('mocks/preview.html', out.length);
