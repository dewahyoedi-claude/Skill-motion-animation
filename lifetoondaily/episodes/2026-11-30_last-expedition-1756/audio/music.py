"""Synthesized adventure score for The Last Expedition – 1756 (60 s). Strings pads, horn motif, timpani,
taiko drums, plucks and bells, all generated in code (no samples). Writes music.wav (stereo, 48 kHz)."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; DUR = 60.0; N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)
def lp(x, fc): return sosfilt(butter(2, fc, fs=SR, output='sos'), x)
def hz(n): return 440 * 2 ** ((n - 69) / 12)            # MIDI note → Hz
def add(sig, start, pan=0.0, g=1.0):
    i = int(start * SR); sig = sig[:max(0, N - i)] * g
    L[i:i + len(sig)] += sig * np.sqrt((1 - pan) / 2); R[i:i + len(sig)] += sig * np.sqrt((1 + pan) / 2)
def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def strings(notes, start, dur, g=0.06, bright=1800, trem=0.0):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for note in notes:
        for det in (-0.12, 0.0, 0.11):
            f = hz(note + det) * (1 + 0.003 * np.sin(2 * np.pi * 5.2 * tt + note))
            ph = 2 * np.pi * np.cumsum(f) / SR
            s += sum(np.sin(k * ph) / k for k in range(1, 9))
    s = lp(s, bright) * env(n, min(1.2, dur / 3), min(1.0, dur / 3))
    if trem: s *= 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * trem * tt))
    add(s, start, 0.0, g / len(notes))
def horn(seq, start, g=0.12, step=0.55):
    for k, (note, d) in enumerate(seq):
        n = int(d * SR); tt = np.arange(n) / SR; f = hz(note) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tt))
        ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(j * ph) * (0.9 ** j) for j in range(1, 7))
        add(lp(s, 1400) * env(n, 0.08, 0.25), start + sum(x[1] for x in seq[:k]), -0.25, g)
def timp(start, note=38, g=0.5, roll=0):
    for r in range(max(1, roll)):
        n = int(1.6 * SR); tt = np.arange(n) / SR; f = hz(note) * (1 + 0.3 * np.exp(-tt * 30))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2) + lp(rng.standard_normal(n), 600) * np.exp(-tt * 18) * 0.4
        add(s, start + r * 0.07, 0.1, g * (0.5 if roll else 1))
def taiko(start, g=0.45):
    n = int(0.8 * SR); tt = np.arange(n) / SR; f = 70 * (1 + 0.6 * np.exp(-tt * 25))
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) + lp(rng.standard_normal(n), 300) * np.exp(-tt * 25) * 0.5, start, -0.1, g)
def pluck(note, start, g=0.08, pan=0.3):
    n = int(1.2 * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * hz(note) * tt
    add(sum(np.sin(k * ph) * np.exp(-tt * (3 + k * 2)) / k for k in range(1, 6)), start, pan, g)
def bell(note, start, g=0.06, pan=0.0):
    n = int(2.5 * SR); tt = np.arange(n) / SR; f0 = hz(note)
    add(sum(np.sin(2 * np.pi * f0 * r * tt) * np.exp(-tt * (1.2 + r)) * a for r, a in [(1, 1), (2.76, .5), (5.4, .25), (8.9, .12)]), start, pan, g)

D3, F3, A3, Bb3, C4, D4, E4, F4, G4, A4 = 50, 53, 57, 58, 60, 62, 64, 65, 67, 69
# S1 Departure 0–9.6: warm D-minor → F major, lonely horn motif
strings([D3, A3, D4, F4], 0.0, 4.9, 0.07); strings([Bb3 - 12, F3, Bb3, D4], 4.6, 5.2, 0.07)
horn([(D4, .5), (A4, .5), (F4, .4), (E4, .4), (D4, 1.2)], 1.0, 0.1); horn([(F4, .5), (C4 + 12, .6), (A4, 1.4)], 6.0, 0.09)
# S2 Storm 9.6–16.6: tremolo low strings, dissonance, timpani on lightning
strings([D3 - 12, D3, Bb3 - 12 + 12, E4 - 12], 9.6, 7.0, 0.09, 1200, trem=8)
for x in [9.62, 11.95, 14.15, 15.9]: timp(x, 38, 0.55)
for k in range(28): pluck(D3 + (0, 1, 0, 3)[k % 4], 9.6 + k * 0.25, 0.05, -0.4)
# S3 Jungle 16.6–23.6: mysterious pad + pentatonic plucks
strings([D3, A3, E4, G4], 16.6, 7.0, 0.05, 1500)
for k, n in enumerate([D4, F4, G4, A4, C4 + 12, A4, G4, F4, D4, F4, A4, G4]): pluck(n, 16.8 + k * 0.55, 0.06, 0.4 * ((-1) ** k))
bell(A4 + 12, 21.6, 0.05)
# S4 Trap 23.6–31.0: driving taiko + staccato strings, rising
for k in range(int(7.0 / 0.215)): taiko(24.0 + k * 0.215, 0.32 if k % 4 else 0.5)
for k in range(28): strings([D3 + (k // 8) * 2, A3 + (k // 8) * 2], 24.2 + k * 0.24, 0.18, 0.06, 2200)
timp(25.95, 38, 0.6); timp(30.6, 33, 0.7)
# S5 Temple 31.0–37.6: majestic swell, D major with brass
strings([D3, A3, D4, F4 + 1, A4], 31.4, 6.2, 0.09, 2600); horn([(D4, .7), (A4, .7), (D4 + 12, 1.6)], 32.6, 0.11); timp(32.55, 38, 0.45)
# S6 Door 37.6–44.2: low drone + heartbeat build → golden chord when the door opens
strings([D3 - 12, D3, A3], 37.6, 6.6, 0.07, 900)
for k in range(9): taiko(38.0 + k * (0.62 - k * 0.03), 0.28 + k * 0.03); taiko(38.18 + k * (0.62 - k * 0.03), 0.18)
strings([D4, F4 + 1, A4, D4 + 12], 42.4, 1.8, 0.08, 3200); bell(D4 + 24, 42.5, 0.08)
# S7 Discovery 44.2–51.4: shimmering high strings + celesta-like bells, wonder
strings([A3, D4, F4 + 1, A4, E4 + 12], 44.2, 7.2, 0.06, 3500, trem=6)
for k, n in enumerate([A4 + 12, F4 + 13, D4 + 12, A4, D4 + 12, F4 + 13, A4 + 12, D4 + 24]): bell(n, 44.6 + k * 0.62, 0.05, 0.3 * ((-1) ** k))
bell(D4 + 24, 49.9, 0.09)
# S8 Twist 51.4–60: dark cluster, timpani roll, hits at the eyes, stinger, low drone under the title
strings([D3 - 12, Bb3 - 12, E4 - 12 + 1], 52.6, 5.6, 0.1, 800, trem=10); timp(52.9, 38, 0.4, roll=20); timp(55.4, 33, 0.8); timp(58.0, 31, 1.0)
strings([D3 - 24, D3 - 12], 58.0, 2.0, 0.08, 500)

mix = np.stack([L, R], 1)
ir = rng.standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 3.0) * 0.06
wet = np.stack([fftconvolve(mix[:, c], ir)[:N] for c in range(2)], 1)
mix = mix * 0.8 + wet
fade = np.ones(N); fade[-int(0.8 * SR):] = np.linspace(1, 0, int(0.8 * SR)); mix *= fade[:, None]
mix /= np.max(np.abs(mix)) / 0.9
wavfile.write('music.wav', SR, (mix * 32767).astype(np.int16)); print('music.wav', DUR, 's')
