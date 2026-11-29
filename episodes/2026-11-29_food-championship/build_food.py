#!/usr/bin/env python3
"""World Food Championship: announcer voice (Piper, offline), timeline (data_food.js) and full audio mix. 0 credits.
    python3 build_food.py
"""
import json, os, subprocess, wave
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, 'audio'); os.makedirs(A + '/vo', exist_ok=True)
MODEL = os.path.expanduser('~/piper/en_US-ryan-high.onnx'); SR = 44100; TARGET = 120.0

def tts(key, text, speed=1.0):
    raw, out = f'{A}/vo/{key}_raw.wav', f'{A}/vo/{key}.wav'
    if not os.path.exists(out):
        subprocess.run(['python3', '-m', 'piper', '-m', MODEL, '--length-scale', str(speed), '-f', raw], input=text.encode(), check=True, capture_output=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af', 'asetrate=22050*0.94,aresample=44100,atempo=1.064,bass=g=6:f=110,'
                        'acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=6,aecho=0.8:0.55:70|140:0.28|0.16,loudnorm=I=-16', '-ac', '1', '-ar', '44100', out], check=True)
        os.remove(raw)
    sr, x = wavfile.read(out); x = x.astype(np.float64) / 32768
    return x, len(x) / SR

# ------------------------------------------------------------ fights (champion, challenger, winner, result, left value, right value)
INFO = {'pho': 'PHỞ BÒ', 'sushi': 'SUSHI', 'ramen': 'RAMEN', 'butter': 'BUTTER CHICKEN', 'birria': 'BIRRIA TACOS', 'kulcha': 'AMRITSARI KULCHA',
        'pizza': 'PIZZA NAPOLETANA', 'arroz': 'ARROZ TAPADO', 'lepinja': 'KOMPLET LEPINJA', 'rendang': 'BEEF RENDANG', 'kontosouvli': 'KONTOSOUVLI',
        'sate': 'SATE KAMBING', 'cag': 'CAĞ KEBABI', 'tajarin': 'TAJARIN AL TARTUFO', 'vori': 'VORI-VORI'}
