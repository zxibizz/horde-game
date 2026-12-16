"""The game in Chromium: pwpy e2e/play.py [game-kit checkout]

- the home screen with a bot's battle behind it; a hero and his way are picked and saved;
- the first battle: the main hero alone, with his way; a real touch on a barrel aims him at it, its twin is gone;
- a blow: a touch on the hero aims (the battle slows), a touch on the field strikes there; a drag from the hero strikes
  where it ends, a drag back to the heroes strikes nowhere; what the blow is made for is counted under the finger;
- the pause stands still; leaving and coming back goes on with the same run, from the same battle;
- the road: a companion, the doors, a relic; the next battle begins in another place; the camp; the chief;
- a lost run gives experience, a won one opens the skulls; the home screen offers the trick and the relic;
- phones from small to large, a tablet and a desktop: barrels and heroes are on the screen, every choice fits;
- an old save (0.2) is taken over; the recordings load and decode; no errors in the console.
The shell itself (offline, update, iPhone window, languages) is checked by game-kit's e2e/shell.py.
Headless Chromium draws WebGL in software: the checks wait for states, not for times. Screenshots: ~/tmp/e2e/horde/.
"""
import pathlib
import sys

KIT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2] / 'game-kit')
sys.path.insert(0, str(KIT / 'e2e'))
from common import Check, serve, shots, watch_errors  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

GAME = pathlib.Path(__file__).resolve().parents[1]
OUT = shots(GAME)
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
SAVED = "(() => { const v = JSON.parse(localStorage.getItem('horde.save') || 'null'); return v && v.v; })()"


