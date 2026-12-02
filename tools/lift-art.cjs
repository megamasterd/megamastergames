// Lifts each game's hero art into docs/art/ as plain SVG files, from the games' own drawing code. Read only: it never
// writes to either game's folder. Run from this folder: node tools/lift-art.cjs [scurries | chip]  (no word: both)
//   Scurries' gull: gullSVG() in ../Scurries/scurries-live.html (the big drawing, the plain grey gull, nothing in its beak)
//   Gully: gully() and logo() in ../Word Game, game/js/art.js on the branch named below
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

// ---- Chip Heist: run art.js with a stand-in window
if (want('chip')) {
const wHash = git(WORD, ['rev-parse', '--short', WORD_BRANCH]).trim();
const window = {};
new Function('window', git(WORD, ['show', WORD_BRANCH + ':game/js/art.js']))(window);
const A = window.ART, note = what => `<!-- ${what}, from art.js in Word Game (branch ${WORD_BRANCH} at ${wHash}) -->`;
const gully = A.gully(400).replace(/ width="\d+" height="\d+"/, '');
out('chip-logo.svg', A.logo().replace(/ width="\d+" height="\d+"/, '').replace('>', '>' + note('The logo, logo(); its lettering needs Russo One on the page')));
// Gully in front of the home screen's moon and its rays (the moon from homeSky(), the same colours and ink)
const OUT = A.OUT, rays = (() => { const r = A.rng(9); let s = ''; for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2, w = .05 + r() * .06, L = 330 * (.7 + r() * .3); s += `<path d="M0 0L${(Math.cos(t - w) * L).toFixed(0)} ${(Math.sin(t - w) * L).toFixed(0)}L${(Math.cos(t + w) * L).toFixed(0)} ${(Math.sin(t + w) * L).toFixed(0)}Z"/>`; } return s; })();
const inner = gully.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
out('chip-hero.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -60 480 510" aria-hidden="true">${note('Gully on his bin before the moon: gully() and the moon of homeSky()')}
<defs><radialGradient id="mm-moon" cx=".35" cy=".35"><stop offset="0" stop-color="#fff4d0"/><stop offset="1" stop-color="#e8cf8f"/></radialGradient></defs>
<g transform="translate(170 120)" fill="#ffb36b" opacity=".09">${rays}</g>
<circle cx="170" cy="120" r="132" fill="url(#mm-moon)" stroke="${OUT}" stroke-width="6"/>
<path d="M225 1A132 132 0 0 1 198 250A146 146 0 0 0 225 1Z" fill="#c9ae6e"/>
<circle cx="118" cy="62" r="18" fill="#d9c288"/><circle cx="196" cy="176" r="12" fill="#d9c288"/><circle cx="96" cy="148" r="10" fill="#d9c288"/>
<svg x="0" y="0" width="400" height="440" viewBox="0 0 400 440">${inner}</svg></svg>`);
}
