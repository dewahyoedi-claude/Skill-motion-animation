#!/usr/bin/env python3
"""Military race: Jake's commentary (Kokoro am_puck, free/offline), timeline data and audio mix. 0 credits.
    python3 build_mil.py   -> data_tl.js, audio/mix.wav"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, 'audio'); os.makedirs(A + '/vo', exist_ok=True)
SR, FPS, DUR = 44100, 30, 120.0
VOICE, SPEED = 'am_puck', 1.08
# (start time, line, expression while speaking)
LINES = [
    (0.6, "Hey guys, Jake here! Which country had the strongest military since eighteen eighty? Let's watch the jets!", 'happy'),
    (7.5, "In eighteen eighty, Qing China and the Russian Empire lead, with huge armies.", 'curious'),
    (15.5, "By nineteen hundred, the British Empire takes number one!", 'happy'),
    (19.5, "Russia, France and Germany are right behind. Watch those jets climb!", 'happy'),
    (26.5, "World War One! Germany, France and Britain go all in.", 'surprised'),
    (31.0, "Germany's jet reaches the top in nineteen eighteen... then drops hard after the war.", 'surprised'),
    (40.0, "In the nineteen thirties, the Soviet Union builds a giant Red Army.", 'curious'),
    (44.5, "Japan invades China, and tension rises everywhere.", 'curious'),
    (48.5, "World War Two... and look at America! By the end of the war, the USA hits about forty percent!", 'surprised'),
    (55.5, "Germany, the Soviet Union and Britain throw everything into the fight.", 'surprised'),
    (60.5, "Then the war ends, and most armies shrink fast.", 'curious'),
    (64.0, "Now the Cold War. The USA and the Soviet Union, neck and neck for decades.", 'determined'),
    (69.5, "Korea, then Vietnam. Armies in Asia grow fast.", 'curious'),
    (75.0, "China and India build some of the biggest armies on Earth.", 'happy'),
    (82.0, "Nineteen ninety one. The Soviet Union collapses, and Russia dives!", 'surprised'),
    (86.5, "Germany reunites, and Europe's armies get smaller.", 'curious'),
    (91.0, "Meanwhile, China keeps climbing back up.", 'curious'),
    (94.5, "India climbs into the top five.", 'happy'),
    (99.5, "And North Korea? Its huge army pushes it into the top three!", 'surprised'),
    (103.5, "Russia is still hanging on in the top five.", 'curious'),
    (107.0, "In twenty twenty two: USA, China, North Korea, India and Russia.", 'happy'),
    (114.0, "Which one surprised you? Tell me in the comments!", 'laugh'),
]
CAPS = {  # on-screen spelling, keyed by spoken text start
    'Hey guys': "Hey guys, Jake here! Which country had the strongest military since 1880? Let's watch the jets!",
    'In eighteen eighty': "In 1880, Qing China and the Russian Empire lead, with huge armies.",
    'By nineteen hundred': "By 1900, the British Empire takes #1!",
    'In the nineteen thirties': "In the 1930s, the Soviet Union builds a giant Red Army.",
    'World War Two': "World War Two… and look at America! By the end of the war, the USA hits about 40%!",
    'Nineteen ninety one': "1991. The Soviet Union collapses, and Russia dives!",
    'In twenty twenty two': "In 2022: USA, China, North Korea, India and Russia.",
}
def tts(i, text):
    import hashlib; out = f'{A}/vo/{hashlib.md5((VOICE + str(SPEED) + text).encode()).hexdigest()[:10]}.wav'
    if not os.path.exists(out):
        subprocess.run(['python3', os.path.join(HERE, '..', '..', 'voice_lab', 'kokoro_say.py'), text, out, '--voice', VOICE, '--speed', str(SPEED)], check=True, capture_output=True)
    sr, x = wavfile.read(out); x = x.astype(np.float64)
    if x.dtype != np.float64 or np.abs(x).max() > 2: x = x / 32768
    if sr != SR:
        n = int(len(x) * SR / sr); x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)
    return x
N = int(DUR * SR); vo = np.zeros(N); env = np.zeros(int(DUR * FPS) + 1); caps = []
t_free = 0.0
for i, (at, text, expr) in enumerate(LINES):
    x = tts(i, text); at = max(at, t_free + .25); d = len(x) / SR
    j = int(at * SR); vo[j:j + len(x)] += x[:N - j]; t_free = at + d
    for k in range(int(d * FPS)):
        seg = x[int(k / FPS * SR): int((k + 1) / FPS * SR)]
        if len(seg): env[int(at * FPS) + k] = float(np.sqrt(np.mean(seg ** 2)))
    # captions: split into chunks of ~7 words spread over the line
    cap = next((v for k, v in CAPS.items() if text.startswith(k)), text)
    cap = cap.replace("nineteen eighteen", "1918")
    words = cap.split(); n = max(1, round(len(words) / 7)); per = len(words) / n
    for c in range(n):
        ws = words[round(c * per): round((c + 1) * per)]
        caps.append({'t0': round(at + d * c / n, 2), 't1': round(at + d * (c + 1) / n + .2, 2), 'txt': ' '.join(ws), 'expr': expr})
    print(f'line {i}: {at:6.1f}s - {at + d:6.1f}s')
env = np.round(np.minimum(1, env / (env.max() * .55)), 2)
json.dump({'DUR': DUR, 'ENV': env.tolist(), 'CAPS': caps}, open(os.path.join(HERE, 'data_tl.json'), 'w'))
open(os.path.join(HERE, 'data_tl.js'), 'w').write('window.TL = ' + json.dumps({'DUR': DUR, 'ENV': env.tolist(), 'CAPS': caps}) + ';\n')

# ------------------------------------------------------------ jet engine bed + whooshes + music (synthesized)
rng = np.random.default_rng(5); tt = np.arange(N) / SR
def bp(x, lo, hi): return sosfilt(butter(4, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, fc): return sosfilt(butter(4, fc, btype='low', fs=SR, output='sos'), x)
engine = lp(rng.standard_normal(N), 600) * .5 + bp(rng.standard_normal(N), 1200, 4000) * .08
engine *= (.8 + .2 * np.sin(2 * np.pi * .13 * tt))
engine += np.sin(2 * np.pi * 62 * tt) * .05
def whoosh(at, d=.8, g=.6):
    n = int(d * SR); x = np.arange(n) / SR; w = bp(rng.standard_normal(n), 400, 5000) * np.sin(np.pi * x / d) ** 2 * g
    i = int(at * SR); engine[i:i + n] += w[:N - i]
for at in (6, 14, 22, 26, 36, 40, 48, 60, 64, 72, 80, 90, 100, 104, 110): whoosh(at)
beat = 60 / 112; mus = np.zeros(N); b = 0.0; k = 0
def kick(): n = int(.25 * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * (140 * np.exp(-x * 25) + 45) * x) * np.exp(-x / .12)
def hat(): n = int(.05 * SR); return bp(rng.standard_normal(n), 6000, 12000) * np.exp(-np.arange(n) / SR / .015) * .25
def pad(m, d):
    n = int(d * SR); x = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12)
    return (np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 1.5 * x)) * np.minimum(1, x / .3) * np.minimum(1, (d - x) / .3) * .12
prog = [45, 41, 48, 43]
while b < DUR - 1:
    i = int(b * SR)
    for s, g in ((kick(), .8), (hat(), 1.0)):
        mus[i:i + len(s)] += s[:N - i] * g
    if k % 8 == 0:
        p = pad(prog[(k // 8) % 4], beat * 8); mus[i:i + len(p)] += p[:N - i]
    b += beat; k += 1
venv = np.convolve(np.abs(vo), np.ones(int(.25 * SR)) / int(.25 * SR), mode='same'); venv = np.minimum(1, venv / (venv.max() * .25 + 1e-9))
duck = 1 - .72 * venv
fade = np.minimum(1, tt / 1.0) * np.minimum(1, (DUR - tt) / 1.5)
mix = vo / (np.abs(vo).max() + 1e-9) * .9 + (engine / (np.abs(engine).max() + 1e-9) * .16 + mus / (np.abs(mus).max() + 1e-9) * .22) * duck * fade
mix = np.stack([mix, mix], 1); mix /= max(1, np.abs(mix).max() / .95)
wavfile.write(os.path.join(A, 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('wrote audio/mix.wav')
