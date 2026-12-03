// The same checks as check-site.mjs, in Firefox and in WebKit (the engine Safari is built on), through Playwright.
//   PLAYWRIGHT_DIR=<folder with node_modules/playwright-core> PLAYWRIGHT_BROWSERS_PATH=<its browsers> node tools/check-site-pw.mjs [out-folder]
// Playwright and its browsers live in a test folder outside this repo (Rory's yes, 2 Dec 2026: downloaded for testing only).
// WebKit on Windows is Safari's engine, not Safari: real Safari is checked on an iPhone and an iPad. Safari leaves links out of
// Tab unless "Press Tab to highlight each item" is on, so WebKit's keyboard check focuses each link directly (see below).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
const PWDIR = process.env.PLAYWRIGHT_DIR;
if (!PWDIR) throw new Error('set PLAYWRIGHT_DIR to the folder holding node_modules/playwright-core');
const pw = createRequire(path.join(PWDIR, 'x.js'))('playwright-core');
const OUT = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname).replace(/^\/(\w:)/, '$1'), '..', 'mocks', 'screens');
fs.mkdirSync(OUT, { recursive: true });

const SIZES = [
  ['phone-320', 320, 480, 2, true], ['phone-360', 360, 640, 3, true], ['phone-small', 375, 548, 2, true], ['phone', 390, 664, 3, true], ['phone-android', 412, 780, 2.625, true], ['phone-side', 844, 340, 3, true],
  ['ipad-mini-tall', 744, 1133, 2, true], ['ipad-tall', 820, 1100, 2, true], ['ipad-pro-tall', 1024, 1366, 2, true], ['ipad-side', 1180, 740, 2, true], ['narrow-window', 700, 1000, 1],
  ['1366-browser', 1366, 600, 1], ['1366-full', 1366, 768, 1], ['1536-browser', 1536, 696, 1.25], ['1536-full', 1536, 864, 1.25],
  ['1920-browser', 1920, 912, 1], ['1920-full', 1920, 1080, 1], ['2560-browser', 2560, 1272, 2], ['2560-full', 2560, 1440, 1],
  ['ultrawide', 3440, 1300, 1], ['half-window', 683, 700, 1],
];
const SHOTS = new Set(['phone', 'ipad-side', '1366-browser', '2560-browser']);
const CAPS = { gull: 340, heroimg: 452 };   // Chip Heist's picture is inside its panel's 4 px border
const LOGO = (() => { const m = fs.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8').match(/viewBox="([\d.\s-]+)" role="img" aria-label="Gully's Chip Heist"/); const v = m[1].trim().split(/\s+/).map(Number); return v[2] / v[3]; })();

const { base, close } = await serve();
let fails = 0;
const check = (name, ok, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + info)); };

async function open(browser, engine, w, h, scale, touch) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, hasTouch: !!touch, ...(engine === 'webkit' ? { isMobile: !!touch } : {}) });
  const page = await ctx.newPage(), outside = [], went = [], errs = [];
  await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(base) || u.startsWith('data:')) return r.continue(); (r.request().isNavigationRequest() ? went : outside).push(u); return r.abort(); });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, outside, went, errs };
}

