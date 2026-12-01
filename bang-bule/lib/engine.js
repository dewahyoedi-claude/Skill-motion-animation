// "Signs I've become Indonesian" — code-drawn cartoon, 1080x1920, 30 fps, 900 frames.
// renderAt(frame) is a pure function of the frame number.
const W = 1080, H = 1920, FPS = 30, N = 900;
const C = {
  ol: '#2a1810', skinP: '#f5c4a6', skinT: '#d99a6c', shadeP: '#d98f72', shadeT: '#a8653e',
  brow: '#a9772a', iris: '#3b8ed8', white: '#fffaf2', mouth: '#7a2420', tongue: '#e46a6a',
  blush: '#ff5a5a',
};
const LW = 7;
let UID = 0;
const uid = () => 'u' + (UID++);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  lin: t => t,
  io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  step: t => t < 1 ? 0 : 1,
};
const n1 = v => (+v).toFixed(1);
const P = p => n1(p[0]) + ',' + n1(p[1]);
function mix(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => b[i] === undefined ? v : mix(v, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
      o[k] = (k in a && k in b) ? mix(a[k], b[k], t) : (k in a ? a[k] : b[k]);
    return o;
  }
  return t < .5 ? a : b;
}
function merge(a, b) {
  if (b === undefined) return a;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const o = { ...a }; for (const k in b) o[k] = merge(a[k], b[k]); return o;
  }
  return b;
}
// keys: [frame, partialPose, easeIntoThisKey]; resolved cumulatively
function makeTrack(base, keys) {
  const poses = []; let cur = base;
  for (const k of keys) { cur = merge(cur, k[1]); poses.push([k[0], cur, k[2] || 'io']); }
  return f => {
    if (f <= poses[0][0]) return poses[0][1];
    for (let i = 1; i < poses.length; i++) if (f < poses[i][0]) {
      const [f0, p0] = poses[i - 1], [f1, p1, e] = poses[i];
      return mix(p0, p1, E[e]((f - f0) / (f1 - f0)));
    }
    return poses[poses.length - 1][1];
  };
}
const kf = (keys, f) => { // simple numeric keys [[frame,value,ease]]
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f < keys[i][0]) {
    const [f0, v0] = keys[i - 1], [f1, v1, e] = keys[i];
    return mix(v0, v1, E[e || 'io']((f - f0) / (f1 - f0)));
  }
  return keys[keys.length - 1][1];
};
function rng(seed) { let s = (Math.imul(seed + 1, 2654435761) ^ 0x9e3779b9) >>> 0; for (let k = 0; k < 3; k++) s = (s * 1664525 + 1013904223) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- defs
const DEFS = `
<defs>
 <radialGradient id="gSkinP" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffe3d0"/><stop offset=".55" stop-color="${C.skinP}"/><stop offset="1" stop-color="#e3a284"/></radialGradient>
 <radialGradient id="gSkinT" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#f0be95"/><stop offset=".55" stop-color="${C.skinT}"/><stop offset="1" stop-color="#b9774c"/></radialGradient>
 <radialGradient id="gHair" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f2c95a"/><stop offset="1" stop-color="#c3922a"/></radialGradient>
 <linearGradient id="gShade" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a1405" stop-opacity=".3"/></linearGradient>
 <linearGradient id="gShadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a0a00" stop-opacity=".22"/></linearGradient>
 <pattern id="pHibiscus" width="110" height="110" patternUnits="userSpaceOnUse">
  <rect width="110" height="110" fill="#2f86e8"/>
  <g transform="translate(28,30)"><ellipse rx="16" ry="7" fill="#2fbf71" transform="rotate(35) translate(14,6)"/>${[0,72,144,216,288].map(a=>`<circle r="9" cx="${n1(11*Math.cos(a*Math.PI/180))}" cy="${n1(11*Math.sin(a*Math.PI/180))}" fill="#ff5f7e"/>`).join('')}<circle r="5" fill="#ffd23f"/></g>
  <g transform="translate(82,84) scale(.8)"><ellipse rx="16" ry="7" fill="#2fbf71" transform="rotate(-30) translate(-14,8)"/>${[0,72,144,216,288].map(a=>`<circle r="9" cx="${n1(11*Math.cos(a*Math.PI/180))}" cy="${n1(11*Math.sin(a*Math.PI/180))}" fill="#fff1f4"/>`).join('')}<circle r="5" fill="#ff9f1c"/></g>
 </pattern>
 <pattern id="pBoard" width="70" height="46" patternUnits="userSpaceOnUse">
  <rect width="70" height="46" fill="#13808f"/>
  <path d="M0,16 Q17.5,4 35,16 T70,16" stroke="#9ff0e8" stroke-width="5" fill="none" opacity=".75"/>
  <path d="M0,36 Q17.5,24 35,36 T70,36" stroke="#0b5966" stroke-width="5" fill="none"/>
 </pattern>
 <pattern id="pBatik" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="64" height="64" fill="#6e3f17"/>
  <path d="M0,20 C16,2 16,38 32,20 S48,2 64,20" stroke="#efc56f" stroke-width="9" fill="none"/>
  <path d="M0,20 C16,2 16,38 32,20 S48,2 64,20" stroke="#6e3f17" stroke-width="3" fill="none"/>
  <circle cx="16" cy="48" r="4" fill="#efc56f"/><circle cx="48" cy="48" r="4" fill="#efc56f"/>
  <path d="M0,62 L64,62" stroke="#2c1606" stroke-width="5"/>
 </pattern>
 <pattern id="pCheck" width="90" height="90" patternUnits="userSpaceOnUse">
  <rect width="90" height="90" fill="#fff6ec"/><rect width="45" height="45" fill="#e63946"/><rect x="45" y="45" width="45" height="45" fill="#e63946"/>
  <rect width="90" height="45" fill="#e63946" opacity=".35"/><rect width="45" height="90" fill="#e63946" opacity=".35"/>
 </pattern>
 <pattern id="pBlanket" width="120" height="120" patternUnits="userSpaceOnUse">
  <rect width="120" height="120" fill="#f28c38"/><rect y="0" width="120" height="22" fill="#ffd166"/><rect y="60" width="120" height="12" fill="#e2552d"/>
 </pattern>
 <filter id="fGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0"/></filter>
 <filter id="fSoft"><feGaussianBlur stdDeviation="3"/></filter>
</defs>`;

// ---------------------------------------------------------------- character
const BASE = {
  x: 540, y: 1790, s: 1.08, lean: 0, sx: 1, sy: 1, lift: 0, tilt: 0, hdx: 0, hdy: 0, jx: 0,
  armR: { S: [-88, -690], E: [-114, -548], W: [-120, -410] },
  armL: { S: [88, -690], E: [114, -548], W: [120, -410] },
  handR: 'fist', handL: 'fist', thR: 1, thL: -1, frontR: 0, frontL: 0,
  legR: { H: [-40, -420], K: [-46, -222], A: [-48, -34] },
  legL: { H: [40, -420], K: [46, -222], A: [48, -34] },
  look: [0, 0], lid: [0, 0], brow: [[0, 0], [0, 0]], mouth: 'smile', eyes: 'normal', talk: 0,
  outfit: 'local', skin: 'T', blush: 0, red: 0, sweat: 0, tears: 0, messy: 0, blinkOff: 0,
};
const seg = (a, b, w, col, ex = '') => `<path d="M${P(a)}L${P(b)}" stroke="${col}" stroke-width="${n1(w)}" stroke-linecap="round" fill="none" ${ex}/>`;
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function shadeSeg(a, b, w, col) { // cel shadow stripe on the right (+x) side of a tube
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L, ny = dx / L; if (nx < 0) { nx = -nx; ny = -ny; }
  const o = w * .24, a2 = [a[0] + nx * o, a[1] + ny * o], b2 = [b[0] + nx * o, b[1] + ny * o];
  return seg(a2, b2, w * .42, col, 'opacity=".45"');
}
function handSvg(Wp, Ep, type, th, col, shade) {
  const a = Math.atan2(Wp[1] - Ep[1], Wp[0] - Ep[0]) * 180 / Math.PI - 90;
  const t = th || 1; let parts;
  if (type === 'open') parts = [['e', 0, 14, 19, 18], ['l', -12, 22, -17, 46, 10], ['l', -4, 26, -5, 52, 10], ['l', 4, 26, 5, 53, 10], ['l', 12, 22, 16, 47, 10], ['l', t * 14, 8, t * 30, 24, 11]];
  else if (type === 'point') parts = [['c', 0, 16, 19], ['l', -1, 24, -1, 58, 10], ['l', t * 12, 6, t * 6, 22, 11]];
  else parts = [['c', 0, 15, 19], ['l', t * 12, 4, t * 5, 20, 11]];
  const sh = (c, w) => parts.map(q => q[0] === 'l' ? `<path d="M${q[1]},${q[2]}L${q[3]},${q[4]}" stroke="${c}" stroke-width="${q[5] + w}" stroke-linecap="round"/>`
    : q[0] === 'c' ? `<circle cx="${q[1]}" cy="${q[2]}" r="${q[3] + w / 2}" fill="${c}"/>` : `<ellipse cx="${q[1]}" cy="${q[2]}" rx="${q[3] + w / 2}" ry="${q[4] + w / 2}" fill="${c}"/>`).join('');
  const det = type === 'open' ? '' : `<path d="M-12,26 Q0,32 12,26" stroke="${shade}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${P(Wp)}) rotate(${n1(a)})">${sh(C.ol, 2 * LW)}${sh(col, 0)}${det}</g>`;
}
function armSvg(arm, hand, th, p) {
  const sk = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP;
  const { S, E: El, W: Wr } = arm;
  const sleeve = p.outfit === 'tourist' ? 'url(#pHibiscus)' : p.outfit === 'batik' ? 'url(#pBatik)' : null;
  let s = seg(S, El, 34 + 2 * LW, C.ol) + seg(El, Wr, 29 + 2 * LW, C.ol);
  const m = along(S, El, .48);
  if (sleeve) s += seg(S, m, 60 + 2 * LW, C.ol);
  s += seg(S, El, 34, sk) + seg(El, Wr, 29, sk) + shadeSeg(S, El, 34, sd) + shadeSeg(El, Wr, 29, sd);
  s += handSvg(Wr, El, hand, th, sk, sd);
  if (sleeve) s += seg(S, m, 60, sleeve) + seg(S, m, 60, 'rgba(0,0,0,.0)');
  return s;
}
function legSvg(leg, p, dir) {
  const sk = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP;
  const { H: Hp, K, A } = leg; let s = '';
  if (p.outfit === 'batik') {
    s += seg(Hp, K, 64 + 2 * LW, C.ol) + seg(K, A, 56 + 2 * LW, C.ol) + seg(Hp, K, 64, '#3a2a22') + seg(K, A, 56, '#3a2a22') + shadeSeg(K, A, 56, '#1d140f');
  } else {
    s += seg(Hp, K, 40 + 2 * LW, C.ol) + seg(K, A, 34 + 2 * LW, C.ol) + seg(Hp, K, 40, sk) + seg(K, A, 34, sk) + shadeSeg(K, A, 34, sd);
    if (p.outfit === 'tourist') { const m = along(A, K, .32); s += seg(A, m, 38 + 2 * LW, C.ol) + seg(A, m, 38, '#ffffff') + seg(along(A, K, .26), m, 38, '#e63946'); }
  }
  s += footSvg(A, dir, p);
  return s;
}
function footSvg(A, dir, p) {
  const sk = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP;
  const tr = `translate(${n1(A[0])},${n1(A[1] + 34)}) scale(${dir},1)`;
  if (p.outfit === 'tourist') {
    const d = 'M-22,-6 L-22,-40 Q-8,-52 12,-44 Q36,-32 50,-14 Q54,-2 46,0 L-16,0 Q-24,0 -22,-6Z';
    return `<g transform="${tr}"><path d="${d}" fill="#fafafa" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/><path d="M-20,-9 L50,-9" stroke="#9aa5b1" stroke-width="7"/><path d="M4,-38 L14,-30 M12,-42 L22,-33" stroke="#e63946" stroke-width="4"/></g>`;
  }
  return `<g transform="${tr}"><ellipse cx="14" cy="-4" rx="38" ry="9" fill="#2b2d42" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/>
   <path d="M-18,-8 Q-20,-36 0,-38 Q24,-32 42,-12 Q46,-6 40,-7 Z" fill="${sk}" stroke="${C.ol}" stroke-width="${2 * LW}" paint-order="stroke"/>
   <path d="M30,-16 L34,-8 M22,-22 L26,-12" stroke="${sd}" stroke-width="3"/>
   <path d="M-12,-26 Q6,-16 24,-16" stroke="${C.ol}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-12,-26 Q6,-16 24,-16" stroke="#2fbf71" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}
function eyeSvg(cx, cy, lid, look, type, side, skf) {
  if (type === 'happy') return `<path d="M${cx - 13},${cy + 4} Q${cx},${cy - 12} ${cx + 13},${cy + 4}" stroke="${C.ol}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (type === 'squeeze') return side < 0 ? `<path d="M${cx - 11},${cy - 10} L${cx + 9},${cy} L${cx - 11},${cy + 10}" stroke="${C.ol}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${cx + 11},${cy - 10} L${cx - 9},${cy} L${cx + 11},${cy + 10}" stroke="${C.ol}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const id = uid(), rx = 13, ry = 15, L = clamp(lid);
  const ix = cx + look[0] * 5, iy = cy + look[1] * 5;
  let s = `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.white}" stroke="${C.ol}" stroke-width="10" paint-order="stroke"/>
  <g clip-path="url(#${id})"><ellipse cx="${cx}" cy="${cy + 8}" rx="${rx}" ry="7" fill="#e9d8cc"/>
   <circle cx="${n1(ix)}" cy="${n1(iy)}" r="9" fill="${C.iris}"/><circle cx="${n1(ix)}" cy="${n1(iy)}" r="4.6" fill="#0d1b2a"/>
   <circle cx="${n1(ix - 3)}" cy="${n1(iy - 4)}" r="2.7" fill="#fff"/><circle cx="${n1(ix + 3)}" cy="${n1(iy + 3)}" r="1.3" fill="#fff"/>`;
  if (L > .02) { const yy = cy - ry - 2 + L * (2 * ry + 4); s += `<rect x="${cx - 16}" y="${cy - ry - 4}" width="32" height="${n1(yy - (cy - ry - 4))}" fill="${skf}"/><path d="M${cx - 16},${n1(yy)} L${cx + 16},${n1(yy)}" stroke="${C.ol}" stroke-width="5"/>`; }
  return s + `</g>`;
}
function mouthSvg(m, talk) {
  const o = C.ol;
  switch (m) {
    case 'grin': return `<path d="M-30,-800 L30,-800 Q27,-770 0,-765 Q-27,-770 -30,-800Z" fill="${C.mouth}" stroke="${o}" stroke-width="5" stroke-linejoin="round"/><path d="M-27,-798 L27,-798 L25,-789 L-25,-789Z" fill="#fff"/><ellipse cx="0" cy="-773" rx="12" ry="5" fill="${C.tongue}"/>`;
    case 'smile': return `<path d="M-25,-797 Q0,-777 25,-797" stroke="${o}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'smirk': return `<path d="M-20,-789 Q6,-785 25,-800" stroke="${o}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'flat': return `<path d="M-17,-790 L17,-790" stroke="${o}" stroke-width="6" stroke-linecap="round"/>`;
    case 'frown': return `<path d="M-21,-781 Q0,-799 21,-781" stroke="${o}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    case 'o': return `<ellipse cx="0" cy="-786" rx="12" ry="15" fill="${C.mouth}" stroke="${o}" stroke-width="5"/><ellipse cx="0" cy="-777" rx="7" ry="4" fill="${C.tongue}"/>`;
    case 'bigo': return `<ellipse cx="0" cy="-782" rx="19" ry="25" fill="${C.mouth}" stroke="${o}" stroke-width="5"/><ellipse cx="0" cy="-766" rx="11" ry="6" fill="${C.tongue}"/>`;
    case 'chew': return `<path d="M-15,-791 Q0,-783 15,-791" stroke="${o}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-56,-812 Q-66,-792 -50,-776 M56,-812 Q66,-792 50,-776" stroke="${o}" stroke-width="4" fill="none" opacity=".5"/>`;
    case 'sip': return `<ellipse cx="0" cy="-789" rx="7" ry="8" fill="${C.mouth}" stroke="${o}" stroke-width="5"/><path d="M-50,-810 Q-58,-794 -46,-780 M50,-810 Q58,-794 46,-780" stroke="${o}" stroke-width="4" fill="none" opacity=".45"/>`;
    case 'wavy': return `<path d="M-24,-790 L-16,-797 L-8,-788 L0,-797 L8,-788 L16,-797 L24,-790" stroke="${o}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    case 'talk': return `<ellipse cx="0" cy="-789" rx="${n1(14 + talk * 4)}" ry="${n1(3 + talk * 13)}" fill="${C.mouth}" stroke="${o}" stroke-width="5"/>`;
  }
  return '';
}
function headSvg(p, f) {
  const skf = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP, sk = `url(#gSkin${p.skin})`;
  const hs = p.hair || (p.outfit !== 'tourist' ? 'bun' : 'tourist'); const bun = hs === 'bun'; let s = '';
  if (hs === 'curtain') s += `<path d="M-86,-880 Q-96,-992 0,-996 Q96,-992 86,-880 L82,-806 Q70,-794 66,-832 L-66,-832 Q-70,-794 -82,-806Z" fill="url(#gHair)" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/>`;
  if (bun) s += `<circle cx="8" cy="-984" r="31" fill="url(#gHair)" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-6,-1002 Q12,-1012 26,-996" stroke="#d6a43c" stroke-width="4" fill="none"/><path d="M-16,-962 Q8,-950 32,-962" stroke="#5a3a1a" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  for (const d of [-1, 1]) s += `<ellipse cx="${d * 71}" cy="-848" rx="13" ry="21" fill="${skf}" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M${d * 69},-858 Q${d * 76},-848 ${d * 69},-836" stroke="${sd}" stroke-width="4" fill="none"/>`;
  const hd = 'M-70,-880 Q-72,-964 0,-966 Q72,-964 70,-880 L67,-812 Q60,-760 0,-754 Q-60,-760 -67,-812 Z';
  s += `<path d="${hd}" fill="${sk}" stroke="${C.ol}" stroke-width="14" paint-order="stroke"/><path d="${hd}" fill="url(#gShade)"/>`;
  if (p.red > .01) s += `<path d="${hd}" fill="#ff2a1a" opacity="${n1(p.red * .42)}"/>`;
  if (bun || p.stubble) s += `<path d="M-66,-832 Q-62,-764 0,-757 Q62,-764 66,-832 Q50,-806 26,-802 Q0,-814 -26,-802 Q-50,-806 -66,-832Z" fill="#a8743f" opacity=".32"/>`;
  // hair
  if (hs === 'tourist') s += `<path d="M-75,-868 Q-86,-952 -18,-972 Q46,-986 76,-940 Q86,-908 75,-866 Q68,-902 44,-916 Q4,-930 -36,-912 Q-60,-900 -75,-868Z" fill="url(#gHair)" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-30,-950 Q10,-962 50,-938" stroke="#fff2b0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`;
  else if (bun) {
    s += `<path d="M-75,-866 Q-88,-944 -36,-968 Q4,-984 46,-968 Q86,-946 75,-864 Q70,-898 54,-912 Q58,-892 40,-890 Q30,-912 10,-920 Q2,-898 -20,-902 Q-24,-920 -42,-916 Q-60,-902 -75,-866Z" fill="url(#gHair)" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/>
    <path d="M-40,-946 Q0,-962 44,-944" stroke="#fff2b0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M24,-912 Q34,-890 26,-872" stroke="#d6a43c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (p.messy > .5) s += `<path d="M-50,-960 Q-70,-990 -46,-1000 M30,-972 Q50,-1004 70,-990 M-10,-978 Q-6,-1010 12,-1012" stroke="#f2c95a" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  }
  if (hs === 'quiff') s += `<path d="M-74,-862 Q-80,-924 -64,-940 L-62,-884Z M74,-862 Q80,-924 64,-940 L62,-884Z" fill="#c99a2e" stroke="${C.ol}" stroke-width="8" paint-order="stroke"/><path d="M-70,-898 Q-90,-990 -24,-1030 Q40,-1062 78,-1014 Q94,-984 84,-950 Q76,-924 66,-912 Q40,-948 2,-950 Q-40,-946 -70,-898Z" fill="url(#gHair)" stroke="${C.ol}" stroke-width="12" paint-order="stroke"/><path d="M-40,-990 Q10,-1036 64,-1012 M-52,-952 Q0,-994 56,-972" stroke="#fff2b0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/><path d="M-10,-1000 Q30,-1012 60,-996" stroke="#c99a2e" stroke-width="5" fill="none"/>`;
  if (hs === 'curtain') s += `<path d="M2,-970 Q-62,-968 -78,-900 Q-84,-858 -74,-828 Q-62,-880 -40,-912 Q-16,-934 2,-950Z M-2,-970 Q62,-968 78,-900 Q84,-858 74,-828 Q62,-880 40,-912 Q16,-934 -2,-950Z" fill="url(#gHair)" stroke="${C.ol}" stroke-width="10" paint-order="stroke"/><path d="M-20,-950 Q-50,-930 -62,-880 M20,-950 Q50,-930 62,-880" stroke="#fff2b0" stroke-width="5" fill="none" opacity=".8"/>`;
  if (hs === 'crew') s += `<path d="M-72,-878 Q-78,-960 0,-974 Q78,-960 72,-878 Q66,-918 40,-930 Q0,-942 -40,-930 Q-66,-918 -72,-878Z" fill="url(#gHair)" stroke="${C.ol}" stroke-width="10" paint-order="stroke"/>${[-40, -20, 0, 20, 40].map(x => `<path d="M${x - 6},-950 l6,-12 l6,12" stroke="#c99a2e" stroke-width="4" fill="none"/>`).join('')}`;
  // brows
  for (const [i, d] of [[0, -1], [1, 1]]) {
    const [lift, ang] = p.brow[i];
    s += `<g transform="translate(${d * 29},${n1(-888 - lift)}) rotate(${n1(-d * ang)})"><path d="M-18,4 Q0,-11 18,2 Q0,-2 -18,4Z" fill="${C.brow}" stroke="${C.ol}" stroke-width="3" stroke-linejoin="round"/></g>`;
  }
  // eyes (with procedural blink)
  const b = Math.floor(((f + p.blinkOff) % 87 + 87) % 87), blink = b < 4 ? [0.6, 1, 1, 0.5][b] : 0;
  s += eyeSvg(-29, -858, Math.max(p.lid[0], blink), p.look, p.eyes, -1, skf) + eyeSvg(29, -858, Math.max(p.lid[1], blink), p.look, p.eyes, 1, skf);
  // nose
  s += `<path d="M-3,-866 Q2,-842 15,-828 Q20,-814 2,-813 Q-10,-813 -13,-821" fill="${skf}" stroke="${C.ol}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5,-824 Q12,-822 13,-818" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/>`;
  if (p.blush > .01) s += `<g opacity="${n1(p.blush * .55)}"><ellipse cx="-46" cy="-822" rx="17" ry="9" fill="${C.blush}"/><ellipse cx="46" cy="-822" rx="17" ry="9" fill="${C.blush}"/><circle cx="8" cy="-822" r="9" fill="${C.blush}"/></g>`;
  s += mouthSvg(p.mouth, p.talk);
  if (p.shades) { const up = p.shades === 'up', ty = up ? -82 : 0;
    s += `<g transform="translate(0,${ty})"><path d="M-70,-882 L-8,-882 L-12,-842 Q-15,-828 -28,-828 L-52,-828 Q-64,-830 -66,-844Z M70,-882 L8,-882 L12,-842 Q15,-828 28,-828 L52,-828 Q64,-830 66,-844Z" fill="#141018" stroke="${C.ol}" stroke-width="6" stroke-linejoin="round"/><path d="M-72,-884 L72,-884" stroke="#141018" stroke-width="12" stroke-linecap="round"/><path d="M-8,-872 Q0,-878 8,-872" stroke="#141018" stroke-width="7" fill="none"/><path d="M-56,-870 L-40,-840 M48,-872 L58,-852" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/><path d="M-72,-880 L-80,-870 M72,-880 L80,-870" stroke="#141018" stroke-width="7"/></g>`; }
  if (p.outfit === 'tourist') s += `<g transform="translate(0,-928)"><rect x="-58" y="-14" width="48" height="26" rx="10" fill="#1b1b2f" stroke="${C.ol}" stroke-width="10" paint-order="stroke"/><rect x="10" y="-14" width="48" height="26" rx="10" fill="#1b1b2f" stroke="${C.ol}" stroke-width="10" paint-order="stroke"/><path d="M-10,-4 Q0,-10 10,-4" stroke="${C.ol}" stroke-width="5" fill="none"/><path d="M-50,-6 L-34,-6 M18,-6 L34,-6" stroke="#8fb8ff" stroke-width="4"/></g>`;
  if (p.tears > .01) s += `<g opacity="${n1(p.tears)}"><path d="M-32,-846 Q-40,-810 -36,-770" stroke="#7fd1ff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M32,-846 Q40,-810 36,-770" stroke="#7fd1ff" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
  if (p.sweat > .01) s += `<g opacity="${n1(p.sweat)}"><path d="M74,-930 Q88,-906 80,-896 Q70,-890 66,-902 Q66,-914 74,-930Z" fill="#9fe3ff" stroke="${C.ol}" stroke-width="4"/><path d="M-80,-910 Q-70,-890 -76,-882 Q-86,-878 -88,-888 Q-88,-898 -80,-910Z" fill="#9fe3ff" stroke="${C.ol}" stroke-width="4"/></g>`;
  return s;
}
function torsoSvg(p) {
  const skf = p.skin === 'T' ? C.skinT : C.skinP, sd = p.skin === 'T' ? C.shadeT : C.shadeP;
  let s = '';
  const ol = `stroke="${C.ol}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"`;
  if (p.outfit === 'tourist') {
    const d = 'M-96,-676 Q-100,-720 -44,-726 L44,-726 Q100,-720 96,-676 L97,-560 Q106,-470 94,-392 L-94,-392 Q-106,-470 -97,-560 Z';
    s += `<path d="${d}" fill="url(#pHibiscus)" ${ol}/><path d="${d}" fill="url(#gShade)"/>`;
    s += `<path d="M-30,-726 L0,-668 L30,-726" fill="${skf}" stroke="${C.ol}" stroke-width="5"/><path d="M-44,-728 L-4,-664 L-24,-650 Z M44,-728 L4,-664 L24,-650 Z" fill="#2a74cf" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M0,-660 L0,-395" stroke="#1f5fae" stroke-width="4"/>${[-620, -560, -500, -440].map(y => `<circle cx="0" cy="${y}" r="5" fill="#fff" stroke="${C.ol}" stroke-width="2"/>`).join('')}`;
    // backpack straps + camera
    s += `<path d="M-70,-722 Q-74,-640 -64,-560 M70,-722 Q74,-640 64,-560" stroke="${C.ol}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M-70,-722 Q-74,-640 -64,-560 M70,-722 Q74,-640 64,-560" stroke="#3a7d44" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-38,-720 Q-20,-640 -10,-600 M38,-720 Q20,-640 10,-600" stroke="#111" stroke-width="5" fill="none"/>`;
    s += `<g transform="translate(0,-582)"><rect x="-40" y="-24" width="80" height="50" rx="9" fill="#2b2d42" stroke="${C.ol}" stroke-width="10" paint-order="stroke"/><circle r="17" fill="#8d99ae" stroke="${C.ol}" stroke-width="5"/><circle r="8" fill="#1b1b2f"/><circle cx="-3" cy="-3" r="3" fill="#fff"/><rect x="18" y="-32" width="16" height="9" rx="2" fill="#2b2d42"/></g>`;
  } else if (p.outfit === 'local') {
    const body = 'M-92,-676 Q-96,-720 -42,-724 L42,-724 Q96,-720 92,-676 L94,-560 Q124,-482 98,-396 L-98,-396 Q-124,-482 -94,-560 Z';
    s += `<path d="${body}" fill="${skf}" ${ol}/>`;
    const sing = 'M-62,-724 L-40,-724 Q0,-680 40,-724 L62,-724 Q58,-646 92,-604 Q126,-482 98,-396 L-98,-396 Q-126,-482 -92,-604 Q-58,-646 -62,-724Z';
    s += `<path d="${sing}" fill="#f7f4ea" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/><path d="${sing}" fill="url(#gShade)"/><path d="M-88,-560 Q-110,-480 -92,-410" stroke="#d9d3c2" stroke-width="5" fill="none"/>`;
    s += `<path d="M-30,-704 Q0,-676 30,-704" stroke="${sd}" stroke-width="4" fill="none" opacity=".6"/>`;
  } else {
    const d = 'M-98,-676 Q-102,-722 -44,-728 L44,-728 Q102,-722 98,-676 L99,-560 Q110,-470 98,-382 L-98,-382 Q-110,-470 -99,-560 Z';
    s += `<path d="${d}" fill="url(#pBatik)" ${ol}/><path d="${d}" fill="url(#gShade)"/>`;
    s += `<path d="M-34,-728 L0,-680 L34,-728" fill="${skf}" stroke="${C.ol}" stroke-width="5"/><path d="M-46,-730 L-2,-676 L-30,-662 Z M46,-730 L2,-676 L30,-662 Z" fill="#4a2a0e" stroke="${C.ol}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M0,-674 L0,-385" stroke="#2c1606" stroke-width="5"/>${[-630, -570, -510, -450].map(y => `<circle cx="0" cy="${y}" r="5" fill="#efc56f" stroke="${C.ol}" stroke-width="2"/>`).join('')}`;
  }
  return s;
}
function shortsSvg(p) {
  if (p.outfit === 'batik') return `<path d="M-98,-470 L98,-470 L102,-360 L-102,-360Z" fill="#3a2a22" stroke="${C.ol}" stroke-width="14" paint-order="stroke"/>`;
  const fill = p.outfit === 'tourist' ? '#c9a66b' : 'url(#pBoard)';
  const t = p.outfit === 'tourist' ? .62 : .56;
  let o = '', fl = '';
  for (const lg of [p.legR, p.legL]) { const m = along(lg.H, lg.K, t); o += seg(lg.H, m, 80 + 2 * LW, C.ol); fl += seg(lg.H, m, 80, fill); }
  const blk = 'M-96,-472 L96,-472 L104,-378 L-104,-378Z';
  let s = o + `<path d="${blk}" fill="${C.ol}" stroke="${C.ol}" stroke-width="14"/>` + fl + `<path d="${blk}" fill="${fill}"/>`;
  if (p.outfit === 'tourist') s += `<rect x="-118" y="-360" width="40" height="44" rx="5" fill="#b38f55" stroke="${C.ol}" stroke-width="4"/><rect x="78" y="-360" width="40" height="44" rx="5" fill="#b38f55" stroke="${C.ol}" stroke-width="4"/>`;
  return s;
}
// pass 'body' draws everything except front arms; 'front' draws front arms (with props drawn just before)
function charSvg(p, f, pass = 'body', propsLocal = '') {
  const tr = `translate(${n1(p.x + p.jx)},${n1(p.y)}) scale(${p.s},${p.s}) translate(0,${n1(-p.lift)}) rotate(${n1(p.lean)}) scale(${(p.sx).toFixed(3)},${(p.sy + Math.sin(f * .13) * .006).toFixed(3)})`;
  let s = '';
  if (pass === 'body') {
    if (p.outfit === 'tourist') s += `<path d="M-118,-712 Q-128,-600 -116,-470 L116,-470 Q128,-600 118,-712 Q0,-742 -118,-712Z" fill="#2f6b3a" stroke="${C.ol}" stroke-width="14" paint-order="stroke"/>`;
    const sk = p.skin === 'T' ? C.skinT : C.skinP;
    s += seg([0, -700], [0, -772], 48 + 2 * LW, C.ol) + seg([0, -700], [0, -772], 48, sk);
    if (p.frontR < .5) s += armSvg(p.armR, p.handR, p.thR, p);
    if (p.frontL < .5) s += armSvg(p.armL, p.handL, p.thL, p);
    s += legSvg(p.legR, p, -1) + legSvg(p.legL, p, 1) + shortsSvg(p) + torsoSvg(p);
    s += `<g transform="translate(${n1(p.hdx)},${n1(p.hdy)}) rotate(${n1(p.tilt)},0,-765)">${headSvg(p, f)}</g>`;
  } else {
    s += propsLocal;
    if (p.frontR >= .5) s += armSvg(p.armR, p.handR, p.thR, p);
    if (p.frontL >= .5) s += armSvg(p.armL, p.handL, p.thL, p);
  }
  return `<g transform="${tr}">${s}</g>`;
}
const toScreen = (p, pt) => [p.x + p.jx + pt[0] * p.s, p.y + pt[1] * p.s]; // valid when lean≈0, sx/sy≈1

