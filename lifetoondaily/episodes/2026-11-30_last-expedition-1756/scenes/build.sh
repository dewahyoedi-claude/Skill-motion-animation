#!/bin/bash
# concatenate scene modules into one renderable scene file
cd "$(dirname "$0")"
cat vo_data.js lib.js jungle.js scene01.js scene02_04.js $( [ -f scene05_08.js ] && echo scene05_08.js ) master.js > ../episode_build.js
