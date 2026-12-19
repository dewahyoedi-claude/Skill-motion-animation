/* ToonRig: code-drawn cartoon character rig for the LifeToonDaily crew.
 * Pure functions returning SVG strings. Works in the browser (window.ToonRig) and in Node (module.exports).
 *
 * Coordinates: character units, y down. A pose is drawn around the pelvis; ground contact is solved
 * automatically (feet / knees / hands / bottom touch y=0) unless pose.ground === false.
 * Side view faces +x (right); pass facing:-1 to mirror.
 */
(function (root) {
const OUT = '#2B2118';
const D = Math.PI / 180;
const f = n => Math.round(n * 10) / 10;
const lerp = (a, b, u) => a + (b - a) * u;
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const rot = (x, y, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [x * c - y * s, x * s + y * c]; };
const down = (a, L) => [Math.sin(a * D) * L, Math.cos(a * D) * L];

/* ====================================================================== CHARACTERS */
const CHARACTERS = {
  jake: {
    name: 'Jake', skin: '#F2C7A4', skinS: '#DFA582', hair: '#1F1A1A', hairHi: '#4a4040',
    hairStyle: 'spiky', glasses: true, mole: true, blush: '#E0796B',
    eye: '#2B2118', lips: '#7A2E24',
    body: { s: 1.0, Lt: 138, Ln: 92, sw: 64, side: 1.0, hipW: 24, arm: [76, 62], leg: [100, 86],
            w: { arm: 32, fore: 24, thigh: 42, shin: 38 }, head: [68, 74], waist: 0.86 },
    outfit: 'jake_explorer'
  },
  emma: {
    name: 'Emma', skin: '#F7D3BD', skinS: '#E6B49A', hair: '#B8732F', hairHi: '#D9954F',
    hairStyle: 'wavy', freckles: true, lashes: true, earrings: '#F2C230', blush: '#EC8A82',
    eye: '#2F5E3A', lips: '#B2434F',
    body: { s: 0.94, Lt: 132, Ln: 92, sw: 54, side: 0.9, hipW: 22, arm: [72, 60], leg: [100, 86],
            w: { arm: 26, fore: 21, thigh: 38, shin: 32 }, head: [64, 72], waist: 0.72 },
    outfit: 'emma_casual'
  },
  kwame: {
    name: 'Kwame', skin: '#7A4A2C', skinS: '#5E3720', hair: '#151010', hairHi: '#3a3030',
    hairStyle: 'coily', beard: true, blush: '#9C4E36', nose: 'wide',
    eye: '#1A120E', lips: '#5A2A1E',
    body: { s: 1.06, Lt: 144, Ln: 92, sw: 72, side: 1.12, hipW: 27, arm: [78, 64], leg: [102, 88],
            w: { arm: 36, fore: 28, thigh: 46, shin: 41 }, head: [70, 76], waist: 0.9 },
    outfit: 'kwame_casual'
  },
  budi: {
    name: 'Budi', skin: '#C98D5E', skinS: '#AE7346', hair: '#141212', hairHi: '#3b3434',
    hairStyle: 'sidepart', blush: '#D9775F',
    eye: '#1E1612', lips: '#6E3026',
    body: { s: 0.96, Lt: 134, Ln: 90, sw: 62, side: 1.0, hipW: 24, arm: [74, 60], leg: [98, 84],
            w: { arm: 31, fore: 24, thigh: 41, shin: 37 }, head: [66, 72], waist: 0.88 },
    outfit: 'budi_casual'
  }
};

/* ====================================================================== OUTFITS
 * top:   {color, shade, sleeve:'short'|'rolled'|'long'|'none', neck:'collar'|'tee'|'vneck'|'round', buttons, pocket, pattern, coat:len}
 * bottom:{type:'pants'|'shorts'|'skirt'|'sarong', color, shade, belt, pattern} (sarong: a long tube cloth with a rolled waist; len px, panel = colour of the
 *         'kepala' band; patterns 'sar1' maroon check, 'sar2' green check, 'sar3' blue check, 'sar4' purple+gold songket, 'sar5' brown batik)
 * shoes: {type:'boots'|'sneakers'|'sandals'|'flats'|'formal', color}
 * hat:   'peci'|'explorer'|'cap'|'sunhat'|'ushanka'|'yakut'|'hijab'|'turban'|'udeng'|'ninja'|'helmet'|null (helmet: a half-face motorbike helmet with a clear visor, hatColor; turban/udeng: hatColor; ninja: a sarung wrapped over the head, eyes showing, fill = bottom pattern or hatColor; hijab: hatColor; use hairStyle 'none') (fur colour: hatColor; yakut band: hatBand, hatBead) ;
 * top.trim: fur colour for coat hem + collar; top.ornament/ornament2: embroidered band down the coat front (Yakut style); extras: ['backpack','tie','scarf','necklace','sling'] (sling: a batik carrying cloth across the body with a baby; slingColor)
 */
const OUTFITS = {
  // Jake
  jake_explorer: { label: 'Explorer', top: { color: '#7D8F48', shade: '#66763A', sleeve: 'rolled', neck: 'collar', buttons: true, pocket: true },
    bottom: { type: 'pants', color: '#D2B97F', shade: '#B89F66', belt: '#5A3A20' }, shoes: { type: 'boots', color: '#6E4528' }, extras: ['backpack'] },
  jake_casual: { label: 'Casual', top: { color: '#3F7CC0', shade: '#2F63A0', sleeve: 'short', neck: 'tee' },
    bottom: { type: 'pants', color: '#33476B', shade: '#263752' }, shoes: { type: 'sneakers', color: '#E8E4DA' } },
  jake_winter: { label: 'Winter (Siberia)', top: { color: '#2F5E9E', shade: '#244A7E', sleeve: 'long', neck: 'collar', buttons: true, pocket: true, coat: 74 },
    bottom: { type: 'pants', color: '#2E2A33', shade: '#211E25' }, shoes: { type: 'boots', color: '#3B2A1E' }, extras: ['scarf', 'backpack'], scarf: '#D94B3B', hat: 'ushanka', hatColor: '#6B4A32' },
  jake_formal: { label: 'Formal', top: { color: '#F4F2EC', shade: '#D9D5CB', sleeve: 'long', neck: 'collar', buttons: true },
    bottom: { type: 'pants', color: '#26304A', shade: '#1B2338', belt: '#1A1A1A' }, shoes: { type: 'formal', color: '#2A1B12' }, extras: ['tie'], tie: '#B23A3A' },
  jake_rain: { label: 'Raincoat', top: { color: '#F2C230', shade: '#D6A51C', sleeve: 'long', neck: 'collar', buttons: true, coat: 70 },
    bottom: { type: 'pants', color: '#33476B', shade: '#263752' }, shoes: { type: 'boots', color: '#2F5E3A' } },
  // Emma
  emma_casual: { label: 'Casual', top: { color: '#E9806B', shade: '#CF6753', sleeve: 'short', neck: 'vneck' },
    bottom: { type: 'pants', color: '#5C7FB0', shade: '#46679A' }, shoes: { type: 'sneakers', color: '#FFFFFF' }, extras: ['necklace'] },
  emma_dress: { label: 'Sundress', top: { color: '#2E9C94', shade: '#22807A', sleeve: 'none', neck: 'round', pattern: 'floral' },
    bottom: { type: 'skirt', color: '#2E9C94', shade: '#22807A', pattern: 'floral' }, shoes: { type: 'sandals', color: '#9A6B3F' } },
  emma_explorer: { label: 'Explorer', top: { color: '#CDB98A', shade: '#B29F72', sleeve: 'rolled', neck: 'collar', buttons: true, pocket: true },
    bottom: { type: 'shorts', color: '#6F7A4A', shade: '#5B6539', belt: '#5A3A20' }, shoes: { type: 'boots', color: '#6E4528' }, hat: 'sunhat' },
  emma_winter: { label: 'Winter', top: { color: '#C23B3B', shade: '#A22D2D', sleeve: 'long', neck: 'collar', buttons: true, coat: 80 },
    bottom: { type: 'pants', color: '#2E2A33', shade: '#211E25' }, shoes: { type: 'boots', color: '#3B2A1E' }, extras: ['scarf'], scarf: '#F2E6C8' },
  // Kwame
  kwame_casual: { label: 'Casual', top: { color: '#E3A92F', shade: '#C68F1E', sleeve: 'short', neck: 'tee' },
    bottom: { type: 'pants', color: '#2F3E55', shade: '#232F42' }, shoes: { type: 'sneakers', color: '#D94B3B' } },
  kwame_print: { label: 'Printed shirt', top: { color: '#E8B23A', shade: '#C9921F', sleeve: 'short', neck: 'round', pattern: 'print' },
    bottom: { type: 'pants', color: '#3A3A36', shade: '#2A2A27' }, shoes: { type: 'sandals', color: '#6E4528' } },
  kwame_formal: { label: 'Suit', top: { color: '#2B3A5C', shade: '#1F2B45', sleeve: 'long', neck: 'collar', buttons: true },
    bottom: { type: 'pants', color: '#2B3A5C', shade: '#1F2B45', belt: '#151515' }, shoes: { type: 'formal', color: '#1E140D' }, extras: ['tie'], tie: '#E3A92F' },
  kwame_explorer: { label: 'Explorer', top: { color: '#8A9A5B', shade: '#717F48', sleeve: 'rolled', neck: 'collar', buttons: true, pocket: true },
    bottom: { type: 'pants', color: '#C8B07A', shade: '#AE9662', belt: '#5A3A20' }, shoes: { type: 'boots', color: '#5A3A20' }, hat: 'explorer' },
  // Budi
  budi_casual: { label: 'Casual', top: { color: '#3E9B6E', shade: '#2F8059', sleeve: 'short', neck: 'collar', buttons: true },
    bottom: { type: 'pants', color: '#BFA47A', shade: '#A68C63' }, shoes: { type: 'sneakers', color: '#F2F0EA' } },
  budi_batik: { label: 'Batik + peci', top: { color: '#7A4A26', shade: '#5E3819', sleeve: 'long', neck: 'collar', buttons: true, pattern: 'batik' },
    bottom: { type: 'pants', color: '#1F1F22', shade: '#141416' }, shoes: { type: 'formal', color: '#1A120C' }, hat: 'peci' },
  budi_formal: { label: 'Formal', top: { color: '#F4F2EC', shade: '#D9D5CB', sleeve: 'long', neck: 'collar', buttons: true },
    bottom: { type: 'pants', color: '#22283A', shade: '#181D2A', belt: '#151515' }, shoes: { type: 'formal', color: '#1A120C' }, extras: ['tie'], tie: '#8E2B3A' },
  budi_explorer: { label: 'Explorer', top: { color: '#9AA86A', shade: '#808E52', sleeve: 'rolled', neck: 'collar', buttons: true, pocket: true },
    bottom: { type: 'shorts', color: '#B89F66', shade: '#9E8650', belt: '#5A3A20' }, shoes: { type: 'boots', color: '#6E4528' }, hat: 'cap', capColor: '#C0392B' },
  budi_winter: { label: 'Winter (Siberia)', top: { color: '#D0612E', shade: '#AE4D22', sleeve: 'long', neck: 'collar', buttons: true, pocket: true, coat: 74 },
    bottom: { type: 'pants', color: '#33476B', shade: '#263752' }, shoes: { type: 'boots', color: '#3B2A1E' }, extras: ['scarf'], scarf: '#F2C230', hat: 'ushanka', hatColor: '#8A8178' },
  budi_sarung: { label: 'Sarung + koko + peci', top: { color: '#F4F2EC', shade: '#D9D5CB', sleeve: 'long', neck: 'round', buttons: true },
    bottom: { type: 'sarong', color: '#7A1F2B', shade: '#561520', pattern: 'sar1', panel: '#1E2A4A' }, shoes: { type: 'sandals', color: '#3A2A1E' }, hat: 'peci' }
};

function defs() {
  return `
  <pattern id="pat-batik" patternUnits="userSpaceOnUse" width="36" height="36" patternTransform="rotate(45)">
    <rect width="36" height="36" fill="#7A4A26"/>
    <path d="M0,9 Q9,0 18,9 T36,9" fill="none" stroke="#F1DDB4" stroke-width="5"/>
    <path d="M0,27 Q9,18 18,27 T36,27" fill="none" stroke="#2E2A4A" stroke-width="6"/>
    <circle cx="9" cy="18" r="2.4" fill="#F1DDB4"/><circle cx="27" cy="18" r="2.4" fill="#F1DDB4"/>
  </pattern>
  <pattern id="pat-print" patternUnits="userSpaceOnUse" width="40" height="40">
    <rect width="40" height="40" fill="#E8B23A"/>
    <path d="M0,10 L10,0 L20,10 L30,0 L40,10" fill="none" stroke="#1E1A16" stroke-width="4"/>
    <path d="M0,30 L10,20 L20,30 L30,20 L40,30" fill="none" stroke="#2E7D4F" stroke-width="4"/>
    <rect x="16" y="13" width="8" height="8" transform="rotate(45 20 17)" fill="#C0392B"/>
  </pattern>
  <pattern id="pat-floral" patternUnits="userSpaceOnUse" width="34" height="34">
    <rect width="34" height="34" fill="#2E9C94"/>
    <g fill="#FFFFFF" opacity=".9"><circle cx="8" cy="8" r="3"/><circle cx="12" cy="8" r="3"/><circle cx="10" cy="4.5" r="3"/><circle cx="10" cy="11.5" r="3"/></g>
    <circle cx="10" cy="8" r="2" fill="#F2C230"/>
    <g fill="#F7B6C2"><circle cx="25" cy="24" r="2.6"/><circle cx="29" cy="24" r="2.6"/><circle cx="27" cy="21" r="2.6"/><circle cx="27" cy="27" r="2.6"/></g>
  </pattern>` + SARONG_PATS;
}
// woven sarong checks: a base colour, two stripe colours and a thin accent thread
const plaid = (id, base, a, b, th, sz = 44) => `<pattern id="pat-${id}" patternUnits="userSpaceOnUse" width="${sz}" height="${sz}">
    <rect width="${sz}" height="${sz}" fill="${base}"/>
    <rect x="${sz * 0.12}" width="${sz * 0.3}" height="${sz}" fill="${a}" opacity=".55"/><rect y="${sz * 0.12}" width="${sz}" height="${sz * 0.3}" fill="${a}" opacity=".55"/>
    <rect x="${sz * 0.62}" width="${sz * 0.1}" height="${sz}" fill="${b}" opacity=".6"/><rect y="${sz * 0.62}" width="${sz}" height="${sz * 0.1}" fill="${b}" opacity=".6"/>
    <rect x="${sz * 0.84}" width="${sz * 0.035}" height="${sz}" fill="${th}"/><rect y="${sz * 0.84}" width="${sz}" height="${sz * 0.035}" fill="${th}"/></pattern>`;
const SARONG_PATS = plaid('sar1', '#7A1F2B', '#1E2A4A', '#B8404A', '#E8C35A') + plaid('sar2', '#2E5E3E', '#12301F', '#5E9A6A', '#E8E0C8')
  + plaid('sar3', '#2A4A7A', '#12223F', '#5A7AB0', '#D9D2C0') + plaid('sar6', '#4A3A2A', '#2A1E14', '#8A6A4A', '#E8D8B0')
  + `<pattern id="pat-sar4" patternUnits="userSpaceOnUse" width="40" height="40"><rect width="40" height="40" fill="#5A2E6E"/>
    <path d="M20,4 L36,20 L20,36 L4,20 Z" fill="none" stroke="#E2B64A" stroke-width="3"/><circle cx="20" cy="20" r="4" fill="#E2B64A"/><circle cx="0" cy="0" r="3" fill="#E2B64A"/><circle cx="40" cy="40" r="3" fill="#E2B64A"/><circle cx="0" cy="40" r="3" fill="#E2B64A"/><circle cx="40" cy="0" r="3" fill="#E2B64A"/></pattern>
  <pattern id="pat-sar5" patternUnits="userSpaceOnUse" width="36" height="36"><rect width="36" height="36" fill="#6A3A1E"/>
    <path d="M0,18 Q9,6 18,18 T36,18" fill="none" stroke="#E8CFA0" stroke-width="4"/><circle cx="9" cy="28" r="3" fill="#E8CFA0"/><circle cx="27" cy="8" r="3" fill="#E8CFA0"/><path d="M0,34 L36,34" stroke="#2A1A10" stroke-width="3"/></pattern>`;

/* ====================================================================== POSES
 * side pose: {view:'side', spine, head, arms:{f:{sh,el,hand}, b:{...}}, legs:{f:{hip,knee,foot}, b:{...}}, lift, bodyRot, ground}
 *   spine: deg lean forward. arm angles relative to spine, 0 = hanging. elbow + = bends forward.
 *   leg hip: deg world, + = forward. knee <= 0 bends back. foot: extra ankle angle.
 * front pose: {view:'front', spine, head, arms:{l:{sh,el,hand}, r:{...}}, legs:{l:{hip,knee}, r:{...}}, lift}
 *   arm sh: outward from hanging (0 down, 90 horizontal, 170 up). leg hip: outward spread, knee + bends knees out.
 */
const STAND = {
  view: 'side', spine: 0, head: 0, lift: 0, bodyRot: 0,
  arms: { f: { sh: 4, el: 8, hand: 'open' }, b: { sh: -4, el: 8, hand: 'open' } },
  legs: { f: { hip: 2, knee: 0, foot: 0 }, b: { hip: -2, knee: 0, foot: 0 } }
};
const STAND_FRONT = {
  view: 'front', spine: 0, head: 0, lift: 0,
  arms: { l: { sh: 8, el: 4, hand: 'open' }, r: { sh: 8, el: 4, hand: 'open' } },
  legs: { l: { hip: 3, knee: 0 }, r: { hip: 3, knee: 0 } }
};
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function mix(a, b, u) { // recursive numeric lerp; non-numerics switch at u>=.5
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, u);
  if (a && b && typeof a === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = (k in a && k in b) ? mix(a[k], b[k], u) : (k in b ? b[k] : a[k]); return o; }
  return u < 0.5 ? a : b;
}
function pose(over, base = STAND) { return deepMerge(clone(base), over || {}); }
function deepMerge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') deepMerge(a[k], b[k]); else a[k] = b[k]; } return a; }
/* Catmull-Rom (cubic Hermite) blend of four neighbouring poses. Velocity is continuous at every key,
 * so motion flows through the keys instead of stopping and starting (the old ease-per-segment look). */
function hmix(p0, p1, p2, p3, u) {
  if (typeof p1 === 'number' && typeof p2 === 'number') {
    const a = typeof p0 === 'number' ? p0 : p1, d = typeof p3 === 'number' ? p3 : p2;
    const m1 = (p2 - a) / 2, m2 = (d - p1) / 2, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
  }
  if (p1 && p2 && typeof p1 === 'object' && typeof p2 === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(p1), ...Object.keys(p2)])) {
      let a = p1[k], b = p2[k];
      if (a === undefined) a = typeof b === 'number' ? 0 : b;
      if (b === undefined) b = typeof a === 'number' ? 0 : a;
      o[k] = hmix(p0 && typeof p0 === 'object' ? p0[k] : undefined, a, b, p3 && typeof p3 === 'object' ? p3[k] : undefined, u);
    }
    return o;
  }
  return u < 0.5 ? p1 : p2; // strings, booleans: switch halfway
}
function keyed(t, keys) { // keys: [[time, pose], ...] smooth spline through the keys
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < n - 1; i++) {
    const [ta, pa] = keys[i], [tb, pb] = keys[i + 1];
    if (t <= tb) {
      const p0 = (keys[i - 1] || keys[i])[1], p3 = (keys[i + 2] || keys[i + 1])[1];
      return hmix(p0, pa, pb, p3, clamp((t - ta) / (tb - ta)));
    }
  }
  return keys[n - 1][1];
}
/* Cycle helpers: a 0..1 bell that rests at both ends (use for push-ups, squats, sway). */
const bell = (t, T) => (1 - Math.cos(2 * Math.PI * t / T)) / 2;