FIGHTS = [  # kind, champ, challenger, winner, result, champ value, challenger value, vs line (spoken / caption), result line (spoken / caption)
    ('full', 'pho', 'sushi', 'sushi', 'TKO', '★4.34', '★4.35', ('From Vietnam, fuh! Versus... from Japan, sushi!', 'From Vietnam, PHỞ! vs. From Japan, SUSHI!'), ('So close! T. K. O! Sushi wins by a grain of rice!', 'So close! TKO! Sushi wins by a grain of rice!')),
    ('full', 'sushi', 'ramen', 'ramen', 'KO', '★4.35', '★4.43', ('Here comes ramen! A Japanese civil war!', 'Here comes RAMEN! A Japanese civil war!'), ('K. O! Ramen slurps the champ!', 'KO! Ramen slurps the champ!')),
    ('full', 'ramen', 'butter', 'ramen', 'KO', '★4.43', '#66', ('Butter chicken steps into the ring!', 'BUTTER CHICKEN steps into the ring!'), ('K. O! Ramen stays standing!', 'KO! Ramen stays standing!')),
    ('full', 'ramen', 'birria', 'birria', 'KO', '★4.43', '★4.49', ('From Mexico... birria tacos!', 'From Mexico… BIRRIA TACOS!'), ('Dip... dunk... K. O! New champion!', 'Dip… dunk… KO! New champion!')),
    ('full', 'birria', 'kulcha', 'birria', 'KO', '#9', '#17', ('Amritsari kulcha, from India!', 'AMRITSARI KULCHA, from India!'), ('K. O! Birria defends the belt!', 'KO! Birria defends the belt!')),
    ('full', 'birria', 'pizza', 'pizza', 'KO', '#9', '#2', ('Ohhh! It is PIZZA... NAPOLETANA!', 'Ohhh! It’s PIZZA NAPOLETANA!'), ('K. O! Pizza takes the crown!', 'KO! Pizza takes the crown!')),
    ('quick', 'pizza', 'arroz', 'pizza', 'KO', '#2', '#7', ("Peru's arroz tapado! K. O!", 'Peru’s ARROZ TAPADO! KO!'), None),
    ('quick', 'pizza', 'lepinja', 'pizza', 'KO', '#2', '#8', ("Serbia's komplet lepinya! K. O!", 'Serbia’s KOMPLET LEPINJA! KO!'), None),
    ('quick', 'pizza', 'rendang', 'pizza', 'KO', '#2', '20+', ('From Indonesia, the king of slow cooked beef... RENDANG! K. O!', 'From Indonesia, the king of slow-cooked beef… RENDANG! KO!'), None),
    ('quick', 'pizza', 'kontosouvli', 'pizza', 'TKO', '#2', '#6', ("Greece's kontosouvli! T. K. O!", 'Greece’s KONTOSOUVLI! TKO!'), None),
    ('quick', 'pizza', 'sate', 'pizza', 'TKO', '#2', '#4', ('Goat satay! T. K. O!', 'Goat satay! TKO!'), None),
    ('quick', 'pizza', 'cag', 'pizza', 'TKO', '#2', '#5', ("Turkey's jah kebab! T. K. O! Pizza is unstoppable!", 'Turkey’s CAĞ KEBABI! TKO! Pizza is unstoppable!'), None),
    ('full', 'pizza', 'tajarin', 'pizza', 'TKO', '#2', '#3', ('An Italian derby! Truffle pasta... versus pizza!', 'An Italian derby! Truffle pasta vs. pizza!'), ('T. K. O! Pizza, by a whisker!', 'TKO! Pizza, by a whisker!')),
    ('final', 'pizza', 'vori', 'vori', 'TKO', '#2', '#1', ('One... last... challenger. A little soup from Paraguay... VORI... VORI!', 'One… last… challenger. A little soup from Paraguay… VORI-VORI!'), ("I can't believe it! T. K. O! The soup takes down the pizza!", 'I can’t believe it! TKO! The soup takes down the pizza!')),
]
INTRO = ('Ladies and gentlemen! Welcome... to the WORLD... FOOD... CHAMPIONSHIP! Fifteen dishes. One belt. Winner stays in the ring! Let us... get... COOKING!',
         'Ladies and gentlemen! Welcome to the WORLD FOOD CHAMPIONSHIP! 15 dishes. 1 belt. Winner stays in the ring! Let’s… get… COOKING!')
CHAMP = ('Your undisputed world food champion... VORI VORI, from PARAGUAY! Disagree? Fight it out in the comments!',
         'Your undisputed WORLD FOOD CHAMPION… VORI-VORI, from PARAGUAY! Disagree? Fight it out in the comments! 👇')

voice, segs, caps = [], [], []
def say(key, spoken, cap, at, speed=1.0):
    x, d = tts(key, spoken, speed); voice.append((x, at)); caps.append({'t0': round(at, 2), 't1': round(at + d, 2), 'txt': cap}); return d

