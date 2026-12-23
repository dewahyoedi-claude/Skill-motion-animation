# Drawn cartoon look (only when the user asks for it)

The standing rules, crew, rig and safety rules are in `../SKILL.md` and apply here too. Paths below are relative to the skill folder.

## Drawn cartoon look: detailed 3D world (only when the user asks for the cartoon look)
In the drawn look, every video, still and thumbnail must look like `templates/town_square_depth_scene.js` (the approved reference look).
The user approved this look and asked for it on all drawn videos:
- **The crew stay flat 2D, outlined characters**; **the world is real 3D geometry** built with `window.Depth` (`scripts/depth.js`),
  seen through a `World3D` camera. No flat painted backdrops, no 2D `Props.*` drawings as the main set dressing.
- **Detail on everything big**: buildings with shaded faces, facade bricks or texture, recessed windows (reveals, sills, lintels),
  cornices, roofs (tiles, chimneys) and doors; props as solids (`D.box`, `D.lathe`, `D.sphere`, `D.cone`, `D.lamp`, `D.tree`…);
  textured ground (`D.paving` or an equivalent textured floor).
- **One sun** lights every face (`D.shade`) and casts every shadow: builders' `shadow` polygons through `D.groundShadows`,
  and each character's `D.charShadow`.
- **Everything sharp: no depth-of-field / focus blur** (leave `D.lens` aperture at 0) unless the user asks for it in that request.
- **Show the 3D**: in every video, use at least one camera move that turns or rises through the set (orbit, crane, drone, tracking
  with parallax), and put a solid 3D prop near the camera in at least one shot.
- **Other settings** (jungle, beach, market, classroom, home, stadium…): build the set at the same level of detail. If `depth.js` has
  no builder for something, make it from `D.box` / `D.lathe` / `D.sphere` / `D.quad` with `D.shade`, return `{svg, z, shadow}`,
  and add it to `depth.js` (with a line in this file) so later videos can reuse it.
- Older templates (`starter`, `jungle_walk`, `action_montage`, `cinematic_drone`, `move_test`) are references for moves, camera
  and timing only; their flat-drawn sets must be rebuilt in this 3D style before use.
- Before rendering, look at preview stills and check this standard; a frame that looks flat fails it.

## Requirements
Node with Playwright (`require('playwright')`), ffmpeg, Python 3 with numpy + scipy (`pip install numpy scipy`).
Check they exist before starting; install only what is missing.

## Workflow

1. **Agree the brief before rendering anything.** Confirm: story / beats, which crew members, outfits, setting,
   length (Shorts: 15–60 s), sound (ambience only, or with SFX; narration only if the user asks), whether it needs a
   3D camera or action beats, and anything they said not to do. If the user says "don't make the video before I
   confirm", show options or stills and stop.
2. **Plan shots** in a table: time, shot length, who, move, expression, outfit, camera, transition. Use the pacing
   rules below. Never two identical camera moves in a row; keep every character doing something (idle breathing
   counts); no frozen poses over ~1.5 s.
3. **Write the scene** as a scene file (contract in `references/scenes.md`). Build the set in the required detailed 3D look
   (see "Drawn cartoon look" above), starting from `templates/town_square_depth_scene.js`. The other templates show moves and camera work:
   - `templates/starter_scene.js`: simple stage plus a list of beats. Best for most stories.
   - `templates/cinematic_drone_scene.js`: **cinematic story** (v1.2): drone descent, low-angle tracking, Dutch tilt, dolly zoom (Vertigo), orbit, close-up, drone pull-up. Its sound follows the story (see below).
   - `templates/action_montage_scene.js`: **3D action template**: a moving perspective camera, a tiled floor, depth-sorted
     props, eight fast shots with impacts, shake, speed lines and wipe cuts. Copy it for energetic or action episodes.
   - `templates/town_square_depth_scene.js`: **3D world look** (v1.4, required for every video, the approved reference): flat outlined crew in a detailed, sun-lit 3D town square, with an orbit and a crane-up. See "3D world look" below.
   - `templates/market_scene.js` + `market_sound.json`: street-market episode (food stalls, sizzle and chew sounds); flat set, rebuild it in 3D.
   - `templates/jungle_walk_scene.js`: full parallax forest episode (5 camera moves, leaf wipes, sniffing animals).
     Copy it for nature episodes; swap `CAST`/`OUTFIT`.
   - `templates/moves_gallery_scene.js`: every human move on one sheet. Use it to check a new move or pose.
   - `templates/move_test_scene.js`: every move and prop (table, ladder, chair, coconut, banana, puff, stars, notes).
4. **Preview stills** of key moments and look at them yourself before rendering the whole clip:
   `node scripts/render.js scene.js --preview 1.5,6,12.4 --outdir preview`
   Check: feet on the floor, hands not covering faces, props not hiding the action (close-ups hide foreground
   props), nobody cropped, text inside the safe zone (not in the bottom 20% or at the right edge, where the Shorts UI sits).
