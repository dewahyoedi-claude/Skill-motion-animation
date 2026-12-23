"""Score + sound design + dialogue mix for "buried cities" (48 kHz stereo), energetic cut.
A different music cue for every scene, all synthesized in numpy at 112 bpm:
  1 city        D major adventure: brass theme, pizzicato ostinato, drum kit; a riser into the dive, then a dark drone underground
  2 village     G major pastoral: flute tune, harp arpeggios, shaker; the storm turns it to E minor tremolo + timpani roll,
                the time-lapse gets a ticking, accelerating pizzicato
  3 Pompeii     Bb Roman fanfare with snare march; the eruption hits with low brass, choir, taiko and tremolo; calm pad on the ruins
  4 layers      A minor marimba puzzle ostinato that climbs a step with every new generation, glockenspiel on the labels
  5 desert      D double-harmonic oud melody over a drone with a doumbek groove
  6 tomb        Hijaz harp arpeggios, breathy ney, low drone, soft frame drum, celesta glints
  7 dig         C major discovery: string swell, pulse, a rising celesta "ding" for every layer that lights up
  8 finale      D major reprise of the city theme, full drums, cadence and sparkle under the end card
Scene effects sit on top, and the music ducks under every spoken line.
    python3 mix.py  ->  mix.wav
"""
import json, re, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, lfilter

SR = 48000
TL = json.loads(re.search(r'window\.TL\s*=\s*(\{.*?\});', open('timeline.js').read(), re.S).group(1))
DUR = TL['duration']; N = int(DUR * SR) + SR
SC = TL['scenes']; LN = {l['id']: l for l in TL['lines']}
rng = np.random.default_rng(7)
BEAT = 60 / 112
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, fc, o=2): return sosfilt(butter(o, fc, btype='low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, btype='high', fs=SR, output='sos'), x)
def nz(n): return rng.standard_normal(n)
def env(n, a, r):
    e = np.ones(n); A = max(1, min(n, int(a * SR))); Rr = max(1, min(n, int(r * SR)))
    e[:A] = np.linspace(0, 1, A); e[-Rr:] *= np.linspace(1, 0, Rr); return e
def hz(m): return 440 * 2 ** ((m - 69) / 12)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))
def put(buf, sig, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[:max(0, N - i)]
    if len(sig) == 0: return
    l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    buf[i:i + len(sig), 0] += sig * g * l * 1.414; buf[i:i + len(sig), 1] += sig * g * r * 1.414
def M(sig, t, pan=0.0, g=1.0): put(mus, sig, t, pan, g)

# ------------------------------------------------------------------ instruments
def strings(m, d, g=1.0, trem=0.0):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for det in (-7, -2.5, 2.5, 7):
        f = hz(m) * 2 ** (det / 1200) * (1 + 0.004 * np.sin(2 * np.pi * (5.1 + det * 0.03) * t)); ph = 2 * np.pi * np.cumsum(f) / SR
        for k in range(1, 9): s += np.sin(k * ph + det) / k * (0.85 ** k)
    s = lp(s, 2800) * env(n, min(0.35, d * 0.3), min(0.5, d * 0.4)) / 8
    if trem: s *= 1 - trem * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 13 * t)))
    return s * g
def brass(m, d, g=1.0, a=0.06):
    n = int(d * SR); t = np.arange(n) / SR; ph = 2 * np.pi * hz(m) * t * (1 + 0.003 * np.sin(2 * np.pi * 5.5 * t))
    br = 0.35 + 0.65 * np.minimum(1, t / 0.12)            # brightness opens with the attack
    s = sum(np.sin(k * ph) * (0.72 ** k) * (br if k > 2 else 1) for k in range(1, 8))
    return lp(s, 1800) * env(n, a, min(0.2, d * 0.4)) * g / 3
