# Scenes, cameras and sound

## Scene file contract
A scene is browser JS run by `scripts/render.js` with `window.ToonRig` already loaded and an
`<svg viewBox="0 0 1080 1920">` containing `<defs>` (rig patterns) and `<g id="root">`.
```js
window.DURATION = 25;                                 // seconds (required)
window.EXTRA_DEFS = '<linearGradient id="sky">…';     // optional gradients/patterns
window.frame = t => { document.getElementById('root').innerHTML = svgString; };   // pure function of t
```
Keep `frame(t)` a pure function of time (no state carried between frames): the renderer draws frames out of order
across several workers. Use seeded pseudo-random values (`rnd(i,k)` in the jungle template), never `Math.random()`.

## Layout for 9:16 Shorts
- Floor around y = 1500–1600. Character scale: 1.0–1.2 for one hero, ~0.85 for four in a row (x ≈ 150, 400, 670, 935).
- Safe zone: keep faces and captions out of the bottom ~20% and away from the right edge (Shorts UI).
- Draw order: background, then back props, then characters (back to front), then front props (e.g. ladder rail), then overlays and text.

## Camera (see `templates/jungle_walk_scene.js`)
A camera is `{x, y, z}` per time; each layer is drawn with
`translate(540,960) scale(z) translate(-cam.x·p, -cam.y·p)` where `p` is the layer's parallax
(far 0.25, mid 0.5, back ground 0.75, main 1.0, foreground 1.35). Moves used there:
tracking beside a walker, slow push-in (z 0.95→1.45), pull-back reveal (z 1.9→0.82), low angle (ground low in frame,
tall foreground plants), wide exit (character walks out of frame). Ease every move; never repeat a move twice in a row.
To place something visible at a given moment, use `placeX(time, screenOffset, parallax)`.

## Transitions
- Leaf / object wipe: a big shape crosses the frame in about 0.6 s; cut while it covers the screen (jungle template).
- Fade through a colour for 0.18 s around the cut (move-test template).
- Puff cloud for outfit changes or appearances.
Put a `whoosh` (wipe) or `pop` (puff) in the sound spec at the cut time.

## Props in the templates
`table`, `ladder`, `chair`, `coconut`, `banana`, `stars` (dizzy), `notes` (music), `puff` in `move_test_scene.js`;
trees, palms, ferns, monstera, heliconia, rocks, vines, deer, boar, monkey, toucan, butterflies in `jungle_walk_scene.js`.
Animals sniff on a shared event list (`EV.sniffs`) so the picture and the sound line up.

## Sound spec (`scripts/soundscape.py`)
```json
{ "duration": 25, "beds": ["jungle"],
  "steps": {"period": 1.1, "ranges": [[0,10],[15,24]], "surface": "leaves"},
  "events": [{"type":"whoosh","t":5}, {"type":"sniff","t":2.4,"pan":0.4,"size":"big"}],
  "fade_in": 0.6, "fade_out": 1.0 }
```
Beds: jungle, forest, beach, rain, night, city, market, room (combine several). Effects: step, sniff, whoosh, pop,
boing, thud, toucan, bird, chime, sizzle (with "dur"), chew. Footsteps: use the walk period (1.1 s, so a step every 0.55 s) and only the time
ranges where someone walks on screen. `render.js --audio` loudness-normalises the final mix to −16 LUFS.

Narration (only if the user asks): record or generate the voice, transcribe it for word times, drive the speaker's
`talkA`/`talkO` mouth from those times, mix the voice into the WAV, and duck the ambience about 12 dB under it.

## Final checks
Pull frames from the MP4 at each shot (`ffmpeg -ss <t> -i out.mp4 -frames:v 1 f.jpg`) and look at them: consistent
characters, feet on the floor, no hand over a face, props aligned, readable text, smooth cuts. Check the duration and
audio with `ffprobe`.
