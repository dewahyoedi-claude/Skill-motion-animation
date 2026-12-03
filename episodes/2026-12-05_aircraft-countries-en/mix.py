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
intro_quiet = S["IDN"]["t0"] - 0.3  # drums enter on first card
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
def engine(d):
    x = tt(d); f0 = 70 + 8 * np.sin(2 * np.pi * 0.7 * x)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * 0.5 + 0.3 * rng.standard_normal(len(x))
    return lp(s, 400) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.4)
def jetroar(d=2.6):
    x = tt(d); s = bp(rng.standard_normal(len(x)), 300, 5000) + 0.5 * lp(rng.standard_normal(len(x)), 200)
    return s * np.sin(np.pi * x / d) ** 2
def stamp():
    x = tt(0.4); return (lp(rng.standard_normal(len(x)), 800) + np.sin(2 * np.pi * 70 * x)) * env(0.4, 0.001, 0.08)
def sadtrom():
    out = []
    for k, f0 in enumerate((392, 370, 349, 330)):
        x = tt(0.35 if k < 3 else 0.9); out.append(lp(np.sign(np.sin(2 * np.pi * f0 * x * (1 + 0.01 * np.sin(2 * np.pi * 6 * x)))), 1200) * np.minimum(1, x / 0.02) * np.exp(-x / 0.6))
    return np.concatenate(out)
order = ["IDN", "IND", "JPN", "RUS", "CHN", "CAN", "BRA", "USA", "EUR"]
cs = dict(IDN=1.3, IND=1.0, JPN=0.2, RUS=0.6, CHN=0.9, CAN=1.2, BRA=1.1, USA=1.4, EUR=2.6)
counted = {"IDN", "IND", "CHN", "BRA", "USA", "EUR"}
newlv = {"IDN", "RUS", "CAN", "USA"}
for i, c in enumerate(order):
    t0 = S[c]["t0"] - 0.3
    add(sfx, whoosh(), t0 - 0.1, 0.5, -0.5 if i % 2 else 0.5)
    add(sfx, jetroar(1.6), t0 + 0.05, 0.18, 0.3)
    if c in newlv: add(sfx, riser(0.5), t0, 0.18); add(sfx, ding(1568), t0 + 0.35, 0.25)
    st = S[c]["t0"] + cs[c]; cd = 0.9
    if c in counted:
        for k in range(18): add(sfx, tick(), st + cd * (1 - (1 - k / 18) ** 0.5), 0.22)
        add(sfx, ding(1046 + 30 * i), st + cd, 0.32)
    else: add(sfx, pop(), st, 0.4)
    if c in ("USA", "EUR"): add(sfx, boom(), st + cd, 0.4 if c == "USA" else 0.6)
# flags popping
for c, ts in (("IDN", [3.9, 4.6, 5.6, 6.1, 6.6]), ("IND", [5.6, 6.2, 6.9, 7.3])):
    for tp in ts: add(sfx, pop(), S[c]["t0"] - 0.3 + tp, 0.35)
add(sfx, engine(5.0), S["IND"]["t0"], 0.12)
for c, d in (("IDN", 7.1), ("IND", 8.0), ("JPN", 2.0), ("RUS", 1.4), ("CHN", 2.6), ("BRA", 2.6), ("USA", 2.2), ("EUR", 3.6)): add(sfx, boing() if c in ("JPN",) else pop(), S[c]["t0"] - 0.3 + d, 0.4)
add(sfx, stamp(), S["JPN"]["t0"] - 0.3 + 1.6, 0.7); add(sfx, sadtrom(), S["JPN"]["t0"] - 0.3 + 1.7, 0.18)
add(sfx, cheer(), S["EUR"]["t0"] + 2.6 + 0.9, 0.4)
# hook
add(sfx, jetroar(2.8), 0.0, 0.5)
for tp in (0.4, 1.0, 1.6): add(sfx, pop(), tp, 0.4)
for k in range(9): add(sfx, pop(), 2.4 + k * 0.07, 0.15)
add(sfx, boing(), 2.7, 0.4); add(sfx, riser(0.6), 3.0, 0.2); add(sfx, ding(1568), 3.55, 0.3)
ot = S["outro"]["t0"] - 0.3
add(sfx, whoosh(), ot - 0.1, 0.5); add(sfx, pop(), ot + 0.4, 0.4); add(sfx, pop(), ot + 1.2, 0.45); add(sfx, cheer(), ot + 1.2, 0.2)

# ---------- voice + ducking
v, vsr = sf.read("voice.wav", dtype="float64"); v = resample_poly(v, SR, vsr)[:n]; v = np.pad(v, (0, n - len(v)))
ve = np.convolve(np.abs(v), np.ones(int(0.12 * SR)) / int(0.12 * SR), "same"); duck = 1 - 0.6 * np.clip(ve / 0.04, 0, 1)
music *= duck[:, None]
mix = music + sfx * 0.9 + np.stack([v, v], 1) * 1.5
fade = np.ones(n); fo = int(0.8 * SR); fade[-fo:] = np.linspace(1, 0, fo); mix *= fade[:, None]
mix /= max(1e-9, np.abs(mix).max()) / 0.95
sf.write("mix.wav", mix.astype(np.float32), SR)
print("wrote mix.wav", DUR)
