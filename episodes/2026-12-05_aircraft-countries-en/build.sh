#!/bin/sh
# Assemble scene.js = timing data + shared helpers + this episode's scene
cd "$(dirname "$0")"
{ printf 'const TIMING = '; cat timing.json; printf ';\n'; cat scene_head.js scene_mid.js scene_main.js; } > scene.js
