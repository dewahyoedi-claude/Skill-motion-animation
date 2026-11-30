#!/usr/bin/env python3
"""Build timeline data (window.TL) + the full audio mix for the World Houses episode.

    python3 build_timeline.py            -> data.js, audio/mix.wav
Needs numpy, scipy, ffmpeg. Ambience comes from the rig's soundscape.py (synthesized, 0 credits).
"""
import json, os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
VO = os.path.join(HERE, 'audio', 'vo')
RIG = os.path.join(HERE, '..', '..', 'plugins', 'lifetoondaily-crew', 'skills', 'jake-and-crew', 'scripts')
SR, FPS = 48000, 30

def load(name):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(VO, name), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

# ------------------------------------------------------------ scenes (id, start, end)
SCENES = [('world', 0.0, 7.4), ('intro', 7.4, 14.2), ('rule', 14.2, 18.0), ('santorini', 18.0, 28.3),
          ('japan', 28.3, 41.2), ('djenne', 41.2, 51.0), ('amsterdam', 51.0, 61.6), ('mongolia', 61.6, 70.0),
          ('australia', 70.0, 79.6), ('sumatra', 79.6, 89.2), ('la', 89.2, 106.4), ('outro', 106.4, 114.5)]
DUR = SCENES[-1][2]

# ------------------------------------------------------------ voice clips: (file, at, speaker, text, src_from, src_to)
CLIPS = [
    ('01_jake_hook.mp3', 0.4, 'jake', "Why does every house on Earth look totally different? Here's the secret: every house is an ANSWER!", 0, None),
    ('02a_jake_intro.mp3', 7.7, 'jake', "I'm Jake!", 0, 0.68),
    ('02b_emma_intro.mp3', 8.5, 'emma', 'Emma!', 0, 0.41),
    ('02c_kwame_intro.mp3', 9.2, 'kwame', 'Kwame!', 0, 0.80),
    ('02d_budi_intro.mp3', 10.1, 'budi', 'Budi!', 0, 0.49),
    ('02a_jake_intro.mp3', 11.0, 'jake', 'The best tour guides in the world!', 1.04, 3.09),
    ('02b_emma_intro.mp3', 11.0, 'emma', None, 0.76, None),
    ('02c_kwame_intro.mp3', 11.0, 'kwame', None, 1.66, 3.51),
    ('02d_budi_intro.mp3', 11.0, 'budi', None, 0.81, 3.22),
    ('03_jake_rule.mp3', 14.4, 'jake', "Rule one: you guess first. Let's GO!", 0, None),
    ('04_emma_santorini.mp3', 18.6, 'emma', 'Santorini, Greece! Why so white? Guess! The SUN! White bounces the heat, and cliff caves stay cool.', 0, None),
    ('05_jake_japan.mp3', 28.9, 'jake', 'Brrr! Shirakawa-go, Japan! Snow here gets two metres deep, so the roofs are super steep. Whoa, it slides off! And upstairs? Silkworm farms!', 0, None),
    ('06_kwame_djenne.mp3', 41.8, 'kwame', "Djenné, Mali! What's this town made of? MUD! And every year, we plaster it again. Together!", 0, None),
    ('07a_emma_amsterdam.mp3', 51.6, 'emma', 'Amsterdam! Why do they lean?', 0, None),
    ('07b_jake_amsterdam.mp3', 54.9, 'jake', 'Tiny stairs! Furniture goes up on a rope, and the lean saves the windows!', 0, None),
    ('08_budi_mongolia.mp3', 62.2, 'budi', 'Mongolia! Can a house move? Yes! Herders fold up the ger and go.', 0, None),
    ('09_kwame_australia.mp3', 70.6, 'kwame', 'Australia! Forty-five degrees. Where do you hide? UNDERGROUND! Twenty-three degrees, all year.', 0, None),
    ('10_budi_sumatra.mp3', 80.2, 'budi', "My home, West Sumatra! What's the roof shaped like? Buffalo horns! And the house belongs to the women.", 0, None),
    ('11_jake_la.mp3', 90.0, 'jake', "But in Los Angeles County, about seventy-three thousand people have no home at all. Many sleep in tents on the sidewalk. They are human too, just like us. So let's care. Say hello, share kindness, and help them find a better life.", 0, None),
    ('12_jake_outro.mp3', 106.8, 'jake', "Because everyone deserves a home. That's today's life toon! Which house should we visit next?", 0, None),
]