def main():
    c = Check('horde: play')
    with sync_playwright() as p, serve(GAME) as base:
        b = p.chromium.launch(args=GL)
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True)
        page = ctx.new_page()
        errors = watch_errors(page)

        def touch(x, y):
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

        def resume():
            page.click('#btnResume')

        # the same state, paused and drawn: the clock stands while we look
        def forward(n, until='null'):
            page.evaluate(f'__horde.step({n}, {until}); document.getElementById("pause").hidden = true')

        page.goto(base + '/?lang=ru')
        cdp = ctx.new_cdp_session(page)
        page.wait_for_selector('body.ready', timeout=60000)
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / 'home.png'))
        c.ok(page.evaluate('__horde.mode') == 'home' and page.evaluate('__horde.S.squads.length') == 4, 'the home screen, a bot plays behind it')
        c.ok(not page.evaluate('document.getElementById("kitRow").offsetParent'), 'nothing to pack before the first run')
        page.click('#leads [data-hero=storm]')
        page.click('#wayPick [data-way=b]')
        c.ok(page.evaluate(SAVED)['lead'] == 'storm' and page.evaluate(SAVED)['way']['storm'] == 'b', 'the hero and his way are picked and saved')
        bad = page.evaluate('''async () => { const ctx = new AudioContext(), bad = [], src = await (await fetch('sounds.js')).text();
          const ids = src.match(/FILES = \\[([^\\]]+)/)[1].match(/\\w+/g);
          for (const id of ids)
            try { const b = await ctx.decodeAudioData(await (await fetch(`sfx/${id}.wav`)).arrayBuffer()); if (b.duration < 0.03) bad.push(id); } catch (e) { bad.push(id); }
          return bad; }''')
        c.ok(not bad, 'the recordings load and decode: ' + ', '.join(bad))

        page.click('#btnPlay')
        page.wait_for_function('__horde.mode === "play"', timeout=60000)
        c.ok(page.evaluate('__horde.S.squads.map((q) => __horde.S.form(q)).join()') == 'storm-b', 'the battle begins with the picked hero alone, on his way')

        # a barrel
        forward(900, '(s) => s.barrels.length === 2 && s.barrels[0].z > -32')
        page.evaluate('document.getElementById("pause").hidden = false')
        resume()
        pos = page.evaluate('__horde.view.screenOf(__horde.S.barrels.find((b) => b.x > 0))')
        touch(*pos)
        c.ok(page.evaluate('__horde.S.focus === __horde.S.barrels.find((b) => b.x > 0)'), 'a touch aims at the barrel')
        page.evaluate('__horde.S.focus.hp = 1')
        page.wait_for_function('__horde.S.barrels.every((b) => b.done)', timeout=60000)
        c.ok(page.evaluate(SAVED)['taught'] & 1 == 1, 'it breaks, its twin is gone, the hint is learnt')
        page.wait_for_function('!__horde.S.cards.length', timeout=60000)

        page.click('#btnPause')
        page.wait_for_timeout(200)
        t0 = page.evaluate('__horde.S.t')
        page.wait_for_timeout(500)
        c.ok(page.evaluate('__horde.S.t') == t0, 'the pause stands still')
        page.screenshot(path=str(OUT / 'pause.png'))
        resume()

        # blows
        calm = "(() => { const S = __horde.S; S.energy = 3; S.life = 1; S.focus = null; S.choice = null; S.asks.length = 0; for (const q of S.squads) q.auto = 0; })()"
        page.evaluate(calm)
        page.wait_for_timeout(200)
        pos = page.evaluate('__horde.view.screenOf(__horde.S.squads[0])')
        touch(*pos)
        c.ok(page.evaluate('!!__horde.aiming') and page.evaluate('__horde.S.energy') == 3, 'a touch on the hero aims, nothing is spent yet')
        page.wait_for_timeout(300)
        page.screenshot(path=str(OUT / 'aim.png'))
        touch(150, 400)
        page.wait_for_function('!__horde.aiming', timeout=20000)
        at = page.evaluate('(() => { const g = __horde.view.ground(150, 400), k = __horde.S.clouds[0]; return Math.hypot(g.x - k.x, g.z - k.z); })()')
        c.ok(at < 4 and page.evaluate('__horde.S.energy') < 3, f'a touch on the field strikes there ({at:.1f})')
        c.ok(page.evaluate(SAVED)['taught'] & 8 == 8, 'the blow hint is learnt')

        def drag(x, y):
            x0, y0 = page.evaluate('__horde.view.screenOf(__horde.S.squads[0])')
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
            for i in range(1, 7):
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x - x0) * i / 6, 'y': y0 + (y - y0) * i / 6}]})
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        page.evaluate(calm)
        page.evaluate('__horde.S.clouds.length = 0')
        drag(250, 350)
        c.ok(page.evaluate('__horde.S.clouds.length') == 1, 'a drag from the hero strikes where it ends')
        page.evaluate(calm)
        x, y = page.evaluate('__horde.view.screenOf(__horde.S.squads[0])')
        drag(x + 60, y + 40)
        c.ok(page.evaluate('__horde.S.energy') == 3, 'a drag back to the heroes strikes nowhere')

        # away and back: the same run
        seed = page.evaluate('__horde.run.seed')
        page.click('#btnPause')
        page.click('#btnHome')
        page.wait_for_function('__horde.mode === "home"')
        page.reload()
        page.wait_for_selector('body.ready', timeout=60000)
        page.wait_for_timeout(300)
        c.ok(page.is_visible('#goOn') and page.is_visible('#btnNew'), 'the home screen offers to go on')
        page.click('#btnPlay')
        page.wait_for_function('__horde.mode === "play"', timeout=60000)
        c.ok(page.evaluate('__horde.run.seed') == seed and page.evaluate('__horde.run.stage') == 0, 'the run goes on')

        # the road
        def win():
            page.evaluate('''(() => { const S = __horde.S; S.choice = null; S.asks.length = 0; S.over = 'won'; S.overAt = S.t; })()''')
            page.wait_for_function('["road", "end"].includes(__horde.mode)', timeout=60000)
            page.wait_for_timeout(450)

        def pick(n=1):
            page.tap(f'#picks button:nth-child({n})')
            page.wait_for_function('__horde.mode === "play" || __horde.run.offer', timeout=60000)
            page.wait_for_timeout(450)
        win()
        c.ok(page.evaluate('__horde.run.offer.type') == 'mate' and page.locator('#map > span').count() == 5, 'the first battle is won: a companion is offered, the road is shown')
        page.screenshot(path=str(OUT / 'mate.png'))
        pick(2)
        c.ok(page.evaluate('__horde.run.offer.type') == 'doors' and page.evaluate('__horde.run.squad.length') == 2, 'he joins; two doors')
        page.screenshot(path=str(OUT / 'doors.png'))
        kind = page.evaluate('__horde.run.offer.opts[1].kind')
        pick(2)
        c.ok(page.evaluate('__horde.mode') == 'play' and page.evaluate('__horde.S.fight') == kind and page.evaluate('__horde.S.squads.length') == 2, 'behind the door is who was shown')
        c.ok(page.evaluate(SAVED)['run']['stage'] == 1, 'the run is saved')
        for _ in range(12):
            win() if page.evaluate('__horde.mode') == 'play' else None
            if page.evaluate('__horde.run.offer && __horde.run.offer.type') == 'camp':
                break
            pick(1)
        c.ok(page.evaluate('__horde.run.stage') == 4, 'the camp before the last battle')
        page.screenshot(path=str(OUT / 'camp.png'))
        while page.evaluate('__horde.mode') != 'play':
            pick(1)
        page.evaluate('__horde.S.boss = __horde.S.spawn(__horde.run.chief, 0, -30); __horde.S.hurt(__horde.S.boss, 1e9, 1); __horde.S.boss.dead = 0.1')
        page.wait_for_function('__horde.mode === "end"', timeout=60000)
        page.wait_for_timeout(400)
        page.screenshot(path=str(OUT / 'won.png'))
        v = page.evaluate(SAVED)
        c.ok(v['meta']['wins'] == 1 and v['meta']['xp']['storm'] == 8 and v['run'] is None and v['meta']['best']['storm-b'] == {'stage': 5, 'skulls': 0}, 'the chief is killed: experience, the record, the run is over')
        c.ok(page.locator('#endNews li').count() >= 2, 'the tricks learnt are told')
        page.click('#btnNext')
        page.wait_for_function('__horde.mode === "home"')
        page.wait_for_timeout(300)
        c.ok(page.is_visible('#kitTrick') and page.is_visible('#kitSkull'), 'the trick, the relic and the skulls are offered')
        page.screenshot(path=str(OUT / 'home-after.png'))
        page.click('#kitTrick')
        page.wait_for_timeout(450)
        page.click('#picks button:nth-child(1)')
        page.click('#kitSkull')
        page.wait_for_timeout(450)
        page.click('#picks button:nth-child(5)')
        page.wait_for_timeout(450)
        page.click('#btnShut')
        page.click('#btnPlay')
        page.wait_for_function('__horde.mode === "play"', timeout=60000)
        c.ok(page.evaluate('Object.keys(__horde.S.tricks).join() + Object.keys(__horde.S.skulls).join()') == 'rodthree', 'they go along')
        page.evaluate('__horde.S.life = 0.0001; for (let i = 0; i < 12; i++) __horde.S.spawn("goblin", i - 6, -6)')
        page.wait_for_function('__horde.mode === "end"', timeout=60000)
        c.ok(page.evaluate('__horde.S.over') == 'lost' and page.evaluate(SAVED)['meta']['xp']['storm'] == 9, 'a lost run teaches too')
        page.screenshot(path=str(OUT / 'lost.png'))

        # a save of 0.2
        page.evaluate("localStorage.setItem('horde.save', JSON.stringify({ f: 1, v: { open: 4, level: 4, lead: 'fire', wins: 3, taught: 13 } }))")
        page.reload()
        page.wait_for_selector('body.ready', timeout=60000)
        c.ok(page.evaluate('__horde.progress.meta.xp.fire') == 6 and page.evaluate('__horde.progress.lead') == 'fire', 'an old save is taken over')

        # sizes
        FITS = """() => [...document.querySelectorAll('#choose:not([hidden]) button, #choose:not([hidden]) #pickWord, #choose:not([hidden]) #map, #home:not([hidden]) button, #home:not([hidden]) h1')].filter((e) => { if (!e.offsetParent || e.closest('.list')) return false; const r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5 || e.scrollWidth > e.clientWidth + 1; }).map((e) => e.textContent.slice(0, 24) + e.id)"""
        for w, h in ((320, 568), (375, 667), (360, 800), (430, 932), (820, 1180), (1280, 800)):
            pg = ctx.new_page()
            pg.set_viewport_size({'width': w, 'height': h})
            pg.goto(base + '/?lang=ru')
            pg.wait_for_selector('body.ready', timeout=60000)
            pg.evaluate("(() => { const p = __horde.progress; p.meta.runs = p.meta.wins = 1; p.meta.xp.fire = 40; p.meta.relics = ['echo']; p.run = { stage: 1 }; })()")
            pg.click('#leads button:nth-child(2)')
            pg.wait_for_timeout(300)
            cut = pg.evaluate(FITS)
            c.ok(not cut, f'{w}x{h}: the home screen fits {cut}')
            pg.screenshot(path=str(OUT / f'home-{w}x{h}.png'))
            pg.goto(base + '/?lang=ru&stage=3&fight=goblins&seed=3')
            pg.wait_for_function('window.__horde && __horde.mode === "play"', timeout=60000)
            pg.evaluate('__horde.step(1200, (s) => s.barrels.length === 2 && s.barrels[0].z > -38); document.getElementById("pause").hidden = true')
            out = pg.evaluate("""() => { const v = __horde.view, S = __horde.S, bad = [];
              for (const o of [...S.barrels, ...S.squads]) { const [x, y] = v.screenOf(o); if (x < v.left + 20 || x > v.left + v.width - 20 || y < 60 || y > innerHeight - 20) bad.push([o.k, Math.round(x), Math.round(y)]); }
              return bad; }""")
            c.ok(not out, f'{w}x{h}: the barrels and the heroes are on the screen {out}')
            pg.screenshot(path=str(OUT / f'size-{w}x{h}.png'))
            for kind, opts in (('way', "['a', 'b']"), ('relic', "['glass', 'ricochet', 'echo']"), ('mate', "['frost', 'storm', 'druid']"), ('trick', "['mark', 'pin', 'draw']"), ('camp', "[{ k: 'rest' }, { k: 'crown' }, { k: 'relic' }]"),
                               ('doors', "[{ kind: 'bombers', guest: 'riders', prize: { k: 'relic' } }, { kind: 'armored', guest: 'shamans', prize: { k: 'tinker' } }]")):
                pg.evaluate(f"__horde.run.offer = {{ type: '{kind}', k: 'tinker', opts: {opts} }}; __horde.road()")
                pg.wait_for_timeout(450)
                cut = pg.evaluate(FITS)
                c.ok(not cut, f'{w}x{h}: the choice of a {kind} fits {cut}')
                pg.screenshot(path=str(OUT / f'{kind}-{w}x{h}.png'))
            pg.close()
        # (the kit stops a double tap's zoom on touchend; after a drag Chromium only remarks that there is nothing to stop)
        errors = [e for e in errors if 'cancel a touchend' not in str(e)]
        c.ok(not errors, 'no errors: ' + '; '.join(map(str, errors))[:400])
        b.close()
    c.done()


main()
