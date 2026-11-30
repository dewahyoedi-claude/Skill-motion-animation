#!/bin/sh
# sh make_benin.sh [preview times]   (python3 build_benin.py first)
cd "$(dirname "$0")"
RIG=../../plugins/lifetoondaily-crew/skills/jake-and-crew/scripts
cat data_benin.js ../2026-11-29_world-houses/preview_scene.js benin_scenes.js benin_video.js > benin_full.js
if [ -n "$1" ]; then node $RIG/render.js benin_full.js --preview "$1" --outdir check; else node $RIG/render.js benin_full.js Jake_Explores_Benin.mp4 --audio audio/mix.wav --workers 6; fi
