"""Mix voice-over, SFX and music into the 60 s master. Music ducks ~10 dB under any voice."""
import json, numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
SR = 48000; N = SR * 60
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float32) / 32768
    if x.ndim == 1: x = np.stack([x, x], 1)
    if sr != SR: x = resample_poly(x, SR, sr, axis=0)
    return x
out_vo = np.zeros((N, 2)); out_sfx = np.zeros((N, 2))
def place(buf, x, t, g):
    i = int(t * SR); n = min(len(x), N - i); buf[i:i + n] += x[:n] * g
for v in json.load(open('vo_timeline.json')):
    x = load(v['file']); x /= max(1e-6, np.sqrt(np.mean(x ** 2))) / 0.11      # loudness-match lines
    place(out_vo, x, v['t'], 1.0 if v['who'] == 'narrator' else 0.95)
T0 = [0, 9.6, 16.6, 23.6, 31.0, 37.6, 44.2, 51.4]; G = [0.38, 0.5, 0.36, 0.48, 0.36, 0.45, 0.34, 0.5]
for k in range(8): place(out_sfx, load(f'sfx_s{k + 1}.wav'), T0[k], G[k])
music = load('music.wav')[:N]
voice_env = np.convolve(np.abs(out_vo[:, 0]), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same')
duck = 1 - 0.68 * np.clip(voice_env / 0.03, 0, 1)
duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
mix = out_vo + out_sfx + music * 0.42 * duck[:, None]
mix /= np.max(np.abs(mix)) / 0.95
wavfile.write('final_mix.wav', SR, (mix * 32767).astype(np.int16)); print('final_mix.wav ok')
