/* Shared helpers for The Last Expedition – 1756 (all scenes). */
window.SCENES = [];
window.LIB = (function () {
  const R = window.ToonRig, W = 1080, H = 1920, CX = 540, CY = 960, OUT = '#2B2118';
  const f = n => Math.round(n * 10) / 10;
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
  const layer = (p, c, inner, extra = '') => `<g transform="translate(${CX},${CY}) scale(${f(c.z * 1000) / 1000}) ${c.rot ? `rotate(${f(c.rot)})` : ''} translate(${f(-c.x * p)},${f(-c.y * p)})" ${extra}>${inner}</g>`;
  const leafP = (L, Wd) => `M0,0 C${Wd},${-L * 0.2} ${Wd * 0.85},${-L * 0.8} 0,${-L} C${-Wd * 0.85},${-L * 0.8} ${-Wd},${-L * 0.2} 0,0 Z`;
  // ---- voice: is Jake talking at absolute time T? returns 'talkA' | 'talkO' | null
  function jakeMouth(T) {
    for (const v of window.VO) { if (v.who !== 'jake') continue; const lt = T - v.t; if (lt < 0 || lt > v.dur) continue;
      const e = v.env[Math.min(v.env.length - 1, Math.floor(lt * 24))] || 0; if (e > 0.07) return 'talkA'; if (e > 0.025) return 'talkO'; return 'closed'; }
    return null;
  }
  // merge a mouth into an expression (keeps brows/eyes of the acting expression)
  function speak(T, expr) {
    const m = jakeMouth(T); if (!m) return expr;
    const base = typeof expr === 'object' ? expr : (R.EXPR[expr] || R.EXPR.neutral);
    return { ...base, mouth: m === 'closed' ? 'flat' : m };
  }
  // ---- subtitles: narrator at the top (serif, white), Jake lower (yellow), both inside the Shorts safe zone
  function subtitles(T) {
    let g = '';
    for (const v of window.VO) {
      const lt = T - v.t; if (lt < -0.05 || lt > v.dur + 0.15) continue;
      const u = Math.min(Math.max(0, Math.min(1, (lt + 0.05) / 0.2)), Math.max(0, Math.min(1, (v.dur + 0.15 - lt) / 0.2)));
      const words = v.text.split(' '), lines = []; let cur = '';
      for (const w of words) { if ((cur + ' ' + w).trim().length > (v.who === 'jake' ? 24 : 30)) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
      if (cur.trim()) lines.push(cur.trim());
      const jake = v.who === 'jake', size = jake ? 58 : 50, y0 = jake ? 1420 : 250, lh = size * 1.22;
      g += `<g opacity="${f(u * 100) / 100}">`;
      lines.forEach((ln, i) => { g += `<text x="540" y="${f(y0 + i * lh)}" text-anchor="middle" font-family="${jake ? 'DejaVu Sans, Arial' : 'DejaVu Serif, Georgia, serif'}" font-weight="700" ${jake ? 'font-style="italic"' : ''} font-size="${size}" fill="${jake ? '#FFE27A' : '#FFF6E0'}" stroke="#140C06" stroke-width="${jake ? 12 : 10}" stroke-linejoin="round" paint-order="stroke">${jake && i === 0 ? '“' : ''}${ln}${jake && i === lines.length - 1 ? '”' : ''}</text>`; });
      g += '</g>';
    }
    return g;
  }
  const vignette = (op = 0.42, col = '#1A1208') => `<rect width="${W}" height="${H}" fill="url(#vig)" opacity="${op}"/>`;
  function rain(t, amt) { if (amt <= 0) return ''; let g = `<g stroke="#C8D6E6" stroke-width="3" opacity="${f(amt * 70) / 100}" stroke-linecap="round">`;
    for (let i = 0; i < Math.round(130 * amt); i++) { const x = ((rnd(i, 30) * 1500 + t * 500) % 1500) - 200, y = ((rnd(i, 31) * 2100 + t * 2100) % 2100) - 100; g += `<path d="M${f(x)},${f(y)} l-30,64"/>`; }
    return g + '</g>'; }
  function lightning(t, times) { let g = '';
    for (const lt of times) { const d = t - lt; if (d < 0 || d > 0.45) continue; const a = d < 0.08 ? 1 : d < 0.15 ? 0.3 : d < 0.22 ? 0.8 : Math.max(0, 1 - d / 0.45);
      const x0 = 150 + rnd(Math.round(lt * 10), 1) * 780; let p = `M${f(x0)},0`, x = x0, y = 0; for (let k = 0; k < 7; k++) { x += (rnd(k, lt) - 0.5) * 140; y += 110; p += ` L${f(x)},${f(y)}`; }
      g += `<rect width="${W}" height="${H}" fill="#EEF4FF" opacity="${f(a * 0.5 * 100) / 100}"/><path d="${p}" stroke="#FFFFFF" stroke-width="10" fill="none" opacity="${f(a * 100) / 100}" stroke-linejoin="round"/>`; }
    return g; }
  function dust(t, amt, col = '#D9C9A0') { if (amt <= 0) return ''; let g = ''; for (let i = 0; i < 40; i++) { const x = (rnd(i, 50) * 1100 + 20 * Math.sin(t + i)), y = ((rnd(i, 51) * 1900 + t * (30 + rnd(i, 52) * 50)) % 1900);
    g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + rnd(i, 53) * 3)}" fill="${col}" opacity="${f(amt * (0.3 + 0.4 * Math.abs(Math.sin(t + i))) * 100) / 100}"/>`; } return g; }
  return { R, W, H, CX, CY, OUT, f, rnd, layer, leafP, jakeMouth, speak, subtitles, vignette, rain, lightning, dust,
    lerp: R.lerp, ease: R.ease, clamp: R.clamp, OUTFIT: 'jake_1756' };
})();