5. **Sound that follows the story**: put the cues in the scene's `window.STORY` block (kick, cheer, bounce, rotor, swish…), each at the frame where the action happens, then run `node scripts/cues.js scene.js sound.json && python3 scripts/soundscape.py sound.json sound.wav`. The same file holds the moves and the camera, so the sound cannot drift from the picture. Older hand-written specs still work: `python3 scripts/soundscape.py spec.json sound.wav`. Beds: `jungle forest beach rain
   night city market room field drone tension stadium`; effects: `step sniff whoosh pop boing thud toucan bird chime kick punch bounce clap cheer(dur) bonk land swish rotor(dur) sizzle(dur) chew`. Time every effect to the
   scene (footsteps from the walk period, a whoosh on each cut, a thud on each impact, a pop on outfit changes).
6. **Render**: `node scripts/render.js scene.js out.mp4 --audio sound.wav` (1080×1920, 30 fps, H.264, AAC,
   loudness-normalised to −16 LUFS). Then pull 4–6 frames from the MP4 with ffmpeg and inspect them.
7. **Deliver**: the MP4, a thumbnail frame (the most expressive moment), a title under 60 characters, a 2–3 line
   description, and hashtags (`#LifeToonDaily #Shorts` + 3–6 topic tags). Never upload or post anywhere unless the
   user explicitly asks.

## Camera language (v1.2, `World3D`)
- **Drone**: a high camera (`y` 900–1500) with `pitch` 60–85 looks down on the whole field. Descend to ground level
  with a keyed move (`W3.keyCam`), and pull up again to end on a wide picture. Pair with a `rotor` cue for the whole move.
- **Low angle**: `y` 20–40 with `pitch` −3 to 0 makes characters heroic. Track a runner by moving `x` with the subject.
- **Dutch angle**: `roll` in degrees tilts the picture (6–10° for tension). Use it on the key action, then level it.
- **Dolly zoom (Vertigo)**: `W3.dollyZoom` moves the camera and changes focal length `f` in proportion to the distance,
  so the subject keeps its size while the background stretches.
- **Orbit**: move `x` and `z` on a circle and set `yaw` towards the middle; keep `pitch` fixed.
- **Cuts**: every cut between camera segments gets a wipe (`Fx.wipe`) plus a `swish` cue.
- Keep the floor under the camera: `cam.floor(... Math.max(zMin, cam.z + 320), ...)` avoids near-plane artefacts when the
  camera is low; a green ground rect under the floor hides any remaining gap.

## 3D world look (v1.4, `window.Depth`, `scripts/depth.js`)
The crew stay flat, outlined 2D characters; the *world* is real 3D geometry lit by one sun, everything sharp (no focus blur).
Required on every drawn-look video (see "Drawn cartoon look"). Template: `templates/town_square_depth_scene.js`.
- Call `D.begin()` first in `frame(t)` and set `innerHTML = D.defs() + g` (filters and gradients are made on demand).
- **Buildings**: `D.building(cam, {x, z, w, h, d, brick, trim, roof:'gable'|'flat', roofCol, chimneys, shutters, door, portico, tower})`:
  shaded faces, facade bricks, quoins, recessed windows with reveals, sills, lintels and keystones, cornices, tile roofs,
  balustrades, columns, a clock tower. Side faces show their own windows when the camera moves round.
- **Round solids**: `D.lathe(cam, {x, z, prof:[[r,y],...], cols})` revolves a profile; ready-made `D.cone`, `D.lamp`, `D.bollard`,
  `D.tree` (shaded sphere foliage), `D.bench` (boxes), `D.cylinder` (tiered fountain; `open: depth` gives a brick shaft with ladder rungs, like a manhole or well).
- **One sun**: every builder returns `{svg, z, shadow}`; draw all `shadow` polygons with `D.groundShadows(cam, list)` after `D.paving`,
  then each character's `D.charShadow(...)`, then the depth-sorted items. Faces are lit with `D.shade(col, normal)`.
- Show off the 3D with camera moves that turn the set: orbits, crane-ups, a long lens (`f` 1250–1450) for big backgrounds,
  and a solid prop close to the camera (fountain, cone).
- Optional: `D.lens({ aperture, focus })` adds depth-of-field blur, but only use it if the user asks for it.

### More sets (v1.6, `scripts/depth_sets.js`, loaded after depth.js)
Example: `episodes/2026-12-07_buried_cities/scene_src.js` (8 sets: city, river valley, Pompeii, layered block, desert, tomb, dig, cutaway).
- **Terrain**: `D.terrain(cam, {x0,x1,z0,z1,step,h:(x,z)=>y,col:(x,z,y)=>color,water,waterCol})` returns depth-sorted quads.
  Push them into the same item list as buildings: raising `h` over time buries things (flood silt, ash, dunes).
