window.DURATION = 1;
window.EXTRA_DEFS = window.FOOD_DEFS + `<radialGradient id="bgL" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#3A2A5A"/><stop offset="1" stop-color="#120C1E"/></radialGradient>`;
window.frame = function () {
  const ids = ['pho', 'sushi', 'ramen', 'butter', 'birria', 'kulcha', 'pizza', 'arroz', 'lepinja', 'kontosouvli', 'sate', 'cag', 'tajarin', 'vori'];
  let g = `<rect width="1080" height="1920" fill="url(#bgL)"/>`;
  g += `<text x="540" y="120" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="64" fill="#FFD93D" stroke="#1A1210" stroke-width="12" paint-order="stroke">THE 14 FIGHTERS</text>`;
  ids.forEach((id, i) => {
    const c = i % 3, rw = Math.floor(i / 3), cx = 190 + c * 350, cy = 300 + rw * 330;
    const x = i === 12 ? 365 : i === 13 ? 715 : cx;
    g += `<circle cx="${x}" cy="${cy + 10}" r="150" fill="#ffffff" opacity=".06"/><g filter="url(#drop)">${window.FOOD[id](x, cy, 120)}</g>`;
    const [n, cty, fl] = window.FOOD_INFO[id];
    g += `<text x="${x}" y="${cy + 165}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${n.length > 14 ? 28 : 34}" fill="#fff" stroke="#1A1210" stroke-width="7" paint-order="stroke">${n}</text><text x="${x}" y="${cy + 200}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="26" fill="#BDB6D6">${fl} ${cty}</text>`;
  });
  document.getElementById('root').innerHTML = g;
};