/* -------------------------------------------------------------------- MOVES (return pose for time t) */
const MOVES = {
  idle(t) { const b = Math.sin(t * 2.2); return pose({ spine: 1 + b, head: b * 1.5, arms: { f: { sh: 4 + b, el: 10 }, b: { sh: -4 - b, el: 10 } } }); },
  idleFront(t) { const b = Math.sin(t * 2.2); return pose({ spine: 0, head: b * 2, arms: { l: { sh: 8 + b * 2 }, r: { sh: 8 - b * 2 } }, breath: t * 2.2 }, STAND_FRONT); },
  walk(t, T = 1.1) {
    const p = 2 * Math.PI * t / T, s = Math.sin(p), c = Math.cos(p);
    const leg = (ph) => { const sp = Math.sin(ph), cp = Math.cos(ph); return { hip: 24 * sp, knee: -6 - 42 * Math.max(0, cp) * Math.max(0, 0.3 + sp) , foot: 4 * cp }; };
    return pose({ spine: 3, head: -2 + 1.5 * Math.sin(2 * p), walkBob: 2 * p,
      arms: { f: { sh: -22 * s, el: 14 + 8 * Math.max(0, -s) }, b: { sh: 22 * s, el: 14 + 8 * Math.max(0, s) } },
      legs: { f: leg(p), b: leg(p + Math.PI) } });
  },
  run(t, T = 0.62) {
    const p = 2 * Math.PI * t / T, s = Math.sin(p);
    const leg = (ph) => { const sp = Math.sin(ph), cp = Math.cos(ph); return { hip: 38 * sp + 6, knee: -12 - 95 * Math.max(0, cp) * Math.max(0, 0.2 + sp) - 25 * Math.max(0, -sp), foot: 10 * cp }; };
    return pose({ spine: 14, head: -12, lift: 14 * Math.max(0, Math.sin(2 * p)),
      arms: { f: { sh: -45 * s, el: 85, hand: 'fist' }, b: { sh: 45 * s, el: 85, hand: 'fist' } },
      legs: { f: leg(p), b: leg(p + Math.PI) } });
  },
  sneak(t, T = 1.6) {
    const p = 2 * Math.PI * t / T, s = Math.sin(p);
    const leg = (ph) => { const sp = Math.sin(ph), cp = Math.cos(ph); return { hip: 28 * sp + 18, knee: -40 - 40 * Math.max(0, cp), foot: 10 }; };
    return pose({ spine: 22, head: -18,
      arms: { f: { sh: 40 - 10 * s, el: 100, hand: 'open' }, b: { sh: 30 + 10 * s, el: 100, hand: 'open' } },
      legs: { f: leg(p), b: leg(p + Math.PI) } });
  },
  jump(t, D_ = 1.4) { // one-shot, t in [0,D_]
    const u = t / D_;
    const crouch = pose({ spine: 26, head: -14, arms: { f: { sh: -50, el: 20, hand: 'fist' }, b: { sh: -40, el: 20, hand: 'fist' } }, legs: { f: { hip: 48, knee: -82, foot: 20 }, b: { hip: 40, knee: -78, foot: 20 } } });
    const push = pose({ spine: 6, head: -6, arms: { f: { sh: 102, el: 30, hand: 'open' }, b: { sh: 92, el: 30, hand: 'open' } }, legs: { f: { hip: -6, knee: 0, foot: 35 }, b: { hip: -12, knee: 0, foot: 40 } }, ground: false });
    const air = pose({ spine: 4, head: -4, arms: { f: { sh: 104, el: 34, hand: 'open' }, b: { sh: 90, el: 34 } }, legs: { f: { hip: 45, knee: -70, foot: 10 }, b: { hip: 10, knee: -60, foot: 10 } }, ground: false });
    const land = pose({ spine: 24, head: -10, arms: { f: { sh: 60, el: 20 }, b: { sh: 40, el: 20 } }, legs: { f: { hip: 44, knee: -78, foot: 18 }, b: { hip: 36, knee: -74, foot: 18 } } });
    let P = keyed(u, [[0, pose({})], [0.22, crouch], [0.34, push], [0.52, air], [0.72, push], [0.8, land], [1, pose({})]]);
    const airU = clamp((u - 0.3) / 0.47);
    P.lift = (P.lift || 0) + 230 * Math.sin(airU * Math.PI) * (u > 0.3 && u < 0.77 ? 1 : 0);
    P.ground = true; P.groundFeetOnly = true;
    P.squash = u > 0.76 && u < 0.86 ? 1 - Math.sin((u - 0.76) / 0.1 * Math.PI) * 0.06 : (u > 0.18 && u < 0.3 ? 1 - Math.sin((u - 0.18) / 0.12 * Math.PI) * 0.05 : 1);
    return P;
  },
  crawl(t, T = 1.3) {
    const p = 2 * Math.PI * t / T, s = Math.sin(p), c = Math.cos(p);
    return pose({ spine: 78, head: -62, lift: 0,
      arms: { f: { sh: -78 + 18 * s, el: -6 + 12 * Math.max(0, c), hand: 'open' }, b: { sh: -78 - 18 * s, el: -6 + 12 * Math.max(0, -c), hand: 'open' } },
      legs: { f: { hip: 8 - 18 * s, knee: -95 + 10 * c, foot: -10 }, b: { hip: 8 + 18 * s, knee: -95 - 10 * c, foot: -10 } } });
  },
  climb(t, T = 1.2) { // ladder in front (+x); caller raises root
    const p = 2 * Math.PI * t / T, s = Math.sin(p);
    return pose({ spine: 8, head: -14, ground: false,
      arms: { f: { sh: 98 + 14 * s, el: 32 - 16 * s, hand: 'fist' }, b: { sh: 98 - 14 * s, el: 32 + 16 * s, hand: 'fist' } },
      legs: { f: { hip: 45 + 30 * s, knee: -70 - 30 * s, foot: 0 }, b: { hip: 45 - 30 * s, knee: -70 + 30 * s, foot: 0 } } });
  },
  shovel(t, T = 1.9) { // side view, loop: dig the blade in low, lift the load, fling it forward, swing back
    const u = ((t / T) % 1 + 1) % 1;
    const dig = pose({ spine: 32, head: -16, arms: { f: { sh: -8, el: 10, hand: 'fist' }, b: { sh: -32, el: 52, hand: 'fist' } }, legs: { f: { hip: 34, knee: -40, foot: 6 }, b: { hip: -14, knee: -26, foot: 0 } } });
    const lift = pose({ spine: 14, head: -10, arms: { f: { sh: 26, el: 30, hand: 'fist' }, b: { sh: -12, el: 80, hand: 'fist' } }, legs: { f: { hip: 22, knee: -20 }, b: { hip: -12, knee: -12 } } });
    const fling = pose({ spine: 4, head: -8, arms: { f: { sh: 78, el: 10, hand: 'fist' }, b: { sh: 36, el: 72, hand: 'fist' } }, legs: { f: { hip: 20, knee: -10 }, b: { hip: -16, knee: -8 } } });
    return keyed(u, [[0, dig], [0.16, dig], [0.42, lift], [0.58, fling], [0.68, fling], [1, dig]]);
  },
  carry(t, T = 1.2) { // side-view walk holding something at the chest with both hands (ice block, firewood, a parcel)
    const p = MOVES.walk(t, T), b = Math.sin(4 * Math.PI * t / T);
    p.arms.f = { sh: 64 + 2 * b, el: 58, hand: 'fist' }; p.arms.b = { sh: 58 + 2 * b, el: 66, hand: 'fist' }; p.spine = 1; return p;
  },
  pull(t, T = 1.2) { // side-view walk leaning in, the far hand behind on a rope (sled)
    const p = MOVES.walk(t, T); p.spine = 12; p.head = -8; p.arms.b = { sh: -38, el: 4, hand: 'fist' }; return p;
  },
  sitChair(t) { const b = Math.sin(t * 2); return pose({ spine: -4, head: 2 * b, groundFeetOnly: true, arms: { f: { sh: 30, el: 50 }, b: { sh: 25, el: 55 } }, legs: { f: { hip: 88, knee: -88, foot: 0 }, b: { hip: 84, knee: -84, foot: 0 } } }); },
  sitGround(t) { const b = Math.sin(t * 2); return pose({ spine: -8 + b, head: 4, arms: { f: { sh: -40, el: 0, hand: 'open' }, b: { sh: -50, el: 0 } }, legs: { f: { hip: 70, knee: -30, foot: 20 }, b: { hip: 66, knee: -60, foot: 20 } }, groundAll: true }); },
  kneel(t) { const b = Math.sin(t * 2); return pose({ spine: 2 + b, head: -2, arms: { f: { sh: 20, el: 60 }, b: { sh: -10, el: 20 } }, legs: { f: { hip: 88, knee: -92, foot: 2 }, b: { hip: -8, knee: -82, foot: -30 } }, groundAll: true }); },
  point(t) { const b = Math.sin(t * 3); return pose({ spine: 2, head: -4, arms: { f: { sh: 92 + 2 * b, el: 4, hand: 'point' }, b: { sh: -6, el: 10 } } }); },
  waveSide(t) { const w = Math.sin(t * 9); return pose({ spine: 0, head: -4, arms: { f: { sh: 98, el: 52 + 22 * w, hand: 'open' }, b: { sh: -4, el: 10 } } }); },
  pickup(t, D_ = 2.4) { // bend, grab, stand holding
    const u = t / D_;
    const reach = pose({ spine: 68, head: -40, arms: { f: { sh: -48, el: 6, hand: 'open' }, b: { sh: -30, el: 20 } }, legs: { f: { hip: 34, knee: -50 }, b: { hip: 20, knee: -44 } } });
    const grab = pose(clone(reach), reach); grab.arms.f.hand = 'fist';
    const hold = pose({ spine: 0, head: -6, arms: { f: { sh: 40, el: 70, hand: 'fist' }, b: { sh: 0, el: 12 } } });
    return keyed(u, [[0, pose({})], [0.32, reach], [0.45, grab], [0.75, hold], [1, hold]]);
  },
  slipFall(t, D_ = 3.6) { // slip onto bottom, sit dazed, get up
    const u = t / D_;
    const slip = pose({ spine: -32, head: 10, arms: { f: { sh: 100, el: 40 }, b: { sh: 85, el: 45 } }, legs: { f: { hip: 70, knee: -6, foot: 20 }, b: { hip: 40, knee: -20 } }, ground: false });
    const sit = MOVES.sitGround(0);
    const kneelP = pose({ spine: 18, head: -8, arms: { f: { sh: 10, el: 40 }, b: { sh: -20, el: 20 } }, legs: { f: { hip: 88, knee: -92 }, b: { hip: -8, knee: -82, foot: -30 } }, groundAll: true });
    let P = keyed(u, [[0, pose({})], [0.08, slip], [0.2, sit], [0.55, sit], [0.72, kneelP], [0.9, pose({})], [1, pose({})]]);
    if (u > 0.06 && u < 0.2) { P.lift = 90 * Math.sin((u - 0.06) / 0.14 * Math.PI); P.ground = true; P.groundAll = true; }
    return P;
  },
  // ---------- human actions (side view). Added v2: sit, lie, kick, punch, handshake, throw, flip, squat
  sitFloorCross(t) { const b = Math.sin(t * 1.6); return pose({ spine: 3 + 0.8 * b, head: 2 * b, groundAll: true,
    arms: { f: { sh: 22, el: 58, hand: 'open' }, b: { sh: 18, el: 60, hand: 'open' } },
    legs: { f: { hip: 84, knee: -172, foot: 0 }, b: { hip: 78, knee: -166, foot: 0 } } }); },
  lieProne(t) { const b = Math.sin(t * 1.8); return pose({ spine: 90, head: -26 + 6 * b, groundAll: true,
    arms: { f: { sh: -90, el: 4, hand: 'open' }, b: { sh: -86, el: 6, hand: 'open' } },
    legs: { f: { hip: -86, knee: -2, foot: 4 }, b: { hip: -90, knee: -4, foot: 6 } } }); },
  pushUp(t, T = 1.3) { // plank push-up: the legs angle down so the toes reach the floor as the body rises and falls
    const u = bell(t, T); return pose({ spine: 90, head: -26, groundAll: true,
      arms: { f: { sh: -90, el: 2 + 62 * u, hand: 'open' }, b: { sh: -86, el: 4 + 64 * u, hand: 'open' } },
      legs: { f: { hip: -54 - 7 * u, knee: -2, foot: 4 }, b: { hip: -59 - 7 * u, knee: -4, foot: 6 } } }); },
  squat(t, T = 1.6) { const u = bell(t, T); return pose({ spine: 2 + 24 * u, head: -4, ground: true,
    arms: { f: { sh: 70 + 10 * u, el: 30, hand: 'open' }, b: { sh: 64 + 10 * u, el: 34, hand: 'open' } },
    legs: { f: { hip: 84 * u, knee: -84 * u, foot: 0 }, b: { hip: 84 * u - 4, knee: -84 * u + 4, foot: 0 } } }); },
  kick(t, D_ = 1.0) { // front kick with the near leg, one-shot
    const u = t / D_, guard = { f: { sh: 120, el: 60, hand: 'fist' }, b: { sh: 110, el: 70, hand: 'fist' } };
    const chamber = pose({ spine: 6, head: -4, arms: guard, legs: { f: { hip: 58, knee: -112, foot: 40 }, b: { hip: -4, knee: -6 } } });
    const extend = pose({ spine: -4, head: 2, arms: guard, legs: { f: { hip: 92, knee: 0, foot: 67 }, b: { hip: -8, knee: -4 } } });
    const recoil = pose({ spine: 4, head: -2, arms: guard, legs: { f: { hip: 62, knee: -100, foot: 40 }, b: { hip: -2, knee: -6 } } });
    return keyed(u, [[0, pose({})], [0.22, chamber], [0.4, extend], [0.52, extend], [0.7, recoil], [0.9, pose({})], [1, pose({})]]);
  },
  punch(t, D_ = 0.8) { // jab with the near fist, one-shot
    const u = t / D_, guard = pose({ spine: 4, head: -4, arms: { f: { sh: 60, el: 110, hand: 'fist' }, b: { sh: 40, el: 120, hand: 'fist' } } });
    const jab = pose({ spine: 14, head: -8, arms: { f: { sh: 92, el: 4, hand: 'fist' }, b: { sh: 40, el: 120, hand: 'fist' } }, legs: { f: { hip: 14, knee: -12 }, b: { hip: -18, knee: -6 } } });
    return keyed(u, [[0, pose({})], [0.22, guard], [0.4, jab], [0.55, jab], [0.9, guard], [1, pose({})]]);
  },
  handshake(t) { const b = Math.sin(t * 3.2); return pose({ spine: 4, head: -6 + b, legs: { f: { hip: 4, knee: -4 }, b: { hip: -4, knee: -4 } },
    arms: { f: { sh: 84, el: 12 + 3 * b, hand: 'open' }, b: { sh: -6, el: 30 } } }); },
  highFive(t, D_ = 1.1) { // raise, slap, recoil; one-shot
    const u = t / D_, up = pose({ spine: 2, arms: { f: { sh: 96, el: 84, hand: 'open' }, b: { sh: -10, el: 24 } } });
    const slap = pose({ spine: 8, head: -6, arms: { f: { sh: 118, el: 40, hand: 'open' }, b: { sh: -10, el: 24 } } });
    return keyed(u, [[0, pose({})], [0.3, up], [0.45, up], [0.56, slap], [0.66, up], [0.85, up], [1, pose({})]]);
  },
  throwBall(t, D_ = 1.1) { // windup, release, follow-through; one-shot
    const u = t / D_;
    const wind = pose({ spine: -6, head: 6, arms: { f: { sh: -50, el: 100, hand: 'fist' }, b: { sh: 10, el: 40 } }, legs: { f: { hip: -12, knee: -8 }, b: { hip: 14, knee: -10 } } });
    const release = pose({ spine: 14, head: -10, arms: { f: { sh: 150, el: 6, hand: 'open' }, b: { sh: -20, el: 30 } }, legs: { f: { hip: 18, knee: -10 }, b: { hip: -16, knee: -6 } } });
    const follow = pose({ spine: 12, head: -12, arms: { f: { sh: 118, el: 20, hand: 'open' }, b: { sh: -10, el: 24 } }, legs: { f: { hip: 16, knee: -10 }, b: { hip: -18, knee: -6 } } });
    return keyed(u, [[0, pose({})], [0.3, wind], [0.5, wind], [0.62, release], [0.8, follow], [1, pose({})]]);
  },
  flip(t, D_ = 1.25) { // forward somersault: tuck, rotate 360 degrees about the pelvis, land
    const u = t / D_;
    const crouch = pose({ spine: 24, head: -12, arms: { f: { sh: -40, el: 30 }, b: { sh: -30, el: 30 } }, legs: { f: { hip: 48, knee: -82, foot: 20 }, b: { hip: 40, knee: -78, foot: 20 } } });
    const tuck = pose({ spine: 0, arms: { f: { sh: 150, el: 60 }, b: { sh: 140, el: 60 } }, legs: { f: { hip: 96, knee: -120, foot: 0 }, b: { hip: 96, knee: -118, foot: 0 } } });
    const P = keyed(u, [[0, pose({})], [0.16, crouch], [0.3, tuck], [0.72, tuck], [0.84, crouch], [1, pose({})]]);
    P.bodyRot = 360 * ease(clamp((u - 0.2) / 0.6));
    P.lift = 170 * Math.sin(clamp((u - 0.12) / 0.76) * Math.PI);
    return P;
  },
  // ---------- front-view moves
  spinFront(t, T = 1.2) { return pose({ turn: 2 * Math.PI * t / T, lift: 0, arms: { l: { sh: 58, el: 12, hand: 'open' }, r: { sh: 58, el: 12, hand: 'open' } } }, STAND_FRONT); },
  waveFront(t) { const w = Math.sin(t * 9); return pose({ arms: { r: { sh: 125, el: 22 + 24 * w, hand: 'open' }, l: { sh: 10, el: 6 } }, head: 4 * Math.sin(t * 2), breath: t * 2.2 }, STAND_FRONT); },
  cheer(t, T = 0.9) {
    const p = (t % T) / T, up = Math.sin(p * Math.PI);
    return pose({ lift: 60 * up, arms: { l: { sh: 155 + 8 * up, el: 15, hand: 'fist' }, r: { sh: 155 + 8 * up, el: 15, hand: 'fist' } },
      legs: { l: { hip: 6 + 6 * (1 - up), knee: 20 * (1 - up) }, r: { hip: 6 + 6 * (1 - up), knee: 20 * (1 - up) } } }, STAND_FRONT);
  },
  dance(t, T = 0.8, v = 0) {
    const p = 2 * Math.PI * t / T, s = Math.sin(p), bounce = Math.abs(Math.sin(p));
    if (v % 2 === 0) return pose({ spine: 8 * s, head: -8 * s,
      arms: { l: { sh: 120 + 40 * s, el: 40 - 30 * s, hand: 'point' }, r: { sh: 50 - 30 * s, el: 70, hand: 'fist' } },
      legs: { l: { hip: 8 + 6 * s, knee: 18 * bounce }, r: { hip: 8 - 6 * s, knee: 18 * (1 - bounce) } } }, STAND_FRONT);
    return pose({ spine: -6 * s, head: 6 * s, lift: 8 * bounce,
      arms: { l: { sh: 90 + 30 * s, el: 90, hand: 'open' }, r: { sh: 90 - 30 * s, el: 90, hand: 'open' } },
      legs: { l: { hip: 10 + 8 * s, knee: 26 * bounce }, r: { hip: 10 - 8 * s, knee: 26 * bounce } } }, STAND_FRONT);
  },
  walkFront(t, T = 1.0) { // walking toward the camera (or away): knees lift in turn, arms swing, small bob
    const p = 2 * Math.PI * t / T, s = Math.sin(p), a = Math.max(0, s), b = Math.max(0, -s);
    return pose({ head: 2 * Math.sin(2 * p), lift: 7 * Math.abs(s), breath: t * 2.2,
      arms: { l: { sh: 14 + 18 * s, el: 16 + 14 * a, hand: 'open' }, r: { sh: 14 - 18 * s, el: 16 + 14 * b, hand: 'open' } },
      legs: { l: { hip: 3, knee: 38 * a }, r: { hip: 3, knee: 38 * b } } }, STAND_FRONT);
  },
  talkFront(t) { const a = Math.sin(t * 2.6); return pose({ head: 3 * a, arms: { l: { sh: 30 + 12 * a, el: 70 + 15 * a, hand: 'open' }, r: { sh: 26 - 10 * a, el: 75, hand: 'open' } }, breath: t * 2.2 }, STAND_FRONT); },
  jumpFront(t, D_ = 1.2) {
    const u = t / D_;
    const crouch = pose({ arms: { l: { sh: 30, el: 10 }, r: { sh: 30, el: 10 } }, legs: { l: { hip: 6, knee: 40 }, r: { hip: 6, knee: 40 } } }, STAND_FRONT);
    const up = pose({ arms: { l: { sh: 160, el: 10, hand: 'open' }, r: { sh: 160, el: 10, hand: 'open' } }, legs: { l: { hip: 14, knee: 8 }, r: { hip: 14, knee: 8 } } }, STAND_FRONT);
    const P = keyed(u, [[0, STAND_FRONT], [0.22, crouch], [0.38, up], [0.62, up], [0.78, crouch], [1, STAND_FRONT]]);
    const airU = clamp((u - 0.3) / 0.45); P.lift = 200 * Math.sin(airU * Math.PI) * (u > 0.3 && u < 0.75 ? 1 : 0);
    return P;
  },
  shrug(t) { const a = Math.sin(t * 3); return pose({ head: 8, arms: { l: { sh: 40, el: 100 + 8 * a, hand: 'open' }, r: { sh: 40, el: 100 + 8 * a, hand: 'open' } } }, STAND_FRONT); }
};

