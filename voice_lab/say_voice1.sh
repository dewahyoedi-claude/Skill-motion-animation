#!/bin/sh
# Voice 1 "deep cinematic narrator": free offline Piper voice + code effects (0 credits).
# Usage: sh voice_lab/say_voice1.sh "Text to speak" out.wav [speed]   (speed: 1.15 = default narrator pace, lower = faster)
TEXT="$1"; OUT="$2"; LS="${3:-1.15}"; TMP="$(mktemp --suffix=.wav)"
echo "$TEXT" | python3 -m piper -m "$HOME/piper/en_US-ryan-high.onnx" --length-scale "$LS" -f "$TMP" >/dev/null 2>&1
ffmpeg -loglevel error -y -i "$TMP" -af "asetrate=22050*0.88,aresample=44100,atempo=1.1364,bass=g=8:f=100,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=10:release=200:makeup=5,aecho=0.8:0.3:40|80:0.15|0.08,loudnorm=I=-16" -ar 44100 -ac 1 "$OUT"
rm -f "$TMP"
