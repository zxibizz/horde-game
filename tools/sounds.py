# The game's own sounds and music, synthesized: `uv run --no-project --with numpy --with lameenc python tools/sounds.py`
# writes public/sfx/*.wav (mono, 22 kHz) and public/music/*.mp3. The recordings (CREDITS.md) are left alone.
import sys, wave
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent / 'public'; R = 44100; rng = np.random.default_rng(7); T = 2 * np.pi

def filt(x, lo=0, hi=0, sr=R):   # a soft band filter, by spectrum
    f = np.fft.rfftfreq(len(x) * 2, 1 / sr); X = np.fft.rfft(x, len(x) * 2)
    if lo: X = X * (f / lo) ** 2 / (1 + (f / lo) ** 2)
    if hi: X = X / (1 + (f / hi) ** 4) ** .5
    return np.fft.irfft(X)[:len(x)]
def t_(d): return np.arange(int(d * R)) / R
def noise(d): return rng.standard_normal(int(d * R))
def sweep(f): return np.sin(T * np.cumsum(f) / R)
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-t / d)
def norm(x, p=.9): return x / (np.abs(x).max() + 1e-9) * p
def edge(x, a=.002, b=.012):
    n, m = int(a * R), int(b * R); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def sfx(name, x):
    x = edge(filt(x, 60, 9500)); y = (norm(x[::2]) * 32767).astype('<i2')
    with wave.open(str(P / 'sfx' / f'{name}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R // 2); w.writeframes(y.tobytes())

def gun(k):   # one round: a crack, a body that drops, the bolt
    t = t_(.13); body = sweep(130 + 420 * np.exp(-t / .012) + k * 14) * env(t, .001, .03); crack = filt(noise(.13), 900, 6000) * env(t, .0008, .012)
    bolt = np.sin(T * (2300 + 170 * k) * t) * np.exp(-np.maximum(0, t - .045) / .006) * (t > .045) * .1; return np.tanh(2.2 * (body + .55 * crack)) + bolt
def boom(d, f, grit):
    t = t_(d); low = sweep(f * (.35 + 1.6 * np.exp(-t / .05))) * env(t, .002, d * .28); dust = filt(noise(d), 40, 900) * env(t, .003, d * .22); crack = filt(noise(d), 700, 5000) * env(t, .001, .035)
    bits = np.zeros_like(t)
    for _ in range(int(grit)):
        at = int(rng.uniform(.08, d * .7) * R); n = int(.03 * R); bits[at:at + n] += (filt(noise(.03), 500, 3500) * np.exp(-np.arange(n) / R / .007))[:len(bits) - at] * rng.uniform(.1, .5) * (1 - at / len(t))
    return np.tanh(1.8 * (low + .9 * norm(dust) * env(t, .003, d * .22) + .6 * crack)) + .25 * bits
def voice(d, pitch, vow, rasp=.25, br=.08):   # a throat: a buzzing source through moving formants
    t = t_(d); u = t / d; f0 = np.interp(u, np.linspace(0, 1, len(pitch)), pitch) * (1 + .03 * np.sin(T * 31 * t) + rasp * .12 * filt(noise(d), 0, 90) * 6)
    ph = np.cumsum(f0) / R; src = 2 * (ph % 1) - 1; src = src * (1 - rasp + rasp * np.sin(T * np.cumsum(f0) / R / 2)) + br * noise(d); out = np.zeros_like(t); w = np.linspace(0, 1, len(vow))
    for i in range(3):
        f = np.interp(u, w, [v[i] for v in vow]); y1 = y2 = 0.; bw = [90, 130, 200][i]; r = np.exp(-np.pi * bw / R); c = 2 * r * np.cos(T * f / R); g = (1 - r); o = np.empty_like(t)
        for n in range(len(t)): y = g * src[n] + c[n] * y1 - r * r * y2; y2 = y1; y1 = y; o[n] = y
        out += o * [1, .8, .5][i]
    return out * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .05)
A, E, I, O, U = (950, 1500, 2900), (650, 2200, 3000), (380, 2700, 3500), (600, 1000, 2700), (400, 850, 2600)   # a small creature: formants are high
def big(v, k=.62): return tuple(x * k for x in v)
def chirp(d, pitch, trill, deep=.5):   # an insect of a voice: a whistle that glides, trembles and rings against its own shadow
    t = t_(d); f = np.interp(t / d, np.linspace(0, 1, len(pitch)), pitch) * (1 + .09 * np.sin(T * trill * t)); ph = np.cumsum(f) / R
    x = np.sin(T * ph + 1.6 * np.sin(T * ph * 1.41)) * (1 - deep * (.5 + .5 * np.sin(T * trill * 1.5 * t))) + .3 * np.sin(T * ph * .5); return x * np.minimum(1, t / .008) * np.minimum(1, (d - t) / .04)
def gurgle(d, pitch, vow, bub):   # a wet throat: two voices a rough fifth apart, opened and shut by bubbles
    t = t_(d); x = norm(voice(d, pitch, vow, .5, .12)) + .7 * norm(voice(d, [p * 1.47 for p in pitch], vow, .3, .05)); return x * (.55 + .45 * np.sin(T * bub * t + 2.5 * np.sin(T * bub * .37 * t))) + .18 * norm(sweep(260 + 170 * np.sin(T * bub * 1.3 * t))) * np.sin(np.pi * t / d)
def gap(d): return np.zeros(int(d * R))

def effects():
    for k in range(3): sfx(f'gun{k + 1}', gun(k))
    sfx('burst', boom(.5, 95, 6)); sfx('blast', boom(1.25, 62, 26))
    # the small ones chirp and click, a laugh is a run of chirps; the big ones gurgle, two throats at once
    sfx('gob1', chirp(.2, [700, 1500, 820], 34)); sfx('gob2', chirp(.17, [1250, 1900, 900], 47)); sfx('gob3', chirp(.27, [1100, 620, 980, 420], 23, .8)); sfx('gob4', chirp(.15, [1700, 760], 58))
    sfx('laugh', np.concatenate([np.concatenate([chirp(.085, [760 + 130 * i, 1250 + 120 * i], 40) * (1 - i * .08), gap(.04)]) for i in (0, 2, 1, 3, 0)]))
    sfx('troll', gurgle(.45, [115, 160, 90, 62], [big(U), big(A), big(O)], 17)); sfx('roar', gurgle(1.05, [80, 150, 175, 120, 55], [big(U, .5), big(A, .6), big(E, .5), big(O, .45)], 12) + .22 * np.pad(chirp(.8, [520, 900, 300], 27, .8), (0, int(1.05 * R) - int(.8 * R))))
    t = t_(.22); sfx('zap', filt(np.sign(np.sin(T * 95 * t + 3 * np.sin(T * 410 * t))) * noise(.22), 700, 7000) * env(t, .001, .06) + .4 * sweep(2600 * np.exp(-t / .05) + 300) * env(t, .001, .05))
    t = t_(.3); sfx('beam', sweep(500 + 1100 * (t / .3) ** 2) * np.sin(np.pi * t / .3) * (1 + .5 * np.sin(T * 28 * t)))
    t = t_(.55); sfx('launch', filt(noise(.55), 250, 3800) * np.minimum(1, t / .06) * np.exp(-t / .2) + .35 * sweep(180 + 500 * t) * np.exp(-t / .2))
    t = t_(.5); sfx('saucer', sweep(620 + 90 * np.sin(T * 9 * t) - 300 * t) * np.sin(np.pi * t / .5))
    # the front of air, the toothed disc on its way, the shot out of the rails
    t = t_(.6); sfx('gust', filt(noise(.6), 90, 1500) * np.minimum(1, t / .05) * np.exp(-t / .17) + .5 * filt(noise(.6), 900, 4200) * np.minimum(1, t / .12) * np.exp(-t / .13) + .6 * sweep(60 + 90 * np.exp(-t / .1)) * env(t, .01, .16))
    t = t_(.5); f = 1250 - 500 * t; sfx('saw', (np.sign(sweep(f)) * .35 + sweep(f * 2.76) * .3 + filt(noise(.5), 2500, 8500) * .5) * (.55 + .45 * np.sin(T * 46 * t)) * np.minimum(1, t / .02) * np.exp(-t / .19))
    t = t_(.8); sfx('rail', np.tanh(2 * sweep(70 + 1900 * np.exp(-t / .028)) * env(t, .001, .16)) + .9 * filt(noise(.8), 1500, 9000) * env(t, .0008, .03) + .25 * sweep(3100 - 1500 * t) * env(t, .002, .22) + .3 * filt(noise(.8), 60, 500) * env(t, .01, .25))

# ---------- music: a small band (bass, plucks, a soft lead, drums), a loop with its tail folded onto its head ----------
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def pluck(f, d, br=5):
    t = t_(d); x = sum(np.sin(T * f * k * t) * np.exp(-t * (3 + k * br * .55)) / k ** 1.3 for k in range(1, 7) if f * k < 9000); return x * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .03)