def pizz(m, g=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * hz(m) * t
    return (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * np.exp(-t * 10) * g
def marimba(m, g=1.0):
    n = int(0.7 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * hz(m) * t
    return (np.sin(ph) * np.exp(-t * 7) + 0.35 * np.sin(3.93 * ph) * np.exp(-t * 22)) * g
def glock(m, g=1.0):
    n = int(1.4 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * hz(m) * t
    return (np.sin(ph) + 0.4 * np.sin(2.76 * ph) * np.exp(-t * 4) + 0.2 * np.sin(5.4 * ph) * np.exp(-t * 9)) * np.exp(-t * 2.4) * g
def flute(m, d, g=1.0, breath=0.25):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.3)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph) + breath * bp(nz(n), hz(m) * 0.9, min(hz(m) * 3, 16000)) * 0.5
    return s * env(n, 0.05, min(0.12, d * 0.3)) * g
def pluck(m, d=1.2, g=1.0, bright=0.5, damp=0.996):  # Karplus-Strong (harp, oud)
    n = int(d * SR); P = max(2, int(SR / hz(m))); x = np.zeros(n); x[:P] = lp(nz(P), 2000 + 6000 * bright) if P > 12 else nz(P)
    a = np.zeros(P + 2); a[0] = 1; a[P] = -damp / 2; a[P + 1] = -damp / 2
    y = lfilter([1], a, x); return y / (np.abs(y).max() + 1e-9) * env(n, 0.002, 0.08) * g
def choir(m, d, g=1.0, vowel=(700, 1150, 2700)):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for det in (-9, -3, 4, 10):
        f = hz(m) * 2 ** (det / 1200) * (1 + 0.005 * np.sin(2 * np.pi * 5.4 * t + det)); ph = (np.cumsum(f) / SR) % 1; s += 2 * ph - 1
    o = sum(bp(s, F * 0.85, F * 1.15) * w for F, w in zip(vowel, (1, 0.6, 0.25)))
    return o * env(n, 0.25, min(0.5, d * 0.4)) * g * 0.8
def kick(g=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 45 + 80 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * g
def snare(g=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR; return (hp(nz(n), 1500) * 0.7 + np.sin(2 * np.pi * 185 * t) * 0.6) * np.exp(-t * 18) * g
def hat(g=1.0, open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = np.arange(n) / SR; return hp(nz(n), 7000) * np.exp(-t * (12 if open_ else 60)) * g
def taiko(g=1.0, f=62):
    n = int(0.9 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t * (1 + 0.3 * np.exp(-t * 25))) * np.exp(-t * 5) + lp(nz(n), 500) * np.exp(-t * 30) * 0.7) * g
def dum(g=1.0): n = int(0.4 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 95 * t * (1 + 0.2 * np.exp(-t * 30))) * np.exp(-t * 10) + lp(nz(n), 300) * np.exp(-t * 40) * 0.4) * g
def tek(g=1.0): n = int(0.08 * SR); t = np.arange(n) / SR; return bp(nz(n), 2500, 7000) * np.exp(-t * 70) * g * 1.5
def shaker(d, g=1.0): n = int(d * SR); t = np.arange(n) / SR; return hp(nz(n), 5000) * (0.4 + 0.6 * np.abs(np.sin(np.pi * t / (BEAT / 2)))) * g * 0.5
def timp(g=1.0, f=55):
    n = int(2.0 * SR); t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t * (1 + 0.15 * np.exp(-t * 18))) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 2.4) + lp(nz(n), 300) * np.exp(-t * 30) * 0.6) * g
def cym(g=1.0): n = int(2.5 * SR); t = np.arange(n) / SR; return hp(nz(n), 4000) * np.exp(-t * 1.6) * g
def swell(d, g=1.0): n = int(d * SR); t = np.arange(n) / SR; return hp(nz(n), 4000) * (t / d) ** 2.5 * g
def riser(d, g=1.0):
    n = int(d * SR); x = nz(n); out = np.zeros(n)
    for k in range(0, n, 2400):
        u = k / n; fc = 300 + 5000 * u ** 2; out[k:k + 2400] = bp(x[k:k + 2400], fc * 0.8, fc * 1.2)
    return out * np.linspace(0, 1, n) ** 2 * 3 * g

