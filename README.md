# Horde (horde-game)

A tower defence held upright in one hand: the horde comes from above, the Gunner stands on his crashed rocket and shoots
by himself. A battle takes some four minutes and is all about what is built in it.

- **Cards** are the heart of it: every level offers three, some sixteen in a battle. A card is a line of three levels, and
  the third turns it into something else. First comes the way of the Gunner (fire, ice or current; it closes the other
  two), then there is room for six lines, two of them those who stand beside him. A line at III and its own helper at II
  open a **summit**, once in a battle. Strength comes from the cards, not from time: waves 6 and 9 ask what has been
  built, and cards taken at random lose. The end names the build and tells what did the work.
- **The big blow** is the one thing for the finger: a tap on the field, every seven or eight seconds, is a rocket. The
  volley he fires himself when a crowd is worth it. A moment worth a blow is lit on the enemies. A tap on a barrel is free.
- **Elements meet**: fire on ice is steam, a hit breaks the frozen, lightning runs along the wet and the cold.
- **The horde** has ten kinds, each arrives in its own way (a gate, a flash, a ship's beam, from the sky, from under the
  ground; the overlord falls) and four of them ask for an answer: a shell, a worm, a brain, a mother.
- **One world**: a rocket has crashed on another planet; ours are a spaceman and machines, theirs are monsters. No magic.
- Five stages, one after another. Nothing else is kept between battles.

## Layout

- `public/` — the game, served as it is (no build step):
  - `battle.js` — the rules, no browser: `KIND`, `COME`, `TUNE` (how hard it is), `PLAYERS` (bots for the checks and for
    the battle behind the title); `cards.js` — the cards and how they are dealt;
  - `view.js` — the picture (canvas 2D), from `pen.js` (outline and shade), `foes.js`, `men.js`, `place.js`;
  - `client.js` — screens, the finger, hints, the clock; `lang.js`, `lang/<code>.js` — the words in 13 languages;
  - `sounds.js`, `sfx/`, `music/` — sounds, some recorded (`CREDITS.md`), some made by `tools/sounds.py`;
  - `version.js`, `sw.js` — the version and the offline cache (`tools/release.mjs` writes both);
  - `kit/` — the shell from [game-kit](https://github.com/zxibizz/game-kit): screen, sound, saving, updates,
    languages, settings. **Not edited here**: change it in game-kit and run `tools/kit-sync.mjs`.
- `server/` — Node 22 without dependencies: static files and `/healthz`; `/proto/` (the prototype's old address) leads home.
- `test/` — `battle.test.js` (the rules), `kit.test.js` comes from game-kit.
- `e2e/play.py` — the game in Chromium (`pwpy e2e/play.py [game-kit]`), screenshots in `~/tmp/e2e/horde/`.
- `tools/icons.py` — draws the icons; `tools/sounds.py` — makes the sounds and the music.

## Develop

```sh
npm start                      # http://localhost:8080 (?go=1 straight into a battle, &grade=1…5&seed=N&cards=way.fire,side.pylon,…&at=60&bot=1&perf)
node --test test/*.test.js
node tools/release.mjs --assets   # after adding or removing a file in public/
```

## Release

Every change in `public/` needs a new version, or devices stay on the old one:

```sh
node tools/release.mjs X.Y.Z   # version.js, sw.js, package.json and the offline file list
git commit -am "release: X.Y.Z" && git tag vX.Y.Z && git push origin main vX.Y.Z
```

The tag builds `ghcr.io/zxibizz/horde-game:X.Y.Z` (GitHub Actions, after the tests).

## game-kit

`kit.lock.json` records the version of game-kit and the hashes of its files. To move to another version:

```sh
node tools/kit-sync.mjs ../game-kit --ref vX.Y.Z
node --test test/*.test.js && node tools/release.mjs <next version>
```
