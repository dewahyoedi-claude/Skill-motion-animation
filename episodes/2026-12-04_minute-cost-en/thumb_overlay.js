/* Custom thumbnail (1080x1920): appended after scene.js, overrides frame(). Render with --preview 0 */
window.frame = function () {
  const t = 2.3;
  let g = `<rect width="${W}" height="${H}" fill="#3C3F8F"/><rect width="${W}" height="${H}" fill="url(#vign)"/>`;
  g += `<g transform="translate(540,900)" opacity=".13">`;
  for (let k = 0; k < 16; k++) { const a1 = k * 22.5 * Math.PI / 180, a2 = (k * 22.5 + 9) * Math.PI / 180; g += `<path d="M0,0 L${f(Math.cos(a1) * 1700)},${f(Math.sin(a1) * 1700)} L${f(Math.cos(a2) * 1700)},${f(Math.sin(a2) * 1700)} Z" fill="#fff"/>`; }
  g += `</g>`;
  // headline
  g += `<path d="M0,0 H1080 V430 Q540,480 0,430 Z" fill="#2B2118" opacity=".9"/>`;
  g += `<g transform="translate(540,190) rotate(-3)">${outlined(0, 0, '1 MINUTE', 140, '#FFFFFF', 'text-anchor="middle"')}</g>`;
  g += `<g transform="translate(540,345) rotate(-3)">${outlined(0, 0, 'OF LIFE = $?', 128, '#FFE14D', 'text-anchor="middle"')}</g>`;
  // big clock with coins pouring out
  g += clock(540, 760, 250, 7.3);
  for (let k = 0; k < 16; k++) g += coin(540 + (rnd(k, 3) - 0.5) * 620, 1020 + rnd(k, 4) * 260, 30, rnd(k, 5) * 90);
  // cheapest vs most expensive
  const box = (x, y, id, name, val, col, rot) => `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-230" y="-150" width="460" height="300" rx="36" fill="#FFF8EC" stroke="${OUT}" stroke-width="9"/>
    ${flag(id, -205, -120, 150)}<text x="-40" y="-60" ${FD} font-size="${name.length > 6 ? 48 : 58}" fill="${OUT}">${name}</text>
    ${outlined(0, 100, val, 132, col, 'text-anchor="middle"')}</g>`;
  g += box(280, 1440, 'NPL', 'NEPAL', '0.84¢', '#2EC4F1', -5);
  g += box(800, 1440, 'CHE', 'SWISS', '7.57¢', '#FF3D7F', 5);
  g += `<g transform="translate(540,1440) rotate(-8)"><circle r="62" fill="#FFE14D" stroke="${OUT}" stroke-width="8"/><text y="24" text-anchor="middle" ${FD} font-size="66" fill="${OUT}">VS</text></g>`;
  g += `<g transform="translate(800,1260)">${crown(0, 0, 2, 0.6)}</g>`;
  g += `<g transform="translate(540,1700) rotate(-3)">${pill(-300, -50, 600, 100, '#FF3D3D', 'PER MINUTE!', 64)}</g>`;
  // Jake peeking, surprised
  g += R.draw('jake', { x: 140, y: 1180, scale: 0.62, facing: 1, pose: M.idleFront(0), expr: 'surprised', outfit: 'jake_explorer', blink: false, t });
  document.getElementById('root').innerHTML = g;
};
