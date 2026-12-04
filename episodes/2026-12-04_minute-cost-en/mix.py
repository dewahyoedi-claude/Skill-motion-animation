"""Music bed + SFX + Kokoro voice -> mix.wav (48 kHz stereo). All synthesized, timed from timing.json."""
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
SR = 48000
T = json.load(open("timing.json")); DUR = T["total"]; S = {s["id"]: s for s in T["segs"]}
n = int(DUR * SR); rng = np.random.default_rng(7)
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005, r=0.1):
    x = tt(d); e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / r); return e
def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(len(buf), i + len(sig))
    if i >= len(buf) or j <= i: return
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    buf[i:j, 0] += sig[: j - i] * gain * l; buf[i:j, 1] += sig[: j - i] * gain * r
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def lp(x, c): return sosfilt(butter(2, c, "lowpass", fs=SR, output="sos"), x)

# ---------- music: 124 bpm, I-V-vi-IV in C, kick/clap/hat, bass, plucky chords
music = np.zeros((n, 2)); bpm = 124; beat = 60 / bpm
kick = np.sin(2 * np.pi * np.cumsum(np.linspace(140, 45, int(0.25 * SR))) / SR) * env(0.25, 0.001, 0.09)
clap = bp(rng.standard_normal(int(0.2 * SR)), 900, 3500) * env(0.2, 0.001, 0.05)
hat = bp(rng.standard_normal(int(0.06 * SR)), 6000, 12000) * env(0.06, 0.001, 0.015)
prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(freq, d=0.35):
    x = tt(d); s = sum(np.sign(np.sin(2 * np.pi * freq * k * x)) / k for k in (1, 2)) * 0.5 + np.sin(2 * np.pi * freq * x)
    return lp(s, 2600) * env(d, 0.004, 0.12)
def bass(freq, d):
    x = tt(d); return lp(np.sign(np.sin(2 * np.pi * freq * x)) * 0.6 + np.sin(2 * np.pi * freq * x), 500) * np.minimum(1, x / 0.01) * np.exp(-x / 0.4)
nb = int(DUR / beat) + 1
intro_quiet = S["s2n"]["t0"] - 0.3  # drums enter on first card
for b in range(nb):
    t = b * beat; bar = b // 4; ch = prog[bar % 4]
    full = t >= intro_quiet
    if full or b % 2 == 0: add(music, kick, t, 0.9 if full else 0.5)
    if full and b % 2 == 1: add(music, clap, t, 0.35)
    for h in (0, 0.5): add(music, hat, t + h * beat, 0.16 if full else 0.08, 0.3)
    add(music, bass(mtof(ch[0] - 24), beat * 0.9), t + 0.5 * beat * (b % 2), 0.32)
    for k, m in enumerate(ch):
        if b % 2 == 0 or full: add(music, pluck(mtof(m + 12)), t + (0.75 * beat if b % 2 else 0), 0.07, -0.4 + 0.4 * k)
music *= 0.55

# ---------- sfx
sfx = np.zeros((n, 2))
def whoosh(d=0.45):
    x = tt(d); s = rng.standard_normal(len(x)); out = np.zeros_like(s)
    for k, c in enumerate(np.linspace(600, 4000, 8)):
        seg = slice(k * len(x) // 8, (k + 1) * len(x) // 8); out[seg] = bp(s, c * 0.6, c * 1.4)[seg]
    return out * np.sin(np.pi * x / d) ** 2
def tick(): return np.sin(2 * np.pi * 1800 * tt(0.03)) * env(0.03, 0.001, 0.008)
def ding(f0=1320):
    x = tt(1.0); return (np.sin(2 * np.pi * f0 * x) + 0.5 * np.sin(2 * np.pi * f0 * 2.01 * x)) * env(1.0, 0.002, 0.25)
def pop():
    x = tt(0.12); return np.sin(2 * np.pi * np.cumsum(np.linspace(300, 900, len(x))) / SR) * env(0.12, 0.001, 0.03)
def boing():
    x = tt(0.5); return np.sin(2 * np.pi * np.cumsum(220 + 120 * np.sin(2 * np.pi * 9 * x) * np.exp(-x * 4)) / SR) * env(0.5, 0.003, 0.18)
def boom():
    x = tt(1.4); return (np.sin(2 * np.pi * np.cumsum(np.linspace(90, 30, len(x))) / SR) + 0.4 * lp(rng.standard_normal(len(x)), 300)) * env(1.4, 0.002, 0.45)
def cheer():
    x = tt(2.2); s = bp(rng.standard_normal(len(x)), 500, 3000) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * x) ** 2)
    return s * np.minimum(1, x / 0.15) * np.exp(-x / 1.1)
def riser(d=1.0):
    x = tt(d); return np.sin(2 * np.pi * np.cumsum(np.linspace(200, 1400, len(x))) / SR) * (x / d) ** 2 * 0.6
def clink():
    x = tt(0.35); return sum(np.sin(2 * np.pi * f0 * x) * a for f0, a in ((2490, 1), (3720, .6), (5210, .4))) * env(0.35, 0.001, 0.06)