def drums(t0, t1, kit='pop', g=1.0):
    """A groove from t0 to t1. kit: pop (kick/snare/hats), march (snare rolls), doumbek, taiko, soft."""
    k = 0; t = t0
    while t < t1 - 0.05:
        b = k % 8  # eighth notes
        if kit == 'pop':
            if b in (0, 3, 4): M(kick(0.8), t, 0, g)
            if b in (2, 6): M(snare(0.5), t, 0.05, g)
            M(hat(0.18 if b % 2 else 0.25), t, 0.3, g)
        elif kit == 'march':
            if b in (0, 4): M(kick(0.6), t, 0, g)
            M(snare(0.35 if b % 2 else 0.45), t, 0.05, g)
            if b == 7: [M(snare(0.25), t + i * BEAT / 8, 0.05, g) for i in range(1, 4)]
        elif kit == 'doumbek':
            if b in (0, 3): M(dum(0.7), t, -0.1, g)
            if b in (2, 5, 6, 7): M(tek(0.35 if b != 6 else 0.5), t, 0.2, g)
        elif kit == 'taiko':
            M(taiko(0.8 if b % 2 == 0 else 0.45, 58 if b % 4 == 0 else 72), t, (-0.3, 0.3)[b % 2], g)
        elif kit == 'soft':
            if b in (0, 4): M(dum(0.35), t, 0, g)
            if b in (2, 6): M(tek(0.15), t, 0.3, g)
        t += BEAT / 2; k += 1

# ------------------------------------------------------------------ cues
S = SC; l = LN
tDive = l['s1b']['t0'] + 1.9
e0 = l['s3b']['t0'] + 0.15; tRuin = l['s3b']['t1'] - 1.0
gt = [l['s4b']['t0'] + 0.3, l['s4b']['t0'] + 1.3, l['s4b']['t0'] + 2.3]
storm0 = l['s2b']['t0'] - 0.2; lapse0 = l['s2b']['t0'] + 2.2
tEnd = l['s8b']['t1'] + 0.15

def chord(ms, t, d, g=0.5, trem=0.0, pan=0.25):
    for i, m in enumerate(ms): M(strings(m, d, g, trem), t, pan * (1 if i % 2 else -1))
def theme(t0, key=0, g=0.55):  # the LifeToon "explorer" brass theme (city and finale)
    for b, m, d in [(0, 69, 0.5), (0.5, 74, 0.5), (1, 78, 1), (2, 76, 0.5), (2.5, 74, 0.5), (3, 71, 1), (4, 73, 0.5), (4.5, 76, 0.5), (5, 81, 1.5), (6.5, 78, 0.5), (7, 74, 1)]:
        M(brass(m + key, d * BEAT + 0.05, g), t0 + b * BEAT, 0.1)

# 1 city -------------------------------------------------------------
a, b = S[0]
M(swell(1.0, 0.25), a); M(cym(0.25), a + 1.0)
prog = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]
t = a + 0.2; i = 0
while t < tDive - 0.4:
    ch = prog[i % 4]; chord(ch, t, 2 * BEAT + 0.3, 0.42)
    M(brass(ch[0] - 12, 2 * BEAT, 0.45), t)
    for k in range(8): M(pizz([ch[0], ch[2], ch[1] + 12, ch[3]][k % 4] + 12, 0.15), t + k * BEAT / 4, 0.4 * (-1) ** k)
    t += 2 * BEAT; i += 1
theme(a + 1.0)
drums(a + 1.0, tDive - 0.5, 'pop', 0.7)
M(riser(1.0, 0.35), tDive - 1.0); M(taiko(1.0, 50), tDive); M(cym(0.3), tDive)
for m in (38, 45, 50, 53): M(strings(m, b - tDive + 0.6, 0.55), tDive)
for k in range(int((b - tDive) / BEAT) + 1): M(kick(0.5), tDive + 0.3 + k * BEAT); M(kick(0.3), tDive + 0.3 + k * BEAT + 0.18)

# 2 village / storm / time-lapse ------------------------------------------
a, b = S[1]
M(cym(0.15), a)
for (ch, d0) in [([43, 55, 59, 62], 0), ([48, 55, 60, 64], 4), ([43, 55, 59, 62], 8)]:
    tt = a + d0 * BEAT
    if tt < storm0: chord(ch, tt, min(4 * BEAT, storm0 - tt) + 0.3, 0.3)
