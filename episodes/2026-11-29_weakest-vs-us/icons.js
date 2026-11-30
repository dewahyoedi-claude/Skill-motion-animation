/* Stat avatars (code-drawn): ICON[field](x, y, size) -> SVG centred at (x,y). 0 credits. */
(function () {
  const O = '#0A0F1E';
  const g = (x, y, s, body) => `<g transform="translate(${x},${y}) scale(${(s / 100).toFixed(3)})">${body}</g>`;
  window.ICON = {
    active: (x, y, s) => g(x, y, s, `<circle r="50" fill="#4E6B3A" stroke="${O}" stroke-width="5"/>
      <path d="M-22,-16 Q-24,-42 0,-44 Q24,-42 22,-16 Z" fill="#6E8A4A" stroke="${O}" stroke-width="4"/><path d="M-28,-16 H28" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
      <circle cy="-4" r="15" fill="#F2C7A4" stroke="${O}" stroke-width="4"/><circle cx="-5" cy="-6" r="2.5" fill="${O}"/><circle cx="5" cy="-6" r="2.5" fill="${O}"/>
      <path d="M-26,40 Q-26,14 0,12 Q26,14 26,40 Z" fill="#6E8A4A" stroke="${O}" stroke-width="4"/><path d="M14,12 L30,-28" stroke="#3A2A1A" stroke-width="6"/>`),
    aircraft: (x, y, s) => g(x, y, s, `<circle r="50" fill="#2F6FB0" stroke="${O}" stroke-width="5"/>
      <path d="M-40,0 Q-36,-6 30,-6 Q42,-4 44,0 Q42,4 30,6 Q-36,6 -40,0 Z" fill="#E6ECF2" stroke="${O}" stroke-width="3"/>
      <path d="M-4,-5 L-18,-34 L-8,-34 L14,-5 Z M-4,5 L-18,34 L-8,34 L14,5 Z" fill="#C8D2DE" stroke="${O}" stroke-width="3"/><path d="M-36,-3 L-44,-18 L-36,-18 L-28,-4 Z" fill="#C8D2DE" stroke="${O}" stroke-width="3"/>
      ${[-20, -12, -4, 4, 12].map(xx => `<circle cx="${xx}" cy="-1" r="1.8" fill="#2F6FB0"/>`).join('')}`),
    fighters: (x, y, s) => g(x, y, s, `<circle r="50" fill="#5A6578" stroke="${O}" stroke-width="5"/>
      <path d="M0,-42 Q7,-26 7,-6 L36,14 L36,22 L7,16 L6,30 L16,38 L16,42 L0,38 L-16,42 L-16,38 L-6,30 L-7,16 L-36,22 L-36,14 L-7,-6 Q-7,-26 0,-42 Z" fill="#B8C2D0" stroke="${O}" stroke-width="3.5"/>
      <path d="M0,-34 Q4,-24 4,-14 Q0,-10 -4,-14 Q-4,-24 0,-34 Z" fill="#7FD4FF"/>`),
    tanks: (x, y, s) => g(x, y, s, `<circle r="50" fill="#7A6A3A" stroke="${O}" stroke-width="5"/>
      <rect x="-38" y="6" width="76" height="22" rx="11" fill="#3A3A2A" stroke="${O}" stroke-width="3.5"/>${[-26, -13, 0, 13, 26].map(xx => `<circle cx="${xx}" cy="17" r="6" fill="#8A8A6A" stroke="${O}" stroke-width="2"/>`).join('')}
      <path d="M-34,6 L-30,-6 H30 L34,6 Z" fill="#6E7A3A" stroke="${O}" stroke-width="3.5"/><path d="M-16,-6 Q-14,-22 4,-22 Q16,-22 18,-6 Z" fill="#7E8A46" stroke="${O}" stroke-width="3.5"/><path d="M14,-15 H46" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M14,-15 H45" stroke="#6E7A3A" stroke-width="4" stroke-linecap="round"/>`),
    naval: (x, y, s) => g(x, y, s, `<circle r="50" fill="#1F5F8A" stroke="${O}" stroke-width="5"/>
      <path d="M-44,8 H44 L32,26 H-34 Z" fill="#8A96A6" stroke="${O}" stroke-width="3.5"/><path d="M-18,8 V-6 H14 V8 M-6,-6 V-24 H6 V-6 M0,-24 V-36" fill="#A8B4C4" stroke="${O}" stroke-width="3.5"/><path d="M14,0 H34" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-48,32 q8,-6 16,0 t16,0 t16,0 t16,0 t16,0 t16,0" fill="none" stroke="#9FD3F5" stroke-width="4"/>`),
    submarines: (x, y, s) => g(x, y, s, `<circle r="50" fill="#123A5A" stroke="${O}" stroke-width="5"/>
      <path d="M-42,6 Q-42,-8 -24,-8 H30 Q44,-8 44,6 Q44,18 30,18 H-24 Q-42,18 -42,6 Z" fill="#3A4A5A" stroke="${O}" stroke-width="3.5"/><path d="M-6,-8 V-22 H12 V-8 Z" fill="#4A5A6A" stroke="${O}" stroke-width="3.5"/><path d="M4,-22 V-34 H12" fill="none" stroke="${O}" stroke-width="3.5"/>
      <path d="M-42,6 L-52,-4 V16 Z" fill="#3A4A5A" stroke="${O}" stroke-width="3"/>${[-16, 0, 16].map(xx => `<circle cx="${xx}" cy="4" r="3.5" fill="#FFE08A"/>`).join('')}<circle cx="34" cy="-30" r="4" fill="#9FD3F5" opacity=".8"/><circle cx="40" cy="-40" r="3" fill="#9FD3F5" opacity=".6"/>`),
    budget_usd: (x, y, s) => g(x, y, s, `<circle r="50" fill="#2E8A4A" stroke="${O}" stroke-width="5"/>
      <path d="M-10,-30 L-16,-40 H16 L10,-30 Z" fill="#C8A060" stroke="${O}" stroke-width="3.5"/><path d="M-12,-30 Q-40,-6 -32,22 Q-24,40 0,40 Q24,40 32,22 Q40,-6 12,-30 Z" fill="#E0B870" stroke="${O}" stroke-width="3.5"/>
      <text x="0" y="22" text-anchor="middle" font-family="'Baloo 2', cursive" font-size="40" fill="#2E6A2E">$</text>`)
  };
})();
