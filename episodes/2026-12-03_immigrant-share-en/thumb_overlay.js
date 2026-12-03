/* Custom thumbnail (1080x1920): appended after scene.js, overrides frame(). Render with --preview 0 */
window.frame = function () {
  const t = 1.3;
  let g = background(t, 0.95) + confetti(2.2, 0, 60);
  // headline
  g += `<g transform="translate(540,250) rotate(-4)">${outlined(0, 0, 'WHERE LOCALS', 118, '#FFFFFF', 'text-anchor="middle"')}</g>`;
  g += `<g transform="translate(540,385) rotate(-4)">${outlined(0, 0, 'ARE THE', 118, '#FFFFFF', 'text-anchor="middle"')}</g>`;
  g += `<g transform="translate(540,560) rotate(-4)">${outlined(0, 0, 'MINORITY?!', 170, '#FFE14D', 'text-anchor="middle"')}</g>`;
  // Qatar hero card
  g += `<g transform="translate(560,640) rotate(3)"><rect x="-20" y="0" width="520" height="560" rx="44" fill="#FFF8EC" stroke="${OUT}" stroke-width="9"/>
    ${flag('QAT', 50, 50, 380)}
    ${outlined(240, 420, '76.7%', 150, '#E8273C', 'text-anchor="middle"')}
    <text x="240" y="510" text-anchor="middle" ${FD} font-size="54" fill="${OUT}">are immigrants</text></g>`;
  g += crown(930, 690, 9).replace('rotate(14)', 'rotate(22) scale(1.25)');
  // Indonesia small card
  g += `<g transform="translate(70,760) rotate(-6)"><rect x="0" y="0" width="400" height="330" rx="36" fill="#FFF8EC" stroke="${OUT}" stroke-width="8"/>
    ${flag('IDN', 70, 36, 260)}
    ${outlined(200, 290, '0.16%', 96, '#2EA8E0', 'text-anchor="middle"')}</g>`;
  g += `<g transform="translate(500,1010)"><circle r="66" fill="#2B2118" stroke="#fff" stroke-width="8"/><text y="24" text-anchor="middle" ${FD} font-size="70" fill="#FFE14D">VS</text></g>`;
  // Jake, shocked
  const E = Object.assign({}, R.EXPR.surprised);
  g += R.draw('jake', { x: 300, y: 1830, scale: 1.25, pose: M.cheer(0.45), expr: E, outfit: 'jake_explorer', t });
  // arrow + sticker
  g += `<g transform="translate(790,1330) rotate(6)">${pill(-210, -60, 420, 120, '#FF3D7F', '13 COUNTRIES', 58)}</g>`;
  document.getElementById('root').innerHTML = g;
};
