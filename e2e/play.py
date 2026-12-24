"""The game in Chromium: pwpy e2e/play.py [game-kit checkout] [flow|kinds|offers|record|sizes|sizes:1/3]

- the home screen: a bot's battle behind the title, one button; a tap opens the map of the flight;
- the map: the king is known, two stops to choose from; a tap on one begins the battle;
- the arm is chosen first, one of eight, then the way and who stands beside; with the third battle comes a second arm, of four;
- the blow lands where a finger touches the field, then it has to load; the hint about it goes and does not return;
- the cards: three, a tap takes one and the battle goes on, or they are passed over for scrap; the pause stands still and shows what was taken;
- a won battle leads to the dock: buying, repair, one module instead of another, whose place a helper takes, a spare nest; then to the map again, with three stops;
- the second fork offers the other kinds of battle, each is played to its end;
- a flight left in the middle of a battle goes on after a reload, with the same battle; it can be given up with two taps;
- a chief waits at the end of the first two acts; the king beaten opens the next stage, or the signal is followed: three more battles;
- a lost flight begins anew; the stage is kept over a reload;
- the stage reached in 0.9 (`horde4.*`) and the settings are taken over;
- phones from small to large, a tablet, a desktop: buttons, cards and the hero are on the screen, words fit;
- the flight is recorded: kept while the server does not answer, sent when it does, read back by tools/sessions.mjs;
- the recordings and the music load and decode; no errors in the console.
The shell itself (offline, update, iPhone window, languages) is checked by game-kit's e2e/shell.py.
Screenshots: ~/tmp/e2e/horde/.
"""
import json
import os
import pathlib
import subprocess
import sys
import tempfile

KIT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2] / 'game-kit')
sys.path.insert(0, str(KIT / 'e2e'))
from common import NODE, Check, serve, shots, watch_errors  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

GAME = pathlib.Path(__file__).resolve().parents[1]
OUT = shots(GAME)
FIT = '''() => [...document.querySelectorAll('button, .pick b, .pick small, .pick em, .modList b, .modList small, #endBuild b, #endRows span, h1, h2')].filter((e) => e.offsetParent && !e.closest('[hidden]')).flatMap((e) => {
  const r = e.getBoundingClientRect(), n = e.id || e.textContent.slice(0, 20); return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1 ? [n + ' off'] : !e.matches('.pick') && e.scrollWidth > e.clientWidth + 1 ? [n + ' wide'] : e.matches('.pick') && e.scrollHeight > e.clientHeight + 1 ? [n + ' cut'] : []; })'''

# the map and the dock may be scrolled: nothing sticks out at the sides, no word is cut
WIDE = '''() => [...document.querySelectorAll('#map *, #dock *')].filter((e) => e.offsetParent).flatMap((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || !e.matches('.pick, .view, .view *, .track *, .foot2') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' ? [(e.id || e.className || e.tagName) + ': ' + e.textContent.slice(0, 24)] : []; })'''


