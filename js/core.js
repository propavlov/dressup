'use strict';
// Ядро переодевалки: цвета, узоры, хелперы рисования, реестр вещей и сборка куклы.
// Все рисование в координатах куклы: viewBox 0 0 400 860, центр по x = 200.
(function () {
  const DU = (window.DU = {});
  const NS = 'http://www.w3.org/2000/svg';
  DU.NS = NS;
  DU.W = 400;
  DU.H = 860;
  DU.CX = 200;

  // ---------- цвет ----------
  function rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function hex(r, g, b) {
    return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  DU.mix = (a, b, t) => {
    const A = rgb(a), B = rgb(b);
    return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  };
  // тени уходят в теплый сливовый, так цвета не сереют
  DU.darken = (h, t) => DU.mix(h, '#2b1630', t);
  DU.lighten = (h, t) => DU.mix(h, '#ffffff', t);
  DU.lum = (h) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

  const F = (hex, m, f, n, pl) => ({ hex, forms: { m, f, n, pl } });

  // Цвета одежды. Ключ идет в списки colors у вещей.
  DU.COLORS = {
    red: F('#ee4b57', 'красный', 'красная', 'красное', 'красные'),
    orange: F('#ff9c42', 'оранжевый', 'оранжевая', 'оранжевое', 'оранжевые'),
    yellow: F('#ffd84d', 'желтый', 'желтая', 'желтое', 'желтые'),
    green: F('#6ac36d', 'зеленый', 'зеленая', 'зеленое', 'зеленые'),
    mint: F('#8fe0c6', 'мятный', 'мятная', 'мятное', 'мятные'),
    sky: F('#7fcbf3', 'голубой', 'голубая', 'голубое', 'голубые'),
    blue: F('#4372d9', 'синий', 'синяя', 'синее', 'синие'),
    navy: F('#33427a', 'темно-синий', 'темно-синяя', 'темно-синее', 'темно-синие'),
    purple: F('#9a6be0', 'фиолетовый', 'фиолетовая', 'фиолетовое', 'фиолетовые'),
    lilac: F('#cdb0f2', 'сиреневый', 'сиреневая', 'сиреневое', 'сиреневые'),
    pink: F('#ff92c2', 'розовый', 'розовая', 'розовое', 'розовые'),
    white: F('#fbfaf6', 'белый', 'белая', 'белое', 'белые'),
    gray: F('#a9aab5', 'серый', 'серая', 'серое', 'серые'),
    black: F('#3b3742', 'черный', 'черная', 'черное', 'черные'),
    brown: F('#9b6541', 'коричневый', 'коричневая', 'коричневое', 'коричневые'),
    beige: F('#ead6b4', 'бежевый', 'бежевая', 'бежевое', 'бежевые'),
    denim: F('#7398c9', 'джинсовый', 'джинсовая', 'джинсовое', 'джинсовые'),
    gold: F('#e8bb45', 'золотой', 'золотая', 'золотое', 'золотые'),
    silver: F('#c8cdd8', 'серебряный', 'серебряная', 'серебряное', 'серебряные'),
    // светлые волосы у растровых причесок: перекраска по шкале от теплой тени до кремового блика (js/raster.js)
    blonde: Object.assign(F('#d4b07a', 'светлый', 'светлая', 'светлое', 'светлые'),
      { ramp: [[0, '#2e1f14'], [0.42, '#6b4a2c'], [0.75, '#a98250'], [1, '#d4b07a'], [1.35, '#f5e6c6']] }),
  };

  // Цвета волос: ключи с префиксом h:
  DU.HAIR = {
    blonde: F('#f3d27f', 'светлый', 'светлая', 'светлое', 'светлые'),
    honey: F('#cf9150', 'русый', 'русая', 'русое', 'русые'),
    brown: F('#8b5634', 'каштановый', 'каштановая', 'каштановое', 'каштановые'),
    black: F('#2e2629', 'черный', 'черная', 'черное', 'черные'),
    ginger: F('#e0733a', 'рыжий', 'рыжая', 'рыжее', 'рыжие'),
    pink: F('#f7a3c9', 'розовый', 'розовая', 'розовое', 'розовые'),
    sky: F('#8cc6f2', 'голубой', 'голубая', 'голубое', 'голубые'),
    purple: F('#b88ce8', 'фиолетовый', 'фиолетовая', 'фиолетовое', 'фиолетовые'),
  };
  DU.HAIR_KEYS = Object.keys(DU.HAIR).map((k) => 'h:' + k);

  // Узоры: ключ 'узор:основа[:рисунок]', например 'polka:pink' или 'stripes:white:blue'
  DU.PATTERNS = {
    polka: { post: 'в горошек' },
    stripes: { post: 'в полоску' },
    hearts: { post: 'с сердечками' },
    flowers: { post: 'в цветочек' },
    stars: { post: 'со звездочками' },
    check: { post: 'в клетку' },
    rainbow: { pre: { m: 'радужный', f: 'радужная', n: 'радужное', pl: 'радужные' } },
  };

  // ---------- общие defs ----------
  let defsEl = null;
  const known = new Set();
  function defsRoot() {
    if (!defsEl) {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('id', 'du-defs');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      defsEl = document.createElementNS(NS, 'defs');
      svg.appendChild(defsEl);
      document.body.appendChild(svg);
    }
    return defsEl;
  }
  // Регистрирует определение (градиент, узор, клип, маску) один раз на документ.
  DU.def = function (id, markup) {
    if (!known.has(id)) {
      known.add(id);
      const g = document.createElementNS(NS, 'g');
      g.innerHTML = markup;
      const root = defsRoot();
      while (g.firstChild) root.appendChild(g.firstChild);
    }
    return id;
  };
  DU.hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };

  // ---------- узоры ----------
  function heart(x, y, s, c) {
    return `<path fill="${c}" d="M${x} ${y + 3 * s} C${x - 5 * s} ${y - 1.5 * s} ${x - 2.2 * s} ${y - 6 * s} ${x} ${y - 2.6 * s} C${x + 2.2 * s} ${y - 6 * s} ${x + 5 * s} ${y - 1.5 * s} ${x} ${y + 3 * s} Z"/>`;
  }
  function star(x, y, r, c) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1) + ' ';
    }
    return `<path fill="${c}" stroke="${c}" stroke-width="0.8" stroke-linejoin="round" d="${d}Z"/>`;
  }
  DU.starPath = (x, y, r) => star(x, y, r, '#000').match(/d="([^"]+)"/)[1];
  function flower(x, y, c) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5;
      s += `<circle cx="${(x + 3.6 * Math.cos(a)).toFixed(1)}" cy="${(y + 3.6 * Math.sin(a)).toFixed(1)}" r="2.8" fill="${c}"/>`;
    }
    return s + `<circle cx="${x}" cy="${y}" r="2.1" fill="#ffd84d"/>`;
  }
  function patternFill(kind, base, motif) {
    const id = `pt-${kind}-${base.slice(1)}-${motif.slice(1)}`;
    let w = 24, h = 24, body = '';
    switch (kind) {
      case 'polka':
        body = `<circle cx="6" cy="6" r="3.6" fill="${motif}"/><circle cx="18" cy="18" r="3.6" fill="${motif}"/>`;
        break;
      case 'stripes':
        w = h = 18;
        body = `<rect y="0" width="18" height="7" fill="${motif}"/>`;
        break;
      case 'hearts':
        w = h = 30;
        body = heart(8, 8, 1.1, motif) + heart(23, 23, 1.1, motif);
        break;
      case 'flowers':
        w = h = 32;
        body = flower(8, 9, motif) + flower(24, 25, motif);
        break;
      case 'stars':
        w = h = 30;
        body = star(8, 8, 5, motif) + star(23, 23, 5, motif);
        break;
      case 'check':
        body = `<rect width="12" height="24" fill="${motif}" opacity=".42"/><rect width="24" height="12" fill="${motif}" opacity=".42"/>`;
        break;
    }
    DU.def(id, `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${base}"/>${body}</pattern>`);
    return `url(#${id})`;
  }
  function rainbowFill() {
    const id = 'pt-rainbow';
    const cols = ['#ffb3c7', '#ffd3a1', '#fff1a6', '#bdf0c4', '#b5dcff', '#d6c2ff'];
    const body = cols.map((c, i) => `<rect x="0" y="${i * 14}" width="84" height="14" fill="${c}"/>`).join('');
    DU.def(id, `<pattern id="${id}" patternUnits="userSpaceOnUse" width="84" height="84" patternTransform="rotate(-28)">${body}</pattern>`);
    return `url(#${id})`;
  }
  function autoMotif(base) {
    return DU.lum(base) > 0.8 ? '#ef6f92' : '#ffffff';
  }

  // ---------- краска ----------
  // DU.paint(key) -> { fill, base, line, dark, deep, light }
  //   fill  – заливка (цвет или url узора)
  //   base  – основной цвет без узора
  //   line  – контур
  //   dark  – чуть темнее основы (манжеты, резинки, подошва)
  //   deep  – сильно темнее (швы, глубокие складки)
  //   light – светлее основы (блики, отстрочка)
  const paintCache = {};
  DU.paint = function (key) {
    if (paintCache[key]) return paintCache[key];
    const parts = key.split(':');
    let fill, base;
    if (parts[0] === 'h') {
      base = (DU.HAIR[parts[1]] || DU.HAIR.honey).hex;
      const gid = 'hg-' + (parts[1] || 'honey');
      DU.def(gid, `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="470"><stop offset="0" stop-color="${DU.lighten(base, 0.14)}"/><stop offset=".45" stop-color="${base}"/><stop offset="1" stop-color="${DU.darken(base, 0.16)}"/></linearGradient>`);
      fill = `url(#${gid})`;
    } else if (DU.COLORS[parts[0]]) {
      base = DU.COLORS[parts[0]].hex;
      fill = base;
    } else if (parts[0] === 'rainbow') {
      base = '#d9bff2';
      fill = rainbowFill();
    } else if (DU.PATTERNS[parts[0]]) {
      base = (DU.COLORS[parts[1]] || DU.COLORS.white).hex;
      const motif = parts[2] && DU.COLORS[parts[2]] ? DU.COLORS[parts[2]].hex : autoMotif(base);
      fill = patternFill(parts[0], base, motif);
    } else {
      console.warn('[dressup] неизвестный цвет', key);
      base = '#cccccc';
      fill = base;
    }
    const p = {
      key,
      fill,
      base,
      line: DU.darken(base, parts[0] === 'h' ? 0.46 : 0.58),
      dark: DU.darken(base, 0.2),
      deep: DU.darken(base, 0.4),
      light: DU.lighten(base, 0.5),
    };
    paintCache[key] = p;
    return p;
  };

  // ---------- хелперы рисования ----------
  // Атрибуты заливки и контура: <path ${DU.s(p)} d="..."/>
  DU.s = (p, w = 2.2) => `fill="${p.fill}" stroke="${p.line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // Сплошная заливка цветом без узора (подошвы, пуговицы, резинки)
  DU.sf = (color, line, w = 2.2) => `fill="${color}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // Тень и блик поверх вещи (умножение и осветление, работают и поверх узоров)
  DU.sh = (d) => `<path class="sh" d="${d}"/>`;
  DU.hl = (d) => `<path class="hl" d="${d}"/>`;
  // Линия складки, шва, края
  DU.ln = (d, p, w = 1.5, o = 0.7) => `<path d="${d}" fill="none" stroke="${p.line || p}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;

  // Симметричная фигура: левая половина кубическими кривыми от start до оси.
  // segs: [[c1x,c1y,c2x,c2y,x,y], ...]. Правая половина достраивается зеркально.
  DU.sym = function (start, segs, cx = 200) {
    const m = (x) => +(2 * cx - x).toFixed(2);
    let d = `M${start[0]} ${start[1]}`;
    for (const s of segs) d += ` C${s.join(' ')}`;
    const pts = [start].concat(segs.map((s) => [s[4], s[5]]));
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i], p0 = pts[i];
      d += ` C${m(s[2])} ${s[3]} ${m(s[0])} ${s[1]} ${m(p0[0])} ${p0[1]}`;
    }
    return d + ' Z';
  };

  // Зеркало пути относительно оси x = 200. Абсолютные и относительные M L H V C S Q T A Z.
  DU.mirror = function (d, cx = 200) {
    const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    const out = [];
    let cmd = '', idx = 0;
    for (const t of tokens) {
      if (/[A-Za-z]/.test(t)) { cmd = t; idx = 0; out.push(t); continue; }
      let v = parseFloat(t);
      const up = cmd.toUpperCase(), rel = cmd !== up;
      if (up === 'H') v = rel ? -v : 2 * cx - v;
      else if (up === 'V') { /* y без изменений */ }
      else if (up === 'A') {
        const k = idx % 7;
        if (k === 2) v = -v;
        else if (k === 4) v = 1 - v;
        else if (k === 5) v = rel ? -v : 2 * cx - v;
      } else if (idx % 2 === 0) v = rel ? -v : 2 * cx - v;
      out.push(+v.toFixed(2));
      idx++;
    }
    return out.join(' ');
  };

  // Клип по форме (userSpaceOnUse): clip-path="${DU.clip(d)}"
  DU.clip = function (d) {
    const id = 'cp' + DU.hash(d);
    DU.def(id, `<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><path d="${d}"/></clipPath>`);
    return `url(#${id})`;
  };
  // Горизонтальная полоса для клипа: носки, колготки, рукава по форме тела
  DU.band = (y1, y2, x1 = -300, x2 = 700) => DU.clip(`M${x1} ${y1}H${x2}V${y2}H${x1}Z`);

  // Сдвиг пути на dx, dy (абсолютные команды; относительные остаются как есть)
  DU.shift = function (d, dx, dy) {
    const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    const out = [];
    let cmd = '', idx = 0, first = true;
    for (const t of tokens) {
      if (/[A-Za-z]/.test(t)) { cmd = t; idx = 0; out.push(t); continue; }
      let v = parseFloat(t);
      const up = cmd.toUpperCase();
      const abs = cmd === up || (first && cmd === 'm' && idx < 2);
      if (abs) {
        if (up === 'H') v += dx;
        else if (up === 'V') v += dy;
        else if (up === 'A') { const k = idx % 7; if (k === 5) v += dx; else if (k === 6) v += dy; }
        else v += idx % 2 === 0 ? dx : dy;
      }
      out.push(+v.toFixed(2));
      idx++;
      if (cmd === 'm' && idx >= 2) first = false;
      if (cmd !== 'm') first = false;
    }
    return out.join(' ');
  };

  // Тень по краю фигуры: фигура минус ее копия, сдвинутая к свету (свет сверху слева).
  // Сделано векторным клипом evenodd: без растровых масок, перерисовка дешевая.
  // attrs по умолчанию class="sh"; для кожи передается своя заливка.
  DU.edge = function (d, dx = -7, dy = -4, attrs = 'class="sh"') {
    const id = 'ec' + DU.hash(d + '|' + dx + '|' + dy);
    DU.def(id, `<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><path clip-rule="evenodd" d="M-600 -600 H1600 V2000 H-600 Z ${DU.shift(d, dx, dy)}"/></clipPath>`);
    return `<path d="${d}" ${attrs} clip-path="url(#${id})"/>`;
  };

  // ---------- волосы из прядей ----------
  // DU.strandHair(p, shape, groups, seed, opts) рисует прическу: заливка, четкая тень по краю,
  // около сотни прядей-лент трех тонов по направляющим, тонкие разделители, полоса блика и чистый контур.
  // groups – список наборов направляющих; набор – 2-4 кривые одинакового строения
  // [P0, C1, C2, P1, C3, C4, P2, ...] (кубические сегменты), от корней к кончикам.
  // Пряди раскладываются между соседними кривыми набора. opts: n (густота, 1 по умолчанию),
  // sheen: false (без блика, для задних слоев), sheen0/sheen1 (где по длине пряди блик), edx/edy (сдвиг тени).
  // Направляющие: кривые из кубических сегментов [P0, C1, C2, P1, C3, C4, P2, ...], одинаковой длины.
  // Между соседними направляющими код раскладывает десятки прядей-лент, которые сужаются к концам.
  function rng(seed) {
    let a = seed | 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const bez = (a, b, c, d, t) => {
    const u = 1 - t;
    return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
  };
  function samplePts(G, n) {
    const out = [];
    for (let s = 0; s < (G.length - 1) / 3; s++) {
      for (let k = s ? 1 : 0; k <= n; k++) out.push(bez(G[3 * s], G[3 * s + 1], G[3 * s + 2], G[3 * s + 3], k / n));
    }
    return out;
  }
  function ribbon(pts, w) {
    const L = [], R = [], n = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      const t = i / n, ww = w * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.04)), 0.7) + 0.15;
      L.push([pts[i][0] - dy * ww, pts[i][1] + dx * ww]);
      R.push([pts[i][0] + dy * ww, pts[i][1] - dx * ww]);
    }
    const f = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    return 'M' + L.map(f).join('L') + 'L' + R.reverse().map(f).join('L') + 'Z';
  }
  // один проход прядей одного тона
  function flow(guides, rand, n, w, j, t0r, t1r) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const u = rand() * (guides.length - 1);
      const g0 = guides[Math.floor(u)], g1 = guides[Math.min(guides.length - 1, Math.floor(u) + 1)], f = u - Math.floor(u);
      const G = g0.map((q, k) => [q[0] + (g1[k][0] - q[0]) * f + (rand() - 0.5) * j * (k ? 1 : 0.3), q[1] + (g1[k][1] - q[1]) * f + (rand() - 0.5) * j * (k ? 1 : 0.3)]);
      const pts = samplePts(G, 10);
      const a = Math.floor((t0r[0] + rand() * (t0r[1] - t0r[0])) * (pts.length - 1));
      const b = Math.ceil((t1r[0] + rand() * (t1r[1] - t1r[0])) * (pts.length - 1));
      if (b - a < 3) continue;
      d += ribbon(pts.slice(a, b + 1), w * (0.55 + rand() * 0.9)) + ' ';
    }
    return d;
  }
  // прическа целиком: заливка, тень, пряди трех тонов, блик-полоса, чистый контур
  // groups: список наборов направляющих (например, левая и правая половина от пробора)
  function strandHair(p, shape, groups, seed, o = {}) {
    const rand = rng(seed);
    const n = o.n || 1;
    const clip = DU.clip(shape);
    let dark = '', mid = '', light = '', sheen = '', sep = '';
    for (const guides of groups) {
      dark += flow(guides, rand, Math.round(30 * n), 2.6, 10, [0, 0.12], [0.8, 1]);
      mid += flow(guides, rand, Math.round(30 * n), 1.7, 12, [0, 0.2], [0.7, 1]);
      light += flow(guides, rand, Math.round(26 * n), 1.0, 12, [0.02, 0.3], [0.55, 0.95]);
      sep += flow(guides, rand, Math.round(9 * n), 0.7, 6, [0, 0.05], [0.85, 1]);
      if (o.sheen !== false) sheen += flow(guides, rand, Math.round(18 * n), 1.1, 6, o.sheen0 || [0.1, 0.15], o.sheen1 || [0.24, 0.3]);
    }
    return `<path d="${shape}" fill="${p.fill}"/>
      <g clip-path="${clip}">
        ${DU.edge(shape, o.edx == null ? -7 : o.edx, o.edy == null ? -7 : o.edy)}
        <path d="${dark}" fill="${p.deep}" opacity=".38"/>
        <path d="${mid}" fill="${p.dark}" opacity=".38"/>
        <path d="${light}" fill="${p.light}" opacity=".34"/>
        <path d="${sep}" fill="${p.line}" opacity=".45"/>
        <path d="${sheen}" fill="${DU.lighten(p.base, 0.75)}" opacity=".7"/>
      </g>
      <path d="${shape}" fill="none" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  DU.strandHair = strandHair;

  // ---------- реестр ----------
  // Порядок слоев снизу вверх
  DU.LAYERS = [
    'hair-back', 'back', 'body', 'under', 'socks', 'bottom', 'shoes', 'top', 'overall', 'dress',
    'neck', 'outer', 'scarf', 'mitts', 'wrist', 'hair-front', 'hair-top', 'ears', 'hairacc', 'hat', 'glasses', 'held-l', 'held-r',
  ];
  // Слот = место на теле; в слоте одна вещь. Слой по умолчанию для слота.
  DU.SLOTS = {
    hair: 'hair-front', top: 'top', bottom: 'bottom', dress: 'dress', outer: 'outer', shoes: 'shoes',
    socks: 'socks', hat: 'hat', hairacc: 'hairacc', glasses: 'glasses', scarf: 'scarf', mitts: 'mitts',
    neck: 'neck', ears: 'ears', wrist: 'wrist', bag: 'held-l', held: 'held-r', back: 'back',
  };
  // Надел платье – снялись верх и низ, и наоборот
  DU.CONFLICTS = { dress: ['top', 'bottom'], top: ['dress'], bottom: ['dress'] };

  DU.ITEMS = [];
  DU.BY_ID = {};
  DU.SCENES = [];
  DU.SCENE_BY_ID = {};

  const DEFAULT_COLORS = ['red', 'orange', 'yellow', 'green', 'sky', 'blue', 'purple', 'pink', 'white', 'black'];

  // DU.item({ id, cat, slot, name, gender: 'm'|'f'|'n'|'pl', colors, draw(p) | parts: {layer: p => svg}, box? })
  DU.item = function (def) {
    if (DU.BY_ID[def.id]) console.warn('[dressup] повтор id', def.id);
    if (!DU.SLOTS[def.slot]) console.warn('[dressup] неизвестный слот', def.slot, def.id);
    def.gender = def.gender || 'f';
    def.colors = def.colors || (def.slot === 'hair' ? DU.HAIR_KEYS : DEFAULT_COLORS);
    if (!def.parts) def.parts = { [def.layer || DU.SLOTS[def.slot]]: def.draw };
    DU.ITEMS.push(def);
    DU.BY_ID[def.id] = def;
    return def;
  };
  // DU.scene({ id, name, draw() }) – фон в координатах сцены 0 0 600 900
  DU.scene = function (def) {
    DU.SCENES.push(def);
    DU.SCENE_BY_ID[def.id] = def;
    return def;
  };

  // Название плитки: «Красная футболка», «Платье в горошек» (подпись для aria-label и проверки)
  DU.phrase = function (item, key) {
    const g = item.gender || 'f';
    const parts = key.split(':');
    let pre = '', post = '';
    if (parts[0] === 'h') pre = (DU.HAIR[parts[1]] || DU.HAIR.honey).forms[g];
    else if (DU.COLORS[parts[0]]) pre = DU.COLORS[parts[0]].forms[g];
    else if (parts[0] === 'rainbow') pre = DU.PATTERNS.rainbow.pre[g];
    else if (DU.PATTERNS[parts[0]]) {
      const b = DU.COLORS[parts[1]];
      if (b && parts[1] !== 'white') pre = b.forms[g];
      post = DU.PATTERNS[parts[0]].post;
    }
    if (item.plain) pre = post = '';
    const s = [pre, item.say || item.name, post].filter(Boolean).join(' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  DU.drawItem = function (item, key) {
    const p = DU.paint(key);
    const out = {};
    for (const layer of Object.keys(item.parts)) {
      try { out[layer] = item.parts[layer](p, key); } catch (e) { console.error('[dressup] ошибка рисования', item.id, e); out[layer] = ''; }
    }
    return out;
  };

  // Кукла целиком: тело, волосы и надетое, по слоям
  DU.renderDoll = function (st) {
    const L = {};
    for (const l of DU.LAYERS) L[l] = '';
    const add = (item, key) => {
      const parts = DU.drawItem(item, key);
      for (const l of Object.keys(parts)) {
        if (!(l in L)) { console.warn('[dressup] неизвестный слой', l, item.id); continue; }
        L[l] += `<g data-item="${item.id}">${parts[l]}</g>`;
      }
    };
    L.body = DU.drawBody(st);
    L.under = DU.drawUnder(st);
    const hair = st.hair && DU.BY_ID[st.hair.id];
    if (hair) add(hair, st.hair.color);
    for (const slot of Object.keys(st.worn)) {
      const w = st.worn[slot];
      const it = DU.BY_ID[w.id];
      if (it) add(it, w.color);
    }
    if (st.worn.hat) L['hair-top'] = '';
    return DU.LAYERS.map((l) => L[l]).join('');
  };

  // Плитка галереи: вещь отдельно; прическа вместе с головой
  DU.thumbMarkup = function (item, key, st) {
    const parts = DU.drawItem(item, key);
    let s = '';
    for (const l of DU.LAYERS) {
      if (l === 'body' && item.slot === 'hair') s += DU.drawHead(st, key);
      if (parts[l]) s += parts[l];
    }
    return s;
  };
})();
