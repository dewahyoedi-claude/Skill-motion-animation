"""Soundtrack of the 3D version: the same voices and effects, new score on recorded instruments (topic: farm) and recorded birds and wind. No credits.
Needs dialogue.wav and sfx.wav from ../2026-12-23_lomba_jagung (run its mix.py first)."""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
SKILL = os.environ.get('CREW_SKILL', '../../skills/jake-and-crew')   # folder of the jake-and-crew skill
sys.path.insert(0, SKILL + '/scripts'); import realscore as RS
SR = 48000; S = '../2026-12-23_lomba_jagung/'; AMB = SKILL + '/assets/sound/'
TL = json.loads(re.search(r'window\.TL = (\{.*\});', open('timeline.js').read()).group(1)); DUR = TL['duration']; N = int(DUR * SR)
LN = {l['id']: l for l in TL['lines']}; t0 = lambda i: LN[i]['t0']
grow, lo, win, sci, ch, best, end, card = t0('s3a') - .25, t0('s4a') - .12, t0('s4b') - .07, t0('s5a') - .18, t0('s5c') - .14, LN['s5c']['c'][2], t0('s6a') - .14, LN['s6b']['t1'] + .15
CUES = [(0, t0('s2a') - .12, 'theme'), (t0('s2a') - .12, grow, 'light'), (grow, lo, 'rise'), (lo, win, 'sad'), (win, sci, 'win'), (sci, best, 'explain'), (best, end, 'light'), (end, 58.4, 'finale'), (58.4, DUR, 'button')]
music = RS.score(CUES, DUR, 'farm')
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; x = np.frombuffer(r, np.float32).reshape(-1, 2).astype(float); return np.tile(x, (N // len(x) + 1, 1))[:N]
rms = lambda x: np.sqrt(np.mean(x ** 2)); db = lambda x: 20 * np.log10(rms(x) + 1e-9)
voice = sf.read(S + 'dialogue.wav')[0][:N]; fx = sf.read(S + 'sfx.wav')[0][:N]; voice = np.pad(voice, (0, N - len(voice))); fx = np.pad(fx, ((0, N - len(fx)), (0, 0)))
LV = dict(theme=0, light=-1, rise=0, sad=-1.5, win=1, explain=-1.5, finale=.5, button=1); g = np.ones(N)   # even out the cues (dB), then ride under the voice
for a, z, m in CUES: i, j = int(a * SR), int(z * SR); g[i:j] = .1 * 10 ** (LV[m] / 20) / rms(music[i:j])
k = int(.05 * SR); g = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(k) / k, 'same')[k:-k][:N]; music = np.tanh(music * g[:, None] * 1.2) / 1.2
V = voice / rms(voice[np.abs(voice) > .01]) * .16
sp = np.zeros(N)
for l in TL['lines']: sp[int(max(0, l['t0'] - .08) * SR):int((l['t1'] + .05) * SR)] = 1
k = int(.12 * SR); sp = np.convolve(np.pad(sp, (k, k), mode='edge'), np.ones(k) / k, 'same')[k:-k][:N]
mus = music / rms(music) * .16 * 10 ** (-8 / 20) * (1.35 - .55 * sp)[:, None]
birds, wind = load(AMB + 'burung.ogg'), load(AMB + 'angin.ogg'); tt = np.arange(N) / SR; sad = np.interp(tt, [lo, lo + .4, win - .1, win + .3], [0, 1, 1, 0])
amb = birds / rms(birds) * .010 * (1 - .8 * sad)[:, None] + wind / rms(wind) * .007 * (1 + sad)[:, None]
fx = fx * .36 / np.abs(fx).max() * (1.15 - .35 * sp)[:, None]
mix = V[:, None] + mus + amb + fx; f = int(.35 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write('mix3d.wav', np.tanh(mix * 1.15) / 1.15 * .92, SR); sf.write('music3d.wav', mus, SR)
q = sp > .9; print('voice', round(db(V[np.abs(V) > .01]), 1), 'music under voice', round(db(mus[q]), 1), 'between', round(db(mus[~q]), 1), 'ambience', round(db(amb), 1))
for a, z, m in CUES: print(m, round(a, 2), round(z, 2), round(db(mus[int(a * SR):int(z * SR)]), 1))
