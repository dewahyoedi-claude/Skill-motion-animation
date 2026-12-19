# Outfits (wardrobe)

Outfits are data in `OUTFITS` (`scripts/toonrig.js`). Swap at any time: `R.draw(id, { …, outfit: 'kwame_formal' })`.
For an on-screen change, cover the swap with a `puff()` cloud (see `templates/move_test_scene.js`) and a `pop` sound.

| Character | Outfits |
|---|---|
| Jake | `jake_explorer` (approved default), `jake_casual`, `jake_rain`, `jake_formal`, `jake_winter` (blue parka, red scarf, fur ushanka) |
| Emma | `emma_casual`, `emma_dress` (floral sundress), `emma_explorer` (sun hat), `emma_winter` (coat + scarf) |
| Kwame | `kwame_casual`, `kwame_print` (West-African-style printed shirt), `kwame_explorer`, `kwame_formal` |
| Budi | `budi_casual`, `budi_batik` (batik shirt + peci), `budi_explorer` (cap), `budi_formal`, `budi_winter` (orange parka, yellow scarf, grey ushanka) |

## Schema
```js
my_outfit: {
  label: 'Shown on sheets',
  top:    { color, shade, sleeve: 'short'|'rolled'|'long'|'none', neck: 'collar'|'tee'|'vneck'|'round',
            buttons: bool, pocket: bool, pattern: 'batik'|'print'|'floral' (optional), coat: <length below the waist> },
  bottom: { type: 'pants'|'shorts'|'skirt', color, shade, belt: <colour>, pattern (skirts) },
  shoes:  { type: 'boots'|'sneakers'|'sandals'|'flats'|'formal', color },
  hat: 'peci'|'explorer'|'sunhat'|'cap'|'ushanka' (optional), capColor, hatColor (ushanka fur),
  extras: ['backpack','tie','scarf','necklace'], tie: <colour>, scarf: <colour>
}
```
A one-off outfit can be passed inline as an object instead of an id.
New fabric patterns go in `defs()` as `<pattern id="pat-<name>">`, then use `pattern: '<name>'`.

## Dressing for a story
1. Research what people actually wear for that place, era and occasion (everyday clothes unless the story is about
   a ceremony). Name the source if it matters to the story.
2. Pick colours that stay readable against the background (no green outfit in a green jungle without a contrasting
   belt, hat or bag).
3. Keep each character's silhouette recognisable: Jake's glasses and hair always show, so hats sit above them.
4. Ceremonial, religious or traditional dress is used with care and only when it is the subject; never as a gag.
5. Add the new outfit as `<char>_<name>`, render `node scripts/sheet.js check.png --outfits <id>` and inspect it.
