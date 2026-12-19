---
name: lifetoon-standard
description: The LifeToonDaily house standard for every new video: a 60-second vertical Short (1080x1920, 60 fps) in the approved style of the Komodo, Lake Toba, Sarung and Klakson episodes. Realistic three.js PBR sets with real 3D animals and objects, the flat 2D cartoon Jake as host and sole narrator (free Kokoro am_liam voice), real Wikimedia Commons photos, map dives, animated fact cards, a fact chip, cinematic camera moves, word-by-word Bahasa Indonesia captions, an original score, a thumbnail and copy-ready SEO in chat. Use for ANY LifeToonDaily / Jake / Lifetoon video, Earth fact, history, culture, animal, place or lifestyle explainer, topic suggestions for the next video, or when the user says "like the Komodo / Toba / Sarung / Klakson video".
---

# LifeToonDaily standard (v1.0)

The channel owner approved **all** of these and asked for this style on every new video:
"I like the visuals, narration, camera angles and every detail of the Komodo, Lake Toba, Sarung and Honk videos."
Reference episodes are in the `jake-and-crew` repository: `episodes/2026-12-19_komodo`, `2026-12-18_danau_toba`,
`2026-12-15_sarung`, `2026-12-16_klakson`. Look frames: `assets/look_*.jpg`; thumbnails: `assets/thumbnail_*.jpg`.

This skill sets the **standard and the workflow**. Its tools come from the sibling skills in the same plugin:
**lifetoon-3d** (`../lifetoon-3d`: `render3d.js`, `lib3d.js`, asset fetcher, PBR/HDRI/model catalogue) and
**jake-and-crew** (`../jake-and-crew`: the locked crew rig `toonrig.js`). Read their SKILL.md once for the APIs.
The complete working episode to copy is `templates/episode/` (the Komodo episode).

## The owner's rules (always)
- **Reply in Bahasa Indonesia.** On-screen text (cards, pills, labels, fact chip) is in English; captions are Bahasa.
- **Show first.** Before music, before the thumbnail and before the final render, send a contact sheet of preview stills
  and wait for "ok / lanjut". The order is: preview sheet -> fixes -> music sample -> thumbnail -> final render -> SEO.
- **Voice: free and local only.** Kokoro TTS (`/opt/ttsenv/bin/python tts.py`). **Never ElevenLabs** or any paid voice service.
  Jake = `am_liam`. **Jake is the only narrator.** Other characters (rangers, villagers, Budi, Emma, Kwame) may appear,
  silent, as extras. The Jake + Budi dialogue format (Sarung, Klakson: Jake explains, Budi adds a short punchline,
  Budi = `am_fenrir`) is used only when the owner asks for it.
- **Characters stay flat 2D cartoons** (the locked crew designs). Everything else should look as real as possible:
  animals, objects and places are real 3D (procedural PBR models such as `dragon3d.js`), not 2D drawings. Small
  infographic icons inside cards may stay graphic.
- **No focus blur**, no religious framing and no religious audio, no real brand logos.
- **Titles, captions and on-screen text never use the word "why"** (or "kenapa/mengapa" as a hook word), but stay catchy.
- **Render only the Bahasa-caption version** (`TL.subLang = 'id'`). No English-caption render unless asked.
- **SEO goes in chat**, never in a file: title, description, hashtags and tags as separate copy-ready code blocks.
  Credit every Wikimedia photo (title, author, licence) in the description.
- Never upload, post or publish anywhere unless asked. Never create a pull request unless asked.
- Keep the owner's personal details out of everything sent to outside services.

## Format
- 55 to 60 s, 9:16, 1080x1920, **60 fps final**, 2-pass about 10 Mbit/s, AAC 192k, loudness -14 LUFS.
- 8 scenes, 1 or 2 narration lines each (about 11 lines, 140 to 160 words, 42 to 45 s of speech). The hook is line 1, the
  last line ends with "Follow for more Earth facts!" (or a topic-fitting variant), then the LIFETOON DAILY end card.
- Topic types that work: Earth facts about Indonesian places and animals (Komodo, Toba), culture and history (Sarung),
  everyday Indonesian life explained (Klakson, Tidur Siang). Educational first: every scene teaches one concrete fact
  with a number, a place, a name or a cause.

## Narration (lines.json)
One object per line: `{id: "s3a", who: "jake", en, tts, en_sub, id_sub}`.
- `en`: punchy, concrete, spoken English; numbers as words in `tts`, digits in subtitles.
- `tts`: phonetic spellings for local names so Kokoro says them right ("Koh-moh-doh", "Rin-cha", "Sah-moh-seer").
- `id_sub` / `en_sub`: the captions, with `*keywords*` (shown yellow). The Bahasa caption is a natural translation,
  not word for word.
- Facts must be accurate and current (check with a web search when unsure; prefer "scientists found", "about", "almost").

## Visual standard (every scene)
1. **Real 3D set** for the place (lib3d: scanned ambientCG PBR ground, HDRI sky, sun shadows, fog, Poly Haven models,
   procedural terrain with vertex colour, sea, grass tufts, palms, huts...). Foreground, midground and a deep backdrop.
   Darken pale terrain (no washed-out "sand dunes"), avoid mossy or white ground, no visible square patches.
2. **Jake** in a story-matched outfit (explorer hat for nature), standing in the set, gesturing to the facts
   (`GEST.present / wide / point / up / shrug / thumbs`), feet above the subtitle zone, nothing 3D in front of him.
