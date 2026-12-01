# Upbeat African-inspired groove: djembe (bass/tone/slap), kalimba (thumb piano) riff in major pentatonic,
# shaker, bell (agogo-like) pattern and a round bass. Usage: python3 music.py SECONDS OUT.wav
import sys, wave
import numpy as np
SR = 44100
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 16.0
OUT = sys.argv[2] if len(sys.argv) > 2 else 'music.wav'
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(9)
def add(x, t, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; mix[i:i + len(x)] += g * x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kalimba(f0, dur=1.4):  # metal tine: fundamental + inharmonic overtones, fast click attack
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f0 * t) * np.exp(-t / .55) + .35 * np.sin(2 * np.pi * f0 * 5.4 * t) * np.exp(-t / .05) + .15 * np.sin(2 * np.pi * f0 * 2.01 * t) * np.exp(-t / .3)
    click = rng.uniform(-1, 1, n) * np.exp(-t / .003) * .3
    return (x + click) * np.minimum(1, t / .002) * .5
def djembe(kind):
    if kind == 'bass':
        n = int(.35 * SR); t = np.arange(n) / SR; f = 65 + 50 * np.exp(-t / .02); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .14) * 1.1
    if kind == 'tone':
        n = int(.2 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 330 * t) + .4 * np.sin(2 * np.pi * 520 * t)) * np.exp(-t / .07) * .6
    n = int(.12 * SR); t = np.arange(n) / SR; x = rng.uniform(-1, 1, n); x[1:] -= .5 * x[:-1]  # slap
    return (x * .8 + .5 * np.sin(2 * np.pi * 760 * t)) * np.exp(-t / .03) * .7
def bell(hi):
    n = int(.25 * SR); t = np.arange(n) / SR; f0 = 1350 if hi else 1010
    return (np.sin(2 * np.pi * f0 * t) + .5 * np.sin(2 * np.pi * f0 * 2.7 * t)) * np.exp(-t / .06) * .25
def shaker():
    n = int(.06 * SR); t = np.arange(n) / SR; x = rng.uniform(-1, 1, n); x[1:] -= x[:-1] * .9
    return x * np.exp(-t / .015) * .35
def bass(f0, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) + .3 * np.sin(4 * np.pi * f0 * t)) * np.exp(-t / .35) * np.minimum(1, t / .01) * .7
BPM = 116; beat = 60 / BPM; s16 = beat / 4
# major pentatonic on G: G A B D E
SC = [55, 57, 59, 62, 64]
def note(d, o=0): return SC[d % 5] + 12 * (d // 5 + o)
# 1-bar patterns in 16ths
DJ = {0: 'bass', 3: 'tone', 4: 'slap', 6: 'tone', 8: 'bass', 10: 'bass', 11: 'tone', 12: 'slap', 14: 'tone'}
BELL = [0, 3, 6, 8, 10, 12, 14]  # bell (standard-pattern-like)
KAL = [[(0, 5), (2, 7), (4, 8), (6, 7), (8, 9), (10, 8), (12, 7), (14, 5)],
       [(0, 6), (2, 8), (4, 9), (6, 8), (8, 10), (10, 9), (12, 8), (14, 6)],
       [(0, 5), (2, 7), (3, 8), (6, 9), (8, 10), (11, 9), (12, 8), (14, 7)],
       [(0, 4), (2, 5), (4, 7), (6, 5), (8, 4), (10, 2), (12, 3), (14, 4)]]
ROOTS = [43, 45, 40, 38]  # G A E D
bars = int(DUR / (4 * beat)) + 1
for b in range(bars):
    t0 = b * 4 * beat
    if t0 > DUR - .2: break
    for k, kind in DJ.items(): add(djembe(kind), t0 + k * s16, .9 if kind == 'bass' else .7)
    for k in BELL: add(bell(k in (0, 8)), t0 + k * s16, .8)
    for k in range(16): add(shaker(), t0 + k * s16, .5 if k % 2 == 0 else .3)
    add(bass(hz(ROOTS[b % 4]), beat * 1.5), t0, .8); add(bass(hz(ROOTS[b % 4] + 7), beat * .9), t0 + 2.5 * beat, .55)
    if b >= 1:
        for k, d in KAL[b % 4]: add(kalimba(hz(note(d, 0))), t0 + k * s16, .55)
fade = np.ones(N); fi = int(max(0, DUR - 1.0) * SR); fade[fi:] = np.linspace(1, 0, N - fi); mix *= fade
mix = np.tanh(mix * 1.05); mix /= np.max(np.abs(mix)) * 1.05
st = np.stack([mix, mix], 1)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', DUR)
