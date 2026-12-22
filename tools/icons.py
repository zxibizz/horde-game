"""Draws the game's icons from its own figures: pwpy tools/icons.py (needs Playwright and Pillow). Writes public/icons/*.png.

A one-eyed biter steps out of the gate at night, full bleed (the icons are maskable: the face keeps inside the middle 80 %).
"""
import base64
import functools
import http.server
import io
import pathlib
import threading

from PIL import Image
from playwright.sync_api import sync_playwright

GAME = pathlib.Path(__file__).resolve().parents[1]
DRAW = '''async () => {
  const { FOE } = await import('/foes.js'), c = document.createElement('canvas'), N = 1024; c.width = c.height = N; const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, N); sky.addColorStop(0, '#2a2270'); sky.addColorStop(.62, '#6b3fb0'); sky.addColorStop(.63, '#3f9a63'); sky.addColorStop(1, '#2f7f55'); g.fillStyle = sky; g.fillRect(0, 0, N, N);
  g.fillStyle = '#fff'; for (const [x, y, r] of [[90, 120, 9], [210, 60, 6], [900, 90, 8], [960, 240, 6], [70, 330, 6], [820, 50, 5], [930, 420, 8], [130, 470, 7]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const ring = (r, f) => { g.beginPath(); g.ellipse(512, 470, r, r * 1.08, 0, 0, 7); g.fillStyle = f; g.fill(); }; ring(436, '#2a2350'); ring(412, '#ff7ad0'); ring(372, '#a63fd0'); ring(326, '#3a1a6e'); ring(270, '#241150');
  g.translate(512, 910); g.scale(16, 16); FOE.goblin(g, 0.6, 0); return c.toDataURL('image/png');
}'''


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


web = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=GAME / 'public'))
threading.Thread(target=web.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page()
    page.goto(f'http://127.0.0.1:{web.server_port}/version.js')
    icon = Image.open(io.BytesIO(base64.b64decode(page.evaluate(DRAW).split(',')[1]))).convert('RGB')
    b.close()
for name, size in (('icon-512', 512), ('icon-192', 192), ('apple-touch-icon', 180), ('favicon-64', 64)):
    icon.resize((size, size), Image.LANCZOS).save(GAME / f'public/icons/{name}.png', optimize=True)