ANSWER_WORD = {'04_emma_santorini.mp3': 'SUN', '05_jake_japan.mp3': 'slides', '06_kwame_djenne.mp3': 'MUD', '07b_jake_amsterdam.mp3': 'Tiny',
               '08_budi_mongolia.mp3': 'Yes', '09_kwame_australia.mp3': 'UNDERGROUND', '10_budi_sumatra.mp3': 'Buffalo', '11_jake_la.mp3': 'human'}
SILK = {}
N = int(DUR * SR)
vo = np.zeros(N, dtype=np.float64)
env = {k: np.zeros(int(DUR * FPS) + 1) for k in ('jake', 'emma', 'kwame', 'budi')}
captions, answers = [], {}

def voiced_regions(x, thr=0.02, min_gap=0.22):
    """speech regions (start, end) in seconds from a 10 ms RMS envelope"""
    hop = SR // 100; n = len(x) // hop
    rms = np.sqrt(np.array([np.mean(x[i * hop:(i + 1) * hop] ** 2) for i in range(n)]))
    on = rms > thr; regs = []; i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            regs.append([i / 100, j / 100]); i = j
        else: i += 1
    merged = []
    for r in regs:
        if merged and r[0] - merged[-1][1] < min_gap: merged[-1][1] = r[1]
        else: merged.append(r)
    return [r for r in merged if r[1] - r[0] > 0.06]

for f, at, who, text, a, b in CLIPS:
    x = load(f)
    x = x[int(a * SR): int(b * SR) if b else None]
    i = int(at * SR); vo[i:i + len(x)] += x[:N - i]
    # mouth envelope per frame
    for k in range(int(len(x) / SR * FPS)):
        seg = x[int(k / FPS * SR): int((k + 1) / FPS * SR)]
        if len(seg): env[who][int(at * FPS) + k] = max(env[who][int(at * FPS) + k], float(np.sqrt(np.mean(seg ** 2))))
    if not text: continue
    regs = voiced_regions(x, thr=0.12 * float(np.sqrt(np.mean(x ** 2))) + 0.004, min_gap=0.18)
    # phrases split at punctuation; if they match the speech regions 1:1 use them, else spread by length
    phrases = [p.split() for p in re.findall(r'[^.!?,:]+[.!?,:]*', text) if p.strip()]
    if len(phrases) != len(regs):
        tot = sum(len(' '.join(p)) for p in phrases); s0, s1 = (regs[0][0], regs[-1][1]) if regs else (0, len(x) / SR)
        acc, regs2 = 0, []
        for p in phrases:
            l = len(' '.join(p)); regs2.append([s0 + (s1 - s0) * acc / tot, s0 + (s1 - s0) * (acc + l) / tot]); acc += l
        regs = regs2
    for p, (s, e) in zip(phrases, regs):
        groups = [p[i:i + 3] for i in range(0, len(p), 3)]
        tot = sum(len(' '.join(g)) for g in groups); acc = 0
        for g in groups:
            l = len(' '.join(g))
            captions.append({'t0': round(at + s + (e - s) * acc / tot, 2), 't1': round(at + s + (e - s) * (acc + l) / tot, 2), 'txt': ' '.join(g), 'who': who})
            acc += l
    key = ANSWER_WORD.get(f)
    if key:
        for c in captions[::-1]:
            if key in c['txt']: answers[f] = c['t0']; break
for k in range(len(captions) - 1):  # hold each caption until the next one (max 0.6 s gap)
    if captions[k + 1]['t0'] - captions[k]['t1'] < 0.6: captions[k]['t1'] = captions[k + 1]['t0']

for k in env:  # normalise mouth envelopes to 0..1
    m = env[k].max() or 1; env[k] = np.round(np.minimum(1, env[k] / (m * 0.55)), 2)

data = {'DUR': DUR, 'FPS': FPS, 'SCENES': SCENES, 'CAPS': captions, 'ANS': answers,
        'ENV': {k: env[k].tolist() for k in env}}
