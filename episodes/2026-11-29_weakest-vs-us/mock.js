window.DURATION = 4;
window.EXTRA_DEFS = window.VS_DEFS + window.WEAK_DEFS;
window.BR = { names: {}, stats: {}, fights: [] }; window.DESK_TITLE = 'WEAKEST vs USA';
window.frame = function (t) {
  const s = Math.floor(t), c = 'LBR';
  let g = '';
  if (s === 0) g = window.wkVs(c, 1, t) + window.desk(t, 'jake', 'surprised') + window.bubble('jake', "Match one! The USA versus Liberia!");
  if (s === 1) g = window.wkDuel(c, t) + window.desk(t, 'emma', 'curious') + window.bubble('emma', "Liberia has zero tanks and zero fighter jets!");
  if (s === 2) g = window.wkClock(c, t) + window.desk(t, 'kwame', 'surprised') + window.bubble('kwame', "Thirteen minutes! That's Liberia's whole year!");
  if (s === 3) g = window.wkBoard(t) + window.desk(t, 'budi', 'happy') + window.bubble('budi', "Kosovo's budget takes the longest: over twelve hours!");
  document.getElementById('root').innerHTML = g;
};
