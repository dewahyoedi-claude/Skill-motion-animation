# Set recipes (from templates/episode/sets3d.js)

Each builder is a function in the template; copy it and change positions, materials and timing.

| Set | Builder | What it contains | The 3D event |
|---|---|---|---|
| Modern city + cut-away | `city(L, THREE, {cut, glow})` | 9x9 blocks 40 m apart: facade towers on shop-floor glazing, roof slabs with AC units and tanks, kerbed paver sidewalks, asphalt with dashes and zebra crossings, street lamps, trees, hydrant, benches, 18 moving procedural cars (clearcoat paint, glass cabin, wheels, lights). Hero rooftop: deck, parapets, painted helipad, water tank, stair hut, planters, rail | A strata box behind the cut plane (road base, medieval fill, Roman level, oldest clay, bedrock) with ruins sticking out of the face: sewer pipe, stone foundations, mosaic ledge, broken columns, amphorae, mudbrick walls, pots, chest, boulders. `front` group = everything in front of the cut, hidden underground. Layer glow via emissive |
| River village | `village` | Height-field hills, a river bed, round mudbrick huts with thatch cones and doors, crop rows, fence, haystacks, moored boats, trees, shrubs, rocks, hearth smoke | Water plane floods and drains (muddy tint), a mud terrain rises with a mask to bury the huts, a transparent grass copy fades in and saplings grow (regrowth), storm and day/night via sky, env and sun intensity |
| Roman town | `pompeii` | Basalt street, travertine kerbs, stepping stones, two-storey plaster houses with red dados, tiled overhangs, doors, shutters, shop counters with amphorae, striped canvas awnings, a portico, fountain, cart, temple with pediment, planters; Vesuvius 4 km away | Eruption column of unfogged smoke sprites with a lava glow, a tinted sky dome and warm fog darken the day, an ash terrain rises through the street; then the `ruinG` group (broken walls, rubble, shorter columns) replaces `intact` |
| Museum diorama | `museum` | Black marble floor, dark walls with wood panelling, printed wall panels (canvas text), plinth with brass trim, brass stanchions and a velvet rope tube, spotlights | A strata block whose layers scale up after each generation of miniatures (huts, Roman houses, timber-frame houses and church, facade towers) has been built; labels are SVG in shots.js |
| Desert temple | `desert` | Sand dunes, a sandstone pylon gate with a carved-relief decal, papyrus columns, obelisks with gold caps, statue colossi, procedural palms (bark tube, frond strips), distant pyramids, rocks, a dead tree | The sand terrain is rebuilt each frame with a moving front and a site mask until the temple is buried |
| Egyptian tomb | `tomb` | Sandstone walls, painted mural registers (procedural canvas: figures, glyph columns, bands), star ceiling, painted pillars, gilded lapis-striped sarcophagus, treasure chests, brass and clay vases, offering table, gold statue | Flickering torches: flame sprites with additive blending + point lights (one shadowed) |
| Excavation | `dig` | Trench with layered walls (topsoil, farm soil, mudbrick town, ash, subsoil), finds in the section (walls, pots, column drum, burnt beam, stones), survey grid strings, letter tags, ladder, baskets, buckets, pick, spade, trowel, crate, finds table, searchlight, lantern, tents, red and white site tape | Layers light up one after another (emissive pulse) while they are named |

## Cameras that worked (metres)
- Two-shot: crew 1.5 m apart at z ~ 0, camera 4.2 m back at eye height + 0, pitch 2 to 4, f 1000 to 1180; slow push-in between keys.
- Drone opener: start 30 m up and 40 m back, pitch about 30, sweep into the two-shot.
- Dive: pull up and back over the edge, tilt down to the street, a dirt-coloured flash, then the underground camera 11 to 13 m in front
  of the cut face.
- Wide event shots: 15 to 25 m up, pitch 20 to 28, aimed between the crew (small, still visible) and the event.
- Interiors: camera 2.5 to 3 m from the crew, then a push past them toward the hero prop.
