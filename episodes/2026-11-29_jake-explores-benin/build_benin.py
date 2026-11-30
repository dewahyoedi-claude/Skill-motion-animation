#!/usr/bin/env python3
"""Jake explores Benin: interactive narration (Kokoro am_puck, free/offline), timeline (data_benin.js) and audio mix. 0 credits.
Each scene is a list of (spoken text, caption, pause after in s, guess?) — a guess pause shows a 🤔 GUESS! countdown."""
import hashlib, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, 'audio'); os.makedirs(A + '/vo', exist_ok=True)
SR, FPS, VOICE, SPEED = 44100, 30, 'am_puck', 1.05
RIG = os.path.join(HERE, '..', '..', 'plugins', 'lifetoondaily-crew', 'skills', 'jake-and-crew', 'scripts')
SCENES = [
  ('cotonou', 'city', [
    ("Hey guys, Jake here! Today... I'm exploring Benin!", None, .3, False),
    ("Quick question. Can you find Benin on a map?", None, 2.0, True),
    ("It's right here, in West Africa, between Togo and Nigeria!", None, .5, False)]),
  ('ganvie', 'beach', [
    ("Whoa, look! A whole town... built on a lake!", None, .3, False),
    ("This is Ganvié, the Venice of Africa. About twenty thousand people live here.", "This is Ganvié, the Venice of Africa. About 20,000 people live here.", .3, False),
    ("Guess what the name Ganvié means...", None, 2.2, True),
    ("It means: we survived! People moved onto the lake long ago to escape slave raiders.", None, .6, False)]),
  ('python', 'forest', [
    ("Now I'm in Ouidah, at the Temple of Pythons. Pythons are sacred here...", None, .3, False),
    ("and yes, they let me hold one! Would you do it? Tell me in the comments!", None, .6, False)]),
  ('vodun', 'market', [
    ("Every tenth of January, Benin celebrates Vodun Day.", "Every 10 January, Benin celebrates Vodun Day.", .3, False),
    ("Vodun is an official religion here, with drums, dancing and colour everywhere!", None, .6, False)]),
  ('door', 'beach', [
    ("This is the Door of No Return.", None, .4, False),
    ("Over a million enslaved people were shipped from this coast. Let's take a moment to remember them.", None, 1.6, False)]),
  ('abomey', 'room', [
    ("In Abomey, the kings of Dahomey built these royal palaces.", None, .3, False),
    ("The clay pictures on the walls tell their stories. It's a UNESCO World Heritage Site since nineteen eighty five!", "The clay pictures on the walls tell their stories. A UNESCO World Heritage Site since 1985!", .6, False)]),
  ('agojie', 'room', [
    ("And here's something amazing. The kingdom had an army of women warriors: the Agojie!", None, .3, False),
    ("Have you seen the movie The Woman King? It was inspired by them!", None, .6, False)]),
  ('tata', 'forest', [
    ("Up north, people build these mini castles from mud. They're called Tata Somba.", None, .3, False),
    ("Guess who sleeps downstairs...", None, 2.0, True),
    ("The animals! The family sleeps upstairs.", None, .6, False)]),
  ('pendjari', 'forest', [
    ("Shhh... this is Pendjari National Park. Elephants... and a lion!", None, .3, False),
    ("About a hundred of West Africa's last four hundred lions live here.", "About 100 of West Africa's last 400 lions live here.", .6, False)]),
  ('portonovo', 'city', [
    ("Last stop: Porto-Novo, the capital. In nineteen ninety, Benin changed to democracy, peacefully.", "Last stop: Porto-Novo, the capital. In 1990, Benin changed to democracy, peacefully.", .3, False),
    ("So, what was your favourite place? And where should I explore next? See you!", None, 1.2, False)]),
]
def tts(text):
    out = f'{A}/vo/{hashlib.md5((VOICE + str(SPEED) + text).encode()).hexdigest()[:10]}.wav'
    if not os.path.exists(out):
        subprocess.run([sys.executable, os.path.join(HERE, '..', '..', 'voice_lab', 'kokoro_say.py'), text, out, '--voice', VOICE, '--speed', str(SPEED)], check=True, capture_output=True)
    sr, x = wavfile.read(out); x = x.astype(np.float64)
    if np.abs(x).max() > 2: x /= 32768
    if sr != SR: n = int(len(x) * SR / sr); x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)
    return x
