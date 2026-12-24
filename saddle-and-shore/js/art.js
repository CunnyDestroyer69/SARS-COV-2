// All artwork is drawn here as SVG strings.
const Art = (() => {
  const R = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
  const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const L = (d, s, w = 3, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  let uid = 0;
  const grad = (stops, v = 1) => { const id = 'g' + ++uid; return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`]; };

  // ---------- animals ----------
  const steer = (c = '#9a4a26', d = '#7a3519', w = '#f3dfc3') =>
    E(96, 146, 76, 7, 'rgba(60,20,8,.22)') +
    P('M58 92l-4 52h14l5-40z M132 96l4 48h13l-1-54z', d) +
    P('M30 66c-10 4-12 24-9 40 1 5 6 4 5-1-2-12-1-22 6-28z', d) + C(24, 108, 6, d) +
    P('M32 60c20-10 80-14 110-4 14 5 18 20 14 36-3 12-10 18-24 18H52c-16 0-24-10-26-24-1-12 0-22 6-26z', c) +
    P('M60 57c14-4 34-5 44-4 4 14-4 26-18 28-16 2-28-10-26-24z M120 92c8-8 22-8 30-2-2 12-9 20-20 20-8 0-14-10-10-18z', w) +
    P('M30 92c14 10 90 14 126-2-2 14-10 20-24 20H52c-14 0-21-8-22-18z', d, 'opacity=".55"') +
    P('M48 100l-2 46h14l6-44z M120 104l2 42h14l5-48z', c) + R(46, 140, 14, 7, '#2b1710', 'rx="2"') + R(122, 140, 14, 7, '#2b1710', 'rx="2"') +
    P('M140 58c4-14 18-20 32-16 12 3 18 14 20 28 1 9 4 13 2 18-3 6-14 7-20 2-6-6-10-8-18-8-10 0-18-12-16-24z', c) +
    P('M182 66c8 2 12 10 12 18 0 8-12 12-20 5-4-8 0-22 8-23z', w) + C(188, 82, 2.4, '#2b1710') + C(168, 62, 3.6, '#2b1710') + C(169, 61, 1.1, '#fff') +
    P('M146 54c-10-2-16 2-20 8 8 4 16 2 22-3z', d) +
    P('M154 44C140 44 122 36 112 14c-1-3 3-4 5-1 10 16 24 20 44 20z M168 41c12-2 28-8 38-26 2-3 6-2 5 2-6 20-20 32-40 34z', '#f7ecd7') + P('M112 14c-1-3 3-4 5-1l6 8-5 3z M206 15c2-3 6-2 5 2l-4 9-5-2z', '#5b3a22');

  const sheep = (w = '#fbf8ee', s = '#d9d5c3', f = '#33302b') =>
    E(82, 126, 58, 6, 'rgba(10,50,30,.2)') + R(48, 92, 9, 33, f, 'rx="3"') + R(66, 94, 9, 31, f, 'rx="3"') + R(98, 94, 9, 31, f, 'rx="3"') + R(114, 92, 9, 33, f, 'rx="3"') +
    P('M36 52c-4-14 10-22 20-18 6-12 24-13 31-4 8-9 25-6 29 4 13-2 21 9 17 20 10 6 9 22-1 26-1 13-16 18-26 12-7 9-23 9-30 1-9 7-24 4-28-7-13 1-21-12-15-22-7-4-6-10 3-12z', w) +
    P('M33 64c4 16 26 26 50 25 24 0 44-8 50-24 6 7 5 12-1 15-1 13-16 18-26 12-7 9-23 9-30 1-9 7-24 4-28-7-13 1-21-12-15-22z', s, 'opacity=".75"') +
    L('M56 52c5-6 12-4 13 2M84 46c5-6 13-4 13 3M70 72c5-5 12-3 12 3M100 68c5-5 11-3 12 3', s, 3) +
    P('M122 42c4-10 16-13 24-8 9 5 14 17 12 27-1 8-12 10-18 5-10-3-20-13-18-24z', f) + P('M124 40c-10-3-17 1-19 7 8 5 17 3 21-3z', f) + P('M121 40c0-10 12-15 20-9 3 6-2 10-8 9-4 5-10 5-12 0z', w) + C(145, 47, 3.4, '#fff') + C(146, 47.4, 1.8, '#111') + E(155, 61, 2, 1.5, '#8b827a');

  const dog = () => E(60, 84, 42, 5, 'rgba(10,50,30,.2)') + L('M20 48C8 44 4 34 8 24', '#23211f', 8) + C(8, 23, 5, '#fff') + P('M20 46c10-8 46-10 60-4 6 4 6 16 0 20-16 6-46 6-56 2-6-4-8-14-4-18z', '#23211f') + L('M30 60l-8 22M40 62l6 20M70 62l-6 20M78 58l10 22', '#23211f', 7) + C(22, 82, 4, '#fff') + C(88, 80, 4, '#fff') + P('M66 42c8-3 16 0 18 6 0 10-6 16-14 16-6-4-8-16-4-22z', '#fff') + P('M76 40c0-12 10-18 20-15 7 2 9 8 16 11 5 2 5 8 0 10-8 3-14 8-22 7-8-1-14-6-14-13z', '#23211f') + P('M96 36c6-1 9 0 16 1 5 2 4 8 0 9-7 2-11 4-16 3-4-4-4-10 0-13z', '#fff') + C(97, 33, 2.4, '#c98a2d') + C(113, 38, 2.6, '#111') + P('M80 28c-4-8-1-14 5-15 4 4 6 9 5 14z', '#23211f');

  const gull = () => E(60, 116, 26, 4, 'rgba(10,40,50,.25)') + L('M52 92v22M66 92v22M46 115h10M60 115h10', '#e08a1e', 4) + P('M20 72c4-20 30-32 52-28 14 2 22 12 20 26-2 16-18 26-38 26-14 0-28-10-34-24z', '#fdfdfb') + P('M8 78c14-22 40-30 58-24 4 12-6 26-22 28-14 2-26-2-36-4z', '#8fa3ab') + P('M8 78c8-6 14-8 20-8l-4 10c-6 0-12-1-16-2z', '#2b343a') + P('M68 48c0-18 12-26 24-24 10 2 15 10 13 20-3 14-14 26-26 26-8-2-12-12-11-22z', '#fdfdfb') + P('M103 34l20 6c2 3 0 6-4 6l-16-2z', '#e34b2e') + C(94, 36, 4.2, '#fff', 'stroke="#d43a22" stroke-width="1.6"') + C(95, 36, 1.9, '#111');

  const bottle = (c = '#3d7a5a') => E(30, 128, 20, 4, 'rgba(60,20,8,.25)') + P('M22 8h16v26c0 8 12 12 12 26v58c0 6-4 9-9 9H19c-5 0-9-3-9-9V60c0-14 12-18 12-26z', c) + P('M16 62c0-8 6-12 8-16v78h-4c-3 0-4-2-4-5z', '#fff', 'opacity=".28"') + R(20, 3, 20, 9, '#caa04a', 'rx="2"') + R(10, 74, 40, 30, '#f3e2bd') + R(10, 78, 40, 2, '#a8412a') + R(10, 98, 40, 2, '#a8412a');

  const fish = (c = '#e58a6a') => P('M10 40c20-28 70-34 100-6l24-18c4 14 4 34 0 48L110 46C80 74 30 68 10 40z', c) + P('M10 40c26 10 70 14 100 6C80 74 30 68 10 40z', '#fff', 'opacity=".45"') + C(34, 34, 5, '#fff') + C(33, 34, 2.4, '#111') + L('M50 24c6 10 6 22 0 32', '#b85f43', 2) + P('M66 14c12-8 26-6 32 4-10-2-22 0-32 4z', '#c96f50');

  // ---------- scenery props ----------
  const windmill = (x, y, s = 1, blade = '') => G(`translate(${x} ${y}) scale(${s})`, L('M-26 0L-5 -150M26 0L5 -150M-20 -44H20M-14 -88H14M-20 -44L14 -88M20 -44L-14 -88M-24 -8L20 -44M24 -8L-20 -44', '#5b2c1c', 4) + P('M4 -156l46-14v28z', '#a8412a') + `<g class="spin" style="transform-origin:0 -156px">${[...Array(12)].map((_, i) => `<path transform="rotate(${i * 30} 0 -156)" d="M-3 -160l-8 -38h22l-8 38z" fill="${i % 2 ? '#e9d9bd' : '#cdb48d'}"/>`).join('')}</g>` + C(0, -156, 5, '#5b2c1c'));
  const pear = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 40, 5, 'rgba(60,20,8,.25)') + [[0, -22, 18, 24, 0], [-22, -48, 15, 20, -24], [20, -52, 16, 21, 20], [-4, -66, 13, 18, -4], [34, -82, 11, 15, 24]].map(([a, b, c, d, r]) => `<g transform="rotate(${r} ${a} ${b})">${E(a, b, c, d, '#5f8a4e')}${P(`M${a} ${b - d}a${c} ${d} 0 0 1 0 ${2 * d}a${c * .5} ${d} 0 0 0 0 ${-2 * d}z`, '#466b3c')}</g>`).join('') + C(-26, -70, 5, '#d1365f') + C(24, -75, 5, '#d1365f') + C(38, -98, 5, '#e8648a'));
  const barn = (x, y, s = 1, c = '#a8412a', d = '#7d2b1c', roof = '#d8c7a6') => G(`translate(${x} ${y}) scale(${s})`, P('M0 0V-70L20 -100H70L90 -70V0z', c) + P('M90 0V-70L70 -100H150L172 -70V0z', d) + P('M-6 -68L18 -106H152L180 -68H172L148 -98H76L96 -68H88L70 -98H22L2 -68z', roof) + R(28, -46, 34, 46, '#4b1a10') + L('M28 -46L62 0M62 -46L28 0M28 -46H62V0H28z', '#f1dfbd', 3) + R(36, -80, 18, 16, '#4b1a10') + L('M36 -80h18v16h-18z', '#f1dfbd', 2.5) + [106, 128, 150].map(q => R(q, -50, 12, 20, '#4b1a10')).join(''));
  const fence = (x, y, w, s = 1, c = '#6d3a24') => G(`translate(${x} ${y}) scale(${s})`, [...Array(Math.ceil(w / 46) + 1)].map((_, i) => R(i * 46, -34, 7, 36, c, 'rx="2"')).join('') + L(`M0 -26H${w}M0 -14H${w}`, c, 4));
  const wire = (x, y, w) => G(`translate(${x} ${y})`, [...Array(Math.ceil(w / 60) + 1)].map((_, i) => R(i * 60, -34 + (i % 3), 5, 36, '#7c6a4c', 'rx="2"')).join('') + L(`M0 -28H${w}M0 -19H${w}M0 -10H${w}`, '#5e6b62', 1.4));
  const lighthouse = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 40, 6, 'rgba(10,50,50,.25)') + P('M-18 0L-11 -120H11L18 0z', '#fdfcf6') + P('M4 0L3 -120H11L18 0z', '#cfd9d4') + P('M-16.4 -28L-15 -52H15L16.4 -28z M-13.6 -76L-12.2 -100H12.2L13.6 -76z', '#d1362f') + P('M4 -28V-52H15L16.4 -28z M4 -76V-100H12.2L13.6 -76z', '#a32420') + R(-16, -126, 32, 7, '#21424a') + R(-9, -146, 18, 20, '#ffe9a0') + L('M-9 -146v20M0 -146v20M9 -146v20', '#21424a', 2) + P('M-13 -146L0 -162L13 -146z', '#d1362f') + R(-5, -16, 10, 16, '#21424a', 'rx="4"'));
  const pohut = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 70, 7, 'rgba(10,50,30,.25)') + L('M0 0C-4 -30 -26 -44 -40 -62M0 0C2 -34 4 -60 6 -82M0 0C8 -30 30 -40 46 -60', '#5d4a3b', 10) + P('M-86 -58c-10-20 8-40 28-38 6-22 40-30 58-16 18-14 48-4 52 16 22-2 36 20 26 36 2 16-18 24-32 16-14 12-38 10-46 0-14 10-36 8-44-2-16 8-40 4-42-12z', '#2f6b3a') + P('M-86 -58c10 12 34 12 48 4 14 8 40 8 52-2 16 8 44 6 60-8 2 16-14 24-28 16-14 12-38 10-46 0-14 10-36 8-44-2-16 8-40 4-42-8z', '#214f2c') + [[-66, -78], [-48, -92], [-30, -74], [-14, -104], [4, -88], [22, -110], [36, -86], [56, -92], [70, -72], [-6, -66], [50, -66], [-54, -62], [24, -70]].map(([a, b]) => C(a, b, 8, '#d1362f') + C(a - 2, b - 3, 3.4, '#f0665c')).join(''));
  const cabbage = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, L('M0 0C2 -30 -2 -60 0 -84M0 -56C10 -66 18 -76 22 -92', '#8a7456', 7) + [[0, -92], [24, -100]].map(([a, b]) => [...Array(11)].map((_, i) => `<path transform="rotate(${-100 + i * 20} ${a} ${b})" d="M${a - 3} ${b}l3 -32l3 32z" fill="${i % 2 ? '#4f8f3f' : '#3a7434'}"/>`).join('')).join(''));
  const tinny = (c = '#d9e2e4') => P('M8 30h100l-12 24H24z', c) + P('M16 42h86l-6 12H24z', '#93a6ab') + R(4, 26, 108, 6, '#f3f7f7', 'rx="3"') + R(-4, 14, 14, 26, '#27363b', 'rx="4"') + R(0, 38, 5, 18, '#27363b') + C(56, 8, 9, '#e7b48f') + P('M44 32c0-14 6-18 13-18s13 4 13 18z', '#f4c430') + P('M46 6c0-12 20-12 20 0l4 1v3H42V7z', '#1c7c86') + L('M66 22l28 -20', '#5d4a3b', 2.5);
  const cloud = (x, y, s, c = '#fff', o = .8) => G(`translate(${x} ${y}) scale(${s})`, P('M0 0c-14-1-18-18-4-22 2-16 24-20 32-8 10-8 26-2 26 10 14 0 16 19 2 20z', c, `opacity="${o}"`));
  const signpost = (x, y, a, b, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 26, 5, 'rgba(20,30,10,.25)') + R(-6, -150, 12, 150, '#6d4a2c', 'rx="3"') + R(0, -150, 6, 150, '#573a22') + P('M-92 -140H10V-108H-92l-14 -16z', '#a8412a') + P('M-10 -98H92l14 16l-14 16H-10z', '#1c7c86') + `<text x="-46" y="-118" text-anchor="middle" font-size="19" fill="#f7e8cc" font-family="Rye,serif">${a}</text><text x="42" y="-76" text-anchor="middle" font-size="17" fill="#f4f7ee" font-family="'Lilita One',sans-serif">${b}</text>`);
  const tent = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(60, 0, 110, 8, 'rgba(20,30,10,.22)') + P('M-40 0L30 -96L60 0z', '#ecd9ae') + P('M60 0L30 -96L140 -84L170 0z', '#cdb27c') + P('M-6 0L30 -96L36 0z', '#5c4a30') + L('M30 -96V-108M140 -84v-10M-40 0l-18 6M170 0l18 6', '#6d4a2c', 4));
  const fire = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(0, 2, 40, 7, 'rgba(20,20,10,.3)') + P('M-30 -2L28 -10l2 8L-28 6z M30 -2L-28 -10l-2 8L28 6z', '#6d4a2c') + `<g class="flick">${P('M0 -62c4 18 24 24 20 44-3 12-12 16-20 16s-18-4-20-16c-2-14 12-16 20-44z', '#e8622c')}${P('M2 -40c2 12 12 14 10 26-2 8-7 10-12 10s-10-3-11-10c-1-10 9-10 13-26z', '#f9c74f')}</g>` + [-34, -20, 20, 34].map(q => E(q, 4, 9, 6, '#8b8f86')).join(''));

  // ---------- big scenes ----------
  const svg = (w, h, s, cls = '', par = 'xMidYMax slice') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${par}" aria-hidden="true">${s}</svg>`;
  function texas(opt = {}) {
    const n = opt.night, [s, sd] = grad(n ? [[0, '#3a2a4a'], [.6, '#a34f4a'], [1, '#e8935a']] : [[0, '#ee8a4a'], [.45, '#f7b267'], [1, '#fbe0a9']]), [g, gd] = grad([[0, '#d88a48'], [1, '#b5622f']]);
    const w = 900, h = 640;
    return svg(w, h, `<defs>${sd}${gd}</defs>` + R(0, 0, w, h, `url(#${s})`) + C(560, 330, 92, '#fff3cf', 'opacity=".55"') + C(560, 330, 68, '#fffbe8') +
      cloud(120, 130, 1.8, '#fff1d6', .7) + cloud(640, 90, 1.3, '#fff1d6', .6) +
      P('M0 380V330h60l14-34h120l18 34h60v-20h40l10-40h90l14 40h44v70h190l10-46h110l16 46h204v260H0z', '#d98a63') +
      P('M0 420l40-8 20-76h150l26 78 90 8 30-50h84l24 48 236 4 26-94h118l30 92 126 6v200H0z', '#b9532f') + P('M150 336h60l26 78-52 2zM782 330h62l30 92-60 2zM416 372h24l24 48-34 2z', '#8f3b22') +
      P('M0 446c150-24 300-8 460-4s300-14 440 2v200H0z', `url(#${g})`) + barn(80, 470, .8) + windmill(300, 474, .92) + fence(-10, 512, 960, 1.05) +
      P('M0 520c200-20 420 14 900-10v140H0z', '#c9763a') + P('M0 566c240-22 520 20 900-8v90H0z', '#a85a2a') + pear(820, 590, 1.1) + pear(40, 606, .8) +
      (opt.herd === false ? '' : G('translate(470 440) scale(1)', steer()) + G('translate(700 420) scale(.62)', steer('#c98d56', '#a56d3b'))) + L('M560 600l6-20M570 602l2-24M580 600l-4-16M220 610l5-16M228 612l1-20M236 610l-4-14', '#7a3f1c', 2.5), 'scene');
  }
  function kiwi(opt = {}) {
    const [s, sd] = grad([[0, '#8fcfd6'], [.6, '#d6eee4'], [1, '#fff6dc']]), [e, ed] = grad([[0, '#2a98a0'], [1, '#0f5a68']]), [g, gd] = grad([[0, '#7bb64f'], [1, '#4b8f3e']]);
    const w = 900, h = 640;
    return svg(w, h, `<defs>${sd}${ed}${gd}</defs>` + R(0, 0, w, h, `url(#${s})`) + cloud(90, 120, 2.2, '#fff', .9) + cloud(560, 80, 1.6, '#fff', .85) + cloud(740, 190, 1.2, '#fff', .8) +
      P('M150 372C260 330 330 250 392 178l14-6 16 8c60 80 130 150 250 192z', '#7fa6b4') + P('M406 172l16 8c60 80 130 150 250 192H470c-30-70-46-130-64-200z', '#638b9b') + P('M340 240c20-22 38-44 52-62l14-6 16 8 46 56-18-8-14 14-16-18-16 22-18-20-16 22-12-14z', '#fff') + P('M406 172l16 8 46 56-18-8-14 14-16-18z', '#dbe8ea') +
      R(0, 356, w, 200, `url(#${e})`) + L('M40 392h70M180 410h50M640 388h80M760 410h60M560 424h40', '#bfe9e6', 3, 'opacity=".7"') + G('translate(620 372) scale(.7)', tinny()) +
      P('M0 356c60-40 160-46 230-14 50 22 84 34 134 52 40 15 70 44 96 90v60H0z', '#5b9a45') + P('M60 330c60-18 130-10 176 14 50 22 80 40 124 42-90 6-200-10-300-56z', '#437c39') + lighthouse(150, 334, .82) +
      P('M0 470c180-60 330-30 470-6 160 26 300-6 430-30v206H0z', '#efe0b4') + P('M0 470c180-60 330-30 470-6 160 26 300-6 430-30v10c-140 26-280 58-440 32C320 452 170 430 0 484z', '#fff', 'opacity=".75"') +
      P('M0 500c220-50 420-20 560 14 130 26 240 6 340-12v140H0z', `url(#${g})`) + P('M0 566c200-40 480 0 900-14v90H0z', '#3f7f38') + pohut(800, 540, 1.15) + cabbage(60, 556, 1.1) + wire(-10, 596, 940) +
      (opt.flock === false ? '' : G('translate(250 470) scale(.95)', sheep()) + G('translate(420 490) scale(.72)', sheep()) + G('translate(150 520) scale(.62)', sheep()) + G('translate(560 520) scale(.95)', dog())), 'scene');
  }
  function camp() {
    const [s, sd] = grad([[0, '#c7d6c2'], [.7, '#f1ead0'], [1, '#fbe6bf']]), w = 900, h = 640;
    return svg(w, h, `<defs>${sd}</defs>` + R(0, 0, w, h, `url(#${s})`) + C(680, 210, 60, '#fff8e0') + cloud(120, 130, 1.8, '#fff', .75) + cloud(480, 90, 1.2, '#fff', .7) +
      P('M0 330c80-60 160-50 240-10 90-70 190-60 270 10 90-60 220-50 390 0v310H0z', '#a9bb9c') + P('M0 400c140-60 300-40 420 0 160-60 320-40 480-10v250H0z', '#83a078') + P('M0 470c200-50 520-30 900 0v170H0z', '#6b8a5c') + P('M0 540c260-36 560-10 900-20v120H0z', '#57744c') + tent(150, 520, 1.25) + fire(470, 560, 1.15) + signpost(690, 570, 'TEXAS', 'AOTEAROA', 1.35) + L('M560 600l4-18M570 602l1-20M60 600l5-18M70 602l0-22', '#3e5636', 3), 'scene');
  }

  // ---------- people ----------
  const CAST = {
    hank: { sk: '#d99b72', sh: '#b9774f', hair: '#8c857c', st: 'grey', hat: 'cowboy', hc: '#e6d3ac', hb: '#7d2b1c', shirt: '#2f6d74', sd: '#235257', face: 'stache', brow: '#8c857c' },
    loretta: { sk: '#efbd98', sh: '#d3946b', hair: '#b5472c', st: 'big', shirt: '#e8a7a0', sd: '#c97f79', apron: '#fff7e6', lips: '#c8323f', brow: '#8a3a24', ear: '#1f8a86' },
    cody: { sk: '#c98a5e', sh: '#a66a41', hair: '#3b2417', st: 'short', hat: 'cap', hc: '#c9572f', hb: '#8f3b22', shirt: '#f2ead8', sd: '#d6cbb1', face: 'stubble', brow: '#3b2417' },
    walt: { sk: '#cf9067', sh: '#a96b46', hair: '#f1ece2', st: 'grey', hat: 'cowboy', hc: '#5b3a22', hb: '#caa04a', shirt: '#8f3b22', sd: '#6d2a17', face: 'beard', brow: '#f1ece2', lines: 1 },
    june: { sk: '#8a5a3c', sh: '#6b4229', hair: '#201612', st: 'bob', shirt: '#244e7a', sd: '#1a3a5c', blazer: 1, lips: '#a93a45', brow: '#201612', ear: '#caa04a' },
    murray: { sk: '#dda07c', sh: '#ba7a57', hair: '#b9b2a6', st: 'grey', hat: 'bucket', hc: '#6b7f4a', hb: '#53653a', shirt: '#a33129', sd: '#7c211b', check: 1, face: 'stubble', brow: '#a49c90', lines: 1 },
    jess: { sk: '#eab894', sh: '#cc9069', hair: '#4a2c1c', st: 'bun', shirt: '#1c7c86', sd: '#135a62', lips: '#b9484a', brow: '#4a2c1c', ear: '#d1362f', glasses: 1 },
    kev: { sk: '#d3936a', sh: '#b07149', hair: '#8a5a34', st: 'short', hat: 'beanie', hc: '#f4c430', hb: '#d9a412', shirt: '#24485a', sd: '#183340', face: 'beard', brow: '#8a5a34' },
    dan: { sk: '#a8704a', sh: '#855335', hair: '#241812', st: 'short', shirt: '#ef7d22', sd: '#c45f10', vest: 1, face: 'stubble', brow: '#241812' },
    tess: { sk: '#f0c4a2', sh: '#d59b74', hair: '#d9a441', st: 'long', shirt: '#33302b', sd: '#1f1d1a', apron: '#4b8f3e', lips: '#c65a58', brow: '#a5772a' }
  };
  function person(id, cls = '') {
    const p = CAST[id]; if (!p) return '';
    const hb = { big: P('M44 92C28 40 60 10 102 12c44-2 72 34 56 82 10 24-2 42-18 44H62c-18-4-28-22-18-46z', p.hair) + P('M130 20c30 14 38 46 28 74 10 24-2 42-18 44h-14z', '#000', 'opacity=".14"'), bob: P('M46 130C34 60 54 18 100 18s68 40 54 112l-20 6H66z', p.hair), long: P('M44 176C34 70 48 18 100 18s68 50 56 158l-24-20H66z', p.hair) + P('M134 28c22 24 28 80 22 148l-20-18z', '#000', 'opacity=".1"'), bun: C(100, 18, 20, p.hair) + P('M50 96C42 44 62 22 100 22s60 24 50 74z', p.hair) }[p.st] || '';
    const ht = { grey: P('M54 86c-4-24 2-40 12-46h68c12 8 16 24 12 46l-8-20H62z', p.hair), short: P('M52 80C46 40 66 24 100 24s56 16 48 56l-10-24c-20 6-50 6-74-2z', p.hair), big: P('M56 78C54 44 78 28 104 30c26 0 44 20 42 48-10-14-22-22-34-26-12 14-36 22-56 26z', p.hair), bob: P('M56 84C52 44 76 28 102 30c26 0 44 20 42 54-6-18-14-28-22-32-18 10-46 10-66 32z', p.hair), long: P('M56 88C52 44 76 28 102 30c26 0 44 20 42 58-8-22-18-32-36-40-12 14-36 20-52 40z', p.hair), bun: P('M56 78C54 44 78 32 102 32s44 14 42 46c-14-20-30-26-42-26s-34 6-46 26z', p.hair) }[p.st];
    const hat = !p.hat ? '' : { cowboy: P('M22 62c20-14 36-10 42-14 2-28 14-42 24-42 6 0 8 4 14 4s8-4 14-4c10 0 20 14 22 42 6 4 24 0 42 14-20 14-48 18-80 18S42 76 22 62z', p.hc) + P('M108 9c4-1 5-3 8-3 10 0 20 14 22 42 6 4 24 0 42 14-20 14-46 18-76 18 14-20 14-50 4-71z', '#000', 'opacity=".12"') + P('M63 46c24 8 52 8 75 0l1 11c-26 8-52 8-77 0z', p.hb), cap: P('M52 62C50 26 74 14 100 14s50 14 48 48c-30-8-64-8-96 0z', p.hc) + P('M52 62c22-10 48-12 74-8-8 8-30 14-42 14-20 2-46 8-58 4 2-6 14-8 26-10z', p.hb), bucket: P('M60 22c22-10 58-10 80 0l8 34H52z', p.hc) + P('M52 54h96l18 20c-40-10-92-10-132 0z', p.hb), beanie: P('M50 66C46 24 74 8 100 8s56 16 50 58z', p.hc) + R(46, 54, 108, 18, p.hb, 'rx="8"') + L('M72 16c-4 10-6 24-6 36M100 10v42M128 16c4 10 6 24 6 36', p.hb, 3) }[p.hat];
    const fc = { stache: P('M74 122c8-10 20-9 26-4 6-5 18-6 26 4 4 8-4 12-10 8-6-4-12-4-16-2-4-2-10-2-16 2-6 4-14 0-10-8z', p.hair), beard: P('M56 100c2 44 22 60 44 60s42-16 44-60c-6 14-12 18-20 18-8-8-40-8-48 0-8 0-14-4-20-18z', p.hair), stubble: P('M56 104c2 38 22 52 44 52s42-14 44-52c-6 14-10 18-18 18-8-6-44-6-52 0-8 0-12-4-18-18z', p.brow, 'opacity=".22"') }[p.face] || '';
    const chk = p.check ? `<g opacity=".5">${[30, 60, 90, 120, 150].map(q => R(q, 170, 8, 60, '#33201c')).join('')}${[182, 204].map(q => R(10, q, 180, 7, '#33201c')).join('')}</g>` : '';
    const id2 = 'cl' + ++uid, body = 'M8 232c2-40 24-58 60-64h64c36 6 58 24 60 64z';
    return `<svg class="who ${cls}" viewBox="0 0 200 230" aria-hidden="true"><defs><clipPath id="${id2}"><path d="${body}"/></clipPath></defs>` + hb + P(body, p.shirt) + `<g clip-path="url(#${id2})">` + P('M110 160h100v80h-70c0-30-10-56-30-80z', p.sd) + chk + (p.apron ? P('M62 190h76v50H62z M66 160l6 32M134 160l-6 32', p.apron) + L('M66 160l4 32M134 160l-4 32', p.apron, 8) : '') + (p.vest ? P('M30 168h28l10 70H20z M142 168h28l12 70h-50z', '#f4e04a') + L('M44 170l6 64M158 170l-6 64', '#fff', 6) : '') + (p.blazer ? P('M70 166l30 44 30-44 14 4-20 70H76L56 170z', '#fff') + L('M70 166l30 60 30-60', p.sd, 8) : L('M76 168l24 22 24-22', '#000', 3, 'opacity=".25"')) + '</g>' +
      P('M80 136h40v28c-6 14-34 14-40 0z', p.sh) + P('M54 78c0-30 20-42 46-42s46 12 46 42c0 46-20 76-46 76S54 124 54 78z', p.sk) + P('M118 40c18 6 28 18 28 38 0 46-20 76-46 76 24-22 32-70 18-114z', p.sh, 'opacity=".4"') + E(53, 96, 8, 12, p.sk) + E(147, 96, 8, 12, p.sh) + (p.ear ? C(52, 112, 4, p.ear) + C(148, 112, 4, p.ear) : '') +
      ht + fc + `<g class="blink">${C(80, 90, 5.4, '#2a1a14')}${C(120, 90, 5.4, '#2a1a14')}${C(82, 88, 1.8, '#fff')}${C(122, 88, 1.8, '#fff')}</g>` + L('M70 77c6-5 14-5 20-1M110 76c6-4 14-4 20 1', p.brow, 5) + L('M100 92c-2 8-6 12-4 16 2 2 6 2 8 1', p.sh, 3.4) + (p.lines ? L('M62 98l-6 4M64 104l-6 5M138 98l6 4M136 104l6 5', p.sh, 2) : '') + E(70, 108, 8, 5, '#e2705a', 'opacity=".28"') + E(130, 108, 8, 5, '#e2705a', 'opacity=".28"') +
      `<g class="mouth"><ellipse class="mo" cx="100" cy="129" rx="13" ry="3" fill="#6b1f1c"/><path class="ms" d="M85 125c8 9 22 9 30 0" fill="none" stroke="${p.lips || '#8f4a38'}" stroke-width="4.4" stroke-linecap="round"/></g>` + (p.glasses ? `<g fill="none" stroke="#33302b" stroke-width="3"><rect x="64" y="80" width="30" height="22" rx="9"/><rect x="106" y="80" width="30" height="22" rx="9"/><path d="M94 88h12"/></g>` : '') + hat + '</svg>';
  }

  // ---------- mouth cutaway. s: {x tongue front 0..back 1, y height, j jaw, r rounding, tip} ----------
  function mouth(s) {
    const j = s.j * 46, hx = 118 + s.x * 82, hy = 196 - s.y * 62 + j * .35, tx = s.tip ? 66 : 92 + s.r * 4, ty = s.tip ? 137 : 158 + j * .72 - (s.x < .15 && s.y > .7 ? 30 + j * .3 : 0), pr = s.r * 16, up = 118, lo = 146 + j;
    const teeth = s.teeth ? -8 : 0;
    return `<svg viewBox="0 0 300 280" class="mouthsvg" role="img" aria-label="Side view of the mouth"><path d="M70 20C40 50 48 80 34 102c-4 7-2 11 8 12l-2 2h6v${50 + j}c-6 6-4 14 2 18-4 18 6 34 30 34 20 0 34 6 44 20v22h130V20z" fill="var(--skin,#e0a57f)"/>` +
      `<path d="M66 ${up}c14-26 60-40 104-36 40 2 62 20 64 58l2 100h-40c2-24-8-36-28-36l-96 4c-8 0-8-12-6-20V${up}z" fill="#5a1620"/><path d="M66 ${up - 2}c14-26 60-40 104-36 34 2 56 14 62 44" fill="none" stroke="#c4666a" stroke-width="7" stroke-linecap="round"/><path d="M206 92c14 6 20 20 18 38" fill="none" stroke="#c4666a" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M${72 - teeth * .2} ${up - 4}h12l-2 20h-8z" fill="#fffdf4"/><path d="M${72 + (s.teeth ? 2 : 0)} ${lo + 16}h12l-1-18h-9z" fill="#fffdf4"/>` +
      `<path d="M214 262C216 ${hy + 60} ${hx + 62} ${hy + 14} ${hx + 26} ${hy + 3}C${hx + 6} ${hy - 7} ${hx - 22} ${hy - 4} ${(hx + tx) / 2 - 4} ${(hy + ty) / 2 - 4}C${tx + 14} ${ty - 8} ${tx - 2} ${ty - 5} ${tx} ${ty + 5}C${tx + 4} ${ty + 16} ${tx + 24} ${lo + 26} 128 ${lo + 34}C160 ${lo + 44} 176 ${lo + 66} 178 262z" fill="#e5757c"/><path d="M${tx + 6} ${ty + 6}C${tx + 26} ${ty + 4} ${hx - 14} ${hy + 14} ${hx + 8} ${hy + 14}" fill="none" stroke="#f3a3a5" stroke-width="5" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M66 ${up - 12}c-14-2-26 2-${30 + pr} 12-4 8 6 14 16 14h14z" fill="#c4545c" transform="translate(${-pr * .3} 0)"/><path d="M66 ${lo + 20}c-14 2-26-4-${28 + pr}-14-2-8 6-12 16-12h12z" fill="#b04850" transform="translate(${teeth ? 6 : -pr * .3} ${teeth})"/><circle cx="${hx}" cy="${hy + 6}" r="6" fill="#fff" opacity=".9"/></svg>`;
  }

  const I = {
    play: 'M7 4l14 8-14 8z', stop: 'M6 6h12v12H6z', mic: 'M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4M8.5 21h7', back: 'M15 5l-7 7 7 7', star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.400l6.600-.9z', lock: 'M7 11V8a5 5 0 0110 0v3M5.500 11h13v9h-13z', slow: 'M4 17c0-6 4-9 8-9s7 3 7 7M3 17h15c2 0 3-1 3-2.500M7 17v2M15 17v2', gear: 'M12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100', check: 'M4 12.500l5.500 5.500L20 6.500', x: 'M6 6l12 12M18 6L6 18', next: 'M9 5l7 7-7 7', flame: 'M12 2.500c1 4 6 6 6 11.500a6 6 0 01-12 0c0-3 2-4 2.500-6.500 1.500 1 2 2 2 3.500 1.500-2 2-5 1.500-8.500z'
  };
  const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}" ${['play', 'stop', 'star', 'flame'].includes(n) ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"'}/></svg>`;
  const spr = (vb, s, cls = '') => `<svg class="spr ${cls}" viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  return { texas, kiwi, camp, person, mouth, icon, CAST, steer: (...a) => spr('0 0 216 156', steer(...a)), sheep: (...a) => spr('20 10 144 124', sheep(...a)), dog: () => spr('0 8 118 82', dog()), gull: () => spr('0 14 130 108', gull()), bottle: c => spr('0 0 60 134', bottle(c)), fish: c => spr('0 0 140 80', fish(c)), tinny: () => spr('-8 -8 124 70', tinny()), raw: { steer, sheep, dog, tinny, windmill, pear, barn, fence, lighthouse, pohut, cabbage, tent, signpost, wire, pine: (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 26, 5, 'rgba(20,30,10,.2)') + R(-4, -20, 8, 20, '#6d4a2c') + P('M0 -110L30 -16H-30z', '#4d6b43') + P('M0 -110L30 -16H4z', '#3c5735')) }, svg };
})();