/* ====================================================================== KINEMATICS */
function solveSide(C, P) {
  const B = C.body, J = {};
  J.pelvis = [0, 0];
  const up = [Math.sin(P.spine * D), -Math.cos(P.spine * D)];
  J.chest = [up[0] * B.Lt, up[1] * B.Lt];
  J.shoulder = [up[0] * (B.Lt - 10), up[1] * (B.Lt - 10)];
  const ha = P.spine + (P.head || 0) * 0.5;
  J.head = [J.chest[0] + Math.sin(ha * D) * B.Ln, J.chest[1] - Math.cos(ha * D) * B.Ln];
  J.headRot = P.spine + (P.head || 0);
  for (const k of ['f', 'b']) {
    const a = P.arms[k], ua = P.spine + a.sh, fa = ua + a.el;
    const e = down(ua, B.arm[0]); const w = down(fa, B.arm[1]);
    J['elbow_' + k] = [J.shoulder[0] + e[0], J.shoulder[1] + e[1]];
    J['wrist_' + k] = [J['elbow_' + k][0] + w[0], J['elbow_' + k][1] + w[1]];
    J['foreA_' + k] = fa;
    const l = P.legs[k], sa = l.hip + l.knee;
    const kn = down(l.hip, B.leg[0]), sh = down(sa, B.leg[1]);
    J['knee_' + k] = [kn[0], kn[1]];
    J['ankle_' + k] = [kn[0] + sh[0], kn[1] + sh[1]];
    J['shinA_' + k] = sa; J['footA_' + k] = -sa + (l.foot || 0);
  }
  return J;
}
function solveFront(C, P) {
  const B = C.body, J = {};
  J.pelvis = [0, 0];
  const s = P.spine || 0;
  J.chest = rot(0, -B.Lt, s);
  J.head = (() => { const [x, y] = rot(0, -B.Lt - B.Ln, s); return [x, y]; })();
  J.headRot = s + (P.head || 0);
  for (const [k, sg] of [['l', -1], ['r', 1]]) {
    const sp = rot(sg * (B.sw - 12), -B.Lt + 10, s);
    J['shoulder_' + k] = sp;
    const a = P.arms[k]; const ua = a.sh, fa = a.sh + a.el;
    const e = [sg * Math.sin(ua * D) * B.arm[0], Math.cos(ua * D) * B.arm[0]];
    const w = [sg * Math.sin(fa * D) * B.arm[1], Math.cos(fa * D) * B.arm[1]];
    J['elbow_' + k] = [sp[0] + e[0], sp[1] + e[1]];
    J['wrist_' + k] = [J['elbow_' + k][0] + w[0], J['elbow_' + k][1] + w[1]];
    J['foreA_' + k] = fa * sg;
    const l = P.legs[k], hp = [sg * B.hipW, 0];
    const kn = [sg * Math.sin(l.hip * D) * B.leg[0], Math.cos(l.hip * D) * B.leg[0]];
    // knee bends outward: knee point pushed out, foot back under
    const kb = l.knee || 0;
    const kneeP = [hp[0] + kn[0] + sg * Math.sin(kb * D) * B.leg[0] * 0.55, hp[1] + kn[1] - (1 - Math.cos(kb * D)) * B.leg[0] * 0.5];
    const shA = l.hip - kb * 0.9;
    const anc = [kneeP[0] + sg * Math.sin(shA * D) * B.leg[1], kneeP[1] + Math.cos(shA * D) * B.leg[1] - (1 - Math.cos(kb * D)) * B.leg[1] * 0.45];
    J['hip_' + k] = hp; J['knee_' + k] = kneeP; J['ankle_' + k] = anc;
  }
  return J;
}
function groundOffset(C, P, J) {
  const B = C.body; let maxY = -1e9; const pts = [];
  const br = P.bodyRot || 0;
  const add = (x, y) => { const [rx, ry] = rot(x, y, br); pts.push(ry); };
  if (P.view === 'front') {
    for (const k of ['l', 'r']) add(J['ankle_' + k][0], J['ankle_' + k][1] + 22);
  } else {
    for (const k of ['f', 'b']) {
      const a = J['ankle_' + k], fa = J['footA_' + k];
      for (const [lx, ly] of [[-16, 18], [44, 18]]) { const [rx, ry] = rot(lx, ly, fa); add(a[0] + rx, a[1] + ry); }
      if (!P.groundFeetOnly) {
        if (P.groundAll || P.spine > 40) { add(J['knee_' + k][0], J['knee_' + k][1] + B.w.shin / 2); }
        if (P.groundAll || P.spine > 40) add(J['wrist_' + k][0], J['wrist_' + k][1] + 14);
      }
    }
    if (P.groundAll) add(0, 26);
    if (P.groundAll && P.spine > 60) add(J.shoulder[0], J.shoulder[1] + 26); // chest on the floor (prone, push-ups)
  }
  for (const y of pts) maxY = Math.max(maxY, y);
  return -maxY;
}

