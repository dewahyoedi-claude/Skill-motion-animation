# The Last Expedition – 1756 (LifeToon Daily)

![Thumbnail](renders/thumbnail.jpg)

60 s vertical (1080×1920, 24 fps) historical-adventure Short. Jake plays a 1756 explorer: harbour → storm → jungle →
boulder trap → lost temple → secret door → treasure → the guardian awakens. Narration (ElevenLabs "Grant") plus Jake's own
lines (ElevenLabs "Sheldon"), lip-synced to the audio.

- **Final video:** `renders/LifeToonDaily_TheLastExpedition_1756.mp4`
- **Production docs:** `production/` (resource report, Scene 01 sheet, full package with storyboard, prompts, sound design and QC)
- **Scene code:** `scenes/` (needs the rig with the `jake_1756` outfit, on this branch)
- **Audio:** `audio/vo/` (the paid voice recordings and line cuts), `audio/music.py`, `audio/mix.py`, `audio/sfx_s*.json`

## Re-render
```bash
J=../../../plugins/lifetoondaily-crew/skills/jake-and-crew/scripts
cd audio
for k in 1 2 3 4 5 6 7 8; do python3 $J/soundscape.py sfx_s$k.json sfx_s$k.wav; done
python3 music.py && python3 mix.py
cd .. && scenes/build.sh
node $J/render.js episode_build.js out.mp4 --audio audio/final_mix.wav --fps 24
```
The lost civilization, temple, traps, artifact and guardian are fiction; the 1756 ships, clothing and tools are period-accurate.
