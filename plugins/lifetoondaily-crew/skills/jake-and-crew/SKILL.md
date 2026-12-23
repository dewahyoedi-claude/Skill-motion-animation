---
name: jake-and-crew
description: Make LifeToonDaily videos (vertical YouTube Shorts / Reels / TikToks) and stills starring the fixed 2D crew, Jake (host), Emma, Kwame and Budi, by default in the Lifetoon 3D look (realistic 3D world full of moving objects, cinematic lighting and camera, topic music on recorded instruments), made entirely in code with no AI image/video credits. Human actions (sit, lie down, push-ups, kicks, punches, flips, handshakes, high fives, throws, spins), a 3D camera, fast energetic cuts, and a drawn cartoon look on request. Use when the user asks for a Jake / Jake & friends / LifeToonDaily video, episode, short, scene, character sheet, new outfit, new pose or move, a 3D or action scene, or a new crew member.
---

# Jake & Crew (v1.10)

Every video uses the same four characters, drawn by `scripts/toonrig.js`. Their faces, hair, skin, build and colour
palette are **locked**: never redraw them by hand or describe them to an image model. Only the outfit, pose,
expression, scene and camera change per story.

| Character | Identity (locked) | Default outfit |
|---|---|---|
| **Jake** (host) | fair skin, spiky black hair, big round glasses, mole under his LEFT eye, rosy cheeks | `jake_explorer` |
| **Emma** | fair skin, freckles, wavy auburn shoulder-length hair, green eyes, small gold earrings | `emma_casual` |
| **Kwame** | dark brown skin, short coily hair, short full beard, tall and broad | `kwame_casual` |
| **Budi** | warm tan skin, neat side-parted black hair | `budi_casual` |

Reference picture: `assets/crew_wardrobe.png` (all four in every outfit, plus side views).

## Default look: Lifetoon 3D (user's standing rule)
The user wants this skill to match Lifetoon 3D exactly. **Every new Jake & crew video is made in the Lifetoon 3D look**: read
`../lifetoon-3d/SKILL.md` and follow its workflow, sets, lighting, music and renderer, with the crew from this skill drawn on top in 2D.
Use the drawn cartoon look (the SVG `Depth` world below) only when the user asks for a cartoon or a quick drawn draft.

## Living 3D scenes: realistic 3D world, 2D crew, everything moving (user's standing rule, every video)
The user asked for this look and wants it kept: **"3D realistic visuals, full of relevant objects that are active, cinematic camera
movement, but the characters stay the same 2D"**, and **"visual objects must be dynamic and active"** (background farmers carrying
water, chickens running, leaves falling, a tractor driving past).
1. **World**: realistic 3D set with real materials, light, shadows and scale. **The crew keep their exact flat 2D design.**
2. **No dead background.** Every outdoor or busy shot shows at least **5 things moving at once**, in three depths:
   near (falling leaves, grass in the wind, butterflies), middle (animals running or pecking, workers, water), far (vehicles with dust,
   smoke, wind pump, birds, clouds). At least **2 background people do a real job** (carry water, hoe, water plants, carry harvest).
3. **Relevant**: each moving object belongs to the topic and place (farm: farmers, tractor, chickens, sprinklers; city: traffic,
   vendors, cyclists; sea: boats, gulls, fishermen; kitchen: steam, boiling pots, hands at work). No random filler.
4. **It explains**: the key fact also happens physically in 3D (seeds land, crops grow, roots drink, a balance tips, crates fill).
5. **Cinematic camera in every shot**: drone dive, crane, orbit, dolly, push-in, low arc, a dive below ground, with a little roll.
   Never a locked-off camera, never two identical moves in a row. Aim with a look-at helper (`LA` in the template).
6. **The story stays readable**: movers pass behind the crew, never cover a face, label or subtitle, and never cross in front of the
   crew (the 2D overlay is drawn on top). Hide animals in tight top-down shots. Movement never stops during dialogue.

For the realistic 3D look use the sibling **lifetoon-3d** skill (`scripts/props3d.js`, `templates/living_farm`). In the drawn cartoon look
the same rule holds: background people, animals and objects are always doing something.

