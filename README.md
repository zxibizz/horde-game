# Horde (horde-game)

Four heroes against the horde: a battle of about three and a half minutes, held upright in one hand.

Four places at the bottom of the field, one hero to begin with; the horde comes from above as one stream and everybody
shoots by themselves. Barrels roll with the horde in pairs, each with a card and a number. A tap aims everyone at a
barrel — and while they break it nobody holds the horde back. One of the two: the other is gone. The card calls a hero
to a free place or raises the rank of the one already here; a rank changes the looks and the attack, and rank 4 is a
legend with a blow of its own (dragon beam, ice vortex, thunder fist, rain of fire), charged by time and struck by a
tap on the hero. There is no base and no crowd of soldiers: the same four get stronger. At the end comes the chief;
kill him and the next, tougher level opens.

## Layout

- `public/` — the game, served as it is (no build step):
  - `sim.js` — the battle's rules, with no browser: the horde, heroes, barrels, legends, how hard it gets; `BOTS` —
    players for the checks and for the demo behind the title;
  - `view.js` — the picture (three.js in `vendor/`): drawn sprites (`art/`) standing under a tilted camera, light,
    numbers, what is under a finger; `sounds.js` — recorded sounds (`sfx/`, CC0, see `CREDITS.md`);
  - `client.js` — screens, taps, hints, the clock; `lang.js` and `lang/<code>.js` — the words in 13 languages;
  - `version.js`, `sw.js` — the version and the offline cache (`tools/release.mjs` writes both);
  - `kit/` — the shell from [game-kit](https://github.com/zxibizz/game-kit): screen, sound, saving, updates,
    languages, settings. **Not edited here**: change it in game-kit and run `tools/kit-sync.mjs`.
- `server/` — Node 22 without dependencies: static files and `/healthz`.
- `test/` — `node --test test/*.test.js`: `sim.test.js` (the rules), `kit.test.js` comes from game-kit.
- `e2e/play.py` — the game in Chromium (`pwpy e2e/play.py`), screenshots in `~/tmp/e2e/horde/`.
- `tools/balance.mjs` — bots play a level and say how hard it is; `tools/icons.py` — draws the icons.

## Develop

```sh
npm start                      # http://localhost:8080 (?level=N&seed=N, &bot=good plays by itself, &perf)
node --test test/*.test.js
node tools/balance.mjs 1 12 random
node tools/release.mjs --assets   # after adding or removing a file in public/
```

How hard it is: `tough()` and `crowd()` in `public/sim.js` (time and level), `sec` in `pair()` (how long a barrel takes).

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
