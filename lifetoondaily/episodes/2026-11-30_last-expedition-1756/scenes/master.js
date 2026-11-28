/* Master timeline: dispatches to each scene and overlays subtitles. 60 s @ 24 fps. */
window.DURATION = 60;
window.EXTRA_DEFS = `<radialGradient id="vig" cx=".5" cy=".5" r=".78"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140C06" stop-opacity=".5"/></radialGradient>` + window.SCENES.map(s => s.defs || '').join('');
window.frame = function (t) {
  const S = window.SCENES.slice().sort((a, b) => a.t0 - b.t0);
  let s = S[0]; for (const x of S) if (t >= x.t0) s = x;
  let g = s.frame(Math.min(t - s.t0, s.dur - 1e-3));
  g += window.LIB.subtitles(t);
  document.getElementById('root').innerHTML = g;
};