for (const engine of ['firefox', 'webkit']) {
  const browser = await pw[engine].launch();
  console.log(`\n== ${engine} ${browser.version()}`);
  for (const [name, w, h, scale, touch] of SIZES) {
    const { ctx, page, outside, errs } = await open(browser, engine, w, h, scale, touch);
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
      return { rain, wraps, lines, fits, iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth, plays: plays.map((p) => ({ top: p.top, bottom: p.bottom, h: p.height })), imgs,
        logo: { w: logo.width, h: logo.height }, fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '') + ' ' + f.weight) };
    });
    const tag = `${engine} ${name} ${w}x${h}@${scale}`;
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
    check(`${tag}: the title kept its shape`, Math.abs(r.logo.w / r.logo.h - LOGO) < 0.02, JSON.stringify(r.logo));
    check(`${tag}: fonts loaded`, ['Tilt Neon 400', 'Lexend 600', 'Lexend 700'].every((f) => r.fonts.includes(f)), r.fonts.join(', '));
    check(`${tag}: nothing asked of any other site`, outside.length === 0, outside.join(' '));
    check(`${tag}: no console errors`, errs.length === 0, errs.join(' | '));
    if (SHOTS.has(name)) await page.screenshot({ path: path.join(OUT, `${engine}-${name}.png`) });
    await ctx.close();
  }

  // reduce motion, on a phone: nothing moves at all (no rain, no shine, no flicker), and the rain stands still and faint
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce', ...(engine === 'webkit' ? { isMobile: true } : {}) });
    const page = await ctx.newPage(); await page.goto(base, { waitUntil: 'networkidle' });
    const m = await page.evaluate(() => ({ running: document.getAnimations().filter((a) => a.playState === 'running').length, rain: getComputedStyle(document.querySelector('.rain')).opacity }));
    check(`${engine} reduce motion: nothing moves (no rain, shine or flicker), the rain stands still at 60%`, m.running === 0 && m.rain === '0.6', JSON.stringify(m));
    await ctx.close();
  }

  // keyboard and mouse, at the smallest laptop
  const { ctx, page, went } = await open(browser, engine, 1366, 600, 1, false);
  const focus = () => page.evaluate(() => { const a = document.activeElement, s = getComputedStyle(a); return { text: a.textContent.trim().slice(0, 40), href: a.href || '', ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 3 }; });
  const order = [];
  if (engine === 'webkit') {
    // Playwright's WebKit on Windows moves no focus with Tab or Alt+Tab (checked 2 Dec 2026: focus stays on the page), as
    // Safari leaves links out of Tab by default. So the ring is checked by a key press, then focusing each link in page order.
    await page.keyboard.press('Shift');
    for (const sel of ['.sc .play', '.ch .play', '.foot a']) { await page.focus(sel); order.push(await focus()); }
    check(`${engine} keyboard: links in page order Play Scurries, Play Chip Heist, footer (focused directly; Safari leaves links out of Tab by default)`, order[0].text === 'Play Scurries' && order[1].text === 'Play Chip Heist' && order[2].href.endsWith('/privacy'), JSON.stringify(order));
  } else {
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); order.push(await focus()); }
    check(`${engine} keyboard (Tab): Play Scurries, Play Chip Heist, then the footer link`, order[0].text === 'Play Scurries' && order[1].text === 'Play Chip Heist' && order[2].href.endsWith('/privacy'), JSON.stringify(order));
  }
  check(`${engine} keyboard: each Play shows a focus ring`, order[0].ring && order[1].ring, JSON.stringify(order));
  for (const sel of ['.ch .play', '.sc .play']) { await page.focus(sel); await page.keyboard.press('Enter'); await page.waitForTimeout(400); await page.goto(base, { waitUntil: 'networkidle' }).catch(() => {}); }
  check(`${engine} keyboard: Enter on each Play goes to its game`, went.includes('https://chipheist.megamastergames.co.uk/') && went.includes('https://scurries.megamastergames.co.uk/'), went.join(' '));
  const moved = [];
  for (const sel of ['.sc .play', '.ch .play']) {
    const before = await page.$eval(sel, (e) => getComputedStyle(e).transform);
    await page.hover(sel); await page.waitForTimeout(200);
    moved.push(before !== await page.$eval(sel, (e) => getComputedStyle(e).transform));
  }
  check(`${engine} mouse: each Play lifts under the pointer`, moved.every(Boolean), JSON.stringify(moved));
  await ctx.close();
  await browser.close();
}
close();
console.log(`\n${fails ? fails + ' FAILED' : 'ALL PASSED'}  (screens in ${OUT})`);
process.exit(fails ? 1 : 0);