open(os.path.join(HERE, 'data.js'), 'w').write('window.TL = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('captions', len(captions), 'answers', answers)

# ------------------------------------------------------------ ambience per scene via soundscape.py
BEDS = {'world': ['city'], 'intro': ['city'], 'rule': ['city'], 'santorini': ['beach'], 'japan': ['forest'],
        'djenne': ['market'], 'amsterdam': ['city'], 'mongolia': ['forest'], 'australia': ['room'],
        'sumatra': ['forest'], 'la': ['night', 'city'], 'outro': ['night']}
EVENTS = {'world': [('boing', 2.0)], 'intro': [('boing', 0.4), ('boing', 1.2), ('boing', 1.9), ('boing', 2.8), ('chime', 3.7)],
          'japan': [('thud', 7.6), ('whoosh', 7.0)], 'djenne': [('chime', 4.4)], 'santorini': [('chime', 4.6)],
          'amsterdam': [('pop', 6.4)], 'mongolia': [('pop', 2.0), ('pop', 3.4), ('pop', 4.8)], 'australia': [('whoosh', 4.9)],
          'sumatra': [('chime', 4.3)], 'outro': [('chime', 2.0)]}
amb = np.zeros((N, 2))
os.makedirs(os.path.join(HERE, 'audio', 'amb'), exist_ok=True)
for sid, s, e in SCENES:
    d = e - s + 0.6
    ev = [{'type': 'whoosh', 't': 0.05, 'gain': 0.8}] + [{'type': ty, 't': tt} for ty, tt in EVENTS.get(sid, [])]
    spec = {'duration': d, 'beds': BEDS[sid], 'events': ev, 'fade_in': 0.3, 'fade_out': 0.3, 'seed': hash(sid) % 100}
    if sid in ('santorini', 'djenne', 'japan'): spec['steps'] = {'period': 1.1, 'ranges': [[0.3, 2.5]], 'surface': 'hard' if sid != 'japan' else 'grass'}
    sp = os.path.join(HERE, 'audio', 'amb', sid + '.json'); out = os.path.join(HERE, 'audio', 'amb', sid + '.wav')
    json.dump(spec, open(sp, 'w'))
    subprocess.run([sys.executable, os.path.join(RIG, 'soundscape.py'), sp, out], check=True, capture_output=True)
    sr, w = wavfile.read(out); w = w.astype(np.float64) / (32768 if w.dtype == np.int16 else 1)
    if w.ndim == 1: w = np.stack([w, w], 1)
    if sr != SR: raise SystemExit('soundscape sample rate mismatch')
    i = int(s * SR); w = w[:N - i]; amb[i:i + len(w)] += w

# ------------------------------------------------------------ music: light plucked underscore (Karplus-Strong), mood shift for LA
def pluck(freq, dur, decay=0.996):
    n = int(dur * SR); p = int(SR / freq); buf = np.random.default_rng(int(freq)).uniform(-1, 1, p); out = np.zeros(n)
    for k in range(n):
        out[k] = buf[k % p]; buf[k % p] = decay * 0.5 * (buf[k % p] + buf[(k + 1) % p])
    return out
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
happy = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]          # C G Am F
soft = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]           # Am F C G (gentle)
cache = {}
mus = np.zeros(N); beat = 0.42; tt = 0.0; k = 0
while tt < DUR - 0.5:
    la = SCENES[10][1] <= tt < SCENES[10][2]
    chord = (soft if la else happy)[(k // 8) % 4]
    pattern = [0, 1, 2, 1, 0, 2, 1, 2]
    m = chord[pattern[k % 8]] + (12 if (k % 8) in (2, 6) and not la else 0)
    key = (m, la)
    if key not in cache: cache[key] = pluck(NOTE(m), 1.2, 0.995 if la else 0.993)
    s = cache[key]; i = int(tt * SR); mus[i:i + len(s)] += s[:N - i] * (0.55 if la else 0.8)
    if k % 8 == 0:  # bass
        kb = (chord[0] - 12, la)
        if kb not in cache: cache[kb] = pluck(NOTE(chord[0] - 12), 1.8, 0.997)
        s = cache[kb]; mus[i:i + len(s)] += s[:N - i] * 0.7
    tt += beat * (1.25 if la else 1.0); k += 1
mus /= (np.abs(mus).max() or 1)

# ------------------------------------------------------------ mix: duck music + ambience ~12 dB under the voice
vabs = np.abs(vo); win = int(0.25 * SR)
venv = np.convolve(vabs, np.ones(win) / win, mode='same'); venv = np.minimum(1, venv / (venv.max() * 0.25))
duck = 1 - 0.75 * venv
vo_n = vo / (np.abs(vo).max() or 1) * 0.9
mix = np.zeros((N, 2))
mix[:, 0] = vo_n + mus * 0.16 * duck + amb[:, 0] * 0.22 * duck
mix[:, 1] = vo_n + mus * 0.16 * duck + amb[:, 1] * 0.22 * duck
mix /= max(1.0, np.abs(mix).max() / 0.95)
wavfile.write(os.path.join(HERE, 'audio', 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('wrote audio/mix.wav', round(DUR, 1), 's')
