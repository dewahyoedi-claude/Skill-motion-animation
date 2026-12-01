# Ethiopian-inspired score: tizita minor mode, krar (plucked lyre, Karplus-Strong), masenqo (bowed one-string fiddle),
# kebero drum + shaker in a 12/8 eskista-style groove. Usage: python3 music.py SECONDS OUT.wav
import sys, wave
import numpy as np
SR = 44100
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 16.0
OUT = sys.argv[2] if len(sys.argv) > 2 else 'music.wav'
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(3)
def add(x, t, g=1.0):
    i = int(t * SR)
    if i >= N: return
    x = x[:N - i]; mix[i:i + len(x)] += g * x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def krar(f0, dur=1.2):  # Karplus-Strong pluck, slightly bright
    n = int(dur * SR); p = max(2, int(SR / f0)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = .996 * .5 * (buf[i % p] + buf[(i + 1) % p])
    return out * .6
def masenqo(f0, dur):  # bowed fiddle: saw with vibrato, soft attack, nasal formant via simple resonator
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + .008 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / .25)
    ph = np.cumsum(f0 * vib) / SR
    x = 2 * (ph % 1) - 1
    y = np.zeros(n); a = .18; s = 0.0
    for i in range(n): s += a * (x[i] - s); y[i] = s
    env = np.minimum(1, t / .08) * np.minimum(1, (dur - t) / .12)
    return (y * .9 + .25 * np.sin(2 * np.pi * ph * 2)) * env * .5
def clap():
    n = int(.14 * SR); t = np.arange(n) / SR; x = rng.uniform(-1, 1, n); x[1:] -= .7 * x[:-1]
    env = np.exp(-t / .02) + .6 * np.exp(-np.maximum(0, t - .012) / .02) * (t > .012) + .4 * np.exp(-np.maximum(0, t - .024) / .03) * (t > .024)
    return x * env * .5
def washint(f0, dur):  # bamboo flute: sine + 2nd harmonic + breath noise, light vibrato
    n = int(dur * SR); t = np.arange(n) / SR
    ph = np.cumsum(f0 * (1 + .006 * np.sin(2 * np.pi * 6 * t))) / SR
    breath = rng.uniform(-1, 1, n); breath[1:] = .9 * breath[:-1] * 0 + breath[1:] * .3
    env = np.minimum(1, t / .03) * np.minimum(1, (dur - t) / .06)
    return (np.sin(2 * np.pi * ph) + .25 * np.sin(4 * np.pi * ph) + .04 * breath) * env * .55
def kebero(low=True):
    n = int((.35 if low else .12) * SR); t = np.arange(n) / SR
    if low:
        f = 70 + 60 * np.exp(-t / .03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .16)
    return (rng.uniform(-1, 1, n) * .5 + np.sin(2 * np.pi * 380 * t)) * np.exp(-t / .03)
def shaker():
    n = int(.05 * SR); t = np.arange(n) / SR; x = rng.uniform(-1, 1, n); x[1:] -= x[:-1] * .9
    return x * np.exp(-t / .012) * .4
# tizita major (major pentatonic) on D: D E F# A B — bright and happy
SCALE = [50, 52, 54, 57, 59]
def note(deg, octv=0): return SCALE[deg % 5] + 12 * (deg // 5 + octv)
BPM = 120; beat = 60 / BPM; trip = beat / 3  # 12/8 feel: 4 beats per bar, each split in 3
bars = int(DUR / (4 * beat)) + 1
melody = [(4, .5), (5, .5), (7, 1), (5, .5), (4, .5), (3, 1), (4, .5), (5, .5), (4, .5), (2, .5), (3, 2), (2, .5), (3, .5), (4, 1), (5, .5), (7, .5), (8, 1), (7, .5), (5, .5), (4, .5), (5, .5), (3, 2)]  # (degree, beats)
mt = 0.0; mi = 0
for b in range(bars):
    t0 = b * 4 * beat
    if t0 > DUR - .3: break
    for k in range(12):  # 12 triplet slots per bar
        tt = t0 + k * trip
        if k % 3 == 0: add(kebero(True), tt, .7 if k in (0, 6) else .45)
        if k in (2, 5, 8, 11): add(kebero(False), tt, .35)
        if k in (3, 9): add(clap(), tt, .55)
        add(shaker(), tt, .5 if k % 3 == 0 else .25)
    # krar ostinato: root-fifth-octave arpeggio per beat
    for k, d in enumerate([0, 3, 5, 3, 0, 3, 5, 4, 0, 3, 5, 3]):
        add(krar(hz(note(d, 0)), .9), t0 + k * trip, .55)
# masenqo melody enters after 2 bars
t = 1 * 4 * beat
while t < DUR - .5:
    d, ln = melody[mi % len(melody)]; mi += 1
    add(washint(hz(note(d, 1)), ln * beat * .9), t, .42); t += ln * beat
fade = np.ones(N); fi = int(max(0, DUR - 1.2) * SR); fade[fi:] = np.linspace(1, 0, N - fi); mix *= fade
mix = np.tanh(mix * 1.1); mix /= np.max(np.abs(mix)) * 1.05
st = np.stack([mix, mix], 1)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', DUR)
