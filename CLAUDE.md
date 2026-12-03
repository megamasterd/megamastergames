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
- Questions to Rory go on Chip Heist's question board (https://claude.ai/artifact/AGY5GrwyYXrLaGTCZRTCP8), ids `mmg-1`, `mmg-2`..., under the rules in `../Word Game/briefs/QUESTIONS.md`. The coordinator relays his answers; never write `answers` (reading one to confirm a relayed answer is fine). Since 3 Dec the board takes pictures (assets capability), so a question carries a picture and a link.
- `node tools/make-images.mjs` remakes `docs/share.png` and `docs/apple-touch-icon.png` after a change to the look.

## The noir Chip Heist half (live since 3 Dec 2026)

Rory, 3 Dec 2026, with a screenshot of the front page's Chip Heist half: "remember the noir for the front page". He ruled a noir look for the whole of Chip Heist (brief 15, `../Word Game/briefs/pending/noir-art-study.md`, whose stage 6 is this page; study page https://claude.ai/artifact/AafUzQj9uFmkU4XCyvT9pd), with rain C, "caught in the light". The game's noir home went live at 05:58 UTC on 3 Dec. The half was built on `noir-half` (0e0c812, 2a3840a), lifted from Word Game `weekly` 93a380e (the live game's art.js, byte for byte); preview https://claude.ai/artifact/G5RTG1e77v39U6mCKjNRB8; Rory passed it on the board (`mmg-2`, "Pass", 07:19 on 3 Dec), and it was merged to `main` and pushed (cd9e784), live at 07:22 UTC. Checked live then: every served file matches the commit byte for byte; in Chrome at phone, laptop and desktop sizes the page loads with no errors and every request on our own address, the rain falls, and both Play buttons open their games (200); http, www and https://www still end at https://megamastergames.co.uk/. These stay the rules for the Chip half:

- **The Scurries half stays as it is.** `node tools/same-scurries.mjs [base-ref]` proves it after any change to the Chip half: every element's style and box the same, pixels the same except the letter edges of its words (Chrome draws text slightly differently once the old Chip half's halftone layer is gone, on phone screens).
- **The art** is lifted, never redrawn: `node tools/lift-art.cjs chip` runs the published `art.js` with `ART.withLook('noir', ...)` and draws Gully re-lit on his bin under the moon, the night town and the home's neon sign as `docs/art/chip-hero.svg`, with the commit named in it, plus the rain tiles `docs/art/rain-moon.svg` and `rain-sign.svg` from atmos.js's `tile()`. It prints `ART.TOK`; the half's colours (`--night`, `--pink`) are copied from it. Lift from what is live in the game, never from a mock.
- **A picture panel:** the art and the rain sit in an inked panel. Every word and the Play button sit outside it, on flat night blue (the brief's reading rule: words never on rain, glow, gradient or hatching). Pink and teal are light in the art only, never a text colour; the pink tube under the title is light, not words.
- **Rain C:** CSS only, no script (the page has none). Two soft windows, the moon's halo and the sign, clipped to the panel; it moves by `transform` alone. `prefers-reduced-motion: reduce` stills it at 60%, like the game.
- **The checks** (both scripts, four browsers, 320 to 3440 wide; 886 pass): today's checks, plus the rain sits inside the panel and no rain box overlaps any words, the title or a Play button; with reduce motion nothing moves; in Chrome and Edge 3 s of rain cause no layout and run no script (`Performance.getMetrics`).
- **Before a change to the half goes live:** build it on a branch, `node tools/build-preview.mjs "<title>"` and publish `mocks/preview.html` with `art/*` as a private preview Artifact, post a Pass question on the board with a phone picture and the link, and merge only after his Pass. Then push, check the live site, and remake `share.png`.

## Next: the noir title (picked 3 Dec 2026, waits on the game)

Rory, 3 Dec 2026, of the "GULLY'S CHIP HEIST" title: "art noir font for the title too". On board `15-3` (mocks https://claude.ai/artifact/4GLUt3UZHNQ3tsdcQWSaxD) he picked A, "Neon sign": Tilt Neon lettering as pink and teal tubes, the I in CHIP flickering, the flicker stopping for reduce motion. Until it ships, the half keeps today's lettering with the home's pink tube under it.

- **Wait for the game.** The noir tab builds it as one function in `art.js` (`ART.title`; `NOIR_HOME.title` in the mocks). Lift it only once it is live on chipheist.megamastergames.co.uk, from the published art.js (named with its commit), the same way as Gully; never from the mock.
- **The font:** Tilt Neon is SIL Open Font Licence, so it may ship. Copy the game's font file and its licence into `docs/fonts/`, list it in README.md and in the page's comment. Russo One leaves the page if nothing else uses it.
- **The flicker:** CSS only, no script; stilled under `prefers-reduced-motion: reduce`. Add both to the checks (the title loads its font; nothing flickers with reduce motion; no layout or script per frame).
- **Then** the usual way: a branch, a preview, board question `mmg-3` ("The neon title: does it pass?") with a phone picture, merge on his Pass.

## Working with Rory

- He rules from tappable mocks on his phone. Give a recommendation, not a survey. Keep messages short and plain, and end each with a bold "Waiting on you:" list, or "Nothing waiting on you."

## SCURRIES on an upright iPad (built 3 Dec 2026 on `scurries-fit`, waits on Rory's Pass, `mmg-4`)

Found while building the neon title: on the live page, SCURRIES was wider than its half on any upright iPad or tall window just over 700 wide (744 x 1133, 820 x 1100, 1024 x 1366, 700 x 1000), and the half cut both ends off. Its size followed only the screen's height. The coordinator asked for the fix as its own small change, on its own branch, with a check that fails when any title runs past its half.

- **The fix** (24f0183, one rule in the wide-screen block): `.name`'s size is the smaller of the height-based size and the half's width less its padding, divided by 5.9. The word is 4.86 times its size in Segoe UI (the same in all four engines here); 5.9 leaves room for Apple's wider rounded letters, which can't be measured on this PC (Rory checks on his iPad). If the `.half` padding changes, this rule follows it.
- **What changes:** at the 4 upright sizes only the word's size changes (93.5 to 54.6 px at 820 x 1100), and the rest of the column moves up or down to stay centred; no other style changes. At the other 17 sizes the Scurries half is identical in styles, boxes and pixels.
- **The check** (both scripts): every title, line and Play button sits inside its own half with 4 px to spare, at three more upright sizes (iPad mini, iPad Pro, a 700 x 1000 window). It failed at all four upright sizes in all four browsers before the fix. 1114 checks pass with it.
- **Board:** `mmg-4`, "SCURRIES fits on an upright iPad: pass?", with a live-now and with-the-fix picture at 820 x 1100 and a preview to open on the iPad (https://claude.ai/artifact/QaKCRGP9HJAVK1qWmoHW77).
- **On Pass:** merge `scurries-fit` into `main`, push, check live. If `neon-title` has merged first, rebase onto it and rerun the checks (both touch the checks and this file); then `tools/same-scurries.mjs` compares against the new main. Drop the "Known, not yet fixed" note `neon-title` carries.