/* ====================================================================== DRAWING HELPERS */
function limb(pts, w, col, outline = true) {
  const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join(' L');
  return (outline ? `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${f(w + 9)}" stroke-linecap="round" stroke-linejoin="round"/>` : '') +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function along(a, b, u) { return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
function hand(C, p, ang, type) {
  const [x, y] = p; let g = '';
  if (type === 'point') {
    const [dx, dy] = down(ang, 24);
    g += limb([[x, y], [x + dx, y + dy]], 9, C.skin);
  }
  g += `<circle cx="${f(x)}" cy="${f(y)}" r="14" fill="${C.skin}" stroke="${OUT}" stroke-width="4.5"/>`;
  if (type === 'open') { const [dx, dy] = down(ang + 70, 12); g += `<ellipse cx="${f(x + dx)}" cy="${f(y + dy)}" rx="6" ry="5" fill="${C.skin}" stroke="${OUT}" stroke-width="3.5"/>`; }
  if (type === 'fist') g += `<path d="M${f(x - 6)},${f(y - 3)} L${f(x + 6)},${f(y - 3)}" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
  return g;
}
function topFill(O) { return O.top.pattern ? `url(#pat-${O.top.pattern})` : O.top.color; }
function botFill(O) { return O.bottom.pattern ? `url(#pat-${O.bottom.pattern})` : O.bottom.color; }

function drawArm(C, O, J, k, view) {
  const S = view === 'front' ? J['shoulder_' + k] : J.shoulder, E = J['elbow_' + k], Wr = J['wrist_' + k], B = C.body;
  const sl = O.top.sleeve, sc = O.top.pattern ? O.top.color : O.top.color;
  let g = limb([S, E, Wr], B.w.fore, C.skin);
  if (sl === 'long') { g += limb([S, E, along(E, Wr, 0.92)], B.w.arm - 2, sc); g += limb([along(E, Wr, 0.82), along(E, Wr, 0.92)], B.w.arm + 2, O.top.shade); }
  else if (sl === 'rolled') { g += limb([S, along(S, E, 0.95)], B.w.arm, sc); g += limb([along(S, E, 0.8), along(S, E, 0.98)], B.w.arm + 5, O.top.shade); }
  else if (sl === 'short') { g += limb([S, along(S, E, 0.62)], B.w.arm + 2, sc); }
  if (O.top.pattern && sl !== 'none') {
    const end = sl === 'long' ? along(E, Wr, 0.82) : sl === 'rolled' ? along(S, E, 0.8) : along(S, E, 0.6);
    const pts = sl === 'long' ? [S, E, end] : [S, end];
    g += `<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' L')}" fill="none" stroke="url(#pat-${O.top.pattern})" stroke-width="${B.w.arm - 6}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return g;
}
function shoe(C, O, a, fa, view, sg = 1) {
  const t = O.shoes.type, col = O.shoes.color;
  let s = '';
  if (view === 'front') {
    const x = a[0], y = a[1];
    if (t === 'sandals') return `<ellipse cx="${f(x + sg * 4)}" cy="${f(y + 12)}" rx="20" ry="11" fill="${C.skin}" stroke="${OUT}" stroke-width="4"/><path d="M${f(x - 14 + sg * 4)},${f(y + 8)} L${f(x + 18 + sg * 4)},${f(y + 8)}" stroke="${col}" stroke-width="6"/><rect x="${f(x - 18 + sg * 4)}" y="${f(y + 18)}" width="40" height="6" rx="3" fill="${col}"/>`;
    const h = t === 'boots' ? 34 : t === 'sneakers' ? 22 : 18;
    s = `<path d="M${f(x - 18)},${f(y + 20 - h)} L${f(x + 18)},${f(y + 20 - h)} L${f(x + 20 + sg * 6)},${f(y + 16)} Q${f(x + sg * 4)},${f(y + 26)} ${f(x - 20 + sg * 6)},${f(y + 16)} Z" fill="${col}" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/>`;
    if (t === 'sneakers') s += `<rect x="${f(x - 21 + sg * 6)}" y="${f(y + 14)}" width="42" height="8" rx="4" fill="#FFFFFF" stroke="${OUT}" stroke-width="3"/>`;
    else s += `<rect x="${f(x - 21 + sg * 6)}" y="${f(y + 16)}" width="42" height="7" rx="3" fill="#2A1A10"/>`;
    return s;
  }
  const tr = `translate(${f(a[0])},${f(a[1])}) rotate(${f(fa)})`;
  if (t === 'boots') s = `<path d="M-16,-26 L16,-26 Q40,-18 44,4 L44,12 L-18,12 Z" fill="${col}" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/><rect x="-20" y="10" width="68" height="9" rx="4" fill="#3B2614"/><path d="M-2,-14 L14,-14 M-2,-4 L16,-4" stroke="#D9B48A" stroke-width="3"/>`;
  else if (t === 'sneakers') s = `<path d="M-15,-14 L12,-14 Q38,-10 44,6 L44,10 L-16,10 Z" fill="${col}" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/><rect x="-18" y="8" width="64" height="9" rx="4" fill="#FFFFFF" stroke="${OUT}" stroke-width="3"/><path d="M2,-8 L22,-8" stroke="${OUT}" stroke-width="2.5" opacity=".5"/>`;
  else if (t === 'formal') s = `<path d="M-14,-12 L10,-12 Q40,-6 46,8 L46,12 L-15,12 Z" fill="${col}" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/><path d="M14,-4 Q26,-4 34,2" stroke="#ffffff" stroke-width="2.5" fill="none" opacity=".35"/>`;
  else if (t === 'sandals') s = `<path d="M-12,-10 L10,-10 Q34,-6 40,8 L-12,10 Z" fill="${C.skin}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><rect x="-16" y="8" width="60" height="7" rx="3" fill="${col}" stroke="${OUT}" stroke-width="2.5"/><path d="M6,-8 L18,8" stroke="${col}" stroke-width="6"/>`;
  else s = `<path d="M-12,-10 L10,-10 Q36,-6 42,8 L-12,10 Z" fill="${col}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><rect x="-14" y="8" width="58" height="6" rx="3" fill="#2A1A10"/>`;
  return `<g transform="${tr}">${s}</g>`;
}
function drawLeg(C, O, J, k, view) {
  const B = C.body, hipP = view === 'front' ? J['hip_' + k] : [0, 0], K = J['knee_' + k], A = J['ankle_' + k];
  const bt = O.bottom.type; let g = '';
  if (bt === 'pants') g += limb([hipP, K, along(K, A, 0.9)], B.w.thigh, botFill(O).startsWith('url') ? O.bottom.color : O.bottom.color);
  else { g += limb([hipP, K, A], B.w.shin - 4, C.skin); if (bt === 'shorts') g += limb([hipP, along(hipP, K, 0.85)], B.w.thigh + 4, O.bottom.color); }
  g += view === 'front' ? shoe(C, O, A, 0, 'front', k === 'l' ? -1 : 1) : shoe(C, O, A, J['footA_' + k], 'side');
  return g;
}

/* ====================================================================== HEADS & FACES */
const EXPR = {
  neutral: { brow: [0, 0, 0, 0], eyes: 'open', mouth: 'smallsmile' },
  happy: { brow: [0, 0, 0, 0], eyes: 'open', mouth: 'grin' },
  laugh: { brow: [-4, 4, 4, 4], eyes: 'happy', mouth: 'laugh' },
  surprised: { brow: [-12, 0, -12, 0], eyes: 'wide', mouth: 'o' },
  curious: { brow: [2, 0, -12, -12], eyes: 'look', look: [6, -1], mouth: 'smirk' },
  sad: { brow: [0, -14, 0, -14], eyes: 'open', mouth: 'frown' },
  scared: { brow: [-12, -16, -12, -16], eyes: 'wide', mouth: 'wavy' },
  angry: { brow: [2, 16, 2, 16], eyes: 'open', mouth: 'flat' },
  thinking: { brow: [0, 0, -10, -8], eyes: 'look', look: [-5, -5], mouth: 'side' },
  determined: { brow: [2, 9, 2, 9], eyes: 'open', mouth: 'flatsmile' },
  dizzy: { brow: [-4, -10, -4, -10], eyes: 'spiral', mouth: 'wavy' },
  talkA: { brow: [-2, 0, -2, 0], eyes: 'open', mouth: 'talkA' },
  talkO: { brow: [-2, 0, -2, 0], eyes: 'open', mouth: 'talkO' }
};
/* visMouth: audio-driven viseme mouth. v = {open 0..1 (jaw), wide 0..1 (spread, E/I), round 0..1 (O/U/W), teeth 0..1 (S/F/T),
 * close 0..1 (M/B/P lips pressed)}. cx, cy: mouth centre; k: size (side view is smaller). */
function visMouth(v, cx, cy, k, lc) {
  const open = clamp(v.open || 0) * (1 - clamp(v.close || 0)), wide = clamp(v.wide || 0), round = clamp(v.round || 0), teeth = clamp(v.teeth || 0);
  const w = (15 + 7 * wide - 7 * round) * k, h = (1.5 + 24 * open) * k;
  if (h < 3.2 * k) { // lips together: a soft line, slightly pressed for M/B/P
    const pr = (v.close || 0) > 0.5 ? 2 : 0;
    return `<path d="M${f(cx - w)},${f(cy + 1)} Q${f(cx)},${f(cy + 5 * k - pr)} ${f(cx + w)},${f(cy + 1)}" stroke="${OUT}" stroke-width="${f(4.5 * Math.max(k, 0.8))}" fill="none" stroke-linecap="round"/>`;
  }
  const top = cy - 1 * k, bot = cy + h, rr = 0.55 + 0.45 * round;
  const d = `M${f(cx - w)},${f(cy)} Q${f(cx - w * 0.5)},${f(top - h * 0.12 * rr)} ${f(cx)},${f(top - h * 0.1)} Q${f(cx + w * 0.5)},${f(top - h * 0.12 * rr)} ${f(cx + w)},${f(cy)}`
    + ` Q${f(cx + w * (0.85 + 0.15 * round))},${f(bot)} ${f(cx)},${f(bot)} Q${f(cx - w * (0.85 + 0.15 * round))},${f(bot)} ${f(cx - w)},${f(cy)} Z`;
  const id = 'vm' + Math.round(cx) + '_' + Math.round(cy * 10);
  let g = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#5B1F22"/>`;
  g += `<g clip-path="url(#${id})"><ellipse cx="${f(cx)}" cy="${f(bot + 2 * k)}" rx="${f(w * 0.7)}" ry="${f(Math.max(3, h * 0.38))}" fill="#E07A7A"/>`;
  if (teeth > 0.05 || open > 0.35) g += `<rect x="${f(cx - w)}" y="${f(top - h * 0.2)}" width="${f(2 * w)}" height="${f(Math.min(h * 0.32, 8 * k) + teeth * 3 * k)}" fill="#FFFFFF"/>`;
  g += `</g><path d="${d}" fill="none" stroke="${OUT}" stroke-width="${f(4 * Math.max(k, 0.8))}" stroke-linejoin="round"/>`;
  return g;
}
function faceFront(C, E, blink, t) {
  const ex = 27, ey = 8; let g = '';
  const [dl, tl, dr, tr] = E.brow;
  const bw = C.lashes ? 7 : 9;
  g += `<path d="M-46,${-24 + dl} Q-28,${-36 + dl + tl * 0.3} -8,${-26 + dl + tl}" fill="none" stroke="${C.hair === '#B8732F' ? '#7A4A22' : '#1F1A1A'}" stroke-width="${bw}" stroke-linecap="round"/>`;
  g += `<path d="M8,${-26 + dr + tr} Q28,${-36 + dr + tr * 0.3} 46,${-24 + dr}" fill="none" stroke="${C.hair === '#B8732F' ? '#7A4A22' : '#1F1A1A'}" stroke-width="${bw}" stroke-linecap="round"/>`;
  const L = E.look || [0, 0];
  for (const sx of [-1, 1]) {
    const x = sx * ex;
    if (blink || E.eyes === 'closed') g += `<path d="M${x - 10},${ey + 2} Q${x},${ey + 8} ${x + 10},${ey + 2}" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    else if (E.eyes === 'happy') g += `<path d="M${x - 10},${ey + 6} Q${x},${ey - 6} ${x + 10},${ey + 6}" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    else if (E.eyes === 'wide') g += `<circle cx="${x}" cy="${ey}" r="13" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="${x}" cy="${ey + 1}" r="6" fill="${C.eye}"/><circle cx="${x + 2}" cy="${ey - 2}" r="2" fill="#fff"/>`;
    else if (E.eyes === 'spiral') g += `<path d="M${x},${ey} m-2,0 a2,2 0 1,1 4,0 a5,5 0 1,1 -9,0 a8,8 0 1,1 15,0" stroke="${OUT}" stroke-width="3" fill="none"/>`;
    else {
      g += `<ellipse cx="${x + L[0]}" cy="${ey + 2 + L[1]}" rx="6.5" ry="9" fill="${C.eye}"/><circle cx="${x + 2 + L[0]}" cy="${ey - 2 + L[1]}" r="2.4" fill="#fff"/>`;
      if (C.lashes) g += `<path d="M${x + sx * 7},${ey - 6} l${sx * 6},-5 M${x + sx * 3},${ey - 8} l${sx * 3},-6" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`;
    }
  }
  // nose
  g += C.nose === 'wide' ? `<path d="M-9,22 Q-14,36 -2,37 Q0,39 2,37 Q14,36 9,22" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>`
    : `<path d="M-2,22 Q8,32 -4,37" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>`;
  // facial hair under mouth
  if (C.beard) g += `<path d="M-62,18 C-60,60 -32,86 0,88 C32,86 60,60 62,18 C54,46 40,60 22,64 Q0,58 -22,64 C-40,60 -54,46 -62,18 Z" fill="${C.hair}"/><path d="M-22,45 Q0,37 22,45 Q0,50 -22,45 Z" fill="${C.hair}"/>`;
  if (C.mustache) g += `<path d="M-16,44 Q0,39 16,44 Q0,46 -16,44 Z" fill="${C.hair}" opacity=".85"/>`;
  // mouth
  const m = E.mouth, lc = C.lips;
  if (m === 'grin') g += `<path d="M-22,48 Q0,72 22,48 Q0,56 -22,48 Z" fill="${lc}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M-14,51 Q0,55 14,51" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if (m === 'laugh') g += `<path d="M-26,46 Q0,84 26,46 Z" fill="${lc}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M-18,49 L18,49" stroke="#fff" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="66" rx="9" ry="5" fill="#E07A7A"/>`;
  else if (m === 'o') g += `<ellipse cx="0" cy="56" rx="10" ry="13" fill="${lc}" stroke="${OUT}" stroke-width="4"/>`;
  else if (m === 'smirk') g += `<path d="M-8,54 Q8,52 22,46" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  else if (m === 'frown') g += `<path d="M-16,58 Q0,46 16,58" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  else if (m === 'wavy') g += `<path d="M-18,54 q4.5,-6 9,0 t9,0 t9,0 t9,0" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if (m === 'flat') g += `<path d="M-14,54 L14,54" stroke="${OUT}" stroke-width="4.5" stroke-linecap="round"/>`;
  else if (m === 'flatsmile') g += `<path d="M-16,52 Q0,58 16,52" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  else if (m === 'side') g += `<path d="M2,54 L18,51" stroke="${OUT}" stroke-width="4.5" stroke-linecap="round"/>`;
  else if (m === 'vis') g += visMouth(E.vis || {}, 0, 50, 1, lc);
  else if (m === 'talkA') g += `<path d="M-14,49 Q0,47 14,49 Q12,66 0,66 Q-12,66 -14,49 Z" fill="${lc}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  else if (m === 'talkO') g += `<ellipse cx="0" cy="55" rx="8" ry="8" fill="${lc}" stroke="${OUT}" stroke-width="4"/>`;
  else g += `<path d="M-14,50 Q0,60 14,50" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  // cheeks, freckles, mole
  g += `<ellipse cx="-44" cy="38" rx="10" ry="6" fill="${C.blush}" opacity=".4"/><ellipse cx="44" cy="38" rx="10" ry="6" fill="${C.blush}" opacity=".4"/>`;
  if (C.freckles) for (const [x, y] of [[-40, 26], [-34, 32], [-46, 32], [40, 26], [34, 32], [46, 32]]) g += `<circle cx="${x}" cy="${y}" r="1.8" fill="#B5703F" opacity=".8"/>`;
  if (C.mole) g += `<circle cx="34" cy="36" r="3.2" fill="#3a2418"/>`;
  return g;
}
function hairFront(C, layer) {
  const h = C.hair, hi = C.hairHi; const st = C.hairStyle;
  if (layer === 'back') {
    if (st === 'wavy') return `<path d="M-74,-20 C-98,40 -92,110 -66,140 C-46,150 -34,128 -44,96 L44,96 C34,128 46,150 66,140 C92,110 98,40 74,-20 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
    return '';
  }
  if (st === 'spiky') return `<path d="M-72,8 C-84,-40 -64,-86 -22,-90 L-30,-112 L-6,-96 L6,-120 L18,-98 L40,-112 L34,-90 C66,-84 86,-44 74,8 C70,-20 60,-34 50,-38 C42,-24 24,-30 14,-46 C2,-30 -18,-28 -28,-44 C-38,-28 -58,-26 -72,8 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-60,-40 Q-50,-60 -34,-66 M40,-66 Q58,-58 64,-36" fill="none" stroke="${hi}" stroke-width="3" stroke-linecap="round"/>`;
  if (st === 'wavy') return `<path d="M-70,14 C-82,-46 -44,-90 6,-88 C58,-86 84,-42 72,18 C66,-6 56,-24 40,-34 C22,-20 -8,-14 -30,-30 C-44,-22 -60,-6 -70,14 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-40,-62 Q-10,-80 30,-70 M44,-56 Q60,-44 64,-26" fill="none" stroke="${hi}" stroke-width="4" stroke-linecap="round"/>`;
  if (st === 'coily') {
    let g = `<path d="M-70,0 C-78,-58 -40,-90 0,-90 C40,-90 78,-58 70,0 C64,-24 56,-34 44,-40 Q0,-52 -44,-40 C-56,-34 -64,-24 -70,0 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
    for (let i = 0; i < 26; i++) { const a = -160 + i * 5.4, r = 60 + (i % 3) * 9; const x = Math.cos(a * D) * r * 0.95, y = Math.sin(a * D) * r * 0.9 - 14; if (y < -36) g += `<path d="M${f(x - 4)},${f(y)} q4,-5 8,0" stroke="${hi}" stroke-width="2.5" fill="none"/>`; }
    return g;
  }
  if (st === 'sidepart') return `<path d="M-70,6 C-80,-52 -46,-88 0,-88 C50,-88 80,-52 70,6 C66,-16 60,-30 48,-38 C30,-46 4,-42 -16,-52 C-24,-36 -50,-34 -60,-22 C-66,-12 -68,-4 -70,6 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-16,-52 Q-10,-70 -4,-82" stroke="${hi}" stroke-width="3" fill="none"/><path d="M10,-66 Q40,-72 60,-50" stroke="${hi}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return '';
}
function shadeHex(c, k) {   // lighten (k>0) or darken (k<0) a #rrggbb colour
  const n = parseInt(c.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)));
  return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join('');
}
// tall Siberian (Yakut) fur hat: a high fur crown, a beaded band, fur flaps over the ears; dx shifts it for the side view
function yakutHat(O, dx) {
  const c = O.hatColor || '#5A3E2A', d = shadeHex(c, -0.25), b = O.hatBand || '#B8282E', hi = shadeHex(c, 0.28);
  let g = `<path d="M${-70 + dx},-60 L${-78 + dx},-6 Q${-64 + dx},8 ${-50 + dx},-6 L${-48 + dx},-60 Z M${70 + dx},-60 L${78 + dx},-6 Q${64 + dx},8 ${50 + dx},-6 L${48 + dx},-60 Z" fill="${d}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  g += `<path d="M${-64 + dx},-70 Q${-70 + dx},-176 ${dx},-182 Q${70 + dx},-176 ${64 + dx},-70 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  g += `<path d="M${-40 + dx},-150 q8,-8 16,0 M${-8 + dx},-160 q8,-8 16,0 M${24 + dx},-150 q8,-8 16,0 M${-30 + dx},-118 q8,-8 16,0 M${10 + dx},-124 q8,-8 16,0" stroke="${hi}" stroke-width="3.5" fill="none"/>`;
  g += `<path d="M${-72 + dx},-58 Q${dx},-74 ${72 + dx},-58 L${70 + dx},-88 Q${dx},-104 ${-70 + dx},-88 Z" fill="${b}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  for (let i = -3; i <= 3; i++) g += `<path d="M${i * 18 + dx},${-87 + Math.abs(i) * 1.5} l7,8 l-7,8 l-7,-8 Z" fill="${O.hatBead || '#F2D36B'}" stroke="${OUT}" stroke-width="2"/>`;
  g += `<circle cx="${dx}" cy="-184" r="9" fill="${hi}" stroke="${OUT}" stroke-width="4"/>`;
  return g;
}
function hat(C, O, view) {
  const H = O.hat; if (!H) return '';
  if (view === 'front') {
    if (H === 'ushanka') { const c = O.hatColor || '#6B4A32', d = shadeHex(c, -0.22);
      return `<path d="M-66,-58 L-76,-2 Q-64,10 -52,-4 L-50,-58 Z" fill="${d}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M66,-58 L76,-2 Q64,10 52,-4 L50,-58 Z" fill="${d}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-62,-62 Q-66,-122 0,-124 Q66,-122 62,-62 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-72,-58 Q0,-74 72,-58 L70,-90 Q0,-108 -70,-90 Z" fill="${d}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-58,-80 q6,-6 12,0 M-30,-86 q6,-6 12,0 M2,-88 q6,-6 12,0 M32,-86 q6,-6 12,0" stroke="${shadeHex(c, 0.25)}" stroke-width="3" fill="none"/>`; }
    if (H === 'yakut') return yakutHat(O, 0);
    if (H === 'hijab') { const c = O.hatColor || '#3E6FB0', d = shadeHex(c, -0.2), hi = shadeHex(c, 0.25);
      return `<path fill-rule="evenodd" d="M0,-100 C62,-100 90,-60 90,2 C90,60 78,98 64,114 L-64,114 C-78,98 -90,60 -90,2 C-90,-60 -62,-100 0,-100 Z M0,-58 C36,-58 56,-26 56,12 C56,50 32,72 0,72 C-32,72 -56,50 -56,12 C-56,-26 -36,-58 0,-58 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-56,90 Q0,106 56,90 M-74,-40 Q-80,10 -70,60 M74,-40 Q80,10 70,60" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-40,-80 Q0,-94 40,-80" stroke="${hi}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
    if (H === 'ninja') { const c = O.hatPattern ? `url(#pat-${O.hatPattern})` : (O.hatColor || '#7A1F2B');
      return `<path fill-rule="evenodd" d="M0,-104 C72,-104 88,-44 88,10 C88,72 52,94 0,94 C-52,94 -88,72 -88,10 C-88,-44 -72,-104 0,-104 Z M-60,-26 Q0,-34 60,-26 L60,22 Q0,30 -60,22 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-4,-102 L-30,-136 L6,-118 L34,-140 L12,-100 Z" fill="${c}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`; }
    if (H === 'turban') { const c = O.hatColor || '#F2EEE4', d = shadeHex(c, -0.18);
      return `<path d="M-64,-56 Q-80,-118 -6,-132 Q76,-128 66,-56 Q0,-74 -64,-56 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-60,-70 Q-10,-130 56,-104 M-62,-88 Q0,-118 62,-78 M-40,-112 Q10,-90 64,-66" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
    if (H === 'udeng') { const c = O.hatColor || '#5A3A22', d = shadeHex(c, -0.25);
      return `<path d="M-66,-58 Q-64,-100 0,-106 Q64,-100 66,-58 Q0,-74 -66,-58 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-10,-100 L0,-128 L12,-100 Z" fill="${d}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><path d="M-60,-74 Q0,-86 60,-74" stroke="${d}" stroke-width="5" fill="none"/>`; }
    if (H === 'helmet') { const c = O.hatColor || '#C62828', d = shadeHex(c, -0.25), hi = shadeHex(c, 0.35);   // half-face motorbike helmet + clear visor
      return `<path d="M-78,30 C-90,-40 -62,-104 0,-106 C62,-104 90,-40 78,30 L64,32 C66,-8 56,-40 40,-50 L-40,-50 C-56,-40 -66,-8 -64,32 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-30,-92 Q0,-100 30,-92" stroke="${hi}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-60,-44 Q0,-60 60,-44" stroke="${d}" stroke-width="5" fill="none"/>`
        + `<path d="M-58,-48 Q0,-64 58,-48 L54,-14 Q0,-26 -54,-14 Z" fill="#BFE4FF" fill-opacity=".35" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`
        + `<path d="M-64,30 Q-50,60 -20,66 M64,30 Q50,60 20,66" stroke="#2a2a2a" stroke-width="4" fill="none"/>`; }
    if (H === 'peci') return `<path d="M-52,-62 L-48,-104 Q0,-112 48,-104 L52,-62 Q0,-70 -52,-62 Z" fill="#1A1A1E" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-46,-96 Q0,-103 46,-96" stroke="#3a3a42" stroke-width="3" fill="none"/>`;
    if (H === 'explorer') return `<ellipse cx="0" cy="-66" rx="104" ry="20" fill="#C9AE74" stroke="${OUT}" stroke-width="5"/><path d="M-58,-68 Q-56,-118 0,-122 Q56,-118 58,-68 Z" fill="#D8BE84" stroke="${OUT}" stroke-width="5"/><path d="M-56,-80 Q0,-90 56,-80" stroke="#6E4528" stroke-width="9" fill="none"/>`;
    if (H === 'sunhat') return `<ellipse cx="0" cy="-60" rx="118" ry="24" fill="#F0DDA8" stroke="${OUT}" stroke-width="5"/><path d="M-56,-62 Q-52,-112 0,-114 Q52,-112 56,-62 Z" fill="#F4E3B4" stroke="${OUT}" stroke-width="5"/><path d="M-54,-74 Q0,-84 54,-74" stroke="#2E9C94" stroke-width="9" fill="none"/>`;
    if (H === 'cap') return `<path d="M-64,-44 Q-64,-104 0,-106 Q64,-104 64,-44 Q0,-56 -64,-44 Z" fill="${O.capColor || '#C0392B'}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-50,-46 Q0,-30 50,-46 L56,-34 Q0,-14 -56,-34 Z" fill="${O.capColor || '#C0392B'}" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="0" cy="-104" r="5" fill="${OUT}"/>`;
  } else {
    if (H === 'ushanka') { const c = O.hatColor || '#6B4A32', d = shadeHex(c, -0.22);
      return `<path d="M-40,-58 L-48,-2 Q-36,10 -24,-4 L-20,-58 Z" fill="${d}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-60,-60 Q-62,-122 2,-124 Q64,-120 62,-60 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-66,-56 Q0,-72 70,-58 L68,-90 Q0,-108 -64,-88 Z" fill="${d}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`; }
    if (H === 'yakut') return yakutHat(O, 6);
    if (H === 'hijab') { const c = O.hatColor || '#3E6FB0', d = shadeHex(c, -0.2);
      return `<path d="M52,-62 C10,-104 -80,-90 -86,-4 C-90,60 -68,104 -50,116 L32,116 C40,100 40,84 30,66 C4,72 -12,56 -18,26 C-24,-8 -6,-50 52,-62 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-60,-20 Q-66,40 -46,100" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
    if (H === 'ninja') { const c = O.hatPattern ? `url(#pat-${O.hatPattern})` : (O.hatColor || '#7A1F2B');
      return `<path fill-rule="evenodd" d="M10,-104 C70,-100 82,-40 82,10 C82,70 50,94 0,94 C-56,94 -88,64 -88,6 C-88,-56 -50,-106 10,-104 Z M-6,-26 L86,-30 L86,22 L-6,20 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-60,-80 L-104,-100 L-86,-66 L-112,-50 L-70,-56 Z" fill="${c}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`; }
    if (H === 'turban') { const c = O.hatColor || '#F2EEE4', d = shadeHex(c, -0.18);
      return `<path d="M-60,-54 Q-74,-120 4,-132 Q78,-124 62,-54 Q0,-72 -60,-54 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-56,-70 Q0,-128 60,-100 M-58,-90 Q4,-118 62,-78" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
    if (H === 'udeng') { const c = O.hatColor || '#5A3A22', d = shadeHex(c, -0.25);
      return `<path d="M-62,-56 Q-60,-102 4,-106 Q66,-100 64,-56 Q0,-72 -62,-56 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M36,-98 L56,-124 L60,-92 Z" fill="${d}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`; }
    if (H === 'helmet') { const c = O.hatColor || '#C62828', d = shadeHex(c, -0.25), hi = shadeHex(c, 0.35);
      return `<path d="M-80,36 C-94,-40 -54,-106 8,-106 C60,-104 84,-76 82,-44 L40,-44 C28,-40 18,-30 14,-16 L-30,-12 C-40,4 -50,22 -54,40 Z" fill="${c}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M-30,-88 Q10,-100 46,-88" stroke="${hi}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-70,-20 Q-30,-30 10,-24" stroke="${d}" stroke-width="5" fill="none"/>`
        + `<path d="M36,-50 Q80,-54 96,-36 L88,-6 Q66,-12 40,-12 Z" fill="#BFE4FF" fill-opacity=".35" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`
        + `<path d="M-40,30 Q-20,62 12,64" stroke="#2a2a2a" stroke-width="4" fill="none"/>`; }
    if (H === 'peci') return `<path d="M-46,-64 L-42,-104 Q6,-112 50,-102 L52,-60 Q0,-70 -46,-64 Z" fill="#1A1A1E" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
    if (H === 'explorer') return `<path d="M-100,-62 Q0,-82 108,-60 Q0,-48 -100,-62 Z" fill="#C9AE74" stroke="${OUT}" stroke-width="5"/><path d="M-54,-68 Q-50,-118 2,-122 Q56,-118 60,-66 Z" fill="#D8BE84" stroke="${OUT}" stroke-width="5"/><path d="M-52,-80 Q0,-90 58,-78" stroke="#6E4528" stroke-width="9" fill="none"/>`;
    if (H === 'sunhat') return `<path d="M-114,-56 Q0,-82 120,-54 Q0,-40 -114,-56 Z" fill="#F0DDA8" stroke="${OUT}" stroke-width="5"/><path d="M-52,-62 Q-48,-112 4,-114 Q54,-110 58,-60 Z" fill="#F4E3B4" stroke="${OUT}" stroke-width="5"/><path d="M-50,-74 Q0,-84 56,-72" stroke="#2E9C94" stroke-width="9" fill="none"/>`;
    if (H === 'cap') return `<path d="M-62,-40 Q-62,-104 0,-106 Q56,-104 60,-44 Z" fill="${O.capColor || '#C0392B'}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M40,-48 Q90,-50 108,-36 Q80,-28 40,-34 Z" fill="${O.capColor || '#C0392B'}" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/>`;
  }
  return '';
}
function headFront(C, O, E, blink, t) {
  const [rx, ry] = C.body.head; let g = '';
  g += hairFront(C, 'back');
  g += `<ellipse cx="${-rx + 2}" cy="6" rx="14" ry="18" fill="${C.skin}" stroke="${OUT}" stroke-width="5"/><ellipse cx="${rx - 2}" cy="6" rx="14" ry="18" fill="${C.skin}" stroke="${OUT}" stroke-width="5"/>`;
  if (C.earrings) g += `<circle cx="${-rx + 2}" cy="28" r="5" fill="${C.earrings}" stroke="${OUT}" stroke-width="2.5"/><circle cx="${rx - 2}" cy="28" r="5" fill="${C.earrings}" stroke="${OUT}" stroke-width="2.5"/>`;
  g += `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${C.skin}" stroke="${OUT}" stroke-width="5"/>`;
  g += faceFront(C, E, blink, t);
  g += hairFront(C, 'front');
  if (C.glasses) g += `<circle cx="-27" cy="8" r="23" fill="#ffffff" fill-opacity=".12" stroke="${OUT}" stroke-width="5"/><circle cx="27" cy="8" r="23" fill="#ffffff" fill-opacity=".12" stroke="${OUT}" stroke-width="5"/><path d="M-5,6 Q0,0 5,6 M-50,4 L-66,0 M50,4 L66,0" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/><path d="M-38,-4 L-30,-10 M16,-4 L24,-10" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  g += hat(C, O, 'front');
  return g;
}
function headSide(C, O, E, blink, t) {
  const [rx, ry] = C.body.head; const st = C.hairStyle, h = C.hair; let g = '';
  if (st === 'wavy') g += `<path d="M-40,-60 C-90,-30 -96,60 -78,120 C-66,140 -40,138 -30,118 C-24,80 -20,40 -16,10 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  g += `<ellipse cx="0" cy="0" rx="${rx - 2}" ry="${ry}" fill="${C.skin}" stroke="${OUT}" stroke-width="5"/>`;
  g += `<path d="M${rx - 10},10 Q${rx + 14},24 ${rx - 6},36" fill="${C.skin}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  // beard (side)
  if (C.beard) g += `<path d="M-14,30 C-6,62 14,80 36,74 C46,70 52,58 52,48 C44,58 32,60 22,56 C12,52 4,42 -2,26 Z" fill="${h}"/>`;
  // ear
  g += `<ellipse cx="-20" cy="8" rx="13" ry="18" fill="${C.skin}" stroke="${OUT}" stroke-width="5"/><path d="M-24,2 Q-16,8 -24,16" fill="none" stroke="${OUT}" stroke-width="3"/>`;
  if (C.earrings) g += `<circle cx="-20" cy="30" r="5" fill="${C.earrings}" stroke="${OUT}" stroke-width="2.5"/>`;
  // hair cap
  if (st === 'spiky') g += `<path d="M-70,30 C-90,-30 -64,-90 -10,-92 L-14,-114 L8,-98 L22,-118 L30,-94 L52,-104 C70,-80 72,-56 64,-40 C52,-44 40,-40 30,-52 C22,-38 4,-40 -2,-50 C-14,-30 -30,-22 -36,-14 C-44,-4 -50,14 -48,30 C-50,40 -62,42 -70,30 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  else if (st === 'wavy') g += `<path d="M-64,20 C-84,-40 -50,-92 4,-90 C44,-88 68,-66 70,-34 C54,-44 34,-44 20,-52 C8,-36 -20,-30 -38,-16 C-46,-4 -52,10 -64,20 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-30,-70 Q10,-84 40,-68" stroke="${C.hairHi}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if (st === 'coily') { g += `<path d="M-66,24 C-84,-40 -50,-92 4,-92 C46,-90 70,-64 68,-36 C54,-42 40,-42 26,-46 C6,-42 -18,-30 -36,-14 C-42,0 -48,14 -50,26 C-56,32 -62,30 -66,24 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
    for (let i = 0; i < 14; i++) { const x = -50 + i * 8, y = -70 + Math.abs(i - 6) * 3; g += `<path d="M${x},${y} q4,-5 8,0" stroke="${C.hairHi}" stroke-width="2.5" fill="none"/>`; } }
  else if (st === 'sidepart') g += `<path d="M-66,22 C-84,-44 -48,-90 6,-90 C48,-88 70,-66 70,-38 C56,-42 40,-46 24,-50 C4,-46 -20,-34 -36,-16 C-44,-2 -50,12 -54,24 C-58,30 -62,28 -66,22 Z" fill="${h}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-20,-74 Q20,-84 54,-62" stroke="${C.hairHi}" stroke-width="3" fill="none"/>`;
  // eye, brow
  const ex = 44, ey = 8;
  if (blink || E.eyes === 'closed') g += `<path d="M${ex - 8},${ey + 2} Q${ex},${ey + 8} ${ex + 8},${ey + 2}" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if (E.eyes === 'happy') g += `<path d="M${ex - 8},${ey + 5} Q${ex},${ey - 6} ${ex + 8},${ey + 5}" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  else if (E.eyes === 'wide') g += `<ellipse cx="${ex}" cy="${ey}" rx="9" ry="12" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="${ex + 2}" cy="${ey}" r="5" fill="${C.eye}"/>`;
  else if (E.eyes === 'spiral') g += `<path d="M${ex},${ey} m-2,0 a2,2 0 1,1 4,0 a5,5 0 1,1 -9,0 a8,8 0 1,1 15,0" stroke="${OUT}" stroke-width="3" fill="none"/>`;
  else { g += `<ellipse cx="${ex + 2}" cy="${ey + 2}" rx="5" ry="8.5" fill="${C.eye}"/><circle cx="${ex + 3}" cy="${ey - 2}" r="1.9" fill="#fff"/>`; if (C.lashes) g += `<path d="M${ex + 6},${ey - 6} l7,-4" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`; }
  const [dl, tl, dr, tr] = E.brow;
  g += `<path d="M28,${-24 + dr} Q44,${-34 + dr + tr * 0.3} 58,${-24 + dr + tr * 0.5}" fill="none" stroke="${C.hair === '#B8732F' ? '#7A4A22' : '#1F1A1A'}" stroke-width="${C.lashes ? 7 : 9}" stroke-linecap="round"/>`;
  // mouth (side)
  const m = E.mouth, lc = C.lips;
  if (m === 'grin' || m === 'laugh') g += `<path d="M22,44 Q36,${m === 'laugh' ? 68 : 60} 48,42 Z" fill="${lc}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  else if (m === 'o' || m === 'talkO') g += `<ellipse cx="40" cy="50" rx="6" ry="9" fill="${lc}" stroke="${OUT}" stroke-width="3.5"/>`;
  else if (m === 'vis') g += visMouth(E.vis || {}, 38, 47, 0.72, lc);
  else if (m === 'talkA') g += `<path d="M28,45 L48,43 Q46,60 37,60 Q29,58 28,45 Z" fill="${lc}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
  else if (m === 'frown' || m === 'wavy') g += `<path d="M26,52 Q37,44 47,50" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if (m === 'flat' || m === 'side') g += `<path d="M28,48 L47,46" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>`;
  else g += `<path d="M22,44 Q36,56 48,43" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  g += `<ellipse cx="30" cy="34" rx="10" ry="6" fill="${C.blush}" opacity=".45"/>`;
  if (C.freckles) for (const [x, y] of [[26, 24], [34, 28], [22, 30]]) g += `<circle cx="${x}" cy="${y}" r="1.8" fill="#B5703F" opacity=".8"/>`;
  if (C.glasses) g += `<ellipse cx="44" cy="8" rx="12" ry="22" fill="#ffffff" fill-opacity=".12" stroke="${OUT}" stroke-width="5"/><path d="M32,6 L-12,2" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>`;
  g += hat(C, O, 'side');
  return g;
}

/* ====================================================================== TORSO */
function torsoSide(C, O, J, P) {
  const B = C.body, k = B.side, Lt = B.Lt; let g = '';
  const coat = O.top.coat || 0;
  const tf = topFill(O);
  let body = `<path d="M${f(-30 * k)},${-Lt} Q${f(10 * k)},${-Lt - 12} ${f(34 * k)},${-Lt + 8} Q${f(42 * k)},-70 ${f(32 * k)},-6 L${f(-28 * k)},-6 Q${f(-36 * k)},-70 ${f(-30 * k)},${-Lt} Z" fill="${tf}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  if (C.name === 'Emma') body += `<path d="M${f(30 * k)},${-Lt + 30} Q${f(44 * k)},${-Lt + 46} ${f(32 * k)},${-Lt + 62}" fill="none" stroke="${OUT}" stroke-width="3" opacity=".45"/>`;
  if (O.top.neck === 'collar') body += `<path d="M${f(-10 * k)},${-Lt - 6} L${f(10 * k)},${-Lt + 14} L${f(16 * k)},${-Lt - 6} Z" fill="${O.top.shade}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
  if (O.extras && O.extras.includes('tie')) body += `<path d="M${f(14 * k)},${-Lt + 10} L${f(26 * k)},${-Lt + 14} L${f(30 * k)},${-Lt + 70} L${f(22 * k)},${-Lt + 80} Z" fill="${O.tie}" stroke="${OUT}" stroke-width="3"/>`;
  if (O.extras && O.extras.includes('scarf')) body += `<path d="M${f(-26 * k)},${-Lt - 4} Q0,${-Lt + 12} ${f(30 * k)},${-Lt - 2} L${f(32 * k)},${-Lt + 14} Q0,${-Lt + 26} ${f(-26 * k)},${-Lt + 12} Z" fill="${O.scarf}" stroke="${OUT}" stroke-width="3.5"/><path d="M${f(24 * k)},${-Lt + 10} L${f(40 * k)},${-Lt + 60} L${f(28 * k)},${-Lt + 64} Z" fill="${O.scarf}" stroke="${OUT}" stroke-width="3.5"/>`;
  if (O.top.trim) body += `<path d="M${f(-34 * k)},${-Lt + 2} Q${f(4 * k)},${-Lt - 22} ${f(38 * k)},${-Lt + 4} Q${f(30 * k)},${-Lt + 28} ${f(2 * k)},${-Lt + 30} Q${f(-28 * k)},${-Lt + 26} ${f(-34 * k)},${-Lt + 2} Z" fill="${O.top.trim}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  return `<g transform="rotate(${f(P.spine)})">${body}</g>`;
}
function waistSide(C, O, P, J) { // pants top / belt / skirt / coat tail, drawn over near leg top
  const B = C.body, k = B.side; let g = '';
  const avg = (P.legs.f.hip + P.legs.b.hip) / 2;
  if (O.bottom.type === 'sarong' && J && avg > 35) {   // sitting: the cloth drapes over the thigh and falls from the knee
    const K = J.knee_f, A = J.ankle_f, Hm = [K[0] + 0.72 * (A[0] - K[0]), K[1] + 0.72 * (A[1] - K[1])];
    g += `<path d="M-34,-16 L30,-18 L${f(K[0] + 16)},${f(K[1] - 28)} Q${f(K[0] + 36)},${f(K[1] - 4)} ${f(K[0] + 28)},${f(K[1] + 16)} L${f(Hm[0] + 30)},${f(Hm[1])} Q${f(Hm[0])},${f(Hm[1] + 10)} ${f(Hm[0] - 30)},${f(Hm[1])} L${f(K[0] - 30)},${f(K[1] + 30)} L-36,30 Z" fill="${botFill(O)}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
      + `<rect x="-35" y="-24" width="70" height="18" rx="8" fill="${O.bottom.shade}" stroke="${OUT}" stroke-width="4" transform="rotate(${f(P.spine * 0.5)})"/>`;
  } else if (O.bottom.type === 'sarong') {
    const a = avg * 0.55, spread = Math.abs(P.legs.f.hip - P.legs.b.hip) * 0.9, Ls = O.bottom.len || 150;
    g += `<g transform="rotate(${f(a)})"><path d="M${f(-31 * k)},-14 L${f(33 * k)},-14 L${f(38 * k + spread)},${Ls} Q0,${Ls + 8} ${f(-36 * k - spread)},${Ls} Z" fill="${botFill(O)}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
      + `<path d="M${f(30 * k)},-8 L${f(36 * k + spread * 0.9)},${Ls - 4}" stroke="${O.bottom.shade}" stroke-width="5" opacity=".7"/>`
      + `<rect x="${f(-33 * k)}" y="-22" width="${f(68 * k)}" height="18" rx="8" fill="${O.bottom.shade}" stroke="${OUT}" stroke-width="4"/></g>`;
  } else if (O.bottom.type === 'skirt') {
    const a = avg * 0.6, spread = Math.abs(P.legs.f.hip - P.legs.b.hip) * 0.6;
    g += `<g transform="rotate(${f(a)})"><path d="M${f(-30 * k)},-12 L${f(32 * k)},-12 L${f(48 * k + spread)},92 Q0,104 ${f(-46 * k - spread)},92 Z" fill="${botFill(O)}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/></g>`;
  } else {
    g += `<g transform="rotate(${f(P.spine * 0.3)})"><path d="M${f(-30 * k)},-14 L${f(33 * k)},-14 L${f(30 * k)},22 Q0,30 ${f(-27 * k)},22 Z" fill="${O.bottom.color}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
    if (O.bottom.belt) g += `<rect x="${f(-31 * k)}" y="-18" width="${f(65 * k)}" height="14" rx="4" fill="${O.bottom.belt}" stroke="${OUT}" stroke-width="4"/>`;
    g += '</g>';
  }
  if (O.top.coat) { const a = avg * 0.5, c = O.top.coat; g += `<g transform="rotate(${f(a)})"><path d="M${f(-30 * k)},-20 L${f(34 * k)},-20 L${f(40 * k)},${c} L${f(-34 * k)},${c} Z" fill="${topFill(O)}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`
    + (O.top.ornament ? `<rect x="${f(24 * k)}" y="-20" width="${f(12 * k)}" height="${c + 18}" fill="${O.top.ornament}" stroke="${OUT}" stroke-width="2.5"/>` : '')
    + (O.top.trim ? `<path d="M${f(-35 * k)},${c - 18} L${f(41 * k)},${c - 18} L${f(43 * k)},${c + 4} L${f(-37 * k)},${c + 4} Z" fill="${O.top.trim}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>` : '') + '</g>'; }
  return g;
}
function backpackSide(C, O, P) {
  if (!(O.extras && O.extras.includes('backpack'))) return '';
  const B = C.body, k = B.side, Lt = B.Lt;
  return `<g transform="rotate(${f(P.spine)})"><rect x="${f(-82 * k)}" y="${-Lt + 2}" width="58" height="118" rx="20" fill="#CFAE6E" stroke="${OUT}" stroke-width="5"/>
   <path d="M${f(-84 * k)},${-Lt + 16} Q${f(-54 * k)},${-Lt - 6} ${f(-24 * k)},${-Lt + 16} L${f(-24 * k)},${-Lt + 52} L${f(-84 * k)},${-Lt + 52} Z" fill="#B08F52" stroke="${OUT}" stroke-width="4"/>
   <rect x="${f(-58 * k)}" y="${-Lt + 42}" width="10" height="26" rx="3" fill="#7A4E2A"/></g>`;
}
function backpackStrap(C, O, P) {
  if (!(O.extras && O.extras.includes('backpack'))) return '';
  const k = C.body.side, Lt = C.body.Lt;
  return `<g transform="rotate(${f(P.spine)})"><path d="M${f(-26 * k)},${-Lt} Q0,${-Lt + 4} ${f(6 * k)},${-Lt + 38} L${f(-4 * k)},${-Lt + 108} L${f(-16 * k)},${-Lt + 106} L${f(-6 * k)},${-Lt + 38} Q${f(-12 * k)},${-Lt + 18} ${f(-28 * k)},${-Lt + 12} Z" fill="#7A4E2A" stroke="${OUT}" stroke-width="3"/></g>`;
}
function torsoFront(C, O, J, P) {
  const B = C.body, sw = B.sw, Lt = B.Lt, wa = B.waist; let g = '';
  const tf = topFill(O);
  const br = P.breath !== undefined ? 1 + 0.012 * Math.sin(P.breath) : 1;
  g += `<path d="M${-sw},${-Lt + 4} Q0,${-Lt - 14} ${sw},${-Lt + 4} Q${f(sw * wa + 4)},-70 ${f(sw * wa)},-6 L${f(-sw * wa)},-6 Q${f(-sw * wa - 4)},-70 ${-sw},${-Lt + 4} Z" fill="${tf}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  const nk = O.top.neck;
  if (nk === 'collar') g += `<path d="M-26,${-Lt - 6} L0,${-Lt + 20} L-8,${-Lt - 12} Z M26,${-Lt - 6} L0,${-Lt + 20} L8,${-Lt - 12} Z" fill="${O.top.shade}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  else if (nk === 'vneck') g += `<path d="M-18,${-Lt - 6} L0,${-Lt + 26} L18,${-Lt - 6} Z" fill="${C.skin}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  else g += `<path d="M-20,${-Lt - 6} Q0,${-Lt + 14} 20,${-Lt - 6}" fill="${C.skin}" stroke="${OUT}" stroke-width="4"/>`;
  if (O.top.buttons) for (let i = 0; i < 3; i++) g += `<circle cx="0" cy="${-Lt + 38 + i * 30}" r="3" fill="${OUT}"/>`;
  if (O.top.buttons) g += `<path d="M0,${-Lt + 20} L0,-8" stroke="${O.top.shade}" stroke-width="3"/>`;
  if (O.top.pocket) g += `<rect x="${sw * 0.25}" y="${-Lt + 32}" width="26" height="24" rx="4" fill="${O.top.shade}" stroke="${OUT}" stroke-width="3"/>`;
  if (O.extras && O.extras.includes('tie')) g += `<path d="M-7,${-Lt + 14} L7,${-Lt + 14} L10,${-Lt + 84} L0,${-Lt + 96} L-10,${-Lt + 84} Z" fill="${O.tie}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
  if (O.extras && O.extras.includes('necklace')) g += `<path d="M-16,${-Lt + 2} Q0,${-Lt + 22} 16,${-Lt + 2}" stroke="#F2C230" stroke-width="3" fill="none"/><circle cx="0" cy="${-Lt + 14}" r="4" fill="#F2C230" stroke="${OUT}" stroke-width="2"/>`;
  if (O.extras && O.extras.includes('scarf')) g += `<path d="M-30,${-Lt - 6} Q0,${-Lt + 10} 30,${-Lt - 6} L30,${-Lt + 10} Q0,${-Lt + 26} -30,${-Lt + 10} Z" fill="${O.scarf}" stroke="${OUT}" stroke-width="4"/><path d="M8,${-Lt + 14} L24,${-Lt + 74} L10,${-Lt + 78} L0,${-Lt + 18} Z" fill="${O.scarf}" stroke="${OUT}" stroke-width="4"/>`;
  if (O.extras && O.extras.includes('backpack')) g += `<path d="M${-sw + 18},${-Lt + 2} L${-sw + 30},${-Lt + 2} L${-sw + 26},-30 L${-sw + 14},-30 Z M${sw - 18},${-Lt + 2} L${sw - 30},${-Lt + 2} L${sw - 26},-30 L${sw - 14},-30 Z" fill="#7A4E2A" stroke="${OUT}" stroke-width="3"/>`;
  if (O.extras && O.extras.includes('sling')) { const sc = O.slingColor || '#8A5A2A', bx = sw * wa + 4, by = -22;
    g += `<path d="M${-sw + 6},${-Lt - 2} L${-sw + 34},${-Lt - 8} L${bx + 10},${by - 30} L${bx - 22},${by - 4} Z" fill="${sc}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
    g += `<circle cx="${bx - 2}" cy="${by - 66}" r="24" fill="${C.skin}" stroke="${OUT}" stroke-width="4"/><path d="M${bx - 22},${by - 76} Q${bx - 2},${by - 98} ${bx + 18},${by - 78} Q${bx},${by - 86} ${bx - 22},${by - 76} Z" fill="#1a1412"/><path d="M${bx - 12},${by - 62} q4,4 8,0 M${bx + 2},${by - 62} q4,4 8,0" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M${bx - 52},${by - 52} Q${bx - 4},${by - 34} ${bx + 46},${by - 56} Q${bx + 52},${by + 22} ${bx - 2},${by + 30} Q${bx - 52},${by + 22} ${bx - 52},${by - 52} Z" fill="${sc}" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/>`
      + `<path d="M${bx - 40},${by - 20} Q${bx},${by - 6} ${bx + 40},${by - 22} M${bx - 36},${by + 4} Q${bx},${by + 16} ${bx + 36},${by + 2}" stroke="${shadeHex(sc, 0.35)}" stroke-width="4" fill="none"/>`; }
  // waist
  if (O.bottom.type === 'sarong') {
    const sp = Math.max(0, (P.legs.l.hip + P.legs.r.hip) * 0.5), Ls = O.bottom.len || 150, x0 = sw * wa + 2;
    g += `<path d="M${f(-x0)},-16 L${f(x0)},-16 L${f(x0 + 8 + sp)},${Ls} Q0,${Ls + 8} ${f(-x0 - 8 - sp)},${Ls} Z" fill="${botFill(O)}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
    if (O.bottom.panel) g += `<path d="M${f(-x0 * 0.42)},-10 L${f(-x0 * 0.02)},-10 L${f(0.06 * x0 + sp * 0.2)},${Ls + 4} L${f(-x0 * 0.5 - sp * 0.4)},${Ls + 3} Z" fill="${O.bottom.panel}" opacity=".85"/>`;
    g += `<path d="M${f(x0 * 0.3)},-6 Q${f(x0 * 0.4)},${Ls * 0.5} ${f(x0 * 0.32 + sp * 0.4)},${Ls - 2}" stroke="${O.bottom.shade}" stroke-width="4" fill="none" opacity=".6"/>`;
    g += `<path d="M${f(-x0 - 3)},-26 Q0,-16 ${f(x0 + 3)},-26 L${f(x0 + 4)},-6 Q0,4 ${f(-x0 - 4)},-6 Z" fill="${O.bottom.shade}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  } else if (O.bottom.type === 'skirt') {
    const sp = (P.legs.l.hip + P.legs.r.hip) * 0.6;
    g += `<path d="M${f(-sw * wa)},-14 L${f(sw * wa)},-14 L${f(sw * wa + 18 + sp)},96 Q0,108 ${f(-sw * wa - 18 - sp)},96 Z" fill="${botFill(O)}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  } else {
    g += `<path d="M${f(-sw * wa - 2)},-14 L${f(sw * wa + 2)},-14 L${f(sw * wa + 4)},20 L${f(-sw * wa - 4)},20 Z" fill="${O.bottom.color}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
    g += `<path d="M0,-6 L0,20" stroke="${O.bottom.shade}" stroke-width="3"/>`;
    if (O.bottom.belt) g += `<rect x="${f(-sw * wa - 2)}" y="-20" width="${f(2 * sw * wa + 4)}" height="15" rx="4" fill="${O.bottom.belt}" stroke="${OUT}" stroke-width="4"/><rect x="-9" y="-22" width="18" height="18" rx="3" fill="none" stroke="#E2C27A" stroke-width="4"/>`;
  }
  if (O.top.coat) g += `<path d="M${f(-sw * wa - 6)},-20 L${f(sw * wa + 6)},-20 L${f(sw * wa + 16)},${O.top.coat} L${f(-sw * wa - 16)},${O.top.coat} Z" fill="${tf}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M0,-20 L0,${O.top.coat}" stroke="${OUT}" stroke-width="3"/>`;
  // embroidered band down the front opening (Yakut style) and fur trim at the hem and collar
  if (O.top.ornament) { const oc = O.top.ornament, y1 = O.top.coat || -8; g += `<rect x="-11" y="${-Lt + 10}" width="22" height="${f(y1 + Lt - 10)}" fill="${oc}" stroke="${OUT}" stroke-width="3"/>`;
    for (let y = -Lt + 22; y < y1 - 8; y += 22) g += `<path d="M0,${y - 8} l7,8 l-7,8 l-7,-8 Z" fill="${O.top.ornament2 || '#F2D36B'}"/>`; }
  if (O.top.trim) { const tc = O.top.trim, c = O.top.coat || 0;
    if (c) g += `<path d="M${f(-sw * wa - 15)},${c - 18} Q0,${c - 24} ${f(sw * wa + 15)},${c - 18} L${f(sw * wa + 19)},${c + 4} Q0,${c - 2} ${f(-sw * wa - 19)},${c + 4} Z" fill="${tc}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
    g += `<path d="M${-sw - 4},${-Lt + 2} Q0,${-Lt - 22} ${sw + 4},${-Lt + 2} Q${sw - 6},${-Lt + 30} 0,${-Lt + 34} Q${-sw + 6},${-Lt + 30} ${-sw - 4},${-Lt + 2} Z" fill="${tc}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`; }
  return `<g transform="translate(0,${f(-(br - 1) * 150)}) rotate(${f(P.spine || 0)})">${g}</g>`;
}

/* ====================================================================== MAIN DRAW */
/** draw(charId, opts) -> SVG string
 *  opts: {x, y (ground y), scale, facing (1|-1), pose, outfit (id or object), expr (name), blink, t, shadow}
 */
function draw(id, o) {
  const C = typeof id === 'string' ? CHARACTERS[id] : id;
  const O = typeof o.outfit === 'object' ? o.outfit : OUTFITS[o.outfit || C.outfit];
  const P = o.pose || STAND, t = o.t || 0;
  const E = typeof o.expr === 'object' ? o.expr : EXPR[o.expr || 'happy'];
  const sc = (o.scale || 1) * C.body.s, fc = o.facing || 1;
  let g = '';
  let J, gy;
  if (P.view === 'front') {
    J = solveFront(C, P);
    gy = (P.ground === false ? -(C.body.leg[0] + C.body.leg[1] + 22) : groundOffset(C, P, J)) - (P.lift || 0);
    g += drawLeg(C, O, J, 'l', 'front') + drawLeg(C, O, J, 'r', 'front');
    g += drawArm(C, O, J, 'l', 'front') + drawArm(C, O, J, 'r', 'front');
    g += `<g transform="rotate(${f(P.spine || 0)})"><rect x="-15" y="${-C.body.Lt - 26}" width="30" height="34" rx="6" fill="${C.skinS}" stroke="${OUT}" stroke-width="5"/></g>`;
    g += torsoFront(C, O, J, P);
    for (const k of ['l', 'r']) g += hand(C, J['wrist_' + k], J['foreA_' + k], P.arms[k].hand);
    g += `<g transform="translate(${f(J.head[0])},${f(J.head[1])}) rotate(${f(J.headRot)} 0 60)">${headFront(C, O, E, o.blink, t)}</g>`;
  } else {
    J = solveSide(C, P);
    gy = (P.ground === false ? -(C.body.leg[0] + C.body.leg[1] + 18) : groundOffset(C, P, J)) - (P.lift || 0);
    const bob = 0;
    g += `<g style="filter:brightness(.82)">` + drawArm(C, O, J, 'b', 'side') + hand(C, J.wrist_b, J.foreA_b, P.arms.b.hand) + drawLeg(C, O, J, 'b', 'side') + `</g>`;
    g += backpackSide(C, O, P);
    g += drawLeg(C, O, J, 'f', 'side');
    g += waistSide(C, O, P, J);
    g += `<g transform="rotate(${f(P.spine)})"><rect x="${-6}" y="${-C.body.Lt - 24}" width="28" height="34" rx="6" fill="${C.skinS}" stroke="${OUT}" stroke-width="5"/></g>`;
    g += torsoSide(C, O, J, P);
    g += backpackStrap(C, O, P);
    g += `<g transform="translate(${f(J.head[0] + 8)},${f(J.head[1])}) rotate(${f(J.headRot)})">${headSide(C, O, E, o.blink, t)}</g>`;
    g += drawArm(C, O, J, 'f', 'side') + hand(C, J.wrist_f, J.foreA_f, P.arms.f.hand);
  }
  const sq = P.squash || 1;
  const shadow = o.shadow === false ? '' : `<ellipse cx="${f(o.x)}" cy="${f(o.y + 4)}" rx="${f(90 * sc * Math.max(0.4, 1 - (P.lift || 0) / 400))}" ry="${f(14 * sc)}" fill="#000" opacity="${f(0.14 * Math.max(0.3, 1 - (P.lift || 0) / 300) * 100) / 100}"/>`;
  const turn = turnScale(P.turn); // 3D turn: the front view narrows to a sliver at 90 degrees and mirrors past it
  return shadow + `<g transform="translate(${f(o.x)},${f(o.y)}) scale(${f(fc * sc * (2 - sq) * turn * 1000) / 1000},${f(sc * sq * 1000) / 1000}) translate(0,${f(gy)}) rotate(${f(P.bodyRot || 0)})">${g}</g>`;
}

/** turnScale(a): horizontal squeeze for a front view turned by angle a (radians). Never exactly 0, so the
 *  character stays visible as a thin sliver at the edge-on moment. */
function turnScale(a) { const c = Math.cos(a || 0); return (c < 0 ? -1 : 1) * (0.14 + 0.86 * Math.abs(c)); }
/** where(id, opts, joint) -> [x,y] screen position of a joint (e.g. 'wrist_f', 'head', 'wrist_r') */
function where(id, o, jn) {
  const C = typeof id === 'string' ? CHARACTERS[id] : id, P = o.pose || STAND;
  const sc = (o.scale || 1) * C.body.s, fc = o.facing || 1, sq = P.squash || 1;
  const J = P.view === 'front' ? solveFront(C, P) : solveSide(C, P);
  const gy = (P.ground === false ? -(C.body.leg[0] + C.body.leg[1] + (P.view === 'front' ? 22 : 18)) : groundOffset(C, P, J)) - (P.lift || 0);
  let [x, y] = J[jn]; [x, y] = rot(x, y, P.bodyRot || 0); y += gy;
  return [o.x + x * fc * sc * (2 - sq) * turnScale(P.turn), o.y + y * sc * sq];
}
const ToonRig = { where, CHARACTERS, OUTFITS, EXPR, MOVES, STAND, STAND_FRONT, pose, mix, hmix, keyed, bell, draw, defs, ease, lerp, clamp };
if (typeof module !== 'undefined') module.exports = ToonRig; else root.ToonRig = ToonRig;
})(typeof window !== 'undefined' ? window : globalThis);
