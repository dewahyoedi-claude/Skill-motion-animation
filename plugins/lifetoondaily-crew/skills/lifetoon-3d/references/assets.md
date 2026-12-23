# Lifetoon 3D asset catalogue (all CC0)

Fetch with `python3 scripts/fetch_assets.py assets.json`. IDs below were used and checked in the buried-cities episode.
Find more: ambientCG `https://ambientcg.com/api/v2/full_json?q=<word>&type=Material&sort=Popular`,
Poly Haven `https://api.polyhaven.com/assets?t=models` / `?t=hdris` (check `polycount`).

## Textures (ambientCG, 1K-JPG) with a good `tile` (metres per repeat)
| Use | IDs (tile) |
|---|---|
| City facades | Facade017 (15), Facade020A (14, brick + windows), Facade006 (11, ribbon glazing), Facade001 / Facade005 (9, glass curtain wall). Avoid Facade009 (night). |
| Roads, pavements | Asphalt026C (4; use `only:'cn'`, tint #9a9a9a), Road007 (lane lines), PavingStones130 (2.2, hex pavers), PavingStones046 (2.6, setts / Roman basalt), PavingStones151 (fan cobbles) |
| Concrete | Concrete034 (light: tint it down), Concrete048 (3) |
| Metal | Metal032 (brushed, metal .9), MetalPlates006 (AC units), Metal048A (gold / brass, metal 1, rough .3) |
| Brick and stone | Bricks085 (red brick; tinted = mudbrick), Bricks083 / Bricks084 (sandstone blocks), Tiles144 (orange floor tiles), Marble012 (white), Marble016 (black polished floor), Travertine009 (Roman kerbs, Egyptian columns), Rock030, Rock035 (volcano), Rock061 |
| Plaster | Plaster001 (tint for mud huts / white walls), Plaster007 (ochre), PaintedPlaster017 (Pompeian red when tinted), PaintedPlaster006 (peeling) |
| Roofs | RoofingTiles006 (terracotta), RoofingTiles013A (slate), ThatchedRoof001A (straw) |
| Ground | Grass004 (lawn), Ground037 (grass + soil), Ground048 (dark topsoil), Ground054 (clay / mud; also a water normal), Ground080 (sandy soil), Ground093C (desert sand ripples), Ground109 (wet mud), Ground079S (trench floor), Ground049C (pebble river bed), Ground068, Gravel023 (road base / ash layer) |
| Wood, fabric | Wood049 (planks, boats, bark), Wood067 (dark varnished, museum plinth), Planks037A, Fabric019 (canvas tents), Fabric030 (velvet), Rope001 |

## HDRIs (Poly Haven, 2K)
| Location | ID |
|---|---|
| Modern city, clear with clouds | kloofendal_48d_partly_cloudy_puresky (rot 140) |
| Countryside / village | farm_field_puresky (bgI 0.75) |
| Mediterranean noon | qwantani_noon_puresky |
| Desert | syferfontein_18d_clear_puresky |
| Quarry / dig site | quarry_01_puresky |
| Overcast / storm | kloofendal_overcast_puresky |
| Museum interior (light only, bg off) | museum_of_history |
| Tomb / cave interior (light only) | scythian_tombs |
More: qwantani_sunset_puresky, belfast_sunset_puresky, qwantani_night_puresky, studio_small_08.

## Models (Poly Haven glTF, real-world metres; polycount)
| Group | Models |
|---|---|
| Nature | jacaranda_tree (3.9 M triangles: avoid, use P3.tree), shrub_02 / shrub_04, fern_02, tree_stump_01, dead_tree_trunk, rock_07, rock_09, stone_01, boulder_01 |
| Street | street_lamp_01, fire_hydrant, modular_street_seating, utility_box_01, planter_pot_clay, potted_plant_04 |
| History props | antique_ceramic_vase_01, ceramic_vase_01/02/03, brass_vase_03, brass_pot_01, treasure_chest, gothic_statue (tint or gold for colossi / idols), wooden_candlestick, wooden_barrels_01 |
| Dig / work | wooden_ladder, picke_dirty_01, rusted_spade_01, trowel_01, wicker_basket_01, wooden_bucket_01, wooden_crate_01/02, wooden_table_02, portable_searchlight, Lantern_01, wooden_lantern_01 |
Too heavy (over 1 M triangles): island_tree_*, tree_small_02, pine_tree_01, fir_tree_01, grass_medium_*, coast_* rocks.
