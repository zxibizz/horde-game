"""Draws the game's icons from the chief of the horde: python tools/icons.py (needs Pillow). Writes public/icons/*.png.

The chief's head and shoulders on a fiery sunburst, full bleed (the icons are maskable: the face keeps inside the
middle 80 %, which every launcher shape keeps).
"""
import math
import pathlib

from PIL import Image, ImageDraw

GAME = pathlib.Path(__file__).resolve().parents[1]
N = 1024
sheet = Image.open(GAME / 'public/art/foes.webp').convert('RGBA')
chief = sheet.crop((0, 3072, 512, 3584))
icon = Image.new('RGB', (N, N), '#e8632a')
d = ImageDraw.Draw(icon)
for i in range(12):
    a = math.radians(i * 30 + 6)
    b = a + math.radians(15)
    d.polygon([(N / 2, N * .46), (N / 2 + 1200 * math.cos(a), N * .46 + 1200 * math.sin(a)), (N / 2 + 1200 * math.cos(b), N * .46 + 1200 * math.sin(b))], fill='#ffb03a')
box = chief.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()
body = chief.crop(box)
w = round(N * 1.12)
body = body.resize((w, round(body.height * w / body.width)), Image.LANCZOS)
icon.paste(body, (round(N * .49 - w / 2), round(N * .09)), body)
for name, size in (('icon-512', 512), ('icon-192', 192), ('apple-touch-icon', 180), ('favicon-64', 64)):
    icon.resize((size, size), Image.LANCZOS).save(GAME / f'public/icons/{name}.png', optimize=True)