for k in range(int((storm0 - a) / (BEAT / 2))):     # harp arpeggios
    M(pluck([67, 71, 74, 79, 74, 71][k % 6], 1.0, 0.2, 0.6), a + k * BEAT / 2, 0.35)
for bb_, m, d in [(0, 79, 1), (1, 83, 0.5), (1.5, 86, 0.5), (2, 83, 1), (3, 81, 0.5), (3.5, 79, 0.5), (4, 76, 1.5), (5.5, 74, 0.5), (6, 79, 2)]:
    if a + bb_ * BEAT < storm0: M(flute(m, d * BEAT + 0.05, 0.3), a + 0.1 + bb_ * BEAT, -0.2)
M(shaker(storm0 - a, 0.5), a, 0.4)
chord([40, 47, 52, 55, 59], storm0, lapse0 - storm0 + 0.4, 0.42, trem=0.6)
for k in range(12): M(timp(0.12 + 0.05 * k, 41), storm0 + k * 0.1)
M(timp(0.9, 41), storm0 + 1.25); M(cym(0.3), storm0 + 1.25)
for m in (40, 52): M(brass(m, 1.5, 0.5), storm0 + 1.25)
tt = lapse0; k = 0                                   # time-lapse: ticking pizzicato that speeds up and climbs
while tt < b - 0.1:
    M(pizz([64, 67, 71, 76, 72, 76, 79, 84][k % 8], 0.25), tt, 0.3 * (-1) ** k); M(hat(0.15), tt, 0.4)
    tt += max(0.09, 0.24 - 0.012 * k); k += 1
chord([48, 55, 60, 64, 67], lapse0, b - lapse0 + 0.3, 0.32)

# 3 Pompeii -------------------------------------------------------------
a, b = S[2]
M(cym(0.2), a)
for bb_, m, d in [(0, 70, 0.33), (0.33, 70, 0.33), (0.66, 70, 0.34), (1, 77, 1), (2, 74, 0.5), (2.5, 77, 0.5), (3, 82, 1.5), (4.5, 81, 0.5), (5, 79, 0.5), (5.5, 77, 0.5), (6, 82, 1.5)]:
    if a + bb_ * BEAT < e0 - 0.1: M(brass(m, d * BEAT + 0.04, 0.5), a + 0.15 + bb_ * BEAT, -0.1)
chord([46, 53, 58, 62], a, e0 - a, 0.35); M(brass(34, e0 - a, 0.45), a)
drums(a + 0.15, e0 - 0.1, 'march', 0.65)
M(timp(1.2, 37), e0); M(taiko(1.2, 45), e0); M(cym(0.45), e0)
for m in (26, 33, 38, 41): M(brass(m, tRuin - e0, 0.55, a=0.02), e0)
for m in (62, 65, 69): M(choir(m, tRuin - e0 + 0.3, 0.45), e0 + 0.2, 0.2)
chord([74, 77, 81], e0 + 0.2, tRuin - e0, 0.25, trem=0.8)
drums(e0 + 0.3, tRuin - 0.1, 'taiko', 0.75)
chord([50, 57, 62, 64, 69], tRuin, b - tRuin + 0.4, 0.3)
M(glock(81, 0.15), tRuin + 0.1); M(glock(86, 0.12), tRuin + 0.4)

# 4 cities on cities -----------------------------------------------------
a, b = S[3]
steps = [a] + gt + [b]
for si in range(4):
    t0, t1 = steps[si], steps[si + 1]; up = [0, 2, 3, 5][si]
    pat = [57, 60, 64, 69, 64, 60, 62, 65][:]
    k = 0; tt = t0
    while tt < t1 - 0.02:
        M(marimba(pat[k % 8] + up + 12 * (k % 16 >= 8), 0.3), tt, 0.3 * (-1) ** k); tt += BEAT / 4; k += 1
    chord([45 + up, 52 + up, 57 + up, 60 + up], t0, t1 - t0 + 0.2, 0.28)
    M(pizz(33 + up, 0.5), t0); M(pizz(33 + up, 0.4), t0 + BEAT)
