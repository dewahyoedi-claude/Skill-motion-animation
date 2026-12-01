# Happy Alpine polka: oom-pah tuba, off-beat accordion chords, accordion melody (musette detune),
# glockenspiel sparkles, cowbell + clap. Usage: python3 music.py SECONDS OUT.wav
import sys, wave
import numpy as np
SR = 44100
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 16.0
OUT = sys.argv[2] if len(sys.argv) > 2 else 'music.wav'
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(3)
def add(x, t, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; mix[i:i + len(x)] += g * x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def reed(f0, dur, g=1.0):  # accordion: 3 detuned reeds (musette), bright harmonics, tremolo
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for det in (1.0, 1.006, 0.994):
        ph = 2 * np.pi * f0 * det * t
        x += np.sin(ph) + .5 * np.sin(2 * ph) + .33 * np.sin(3 * ph) + .2 * np.sin(4 * ph) + .12 * np.sin(5 * ph)
    e = np.minimum(1, t / .015) * np.minimum(1, (dur - t) / .04).clip(0)
    return g * x * e * (1 + .06 * np.sin(2 * np.pi * 6 * t)) / 6
def tuba(f0, dur):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * f0 * t
    x = np.sin(ph) + .45 * np.sin(2 * ph) + .2 * np.sin(3 * ph)
    return x * np.minimum(1, t / .02) * np.exp(-t / .3) * .9
def glock(f0):
    n = int(.8 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) + .3 * np.sin(2 * np.pi * f0 * 2.76 * t) * np.exp(-t / .05)) * np.exp(-t / .3) * .35
def cowbell():
    n = int(.25 * SR); t = np.arange(n) / SR
    return (np.sign(np.sin(2 * np.pi * 562 * t)) * .5 + np.sign(np.sin(2 * np.pi * 845 * t)) * .5) * np.exp(-t / .05) * .18
def clap():
    n = int(.15 * SR); t = np.arange(n) / SR; x = rng.uniform(-1, 1, n); x[1:] -= .7 * x[:-1]
    return x * (np.exp(-t / .02) + .4 * np.exp(-np.maximum(0, t - .012) / .03) * (t > .012)) * .35
def kick():
    n = int(.25 * SR); t = np.arange(n) / SR; f = 55 + 70 * np.exp(-t / .03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .12)
BPM = 124; beat = 60 / BPM
# chords in C: C G G C F C G C (root midi for tuba, chord triad)
PROG = [(48, [60, 64, 67]), (43, [59, 62, 67]), (43, [59, 62, 65]), (48, [60, 64, 67]),
        (41, [60, 65, 69]), (48, [60, 64, 67]), (43, [59, 62, 67]), (48, [60, 64, 67])]
# melody per bar (8 eighths), midi or None
MEL = [[72, 76, 79, 76, 72, None, 76, 77], [79, 77, 76, 74, 71, None, 74, 76],
       [77, 76, 74, 72, 71, 74, 79, 77], [76, 72, 76, 79, 84, None, None, 79],
       [81, 79, 77, 81, 84, 81, 77, 76], [79, 76, 72, 76, 79, None, 84, 83],
       [81, 79, 77, 76, 74, 76, 77, 74], [72, None, 76, 74, 72, None, None, None]]
bars = int(DUR / (4 * beat)) + 1
for b in range(bars):
    t0 = b * 4 * beat
    if t0 > DUR - .2: break
    root, ch = PROG[b % 8]
    for k in range(4):  # oom on 1,3 (root / fifth), pah on 2,4
        if k % 2 == 0:
            add(tuba(hz(root if k == 0 else root + 7 - 12 * (root + 7 > 50)), beat * .9), t0 + k * beat, .8); add(kick(), t0 + k * beat, .5)
        else:
            for m in ch: add(reed(hz(m - 12), beat * .45), t0 + k * beat, .5)
            add(clap(), t0 + k * beat, .55)
        add(cowbell(), t0 + k * beat + beat / 2, .5)
    if b >= 1:
        for i, m in enumerate(MEL[b % 8]):
            if m is None: continue
            dur = beat / 2 * (2 if i + 1 < 8 and MEL[b % 8][i + 1] is None else 1) * .95
            add(reed(hz(m), dur), t0 + i * beat / 2, .55)
    if b % 4 == 3:
        for i, m in enumerate([84, 88, 91, 96]): add(glock(hz(m)), t0 + 2 * beat + i * beat / 4, .6)
fade = np.ones(N); fi = int(max(0, DUR - 1.0) * SR); fade[fi:] = np.linspace(1, 0, N - fi); mix *= fade
mix = np.tanh(mix * 1.1); mix /= np.max(np.abs(mix)) * 1.05
st = np.stack([mix, mix], 1)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', DUR)
