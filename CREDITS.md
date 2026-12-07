# Credits — The Lantern Keeper's Last Tide

Every part of this entry is original and procedural:

- **Art:** all scenes, characters, item icons and effects are drawn by
  the game's own Canvas 2D code (`game/js/art.js`, `game/js/fx.js`).
  No third-party images, sprites, textures or fonts are used, and
  there is no `game/assets/` folder of downloaded material.
- **Sound and music:** all ambience, music and effects are synthesised
  live with the Web Audio API (`game/js/audio.js`). No audio files.
- **Code:** vanilla HTML/CSS/JavaScript written for this entry. No
  external libraries or engines are vendored into the game.
- **Kit library:** `vendor/makefun-game.ts` is the make.fun kit file,
  copied unchanged as the bounty rules require; it is used only by
  `main.ts` to build `dossier.json` at grading time.

The game plays fully offline from its static files and makes no
network requests.
