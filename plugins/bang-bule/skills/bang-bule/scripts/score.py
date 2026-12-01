# Synthesized score: upbeat gamelan-pop loop (metallophone melody, bass, kendang-ish drums) + cartoon SFX at cue frames.
import json, os, wave
import numpy as np

import sys
# Usage: python3 score.py EPISODE_DIR  (reads timeline.json, music_full.wav, vo/*.wav there; writes score.wav there)
D = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.getcwd()
TL = json.load(open(os.path.join(D, 'timeline.json')))
SR, FPS = 44100, 30
DUR = TL['total'] / FPS
N = int(SR * DUR)
mus = np.zeros(N); sfx = np.zeros(N)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def add(buf, start, x, g=1.0):
    i = int(start * SR)
    if i >= N: return
    x = x[: N - i]; buf[i:i + len(x)] += g * x

def env(n, a=0.002, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def metal(freq, dur=0.9, g=1.0):  # saron/bonang-like: inharmonic partials + beating pair
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for ratio, amp, dec in [(1, 1, .45), (2.76, .45, .18), (5.4, .2, .08), (8.9, .08, .04)]:
        x += amp * (np.sin(2 * np.pi * freq * ratio * t) + .6 * np.sin(2 * np.pi * freq * ratio * 1.006 * t)) * np.exp(-t / dec)
    return g * x * np.minimum(1, t / .002) * .5

def pluck(freq, dur=.35, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + .3 * np.sin(4 * np.pi * freq * t)
    return g * x * env(n, .004, .12)

def noise(n): return rng.uniform(-1, 1, n)

def lp(x, a):  # one-pole low-pass, a in (0,1)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y

def kick():
    n = int(.25 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t / .04); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / .12)

def tak():  # kendang slap
    n = int(.12 * SR); t = np.arange(n) / SR
    return (.6 * noise(n) * np.exp(-t / .02) + .7 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / .04))

def dung():  # kendang low
    n = int(.3 * SR); t = np.arange(n) / SR
    f = 110 + 60 * np.exp(-t / .03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .1)

def shaker():
    n = int(.06 * SR); t = np.arange(n) / SR
    x = noise(n); x = x - lp(x, .3)
    return x * np.exp(-t / .015)

# --- music: 116 bpm, D major pentatonic, I-V-vi-IV
BPM = 116; beat = 60 / BPM
note = lambda m: 440 * 2 ** ((m - 69) / 12)
penta = [62, 64, 66, 69, 71]  # D E F# A B
chords = [[62, 66, 69], [69, 73, 76], [71, 74, 78], [67, 71, 74]]
bassroots = [38, 45, 47, 43]
nbeats = int(DUR / beat) + 1
mel_rng = np.random.default_rng(11)
last = 74
for b in range(nbeats):
    t0 = b * beat
    if t0 > DUR - 0.4: break
    bar = b // 4; ch = chords[bar % 4]
    # drums
    if b % 4 in (0, 2): add(mus, t0, kick(), .9)
    if b % 4 in (1, 3): add(mus, t0, tak(), .5)
    if b % 2 == 1: add(mus, t0 + beat * .75, dung(), .45)
    for k in range(2): add(mus, t0 + k * beat / 2, shaker(), .25 if k else .15)
    # bass on beats 1 and 3 with an 8th pickup
    if b % 2 == 0:
        add(mus, t0, pluck(note(bassroots[bar % 4]), .4), .55)
        add(mus, t0 + beat * 1.5, pluck(note(bassroots[bar % 4] + 7), .2), .3)
    # metallophone: 8th-note melody from pentatonic, chord tones favored on beats
    for k in range(2):
        tt = t0 + k * beat / 2
        if mel_rng.random() < (.18 if k else .05): continue
        cand = [m + 12 for m in penta] + [m for m in penta if m >= 66]
        if k == 0: cand = [c for c in cand if (c % 12) in [x % 12 for x in ch]] or cand
        cand = sorted(cand, key=lambda c: abs(c - last) + mel_rng.random() * 6)
        last = cand[0]
        add(mus, tt, metal(note(last), .7), .32)
    # chord pad (soft metallophone low octave) every bar
    if b % 4 == 0:
        for m in ch: add(mus, t0, metal(note(m - 12), 1.6), .1)
# final hit + fade
add(mus, DUR - 1.0, metal(note(74), 1.0), .4); add(mus, DUR - 1.0, kick(), .8)
fade = np.ones(N); fi = int((DUR - 0.5) * SR); fade[fi:] = np.linspace(1, 0, N - fi); mus *= fade

# Ethiopian-style music track replaces the gamelan loop
with wave.open(os.path.join(D, 'music_full.wav')) as w:
    mm = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
    if w.getnchannels() == 2: mm = mm.reshape(-1, 2).mean(1)
