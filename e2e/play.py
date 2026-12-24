"""The game in Chromium: pwpy e2e/play.py [game-kit checkout] [flow|kinds|ships|record|sizes|sizes:1/3]

- the home screen: a bot's battle behind the title, one button; a tap opens what to begin with: one of three;
- the map: the king is known, two stops to choose from; a tap on one begins the battle;
- the blow lands where a finger touches the field, then it has to load; the hint about it goes and does not return;
- a level opens the ship: a plus on any module, taken back till it is closed, a branch at the fork; the pause stands still and shows the ship;
- a won battle leads to the dock: repair, a ware in the place of an old module or into the bag, a plus for scrap, selling, moving from the bag; then to the map again, with three stops;
- the second fork offers the other kinds of battle, each is played to its end;
- a flight left in the middle of a battle goes on after a reload, with the same battle; it can be given up with two taps;
- a chief waits at the end of the first two acts; the king beaten opens the next stage, or the signal is followed: three more battles;
- a lost flight begins anew; the stage is kept over a reload;
- the stage reached in 0.9 (`horde4.*`) and the settings are taken over;
- phones from small to large, a tablet, a desktop: buttons, rows and the hero are on the screen, words fit;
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
FIT = '''() => [...document.querySelectorAll('button, #endBuild b, #ship b, #ship small, #kits b, #kits small, #endRows span, h1, h2')].filter((e) => e.offsetParent && !e.closest('[hidden]')).flatMap((e) => {
  const r = e.getBoundingClientRect(), n = e.id || e.textContent.slice(0, 20), rolls = e.closest('#shipRows, #kit'); return r.left < -1 || r.right > innerWidth + 1 || !rolls && (r.top < -1 || r.bottom > innerHeight + 1) ? [n + ' off'] : e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' ? [n + ' wide'] : []; })'''

# the map and the dock may be scrolled: nothing sticks out at the sides, no word is cut
WIDE = '''() => [...document.querySelectorAll('#map *, #dock *')].filter((e) => e.offsetParent).flatMap((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || !e.matches('.view, .view *, .track *, .foot2') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' ? [(e.id || e.className || e.tagName) + ': ' + e.textContent.slice(0, 24)] : []; })'''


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

        def begin(page, n=0):
            """What to begin with: one of three, then the map."""
            page.wait_for_function("__horde.mode === 'kit'")
            page.wait_for_timeout(500)
            page.locator('#kits button').nth(n).tap()
            page.wait_for_function("__horde.mode === 'map'")
            page.wait_for_timeout(500)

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
            begin(page)
            page.locator('#stops button').nth(0).tap()
            page.wait_for_function("__horde.mode === 'play'")
            page.wait_for_timeout(1500)
            c.ok(ev("JSON.parse(localStorage.getItem('horde.tq')).map((r) => r.type).join()") == 'start,kit' and not kept(), 'the server does not take it: the record waits, the game goes on')
            page.unroute('**/api/telemetry')
            ev('__horde.step(9000, (s) => (s.wall = 100, s.pause)); __horde.ship("battle")')
            page.wait_for_timeout(600)
            page.locator('#shipRows .up').nth(0).tap()
            page.tap('#btnShip')
            page.wait_for_function("__horde.mode === 'play'")
            ev("__horde.S.wall = 61; __horde.S.over = 'won'; __horde.after()")
            page.wait_for_function("__horde.mode === 'dock' && JSON.parse(localStorage.getItem('horde.tq')).length === 0")
            got = kept()
            c.ok([r['type'] for r in got] == ['start', 'kit', 'battle'] and len(got[1]['ship']) == 3 and got[2]['hull'] == [100, 61] and got[2]['pluses'][0][1][0].startswith('arm=') and got[2]['frames'][0] > 10, f'then all of it is sent: {[r["type"] for r in got]}')
            file = next(pathlib.Path(records.name).glob('*.jsonl'))
            told = [subprocess.run([NODE, 'tools/sessions.mjs', '--file', str(file), '--dev', 'agent-check', *more], cwd=GAME, capture_output=True, text=True) for more in ([], ['--flight', got[0]['id'][:8]])]
            c.ok(all(r.returncode == 0 for r in told) and '1 flights' in told[0].stdout and 'hull 100 → 61' in told[1].stdout and 'pluses: arm=' in told[1].stdout, f'tools/sessions.mjs reads it {told[0].stderr[-200:]}{told[1].stderr[-200:]}')
            page.context.close()

        def flow():
            page = opened(390, 844)
            ev = page.evaluate
            c.ok(ev("__horde.mode === 'home' && !!__horde.S.demo"), 'home: a battle goes on behind the title')
            page.tap('#btnPlay')
            page.wait_for_function("__horde.mode === 'kit'")
            page.wait_for_timeout(500)
            c.ok(page.locator('#kits button').count() == 3 and page.locator('#kits button').nth(0).locator('.part').count() == 3, 'one of three to begin with')
            page.screenshot(path=OUT / 'kit.png')
            begin(page)
            c.ok(page.locator('#stops button').count() == 2 and page.locator('#king b').inner_text() != '' and page.locator('#mapGot .got').count() == 3, 'the map: two stops, the king is known, the ship is seen')
            page.screenshot(path=OUT / 'map.png')
            page.tap('#mapGot')
            page.wait_for_timeout(600)
            c.ok(ev("__horde.mode === 'ship'") and page.locator('#shipRows .mod').count() == 3 and page.locator('#shipRows .bare').count() == 4 and page.locator('#shipRows .up:visible').count() == 0, 'the ship: seven nests, three taken, no pluses on the map')
            page.tap('#btnShip')
            page.wait_for_function("__horde.mode === 'map'")
            page.wait_for_timeout(500)
            page.locator('#stops button').nth(0).tap()
            page.wait_for_function("__horde.mode === 'play' && __horde.S.charge >= 1 && !document.getElementById('hint').hidden && __horde.S.e.some((e) => !(e.come > 0) && !__horde.S.props.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < 50))", timeout=25000)
            at = ev("(() => { const e = __horde.S.e.find((e) => !(e.come > 0) && !__horde.S.props.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < 50)), p = __horde.screenAt(e.x, e.y); return [__horde.left + p.x, p.y]; })()")
            page.touchscreen.tap(*at)
            page.wait_for_function('__horde.S.charge < 1 && __horde.S.stat.blows === 1')
            page.wait_for_function("document.getElementById('hint').hidden")
            c.ok(True, 'a touch on the field is the big blow, its hint goes')
            ev('__horde.step(9000, (s) => (s.wall = 100, s.pause)); __horde.ship("battle")')
            page.wait_for_timeout(700)
            c.ok(page.locator('#shipRows .up').count() == 3 and page.locator('#shipPoints').inner_text() == '+1', 'a level: a plus on any of the modules')
            page.screenshot(path=OUT / 'level.png')
            page.locator('#shipRows .up').nth(1).tap()
            c.ok(ev('__horde.S.points') == 0 and page.locator('#shipRows .up:enabled').count() == 0 and page.locator('#shipPoints').is_hidden(), 'it is put')
            page.locator('#shipRows .pm:visible', has_text='−').tap()
            c.ok(ev('__horde.S.points') == 1 and ev('__horde.S.ship.arm.lv') == 1, 'and taken back')
            page.locator('#shipRows .up').nth(0).tap()
            page.tap('#btnShip')
            page.wait_for_function("__horde.mode === 'play' && __horde.S.taken.length === 1 && __horde.S.ship.arm.lv === 2")
            ev('__horde.step(9000, (s) => (s.wall = 100, s.pause)); __horde.ship("battle")')
            page.wait_for_timeout(700)
            page.locator('#shipRows .up').nth(0).tap()
            c.ok(page.locator('.fork button').count() == 3 and ev('__horde.S.points') == 1, 'the third level is a fork of three')
            page.screenshot(path=OUT / 'fork.png')
            page.locator('.fork button').nth(1).tap()
            page.tap('#btnShip')
            page.wait_for_function("__horde.mode === 'play' && __horde.S.ship.arm.lv === 3 && !!__horde.S.ship.arm.to")
            page.tap('#btnPause')
            t0 = ev('__horde.S.t')
            page.wait_for_timeout(400)
            c.ok(ev('__horde.S.t') == t0 and page.locator('#gotAll .got').count() == 3, 'the pause stands still and shows the ship')
            page.tap('#mine')
            page.wait_for_timeout(500)
            c.ok(ev("__horde.mode === 'ship'") and page.locator('#shipRows .mod').count() == 3, 'it opens from the pause')
            page.tap('#btnShip')
            page.wait_for_function("__horde.mode === 'play'")
            page.tap('#btnPause')
            t0 = ev('__horde.S.t')
            page.tap('#btnResume')
            page.wait_for_function(f'__horde.S.t > {t0}')
            page.tap('#btnPause')
            page.tap('#btnHome')
            page.reload()
            page.wait_for_selector('body.ready')
            c.ok(page.locator('#btnNew').is_visible() and ev("__horde.progress.run.at") == 'fight', 'a flight left in a battle waits')
            page.tap('#btnPlay')
            page.wait_for_function("__horde.mode === 'play' && __horde.S.t < 2")
            ev("__horde.S.wall = 40, __horde.run.scrap = 160, __horde.run.stop.gift = null, __horde.S.over = 'won'")
            page.wait_for_function("__horde.mode === 'dock'")
            page.screenshot(path=OUT / 'dock.png')
            page.tap('#btnFix')
            c.ok(ev('__horde.run.hull') == 61, 'the dock mends the hull')
            c.ok(page.locator('.ware').count() == 5, 'five things for sale')
            ev("Object.assign(__horde.run.ship, { arm: { k: 'gun', lv: 1 }, gun: { k: 'auto', lv: 2 }, side0: null }); __horde.run.scrap = 100; __horde.run.shop.goods = [{ k: 'plasma', lv: 2 }, { k: 'laser', lv: 3, to: 'cross', trait: 'echo' }, { k: 'coil', lv: 1 }]; __horde.dock(true)")
            page.wait_for_timeout(500)
            page.locator('.ware .body').nth(0).tap()
            c.ok(page.locator('.puts button').count() == 2, 'a ware: instead of the old one, or into the bag')
            page.screenshot(path=OUT / 'ware.png')
            page.locator('.puts button').nth(0).tap()
            c.ok(ev("__horde.run.ship.gun.k") == 'plasma' and ev('__horde.run.scrap') == 100 - 18 + 12 and ev("__horde.progress.run.ship.gun.k") == 'plasma', 'the old one is taken in part exchange, and it is saved')
            page.locator('.ware .body').nth(1).tap()
            page.locator('.puts button').nth(1).tap()
            c.ok(ev("__horde.run.ship.bag0.k") == 'coil' and ev('__horde.run.scrap') == 82, 'one goes into the bag')
            page.tap('#dockShip')
            page.wait_for_timeout(600)
            page.locator('#shipRows .up:visible').nth(0).tap()
            c.ok(ev("__horde.run.ship.arm.lv") == 2 and ev('__horde.run.scrap') == 74, 'a plus for scrap')
            page.locator('#shipRows .bag .body').tap()
            page.screenshot(path=OUT / 'bag.png')
            page.locator('.acts2 button').nth(0).tap()
            c.ok(ev("__horde.run.ship.side0.k") == 'coil' and ev("__horde.run.ship.bag0") is None, 'out of the bag into the nest')
            page.locator('#shipRows .t-side .body').tap()
            page.locator('.acts2 button').last.tap()
            c.ok(ev("__horde.run.ship.side0") is None and ev('__horde.run.scrap') == 80, 'and sold')
            page.tap('#btnShip')
            page.wait_for_function("__horde.mode === 'dock'")
            page.wait_for_timeout(500)
            page.tap('#btnOn')
            c.ok(ev("__horde.mode") == 'map' and page.locator('#stops button').count() == 3, 'the fork has three stops')
            c.ok(page.locator('#stops .odd').count() == 3, 'the second fork offers three other kinds of battle')
            page.locator('#stops .odd').nth(0).tap()
            page.wait_for_function("__horde.mode === 'play' && !!__horde.S.kind")
            page.tap('#btnPause')
            page.tap('#btnHome')
            page.tap('#btnNew')
            c.ok(ev('!!__horde.progress.run'), 'one tap does not give a flight up')
            page.tap('#btnNew')
            c.ok(ev('__horde.progress.run === null') and page.locator('#btnNew').is_hidden(), 'two do')
            page.tap('#btnPlay')
            begin(page, 1)
            ev("__horde.run.hop = 8; __horde.run.stops = [{ arena: 'lava', threat: 'boss', danger: 2, king: __horde.run.king, scrap: 0, gift: null }]; __horde.start()")
            page.wait_for_function("__horde.mode === 'play'")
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
            page.wait_for_function("__horde.mode === 'play'")
            ev("__horde.S.over = 'lost'; __horde.after()")
            page.wait_for_selector('#btnNext', state='visible')
            c.ok(ev("document.getElementById('end').classList.contains('won')") and page.locator('#btnFar').is_hidden() and ev('__horde.progress.open') == 2, 'what was won stays won')
            page.tap('#btnNext')
            begin(page, 2)
            c.ok(ev('__horde.run.grade') == 2, 'the next flight is of the next stage')
            page.locator('#stops button').nth(1).tap()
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

        def ships():
            """Every module there is, at every level and branch, is drawn in the ship and on the shelf; with any arm the battle goes on."""
            page = opened(390, 844, '/?lang=en&go=1&seed=5&hop=4&to=dock&scrap=900')
            page.wait_for_function("__horde.mode === 'dock'")
            n = page.evaluate("""async () => { const m = await import('./ship.js'), r = __horde.run, bad = []; let n = 0; for (const [k, type] of Object.entries(m.TYPE)) for (let lv = 1; lv <= m.topOf(k); lv++) for (const to of lv >= m.forkOf(k) && m.BRANCH[k] || [null]) {
                const w = { k, lv, ...(to ? { to } : {}), ...(type === 'arm' && lv > 2 ? { trait: m.traitsOf(k)[lv - 3] } : {}) }, nest = m.nestsOf(type)[lv % m.nestsOf(type).length]; n++;
                r.at = 'dock'; r.ship[nest] = w; r.shop.goods = [w]; __horde.dock(true); document.querySelector('.ware .body').click(); if (!document.querySelector('.puts button')) bad.push(k + ' shelf'); __horde.ship('dock'); document.querySelectorAll('#shipRows .mod .body')[m.KEYS.filter((q) => r.ship[q]).indexOf(nest)].click();
                for (const id of ['dockMods', 'shipRows']) if (/undefined|[a-z]\\.[a-z]/.test(document.getElementById(id).textContent)) bad.push(k + lv + ' words'); } return [n, bad]; }""")
            c.ok(n[0] > 150 and not n[1] and not page.errors, f'every module is drawn: {n} {page.errors[:2] or ""}')
            page.context.close()

        def kinds():
            # every gun and every branch of it at least once
            for kind, own, gun in (('rush', 'side.coil,side.void', 'auto.sway'), ('ring', 'side.frost,side.pylon,drone.wing', 'scatter.wall'), ('nest', 'side.oil,side.turret', 'mortar.split'),
                                   ('ring', 'arm.grav,mix.rocket,blow.hole,blow.wide,side.coil', 'plasma.over'), ('nest', 'arm.gun,mix.pure,blow.burst,blow.trail,side.turret', 'scatter.kick'), ('front', 'arm.laser,mix.gun,blow.cross,blow.cross,side.void', 'mortar.quake'),
                                   ('rush', 'arm.laser,mix.grav,blow.again,side.oil', 'plasma.splinter'), ('ring', 'arm.wave,mix.saw,blow.ram,side.pylon', 'auto.near'), ('nest', 'arm.saw,mix.rail,blow.back,side.frost', 'plasma.huge'),
                                   ('rush', 'arm.rail,mix.swarm,blow.shrap,side.void', 'scatter.bounce'), ('front', 'arm.swarm,mix.wave,blow.flock,side.oil', 'scatter.wall'), ('raid&arena=ice', 'arm.gun,side.coil,side.oil', 'plasma.over'),
                                   ('raid&arena=lava', 'arm.rail,mix.wave,side.turret', 'mortar.volley'), ('duel&arena=swamp', 'arm.rocket,side.pylon', 'plasma.splinter'), ('duel&arena=ice', 'arm.laser,mix.swarm,side.coil', 'scatter.kick'),
                                   ('', 'arm.gun,mix.saw,side.frost,side.coil', 'mortar.split'), ('&hop=5', 'arm.rocket,mix.rail,side.pylon,side.oil', 'auto.boom')):
                page = opened(390, 844, f'/?lang=en&go=1&seed=5&hop={5 if kind == "&hop=5" else 2}{"&kind=" + kind if kind[:1].isalpha() else ""}&at={12 if kind[:1].isalpha() else 40}&cards={own},gun.{gun.split(".")[1]},gun.{gun.split(".")[1]},blow.wide&mods={gun.split(".")[0]}')
                page.wait_for_function('__horde.mode === "play"')
                page.wait_for_timeout(600)
                page.screenshot(path=OUT / f'kind-{(kind or "lead2").replace("&arena=", "-")}-{gun}.png')
                page.evaluate('__horde.step(12000)')
                page.wait_for_function("['dock', 'end'].includes(__horde.mode)", timeout=15000)
                c.ok(not page.errors, f'{kind} {gun}: played to its end {page.errors[:2] or ""}')
                page.context.close()

        k, n = (int(v) for v in part.split(':')[1].split('/')) if ':' in part else (1, 1)   # a share of the sizes, to run side by side
        for name, run in (('record', record), ('flow', flow), ('kinds', kinds), ('ships', ships)):
            if part in (name, 'all'):
                run()
        for w, h, lang in ((320, 568, 'de'), (360, 640, 'ru'), (375, 667, 'fr'), (430, 932, 'pl'), (768, 1024, 'ja'), (1280, 800, 'en'), (740, 360, 'pt'))[k - 1::n] if part == 'all' or part.startswith('sizes') else ():
            page = opened(w, h, f'/?lang={lang}&go=1&seed=4&kind=plain&threat=runner&arena=swamp&at=20&hop=3&king=mute&cards=side.frost,side.frost,gun.splinter,gun.splinter,side.turret,blow.trail,drone.wing&mods=plasma,close,third,mirror')
            bad = page.evaluate(FIT)
            page.evaluate('__horde.step(9000, (s) => (s.wall = 100, s.pause)); __horde.ship("battle")')
            page.wait_for_timeout(650)
            bad += page.evaluate(FIT)
            page.screenshot(path=OUT / f'level-{w}x{h}.png')
            hero = page.evaluate('__horde.screenAt(195, 0).y')
            page.evaluate("document.querySelector('#shipRows .body').click()")
            bad += page.evaluate(FIT)
            page.evaluate("document.querySelector('#btnShip').click()")
            page.wait_for_function("__horde.mode === 'play'")
            page.screenshot(path=OUT / f'play-{w}x{h}.png')
            page.tap('#btnPause')
            page.screenshot(path=OUT / f'pause-{w}x{h}.png')
            bad += page.evaluate(FIT)
            page.evaluate("__horde.resume(); __horde.S.over = 'won'; __horde.after()")
            page.wait_for_timeout(200)
            page.evaluate("document.querySelector('.ware .body').click()")
            bad += page.evaluate(WIDE)
            page.screenshot(path=OUT / f'dock-{w}x{h}.png')
            page.evaluate("document.querySelector('#dockShip').click(); document.querySelector('#shipRows .body').click()")
            page.wait_for_timeout(450)
            bad += page.evaluate(FIT)
            page.screenshot(path=OUT / f'ship-{w}x{h}.png')
            page.evaluate("document.querySelector('#btnShip').click()")
            page.evaluate("document.querySelector('#btnOn').click()")
            page.wait_for_timeout(450)
            bad += page.evaluate(WIDE)
            page.screenshot(path=OUT / f'map-{w}x{h}.png')
            page.evaluate("document.querySelector('#stops button').click(); __horde.S.over = 'lost'; __horde.after()")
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
            page = opened(w, h, f'/?lang={lang}&go=1&seed=4&to=kit')
            page.wait_for_function("__horde.mode === 'kit'")
            page.wait_for_timeout(500)
            bad += page.evaluate(FIT)
            page.screenshot(path=OUT / f'kit-{w}x{h}.png')
            c.ok(not bad and 0 < hero < h and not errors + page.errors, f'{w}x{h} {lang}: all fits {bad or ""} {(errors + page.errors)[:2] or ""}')
            page.context.close()
        b.close()
    c.done()


main()
