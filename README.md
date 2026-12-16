# Horde (horde-game)

Heroes against the horde: a battle of about three and a half minutes, held upright in one hand.

Four places at the bottom of the field, one hero to begin with, six who could come; the horde comes from above as one
stream and everybody shoots by themselves. What the player decides:

- **barrels** roll with the horde in pairs, each with a card and a number. A tap aims everyone at a barrel — and while
  they break it nobody holds the horde back. One of the two: the other is gone. The card calls a hero to a free place,
  raises the rank of the one already here (1 to 4), heals, fills the energy or is a chest;
- **ways**: at rank 3 the battle stands still and one of the hero's two ways is picked. From then on he fights
  differently (arrows at many or one bolt through all; wolves or a bear; a battery or a minefield…) and has a blow of
  his own — twelve in all;
- **relics**: a chest, or a troll who carries one, gives one of three — a rule of its own for the whole battle (the
  burning explode, blows are repeated, every empty place makes the others stronger…);
- **blows** are paid from one energy for the whole squad: a tap on the hero, then a tap on the field (or a drag from him
  to the field; a second tap on him — he picks the place). While aiming the battle runs slowly;
- **the horde**: a shaman wards those around him from shots, bombers explode where they die, bats fly over mines and
  walls, the chief lifts a rock that only a blow breaks off. Each level has a horde of another make, tougher every time.

Elements work on each other: fire on ice is steam, lightning on fire an overload, ice leads lightning on, the frozen
break under everything.

## Layout

- `public/` — the game, served as it is (no build step):
  - `forms.js` — the numbers: heroes, ways, blows, animals, mines, relics, the horde's kinds and the levels' mixes;
  - `sim.js` — the battle's rules, with no browser: what all that does, choices, barrels, how hard it gets; `BOTS` —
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
node tools/balance.mjs 1 36 random way   # level, battles, bot; way — what each way and relic is worth
node tools/release.mjs --assets   # after adding or removing a file in public/
```

How hard it is: `BASE`, `tough()` and `crowd()` in `public/sim.js` (time and level), `KIND` and `ARMS` in `public/forms.js`, `sec` in `pair()` (how long a barrel takes).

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