// ---------------------------------------------------------------- text
function rich(str, base) {
  return str.split(/(\*[^*]+\*|\^[^^]+\^)/).filter(Boolean).map(t => t[0] === '*' ? `<tspan fill="#ffd400">${t.slice(1, -1)}</tspan>` : t[0] === '^' ? `<tspan fill="#ff2d3a">${t.slice(1, -1)}</tspan>` : `<tspan fill="${base}">${t}</tspan>`).join('');
}
function caption(f, f0, f1, lines, opt = {}) {
  if (f < f0 || f >= f1) return '';
  let y = opt.y || 380, s = '';
  const Ls = lines.map(ln => typeof ln === 'string' ? { t: ln } : ln), sz = Ls.map(L => L.size || (opt.size || 86));
  const adv = i => i + 1 < sz.length ? (sz[i] + sz[i + 1]) * .6 : 0;
  Ls.forEach((L, i) => {
    const size = sz[i], t = f - f0 - i * 4;
    if (t < 0) { y += adv(i); return; }
    const sc = .4 + .6 * E.back(clamp(t / 9)), op = clamp(Math.min(t / 3, (f1 - f) / 4));
    s += `<g transform="translate(540,${n1(y)}) scale(${sc.toFixed(3)})" opacity="${op.toFixed(2)}"><text text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="${size}" stroke="#141018" stroke-width="${n1(size * .17)}" stroke-linejoin="round" paint-order="stroke" letter-spacing="-1">${rich(L.t, L.c || '#fff')}</text></g>`;
    y += adv(i);
  });
  return s;
}
function badge(f, f0, f1, num) {
  if (f < f0 || f >= f1) return '';
  const t = f - f0, sc = E.back(clamp(t / 10)), op = clamp((f1 - f) / 4), rot = -8 + 4 * Math.sin(f * .2);
  return `<g transform="translate(540,232) rotate(${n1(rot)}) scale(${sc.toFixed(3)})" opacity="${op.toFixed(2)}"><rect x="-70" y="-48" width="140" height="96" rx="30" fill="#ff2d3a" stroke="#141018" stroke-width="10"/><text text-anchor="middle" dominant-baseline="central" y="3" font-family="Inter" font-weight="900" font-size="66" fill="#fff">#${num}</text></g>`;
}
function bubble(f, f0, f1, x, y, lines, tx, ty, opt = {}) {
  if (f < f0 || f >= f1) return '';
  const size = opt.size || 54, t = f - f0, sc = E.back(clamp(t / 8)), op = clamp((f1 - f) / 4);
  const w = Math.max(...lines.map(l => l.length)) * size * .6 + 70, h = lines.length * size * 1.15 + 50;
  const wob = Math.sin(f * .25) * 1.5;
  let txt = lines.map((l, i) => `<text x="0" y="${n1(-h / 2 + 25 + size * .58 + i * size * 1.15)}" text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="${size}" fill="#141018">${rich(l, '#141018').replace(/#ffd400/g, '#e63946')}</text>`).join('');
  return `<g transform="translate(${tx},${ty}) scale(${sc.toFixed(3)}) translate(${x - tx},${y - ty}) rotate(${n1(wob)})" opacity="${op.toFixed(2)}">
   <path d="M${n1(-w * .12)},${n1(h / 2 - 6)} L${n1(tx - x)},${n1(ty - y)} L${n1(w * .12)},${n1(h / 2 - 6)}Z" fill="#fff" stroke="#141018" stroke-width="9" stroke-linejoin="round"/>
   <rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="36" fill="#fff" stroke="#141018" stroke-width="9"/>
   <path d="M${n1(-w * .12 + 6)},${n1(h / 2 - 5)} L${n1(w * .12 - 6)},${n1(h / 2 - 5)}" stroke="#fff" stroke-width="12"/>${txt}</g>`;
}

