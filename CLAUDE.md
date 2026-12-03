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
- The domain is on Rory's Cloudflare account. Since 2 Dec 2026, 22:55, the apex has GitHub's four A records (185.199.108.153 to .111.153) and www is a CNAME to megamasterd.github.io, all DNS only (grey cloud: a proxied record would stop GitHub's certificate). The old "megamastergames to Scurries" Redirect Rule and its placeholder records are gone. scurries, chipheist and league are separate records; don't touch them from here.

## Where it stands

- 2 Dec 2026: Rory picked layout A, two halves ("1 two halves"), from the mock page https://claude.ai/artifact/XJXmRzjREPRBBnVbQUXD34. Search engines may list the front page and the two lines stay as drawn (the recommended answers; he may still change them).
- Built in `docs/`. `node tools/check-site.mjs <folder>` passes in Chrome and Edge at 18 sizes, from a 320-wide phone to 3440 wide (both Play buttons on the first screen, each Play's words on one line, no sideways scroll, art never stretched or past its size, fonts loaded, no request to any other site, no console errors), plus Tab, Enter, focus rings and hover. `tools/check-site-pw.mjs` runs the same checks in Firefox and WebKit (Safari's engine) through Playwright, which lives in a test folder outside the repo (downloaded on Rory's yes, 2 Dec 2026; set PLAYWRIGHT_DIR and PLAYWRIGHT_BROWSERS_PATH): all pass in Firefox 159 and WebKit 27.2 (664 checks across the four browsers). WebKit moves no focus with Tab (Safari leaves links out of Tab by default), so its focus rings are checked by focusing each link. Real Safari is checked on Rory's iPhone and iPad.
- Rory made the public repo `megamasterd/megamastergames` on 2 Dec 2026; `main` is pushed to it as `origin`. This repo's own git config signs commits with GitHub's no-reply address for megamasterd (283642643+megamasterd@users.noreply.github.com), so no personal email goes public; the four commits made before the first push were rewritten to it. Keep it that way.
- Done 2 Dec, 22:55: Pages on (main, /docs); in Cloudflare the apex has the four GitHub A records and www is a CNAME to megamasterd.github.io, all DNS only; the Redirect Rule is deleted. http://megamastergames.co.uk serves the page and www redirects to it.
- 2 Dec, 23:45: the padlock. GitHub's certificate request had stuck (the domain was first saved while it still went through the Cloudflare redirect); Rory cleared and re-saved the custom domain, which GitHub records as two commits ("Delete CNAME", "Create CNAME", pulled at c1d9dbc), and the certificate came within minutes: CN megamastergames.co.uk, covering www, until 2 Mar 2027 (GitHub renews it). Live over https: our own certificate, every request on megamastergames.co.uk, fonts and art loaded, no errors. After any re-save of the domain, `git pull` before pushing. Enforce HTTPS ticked at 23:47: http://, http://www and https://www all end at https://megamastergames.co.uk/ (301s). The swap is finished.
- The plan as it was: Pages on (main, /docs, custom domain megamastergames.co.uk); then in ONE sitting in Cloudflare: apex A record edited to 185.199.108.153 and three more A records (.109/.110/.111.153), www as a CNAME to megamasterd.github.io, all DNS only, then the Redirect Rule deleted; then Enforce HTTPS once GitHub's certificate is ready. Check both addresses after each.
- Rory's changes on the live page, 2 Dec 2026: shinier Play buttons ("maybe make the buttons a bit more shiny"; 2885b17), passed on the question board (mmg-1: "Pass"); Scurries' gull with nothing in its beak ("lets take the chip out his mouth here"; 0897475). Scurries' line changed from "Guard the cone. Nick the chips. Mind the gulls." to "Rule the skies. Swipe the rowies. Build your nest.": Rory circled "Nick the chips." (chips sat beside Chip Heist's "Grab the chips", and the cone had gone from the gull's beak) and picked option "a" of three. Since then the checks also test that every line of words fits on one line or wraps with no word left alone.
- Questions to Rory go on Chip Heist's question board (https://claude.ai/artifact/AGY5GrwyYXrLaGTCZRTCP8), ids `mmg-1`, `mmg-2`..., under the rules in `../Word Game/briefs/QUESTIONS.md`. The coordinator relays his answers; never write `answers`. The board takes no picture uploads yet (no assets capability), so a question carries a link.
- `node tools/make-images.mjs` remakes `docs/share.png` and `docs/apple-touch-icon.png` after a change to the look.

## Next: the noir Chip Heist half (planned 3 Dec 2026, waits on `home-noir`)

Rory, 3 Dec 2026, with a screenshot of the front page's Chip Heist half: "remember the noir for the front page". He ruled a noir look for the whole of Chip Heist (brief 15, `../Word Game/briefs/pending/noir-art-study.md`; study page https://claude.ai/artifact/AafUzQj9uFmkU4XCyvT9pd), with rain C, "caught in the light", on the home and menus. The game's home is being built that way on `home-noir`, from one colour set, `ART.LOOK`. Build this ONLY once `home-noir` is live on chipheist.megamastergames.co.uk, lifting from what shipped, never from a mock.

- **The Scurries half stays byte for byte.** A check compares its pixels before and after.
- **The art:** `tools/lift-art.cjs chip` gets a noir path. It runs the published `art.js` with `ART.LOOK` set to noir and draws Gully re-lit on his bin, under the home's own light (its sign or lamp, whatever `home-noir` draws), as `docs/art/chip-hero.svg`, with the commit named in it. The line and the yellow Play button (with the shine Rory passed, mmg-1) stay.
- **The title:** Rory, 3 Dec 2026, of the "GULLY'S CHIP HEIST" title: "art noir font for the title too". The noir tab is mocking noir title treatments (board question `15-2`, not yet posted at 01:00). Use the one he picks, lifted from the noir tab's logo file (named with its commit), not redrawn here. Its font ships in `docs/fonts/` with its licence file beside it, listed in README.md and in the page's comment. Only a font whose licence allows shipping it with a website (the SIL Open Font Licence, as Lexend and Russo One have) goes in; if the pick's doesn't, ask Rory before building. Russo One leaves the page if nothing else uses it.
- **A picture panel:** the art sits in its own inked panel holding the sky (night blue, the dusk band, hatching instead of dots, a few stars) and the rain. Every word and the Play button sit outside it, on flat night blue: the brief's reading rule (words never on rain, glow, gradient or hatching).
- **The colours:** `ART.LOOK`'s tokens (night `#0c1124`, dusk `#2b2160`, pink `#ff3d9a`, teal `#2fe3d3`, sodium, shade) become CSS custom properties on the Chip half, copied from the shipped `ART.LOOK`; the lift script prints any that differ. Pink and teal are light in the art only, never a text colour.
- **Rain C:** CSS only, no script (the page has none). Streak tiles and light masks are SVG files in `docs/art/rain/` (the policy allows only this site's own pictures). It moves by `transform` alone and is clipped to the panel, as strong as the light: the cone under the sign or lamp, a faint hint elsewhere. On phones (under 700 wide) only the lit layers, no full-panel layer. `prefers-reduced-motion: reduce` stills it at 60%, like the game.
- **The checks, added to both scripts:** rain sits inside the panel, and no rain box overlaps any words or the Play button; with reduce motion, no rain animation runs; Chrome's `Performance.getMetrics` shows no layout or script per frame; the Scurries half's pixels are unchanged. Plus all of today's checks, four browsers, 320 to 3440 wide.
- **Order:** the build waits for BOTH `home-noir` live and Rory's `15-2` pick.
- **Before it goes live:** build on a branch (`noir-half`), publish a private preview Artifact of the built page (it serves its own files, so the rain moves), and post `mmg-2`, "The noir Chip Heist half: does it pass?" (Pass / Not a pass), with a phone screenshot and the preview link. Merge and push to `main` only after his Pass, then check both addresses live and remake `share.png`.

## Working with Rory

- He rules from tappable mocks on his phone. Give a recommendation, not a survey. Keep messages short and plain, and end each with a bold "Waiting on you:" list, or "Nothing waiting on you."
