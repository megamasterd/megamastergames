# MegaMaster Games front page: standing instructions

The front page of megamastergames.co.uk: one half for each game, Scurries and Gully's Chip Heist, each in its own game's look, with a Play button to its own address. This folder is its own git repo (branch `main`), started 2 Dec 2026. It will be the PUBLIC repo `megamasterd/megamastergames`, so everything in it is public.

- The site: `docs/`, plain static files. GitHub Pages serves `main` from `/docs`; nothing outside `docs/` is ever served. Edit `docs/index.html` in place. Never make numbered copies (`-v2`); git history holds the versions.
- The art: `art/`, lifted read-only from the games by `node tools/lift-art.cjs` (Scurries' `gullSVG()` in `../Scurries/scurries-live.html`; Gully and the logo from `game/js/art.js` in `../Word Game`, branch `weekly`). Each SVG names the commit it came from. Never edit either game's folder from here, and nothing from here goes into them.
- Mocks: `mocks/` (`node tools/build-mock.cjs` builds `mocks/front-page.html`, the one-file mock page Rory rules from).

The `CLAUDE.md` in the parent folder belongs to Kennit (the flooring app) and does not apply here.

## Rules for the page

- No tracking, no analytics, no cookies, no outside requests. Fonts ship in `docs/fonts/` (Lexend and Russo One, SIL Open Font Licence, the licence files beside them, copied from Chip Heist).
- Nothing names or describes any child: no name, age, school, or learning need, on the page, in a commit message, or in this repo. Chip Heist is described only as a reading and spelling game.
- Chip Heist stays unlisted by search engines through its own noindex tag; nothing here changes that.
- The footer says what each game keeps, and links Scurries' privacy page.
- UK spelling throughout.

## Hosting

- GitHub Pages, the same as Chip Heist. Rory makes the repo and does the GitHub and Cloudflare settings himself, from one short ordered step list. Push only to `megamasterd/megamastergames`.
- The domain is on Rory's Cloudflare account. Until the swap, megamastergames.co.uk and www answer 302 to Scurries through a Cloudflare Redirect Rule ("megamastergames to Scurries") on placeholder A records. The DNS change and the rule's removal happen in ONE sitting, so the domain is never blank.

## Working with Rory

- He rules from tappable mocks on his phone. Give a recommendation, not a survey. Keep messages short and plain, and end each with a bold "Waiting on you:" list, or "Nothing waiting on you."