3. **A real thing happens**: an animal walks, lunges, climbs; water rises; a volcano erupts; a map dives in.
4. **Real photos** from Wikimedia Commons: 6 to 9 per video, shown as a tilted polaroid card with a red "REAL PHOTO"
   tag, a title and the credit line (`photo()` in shots.js). Scene 1 opens on a full-screen photo with Jake popping in.
5. **Maps** in the Tidur Siang / Toba style (`make_map.py`): Natural Earth 10m coasts, political tint, labels, a sharp
   high-resolution inset for the small area, pins, dashed routes, island rings that pop as each name is spoken.
6. **Infographic cards** (`CARD`, `badge`, `pill`, `callout`): scales, counters, myth vs fact, timelines, comparisons.
   Card titles must fit inside the card (keep them short).
7. **Fact chip** top-left: "<TOPIC> FACT i/8" with a 2 to 3 word label per scene.
8. **Captions** word by word (each word appears as it is spoken, keywords yellow), at most 2 lines, lower third.
9. Hard cut with a short white flash between scenes, a soft vignette, fade in and out.

## Camera language
Every shot moves (`W3.keyCam` keys `K(t, x, y, z, yaw, pitch, f)`, metres): slow push-ins, low ground-level close-ups on
an animal's head, drone pull-backs over a lookout, map dives from 110 m down to 7 m, a crane up a tree trunk, a two-shot
of Jake and the subject for cards. Change angle at least every scene; never put the camera inside terrain or a model.

## Workflow
1. **Topic and script**: propose topics when asked (several, with a one-line hook each). Write `lines.json`.
2. **Copy the template**: `cp -r <this skill>/templates/episode <repo>/episodes/<date>_<slug>`.
3. **Voice**: `/opt/ttsenv/bin/python tts.py` -> `audio/*.wav`; **timeline**: `python3 build_timeline.py`
   (scene pre-gaps `PRE`, writes `timeline.js` with `subs` and `subs_id`, and `dialogue.wav`).
4. **Photos**: find files with a web search restricted to commons.wikimedia.org (the Commons API often answers 429),
   read each file page for author and licence (CC BY, CC BY-SA, public domain only), download
   `Special:FilePath/<name>?width=1600` slowly into a fresh empty folder, then
   `python3 -I scripts/prep_photos.py <dl> <ep>/photos list.tsv` (re-encodes, writes `photos/credits.json`).
   Reject photos that are unclear, banners, mating or gore.
5. **Maps**: adapt `make_map.py` (bounds, labels, inset) -> `~/.cache/lifetoon3d/maps/*.jpg`.
6. **Assets**: list textures, HDRIs and models in `assets.json`, then `python3 ../lifetoon-3d/scripts/fetch_assets.py assets.json`.
7. **Sets** (`sets3d.js`, one builder per set, `update(t, shot)` animates) and **shots** (`shots.js`: `SETMAP`, `EP`
   layout shared with the sets, cameras, Jake, cards, photos, captions). Real 3D creatures: follow `dragon3d.js`
   (a lofted body that bends every frame, muscular lathe limbs, toes and claws, jaw, eyes with lids, canvas skin with bump,
   ground following; shots push per-frame descriptors into `shot.kd`).
8. **Preview**: `node ../lifetoon-3d/scripts/render3d.js . --preview 2,3.5,7,... --outdir <scratch>/prev`, then
   `python3 scripts/contact_sheet.py <scratch>/prev sheet.jpg 6`. Look at every frame yourself, fix, repeat, then send the
   sheet with a scene-by-scene summary in Bahasa and wait.
9. **Music** (after approval): `python3 mix.py` -> `mix.wav`. An original score written as MIDI and played with
   **MuseScore_General_Full.sf3** (fluidsynth): a cue per scene matched to the action (taiko hits on key words, pings
   for names and numbers, a warm ending), synthesized SFX (ambience, footsteps, whooshes, a camera shutter per photo),
   music ducked about 8 dB under Jake. Send an m4a sample and wait.
10. **Thumbnail** (after approval): `--preview <t> --nosubs --outdir thumb_src`, then `python3 make_thumb.py ...`:
    the strongest real photo with Jake, a 3-line two/three-colour title (no "why"), a small inset of the 3D scene with a
    number label, a coloured tag at the bottom. Send and wait.
11. **Final render** (after approval): `scripts/render_final.sh <ep> <name>` launched detached
    (`setsid nohup bash ... > log 2>&1 < /dev/null & disown`; it takes 1 to 1.5 h) and waited on with a background
    until-loop on the log. Check duration, 60 fps, bitrate and loudness, look at a frame, then send the mp4 and thumbnail.
12. **SEO in chat**: title (Bahasa, catchy, an emoji or two), description (hook, 6 to 8 emoji fact bullets, follow line,
    photo credits, "Musik dan efek suara orisinal. Animasi oleh LifeToonDaily."), hashtags (about 8, #Shorts last), tags.
13. Commit and push the episode files (wav and mp4 are gitignored) to the session's development branch.

## QC before sending a sheet
- Every scene: a moving camera, a real 3D subject doing something, Jake visible and not overlapped, a fact on screen.
- No pixelated map edges in frame, no camera underground, no floating or sunken models, no square ground patches.
- Animals and objects at a readable size; the subject is never hidden behind a photo card or a silent extra.
- Text inside its card, captions never covering the key action, the fact chip counting 1/8 to 8/8.
- Photos credited on the card and in the SEO description.
