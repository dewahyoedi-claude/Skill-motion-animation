"""Score + sound design + narration mix for "The Last Dragon" (Komodo dragons), 48 kHz stereo.
The score is an original 96 bpm nature-adventure piece in D Dorian / D minor (D E F G A B C): a marimba ostinato, warm strings and
horns, a wooden-flute melody, taiko and timpani, harp and celesta, written note by note as MIDI (mido) and played by sampled
instruments (MuseScore General soundfont via fluidsynth; FluidR3 fallback):
  1 hook       a taiko hit on "dragons", a heroic horn motif on "Indonesia"
  2 map        the marimba groove and strings; a bell ping for each of the five islands
  3 largest    a heavy low-brass motif with timpani; dragon footsteps; a rising run for "3 metres"
  4 tongue     a hushed pizzicato pulse; tongue-flick hisses
  5 ambush     a taiko burst and string stabs; a mystery colour for the germ myth, a dark chord on "venom"; a comic tuba for the meal
  6 nest       harp and celesta wonder; a playful marimba as the baby climbs
  7 fossils    wide ancient strings and choir over a time whoosh; a deep boom on "last giant lizard"
  8 rangers    a warm hopeful horn theme, a swell on "UNESCO", the button
No religious audio. All effects are synthesized; the music ducks under the narration.
    python3 mix.py  ->  mix.wav   (also writes score.mid / score.wav)
"""
import json, re, os, subprocess, numpy as np, soundfile as sf, mido
from scipy.signal import butter, sosfilt

SR = 48000
SF2 = next(p for p in ('/usr/share/sounds/sf3/MuseScore_General_Full.sf3', '/usr/share/sounds/sf2/FluidR3_GM.sf2') if os.path.exists(p))
TL = json.loads(re.search(r'window\.TL\s*=\s*(\{.*?\});', open('timeline.js').read(), re.S).group(1))
TL['subs'] = json.loads(re.search(r'window\.TL\.subs\s*=\s*(\[.*?\]);\s*\n', open('timeline.js').read(), re.S).group(1))
DUR = TL['duration']; N = int(DUR * SR) + SR
SC = TL['scenes']; LN = {l['id']: l for l in TL['lines']}
rng = np.random.default_rng(17)
BEAT = 60 / 96; E = BEAT / 2; BAR = 4 * BEAT

def wordT(lid, w, n=1):   # same as shots.js (nth occurrence)
    l = LN[lid]; k = 0
    for c in TL['subs']:
        if l['t0'] - 0.01 <= c['t0'] < l['t1']:
            for ln in c['lines']:
                for x in ln:
                    if re.sub(r'[^a-z0-9]', '', x[0].lower()).startswith(w):
                        k += 1
                        if k == n: return x[2]
    return l['t0']


s1, s2, s3, s4, s5, s6, s7, s8 = SC
tDr = wordT('s1a', 'dragons'); tIndo = wordT('s1a', 'indonesia')
tFive = wordT('s2a', 'five'); tIsl = [wordT('s2a', 'komodo', 2), wordT('s2a', 'rinca'), wordT('s2a', 'flores'), wordT('s2a', 'gili'), wordT('s2a', 'nusa')]
t3 = wordT('s3a', '3'); tHv = wordT('s3a', 'heavy')
tTo = wordT('s4a', 'tongue'); tKm = wordT('s4a', 'kilometres')
tAm = wordT('s5a', 'ambush'); tBuf = wordT('s5a', 'buffalo'); tGerm = wordT('s5a', 'people'); tVen = wordT('s5a', 'venom'); t80 = wordT('s5b', '80')
tHatch = wordT('s6a', 'hatch'); tTree = wordT('s6b', 'trees'); tClimb = LN['s6b']['t0'] + 0.9
tAus = wordT('s7a', 'australia'); tLast = wordT('s7a', 'last')
t3k = wordT('s8a', '3000'); tRg = wordT('s8a', 'rangers'); tUn = wordT('s8a', 'unesco'); tFol = wordT('s8b', 'follow'); tEnd = LN['s8b']['t1'] + 0.15

