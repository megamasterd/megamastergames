// Lifts each game's hero art into docs/art/ as plain SVG files, from the games' own drawing code. Read only: it never
// writes to either game's folder. Run from this folder: node tools/lift-art.cjs [scurries | chip | title]  (no word: all)
//   Scurries' gull: gullSVG() in ../Scurries/scurries-live.html (the big drawing, the plain grey gull, nothing in its beak)
//   Gully: gully(), homeSky(), nightCity() and homeAtmos() in ../Word Game, game/js/art.js on the branch named below
//   The title: title() from the same art.js, written into docs/index.html, with its font from the game's fonts/
// The commits they came from are written into each SVG as a comment. Re-run only to take newer art; then check the page.
// Name the one game you mean to change: a run for both also takes whatever has changed in the other game's art since.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), UP = path.join(ROOT, '..');
const SCURRIES = path.join(UP, 'Scurries'), WORD = path.join(UP, 'Word Game'), WORD_BRANCH = 'weekly';
const git = (dir, args) => cp.execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });
const ONLY = process.argv[2], want = (g) => !ONLY || ONLY === g;
const out = (name, svg) => { fs.writeFileSync(path.join(ROOT, 'docs', 'art', name), svg + '\n'); console.log('docs/art/' + name, svg.length); };

// ---- Scurries: cut the gullSVG block out of the live page and run it on its own
if (want('scurries')) {
const sHash = git(SCURRIES, ['rev-parse', '--short', 'HEAD']).trim();
const live = fs.readFileSync(path.join(SCURRIES, 'scurries-live.html'), 'utf8');
const a = live.indexOf('  var gullSVG = (function () {'), b = live.indexOf('\n  })();', a);
if (a < 0 || b < 0) throw new Error('gullSVG not found in scurries-live.html');
const GLCOL = [['Brown', '#4a4038'], ['Red', '#c22a3a'], ['Blue', '#2f6f9f'], ['Green', '#2f8f4a'], ['Purple', '#7a5ad0'], ['Orange', '#f0a93a'], ['Pink', '#e86aa6'], ['Gold', '#f7c531']];
const gullSVG = new Function('GLCOL', 'GLGOLD', live.slice(a, b + 8) + '\nreturn gullSVG;')(GLCOL, 7);
const look = { hat: 0, col: 0, face: 0, beak: 0, neck: 0, feath: 0 };   // Grey herring gull, nothing in its beak (Rory, 2 Dec 2026: "lets take the chip out his mouth here")
out('scurries-gull.svg', gullSVG(look, true)
  .replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" `)
  .replace(/ class="il[A-Z]"/g, '')
  .replace('>', `><!-- Scurries' gull, from gullSVG() in Scurries/scurries-live.html at ${sHash} (MegaMaster Games' own art) -->`));

}