## Cinematic lighting (user's standing rule, every video)
The user asked: **"add lighting effects, and the lighting must be good"**. Flat, evenly lit pictures are not accepted.
Tools are in the sibling **lifetoon-3d** skill. Use `import * as LT from 'lifetoon/light3d.js'`:
1. **One rig per set**: `const rig = await LT.rig(L, THREE, {r: 13, cz: 5, sky})`. It gives a key light with soft shadows, sky fill, ground bounce,
   a rim light from behind, and fog, exposure and grade that match. Return `look: rig.look` from the set: `lib3d.js` then adds
   bloom on the highlights, a warm glow from the sun's side and the colour grade. The 2D crew, labels and subtitles are not touched.
2. **Light tells the story**: choose a mood per shot and call `rig.set(a, b, u)` every frame to blend two moods. Moods: `dawn`, `morning`, `noon`,
   `golden`, `gloom`, `storm`, `night`, `interior`, `studio` (cut-aways and diagrams). Failure = `gloom`, success and finale = `golden`.
   At least 3 moods in a one-minute video, changing with the story, never at random.
3. **Effects that fit the place**: `LT.shafts` (sun rays), `LT.dust` (lit dust), `LT.lamp` (lamps, torches and fires that flicker).
4. **The crew belong to the light**: wrap them in `<g filter="url(#rimL)">` (warm edge from the left; `rimR` right, `rimLc`/`rimRc` cool).
   The edge is on the side of the key light. Their colours and design do not change.