# ------------------------------------------------------------------ score (events in seconds)
EV = []
def note(t, ch, m, d, v=80):
    if t < 0 or m is None: return
    EV.append((t, 'on', ch, int(m), int(max(1, min(127, v))))); EV.append((t + max(0.03, d), 'off', ch, int(m), 0))
def chord(t, ch, ms, d, v=60):
    for m in ms: note(t, ch, m, d, v + rng.integers(-3, 3))
def drum(t, m, v=90): note(t, 9, m, 0.1, v + rng.integers(-4, 4))
def melody(t0, ch, seq, v=82, legato=0.92):
    t = t0
    for m, b in seq:
        if m is not None:
            for mm in (m if isinstance(m, tuple) else (m,)): note(t, ch, mm, b * BEAT * legato, v + rng.integers(-4, 4))
        t += b * BEAT
    return t
def grid(t0, t1, step):
    k = int(np.ceil(t0 / step - 1e-6))
    while k * step < t1 - 0.02: yield k * step, k; k += 1
q = lambda t: np.ceil(t / BEAT - 1e-6) * BEAT
#       strings marimba flute taiko  horn  tuba  harp  brass(trb) timp  bass   pizz  choir  celesta glock  cello
PROG = {0: 48, 1: 12, 2: 73, 3: 116, 4: 60, 5: 58, 6: 46, 7: 57, 8: 47, 11: 32, 10: 45, 12: 52, 13: 8, 14: 9, 15: 42}
PAN = {0: 54, 1: 44, 2: 78, 3: 60, 4: 70, 5: 64, 6: 36, 7: 60, 8: 64, 9: 64, 10: 84, 11: 64, 12: 64, 13: 90, 14: 92, 15: 44}
VOL = {0: 82, 1: 96, 2: 90, 3: 104, 4: 92, 5: 92, 6: 92, 7: 88, 8: 100, 9: 90, 10: 88, 11: 100, 12: 72, 13: 86, 14: 86, 15: 88}