- **Cut-aways**: `D.section(cam, {x0,x1,z,d,yb,layers:[{y0,y1,col,tex:'soil'|'gravel'|'rubble'|'ash'}],glow:{i,a}})` draws lit strata;
  embed finds with `D.sectionKit` (`wall pot road pipe column coins mosaic beam bones`). Add the section as the *front-most* item
  (`z: -1e9`) when the camera is below ground, so it hides the bases of everything behind the cut.
- **Builders**: `room` (interior), `tower` (modern glass), `hut`, `roman` (houses, shops, `ruin`), `temple`, `mountain`, `plume`,
  `pylon`, `obelisk`, `ecol` (papyrus column), `palm`, `vase`, `chest`, `sarcophagus`, `bucket`, `tent`, and flat background people `extra`.
- **Screen effects**: `rain`, `ash`, `sandWind`, `rays`, `motes`.
- **Builders draw at y = 0**: for a raised floor, project with a camera shifted by the floor height (`{...cam, y: cam.y - floor}`).

### Props (v1.7, `scripts/depth_props.js`): fill every set, nothing should look empty
- City: `car` (moving traffic), `roofKit` (AC units, water tank, vents, antenna), `rail`, `crosswalk`, `sidewalk`, `hydrant`, `bin`, `billboard`.
- Countryside: `fence` (follows terrain), `field` (crop rows), `haystack`, `boat`, `reeds`, `rock`; `D.tree(cam, x, z, s, pal, true)` has no planter.
- Roman: `awning`, `cart`, `fountainR`, `plant`, `amphoraRack`. Egypt: `colossus`, `sphinx`, `flag` (waving), `glyphs` (carved wall marks).
- Dig: `ladder`, `scaffold`, `wheelbarrow`, `sieve`, `tape`. Screen life: `smoke`, `birds`, `dust`, `sunGlare`.
- Rule of thumb: every shot has a foreground prop, people or animals moving in the midground, and a detailed skyline or backdrop
  (pyramids, a volcano, towers). Busy sets render slower (about 2 to 3 frames a second), so preview stills before the full render.

### Voices and music (v1.7)
- Energetic delivery: Kokoro speed about 1.3 to 1.4, a small pitch lift (resample 25/24), presence EQ and soft compression
  (`episodes/2026-12-07_buried_cities/tts.py`). Keep gaps between lines short (about 0.12 s).
- Score every scene with its own cue that matches the place and the moment (`episodes/2026-12-07_buried_cities/mix.py`):
  city brass theme and drums, pastoral flute, storm tremolo and timpani, Roman fanfare, eruption choir and taiko, marimba build,
  Egyptian oud and doumbek, tomb harp and ney, discovery celesta, finale reprise. Keep the score clearly audible (v1.8: about 7 dB under the voices while they speak, 4 dB between lines; light ducking 0.72, soft clip, loudnorm to -14 LUFS at the mux).

## Pacing and energy (default for action or "energetic" briefs)
- Cut every **0.8–1.6 s**. Each shot does one thing: one move, one camera idea.
- Every cut is a **wipe** (`Fx.wipe`), a flash or a whip, and gets a matching whoosh or thud in the sound spec.
- Strike moments (kick, punch, landing) get `Fx.impact` plus `Fx.shake`; landings get `Fx.dust`.
- Fast motion gets `Fx.speedLines`. Use it for jabs, flips and runs, not for calm shots.
- Vary the camera between shots: side profile, low angle, high angle (pitch 20+), drone, Dutch tilt, dolly zoom, orbit.
- Ease the camera between shots, but keep the characters' motion sharp: `keyed` already gives smooth splines.

## 3D world and props
- `window.World3D` (`scripts/world3d.js`): `cam = World3D.camera({x,y,z,yaw,pitch,f,cx,cy})`, then
  `cam.billboard(x,0,z)` → `{sx, sy, s, z}`: draw a character at `sx, sy` with `scale × s` and sort by `z`.
  `cam.floor(...)` draws the tiled ground; `cam.box(...)` draws a solid box with only its visible faces.
  Characters are flat billboards: they gain depth from position, scale and camera motion, not from being rotated in 3D.
  Only the `turn` pose param rotates a figure in depth.
- `window.Props` (`scripts/props.js`): `tree(kind: round|pine|palm|tall)`, `bush`, `rock`, `flowers`, `grass`,
  `mushroom`, `cloud`, `bird`, `butterfly`, `bench`, `lamp`, `fence`, `signpost`, `puddle`, `crate`, `barrel`,
  plus `scatter(seed, n, box, fn)` and `rng(seed)`. Always use `rng`, never `Math.random`.
- `Props.Fx`: `shake`, `speedLines`, `impact`, `dust`, `wipe`.
