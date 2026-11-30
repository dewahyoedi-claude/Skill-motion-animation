/* Weakest vs USA: extra flags + screens (VS, stat duel with avatars, budget clock, clock leaderboard). Uses vs_lib.js + icons.js. 0 credits. */
(function () {
  const O = '#0A0F1E', f1 = n => Math.round(n * 10) / 10;
  const T = (x, y, s, t, fill, o = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="${s}" fill="${fill}" stroke="${O}" stroke-width="${s * .16}" paint-order="stroke" stroke-linejoin="round" ${o}>${t}</text>`;
  const star = (cx, cy, r, fill, rot = -Math.PI / 2) => { let p = ''; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .4 : r; p += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`; } return `<path d="${p}Z" fill="${fill}"/>`; };
  const FL = {
    USA: `<rect width="60" height="40" fill="#B22234"/>${[1, 3, 5, 7, 9, 11].map(i => `<rect y="${(i * 40 / 13).toFixed(2)}" width="60" height="${(40 / 13).toFixed(2)}" fill="#fff"/>`).join('')}<rect width="26" height="21.5" fill="#3C3B6E"/>${Array.from({ length: 20 }, (_, i) => `<circle cx="${2.5 + (i % 5) * 5.2}" cy="${2.8 + Math.floor(i / 5) * 5.2}" r="1.1" fill="#fff"/>`).join('')}`,
    LBR: `<rect width="60" height="40" fill="#BF0A30"/>${[1, 3, 5, 7, 9].map(i => `<rect y="${(i * 40 / 11).toFixed(2)}" width="60" height="${(40 / 11).toFixed(2)}" fill="#fff"/>`).join('')}<rect width="18.2" height="18.2" fill="#002868"/>${star(9.1, 9.6, 6, '#fff')}`,
    BTN: `<path d="M0,0 H60 L0,40 Z" fill="#FFD520"/><path d="M60,0 V40 H0 Z" fill="#FF4E12"/><path d="M14,30 q8,-10 16,-8 q8,2 14,-10 q4,-6 8,-2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="48" cy="12" r="2.5" fill="#fff"/>`,
    BLZ: `<rect width="60" height="40" fill="#003F87"/><rect width="60" height="4" fill="#CE1126"/><rect y="36" width="60" height="4" fill="#CE1126"/><circle cx="30" cy="20" r="12" fill="#fff"/><circle cx="30" cy="20" r="9" fill="none" stroke="#3E8A2E" stroke-width="2"/><rect x="26" y="16" width="8" height="8" fill="#5A8ABF"/>`,
    SUR: `<rect width="60" height="40" fill="#377E3F"/><rect y="8" width="60" height="24" fill="#fff"/><rect y="11" width="60" height="18" fill="#B40A2D"/>${star(30, 20, 7, '#ECC81D')}`,
    MDA: `<rect width="20" height="40" fill="#0046AE"/><rect x="20" width="20" height="40" fill="#FFD200"/><rect x="40" width="20" height="40" fill="#CC092F"/><path d="M26,14 h8 v8 q-4,6 -8,0 Z" fill="#8A5A2A"/><path d="M28,16 h4 v5 h-4 Z" fill="#CC092F"/>`,
    BEN: `<rect width="24" height="40" fill="#008751"/><rect x="24" width="36" height="20" fill="#FCD116"/><rect x="24" y="20" width="36" height="20" fill="#E8112D"/>`,
    CAF: `<rect width="60" height="10" fill="#003082"/><rect y="10" width="60" height="10" fill="#fff"/><rect y="20" width="60" height="10" fill="#289728"/><rect y="30" width="60" height="10" fill="#FFCE00"/><rect x="25" width="10" height="40" fill="#D21034"/>${star(8, 5, 4, '#FFCE00')}`,
    SLE: `<rect width="60" height="14" fill="#1EB53A"/><rect y="13" width="60" height="14" fill="#fff"/><rect y="26" width="60" height="14" fill="#0072C6"/>`,
    SOM: `<rect width="60" height="40" fill="#4189DD"/>${star(30, 20, 11, '#fff')}`,
    XKX: `<rect width="60" height="40" fill="#244AA5"/><path d="M22,18 l6,-4 l8,1 l4,5 l-2,8 l-7,3 l-7,-3 l-3,-6 Z" fill="#D0A650"/>${[16, 21.6, 27.2, 32.8, 38.4, 44].map((x, i) => star(x, 9 - Math.sin(i / 5 * Math.PI) * 2.5, 2.4, '#fff')).join('')}`
  };
  window.WEAK_DEFS = Object.entries(FL).map(([k, v]) => `<symbol id="f_${k}" viewBox="0 0 60 40" preserveAspectRatio="none">${v}</symbol>`).join('');
  const C = () => window.WK.countries, NM = c => C()[c].name;
  const fmt = (f, v) => v === null || v === undefined ? '—' : f === 'budget_usd' ? (v >= 1e11 ? `$${(v / 1e9).toFixed(0)}B` : v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : `$${Math.round(v / 1e6)}M`) : v.toLocaleString('en-US');
  const clockTxt = s => s < 3600 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s` : `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')} min`;
  window.wkVs = function (c, n, t, p = 1) {
    let g = window.bigFlag('USA', -60, -40, 1200, 860, t) + window.bigFlag(c, -60, 780, 1200, 860, t, 2);
    g += `<rect width="1080" height="1920" fill="url(#dimTop)"/><path d="M0,790 L1080,730 L1080,880 L0,940 Z" fill="${O}"/>`;
    const bad = (x, y, txt, col) => `<g transform="translate(${x},${y})"><rect x="-190" y="-36" width="380" height="72" rx="20" fill="${col}" stroke="#fff" stroke-width="4"/>${T(0, 16, 38, txt, '#fff', 'stroke-width="0"')}</g>`;
    g += T(540, 150, 52, `MATCH ${n} OF 10`, '#FFD93D');
    g += T(540, 430, 130, 'USA', '#fff') + bad(540, 520, `GFP #1 · STRONGEST`, '#1F5FD0');
    g += T(540, 1150, NM(c).length > 12 ? 92 : 120, NM(c).toUpperCase(), '#fff') + bad(540, 1240, `GFP #${C()[c].rank} of 145`, '#C23B3B');
    g += `<g transform="translate(540,835) rotate(-8) scale(${(.6 + .4 * p).toFixed(3)})"><circle r="140" fill="#FFD93D" stroke="${O}" stroke-width="12" filter="url(#neon)"/>${T(0, 50, 140, 'VS', '#E8324A', 'stroke-width="18"')}</g>`;
    return g;
  };
  window.wkDuel = function (c, t, p = 1) {
    const U = C().USA, X = C()[c];
    let g = window.bigFlag('USA', -60, -40, 600, 2000, t) + window.bigFlag(c, 540, -40, 600, 2000, t, 2) + `<rect width="1080" height="1920" fill="#000" opacity=".58"/>`;
    g += T(540, 140, 50, 'STAT DUEL', '#FFD93D') + T(270, 240, 54, 'USA', '#fff') + T(810, 240, NM(c).length > 12 ? 40 : 54, NM(c), '#fff');
    const rows = [['active', 'Active troops'], ['aircraft', 'Aircraft'], ['fighters', 'Fighter jets'], ['tanks', 'Tanks'], ['naval', 'Naval vessels'], ['budget_usd', 'Defence budget']];
    rows.forEach(([f, lab], i) => {
      const y = 350 + i * 170, va = U[f] || 0, vb = X[f] || 0, k = Math.min(1, Math.max(0, p * 6 - i));
      const sc = v => v <= 0 ? 0 : 270 * Math.log10(1 + v) / Math.log10(1 + Math.max(va, vb)); // log bars so small numbers still show
      const wa = sc(va) * k, wb = sc(vb) * k;
      g += window.ICON[f](540, y + 42, 74) + T(540, y - 4, 30, lab, '#CFD8F0', 'stroke-width="0"');
      g += `<rect x="${f1(495 - wa)}" y="${y + 20}" width="${f1(wa)}" height="44" rx="12" fill="#FFD93D"/>`;
      if (vb > 0) g += `<rect x="585" y="${y + 20}" width="${f1(wb)}" height="44" rx="12" fill="#8892B0"/>`;
      g += `<text x="${f1(480 - wa)}" y="${y + 56}" text-anchor="end" font-family="'Baloo 2', cursive" font-size="30" fill="#fff">${fmt(f, va)}</text>`;
      g += vb > 0 ? `<text x="${f1(600 + wb)}" y="${y + 56}" font-family="'Baloo 2', cursive" font-size="30" fill="#fff">${fmt(f, X[f])}</text>` : `<text x="600" y="${y + 60}" font-family="'Baloo 2', cursive" font-size="44" fill="#FF6B5A">${X[f] === null ? 'none listed' : 'ZERO'}</text>`;
    });
    g += T(540, 1365, 28, 'Bars use a log scale so small numbers stay visible · Global Firepower 2026', '#CFD8F0', 'stroke-width="0"');
    return g;
  };
  window.wkClock = function (c, t, p = 1) {
    const X = C()[c], S = Math.round(X.clock_s * Math.min(1, p));
    let g = window.bigFlag(c, -80, -60, 1240, 2040, t) + `<rect width="1080" height="1920" fill="#000" opacity=".5"/>`;
    g += `<rect x="60" y="200" width="960" height="1180" rx="44" fill="#FFF8EA" stroke="${O}" stroke-width="8"/><rect x="60" y="200" width="960" height="150" rx="44" fill="#1F5FD0"/><rect x="60" y="300" width="960" height="50" fill="#1F5FD0"/>`;
    g += T(540, 295, 58, '⏱️ US BUDGET CLOCK', '#fff');
    g += `<text x="540" y="430" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="40" fill="${O}">The USA spends ${NM(c)}'s</text><text x="540" y="482" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="40" fill="${O}">whole yearly military budget (${fmt('budget_usd', X.budget_usd)}) in…</text>`;
    // stopwatch
    const cx = 540, cy = 820, R = 230, a = (S % 60) / 60 * Math.PI * 2;
    g += `<rect x="${cx - 30}" y="${cy - R - 70}" width="60" height="50" rx="10" fill="#C8C2B6" stroke="${O}" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${R + 18}" fill="#E8324A" stroke="${O}" stroke-width="8"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${O}" stroke-width="6"/>`;
    for (let i = 0; i < 60; i++) { const aa = i / 60 * Math.PI * 2, L = i % 5 ? 14 : 30; g += `<path d="M${f1(cx + Math.sin(aa) * (R - 10))},${f1(cy - Math.cos(aa) * (R - 10))} L${f1(cx + Math.sin(aa) * (R - 10 - L))},${f1(cy - Math.cos(aa) * (R - 10 - L))}" stroke="${O}" stroke-width="${i % 5 ? 3 : 6}"/>`; }
    g += `<path d="M${cx},${cy} L${f1(cx + Math.sin(a) * (R - 40))},${f1(cy - Math.cos(a) * (R - 40))}" stroke="#E8324A" stroke-width="12" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="20" fill="${O}"/>`;
    g += T(cx, cy + R + 140, 104, clockTxt(S), p >= 1 ? '#E8324A' : O, 'stroke-width="0"');
    g += window.ICON.budget_usd(170, 1260, 110) + `<text x="250" y="1250" font-family="'Baloo 2', cursive" font-size="34" fill="${O}">USA: $831.5B a year</text><text x="250" y="1295" font-family="'Baloo 2', cursive" font-size="34" fill="#1E6A3A">≈ $26,400 every second</text>`;
    g += `<text x="540" y="1350" text-anchor="middle" font-family="'Patrick Hand', cursive" font-size="28" fill="#666">Global Firepower 2026 defence budgets</text>`;
    return g;
  };
  window.wkBoard = function (t, p = 1) {
    const ord = window.WK.order;
    let g = window.bigFlag('USA', -80, -60, 1240, 2040, t) + `<rect width="1080" height="1920" fill="#000" opacity=".62"/>`;
    g += T(540, 140, 54, '⏱️ BUDGET CLOCK RESULTS', '#FFD93D') + T(540, 205, 34, "Time for the USA to spend each country's yearly military budget", '#fff', 'stroke-width="0"');
    ord.forEach((c, i) => {
      const k = Math.min(1, Math.max(0, p * 10 - i * .8)), y = 245 + i * 112, x = 50 + (1 - k) * 1100, X = C()[c];
      g += `<g transform="translate(${f1(x)},${y})"><rect width="980" height="100" rx="26" fill="${i === ord.length - 1 ? 'url(#gold)' : '#FFF8EA'}" stroke="${O}" stroke-width="5"/><use href="#f_${c}" x="24" y="18" width="108" height="72"/><rect x="24" y="18" width="108" height="72" fill="none" stroke="${O}" stroke-width="3"/>`;
      g += `<text x="150" y="68" font-family="'Baloo 2', cursive" font-size="${X.name.length > 14 ? 36 : 42}" fill="${O}">${X.name}</text><text x="955" y="70" text-anchor="end" font-family="'Baloo 2', cursive" font-size="44" fill="#E8324A">${clockTxt(X.clock_s)}</text></g>`;
    });
    return g;
  };
})();