# D Dorian: i - VII - IV - i  (Dm  C  G  Dm), and a darker i - VI - VII - i
Dm, C_, G_, Bb, Am, F_ = (50, 57, 62, 65), (48, 55, 60, 64), (43, 55, 59, 62), (46, 53, 58, 62), (45, 52, 57, 60), (41, 53, 57, 60)
ROOT = {Dm: 38, C_: 36, G_: 31, Bb: 34, Am: 33, F_: 29}
MAIN = [Dm, C_, G_, Dm]; DARK = [Dm, Bb, C_, Dm]; HOPE = [F_, C_, Dm, Bb]
chordAt = lambda t, prog=MAIN: prog[int(t // (4 * BEAT)) % len(prog)]
def marimba(t0, t1, v=66, prog=MAIN):   # a running ostinato: root - fifth - octave - tenth
    for t, k in grid(t0, t1, E):
        c = chordAt(t, prog); r = ROOT[c] + 24; ofs = [0, 7, 12, 7, 15 if c in (Dm, Am) else 16, 12, 7, 12][k % 8]
        note(t, 1, r + ofs, E * 0.8, v - (10 if k % 2 else 0))
def drums(t0, t1, lvl=1.0):
    for t, k in grid(t0, t1, E):
        b = k % 8
        if b in (0, 3, 6): note(t, 3, 45 if b == 0 else 50, 0.25, 90 * lvl)
        if b in (2, 6): drum(t, 39, 40 * lvl)   # handclap texture, soft
        drum(t, 70, 26 * lvl)   # shaker
def bass(t0, t1, prog=MAIN, v=82):
    for t, k in grid(t0, t1, BEAT):
        r = ROOT[chordAt(t, prog)]; note(t, 11, r + (7 if k % 4 == 3 else 0), BEAT * 0.8, v + (8 if k % 4 == 0 else 0))
def pad(t0, t1, prog=MAIN, v=42, ch=0):
    for t, k in grid(t0, t1, 4 * BEAT): chord(t, ch, chordAt(t, prog), min(4 * BEAT, t1 - t) * 0.98, v)
def boom(t, v=110): note(t, 8, 38, 2.5, v); note(t, 3, 40, 1.5, v); chord(t, 7, (26, 38), 1.6, v - 20)
def ping(t, m=86, v=84): note(t, 14, m, 0.4, v); note(t + 0.07, 14, m + 7, 0.6, v - 10)
HERO = [(62, 1), (69, 1.5), (67, 0.5), (65, 0.5), (67, 0.5), (69, 2), (72, 1), (69, 1), (74, 2)]
FLUTE = [(74, 1), (72, 0.5), (69, 0.5), (67, 1), (69, 1), (65, 1.5), (64, 0.5), (62, 2),
         (69, 1), (71, 0.5), (72, 0.5), (74, 1), (76, 1), (74, 1.5), (72, 0.5), (69, 2)]

# 1 hook: low strings and a taiko on "dragons", the heroic horn motif on "Indonesia"
pad(0.2, s2[0], [Dm], v=36); note(0.2, 15, 38, 3.0, 70)
boom(tDr - 0.05, 104)
melody(q(tIndo) - BEAT, 4, HERO[:5], 86); chord(q(tIndo) - BEAT, 7, (38, 45, 50), 2 * BEAT, 72)
for t, k in grid(tDr + 0.3, s2[0] - 0.1, E): note(t, 1, [62, 69, 74, 69][k % 4], E * 0.7, 48)
# 2 map: the groove, one bell per island
ta = q(s2[0]); marimba(ta, s3[0] - 0.1, 64); drums(ta, s3[0] - 0.1, 0.7); bass(ta, s3[0] - 0.1); pad(ta, s3[0] - 0.1, v=34)
melody(ta + 2 * BEAT, 2, FLUTE[:8], 74)
ping(tFive, 81, 80)
for k, t_ in enumerate(tIsl): ping(t_, [79, 81, 84, 86, 88][k], 78)
# 3 largest: heavy brass and timpani, a rising run on "3 metres"
tb = q(s3[0]); pad(tb, s4[0], DARK, v=44); bass(tb, s4[0], DARK, 88)
for t, k in grid(tb, s4[0] - 0.1, 2 * BEAT): note(t, 8, 38 if k % 2 == 0 else 33, 0.6, 92); note(t, 3, 45, 0.3, 80)
melody(tb + BEAT, 5, [(38, 1.5), (41, 0.5), (45, 2), (43, 1), (41, 1), (38, 2)], 92); melody(tb + BEAT, 7, [(50, 1.5), (53, 0.5), (57, 2), (55, 1), (53, 1), (50, 2)], 78)
for i in range(10): note(t3 - 0.1 + i * 0.05, 14, [62, 64, 65, 67, 69, 71, 72, 74, 76, 77][i], 0.3, 58 + 3 * i)
ping(tHv, 74, 76)
# 4 tongue: hushed pizzicato and celesta
tc = q(s4[0])
for t, k in grid(tc, s5[0] - 0.1, E): note(t, 10, [50, 57, 62, 57][k % 4] + (0 if k // 8 % 2 == 0 else -2), E * 0.6, 66)
chord(tc, 0, (38, 45, 50, 57), s5[0] - tc, 40)
melody(tc + 2 * BEAT, 13, [(81, 0.5), (79, 0.5), (77, 1), (None, 1), (81, 0.5), (84, 0.5), (86, 2)], 64)
# 5 ambush: taiko burst and stabs; mystery on the myth, dark on venom; comic tuba on the meal
td = q(s5[0]); pad(td, tAm, [Dm], v=36)
for t, k in grid(td, tAm - 0.1, BEAT): note(t, 10, 50, BEAT * 0.4, 70 + 4 * k)
boom(tAm - 0.05, 120)
for t, k in grid(tAm, tGerm - 0.2, E):
    if k % 8 in (0, 3, 6): note(t, 3, 45, 0.25, 100); 
    if k % 4 == 0: chord(t, 7, (38, 45, 50), E * 1.2, 92)
    if k % 2 == 0: note(t, 0, [62, 62, 65, 67][k // 2 % 4], E * 0.9, 76)
boom(tBuf, 100)
tg_ = q(tGerm); chord(tg_, 0, (38, 44, 50, 53), tVen - tg_, 46); melody(tg_, 13, [(77, 0.5), (80, 0.5), (74, 1), (77, 0.5), (80, 0.5), (83, 2)], 60)
chord(tVen - 0.05, 7, (37, 44, 49), 1.6, 96); chord(tVen - 0.05, 0, (49, 52, 56, 61), 2.4, 66); note(tVen - 0.05, 8, 37, 1.5, 96)
tm = q(LN['s5b']['t0'])
melody(tm, 5, [(38, 0.5), (45, 0.5), (41, 0.5), (45, 0.5), (38, 0.5), (45, 0.5), (50, 1)], 92); chord(tm, 0, Dm, s6[0] - tm, 44)
ping(t80, 86, 84); for_ = [note(t80 + i * 0.06, 14, 74 + [0, 3, 7, 12][i], 0.4, 70) for i in range(4)]
# 6 nest: harp and celesta wonder; a playful marimba as the baby climbs
te = q(s6[0]); pad(te, s7[0], HOPE, v=40)
for i in range(int((tClimb - te) / E)): note(te + i * E, 6, [62, 65, 69, 72, 74, 72, 69, 65][i % 8] + (0 if i // 8 % 2 == 0 else -2), E * 2, 56)
melody(te + BEAT, 13, [(81, 1), (77, 1), (79, 1), (76, 1), (77, 2)], 60)
ping(tHatch, 84, 76)
tf = q(tClimb); marimba(tf, s7[0] - 0.1, 62, HOPE); drums(tf, s7[0] - 0.1, 0.5)
for i in range(12): note(tf + i * 0.16, 14, 62 + [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19][i], 0.3, 56 + 2 * i)
# 7 fossils: wide ancient strings and choir; a deep boom on "last giant lizard"
tg7 = q(s7[0]); chord(tg7, 0, (26, 38, 45, 50, 53), tLast - tg7, 56); chord(tg7, 12, (50, 57, 62), tLast - tg7, 50); note(tg7, 8, 38, 2, 80)
melody(tg7 + BEAT, 2, [(62, 2), (65, 1), (64, 1), (62, 2), (57, 2), (60, 2), (62, 4)], 70)
ping(tAus, 74, 74)
boom(tLast - 0.05, 112); chord(tLast, 4, (50, 57, 62, 65), 2.2, 80); chord(tLast, 12, (50, 57, 62, 65), 2.4, 62)
# 8 rangers: a warm, hopeful horn theme; a swell on UNESCO; the button
th = q(s8[0]); pad(th, tEnd, HOPE, v=46); bass(th, tEnd - 0.2, HOPE, 76); marimba(th, tEnd - 0.2, 52, HOPE); drums(th, tEnd - 0.2, 0.55)
melody(th + BEAT, 4, [(65, 1), (69, 1), (72, 2), (74, 1), (72, 1), (69, 2), (67, 1), (69, 1), (65, 2)], 82)
chord(tUn - 0.05, 0, (53, 57, 60, 65, 69), 2.0, 72); chord(tUn - 0.05, 6, (65, 69, 72, 77), 1.6, 70); ping(t3k, 81, 76)
tF = q(tEnd)
chord(tF - 2 * BEAT, 0, C_, 2 * BEAT * 0.95, 62); note(tF - 2 * BEAT, 11, 36, 2 * BEAT, 90)
chord(tF, 0, (38, 50, 57, 62, 65, 69, 74), DUR - tF, 72); note(tF, 11, 38, 1.5, 96); note(tF, 3, 45, 0.6, 100); note(tF, 8, 38, 1.5, 96)
chord(tF, 4, (62, 69, 74), 1.6, 84); melody(tF + 2 * E, 1, [(86, 0.5), (81, 0.5), (77, 0.5), (74, 1.5)], 74)

# ------------------------------------------------------------------ write MIDI (120 bpm, 960 ticks = 1 s) and render
mid = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mid.tracks.append(tr)
tr.append(mido.MetaMessage('set_tempo', tempo=500000, time=0))
for ch, p in PROG.items():
    tr.append(mido.Message('program_change', channel=ch, program=p, time=0))
for ch in range(16):
    for c, v in ((7, VOL.get(ch, 90)), (10, PAN.get(ch, 64)), (91, 50 if ch in (9, 11) else 72), (93, 24), (11, 127)): tr.append(mido.Message('control_change', channel=ch, control=c, value=v, time=0))
EV = [e for e in EV if not (e[1] == 'on' and e[4] <= 1)]
EV.sort(key=lambda e: (e[0], 0 if e[1] == 'off' else 1))
last = 0
for t, kind, ch, a, b in EV:
    tick = int(round(t * 960)); dt = max(0, tick - last); last = max(last, tick)
    if kind == 'on': tr.append(mido.Message('note_on', channel=ch, note=a, velocity=b, time=dt))
    elif kind == 'off': tr.append(mido.Message('note_off', channel=ch, note=a, velocity=0, time=dt))
    else: tr.append(mido.Message('control_change', channel=ch, control=a, value=max(0, min(127, b)), time=dt))
mid.save('score.mid')
subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.45', '-r', str(SR), '-R', '1', '-C', '1', '-o', 'synth.reverb.room-size=0.55', '-o', 'synth.reverb.width=0.9',
                '-F', 'score.wav', SF2, 'score.mid'], check=True)
mus, sr = sf.read('score.wav'); assert sr == SR
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]

# ------------------------------------------------------------------ sound design
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, fc, o=2): return sosfilt(butter(o, fc, btype='low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, btype='high', fs=SR, output='sos'), x)
def nz(n): return rng.standard_normal(n)
def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] = np.linspace(1, 0, nr)
    return e
sfx = np.zeros((N, 2))
def S_(sig, t, pan=0.0, g=1.0):
    i = int(t * SR); sig = sig[:max(0, N - i)]
    sfx[i:i + len(sig), 0] += sig * g * np.sqrt(0.5 * (1 - pan)); sfx[i:i + len(sig), 1] += sig * g * np.sqrt(0.5 * (1 + pan))
def bed(fn, a, b, g, fade=0.3): n = int((b - a) * SR); S_(fn(n) * env(n, fade, fade), a, 0, g)
def whoosh(t0, d=0.5, g=0.5, up=True):
    n = int(d * SR); x = nz(n); u = np.linspace(0, 1, n); out = np.zeros(n)
    for k in range(0, n, 2400): f = 300 + 2600 * (u[k] if up else 1 - u[k]); out[k:k + 2400] = bp(x[k:k + 2400], f * 0.7, f * 1.3)
    S_(out * np.sin(np.pi * u) ** 2 * 3, t0, 0, g)


def rumble_(n):
    t = np.arange(n) / SR; return lp(nz(n), 90, 4) * 3.0 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t))
def blast(t0, g=0.9):
    n = int(3.2 * SR); t = np.arange(n) / SR
    x = lp(nz(n), 160, 4) * 5 * np.exp(-t * 1.4) + bp(nz(n), 200, 2500) * np.exp(-t * 6) * 1.2 + np.sin(2 * np.pi * np.cumsum(55 - 20 * t / 3.2) / SR) * np.exp(-t * 1.2)
    S_(x * env(n, 0.005, 0.8), t0, 0, g)
def crackle_(n):
    out = np.zeros(n); idx = rng.integers(0, n, int(n / SR * 40))
    for i in idx: k = min(600, n - i); out[i:i + k] += nz(k) * np.exp(-np.arange(k) / 80)
    return hp(out, 900) * 0.6
def thunder(t0, g=0.35):
    n = int(1.4 * SR); t = np.arange(n) / SR; S_((bp(nz(n), 1500, 6000) * np.exp(-t * 18) * 1.5 + lp(nz(n), 200) * 2 * np.exp(-t * 2.5)), t0, rng.uniform(-0.4, 0.4), g)
def rain_(n): return (bp(nz(n), 1800, 9000) * 0.7 + lp(nz(n), 600) * 0.3)
def wind_(n):
    t = np.arange(n) / SR; return bp(nz(n), 250, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t + 1) ** 2)
def lap_(n):   # small waves on the lakeshore
    t = np.arange(n) / SR; return lp(nz(n), 700) * (0.4 + 0.6 * np.maximum(0, np.sin(2 * np.pi * 0.35 * t)) ** 3)
def birds_(n):
    out = np.zeros(n)
    for _ in range(int(n / SR * 2)):
        i = rng.integers(0, max(1, n - 6000)); tt = np.arange(5000) / SR; f = rng.uniform(2500, 4500)
        out[i:i + 5000] += np.sin(2 * np.pi * (f + 800 * np.sin(2 * np.pi * 14 * tt)) * tt) * np.sin(np.pi * tt / tt[-1]) * 0.5
    return out
def murmur_(n):
    t = np.arange(n) / SR; return bp(nz(n), 300, 1500) * (0.5 + 0.5 * np.abs(np.sin(t * 3.1) * np.sin(t * 1.7 + 1))) * 0.6
def pop(t0, g=0.2):
    n = int(0.12 * SR); t = np.arange(n) / SR; S_(np.sin(2 * np.pi * np.cumsum(300 + 900 * t / 0.12) / SR) * np.exp(-t * 30), t0, 0, g)
def shutter(t0, g=0.12):   # a camera click for each real photo
    n = int(0.09 * SR); t = np.arange(n) / SR; S_(hp(nz(n), 2000) * (np.exp(-t * 120) + 0.6 * np.exp(-np.maximum(0, t - 0.05) * 160) * (t > 0.05)), t0, 0.2, g)

def insects_(n):   # dry-season cicadas and crickets
    t = np.arange(n) / SR; return bp(nz(n), 4200, 7500) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t) ** 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t) ** 2) * 0.5
