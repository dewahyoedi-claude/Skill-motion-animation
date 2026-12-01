# Upbeat stadium anthem: four-on-floor kick, big claps, brass stabs, Italian mandolin tremolo, crowd "oh-oh" chant.
import sys, wave
import numpy as np
SR = 44100
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 16.0
OUT = sys.argv[2] if len(sys.argv) > 2 else 'music.wav'
N = int(SR * DUR); mix = np.zeros(N); rng = np.random.default_rng(5)
def add(x, t, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; mix[i:i + len(x)] += g * x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick():
    n = int(.3 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t / .025); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .16)
def clap():
    n = int(.2 * SR); t = np.arange(n) / SR; x = rng.uniform(-1, 1, n); x[1:] -= .8 * x[:-1]
    e = np.exp(-t / .03) + .6 * np.exp(-np.maximum(0, t - .01) / .02) * (t > .01) + .4 * np.exp(-np.maximum(0, t - .022) / .05) * (t > .022)
    return x * e * .5
def hat():
    n = int(.05 * SR); t = np.arange(n) / SR; x = rng.uniform(-1, 1, n); x[1:] -= .95 * x[:-1]; return x * np.exp(-t / .01) * .3
def brass(ms, dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (1, 1.004):
            ph = 2 * np.pi * hz(m) * det * t; x += sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 9))
    e = np.minimum(1, t / .02) * np.exp(-t / .25) * (1 + .3 * np.exp(-t / .05))
    return x * e / (len(ms) * 6)
def mando(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR; tr = (np.sin(2 * np.pi * 16 * t) > 0).astype(float); tr = np.convolve(tr, np.ones(60) / 60, 'same')
    ph = 2 * np.pi * hz(m) * t; x = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * (0.55 + .45 * tr)
    return x * np.minimum(1, t / .01) * np.minimum(1, (dur - t) / .05).clip(0) * .3
def chant(m, dur):  # vowel "oh": two formants on a buzzy source, a crowd of 6 detuned voices
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for v in range(6):
        f0 = hz(m) * (1 + rng.uniform(-.012, .012)); ph = 2 * np.pi * f0 * t
        src = sum(np.sin(k * ph) * (np.exp(-((k * f0 - 500) / 160) ** 2) + .6 * np.exp(-((k * f0 - 900) / 200) ** 2)) for k in range(1, 18))
        x += src
    e = np.minimum(1, t / .06) * np.minimum(1, (dur - t) / .1).clip(0)
    return x * e / 6 * .5
BPM = 128; beat = 60 / BPM
PROG = [[53, 57, 60], [58, 62, 65], [60, 64, 67], [53, 57, 60]]  # F Bb C F
MEL = [[72, 72, 74, 77, 76, 74, 72, None], [74, 74, 77, 79, 77, 76, 74, None], [76, 77, 79, 81, 79, 77, 76, 74], [72, 76, 79, 84, None, 81, 77, None]]
bars = int(DUR / (4 * beat)) + 1
for b in range(bars):
    t0 = b * 4 * beat
    if t0 > DUR - .2: break
    ch = PROG[b % 4]
    for k in range(4):
        add(kick(), t0 + k * beat, .9)
        if k in (1, 3): add(clap(), t0 + k * beat, .8)
        add(hat(), t0 + k * beat + beat / 2, 1)
    add(brass([m + 12 for m in ch], beat * .6), t0, .9); add(brass([m + 12 for m in ch], beat * .4), t0 + 2.5 * beat, .7)
    add(np.sin(2 * np.pi * hz(ch[0] - 24) * np.arange(int(beat * 3.8 * SR)) / SR) * np.exp(-np.arange(int(beat * 3.8 * SR)) / SR / 1.2) * .5, t0, 1)
    if b >= 1:
        for i, m in enumerate(MEL[b % 4]):
            if m is not None: add(mando(m, beat / 2 * .95), t0 + i * beat / 2, .9)
    if b % 4 == 2: add(chant(ch[0] + 12, beat * 1.4), t0, .9); add(chant(ch[0] + 12, beat * 1.4), t0 + 2 * beat, .9)
fade = np.ones(N); fi = int(max(0, DUR - 1.0) * SR); fade[fi:] = np.linspace(1, 0, N - fi); mix *= fade
mix = np.tanh(mix * 1.1); mix /= np.max(np.abs(mix)) * 1.05
st = np.stack([mix, mix], 1)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', DUR)
