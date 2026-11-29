/* Taste-meter face-off mock-ups (0 credits). t in [0,1): close fight · [1,2): knockout */
window.DURATION = 2;
window.EXTRA_DEFS = window.FOOD_DEFS + `
<radialGradient id="mbg" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#2A1E46"/><stop offset="1" stop-color="#0A0614"/></radialGradient>
<linearGradient id="gaugeArc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8324A"/><stop offset=".45" stop-color="#F2C230"/><stop offset=".55" stop-color="#F2C230"/><stop offset="1" stop-color="#2F8BFF"/></linearGradient>
<linearGradient id="tugR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A0F12"/><stop offset="1" stop-color="#FF5A4A"/></linearGradient>
<linearGradient id="tugB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4AA8FF"/><stop offset="1" stop-color="#0B2A6E"/></linearGradient>
<radialGradient id="glowR" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF4A3A" stop-opacity=".7"/><stop offset="1" stop-color="#FF4A3A" stop-opacity="0"/></radialGradient>
<radialGradient id="glowB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3A9BFF" stop-opacity=".7"/><stop offset="1" stop-color="#3A9BFF" stop-opacity="0"/></radialGradient>
<filter id="neon"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const MO = '#1A1210';
const TT = (x, y, s, txt, fill, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${MO}" stroke-width="${s * 0.16}" paint-order="stroke" stroke-linejoin="round" ${o}>${txt}</text>`;
function faceOff(o) {
  const { left, right, lv, rv, sub, needle, tug, banner, stamp, fight } = o;
  let g = `<rect width="1080" height="1920" fill="url(#mbg)"/>`;
  // lightning split + rim glows
  g += `<circle cx="250" cy="760" r="330" fill="url(#glowR)"/><circle cx="830" cy="760" r="330" fill="url(#glowB)"/>`;
  g += `<path d="M560,330 L500,600 L580,620 L490,900 L600,640 L520,620 L600,330 Z" fill="#FFF6C0" filter="url(#neon)" opacity=".9"/>`;
  g += TT(540, 140, 46, fight, '#FFD93D') + TT(540, 225, 84, 'TASTE METER', '#FFFFFF', 'letter-spacing="4"');
  // the two dishes face to face (champion left, challenger right), leaning in
  g += `<g transform="rotate(8,250,760)"><g filter="url(#drop)">${window.FOOD[left](250, 760, 190)}</g></g><g transform="rotate(-8,830,760)"><g filter="url(#drop)">${window.FOOD[right](830, 760, 190)}</g></g>`;
  const [ln, lc, lf] = window.FOOD_INFO[left], [rn, rc, rf] = window.FOOD_INFO[right];
  g += TT(250, 1010, ln.length > 12 ? 44 : 56, ln, '#fff') + TT(250, 1060, 32, `${lf} ${lc} · 🏆 CHAMP`, '#FFB0A8');
  g += TT(830, 1010, rn.length > 12 ? 44 : 56, rn, '#fff') + TT(830, 1060, 32, `${rf} ${rc} · 🥊`, '#A8D4FF');
  // gauge
  const cx = 540, cy = 1470, R = 330;
  g += `<path d="M${cx - R - 40},${cy} A${R + 40},${R + 40} 0 0 1 ${cx + R + 40},${cy} Z" fill="#120C22" stroke="${MO}" stroke-width="8"/>`;
  g += `<path d="M${cx - R},${cy} A${R},${R} 0 0 1 ${cx + R},${cy}" fill="none" stroke="url(#gaugeArc)" stroke-width="56" filter="url(#neon)"/>`;
  for (let i = 0; i <= 20; i++) { const a = Math.PI * (1 - i / 20), L = i % 5 ? 22 : 44; g += `<path d="M${cx + Math.cos(a) * (R - 40)},${cy - Math.sin(a) * (R - 40)} L${cx + Math.cos(a) * (R - 40 - L)},${cy - Math.sin(a) * (R - 40 - L)}" stroke="#fff" stroke-width="${i % 5 ? 4 : 8}" stroke-linecap="round" opacity=".9"/>`; }
  g += TT(cx - R + 20, cy + 60, 40, 'RED', '#FF6B5A') + TT(cx + R - 20, cy + 60, 40, 'BLUE', '#6BB4FF');
  // needle: needle = -1 (red wins) .. +1 (blue wins); ghost needles show the shake
  const ang = n => Math.PI / 2 - n * Math.PI / 2 * .92;
  const nd = (n, op, w) => `<path d="M${cx},${cy} L${cx + Math.cos(ang(n)) * (R - 70)},${cy - Math.sin(ang(n)) * (R - 70)}" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
  g += nd(needle - .22, .15, 10) + nd(needle + .14, .22, 10) + nd(needle, 1, 16) + `<circle cx="${cx}" cy="${cy}" r="40" fill="#F2C230" stroke="${MO}" stroke-width="8"/>`;
  // score readouts
  const box = (x, val, sub2, col) => `<g transform="translate(${x},${cy - 190})"><rect x="-130" y="-70" width="260" height="140" rx="26" fill="#0A0614" stroke="${col}" stroke-width="7"/>${TT(0, 15, 64, val, col)}${TT(0, 58, 26, sub2, '#CFC8E6', 'stroke-width="0"')}</g>`;
  g += box(150, lv, sub[0], '#FF6B5A') + box(930, rv, sub[1], '#6BB4FF');
  // tug-of-war bar
  const ty = 1600, mid = 540 + tug * 430;
  g += `<rect x="90" y="${ty}" width="900" height="70" rx="35" fill="#120C22" stroke="${MO}" stroke-width="7"/><rect x="100" y="${ty + 10}" width="${mid - 100}" height="50" rx="25" fill="url(#tugR)"/><rect x="${mid}" y="${ty + 10}" width="${980 - mid}" height="50" rx="25" fill="url(#tugB)"/>`;
  g += `<g transform="translate(${mid},${ty + 35})"><circle r="56" fill="#FFF6C0" filter="url(#neon)"/><circle r="44" fill="#F2C230" stroke="${MO}" stroke-width="6"/>${TT(0, 16, 44, '⚡', '#fff', 'stroke-width="0"')}</g>`;
  g += `<rect x="60" y="1730" width="960" height="100" rx="26" fill="#000" opacity=".6"/>` + TT(540, 1795, 44, banner, '#fff', 'stroke-width="0" font-style="italic"');
  if (stamp) g += `<g transform="translate(${stamp[1]},560) rotate(-12)"><rect x="-230" y="-105" width="460" height="210" rx="34" fill="#E8324A" stroke="#fff" stroke-width="14"/>${TT(0, 62, 170, stamp[0], '#fff', 'stroke-width="18"')}</g>`;
  return g;
}
window.frame = function (t) {
  const s = Math.floor(t);
  const g = s === 0
    ? faceOff({ fight: 'FINAL · FIGHT 14 OF 14', left: 'pizza', right: 'vori', lv: '#2', rv: '#1', sub: ['TasteAtlas 25/26', 'TasteAtlas 25/26'], needle: .12, tug: .06, banner: '“It’s neck and neck… the needle is SHAKING!”' })
    : faceOff({ fight: 'FIGHT 4 OF 14', left: 'ramen', right: 'birria', lv: '★ 4.43', rv: '★ 4.49', sub: ['TasteAtlas score', 'TasteAtlas score'], needle: .9, tug: .82, banner: '“Birria slams the meter… KNOCKOUT!”', stamp: ['KO!', 760] });
  document.getElementById('root').innerHTML = g;
};