def lead(f, d):
    t = t_(d); v = 1 + .0045 * np.sin(T * 5.2 * t) * np.minimum(1, t / .25); ph = np.cumsum(f * v) / R; x = np.sin(T * ph) + .32 * np.sin(T * 2 * ph) + .22 * np.sin(T * 3 * ph) + .07 * np.sin(T * 5 * ph); return x * np.minimum(1, t / .025) * np.minimum(1, (d - t) / .07) * (.65 + .35 * np.exp(-t / .3))
def bass(f, d):
    t = t_(d); x = np.sin(T * f * t) + .5 * np.sin(T * 2 * f * t) * np.exp(-t / .2) + .25 * np.sin(T * 3 * f * t) * np.exp(-t / .1); return np.tanh(1.4 * x) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .03) * np.exp(-t / .6)
def kick(): t = t_(.22); return sweep(48 + 110 * np.exp(-t / .025)) * env(t, .001, .08)
def snare(): t = t_(.18); return .6 * filt(noise(.18), 1200, 7000) * env(t, .001, .05) + .5 * np.sin(T * 190 * t) * env(t, .001, .04)
def hat(d=.05): t = t_(d); return filt(noise(d), 5000, 11000) * env(t, .001, d * .3)
def tom(f): t = t_(.3); return sweep(f * (1 + .8 * np.exp(-t / .03))) * env(t, .001, .1)

