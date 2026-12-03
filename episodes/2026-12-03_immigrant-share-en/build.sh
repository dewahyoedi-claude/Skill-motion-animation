#!/bin/sh
# Prepend timing data to the scene body -> scene.js
cd "$(dirname "$0")"
{ printf 'const TIMING = '; cat timing.json; printf ';\n'; cat scene_body.js; } > scene.js