// ---------------------------------------------------------------- shared props / fx
function puff(cx, cy, t, r = 260) { // t 0..1
  if (t <= 0 || t >= 1) return '';
  const R = rng(7); let s = '';
  const grow = E.out(clamp(t / .4)), fade = 1 - clamp((t - .55) / .45);
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + R() * .4, d = r * (.35 + R() * .45) * grow, rr = r * (.32 + R() * .2) * (0.4 + grow * .8) * (0.6 + fade * .4);
    s += `<circle cx="${n1(cx + Math.cos(a) * d)}" cy="${n1(cy + Math.sin(a) * d * 1.2)}" r="${n1(rr)}" fill="#fff" stroke="#141018" stroke-width="9" paint-order="stroke"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${n1(r * .55 * grow)}" fill="#fff"/>`;
  return `<g opacity="${n1(fade)}">${s}</g>`;
}
function heart(x, y, sc, op = 1, col = '#ff3b6b') {
  return `<g transform="translate(${n1(x)},${n1(y)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0,14 C-30,-6 -24,-34 -6,-30 C0,-29 0,-24 0,-22 C0,-24 0,-29 6,-30 C24,-34 30,-6 0,14Z" fill="${col}" stroke="#141018" stroke-width="5" stroke-linejoin="round"/><circle cx="-10" cy="-20" r="4" fill="#fff" opacity=".8"/></g>`;
}
function sparkle(x, y, sc, op = 1, col = '#fff6a6') {
  return `<g transform="translate(${n1(x)},${n1(y)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0,-30 Q4,-4 30,0 Q4,4 0,30 Q-4,4 -30,0 Q-4,-4 0,-30Z" fill="${col}" stroke="#141018" stroke-width="4"/></g>`;
}
function rays(cx, cy, col, op, rot, n = 16) {
  let s = ''; for (let i = 0; i < n; i++) { const a0 = (i / n) * 360 + rot, a1 = a0 + 360 / n / 2; const r = 2400;
    s += `<path d="M${cx},${cy} L${n1(cx + r * Math.cos(a0 * Math.PI / 180))},${n1(cy + r * Math.sin(a0 * Math.PI / 180))} L${n1(cx + r * Math.cos(a1 * Math.PI / 180))},${n1(cy + r * Math.sin(a1 * Math.PI / 180))}Z" fill="${col}" opacity="${op}"/>`; }
  return s;
}
function table(y, fill, f) {
  return `<rect x="-40" y="${y}" width="1160" height="${1920 - y + 40}" fill="${fill}" stroke="#141018" stroke-width="10"/><rect x="-40" y="${y}" width="1160" height="38" fill="#000" opacity=".12"/><rect x="-40" y="${y - 4}" width="1160" height="10" fill="#fff" opacity=".35"/>`;
}
function plate(x, y, rice = 1, sc = 1) {
  return `<g transform="translate(${n1(x)},${n1(y)}) scale(${sc})"><ellipse cx="0" cy="10" rx="128" ry="34" fill="#000" opacity=".15"/><ellipse cx="0" cy="0" rx="124" ry="36" fill="#fdfdfd" stroke="#141018" stroke-width="9"/><ellipse cx="0" cy="-3" rx="96" ry="24" fill="#e9eef2"/>
  ${rice > .02 ? `<path d="M${n1(-80 * rice)},-6 Q${n1(-70 * rice)},${n1(-80 * rice)} 0,${n1(-92 * rice)} Q${n1(70 * rice)},${n1(-80 * rice)} ${n1(80 * rice)},-6 Z" fill="#fffdf5" stroke="#141018" stroke-width="7" stroke-linejoin="round"/><path d="M${n1(-40 * rice)},${n1(-50 * rice)} q6,-4 12,0 M${n1(10 * rice)},${n1(-70 * rice)} q6,-4 12,0 M${n1(30 * rice)},${n1(-35 * rice)} q6,-4 12,0" stroke="#d8d2c0" stroke-width="4" fill="none"/>` : ''}
  <path d="M60,-8 Q90,-30 110,-6 Q90,4 60,-8Z" fill="#e63946" stroke="#141018" stroke-width="5"/></g>`;
}
function cobek(x, y, rot = 0, fill = 1) {
  return `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(rot)})"><path d="M-70,-10 Q-66,34 0,38 Q66,34 70,-10Z" fill="#5c5f66" stroke="#141018" stroke-width="9" stroke-linejoin="round"/><ellipse cx="0" cy="-10" rx="70" ry="20" fill="#7a7e87" stroke="#141018" stroke-width="9"/>${fill > .05 ? `<ellipse cx="0" cy="-8" rx="${n1(56 * fill)}" ry="${n1(13 * fill)}" fill="#d62828"/><circle cx="-18" cy="-10" r="4" fill="#ff7b54"/><circle cx="14" cy="-6" r="3" fill="#ff7b54"/>` : ''}<path d="M-48,12 Q-30,26 0,28" stroke="#fff" stroke-width="5" opacity=".25" fill="none"/></g>`;
}
function chili(x, y, rot) {
  return `<g transform="translate(${x},${y}) rotate(${rot})"><path d="M0,0 Q40,-10 70,12 Q40,8 0,10Z" fill="#e01e1e" stroke="#141018" stroke-width="5" stroke-linejoin="round"/><path d="M0,4 L-14,-6" stroke="#2fbf71" stroke-width="8" stroke-linecap="round"/></g>`;
}