def main():
    c = Check('horde: play')
    records = tempfile.TemporaryDirectory(prefix='horde-records-')
    os.environ['TELEMETRY_DIR'] = records.name   # the server started below keeps them here
    with sync_playwright() as p, serve(GAME) as base:
        b = p.chromium.launch()
        part = sys.argv[2] if len(sys.argv) > 2 else 'all'   # one part, to run side by side, or all

        def opened(w, h, path='/', old=None, langs='en'):
            ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, service_workers='block', locale=langs)
            page = ctx.new_page()
            page.set_default_timeout(10000)
            if old:
                page.add_init_script(f"if (!localStorage.getItem('horde.one')) {{ const o = {old}; for (const k in o) localStorage.setItem(k, o[k]); }}")
            page.errors = watch_errors(page)
            page.goto(base + path)
            page.wait_for_selector('body.ready')
            return page

        def free(page):
            """What is chosen for nothing before a battle, whatever it is."""
            page.wait_for_function("['play', 'cards'].includes(__horde.mode)")
            while page.evaluate("__horde.mode === 'cards' && !!__horde.S.offer[0]?.free"):
                n = page.evaluate('__horde.S.taken.length')
                page.wait_for_timeout(600)
                page.locator('#picks button').nth(1).tap()
                page.wait_for_function(f'__horde.S.taken.length > {n}')

        def record():
            kept = lambda: [json.loads(line) for f in sorted(pathlib.Path(records.name).glob('*.jsonl')) for line in f.read_text().splitlines()]
            page = opened(390, 844)
            ev = page.evaluate
            page.tap('#btnPlay')
            page.wait_for_timeout(600)
            c.ok(ev("localStorage.getItem('horde.tq')") is None and not kept(), 'a checked browser records nothing')
            page.context.close()
            page = opened(390, 844, old="{ 'horde.dev': 'agent-check' }")
            ev = page.evaluate
            page.route('**/api/telemetry', lambda r: r.fulfill(status=404))
            page.tap('#btnPlay')
            page.wait_for_function("__horde.mode === 'map'")
            page.wait_for_timeout(500)
            page.locator('#stops button').nth(0).tap()
            page.wait_for_function("__horde.mode === 'cards'")
            page.wait_for_timeout(700)
            free(page)
            page.wait_for_function("__horde.mode === 'play'")
            page.wait_for_timeout(1500)
            c.ok(ev("JSON.parse(localStorage.getItem('horde.tq')).map((r) => r.type).join()") == 'start' and not kept(), 'the server does not take it: the record waits, the game goes on')
            page.unroute('**/api/telemetry')
            ev("__horde.S.wall = 61; __horde.S.over = 'won'; __horde.after()")
            page.wait_for_function("__horde.mode === 'dock' && JSON.parse(localStorage.getItem('horde.tq')).length === 0")
            got = kept()
            c.ok([r['type'] for r in got] == ['start', 'battle'] and got[1]['hull'] == [100, 61] and got[1]['offers'][0][2].startswith('arm.') and got[1]['frames'][0] > 10, f'then all of it is sent: {[r["type"] for r in got]}')
            file = next(pathlib.Path(records.name).glob('*.jsonl'))
            told = [subprocess.run([NODE, 'tools/sessions.mjs', '--file', str(file), '--dev', 'agent-check', *more], cwd=GAME, capture_output=True, text=True) for more in ([], ['--flight', got[0]['id'][:8]])]
            c.ok(all(r.returncode == 0 for r in told) and '1 flights' in told[0].stdout and 'hull 100 → 61' in told[1].stdout, f'tools/sessions.mjs reads it {told[0].stderr[-200:]}{told[1].stderr[-200:]}')
            page.context.close()

        def flow():
            page = opened(390, 844)
            ev = page.evaluate
            c.ok(ev("__horde.mode === 'home' && !!__horde.S.demo"), 'home: a battle goes on behind the title')
            page.tap('#btnPlay')
            page.wait_for_function("__horde.mode === 'map'")
            page.wait_for_timeout(500)
            c.ok(page.locator('#stops button').count() == 2 and page.locator('#king b').inner_text() != '', 'the map: two stops, the king is known')
            page.screenshot(path=OUT / 'map.png')
            page.locator('#stops button').nth(0).tap()
            page.wait_for_function("__horde.mode === 'cards'")
            page.wait_for_timeout(700)
            c.ok(page.locator('#picks button').count() == 8 and page.locator('#btnOther').is_hidden(), 'the arm is chosen first')
            page.screenshot(path=OUT / 'who.png')
            page.locator('#picks button').nth(0).tap()
            page.wait_for_function("__horde.S.offer[0]?.of === 'way'")
            page.wait_for_timeout(600)
            page.locator('#picks button').nth(0).tap()
            page.wait_for_function("__horde.S.offer[0]?.of === 'side'")
            page.wait_for_timeout(600)
            c.ok(page.locator('#picks button').count() == 3 and page.locator('#btnSkip').is_hidden() and page.locator('#btnOther').is_hidden(), 'then the way, then one of three to stand beside')
            page.screenshot(path=OUT / 'side.png')
            page.locator('#picks button').nth(0).tap()
            page.wait_for_function("__horde.mode === 'play' && __horde.S.charge >= 1 && !document.getElementById('hint').hidden && __horde.S.e.some((e) => !(e.come > 0) && !__horde.S.props.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < 50))", timeout=25000)
            at = ev("(() => { const e = __horde.S.e.find((e) => !(e.come > 0) && !__horde.S.props.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < 50)), p = __horde.screenAt(e.x, e.y); return [__horde.left + p.x, p.y]; })()")
            page.touchscreen.tap(*at)
            page.wait_for_function('__horde.S.charge < 1 && __horde.S.stat.blows === 1')
            page.wait_for_function("document.getElementById('hint').hidden")
            c.ok(True, 'a touch on the field is the big blow, its hint goes')
            ev('__horde.step(9000, (s) => s.pause === "card"); __horde.cards()')
            page.wait_for_function("__horde.mode === 'cards'")
            page.wait_for_timeout(700)
            c.ok(page.locator('#picks button').count() == 3 and page.locator('#btnSkip').is_visible(), 'three cards, or none of them')
            page.screenshot(path=OUT / 'cards.png')
            page.locator('#picks button').nth(1).tap()
            page.wait_for_function("__horde.mode === 'play' && __horde.S.taken.length === 4")
            ev('__horde.step(9000, (s) => (s.wall = 100, s.pause === "card")); __horde.cards()')
            page.wait_for_function("__horde.mode === 'cards'")
            page.wait_for_timeout(700)
            page.tap('#btnSkip')
            page.wait_for_function("__horde.mode === 'play' && __horde.S.taken.length === 4 && __horde.S.spared === 4")
            c.ok(True, 'passed over: scrap instead of a card')
            page.tap('#btnPause')
            t0 = ev('__horde.S.t')
            page.wait_for_timeout(400)
            c.ok(ev('__horde.S.t') == t0 and page.locator('#gotAll .got').count() == ev("Object.keys(__horde.S.deck.own).filter((id) => !id.startsWith('bay.')).length + __horde.S.deck.bays.filter(Boolean).length"), 'the pause stands still and shows what was taken')
            page.tap('#btnResume')
            page.wait_for_function(f'__horde.S.t > {t0}')
            page.tap('#btnPause')
            page.tap('#btnHome')
            page.reload()
            page.wait_for_selector('body.ready')
            c.ok(page.locator('#btnNew').is_visible() and ev("__horde.progress.run.at") == 'fight', 'a flight left in a battle waits')
            page.tap('#btnPlay')
            page.wait_for_function("__horde.mode === 'cards' && __horde.S.t < 1")
            page.wait_for_timeout(700)
            free(page)
            page.wait_for_function("__horde.mode === 'play'")
            ev("__horde.S.wall = 40, __horde.run.scrap = 160, __horde.run.mods = ['echo'], __horde.run.stop.gift = null, __horde.S.over = 'won'")
            page.wait_for_function("__horde.mode === 'dock'")
            page.screenshot(path=OUT / 'dock.png')
            page.tap('#btnFix')
            c.ok(ev('__horde.run.hull') == 61, 'the dock mends the hull')
            shelf = "__horde.run.shop.mods = ['pull', 'pylon', 'coil', 'prism']; __horde.run.bays = ['frost', 'oil']; __horde.run.shop.roll = 0; __horde.dock()"
            ev(shelf)
            had = ev('__horde.run.scrap')
            page.locator('.ware').nth(0).tap()
            c.ok(ev("__horde.run.mods.join()") == 'pull' and ev('__horde.run.scrap') == had - 10, 'one module takes the place of another of its type')
            page.locator('.ware').nth(0).tap()
            c.ok(page.locator('.swap button').count() == 2 and ev('__horde.run.bays.join()') == 'frost,oil', 'a helper: whose place?')
            page.screenshot(path=OUT / 'swap.png')
            page.locator('.swap button').nth(1).tap()
            c.ok(ev("__horde.run.bays.join()") == 'frost,pylon' and ev("__horde.progress.run.bays.join()") == 'frost,pylon', 'he takes it, and it is saved')
            page.locator('#slots button').nth(6).tap()
            if page.locator('#slotWord button').count():
                page.locator('#slotWord button').nth(0).tap()
            c.ok(ev('__horde.run.spare'), 'a spare nest')
            page.tap('#btnOn')
            c.ok(ev("__horde.mode") == 'map' and page.locator('#stops button').count() == 3, 'the fork has three stops')
            c.ok(page.locator('#stops .odd').count() == 3, 'the second fork offers three other kinds of battle')
            page.locator('#stops .odd').nth(0).tap()
            page.wait_for_function("['play', 'cards'].includes(__horde.mode) && !!__horde.S.kind")
            page.wait_for_timeout(700)
            free(page)
            page.wait_for_function("__horde.mode === 'play' && !!__horde.S.kind")
            page.tap('#btnPause')
            page.tap('#btnHome')
            page.tap('#btnNew')
            c.ok(ev('!!__horde.progress.run'), 'one tap does not give a flight up')
            page.tap('#btnNew')
            c.ok(ev('__horde.progress.run === null') and page.locator('#btnNew').is_hidden(), 'two do')
            page.tap('#btnPlay')
            ev("__horde.run.hop = 8; __horde.run.stops = [{ arena: 'lava', threat: 'boss', danger: 2, king: __horde.run.king, scrap: 0, gift: null }]; __horde.start()")
            page.wait_for_function("__horde.mode === 'cards'")
            for n in (8, 3, 4, 3, 3):   # the arm, the way, the second arm, both sides
                page.wait_for_timeout(600)
                c.ok(page.locator('#picks button').count() == n, f'a free choice of {n}')
                page.locator('#picks button').nth(1).tap()
            ev("__horde.step(900); __horde.S.over = 'won'")
            page.wait_for_selector('#btnNext', state='visible')
            page.screenshot(path=OUT / 'end.png')
            c.ok(page.locator('#endBuild b').inner_text() != '', 'the end names what was built')
            c.ok(ev('__horde.progress.open') == 2 and ev('__horde.progress.run') is None, 'the king beaten opens the next stage')
            page.tap('#btnFar')
            c.ok(ev('__horde.mode') == 'dock' and ev('__horde.progress.run.len') == 12, 'one may go on after the signal')
            page.tap('#btnOn')
            page.wait_for_function("__horde.mode === 'map'")
            c.ok(page.locator('#track > span').count() == 12, 'the way is three stops longer')
            page.wait_for_timeout(500)
            page.locator('#stops button').nth(0).tap()
            page.wait_for_function("['play', 'cards'].includes(__horde.mode)")
            ev("while (__horde.S.pause) __horde.S.pick(0); __horde.S.over = 'lost'; __horde.after()")
            page.wait_for_selector('#btnNext', state='visible')
            c.ok(ev("document.getElementById('end').classList.contains('won')") and page.locator('#btnFar').is_hidden() and ev('__horde.progress.open') == 2, 'what was won stays won')
            page.tap('#btnNext')
            page.wait_for_function("__horde.mode === 'map' && __horde.run.grade === 2")
            page.locator('#stops button').nth(1).tap()
            page.wait_for_function("__horde.mode === 'cards'")
            page.wait_for_timeout(600)
            free(page)
            page.wait_for_function("__horde.mode === 'play'")
            ev("__horde.S.over = 'lost'")
            page.wait_for_selector('#btnNext', state='visible')
            page.tap('#btnEndHome')
            page.reload()
            page.wait_for_selector('body.ready')
            c.ok(ev("__horde.progress.open === 2 && __horde.progress.grade === 2 && !document.getElementById('stageRow').hidden"), 'the stage is kept')
            bad = ev('''async () => { const sw = await (await fetch('sw.js')).text(), ctx = new OfflineAudioContext(1, 8, 22050), bad = [];
              await Promise.all([...sw.matchAll(/'((?:sfx|music)\\/[^']+)'/g)].map(async ([, f]) => { try { const a = await ctx.decodeAudioData(await (await fetch(f)).arrayBuffer()); if (!(a.duration > 0.03)) bad.push(f); } catch { bad.push(f); } }));
              const src = await (await fetch('sounds.js')).text(), ids = src.match(/FILES = \\[(.*?)\\]/)[1].match(/\\w+/g); for (const i of ids) if (!sw.includes(`'sfx/${i}.wav'`)) bad.push(i); return bad; }''')
            c.ok(not bad, f'recordings and music decode {bad or ""}')
            c.ok(not page.errors, f'no errors {page.errors[:3]}')
            page = opened(390, 844, old="{ 'horde4.open': '3', 'horde4.grade': '2', 'horde.settings': JSON.stringify({ f: 1, v: { vol: 0.2, haptic: false } }) }")
            got = page.evaluate('[__horde.progress.open, __horde.progress.grade, __horde.settings.vol, __horde.settings.haptic]')
            c.ok(got == [3, 2, 0.2, False], f'0.9 is taken over: {got}')

        def offers():
            """Whatever the deck deals, with any arm, the screen of the choice draws it."""
            for arm in ('gun', 'rocket', 'grav', 'laser', 'wave', 'saw', 'rail', 'swarm'):
                page = opened(390, 844, f'/?lang=en&go=1&seed=5&hop=1&at=1&cards=arm.{arm},way.fire,side.oil')
                page.wait_for_function('!!__horde.S')
                seen = page.evaluate("""() => { const s = __horde.S, seen = new Set(); for (let run = 0; run < 160 && s.deck.left(); run++) {
                    s.offer = s.deck.deal(); if (!s.offer.length) break; s.pause = 'card'; __horde.cards(); for (const c of s.offer) seen.add(c.id);
                    if (run % 10 === 9) s.take(s.offer[run % s.offer.length].id); } return seen.size; }""")
                c.ok(seen > 15, f'{arm}: every card dealt is drawn ({seen})')
                page.context.close()

        def kinds():
            for kind, own in (('rush', 'way.volt,side.coil,side.void'), ('ring', 'way.ice,side.frost,side.pylon,drone.wing'), ('nest', 'way.fire,side.oil,side.turret'),
                              ('ring', 'arm.grav,way.volt,mix.rocket,blow.hole,blow.wide,side.coil'), ('nest', 'arm.gun,way.fire,mix.pure,blow.burst,blow.trail,side.turret'), ('front', 'arm.laser,way.ice,mix.gun,blow.cross,blow.cross,side.void'), ('rush', 'arm.laser,way.fire,mix.grav,blow.again,side.oil'),
                              ('ring', 'arm.wave,way.ice,mix.saw,blow.ram,side.pylon'), ('nest', 'arm.saw,way.volt,mix.rail,blow.back,side.frost'), ('rush', 'arm.rail,way.fire,mix.swarm,blow.shrap,side.void'), ('front', 'arm.swarm,way.volt,mix.wave,blow.flock,side.oil'), ('raid&arena=ice', 'arm.gun,way.fire,side.coil,side.oil'), ('raid&arena=lava', 'arm.rail,way.volt,mix.wave,side.turret'), ('duel&arena=swamp', 'arm.rocket,way.fire,side.pylon'), ('duel&arena=ice', 'arm.laser,way.ice,mix.swarm,side.coil'), ('', 'arm.gun,way.ice,mix.saw,side.frost,side.coil'), ('&hop=5', 'arm.rocket,way.fire,mix.rail,side.pylon,side.oil')):
                page = opened(390, 844, f'/?lang=en&go=1&seed=5&hop={5 if kind == "&hop=5" else 2}{"&kind=" + kind if kind[:1].isalpha() else ""}&at={12 if kind[:1].isalpha() else 60}&cards={own},gun.twin,blow.wide')
                page.wait_for_function('__horde.mode === "cards" || __horde.S?.t > 13')
                page.evaluate('while (__horde.S.pause) __horde.S.pick(0); __horde.mode === "cards" && __horde.resume()')
                page.wait_for_function('__horde.mode === "play"')
                page.wait_for_timeout(600)
                page.screenshot(path=OUT / f'kind-{(kind or "lead2").replace("&arena=", "-")}-{own[:7]}.png')
                page.evaluate('__horde.step(12000)')
                page.wait_for_function("['dock', 'end'].includes(__horde.mode)", timeout=15000)
                c.ok(not page.errors, f'{kind} {own[:7]}: played to its end {page.errors[:2] or ""}')
                page.context.close()

        k, n = (int(v) for v in part.split(':')[1].split('/')) if ':' in part else (1, 1)   # a share of the sizes, to run side by side
        for name, run in (('record', record), ('flow', flow), ('kinds', kinds), ('offers', offers)):
            if part in (name, 'all'):
                run()
        for w, h, lang in ((320, 568, 'de'), (360, 640, 'ru'), (375, 667, 'fr'), (430, 932, 'pl'), (768, 1024, 'ja'), (1280, 800, 'en'), (740, 360, 'pt'))[k - 1::n] if part == 'all' or part.startswith('sizes') else ():
            page = opened(w, h, f'/?lang={lang}&go=1&seed=4&kind=plain&threat=runner&arena=swamp&at=20&hop=3&king=mute&cards=way.ice,side.frost,side.frost,gun.crit,gun.crit,side.turret,blow.trail,drone.wing&mods=close,third,near,mirror')
            bad = page.evaluate(FIT)
            page.evaluate('__horde.step(9000, (s) => (s.wall = 100, s.pause === "card")); __horde.cards()')
            page.wait_for_timeout(650)
            bad += page.evaluate(FIT)
            page.screenshot(path=OUT / f'cards-{w}x{h}.png')
            hero = page.evaluate('__horde.screenAt(195, 0).y')
            page.evaluate("document.querySelector('#picks button').click()")
            page.wait_for_function("__horde.mode === 'play'")
            page.screenshot(path=OUT / f'play-{w}x{h}.png')
            page.tap('#btnPause')
            page.screenshot(path=OUT / f'pause-{w}x{h}.png')
            bad += page.evaluate(FIT)
            page.evaluate("__horde.resume(); __horde.S.over = 'won'; __horde.after()")
            page.wait_for_timeout(200)
            page.evaluate("document.querySelector('#slots button').click()")
            bad += page.evaluate(WIDE)
            page.screenshot(path=OUT / f'dock-{w}x{h}.png')
            page.evaluate("document.querySelector('#btnOn').click()")
            page.wait_for_timeout(450)
            bad += page.evaluate(WIDE)
            page.screenshot(path=OUT / f'map-{w}x{h}.png')
            page.evaluate("document.querySelector('#stops button').click(); while (__horde.S.pause) __horde.S.pick(0); __horde.S.over = 'lost'; __horde.after()")
            page.wait_for_timeout(200)
            bad += page.evaluate(FIT)
            page.screenshot(path=OUT / f'end-{w}x{h}.png')
            page.evaluate("{ const r = __horde.run; r.hop = 8; r.at = 'fight'; r.stop = { arena: 'lava', threat: 'boss', danger: 2, king: r.king, scrap: 0, gift: null }; __horde.start(); __horde.S.over = 'won'; __horde.after(); }")
            page.wait_for_timeout(200)
            bad += page.evaluate(FIT)
            page.screenshot(path=OUT / f'won-{w}x{h}.png')
            page.evaluate("{ const r = __horde.run; document.getElementById('btnFar').click(); document.getElementById('btnOn').click(); }")
            page.wait_for_timeout(450)
            bad += page.evaluate(WIDE)
            page.screenshot(path=OUT / f'far-{w}x{h}.png')
            page.evaluate("__horde.home()")
            page.wait_for_timeout(200)
            bad += page.evaluate(FIT)
            page.screenshot(path=OUT / f'home-{w}x{h}.png')
            errors = page.errors
            page.context.close()
            page = opened(w, h, f'/?lang={lang}&go=1&seed=4&hop=2&king=mute')   # nothing taken yet: the arm of eight, then the way, then the second one of four
            for first in ('arm', 'way', 'mix', 'side'):
                page.wait_for_function("__horde.mode === 'cards'")
                page.wait_for_timeout(650)
                bad += page.evaluate(FIT)
                page.screenshot(path=OUT / f'{first}-{w}x{h}.png')
                page.evaluate("document.querySelectorAll('#picks button')[1].click()")
            c.ok(not bad and 0 < hero < h and not errors + page.errors, f'{w}x{h} {lang}: all fits {bad or ""} {(errors + page.errors)[:2] or ""}')
            page.context.close()
        b.close()
    c.done()


main()
