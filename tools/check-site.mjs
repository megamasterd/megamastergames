// Checks the front page in Chrome and Edge (headless) at phone, iPad, laptop and PC sizes, served as GitHub Pages serves it.
//   node tools/check-site.mjs [out-folder]      screenshots go to the folder given, or to mocks/screens (which git ignores)
// For every browser and size:
//   1. both Play buttons sit wholly on the first screen (above the fold)
//   2. nothing runs off the side (no sideways scroll)
//   3. the art keeps its own shape (never stretched) and stops at its drawn size on a big screen
//   4. the page's fonts loaded (Tilt Neon for Chip Heist's neon title, Lexend for its words), and nothing was asked of any other site
//   6. rain C falls in its two windows, clear of every word; the title's I flickers (the game's atFlickT)
//   5. no errors and no blocked loads in the console
// And once per browser at a laptop size: Tab reaches Scurries' Play, then Chip Heist's, then the footer's link, each with a
// visible focus ring; Enter on each Play goes to its game's address; a mouse over each Play moves it.
// puppeteer-core is borrowed, read only, from the quickquote folder next door (the same one Scurries' checks use).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
const puppeteer = createRequire('C:/Users/mcnal/Documents/Project Folder/quickquote/')('puppeteer-core');
const OUT = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname).replace(/^\/(\w:)/, '$1'), '..', 'mocks', 'screens');
fs.mkdirSync(OUT, { recursive: true });

const BROWSERS = [['Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']];
// [name, width, height, scale, touch]. Laptop and PC sizes come twice: inside a browser with tabs, a bookmarks bar and the
// taskbar (the worst case), and full screen. Scales: 1.25 is a 1920 x 1080 laptop at Windows' 125%, 2 is a high-DPI screen.
const SIZES = [
  ['phone-320', 320, 480, 2, true], ['phone-360', 360, 640, 3, true], ['phone-small', 375, 548, 2, true], ['phone', 390, 664, 3, true], ['phone-android', 412, 780, 2.625, true], ['phone-side', 844, 340, 3, true],
  ['ipad-mini-tall', 744, 1133, 2, true], ['ipad-tall', 820, 1100, 2, true], ['ipad-pro-tall', 1024, 1366, 2, true], ['ipad-side', 1180, 740, 2, true], ['narrow-window', 700, 1000, 1],
  ['1366-browser', 1366, 600, 1], ['1366-full', 1366, 768, 1], ['1536-browser', 1536, 696, 1.25], ['1536-full', 1536, 864, 1.25],
  ['1920-browser', 1920, 912, 1], ['1920-full', 1920, 1080, 1], ['2560-browser', 2560, 1272, 2], ['2560-full', 2560, 1440, 1],
  ['ultrawide', 3440, 1300, 1], ['half-window', 683, 700, 1],
];
const SHOTS = new Set(['phone', 'phone-side', 'ipad-tall', '1366-browser', '1920-full', '2560-browser', 'ultrawide']);
const CAPS = { gull: 340, heroimg: 452 };   // Chip Heist's picture is inside its panel's 4 px border

const { base, close } = await serve();
let fails = 0;
const check = (name, ok, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + info)); };

async function open(browser, w, h, scale, touch) {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), outside = [], errs = [];
  await page.setRequestInterception(true);
  page.on('request', (q) => { if (q.url().startsWith(base) || q.url().startsWith('data:')) q.continue(); else { outside.push(q.url()); q.abort(); } });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: scale, isMobile: !!touch, hasTouch: !!touch });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, outside, errs };
}

