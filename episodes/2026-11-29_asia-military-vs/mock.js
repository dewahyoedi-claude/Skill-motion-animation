window.DURATION = 4;
window.EXTRA_DEFS = window.VS_DEFS;
window.frame = function (t) {
  const s = Math.floor(t), fi = 7;   // fight 8: South Korea vs Japan
  let g = '';
  if (s === 0) g = window.vsScreen(fi, t) + window.desk(t, 'jake', 'surprised') + window.bubble('jake', "Fight eight! South Korea defends the belt against Japan!");
  if (s === 1) g = window.statDuel(fi, t) + window.desk(t, 'emma', 'curious') + window.bubble('emma', "Japan has the bigger budget... but look at those tanks!");
  if (s === 2) g = window.whyCard(fi, t) + window.desk(t, 'kwame', 'happy') + window.bubble('kwame', "More tanks, more troops, more ships. South Korea wins, but it's close!");
  if (s === 3) g = window.whyCard(12, t) + window.desk(t, 'budi', 'surprised') + window.bubble('budi', "The final! China takes it with sixty-one submarines!");
  document.getElementById('root').innerHTML = g;
};
