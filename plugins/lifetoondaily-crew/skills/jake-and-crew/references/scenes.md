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

## 3D camera (v1.1, `scripts/world3d.js`, see `templates/action_montage_scene.js`)
```js
const W3 = window.World3D, P = window.Props;
const cam = W3.camera({ x: 0, y: 200, z: -1000, yaw: 0, pitch: 4, f: 880, cx: 540, cy: 960 });
// x right, y up, z forward; yaw turns the camera (degrees), pitch looks down (+), f is focal length (zoom).
const bb = cam.billboard(x, 0, z);             // {sx, sy, s, z}: draw the character at sx, sy with scale*s
R.draw(id, { x: bb.sx, y: bb.sy, scale: 1.2 * bb.s, pose, outfit, expr });
items.push({ z: bb.z, svg }); items.sort((a, b) => b.z - a.z);   // far to near
```
- Background floor: `cam.floor(x0, x1, z0, z1, step, colA, colB)` (draw it first).
- Solid blocks (crates, a stage, a wall): `cam.box(x, y, z, w, h, d, { top, left, right })` returns `{ svg, z }`.
- Camera moves: interpolate `yaw`, `pitch`, `x`, `y`, `z` and `f` between two sets with an ease. A zoom changes `f`
  (the billboards grow with it); a dolly changes `z`; an orbit moves `x` and `z` on a circle and sets `yaw` to look
  at the middle (`W3.orbit(cx, cz, r, deg)` gives the position).
- Pitch 18–26 looks down on the crew (good for push-ups and group shots). A camera below 150 looks heroic.
- Keep one world scale: characters 1.0–1.5 near the middle of the shot, props 0.6–1.2 (the billboard does this).

## Background dressing (v1.1, `scripts/props.js`)
- Layer the set: far (trees, hills at z 1000–2500), middle (bushes, lamps, benches at z 300–900), near (grass tufts,
  mushrooms, rocks at z −240 to −720). Set `near: true` on near props and hide them in close-ups (`noNear`).
- Use `Props.scatter(seed, n, box, fn)` for natural fills (grass, flowers, bushes), with a seeded `rng`.
- Vary tree kinds and tints (`'green'`, `'sage'`, `'dark'`, `'olive'`) so the world does not look copied.
- Add life: birds (`bird(x,y,s,flap)` with a flap value that changes over time), butterflies, a sun, drifting clouds.

## Energy effects (v1.1, `Props.Fx`)
- `Fx.shake(age, amp, freq, decay)` → `[dx, dy]` offset. Apply it to a group with `transform="translate(dx,dy)"`.
- `Fx.impact(age, x, y, s)` starburst for 0.5 s after a hit (`age` = seconds since the hit). Place it on a joint with `R.where`.
- `Fx.dust(age, x, y, s)` puffs under feet on landings and kicks (0.6 s).
- `Fx.speedLines(t, cx, cy, n, seed, r0, r1, col)` radiating lines for speed.
- `Fx.wipe(t, t0, dur, col)` a full-frame colour wipe covering the cut. Put one at every cut.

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

## Story sound (v1.2): `window.STORY` and `scripts/cues.js`
```js
window.STORY = {
  duration: 15, beds: ['field', 'stadium'], fade_in: 0.4, fade_out: 1.0, seed: 7,
  steps: { period: 0.62, ranges: [[2.0, 5.0]], surface: 'grass' },   // footsteps while someone runs on screen
  cues: [ { t: 5.46, type: 'kick', pan: -0.3, gain: 0.7 }, { t: 8.0, type: 'cheer', dur: 4 }, { t: 0.1, type: 'rotor', dur: 2.6 } ]
};
```
- Cue times are the frame where the action happens (the foot hits the ball at `t0 + the move's impact time`).
- Types: `kick punch bounce clap cheer(dur) bonk land swish rotor(dur)` plus the older `step sniff whoosh pop boing thud toucan bird chime`.
- Beds: `field` (wind, birds, distant crowd), `drone` (rotor hum), `tension` (heartbeat), `stadium` (crowd) plus the older ones.
- `cues.js` checks every type, bed and time before writing the sound spec, so a typo fails early.

## 3D world look (v1.4): `scripts/depth.js`
See `templates/town_square_depth_scene.js`. Frame order: `D.begin()`, sky, ground fill under the horizon, `D.paving`,
`D.groundShadows` (polygons returned by every builder), character shadows (`D.charShadow`), depth-sorted items, `D.grade()`,
wipes, captions; `innerHTML = D.defs() + g`. The sun is `D.SUN` (front-left, high): facades facing the camera are lit and
shadows fall back and to the right. A 9 s clip renders in about a minute.
