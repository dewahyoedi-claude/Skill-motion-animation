#!/usr/bin/env bash
# Trim silences and speed narration up 10%: tighten_vo.sh in.mp3 out.wav  (prints the new length in seconds)
ffmpeg -y -loglevel error -i "$1" -af "silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.32:stop_threshold=-42dB:stop_silence=0.28,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,atempo=1.1" -ar 44100 -ac 1 "$2"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$2"
