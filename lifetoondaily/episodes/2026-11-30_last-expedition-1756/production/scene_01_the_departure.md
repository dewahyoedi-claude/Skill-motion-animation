# SCENE 01 — THE DEPARTURE

**Status:** ✅ animated and test-rendered (`renders/scene01_departure_test.mp4`, 7.0 s, 1080×1920, 24 fps, SFX only, no VO yet)
**Scene code:** `scenes/scene01_departure.js` · **SFX spec:** `audio/scene01_sfx.json`

| # | Field | Specification |
|---|---|---|
| 1 | Title | The Departure |
| 2 | Duration | 00:00.0 – 00:07.0 (7.0 s, 168 frames @ 24 fps) |
| 3 | Story purpose | Hook + introduction: a lone man with a secret map leaves the known world |
| 4 | Location | A European harbour, 1756 (unnamed; a Dutch/North-Sea style port) |
| 5 | Environment | Stone quay with crates, barrels, an iron bollard, coiled rope and an oil street lamp; gabled brick merchant houses and a church spire across the water; far quay with dockworkers; anchored ships; a three-masted merchant ship moored at the quay with a wooden gangplank |
| 6 | Start position | Jake (as the explorer) enters frame-left on the quay, x = 100 |
| 7 | Start pose | Mid-stride walk, side view facing right, chin slightly raised, satchel at hip |
| 8 | Primary action | Walks along the quay → settles to a stop and turns to camera → brings up and unfolds the map → reads → tucks the map → checks the compass → looks to the ship → walks up the gangplank |
| 9 | Secondary action | Weight dip before lifting the map (anticipation); breathing; head bob in the walk; coat tails swing with the legs; satchel rides the hip; body leans forward on the ramp; compass needle swings and settles |
| 10 | Facial expressions | Curious (walking) → neutral → focused reading (eyes down, one brow lowered) → small smile at the compass → determined, eyes locked on the ship |
| 11 | Object interactions | Parchment map (unfolds from 35% → 100% between the hands, dotted route and red ✕), rolled map in the left hand, brass compass in the right palm, gangplank (feet follow its slope) |
| 12 | Environmental animation | Rolling water lines, the ship rocking 1.2°, pennants flapping on each mast, gulls flying, drifting clouds, the swinging lamp, dockworkers carrying crates on the far quay |
| 13 | Camera framing | Extreme-wide harbour establishing → medium (waist-up) on the map/compass → wide follow on the gangplank |
| 14 | Camera movement | 0–2 s slow drift and settle (establish); 2–3.2 s dolly in to medium (the map is the story object); 4.75–7 s follow-pan and pull out as he climbs (reveals the towering ship) |
| 15 | Lighting | Late-morning sun, warm cream haze near the horizon, soft cool sky; gentle vignette |
| 16 | Image prompt (external tools, **not executed**) | see below |
| 17 | Image-to-video prompts (external tools, **not executed**) | see below (split into 3 shots) |
| 18 | Voice-over | "Year 1756. One man left civilization behind, chasing a legend no one believed." (subtitles 0.35–6.85 s) |
| 19 | Sound effects | Harbour waves and wind, gulls ×3, footsteps on stone (walk period 1.1 s), parchment rustle (2.55 s), compass click (3.75 s), soft hull creaks, rising whoosh into the cut (7.0 s) |
| 20 | Music | Starts at 0.0: low strings swell with a lonely horn motif (score to be composed for the full timeline) |
| 21 | Ending pose | Halfway up the gangplank, leaning forward, mid-stride, eyes on the deck |
| 22 | Transition | Rising whoosh + white flash → SCENE 02 storm (flash doubles as the first lightning strike) |

## Animation breakdown (beginning → middle → end)

| Time | Beat |
|---|---|
| 0.00–2.00 | **Walk:** heel-strike cycle (1.1 s), arms counter-swing, coat follows; the camera settles on the harbour |
| 2.00–2.25 | **Stop + anticipation:** turns to camera, a small weight dip (−6 units) |
| 2.25–2.95 | **Unfold:** both arms rise; the map opens from a folded strip to a full sheet; eyes drop to it |
| 2.95–3.55 | **Read:** focused brows, breathing, a slight sway |
| 3.55–3.90 | **Swap:** the map rolls into the left hand; the right hand lifts the compass to chest height |
| 3.90–4.25 | **Check:** eyes down on the needle, which overshoots and settles; a small satisfied smile |
| 4.25–4.75 | **Decide:** eyes snap toward the ship, brows set, blink at 4.5 s |
| 4.75–7.00 | **Board:** turns side-on, walks to the gangplank, leans 8° into the slope, feet tracking the incline |

## 16 · Image-generation prompt (for Higgsfield / any reference-capable model; attach `host_cartoon_sheet.png` as the character reference)
```
Vertical 9:16 cinematic 2D cartoon frame. LifeToon Daily host Jake: adult man ~30, fair peach skin, spiky messy black hair,
big round wire glasses, small mole under his LEFT eye, rosy cheeks, thick dark outline flat-colour style (match the reference
exactly, do not redesign). Wearing 1756 explorer clothes: black tricorne hat with gold trim, brown frock coat to the knee,
red waistcoat with brass buttons, white linen cravat, buff breeches, cream stockings, dark knee boots, brown leather satchel.
Pose: standing on a stone harbour quay, facing camera, holding an unfolded parchment map at chest height with both hands,
eyes lowered to the map. Background: 18th-century European harbour, gabled brick merchant houses, church spire, a large
three-masted wooden merchant ship with furled square sails moored behind him, wooden gangplank, barrels and crates, gulls.
Late-morning light, soft haze, gentle vignette. Medium shot, eye level. No modern objects, no text, no watermark.
```

## 17 · Image-to-video prompts (one action each; for external I2V, **not executed**)
- **01a (0–2 s):** "Jake walks from left to right along the stone quay in a natural side-view walk cycle, arms counter-swinging,
  coat tails swinging, satchel bouncing lightly. Camera slowly drifts right and settles on the harbour. Water ripples,
  pennants flap, gulls glide. Keep his face, glasses and outfit identical; no morphing."
- **01b (2–4.75 s):** "Jake stops, turns to camera, dips his weight slightly, then raises a folded parchment map and opens it
  with both hands; he reads with his eyes lowered, rolls the map into his left hand, lifts a brass compass in his right palm,
  watches the needle settle, smiles slightly, then looks off-screen right with determination. Slow dolly-in from wide to medium."
- **01c (4.75–7 s):** "Jake turns side-on and walks up a sloping wooden gangplank toward a towering sailing ship, leaning
  forward into the slope, each foot landing on the plank. Camera pans and pulls back to reveal the ship's hull and masts.
  End mid-stride halfway up the ramp."