// ---------------------------------------------------------------- scenes
const SC = [
  { a: 0, b: 150, fn: scene0 }, { a: 150, b: 280, fn: scene1 }, { a: 280, b: 400, fn: scene2 },
  { a: 400, b: 520, fn: scene3 }, { a: 520, b: 640, fn: scene4 }, { a: 640, b: 750, fn: scene5 }, { a: 750, b: 900, fn: scene6 },
];
const hang = { armR: { S: [-88, -690], E: [-114, -548], W: [-120, -410] }, armL: { S: [88, -690], E: [114, -548], W: [120, -410] }, handR: 'fist', handL: 'fist', thR: 1, thL: -1, frontR: 0, frontL: 0 };
const hipsR = { armR: { S: [-88, -690], E: [-178, -572], W: [-100, -462] }, handR: 'fist', thR: -1, frontR: 0 };
const hipsL = { armL: { S: [88, -690], E: [178, -572], W: [100, -462] }, handL: 'fist', thL: 1, frontL: 0 };

// ---- 0: hook + transformation
const T0 = makeTrack({ ...BASE, outfit: 'tourist', skin: 'P', blush: .9 }, [
  [0, { sx: 1.1, sy: .88, armL: { E: [200, -760], W: [214, -900] }, handL: 'open', thL: 1, armR: { E: [-150, -560], W: [-52, -548] }, handR: 'fist', frontR: 1, mouth: 'grin', brow: [[12, 0], [12, 0]] }],
  [10, { sx: 1, sy: 1 }, 'back'],
  [46, {}],
  [53, { armR: { E: [-150, -622], W: [-66, -792] }, armL: { E: [150, -622], W: [66, -792] }, handR: 'open', handL: 'open', thR: -1, thL: 1, frontR: 1, frontL: 1, mouth: 'bigo', brow: [[26, 6], [26, 6]], look: [0, -.6], sy: 1.04, sx: .97 }, 'back'],
  [62, { sy: 1, sx: 1 }],
  [84, { sweat: 1 }],
  [97, {}],
  [98, { ...hang, ...hipsR, ...hipsL, outfit: 'local', skin: 'T', blush: 0, sweat: 0, mouth: 'smirk', lid: [.38, .38], brow: [[2, -4], [10, 4]], look: [0, 0], tilt: -6, lean: 2, sy: .92, sx: 1.06 }, 'step'],
  [108, { sy: 1, sx: 1 }, 'back'],
  [118, { sy: .95, sx: 1.04 }],
  [126, { sy: 1, sx: 1, mouth: 'grin', lid: [0, 0], brow: [[10, 0], [10, 0]] }, 'back'],
]);
function beachBG(f) {
  let s = `<rect width="1080" height="1920" fill="url(#gSky0)"/><defs><linearGradient id="gSky0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55c6f2"/><stop offset=".55" stop-color="#bdeeff"/></linearGradient></defs>`;
  s += `<circle cx="820" cy="760" r="120" fill="#ffe066" stroke="#141018" stroke-width="8"/><circle cx="790" cy="730" r="40" fill="#fff6b3" opacity=".7"/>`;
  for (const [x, y, sc] of [[180, 640, 1], [900, 520, .7]]) { const xx = ((x + f * 1.2) % 1300) - 110; s += `<g transform="translate(${n1(xx)},${y}) scale(${sc})"><path d="M-90,20 Q-90,-30 -40,-26 Q-30,-70 20,-56 Q60,-80 90,-36 Q130,-30 120,20Z" fill="#fff" stroke="#141018" stroke-width="8"/></g>`; }
  s += `<path d="M-20,1180 Q270,1160 540,1180 T1100,1180 L1100,1440 L-20,1440Z" fill="#1fb5c9" stroke="#141018" stroke-width="8"/>`;
  for (let i = 0; i < 6; i++) { const yy = 1230 + i * 34, ph = f * .08 + i; s += `<path d="M${n1(-40 + (i % 2) * 60 + Math.sin(ph) * 20)},${yy} q40,-14 80,0 M${n1(420 + Math.cos(ph) * 20)},${yy + 8} q40,-14 80,0 M${n1(820 + Math.sin(ph + 1) * 20)},${yy - 6} q40,-14 80,0" stroke="#bff6ff" stroke-width="6" fill="none" stroke-linecap="round"/>`; }
  s += `<path d="M-20,1420 Q540,1380 1100,1420 L1100,1940 L-20,1940Z" fill="#f6d89a" stroke="#141018" stroke-width="8"/>`;
  s += palm(110, 1500, 1.1, f) + palm(990, 1460, -1, f);
  return s;
}
function palm(x, y, d, f) {
  const sw = Math.sin(f * .07) * 3;
  let s = `<path d="M0,0 Q${-30 * d},-260 ${40 * d},-560" stroke="#141018" stroke-width="46" fill="none" stroke-linecap="round"/><path d="M0,0 Q${-30 * d},-260 ${40 * d},-560" stroke="#a0662a" stroke-width="32" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${2 * d},${-130 - i * 75} q${16 * d},-10 ${28 * d},0" stroke="#7a4a1d" stroke-width="6" fill="none"/>`;
  const top = [40 * d, -560];
  for (const a of [-160, -120, -70, -20, 20, 60]) {
    const r = (a + sw) * Math.PI / 180, L = 230, ex = top[0] + Math.cos(r) * L, ey = top[1] + Math.sin(r) * L * .7 + 60;
    s += `<path d="M${top[0]},${top[1]} Q${n1(top[0] + Math.cos(r) * L * .5)},${n1(top[1] + Math.sin(r) * L * .5 - 50)} ${n1(ex)},${n1(ey)} Q${n1(top[0] + Math.cos(r) * L * .45)},${n1(top[1] + Math.sin(r) * L * .45 - 10)} ${top[0]},${top[1]}Z" fill="#2fbf71" stroke="#141018" stroke-width="7" stroke-linejoin="round"/>`;
  }
  s += `<circle cx="${top[0] - 14}" cy="${top[1] + 18}" r="16" fill="#7a4a1d" stroke="#141018" stroke-width="5"/><circle cx="${top[0] + 14}" cy="${top[1] + 22}" r="16" fill="#7a4a1d" stroke="#141018" stroke-width="5"/>`;
  return `<g transform="translate(${x},${y})">${s}</g>`;
}
function mapProp(Wp, t) {
  return `<g transform="translate(${P(Wp)}) rotate(-6)"><path d="M-14,-96 L56,-104 L130,-94 L130,6 L56,-4 L-14,4Z" fill="#f4e6be" stroke="#141018" stroke-width="8" stroke-linejoin="round"/><path d="M56,-104 L56,-4" stroke="#c9b27a" stroke-width="4"/><path d="M0,-80 Q30,-60 20,-30 Q10,-10 40,-14" fill="#7fcf8f" opacity=".9"/><path d="M70,-90 Q90,-50 120,-40" stroke="#4aa3df" stroke-width="7" fill="none"/><path d="M10,-40 L60,-50 L100,-20" stroke="#e63946" stroke-width="5" stroke-dasharray="10 8" fill="none"/><circle cx="100" cy="-20" r="7" fill="#e63946"/></g>`;
}
function calendar(f) {
  if (f < 56 || f > 92) return '';
  const t = f - 56, yr = 2018 + Math.min(8, Math.floor(t / 3)), sc = E.back(clamp(t / 7)) * (f > 86 ? 1 - (f - 86) / 6 : 1);
  let s = `<g transform="translate(250,760) scale(${sc.toFixed(3)}) rotate(${n1(Math.sin(f * .5) * 3)})"><rect x="-120" y="-90" width="240" height="190" rx="16" fill="#fff" stroke="#141018" stroke-width="10"/><rect x="-120" y="-90" width="240" height="56" rx="16" fill="#e63946" stroke="#141018" stroke-width="10"/><circle cx="-60" cy="-92" r="9" fill="#141018"/><circle cx="60" cy="-92" r="9" fill="#141018"/>
   <text y="38" text-anchor="middle" font-family="Inter" font-weight="900" font-size="78" fill="#141018">${yr}</text></g>`;
  for (let k = 0; k < Math.min(8, Math.floor(t / 3)); k++) { const tt = t - k * 3 - 3; if (tt < 0 || tt > 14) continue; const dx = (k % 2 ? 1 : -1) * tt * 26, dy = -tt * 14 + tt * tt * 1.6;
    s += `<g transform="translate(${n1(250 + dx)},${n1(760 + dy)}) rotate(${n1(tt * 18 * (k % 2 ? 1 : -1))}) scale(.6)" opacity="${n1(1 - tt / 14)}"><rect x="-100" y="-70" width="200" height="150" rx="10" fill="#fff" stroke="#141018" stroke-width="10"/><text y="30" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="#141018">${2018 + k}</text></g>`; }
  return s;
}
function scene0(f) {
  const p = T0(f);
  if (f < 46) { const w = Math.sin(f * .45) * 24; p.armL.W = [p.armL.W[0] + w, p.armL.W[1]]; }
  if (f > 52 && f < 96) p.jx = Math.sin(f * 2.2) * 4 * clamp((96 - f) / 10);
  let s = beachBG(f);
  s += charSvg(p, f, 'body');
  // map: held, then falls
  let mp = '';
  if (f < 52) mp = mapProp(p.armR.W, 0);
  const front = charSvg(p, f, 'front', mp);
  s += front;
  if (f >= 52 && f < 80) { const t = f - 52, x = 470 - t * 4, y = 1240 + t * t * 0.9; s += `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(-6 + t * 9)}) scale(1.08)" opacity="${n1(1 - t / 28)}">${mapProp([0, 0], 0)}</g>`; }
  s += calendar(f);
  s += puff(540, 1260, (f - 85) / 38, 330);
  // sparkles after transformation
  if (f > 104 && f < 150) for (let i = 0; i < 5; i++) { const R = rng(30 + i); const t = ((f - 104 + i * 6) % 30) / 30; s += sparkle(300 + R() * 480, 950 + R() * 500, .5 + t * .6, 1 - t); }
  s += caption(f, 3, 50, ['Came to *Indonesia*', 'for a 2-week holiday']);
  s += caption(f, 50, 92, ['...that was', '*8 YEARS* ago'], { size: 96 });
  s += caption(f, 104, 151, [{ t: 'Signs I\'ve become', size: 74 }, { t: '^INDONESIAN^', size: 116 }], { y: 380 });
  return s;
}

