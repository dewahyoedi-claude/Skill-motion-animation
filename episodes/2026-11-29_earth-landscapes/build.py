#!/usr/bin/env python3
"""Build the timeline, lip-sync envelopes and soundtrack for the Earth's Landscapes episode.

    python3 build.py            -> work/*.wav, data.js, scene.js (= data.js + scene_code.js), sound/final.wav
"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
SK = os.path.join(HERE, '..', '..', 'plugins', 'lifetoondaily-crew', 'skills', 'jake-and-crew', 'scripts')
TEMPO, SR, FPS = 1.15, 48000, 30
CLEAR = {'kwame': -17.0}   # per-speaker loudness fix (Kwame's takes came out ~8 dB quieter)

# id, speaker, scene, gap before (s), caption keywords [(word index, text)], text
LINES = [
  ('01_jake_hook', 'jake', 'hook', 0.45, [(0, 'HEY!'), (6, 'DESERTS'), (8, 'ICE'), (11, 'FORESTS'), (13, 'SEAS'), (15, 'MOUNTAINS'), (18, 'WHY?'), (19, 'WHO HAS THE MOST?')],
   "Hey, I'm Jake! Our planet has burning deserts, frozen ice, giant forests, deep seas and huge mountains. But why? And which country has the most of each? My friends and I are going to find out!"),
  ('02_jake_sun', 'jake', 'sun', 0.6, [(0, 'THE SUN'), (6, 'ROUND EARTH'), (13, 'STRAIGHT ON'), (17, 'AT A SLANT'), (24, 'HOT'), (28, 'FREEZING')],
   "It all starts with the Sun. Earth is round, so sunlight hits the middle, the equator, straight on... but the poles only at a slant. Hot in the middle, freezing at the ends!"),
  ('03_emma_ice', 'emma', 'ice', 0.6, [(0, 'POLES'), (8, 'SNOW PILES UP'), (17, 'THICK ICE'), (22, 'ICE CHAMPION'), (28, 'GREENLAND'), (38, '3 KM+ THICK')],
   "At the poles, the weak sunlight can't melt the snow. So it piles up, year after year, and squashes into thick ice. Outside Antarctica, the ice champion is Greenland, part of the Kingdom of Denmark. Its ice sheet is more than three kilometres thick!"),
  ('04_kwame_forest', 'kwame', 'forest', 0.6, [(0, 'WARM WET AIR'), (7, 'RAIN!'), (13, 'FORESTS'), (15, 'FOREST CHAMPION'), (20, 'RUSSIA'), (23, '1/5 OF ALL FORESTS'), (33, 'TAIGA'), (35, '#2 BRAZIL')],
   "Near the equator, warm, wet air rises, cools, and rains almost every day. Sun plus rain grows forests! But the forest champion is Russia. It has about a fifth of all the world's forests, mostly cold pine forest called taiga. Brazil comes second, home to most of the Amazon."),
  ('05_kwame_desert', 'kwame', 'desert', 0.45, [(0, 'AIR SINKS'), (15, 'DRY!'), (20, 'DESERT BELT'), (24, 'DESERT CHAMPION'), (28, 'ALGERIA'), (31, '4/5 SAHARA'), (36, 'FUN FACT'), (38, 'ANTARCTICA'), (46, 'NO RAIN = DESERT')],
   "That rising air has to come down somewhere. It sinks about a third of the way to the poles, dry as a bone. That's the desert belt! The desert champion is Algeria. The Sahara covers about four-fifths of it. Fun fact: Antarctica is the biggest desert of all, because desert means almost no rain or snow, not heat!"),
  ('06_budi_sea', 'budi', 'sea', 0.6, [(0, 'WHERE FROM?'), (6, 'VOLCANOES'), (9, 'SPACE ROCKS'), (20, 'OCEANS: 71%'), (29, 'SEA CHAMPION'), (33, 'FRANCE'), (35, 'ISLANDS WORLDWIDE'), (44, 'BIGGEST OCEAN ZONE')],
   "Where did the seas come from? Water from volcanoes and icy space rocks filled Earth's lowest places over billions of years. Now, oceans cover about seventy-one percent of the planet. And the sea champion is... France! Islands it looks after all around the world give it the biggest ocean zone, by most counts."),
  ('07_jake_mountain', 'jake', 'mountain', 0.6, [(0, 'FROM BELOW!'), (6, 'GIANT PLATES'), (11, 'FINGERNAIL SPEED'), (17, 'CRASH!'), (22, 'CRUMPLE UP'), (24, 'HIMALAYAS'), (32, 'EVEREST'), (34, '8,849 m'), (44, 'NEPAL & CHINA')],
   "Mountains come from below! Earth's crust is made of giant plates that move about as fast as your fingernails grow. When two crash, the land crumples up. India crashed into Asia and pushed up the Himalayas, with Mount Everest, eight thousand eight hundred and forty-nine metres tall, on the border of Nepal and China."),
  ('08_jake_hof', 'jake', 'hof', 0.7, [], "Welcome to the Hall of Fame!"),
  ('09_emma_hof', 'emma', 'hof', 0.35, [], "Ice... Greenland!"),
  ('10_kwame_hof', 'kwame', 'hof', 0.35, [], "Forest... Russia! Desert... Algeria!"),
  ('11_budi_hof', 'budi', 'hof', 0.35, [], "Sea... France!"),
  ('12_jake_hof', 'jake', 'hof', 0.35, [], "Mountains... Nepal and China!"),
  ('13_jake_outro', 'jake', 'outro', 0.7, [(0, 'SUN'), (1, 'AIR'), (2, 'ROCK'), (4, 'WATER'), (11, 'WHICH ONE?'), (16, 'COMMENT!')],
   "Sun, air, moving rock and water built every landscape on Earth. Which one would you visit first? Tell us in the comments!"),
]
TAIL = 1.4

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True); os.makedirs(os.path.join(HERE, 'sound'), exist_ok=True)

def proc(name):
    out = os.path.join(HERE, 'work', name + '.wav')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(HERE, 'voice', name + '.mp3'), '-af',
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                    f'atempo={TEMPO}', '-ar', str(SR), '-ac', '1', out], check=True)
    if name.split('_')[1] in CLEAR: clarify(out, CLEAR[name.split('_')[1]])
    sr, x = wavfile.read(out); return x.astype(np.float32) / 32768.0

def lufs(path):
    r = subprocess.run(['ffmpeg', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])

def clarify(path, target):
    """Speaker-specific fix: clean up rumble, lift presence, even out the level, then set loudness to target LUFS."""
    tmp = path + '.tmp.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-af',
                    'highpass=f=85,equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=4,equalizer=f=6500:t=q:w=1.2:g=2,'
                    'acompressor=threshold=0.08:ratio=3:attack=8:release=120:makeup=1', tmp], check=True)
    gain = target - lufs(tmp)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.95:level=false', path], check=True)
    os.remove(tmp)

t = 0.0; lines = []; clips = []
for (name, who, scene, gap, caps, text) in LINES:
    x = proc(name); t += gap; d = len(x) / SR
    # lip envelope at FPS: RMS per frame, normalised per clip
    hop = SR // FPS; n = len(x) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
    env = np.clip(rms / (np.percentile(rms, 95) + 1e-6), 0, 1)
    words = len(text.split())
    # captions: map word index -> time, using cumulative character length (closer than word count)
    toks = text.split(); cum = np.cumsum([len(w) + 1 for w in toks]); cum = np.concatenate([[0], cum[:-1]]) / cum[-1]
    cap = [[round(t + float(cum[i]) * d, 2), c] for i, c in caps]
    lines.append({'id': name, 'who': who, 'scene': scene, 't0': round(t, 3), 't1': round(t + d, 3), 'env': [round(float(v), 2) for v in env], 'caps': cap})
    clips.append((t, x)); t += d
DUR = round(t + TAIL, 2)

# scene spans: from (first line t0 - gap) to next scene start
scenes = []
for L in lines:
    if not scenes or scenes[-1]['id'] != L['scene']: scenes.append({'id': L['scene'], 't0': L['t0'], 't1': L['t1']})
    else: scenes[-1]['t1'] = L['t1']
for i, s in enumerate(scenes):
    s['start'] = 0.0 if i == 0 else round((scenes[i - 1]['t1'] + s['t0']) / 2, 3)   # cut half-way through the gap
for i, s in enumerate(scenes): s['end'] = scenes[i + 1]['start'] if i + 1 < len(scenes) else DUR

# voice track
N = int(DUR * SR); voice = np.zeros(N, np.float32)
for st, x in clips: i = int(st * SR); voice[i:i + len(x)] += x[:N - i]

# ambience: one full-length bed per kind, cross-faded per scene, ducked under speech
BED = {'hook': 'forest', 'sun': 'space', 'ice': 'polar', 'forest': 'jungle', 'desert': 'desert', 'sea': 'beach', 'mountain': 'mountain', 'hof': 'room', 'outro': 'forest'}
beds = {}
for k in sorted(set(BED.values())):
    spec = os.path.join(HERE, 'work', f'bed_{k}.json'); wav = os.path.join(HERE, 'work', f'bed_{k}.wav')
    json.dump({'duration': DUR, 'beds': [k], 'events': [], 'fade_in': 0.01, 'fade_out': 0.01}, open(spec, 'w'))
    subprocess.run(['python3', os.path.join(SK, 'soundscape.py'), spec, wav], check=True, capture_output=True)
    sr, b = wavfile.read(wav); b = b.astype(np.float32); b /= (np.abs(b).max() + 1e-9); beds[k] = b
amb = np.zeros((N, 2), np.float32); tt = np.arange(N) / SR
for s in scenes:
    w = np.clip(np.minimum((tt - s['start'] + 0.3) / 0.6, (s['end'] + 0.3 - tt) / 0.6), 0, 1)
    amb += beds[BED[s['id']]][:N] * w[:, None]
# ducking: smooth speech envelope
ve = np.abs(voice); k = int(0.25 * SR); ve = np.convolve(ve, np.ones(k) / k, mode='same'); ve = np.clip(ve / 0.02, 0, 1)
amb *= (0.32 - 0.24 * ve)[:, None]   # about -12 dB under speech

# effects: whoosh on each cut, pop on champion captions + hall-of-fame plaques, chime on titles
ev = []
for s in scenes[1:]: ev.append({'type': 'whoosh', 't': round(s['start'] - 0.35, 2)})
for L in lines:
    for (tc, c) in L['caps']:
        if c in ('GREENLAND', 'RUSSIA', 'ALGERIA', 'FRANCE', 'NEPAL & CHINA'): ev.append({'type': 'chime', 't': tc})
    if L['scene'] == 'hof' and L['id'] != '08_jake_hof': ev.append({'type': 'pop', 't': round(L['t0'] + 0.5, 2)})
    if L['id'] == '08_jake_hof': ev.append({'type': 'chime', 't': L['t0']})
ev.append({'type': 'boing', 't': 0.35})
spec = os.path.join(HERE, 'sound', 'fx.json')
json.dump({'duration': DUR, 'beds': [], 'events': ev, 'fade_in': 0.01, 'fade_out': 0.5}, open(spec, 'w'), indent=1)
subprocess.run(['python3', os.path.join(SK, 'soundscape.py'), spec, os.path.join(HERE, 'work', 'fx.wav')], check=True, capture_output=True)
sr, fx = wavfile.read(os.path.join(HERE, 'work', 'fx.wav')); fx = fx.astype(np.float32) / 32768.0

mix = amb + fx[:N] * 0.9 + voice[:, None] * 0.95
mix[:int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))[:, None]; f = int(1.0 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix /= max(1.0, np.abs(mix).max() / 0.95)
wavfile.write(os.path.join(HERE, 'sound', 'final.wav'), SR, (mix * 32767).astype(np.int16))

data = {'DUR': DUR, 'lines': lines, 'scenes': scenes}
open(os.path.join(HERE, 'data.js'), 'w').write('const DATA = ' + json.dumps(data) + ';\n')
open(os.path.join(HERE, 'scene.js'), 'w').write(open(os.path.join(HERE, 'data.js')).read() + open(os.path.join(HERE, 'scene_code.js')).read())
print('duration', DUR)
for s in scenes: print(f"{s['id']:9s} {s['start']:7.2f} -> {s['end']:7.2f}")
