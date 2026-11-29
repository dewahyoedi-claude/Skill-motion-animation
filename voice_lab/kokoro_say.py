#!/usr/bin/env python3
"""Kokoro TTS (free, offline, Apache-2.0), 0 credits.
    python3 voice_lab/kokoro_say.py "Text" out.wav [--voice am_michael] [--speed 1.0] [--lang en-us]
    python3 voice_lab/kokoro_say.py --list          # show voice names
Models live in ~/kokoro (kokoro-v1.0.onnx, voices-v1.0.bin).
"""
import argparse, os, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.expanduser('~/kokoro')
ap = argparse.ArgumentParser(); ap.add_argument('text', nargs='?'); ap.add_argument('out', nargs='?')
ap.add_argument('--voice', default='am_michael'); ap.add_argument('--speed', type=float, default=1.0); ap.add_argument('--lang', default='en-us'); ap.add_argument('--list', action='store_true')
a = ap.parse_args()
k = Kokoro(f'{D}/kokoro-v1.0.onnx', f'{D}/voices-v1.0.bin')
if a.list: print(' '.join(sorted(k.get_voices()))); raise SystemExit
samples, sr = k.create(a.text, voice=a.voice, speed=a.speed, lang=a.lang)
sf.write(a.out, samples, sr); print(f'wrote {a.out} ({len(samples) / sr:.1f}s, voice {a.voice})')
