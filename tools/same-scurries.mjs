// Proves a change left the Scurries half alone. Serves docs/ as it is on a base ref (default main) beside docs/ as it is
// now, and in headless Chrome, at phones, an iPad, a laptop and a big screen, with every animation paused at one moment:
//   1. every element in the Scurries half, and its ::before and ::after, has the same computed style and the same box;
//   2. its pixels are the same, or differ only inside the boxes of its words (text anti-aliasing).
// Why 2 allows that: Chrome's drawing of text can change with how the REST of the page is layered. Found 3 Dec 2026: with
// the Chip Heist half in noir, the Scurries line's letter edges came out slightly different on phone screens (same text,
// same place, same colours); putting back the old Chip half's halftone layer (.ch::before) alone made them identical.
//   node tools/same-scurries.mjs [base-ref]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import cp from 'node:child_process';
import { createRequire } from 'node:module';
import { serve, DOCS } from './serve.mjs';
const puppeteer = createRequire('C:/Users/mcnal/Documents/Project Folder/quickquote/')('puppeteer-core');
const REF = process.argv[2] || 'main', ROOT = path.resolve(DOCS, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mmg-base-'));
cp.execSync(`git archive ${REF} docs | tar -x -C "${tmp}"`, { cwd: ROOT, shell: 'bash' });
const was = await serve(0, path.join(tmp, 'docs')), now = await serve();
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--disable-gpu'] });
let fails = 0;
const check = (name, ok, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || !info ? '' : '  ' + info)); };

async function look(base, w, h, scale, touch) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: scale, isMobile: !!touch, hasTouch: !!touch });
  await page.goto(base, { waitUntil: 'networkidle0' }); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; }));
  await new Promise((r) => setTimeout(r, 150));
  const info = await page.evaluate(() => {
    const sc = document.querySelector('.sc'), S = sc.getBoundingClientRect(), els = [sc, ...sc.querySelectorAll('*')];
    const css = (e, p) => { const s = getComputedStyle(e, p); return [...s].map((k) => k + ':' + s.getPropertyValue(k)).join(';').split(location.origin).join(''); };   // the two test servers differ only in their port
    const box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => +v.toFixed(2)).join(','); };
    const print = els.map((e) => [e.tagName, e.className.baseVal ?? e.className, box(e), css(e), css(e, '::before'), css(e, '::after')].join('|'));
    const text = []; const walk = document.createTreeWalker(sc, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { if (!walk.currentNode.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(walk.currentNode); for (const q of r.getClientRects()) text.push([q.left - S.left, q.top - S.top, q.right - S.left, q.bottom - S.top]); }
    return { clip: { x: S.left, y: S.top, width: S.width, height: S.height }, print, text };
  });
  const png = await page.screenshot({ clip: info.clip, encoding: 'base64' });
  await page.close();
  return { ...info, png };
}
const diffPage = await browser.newPage();
async function pixelDiff(a, b, scale, text) {
  return diffPage.evaluate(async (a, b, scale, text) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const [A, B] = await Promise.all([load(a), load(b)]);
    if (A.width !== B.width || A.height !== B.height) return { sizes: false };
    const cv = document.createElement('canvas'); cv.width = A.width; cv.height = A.height; const x = cv.getContext('2d');
    x.drawImage(A, 0, 0); const da = x.getImageData(0, 0, A.width, A.height).data; x.drawImage(B, 0, 0); const db = x.getImageData(0, 0, A.width, A.height).data;
    let n = 0, outside = 0;
    for (let i = 0; i < da.length; i += 4) {
      if (da[i] === db[i] && da[i + 1] === db[i + 1] && da[i + 2] === db[i + 2] && da[i + 3] === db[i + 3]) continue;
      n++; const px = (i / 4) % A.width / scale, py = ((i / 4 / A.width) | 0) / scale;
      if (!text.some(([l, t, r, b]) => px >= l - 2 && px <= r + 2 && py >= t - 2 && py <= b + 2)) outside++;
    }
    return { sizes: true, n, outside };
  }, a, b, scale, text);
}

for (const [name, w, h, scale, touch] of [['phone-320', 320, 480, 2, true], ['phone-360', 360, 640, 3, true], ['phone', 390, 664, 3, true], ['ipad-tall', 820, 1100, 2, true], ['ipad-side', 1180, 740, 2, true], ['1366-browser', 1366, 600, 1], ['1920-full', 1920, 1080, 1], ['2560-browser', 2560, 1272, 2]]) {
  const A = await look(was.base, w, h, scale, touch), B = await look(now.base, w, h, scale, touch);
  const tag = `${name} ${w}x${h}@${scale}`;
  const changed = A.print.map((p, i) => p === B.print[i] ? -1 : i).filter((i) => i >= 0);
  const why = (i) => { const a = A.print[i].split('|'), b = B.print[i].split('|'); const out = [b[0] + '.' + b[1]]; if (a[2] !== b[2]) out.push('box ' + a[2] + ' -> ' + b[2]);
    for (const k of [3, 4, 5]) { const pa = a[k].split(';'), pb = b[k].split(';'); pb.forEach((x, j) => { if (x !== pa[j]) out.push(['', '', '', '', '::before ', '::after '][k] + (pa[j] || '(none)') + ' -> ' + x); }); }
    return out.slice(0, 6).join(', '); };
  check(`${tag}: every element of the Scurries half has the same style and box as on ${REF}`, A.print.length === B.print.length && !changed.length, changed.slice(0, 4).map(why).join(' || '));
  const d = A.png === B.png ? { sizes: true, n: 0, outside: 0 } : await pixelDiff(A.png, B.png, scale, B.text);
  check(`${tag}: its pixels ${d.n ? `differ only in its words' anti-aliasing (${d.n} pixels, all inside its words' boxes)` : 'are the same'}`, d.sizes && d.outside === 0, JSON.stringify(d));
}
await browser.close(); was.close(); now.close(); fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
