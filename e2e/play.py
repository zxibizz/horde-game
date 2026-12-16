"""The game in Chromium: pwpy e2e/play.py [game-kit checkout]

- the home screen with a bot's battle behind it; a hero to begin with is picked;
- play: the finger shows a barrel; a real touch on a barrel aims the hero at it, it breaks, its twin is gone, the card
  works and the finger does not come back;
- a legend ready to strike: the finger shows it, a real touch on the hero strikes;
- the pause stands still; a win opens the next level and is saved; a loss offers the same level again;
- phones from small to large, a tablet and a desktop: both barrels and all four heroes are on the screen;
- the recordings load and decode; no errors in the console.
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
        page.click('#leads [data-hero=storm]')
        c.ok(page.evaluate(SAVED)['lead'] == 'storm', 'the first hero is picked and saved')
        bad = page.evaluate('''async () => { const ctx = new AudioContext(), bad = [], src = await (await fetch('sounds.js')).text();
          const ids = src.match(/FILES = \\[([^\\]]+)/)[1].match(/\\w+/g);
          for (const id of ids)
            try { const b = await ctx.decodeAudioData(await (await fetch(`sfx/${id}.wav`)).arrayBuffer()); if (b.duration < 0.03) bad.push(id); } catch (e) { bad.push(id); }
          return bad; }''')
        c.ok(not bad, 'the recordings load and decode: ' + ', '.join(bad))

        page.click('#btnPlay')
        page.wait_for_function('__horde.mode === "play"')
        c.ok(page.evaluate('__horde.S.squads.map((q) => q.k).join()') == 'storm', 'the battle begins with the picked hero alone')
        forward(1200, '(S) => S.barrels.length === 2 && S.barrels[0].z > -30')
        c.ok(not page.evaluate('document.getElementById("finger").hidden'), 'the finger shows a barrel')
        page.screenshot(path=str(OUT / 'barrels.png'))
        page.evaluate('document.getElementById("pause").hidden = false')
        resume()
        pos = page.evaluate('__horde.view.screenOf(__horde.S.barrels.find((b) => b.x > 0))')
        touch(*pos)
        page.wait_for_function('__horde.S.focus && __horde.S.focus.x > 0', timeout=5000)
        c.ok(True, 'a touch on the right barrel aims at it')
        page.wait_for_function('__horde.S.taken.length === 1', timeout=90000)
        c.ok(page.evaluate('__horde.S.barrels.every((b) => b.done)'), 'it breaks and its twin is gone')
        c.ok(page.evaluate(SAVED)['taught'] & 1 == 1, 'the barrel hint is learnt')

        # the pause
        page.click('#btnPause')
        page.wait_for_selector('#pause:not([hidden])')
        t0 = page.evaluate('__horde.S.t')
        page.wait_for_timeout(1000)
        c.ok(page.evaluate('__horde.S.t') == t0, 'the pause stands still')
        page.screenshot(path=str(OUT / 'pause.png'))
        resume()

        # a legend
        page.evaluate('(() => { const S = __horde.S, q = S.call(0, "storm", 3); q.auto = 0; q.ult = 1; })()')
        page.wait_for_function('!document.getElementById("finger").hidden', timeout=20000)
        page.screenshot(path=str(OUT / 'ready.png'))
        pos = page.evaluate('__horde.view.screenOf(__horde.S.squads[0])')
        touch(*pos)
        page.wait_for_function('__horde.S.squads[0].ult < 1', timeout=5000)
        c.ok(page.evaluate(SAVED)['taught'] == 3, 'a touch on the legend strikes')

        # a win, then a loss
        page.evaluate('(() => { const S = __horde.S; S.boss = S.spawn("boss", 0, -30); S.hurt(S.boss, 1e9, 1); })()')
        page.wait_for_selector('#end:not([hidden])', timeout=90000)
        page.screenshot(path=str(OUT / 'won.png'))
        c.ok(page.evaluate(SAVED)['open'] == 2 and page.evaluate(SAVED)['level'] == 2, 'the chief is killed: level 2 is open and next')
        page.click('#btnNext')
        page.wait_for_function('__horde.mode === "play" && __horde.S.level === 2')
        page.evaluate('__horde.S.life = 0.0001; for (let i = 0; i < 12; i++) __horde.S.spawn("goblin", i - 6, -6)')
        page.wait_for_selector('#end:not([hidden])', timeout=90000)
        page.screenshot(path=str(OUT / 'lost.png'))
        c.ok(page.evaluate('__horde.S.over') == 'lost' and page.evaluate(SAVED)['level'] == 2, 'the horde broke through: the same level again')
        page.click('#btnEndHome')
        page.wait_for_function('__horde.mode === "home"')

        # sizes
        for w, h in ((320, 568), (375, 667), (360, 800), (430, 932), (820, 1180), (1280, 800)):
            pg = ctx.new_page()
            pg.set_viewport_size({'width': w, 'height': h})
            pg.goto(base + '/?lang=ru&level=1&seed=3')
            pg.wait_for_selector('body.ready', timeout=60000)
            pg.evaluate('''(() => { const S = __horde.S, lead = S.squads[0].k; S.call(0, lead, 3);
              ["archer", "fire", "frost", "storm"].filter((k) => k !== lead).forEach((k, i) => S.call(i + 1, k, 4));
              __horde.step(1200, (s) => s.barrels.length === 2 && s.barrels[0].z > -38); document.getElementById("pause").hidden = true; })()''')
            out = pg.evaluate('''() => { const v = __horde.view, S = __horde.S, bad = [];
              for (const o of [...S.barrels, ...S.squads]) { const [x, y] = v.screenOf(o); if (x < v.left + 20 || x > v.left + v.width - 20 || y < 60 || y > innerHeight - 20) bad.push([o.k, Math.round(x), Math.round(y)]); }
              return bad; }''')
            c.ok(not out, f'{w}x{h}: the barrels and the heroes are on the screen {out}')
            pg.screenshot(path=str(OUT / f'size-{w}x{h}.png'))
            pg.close()
        c.ok(not errors, 'no errors: ' + '; '.join(map(str, errors))[:400])
        b.close()
    c.done()


main()