for i, g_ in enumerate(gt): M(taiko(0.6, 70), g_); M(glock(81 + [0, 3, 5][i], 0.2), g_ + 0.45)
drums(a + 0.2, b, 'soft', 0.6)

# 5 desert ------------------------------------------------------------------
a, b = S[4]
M(cym(0.2), a)
for m in (38, 45, 50): M(strings(m, b - a + 0.4, 0.45), a)
mel = [(0, 62, 0.5), (0.5, 63, 0.5), (1, 66, 0.5), (1.5, 67, 0.5), (2, 69, 1), (3, 70, 0.5), (3.5, 69, 0.5), (4, 67, 0.5), (4.5, 66, 0.5), (5, 63, 1), (6, 62, 0.5), (6.5, 66, 0.5), (7, 69, 0.5), (7.5, 74, 1.5), (9, 73, 0.5), (9.5, 70, 0.5), (10, 69, 2)]
for bb_, m, d in mel:
    tt = a + 0.1 + bb_ * BEAT
    if tt < b: M(pluck(m, d * BEAT + 0.4, 0.4, 0.8, 0.993), tt, -0.15); M(pluck(m + 12, d * BEAT + 0.3, 0.1, 0.9, 0.99), tt + 0.01, 0.2)
drums(a + 0.1, b, 'doumbek', 0.8)
M(shaker(b - l['s5a']['t1'], 0.35), l['s5a']['t1'], -0.3)

# 6 tomb ----------------------------------------------------------------------
a, b = S[5]
M(swell(0.6, 0.15), a - 0.6)
for m in (26, 38, 45): M(strings(m, b - a + 0.4, 0.5), a)
hij = [62, 63, 66, 67, 69, 70, 72, 74]
for k in range(int((b - a) / (BEAT / 2))): M(pluck(hij[[0, 2, 4, 7, 5, 4, 2, 1][k % 8]], 1.2, 0.18, 0.5), a + k * BEAT / 2, 0.3 * (-1) ** k)
for bb_, m, d in [(1, 69, 1.5), (2.5, 70, 0.5), (3, 69, 1), (4, 67, 1), (5, 66, 1.5), (6.5, 63, 0.5), (7, 62, 2), (9, 74, 1.5), (10.5, 72, 0.5), (11, 70, 2)]:
    tt = a + bb_ * BEAT
    if tt < b - 0.2: M(flute(m, d * BEAT + 0.1, 0.26, breath=0.6), tt, -0.25)
drums(a + 0.2, b, 'soft', 0.8)
for k in range(5): M(glock([86, 89, 93, 91, 86][k], 0.1), a + 0.6 + k * 1.3, 0.4)

# 7 dig ------------------------------------------------------------------------
a, b = S[6]
M(cym(0.15), a)
cp = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [41, 53, 57, 60]]
t = a; i = 0
while t < b - 0.1:
    ch = cp[i % 4]; chord(ch, t, 2 * BEAT + 0.3, 0.36); M(brass(ch[0] - 12, 2 * BEAT, 0.3), t)
    for k in range(8): M(pizz(ch[k % 4] + 12, 0.12), t + k * BEAT / 4, 0.3 * (-1) ** k)
    t += 2 * BEAT; i += 1
lb = l['s7b']; per = (lb['t1'] - lb['t0'] - 0.4) / 5
for k in range(5): M(glock([72, 76, 79, 84, 88][k], 0.25), lb['t0'] + 0.2 + per * k, 0.2 * (k - 2))
drums(a + 0.2, b, 'pop', 0.45)

# 8 finale ---------------------------------------------------------------------
a, b = S[7]
M(swell(0.8, 0.3), a - 0.8); M(cym(0.35), a)
t = a; i = 0
while t < tEnd - 0.1:
    ch = prog[i % 4]; chord(ch, t, 2 * BEAT + 0.3, 0.45); M(brass(ch[0] - 12, 2 * BEAT, 0.45), t)
    for k in range(8): M(pizz([ch[0], ch[2], ch[1] + 12, ch[3]][k % 4] + 12, 0.15), t + k * BEAT / 4, 0.4 * (-1) ** k)
    t += 2 * BEAT; i += 1