def song(name, bpm, chords, tune, bassline, arp, drums, seed):
    global rng; rng = np.random.default_rng(seed); b = 60 / bpm; bars = len(chords); n = int(bars * 4 * b * R); L = np.zeros(n + R * 2); Q = np.zeros(n + R * 2)
    def put(x, beat, v, pan=0.):
        i = int(beat * b * R); L[i:i + len(x)] += x[:len(L) - i] * v * (1 - max(0, pan)); Q[i:i + len(x)] += x[:len(Q) - i] * v * (1 + min(0, pan))
    K, S, H, HO = kick(), snare(), hat(), hat(.14)
    for i, (root, q) in enumerate(chords):
        tri = [root, root + (3 if q == 'm' else 4), root + 7, root + 12]; full = drums[i]
        for at, step, d in bassline: put(bass(hz(root - 24 + step), d * b), i * 4 + at, .34)
        for j, k in enumerate(arp): 
            if k is not None: put(pluck(hz(tri[k % 4] + 12 * (k // 4)), .5 * b * 1.6), i * 4 + j * .5, .12, .45 if j % 2 else -.45)
        if full:
            for at in (0, 2) + ((2.75,) if i % 2 else (1.5,)): put(K, i * 4 + at, .5)
            for at in (1, 3): put(S, i * 4 + at, .2)
            for j in range(8): put(HO if j == 7 else H, i * 4 + j * .5, .1 if j % 2 else .06, .25)
            if i % 8 == 7:
                for j, f in enumerate((180, 180, 140, 105)): put(tom(f), i * 4 + 3 + j * .25, .3, .3 - j * .2)
        else:
            put(K, i * 4, .35); put(H, i * 4 + 1, .06); put(H, i * 4 + 3, .06)
    beat = 0
    for m, d in tune:
        if m is not None: put(lead(hz(m), d * b * .95), beat, .15, -.1); put(lead(hz(m), d * b * .95), beat + .75, .035, .7)
        beat += d
    assert abs(beat - bars * 4) < 1e-6, (name, beat, bars * 4)
    out = np.stack([L, Q]); out[:, :R * 2] += out[:, n:n + R * 2]; out = out[:, :n]; out = np.stack([filt(c, 45, 9000) for c in out]); out = np.tanh(1.25 * out / np.abs(out).max() * 1.1) * .8
    import lameenc; e = lameenc.Encoder(); e.set_bit_rate(80); e.set_in_sample_rate(R); e.set_channels(2); e.set_quality(2); e.silence()
    data = e.encode((out.T * 32767).astype('<i2').tobytes()) + e.flush(); (P / 'music').mkdir(exist_ok=True); (P / 'music' / f'{name}.mp3').write_bytes(data); print(name, round(n / R, 1), 's', len(data) // 1024, 'KB')

def music():
    _ = None
    # meadow: a marching tune, D minor to F major
    ch = [(62, 'm'), (62, 'm'), (58, 'M'), (60, 'M'), (62, 'm'), (65, 'M'), (55, 'm'), (57, 'M')]; b8 = [(65, 'M'), (60, 'M'), (62, 'm'), (58, 'M'), (65, 'M'), (60, 'M'), (58, 'M'), (57, 'M')]
    a = [(74, 1), (77, .5), (76, .5), (74, 1), (69, 1), (74, .5), (76, .5), (77, 1), (81, 2), (77, 1), (74, .5), (77, .5), (82, 1.5), (81, .5), (79, 1), (76, .5), (79, .5), (76, 2),
         (74, 1), (77, .5), (76, .5), (74, 1), (69, 1), (72, .5), (77, .5), (81, 1), (79, 1), (77, 1), (74, 1), (70, .5), (74, .5), (79, 1), (77, 1), (76, 1.5), (73, .5), (69, 2)]
    c = [(81, 1.5), (79, .5), (77, 1), (72, 1), (79, 1.5), (77, .5), (76, 1), (72, 1), (77, 1.5), (76, .5), (74, 1), (69, 1), (74, .5), (77, .5), (82, 1), (81, 2),
         (81, 1.5), (79, .5), (77, 1), (84, 1), (82, .5), (81, .5), (79, 1), (76, 2), (77, .5), (79, .5), (81, .5), (82, .5), (81, 1), (77, 1), (76, 1), (79, 1), (81, 2)]
    bl = [(0, 0, .5), (.75, 0, .25), (1.5, 7, .5), (2, 12, .5), (3, 7, .5), (3.5, 0, .5)]
    song('meadow', 116, ch + ch + b8 + ch, [(_, 32)] + a + c + a, bl, [0, 2, 3, 2, 1, 2, 3, 2], [0] * 4 + [1] * 28, 3)
    # night: slower and stranger, E minor with a raised sixth
    ch = [(64, 'm'), (64, 'm'), (57, 'M'), (57, 'M'), (60, 'M'), (62, 'M'), (64, 'm'), (59, 'M')]
    a = [(76, 1.5), (79, .5), (78, 1), (76, 1), (71, 3), (_, 1), (73, 1.5), (76, .5), (81, 1), (79, 1), (78, 1), (76, 1), (73, 2), (72, 1), (76, 1), (79, 1), (76, 1), (78, 1.5), (76, .5), (74, 2), (76, 1), (71, 1), (74, 1), (76, 1), (75, 3), (_, 1)]
    c = [(83, 2), (79, 1), (78, 1), (79, 1), (78, 1), (76, 2), (81, 2), (76, 1), (73, 1), (76, 1), (78, 1), (79, 2), (79, 1), (76, .5), (79, .5), (84, 1), (83, 1), (81, 1.5), (78, .5), (74, 2), (76, 3), (78, 1), (75, 2), (71, 2)]
    bl = [(0, 0, 1), (1.5, 0, .5), (2, 7, .5), (3, 12, .5), (3.5, 7, .5)]
    song('night', 104, ch * 4, [(_, 32)] + a + c + a, bl, [0, 1, 2, 3, 2, 1, 5, 2], [0] * 4 + [1] * 28, 5)
if 'music' not in sys.argv[1:]: effects()
if 'sfx' not in sys.argv[1:]: music()
