// Builds mocks/front-page.html (the one-file mock page for Rory) from mocks/front-page.src.html, the art in art/ and the
// fonts in docs/fonts/, all inlined as data URIs so the page needs nothing from anywhere else.
// Run from this folder: node tools/build-mock.cjs
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = p => fs.readFileSync(path.join(ROOT, p));
// the comic logo and its font left the site with the neon title (3 Dec 2026): the mock takes them from the last commit that had them
const was = p => require('child_process').execFileSync('git', ['-C', ROOT, 'show', 'eef3448:' + p]);
const b64 = p => rd(p).toString('base64');
const svgURI = s => `url("data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}")`;
const font = (fam, w, file) => `@font-face { font-family: '${fam}'; font-weight: ${w}; font-display: block; src: url(data:font/woff2;base64,${b64('docs/fonts/' + file)}) format('woff2'); }`;

// the logo's lettering needs Russo One inside the SVG itself, since an SVG used as a picture can't see the page's fonts
const russo = `<style>@font-face{font-family:'Russo One';src:url(data:font/woff2;base64,${was('docs/fonts/russo-one-latin-400-normal.woff2').toString('base64')}) format('woff2');}</style>`;
const logo = was('docs/art/chip-logo.svg').toString().replace('<defs>', '<defs>' + russo);
const roofs = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 60"><path d="M0 60V34H22V26H28V34H58V22L74 10L90 22V34H112V24H118V18H124V24H130V34H168V28H200V20H206V28H214V34H240V16L262 4L284 16V34H300V26H306V34H340V24H346V30H372V22H378V34H400V60Z" fill="#16273a"/><g fill="#ffd24a" opacity=".75"><rect x="36" y="42" width="6" height="8"/><rect x="140" y="44" width="6" height="8"/><rect x="252" y="40" width="6" height="8"/><rect x="318" y="44" width="6" height="8"/><rect x="384" y="42" width="6" height="8"/></g></svg>`;

const fonts = [font('Lexend', 600, 'lexend-latin-600-normal.woff2'), font('Lexend', 700, 'lexend-latin-700-normal.woff2')].join('\n')
  + `\n.site { --gull: ${svgURI(rd('docs/art/scurries-gull.svg').toString())}; --hero: ${svgURI(rd('docs/art/chip-hero.svg').toString())}; --logo: ${svgURI(logo)}; --roofs: ${svgURI(roofs)}; }`;

// the two halves, the same markup in every layout
const SC = `<section class="half sc"><div class="art gull" role="img" aria-label="Scurries' seagull with a poke of chips"></div><div class="txt"><p class="kick">An Aberdeen seagull saga</p><h2 class="name">SCURRIES</h2><p class="line">Guard the cone. Nick the chips. Mind the gulls.</p><a class="play" href="https://scurries.megamastergames.co.uk/" target="_blank" rel="noopener">Play Scurries</a></div></section>`;
const CH = `<section class="half ch"><div class="art hero" role="img" aria-label="Gully the gull on his bin, in shades and a gold chain"></div><div class="txt"><div class="logo" role="img" aria-label="Gully's Chip Heist"></div><p class="line">Spell the words. Grab the chips. Pull off the heist.</p><a class="play" href="https://chipheist.megamastergames.co.uk/" target="_blank" rel="noopener">Play Chip Heist</a></div></section>`;
const FOOT = `<footer class="foot"><p class="fl">MegaMaster Games</p><p>Scurries: <a href="https://scurries.megamastergames.co.uk/privacy" target="_blank" rel="noopener">what it keeps</a></p><p>Chip Heist keeps its saves on your device and sends nothing.</p><p>This page keeps nothing: no cookies, no tracking.</p></footer>`;
const FOLD = `<div class="fold"><span>first screen ends</span></div>`;
const site = {
  a: w => `<div class="site a${w}">${FOLD}<div class="bar">MegaMaster Games</div><div class="halves">${SC}${CH}</div>${FOOT}</div>`,
  b: w => `<div class="site b${w}">${FOLD}<div class="halves"><div class="scw">${SC}<div class="seam">MegaMaster Games</div></div>${CH}</div>${FOOT}</div>`,
  c: w => `<div class="site c${w}">${FOLD}<header class="head"><h1>MegaMaster Games</h1><p>Two games. Play them in your browser.</p></header><div class="halves">${SC}${CH}</div>${FOOT}</div>`,
};
const L = [
  ['a', 'A. Two halves', true, 'Both games share the first screen of a phone, half each, so both Play buttons show without scrolling. On an iPad or computer they sit side by side, each half all its own game. A slim MegaMaster Games bar on top.'],
  ['b', 'B. The slanted cut', false, 'The same two halves, cut on a slant with the MegaMaster Games tag on the cut. Livelier and more comic-book. On a phone the art is bigger, so Chip Heist’s Play button falls just below the first screen.'],
  ['c', 'C. Label first, then cards', false, 'MegaMaster Games up top, then a card for each game. Calmer, and the easiest to add a third game to later. On a phone you scroll to reach the second card.'],
];
const SIZES = `<div class="sizes" role="group" aria-label="Screen size">${[['1180x740', 'iPad'], ['1366x600', 'Laptop 1366'], ['1536x696', 'Laptop 1536'], ['1920x912', 'PC 1920'], ['2560x1272', 'Big 2560']]
  .map(([s, t]) => `<button type="button" data-s="${s}" aria-pressed="${s === '1366x600'}">${t}</button>`).join('')}</div>`;
const frame = (kind, inner) => kind === 'phone'
  ? `<div class="frame phone"><div class="addr">megamastergames.co.uk</div><div class="vp">${inner}</div></div>`
  : `<div class="frame pc"><div class="addr"><span class="dots"><i></i><i></i><i></i></span><b>megamastergames.co.uk</b></div><div class="vp">${inner}</div></div>`;
const layouts = L.map(([k, name, pick, why]) => `<section class="layout" aria-labelledby="h${k}">
  <div class="lhead"><h2 id="h${k}">${name}${pick ? ' <span class="tag">My pick</span>' : ''}</h2><p>${why}</p></div>
  <div class="devs"><figure>${frame('phone', site[k](''))}<figcaption>Phone</figcaption></figure><figure>${SIZES}${frame('pc', site[k](' wide'))}<figcaption>Laptop, 1366 × 768 screen: 1366 × 600 inside the browser (tabs, bookmarks bar, taskbar)</figcaption></figure></div>
</section>`).join('\n');

const html = rd('mocks/front-page.src.html').toString().replace('/*FONTS*/', fonts).replace('<!--LAYOUTS-->', layouts);
fs.writeFileSync(path.join(ROOT, 'mocks/front-page.html'), html);
console.log('mocks/front-page.html', html.length);