theme(a + 0.1, 0, 0.6)
drums(a, tEnd - 0.05, 'pop', 0.8)
for m in (38, 50, 57, 62, 66, 69, 74): M(strings(m, DUR - tEnd + 0.4, 0.55), tEnd - 0.05)
M(brass(50, DUR - tEnd, 0.7), tEnd); M(brass(57, DUR - tEnd, 0.5), tEnd); M(brass(62, DUR - tEnd, 0.5), tEnd)
M(timp(1.0, 49), tEnd); M(cym(0.5), tEnd); M(kick(1.0), tEnd)
for j, m in enumerate([74, 78, 81, 86, 90]): M(glock(m, 0.2), tEnd + 0.08 + j * 0.1, -0.3 + j * 0.15)

# ------------------------------------------------------------------ scene effects
def S_(sig, t, pan=0.0, g=1.0): put(sfx, sig, t, pan, g)
def bed(fn, a, b, g, fade=0.3): n = int((b - a) * SR); S_(fn(n) * env(n, fade, fade), a, 0, g)
def whoosh(t0, d=0.5, g=0.5, up=True):
    n = int(d * SR); x = nz(n); u = np.linspace(0, 1, n); out = np.zeros(n)
    for k in range(0, n, 2400): f = 300 + 2600 * (u[k] if up else 1 - u[k]); out[k:k + 2400] = bp(x[k:k + 2400], f * 0.7, f * 1.3)
    S_(out * np.sin(np.pi * u) ** 2 * 3, t0, 0, g)
def thud(t0, g=0.5, f=60): n = int(0.6 * SR); t = np.arange(n) / SR; S_(np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + lp(nz(n), 400) * np.exp(-t * 25), t0, 0, g)
def rumble(n): return lp(nz(n), 90) * 4 + lp(nz(n), 300) * 0.8
def wind_(n): return bp(nz(n), 300, 1400) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 0.7))
def rain_(n): return hp(nz(n), 2500) * 0.8 + bp(nz(n), 600, 2000) * 0.3
def river_(n): return bp(nz(n), 200, 900) * (0.8 + 0.2 * np.sin(np.arange(n) / SR * 2.3))
def city_(n): return lp(nz(n), 500) * 1.5 + bp(nz(n), 900, 1800) * 0.2
def fire_(n):
    s = lp(nz(n), 600) * 0.6
    for i in rng.integers(0, n - 400, int(n / SR * 14)): s[i:i + 300] += hp(nz(300), 2000) * rng.random() * 3
    return s
def honk(t0, g=0.2, f=400): n = int(0.3 * SR); t = np.arange(n) / SR; S_(np.sign(np.sin(2 * np.pi * f * t)) * 0.3 * env(n, 0.01, 0.05) + np.sign(np.sin(2 * np.pi * f * 1.26 * t)) * 0.3 * env(n, 0.01, 0.05), t0, 0.5, g)
def birdcall(t0, g=0.08):
    n = int(0.18 * SR); t = np.arange(n) / SR; f = 3200 + 1400 * np.sin(np.pi * t / 0.18); S_(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.18), t0, 0.4, g)
def brush(t0, d=0.45, g=0.12): n = int(d * SR); S_(bp(nz(n), 2500, 7000) * np.sin(np.pi * np.linspace(0, 1, n)), t0, rng.uniform(-0.5, 0.5), g)

