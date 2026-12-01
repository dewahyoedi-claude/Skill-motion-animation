# Production pipeline

## Format
1080×1920, 30 fps, H.264 (crf 18, yuv420p) + AAC 192k, about −14 to −15 LUFS. Typical length 40–115 s, 10–14 scenes.

## Narration
- One English line per scene, short spoken sentences, optional ElevenLabs v4 tags like `[curious]`, `[excited]`, `[warm]`, `[laughs]`.
- Generate with `creative_generate_speech` (model `eleven_v4`, voice `c1rY2UegY9FCAFayo2PO`, `generations_count: 1`), all lines
  on one flow; poll `creative_get_flow_run_status`, then download each `content_url` with curl.
- Free tier: "busy" or concurrency errors mean nothing was charged. Never re-send the same call in the same turn; schedule a
  check-in a couple of minutes later and retry. Every line must exist before rendering.
- Tighten: `scripts/tighten_vo.sh sN.mp3 vo/wN.wav` (removes long pauses, +10% speed). Then `python3 scripts/volen.py WORK`.

## Timing
- Scene length = `ceil(VO_LEN[wN] × 30) + 26` frames (last scene + 75 for the end card). Narration starts at local frame 4.
- Beat timing: `ffmpeg -i vo/wN.wav -af silencedetect=n=-35dB:d=0.18 -f null -` → each `silence_end` is the start of the next phrase;
  frame = 4 + seconds × 30. Pop chips, stamps and pose changes on those frames.
- Transitions: the compositor does a horizontal whip-pan with motion blur over 10 frames and a slow 3% push-in per scene.

## Sound
- Music: synthesize with `scripts/music/<style>.py SECONDS OUT.wav` (african_djembe, alpine_polka, himalaya,
  stadium_anthem, ethiopian_happy) or write a new numpy generator in the same shape for the episode's country.
  The default gamelan-pop bed lives inside `score.py` and is replaced by `music_full.wav` when present.
- `scripts/score.py WORK` mixes music (ducked under the voice), narration from `timeline.json`, and cartoon SFX at the cue
  frames: pop, ding, chime, whoosh, boing, stamp, flip, puff, chomp, notif, yawn, sizzle, brr, slurp.

## Checks before sending
- Contact sheet of stills from every scene: no text cut off at the edges, no labels covering faces, no chip overlapping the caption.
- Watch the hook and the ending. Loudness with `ffmpeg -i OUT.mp4 -af ebur128 -f null -`.
- Re-verify every number, date and name in the narration (web search when needed). Write "legend says" for legends.

## Thumbnails, banner, profile
- Thumbnails in two sizes: 1280×720 and 1080×1920. Huge outlined text (white/yellow, 20% black stroke), one clear
  emotion on Bang Bule's face, a before/after or versus contrast, bright saturated background, country flags.
- YouTube banner 2048×1152: keep title and characters in the centre band (y 407–745, x 405–1642 for phones).
- Profile photo 800×800, everything inside the inscribed circle.