clips, caps, guesses, segs, t = [], [], [], [], 0.4
for sid, bed, lines in SCENES:
    s0 = t; t += .5
    for text, cap, pause, guess in lines:
        x = tts(text); d = len(x) / SR; clips.append((x, t))
        cap = cap or text; words = cap.split(); n = max(1, round(len(words) / 6)); per = len(words) / n
        for c in range(n): caps.append({'t0': round(t + d * c / n, 2), 't1': round(t + d * (c + 1) / n + .15, 2), 'txt': ' '.join(words[round(c * per): round((c + 1) * per)])})
        t += d
        if guess: guesses.append({'t0': round(t + .1, 2), 't1': round(t + pause, 2)})
        t += pause
    t += .6; segs.append({'id': sid, 'bed': bed, 't0': round(s0, 2), 't1': round(t, 2)})
DUR = round(t + .8, 2); segs[-1]['t1'] = DUR
print('duration', DUR, [(s['id'], s['t0'], s['t1']) for s in segs])
N = int(DUR * SR); vo = np.zeros(N); env = np.zeros(int(DUR * FPS) + 2)
for x, at in clips:
    i = int(at * SR); vo[i:i + len(x)] += x[:N - i]
    for k in range(int(len(x) / SR * FPS)):
        seg = x[int(k / FPS * SR): int((k + 1) / FPS * SR)]
        if len(seg): env[int(at * FPS) + k] = float(np.sqrt(np.mean(seg ** 2)))
env = np.round(np.minimum(1, env / (env.max() * .55)), 2)
open(os.path.join(HERE, 'data_benin.js'), 'w').write('window.BN = ' + json.dumps({'DUR': DUR, 'SEGS': segs, 'CAPS': caps, 'GUESS': guesses, 'ENV': env.tolist()}) + ';\n')
# ambience per scene (rig soundscape), soft marimba-like music, silence for the Door of No Return
amb = np.zeros((N, 2)); os.makedirs(A + '/amb', exist_ok=True)
for s in segs:
    spec = {'duration': s['t1'] - s['t0'] + .5, 'beds': [s['bed']], 'events': [{'type': 'whoosh', 't': .05, 'gain': .5}], 'fade_in': .3, 'fade_out': .3}
    if s['id'] == 'vodun': spec['events'] += [{'type': 'thud', 't': k * .45, 'gain': .25} for k in range(2, int(spec['duration'] / .45))]
    sp, out = f"{A}/amb/{s['id']}.json", f"{A}/amb/{s['id']}.wav"; json.dump(spec, open(sp, 'w'))
    subprocess.run([sys.executable, os.path.join(RIG, 'soundscape.py'), sp, out], check=True, capture_output=True)
    sr, w = wavfile.read(out); w = w.astype(np.float64) / 32768; w = w if w.ndim == 2 else np.stack([w, w], 1)
    i = int(s['t0'] * SR); w = w[:N - i]; amb[i:i + len(w)] += w * (.5 if s['id'] == 'door' else 1)
tt = np.arange(N) / SR; mus = np.zeros(N)
def note(m, d):
    n = int(d * SR); x = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12)
    return (np.sin(2 * np.pi * f * x) + .3 * np.sin(4 * np.pi * f * x)) * np.exp(-x / .35)
pat = [60, 64, 67, 69, 67, 64, 62, 64]; b = 0.0; k = 0; beat = .3
door = next(s for s in segs if s['id'] == 'door')
while b < DUR - 1:
    if not (door['t0'] - .3 < b < door['t1']):
        x = note(pat[k % 8] - (5 if (k // 16) % 2 else 0), .8); i = int(b * SR); mus[i:i + len(x)] += x[:N - i] * .5
    b += beat; k += 1
venv = np.convolve(np.abs(vo), np.ones(int(.25 * SR)) / int(.25 * SR), mode='same'); venv = np.minimum(1, venv / (venv.max() * .25 + 1e-9)); duck = 1 - .72 * venv
mix = np.stack([vo, vo], 1) / (np.abs(vo).max() + 1e-9) * .9 + (amb / (np.abs(amb).max() + 1e-9) * .22 + np.stack([mus, mus], 1) / (np.abs(mus).max() + 1e-9) * .14) * duck[:, None]
mix *= np.minimum(1, tt / .8)[:, None] * np.minimum(1, (DUR - tt) / 1.2)[:, None]; mix /= max(1, np.abs(mix).max() / .95)
wavfile.write(os.path.join(A, 'mix.wav'), SR, (mix * 32767).astype(np.int16)); print('wrote audio/mix.wav')
