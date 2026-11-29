/* YouTube thumbnails (code-drawn, 0 credits). Appended after preview_scene.js.
 * 1280x720:  render.js thumb_full.js --preview 0 --width 1280 --height 720
 * 1080x1920: render.js thumb_full.js --preview 0
 */
window.DURATION = 1;
const TX = (x, y, s, txt, fill, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${OUT}" stroke-width="${s * 0.22}" paint-order="stroke" stroke-linejoin="round" ${o}>${txt}</text>`;
function bgStreet() { window.BG_ONLY = true; const g = worldStreet(); window.BG_ONLY = false; return g; }
function burst(cx, cy, r, c) { let p = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, rr = i % 2 ? r * 0.72 : r; p += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${p}Z" fill="${c}" stroke="${OUT}" stroke-width="6"/>`; }
const pin = (x, y, txt, c) => `<g transform="translate(${x},${y})"><rect x="${-txt.length * 11 - 18}" y="-30" width="${txt.length * 22 + 36}" height="48" rx="14" fill="${c}" stroke="${OUT}" stroke-width="5"/><text x="0" y="5" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="30" fill="#fff" stroke="${OUT}" stroke-width="5" paint-order="stroke">${txt}</text></g>`;

window.frame = function () {
  const wide = window.innerWidth > window.innerHeight;
  let g = '';
  if (wide) {
    g += `<g transform="translate(-8,-812) scale(1.2)">${bgStreet()}</g>`;
    g += `<rect width="1280" height="720" fill="url(#vig)"/>`;
    // country pins over the houses
    g += pin(130, 470, 'GREECE', '#2F6FC0') + pin(340, 300, 'JAPAN', '#C23B3B') + pin(560, 420, 'MALI', '#E8A030') + pin(730, 280, 'NETHERLANDS', '#3E8C6A') + pin(1060, 420, 'INDONESIA', '#D8327A');
    // Jake, big and amazed, pointing at the houses
    g += burst(1080, 380, 230, '#FFD93D');
    g += R.draw('jake', { x: 1080, y: 790, scale: 1.0, facing: 1, pose: M.cheer(0.25), expr: 'surprised', outfit: 'jake_explorer', t: 0 });
    g += TX(470, 120, 104, 'WHY SO', '#FFFFFF') + TX(470, 232, 112, 'DIFFERENT?!', '#FFD93D');
  } else {
    g += bgStreet();
    g += `<rect width="1080" height="1920" fill="url(#vig)"/>`;
    g += burst(540, 1080, 420, '#FFD93D');
    g += R.draw('emma', { x: 170, y: 1560, scale: .85, pose: M.cheer(0.2), expr: 'laugh', outfit: 'emma_casual', t: 0 })
      + R.draw('kwame', { x: 935, y: 1560, scale: .85, pose: M.cheer(0.5), expr: 'laugh', outfit: 'kwame_casual', t: 0 })
      + R.draw('budi', { x: 720, y: 1580, scale: .85, pose: M.waveFront(0.3), expr: 'happy', outfit: 'budi_casual', t: 0 })
      + R.draw('jake', { x: 440, y: 1600, scale: 1.05, pose: M.cheer(0.25), expr: 'surprised', outfit: 'jake_explorer', t: 0 });
    g += TX(540, 300, 120, 'WHY IS EVERY', '#FFFFFF') + TX(540, 440, 120, 'HOUSE SO', '#FFFFFF') + TX(540, 600, 150, 'DIFFERENT?!', '#FFD93D');
    g += pin(200, 760, 'GREECE', '#2F6FC0') + pin(540, 720, 'JAPAN', '#C23B3B') + pin(880, 760, 'MALI', '#E8A030');
  }
  document.getElementById('root').innerHTML = g;
};
