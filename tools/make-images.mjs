// Makes docs/share.png (the 1200 x 630 picture a shared link shows) and docs/apple-touch-icon.png (180 x 180, for a phone's
// home screen) from the page and its favicon, in headless Chrome. Re-run after a change to the page's look.
//   node tools/make-images.mjs
// puppeteer-core is borrowed, read only, from the quickquote folder next door (the same one Scurries' checks use).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve, DOCS } from './serve.mjs';
const puppeteer = createRequire('C:/Users/mcnal/Documents/Project Folder/quickquote/')('puppeteer-core');
const { base, close } = await serve();
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--disable-gpu'] });   // drawn on the processor: with the card, a headless screenshot can come out with an unpainted band
const page = await browser.newPage();

await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.goto(base, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: path.join(DOCS, 'share.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });

// the icon: the favicon full bleed (the phone rounds the corners itself)
const svg = fs.readFileSync(path.join(DOCS, 'favicon.svg'), 'utf8').replace(' clip-path="url(#r)"', '').replace('<svg ', '<svg width="180" height="180" ');
await page.setViewport({ width: 180, height: 180, deviceScaleFactor: 1 });
await page.setContent(`<style>*{margin:0}svg{display:block}</style>${svg}`);
await page.screenshot({ path: path.join(DOCS, 'apple-touch-icon.png'), clip: { x: 0, y: 0, width: 180, height: 180 } });

await browser.close(); close();
for (const f of ['share.png', 'apple-touch-icon.png']) console.log('docs/' + f, fs.statSync(path.join(DOCS, f)).size);