mus = np.zeros(N); mus[:min(N, len(mm))] = mm[:N] * .9
# --- sfx
def s_pop():
    n = int(.12 * SR); t = np.arange(n) / SR; f = 900 * np.exp(-t / .03) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .04)
def s_ding():
    return metal(note(86), .8, .9) + metal(note(93), .8, .4)
def s_chime():
    x = np.zeros(int(1.0 * SR))
    for i, m in enumerate([74, 78, 81, 86]):
        y = metal(note(m), .8, .6); s = int(i * .06 * SR); x[s:s + len(y)] += y[: len(x) - s]
    return x
def s_whoosh():
    n = int(.35 * SR); t = np.arange(n) / SR; x = noise(n)
    out = np.zeros(n); s = 0.0
    a = .02 + .25 * np.sin(np.pi * t / t[-1])
    for i in range(n): s += a[i] * (x[i] - s); out[i] = s
    return out * np.sin(np.pi * t / t[-1]) ** 2 * 2.2
def s_boing():
    n = int(.4 * SR); t = np.arange(n) / SR; f = 180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / .15) + 200 * t
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .18)
def s_stamp():
    n = int(.25 * SR); t = np.arange(n) / SR
    return kick()[:n] * 1.2 + lp(noise(n), .2) * np.exp(-t / .05) * 1.4
def s_flip():
    n = int(.05 * SR); t = np.arange(n) / SR; x = noise(n); return (x - lp(x, .2)) * np.exp(-t / .012) * .8
def s_puff():
    n = int(.5 * SR); t = np.arange(n) / SR; return lp(noise(n), .08) * np.exp(-t / .15) * 3
def s_chomp():
    n = int(.14 * SR); t = np.arange(n) / SR; return (lp(noise(n), .35) * 1.2 + np.sin(2 * np.pi * 160 * t)) * np.exp(-t / .035)
def s_notif():
    a = pluck(note(88), .15, .8); b = pluck(note(93), .3, .8); x = np.zeros(int(.4 * SR)); x[:len(a)] += a; s = int(.09 * SR); x[s:s + len(b)] += b[: len(x) - s]; return x
def s_yawn():
    n = int(.8 * SR); t = np.arange(n) / SR; f = 220 - 90 * t
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / t[-1]) * .5
def s_sizzle():
    n = int(1.0 * SR); t = np.arange(n) / SR; x = noise(n); x = x - lp(x, .5)
    return x * (0.5 + .5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.exp(-t / .5) * .9
def s_brr():
    n = int(1.6 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 150 * t) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.minimum(1, t / .05) * np.exp(-t / .8) * .35
def s_slurp():
    n = int(.7 * SR); t = np.arange(n) / SR; x = lp(noise(n), .15)
    return x * (.5 + .5 * np.sin(2 * np.pi * 14 * t)) * np.sin(np.pi * t / t[-1]) * 3
SFX = dict(pop=(s_pop, .7), ding=(s_ding, .5), chime=(s_chime, .55), whoosh=(s_whoosh, .55), boing=(s_boing, .45), stamp=(s_stamp, .8),
           flip=(s_flip, .5), puff=(s_puff, .6), chomp=(s_chomp, .6), notif=(s_notif, .6), yawn=(s_yawn, .5), sizzle=(s_sizzle, .45),
           brr=(s_brr, .5), slurp=(s_slurp, .5))
cache = {}
for fr, kind in TL['cues']:
    if kind not in cache: cache[kind] = SFX[kind][0]()
    add(sfx, (fr + 1) / FPS, cache[kind], SFX[kind][1])  # land one frame after the picture

# narration: tightened ElevenLabs lines, placed per scene; music ducks under the voice
vo = np.zeros(N)
for line, start in TL['vo']:
    if not os.path.exists(os.path.join(D, 'vo', (line if isinstance(line, str) else f'v{line}') + '.wav')): continue
    with wave.open(os.path.join(D, 'vo', (line if isinstance(line, str) else f'v{line}') + '.wav')) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
        if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    add(vo, start, x / (np.max(np.abs(x)) + 1e-9), 1.0)
envl = np.abs(vo); k = int(.25 * SR)
duck = np.convolve(envl > .02, np.ones(k) / k, 'same')
duck = 1 - .6 * np.clip(duck * 3, 0, 1)
mix = .5 * mus * duck + .75 * sfx * (1 - .35 * (duck < .7)) + .9 * vo
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.max(np.abs(mix)) * 1.02
st = np.stack([mix, mix], 1)
with wave.open(os.path.join(D, 'score.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', len(mix) / SR)