// ---- 1: rice
const T1 = makeTrack({ ...BASE, blinkOff: 20, armR: { S: [-88, -690], E: [-150, -540], W: [-40, -480] }, handR: 'open', thR: 1, frontR: 1, ...hipsL, mouth: 'frown', brow: [[4, 10], [4, 10]], look: [0, .8] }, [
  [150, {}],
  [176, { tilt: -7, look: [0, 0], brow: [[8, 14], [8, 14]] }],
  [208, {}],
  [216, { tilt: 0, look: [-.9, .6], mouth: 'grin', brow: [[22, 0], [22, 0]], sy: 1.05, sx: .97, armR: { E: [-170, -560], W: [-130, -470] }, handR: 'fist', thR: 1 }, 'back'],
  [224, { sy: 1, sx: 1 }],
  [232, { armR: { E: [-176, -560], W: [-128, -452] } }],
  [242, { armR: { E: [-118, -590], W: [-34, -770] }, look: [0, 0] }, 'out'],
  [248, { mouth: 'chew', eyes: 'happy', blush: .5 }],
  [254, { armR: { E: [-176, -560], W: [-128, -452] }, eyes: 'normal', look: [-.9, .6] }],
  [264, { armR: { E: [-118, -590], W: [-34, -770] }, look: [0, 0] }, 'out'],
  [270, { mouth: 'chew', eyes: 'happy', tilt: 5 }],
  [280, {}],
]);
function warungBG(f) {
  let s = `<rect width="1080" height="1920" fill="#ff9f43"/>${rays(540, 1100, '#ffbe76', .55, f * .3, 18)}`;
  s += `<g transform="translate(190,1010) rotate(-5)"><path d="M-60,-110 L0,-62 L60,-110" stroke="#141018" stroke-width="6" fill="none"/><rect x="-130" y="-62" width="260" height="124" rx="18" fill="#fff6e0" stroke="#141018" stroke-width="10"/><text y="-14" text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="44" fill="#c0392b">WARUNG</text><text y="30" text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="38" fill="#141018">MAKAN</text></g>`;
  return s;
}
function pizzaBox(x, y) {
  return `<g transform="translate(${n1(x)},${n1(y)})"><path d="M-150,-20 L150,-20 L170,20 L-170,20Z" fill="#d4a373" stroke="#141018" stroke-width="9" stroke-linejoin="round"/><path d="M-150,-20 L-120,-170 L180,-170 L150,-20Z" fill="#e9c49a" stroke="#141018" stroke-width="9" stroke-linejoin="round"/><ellipse cx="0" cy="0" rx="120" ry="14" fill="#f6dfb9"/><circle cx="-40" cy="-2" r="5" fill="#c0392b"/><circle cx="30" cy="2" r="4" fill="#e1a95f"/><circle cx="60" cy="-4" r="3" fill="#c0392b"/><text x="30" y="-90" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#c0392b" transform="skewX(-10)">PIZZA</text></g>`;
}
function scene1(f) {
  const p = T1(f);
  if (f < 208) { const w = Math.sin(f * .35) * 16; p.armR.W = [p.armR.W[0] + w, p.armR.W[1] + Math.cos(f * .35) * 6]; }
  let s = warungBG(f) + charSvg(p, f, 'body');
  s += table(1300, '#a0662a');
  const out = E.in(clamp((f - 210) / 12)), inn = E.back(clamp((f - 212) / 12));
  if (f < 224) s += pizzaBox(660 + out * 700, 1300);
  const rice = f < 248 ? 1 : f < 270 ? .75 : .5;
  if (f >= 212) s += plate(405 - (1 - inn) * 700, 1300, rice, 1);
  s += charSvg(p, f, 'front');
  if (f > 262) for (let i = 0; i < 3; i++) { const t = (f - 262 - i * 4) / 18; if (t > 0 && t < 1) s += heart(640 + i * 70, 800 - t * 160, .9 + t * .4, 1 - t); }
  s += badge(f, 150, 280, 1);
  s += caption(f, 152, 204, ['Ate a whole', '*pizza*...']);
  s += caption(f, 204, 281, ['No rice?', '*"Belum makan!"*', { t: '(= I haven\'t eaten)', size: 50 }]);
  s += bubble(f, 176, 208, 840, 720, ['Kok masih', 'lapar?'], 660, 830);
  return s;
}