for (const [bname, exe] of BROWSERS) {
  const browser = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--disable-gpu'] });
  console.log(`\n== ${bname} ${(await browser.version())}`);
  for (const [name, w, h, scale, touch] of SIZES) {
    const { ctx, page, outside, errs } = await open(browser, w, h, scale, touch);
    const r = await page.evaluate(() => {
      const plays = [...document.querySelectorAll('.play')].map((p) => p.getBoundingClientRect());
      const pic = document.querySelector('.pic'), P = pic.getBoundingClientRect();
      const cut = (r) => ({ left: Math.max(r.left, P.left), right: Math.min(r.right, P.right), top: Math.max(r.top, P.top), bottom: Math.min(r.bottom, P.bottom) });
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const words = [...document.querySelectorAll('.bar, .kick, .name, .logo, .line, .play, .foot')].map((e) => e.getBoundingClientRect());
      const wins = [...document.querySelectorAll('.rain-w')].map((e) => cut(e.getBoundingClientRect()));
      const rain = { clipped: getComputedStyle(pic).overflow === 'hidden', wins: wins.length, inside: wins.every((w) => w.right > w.left && w.bottom > w.top),
        clear: wins.every((w) => words.every((t) => !hit(w, t))), falling: document.getAnimations().filter((a) => a.animationName === 'mmRain' && a.playState === 'running').length,
        flicker: document.getAnimations().filter((a) => a.animationName === 'atFlickT' && a.playState === 'running' && a.effect.target.matches('.ch .logo .flickt')).length };
      const wraps = [...document.querySelectorAll('.line, .kick')].map((el) => {   // each line of words: one line, or no word left alone
        const t = el.firstChild, txt = t.textContent, re = /\S+/g, per = {}; let m;
        while ((m = re.exec(txt))) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const y = Math.round(r.getClientRects()[0].top); per[y] = (per[y] || 0) + 1; }
        const n = Object.values(per); return { text: txt.slice(0, 24), lines: n.length, ok: n.length === 1 || n.every((c) => c >= 2) };
      });
      // every title, line and button sits wholly inside its own half (each half crops what spills over, so the page can't show it)
      const fits = [...document.querySelectorAll('.half')].flatMap((h) => { const H = h.getBoundingClientRect();
        return [...h.querySelectorAll('.kick, .name, .logo svg, .line, .play')].map((e) => {
          let r = e.getBoundingClientRect(); if (e.matches('.kick, .name, .line')) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
          return { what: e.matches('svg') ? 'title' : e.className, spare: [Math.round(r.left - H.left), Math.round(H.right - r.right)], ok: r.left >= H.left + 4 && r.right <= H.right - 4 }; }); });
      const lines = [...document.querySelectorAll('.play')].map((p) => { const r = document.createRange(); r.selectNodeContents(p); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; });
      const imgs = [...document.querySelectorAll('img.art')].map((i) => ({ cls: i.classList[1], w: i.getBoundingClientRect().width, h: i.getBoundingClientRect().height, nw: +i.getAttribute('width'), nh: +i.getAttribute('height'), ok: i.complete && i.naturalWidth > 0 }));
      const logo = document.querySelector('.logo svg').getBoundingClientRect();
      return { rain, wraps, lines, fits, iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth, plays: plays.map((p) => ({ top: p.top, bottom: p.bottom, h: p.height, left: p.left, right: p.right })), imgs,
        logo: { w: logo.width, h: logo.height }, fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '') + ' ' + f.weight) };
    });
    const tag = `${bname} ${name} ${w}x${h}@${scale}`;
    check(`${tag}: both Play buttons on the first screen`, r.plays.every((p) => p.bottom + 6 <= r.ih && p.top >= 0), JSON.stringify(r.plays.map((p) => Math.round(p.bottom))) + ' fold ' + r.ih);
    check(`${tag}: nothing off the side`, r.sw <= r.iw, `scrollWidth ${r.sw} > ${r.iw}`);
    check(`${tag}: rain C in two windows inside the clipped picture panel, falling`, r.rain.clipped && r.rain.wins === 2 && r.rain.inside && r.rain.falling === 2, JSON.stringify(r.rain));
    check(`${tag}: no rain over any words, the title or a Play button`, r.rain.clear, JSON.stringify(r.rain));
    check(`${tag}: the neon title's I flickers (both its tubes)`, r.rain.flicker === 2, JSON.stringify(r.rain));
    check(`${tag}: each line of words fits, or wraps with no word left alone`, r.wraps.every((w) => w.ok), JSON.stringify(r.wraps.filter((w) => !w.ok)));
    check(`${tag}: each Play's words on one line`, r.lines.every((n) => n === 1), JSON.stringify(r.lines));
    check(`${tag}: every title, line and Play button inside its own half`, r.fits.every((f) => f.ok), JSON.stringify(r.fits.filter((f) => !f.ok)));
    check(`${tag}: Play buttons big enough to tap`, r.plays.every((p) => p.h >= 44), JSON.stringify(r.plays.map((p) => p.h)));
    check(`${tag}: art drawn, never stretched, never past its size`, r.imgs.every((i) => i.ok && Math.abs(i.w / i.h - i.nw / i.nh) < 0.01 && i.w <= CAPS[i.cls] + 0.5), JSON.stringify(r.imgs));
    check(`${tag}: the title kept its shape`, Math.abs(r.logo.w / r.logo.h - LOGO_RATIO()) < 0.02, JSON.stringify(r.logo));
    check(`${tag}: fonts loaded`, ['Tilt Neon 400', 'Lexend 600', 'Lexend 700'].every((f) => r.fonts.includes(f)), r.fonts.join(', '));
    check(`${tag}: nothing asked of any other site`, outside.length === 0, outside.join(' '));
    check(`${tag}: no console errors`, errs.length === 0, errs.join(' | '));
    if (SHOTS.has(name)) await page.screenshot({ path: path.join(OUT, `${bname.toLowerCase()}-${name}.png`) });
    await ctx.close();
  }

  // reduce motion, on a phone: nothing moves at all (no rain, no shine, no flicker), and the rain stands still and faint
  {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.setViewport({ width: 390, height: 664, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto(base, { waitUntil: 'networkidle0' });
    const m = await page.evaluate(() => ({ running: document.getAnimations().filter((a) => a.playState === 'running').length, rain: getComputedStyle(document.querySelector('.rain')).opacity }));
    check(`${bname} reduce motion: nothing moves (no rain, shine or flicker), the rain stands still at 60%`, m.running === 0 && m.rain === '0.6', JSON.stringify(m));
    await ctx.close();
  }
  // the moving parts' cost, on a laptop: six seconds of rain, shine and the title's flicker (its first stutter comes 5 s in)
  // cause no layout and no script (Chrome's own counters)
  {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
    await page.setViewport({ width: 1366, height: 600, deviceScaleFactor: 1 });
    await page.goto(base, { waitUntil: 'networkidle0' }); await page.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 500));
    const cdp = await page.createCDPSession(); await cdp.send('Performance.enable');
    const get = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    const a = await get(); await new Promise((r) => setTimeout(r, 6000)); const b = await get();
    const d = { layouts: b.LayoutCount - a.LayoutCount, scriptMs: Math.round((b.ScriptDuration - a.ScriptDuration) * 1000) };
    check(`${bname} the moving parts' cost: no layout and no script in 6 s of rain, shine and flicker`, d.layouts === 0 && d.scriptMs === 0, JSON.stringify(d));
    await ctx.close();
  }

  // keyboard and mouse, at the smallest laptop
  const { ctx, page } = await open(browser, 1366, 600, 1, false);
  const went = [];
  page.on('request', (q) => { if (q.isNavigationRequest() && !q.url().startsWith(base)) went.push(q.url()); });
  const focus = async () => page.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return { text: a.textContent.trim(), href: a.href || '', ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 3 }; });
  const order = [];
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); order.push(await focus()); }
  check(`${bname} keyboard: Tab goes Play Scurries, Play Chip Heist, then the footer link`, order[0].text === 'Play Scurries' && order[1].text === 'Play Chip Heist' && order[2].href.endsWith('/privacy'), JSON.stringify(order));
  check(`${bname} keyboard: each Play shows a focus ring`, order[0].ring && order[1].ring, JSON.stringify(order));
  await page.focus('.ch .play'); await page.keyboard.press('Enter'); await new Promise((r) => setTimeout(r, 300));
  await page.goto(base, { waitUntil: 'networkidle0' }).catch(() => {});
  await page.focus('.sc .play'); await page.keyboard.press('Enter'); await new Promise((r) => setTimeout(r, 300));
  check(`${bname} keyboard: Enter on each Play goes to its game`, went.includes('https://chipheist.megamastergames.co.uk/') && went.includes('https://scurries.megamastergames.co.uk/'), went.join(' '));
  await page.goto(base, { waitUntil: 'networkidle0' }).catch(() => {});
  const moved = [];
  for (const sel of ['.sc .play', '.ch .play']) {
    const before = await page.$eval(sel, (e) => getComputedStyle(e).transform);
    await page.hover(sel); await new Promise((r) => setTimeout(r, 150));
    moved.push(before !== await page.$eval(sel, (e) => getComputedStyle(e).transform));
  }
  check(`${bname} mouse: each Play lifts under the pointer`, moved.every(Boolean), JSON.stringify(moved));
  await page.focus('.ch .play'); await page.keyboard.press('Tab'); await page.keyboard.down('Shift'); await page.keyboard.press('Tab'); await page.keyboard.up('Shift');
  await page.screenshot({ path: path.join(OUT, `${bname.toLowerCase()}-focus.png`), clip: { x: 683, y: 300, width: 683, height: 300 } });
  await ctx.close();
  await browser.close();
}
function LOGO_RATIO() { const m = fs.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8').match(/viewBox="([\d.\s-]+)" role="img" aria-label="Gully's Chip Heist"/); const v = m[1].trim().split(/\s+/).map(Number); return v[2] / v[3]; }
close();
console.log(`\n${fails ? fails + ' FAILED' : 'ALL PASSED'}  (screens in ${OUT})`);
process.exit(fails ? 1 : 0);