t = 0.0
d = say('intro', INTRO[0], INTRO[1], 0.6, 1.08); segs.append({'kind': 'intro', 't0': 0, 't1': round(max(9.0, d + 1.4), 2)}); t = segs[-1]['t1']
streak = {}
for i, (kind, c, ch, w, res, lv, rv, vs, rl) in enumerate(FIGHTS):
    s = {'kind': kind, 'n': i + 1, 'champ': c, 'chal': ch, 'winner': w, 'res': res, 'lv': lv, 'rv': rv, 't0': round(t, 2)}
    if kind == 'quick':
        dv = say(f'f{i+1}', vs[0], vs[1], t + 0.2)
        s['vs'] = round(t + 0.5, 2); s['meter'] = round(t + 0.5 + 1.1, 2); s['res_t'] = round(max(t + 1.7, t + 0.2 + dv - 0.6), 2); s['t1'] = round(max(s['res_t'] + 1.6, t + 0.2 + dv + 0.3), 2)
    else:
        vsd = 2.2 if kind == 'final' else 1.5; md = 8.0 if kind == 'final' else 3.9
        dv = say(f'f{i+1}v', vs[0], vs[1], t + 0.3, 1.1 if kind == 'final' else 1.0)
        s['vs'] = round(t + vsd, 2); s['meter'] = round(max(t + vsd + md, t + 0.3 + dv + 0.2), 2)
        dr = say(f'f{i+1}r', rl[0], rl[1], s['meter'] + 0.35)
        s['res_t'] = s['meter']; s['t1'] = round(max(s['meter'] + (4.5 if kind == 'final' else 3.4), s['meter'] + 0.35 + dr + 0.4), 2)
    streak[w] = (streak.get(w, 0) + 1) if w == c else 1
    s['streak'] = streak[w]; segs.append(s); t = s['t1']
dc = say('champ', CHAMP[0], CHAMP[1], t + 0.8, 1.05)
segs.append({'kind': 'champ', 't0': round(t, 2), 't1': round(max(TARGET, t + dc + 2.5), 2)})
DUR = segs[-1]['t1']
print('voice-driven length', round(t, 1), 's  -> total', DUR)
for k in range(len(caps) - 1): caps[k]['t1'] = min(caps[k]['t1'] + 0.3, caps[k + 1]['t0'])
open(os.path.join(HERE, 'data_food.js'), 'w').write('window.FD = ' + json.dumps({'DUR': DUR, 'SEGS': segs, 'CAPS': caps, 'NAMES': INFO}, ensure_ascii=False) + ';\n')

# ------------------------------------------------------------ sound effects + music (synthesized)
N = int(DUR * SR) + SR; rng = np.random.default_rng(3); tt = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
def bp(x, lo, hi): return sosfilt(butter(4, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, fc): return sosfilt(butter(4, fc, btype='low', fs=SR, output='sos'), x)
def add(sig, at, g=1.0, pan=0.0):
    i = int(at * SR); sig = sig[:max(0, N - i)] * g; L[i:i + len(sig)] += sig * np.sqrt((1 - pan) / 2) * 1.414; R[i:i + len(sig)] += sig * np.sqrt((1 + pan) / 2) * 1.414
def env(n, a, d): e = np.ones(n); ai = int(a * SR); e[:ai] = np.linspace(0, 1, ai) if ai else 1; e *= np.exp(-np.arange(n) / SR / d); return e
def bell():
    n = int(1.6 * SR); x = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * x) * np.exp(-x / dd) * g for f, dd, g in [(1180, .9, .5), (2950, .5, .25), (4720, .3, .12), (590, 1.2, .2)])
def punch():
    n = int(.35 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (120 * np.exp(-x * 18) + 45) * x) * np.exp(-x / .09) * .9 + bp(rng.standard_normal(n), 300, 4000) * np.exp(-x / .025) * .5
def whoosh(d=.45):
    n = int(d * SR); x = np.arange(n) / SR; w = rng.standard_normal(n); e = np.sin(np.pi * x / d) ** 2
    return bp(w, 500, 6000) * e * .5
def crowd(d, g=1.0):
    n = int(d * SR); w = rng.standard_normal(n); x = np.arange(n) / SR
    roar = bp(w, 250, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * x)) ; e = np.minimum(1, x / .3) * np.minimum(1, (d - x) / .8)
    return roar * e * .35 * g
def boom():
    n = int(.9 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (70 * np.exp(-x * 4) + 32) * x) * np.exp(-x / .35) * 1.0 + lp(rng.standard_normal(n), 400) * np.exp(-x / .1) * .4