def waves_(n):
    t = np.arange(n) / SR; return lp(nz(n), 900) * (0.35 + 0.65 * np.maximum(0, np.sin(2 * np.pi * 0.12 * t)) ** 2)
def step(t0, g=0.25):   # a heavy, clawed footfall
    n = int(0.25 * SR); tt = np.arange(n) / SR
    x = lp(nz(n), 180, 4) * 4 * np.exp(-tt * 22) + bp(nz(n), 2500, 7000) * np.exp(-tt * 60) * 0.5
    S_(x, t0, rng.uniform(-0.3, 0.3), g)
def hiss(t0, g=0.08):   # a tongue flick
    n = int(0.18 * SR); tt = np.arange(n) / SR; S_(bp(nz(n), 3000, 9000) * np.sin(np.pi * tt / tt[-1]) ** 2, t0, 0.2, g)
def gallop(t0, t1, g=0.15):
    for t, k in grid(t0, t1, 0.11):
        if k % 4 != 3: step(t, g)
def growl(t0, d=1.0, g=0.3):   # a low throaty hiss-growl for the lunge
    n = int(d * SR); tt = np.arange(n) / SR; x = bp(nz(n), 120, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * tt)) + bp(nz(n), 2000, 6000) * 0.3
    S_(x * env(n, 0.05, 0.4), t0, 0, g)

