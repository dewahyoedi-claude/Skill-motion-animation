// Load order for the Bang Bule library. Each file is a plain browser script that defines globals.
// Later files patch earlier ones (e.g. outfits wrap torsoSvg/legSvg; extra flags wrap flag()).
const path = require('path');
const LIB = path.join(__dirname, '..', 'lib');
const LIBS = [
  'engine.js',        // core: easing, makeTrack, DEFS, Bang Bule (charSvg/headSvg), caption, bubble, props, Part-1 scenes
  'cast.js',          // Indonesian cast (Pak Budi, Mas Adit, Bang Jali, Bu Siti, Pak Darto, Raka, Dinda, Mom x3) + personSvg, EXPR, POSES
  'race.js',          // flag() base set, runner(), popR/atR/txt, stadiumBG, iphone() (iPhone race episode)
  'inventors.js',     // inventor cast + INV_DEFS
  'people.js',        // world cast (coffee episode) + FB/FBW face bases + WORLD_DEFS
  'bg.js',            // coffee plantation backdrop, wavingFlag/flagWatermark, more flags (et ye tr nl br)
  'jungle.js',        // jungle backdrop, stampMust()
  'epic.js',          // African landmark backdrops EPIC_BG + sky()/sunDisc()/groundBand() helpers (needs jungle.js)
  'elder.js',         // village elder + ELDER_DEFS
  'africa_cast.js',   // Mama + MAMA_DEF
  'outfits/alpine.js',      // outfit 'alpine' (lederhosen, Tyrolean hat) + Vaduz/Vienna/Rhine/modern backdrops + flags li/at
  'outfits/alpine_cast.js', // prince, emperor, Napoleon, Swiss soldier, villager, banker + crowns/hats
  'outfits/gho.js',         // outfit 'gho' (Bhutan) + Himalayan backdrops + Bhutan cast + flags bt/cn
  'outfits/jersey.js',      // outfit 'jersey' (blue football kit + scarf) + Lake Como/stadium/ladder/night backdrops
].map(f => path.join(LIB, f));
// Every <defs> block the cast needs, as a JS expression evaluated in the page.
const DEFS_EXPR = "DEFS.replace('</defs>', CAST_DEFS + INV_DEFS + WORLD_DEFS + ELDER_DEFS + MAMA_DEF + ALP_DEFS + LIE_CAST_DEFS + BTN_DEFS + BTN_CAST_DEFS + COMO_DEFS + COMO_CAST_DEFS + '</defs>')";
module.exports = { LIBS, DEFS_EXPR };
