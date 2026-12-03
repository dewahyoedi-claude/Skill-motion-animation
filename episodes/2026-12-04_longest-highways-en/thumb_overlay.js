/* Custom thumbnail (1080x1920): appended after scene.js, overrides frame(). Render with --preview 0 */
window.frame = function () {
  const t = 1.3;
  let g = `<rect width="${W}" height="${H}" fill="#3BA7E8"/>`;
  for (let i = 0; i < 22; i++) g += `<path d="M${f(rnd(i, 1) * W)},${f(rnd(i, 2) * H)} q20,-10 40,0 t40,0" stroke="#fff" stroke-width="5" fill="none" opacity=".35"/>`;
  // map of the Americas with the full road, shifted right
  g += `<g transform="translate(630,1150) scale(0.86) translate(-560,-860)">
    <path d="${dpath(NA)}Z" fill="#7CCB63" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/><path d="${dpath(SA)}Z" fill="#7CCB63" stroke="${OUT}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M150,300 Q300,250 520,240 L560,214 Q400,226 230,226 Z" fill="#fff" opacity=".85"/>
    <path d="${dpath(RN)}" stroke="${OUT}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="${dpath(RN)}" stroke="#E8273C" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="${dpath(RS)}" stroke="${OUT}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="${dpath(RS)}" stroke="#E8273C" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="300" cy="250" r="14" fill="#fff" stroke="${OUT}" stroke-width="5"/><circle cx="620" cy="1470" r="14" fill="#fff" stroke="${OUT}" stroke-width="5"/>
    <g transform="translate(618,945)"><circle r="44" fill="none" stroke="#FFE14D" stroke-width="9"/><path d="M-20,-20 L20,20 M20,-20 L-20,20" stroke="#FFE14D" stroke-width="10" stroke-linecap="round"/></g></g>`;
  // headline
  g += `<path d="M0,0 H1080 V470 Q540,520 0,470 Z" fill="#2B2118" opacity=".88"/>`;
  g += `<g transform="translate(540,200) rotate(-3)">${outlined(0, 0, 'ONE ROAD,', 120, '#FFFFFF', 'text-anchor="middle"')}</g>`;
  g += `<g transform="translate(540,370) rotate(-3)">${outlined(0, 0, '14 COUNTRIES', 136, '#FFE14D', 'text-anchor="middle"')}</g>`;
  g += `<g transform="translate(230,980) rotate(-6)"><rect x="-200" y="-70" width="400" height="140" rx="36" fill="#E8273C" stroke="${OUT}" stroke-width="8"/><text y="32" text-anchor="middle" ${FD} font-size="92" fill="#fff">30,000</text><text x="150" y="58" ${FD} font-size="40" fill="#fff"></text></g>`;
  g += `<g transform="translate(230,1090) rotate(-6)">${outlined(0, 0, 'KM!', 80, '#FFFFFF', 'text-anchor="middle"')}</g>`;
  // the gap callout
  g += `<g transform="translate(860,1080) rotate(8)">${pill(-170, -50, 340, 100, '#FFE14D', 'NO ROAD?!', 56, OUT)}</g>`;
  g += `<path d="M800,1140 Q760,1200 712,1214" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  // Jake driving
  g += jeep(300, 1560, 1.0, 1, 0.37, true);
  g += `<path d="M700,1222 l-16,-20 M712,1214 l-24,4" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`;
  document.getElementById('root').innerHTML = g;
};
