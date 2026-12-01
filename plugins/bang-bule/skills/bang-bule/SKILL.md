---
name: bang-bule
description: Make LifeToon Daily cartoon videos (vertical 9:16 YouTube Shorts / TikToks), thumbnails, banners and character sheets starring Bang Bule, the channel's Western-expat host, and his friends (Pak Budi, Mas Adit, Bang Jali, Bu Siti, Pak Darto, Raka, Dinda, Mom), drawn and animated entirely in code (SVG + Playwright + ffmpeg, synthesized music) with natural English narration. Use when the user mentions Bang Bule, bule, Bule C, the LifeToon Daily / LifeToonDaily channel in the Bang Bule style, or asks for a new episode, country explainer, history story, country race, MUST/MUST NOT list, thumbnail, title/description/tags, banner or character sheet with these characters.
---

# Bang Bule & Friends

Bang Bule is the host of the **LifeToon Daily** channel: a Western foreigner who came to Indonesia for a 2-week holiday
and stayed 8 years. He narrates every episode (voice: ElevenLabs **James**) and appears on screen in an outfit that fits
the story. Everything is drawn in code by `lib/`, so the characters stay identical from video to video.

Reference picture: `assets/cast_sheet.png` (Bang Bule in all 7 looks, the Indonesian crew, Mom and guests).
Character details: `references/characters.md`. Full production steps: `references/pipeline.md`.
Channel rules and style: `references/style-rules.md`. Past episodes and their metadata: `references/episodes.md`.

## Requirements
Node with Playwright (`require('playwright')`), ffmpeg/ffprobe, Python 3 with numpy. Check before starting.
Narration needs the ElevenLabs connector (voice `James - Natural, Conversational, Warm`, voice_id `c1rY2UegY9FCAFayo2PO`,
model `eleven_v4`). Check credits with `account_get_usage` before generating and tell the user the estimate (~1 credit per character).

## The golden rule: show first, render after
The user always reviews before any video is made. Never generate narration or render frames until they confirm:
1. **Idea → plan:** 4 hook options, the full English narration in a scene table (scene, line, visual), characters, backgrounds, music, duration, credit estimate.
2. **Preview:** hook frame, character/outfit sheet, background sheet and a 20 s music preview (`scripts/music/*.py 20 out.wav`).
3. **Only after "ok / lanjut / proceed":** narration → render → mix → encode → check → send.
Every narration line must be generated; never skip a line. If ElevenLabs is busy, wait and retry (schedule a check-in) — do not render without it.

## Workflow (after approval)
1. Copy `templates/episode/` to a new work folder. Write one scene function per narration line in `scenes.js`
   (helpers available: `chip`, `yearBadge`, `soldTag`, `coins`, `buzzer`, `okMark`, `caption`, `bubble`, `frame`, `withWM`, poses `HANG/HIPS/WAVE_L/WAVE_R/POINT_L/POINT_R/SHOCK/HOLD`).
2. Generate each line with ElevenLabs (`generations_count: 1`, same flow), download to `vo/sN.mp3`,
   tighten with `scripts/tighten_vo.sh vo/sN.mp3 vo/wN.wav`, then `python3 scripts/volen.py WORK`.
   Find phrase starts with `ffmpeg -i vo/wN.wav -af silencedetect=n=-35dB:d=0.18 -f null -` and time beats to them
   (narration line N starts at local frame 4 of scene N; frame = 4 + seconds × 30).
3. Check stills: `node scripts/render.js WORK stills 30,200,…` → tile them with ffmpeg and look. Fix overlaps, cut-off text,
   labels covering faces.
4. `node scripts/render.js WORK all`, then music: `python3 scripts/music/<style>.py <seconds+0.2> WORK/music_full.wav`,
   mix: `python3 scripts/score.py WORK` (music ducked under VO + SFX at cues), encode:
   `ffmpeg -framerate 30 -i WORK/frames/f%04d.jpg -i WORK/score.wav -af "volume=-2.5dB,alimiter=limit=0.89" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart OUT.mp4`
   (target about −14 to −15 LUFS; check with `ebur128`).
5. Contact sheet of the final MP4, re-check facts, then send the video with a scene-by-scene summary and offer title,
   description, tags and thumbnails (1280×720 and 1080×1920).

## Drawing Bang Bule
```js
const p = { ...BASE, outfit: 'local', skin: 'T', hair: 'crew', stubble: 1, shades: 'up',   // Bule C look
            x: 540, y: 1880, s: .9, mouth: 'grin', ...WAVE_L };                                // position + pose
svg += charSvg(p, f, 'body') + charSvg(p, f, 'front', propsDrawnInHandSpace);
```
Outfits: `tourist` (pale skin 'P', hibiscus shirt, camera), `local` (singlet + board shorts), `batik`, `alpine`, `gho`, `jersey`.
Shortcuts: `BUL()` alpine, `BUG()` gho, `BUJ()` jersey. Friends: `personSvg('budi', pose, x, y, scale, EXPR.laugh, props)`.
Always load the libraries in the order of `scripts/libs.js` (later files patch earlier ones) and build defs with `DEFS_EXPR`.

## Adding a new outfit, guest or backdrop
Follow `lib/outfits/*.js`: wrap `torsoSvg/shortsSvg/legSvg/footSvg/armSvg` for a new `outfit` value, add guests with
`Object.assign(CAST, …)` + `FACE` + a `gS_<key>` gradient, and add backdrops as `function bgX(f)` returning a 1080×1920 SVG string.
Make each new country's backgrounds look clearly different from earlier episodes (palette, trees, sky, landmarks).
Add the file to `scripts/libs.js` and regenerate `assets/cast_sheet.png` with `node scripts/sheet.js`.
