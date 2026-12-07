#!/usr/bin/env python3
"""Synthesize an ambience bed + timed sound effects for a ToonRig episode (no samples, no services).

    python3 soundscape.py spec.json out.wav

spec.json:
{
  "duration": 25,
  "beds": ["jungle"],                 # any of: jungle forest beach rain night city market room
  "steps": {"period": 1.1, "ranges": [[0, 10], [15, 24]], "surface": "leaves", "pan": 0},
  "events": [                         # t in seconds, pan -1..1, gain optional
    {"type": "sniff", "t": 2.4, "pan": 0.4, "size": "small"},   # size small|big (big adds a grunt)
    {"type": "whoosh", "t": 5.0}, {"type": "pop", "t": 7.2}, {"type": "boing", "t": 9.1},
    {"type": "thud", "t": 11.0}, {"type": "toucan", "t": 12.4}, {"type": "bird", "t": 3.0},
    {"type": "chime", "t": 20.0}, {"type": "step", "t": 1.0},
    {"type": "sizzle", "t": 11.0, "dur": 6}, {"type": "chew", "t": 13.2}
  ],
  "fade_in": 0.6, "fade_out": 1.0, "seed": 7
}
Story sound: scripts/cues.js builds this spec from a scene's window.STORY block, so the sound follows the action.
Beds added in v1.2: field, drone, tension, stadium. Effects added in v1.2: kick, punch, bounce, clap, cheer (dur), bonk, land, swish, rotor (dur).
Needs numpy + scipy (pip install numpy scipy).
"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
spec = json.load(open(sys.argv[1]))
DUR = float(spec['duration']); N = int(SR * DUR)
rng = np.random.default_rng(spec.get('seed', 7))
L = np.zeros(N); R = np.zeros(N); t = np.arange(N) / SR

def bp(x, lo, hi, o=4): return sosfilt(butter(o, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, fc, o=4): return sosfilt(butter(o, fc, btype='low', fs=SR, output='sos'), x)
def hp(x, fc, o=4): return sosfilt(butter(o, fc, btype='high', fs=SR, output='sos'), x)
def noise(n=None, seed=None): return (np.random.default_rng(seed) if seed is not None else rng).standard_normal(n or N)
def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N or i < 0: return
    sig = sig[:N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt((1 - pan) / 2); R[i:i + len(sig)] += sig * np.sqrt((1 + pan) / 2)
def stereo_bed(fn, gain):
    global L, R
    L += fn(1) * gain; R += fn(2) * gain
def chirp(f0, f1, d, harm=0.25):
    n = int(d * SR); f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + harm * np.sin(2 * ph)) * np.hanning(n)

# ------------------------------------------------------------------ beds
def wind(seed, lo=900):
    n = noise(seed=seed); mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + seed) * np.sin(2 * np.pi * 0.13 * t)
    return (lp(n, lo) * 0.5 + bp(n, 1500, 5000) * 0.08) * mod
def birds(density=1.0, lo_gain=0.04, hi_gain=0.09):
    tb = 0.4
    while tb < DUR - 0.5:
        k = rng.integers(0, 4)
        if k == 0: s = np.concatenate([np.concatenate([chirp(3200, 4200, 0.06), np.zeros(int(0.05 * SR))]) for _ in range(rng.integers(3, 6))])
        elif k == 1: s = np.concatenate([chirp(1900, 1100, 0.35, 0.1), np.zeros(int(0.08 * SR)), chirp(1700, 1000, 0.3, 0.1)])
        elif k == 2:
            n = int(0.5 * SR); tt = np.arange(n) / SR; f = 2600 + 500 * np.sin(2 * np.pi * 22 * tt)
            s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(n)
        else: s = np.concatenate([chirp(2400, 2450, 0.12, 0.1), np.zeros(int(0.06 * SR)), chirp(1800, 1820, 0.18, 0.1)])
        add(s, tb, rng.uniform(-0.9, 0.9), rng.uniform(lo_gain, hi_gain))
        tb += rng.uniform(0.7, 1.8) / density
def insects(gain=0.05):
    for k, (fc, pan, rate, ph) in enumerate([(4300, -0.6, 48, 0), (5200, 0.7, 61, 2)]):
        buzz = bp(noise(seed=10 + k), fc - 500, fc + 500, 2)
        puls = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rate * t))
        swell = np.clip(0.5 + 0.5 * np.sin(2 * np.pi * t / 9 + ph), 0, 1) ** 2
        add(buzz * puls * swell, 0, pan, gain)
def crickets(gain=0.025):
    for st in np.arange(0.3, DUR, 1.7):
        n = int(0.25 * SR); c = np.zeros(n); tt = np.arange(n) / SR
        for j in range(3):
            a = int(j * 0.07 * SR); b = a + int(0.04 * SR); c[a:b] = np.sin(2 * np.pi * 6200 * tt[a:b]) * np.hanning(b - a)
        add(c, st + rng.uniform(-0.2, 0.2), 0.3, gain)
def stream(gain=0.04):
    s = bp(noise(), 350, 2200) * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 3.1 * t + np.sin(2 * np.pi * 0.9 * t) * 2)))
    add(s, 0, -0.2, gain)
def waves(gain=0.12):
    for ch, seed in ((0, 3), (1, 4)):
        n = lp(noise(seed=seed), 1200); env = 0.25 + 0.75 * np.clip(np.sin(2 * np.pi * t / 7.5 + seed), 0, 1) ** 2
        (L if ch == 0 else R)[:] += n * env * gain
def rain(gain=0.10):
    stereo_bed(lambda s: hp(noise(seed=s), 1800) * 0.6 + bp(noise(seed=s + 9), 400, 1800) * 0.3, gain)
    for _ in range(int(DUR * 25)):
        n = int(0.01 * SR); add(hp(noise(n), 3000) * np.hanning(n), rng.uniform(0, DUR), rng.uniform(-1, 1), 0.08)
def traffic(gain=0.08):
    stereo_bed(lambda s: lp(noise(seed=s), 300) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.05 * t + s)), gain)
    for st in np.arange(1.0, DUR, 3.7):
        n = int(2.5 * SR); tt = np.arange(n) / SR
        car = lp(noise(n), 600) * np.hanning(n); add(car, st + rng.uniform(-1, 1), rng.uniform(-0.8, 0.8), gain * 2.5)
def chatter(gain=0.05):
    for _ in range(int(DUR * 3)):
        d = rng.uniform(0.3, 0.9); n = int(d * SR); tt = np.arange(n) / SR
        f = rng.uniform(140, 260) * (1 + 0.15 * np.sin(2 * np.pi * rng.uniform(3, 6) * tt))
        v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); s = bp(v, 300, 2500, 2) * np.hanning(n) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 4 * tt)))
        add(s, rng.uniform(0, DUR - d), rng.uniform(-0.9, 0.9), gain)
def room(gain=0.03): stereo_bed(lambda s: lp(noise(seed=s), 400), gain)

def drone_hum(gain=0.05):
    rotor = sum(np.sin(2 * np.pi * f0 * t + k) / (i + 1) for i, (f0, k) in enumerate([(92, 0), (184, 1), (276, 2)]))
    stereo_bed(lambda s: rotor * (0.75 + 0.25 * np.sin(2 * np.pi * 11 * t + s)) * (0.6 if s == 1 else 1.0), gain)
    stereo_bed(lambda s: lp(noise(seed=s + 21), 900) * 0.4, gain * 0.6)
def heartbeat(gain=0.22, bpm=72):
    per = 60.0 / bpm; tb = 0.2
    while tb < DUR:
        add(fx_thud() * 0.5, tb, 0.0, gain); add(fx_thud() * 0.35, tb + 0.18, 0.0, gain * 0.8); tb += per
def crowd(gain=0.05):
    stereo_bed(lambda s: bp(noise(seed=s + 40), 500, 2600, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t + s)), gain)
BEDS = {
  'field': lambda: (stereo_bed(lambda s: wind(s, 1200), 0.07), birds(0.6, 0.03, 0.06), crowd(0.015)),
  'drone': lambda: (drone_hum(0.06), stereo_bed(lambda s: wind(s, 700), 0.03)),
  'tension': lambda: (heartbeat(0.16), stereo_bed(lambda s: bp(noise(seed=s + 5), 3000, 6000) * 0.02, 1.0)),
  'stadium': lambda: (crowd(0.07), stereo_bed(lambda s: wind(s, 900), 0.03)),
  'jungle': lambda: (stereo_bed(lambda s: wind(s), 0.09), stream(0.035), insects(0.05), crickets(), birds()),
  'forest': lambda: (stereo_bed(lambda s: wind(s), 0.10), birds(0.8), crickets(0.015)),
  'beach': lambda: (waves(), stereo_bed(lambda s: wind(s, 1500), 0.05), birds(0.3, 0.02, 0.04)),
  'rain': lambda: (rain(), stereo_bed(lambda s: wind(s), 0.05)),
  'night': lambda: (crickets(0.04), insects(0.025), stereo_bed(lambda s: wind(s, 500), 0.05)),
  'city': lambda: (traffic(), chatter(0.03), birds(0.3, 0.015, 0.03)),
  'market': lambda: (chatter(0.06), traffic(0.04), room(0.02)),
  'room': lambda: room(),
}
for b in spec.get('beds', []): BEDS[b]()

# ------------------------------------------------------------------ effects
def fx_step(surface='leaves'):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    thump = np.sin(2 * np.pi * 85 * tt) * np.exp(-tt / 0.035)
    lo, hi, dec = {'leaves': (900, 5500, 0.045), 'grass': (1500, 6000, 0.03), 'hard': (2000, 7000, 0.012)}.get(surface, (900, 5500, 0.045))
    return thump * 0.6 + bp(noise(n), lo, hi, 2) * np.exp(-tt / dec) * 0.5
def fx_sniff(size):
    n = int(0.11 * SR); tt = np.arange(n) / SR
    lo, hi = (500, 3500) if size == 'big' else (1200, 6000)
    return bp(noise(n), lo, hi, 2) * np.sin(np.pi * tt / tt[-1]) ** 2
def fx_grunt():
    m = int(0.12 * SR); tm = np.arange(m) / SR
    return lp(np.sign(np.sin(2 * np.pi * 95 * tm)) + 0.4 * noise(m), 700) * np.hanning(m)
def fx_whoosh():
    n = int(0.75 * SR); x = noise(n); sw = np.linspace(0, 1, n)
    return (bp(x, 300, 1200, 2) * (1 - sw) + bp(x, 2000, 7000, 2) * sw) * np.hanning(n) ** 1.5
def fx_pop():
    n = int(0.12 * SR); tt = np.arange(n) / SR; f = np.linspace(900, 300, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.03) + bp(noise(n), 2000, 8000, 2) * np.exp(-tt / 0.01) * 0.5
def fx_boing():
    n = int(0.45 * SR); tt = np.arange(n) / SR; f = 180 + 120 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt / 0.2) + 200 * tt
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.18)
def fx_thud():
    n = int(0.3 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * 60 * tt) * np.exp(-tt / 0.08) + lp(noise(n), 400) * np.exp(-tt / 0.05) * 0.6
def fx_toucan():
    out = np.zeros(int(0.5 * SR))
    for j in range(4):
        n = int(0.09 * SR); tt = np.arange(n) / SR; saw = 2 * ((tt * 340) % 1) - 1
        s = bp(saw + 0.3 * noise(n), 300, 2400, 2) * np.hanning(n); i = int(j * 0.12 * SR); out[i:i + n] += s
    return out
def fx_chime():
    n = int(1.2 * SR); tt = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.4) / (k + 1) for k, f in enumerate([1320, 1760, 2640]))

def fx_sizzle(d=3.0):
    n = int(d * SR); tt = np.arange(n) / SR
    hiss = hp(noise(n), 3500) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 0.7 * tt)))
    crack = np.zeros(n)
    for _ in range(int(d * 40)):
        i = rng.integers(0, n - 400); crack[i:i + 400] += hp(noise(400), 2500) * np.exp(-np.arange(400) / 60)
    env = np.ones(n); f = int(0.3 * SR); env[:f] = np.linspace(0, 1, f); env[-f:] = np.linspace(1, 0, f)
    return (hiss * 0.5 + crack * 0.8) * env
def fx_chew():
    out = np.zeros(int(0.5 * SR))
    for j in range(3):
        n = int(0.07 * SR); tt = np.arange(n) / SR
        s = bp(noise(n), 300, 1800, 2) * np.sin(np.pi * tt / tt[-1]) ** 2; i = int(j * 0.16 * SR); out[i:i + n] += s
    return out
def fx_kick():
    n = int(0.35 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * 110 * tt) * np.exp(-tt / 0.06) * 0.9 + bp(noise(n), 1500, 4000, 2) * np.exp(-tt / 0.01) * 0.6
def fx_punch():
    n = int(0.25 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * 75 * tt) * np.exp(-tt / 0.05) + bp(noise(n), 800, 3500, 2) * np.exp(-tt / 0.02) * 0.7
def fx_bounce():
    n = int(0.3 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * 260 * tt) * np.exp(-tt / 0.04) * 0.6 + bp(noise(n), 2000, 6000, 2) * np.exp(-tt / 0.008) * 0.3
def fx_clap():
    out = np.zeros(int(0.35 * SR))
    for j in range(2):
        n = int(0.05 * SR); i = int(j * 0.09 * SR); out[i:i + n] += bp(noise(n), 900, 4500, 2) * np.exp(-np.arange(n) / SR / 0.012)
    return out
def fx_cheer(dur):
    n = int(dur * SR); tt = np.linspace(0, dur, n)
    env = np.clip(tt / 0.4, 0, 1) * np.exp(-np.maximum(tt - 0.6, 0) / max(dur * 0.45, 0.3))
    return bp(noise(n), 700, 3200, 2) * env * 0.9
def fx_bonk():
    n = int(0.3 * SR); tt = np.arange(n) / SR; f = 700 * np.exp(-tt * 9) + 140
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.12)
def fx_land():
    n = int(0.4 * SR); tt = np.arange(n) / SR
    return lp(noise(n), 350) * np.exp(-tt / 0.12) * 0.9 + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / 0.06) * 0.5
def fx_swish():
    n = int(0.45 * SR); x = noise(n); sw = np.linspace(0, 1, n)
    return (bp(x, 900, 2500, 2) * (1 - sw) + bp(x, 3000, 9000, 2) * sw) * np.hanning(n) ** 2

def fx_rotor(dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    rotor = sum(np.sin(2 * np.pi * f0 * tt + k) / (i + 1) for i, (f0, k) in enumerate([(92, 0), (184, 1), (276, 2)]))
    env = np.clip(tt / 0.6, 0, 1) * np.clip((dur - tt) / 0.6, 0, 1)
    return (rotor * (0.75 + 0.25 * np.sin(2 * np.pi * 11 * tt)) * 0.5 + lp(noise(n), 900) * 0.2) * env

st = spec.get('steps')
if st:
    T = st['period']
    for a, b in st['ranges']:
        k = 0
        while True:
            ts = T / 4 + k * T / 2; k += 1
            if ts < a: continue
            if ts > b or ts > DUR - 0.3: break
            add(fx_step(st.get('surface', 'leaves')), ts, st.get('pan', 0), 0.22 + rng.uniform(-0.04, 0.04))
GAIN = {'rotor': 0.5, 'kick': 0.6, 'punch': 0.5, 'bounce': 0.35, 'clap': 0.3, 'cheer': 0.35, 'bonk': 0.35, 'land': 0.4, 'swish': 0.35, 'step': 0.22, 'sniff': 0.25, 'whoosh': 0.5, 'pop': 0.35, 'boing': 0.3, 'thud': 0.45, 'toucan': 0.35, 'bird': 0.08, 'chime': 0.25, 'sizzle': 0.12, 'chew': 0.3}
for e in spec.get('events', []):
    ty, at, pan = e['type'], e['t'], e.get('pan', 0.0); g = e.get('gain', GAIN.get(ty, 0.3))
    if ty == 'step': add(fx_step(e.get('surface', 'leaves')), at, pan, g)
    elif ty == 'sniff':
        add(fx_sniff(e.get('size', 'small')), at, pan, g * (1.2 if e.get('size') == 'big' else 1))
        if e.get('size') == 'big' and rng.random() < 0.4: add(fx_grunt(), at + 0.05, pan, 0.12)
    elif ty == 'whoosh': add(fx_whoosh(), at - 0.38, pan, g)
    elif ty == 'pop': add(fx_pop(), at, pan, g)
    elif ty == 'boing': add(fx_boing(), at, pan, g)
    elif ty == 'thud': add(fx_thud(), at, pan, g)
    elif ty == 'toucan': add(fx_toucan(), at, pan, g)
    elif ty == 'bird': add(chirp(1900, 1100, 0.35, 0.1), at, pan, g)
    elif ty == 'chime': add(fx_chime(), at, pan, g)

    elif ty == 'sizzle': add(fx_sizzle(float(e.get('dur', 3.0))), at, pan, g)
    elif ty == 'chew': add(fx_chew(), at, pan, g)
    elif ty == 'kick': add(fx_kick(), at, pan, g)
    elif ty == 'punch': add(fx_punch(), at, pan, g)
    elif ty == 'bounce': add(fx_bounce(), at, pan, g)
    elif ty == 'clap': add(fx_clap(), at, pan, g)
    elif ty == 'cheer': add(fx_cheer(float(e.get('dur', 2.5))), at, pan, g)
    elif ty == 'bonk': add(fx_bonk(), at, pan, g)
    elif ty == 'land': add(fx_land(), at, pan, g)
    elif ty == 'swish': add(fx_swish(), at, pan, g)
    elif ty == 'rotor': add(fx_rotor(float(e.get('dur', 2.0))), at, pan, g)
# ------------------------------------------------------------------ master
fade = np.ones(N)
fi = int(spec.get('fade_in', 0.6) * SR); fo = int(spec.get('fade_out', 1.0) * SR)
if fi: fade[:fi] = np.linspace(0, 1, fi)
if fo: fade[-fo:] = np.linspace(1, 0, fo)
mix = np.stack([L * fade, R * fade], 1)
mix = hp(mix.T, 35).T
peak = np.max(np.abs(mix)) or 1.0
mix = mix / peak * 0.89
wavfile.write(sys.argv[2], SR, (mix * 32767).astype(np.int16))
print('wrote', sys.argv[2], f'({DUR:.1f}s)')
