/* YouTube thumbnails (code-drawn, 0 credits). Appended after preview_scene.js.
 * 1280x720:  render.js thumb_full.js --preview 0 --width 1280 --height 720
 * 1080x1920: render.js thumb_full.js --preview 0
 */
window.DURATION = 1;
const TX = (x, y, s, txt, fill, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${OUT}" stroke-width="${s * 0.22}" paint-order="stroke" stroke-linejoin="round" ${o}>${txt}</text>`;
function bgStreet() { window.BG_ONLY = true; const g = worldStreet(); window.BG_ONLY = false; return g; }
function burst(cx, cy, r, c) { let p = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, rr = i % 2 ? r * 0.72 : r; p += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${p}Z" fill="${c}" stroke="${OUT}" stroke-width="6"/>`; }
const pin = (x, y, txt, c) => `<g transform="translate(${x},${y})"><rect x="${-txt.length * 11 - 18}" y="-30" width="${txt.length * 22 + 36}" height="48" rx="14" fill="${c}" stroke="${OUT}" stroke-width="5"/><text x="0" y="5" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="30" fill="#fff" stroke="${OUT}" stroke-width="5" paint-order="stroke">${txt}</text></g>`;

function bgSanto() { window.BG_ONLY = true; const g = santorini(); window.BG_ONLY = false; return g; }
const badge = (x, y, r, l1, l2) => `<g transform="translate(${x},${y}) rotate(-10)"><circle r="${r}" fill="#FF4D3A" stroke="${OUT}" stroke-width="7"/>${TX(0, -r * 0.08, r * 0.5, l1, '#FFFFFF')}${TX(0, r * 0.42, r * 0.3, l2, '#FFD93D')}</g>`;
window.frame = function () {
  const wide = window.innerWidth > window.innerHeight;
  let g = '';
  if (wide) {
    g += `<g transform="translate(-8,-600) scale(1.2)">${bgSanto()}</g>`;
    g += `<rect width="1280" height="720" fill="url(#vig)"/>`;
    g += burst(1070, 400, 240, '#FFD93D');
    g += R.draw('jake', { x: 1070, y: 800, scale: 1.0, facing: 1, pose: M.cheer(0.25), expr: 'surprised', outfit: 'jake_casual', t: 0 });
    g += TX(450, 130, 120, 'WHY SO', '#FFFFFF') + TX(450, 260, 140, 'WHITE?!', '#FFFFFF', 'fill-opacity="1"');
    g += `<path d="M300,330 q-20,90 40,150" fill="none" stroke="#FF4D3A" stroke-width="14" stroke-linecap="round"/><path d="M318,468 l26,16 l-4,-30" fill="none" stroke="#FF4D3A" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += badge(130, 600, 95, '+6', 'MORE');
    g += pin(640, 40 + 0, 'SANTORINI', '#2F6FC0').replace('translate(640,40)', 'translate(820,50)');
  } else {
    g += bgSanto();
    g += `<rect width="1080" height="1920" fill="url(#vig)"/>`;
    g += burst(560, 1180, 400, '#FFD93D');
    g += R.draw('emma', { x: 820, y: 1640, scale: 1.0, facing: -1, pose: M.point(0.4), expr: 'happy', outfit: 'emma_dress', t: 0 })
      + R.draw('jake', { x: 380, y: 1660, scale: 1.1, pose: M.cheer(0.25), expr: 'surprised', outfit: 'jake_casual', t: 0 });
    g += TX(540, 260, 150, 'WHY SO', '#FFFFFF') + TX(540, 440, 180, 'WHITE?!', '#FFFFFF');
    g += badge(890, 610, 110, '+6', 'MORE');
    g += pin(260, 560, 'SANTORINI', '#2F6FC0');
  }
  document.getElementById('root').innerHTML = g;
};
