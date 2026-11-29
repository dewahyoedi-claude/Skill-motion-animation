#!/bin/sh
# Build the full scene and render: sh make.sh [preview times]
cd "$(dirname "$0")"
RIG=../../plugins/lifetoondaily-crew/skills/jake-and-crew/scripts
cat data.js preview_scene.js episode_scene.js > full_scene.js
if [ -n "$1" ]; then node $RIG/render.js full_scene.js --preview "$1" --outdir check; else node $RIG/render.js full_scene.js LifeToonDaily_World_Houses.mp4 --audio audio/mix.wav --workers 6; fi
