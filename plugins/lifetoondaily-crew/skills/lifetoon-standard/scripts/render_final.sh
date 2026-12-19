#!/usr/bin/env bash
# Final render of a Lifetoon episode with Bahasa Indonesia captions: 60 fps, loudness -14 LUFS, 2-pass ~10 Mbit/s.
#   bash render_final.sh <episode_dir> <name> [workdir]      ->  <episode_dir>/<name>_id.mp4
# A full minute takes 1 to 1.5 h, longer than a foreground or 30-min background tool call: launch it detached
#   setsid nohup bash render_final.sh EP NAME > render.log 2>&1 < /dev/null & disown
# and wait with a background until-loop that greps the log for RENDER_DONE or an error.
set -e
EP=$(cd "$1" && pwd); NAME=$2; W=${3:-${TMPDIR:-/tmp}/lt_render_$NAME}
HERE=$(cd "$(dirname "$0")" && pwd); LT3D=${LT3D:-$HERE/../../lifetoon-3d}
rm -rf "$W"; mkdir -p "$W"
for f in assets.json audio lines.json sets3d.js shots.js photos dragon3d.js; do [ -e "$EP/$f" ] && ln -s "$EP/$f" "$W/$f"; done
for f in "$EP"/*.js; do b=$(basename "$f"); [ -e "$W/$b" ] || [ "$b" = timeline.js ] || ln -s "$f" "$W/$b"; done
cp "$EP/timeline.js" "$W/"; echo "window.TL.subLang = 'id';" >> "$W/timeline.js"
node "$LT3D/scripts/render3d.js" "$W" "$W/video_noaudio.mp4" --workers 3 --fps 60
cd "$W"
ffmpeg -y -loglevel error -i video_noaudio.mp4 -i "$EP/mix.wav" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart full.mp4
ffmpeg -y -loglevel error -i full.mp4 -c:v libx264 -b:v 10M -pass 1 -passlogfile "$W/p2" -an -f mp4 /dev/null
ffmpeg -y -loglevel error -i full.mp4 -c:v libx264 -b:v 10M -pass 2 -passlogfile "$W/p2" -c:a copy -movflags +faststart "$EP/${NAME}_id.mp4"
ls -la "$EP/${NAME}_id.mp4"
echo RENDER_DONE