5. **Check every still**: faces and labels readable, clouds and white objects not burnt out over large areas, shadows not black, distant hills
   keep their colour (raise the mood's `far` when fog bleaches them), no banding in the sky at full size.


## Music and background sound (user's standing rule, every video)
The user asked: **"background sound must be realistic music that follows the topic"**. No synthesized beeps or sine-wave tunes.
1. **Recorded instruments**: `../lifetoon-3d/scripts/realscore.py` plays the score on sampled real instruments (FluidR3, MIT licence, free, 0 credits).
   Setup: `apt-get install -y fluidsynth fluid-soundfont-gm && pip install mido`.
2. **Topic decides the band**: `farm`, `nusantara`, `city`, `sea`, `history`, `mystery`, `space`, `sport`, `food`, `tech`, `nature`, `health`. For any other
   topic add an entry to `TOPICS` (instruments, tempo, key, chords that belong to that place or subject); do not reuse an unrelated one.
3. **Scenes decide the mood**: `RS.score([(t0, t1, mood), ...], duration, topic)` with `theme`, `light`, `rise`, `sad`, `win`, `tension`, `explain`, `finale`,
   `button`. Cue borders are the scene cuts, so music and lighting change together.
4. **Recorded ambience of the place** under the music: birds, wind and crickets (CC0) are in `../lifetoon-3d/assets/sound`. Others: CC0 only, note the source.
5. **Balance**: level the cues, then music about 10 dB under the voice and 4 to 5 dB up between lines, ambience about 22 dB under the voice. Transcribe the final
   mix with faster-whisper to confirm that every line is still understood.
Example: `../lifetoon-3d/templates/living_farm/mix3d.py`. ElevenLabs music is an option only after the cost count and the user's OK (see below).


## Drama dialogue: two methods, mockery, proof, science (user's standing rule, every story video)
The user asked for this conversation technique in every character video: **a narrator explains; one person does it the right way; another does
the same thing with a different method and honestly believes that one is right; the right one is contradicted and mocked, but in the end
proves it with a better result, and science explains why.**

**Roles**
- **Narrator**: a separate voice. Sets up the question, comments briefly on turns, gives the science. Never takes a side before the result.
- **The right one**: calm and specific, answers mockery with one short line and keeps working. Never lectures, never insults back.
- **The challenger**: same task, other method, with a reason that sounds sensible ("more seeds, more corn"). Confident, never stupid.
- **Optional onlookers**: laugh or side with the challenger, then change their minds when the result shows.

**Beats** (60 s; scale for other lengths; about 130 to 150 spoken words in all)
| Time | Beat | What happens |
|---|---|---|
| 0-4 s | Hook | The challenger's bold claim or a mocking line, already in action |
| 4-10 s | Clash | The right one disagrees. Same task, same tools, same conditions: a fair test. The narrator names the question |
| 10-20 s | Two methods | Each works their own way and says why, shown side by side |
| 20-28 s | Mockery | The challenger (and onlookers) laugh, object, doubt. **At least 2 objections or taunts**, each with a short, calm reply. An early sign seems to favour the challenger |
| 28-36 s | Turn | The result. Silence, the challenger's face drops, the right one's better result is seen, with a number or a clear comparison |
| 36-52 s | Science | The narrator explains why in 2 or 3 causes, each shown physically in the picture |
| 52-60 s | Payoff | The challenger admits it, often with a joke at their own expense; the right one shares the method, no gloating. Last line: a question for the viewers |

**Dialogue rules**
1. Lines are short (3 to 10 words), spoken language, and react to the line before: claim, objection, comeback. No speeches.
2. Tension rises line by line. Every line changes something: a new claim, doubt, laugh, sign or result.
3. Give each line an emotion (proud, laughing, doubtful, calm, shocked, embarrassed) that drives face, gesture, voice, camera, light and music:
   mockery = close-ups and a cheeky cue; doubt = quieter, cooler light; proof = golden light and the win cue.
4. **Mockery is about the method or the idea only** ("Is that a farm or a cemetery? So empty!"). Never about body, skin, origin, religion, gender,
   disability or poverty; no slurs, threats or violence. The story never rewards it: the mocker is proven wrong and makes peace.
5. **The science must be true.** Check the facts and numbers before writing; say when a figure is an illustration, and name the limits (the best
   method can depend on conditions). If the "right" method is not really better, choose another topic.
6. Follow the user's casting. Otherwise vary who is right from video to video, so no character is always the fool.
7. In the plan shown to the user, label every line with speaker, role and emotion, and mark the beats, so the drama can be approved first.

**Example (Indonesian, planting corn)**
> KWAME (bangga): "Makin rapat, makin banyak panennya!" / JAKE (tenang): "Jagung juga butuh ruang."
> KWAME (tertawa): "Itu kebun atau kuburan? Kosong begitu!" / JAKE (tersenyum): "Kita lihat waktu panen."
> KWAME (mengejek): "Lihat, punyaku sudah hijau penuh!" / JAKE (santai): "Hijau belum tentu berisi."
> NARATOR: "Tiga bulan kemudian..." / KWAME (kaget): "Lho... kok ompong semua?" / JAKE: "Punyaku penuh. Mau kuajari?"
> NARATOR: "Tanaman yang terlalu rapat berebut cahaya, air, dan nitrogen." / KWAME (malu): "Jadi... yang kosong itu otakku."

## Show the plan first (user's standing rule, every video)
**Before any production step (voice generation, sound mix, full render), always show the user, in chat and in their language:**
1. **Narration**: the narrator's full text, line by line.
2. **Visual scenes**: a table with time, setting, action, camera, on-screen text.
3. **Dialogue**: every character's lines, with who speaks and the emotion.
4. **ElevenLabs cost**: credits for the whole batch from `estimate_only: true`, the balance now and after (see "ElevenLabs voices").
5. **Scene screenshots**: a preview still of every scene (`--preview`, checked by you first), sent with SendUserFile.
Stills need no voices: build the scene on estimated line times (about 2.5 words a second) and swap in the real times later.
Then wait for the user's OK before generating voices or rendering. If the script or a scene changes afterwards, show the changed
parts and the new cost again before going on.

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
   (drawn look: see "Drawn cartoon look" above; Lifetoon 3D look: follow `../lifetoon-3d/SKILL.md`), starting from `templates/town_square_depth_scene.js`. The other templates show moves and camera work:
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

### ElevenLabs voices: always allowed, but count the cost and get the user's OK every time (standing rule)
The user always allows ElevenLabs (voices, music, sound effects, images, video) as a tool for these videos. **Every single use that
spends credits still needs a cost count and the user's explicit OK first. No OK, no generation:**
1. Finish the script first, so nothing is generated twice.
2. Work out the cost of the whole batch: call the generation tool with `estimate_only: true` for every line (one take each,
   `generations_count: 1`) and add up the credits. This costs nothing.
3. Read the balance with `account_get_usage` (`character_limit - character_count`).
4. Tell the user, before executing: number of lines, voices, total credits, balance now and balance after.
5. **Stop and wait for the user's OK**, also for one short line or a small cost. An earlier OK covers only the batch it was given for.
   Free calls (listing voices, estimates, balance) need no OK. If the balance does not cover the batch, say so.
6. Count again and ask again before any retake or extra line, and report the credits really used at delivery.
Indonesian voices used so far: Jake `v06ZpJruknpt3roPZg4p` (Daiyan), Kwame `RWiGLY9uXI70QL540WNd` (Putra), narrator
`Vlt4jqnoS3W7eyQdofEJ` (Kalila), model `eleven_v4`. Example: `episodes/2026-12-23_lomba_jagung/`.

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

## Using the rig (quick reference)
```js
const R = window.ToonRig;                       // in scene files (Node: require('./scripts/toonrig.js'))
R.draw('emma', { x, y: FLOOR, scale: 1, facing: 1, pose: R.MOVES.run(t), expr: 'determined', outfit: 'emma_explorer', blink, t })
R.where('budi', sameOpts, 'wrist_f')            // joint position on screen: hold props, aim speech bubbles, place impacts
```
- Side-view moves: `idle walk run sneak jump crawl climb sitChair sitGround sitFloorCross kneel lieProne pushUp squat
  kick punch handshake highFive throwBall flip point waveSide pickup slipFall`.
- Front-view moves: `idleFront waveFront cheer dance(t,T,variant) talkFront jumpFront shrug spinFront`.
- Expressions: `neutral happy laugh surprised curious sad scared angry thinking determined dizzy talkA talkO` + `blink`.
- Talking: alternate `talkA`/`talkO` about 8 times a second while the line plays; `talkFront` adds hand gestures.
- **Audio-driven lip-sync (v1.6)**: with real voice takes, use `expr.mouth = 'vis'` and `expr.vis = {open, wide, round, teeth}` (0..1)
  per frame, measured from the audio (see `build_timeline.py` in the buried-cities episode). Only the speaker gets `vis`;
  the listener keeps a closed mouth (`smallsmile`, `flat`), blinks, nods and looks at the speaker.
- Smooth poses: `R.keyed(t, [[time, pose], ...])` is a Catmull-Rom spline (velocity continuous at every key).
  New poses: `R.pose({...})`; details and angle conventions in `references/moves.md`.
- Front view 3D turn: `pose.turn` (radians). The figure squeezes to a sliver and mirrors past 90°.
- Outfits and new ones: `references/outfits.md`. Characters and crew members: `references/characters.md`.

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

## Rules
- **Consistency first.** Use the rig's characters as they are. A new look is a new *outfit*, never a changed face, skin,
  hair or body. Changing a character's identity needs the user's explicit OK, then update `toonrig.js` and the
  reference sheet (`scripts/sheet.js`) so every later video matches.
- **Respectful clothing and settings.** Dress characters in everyday clothing that is accurate for the place and era; no
  costume-shop or caricature versions of a culture. Ceremonial or religious dress appears only when the story is about
  that occasion. Ethnicity is never a joke or a punchline.
- **Facts.** If an episode teaches history or culture, research it, keep sources, and mark legends as legends.
- **Safety in action.** Stunts stay cartoon-safe: no real weapons, no content that teaches harm, no imitation of
  dangerous real-world acts. Keep kicks and punches clearly playful, with no one hurt.
- **Never ship** a render whose world looks flat (painted backdrop, flat props, no shading or shadows) or uses focus blur the user did not ask for. **Never ship** a render with: a face covered by a hand for more than a moment, a character floating or sinking
  through the floor (check push-ups and sitting on the floor), a cropped head during a key line, a scene error in the
  render log, audio out of sync, or a foreground prop hiding the action.
- Work in a project folder (`episodes/<date>_<slug>/`): scene.js, sound.json, preview/, final MP4, post text.