// ---- 2: OTW in bed
const T2 = makeTrack({ ...BASE, y: 1915, blinkOff: 40, messy: 1, armR: { S: [-88, -690], E: [-150, -566], W: [-58, -650] }, handR: 'fist', thR: 1, frontR: 1, mouth: 'flat', lid: [.55, .55], look: [-.4, .7], brow: [[0, 4], [0, 4]] }, [
  [280, {}],
  [316, { mouth: 'smirk' }],
  [322, { lid: [.2, .2], look: [0, 0], brow: [[8, -4], [12, 4]], sy: 1.03 }, 'back'],
  [338, { sy: 1 }],
  [346, { armR: { E: [-190, -780], W: [-150, -930] }, armL: { E: [190, -780], W: [150, -930] }, handR: 'open', handL: 'open', thR: 1, thL: -1, frontR: 0, mouth: 'bigo', lid: [1, 1], brow: [[16, 8], [16, 8]], sy: 1.06, sx: .96 }],
  [358, {}],
  [368, { ...hang, mouth: 'smile', lid: [1, 1], tilt: -16, hdx: -10, lean: -4, sy: 1, sx: 1, brow: [[4, 0], [4, 0]] }],
]);
function bedroomBG(f) {
  let s = `<rect width="1080" height="1920" fill="#2e3192"/><rect width="1080" height="1920" fill="url(#gNight)"/><defs><linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f5e"/><stop offset="1" stop-color="#5b3ea8"/></linearGradient></defs>`;
  s += `<g transform="translate(160,700) scale(.75)"><rect x="-120" y="-130" width="240" height="260" rx="14" fill="#9bd4ff" stroke="#141018" stroke-width="10"/><circle cx="40" cy="-40" r="46" fill="#fff3b0"/><circle cx="62" cy="-56" r="40" fill="#9bd4ff"/><path d="M0,-130 L0,130 M-120,0 L120,0" stroke="#141018" stroke-width="10"/></g>`;
  for (let i = 0; i < 12; i++) { const R = rng(90 + i); s += sparkle(R() * 1080, 600 + R() * 400, .25 + .1 * Math.sin(f * .2 + i), .5); }
  s += `<rect x="110" y="780" width="860" height="760" rx="60" fill="#8d5a2b" stroke="#141018" stroke-width="10"/><rect x="150" y="820" width="780" height="200" rx="40" fill="#a86f3a"/>`;
  s += `<rect x="230" y="930" width="620" height="260" rx="100" fill="#fffaf2" stroke="#141018" stroke-width="10"/>`;
  return s;
}
function clock(f) {
  if (f < 338) return '';
  const t = f - 338, sc = E.back(clamp(t / 9)), on = Math.floor(f / 8) % 2 === 0;
  return `<g transform="translate(840,700) scale(${sc.toFixed(3)}) rotate(4)"><rect x="-150" y="-70" width="300" height="140" rx="26" fill="#141018" stroke="#fff" stroke-width="6"/><text y="10" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono" font-weight="800" font-size="90" fill="${on ? '#ff3b3b' : '#9b1c1c'}">10:47</text></g>
  <g transform="translate(850,830) rotate(-6) scale(${sc.toFixed(3)})"><rect x="-150" y="-40" width="300" height="80" fill="#ffe66d" stroke="#141018" stroke-width="6"/><text y="6" text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="34" fill="#141018">Meeting: 10:00</text></g>`;
}
function phoneProp(Wp, f) {
  const lit = f < 344;
  return `<g transform="translate(${P(Wp)}) rotate(-14)"><rect x="-30" y="-110" width="62" height="118" rx="12" fill="#1b1b2f" stroke="#141018" stroke-width="8"/><rect x="-23" y="-102" width="48" height="96" rx="6" fill="${lit ? '#9be7ff' : '#2a2a40'}"/>${lit ? `<rect x="-16" y="-92" width="30" height="12" rx="5" fill="#fff"/><rect x="-6" y="-74" width="26" height="12" rx="5" fill="#34c759"/>` : ''}</g>`;
}
function scene2(f) {
  const p = T2(f);
  if (f < 316) { p.armR.W = [p.armR.W[0], p.armR.W[1] + Math.abs(Math.sin(f * .9)) * -4]; }
  let s = bedroomBG(f);
  s += charSvg(p, f, 'body');
  // blanket
  const bw = Math.sin(f * .1) * 6;
  s += `<path d="M120,1440 Q300,${n1(1380 + bw)} 540,1400 Q780,${n1(1380 - bw)} 960,1440 L1000,1940 L80,1940Z" fill="url(#pBlanket)" stroke="#141018" stroke-width="10" stroke-linejoin="round"/><path d="M160,1470 Q540,1440 920,1470" stroke="#fff" stroke-width="6" opacity=".35" fill="none"/>`;
  const front = f < 344 ? phoneProp(p.armR.W, f) : '';
  s += charSvg(p, f, 'front', front);
  if (f >= 344) s += `<g transform="translate(700,1440) rotate(80)">${phoneProp([0, 0], f)}</g>`;
  // chat bubble from phone
  if (f >= 318 && f < 350) { const t = f - 318, sc = E.back(clamp(t / 8)), op = clamp((350 - f) / 5);
    s += `<g transform="translate(290,1080) scale(${sc.toFixed(3)})" opacity="${op.toFixed(2)}"><rect x="-150" y="-62" width="300" height="124" rx="40" fill="#34c759" stroke="#141018" stroke-width="9"/><text y="2" text-anchor="middle" dominant-baseline="middle" font-family="Inter" font-weight="900" font-size="58" fill="#fff">OTW bro!</text><text x="118" y="44" text-anchor="end" font-family="Inter" font-weight="800" font-size="26" fill="#e8ffe9">sent ✓✓</text></g>`; }
  if (f > 366) for (let i = 0; i < 3; i++) { const t = ((f - 366 + i * 10) % 30) / 30; s += `<text x="${n1(440 - t * 110 - i * 10)}" y="${n1(900 - t * 170)}" font-family="Inter" font-weight="900" font-size="${n1(50 + t * 40)}" fill="#fff" stroke="#141018" stroke-width="7" paint-order="stroke" opacity="${n1(1 - t)}">z</text>`; }
  s += clock(f);
  s += badge(f, 280, 400, 2);
  s += caption(f, 282, 340, ['Texting *"OTW"*', { t: '(= on the way)', size: 50 }]);
  s += caption(f, 340, 401, ['...still in *bed*.', { t: '#jamkaret', size: 56, c: '#9be7ff' }]);
  return s;
}