s1, s2, s3, s4, s5, s6, s7, s8 = SC
bed(wind_, 0, tDive, 0.10); bed(city_, 0, tDive, 0.14); honk(2.2, 0.06); honk(3.9, 0.05, 330)
whoosh(tDive - 0.4, 0.7, 0.55, up=False); thud(tDive, 0.5, 45); bed(rumble, tDive, s1[1] + 0.3, 0.05)
bed(river_, s2[0], s2[1], 0.10); bed(wind_, s2[0], s2[1], 0.05)
for k in range(4): birdcall(s2[0] + 0.4 + k * 0.7)
bed(rain_, storm0, lapse0 + 0.6, 0.22)
thud(storm0 + 0.4, 0.5, 38); n_ = int(2 * SR); S_(rumble(n_) * env(n_, 0.05, 1.5), storm0 + 0.4, 0, 0.12)
bed(city_, s3[0], l['s3b']['t0'], 0.06)
thud(e0, 0.9, 32); n_ = int(3.5 * SR); S_(rumble(n_) * env(n_, 0.05, 2), e0, 0, 0.2)
bed(lambda n: hp(nz(n), 3000) * 0.4 + rumble(n) * 0.3, e0 + 0.6, tRuin, 0.08)
whoosh(tRuin - 0.3, 0.5, 0.35)
for g_ in gt: thud(g_ + 0.1, 0.3, 70); whoosh(g_, 0.5, 0.18)
bed(wind_, s5[0], s5[1], 0.08); bed(lambda n: hp(nz(n), 1800) * (0.5 + 0.5 * np.sin(np.arange(n) / SR * 1.3)), l['s5a']['t1'] - 0.2, s5[1], 0.14)
bed(fire_, s6[0], s6[1], 0.10)
bed(wind_, s7[0], s7[1], 0.05)
for k in range(int((s7[1] - s7[0]) / 0.55)): brush(s7[0] + 0.3 + k * 0.55)
bed(city_, s8[0], s8[1], 0.12); honk(s8[0] + 0.8, 0.05)
for k in range(4): thud(l['s8b']['t0'] + 0.15 + k * 0.5, 0.18, 50)
for a_, b_ in SC[1:]: whoosh(a_ - 0.3, 0.45, 0.25)

# ------------------------------------------------------------------ dialogue + ducking + master
dia, sr = sf.read('dialogue.wav'); assert sr == SR
if dia.ndim == 1: dia = np.stack([dia, dia], 1)
dia = np.pad(dia, ((0, max(0, N - len(dia))), (0, 0)))[:N]
duck = np.ones(N)
for ln in TL['lines']: duck[int((ln['t0'] - 0.1) * SR):int((ln['t1'] + 0.15) * SR)] = 0.72
k = int(0.12 * SR); duck = np.convolve(duck, np.ones(k) / k, mode='same')
mus = lp(mus, 14000); mus = mus / (np.abs(mus).max() + 1e-9)
# gentle bus compression on the score so the loud and quiet cues sit at a similar level
e = np.sqrt(np.convolve(mus.mean(1) ** 2, np.ones(4800) / 4800, 'same')) + 1e-4
mus *= np.minimum(1.0, (0.12 / e) ** 0.5)[:, None]; mus = mus / (np.abs(mus).max() + 1e-9)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
sp = np.concatenate([np.arange(int(ln['t0'] * SR), int(ln['t1'] * SR)) for ln in TL['lines']])
# v3: the score is a feature, not a bed: under speech it sits ~7 dB below the voices, between lines it is ~4 dB below them
music_lvl = 10 ** ((rms(dia[sp]) - 7.0 - rms((mus * duck[:, None])[sp])) / 20)
mix = mus * music_lvl * duck[:, None] + sfx * (0.6 + 0.4 * duck[:, None]) + dia * 1.0
fade = int(0.5 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]; mix[:int(0.15 * SR)] *= np.linspace(0, 1, int(0.15 * SR))[:, None]
mix = mix[:int(DUR * SR)]
mix = np.tanh(mix * 1.15) / 1.15                       # soft clip the odd peak instead of turning everything down
pk = np.abs(mix).max(); mix = mix / pk * 0.89 if pk > 0.89 else mix
sf.write('mix.wav', mix.astype(np.float32), SR)
print('dialogue %.1f dB | music under dialogue %.1f dB | music alone %.1f dB | peak %.2f' % (rms(dia[sp]), rms((mus * music_lvl * duck[:, None])[sp]), rms(mus * music_lvl), np.abs(mix).max()))