# savanna and lookout: wind, insects, birds; the forest: birds; the ranger post: waves and insects
bed(wind_, 0.3, s2[0], 0.03); bed(birds_, 0.3, s2[0], 0.012); bed(waves_, 0.3, s2[0], 0.02)
bed(wind_, s3[0], s6[0], 0.025); bed(insects_, s3[0], s6[0], 0.012); bed(birds_, s3[0], s6[0], 0.01)
bed(birds_, s6[0], s7[0], 0.02); bed(insects_, s6[0], s7[0], 0.008)
bed(waves_, s8[0], DUR, 0.03); bed(insects_, s8[0], DUR, 0.01); bed(wind_, s8[0], DUR, 0.015)
# dragon footsteps while walking (scene 1, 3, 8)
for a_, b_, sp in ((tDr - 0.5, s1[1], 0.55), (s3[0], LN['s3a']['t0'] + 0.6, 0.5), (s8[0], s8[1] - 1.0, 0.7)):
    for t, k in grid(a_, b_, sp): step(t, 0.12)
# tongue flicks (scene 4), the ambush
for t, k in grid(s4[0] + 0.3, s5[0], 0.9): hiss(t + 0.05 * rng.random(), 0.07)
hiss(tTo, 0.12)
growl(tAm - 0.1, 1.0, 0.3); gallop(tAm + 0.15, tAm + 2.2, 0.12)
# photos, pings, whooshes
for t_ in (0.05, tFive - 0.1, s3[0] + 0.1, s4[0] + 0.1, s5[0] + 0.1, LN['s6b']['t0'] - 0.1, tRg - 0.1): shutter(t_, 0.12)
for a_, b_ in SC[1:]: whoosh(a_ - 0.3, 0.45, 0.22)
whoosh(s7[0] + 1.0, 1.2, 0.18, up=False)

