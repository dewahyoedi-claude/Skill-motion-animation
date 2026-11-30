#!/bin/sh
# sh make_mil.sh [preview times]   (run python3 prep.py and python3 build_mil.py first)
cd "$(dirname "$0")"
RIG=../../plugins/lifetoondaily-crew/skills/jake-and-crew/scripts
python3 -c "import json; s=json.load(open('data/series.json')); open('data_mil.js','w').write('window.MIL = '+json.dumps({'series':s})+';\n')"
cat data_mil.js data_tl.js race.js race_v.js scene_mil.js > mil_full.js
if [ -n "$1" ]; then node $RIG/render.js mil_full.js --preview "$1" --outdir check; else node $RIG/render.js mil_full.js Military_Strength_Race_1880-2022.mp4 --audio audio/mix.wav --workers 6; fi
