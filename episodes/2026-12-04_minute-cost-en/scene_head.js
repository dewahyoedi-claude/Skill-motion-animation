/* One minute of life, cost by country — LifeToonDaily Short with Jake. TIMING is prepended by build.sh. */
const R = window.ToonRig, M = R.MOVES;
const W = 1080, H = 1920, FLOOR = 1512;
const OUT = '#2B2118';
const SEG = {}; TIMING.segs.forEach(s => (SEG[s.id] = s));
window.DURATION = TIMING.total;
const f = n => Math.round(n * 10) / 10;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const eOut = u => 1 - Math.pow(1 - clamp(u), 3);
const eIn = u => Math.pow(clamp(u), 3);
const eBack = u => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const FD = `font-family="'Lilita One', 'Baloo 2', sans-serif"`;   // display font
const FB = `font-family="'Baloo 2', sans-serif" font-weight="800"`; // body font