// ---- 3: sambal
const T3 = makeTrack({ ...BASE, outfit: 'tourist', skin: 'P', blush: .6, blinkOff: 10, armR: { S: [-88, -690], E: [-176, -560], W: [-128, -452] }, handR: 'fist', thR: 1, frontR: 1, ...hipsL, mouth: 'smile', brow: [[8, 0], [8, 0]], look: [-.8, .6] }, [
  [400, {}],
  [408, {}],
  [416, { armR: { E: [-118, -590], W: [-40, -760] }, look: [0, 0] }, 'out'],
  [420, { mouth: 'chew' }],
  [425, { red: 1, eyes: 'squeeze', mouth: 'bigo', tears: 1, sweat: 1, sy: 1.08, sx: .94, brow: [[24, 14], [24, 14]], armR: { E: [-150, -560], W: [-60, -520] }, armL: { E: [170, -650], W: [96, -790] }, handL: 'open', thL: 1, frontL: 1 }, 'back'],
  [432, { sy: 1, sx: 1 }],
  [457, {}],
  [458, { outfit: 'local', skin: 'T', blush: 0, red: 0, tears: 0, sweat: 0, eyes: 'normal', mouth: 'flat', lid: [.45, .45], look: [.6, 0], brow: [[0, -6], [0, -6]], ...hipsR, armL: { E: [178, -560], W: [70, -500] }, handL: 'fist', thL: 1, frontL: 1 }, 'step'],
  [466, {}],
  [476, { armL: { E: [150, -580], W: [-20, -560] } }],
  [486, { armL: { E: [178, -560], W: [70, -500] } }],
  [490, { armR: { E: [-176, -560], W: [-128, -452] }, handR: 'fist', thR: 1, frontR: 1, look: [-.8, .6] }],
  [498, { armR: { E: [-118, -590], W: [-40, -760] }, look: [.6, 0] }, 'out'],
  [503, { mouth: 'chew' }],
  [512, { mouth: 'flat' }],
]);
function spoon(Wp) {
  const a = [Wp[0] + 6, Wp[1] + 4], b = [Wp[0] + 54, Wp[1] - 50];
  return seg(a, b, 18, '#141018') + seg(a, b, 9, '#c9d1d9') + `<ellipse cx="${n1(b[0] + 8)}" cy="${n1(b[1] - 8)}" rx="20" ry="13" transform="rotate(-45 ${n1(b[0] + 8)} ${n1(b[1] - 8)})" fill="#dfe6ec" stroke="#141018" stroke-width="7"/>`;
}
function scene3(f) {
  const p = T3(f);
  const spicy = f >= 425 && f < 458;
  if (spicy) { p.jx = Math.sin(f * 2.4) * 7; p.armL.W = [p.armL.W[0] + Math.sin(f * 1.6) * 22, p.armL.W[1]]; }
  let s = `<rect width="1080" height="1920" fill="${f < 458 ? '#ffd23f' : '#ffb703'}"/>${rays(540, 1100, f < 458 ? '#fff1a8' : '#ffd166', .6, -f * .4, 20)}`;
  if (spicy) s += `<rect width="1080" height="1920" fill="#ff3b1f" opacity="${n1(.18 + .1 * Math.sin(f * .9))}"/>`;
  s += charSvg(p, f, 'body');
  if (spicy) { // steam from ears + fire from mouth (screen space)
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const t = ((f - 425 + i * 5) % 15) / 15; const ex = toScreen(p, [d * 74, -850]); s += `<circle cx="${n1(ex[0] + d * (20 + t * 90))}" cy="${n1(ex[1] - t * 80)}" r="${n1(18 + t * 30)}" fill="#fff" stroke="#141018" stroke-width="6" paint-order="stroke" opacity="${n1(1 - t)}"/>`; }
    const m = toScreen(p, [0, -780]), fl = 1 + .15 * Math.sin(f * 1.7);
    s += `<g transform="translate(${n1(m[0])},${n1(m[1])}) scale(${fl.toFixed(2)},1)"><path d="M-22,0 Q-60,60 -20,130 Q0,90 6,140 Q30,90 44,130 Q70,60 22,0Z" fill="#ff6b1a" stroke="#141018" stroke-width="7" stroke-linejoin="round"/><path d="M-10,10 Q-28,60 -4,96 Q8,70 22,96 Q36,56 12,10Z" fill="#ffd23f"/></g>`;
  }
  s += `<rect x="-40" y="1300" width="1160" height="700" fill="url(#pCheck)" stroke="#141018" stroke-width="10"/><rect x="-40" y="1300" width="1160" height="36" fill="#000" opacity=".1"/>`;
  s += plate(405, 1300, f < 420 ? 1 : .85, 1);
  // sambal: year 1 small dish; year 8 the cobek is lifted by the left hand and poured
  if (f < 458) s += cobek(720, 1302, 0, 1) + chili(820, 1330, -10) + chili(600, 1350, 20);
  else s += chili(820, 1330, -10) + chili(600, 1350, 20);
  let front = '';
  if (f < 458 && f < 425) front += spoon(p.armR.W);
  if (f >= 490) front += spoon(p.armR.W);
  if (f >= 458) { const tilt = kf([[458, 0], [476, -55], [486, -55], [492, 0]], f), fill = kf([[466, 1], [486, .1]], f); const local = [p.armL.W[0] + 10, p.armL.W[1] + 20];
    front += `<g transform="translate(${P(local)}) scale(1.15)">${cobek(0, 0, tilt, fill)}</g>`; }
  s += charSvg(p, f, 'front', front);
  if (f >= 470 && f < 490) { for (let i = 0; i < 4; i++) { const t = (f - 470 - i * 3) / 10; if (t > 0 && t < 1) s += `<circle cx="${n1(430 + i * 8)}" cy="${n1(1215 + t * 50)}" r="${14 - i}" fill="#d62828" stroke="#141018" stroke-width="4"/>`; } }
  if (f >= 486) s += `<ellipse cx="405" cy="1255" rx="62" ry="22" fill="#d62828" stroke="#141018" stroke-width="6"/>`;
  s += puff(540, 1150, (f - 452) / 16, 300);
  s += badge(f, 400, 520, 3);
  s += caption(f, 402, 456, ['*Year 1:*', 'one drop of sambal']);
  s += caption(f, 460, 521, ['*Year 8:*', '"Kurang pedas."', { t: '(= not spicy enough)', size: 50 }]);
  s += bubble(f, 504, 521, 850, 720, ['Tambah', 'lagi dong'], 660, 830);
  return s;
}

// ---- 4: masuk angin
const T4 = makeTrack({ ...BASE, x: 660, blinkOff: 50, armR: { S: [-88, -690], E: [-128, -566], W: [56, -610] }, armL: { S: [88, -690], E: [128, -566], W: [-50, -600] }, handR: 'open', handL: 'open', thR: 1, thL: -1, frontR: 1, frontL: 1, mouth: 'wavy', brow: [[10, 12], [10, 12]], look: [-.6, 0], lid: [.2, .2] }, [
  [520, {}],
  [574, {}],
  [586, { armL: { E: [176, -600], W: [130, -760] }, handL: 'fist', thL: 1, frontL: 0, armR: { E: [-150, -560], W: [-40, -500] }, handR: 'open', mouth: 'smile', brow: [[6, 0], [6, 0]], look: [.5, -.4], lid: [0, 0] }, 'back'],
  [600, { eyes: 'happy', blush: .6, mouth: 'grin', tilt: 6 }],
  [640, {}],
]);
function fan(f) {
  const spin = f < 578 ? f * 55 : 578 * 55 + (1 - Math.pow(1 - clamp((f - 578) / 18), 2)) * 18 * 30;
  let bl = ''; for (let i = 0; i < 3; i++) bl += `<ellipse cx="0" cy="-70" rx="44" ry="74" fill="#7ad7f0" stroke="#141018" stroke-width="6" transform="rotate(${n1(spin + i * 120)})" opacity="${f < 578 ? .55 : .95}"/>`;
  let cage = ''; for (let i = 0; i < 12; i++) cage += `<path d="M0,0 L${n1(Math.cos(i * Math.PI / 6) * 160)},${n1(Math.sin(i * Math.PI / 6) * 160)}" stroke="#141018" stroke-width="4" opacity=".5"/>`;
  return `<g transform="translate(200,1760)"><ellipse cx="0" cy="0" rx="120" ry="30" fill="#e0e6ea" stroke="#141018" stroke-width="9"/><rect x="-14" y="-560" width="28" height="560" fill="#cfd8dc" stroke="#141018" stroke-width="8"/>
   <g transform="translate(0,-640)"><circle r="170" fill="#ffffff" opacity=".35" stroke="#141018" stroke-width="10"/>${bl}<circle r="30" fill="#ff6b6b" stroke="#141018" stroke-width="7"/>${cage}<circle r="170" fill="none" stroke="#141018" stroke-width="10"/></g></g>`;
}
function scene4(f) {
  const p = T4(f);
  if (f < 578) p.jx = Math.sin(f * 2.6) * 5;
  if (f >= 600) p.armR.W = [p.armR.W[0] + Math.sin(f * .5) * 14, p.armR.W[1]];
  let s = `<rect width="1080" height="1920" fill="#2ec4b6"/>${rays(540, 1100, '#5ee0d1', .5, f * .25, 16)}<rect y="1700" width="1080" height="400" fill="#1a9e92" stroke="#141018" stroke-width="10"/>`;
  s += fan(f);
  if (f < 584) for (let i = 0; i < 6; i++) { const t = ((f * 1.0 + i * 7) % 28) / 28, y = 960 + i * 70; s += `<path d="M${n1(380 + t * 260)},${y} q40,-24 80,0 t80,0" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity="${n1(Math.sin(t * Math.PI))}"/>`; }
  if (f < 578) { const R = rng(5); for (let i = 0; i < 4; i++) { const t = ((f - 520 + i * 6) % 24) / 24; s += `<text x="${n1(800 + R() * 120)}" y="${n1(860 - t * 80 + i * 20)}" font-family="Inter" font-weight="900" font-size="44" fill="#bde0fe" stroke="#141018" stroke-width="6" paint-order="stroke" opacity="${n1(1 - t)}">brr</text>`; } }
  s += charSvg(p, f, 'body');
  let front = '';
  if (f >= 580) { const Wb = p.armL.W, sc = E.back(clamp((f - 580) / 8));
    front = ''; s += charSvg(p, f, 'front'); const B = toScreen(p, Wb);
    s += `<g transform="translate(${n1(B[0] + 4)},${n1(B[1] - 10)}) scale(${(sc * .82).toFixed(3)}) rotate(8)"><rect x="-26" y="-130" width="52" height="40" rx="8" fill="#fff" stroke="#141018" stroke-width="8"/><path d="M-40,-92 Q-44,-60 -44,-40 L-44,60 Q-44,74 -30,74 L30,74 Q44,74 44,60 L44,-40 Q44,-60 40,-92Z" fill="#2f9e44" stroke="#141018" stroke-width="9"/><rect x="-36" y="-30" width="72" height="62" rx="6" fill="#fff8e1" stroke="#141018" stroke-width="5"/><text y="-4" text-anchor="middle" font-family="Inter" font-weight="900" font-size="15" fill="#2f9e44">MINYAK</text><text y="16" text-anchor="middle" font-family="Inter" font-weight="900" font-size="12" fill="#2f9e44">KAYU PUTIH</text><path d="M-30,-80 L-30,50" stroke="#fff" stroke-width="7" opacity=".35"/></g>`;
    if (f > 590) for (let i = 0; i < 4; i++) { const R = rng(60 + i); const t = ((f - 590 + i * 7) % 28) / 28; s += sparkle(B[0] - 60 + R() * 120, B[1] - 60 - t * 120, .5 + t * .5, 1 - t, '#b7ffb0'); }
  } else s += charSvg(p, f, 'front');
  s += badge(f, 520, 640, 4);
  s += caption(f, 522, 578, ['Fan on all night?', '*"Masuk angin!"*', { t: '(= the wind got inside me)', size: 46 }]);
  s += caption(f, 578, 641, ['The cure:', '*minyak kayu putih*'], { size: 80 });
  s += bubble(f, 604, 641, 330, 1000, ['Ahh...', 'hangat!'], 560, 900);
  return s;
}