# ------------------------------------------------------------------ mix
dia, sr = sf.read('dialogue.wav'); assert sr == SR
if dia.ndim == 1: dia = np.stack([dia, dia], 1)
dia = np.pad(dia, ((0, max(0, N - len(dia))), (0, 0)))[:N]
duck = np.ones(N)
for ln in TL['lines']: duck[int((ln['t0'] - 0.1) * SR):int((ln['t1'] + 0.15) * SR)] = 0.68
k = int(0.12 * SR); duck = np.convolve(duck, np.ones(k) / k, mode='same')
mus = mus / (np.abs(mus).max() + 1e-9)
e = np.sqrt(np.convolve(mus.mean(1) ** 2, np.ones(4800) / 4800, 'same')) + 1e-4
mus *= np.minimum(1.0, (0.12 / e) ** 0.35)[:, None]; mus = mus / (np.abs(mus).max() + 1e-9)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
sp = np.concatenate([np.arange(int(ln['t0'] * SR), int(ln['t1'] * SR)) for ln in TL['lines']])
music_lvl = 10 ** ((rms(dia[sp]) - 8.0 - rms((mus * duck[:, None])[sp])) / 20)
mix = mus * music_lvl * duck[:, None] + sfx * (0.65 + 0.35 * duck[:, None]) + dia * 1.0
fade = int(0.5 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]; mix[:int(0.03 * SR)] *= np.linspace(0, 1, int(0.03 * SR))[:, None]
mix = mix[:int(DUR * SR)]
mix = np.tanh(mix * 1.15) / 1.15
pk = np.abs(mix).max(); mix = mix / pk * 0.89 if pk > 0.89 else mix
sf.write('mix.wav', mix.astype(np.float32), SR)
print('soundfont', os.path.basename(SF2))
print('dialogue %.1f dB | music under dialogue %.1f dB | music alone %.1f dB | sfx %.1f dB | peak %.2f' % (rms(dia[sp]), rms((mus * music_lvl * duck[:, None])[sp]), rms(mus * music_lvl), rms(sfx), np.abs(mix).max()))
print('end %.2f' % tEnd)
