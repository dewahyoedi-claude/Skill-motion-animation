/* Custom thumbnail (1080x1920): appended after scene.js, overrides frame(). Render with --preview 0 */
window.frame = function () {
  const t = 1.3;
  let g = `<rect width="${W}" height="${H}" fill="#57B8EC"/><rect width="${W}" height="${H}" fill="url(#vign)"/>`;
  g += `<g transform="translate(540,900) rotate(10)" opacity=".16">`;
  for (let k = 0; k < 16; k++) g += `<path d="M0,0 L${f(Math.cos(k * 22.5 * Math.PI / 180) * 1700)},${f(Math.sin(k * 22.5 * Math.PI / 180) * 1700)} L${f(Math.cos((k * 22.5 + 9) * Math.PI / 180) * 1700)},${f(Math.sin((k * 22.5 + 9) * Math.PI / 180) * 1700)} Z" fill="#fff"/>`;
  g += `</g>`;
  for (let i = 0; i < 6; i++) g += cloud(rnd(i, 1) * 1100 - 100, 560 + rnd(i, 3) * 900, 0.8 + rnd(i, 4) * 0.8);
  // headline
  g += `<path d="M0,0 H1080 V470 Q540,520 0,470 Z" fill="#2B2118" opacity=".9"/>`;
  g += `<g transform="translate(540,205) rotate(-3)">${outlined(0, 0, 'WHO CAN BUILD', 112, '#FFFFFF', 'text-anchor="middle"')}</g>`;
  g += `<g transform="translate(540,375) rotate(-3)">${outlined(0, 0, 'A PLANE?', 150, '#FFE14D', 'text-anchor="middle"')}</g>`;
  // contrail + big jet climbing
  g += `<path d="M-40,880 Q300,820 520,700" stroke="#fff" stroke-width="26" fill="none" stroke-linecap="round" opacity=".7"/>`;
  g += aircraft('jet', 690, 640, 1.2, 0.4, '#FFFFFF', '#FF3D7F', -14);
  // level staircase with flags
  const x0 = 360, yb = 1560, sw = 170, sh = 120;
  const rows = [['IDN', 'IND', 'JPN'], ['RUS', 'CHN'], ['CAN', 'BRA'], ['USA', 'EUR']];
  LEVELS.forEach((L, k) => {
    const top = yb - (k + 1) * sh, x = x0 + k * sw;
    g += `<rect x="${x + 5}" y="${top}" width="${sw - 10}" height="${yb - top}" rx="16" fill="${L.col}" stroke="${OUT}" stroke-width="7"/>`;
    g += `<text x="${x + sw / 2}" y="${yb - 26}" text-anchor="middle" ${FD} font-size="64" fill="#fff" stroke="${OUT}" stroke-width="4" paint-order="stroke">${L.n}</text>`;
    rows[k].forEach((id, j) => g += flag(id, x + 6 + (j % 2) * 80 + (j === 2 ? 40 : 0), top - 62 - Math.floor(j / 2) * 66, 78, -6 + 12 * rnd(k * 3 + j, 2)));
  });
  g += crown(x0 + 3 * sw + 85, yb - 4 * sh - 170, 2, 0.75);
  g += `<g transform="translate(560,1700) rotate(-4)">${pill(-300, -52, 600, 104, '#FF3D3D', 'LEVEL 1 → 4', 64)}</g>`;
  // Jake, surprised and pointing up
  g += R.draw('jake', { x: 190, y: 1590, scale: 0.9, facing: 1, pose: M.point(0.3), expr: 'surprised', outfit: 'jake_explorer', blink: false, t });
  g += `<g transform="translate(220,1000) rotate(-8)">${pill(-150, -46, 300, 92, '#FFE14D', 'YOURS?', 58, OUT)}</g>`;
  document.getElementById('root').innerHTML = g;
};
