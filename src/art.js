'use strict';

// All artwork is inline SVG so the game works offline and stays sharp on any screen.

let svgUid = 0;
const uid = (p) => `${p}${++svgUid}`;

function seeded(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function flower(x, y, r, petal, center = '#ffd54a') {
  let s = `<g transform="translate(${x} ${y})">`;
  for (let i = 0; i < 5; i++) {
    s += `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.46}" ry="${r * 0.66}" fill="${petal}" transform="rotate(${i * 72})"/>`;
  }
  return s + `<circle r="${r * 0.32}" fill="${center}"/></g>`;
}

function star(x, y, r, fill, extra = '') {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.46 : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(x + rad * Math.cos(a)).toFixed(1)},${(y + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${fill}" stroke-width="${r * 0.18}" stroke-linejoin="round" ${extra}/>`;
}

// Flimmi, the little star traveller who guides the game.
function flimmi(mood = 'idle', outfit = 'lei') {
  const body = uid('fb');
  const glow = uid('fg');
  const eyes = mood === 'happy'
    ? `<path d="M62 104 q13 -18 26 0 M112 104 q13 -18 26 0" fill="none" stroke="#231b4d" stroke-width="7" stroke-linecap="round"/>`
    : `<g class="fl-eyes">
         <ellipse cx="75" cy="100" rx="17" ry="20" fill="#fff"/><ellipse cx="125" cy="100" rx="17" ry="20" fill="#fff"/>
         <circle cx="${mood === 'oops' ? 80 : 77}" cy="${mood === 'oops' ? 106 : 103}" r="11" fill="#231b4d"/>
         <circle cx="${mood === 'oops' ? 130 : 123}" cy="${mood === 'oops' ? 106 : 103}" r="11" fill="#231b4d"/>
         <circle cx="81" cy="98" r="4" fill="#fff"/><circle cx="127" cy="98" r="4" fill="#fff"/>
       </g>`;
  const mouth = mood === 'happy'
    ? `<path d="M80 126 q20 30 40 0 z" fill="#7a2452"/><path d="M90 139 q10 8 20 0 q-10 -6 -20 0z" fill="#ff8fa8"/>`
    : mood === 'oops'
      ? `<ellipse cx="100" cy="134" rx="8" ry="9" fill="#7a2452"/>`
      : `<path d="M84 127 q16 17 32 0" fill="none" stroke="#231b4d" stroke-width="5" stroke-linecap="round"/>`;
  const armY = mood === 'happy' ? -34 : 0;

  let lei = '';
  const leiColors = ['#ff6f91', '#ffd54a', '#fff', '#ff9f5a', '#c78bff'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 46 + t * 108;
    const y = 150 + Math.sin(t * Math.PI) * 22;
    lei += flower(x.toFixed(1), y.toFixed(1), 11, leiColors[i % leiColors.length], i % 5 === 1 ? '#ff6f91' : '#ffd54a');
  }

  const wings = outfit === 'wings'
    ? `<g class="fl-wings" opacity=".92">
         <path d="M48 120 C-4 60 -6 140 44 160 C6 170 30 206 62 170z" fill="#ffd9f4" stroke="#e58ad6" stroke-width="4"/>
         <path d="M152 120 C204 60 206 140 156 160 C194 170 170 206 138 170z" fill="#ffd9f4" stroke="#e58ad6" stroke-width="4"/>
       </g>` : '';

  const antennae = `
    <g class="fl-antenna">
      <path d="M78 58 C70 36 62 30 52 26" fill="none" stroke="#1d9e92" stroke-width="7" stroke-linecap="round"/>
      <path d="M122 58 C130 36 138 30 148 26" fill="none" stroke="#1d9e92" stroke-width="7" stroke-linecap="round"/>
      <circle cx="50" cy="25" r="18" fill="url(#${glow})"/><circle cx="150" cy="25" r="18" fill="url(#${glow})"/>
      ${star(50, 25, 10, '#ffd54a')}${star(150, 25, 10, '#ffd54a')}
    </g>`;

  const hats = {
    lei: '',
    flower: flower(150, 68, 24, '#ff5d8f', '#ffe066'),
    chef: `<g><path d="M72 58 q-26 -6 -18 -28 q8 -18 28 -10 q4 -20 20 -18 q18 0 20 18 q22 -8 28 12 q6 22 -22 26z" fill="#fff" stroke="#d8d2ea" stroke-width="4"/>
            <rect x="72" y="52" width="56" height="16" rx="5" fill="#fff" stroke="#d8d2ea" stroke-width="4"/></g>`,
    crown: `<g><path d="M68 62 L62 22 L84 40 L100 12 L116 40 L138 22 L132 62z" fill="#ffd54a" stroke="#e8a317" stroke-width="5" stroke-linejoin="round"/>
            <circle cx="100" cy="46" r="7" fill="#ff5d8f"/><circle cx="80" cy="50" r="5" fill="#5ec8ff"/><circle cx="120" cy="50" r="5" fill="#5ec8ff"/></g>`,
    helmet: `<g><circle cx="100" cy="104" r="84" fill="#bfe9ff" opacity=".22"/>
            <circle cx="100" cy="104" r="84" fill="none" stroke="#fff" stroke-width="8"/>
            <path d="M42 80 q14 -40 50 -48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/></g>`,
    glasses: `<g>${star(75, 102, 29, 'rgba(255,255,255,.18)', 'style="stroke:#ff4f9a;stroke-width:6"')}${star(125, 102, 29, 'rgba(255,255,255,.18)', 'style="stroke:#ff4f9a;stroke-width:6"')}
            <path d="M94 102 h12" stroke="#ff4f9a" stroke-width="6" stroke-linecap="round"/></g>`,
    wings: ''
  };

  return `<svg class="flimmi mood-${mood}" viewBox="0 0 200 220" aria-hidden="true">
    <defs>
      <radialGradient id="${body}" cx=".38" cy=".3" r=".85">
        <stop offset="0" stop-color="#9af3e0"/><stop offset=".6" stop-color="#46d0bd"/><stop offset="1" stop-color="#1fa79b"/>
      </radialGradient>
      <radialGradient id="${glow}"><stop offset="0" stop-color="#fff6b0" stop-opacity=".95"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="100" cy="209" rx="52" ry="9" fill="#231b4d" opacity=".16"/>
    <g class="fl-body">
      ${wings}
      ${antennae}
      <ellipse cx="72" cy="198" rx="21" ry="13" fill="#1fa79b"/><ellipse cx="128" cy="198" rx="21" ry="13" fill="#1fa79b"/>
      <path d="M100 48 C152 48 170 94 168 134 C166 180 140 200 100 200 C60 200 34 180 32 134 C30 94 48 48 100 48z" fill="url(#${body})"/>
      <ellipse cx="100" cy="166" rx="38" ry="26" fill="#d6fff4" opacity=".85"/>
      <g class="fl-arm-l" transform="translate(0 ${armY})"><ellipse cx="34" cy="146" rx="13" ry="24" fill="#33bfae" transform="rotate(${mood === 'happy' ? 54 : 28} 34 146)"/></g>
      <g class="fl-arm-r" transform="translate(0 ${armY})"><ellipse cx="166" cy="146" rx="13" ry="24" fill="#33bfae" transform="rotate(${mood === 'happy' ? -54 : -28} 166 146)"/></g>
      ${eyes}
      <ellipse cx="53" cy="124" rx="11" ry="7" fill="#ff8fb0" opacity=".75"/><ellipse cx="147" cy="124" rx="11" ry="7" fill="#ff8fb0" opacity=".75"/>
      ${mouth}
      ${lei}
      ${hats[outfit] || ''}
    </g>
  </svg>`;
}

// One hand for the finger guide. Finger ids: l5..l1 on the left, r1..r5 on the right.
function hand(side) {
  const shapes = [
    { n: 5, x: 18, y: 60, w: 28, h: 78, r: -8 },
    { n: 4, x: 52, y: 30, w: 29, h: 100, r: -3 },
    { n: 3, x: 88, y: 18, w: 30, h: 112, r: 0 },
    { n: 2, x: 124, y: 32, w: 30, h: 100, r: 4 },
    { n: 1, x: 160, y: 106, w: 30, h: 72, r: 42 }
  ];
  const mirror = side === 'r' ? 'transform="translate(210 0) scale(-1 1)"' : '';
  const fingers = shapes.map((f) =>
    `<rect class="finger" data-finger="${side}${f.n}" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="${f.w / 2}"
       transform="rotate(${f.r} ${f.x + f.w / 2} ${f.y + f.h})"/>`).join('');
  return `<svg class="hand" viewBox="0 0 210 220" aria-hidden="true"><g ${mirror}>
    ${fingers}
    <path class="palm" d="M20 116 C40 100 140 96 156 118 C170 134 178 138 180 150 C170 200 130 214 94 214 C50 214 20 186 20 116z"/>
  </g></svg>`;
}

function sky(id, stops) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

function cloud(x, y, s, cls = 'drift', fill = '#fff', delay = 0) {
  return `<g class="${cls}" style="animation-delay:${delay}s"><g transform="translate(${x} ${y}) scale(${s})" fill="${fill}">
    <ellipse cx="0" cy="0" rx="60" ry="30"/><ellipse cx="-34" cy="8" rx="38" ry="22"/><ellipse cx="36" cy="8" rx="42" ry="22"/><ellipse cx="6" cy="-18" rx="34" ry="28"/>
  </g></g>`;
}

function palm(x, y, s, flip = false) {
  const leaf = (r, c) => `<path d="M0 0 C40 -34 100 -30 134 18 C96 0 52 2 0 0z" fill="${c}" transform="rotate(${r})"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M-14 0 C-2 120 -26 230 -58 330 L-18 334 C16 228 24 116 14 0z" fill="#a9713f"/>
    <path d="M-10 60 h26 M-12 120 h28 M-22 180 h30 M-32 240 h30" stroke="#8a5830" stroke-width="7" stroke-linecap="round"/>
    <g class="sway">${leaf(-8, '#2fa865')}${leaf(34, '#238c55')}${leaf(-58, '#43bf74')}${leaf(-122, '#2fa865')}${leaf(-170, '#43bf74')}${leaf(150, '#238c55')}
    <circle cx="-8" cy="14" r="16" fill="#8a5a2b"/><circle cx="18" cy="18" r="15" fill="#9c6a33"/></g>
  </g>`;
}

const SCENES = {
  island() {
    const g = uid('sk');
    const sea = uid('se');
    let waves = '';
    for (let row = 0; row < 4; row++) {
      let d = `M-100 ${430 + row * 28}`;
      for (let x = -100; x < 1300; x += 80) d += ` q20 -${9 + row} 40 0 t40 0`;
      waves += `<path class="wave" style="animation-delay:-${row * 0.9}s" d="${d}" fill="none" stroke="#fff" stroke-opacity="${0.55 - row * 0.09}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return `<defs>${sky(g, [[0, '#6fc8ff'], [0.55, '#c6efff'], [1, '#ffe3bd']])}${sky(sea, [[0, '#35cfd0'], [1, '#128fb4']])}</defs>
      <rect width="1200" height="800" fill="url(#${g})"/>
      <circle cx="930" cy="150" r="104" fill="#fff3b8" opacity=".45"/><circle class="pulse" cx="930" cy="150" r="68" fill="#ffdb4d"/>
      ${cloud(240, 130, 1.1)}${cloud(700, 80, 0.7, 'drift', '#fff', -14)}
      <path d="M250 396 L380 250 Q398 238 416 250 L560 396z" fill="#7c6bb0"/>
      <path d="M356 278 L380 250 Q398 238 416 250 L440 276 L418 268 L402 290 L384 266z" fill="#ff9a6b"/>
      <path d="M180 396 C260 340 330 372 390 358 C470 340 540 350 630 396z" fill="#3fae7a"/>
      <rect y="394" width="1200" height="406" fill="url(#${sea})"/>
      ${waves}
      <path d="M0 540 C220 470 420 560 640 524 C860 488 1040 468 1200 510 L1200 800 L0 800z" fill="#ffe2a0"/>
      <path d="M0 540 C220 470 420 560 640 524 C860 488 1040 468 1200 510" fill="none" stroke="#fff6da" stroke-width="14" stroke-linecap="round"/>
      ${palm(96, 228, 1.05)}${palm(1112, 250, 0.95, true)}
      ${flower(70, 560, 38, '#ff5d8f')}${flower(140, 596, 27, '#ff9f5a')}${flower(1140, 548, 36, '#c78bff')}${flower(1070, 588, 25, '#ff5d8f')}
      ${star(300, 590, 24, '#ff8a65')}${star(880, 570, 18, '#ffab91')}`;
  },

  breakfast() {
    const g = uid('sk');
    const check = uid('ck');
    let stripes = '';
    for (let x = 0; x < 1200; x += 80) stripes += `<rect x="${x}" width="38" height="500" fill="#fff" opacity=".22"/>`;
    const jar = (x, y, fill, lid) => `<g transform="translate(${x} ${y})"><rect x="0" y="14" width="54" height="66" rx="14" fill="${fill}"/><rect x="4" y="0" width="46" height="18" rx="6" fill="${lid}"/><rect x="10" y="38" width="34" height="22" rx="5" fill="#fff" opacity=".8"/></g>`;
    const mug = (x, y, c) => `<g transform="translate(${x} ${y})">
      <path class="steam" d="M22 -6 q-14 -18 0 -34 q14 -16 0 -34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
      <path class="steam" style="animation-delay:-1.3s" d="M52 -6 q-14 -18 0 -34 q14 -16 0 -34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
      <rect width="74" height="72" rx="16" fill="${c}"/><path d="M74 14 q34 0 30 22 q-4 20 -32 18" fill="none" stroke="${c}" stroke-width="11"/></g>`;
    return `<defs>${sky(g, [[0, '#9fd8ff'], [1, '#ffeec2']])}
      <pattern id="${check}" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#fff6ee"/><rect width="32" height="64" fill="#ff8a7a" opacity=".45"/><rect width="64" height="32" fill="#ff8a7a" opacity=".45"/></pattern></defs>
      <rect width="1200" height="800" fill="#ffdfae"/>${stripes}
      <g transform="translate(430 60)">
        <rect x="-16" y="-16" width="372" height="292" rx="26" fill="#c98a52"/>
        <rect width="340" height="260" rx="14" fill="url(#${g})"/>
        <circle class="pulse" cx="255" cy="90" r="40" fill="#ffd54a"/>
        <path d="M0 200 C80 140 160 230 240 180 C290 150 320 170 340 190 L340 260 L0 260z" fill="#8ed16f"/>
        ${cloud(90, 70, 0.5, 'bob')}
        <rect x="164" width="12" height="260" fill="#c98a52"/><rect y="124" width="340" height="12" fill="#c98a52"/>
        <path d="M-26 -22 C60 -8 40 130 -26 200z" fill="#ff7d6e"/><path d="M366 -22 C280 -8 300 130 366 200z" fill="#ff7d6e"/>
      </g>
      <rect x="60" y="196" width="280" height="18" rx="8" fill="#b97a45"/>
      ${jar(84, 116, '#e5484d', '#fff')}${jar(158, 116, '#ffb11f', '#c98a52')}${jar(232, 116, '#8e5bd0', '#fff')}
      <rect x="870" y="260" width="270" height="18" rx="8" fill="#b97a45"/>
      ${mug(890, 188, '#5ec8c0')}${mug(1016, 188, '#ff8fb0')}
      <g transform="translate(990 108)"><circle r="56" fill="#fff" stroke="#e0685a" stroke-width="12"/><path d="M0 0 V-30 M0 0 L22 12" stroke="#4a3560" stroke-width="7" stroke-linecap="round"/><circle r="6" fill="#4a3560"/></g>
      <rect y="478" width="1200" height="30" fill="#a96b3c"/>
      <rect y="500" width="1200" height="300" fill="url(#${check})"/>
      <path d="M0 500 H1200" stroke="#fff" stroke-width="8"/>`;
  },

  sweets() {
    let dots = '';
    for (let y = 40; y < 500; y += 74) {
      for (let x = (y % 148 === 40 ? 20 : 58); x < 1200; x += 76) dots += `<circle cx="${x}" cy="${y}" r="7" fill="#fff" opacity=".45"/>`;
    }
    let awning = '';
    for (let i = 0; i < 15; i++) {
      const c = i % 2 ? '#fff5fa' : '#ff6fa8';
      awning += `<path d="M${i * 80} 0 h80 v70 a40 34 0 0 1 -80 0z" fill="${c}"/>`;
    }
    const cupcake = (x, y, top) => `<g transform="translate(${x} ${y})"><path d="M4 40 h56 l-9 42 h-38z" fill="#c98a52"/><path d="M0 44 C-4 22 14 24 16 18 C14 0 50 0 48 18 C50 24 68 22 64 44z" fill="${top}"/><circle cx="32" cy="4" r="9" fill="#e5484d"/></g>`;
    const cake = (x, y, a, b) => `<g transform="translate(${x} ${y})"><rect y="30" width="120" height="52" rx="12" fill="${a}"/><path d="M0 40 q10 -22 120 -2 v6 q-10 18 -20 0 q-10 22 -20 2 q-10 14 -20 0 q-10 20 -20 0 q-10 14 -20 0 q-10 20 -20 -6z" fill="${b}"/><circle cx="60" cy="18" r="11" fill="#e5484d"/></g>`;
    const candy = (x, y) => {
      const r = seeded(x);
      const cols = ['#ff5d8f', '#ffd54a', '#5ec8ff', '#7ed957', '#c78bff'];
      let balls = '';
      for (let i = 0; i < 18; i++) balls += `<circle cx="${14 + (i % 4) * 17 + r() * 5}" cy="${94 - Math.floor(i / 4) * 16}" r="9" fill="${cols[Math.floor(r() * 5)]}"/>`;
      return `<g transform="translate(${x} ${y})"><rect width="84" height="108" rx="26" fill="#fff" opacity=".7"/>${balls}<rect x="12" y="-12" width="60" height="18" rx="8" fill="#8e5bd0"/></g>`;
    };
    let bunting = '';
    for (let i = 0; i < 17; i++) {
      const x = 60 + i * 66;
      const y = 108 + Math.sin((i / 16) * Math.PI * 3) * 12 + 8;
      bunting += `<path class="sway" d="M${x} ${y} l34 0 l-17 34z" fill="${['#ffd54a', '#5ec8c0', '#c78bff', '#ff8a65'][i % 4]}"/>`;
    }
    return `<rect width="1200" height="800" fill="#ffd3e6"/>${dots}${awning}${bunting}
      <rect x="40" y="320" width="330" height="18" rx="8" fill="#b96b8e"/>${cupcake(64, 238, '#fff1a8')}${cupcake(166, 238, '#ffa9cc')}${cupcake(268, 238, '#b8ecff')}
      <rect x="830" y="320" width="330" height="18" rx="8" fill="#b96b8e"/>${cake(864, 238, '#fbe0b0', '#8a4b2a')}${cake(1014, 238, '#fff0f6', '#ff7fb0')}
      ${candy(430, 360)}${candy(690, 360)}
      <rect y="472" width="1200" height="328" fill="#7fd8cc"/>
      <path d="M0 472 H1200 V500 ${Array.from({ length: 20 }, () => 'a30 24 0 0 1 -60 0').join(' ')} Z" fill="#fff"/>`;
  },

  zoo() {
    const g = uid('sk');
    const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-13" y="40" width="26" height="100" rx="10" fill="#9a6736"/><g class="sway"><circle cx="0" cy="0" r="62" fill="#3f9e48"/><circle cx="-42" cy="28" r="42" fill="#4cb255"/><circle cx="44" cy="26" r="44" fill="#378c41"/><circle cx="4" cy="-34" r="40" fill="#58bd5e"/></g></g>`;
    let fence = `<rect x="0" y="462" width="1200" height="14" rx="6" fill="#c99359"/><rect x="0" y="500" width="1200" height="14" rx="6" fill="#c99359"/>`;
    for (let x = 18; x < 1200; x += 70) fence += `<path d="M${x} 446 l12 -14 l12 14 v88 h-24z" fill="#e0ac6d"/>`;
    const butterfly = (x, y, c, d) => `<g class="flutter" style="animation-delay:${d}s"><g transform="translate(${x} ${y})"><ellipse cx="-12" cy="-6" rx="13" ry="16" fill="${c}"/><ellipse cx="12" cy="-6" rx="13" ry="16" fill="${c}"/><ellipse cx="-9" cy="12" rx="9" ry="10" fill="${c}"/><ellipse cx="9" cy="12" rx="9" ry="10" fill="${c}"/><rect x="-3" y="-16" width="6" height="40" rx="3" fill="#4a3560"/></g></g>`;
    return `<defs>${sky(g, [[0, '#7fd0ff'], [1, '#e4f8ff']])}</defs>
      <rect width="1200" height="800" fill="url(#${g})"/>
      <circle class="pulse" cx="190" cy="130" r="62" fill="#ffd94a"/>
      ${cloud(480, 100, 0.9)}${cloud(920, 150, 1.15, 'drift', '#fff', -9)}
      <path d="M0 380 C200 250 380 300 560 372 C760 270 960 240 1200 350 L1200 800 L0 800z" fill="#a5dd7c"/>
      <path d="M0 430 C260 350 520 470 760 400 C940 352 1080 380 1200 420 L1200 800 L0 800z" fill="#7cca5c"/>
      ${tree(100, 300, 1.15)}${tree(1096, 296, 1.25)}${tree(960, 350, 0.7)}
      <ellipse cx="760" cy="452" rx="150" ry="30" fill="#64c7e8"/><ellipse cx="740" cy="446" rx="80" ry="9" fill="#fff" opacity=".5"/>
      ${fence}
      <rect y="530" width="1200" height="270" fill="#69bb4d"/>
      ${flower(80, 560, 22, '#fff')}${flower(240, 590, 17, '#ff8fb0')}${flower(1020, 570, 22, '#ffd54a', '#ff8a65')}${flower(1150, 600, 18, '#fff')}
      ${butterfly(300, 220, '#ff8fb0', 0)}${butterfly(850, 270, '#ffb11f', -2.2)}`;
  },

  castle() {
    const g = uid('sk');
    const r = seeded(7);
    let stars = '';
    for (let i = 0; i < 36; i++) stars += star(r() * 1200, r() * 210, 4 + r() * 6, '#fff', `class="twinkle" style="animation-delay:-${(r() * 3).toFixed(1)}s"`);
    const tower = (x, y, w, h, roof) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbe6f2"/><rect x="${x + w * 0.68}" y="${y}" width="${w * 0.32}" height="${h}" fill="#efcfe6"/>
      <path d="M${x - 14} ${y} L${x + w / 2} ${y - w * 1.25} L${x + w + 14} ${y}z" fill="${roof}"/>
      <path d="M${x + w / 2} ${y - w * 1.25} v-34" stroke="#6b4a86" stroke-width="5"/>
      <path class="flag" d="M${x + w / 2} ${y - w * 1.25 - 34} l34 10 l-34 12z" fill="#ffd54a"/>
      <path d="M${x + w / 2 - 12} ${y + 56} v-22 a12 12 0 0 1 24 0 v22z" fill="#ffd978"/></g>`;
    let crenels = '';
    for (let x = 474; x < 726; x += 36) crenels += `<rect x="${x}" y="268" width="22" height="24" rx="3" fill="#fbe6f2"/>`;
    const bush = (x, y) => `<g transform="translate(${x} ${y})"><circle r="48" fill="#3f8f6a"/><circle cx="40" cy="14" r="36" fill="#357a5b"/><circle cx="-40" cy="16" r="34" fill="#48a076"/>${flower(-22, -10, 15, '#ff5d8f', '#c2285f')}${flower(18, -24, 14, '#ff8fb0', '#e5486d')}${flower(36, 18, 13, '#ff5d8f', '#c2285f')}</g>`;
    return `<defs>${sky(g, [[0, '#6d5bc4'], [0.5, '#c79ae8'], [1, '#ffd0c2']])}</defs>
      <rect width="1200" height="800" fill="url(#${g})"/>${stars}
      <circle cx="1030" cy="110" r="46" fill="#fff6cf"/><circle cx="1050" cy="96" r="40" fill="#8f77d2"/>
      ${cloud(220, 190, 0.9, 'drift', '#f6d3f0')}${cloud(880, 230, 0.7, 'drift', '#f6d3f0', -11)}
      <path d="M0 450 C220 330 400 420 600 392 C820 360 1000 330 1200 430 L1200 800 L0 800z" fill="#9b86d6"/>
      <rect x="470" y="288" width="260" height="170" fill="#fbe6f2"/>${crenels}
      ${tower(420, 270, 72, 188, '#e5599b')}${tower(708, 270, 72, 188, '#e5599b')}${tower(556, 206, 88, 120, '#7b59c9')}
      <path d="M560 458 v-58 a40 40 0 0 1 80 0 v58z" fill="#8a5a86"/>
      <path d="M0 478 C260 420 420 466 600 454 C790 442 960 428 1200 480 L1200 800 L0 800z" fill="#6fb58c"/>
      <path d="M560 456 C540 520 470 560 420 800 L780 800 C720 560 660 520 640 456z" fill="#f4d7b8"/>
      ${bush(80, 500)}${bush(1110, 504)}${bush(250, 540)}${bush(950, 546)}`;
  },

  space() {
    const g = uid('sk');
    const r = seeded(42);
    let stars = '';
    for (let i = 0; i < 110; i++) {
      const x = r() * 1200;
      const y = r() * 500;
      stars += i % 9 === 0
        ? star(x, y, 6 + r() * 7, '#ffe89a', `class="twinkle" style="animation-delay:-${(r() * 4).toFixed(1)}s"`)
        : `<circle class="twinkle" style="animation-delay:-${(r() * 4).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + r() * 2.6).toFixed(1)}" fill="#fff"/>`;
    }
    return `<defs>${sky(g, [[0, '#120d3a'], [0.6, '#2d2170'], [1, '#5c3f9e']])}</defs>
      <rect width="1200" height="800" fill="url(#${g})"/>${stars}
      <g class="bob"><circle cx="210" cy="170" r="76" fill="#ff9f6e"/><circle cx="188" cy="148" r="18" fill="#f07f55"/><circle cx="242" cy="196" r="12" fill="#f07f55"/>
        <ellipse cx="210" cy="176" rx="132" ry="24" fill="none" stroke="#ffd9a0" stroke-width="12" transform="rotate(-16 210 176)" opacity=".85"/></g>
      <g class="bob" style="animation-delay:-3s"><circle cx="990" cy="130" r="52" fill="#6fd0e8"/><path d="M950 112 q30 -16 52 4 q20 14 38 4 M944 150 q40 14 74 -2" fill="none" stroke="#4bb04f" stroke-width="16" stroke-linecap="round"/></g>
      <circle cx="850" cy="300" r="22" fill="#d79bf0"/>
      <g class="comet"><path d="M0 0 L120 -44" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><circle r="9" fill="#fff"/></g>
      <path d="M0 506 C240 456 420 520 640 494 C860 466 1040 452 1200 500 L1200 800 L0 800z" fill="#b6afdb"/>
      <ellipse cx="150" cy="552" rx="76" ry="20" fill="#9890c2"/><ellipse cx="520" cy="534" rx="38" ry="11" fill="#9890c2"/><ellipse cx="960" cy="528" rx="64" ry="17" fill="#9890c2"/>
      <g transform="translate(1060 380)"><path d="M0 -70 C34 -40 34 20 22 60 L-22 60 C-34 20 -34 -40 0 -70z" fill="#fff"/><path d="M-22 26 L-50 74 L-22 60z M22 26 L50 74 L22 60z" fill="#ff5d6c"/><circle cy="-12" r="15" fill="#5ec8ff" stroke="#ff5d6c" stroke-width="6"/></g>`;
  },

  sky() {
    const g = uid('sk');
    const r = seeded(3);
    let stars = '';
    for (let i = 0; i < 30; i++) stars += star(r() * 1200, r() * 380, 4 + r() * 7, '#fff', `class="twinkle" style="animation-delay:-${(r() * 3).toFixed(1)}s"`);
    return `<defs>${sky(g, [[0, '#8f8cf0'], [0.45, '#a8d8ff'], [1, '#ffe4ef']])}</defs>
      <rect width="1200" height="800" fill="url(#${g})"/>${stars}
      ${cloud(180, 160, 1.2)}${cloud(1020, 230, 1.0, 'drift', '#fff', -12)}${cloud(620, 70, 0.7, 'drift', '#fff', -20)}
      <path d="M0 700 C200 640 380 720 600 690 C820 660 1020 640 1200 700 L1200 800 L0 800z" fill="#fff" opacity=".85"/>
      <path d="M0 740 C240 690 460 770 700 730 C900 700 1060 720 1200 750 L1200 800 L0 800z" fill="#fff"/>`;
  }
};

function scene(id, viewBox = '0 0 1200 800', align = 'xMidYMid') {
  return `<svg class="scene" viewBox="${viewBox}" preserveAspectRatio="${align} slice" aria-hidden="true">${SCENES[id]()}</svg>`;
}