// ---- Chip Heist, in the noir look (Rory, 3 Dec 2026: "remember the noir for the front page"; brief 15, ruled for the
// whole game). Runs the game's own art.js and atmos.js from the branch below, the same code chipheist.megamastergames.co.uk
// serves, with a stand-in window: Gully re-lit, the night sky and town, our neon sign, all through ART.withLook('noir').
if (want('chip')) {
const wHash = git(WORD, ['rev-parse', '--short', WORD_BRANCH]).trim();
const window = {};
new Function('window', git(WORD, ['show', WORD_BRANCH + ':game/js/art.js']))(window);
const A = window.ART, T = A.TOK, noir = (fn) => A.withLook('noir', fn);
const note = what => `<!-- ${what}, from art.js in Word Game (branch ${WORD_BRANCH} at ${wHash}) -->`;
const inner = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
// The picture, in the frame the comic one had (-40 -60 480 510): Gully on his bin at (0, 0, 400, 440), the moon behind his
// head at (170, 120), as homeSky() draws it (its moon at 300, 372, r 96) scaled by K; its halo as homeAtmos() draws it, held
// at its middle brightness; the night town behind the bin; the sign left of the bin, in Gully's own units, as on the home.
const K = 132 / 96, gully = noir(() => A.gully(400)), sky = noir(() => A.homeSky()), city = noir(() => A.nightCity()), props = noir(() => A.homeAtmos()).props;
out('chip-hero.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -60 480 510" aria-hidden="true">${note('Gully on his bin under the moon, in the noir look: gully(), homeSky(), nightCity() and homeAtmos().props through withLook(\'noir\')')}
<defs><radialGradient id="mm-halo"><stop offset=".6" stop-color="#ffe9b0" stop-opacity="0"/><stop offset=".66" stop-color="#ffe9b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient></defs>
<rect x="-40" y="-60" width="480" height="510" fill="${T.night}"/>
<g transform="translate(${(170 - 300 * K).toFixed(2)} ${(120 - 372 * K).toFixed(2)}) scale(${K.toFixed(4)})">${inner(sky)}</g>
<circle cx="170" cy="120" r="${(150 * K).toFixed(1)}" fill="url(#mm-halo)" opacity=".6"/>
<g transform="translate(-40 ${(430 - 236 * .45).toFixed(1)}) scale(.45)">${inner(city)}</g>
${inner(props)}
<svg x="0" y="0" width="400" height="440" viewBox="0 0 400 440">${inner(gully)}</svg></svg>`);

// Rain C's streaks: tile() from atmos.js (cut out and run on its own), as the home's lit tiles (lit(c) there), one file a
// tint: the moon's light and the sign's. The page slides them; the files never change.
const atmos = git(WORD, ['show', WORD_BRANCH + ':game/js/atmos.js']);
const t0 = atmos.indexOf('  function rng(seed)'), t1 = atmos.indexOf('  const layer =');
if (t0 < 0 || t1 < 0) throw new Error('tile() not found in atmos.js');
const tile = new Function(atmos.slice(t0, t1) + '\nreturn tile;')();
for (const [name, tint] of [['moon', '#f1edff'], ['sign', '#ffd6ec']]) {
  const t = tile(150, 320, 18, 30, 2.2, tint, 1, 13), m = t.img.match(/^url\('data:image\/svg\+xml,(.*)'\)$/);
  out(`rain-${name}.svg`, decodeURIComponent(m[1]).replace('>', `><!-- Rain C's streaks (${tint}), tile() from atmos.js in Word Game (branch ${WORD_BRANCH} at ${wHash}) -->`));
}
// the colour tokens the page copies (index.html, the Chip Heist half): printed so a change in the game shows here
console.log('ART.TOK', JSON.stringify(T));
}

// ---- Chip Heist's title, the neon sign (Rory, 3 Dec 2026: "art noir font for the title too"; board 15-3 A "Neon sign",
// passed in the game as 15-9). title() as the game draws it, put inline in the page's <h2> (its lettering needs the page's
// own Tilt Neon, which a picture file couldn't see), and Tilt Neon's font file and licence copied from the same commit.
// The flicker is css in the game (atFlickT in css/game.css): the page carries the same keyframes, checked here.
if (want('title')) {
const wHash = git(WORD, ['rev-parse', '--short', WORD_BRANCH]).trim();
const window = {};
new Function('window', git(WORD, ['show', WORD_BRANCH + ':game/js/art.js']))(window);
const svg = window.ART.title().replace(/ width="\d+" height="\d+"/, '')
  .replace('>', `><!-- the title, title() from art.js in Word Game (branch ${WORD_BRANCH} at ${wHash}); Tilt Neon ships in fonts/ -->`);
const page = path.join(ROOT, 'docs', 'index.html'), html = fs.readFileSync(page, 'utf8');
const open = '<h2 class="logo" id="ch-name">', a = html.indexOf(open), b = html.indexOf('</h2>', a);
if (a < 0 || b < 0) throw new Error("the title's <h2> not found in docs/index.html");
fs.writeFileSync(page, html.slice(0, a + open.length) + svg.replace(/\n\s*/g, '') + html.slice(b));
console.log('docs/index.html: the title', svg.length);
for (const f of ['tilt-neon-latin-400-normal.woff2', 'TiltNeon-OFL.txt']) {
  const bytes = cp.execFileSync('git', ['-C', WORD, 'show', `${WORD_BRANCH}:game/fonts/${f}`], { maxBuffer: 64 << 20 });
  fs.writeFileSync(path.join(ROOT, 'docs', 'fonts', f), bytes); console.log('docs/fonts/' + f, bytes.length);
}
const css = git(WORD, ['show', WORD_BRANCH + ':game/css/game.css']), kf = (css.match(/@keyframes atFlickT \{.*\}/) || [])[0];
console.log(kf && fs.readFileSync(page, 'utf8').includes(kf) ? "the flicker: the page has the game's keyframes" : 'THE FLICKER DIFFERS: copy into the page: ' + kf);
}
