# Horde (horde-game)

A tower defence held upright in one hand: the horde comes from above, the hero stands on his rocket and shoots by
himself. A flight is nine stops in three acts, nine battles of a minute or two, and is all about what is built on the way.
Each act ends with a leader: the Overmind, the Foremother, then the king. With the king beaten one may end the flight or
follow the signal: three more battles, harder, with a king of their own.

- **The flight**: before every stop a fork of two or three: the arena, the threat, the danger and the prize are seen
  beforehand, calm and poor or dangerous and rich. Damage to the hull goes on to the next battle, but for a third of it, patched up after a battle won. In the dock scrap, the one
  currency, buys modules, places for them and repairs, or other goods. It is saved at every step and can be left at any moment.
- **Six kinds of battle**: the ordinary one, the horde against the ship; a *breakout*, where the ship is in flight between
  rocks and has to hold out until it jumps; a *beacon*, beset from every side under a dome that takes the first blows; *nests*, which hatch the horde till they are
  destroyed; a *raid*, where a convoy drives past along three roads and every wagon broken is scrap, those that get away are lost, and the
  ship itself is in no danger; a *duel* with an ace, who dashes about and loads a beam: the big blow at that moment breaks it off.
  Some forks offer three special ones, others one beside two ordinary.
- **The ship is built of modules**, and every one of them grows: two arms for the blow, one gun that fires by itself, two helpers
  at the sides, a hull, a hold and a bag for two more. A level in battle is a plus on any of them, the dock sells modules and further
  pluses for scrap. An arm and a gun fork at III, a helper at II; one that has gone all its way with its own helper beside it opens a **summit**, once on a ship.
  **The king** at the end has a habit known from the start: he does not burn, he swallows your main blow or he silences the helpers.
- **Four guns**: the *machine gun* takes the nearest (a sweep from edge to edge, point blank, or bursting bullets), the *shotgun* throws back whoever has come close
  (a wall of shot, a kick, a ricochet), the *mortar* comes down in the thickest of them (a cluster, a heavy shell, a volley), *plasma* goes for the sturdiest and no shield stops it
  (overheating, splinters, an overcharge).
- **One hero, eight arms**: a flight begins with one of three ships, and its arm says how he strikes. The *gun* rakes a lane, the *rocket*
  blows up a spot, *gravity* pulls the crowd together and knocks it against itself, the *laser* cuts a strip across,
  the *wave* throws the crowd back into itself, the *saw* leaps from one to the next, the *railgun* breaks one tough foe and sprays those behind, the *swarm* gives everyone in a circle a small rocket. A second arm works on those the first has struck, or it is more of the same one. Each helper
  at the sides answers the blow on a condition of his own, so the pair is worth choosing.
- **Four arenas**: a valley with a river; fields of lava, where the river burns, cracks explode and ice is weaker; a glacier, where the
  frozen river chills and is crossed anywhere, foes slide further and fire is weaker; a swamp, where the river smears with oil, bubbles of gas burst
  and current is weaker.
- **Fire, ice, lightning and gravity** come from the helpers alone: the flamethrower, the cryo gun, the coil, the void; the turret and the pylon
  are the other two. Neither the gun nor the blow has an element. The end names the build and tells what did the work.
- **The big blow** is the one thing for the finger: a tap on the field, every seven or eight seconds, is the arm he has chosen. A moment worth a blow is lit on the enemies. A tap on a barrel is free.
- **Elements meet**: fire on ice is steam, a hit breaks the frozen, lightning runs along the wet and the cold.
- **The horde** has ten kinds, each arrives in its own way (a gate, a flash, a ship's beam, from the sky, from under the
  ground; the overlord falls) and four of them ask for an answer: a shell, a worm, a brain, a mother.
- **Harm by degrees**: saucers, leaders and nests shoot at the ship from afar, so what lives long costs hull even if nothing breaks through;
  a big blow while they take aim spoils the shot. At 60 and at 30 of the hull the ship once throws back all who stand near.
- **One world**: a rocket has crashed on another planet; ours are a spaceman and machines, theirs are monsters. No magic.
- Five stages: a king beaten opens the next. Nothing that makes one stronger is kept between flights.

## Layout

- `public/` — the game, served as it is (no build step):
  - `battle.js` — the rules, no browser: `KIND`, `COME`, `TUNE` (how hard it is), `PLAYERS` (bots for the checks and for
    the battle behind the title); `ship.js` — the modules, their branches and pairs;
    `run.js` — the flight: stops, dock, modules, saving;
  - `view.js` — the picture (canvas 2D), from `pen.js` (outline and shade), `foes.js`, `men.js`, `place.js`, `signs.js`;
  - `client.js` — screens, the finger, hints, the clock; `flight.js` — the map and the dock; `lang.js`, `lang/<code>.js` — the words in 13 languages;
  - `sounds.js`, `sfx/`, `music/` — sounds, some recorded (`CREDITS.md`), some made by `tools/sounds.py`;
  - `version.js`, `sw.js` — the version and the offline cache (`tools/release.mjs` writes both);
  - `kit/` — the shell from [game-kit](https://github.com/zxibizz/game-kit): screen, sound, saving, updates,
    languages, settings. **Not edited here**: change it in game-kit and run `tools/kit-sync.mjs`.
- `server/` — Node 22 without dependencies: static files, `/healthz` and the record of flights; `/proto/` (the prototype's old address) leads home.
- `test/` — `battle.test.js`, `arms.test.js`, `helpers.test.js`, `run.test.js` (the rules), `fly.js` (bots that fly whole flights), `kit.test.js` comes from game-kit.
- `server/telemetry.js` with `public/telemetry.js` — the record of flights: `POST /api/telemetry`, kept in `$TELEMETRY_DIR/<day>.jsonl`, read with `$TELEMETRY_TOKEN`; `tools/sessions.mjs` prints the flights and what the battles cost.
- `e2e/play.py` — the game in Chromium (`pwpy e2e/play.py [game-kit]`), screenshots in `~/tmp/e2e/horde/`.
- `tools/icons.py` — draws the icons; `tools/sounds.py` — makes the sounds and the music.

## Develop

```sh
npm start                      # http://localhost:8080 (?go=1 straight into a battle, &to=map|dock&grade=1…5&seed=N&hop=0…8&arena=lava|ice|swamp&threat=mole&kind=rush|ring|nest|raid|duel&king=maw&cards=arm.saw,gun.over,side.pylon,…&mods=plasma,pull,keg&at=60&bot=good&perf)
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
