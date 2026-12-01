# Happy, peaceful Himalayan groove: dramnyen-like plucked lute (Karplus-Strong), bamboo flute with breath,
# small bells, singing-bowl drone, light hand drum. Usage: python3 music.py SECONDS OUT.wav
import sys, wave
import numpy as np
SR = 44100
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 16.0
OUT = sys.argv[2] if len(sys.argv) > 2 else 'music.wav'
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(11)
def add(x, t, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; mix[i:i + len(x)] += g * x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(f0, dur=1.2):
    n = int(dur * SR); p = int(SR / f0); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * .996
    t = np.arange(n) / SR
    return out * .6 + .25 * np.sin(2 * np.pi * f0 * 2 * t) * np.exp(-t / .15)
def flute(f0, dur):
    n = int(dur * SR); t = np.arange(n) / SR; vib = 1 + .006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .3)
    ph = 2 * np.pi * f0 * np.cumsum(vib) / SR
    x = np.sin(ph) + .2 * np.sin(2 * ph) + .06 * np.sin(3 * ph)
    br = rng.uniform(-1, 1, n); br = np.convolve(br, np.ones(30) / 30, 'same') * .25
    e = np.minimum(1, t / .06) * np.minimum(1, (dur - t) / .08).clip(0)
    return (x + br) * e * .35
def bell(f0):
    n = int(1.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) + .5 * np.sin(2 * np.pi * f0 * 2.4 * t) * np.exp(-t / .3) + .25 * np.sin(2 * np.pi * f0 * 5.9 * t) * np.exp(-t / .08)) * np.exp(-t / .7) * .2
def bowl(f0, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) + .6 * np.sin(2 * np.pi * f0 * 1.003 * t) + .3 * np.sin(2 * np.pi * f0 * 2.71 * t)) * np.minimum(1, t / .5) * np.exp(-t / 4) * .12
def drum(kind):
    n = int(.3 * SR); t = np.arange(n) / SR
    if kind == 'lo': f = 80 + 40 * np.exp(-t / .03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .15)
    x = rng.uniform(-1, 1, n); x[1:] -= .6 * x[:-1]; return (x * .5 + .5 * np.sin(2 * np.pi * 300 * t)) * np.exp(-t / .04) * .6
BPM = 100; beat = 60 / BPM; s8 = beat / 2
SC = [62, 64, 66, 69, 71]  # D major pentatonic
def nt(d, o=0): return SC[d % 5] + 12 * (d // 5 + o)
RIFF = [[0, 2, 3, 2, 4, 3, 2, 1], [0, 2, 3, 5, 4, 3, 2, 3], [1, 3, 4, 3, 5, 4, 3, 2], [0, 1, 2, 4, 3, 2, 1, 0]]
FL = [[(0, 7, 3), (3, 8, 1), (4, 9, 4)], [(0, 8, 2), (2, 7, 2), (4, 5, 4)], [(0, 9, 3), (3, 10, 1), (4, 9, 2), (6, 8, 2)], [(0, 7, 4), (4, 5, 4)]]
ROOT = [50, 47, 52, 45]
bars = int(DUR / (4 * beat)) + 1
for b in range(bars):
    t0 = b * 4 * beat
    if t0 > DUR - .2: break
    if b % 4 == 0: add(bowl(hz(ROOT[0]), 8 * beat * 2), t0, 1)
    for k, d in enumerate(RIFF[b % 4]): add(pluck(hz(nt(d))), t0 + k * s8, .5 if k % 2 == 0 else .38)
    add(pluck(hz(ROOT[b % 4]), 1.5), t0, .45); add(pluck(hz(ROOT[b % 4] + 7), 1.0), t0 + 2 * beat, .3)
    for k in range(4): add(drum('lo' if k in (0, 2) else 'hi'), t0 + k * beat, .45 if k in (0, 2) else .3)
    add(drum('hi'), t0 + 3.5 * beat, .22)
    if b >= 2:
        for st, d, ln in FL[b % 4]: add(flute(hz(nt(d)), ln * s8 * .95), t0 + st * s8, .55)
    if b % 2 == 1: add(bell(hz(nt(10))), t0 + 3 * beat, .7)
fade = np.ones(N); fi = int(max(0, DUR - 1.2) * SR); fade[fi:] = np.linspace(1, 0, N - fi); mix *= fade
mix = np.tanh(mix * 1.2); mix /= np.max(np.abs(mix)) * 1.05
st = np.stack([mix, mix], 1)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', DUR)