def tick(): n = int(.03 * SR); return bp(rng.standard_normal(n), 2000, 7000) * np.exp(-np.arange(n) / SR / .006) * .6
def stamp():
    a, b2 = boom() * .7, punch() * .8; a[:len(b2)] += b2; return a

add(crowd(4, .8), 0.0); add(bell(), 0.2, .5); add(boom(), 2.0, .6)
for s in segs:
    if s['kind'] in ('full', 'final', 'quick'):
        add(whoosh(), s['t0'] + .05, .9); add(boom(), s['t0'] + .25, .55)
        m0, m1 = s['vs'], s['res_t']; k = m0
        while k < m1 - .05: add(tick(), k, .35 + .4 * (k - m0) / max(.1, m1 - m0)); k += max(.05, .16 - .1 * (k - m0) / max(.1, m1 - m0))
        add(punch(), s['res_t'] + .05, 1.0); add(punch(), s['res_t'] + .22, .7, .3); add(stamp(), s['res_t'] + .5, .8)
        add(bell(), s['res_t'] + .7, .45); add(bell(), s['res_t'] + 1.0, .45)
        add(crowd(min(2.6, s['t1'] - s['res_t']), 1.3 if s['kind'] == 'final' else .9), s['res_t'] + .4)
champ = segs[-1]; add(crowd(champ['t1'] - champ['t0'] - .5, 1.4), champ['t0'] + .1)
# music: 124 bpm kick / clap / hats + bass; drops out during the final's taste meter, fanfare chord for the champion
beat = 60 / 124; fin = [s for s in segs if s['kind'] == 'final'][0]
def kick(): n = int(.25 * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * (150 * np.exp(-x * 25) + 48) * x) * np.exp(-x / .12)
def clap(): n = int(.2 * SR); return bp(rng.standard_normal(n), 900, 5000) * np.exp(-np.arange(n) / SR / .05) * .5
def hat(): n = int(.05 * SR); return bp(rng.standard_normal(n), 6000, 12000) * np.exp(-np.arange(n) / SR / .015) * .3
mus = np.zeros(N); k = 0; b = 0.0
def madd(sig, at, g=1.0):
    i = int(at * SR); sig = sig[:max(0, N - i)] * g; mus[i:i + len(sig)] += sig
while b < DUR - 1:
    quiet = fin['vs'] - .5 < b < fin['res_t'] + .2
    if not quiet:
        madd(kick(), b, .9); madd(hat(), b + beat / 2, .8)
        if k % 2 == 1: madd(clap(), b, .8)
        root = [41, 41, 44, 39][(k // 8) % 4]; n = int(beat * .9 * SR); x = np.arange(n) / SR
        madd(np.sign(np.sin(2 * np.pi * 440 * 2 ** ((root - 69) / 12) * x)) * np.exp(-x / .18) * .18, b)
    elif k % 2 == 0: madd(kick(), b, .5)
    b += beat; k += 1
n = int(3 * SR); x = np.arange(n) / SR
fan = sum(np.sign(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * x)) * .12 for m in (60, 64, 67, 72)) * np.minimum(1, x / .05) * np.exp(-x / 1.6)
madd(fan, champ['t0'] + .2, 1.0)
mus = lp(mus, 9000)
vo = np.zeros(N)
for x_, at in voice: i = int(at * SR); vo[i:i + len(x_)] += x_[:N - i]
venv = np.convolve(np.abs(vo), np.ones(int(.25 * SR)) / int(.25 * SR), mode='same'); venv = np.minimum(1, venv / (venv.max() * .25 + 1e-9))
duck = 1 - .7 * venv
mixL = vo * .95 + (L * .55 + mus * .38) * duck; mixR = vo * .95 + (R * .55 + mus * .38) * duck
mix = np.stack([mixL, mixR], 1)[:int(DUR * SR)]; mix /= max(1, np.abs(mix).max() / .95)
wavfile.write(os.path.join(A, 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('wrote audio/mix.wav', DUR, 's,', len(caps), 'lines')
