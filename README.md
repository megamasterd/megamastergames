# MegaMaster Games

The front page of [megamastergames.co.uk](https://megamastergames.co.uk/): one half for each game.

- **Scurries**, an Aberdeen seagull saga: <https://scurries.megamastergames.co.uk/>
- **Gully's Chip Heist**, a reading and spelling game: <https://chipheist.megamastergames.co.uk/>

The site is the `docs/` folder, plain static files served by GitHub Pages: no scripts, no cookies, no tracking, and nothing loaded from any other site. Chip Heist's fonts, Lexend for its words and Tilt Neon for its neon title, ship in `docs/fonts/` under the SIL Open Font Licence (the licence files are beside them), copied from the game.

`tools/` holds the checks and the scripts that lift each game's art and make the share picture (`node tools/check-site.mjs`).
