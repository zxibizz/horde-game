# Horde (horde-game)

A tower defence held upright in one hand: the horde comes from above, the Gunner stands on his crashed rocket and shoots
by himself. A battle takes some four minutes and is all about what is built in it.

- **Cards** are the heart of it: every level offers three (some fifteen in a battle), and each changes how the battle
  looks and works: the machine gun grows barrels, the rocket splits, a pylon, a turret or a mage takes one of the two
  places beside the Gunner, drones arrive. A road of cards ends in a golden one; what fits together is marked.
- **The big blow** is the one thing for the finger: a tap on the field, every seven or eight seconds, a rocket and a
  volley in turn. A moment worth it is lit on the enemies. A tap on a barrel is free.
- **Elements meet**: fire on ice is steam, a hit breaks the frozen, lightning runs along the wet and the cold.
- **The horde** has ten kinds, each arrives in its own way (a gate, a flash, a ship's beam, from the sky, from under the
  ground; the king falls) and four of them ask for an answer: a shield, a mole, a banner, a hive.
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
npm start                      # http://localhost:8080 (?go=1 straight into a battle, &grade=1…5&seed=N&cards=side.pylon,…&at=60&bot=1&perf)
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
