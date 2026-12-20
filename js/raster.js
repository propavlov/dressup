'use strict';
// Растровая девочка: основа и вещи – картинки, сгенерированные правкой одной и той же основы,
// поэтому все слои совпадают по пикселям. Координаты слоев – в пространстве основы 1024x1536.
// Цвета вещей получаются перекраской: из слоя берется светотень, на нее кладется новый цвет или узор.
(function () {
  const R = (DU.R = { base: null, data: {}, items: [], byId: {}, cache: {}, prep: {} });

  DU.rBase = (b) => { R.base = b; };
  // котенок: своя основа (1024x1536, сам котенок в верхнем квадрате) и свои вещи (item.pet, слоты pet*)
  DU.rPetBase = (b) => { R.pet = b; };
  DU.rData = (id, d) => { R.data[id] = d; };
  // заплатки кожи на место майки и шорт основы (assets/under.js)
  DU.rUnder = (u) => { R.under = u; };
  // какое белье основы прячет вещь: верх – майку, низ – шорты, платье и купальник – все
  const HIDE = { top: ['tank'], bottom: ['shorts'], dress: ['tank', 'shorts'] };
  // DU.rItem({ id, cat, slot, name, gender, orig: 'sky', colors: [...], recolor: true, conflicts })
  DU.rItem = (def) => {
    def.gender = def.gender || 'f';
    def.colors = def.colors || ['orig'];
    if (def.recolor === undefined) def.recolor = true;
    R.items.push(def);
    R.byId[def.id] = def;
    return def;
  };

  // Порядок слоев снизу вверх
  R.ORDER = ['socks', 'bottom', 'dress', 'shoes', 'top', 'neck', 'outer', 'scarf', 'mitts', 'wrist', 'back', 'bag', 'hair', 'ears', 'hairacc', 'hat', 'glasses', 'held'];
  // несовместимые слоты: бант и ободок под шапкой торчат, браслет поверх варежек
  R.CONFLICTS = { dress: ['top', 'bottom'], top: ['dress'], bottom: ['dress'], hat: ['hairacc'], hairacc: ['hat'], mitts: ['wrist', 'held'], wrist: ['mitts'], held: ['mitts'] };

  // ---------- загрузка ----------
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  R.ready = async function () {
    if (R.base && !R.base.img) R.base.img = await loadImg(R.base.src);
    if (R.pet && !R.pet.img) R.pet.img = await loadImg(R.pet.src);
    const ids = R.items.map((i) => i.id).filter((id) => R.data[id]);
    await Promise.all(ids.map(async (id) => { const d = R.data[id]; if (!d.img) d.img = await loadImg(d.src); }));
    R.items = R.items.filter((i) => R.data[i.id]);
  };

  // ---------- подготовка вещи к перекраске ----------
  const hsv = (r, g, b) => {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    return [h, mx ? d / mx : 0, mx];
  };
  // Кожа девочки (снято с основы): оттенок 17-25, насыщенность около 0,5. Мягкая мера «насколько это кожа» 0..1.
  // Нужна, чтобы перекраска не трогала кожу внутри слоя (вырез, плечи под бретелями), даже если ткань коралловая или оранжевая.
  const ramp = (x, a, b, c, d) => (x <= a || x >= d ? 0 : x < b ? (x - a) / (b - a) : x <= c ? 1 : (d - x) / (d - c));
  const skinness = (hh, s, v) => (v < 105 ? 0 : ramp(hh, 10, 15, 27, 32) * ramp(s, 0.2, 0.28, 0.66, 0.74) * Math.min(1, (v - 105) / 40));
  R.skinness = skinness;
  function analyse(img, scale, item) {
    const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
    const id = x.getImageData(0, 0, w, h), p = id.data, n = w * h;
    const L = new Float32Array(n), vals = [];
    let hx = 0, hy = 0;
    for (let k = 0; k < n; k++) {
      const i = k * 4; if (p[i + 3] < 30) continue;
      const l = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) / 255; L[k] = l;
      const [hh, s, v] = hsv(p[i], p[i + 1], p[i + 2]);
      if (s > 0.25 && v > 80) { hx += Math.cos(hh * Math.PI / 180) * s; hy += Math.sin(hh * Math.PI / 180) * s; vals.push(l); }
    }
    vals.sort((a, b) => a - b);
    const med = vals.length ? vals[(vals.length * 0.6) | 0] : 0.6;
    const hue = (Math.atan2(hy, hx) * 180 / Math.PI + 360) % 360;
    // типичная насыщенность ткани: у бледной вещи (сиреневый лиф, 0,2) порог «бесцветного» ниже, иначе лиф красится пятнами
    const ss2 = [];
    for (let k = 0; k < n; k++) { const i = k * 4; if (p[i + 3] < 30) continue; const [hh, s, v] = hsv(p[i], p[i + 1], p[i + 2]);
      let dh = Math.abs(hh - hue); dh = Math.min(dh, 360 - dh); if (dh < 25 && s > 0.06 && v > 80) ss2.push(s); }
    ss2.sort((a, b) => a - b); const medS = ss2.length ? ss2[(ss2.length / 2) | 0] : 0.5;
    // у котенка порог выше: цветная тень вещи на серой шерсти (рыжеватая под красным шарфом) не перекрашивается
    const sLo = item && item.pet ? 0.3 * medS : Math.min(0.12, 0.3 * medS), sHi = item && item.pet ? 0.6 * medS : Math.min(0.27, 0.65 * medS);
    const Wt = new Float32Array(n), Sk = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const i = k * 4; if (p[i + 3] < 30) continue;
      const [hh, s, v] = hsv(p[i], p[i + 1], p[i + 2]);
      let dh = Math.abs(hh - hue); dh = Math.min(dh, 360 - dh);
      const hueW = Math.max(0, Math.min(1, (60 - dh) / 25)), satW = Math.max(0, Math.min(1, (s - sLo) / (sHi - sLo)));
      // темное: контур ткани перекрашивается, коричневый контур кожи (оттенок 5-35) нет
      Wt[k] = v < 70 ? (hh > 5 && hh < 35 && s > 0.35 && dh > 25 ? 0 : 1) : hueW * satW;
      // светлые блики оттенка ткани (почти бесцветные) перекрашиваются вместе с тканью
      if (v > 200 && s < 0.32 && s > 0.03 && dh < 15) Wt[k] = 1;
      // keepLight (кеды): белая подошва и шнурки с розоватым отливом остаются белыми, иначе при перекраске они в пятнах
      if (item && item.keepLight && v > 185 && s < 0.3) Wt[k] = 0;
      // кожа остается кожей
      // у причесок каштановый цвет волос по оттенку как кожа: исключение кожи выключено
      // у причесок кожей считается только светлая (уши, лоб): пряди волос темнее или насыщеннее
      Sk[k] = item && item.hair ? (v > 185 && s < 0.6 ? skinness(hh, s, v) : 0) : skinness(hh, s, v); Wt[k] *= 1 - Sk[k];
    }
    // край слоя (2 пикселя от прозрачного): светлый ворс и кайма по краю при перекраске не белеют
    const Ed = new Uint8Array(n); { let A = new Uint8Array(n); for (let k = 0; k < n; k++) if (p[k * 4 + 3] < 128) A[k] = 1;
      for (let t = 0; t < 2; t++) { const B = A.slice(); for (let k = 0; k < n; k++) { if (A[k]) continue; const xx = k % w;
        if ((xx > 0 && A[k - 1]) || (xx < w - 1 && A[k + 1]) || (k >= w && A[k - w]) || (k < n - w && A[k + w])) B[k] = 1; } A = B; }
      for (let k = 0; k < n; k++) Ed[k] = A[k]; }
    return { w, h, p, L, Wt, Sk, Ed, med, scale, hue };
  }
  function prep(id, thumb) {
    const key = id + (thumb ? '@t' : '');
    if (!R.prep[key]) {
      const img = R.data[id].img;
      const scale = thumb ? Math.min(1, 220 / Math.max(img.width, img.height)) : 1;
      R.prep[key] = analyse(img, scale, R.byId[id]);
    }
    return R.prep[key];
  }

  // ---------- узоры: плитка-образец, из которой берется цвет пикселя ----------
  const tiles = {};
  function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function tileFor(key, scale) {
    const tk = key + '@' + scale.toFixed(3);
    if (tiles[tk]) return tiles[tk];
    const parts = key.split(':');
    let w = 1, h = 1, draw;
    const col = (k) => (DU.COLORS[k] || DU.COLORS.white).hex;
    if (DU.COLORS[parts[0]]) {
      draw = (x) => { x.fillStyle = col(parts[0]); x.fillRect(0, 0, 1, 1); };
    } else {
      const base = parts[0] === 'rainbow' ? '#ffffff' : col(parts[1] || 'white');
      const motif = parts[2] ? col(parts[2]) : (DU.lum(base) > 0.8 ? '#ef6f92' : '#ffffff');
      const S = 40 * scale; w = h = Math.max(4, Math.round(S));
      draw = (x) => {
        x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = motif;
        const u = w / 40;
        switch (parts[0]) {
          case 'polka': x.beginPath(); x.arc(10 * u, 10 * u, 6 * u, 0, 7); x.arc(30 * u, 30 * u, 6 * u, 0, 7); x.fill(); break;
          case 'stripes': x.fillRect(0, 0, w, 16 * u); break;
          case 'check': x.globalAlpha = 0.45; x.fillRect(0, 0, 20 * u, h); x.fillRect(0, 0, w, 20 * u); x.globalAlpha = 1; break;
          case 'hearts': for (const [cx, cy] of [[10, 10], [30, 30]]) { x.beginPath(); x.moveTo(cx * u, (cy + 5) * u); x.bezierCurveTo((cx - 9) * u, (cy - 3) * u, (cx - 4) * u, (cy - 10) * u, cx * u, (cy - 4) * u); x.bezierCurveTo((cx + 4) * u, (cy - 10) * u, (cx + 9) * u, (cy - 3) * u, cx * u, (cy + 5) * u); x.fill(); } break;
          case 'stars': for (const [cx, cy] of [[10, 10], [30, 30]]) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 3 : 7.5) * u; x.lineTo(cx * u + r * Math.cos(a), cy * u + r * Math.sin(a)); } x.fill(); } break;
          case 'flowers': for (const [cx, cy] of [[10, 10], [30, 30]]) { for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; x.beginPath(); x.arc((cx + 4.5 * Math.cos(a)) * u, (cy + 4.5 * Math.sin(a)) * u, 3.4 * u, 0, 7); x.fill(); } x.fillStyle = '#ffd84d'; x.beginPath(); x.arc(cx * u, cy * u, 2.6 * u, 0, 7); x.fill(); x.fillStyle = motif; } break;
        }
      };
      if (parts[0] === 'rainbow') {
        w = h = Math.max(6, Math.round(120 * scale));
        draw = (x) => { const cs = ['#ffb3c7', '#ffd3a1', '#fff1a6', '#bdf0c4', '#b5dcff', '#d6c2ff']; cs.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / 6, w, h / 6 + 1); }); };
      }
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); draw(x);
    tiles[tk] = { w, h, d: x.getImageData(0, 0, w, h).data, diag: parts[0] === 'rainbow' };
    return tiles[tk];
  }

  // Перекрашенный слой: canvas. thumb – маленькая версия для плиток.
  function variantCanvas(id, key, thumb) {
    const a = prep(id, thumb);
    const c = document.createElement('canvas'); c.width = a.w; c.height = a.h;
    const x = c.getContext('2d'), out = x.createImageData(a.w, a.h), po = out.data, p = a.p;
    const item = R.byId[id];
    // на плитке кожа (кусочки тела, которыми вещь закрывает майку и шорты основы) не нужна
    // у вещей котенка на плитке не нужна и серая шерсть вокруг (в игре под ней та же шерсть котенка)
    // у сумочек в руке (held) рука на плитке остается: без нее в сумке дырка по форме пальцев
    const skinOff = (i) => { if (!thumb || item.slot === 'held') return false; const [hh, s, v] = hsv(p[i], p[i + 1], p[i + 2]); return skinness(hh, s, v) > 0.4 || (item.pet && s < 0.3 && v > 70); };
    if (key === 'orig' || !item.recolor) {
      po.set(p);
      if (thumb) for (let k = 0, n = a.w * a.h; k < n; k++) if (a.Wt[k] < 0.3 && skinOff(k * 4)) po[k * 4 + 3] = 0;
      x.putImageData(out, 0, 0); return c;
    }
    const t = tileFor(key, a.scale);
    const d = R.data[id];
    const ox = Math.round(d.x * a.scale), oy = Math.round(d.y * a.scale);
    // цвет со шкалой (светлые волосы): тени теплее и темнее середины, блики светлее. Простое затемнение одного цвета
    // дает бежевому серо-зеленые тени, волосы выглядят пыльными или золотыми
    const ramp = DU.COLORS[key] && DU.COLORS[key].ramp && DU.COLORS[key].ramp.map(([at, hex]) => [at, hexRgb(hex).map((v) => v / 255)]);
    for (let k = 0, n = a.w * a.h; k < n; k++) {
      const i = k * 4, al = p[i + 3]; if (!al) continue;
      const w = a.Wt[k];
      // на плитке вещи котенка серая шерсть со слабым весом перекраски не нужна: иначе она светлыми крошками вокруг вещи
      if (thumb && item.pet && w < 0.3 && skinOff(i)) continue;
      if (w <= 0) { po[i] = p[i]; po[i + 1] = p[i + 1]; po[i + 2] = p[i + 2]; po[i + 3] = skinOff(i) ? 0 : al; continue; }
      if (ramp) {
        // край слоя бликом не светлеет, как и у обычного цвета
        const s = Math.min(a.L[k] / a.med, a.Ed[k] ? 1.075 : 9);
        let j = 1; while (j < ramp.length - 1 && s > ramp[j][0]) j++;
        const [t0, c0] = ramp[j - 1], [t1, c1] = ramp[j], q = Math.max(0, Math.min(1, (s - t0) / (t1 - t0)));
        for (let ch = 0; ch < 3; ch++) po[i + ch] = (c0[ch] + (c1[ch] - c0[ch]) * q) * 255 * w + p[i + ch] * (1 - w);
        po[i + 3] = al; continue;
      }
      let X = (k % a.w) + ox, Y = ((k / a.w) | 0) + oy;
      if (t.diag) { const Y2 = Math.round((Y + X * 0.5)); Y = Y2; X = 0; }
      const ti = (((Y % t.h) + t.h) % t.h * t.w + (((X % t.w) + t.w) % t.w)) * 4;
      const C0 = t.d[ti] / 255, C1 = t.d[ti + 1] / 255, C2 = t.d[ti + 2] / 255;
      const l = a.L[k], s = l / a.med;
      let r, g, b;
      if (l < a.med * 0.42) { const q = l / (a.med * 0.42); r = C0 * 0.28 * q + 0.12 * (1 - q); g = C1 * 0.28 * q + 0.08 * (1 - q); b = C2 * 0.28 * q + 0.1 * (1 - q); }
      else if (s <= 1) { r = C0 * s; g = C1 * s; b = C2 * s; }
      else { const hh = Math.min(a.Ed[k] ? 0.12 : 0.55, (s - 1) * 1.6); r = C0 + (1 - C0) * hh; g = C1 + (1 - C1) * hh; b = C2 + (1 - C2) * hh; }
      po[i] = r * 255 * w + p[i] * (1 - w); po[i + 1] = g * 255 * w + p[i + 1] * (1 - w); po[i + 2] = b * 255 * w + p[i + 2] * (1 - w); po[i + 3] = al;
    }
    x.putImageData(out, 0, 0);
    return c;
  }
  R.thumb = (id, key) => { const k = id + '|' + key + '@t'; if (!R.cache[k]) R.cache[k] = variantCanvas(id, key, true); return R.cache[k]; };
  R.full = (id, key) => {
    const k = id + '|' + key;
    if (!R.cache[k]) {
      if (key === 'orig' || !R.byId[id].recolor) R.cache[k] = R.data[id].src;
      else R.cache[k] = variantCanvas(id, key, false).toDataURL('image/webp', 0.92);
    }
    return R.cache[k];
  };

  // Маска «под курткой»: в строках, где есть куртка, видно только то, что между ее левым и правым краем.
  // Выше и ниже куртки все видно. Делается один раз на вещь, в четверти разрешения.
  const spanMasks = {}, spanCanvas = {};
  function spanMask(id, hatMode, topMode) {
    const key = id + (hatMode ? '@hat' : '') + (topMode ? '@top' : '');
    if (spanMasks[key]) return spanMasks[key];
    const d = R.data[id], k = 0.25, W = 256, H = 384;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const t = document.createElement('canvas'); t.width = Math.ceil(d.w * k); t.height = Math.ceil(d.h * k);
    const tx = t.getContext('2d'); tx.drawImage(d.img, 0, 0, t.width, t.height);
    const p = tx.getImageData(0, 0, t.width, t.height).data;
    x.fillStyle = '#000';
    // нижняя точка куртки в каждом столбце: ниже нее вещь под курткой видна (подол, открытые полы, штанины)
    const low = new Int32Array(t.width).fill(-1);
    for (let y = 0; y < t.height; y++) for (let xx = 0; xx < t.width; xx++) if (p[(y * t.width + xx) * 4 + 3] > 60) low[xx] = y;
    const ox = Math.round(d.x * k), oy = Math.round(d.y * k);
    // фон основы в четверти разрешения: где у девочки пусто (щель между рукой и телом, сбоку от бедер)
    if (!R.baseBg) { const bc = document.createElement('canvas'); bc.width = W; bc.height = H; const bx = bc.getContext('2d'); bx.drawImage(R.base.img, 0, 0, W, H);
      const bp = bx.getImageData(0, 0, W, H).data; R.baseBg = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) R.baseBg[i] = bp[i * 4 + 3] < 40 ? 1 : 0; }
    const bgq = R.baseBg;
    for (let y = 0; y < t.height; y++) {
      let l = -1, r = -1;
      for (let xx = 0; xx < t.width; xx++) if (p[(y * t.width + xx) * 4 + 3] > 60) { if (l < 0) l = xx; r = xx; }
      if (l < 0) continue;
      // за краями куртки в этой строке прячем, но только в столбцах, где куртка продолжается ниже
      for (let X = 0; X < W; X++) { const tx = X - ox;
        if (tx >= l && tx <= r) {
          // крайний столбец куртки: край у нее полупрозрачный, вещь под ней просвечивала каймой (розовая кромка у плеча джинсовки)
          if ((tx <= l + 1 || tx >= r - 1) && r - l > 8 && low[tx] - y > 3) { x.fillRect(X, oy + y, 1, 1); continue; }
          // внутри строки куртки: вещь над пустым фоном (между рукавом и полой) не видна, если куртка в этом столбце идет ниже
          const yy = oy + y; if (yy >= 0 && yy < H && bgq[yy * W + X] && !(p[(y * t.width + tx) * 4 + 3] > 60) && low[tx] - y > 3) x.fillRect(X, yy, 1, 1);
          continue; }
        const lw = tx >= 0 && tx < t.width ? low[tx] : -1;
        // столбцы вне куртки: прячем, если строка выше нижней точки соседнего края куртки
        const edge = tx < l ? low[l] : low[r];
        // столбец, где куртка кончилась выше этой строки, – под подолом, вещь видна (иначе манжета режет юбку строкой)
        // у шапки только свои столбцы: рядом с ней волосы видны целиком (иначе хвостики срезаны ровной линией)
        // столбец, где куртка есть только вверху (плечо шире рукава), – это бок у рукава, а не подол: там вещь тоже прячется
        const shoulder = !hatMode && lw >= 0 && lw < t.height * 0.6;
        if ((lw >= 0 && !shoulder && y <= lw) || (!hatMode && (lw < 0 || shoulder) && y <= Math.max(edge - 2, shoulder ? lw : -1))) x.fillRect(X, oy + y, 1, 1); }
    }
    // плечи: над верхним краем куртки вещь под ней не торчит (кроме полосы шеи, там ворот нижней вещи – это слои)
    const top = new Int32Array(t.width).fill(-1);
    for (let xx = 0; xx < t.width; xx++) for (let y = 0; y < t.height; y++) if (p[(y * t.width + xx) * 4 + 3] > 60) { top[xx] = y; break; }
    for (let xx = 0; xx < t.width; xx++) { const X = ox + xx; if (top[xx] < 0 || (X >= 108 && X <= 148)) continue; x.fillRect(X, Math.max(0, oy + top[xx] - 6), 1, 6); }
    // верх под курткой (topMode): сбоку от подола куртки он не виден вовсе. Иначе манжета худи торчит из-под рукава дождевика
    // кусочком у кисти. Низ и платье под подолом видны как раньше
    if (topMode) { const maxLow = Math.max(...low); let hl = t.width, hr = -1;
      for (let y = Math.max(0, maxLow - 3); y <= maxLow; y++) for (let xx = 0; xx < t.width; xx++) if (p[(y * t.width + xx) * 4 + 3] > 60) { hl = Math.min(hl, xx); hr = Math.max(hr, xx); }
      if (hr >= 0) for (let xx = 0; xx < t.width; xx++) { if (xx >= hl - 1 && xx <= hr + 1) continue; const X = ox + xx; if (X >= 108 && X <= 148) continue;
        const from = top[xx] >= 0 ? oy + top[xx] : 0; x.fillRect(X, from, 1, H); } }
    spanCanvas[key] = c; spanMasks[key] = c.toDataURL('image/png');
    return spanMasks[key];
  }

  // Прическа под шапкой: маска шапки (spanMask в режиме шапки) плюс уборка оторванных кусочков. Края пучков и прядь хвоста,
  // вышедшие за шапку сбоку, после маски висят отдельно от прически – такие куски (меньше 15% самого большого) прячутся.
  // Хвостики по бокам и кудряшки – крупные куски, они остаются
  const hatHair = {};
  function hatHairMask(hatId, hairId) {
    const key = hatId + '|' + hairId; if (hatHair[key]) return hatHair[key];
    // прическа с макушки (пучки, высокий хвост, topKnot): рядом с шапкой прячется все выше ее нижнего края, как под курткой,
    // и все над верхом шапки. Иначе края пучков за козырьком висят кусками, связанными с прядями у виска
    const knot = R.byId[hairId] && R.byId[hairId].topKnot, W = 256, H = 384, k = 0.25, N = W * H;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    if (knot) {
      // в полосе шире шапки на 10 точек (40 px) с каждой стороны прячется все выше ее нижнего края в этом столбце
      // (за краем шапки – край ближнего столбца). Край маски размыт: хвост выходит из-под шапки мягко, без ровного среза
      const hd = R.data[hatId], tc = document.createElement('canvas'); tc.width = W; tc.height = H; const tcx = tc.getContext('2d');
      tcx.drawImage(hd.img, hd.x * k, hd.y * k, hd.w * k, hd.h * k); const ap = tcx.getImageData(0, 0, W, H).data;
      const low = new Int32Array(W).fill(-1); let L = W, Rr = -1;
      for (let X = 0; X < W; X++) for (let y = H - 1; y >= 0; y--) if (ap[(y * W + X) * 4 + 3] > 60) { low[X] = y; L = Math.min(L, X); Rr = Math.max(Rr, X); break; }
      const g = document.createElement('canvas'); g.width = W; g.height = H; const gx = g.getContext('2d');
      gx.fillStyle = '#fff'; gx.fillRect(0, 0, W, H); gx.fillStyle = '#000';
      if (Rr >= 0) for (let X = Math.max(0, L - 10); X <= Math.min(W - 1, Rr + 10); X++) { const yb = low[Math.max(L, Math.min(Rr, X))]; if (yb >= 0) gx.fillRect(X, 0, 1, yb + 1); }
      x.filter = 'blur(1.5px)'; x.drawImage(g, 0, 0); x.filter = 'none';
    } else { spanMask(hatId, true); x.drawImage(spanCanvas[hatId + '@hat'], 0, 0); }
    const m = x.getImageData(0, 0, W, H), mp = m.data, d = R.data[hairId];
    const t = document.createElement('canvas'); t.width = W; t.height = H; const tx = t.getContext('2d');
    tx.drawImage(d.img, d.x * k, d.y * k, d.w * k, d.h * k); const hp = tx.getImageData(0, 0, W, H).data;
    const vis = new Uint8Array(N); for (let i = 0; i < N; i++) if (hp[i * 4 + 3] > 60 && mp[i * 4] > 128) vis[i] = 1;
    const lab = new Int32Array(N), size = [0]; let n = 0;
    for (let i = 0; i < N; i++) { if (!vis[i] || lab[i]) continue; n++; let cnt = 0; const st = [i]; lab[i] = n;
      while (st.length) { const q = st.pop(); cnt++; const qx = q % W;
        for (const o of [qx > 0 ? q - 1 : -1, qx < W - 1 ? q + 1 : -1, q - W, q + W]) if (o >= 0 && o < N && vis[o] && !lab[o]) { lab[o] = n; st.push(o); } }
      size.push(cnt); }
    const big = Math.max(0, ...size), drop = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (lab[i] && size[lab[i]] < big * 0.15) drop[i] = 1;
    // и полупрозрачная кайма вокруг убранного куска
    for (let i = 0; i < N; i++) { if (!drop[i]) continue; const ix = i % W;
      for (const o of [i, ix > 0 ? i - 1 : -1, ix < W - 1 ? i + 1 : -1, i - W, i + W]) if (o >= 0 && o < N && !(lab[o] && !drop[o])) { mp[o * 4] = mp[o * 4 + 1] = mp[o * 4 + 2] = 0; } }
    x.putImageData(m, 0, 0);
    hatHair[key] = c.toDataURL('image/png');
    return hatHair[key];
  }

  // Маска «носки под обувью»: ниже верха обуви носок виден только в пределах ее контура, отдельно для каждой ноги.
  // Стопа в носках шире обуви, без маски пальцы колготок торчат из-под подошвы
  const shoeMasks = {};
  function shoeMask(id, open) {
    const mk = id + (open ? '@open' : '');
    if (shoeMasks[mk]) return shoeMasks[mk];
    const d = R.data[id], k = 0.25, W = 256, H = 384;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000';
    const t = document.createElement('canvas'); t.width = Math.ceil(d.w * k); t.height = Math.ceil(d.h * k);
    const tx = t.getContext('2d'); tx.drawImage(d.img, 0, 0, t.width, t.height);
    const p = tx.getImageData(0, 0, t.width, t.height).data;
    const ox = Math.round(d.x * k), oy = Math.round(d.y * k);
    // ноги делятся по пустому промежутку между обувью (правая стопа заходит за середину картинки)
    const has = new Uint8Array(W); for (let X = 0; X < W; X++) { const xx = X - ox; if (xx < 0 || xx >= t.width) continue;
      for (let y = 0; y < t.height; y++) if (p[(y * t.width + xx) * 4 + 3] > 60) { has[X] = 1; break; } }
    let mid = 128, best = -1; for (let X = 90; X < 166; X++) { if (has[X]) continue; let e = X; while (e < 166 && !has[e]) e++; if (e - X > best) { best = e - X; mid = (X + e) >> 1; } X = e; }
    for (const [a, b] of [[0, mid], [mid, W]]) {
      let last = -1; const L = [], Rr = []; let maxW = 0;
      for (let y = 0; y < t.height; y++) { let l = -1, r = -1;
        for (let X = a; X < b; X++) { const xx = X - ox; if (xx < 0 || xx >= t.width) continue; if (p[(y * t.width + xx) * 4 + 3] > 60) { if (l < 0) l = X; r = X; } }
        L[y] = l; Rr[y] = r; if (l >= 0) { last = y; maxW = Math.max(maxW, r - l); } }
      // по строкам только в широкой части обуви: у ремешка и края голенища носок рядом – это нога
      let top = -1; for (let y = 0; y < t.height; y++) if (L[y] >= 0) { top = y; break; }
      // только нижняя часть обуви (подошва, носок): выше носок в вырезе и у щиколотки – это нога
      for (let y = 0; y < t.height; y++) { const l = L[y], r = Rr[y]; if (l < 0 || r - l < maxW * 0.7 || y < top + (last - top) * 0.4) continue;
        // на шаг внутрь: край обуви сам закрывает носок, а в четверти разрешения иначе остается полоска в 4 пикселя
        x.fillRect(a, oy + y, Math.max(0, l + 1 - a), 1); x.fillRect(r, oy + y, Math.max(0, b - r), 1); }
      if (last >= 0) x.fillRect(a, oy + last, b - a, H);
      // по столбцам: ниже нижней точки обуви носка нет (подошва изогнута, кончики пальцев под ней)
      for (let X = a; X < b; X++) { const xx = X - ox; if (xx < 0 || xx >= t.width) continue; let lo = -1;
        for (let y = t.height - 1; y >= 0; y--) if (p[(y * t.width + xx) * 4 + 3] > 60) { lo = y; break; }
        // под открытой обувью носок виден насквозь через полупрозрачный край подошвы: обрезка на шаг выше
        if (lo >= 0) x.fillRect(X, oy + lo - (open ? 1 : 0), 1, H); } }
    shoeMasks[mk] = c.toDataURL('image/png');
    return shoeMasks[mk];
  }

  // Сандалии на носках: из слоя убирается кожа стопы и пальцев (keepskin), между ремешками виден носок.
  // Ткань ищется по исходному цвету вещи, контур и блики остаются только рядом с ней; маска одна на все расцветки
  const strapMasks = {}, overSocks = {};
  function strapMask(id) {
    if (strapMasks[id]) return strapMasks[id];
    const img = R.data[id].img, w = img.width, h = img.height, n = w * h;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const p = x.getImageData(0, 0, w, h).data, F = new Uint8Array(n), S = new Uint8Array(n);
    // оттенок ткани по исходному цвету вещи: средний по слою смешан с кожей стопы
    const oc = hexRgb((DU.COLORS[R.byId[id].orig] || DU.COLORS.white).hex), hue = hsv(oc[0], oc[1], oc[2])[0];
    for (let k = 0; k < n; k++) { const i = k * 4; if (p[i + 3] < 20) continue; const [hh, sa, v] = hsv(p[i], p[i + 1], p[i + 2]);
      let dh = Math.abs(hh - hue); dh = Math.min(dh, 360 - dh);
      if (dh < 14 && sa > 0.3 && v > 90) F[k] = 1;
      else if (skinness(hh, sa, v) > 0.15 || (hh < 33 && sa > 0.2 && v > 60)) S[k] = 1; }
    // рядом с тканью (3 пикселя): контур ремешка и блики
    let N = F.slice(); for (let t = 0; t < 3; t++) { const B = N.slice(); for (let k = 0; k < n; k++) { if (N[k]) continue; const xx = k % w;
      if ((xx > 0 && N[k - 1]) || (xx < w - 1 && N[k + 1]) || (k >= w && N[k - w]) || (k < n - w && N[k + w])) B[k] = 1; } N = B; }
    const M = new Uint8Array(n); for (let k = 0; k < n; k++) M[k] = F[k] || (N[k] && !S[k]) ? 1 : 0;
    // мягкий край: среднее по соседям 3x3, иначе ремешки с зубцами
    const A = new Float32Array(n); for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { let sum = 0, cnt = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, x2 = xx + dx; if (yy < 0 || yy >= h || x2 < 0 || x2 >= w) continue; sum += M[yy * w + x2]; cnt++; }
      A[y * w + xx] = M[y * w + xx] ? Math.max(0.5, sum / cnt) : sum / cnt * 0.6; }
    return (strapMasks[id] = { w, h, A });
  }
  R.overSocks = function (id, key) {
    const ck = id + '|' + key; if (overSocks[ck]) return overSocks[ck];
    const m = strapMask(id), c = document.createElement('canvas'); c.width = m.w; c.height = m.h; const x = c.getContext('2d');
    x.drawImage(key === 'orig' || !R.byId[id].recolor ? R.data[id].img : variantCanvas(id, key, false), 0, 0, m.w, m.h);
    const im = x.getImageData(0, 0, m.w, m.h), q = im.data; for (let k = 0; k < m.A.length; k++) q[k * 4 + 3] = Math.round(q[k * 4 + 3] * m.A[k]);
    x.putImageData(im, 0, 0);
    return (overSocks[ck] = c.toDataURL('image/png'));
  };

  // Маска «заправлено в сапоги» для штанов: к краю голенища штанина сужается до его ширины (сильнее у самого края),
  // в проеме штаны видны, ниже их нет. Узкие легинсы и так внутри голенища, широкие джинсы уходят в сапог без торчащих боков
  const tuckMasks = {};
  function tuckMask(id) {
    if (tuckMasks[id]) return tuckMasks[id];
    const d = R.data[id], k = 0.25, W = 256, H = 384, T = 24, D = 7, M = 16;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const t = document.createElement('canvas'); t.width = Math.ceil(d.w * k); t.height = Math.ceil(d.h * k);
    const tx = t.getContext('2d'); tx.drawImage(d.img, 0, 0, t.width, t.height);
    const p = tx.getImageData(0, 0, t.width, t.height).data, ox = Math.round(d.x * k), oy = Math.round(d.y * k);
    const on = (X, y) => { const xx = X - ox; return xx >= 0 && xx < t.width && y >= 0 && y < t.height && p[(y * t.width + xx) * 4 + 3] > 60; };
    // ноги по пустому промежутку между сапогами, как у маски носков
    const has = new Uint8Array(W); for (let X = 0; X < W; X++) for (let y = 0; y < t.height; y++) if (on(X, y)) { has[X] = 1; break; }
    let mid = 128, best = -1; for (let X = 90; X < 166; X++) { if (has[X]) continue; let e = X; while (e < 166 && !has[e]) e++; if (e - X > best) { best = e - X; mid = (X + e) >> 1; } X = e; }
    const legs = [];
    // ободок: первая строка, где сапог уже почти во всю ширину голенища (одиночная точка выше – не край)
    for (const [a, b] of [[0, mid], [mid, W]]) {
      const sp = []; let maxW = 0, first = -1;
      for (let y = 0; y < t.height; y++) { let l = -1, r = -1; for (let X = a; X < b; X++) if (on(X, y)) { if (l < 0) l = X; r = X; }
        sp[y] = [l, r]; if (l >= 0) { if (first < 0) first = y; if (y < first + 40) maxW = Math.max(maxW, r - l); } }
      if (first < 0) continue;
      let top = first; while (top < t.height - 2 && !(sp[top][0] >= 0 && sp[top][1] - sp[top][0] >= maxW * 0.6)) top++;
      const [l, r] = sp[top + 1][0] >= 0 ? sp[top + 1] : sp[top];
      legs.push({ top: oy + top, l, r }); }
    // рисуем в половинном разрешении гладким контуром с легким размытием: по строкам четверти разрешения край шел лесенкой
    const S = 2; c.width = W * S; c.height = H * S;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    if (legs.length) { const y0 = Math.min(...legs.map((g) => g.top)) - T;
      x.fillStyle = '#000'; x.fillRect(0, y0 * S, c.width, c.height);
      x.filter = 'blur(1.2px)'; x.fillStyle = '#fff';
      for (const g of legs) { const L = g.l * S, Rr = (g.r + 1) * S, yt = g.top * S, yd = (g.top + D) * S, ys = (g.top - T) * S, m = M * S;
        x.beginPath(); x.moveTo(L - m, y0 * S - 2); x.lineTo(L - m, ys); x.lineTo(L, yt); x.lineTo(L, yd); x.lineTo(Rr, yd); x.lineTo(Rr, yt); x.lineTo(Rr + m, ys); x.lineTo(Rr + m, y0 * S - 2); x.closePath(); x.fill(); }
      x.filter = 'none'; }
    tuckMasks[id] = c.toDataURL('image/png');
    return tuckMasks[id];
  }

  // Верх колготок: на картинке они начинаются под серыми шортами основы, край короче желтых шорт и пышной юбки.
  // Продолжаем вверх на rise пикселей по силуэту ног основы, рисунок берется зеркально из строк ниже края
  const rises = {};
  function riseTop(id, key) {
    const ck = id + '|' + key; if (rises[ck]) return rises[ck];
    const d = R.data[id], it = R.byId[id], X1 = 325, w = 345, R0 = d.y + 20, Y0 = R0 - it.rise - 20, h = R0 - Y0;
    const px = (img, x, y, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'); g.drawImage(img, x, y); return g.getImageData(0, 0, w, hh).data; };
    const src = key === 'orig' || !it.recolor ? d.img : variantCanvas(id, key, false);
    const base = px(R.base.img, -X1, -Y0, h), low = px(src, d.x - X1, d.y - R0, h + 1);
    // две ноги в строке: отрезки непрозрачного шириной от 40
    const segs = (p, y) => { const o = []; let l = -1; for (let x = 0; x <= w; x++) { const on = x < w && p[(y * w + x) * 4 + 3] > 128; if (on && l < 0) l = x; if (!on && l >= 0) { if (x - l > 40) o.push([l, x - 1]); l = -1; } } return o; };
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), out = g.createImageData(w, h), q = out.data;
    // колготки чуть шире ноги: эта разница держится до верха, без ступеньки по бокам
    const A0 = segs(base, h - 1), B0 = segs(low, 1), dl = [0, 1].map((j) => (A0[j] && B0[j] ? [B0[j][0] - A0[j][0], B0[j][1] - A0[j][1]] : [0, 0]));
    for (let y = h - 1; y >= 0; y--) { const yl = h - y, A = segs(base, y), B = segs(low, yl); if (A.length !== 2 || B.length !== 2) continue;
      for (let j = 0; j < 2; j++) { const l = Math.max(0, A[j][0] + dl[j][0]), r = Math.min(w - 1, A[j][1] + dl[j][1]), [l2, r2] = B[j];
        for (let x = l; x <= r; x++) { const i = (y * w + x) * 4, k = (yl * w + Math.round(l2 + (x - l) / (r - l) * (r2 - l2))) * 4; q[i] = low[k]; q[i + 1] = low[k + 1]; q[i + 2] = low[k + 2]; q[i + 3] = 255; } } }
    g.putImageData(out, 0, 0);
    return (rises[ck] = { src: c.toDataURL('image/png'), x: X1, y: Y0, w, h });
  }

  // Маска «носки под штанами»: гольфы и колготки чуть шире ноги, из-под узких легинсов они торчали по бокам голени.
  // Под длинными штанами носок виден только ниже края штанины, для каждой ноги по столбцам. Короткие (шорты, юбка) маски не дают: ''
  const hemMasks = {};
  function hemMask(id) {
    if (id in hemMasks) return hemMasks[id];
    const d = R.data[id], k = 0.25, W = 256, H = 384;
    const t = document.createElement('canvas'); t.width = W; t.height = H; const tx = t.getContext('2d', { willReadFrequently: true });
    tx.drawImage(d.img, d.x * k, d.y * k, d.w * k, d.h * k);
    const p = tx.getImageData(0, 0, W, H).data, on = (X, y) => p[(y * W + X) * 4 + 3] > 60;
    // нижняя точка штанов в каждом столбце; длинные штаны кончаются ниже середины голени (1240 в основе)
    const low = new Int32Array(W).fill(-1); let last = -1;
    for (let X = 0; X < W; X++) for (let y = H - 1; y >= 0; y--) if (on(X, y)) { low[X] = y; last = Math.max(last, y); break; }
    if (last < 310) return (hemMasks[id] = '');
    // край каждой штанины ищем в нижней полосе, ноги делим по самому широкому промежутку в ней
    const inHem = (X) => low[X] >= last - 16;
    let mid = 128, best = -1; for (let X = 80; X < 176; X++) { if (inHem(X)) continue; let e = X; while (e < 176 && !inHem(e)) e++; if (e - X > best) { best = e - X; mid = (X + e) >> 1; } X = e; }
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000';
    for (const [a, b] of [[0, mid], [mid, W]]) { let end = -1;
      for (let X = a; X < b; X++) if (inHem(X)) end = Math.max(end, low[X]);
      if (end < 0) continue;
      // сбоку от штанины и в крайних столбцах (штанина сужается, столбец кончается выше) берется низ всей штанины.
      // На точку выше края: носок уходит под штанину без щели
      for (let X = a; X < b; X++) x.fillRect(X, 0, 1, (low[X] >= end - 5 ? low[X] : end) - 1); }
    return (hemMasks[id] = c.toDataURL('image/png'));
  }

  // Кукла: основа и надетые вещи по слоям (разметка SVG в пространстве основы). Вещи котенка рисует R.renderPet
  const only = (worn, pet) => { const o = {}; for (const s of Object.keys(worn)) { const it = R.byId[worn[s].id]; if (it && !!it.pet === pet) o[s] = worn[s]; } return o; };
  R.render = function (st0) {
    const st = { worn: only(st0.worn, false) };
    let defs = '';
    // ластики надетых вещей прячут куски основы (волосы под шапкой, длинные волосы под короткой стрижкой)
    const erasers = Object.values(st.worn).map((w) => R.data[w.id] && R.data[w.id].erase).filter(Boolean);
    if (erasers.length) defs += `<mask id="base-erase" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><rect width="1024" height="1536" fill="#fff"/>${erasers.map((e) => `<image href="${e.src}" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}"/>`).join('')}</mask>`;
    // основа и заплатки кожи вместо белья – одно тело: ластик вещей действует на обе
    let s = `<g${erasers.length ? ' mask="url(#base-erase)"' : ''}><image href="${R.base.src}" width="1024" height="1536"/>`;
    const hide = new Set();
    for (const slot of Object.keys(st.worn)) { const it = R.byId[st.worn[slot].id]; if (!it) continue; (it.hide || HIDE[slot] || []).forEach((h) => hide.add(h)); }
    if (R.under) for (const h of ['tank', 'shorts']) if (hide.has(h) && R.under[h]) { const u = R.under[h]; s += `<image href="${u.src}" x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}"/>`; }
    s += '</g>';
    // сережки под прической, которая закрывает уши, не видны
    const hairIt = st.worn.hair && R.byId[st.worn.hair.id];
    // низкая обувь (кеды, туфельки, сандалии) идет под штанами: штанина лежит поверх ремешка и щиколотки.
    // Высокие сапоги наоборот поверх, штаны в них заправлены
    const shoes = st.worn.shoes && R.byId[st.worn.shoes.id];
    // открытая обувь (сандалии) на носках: носок виден целиком, у обуви убрана кожа стопы
    const socksOut = !!(shoes && shoes.overSocks && st.worn.socks);
    const ord = (slot) => (slot === 'shoes' && shoes && !shoes.tuck ? R.ORDER.indexOf('socks') + 0.5 : R.ORDER.indexOf(slot));
    const worn = Object.keys(st.worn).map((slot) => ({ slot, w: st.worn[slot] }))
      .filter((o) => R.byId[o.w.id] && !(o.slot === 'ears' && hairIt && hairIt.coversEars))
      .sort((a, b) => ord(a.slot) - ord(b.slot));
    // высокие сапоги: штаны и колготки ниже голенища не видны (заправлены)
    if (shoes && shoes.tuck) defs += `<clipPath id="tuck"><rect width="1024" height="${shoes.tuck}"/></clipPath>`;
    if (shoes && shoes.tuckIn) defs += `<mask id="tuck-in" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><image href="${tuckMask(shoes.id)}" width="1024" height="1536" preserveAspectRatio="none"/></mask>`;
    // длинные штаны (и пижама): гольфы и колготки под ними видны только ниже края штанины
    const pants = [st.worn.bottom, st.worn.dress].find((w) => w && R.data[w.id] && (w === st.worn.bottom || R.byId[w.id].pants));
    const hem = st.worn.socks && pants ? hemMask(pants.id) : '';
    if (hem) defs += `<mask id="under-pants" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><image href="${hem}" width="1024" height="1536" preserveAspectRatio="none"/></mask>`;
    // верхняя одежда: верх и платье под ней не торчат за ее силуэт
    const outer = st.worn.outer && R.byId[st.worn.outer.id];
    if (outer) defs += `<mask id="under-outer" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><image href="${spanMask(outer.id)}" width="1024" height="1536" preserveAspectRatio="none"/></mask>`;
    if (outer && st.worn.top) defs += `<mask id="under-outer-top" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><image href="${spanMask(outer.id, false, true)}" width="1024" height="1536" preserveAspectRatio="none"/></mask>`;
    // шапка: прическа видна только ниже края шапки (пучки и макушка хвоста над полями не торчат)
    if (shoes) defs += `<mask id="under-shoes" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><image href="${shoeMask(shoes.id, socksOut)}" width="1024" height="1536" preserveAspectRatio="none"/></mask>`;
    const hat = st.worn.hat && R.byId[st.worn.hat.id];
    if (hat) defs += `<mask id="under-hat" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><image href="${st.worn.hair && R.data[st.worn.hair.id] ? hatHairMask(hat.id, st.worn.hair.id) : spanMask(hat.id, true)}" width="1024" height="1536" preserveAspectRatio="none"/></mask>`;
    for (const o of worn) {
      const d = R.data[o.w.id];
      // заправлено в сапоги и спрятано под курткой – оба условия сразу (раньше маска куртки затирала обрезку по сапогам)
      // у высоких резиновых сапог (tuckIn) штаны заправлены всегда, даже широкие джинсы
      // платье со штанинами (пижама, pants) заправляется в высокие резиновые сапоги так же, как штаны
      const legs = o.slot === 'bottom' || (o.slot === 'dress' && R.byId[o.w.id].pants);
      const tuck = shoes && shoes.tuck && ((o.slot === 'bottom' && (!R.byId[o.w.id].notuck || shoes.tuckIn)) || o.slot === 'socks' || (legs && shoes.tuckIn));
      const attr = outer && o.slot === 'top' ? ' mask="url(#under-outer-top)"' : outer && (o.slot === 'dress' || o.slot === 'bottom') ? ' mask="url(#under-outer)"' : hat && o.slot === 'hair' ? ' mask="url(#under-hat)"' : shoes && o.slot === 'socks' ? ' mask="url(#under-shoes)"' : '';
      let over = '';
      const href = socksOut && o.slot === 'shoes' ? R.overSocks(o.w.id, o.w.color) : R.full(o.w.id, o.w.color);
      const img = `<image data-item="${o.w.id}" href="${href}" x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}"${attr}/>`;
      // штаны сужаются в голенище маской, колготки и носки обрезаются по краю (у них своя маска под обувью)
      // под шортами и юбкой покороче верх колготок (rise) дорисован выше края серых шорт основы
      const img2 = R.byId[o.w.id].rise && hide.has('shorts') && !hem ? riseTop(o.w.id, o.w.color) : null;
      if (img2) over = `<image href="${img2.src}" x="${img2.x}" y="${img2.y}" width="${img2.w}" height="${img2.h}"/>`;
      const part = tuck ? (legs && shoes.tuckIn ? `<g mask="url(#tuck-in)">${img}</g>` : `<g clip-path="url(#tuck)">${img}</g>`) : img;
      s += (hem && o.slot === 'socks' ? `<g mask="url(#under-pants)">${part}</g>` : part) + over;
    }
    return (defs ? `<defs>${defs}</defs>` : '') + s;
  };

  // Котенок: основа и его вещи по слоям, в пространстве его основы. sfx – свой хвост id, если на странице несколько котят
  R.PET_ORDER = ['petbody', 'petneck', 'pethead', 'peteyes'];
  R.renderPet = function (st, sfx = '') {
    if (!R.pet) return '';
    const worn = only(st.worn, true), slots = Object.keys(worn).sort((a, b) => R.PET_ORDER.indexOf(a) - R.PET_ORDER.indexOf(b));
    const erasers = slots.map((sl) => R.data[worn[sl].id] && R.data[worn[sl].id].erase).filter(Boolean);
    let s = '';
    if (erasers.length) s += `<defs><mask id="pet-erase${sfx}" maskUnits="userSpaceOnUse" x="0" y="0" width="${R.pet.w}" height="${R.pet.h}"><rect width="${R.pet.w}" height="${R.pet.h}" fill="#fff"/>${erasers.map((e) => `<image href="${e.src}" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}"/>`).join('')}</mask></defs>`;
    s += `<image href="${R.pet.src}" width="${R.pet.w}" height="${R.pet.h}"${erasers.length ? ` mask="url(#pet-erase${sfx})"` : ''}/>`;
    for (const sl of slots) { const w = worn[sl], d = R.data[w.id]; s += `<image data-item="${w.id}" href="${R.full(w.id, w.color)}" x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}"/>`; }
    return s;
  };

  // Подпись цвета для 'orig': цвет, в котором вещь сгенерирована
  R.phrase = (item, key) => DU.phrase(item, key === 'orig' ? (item.orig || 'white') : key);
})();
