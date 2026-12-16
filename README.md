# Horde (horde-game)

Heroes against the horde, held upright in one hand: a run of five battles, some eight minutes, saved after every battle.

You set out with one hero on one of his two ways and know from the start which of the three chiefs waits at the end.
In a battle the horde comes from above as one stream and everybody shoots by themselves. What the player decides:

- **the road**: after the first battle a companion joins (one of three); then, three times, there are two doors — each
  shows who waits behind it and what is won there (a hero, a rank, a relic, a trick, the crown); before the chief there
  is a camp. The squad and its wounds go along from battle to battle;
- **blows** are paid from one energy for the whole squad: a tap on the hero, then a tap on the field (or a drag from him
  to the field). Each of the twelve has something it is made for (`GOALS`: a dense crowd, iron, somebody big, those who
  burn…): hit enough of it and the blow is stronger and gives a diamond back. The count is shown under the finger;
- **barrels** roll with the horde in pairs, one of the two: a hero or a rank for good, or help at once;
- **ways** (rank 3), **relics** (a rule of its own for the whole run), **the crown** — only the main hero becomes a legend;
- **battles** are unlike: seven kinds of the horde, each with its own order and guests; a shaman wards from shots,
  bombers explode where they die, riders are fast, a thief carries a relic away. The stone chief lifts a rock that only
  a blow breaks off, the witch is kept by three totems, the rhino is soft only after his charge.

What stays after a run: **experience** — a hero learns up to three tricks that change how he fights, one is taken along
(two from level 4); **inheritance** — a relic found before can be taken along and then rests for a run; **skulls** —
after the first victory the run can be made harder in six ways. No coins, no shop.

Elements work on each other: fire on ice is steam, lightning on fire an overload, ice leads lightning on, the frozen
break under everything.

## Layout

- `public/` — the game, served as it is (no build step):
  - `forms.js` — the numbers: heroes, ways, blows and their goals, tricks, animals, mines,
    relics, the horde's kinds, battles, chiefs, skulls;
  - `sim.js` — the battle's rules, with no browser: what all that does, choices, barrels, how hard it gets; `BOTS` —
    players for the checks and for the demo behind the title;
  - `run.js` — the run between battles: doors, prizes, the camp, experience; no browser either;
  - `view.js` — the picture (three.js in `vendor/`): drawn sprites (`art/`) standing under a tilted camera, light,
    numbers, what is under a finger; `sounds.js` — recorded sounds (`sfx/`, CC0, see `CREDITS.md`);
  - `client.js` — screens, taps, hints, the clock; `lang.js` and `lang/<code>.js` — the words in 13 languages;
  - `version.js`, `sw.js` — the version and the offline cache (`tools/release.mjs` writes both);
  - `kit/` — the shell from [game-kit](https://github.com/zxibizz/game-kit): screen, sound, saving, updates,
    languages, settings. **Not edited here**: change it in game-kit and run `tools/kit-sync.mjs`.
- `server/` — Node 22 without dependencies: static files and `/healthz`.
- `test/` — `node --test test/*.test.js`: `sim.test.js` (the rules), `kit.test.js` comes from game-kit.
- `e2e/play.py` — the game in Chromium (`pwpy e2e/play.py`), screenshots in `~/tmp/e2e/horde/`.
- `tools/balance.mjs` — bots play runs and say how hard they are; `tools/icons.py` — draws the icons.

## Develop

```sh
npm start                      # http://localhost:8080 (?stage=0…4&fight=bats&chief=ram&hero=fire&way=b&trick=keg&seed=N, &bot=good plays by itself, &perf)
node --test test/*.test.js
node tools/balance.mjs 48 good,plain ways   # runs, bots; ways — what each way is worth, chief — by chief
node tools/release.mjs --assets   # after adding or removing a file in public/
```

How hard it is: `TOUGH`, `FLOW`, `BITE`, `CASK` in `public/sim.js` (by battle), `KIND`, `ARMS`, `GOALS` in `public/forms.js`.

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
