"""Kokoro voices for the Komodo dragon (Earth facts) episode, Jake narrates alone, energetic cut: fast delivery, a slight pitch lift, presence EQ and compression.
Jake = am_liam, Budi = am_fenrir (both American), no pitch lift so the voices keep their natural timbre.  Run with /opt/ttsenv/bin/python tts.py"""
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from kokoro import KPipeline
L = json.load(open('lines.json'))
# (lang, voice, kokoro speed, pitch lift as a resample ratio up/down: 25/24 = +0.7 semitone and 4% faster)
V = {'jake': ('a', 'am_liam', 1.22, (1, 1)), 'budi': ('a', 'am_fenrir', 1.28, (1, 1)), 'kwame': ('a', 'am_fenrir', 1.28, (1, 1))}
SR = 24000
def energize(a):
    a = a + sosfilt(butter(2, [2200, 5500], btype='band', fs=SR, output='sos'), a) * 0.55      # presence / clarity
    a = sosfilt(butter(2, 90, btype='high', fs=SR, output='sos'), a)
    env = np.sqrt(np.convolve(a ** 2, np.ones(240) / 240, 'same')) + 1e-6                     # soft compressor
    g = np.minimum(1, (0.08 / env) ** 0.45); a = a * np.convolve(g, np.ones(480) / 480, 'same')
    return a / np.abs(a).max() * 0.92
import sys
ONLY = set(sys.argv[1:])   # optional: re-voice just these line ids
pipes = {}; tot = 0
for l in L:
    if ONLY and l['id'] not in ONLY: continue
    lang, voice, speed, (up, dn) = V[l['who']]
    if lang not in pipes: pipes[lang] = KPipeline(lang_code=lang)
    text = l.get('tts', l['en'])
    a = np.concatenate([np.asarray(c) for _, _, c in pipes[lang](text, voice=voice, speed=speed)])
    a = resample_poly(a, up, dn)                  # played at 24 kHz: higher and quicker
    env = np.convolve(np.abs(a), np.ones(240) / 240, 'same'); idx = np.where(env > 0.01)[0]
    a = energize(a[max(0, idx[0] - 720): min(len(a), idx[-1] + 720)])
    sf.write(f"audio/{l['id']}.wav", a, SR); tot += len(a) / SR; print(l['id'], round(len(a) / SR, 2))
print('total speech', round(tot, 1))