def clocktick(hi=True):
    x = tt(0.05); return bp(rng.standard_normal(len(x)), 2500 if hi else 1200, 5000 if hi else 2400) * env(0.05, 0.0005, 0.012)
def beep(f0=1800):
    x = tt(0.09); return np.sign(np.sin(2 * np.pi * f0 * x)) * 0.4 * env(0.09, 0.002, 0.05)
def clunk():
    x = tt(0.5); return (lp(rng.standard_normal(len(x)), 600) + np.sin(2 * np.pi * 90 * x)) * env(0.5, 0.001, 0.1)
sc = {}
for sg in T["segs"]:
    sc.setdefault(sg["sc"], sg["t0"] - 0.3)
sc[8] = DUR
groups = {3: (["NPL","EGY","IND","BGD","IDN"], [1.6,.55,.55,.55]), 4: (["PHL","VNM","CHN","MYS","THA","KOR","JPN"], [.5,.5,.5,.5,.55,1.6]),
          5: (["FRA","DEU","CAN","GBR","AUS","USA"], [1.3]*5), 6: (["SGP","CHE"], [2.0])}
cards = []
for g, (ids, slots) in groups.items():
    t = sc[g]
    for k, c in enumerate(ids):
        cards.append((c, t, g)); t += slots[k] if k < len(slots) else 0
# hook: ticking clock + coins
for k in range(int(sc[2] * 2)):
    add(sfx, clocktick(k % 2 == 0), k * 0.5, 0.5); add(sfx, clink(), k * 0.5 + 0.12, 0.18, 0.4 * (k % 2 * 2 - 1))
for tp in (0.3, 0.9, 1.5): add(sfx, pop(), tp, 0.4)
j1 = S["s1j"]["t0"]; add(sfx, whoosh(0.5), j1 - 0.7, 0.4); add(sfx, boing(), j1 - 0.2, 0.35)
# scene 2
add(sfx, whoosh(), sc[2] - 0.1, 0.5)
for k in range(20): add(sfx, pop(), sc[2] + 2.0 + k * 0.12, 0.2, (k % 2) - 0.5)
add(sfx, pop(), sc[2] + 2.0, 0.4)
for tp in (1.0, 3.2, 3.5, 5.0): add(sfx, beep(1500 + 200 * (tp > 4)), sc[2] + tp, 0.3)
add(sfx, ding(1568), sc[2] + 5.05, 0.3)
# cards
for i, (c, t0, g) in enumerate(cards):
    big = g == 6
    add(sfx, whoosh(0.35 if not big else 0.5), t0 - 0.08, 0.35 if not big else 0.55, -0.5 if i % 2 else 0.5)
    ce = t0 + (1.25 if big else 0.7)
    for k in range(4 if not big else 10): add(sfx, clink(), t0 + 0.15 + k * (0.12 if not big else 0.1), 0.14)
    add(sfx, ding(1046 + 25 * i), ce, 0.28)
    if big: add(sfx, boom(), ce, 0.45 if c == "SGP" else 0.7)
add(sfx, riser(1.2), sc[6] - 1.1, 0.25); add(sfx, cheer(), cards[-1][1] + 1.3, 0.3)
for c, d in (("NPL", 0.5), ("IDN", 0.6), ("JPN", 0.5), ("USA", 0.6), ("CHE", 1.6)):
    tc = [x for x in cards if x[0] == c][0][1]; add(sfx, pop(), tc + d, 0.4)
# scene 7
add(sfx, whoosh(), sc[7] - 0.1, 0.5)
for k in range(20): add(sfx, pop(), sc[7] + 0.2 + k * 0.04, 0.12)
stop = S["s7n"]["t0"] + S["s7n"]["dur"] - 0.3
for k in range(int((stop - sc[7]) * 2)): add(sfx, clocktick(k % 2 == 0), sc[7] + k * 0.5, 0.25)
add(sfx, clunk(), stop, 0.5); add(sfx, pop(), stop + 0.05, 0.3)
endc = S["s7j"]["t0"] + S["s7j"]["dur"] + 0.15
add(sfx, pop(), S["s7j"]["t0"] + 1.0, 0.4); add(sfx, riser(0.5), endc - 0.3, 0.2); add(sfx, ding(1568), endc + 0.2, 0.35); add(sfx, cheer(), endc + 0.15, 0.35)

# ---------- voice + ducking
v, vsr = sf.read("voice.wav", dtype="float64"); v = resample_poly(v, SR, vsr)[:n]; v = np.pad(v, (0, n - len(v)))
ve = np.convolve(np.abs(v), np.ones(int(0.12 * SR)) / int(0.12 * SR), "same"); duck = 1 - 0.6 * np.clip(ve / 0.04, 0, 1)
music *= duck[:, None]
mix = music + sfx * 0.9 + np.stack([v, v], 1) * 1.5
fade = np.ones(n); fo = int(0.8 * SR); fade[-fo:] = np.linspace(1, 0, fo); mix *= fade[:, None]
mix /= max(1e-9, np.abs(mix).max()) / 0.95
sf.write("mix.wav", mix.astype(np.float32), SR)
print("wrote mix.wav", DUR)
