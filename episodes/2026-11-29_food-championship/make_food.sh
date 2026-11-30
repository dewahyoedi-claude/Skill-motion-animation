#!/bin/sh
# sh make_food.sh [preview times]   (build data first: python3 build_food.py)
cd "$(dirname "$0")"
RIG=../../plugins/lifetoondaily-crew/skills/jake-and-crew/scripts
cat data_food.js foods.js flags.js food_scene.js > food_full.js
if [ -n "$1" ]; then node $RIG/render.js food_full.js --preview "$1" --outdir check; else node $RIG/render.js food_full.js World_Food_Championship.mp4 --audio audio/mix.wav --workers 6; fi