// ---- 5: es teh in a plastic bag
const T5 = makeTrack({ ...BASE, blinkOff: 33, armR: { S: [-88, -690], E: [-160, -560], W: [-70, -600] }, handR: 'fist', thR: 1, frontR: 1, ...hipsL, mouth: 'grin', brow: [[10, 0], [10, 0]], look: [-.6, .4] }, [
  [640, {}],
  [660, { look: [0, 0] }],
  [670, { armR: { E: [-130, -600], W: [-24, -720] }, mouth: 'sip', eyes: 'happy', brow: [[6, 0], [6, 0]] }, 'out'],
  [698, {}],
  [706, { armR: { E: [-160, -560], W: [-70, -600] }, mouth: 'grin', eyes: 'normal', brow: [[22, 0], [22, 0]], sy: 1.06, sx: .96, look: [0, -.3], blush: .5 }, 'back'],
  [716, { sy: 1, sx: 1 }],
  [750, { tilt: 5 }],
]);
function teaBag(Wp, f) {
  const sw = Math.sin(f * .2) * 5;
  return `<g transform="translate(${P(Wp)}) rotate(${n1(sw)})">
   <path d="M30,-6 L62,-98" stroke="#141018" stroke-width="20" stroke-linecap="round"/><path d="M30,-6 L62,-98" stroke="#ff4d8d" stroke-width="11" stroke-linecap="round"/><path d="M34,-18 L58,-88" stroke="#fff" stroke-width="3" stroke-dasharray="8 10"/>
   <path d="M-8,18 Q-70,60 -72,150 Q-70,210 0,214 Q70,210 72,150 Q70,60 8,18Z" fill="#ffffff" opacity=".55" stroke="#141018" stroke-width="8" stroke-linejoin="round"/>
   <path d="M-62,92 Q-70,140 -66,160 Q-64,206 0,208 Q64,206 66,160 Q70,140 62,92 Q0,104 -62,92Z" fill="#e0812b" opacity=".92"/>
   <path d="M-62,92 Q0,104 62,92" stroke="#ffb35c" stroke-width="5" fill="none"/>
   ${[[-30, 130], [16, 120], [-8, 168], [34, 160]].map(([x, y], i) => `<rect x="${x - 14}" y="${y - 14}" width="28" height="28" rx="6" fill="#e9fbff" opacity=".8" stroke="#141018" stroke-width="4" transform="rotate(${15 * i + sw * 2} ${x} ${y})"/>`).join('')}
   <path d="M-46,80 Q-56,140 -40,190" stroke="#fff" stroke-width="7" opacity=".6" fill="none" stroke-linecap="round"/>
   <path d="M-14,12 Q0,26 14,12" stroke="#ff4d8d" stroke-width="10" fill="none"/></g>`;
}
function scene5(f) {
  const p = T5(f);
  let s = `<rect width="1080" height="1920" fill="#ff5c8a"/>${rays(540, 1100, '#ff8fb1', .55, f * .35, 18)}<rect y="1700" width="1080" height="400" fill="#d63e6c" stroke="#141018" stroke-width="10"/>`;
  s += charSvg(p, f, 'body');
  s += charSvg(p, f, 'front', teaBag([p.armR.W[0] + 4, p.armR.W[1] + 20], f));
  if (f > 704) for (let i = 0; i < 4; i++) { const t = (f - 704 - i * 4) / 22; if (t > 0 && t < 1) s += heart(380 + i * 110, 780 - t * 180, .9 + t * .5, 1 - t); }
  if (f > 672 && f < 698) { const t = ((f - 672) % 13) / 13; s += `<text x="${n1(250 - t * 40)}" y="${n1(860 - t * 30)}" font-family="Inter" font-weight="900" font-size="54" fill="#fff" stroke="#141018" stroke-width="7" paint-order="stroke" opacity="${n1(1 - t)}">sluuurp</text>`; }
  s += badge(f, 640, 750, 5);
  s += caption(f, 642, 700, ['Drinks come in a', '*plastic bag*']);
  s += caption(f, 700, 751, ['...and somehow', 'it tastes *BETTER*']);
  return s;
}

// ---- 6: ending
const T6 = makeTrack({ ...BASE, outfit: 'batik', blinkOff: 61, ...hipsR, ...hipsL, mouth: 'grin', brow: [[10, 0], [10, 0]] }, [
  [750, {}],
  [800, {}],
  [812, { armR: { E: [-130, -560], W: [26, -630] }, handR: 'open', thR: -1, frontR: 1, eyes: 'happy', mouth: 'smile', tilt: 6, blush: .5 }, 'back'],
  [856, {}],
  [866, { armL: { E: [200, -760], W: [214, -900] }, handL: 'open', thL: 1, eyes: 'normal', mouth: 'grin', tilt: 0, brow: [[16, 0], [16, 0]], sy: 1.04 }, 'back'],
  [874, { sy: 1 }],
]);
function flagBG(f) {
  let top = 'M-40,-40 L1120,-40 L1120,', pts = [];
  for (let x = 1120; x >= -40; x -= 40) pts.push([x, 1020 + Math.sin(x * .006 + f * .12) * 40]);
  let d = top + n1(pts[0][1]) + ' ' + pts.map(q => 'L' + P(q)).join(' ') + 'Z';
  let s = `<rect width="1080" height="1920" fill="#f7f4ec"/><path d="${d}" fill="#e8202a"/>`;
  for (let i = 0; i < 6; i++) { const x = i * 220 + (f * 4) % 220 - 100; s += `<rect x="${n1(x)}" y="0" width="90" height="1920" fill="#000" opacity="${n1(.04 + .03 * Math.sin(i + f * .1))}"/>`; }
  s += `<rect y="1700" width="1080" height="400" fill="#d9d2c3" stroke="#141018" stroke-width="10"/>`;
  return s;
}
function confetti(f, f0) {
  if (f < f0) return ''; let s = '';
  for (let i = 0; i < 40; i++) { const R = rng(200 + i), t = (f - f0) / 30; const x = R() * 1080 + Math.sin(t * 3 + i) * 30, y = -60 + ((t * (300 + R() * 300) + R() * 400) % 1300) + (i % 2) * 200;
    s += `<rect x="${n1(x)}" y="${n1(y)}" width="18" height="30" fill="${i % 2 ? '#e8202a' : '#ffffff'}" stroke="#141018" stroke-width="3" transform="rotate(${n1(t * 200 * (R() - .5) + i * 30)} ${n1(x + 9)} ${n1(y + 15)})"/>`; }
  return s;
}
function scene6(f) {
  const p = T6(f);
  if (f > 866) { const w = Math.sin(f * .45) * 24; p.armL.W = [p.armL.W[0] + w, p.armL.W[1]]; }
  let s = flagBG(f) + charSvg(p, f, 'body') + charSvg(p, f, 'front');
  if (f > 812 && f < 856) { const H = toScreen(p, [-30, -640]); for (let i = 0; i < 3; i++) { const t = ((f - 812 + i * 8) % 24) / 24; s += heart(H[0] + (i - 1) * 50, H[1] - 40 - t * 140, .7 + t * .5, 1 - t); } }
  s += confetti(f, 815);
  s += caption(f, 752, 812, ['Passport says:', '*BULE*', { t: '(= foreigner)', size: 50 }], { size: 92 });
  s += caption(f, 812, 862, ['Heart says:', { t: '^INDONESIA^', size: 124 }], { size: 92 });
  s += caption(f, 862, 901, ['Part 2?', '*Follow!*'], { size: 100 });
  s += bubble(f, 830, 862, 820, 720, ['Saya orang', 'Indonesia, kok!'], 660, 830, { size: 46 });
  return s;
}

// ---------------------------------------------------------------- compositor
const WHIP = 6;
function sceneAt(i, f) { const sc = SC[i]; return sc.fn(clamp(f, sc.a, sc.b - 1)); }
function camWrap(i, f, inner, dx, blur) {
  const sc = SC[i], t = clamp((f - sc.a) / (sc.b - sc.a)), z = 1 + .045 * t;
  let shake = 0; for (const [s0, amp] of SHAKES) if (f >= s0 && f < s0 + 14) shake += amp * Math.exp(-(f - s0) / 4) * Math.sin((f - s0) * 2.1);
  const fid = blur > .5 ? uid() : null;
  return `${fid ? `<filter id="${fid}" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${n1(blur)} 0"/></filter>` : ''}<g ${fid ? `filter="url(#${fid})"` : ''} transform="translate(${n1(dx + shake)},${n1(shake * .6)}) translate(540,1150) scale(${z.toFixed(4)}) translate(-540,-1150)">${inner}</g>`;
}
const SHAKES = [[53, 10], [118, 6], [216, 6], [425, 12], [458, 6], [706, 6], [812, 8]];
function renderAt(f) {
  UID = 0;
  let body = '';
  let i = SC.findIndex(s => f >= s.a && f < s.b); if (i < 0) i = SC.length - 1;
  const sc = SC[i];
  if (i > 0 && f < sc.a + WHIP) { const o = E.io((f - (sc.a - WHIP)) / (2 * WHIP)); const bl = 70 * Math.sin(Math.PI * o);
    body += camWrap(i - 1, sc.a - 1, sceneAt(i - 1, sc.a - 1), -o * 1080, bl) + camWrap(i, f, sceneAt(i, f), (1 - o) * 1080, bl); }
  else if (i < SC.length - 1 && f >= sc.b - WHIP) { const o = E.io((f - (sc.b - WHIP)) / (2 * WHIP)); const bl = 70 * Math.sin(Math.PI * o);
    body += camWrap(i, f, sceneAt(i, f), -o * 1080, bl) + camWrap(i + 1, sc.b, sceneAt(i + 1, sc.b), (1 - o) * 1080, bl); }
  else body += camWrap(i, f, sceneAt(i, f), 0, 0);
  const fadeOut = f > 896 ? clamp((f - 896) / 3) : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${DEFS}<rect width="1080" height="1920" fill="#141018"/>${body}<rect width="1080" height="1920" filter="url(#fGrain)" opacity=".07"/><rect width="1080" height="1920" fill="#141018" opacity="${fadeOut.toFixed(2)}"/></svg>`;
}
const CUES = [
  [0, 'pop'], [9, 'boing'], [3, 'ding'], [50, 'ding'], [53, 'stamp'], [52, 'whoosh'], ...[0, 1, 2, 3, 4, 5, 6, 7].map(k => [59 + k * 3, 'flip']),
  [86, 'puff'], [104, 'chime'], [118, 'boing'],
  [144, 'whoosh'], [152, 'pop'], [176, 'pop'], [204, 'ding'], [212, 'whoosh'], [216, 'boing'], [242, 'chomp'], [264, 'chomp'], [263, 'pop'],
  [274, 'whoosh'], [282, 'pop'], [318, 'notif'], [340, 'ding'], [346, 'yawn'], [366, 'pop'],
  [394, 'whoosh'], [402, 'pop'], [416, 'chomp'], [425, 'sizzle'], [452, 'puff'], [460, 'ding'], [470, 'whoosh'], [498, 'chomp'], [504, 'pop'],
  [514, 'whoosh'], [522, 'pop'], [524, 'brr'], [578, 'ding'], [584, 'boing'], [604, 'pop'],
  [634, 'whoosh'], [642, 'pop'], [672, 'slurp'], [700, 'ding'], [706, 'boing'],
  [744, 'whoosh'], [752, 'pop'], [812, 'stamp'], [815, 'chime'], [830, 'pop'], [862, 'ding'], [866, 'boing'],
];
if (typeof module !== 'undefined') module.exports = { renderAt, CUES, N, FPS };
if (typeof window !== 'undefined') { window.renderAt = renderAt; window.N = N; }
