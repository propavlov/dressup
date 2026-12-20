'use strict';
// Фоны. Координаты сцены 0 0 600 900, кукла стоит в x 100..500, ступни на y ≈ 870.
// Рисовать с запасом: x от -800 до 1400, y от -500 до 1400, экран бывает шире и уже.
(function () {
  const lineC = '#d9bfae';

  function room() {
    DU.def('sc-room-wall', `<linearGradient id="sc-room-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf0e7"/><stop offset="1" stop-color="#f8e2d5"/></linearGradient>`);
    DU.def('sc-room-floor', `<linearGradient id="sc-room-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2bf98"/><stop offset="1" stop-color="#d2a77c"/></linearGradient>`);
    DU.def('sc-room-sky', `<linearGradient id="sc-room-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9dcff"/><stop offset="1" stop-color="#e3f4ff"/></linearGradient>`);

    let panels = '';
    for (let x = -790; x < 1400; x += 140) panels += `<rect x="${x + 16}" y="494" width="108" height="118" rx="6" fill="none" stroke="#f0e0d4" stroke-width="3"/>`;
    let planks = '';
    const ys = [668, 700, 742, 796, 862, 940, 1030];
    ys.forEach((y, i) => {
      planks += `<path d="M-800 ${y} H1400" stroke="#c99a6e" stroke-width="2" opacity=".55"/>`;
      const prev = i ? ys[i - 1] : 646;
      for (let x = -800 + ((i * 97) % 230); x < 1400; x += 230) planks += `<path d="M${x} ${prev} V${y}" stroke="#c99a6e" stroke-width="2" opacity=".4"/>`;
    });

    // ковер с фестонами
    let fluff = '';
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      fluff += `<circle cx="${(300 + 272 * Math.cos(a)).toFixed(1)}" cy="${(872 + 60 * Math.sin(a)).toFixed(1)}" r="13" fill="#cbb2ec"/>`;
    }

    const curtain = (x, flip) => {
      const d = 'M0 0 C30 0 56 0 70 0 C66 80 60 160 72 260 C60 290 30 300 0 296 C10 200 6 100 0 0 Z';
      const t = flip ? `translate(${x} 96) scale(-1 1)` : `translate(${x} 96)`;
      return `<g transform="${t}"><path d="${d}" fill="#ffc2d8" stroke="#d8849f" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M22 10 C26 100 24 190 26 286 M46 10 C48 100 46 190 52 280" fill="none" stroke="#e79ab5" stroke-width="2" opacity=".7"/>
        <path d="M2 150 C24 160 50 162 70 156" fill="none" stroke="#f6e27a" stroke-width="7" stroke-linecap="round"/></g>`;
    };

    return `
      <rect x="-800" y="-500" width="2200" height="1146" fill="url(#sc-room-wall)"/>
      <rect x="-800" y="472" width="2200" height="166" fill="#fffaf6"/>
      ${panels}
      <rect x="-800" y="462" width="2200" height="14" rx="5" fill="#fffdfb" stroke="${lineC}" stroke-width="2"/>
      <rect x="-800" y="630" width="2200" height="18" fill="#fffdfb" stroke="${lineC}" stroke-width="2"/>
      <rect x="-800" y="647" width="2200" height="760" fill="url(#sc-room-floor)"/>
      ${planks}

      <g>
        <rect x="18" y="104" width="196" height="300" rx="14" fill="#fffdfb" stroke="${lineC}" stroke-width="2.5"/>
        <rect x="32" y="118" width="168" height="272" rx="8" fill="url(#sc-room-sky)"/>
        <path d="M62 196 C62 182 80 176 90 186 C96 172 120 172 124 190 C138 188 146 200 138 210 L66 210 C56 210 54 200 62 196 Z" fill="#fff" opacity=".95"/>
        <path d="M128 286 C128 276 142 272 148 280 C152 270 170 270 172 284 C182 284 186 294 180 300 L132 300 C124 300 122 290 128 286 Z" fill="#fff" opacity=".9"/>
        <circle cx="160" cy="150" r="18" fill="#ffe17a"/>
        <path d="M116 118 V390 M32 254 H200" stroke="#fffdfb" stroke-width="8"/>
        <rect x="8" y="398" width="216" height="16" rx="6" fill="#fffdfb" stroke="${lineC}" stroke-width="2.5"/>
        <path d="M-6 92 H238" stroke="#c49a78" stroke-width="6" stroke-linecap="round"/>
        ${curtain(-6, false)}${curtain(238, true)}
      </g>

      <g>
        <rect x="408" y="106" width="118" height="132" rx="8" fill="#fffdfb" stroke="#c9a07e" stroke-width="5"/>
        <path d="M428 210 C428 160 506 160 506 210" fill="none" stroke="#ff9db8" stroke-width="10"/>
        <path d="M440 210 C440 174 494 174 494 210" fill="none" stroke="#ffd36b" stroke-width="10"/>
        <path d="M452 210 C452 188 482 188 482 210" fill="none" stroke="#8fd3f5" stroke-width="10"/>
        <circle cx="448" cy="140" r="10" fill="#ffe07a"/>
      </g>

      <g>
        <rect x="390" y="320" width="190" height="12" rx="4" fill="#d8b08a" stroke="#b78a63" stroke-width="2"/>
        <path d="M420 320 L426 286 L456 286 L462 320 Z" fill="#f4a78d" stroke="#c97a62" stroke-width="2" stroke-linejoin="round"/>
        <path d="M440 288 C426 270 420 250 430 236 C440 248 444 266 441 288 Z M442 288 C448 262 462 248 476 248 C474 266 460 282 443 288 Z M441 288 C436 270 440 246 452 232 C458 250 452 272 441 288 Z" fill="#7cc58a" stroke="#4f9a63" stroke-width="2" stroke-linejoin="round"/>
        <rect x="490" y="276" width="16" height="44" rx="2" fill="#a9c8f5" stroke="#7a98c4" stroke-width="2"/>
        <rect x="508" y="282" width="14" height="38" rx="2" fill="#ffd36b" stroke="#c9a23e" stroke-width="2"/>
        <rect x="524" y="272" width="18" height="48" rx="2" fill="#f7a9c7" stroke="#c97a98" stroke-width="2"/>
        <path d="M548 320 L560 284 L572 320 Z" fill="#cdb2ec" stroke="#9a80c0" stroke-width="2" stroke-linejoin="round"/>
      </g>

      <g>
        <path d="M640 140 V860 M790 140 V860 M630 140 H800" stroke="#c8c3cf" stroke-width="7" stroke-linecap="round"/>
        <path d="M626 860 H660 M772 860 H806" stroke="#c8c3cf" stroke-width="7" stroke-linecap="round"/>
        <path d="M660 160 C664 150 676 150 678 160 L700 172 C712 220 708 300 704 330 L652 330 C648 300 646 220 660 172 Z" fill="#b9e3c8" stroke="#77ae8a" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M718 160 C722 150 734 150 736 160 L760 176 C772 240 770 360 772 420 L702 420 C706 360 704 240 716 176 Z" fill="#ffd0a6" stroke="#cf9468" stroke-width="2.2" stroke-linejoin="round"/>
      </g>

      <g>
        <path d="M-170 760 L-150 860 L-60 860 L-40 760 Z" fill="#f4f1ee" stroke="#c9bfb6" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M-105 760 C-150 700 -170 620 -140 560 C-112 610 -104 690 -105 760 Z M-104 760 C-90 680 -50 630 -10 620 C-20 680 -56 740 -104 760 Z M-106 760 C-130 690 -116 600 -84 540 C-70 610 -84 700 -106 760 Z" fill="#7cc58a" stroke="#4f9a63" stroke-width="2.2" stroke-linejoin="round"/>
      </g>

      ${fluff}
      <ellipse cx="300" cy="872" rx="272" ry="60" fill="#cbb2ec"/>
      <ellipse cx="300" cy="872" rx="226" ry="44" fill="none" stroke="#dccbf4" stroke-width="10" stroke-dasharray="2 16" stroke-linecap="round"/>
      <ellipse cx="300" cy="866" rx="120" ry="14" fill="#8c6fb5" opacity=".18"/>`;
  }

  DU.scene({ id: 'room', name: 'Комната', draw: room });

  // ================= общие детали уличных сцен =================
  // Плоская заливка с контуром чуть темнее, как в комнате
  const st = (fill, w = 2.2, t = 0.26) => `fill="${fill}" stroke="${DU.darken(fill, t)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const line = (c, w = 2, o = 1) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}`;
  const f1 = (v) => +v.toFixed(1);
  const BIG = (fill, y = -500) => `<rect x="-800" y="${y}" width="2200" height="${1400 - y}" fill="${fill}"/>`;

  // Вертикальный градиент в координатах сцены (неба, земли)
  function vgrad(id, y1, y2, stops) {
    DU.def(id, `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`);
    return `url(#${id})`;
  }
  // Свой ряд случайных чисел: сцена рисуется одинаково в плитке и на экране
  function rnd(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Сцена собирается один раз, дальше отдается готовая строка
  const once = (fn) => { let m = null; return () => m || (m = fn()); };

  // ---------- анимация (SMIL) ----------
  const beg = (b) => (b ? ` begin="-${b}s"` : '');
  const SPL = 'keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"';
  // туда-обратно: type translate | rotate | scale
  const swing = (type, a, b, dur, b0 = 0) => `<animateTransform attributeName="transform" type="${type}" values="${a};${b};${a}" ${SPL} dur="${dur}s"${beg(b0)} repeatCount="indefinite"/>`;
  // по кругу без возврата: падение, вращение
  const loop = (type, a, b, dur, b0 = 0) => `<animateTransform attributeName="transform" type="${type}" from="${a}" to="${b}" dur="${dur}s"${beg(b0)} repeatCount="indefinite"/>`;
  const blink = (dur, b0 = 0, lo = 0.25) => `<animate attributeName="opacity" values="1;${lo};1" ${SPL} dur="${dur}s"${beg(b0)} repeatCount="indefinite"/>`;

  // ---------- детали ----------
  // Облако: x, y – левый край низа
  function cloud(x, y, s, fill = '#ffffff', ln = '#c6dcef') {
    const P = (px, py) => `${f1(x + px * s)} ${f1(y + py * s)}`;
    const d = `M${P(0, 0)} C${P(-28, 0)} ${P(-32, -36)} ${P(-4, -40)} C${P(-6, -72)} ${P(40, -84)} ${P(58, -58)} C${P(70, -98)} ${P(132, -100)} ${P(140, -54)} C${P(168, -64)} ${P(190, -22)} ${P(164, 0)} Z`;
    return `<path d="${d}" fill="${fill}" stroke="${ln}" stroke-width="2.2" stroke-linejoin="round"/>`;
  }

  // Крона: эллипс с фестонами, один контур без внутренних линий
  function crown(cx, cy, rx, ry, n, seed) {
    const r = rnd(seed);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.22;
      const k = 0.9 + r() * 0.08;
      pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a), a]);
    }
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[i], p1 = pts[(i + 1) % n];
      const am = (p0[2] + (i + 1 === n ? p1[2] + Math.PI * 2 : p1[2])) / 2;
      const b = 1.15 + r() * 0.08;
      d += ` Q${f1(cx + rx * b * Math.cos(am))} ${f1(cy + ry * b * Math.sin(am))} ${f1(p1[0])} ${f1(p1[1])}`;
    }
    return d + ' Z';
  }

  // Лиственное дерево: x и base – низ ствола, s – масштаб
  // o: { leaf, trunk, h, rx, ry, seed, n, fruit, ground }
  function tree(x, base, s, o) {
    const trunk = o.trunk || '#b9835c';
    const h = o.h * s, rx = o.rx * s, ry = o.ry * s, tw = (o.tw || 15) * s;
    const cy = base - h - ry * 0.5;
    const T = `M${f1(x - tw * 1.35)} ${base} C${f1(x - tw * 0.7)} ${f1(base - 6 * s)} ${f1(x - tw * 0.7)} ${f1(base - h * 0.5)} ${f1(x - tw * 0.55)} ${f1(cy)} L${f1(x + tw * 0.55)} ${f1(cy)} C${f1(x + tw * 0.7)} ${f1(base - h * 0.5)} ${f1(x + tw * 0.7)} ${f1(base - 6 * s)} ${f1(x + tw * 1.35)} ${base} Z`;
    const C = crown(x, cy, rx, ry, o.n || 11, o.seed || 1);
    const r = rnd((o.seed || 1) * 7 + 3);
    const dk = DU.darken(o.leaf, 0.22), lt = DU.lighten(o.leaf, 0.35);
    let clumps = '';
    for (let i = 0; i < 4; i++) {
      const a = Math.PI * (0.05 + i * 0.45 + r() * 0.2);
      const px = x + Math.cos(a) * rx * 0.5, py = cy + Math.sin(a) * ry * 0.45 + ry * 0.12;
      clumps += `M${f1(px - 14 * s)} ${f1(py)} q${f1(12 * s)} ${f1(-12 * s)} ${f1(26 * s)} ${f1(-2 * s)} `;
    }
    let fruit = '';
    if (o.fruit) {
      for (let i = 0; i < (o.fruitN || 7); i++) {
        const a = r() * Math.PI * 2, k = Math.sqrt(r()) * 0.75;
        fruit += `<circle cx="${f1(x + Math.cos(a) * rx * k)}" cy="${f1(cy + Math.sin(a) * ry * k)}" r="${f1(6 * s)}" ${st(o.fruit, 1.6)}/>`;
      }
    }
    return `<ellipse cx="${x}" cy="${base + 2}" rx="${f1(rx * 0.75)}" ry="${f1(11 * s)}" fill="${o.ground || '#4d7a3a'}" opacity=".18"/>
      <path d="${T}" ${st(trunk)}/>${DU.edge(T, f1(-tw * 0.6), 0)}
      <path d="M${f1(x)} ${f1(cy + ry * 0.35)} L${f1(x - rx * 0.22)} ${f1(cy)} M${f1(x)} ${f1(cy + ry * 0.45)} L${f1(x + rx * 0.25)} ${f1(cy + ry * 0.05)}" ${line(DU.darken(trunk, 0.26), 5 * s)}/>
      <path d="${C}" ${st(o.leaf)}/>${DU.edge(C, f1(-rx * 0.16), f1(-ry * 0.18))}
      <path d="${clumps}" ${line(dk, 2.2, 0.55)}/>
      <path d="M${f1(x - rx * 0.62)} ${f1(cy - ry * 0.2)} q${f1(rx * 0.12)} ${f1(-ry * 0.42)} ${f1(rx * 0.5)} ${f1(-ry * 0.5)}" ${line(lt, 5 * s, 0.7)}/>
      ${fruit}`;
  }

  // Кустик: полукруглый с фестонами
  function bush(cx, base, w, h, color, seed) {
    const C = crown(cx, base - h * 0.45, w / 2, h * 0.55, 8, seed);
    return `<g clip-path="${DU.band(-600, base, -900, 1500)}"><path d="${C}" ${st(color)}/>${DU.edge(C, f1(-w * 0.1), f1(-h * 0.14))}</g>
      <path d="M${f1(cx - w * 0.48)} ${base} H${f1(cx + w * 0.48)}" ${line(DU.darken(color, 0.26), 2.2)}/>`;
  }

  // Цветы одним путем на цвет: list [x, y, color, r]
  function flowers(list, stem = '#5fae63') {
    const byColor = {};
    let stems = '', mid = '';
    for (const [x, y, c, r = 5] of list) {
      let d = byColor[c] || '';
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const px = x + r * 0.95 * Math.cos(a), py = y + r * 0.95 * Math.sin(a);
        d += `M${f1(px - r * 0.62)} ${f1(py)} a${f1(r * 0.62)} ${f1(r * 0.62)} 0 1 0 ${f1(r * 1.24)} 0 a${f1(r * 0.62)} ${f1(r * 0.62)} 0 1 0 ${f1(-r * 1.24)} 0 `;
      }
      byColor[c] = d;
      stems += `M${x} ${f1(y + r)} q${f1(-r * 0.3)} ${f1(r * 1.6)} ${f1(r * 0.2)} ${f1(r * 3.2)} `;
      mid += `M${f1(x - r * 0.45)} ${y} a${f1(r * 0.45)} ${f1(r * 0.45)} 0 1 0 ${f1(r * 0.9)} 0 a${f1(r * 0.45)} ${f1(r * 0.45)} 0 1 0 ${f1(-r * 0.9)} 0 `;
    }
    return `<path d="${stems}" ${line(stem, 2.4)}/>` +
      Object.keys(byColor).map((c) => `<path d="${byColor[c]}" ${st(c, 1.4)}/>`).join('') +
      `<path d="${mid}" ${st('#ffd84d', 1.2)}/>`;
  }

  // Пучки травы одним путем
  function tufts(list, color) {
    let d = '';
    for (const [x, y, s = 1] of list) d += `M${f1(x - 7 * s)} ${y} q${f1(1 * s)} ${f1(-8 * s)} ${f1(-3 * s)} ${f1(-14 * s)} M${x} ${y} q${f1(-1 * s)} ${f1(-11 * s)} ${f1(2 * s)} ${f1(-19 * s)} M${f1(x + 7 * s)} ${y} q${f1(0)} ${f1(-8 * s)} ${f1(5 * s)} ${f1(-13 * s)} `;
    return `<path d="${d}" ${line(color, 2.4)}/>`;
  }

  // Солнце: лучи медленно вращаются
  function sun(cx, cy, r, rot = true) {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      rays += `M${f1(cx + Math.cos(a) * r * 1.28)} ${f1(cy + Math.sin(a) * r * 1.28)} L${f1(cx + Math.cos(a) * r * 1.55)} ${f1(cy + Math.sin(a) * r * 1.55)} `;
    }
    return `<circle cx="${cx}" cy="${cy}" r="${f1(r * 1.16)}" fill="#fff6c4" opacity=".7"/>
      <g><path d="${rays}" ${line('#ffd65c', 7)}/>${rot ? loop('rotate', `0 ${cx} ${cy}`, `360 ${cx} ${cy}`, 90) : ''}</g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffe27a" stroke="#f3b94e" stroke-width="2.4"/>
      <path d="M${f1(cx - r * 0.6)} ${f1(cy - r * 0.15)} a${f1(r * 0.62)} ${f1(r * 0.62)} 0 0 1 ${f1(r * 0.5)} ${f1(-r * 0.45)}" ${line('#fff7cf', 5, 0.9)}/>`;
  }

  // Бабочка порхает по петле
  function butterfly(path, dur, c, b0 = 0) {
    const W = 'M0 0 C-5 -13 -17 -16 -16 -5 C-15 1 -7 3 0 0 Z M0 1 C-6 6 -13 12 -9 15 C-5 17 -2 9 0 1 Z';
    return `<g><animateMotion path="${path}" dur="${dur}s"${beg(b0)} repeatCount="indefinite"/>
      <g>${swing('scale', '1 1', '.35 1', 0.36)}<path d="${W}" ${st(c, 1.4)}/><path d="${DU.mirror(W, 0)}" ${st(c, 1.4)}/></g>
      <ellipse cx="0" cy="3" rx="2.2" ry="7" fill="#6b4a5c"/></g>`;
  }

  // Тень куклы на земле
  const dollShadow = (c, o = 0.22) => `<ellipse cx="300" cy="879" rx="92" ry="13" fill="${c}" opacity="${o}"/>`;

  // Падающий слой (дождь, снег): узор повторяется со сдвигом (dx, P), слой едет на этот сдвиг
  // и начинается заново, так петля не видна. mk(x, y, k) – подпуть одной капли.
  function fall(n, P, dx, seed, mk) {
    const r = rnd(seed), base = [];
    for (let i = 0; i < n; i++) base.push([-1100 + r() * 2800, r() * P, r()]);
    let d = '';
    for (let k = -Math.ceil(500 / P) - 1; k * P < 1400; k++) {
      for (const [x, y, q] of base) {
        const X = x + k * dx, Y = y + k * P;
        if (X > -820 && X < 1420 && Y > -520 && Y < 1420) d += mk(f1(X), f1(Y), q);
      }
    }
    return d;
  }
  const dot = (x, y, r) => `M${f1(x - r)} ${y} a${r} ${r} 0 1 0 ${f1(2 * r)} 0 a${r} ${r} 0 1 0 ${f1(-2 * r)} 0 `;

  // Кленовый лист вокруг (0, 0), размер около 24
  const MAPLE = 'M0 5 L-3 4 L-9 6.5 L-7 2 L-12 -2 L-7 -3 L-8.5 -8.5 L-3 -5.5 L0 -12 L3 -5.5 L8.5 -8.5 L7 -3 L12 -2 L7 2 L9 6.5 L3 4 Z';
  const OVAL = 'M-8 0 C-4 -6 4 -6 8 0 C4 6 -4 6 -8 0 Z';

  // ================= Парк =================
  function park() {
    const sky = vgrad('sc-park-sky', -400, 620, [[0, '#8ccdf8'], [0.55, '#bfe5fd'], [1, '#e9f8ff']]);
    const grass = vgrad('sc-park-grass', 620, 1100, [[0, '#b2e297'], [1, '#8fd27a']]);
    const r = rnd(11);

    // дальние холмы и деревья на них
    const hill1 = 'M-800 590 C-560 520 -300 528 -90 566 C80 536 250 528 420 552 C600 520 860 512 1100 548 C1220 530 1330 540 1400 556 V700 H-800 Z';
    const hill2 = 'M-800 626 C-600 586 -380 590 -160 612 C60 594 200 598 300 606 C420 596 600 590 800 608 C1000 588 1240 592 1400 612 V720 H-800 Z';
    let far = '';
    for (const [x, b, s, c] of [[-560, 568, 0.42, '#86c873'], [-470, 572, 0.32, '#9ad283'], [-220, 572, 0.38, '#86c873'], [150, 556, 0.26, '#a3d78b'], [205, 552, 0.2, '#a3d78b'], [430, 556, 0.24, '#a3d78b'], [800, 560, 0.4, '#86c873'], [890, 566, 0.3, '#9ad283'], [1160, 560, 0.42, '#86c873']]) {
      far += tree(x, b, s, { leaf: c, h: 80, rx: 90, ry: 80, seed: x * 3 + 7, n: 9 });
    }

    // дорожка от горизонта к ногам
    const path = 'M284 612 C272 660 232 720 186 790 C150 846 118 930 96 1400 H520 C496 930 458 846 420 790 C376 724 328 660 316 612 Z';

    // скамейка справа
    const bench = (x, y) => {
      const wood = '#f2b384', iron = '#8c86a6';
      const seat = `M${x} ${y} H${x + 190} V${y + 15} H${x} Z`;
      const b1 = `M${x + 4} ${y - 60} H${x + 186} V${y - 43} H${x + 4} Z`;
      const b2 = `M${x + 4} ${y - 35} H${x + 186} V${y - 19} H${x + 4} Z`;
      return `<ellipse cx="${x + 95}" cy="${y + 58}" rx="112" ry="10" fill="#4d7a3a" opacity=".18"/>
        <path d="M${x + 22} ${y - 68} V${y + 58} M${x + 168} ${y - 68} V${y + 58}" ${line(iron, 9)}/>
        <path d="M${x + 22} ${y - 68} V${y + 58} M${x + 168} ${y - 68} V${y + 58}" ${line(DU.lighten(iron, 0.3), 4)}/>
        <path d="${b1}" ${st(wood)}/><path d="${b2}" ${st(wood)}/>${DU.edge(b1, -4, -4)}${DU.edge(b2, -4, -4)}
        <path d="${seat}" ${st(wood)}/>${DU.edge(seat, -4, -5)}`;
    };

    // клумба: бортик из светлого камня, земля, цветы с листиками
    const bed = (cx, cy, rx, ry, cols, seed) => {
      const rr = rnd(seed), list = [];
      // два ряда по всей клумбе: задний выше и мельче
      for (let i = 0; i < 12; i++) {
        const back = i % 2 === 0, t = i / 11 - 0.5;
        const w = back ? 0.62 : 0.74;
        list.push([f1(cx + t * 2 * rx * w + (rr() - 0.5) * 10), f1(cy - (back ? 30 : 14) + (rr() - 0.5) * 6 + Math.abs(t) * (back ? 10 : -4)), cols[i % cols.length], (back ? 7.5 : 9) + rr() * 2]);
      }
      list.sort((a, b) => a[1] - b[1]);
      let leaves = '';
      for (const [x, y, , s] of list) leaves += `M${x} ${f1(y + s * 2.2)} q-9 -6 -14 1 q8 4 14 -1 Z M${x} ${f1(y + s * 1.6)} q9 -6 14 1 q-8 4 -14 -1 Z `;
      const E = (a, b) => `M${cx - a} ${cy} a${a} ${b} 0 1 0 ${2 * a} 0 a${a} ${b} 0 1 0 ${-2 * a} 0 Z`;
      return `<path d="${E(rx, ry)}" ${st('#f1e6d8', 2.2, 0.3)}/>
        <path d="${E(rx - 12, ry - 8)}" ${st('#b98863', 2, 0.25)}/>
        ${flowers(list)}<path d="${leaves}" ${st('#6cbd62', 1.4)}/>`;
    };

    // россыпь мелких цветов и травы
    const dots = [];
    for (let i = 0; i < 26; i++) {
      const y = 640 + r() * 280, side = r() < 0.5 ? -1 : 1;
      dots.push([f1(300 + side * (170 + r() * 560)), f1(y), ['#ffffff', '#ffd84d', '#ff9fc6', '#ffffff'][i % 4], 3 + (y - 620) / 90]);
    }
    const tf = [];
    for (let i = 0; i < 22; i++) {
      const y = 650 + r() * 330, side = i % 2 ? -1 : 1;
      tf.push([f1(300 + side * (150 + r() * 560)), f1(y), 0.6 + (y - 640) / 400]);
    }

    return `
      ${BIG(sky)}
      ${sun(92, 196, 40)}
      <g>${swing('translate', '0 0', '40 0', 26)}${cloud(410, 236, 0.75)}${cloud(-560, 160, 1)}</g>
      <g>${swing('translate', '0 0', '-30 0', 32, 9)}${cloud(-190, 330, 0.62)}${cloud(860, 250, 0.9)}${cloud(250, -10, 0.7)}</g>
      <path d="${hill1}" ${st('#c2e8a8', 2.2, 0.18)}/>
      ${far}
      <path d="${hill2}" ${st('#b4e19a', 2.2, 0.18)}/>
      ${BIG(grass, 640)}
      <path d="M-800 640 H1400" ${line('#9fd086', 2)}/>
      <path d="${path}" ${st('#f4e3c1', 2.2, 0.2)}/>
      <path d="M296 640 q-6 30 -20 52 M318 690 q-6 34 -28 64 M276 760 q-12 36 -44 60 M352 818 q-6 30 -30 50" ${line('#e2c99d', 3, 0.8)}/>
      ${tree(-250, 712, 0.78, { leaf: '#7fc96f', h: 170, rx: 165, ry: 140, seed: 5 })}
      ${tree(900, 704, 0.82, { leaf: '#8ccf72', h: 170, rx: 165, ry: 140, seed: 8, fruit: '#ff8a8a' })}
      ${tree(28, 742, 1, { leaf: '#86cd72', h: 190, rx: 165, ry: 140, seed: 3 })}
      ${tree(664, 724, 0.96, { leaf: '#7fc76b', h: 190, rx: 160, ry: 138, seed: 4, fruit: '#ff9a9a', fruitN: 6 })}
      ${bench(452, 752)}
      ${tufts(tf, '#79bd62')}
      ${flowers(dots)}
      ${bed(40, 856, 124, 38, ['#ff8fb8', '#ffd84d', '#ffffff', '#ff7a7a'], 21)}
      ${bed(616, 876, 120, 36, ['#c9a7f2', '#ff8fb8', '#ffffff', '#ffd84d'], 31)}
      ${bed(-420, 820, 130, 38, ['#ffd84d', '#ff7a7a', '#ffffff'], 41)}
      ${bed(1010, 830, 130, 38, ['#ff8fb8', '#c9a7f2', '#ffd84d'], 51)}
      ${dollShadow('#4d7a3a', 0.2)}
      <g transform="translate(-60 690)">${butterfly('M0 0 C40 -40 90 10 60 40 C30 70 -40 40 0 0 Z', 9, '#ffb2d6')}</g>
      <g transform="translate(120 600)">${butterfly('M0 0 C-30 -30 -80 -10 -60 30 C-40 60 30 40 0 0 Z', 11, '#ffd56a', 4)}</g>
      <g transform="translate(540 560)">${butterfly('M0 0 C30 -40 80 -20 70 20 C60 50 -20 40 0 0 Z', 10, '#a9d8ff', 2)}</g>`;
  }
  DU.scene({ id: 'park', name: 'Парк', draw: once(park) });

  // ================= Пляж =================
  function beach() {
    const sky = vgrad('sc-beach-sky', -400, 480, [[0, '#7fcdf7'], [0.6, '#bde8fc'], [1, '#e8f8ff']]);
    const sea = vgrad('sc-beach-sea', 480, 660, [[0, '#4fb7d8'], [1, '#8ee0e6']]);
    const sand = vgrad('sc-beach-sand', 640, 1100, [[0, '#fbe7bb'], [1, '#f4d199']]);
    const r = rnd(23);

    // волны: короткие белые дуги, ряды ближе – крупнее
    const waveRow = (y, s, n, seed) => {
      const rr = rnd(seed);
      let d = '';
      for (let i = 0; i < n; i++) {
        const x = -800 + (i + rr() * 0.6) * (2200 / n);
        d += `M${f1(x)} ${y + f1(rr() * 10)} q${f1(8 * s)} ${f1(-6 * s)} ${f1(16 * s)} 0 q${f1(8 * s)} ${f1(-6 * s)} ${f1(16 * s)} 0 `;
      }
      return d;
    };

    // пальма: ствол кольцами, листья веером
    const palm = (x, y, s, lean, seed) => {
      const tx = x + lean * s, ty = y - 470 * s;
      const T = `M${x - 20 * s} ${y} C${x - 10 * s} ${y - 200 * s} ${tx - 60 * s} ${ty + 160 * s} ${tx - 12 * s} ${ty} L${tx + 12 * s} ${ty + 4 * s} C${tx - 34 * s} ${ty + 170 * s} ${x + 16 * s} ${y - 200 * s} ${x + 22 * s} ${y} Z`;
      let rings = '';
      for (let i = 1; i < 11; i++) {
        const t = i / 11, cx = x + (tx - x) * Math.pow(t, 1.6) - Math.sin(t * Math.PI) * 30 * s * Math.sign(lean || 1), cy = y + (ty - y) * t;
        rings += `M${f1(cx - 16 * s * (1 - t * 0.35))} ${f1(cy + 4 * s)} q${f1(16 * s)} ${f1(8 * s)} ${f1(32 * s * (1 - t * 0.35))} 0 `;
      }
      // лист: дуга от макушки, кончик свисает; низ листа зубчиками
      let mids = '';
      const frond = (ang, len, droop, wd = 1) => {
        const a = (ang * Math.PI) / 180, ex = tx + Math.cos(a) * len * s, ey = ty + Math.sin(a) * len * s + droop * s;
        const mx = tx + Math.cos(a) * len * 0.5 * s, my = ty + Math.sin(a) * len * 0.5 * s - 46 * s;
        const W = 30 * s * wd, side = Math.cos(a) < 0 ? -1 : 1;
        const nx = -Math.sin(a) * W * side, ny = -Math.abs(Math.cos(a)) * W;
        mids += `M${f1(tx)} ${f1(ty)} Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)} `;
        // нижний край зубчиками: точки по средней линии, сдвинутые вниз
        let low = '';
        const K = 6;
        for (let k = K - 1; k >= 0; k--) {
          const t = k / K, t2 = (k + 0.5) / K;
          const q = (tt) => [(1 - tt) * (1 - tt) * tx + 2 * (1 - tt) * tt * mx + tt * tt * ex, (1 - tt) * (1 - tt) * ty + 2 * (1 - tt) * tt * my + tt * tt * ey];
          const [px, py] = q(t), [hx, hy] = q(t2);
          const dep = W * 0.9 * Math.sin(Math.PI * Math.min(1, t2 * 1.1));
          low += ` L${f1(hx - nx / W * dep * 0.3)} ${f1(hy + dep)} L${f1(px)} ${f1(py + 2)}`;
        }
        return `M${f1(tx)} ${f1(ty)} Q${f1(mx + nx * 0.5)} ${f1(my + ny * 0.5)} ${f1(ex)} ${f1(ey)}${low} Z`;
      };
      const fr = [[198, 170, 90], [232, 150, 50], [268, 110, 30], [300, 140, 50], [338, 165, 90], [160, 130, 110, 0.8], [18, 130, 110, 0.8]].map(([a, l, d, w]) => frond(a, l, d, w)).join(' ');
      const leaf = '#5fbf7a';
      return `<ellipse cx="${x + 10}" cy="${y + 4}" rx="${f1(70 * s)}" ry="${f1(10 * s)}" fill="#c99a52" opacity=".25"/>
        <path d="${T}" ${st('#d6a26b')}/>${DU.edge(T, f1(-8 * s), 0)}
        <path d="${rings}" ${line('#ad7b4c', 2, 0.7)}/>
        <path d="${fr}" ${st(leaf)}/>${DU.edge(fr, -6, -8)}
        <path d="${mids}" ${line(DU.darken(leaf, 0.3), 2, 0.6)}/>
        <circle cx="${f1(tx - 10 * s)}" cy="${f1(ty + 14 * s)}" r="${f1(12 * s)}" ${st('#9b6541')}/>
        <circle cx="${f1(tx + 12 * s)}" cy="${f1(ty + 16 * s)}" r="${f1(12 * s)}" ${st('#a8714b')}/>`;
    };

    // зонтик: купол с фестонами по низу, дольки через одну белые; y – низ купола
    const umbrella = (x, y, w) => {
      const h = w * 0.34, n = 6, ax = x, ay = y - h;
      const xk = (k) => x - w / 2 + (k * w) / n;
      const bnd = (k) => `${f1(x + (xk(k) - x) * 1.12)} ${f1(y - h * 0.55)}`;
      let dome = `M${x - w / 2} ${y} C${x - w / 2} ${f1(y - h * 0.75)} ${f1(x - w * 0.26)} ${f1(ay)} ${x} ${f1(ay)} C${f1(x + w * 0.26)} ${f1(ay)} ${x + w / 2} ${f1(y - h * 0.75)} ${x + w / 2} ${y}`;
      for (let i = n; i > 0; i--) dome += ` Q${f1(xk(i) - w / n / 2)} ${y + 18} ${f1(xk(i - 1))} ${y}`;
      dome += ' Z';
      let gores = '', ribs = '';
      for (let i = 1; i < n; i += 2) gores += `M${ax} ${f1(ay)} Q${bnd(i)} ${f1(xk(i))} ${y} Q${f1(xk(i) + w / n / 2)} ${y + 18} ${f1(xk(i + 1))} ${y} Q${bnd(i + 1)} ${ax} ${f1(ay)} Z `;
      for (let i = 1; i < n; i++) ribs += `M${ax} ${f1(ay)} Q${bnd(i)} ${f1(xk(i))} ${y} `;
      return `<ellipse cx="${x + 30}" cy="${y + 372}" rx="150" ry="16" fill="#b88a4a" opacity=".16"/>
        <path d="M${x} ${f1(ay - 10)} L${x + 22} ${y + 372}" ${line('#a98c7a', 8)}/><path d="M${x} ${f1(ay - 10)} L${x + 22} ${y + 372}" ${line('#f4ece2', 4)}/>
        <path d="${dome}" ${st('#ff8a9a', 2.4, 0.3)}/>
        <path d="${gores}" fill="#ffffff" clip-path="${DU.clip(dome)}"/>
        <path d="${ribs}" ${line('#d7697c', 1.8, 0.6)}/>
        ${DU.edge(dome, -16, -12)}
        <path d="${dome}" fill="none" stroke="${DU.darken('#ff8a9a', 0.3)}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${f1(ay - 12)}" r="7" ${st('#ffd84d')}/>`;
    };

    const starfish = (x, y, s, c, rot) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * 0.6})" d="${DU.starPath(0, 0, 20).replace(/L/g, ' L')}" ${st(c, 2.2 / s)} stroke-width="${f1(2.6 / s)}"/>`;
    const shell = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C-14 -2 -16 -18 -6 -24 C-2 -26 2 -26 6 -24 C16 -18 14 -2 0 0 Z" ${st(c, 1.8)}/><path d="M0 -1 L-8 -20 M0 -1 L0 -25 M0 -1 L8 -20" ${line(DU.darken(c, 0.25), 1.4)}/></g>`;

    // ведерко с лопаткой
    const bucket = (x, y) => {
      const B = `M${x - 30} ${y - 50} L${x + 30} ${y - 50} L${x + 22} ${y} L${x - 22} ${y} Z`;
      return `<ellipse cx="${x + 6}" cy="${y + 2}" rx="38" ry="7" fill="#c99a52" opacity=".3"/>
        <path d="M${x + 18} ${y - 90} L${x + 34} ${y - 10}" ${line('#5a8fd6', 6)}/>
        <path d="M${x + 30} ${y - 24} C${x + 22} ${y - 6} ${x + 30} ${y + 4} ${x + 42} ${y + 2} C${x + 50} ${y - 8} ${x + 46} ${y - 24} ${x + 30} ${y - 24} Z" ${st('#7fb6f0')}/>
        <path d="${B}" ${st('#ffd84d')}/>${DU.edge(B, -6, -3)}
        <ellipse cx="${x}" cy="${y - 50}" rx="30" ry="7" ${st('#ffe78a')}/>
        <path d="M${x - 28} ${y - 50} C${x - 28} ${y - 84} ${x + 28} ${y - 84} ${x + 28} ${y - 50}" ${line('#c9a23e', 3)}/>`;
    };

    // чайки
    const gull = (s) => `<path d="M${-20 * s} 0 Q${-10 * s} ${-10 * s} 0 0 Q${10 * s} ${-10 * s} ${20 * s} 0" ${line('#5d6f8f', 2.6)}/>`;

    let pebbles = '';
    for (let i = 0; i < 30; i++) {
      const y = 670 + r() * 400, x = 300 + (r() < 0.5 ? -1 : 1) * (130 + r() * 650);
      pebbles += `M${f1(x)} ${f1(y)} q3 -3 6 0 `;
    }

    const foam = 'M-800 642 C-740 630 -700 652 -640 640 C-580 628 -540 652 -480 640 C-420 628 -380 652 -320 640 C-260 628 -220 652 -160 640 C-100 628 -60 652 0 640 C60 628 100 652 160 640 C220 628 260 652 320 640 C380 628 420 652 480 640 C540 628 580 652 640 640 C700 628 740 652 800 640 C860 628 900 652 960 640 C1020 628 1060 652 1120 640 C1180 628 1220 652 1280 640 C1340 628 1380 652 1440 640 V680 H-800 Z';

    return `
      ${BIG(sky)}
      ${sun(512, 208, 38)}
      <g>${swing('translate', '0 0', '36 0', 28)}${cloud(-120, 280, 0.66)}${cloud(-600, 180, 0.9)}${cloud(780, 150, 0.8)}</g>
      <g>${swing('translate', '0 0', '-24 0', 34, 12)}${cloud(330, 70, 0.55)}${cloud(1040, 300, 0.6)}</g>
      <g transform="translate(140 150)"><g>${swing('translate', '0 0', '24 -10', 7)}${gull(1)}<g transform="translate(40 26)">${gull(0.75)}</g></g></g>
      <g transform="translate(700 120)"><g>${swing('translate', '0 0', '-20 8', 8, 3)}${gull(0.9)}</g></g>
      <rect x="-800" y="480" width="2200" height="200" fill="${sea}"/>
      <path d="M-800 480 H1400" ${line('#4aa7c9', 2.4)}/>
      <g transform="translate(96 470)"><g>${swing('translate', '0 0', '0 -4', 3.2)}
        <path d="M-26 0 H26 L18 12 H-18 Z" ${st('#ff9c7a')}/>
        <path d="M0 -4 V-60 L22 -6 Z" ${st('#ffffff', 2, 0.3)}/><path d="M-3 -4 V-50 L-20 -6 Z" ${st('#ffe27a', 2)}/></g></g>
      <g>${swing('translate', '0 0', '18 0', 6)}<path d="${waveRow(504, 0.6, 26, 3)}" ${line('#e9fbff', 2, 0.8)}/></g>
      <g>${swing('translate', '0 0', '-22 0', 7, 2)}<path d="${waveRow(540, 0.85, 22, 4)}" ${line('#f1fdff', 2.4, 0.85)}/></g>
      <g>${swing('translate', '0 0', '26 0', 8, 4)}<path d="${waveRow(586, 1.1, 18, 5)}" ${line('#ffffff', 2.8, 0.9)}/></g>
      ${BIG(sand, 646)}
      <path d="M-800 646 H1400 V678 C900 690 300 672 -800 686 Z" fill="#f0d39c"/>
      <g>${swing('translate', '0 0', '0 7', 4.5)}<path d="${foam}" transform="translate(0 -14)" fill="#ffffff" stroke="#bfe6ee" stroke-width="2.2" stroke-linejoin="round" opacity=".92"/></g>
      <path d="${pebbles}" ${line('#dcb57a', 2.2, 0.8)}/>
      ${palm(1010, 780, 0.95, -100, 2)}
      ${palm(-300, 790, 1, 110, 1)}
      ${palm(-40, 850, 1.04, 90, 3)}
      ${umbrella(590, 440, 290)}
      <path d="M494 806 L700 796 L760 852 L520 866 Z" ${st('#9fd8f5', 2.2, 0.3)}/>
      <path d="M506 816 L708 806 M514 832 L728 822 M520 848 L744 838" ${line('#ffffff', 6, 0.9)}/>
      ${bucket(110, 846)}
      ${starfish(452, 826, 1.15, '#ff9c84', 12)}
      ${starfish(-150, 860, 1.1, '#ffb04d', -8)}
      ${starfish(820, 760, 0.9, '#ffb04d', 20)}
      ${shell(200, 870, 1.2, '#ffd3de')}
      ${shell(380, 760, 0.9, '#fff1d8')}
      ${shell(40, 740, 0.9, '#ffd3de')}
      ${shell(-80, 930, 1.1, '#fff1d8')}
      ${shell(480, 900, 1.1, '#fff1d8')}
      ${dollShadow('#b88a4a', 0.22)}`;
  }
  DU.scene({ id: 'beach', name: 'Пляж', draw: once(beach) });

  // ================= Дождик =================
  function rain() {
    const sky = vgrad('sc-rain-sky', -400, 600, [[0, '#a7b3cc'], [1, '#dde3ee']]);
    const ground = vgrad('sc-rain-ground', 620, 1100, [[0, '#cdcbde'], [1, '#b9b7cf']]);

    // домик: стена, крыша, окна с теплым светом
    const house = (x, base, w, h, wall, roof, s = 1, seed = 1) => {
      const W = `M${x} ${base} V${base - h} H${x + w} V${base} Z`;
      const rh = w * 0.42;
      const R = `M${x - 18 * s} ${base - h + 4} L${x + w / 2} ${base - h - rh} L${x + w + 18 * s} ${base - h + 4} Z`;
      const win = (wx, wy, ww, wh) => `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="${4 * s}" ${st('#ffe9a8', 2.2, 0.35)}/>
        <path d="M${wx + ww / 2} ${wy} V${wy + wh} M${wx} ${wy + wh / 2} H${wx + ww}" ${line('#fffaf0', 4 * s)}/>
        <path d="M${f1(wx + ww * 0.2)} ${f1(wy + wh - 2)} a${f1(7 * s)} ${f1(7 * s)} 0 1 1 ${f1(14 * s)} 0 a${f1(8 * s)} ${f1(8 * s)} 0 1 1 ${f1(16 * s)} 0 a${f1(7 * s)} ${f1(7 * s)} 0 1 1 ${f1(14 * s)} 0 Z" ${st('#ff9fc0', 1.6)}/>
        <rect x="${f1(wx - 6 * s)}" y="${f1(wy + wh - 2)}" width="${f1(ww + 12 * s)}" height="${f1(14 * s)}" rx="3" ${st('#c99272', 1.8)}/>`;
      const ww = w * 0.24, wh = h * 0.22;
      const door = `M${x + w * 0.4} ${base} V${base - h * 0.36} Q${x + w * 0.5} ${base - h * 0.46} ${x + w * 0.6} ${base - h * 0.36} V${base} Z`;
      return `<rect x="${x + w * 0.64}" y="${base - h - rh * 0.9}" width="${w * 0.1}" height="${rh * 0.7}" ${st(DU.darken(roof, 0.08))}/>
        <path d="${W}" ${st(wall)}/>${DU.edge(W, -10 * s, 0)}
        <path d="${R}" ${st(roof)}/>${DU.edge(R, -8 * s, -6 * s)}
        ${win(x + w * 0.12, base - h * 0.78, ww, wh)}${win(x + w * 0.64, base - h * 0.78, ww, wh)}
        <path d="${door}" ${st(DU.darken(wall, 0.18))}/>
        <circle cx="${x + w * 0.56}" cy="${base - h * 0.17}" r="${3 * s}" fill="#ffe27a"/>
        <path d="M${x + w * 0.36} ${base} H${x + w * 0.64}" ${line(DU.darken(wall, 0.3), 6 * s)}/>`;
    };

    // фонарь горит
    const lamp = (x, base) => `<circle cx="${x}" cy="${base - 330}" r="56" fill="#fff3c4" opacity=".45"/>
      <path d="M${x} ${base} V${base - 300}" ${line('#7d7898', 9)}/><path d="M${x} ${base} V${base - 300}" ${line('#a19cbc', 4)}/>
      <path d="M${x - 16} ${base} H${x + 16}" ${line('#7d7898', 8)}/>
      <path d="M${x - 18} ${base - 306} L${x - 24} ${base - 350} H${x + 24} L${x + 18} ${base - 306} Z" ${st('#ffe9a8', 2.2, 0.4)}/>
      <path d="M${x - 30} ${base - 350} L${x} ${base - 372} L${x + 30} ${base - 350} Z" ${st('#8a84a8')}/>
      <path d="M${x - 22} ${base - 304} H${x + 22}" ${line('#8a84a8', 6)}/>`;

    // лужа и круги на воде
    const puddle = (cx, cy, rx, ry, b0) => {
      const P = `M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.1} ${cx - rx * 0.2} ${cy - ry * 0.9} ${cx + rx * 0.2} ${cy - ry} C${cx + rx * 0.9} ${cy - ry * 1.1} ${cx + rx * 1.05} ${cy - ry * 0.2} ${cx + rx} ${cy + ry * 0.2} C${cx + rx * 0.9} ${cy + ry} ${cx - rx * 0.6} ${cy + ry * 1.1} ${cx - rx} ${cy} Z`;
      const ring = (dx, dur, t) => `<g transform="translate(${f1(cx + dx)} ${cy})"><ellipse rx="${f1(rx * 0.42)}" ry="${f1(ry * 0.42)}" fill="none" stroke="#f4f9ff" stroke-width="2.4">
          <animateTransform attributeName="transform" type="scale" from=".1" to="1" dur="${dur}s"${beg(t)} repeatCount="indefinite"/>
          <animate attributeName="opacity" from="1" to="0" dur="${dur}s"${beg(t)} repeatCount="indefinite"/></ellipse></g>`;
      return `<path d="${P}" ${st('#a9c4e6', 2.2, 0.22)}/>
        <path d="M${f1(cx - rx * 0.6)} ${f1(cy - ry * 0.3)} q${f1(rx * 0.3)} ${f1(-ry * 0.3)} ${f1(rx * 0.6)} ${f1(-ry * 0.2)}" ${line('#e6f1ff', 4, 0.9)}/>
        ${ring(-rx * 0.25, 1.8, b0)}${ring(rx * 0.3, 2.2, b0 + 0.9)}`;
    };

    // капли дождя: три слоя, дальние мельче и медленнее
    const drops = (n, P, L, w, c, o, dur, seed) => {
      const d = fall(n, P, -P * 0.12, seed, (x, y) => `M${x} ${y} l${f1(-L * 0.12)} ${L} `);
      return `<g><path d="${d}" ${line(c, w, o)}/>${loop('translate', '0 0', `${f1(-P * 0.12)} ${P}`, dur)}</g>`;
    };
    // ближние капли – капельками
    const tears = (n, P, k, dur, seed) => {
      const d = fall(n, P, -P * 0.12, seed, (x, y) => `M${x} ${y} c${f1(-2 * k)} ${f1(6 * k)} ${f1(-5 * k)} ${f1(9 * k)} ${f1(-5 * k)} ${f1(12 * k)} a${f1(5 * k)} ${f1(5 * k)} 0 0 0 ${f1(10 * k)} 0 c0 ${f1(-3 * k)} ${f1(-3 * k)} ${f1(-6 * k)} ${f1(-5 * k)} ${f1(-12 * k)} Z `);
      return `<g><path d="${d}" fill="#a9c6ef" stroke="#7d9ccc" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>${loop('translate', '0 0', `${f1(-P * 0.12)} ${P}`, dur)}</g>`;
    };

    // плитка двора в перспективе
    let bricks = '';
    for (let y = 664, k = 0; y < 1400; k++, y += 34 + k * 14) bricks += `M-800 ${f1(y)} H1400 `;
    for (let k = -14; k <= 14; k++) bricks += `M${300 + k * 70} 640 L${300 + k * 300} 1400 `;

    return `
      ${BIG(sky)}
      <g>${swing('translate', '0 0', '30 0', 30)}${cloud(-640, 150, 1.4, '#eef1f7', '#b7c1d4')}${cloud(-260, 90, 1.2, '#f4f6fa', '#b7c1d4')}${cloud(180, -10, 1.3, '#eef1f7', '#b7c1d4')}${cloud(560, 100, 1.25, '#f4f6fa', '#b7c1d4')}${cloud(980, 60, 1.4, '#eef1f7', '#b7c1d4')}</g>
      <g>${swing('translate', '0 0', '-26 0', 24, 6)}${cloud(-460, 300, 0.8, '#e3e8f1', '#b0bacd')}${cloud(360, 250, 0.7, '#e3e8f1', '#b0bacd')}${cloud(800, 300, 0.85, '#e3e8f1', '#b0bacd')}${cloud(-40, 230, 0.6, '#e3e8f1', '#b0bacd')}</g>
      ${house(-640, 610, 170, 150, '#ead7f0', '#a99ad0', 0.8)}
      ${house(1020, 604, 180, 160, '#d7ebf2', '#8fb0d4', 0.8)}
      <path d="M-800 610 C-500 560 -200 590 100 570 C300 556 500 560 700 574 C1000 560 1200 590 1400 580 V640 H-800 Z" ${st('#a9cfa0', 2.2, 0.2)}/>
      ${bush(130, 620, 150, 60, '#93c58a', 7)}${bush(470, 616, 160, 56, '#8cc184', 9)}${bush(300, 618, 120, 34, '#9ccb92', 11)}
      ${BIG(ground, 620)}
      <path d="${bricks}" ${line('#b4b1ca', 2, 0.55)}/>
      <path d="M-800 640 H1400" ${line('#aeabc4', 3)}/>
      ${tree(-560, 680, 0.8, { leaf: '#86c47a', h: 170, rx: 140, ry: 120, seed: 9 })}
      ${tree(1080, 690, 0.85, { leaf: '#7dbd76', h: 170, rx: 140, ry: 120, seed: 12 })}
      ${house(-250, 664, 330, 320, '#ffd9b8', '#e98c86', 1, 1)}
      ${house(494, 664, 330, 320, '#cdeadf', '#7f9fd0', 1, 2)}
      ${lamp(128, 700)}
      ${puddle(40, 770, 110, 24, 0)}
      ${puddle(330, 676, 70, 12, 0.6)}
      ${puddle(560, 740, 90, 20, 1)}
      ${puddle(470, 930, 130, 30, 1.2)}
      ${puddle(-240, 840, 120, 26, 0.3)}
      ${puddle(860, 860, 120, 26, 1.6)}
      ${dollShadow('#5d5a7c', 0.2)}
      ${drops(40, 300, 16, 2, '#94a7ca', 0.7, 1.6, 31)}
      ${drops(30, 340, 24, 2.6, '#869dc6', 0.85, 1.1, 32)}
      ${tears(16, 400, 1.2, 0.9, 33)}`;
  }
  DU.scene({ id: 'rain', name: 'Дождик', draw: once(rain) });

  // ================= Зима =================
  function winter() {
    const sky = vgrad('sc-winter-sky', -400, 620, [[0, '#a9c3ec'], [0.6, '#d3e1f6'], [1, '#f4e8f2']]);
    const snow = vgrad('sc-winter-snow', 620, 1100, [[0, '#f2f6fd'], [1, '#e3ebf8']]);

    // елка ярусами со снегом на лапах
    // big – ближняя елка: у ярусов тень по краю, у дальних нет
    const fir = (x, base, s, c = '#5fae8c', big = false) => {
      let tiers = '', caps = '';
      const n = 4;
      for (let i = 0; i < n; i++) {
        const top = base - 60 * s - (i + 1) * 95 * s - 40 * s, bot = base - 60 * s - i * 95 * s;
        const w = (150 - i * 28) * s;
        const T = `M${x} ${f1(top)} C${f1(x - w * 0.3)} ${f1(top + 60 * s)} ${f1(x - w * 0.7)} ${f1(bot - 20 * s)} ${f1(x - w)} ${f1(bot)} Q${x} ${f1(bot + 22 * s)} ${f1(x + w)} ${f1(bot)} C${f1(x + w * 0.7)} ${f1(bot - 20 * s)} ${f1(x + w * 0.3)} ${f1(top + 60 * s)} ${x} ${f1(top)} Z`;
        tiers = `<path d="${T}" ${st(c)}/>${big ? DU.edge(T, f1(-w * 0.16), f1(-12 * s)) : ''}` + tiers;
        caps += `M${f1(x - w * 0.92)} ${f1(bot - 4 * s)} Q${f1(x - w * 0.7)} ${f1(bot - 30 * s)} ${f1(x - w * 0.42)} ${f1(bot - 10 * s)} Q${f1(x - w * 0.6)} ${f1(bot + 6 * s)} ${f1(x - w * 0.92)} ${f1(bot - 4 * s)} Z `;
        caps += `M${f1(x + w * 0.2)} ${f1(bot + 6 * s)} Q${f1(x + w * 0.5)} ${f1(bot - 26 * s)} ${f1(x + w * 0.86)} ${f1(bot - 2 * s)} Q${f1(x + w * 0.5)} ${f1(bot + 14 * s)} ${f1(x + w * 0.2)} ${f1(bot + 6 * s)} Z `;
      }
      const top = base - 60 * s - n * 95 * s - 40 * s;
      caps += `M${f1(x - 22 * s)} ${f1(top + 50 * s)} Q${x} ${f1(top - 6 * s)} ${f1(x + 22 * s)} ${f1(top + 50 * s)} Q${x} ${f1(top + 40 * s)} ${f1(x - 22 * s)} ${f1(top + 50 * s)} Z`;
      return `<ellipse cx="${x}" cy="${base + 2}" rx="${f1(120 * s)}" ry="${f1(12 * s)}" fill="#7d93c4" opacity=".22"/>
        <rect x="${f1(x - 14 * s)}" y="${f1(base - 70 * s)}" width="${f1(28 * s)}" height="${f1(70 * s)}" ${st('#a87a5a')}/>
        <g>${tiers}</g><path d="${caps}" ${st('#ffffff', 1.8, 0.3)}/>`;
    };

    // сугроб
    const SNOWSH = 'fill="#dbe5f5"';
    const drift = (cx, base, w, h) => {
      const top = `M${cx - w / 2} ${base} C${cx - w * 0.42} ${base - h * 0.7} ${cx - w * 0.2} ${base - h} ${cx} ${base - h} C${cx + w * 0.22} ${base - h} ${cx + w * 0.4} ${base - h * 0.6} ${cx + w / 2} ${base}`;
      const D = `${top} C${cx + w * 0.2} ${base + 10} ${cx - w * 0.2} ${base + 10} ${cx - w / 2} ${base} Z`;
      return `<path d="${D}" fill="#ffffff"/>${DU.edge(D, f1(-w * 0.1), f1(-h * 0.3), SNOWSH)}<path d="${top}" fill="none" stroke="#c4d3ea" stroke-width="2.2" stroke-linecap="round"/>`;
    };

    // снеговик
    const snowman = (x, base) => {
      const b1 = `M${x - 58} ${base - 52} a58 52 0 1 0 116 0 a58 52 0 1 0 -116 0 Z`;
      const b2 = `M${x - 42} ${base - 136} a42 40 0 1 0 84 0 a42 40 0 1 0 -84 0 Z`;
      const b3 = `M${x - 32} ${base - 202} a32 31 0 1 0 64 0 a32 31 0 1 0 -64 0 Z`;
      const snowS = 'fill="#ffffff" stroke="#b9c9e2" stroke-width="2.4" stroke-linejoin="round"';
      return `<ellipse cx="${x + 8}" cy="${base + 2}" rx="80" ry="12" fill="#7d93c4" opacity=".24"/>
        <path d="M${x - 36} ${base - 146} L${x - 86} ${base - 182} M${x - 70} ${base - 170} L${x - 78} ${base - 192} M${x + 36} ${base - 146} L${x + 88} ${base - 176} M${x + 72} ${base - 166} L${x + 92} ${base - 160}" ${line('#9b6c4c', 5)}/>
        <path d="${b1}" ${snowS}/>${DU.edge(b1, -12, -10, SNOWSH)}
        <path d="${b2}" ${snowS}/>${DU.edge(b2, -9, -8, SNOWSH)}
        <path d="${b3}" ${snowS}/>${DU.edge(b3, -7, -6, SNOWSH)}
        <path d="M${x - 34} ${base - 172} C${x - 20} ${base - 164} ${x + 20} ${base - 164} ${x + 34} ${base - 172} L${x + 34} ${base - 160} C${x + 20} ${base - 152} ${x - 20} ${base - 152} ${x - 34} ${base - 160} Z" ${st('#ff8a9a')}/>
        <path d="M${x + 14} ${base - 160} L${x + 22} ${base - 120} L${x + 34} ${base - 124} L${x + 26} ${base - 160} Z" ${st('#ff8a9a')}/>
        <path d="M${x - 30} ${base - 224} C${x - 28} ${base - 262} ${x + 28} ${base - 262} ${x + 30} ${base - 224} Z" ${st('#8fb8ee')}/>
        <path d="M${x - 33} ${base - 228} H${x + 33} V${base - 216} H${x - 33} Z" ${st('#c6dcfa')}/>
        <circle cx="${x}" cy="${base - 260}" r="10" ${st('#ffffff', 2, 0.3)}/>
        <circle cx="${x - 11}" cy="${base - 204}" r="3.8" fill="#3b3742"/><circle cx="${x + 11}" cy="${base - 204}" r="3.8" fill="#3b3742"/>
        <path d="M${x - 1} ${base - 196} L${x + 26} ${base - 190} L${x - 1} ${base - 188} Z" ${st('#ff9c42', 1.8)}/>
        <path d="M${x - 10} ${base - 182} Q${x} ${base - 176} ${x + 10} ${base - 182}" ${line('#3b3742', 2.6)}/>
        <circle cx="${x}" cy="${base - 130}" r="4.5" fill="#3b3742"/><circle cx="${x}" cy="${base - 110}" r="4.5" fill="#3b3742"/><circle cx="${x}" cy="${base - 70}" r="5" fill="#3b3742"/>`;
    };

    // домик с заснеженной крышей и дымком
    const cabin = (x, base) => {
      const W = `M${x} ${base} V${base - 180} H${x + 240} V${base} Z`;
      const R = `M${x - 26} ${base - 172} L${x + 120} ${base - 300} L${x + 266} ${base - 172} Z`;
      const S = `M${x - 34} ${base - 166} L${x + 120} ${base - 306} L${x + 274} ${base - 166} C${x + 260} ${base - 150} ${x + 246} ${base - 164} ${x + 230} ${base - 156} C${x + 210} ${base - 146} ${x + 190} ${base - 162} ${x + 160} ${base - 160} L${x + 120} ${base - 266} L${x + 60} ${base - 158} C${x + 30} ${base - 150} ${x} ${base - 162} ${x - 34} ${base - 166} Z`;
      let logs = '';
      for (let y = base - 160; y < base; y += 26) logs += `M${x + 4} ${y} H${x + 236} `;
      const puff = (dx, dur, t) => `<circle cx="${x + 186 + dx}" cy="${base - 300}" r="14" fill="#ffffff" stroke="#c9d6ea" stroke-width="2">
          <animateTransform attributeName="transform" type="translate" from="0 0" to="${30 + dx} -150" dur="${dur}s"${beg(t)} repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;.95;0" dur="${dur}s"${beg(t)} repeatCount="indefinite"/>
          <animate attributeName="r" from="10" to="30" dur="${dur}s"${beg(t)} repeatCount="indefinite"/></circle>`;
      return `<rect x="${x + 170}" y="${base - 300}" width="32" height="70" ${st('#c98f7a')}/>
        ${puff(0, 5, 0)}${puff(-6, 5, 1.7)}${puff(4, 5, 3.4)}
        <path d="${W}" ${st('#d99a72')}/>${DU.edge(W, -12, 0)}
        <path d="${logs}" ${line('#b97a55', 2, 0.6)}/>
        <path d="${R}" ${st('#c98a62')}/>
        <circle cx="${x + 120}" cy="${base - 214}" r="18" ${st('#ffe39a', 2.2, 0.35)}/>
        <path d="M${x + 102} ${base - 214} H${x + 138} M${x + 120} ${base - 232} V${base - 196}" ${line('#fff8ea', 3.5)}/>
        <path d="${S}" fill="#ffffff" stroke="#c4d3ea" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="${x + 30}" y="${base - 130}" width="70" height="62" rx="6" ${st('#ffe39a', 2.2, 0.35)}/>
        <path d="M${x + 65} ${base - 130} V${base - 68} M${x + 30} ${base - 99} H${x + 100}" ${line('#fff8ea', 5)}/>
        <path d="M${x + 24} ${base - 66} H${x + 106}" ${line('#ffffff', 9)}/>
        <path d="M${x + 140} ${base} V${base - 110} Q${x + 172} ${base - 136} ${x + 204} ${base - 110} V${base} Z" ${st('#a8634a')}/>
        <circle cx="${x + 192}" cy="${base - 54}" r="4" fill="#ffe27a"/>`;
    };

    // санки
    // санки: полоз загнут спереди (слева), веревка от загиба лежит на снегу
    const sled = (x, y) => {
      const seatD = `M${x} ${y - 34} H${x + 150} V${y - 18} H${x} Z`;
      return `<ellipse cx="${x + 70}" cy="${y + 10}" rx="86" ry="9" fill="#7d93c4" opacity=".22"/>
      <path d="M${x - 8} ${y - 24} C${x - 30} ${y - 18} ${x - 34} ${y + 6} ${x - 60} ${y + 8} C${x - 80} ${y + 10} ${x - 96} ${y + 3} ${x - 112} ${y + 8}" ${line('#e86a78', 3)}/>
      <path d="M${x + 160} ${y} H${x} C${x - 22} ${y} ${x - 26} ${y - 24} ${x - 10} ${y - 26}" ${line('#8c86a6', 5)}/>
      <path d="M${x + 20} ${y} V${y - 20} M${x + 130} ${y} V${y - 20}" ${line('#8c86a6', 5)}/>
      <path d="${seatD}" ${st('#ff7f8a')}/>${DU.edge(seatD, -4, -4)}`;
    };

    // снежинки: три слоя, каждый еще и покачивается
    const flakes = (n, P, rad, o, dur, sw, seed, b0) => {
      const d = fall(n, P, 0, seed, (x, y, q) => dot(x, y, f1(rad * (0.7 + q * 0.6))));
      return `<g>${swing('translate', '-14 0', '14 0', sw, b0)}<g><path d="${d}" fill="#ffffff" stroke="#b3c6e6" stroke-width="1.2" opacity="${o}"/>${loop('translate', '0 0', `0 ${P}`, dur, b0)}</g></g>`;
    };
    let stars = '';
    for (const [x, y, s] of [[60, 260, 9], [500, 330, 8], [-160, 420, 10], [760, 380, 9], [330, -60, 8], [140, 520, 7], [590, 500, 7]]) {
      stars += `M${x - s} ${y} H${x + s} M${x} ${y - s} V${y + s} M${f1(x - s * 0.7)} ${f1(y - s * 0.7)} L${f1(x + s * 0.7)} ${f1(y + s * 0.7)} M${f1(x - s * 0.7)} ${f1(y + s * 0.7)} L${f1(x + s * 0.7)} ${f1(y - s * 0.7)} `;
    }

    const hills = 'M-800 600 C-560 540 -320 548 -120 580 C80 552 240 548 420 566 C620 540 880 532 1100 566 C1240 548 1340 556 1400 570 V700 H-800 Z';
    let farFirs = '';
    for (const [x, b, s] of [[-620, 590, 0.3], [-540, 586, 0.24], [-300, 590, 0.28], [120, 576, 0.18], [175, 574, 0.14], [440, 574, 0.17], [780, 568, 0.3], [860, 572, 0.24], [1180, 566, 0.3]]) farFirs += fir(x, b, s, '#7fbfa5');

    return `
      ${BIG(sky)}
      <circle cx="96" cy="200" r="44" fill="#fff4d6" stroke="#f3d6a0" stroke-width="2.4"/>
      <g>${swing('translate', '0 0', '30 0', 30)}${cloud(390, 230, 0.7, '#ffffff', '#c3d3ec')}${cloud(-560, 170, 1, '#ffffff', '#c3d3ec')}${cloud(880, 230, 0.9, '#ffffff', '#c3d3ec')}</g>
      <path d="${hills}" fill="#f7f9fe" stroke="#c4d3ea" stroke-width="2.2" stroke-linejoin="round"/>
      ${farFirs}
      ${BIG(snow, 630)}
      <path d="M-800 630 C-500 612 -200 626 0 618 C200 610 400 612 600 622 C900 612 1200 626 1400 618" fill="none" stroke="#c4d3ea" stroke-width="2.2"/>
      ${fir(-470, 740, 0.95, undefined, true)}
      ${cabin(-340, 700)}
      ${fir(30, 740, 1.08, '#58a985', true)}
      ${fir(930, 730, 1.05, '#58a985', true)}
      ${fir(700, 700, 0.9, undefined, true)}
      ${drift(-60, 800, 300, 60)}${drift(180, 760, 200, 34)}${drift(760, 800, 320, 64)}${drift(1100, 790, 300, 56)}
      ${snowman(540, 836)}
      ${drift(-300, 880, 360, 70)}${drift(980, 900, 380, 70)}
      ${sled(10, 846)}
      <path d="M140 700 q20 -6 40 0 M420 690 q20 -6 40 0 M210 820 q30 -8 60 0 M380 960 q30 -8 60 0 M-100 980 q30 -8 60 0 M700 980 q30 -8 60 0" ${line('#c4d3ea', 2.4)}/>
      ${dollShadow('#6f86b8', 0.2)}
      <path d="${stars}" ${line('#ffffff', 3)}/>
      ${flakes(40, 300, 3, 0.75, 9, 5, 41, 0)}
      ${flakes(26, 340, 5, 0.9, 7, 4, 42, 1.5)}
      ${flakes(12, 380, 7.5, 0.95, 5.5, 3.4, 43, 0.7)}`;
  }
  DU.scene({ id: 'winter', name: 'Зима', draw: once(winter) });

  // ================= Осень =================
  function autumn() {
    const sky = vgrad('sc-autumn-sky', -400, 620, [[0, '#a9d2ef'], [0.6, '#d6e9f2'], [1, '#fdebd3']]);
    const grass = vgrad('sc-autumn-grass', 620, 1100, [[0, '#dcc77c'], [1, '#cdb064']]);
    const r = rnd(37);
    const LC = ['#ff9c42', '#ffc94d', '#ee6a4d', '#f6b24a'];

    // опавшие листья на земле: по пути на цвет
    const ground = {};
    for (let i = 0; i < 120; i++) {
      const y = 646 + Math.pow(r(), 0.9) * 420, x = -800 + r() * 2200;
      const s = 0.7 + (y - 640) / 260, a = r() * 180, c = LC[i % 4];
      ground[c] = (ground[c] || '') + `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${f1(s)} ${f1(s * 0.55)})" d="${i % 3 ? OVAL : MAPLE}"/>`;
    }
    const groundLeaves = Object.keys(ground).map((c) => `<g ${st(c, 1.6)}>${ground[c]}</g>`).join('');

    // кучки листьев
    const pile = (cx, base, w, h, seed) => {
      const rr = rnd(seed);
      const C = crown(cx, base - h * 0.4, w / 2, h * 0.6, 9, seed);
      let top = '';
      for (let i = 0; i < 9; i++) {
        const x = cx + (rr() - 0.5) * w * 0.8, y = base - h * (0.3 + rr() * 0.6);
        top += `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rr() * 360)}) scale(.9)" d="${MAPLE}" ${st(LC[i % 4], 1.6)}/>`;
      }
      return `<ellipse cx="${cx + 8}" cy="${base + 2}" rx="${f1(w * 0.5)}" ry="9" fill="#8a6a2a" opacity=".22"/>
        <g clip-path="${DU.band(-600, base, -900, 1500)}"><path d="${C}" ${st('#f29a4a')}/>${DU.edge(C, f1(-w * 0.1), -8)}</g>
        <path d="M${f1(cx - w * 0.41)} ${base} H${f1(cx + w * 0.41)}" ${line(DU.darken('#f29a4a', 0.26), 2.2)}/>${top}`;
    };

    // тыквы
    const pumpkin = (x, base, s, c = '#ff9c42') => {
      const P = `M${x} ${f1(base - 60 * s)} C${f1(x - 54 * s)} ${f1(base - 66 * s)} ${f1(x - 66 * s)} ${f1(base - 8 * s)} ${f1(x - 30 * s)} ${base} C${f1(x - 14 * s)} ${f1(base + 3 * s)} ${f1(x + 14 * s)} ${f1(base + 3 * s)} ${f1(x + 30 * s)} ${base} C${f1(x + 66 * s)} ${f1(base - 8 * s)} ${f1(x + 54 * s)} ${f1(base - 66 * s)} ${x} ${f1(base - 60 * s)} Z`;
      return `<ellipse cx="${x + 4}" cy="${base + 2}" rx="${f1(58 * s)}" ry="${f1(8 * s)}" fill="#8a6a2a" opacity=".22"/>
        <path d="${P}" ${st(c)}/>${DU.edge(P, f1(-10 * s), f1(-6 * s))}
        <path d="M${f1(x - 18 * s)} ${f1(base - 56 * s)} C${f1(x - 34 * s)} ${f1(base - 40 * s)} ${f1(x - 32 * s)} ${f1(base - 12 * s)} ${f1(x - 16 * s)} ${f1(base + 1 * s)} M${f1(x + 18 * s)} ${f1(base - 56 * s)} C${f1(x + 34 * s)} ${f1(base - 40 * s)} ${f1(x + 32 * s)} ${f1(base - 12 * s)} ${f1(x + 16 * s)} ${f1(base + 1 * s)} M${x} ${f1(base - 58 * s)} V${f1(base + 2 * s)}" ${line(DU.darken(c, 0.25), 2, 0.7)}/>
        <path d="M${f1(x - 4 * s)} ${f1(base - 58 * s)} C${f1(x - 2 * s)} ${f1(base - 72 * s)} ${f1(x + 4 * s)} ${f1(base - 78 * s)} ${f1(x + 12 * s)} ${f1(base - 80 * s)} L${f1(x + 14 * s)} ${f1(base - 72 * s)} C${f1(x + 8 * s)} ${f1(base - 70 * s)} ${f1(x + 5 * s)} ${f1(base - 64 * s)} ${f1(x + 5 * s)} ${f1(base - 58 * s)} Z" ${st('#8a9a4a', 1.8)}/>
        <path d="M${f1(x - 30 * s)} ${f1(base - 46 * s)} q${f1(-10 * s)} ${f1(10 * s)} ${f1(-8 * s)} ${f1(24 * s)}" ${line('#ffd2a0', 4 * s, 0.8)}/>`;
    };

    // грибы
    const shroom = (x, base, s, cap = '#c9744a') => {
      const stem = `M${f1(x - 10 * s)} ${base} C${f1(x - 12 * s)} ${f1(base - 20 * s)} ${f1(x - 9 * s)} ${f1(base - 34 * s)} ${f1(x - 8 * s)} ${f1(base - 40 * s)} H${f1(x + 8 * s)} C${f1(x + 9 * s)} ${f1(base - 34 * s)} ${f1(x + 12 * s)} ${f1(base - 20 * s)} ${f1(x + 10 * s)} ${base} Z`;
      const C = `M${f1(x - 34 * s)} ${f1(base - 36 * s)} C${f1(x - 32 * s)} ${f1(base - 66 * s)} ${f1(x + 32 * s)} ${f1(base - 66 * s)} ${f1(x + 34 * s)} ${f1(base - 36 * s)} C${f1(x + 16 * s)} ${f1(base - 30 * s)} ${f1(x - 16 * s)} ${f1(base - 30 * s)} ${f1(x - 34 * s)} ${f1(base - 36 * s)} Z`;
      return `<ellipse cx="${f1(x + 4 * s)}" cy="${base + 1}" rx="${f1(24 * s)}" ry="${f1(5 * s)}" fill="#8a6a2a" opacity=".22"/>
        <path d="${stem}" ${st('#f7ead2')}/>${DU.edge(stem, f1(-4 * s), 0)}<path d="${C}" ${st(cap)}/>${DU.edge(C, f1(-6 * s), f1(-5 * s))}
        <path d="M${f1(x - 20 * s)} ${f1(base - 50 * s)} q${f1(8 * s)} ${f1(-8 * s)} ${f1(18 * s)} ${f1(-8 * s)}" ${line(DU.lighten(cap, 0.45), 3.4 * s, 0.85)}/>`;
    };

    // падающие листья: каждый летит по своей змейке и поворачивается по ходу
    let falling = '';
    for (let i = 0; i < 26; i++) {
      // листья кучнее там, где экран бывает: x от -360 до 960
      const x = -360 + ((i * 331) % 1320) + r() * 60, dur = 10 + r() * 7, b0 = f1(r() * dur);
      const amp = 40 + r() * 50;
      let p = `M${f1(x)} -560`;
      for (let k = 0; k < 8; k++) p += ` q${f1((k % 2 ? -1 : 1) * amp)} 120 0 250`;
      falling += `<path d="${i % 3 ? MAPLE : OVAL}" transform="scale(${f1(1.5 + r() * 0.7)})" ${st(LC[i % 4], 1)}><animateMotion path="${p}" rotate="auto" dur="${f1(dur)}s" begin="-${b0}s" repeatCount="indefinite"/></path>`;
    }

    const hill1 = 'M-800 598 C-560 540 -300 546 -80 576 C120 548 260 548 440 562 C640 536 880 532 1100 562 C1240 546 1340 552 1400 566 V700 H-800 Z';
    let far = '';
    for (const [x, b, s, c] of [[-600, 584, 0.4, '#f6b24a'], [-480, 588, 0.3, '#ee7a4d'], [-250, 586, 0.36, '#ffc94d'], [150, 566, 0.24, '#f6b24a'], [430, 568, 0.22, '#ee8a4d'], [790, 568, 0.38, '#ffc94d'], [900, 572, 0.3, '#ee7a4d'], [1170, 566, 0.4, '#f6b24a']]) {
      far += tree(x, b, s, { leaf: c, h: 80, rx: 90, ry: 80, seed: x * 5 + 3, n: 9, trunk: '#a8775a', ground: '#8a6a2a' });
    }

    return `
      ${BIG(sky)}
      ${sun(94, 200, 36)}
      <g>${swing('translate', '0 0', '34 0', 28)}${cloud(400, 230, 0.7, '#fffaf4', '#e2cfc0')}${cloud(-560, 170, 1, '#fffaf4', '#e2cfc0')}${cloud(870, 240, 0.85, '#fffaf4', '#e2cfc0')}${cloud(230, -20, 0.7, '#fffaf4', '#e2cfc0')}</g>
      <path d="${hill1}" ${st('#e9d995', 2.2, 0.16)}/>
      ${far}
      ${BIG(grass, 630)}
      <path d="M-800 630 C-500 618 -200 626 0 620 C200 614 400 616 600 624 C900 616 1200 626 1400 620" fill="none" stroke="#c8b062" stroke-width="2"/>
      ${tree(-260, 716, 0.8, { leaf: '#ffc94d', h: 170, rx: 160, ry: 140, seed: 15, trunk: '#a8775a', ground: '#8a6a2a' })}
      ${tree(910, 708, 0.84, { leaf: '#ee7a4d', h: 170, rx: 160, ry: 140, seed: 18, trunk: '#a8775a', ground: '#8a6a2a' })}
      ${tree(26, 744, 1, { leaf: '#ff9c42', h: 190, rx: 165, ry: 140, seed: 13, trunk: '#a8775a', ground: '#8a6a2a' })}
      ${tree(624, 726, 0.96, { leaf: '#ffc94d', h: 190, rx: 160, ry: 138, seed: 14, trunk: '#a8775a', ground: '#8a6a2a' })}
      ${groundLeaves}
      ${pile(-120, 880, 220, 70, 61)}${pile(760, 870, 200, 60, 62)}
      ${shroom(520, 790, 1.1)}${shroom(560, 800, 0.8, '#e08a56')}${shroom(-330, 800, 1, '#c9744a')}
      ${pumpkin(90, 900, 1.25)}${pumpkin(10, 880, 0.9, '#ffb35c')}${pumpkin(170, 884, 0.7, '#f6c24a')}
      ${pumpkin(1040, 900, 1.1)}${pumpkin(1110, 890, 0.8, '#ffb35c')}
      ${dollShadow('#8a6a2a', 0.22)}
      ${falling}`;
  }
  DU.scene({ id: 'autumn', name: 'Осень', draw: once(autumn) });

  // ================= Спокойной ночи =================
  function night() {
    const wall = vgrad('sc-night-wall', -200, 640, [[0, '#5a5f9c'], [1, '#7478b6']]);
    const floor = vgrad('sc-night-floor', 640, 1100, [[0, '#a3849a'], [1, '#8b6d86']]);
    const win = vgrad('sc-night-win', 110, 400, [[0, '#283672'], [1, '#4a5ba0']]);
    DU.def('sc-night-glow', `<radialGradient id="sc-night-glow"><stop offset="0" stop-color="#ffe6a3" stop-opacity=".55"/><stop offset=".5" stop-color="#ffd98a" stop-opacity=".2"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`);
    const lc = '#4d5190';

    const star = (x, y, rr, c, tw) => `<path d="${DU.starPath(x, y, rr)}" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round">${tw ? blink(tw[0], tw[1], 0.2) : ''}</path>`;

    let panels = '';
    for (let x = -790; x < 1400; x += 140) panels += `M${x + 16} 494 h108 v118 h-108 Z `;
    let planks = '';
    const ys = [668, 700, 742, 796, 862, 940, 1030];
    ys.forEach((y, i) => {
      planks += `M-800 ${y} H1400 `;
      const prev = i ? ys[i - 1] : 646;
      for (let x = -800 + ((i * 97) % 230); x < 1400; x += 230) planks += `M${x} ${prev} V${y} `;
    });

    // гирлянда по верху стены
    let bulbs = '';
    const bc = ['#ffe27a', '#ffb3c7', '#b5e3ff', '#c7f0b0', '#ffd0a0'];
    let wire = 'M-800 40';
    for (let x = -800; x < 1400; x += 200) wire += ` Q${x + 100} 96 ${x + 200} 40`;
    let bi = 0;
    for (let x = -760; x < 1400; x += 50, bi++) {
      const t = ((x + 800) % 200) / 200, y = 40 + 56 * 2 * t * (1 - t) * 1 + 8;
      bulbs += `<g><path d="M${x} ${f1(y - 4)} l-6 4 c-4 10 0 20 6 20 c6 0 10 -10 6 -20 Z" fill="${bc[bi % 5]}" stroke="${DU.darken(bc[bi % 5], 0.3)}" stroke-width="1.6"/>${bi % 2 ? blink(2.4 + (bi % 3) * 0.7, (bi * 0.37) % 2, 0.45) : ''}</g>`;
    }

    // окно с луной и звездами
    const curtain = (x, flip) => {
      const d = 'M0 0 C30 0 56 0 70 0 C66 80 60 160 72 260 C60 290 30 300 0 296 C10 200 6 100 0 0 Z';
      const t = flip ? `translate(${x} 96) scale(-1 1)` : `translate(${x} 96)`;
      return `<g transform="${t}"><path d="${d}" fill="#b9a6ea" stroke="#7f6cb8" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M22 10 C26 100 24 190 26 286 M46 10 C48 100 46 190 52 280" fill="none" stroke="#9c88d6" stroke-width="2" opacity=".8"/>
        <path d="M2 150 C24 160 50 162 70 156" fill="none" stroke="#ffe27a" stroke-width="7" stroke-linecap="round"/></g>`;
    };
    const moon = 'M150 136 C126 140 112 164 118 188 C124 212 150 224 172 214 C152 214 136 198 134 176 C132 156 140 142 150 136 Z';

    // кровать справа: изголовье, матрас, одеяло со звездами, подушка, зайка
    const bed = (x, base) => {
      const head = `M${x} ${base} V${base - 300} C${x} ${base - 350} ${x + 80} ${base - 350} ${x + 80} ${base - 300} V${base} Z`;
      const foot = `M${x + 420} ${base} V${base - 200} C${x + 420} ${base - 236} ${x + 480} ${base - 236} ${x + 480} ${base - 200} V${base} Z`;
      const mat = `M${x + 60} ${base - 150} H${x + 440} V${base - 104} H${x + 60} Z`;
      const blanket = `M${x + 170} ${base - 160} C${x + 250} ${base - 176} ${x + 360} ${base - 172} ${x + 430} ${base - 160} L${x + 436} ${base - 56} C${x + 360} ${base - 44} ${x + 250} ${base - 48} ${x + 166} ${base - 60} Z`;
      const pillow = `M${x + 86} ${base - 158} C${x + 80} ${base - 196} ${x + 104} ${base - 206} ${x + 150} ${base - 200} C${x + 196} ${base - 196} ${x + 206} ${base - 186} ${x + 200} ${base - 156} C${x + 160} ${base - 148} ${x + 120} ${base - 148} ${x + 86} ${base - 158} Z`;
      let bstars = '';
      for (const [sx, sy] of [[220, -130], [290, -100], [360, -134], [400, -84], [250, -76], [330, -66]]) bstars += DU.starPath(x + sx, base + sy, 8) + ' ';
      // зайка на подушке
      const bx = x + 140, by = base - 176;
      const bun = `<path d="M${bx - 14} ${by - 30} C${bx - 26} ${by - 70} ${bx - 8} ${by - 78} ${bx - 4} ${by - 34} Z M${bx + 4} ${by - 34} C${bx + 8} ${by - 78} ${bx + 26} ${by - 70} ${bx + 14} ${by - 30} Z" ${st('#f4ecf6')}/>
        <path d="M${bx - 11} ${by - 38} C${bx - 18} ${by - 62} ${bx - 9} ${by - 66} ${bx - 7} ${by - 40} M${bx + 7} ${by - 40} C${bx + 9} ${by - 66} ${bx + 18} ${by - 62} ${bx + 11} ${by - 38}" ${line('#ffb3c7', 3)}/>
        <ellipse cx="${bx}" cy="${by + 10}" rx="26" ry="22" ${st('#f4ecf6')}/>
        <circle cx="${bx}" cy="${by - 20}" r="20" ${st('#f4ecf6')}/>
        <circle cx="${bx - 7}" cy="${by - 22}" r="2.6" fill="#4b3f5a"/><circle cx="${bx + 7}" cy="${by - 22}" r="2.6" fill="#4b3f5a"/>
        <path d="M${bx - 3} ${by - 15} q3 3 6 0" ${line('#c97a98', 1.8)}/>`;
      return `<ellipse cx="${x + 250}" cy="${base + 4}" rx="260" ry="14" fill="#3d2f4a" opacity=".25"/>
        <path d="${head}" ${st('#e9c6e6')}/>${DU.edge(head, -10, -6)}
        <path d="M${x + 96} ${base - 70} V${base} M${x + 400} ${base - 70} V${base}" ${line('#b98fb6', 14)}/>
        <path d="M${x + 60} ${base - 108} H${x + 440} V${base - 62} H${x + 60} Z" ${st('#e9c6e6')}/>${DU.edge(`M${x + 60} ${base - 108} H${x + 440} V${base - 62} H${x + 60} Z`, -6, -6)}
        <path d="${mat}" ${st('#f7f1fb')}/>
        <path d="${pillow}" ${st('#ffffff', 2.2, 0.3)}/>${DU.edge(pillow, -6, -5)}
        ${bun}
        <path d="${blanket}" ${st('#8fa6ea')}/>${DU.edge(blanket, -10, -8)}
        <path d="M${x + 168} ${base - 160} Q${x + 186} ${base - 165.5} ${x + 204} ${base - 166} C${x + 212} ${base - 140} ${x + 204} ${base - 110} ${x + 210} ${base - 84} C${x + 214} ${base - 70} ${x + 208} ${base - 60} ${x + 204} ${base - 55} Q${x + 184} ${base - 56} ${x + 166} ${base - 60} C${x + 158} ${base - 90} ${x + 158} ${base - 130} ${x + 168} ${base - 160} Z" ${st('#f7f1fb', 2, 0.3)}/>
        <path d="M${x + 195} ${base - 162} C${x + 202} ${base - 138} ${x + 195} ${base - 110} ${x + 200} ${base - 84} C${x + 203} ${base - 72} ${x + 199} ${base - 62} ${x + 196} ${base - 57}" ${line('#c9b8e6', 2, 0.8)}/>
        <path d="${bstars}" fill="#ffe27a" stroke="#e0b94a" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M${x + 168} ${base - 70} C${x + 250} ${base - 58} ${x + 360} ${base - 56} ${x + 434} ${base - 68}" ${line('#ffffff', 4, 0.6)}/>
        <path d="${foot}" ${st('#e9c6e6')}/>${DU.edge(foot, -8, -6)}
        <circle cx="${x + 40}" cy="${base - 300}" r="10" ${st('#ffe27a')}/>`;
    };

    // тумбочка с ночником-грибочком
    const lamp = (x, base) => {
      const T = `M${x - 70} ${base} V${base - 120} H${x + 70} V${base} Z`;
      const shade = `M${x - 44} ${base - 176} C${x - 44} ${base - 226} ${x + 44} ${base - 226} ${x + 44} ${base - 176} C${x + 20} ${base - 168} ${x - 20} ${base - 168} ${x - 44} ${base - 176} Z`;
      return `<circle cx="${x}" cy="${base - 190}" r="230" fill="url(#sc-night-glow)"/>
        <path d="${T}" ${st('#f2d2b6')}/>${DU.edge(T, -10, 0)}
        <path d="M${x - 70} ${base - 60} H${x + 70}" ${line('#c99f86', 2.2)}/>
        <circle cx="${x}" cy="${base - 90}" r="6" ${st('#e8bb45', 1.6)}/><circle cx="${x}" cy="${base - 30}" r="6" ${st('#e8bb45', 1.6)}/>
        <path d="M${x - 20} ${base - 120} C${x - 22} ${base - 140} ${x - 14} ${base - 166} ${x - 12} ${base - 176} H${x + 12} C${x + 14} ${base - 166} ${x + 22} ${base - 140} ${x + 20} ${base - 120} Z" ${st('#fff6e4')}/>
        <path d="${shade}" fill="#ffe7a0" stroke="#e5b65e" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="${x - 18}" cy="${base - 200}" r="7" fill="#ffffff" opacity=".7"/><circle cx="${x + 14}" cy="${base - 190}" r="5" fill="#ffffff" opacity=".7"/>
        <path d="M${x + 50} ${base - 142} C${x + 62} ${base - 142} ${x + 62} ${base - 126} ${x + 50} ${base - 126}" ${line(DU.darken('#9fd8f5', 0.26), 4.5)}/>
        <path d="M${x + 26} ${base - 146} H${x + 52} V${base - 124} Q${x + 52} ${base - 120} ${x + 48} ${base - 120} H${x + 30} Q${x + 26} ${base - 120} ${x + 26} ${base - 124} Z" ${st('#9fd8f5')}/>
        <ellipse cx="${x + 39}" cy="${base - 146}" rx="13" ry="3.5" ${st('#ffffff', 1.6, 0.25)}/>`;
    };

    // звезды-наклейки на стене, часть мерцает
    let wallStars = '';
    const ws = [[290, -40, 9], [520, 300, 10], [600, 80, 8], [-110, 300, 10], [-60, 150, 7], [700, 220, 9], [-300, 120, 9], [-200, 330, 7], [860, 120, 8], [1000, 300, 10], [1200, 160, 9], [-500, 260, 9], [-640, 120, 8], [470, 190, 7]];
    ws.forEach(([x, y, s], i) => { wallStars += star(x, y, s, '#fff1b0', i % 2 ? null : [3 + (i % 3), i * 0.4]); });

    // звезды в окне
    let winStars = '';
    [[60, 150, 6], [96, 300, 5], [180, 270, 6], [150, 340, 4], [64, 230, 4], [190, 140, 5]].forEach(([x, y, s], i) => { winStars += star(x, y, s, '#fff6c8', [2.2 + (i % 3) * 0.8, i * 0.5]); });

    // коврик
    let fluff = '';
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      fluff += dot(300 + 268 * Math.cos(a), f1(874 + 58 * Math.sin(a)), 13);
    }

    return `
      ${BIG(wall)}
      <rect x="-800" y="472" width="2200" height="166" fill="#6a6dad"/>
      <path d="${panels}" ${line('#8285c2', 3)}/>
      <rect x="-800" y="462" width="2200" height="14" rx="5" fill="#8a8ccb" stroke="${lc}" stroke-width="2"/>
      <rect x="-800" y="630" width="2200" height="18" fill="#8a8ccb" stroke="${lc}" stroke-width="2"/>
      <rect x="-800" y="647" width="2200" height="760" fill="${floor}"/>
      <path d="${planks}" ${line('#7d607a', 2, 0.45)}/>
      ${wallStars}
      <path d="${wire}" ${line('#3f427a', 2)}/>
      ${bulbs}
      <g>
        <rect x="18" y="104" width="196" height="300" rx="14" fill="#8a8ccb" stroke="${lc}" stroke-width="2.5"/>
        <rect x="32" y="118" width="168" height="272" rx="8" fill="${win}"/>
        <path d="${moon}" fill="#fff0a8" stroke="#e7c766" stroke-width="2" stroke-linejoin="round"/>
        ${winStars}
        <path d="M116 118 V390 M32 254 H200" stroke="#8a8ccb" stroke-width="8"/>
        <rect x="8" y="398" width="216" height="16" rx="6" fill="#9a9cd6" stroke="${lc}" stroke-width="2.5"/>
        <path d="M-6 92 H238" stroke="#3f427a" stroke-width="6" stroke-linecap="round"/>
        ${curtain(-6, false)}${curtain(238, true)}
      </g>
      <g>
        <rect x="-250" y="150" width="150" height="170" rx="10" fill="#f2e7fb" stroke="#4d5190" stroke-width="4"/>
        <path d="M-225 296 C-215 256 -195 256 -185 296 M-175 296 C-165 236 -145 236 -135 296" ${line('#9fd8f5', 8)}/>
        <path d="M-226 296 H-124" ${line('#b9e3c8', 8)}/>
        <path d="M-150 186 C-166 188 -174 204 -168 218 C-162 232 -144 236 -132 228 C-146 226 -156 214 -156 202 C-156 194 -154 190 -150 186 Z" fill="#fff0a8" stroke="#e7c766" stroke-width="2" stroke-linejoin="round"/>
      </g>
      ${lamp(60, 640)}
      ${bed(470, 820)}
      <ellipse cx="300" cy="874" rx="270" ry="60" fill="#9db0ea"/>
      <path d="${fluff}" fill="#9db0ea"/>
      <ellipse cx="300" cy="874" rx="226" ry="44" fill="none" stroke="#c3cff5" stroke-width="10" stroke-dasharray="2 16" stroke-linecap="round"/>
      <ellipse cx="300" cy="868" rx="110" ry="13" fill="#3d3a6e" opacity=".2"/>
      <g transform="translate(-260 840)">
        <path d="M0 0 C-8 -24 30 -30 54 -20 C70 -12 64 10 40 10 C24 10 6 8 0 0 Z" ${st('#ffb3c7')}/>
        <path d="M70 6 C62 -18 100 -24 124 -14 C140 -6 134 16 110 16 C94 16 76 14 70 6 Z" ${st('#ffb3c7')}/>
        <ellipse cx="16" cy="-6" rx="12" ry="6" fill="#e48aa6"/><ellipse cx="88" cy="0" rx="12" ry="6" fill="#e48aa6"/>
        <path d="M28 -22 C46 -30 66 -18 62 -2 C60 6 50 10 40 10 C34 0 30 -12 28 -22 Z M98 -16 C116 -24 136 -12 132 4 C130 12 120 16 110 16 C104 6 100 -6 98 -16 Z" ${st('#ff9fbe')}/>
        <path d="M36 -20 C46 -24 54 -20 58 -14 M106 -14 C116 -18 124 -14 128 -8" ${line('#ffffff', 4, 0.85)}/>
      </g>`;
  }
  DU.scene({ id: 'night', name: 'Спокойной ночи', draw: once(night) });

  // ================= Площадка =================
  function playground() {
    const sky = vgrad('sc-play-sky', -400, 600, [[0, '#86c9f7'], [0.6, '#bde4fc'], [1, '#e8f8ff']]);
    const grass = vgrad('sc-play-grass', 620, 1100, [[0, '#ade092'], [1, '#90d27c']]);
    const r = rnd(53);

    // забор из штакетника
    let pickets = '';
    for (let x = -800; x < 1400; x += 34) pickets += `M${x} 640 V560 L${x + 12} 546 L${x + 24} 560 V640 Z `;
    const fence = `<path d="M-800 572 H1400 M-800 616 H1400" ${line('#d9c2ad', 10)}/>
      <path d="${pickets}" ${st('#fff6ea', 2, 0.22)}/>`;

    // горка: башенка с лесенкой спереди, скат уходит влево от куклы; x – левый столб
    const slide = (x, base) => {
      const post = '#7fb2ee', top = base - 300, c = x + 70;
      // скат рисуется вправо и отражается вокруг середины башенки
      const chute = DU.mirror(`M${x + 120} ${top + 10} C${x + 200} ${top + 30} ${x + 230} ${base - 120} ${x + 300} ${base - 40} C${x + 330} ${base - 10} ${x + 380} ${base - 6} ${x + 400} ${base - 8} L${x + 404} ${base - 40} C${x + 370} ${base - 40} ${x + 340} ${base - 50} ${x + 322} ${base - 72} C${x + 262} ${base - 150} ${x + 220} ${top + 6} ${x + 120} ${top - 24} Z`, c);
      const shine = DU.mirror(`M${x + 130} ${top - 8} C${x + 210} ${top + 20} ${x + 240} ${base - 120} ${x + 308} ${base - 50} C${x + 336} ${base - 26} ${x + 376} ${base - 22} ${x + 402} ${base - 24}`, c);
      const roof = `M${x - 30} ${top - 150} L${x + 70} ${top - 230} L${x + 170} ${top - 150} Z`;
      let rungs = '';
      for (let y = base - 44; y > top + 20; y -= 46) rungs += `M${x + 8} ${y} H${x + 132} `;
      return `<ellipse cx="${x - 60}" cy="${base + 4}" rx="250" ry="14" fill="#4d7a3a" opacity=".18"/>
        <path d="M${x + 34} ${base} V${top + 12} M${x + 106} ${base} V${top + 12}" ${line(DU.darken('#ff8a8a', 0.26), 11)}/>
        <path d="M${x + 34} ${base} V${top + 12} M${x + 106} ${base} V${top + 12}" ${line('#ff8a8a', 7)}/>
        <path d="${rungs}" ${line('#ff8a8a', 7)}/>
        <path d="M${x} ${base} V${top - 150} M${x + 140} ${base} V${top - 150}" ${line(DU.darken(post, 0.26), 16)}/>
        <path d="M${x} ${base} V${top - 150} M${x + 140} ${base} V${top - 150}" ${line(post, 11)}/>
        <path d="${roof}" ${st('#ffd84d')}/>${DU.edge(roof, -10, -8)}
        <rect x="${x - 16}" y="${top - 10}" width="172" height="22" rx="6" ${st('#ffb36b')}/>
        <path d="M${x} ${top - 10} V${top - 70} H${x + 140} V${top - 10} M${x + 35} ${top - 70} V${top - 10} M${x + 70} ${top - 70} V${top - 10} M${x + 105} ${top - 70} V${top - 10}" ${line('#7fb2ee', 6)}/>
        <path d="${chute}" ${st('#ffd84d')}/>${DU.edge(chute, -10, -8)}
        <path d="${shine}" ${line('#fff2b0', 5, 0.9)}/>`;
    };

    // качели: рама буквой А, две доски на веревках качаются
    const swings = (x, base) => {
      const top = base - 360, w = 300;
      const leg = (lx) => `M${lx - 36} ${base} L${lx} ${top} L${lx + 36} ${base}`;
      const seat = (sx, amp, b0, c) => `<g>${swing('rotate', `${-amp} ${sx} ${top}`, `${amp} ${sx} ${top}`, 2.8, b0)}
        <path d="M${sx - 26} ${top} V${base - 120} M${sx + 26} ${top} V${base - 120}" ${line('#9a8ca8', 3)}/>
        <rect x="${sx - 38}" y="${base - 126}" width="76" height="16" rx="6" ${st(c)}/></g>`;
      return `<ellipse cx="${x + w / 2}" cy="${base + 4}" rx="${w / 2 + 70}" ry="14" fill="#4d7a3a" opacity=".18"/>
        <path d="${leg(x)}" ${line(DU.darken('#ff9fc0', 0.26), 16)}/><path d="${leg(x)}" ${line('#ff9fc0', 11)}/>
        <path d="${leg(x + w)}" ${line(DU.darken('#ff9fc0', 0.26), 16)}/><path d="${leg(x + w)}" ${line('#ff9fc0', 11)}/>
        ${seat(x + 90, 11, 0, '#7fb2ee')}${seat(x + 210, 8, 0.25, '#9fdc8a')}
        <path d="M${x - 20} ${top} H${x + w + 20}" ${line(DU.darken('#ffd84d', 0.3), 18)}/><path d="M${x - 20} ${top} H${x + w + 20}" ${line('#ffd84d', 13)}/>`;
    };

    // песочница с ведерком и куличиками
    const sandbox = (x, y, w, h) => {
      const top = `M${x} ${y} L${x + w} ${y} L${x + w + 30} ${y + h} L${x - 30} ${y + h} Z`;
      const sand = `M${x + 12} ${y + 8} L${x + w - 12} ${y + 8} L${x + w + 12} ${y + h - 10} L${x - 12} ${y + h - 10} Z`;
      return `<path d="${top}" ${st('#f0a878')}/><path d="M${x - 30} ${y + h} H${x + w + 30} V${y + h + 18} H${x - 30} Z" ${st('#e08c62')}/>
        <path d="${sand}" ${st('#fbe3b0', 2, 0.18)}/>
        <path d="M${x + 40} ${y + 50} q20 -18 40 0 Z M${x + 100} ${y + 40} q16 -14 32 0 Z" ${st('#f2cc8a', 2)}/>
        <path d="M${x + w - 52} ${y + 30} L${x + w - 86} ${y - 18} M${x + w - 93} ${y - 13} L${x + w - 80} ${y - 23}" ${line('#5f93dc', 5)}/>
        <path d="M${x + w - 72} ${y + 18} L${x + w - 28} ${y + 18} L${x + w - 35} ${y + 52} L${x + w - 65} ${y + 52} Z" ${st('#ff8a9a')}/>${DU.edge(`M${x + w - 72} ${y + 18} L${x + w - 28} ${y + 18} L${x + w - 35} ${y + 52} L${x + w - 65} ${y + 52} Z`, -5, 0)}
        <ellipse cx="${x + w - 50}" cy="${y + 18}" rx="22" ry="5" ${st('#ffb3bf', 2)}/>
        <path d="M${x + w - 71} ${y + 19} C${x + w - 71} ${y - 12} ${x + w - 29} ${y - 12} ${x + w - 29} ${y + 19}" ${line('#c45f72', 2.6)}/>`;
    };

    const ball = (x, y, rr) => {
      const B = `M${x - rr} ${y} a${rr} ${rr} 0 1 0 ${2 * rr} 0 a${rr} ${rr} 0 1 0 ${-2 * rr} 0 Z`;
      return `<ellipse cx="${x + 4}" cy="${y + rr - 2}" rx="${rr}" ry="6" fill="#4d7a3a" opacity=".2"/><path d="${B}" ${st('#ff8a8a')}/>
        <path d="M${x - rr} ${y} Q${x} ${y + 14} ${x + rr} ${y}" ${line('#ffffff', 6)}/><path d="${B}" fill="none" stroke="${DU.darken('#ff8a8a', 0.26)}" stroke-width="2.2"/>${DU.edge(B, -5, -5)}`;
    };

    const tf = [];
    for (let i = 0; i < 20; i++) {
      const y = 660 + r() * 320, side = i % 2 ? -1 : 1;
      tf.push([f1(300 + side * (160 + r() * 560)), f1(y), 0.6 + (y - 640) / 400]);
    }
    const dots = [];
    for (let i = 0; i < 14; i++) {
      const y = 650 + r() * 300;
      dots.push([f1(300 + (i % 2 ? -1 : 1) * (190 + r() * 540)), f1(y), ['#ffffff', '#ffd84d'][i % 2], 3 + (y - 620) / 100]);
    }

    return `
      ${BIG(sky)}
      ${sun(510, 196, 36)}
      <g>${swing('translate', '0 0', '36 0', 28)}${cloud(40, 250, 0.7)}${cloud(-560, 170, 1)}${cloud(860, 240, 0.9)}</g>
      <g>${swing('translate', '0 0', '-26 0', 34, 9)}${cloud(250, 0, 0.65)}${cloud(-260, 330, 0.55)}</g>
      ${tree(-40, 590, 0.6, { leaf: '#8ccf72', h: 120, rx: 150, ry: 130, seed: 71 })}
      ${tree(170, 580, 0.42, { leaf: '#9ad283', h: 120, rx: 150, ry: 130, seed: 72 })}
      ${tree(470, 584, 0.5, { leaf: '#86cd72', h: 120, rx: 150, ry: 130, seed: 73 })}
      ${tree(760, 590, 0.62, { leaf: '#8ccf72', h: 120, rx: 150, ry: 130, seed: 74 })}
      ${tree(-460, 590, 0.6, { leaf: '#86cd72', h: 120, rx: 150, ry: 130, seed: 75 })}
      ${tree(1100, 586, 0.6, { leaf: '#9ad283', h: 120, rx: 150, ry: 130, seed: 76 })}
      ${fence}
      ${BIG(grass, 640)}
      <path d="M-800 640 H1400" ${line('#9fd086', 2.4)}/>
      ${tufts(tf, '#79bd62')}
      ${flowers(dots)}
      ${slide(-20, 790)}
      ${swings(470, 780)}
      ${tree(-600, 740, 0.9, { leaf: '#7fc76b', h: 170, rx: 160, ry: 140, seed: 77 })}
      ${tree(1060, 740, 0.9, { leaf: '#86cd72', h: 170, rx: 160, ry: 140, seed: 78, fruit: '#ff9a9a' })}
      ${sandbox(540, 812, 250, 74)}
      ${ball(64, 868, 26)}
      ${dollShadow('#4d7a3a', 0.2)}`;
  }
  DU.scene({ id: 'playground', name: 'Площадка', draw: once(playground) });
})();
