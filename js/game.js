'use strict';
// Интерфейс: сцена с девочкой, вкладки разделов, галерея плиток. Тап надевает, повторный тап снимает.
// Девочка и вещи – картинки (js/raster.js), фоны – вектор (js/scenes.js).
(async function () {
  const NS = DU.NS;
  const R = DU.R;
  const STORE = 'dressup.v2';

  const CATS = [
    { id: 'pet', say: 'Котенок', tint: '#eef0f7', special: true },
    { id: 'tops', say: 'Кофточки', tint: '#ffe4ef' },
    { id: 'bottoms', say: 'Штанишки и юбки', tint: '#e2eeff' },
    { id: 'dresses', say: 'Платья', tint: '#fff5c9' },
    { id: 'outer', say: 'Курточки', tint: '#e2f5e6' },
    { id: 'shoes', say: 'Обувь', tint: '#eee6ff' },
    { id: 'socks', say: 'Носочки', tint: '#ffeadb' },
    { id: 'hair', say: 'Прически', tint: '#f8e9dc' },
    { id: 'hats', say: 'Шапки', tint: '#dff4f6' },
    { id: 'acc', say: 'Сумочки и очки', tint: '#fde4e4' },
    { id: 'scene', say: 'Куда пойдем?', tint: '#e2f1ff', special: true },
    { id: 'album', say: 'Мои наряды', tint: '#fff0f6', special: true },
  ];

  // Девочка в сцене 600x900: основа 1024x1536 в масштабе 0.56, ступни около y 870
  const DOLL_S = 0.56, DOLL_X = 300 - 512 * DOLL_S, DOLL_Y = 30;
  // Котенок сидит справа у ног девочки: в его основе (1024x1536) он занимает x 345-705, y 485-1110
  const PET_BOX = [345, 485, 360, 625], PET_S = 0.32, PET_X = 470 - (PET_BOX[0] + PET_BOX[2] / 2) * PET_S, PET_Y = 890 - (PET_BOX[1] + PET_BOX[3]) * PET_S;

  await R.ready();

  // ---------- состояние ----------
  const DEFAULT = { scene: 'room', worn: {}, music: true, sound: true, cat: 'tops', last: {}, pet: true };
  let st;
  try { st = Object.assign({}, DEFAULT, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { st = Object.assign({}, DEFAULT); }
  st.last = Object.assign({}, st.last);
  // желтые волосы стали натуральными светлыми (blonde): старые сохранения переводим
  const migrate = (id, c) => (c === 'yellow' && R.byId[id] && R.byId[id].hair ? 'blonde' : c);
  for (const id of Object.keys(st.last)) st.last[id] = migrate(id, st.last[id]);
  // надетое из сохранения: только существующие вещи и цвета, несовместимое (шапка с бантом) убирается, остается верхнее по слоям
  function cleanWorn(src) {
    const worn = {};
    for (const slot of Object.keys(src || {})) { const w = src[slot]; const it = w && R.byId[w.id]; if (!it || !R.data[w.id]) continue;
      const color = migrate(w.id, w.color); if (it.colors.includes(color)) worn[slot] = { id: w.id, color }; }
    for (const slot of R.ORDER.slice().reverse()) { if (!worn[slot]) continue; const it = R.byId[worn[slot].id];
      for (const c of (R.CONFLICTS[slot] || []).concat((it && it.conflicts) || [])) if (worn[c]) delete worn[c]; }
    return worn;
  }
  st.worn = cleanWorn(st.worn);
  if (!DU.SCENE_BY_ID[st.scene]) st.scene = DU.SCENES[0] ? DU.SCENES[0].id : null;
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) { /* без сохранения */ } };

  // ---------- сохраненные наряды ----------
  // Отдельный ключ: у каждого наряда снимок 320x480 (сцена и девочка), около 25 КБ. Новые первыми, не больше 60
  const LOOKS = 'dressup.looks', MAX_LOOKS = 60;
  let looks = [];
  try { looks = JSON.parse(localStorage.getItem(LOOKS) || '[]').filter((L) => L && L.worn); } catch (e) { looks = []; }
  const saveLooks = () => {
    for (;;) {
      try { localStorage.setItem(LOOKS, JSON.stringify(looks)); return; } catch (e) { if (looks.length <= 1) return; looks.pop(); }
    }
  };
  const lookKey = (worn, scene, pet) => (pet ? 'pet|' : '') + scene + '|' + Object.keys(worn).sort().map((s) => s + ':' + worn[s].id + ':' + worn[s].color).join(',');

  const cats = CATS.filter((c) => (c.id === 'pet' ? !!R.pet : c.special || R.items.some((i) => i.cat === c.id)));
  if (!cats.find((c) => c.id === st.cat)) st.cat = cats[0].id;

  // ---------- DOM ----------
  const $ = (s) => document.querySelector(s);
  const elScene = $('#scene'), elDoll = $('#doll'), elFx = $('#fx'), elPet = $('#pet');
  const elTabs = $('#tabs'), elGrid = $('#grid'), elGallery = $('#gallery');
  $('#doll-wrap').setAttribute('transform', `translate(${DOLL_X.toFixed(1)} ${DOLL_Y}) scale(${DOLL_S})`);
  $('#pet-wrap').setAttribute('transform', `translate(${PET_X.toFixed(1)} ${PET_Y.toFixed(1)}) scale(${PET_S})`);
  { const h = $('#pet-hit'); h.setAttribute('x', (PET_X + PET_BOX[0] * PET_S).toFixed(1)); h.setAttribute('y', (PET_Y + PET_BOX[1] * PET_S).toFixed(1));
    h.setAttribute('width', (PET_BOX[2] * PET_S).toFixed(1)); h.setAttribute('height', (PET_BOX[3] * PET_S).toFixed(1)); }
  // плитка и вкладка котенка: его основа в рамке по котенку
  const PET_SVG = R.pet ? `<svg viewBox="${PET_BOX[0] - 20} ${PET_BOX[1] - 20} ${PET_BOX[3] + 40} ${PET_BOX[3] + 40}"><image href="${R.pet.src}" width="${R.pet.w}" height="${R.pet.h}" transform="translate(${(PET_BOX[3] - PET_BOX[2]) / 2} 0)"/></svg>` : '';

  // миниатюры сцен (плитки и значок вкладки) неподвижные: восемь анимированных сцен сразу заметно сажали батарею iPad
  const still = (svg) => svg.replace(/<animate(?:Transform|Motion)?\b[^>]*\/>/g, '');
  const sceneSvg = (sc) => `<svg viewBox="40 120 520 640" preserveAspectRatio="xMidYMid slice">${still(sc.draw())}</svg>`;
  const copyCanvas = (src, max) => {
    const k = Math.min(1, max / Math.max(src.width, src.height));
    const c = document.createElement('canvas'); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c;
  };

  // ---------- плитки ----------
  // Два уровня: в разделе по плитке на вещь, по нажатию – меню цветов и узоров этой вещи (open)
  let tiles = [], open = null;
  const wornOf = (it) => { const w = st.worn[it.slot]; return w && w.id === it.id ? w : null; };
  const colorFor = (it) => { const w = wornOf(it); return w ? w.color : (it.colors.includes(st.last[it.id]) ? st.last[it.id] : it.colors[0]); };
  function tilesFor(cat) {
    if (cat.id === 'scene') return DU.SCENES.map((sc) => ({ kind: 'scene', k: sc.id, say: sc.name }));
    // альбом: первой плитка с камерой (сохранить, что надето сейчас), дальше сохраненные наряды
    if (cat.id === 'pet' && !(open && open.cat === 'pet')) return [{ kind: 'pet', say: 'Котенок' }].concat(R.items.filter((i) => i.cat === 'pet').map((it) => { const k = colorFor(it); return { kind: 'pick', item: it, k, say: R.phrase(it, k) }; }));
    if (cat.id === 'album') return [{ kind: 'save', say: 'Сохранить наряд' }].concat(looks.map((L) => ({ kind: 'look', look: L, say: 'Наряд' })));
    if (open && open.cat === cat.id) return [{ kind: 'back', say: 'Назад' }].concat(open.colors.map((c) => ({ kind: 'item', item: open, k: c, say: R.phrase(open, c) })));
    return R.items.filter((i) => i.cat === cat.id).map((it) => { const k = colorFor(it); return { kind: 'pick', item: it, k, say: R.phrase(it, k) }; });
  }
  function isOn(t) {
    if (t.kind === 'scene') return st.scene === t.k;
    if (t.kind === 'look') return lookKey(t.look.worn, t.look.scene, t.look.pet) === lookKey(st.worn, st.scene, st.pet);
    if (t.kind === 'pet') return st.pet;
    if (t.kind === 'back' || t.kind === 'save') return false;
    const w = wornOf(t.item);
    return !!w && (t.kind === 'pick' || w.color === t.k);
  }
  const BACK = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#fff"/><path d="M58 28 L36 50 L58 72" fill="none" stroke="#b07fd6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CAMERA = '<svg viewBox="0 0 40 40"><path d="M7 14.5 C7 12.6 8.4 11.2 10.3 11.2 H13.6 L15.9 7.8 H24.1 L26.4 11.2 H29.7 C31.6 11.2 33 12.6 33 14.5 V27.7 C33 29.6 31.6 31 29.7 31 H10.3 C8.4 31 7 29.6 7 27.7 Z" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/><circle cx="20" cy="20.8" r="5.4" fill="none" stroke="currentColor" stroke-width="2.8"/></svg>';
  const SAVE_TILE = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#fff"/><g transform="translate(22 22) scale(1.4)" style="color:#e0609f">${CAMERA.replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;
  const ALBUM = '<svg viewBox="0 0 100 100"><rect x="24" y="16" width="52" height="68" rx="9" fill="#fff" stroke="#e0609f" stroke-width="6" transform="rotate(-9 50 50)"/><rect x="24" y="16" width="52" height="68" rx="9" fill="#ffe4ef" stroke="#e0609f" stroke-width="6" transform="rotate(7 50 50)"/><path d="M50 64 C38 56 34 50 34 44.5 C34 40 37.5 36.5 41.8 36.5 C45 36.5 48 38.5 50 41.5 C52 38.5 55 36.5 58.2 36.5 C62.5 36.5 66 40 66 44.5 C66 50 62 56 50 64 Z" fill="#ff6fae"/></svg>';
  const DEL = '<span class="del" aria-label="Удалить"><svg viewBox="0 0 24 24"><path d="M7 7 L17 17 M17 7 L7 17" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg></span>';
  function tileInner(t) {
    if (t.kind === 'scene') return sceneSvg(DU.SCENE_BY_ID[t.k]);
    if (t.kind === 'back') return BACK;
    if (t.kind === 'save') return SAVE_TILE;
    if (t.kind === 'pet') return PET_SVG;
    if (t.kind === 'look') return (t.look.snap ? `<img src="${t.look.snap}" alt="">` : ALBUM) + DEL;
    return '';
  }
  let gridJob = 0;
  function renderGrid() {
    const cat = cats.find((c) => c.id === st.cat);
    elGallery.style.setProperty('--tint', cat.tint);
    tiles = tilesFor(cat);
    elGrid.classList.remove('editing');
    elGrid.classList.toggle('grid-album', cat.id === 'album');
    elGrid.innerHTML = tiles.map((t, i) => `<button class="tile${isOn(t) ? ' on' : ''}${t.kind === 'scene' ? ' tile-scene' : ''}${t.kind === 'back' ? ' tile-back' : ''}${t.kind === 'look' ? ' tile-look' : ''}${t.kind === 'save' ? ' tile-save' : ''}" data-i="${i}" aria-label="${t.say}">${tileInner(t)}</button>`).join('');
    elGallery.scrollTop = 0;
    // картинки вещей дорисовываются порциями, вкладка открывается сразу
    const job = ++gridJob, btns = [...elGrid.querySelectorAll('.tile')];
    let i = 0;
    const step = () => {
      if (job !== gridJob) return;
      const t0 = performance.now();
      while (i < btns.length && performance.now() - t0 < 30) {
        const t = tiles[+btns[i].dataset.i];
        if (t.kind === 'item' || t.kind === 'pick') btns[i].appendChild(R.thumb(t.item.id, t.k));
        i++;
      }
      if (i < btns.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function refreshOn() { elGrid.querySelectorAll('.tile').forEach((b) => b.classList.toggle('on', isOn(tiles[+b.dataset.i]))); }

  // ---------- вкладки ----------
  function renderTabs() {
    // у альбома на вкладке последний сохраненный наряд, пока пусто – значок альбома
    const albumIcon = () => (looks[0] && looks[0].snap ? `<img src="${looks[0].snap}" alt="">` : ALBUM);
    elTabs.innerHTML = cats.map((c) => `<button class="tab${c.id === st.cat ? ' on' : ''}${c.id === 'scene' ? ' tab-scene' : ''}${c.id === 'album' ? ' tab-album' : ''}" data-cat="${c.id}" style="--tint:${c.tint}" aria-label="${c.say}">${c.id === 'scene' && DU.SCENE_BY_ID[st.scene] ? sceneSvg(DU.SCENE_BY_ID[st.scene]) : c.id === 'album' ? albumIcon() : c.id === 'pet' ? PET_SVG : ''}</button>`).join('');
    elTabs.querySelectorAll('.tab').forEach((b) => {
      const cat = cats.find((c) => c.id === b.dataset.cat);
      if (cat.special) return;
      const it = R.items.find((i) => i.cat === cat.id);
      b.appendChild(copyCanvas(R.thumb(it.id, 'orig'), 96));
    });
  }

  // ---------- сцена и кукла ----------
  function renderScene() {
    const sc = DU.SCENE_BY_ID[st.scene];
    elScene.innerHTML = sc ? sc.draw() : '';
    elScene.classList.remove('fade');
    requestAnimationFrame(() => requestAnimationFrame(() => elScene.classList.add('fade')));
  }
  function renderDoll() { elDoll.innerHTML = R.render(st); elPet.innerHTML = st.pet ? R.renderPet(st) : ''; }

  const elDollLayer = $('#doll-svg');
  function hop() { elDollLayer.classList.remove('hop'); void elDollLayer.getBoundingClientRect(); elDollLayer.classList.add('hop'); }
  const elPetLayer = $('#pet-anim');
  function petHop() { elPetLayer.classList.remove('hop'); void elPetLayer.getBoundingClientRect(); elPetLayer.classList.add('hop'); }
  const petBox = () => ({ x: PET_X + PET_BOX[0] * PET_S, y: PET_Y + PET_BOX[1] * PET_S, width: PET_BOX[2] * PET_S, height: PET_BOX[3] * PET_S });

  const SPARK_COLORS = ['#ffd84d', '#ff92c2', '#ffffff', '#9fd8ff', '#c9a7ff'];
  function sparkle(b, n = 12) {
    let html = '';
    for (let i = 0; i < n; i++) {
      const x = b.x + Math.random() * b.width, y = b.y + Math.random() * b.height;
      const r = 7 + Math.random() * 10, q = r * 0.18;
      html += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path class="spark" style="animation-delay:${(Math.random() * 0.25).toFixed(2)}s" fill="${SPARK_COLORS[i % 5]}" stroke="#fff" stroke-width="1.5" d="M0 ${-r} C${q} ${-q} ${q} ${-q} ${r} 0 C${q} ${q} ${q} ${q} 0 ${r} C${-q} ${q} ${-q} ${q} ${-r} 0 C${-q} ${-q} ${-q} ${-q} 0 ${-r} Z"/></g>`;
    }
    const g = document.createElementNS(NS, 'g'); g.innerHTML = html; elFx.appendChild(g);
    setTimeout(() => g.remove(), 1300);
  }
  const itemBox = (id) => { const d = R.data[id];
    if (R.byId[id] && R.byId[id].pet) return { x: PET_X + d.x * PET_S, y: PET_Y + d.y * PET_S, width: d.w * PET_S, height: d.h * PET_S };
    return { x: DOLL_X + d.x * DOLL_S, y: DOLL_Y + d.y * DOLL_S, width: d.w * DOLL_S, height: d.h * DOLL_S }; };

  // ---------- снимок наряда ----------
  // Сцена и девочка одной картинкой SVG, она рисуется в canvas. Все картинки внутри – data URL, canvas не блокируется
  const SNAP_W = 320, SNAP_H = 480;
  function snapshot(worn, scene, pet) {
    const sc = DU.SCENE_BY_ID[scene];
    const petG = pet && R.pet ? `<g transform="translate(${PET_X.toFixed(1)} ${PET_Y.toFixed(1)}) scale(${PET_S})">${R.renderPet({ worn })}</g>` : '';
    // тени и блики сцен берут цвет из стилей страницы (.sh, .hl), в отдельной картинке их нет – кладем внутрь, иначе они черные
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="${SNAP_W}" height="${SNAP_H}" preserveAspectRatio="xMidYMid slice"><style>.sh{fill:#5a2f70;opacity:.17}.hl{fill:#fff;opacity:.38}</style>${sc ? sc.draw() : ''}<g transform="translate(${DOLL_X.toFixed(1)} ${DOLL_Y}) scale(${DOLL_S})">${R.render({ worn })}</g>${petG}</svg>`;
    return new Promise((res) => {
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      const img = new Image();
      const done = (v) => { URL.revokeObjectURL(url); res(v); };
      img.onload = () => { try { const c = document.createElement('canvas'); c.width = SNAP_W; c.height = SNAP_H; c.getContext('2d').drawImage(img, 0, 0, SNAP_W, SNAP_H); done(c.toDataURL('image/webp', 0.82)); } catch (e) { done(null); } };
      img.onerror = () => done(null);
      img.src = url;
    });
  }
  const elFlash = $('#flash');
  function flash() { elFlash.classList.remove('go'); void elFlash.offsetWidth; elFlash.classList.add('go'); }
  // снимок вылетает со сцены и прячется в вкладку альбома
  function flyToAlbum(src) {
    const tab = elTabs.querySelector('.tab-album'); if (!tab || !src) return;
    const from = elDollLayer.getBoundingClientRect(), to = tab.getBoundingClientRect();
    const h = Math.min(from.height * 0.7, 420), w = h * SNAP_W / SNAP_H;
    const im = document.createElement('img'); im.src = src; im.className = 'fly';
    Object.assign(im.style, { left: from.left + from.width / 2 - w / 2 + 'px', top: from.top + from.height * 0.12 + 'px', width: w + 'px', height: h + 'px' });
    document.body.appendChild(im);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height * 0.12 + h / 2), k = to.height / h;
    const anim = im.animate([
      { transform: 'translate(0, 0) rotate(0) scale(1)', opacity: 1 },
      { transform: 'translate(0, -18px) rotate(-4deg) scale(1.04)', opacity: 1, offset: 0.25 },
      { transform: `translate(${dx}px, ${dy}px) rotate(8deg) scale(${k})`, opacity: 0.9 },
    ], { duration: 900, easing: 'cubic-bezier(.5, 0, .3, 1)' });
    anim.onfinish = () => { im.remove(); const t2 = elTabs.querySelector('.tab-album'); if (t2) { t2.classList.remove('bump'); void t2.offsetWidth; t2.classList.add('bump'); } };
  }
  let saving = false;
  async function saveLook() {
    if (saving) return;
    if (!Object.keys(st.worn).length) { DU.audio.off(); hop(); return; }
    flash(); DU.audio.shutter();
    const key = lookKey(st.worn, st.scene, st.pet);
    const dup = looks.findIndex((L) => lookKey(L.worn, L.scene, L.pet) === key);
    saving = true;
    // тот же наряд второй раз не копится: поднимается наверх альбома
    let L;
    if (dup >= 0) L = looks.splice(dup, 1)[0];
    else { const worn = JSON.parse(JSON.stringify(st.worn)); L = { worn, scene: st.scene, pet: !!st.pet, t: Date.now(), snap: await snapshot(worn, st.scene, st.pet) }; }
    looks.unshift(L); if (looks.length > MAX_LOOKS) looks.length = MAX_LOOKS;
    saveLooks(); saving = false;
    renderTabs(); if (st.cat === 'album') renderGrid();
    flyToAlbum(L.snap);
  }
  function wearLook(L) {
    const worn = cleanWorn(L.worn), sceneChanged = DU.SCENE_BY_ID[L.scene] && st.scene !== L.scene;
    st.worn = worn; st.pet = !!L.pet; for (const w of Object.values(worn)) st.last[w.id] = w.color;
    if (sceneChanged) { st.scene = L.scene; renderScene(); }
    open = null; save(); renderDoll(); renderTabs(); refreshOn(); syncButtons();
    hop(); DU.audio.whoosh(); sparkle({ x: 160, y: 60, width: 280, height: 760 }, 16);
  }

  // ---------- действия ----------
  function tap(t) {
    if (t.kind === 'save') { saveLook(); return; }
    if (t.kind === 'look') { wearLook(t.look); return; }
    if (t.kind === 'pet') { togglePet(); return; }
    if (t.kind === 'scene') {
      if (st.scene === t.k) return;
      st.scene = t.k; save(); renderScene(); renderTabs(); DU.audio.whoosh(); refreshOn(); return;
    }
    if (t.kind === 'back') { open = null; renderGrid(); DU.audio.tick(); return; }
    const slot = t.item.slot, w = st.worn[slot];
    // вещь в разделе: надеть (если не надета) и открыть ее цвета. Вещь с одним вариантом надевается и снимается сразу
    if (t.kind === 'pick' && t.item.colors.length > 1) {
      open = t.item;
      if (wornOf(t.item)) { renderGrid(); DU.audio.tick(); return; }
    }
    let removed = false;
    if (w && w.id === t.item.id && (w.color === t.k || t.kind === 'pick')) { delete st.worn[slot]; removed = true; }
    else {
      st.last[t.item.id] = t.k;
      st.worn[slot] = { id: t.item.id, color: t.k };
      if (t.item.pet && !st.pet) { st.pet = true; syncButtons(); }
      for (const c of (R.CONFLICTS[slot] || []).concat(t.item.conflicts || [])) delete st.worn[c];
      // и наоборот: надетая вещь, которая не терпит этот слот (сандалии снимаются, когда надевают колготки)
      for (const s2 of Object.keys(st.worn)) { const it2 = R.byId[st.worn[s2].id]; if (s2 !== slot && it2 && (it2.conflicts || []).includes(slot)) delete st.worn[s2]; }
    }
    save(); renderDoll(); if (open && t.kind === 'pick') renderGrid(); else refreshOn();
    if (removed) { DU.audio.off(); if (t.item.pet) petHop(); else hop(); return; }
    DU.audio.pop(); if (t.item.pet) petHop(); else hop(); sparkle(itemBox(t.item.id));
  }

  // удаление из альбома – для взрослых: долгое нажатие на наряд, плитки качаются и показывают крестик.
  // Крестик удаляет, нажатие мимо крестика выходит из режима
  let pressTimer = null, longPress = false;
  elGrid.addEventListener('pointerdown', (e) => {
    longPress = false; clearTimeout(pressTimer);
    if (!e.target.closest('.tile-look') || elGrid.classList.contains('editing')) return;
    pressTimer = setTimeout(() => { longPress = true; elGrid.classList.add('editing'); DU.audio.tick(); }, 700);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) elGrid.addEventListener(ev, () => clearTimeout(pressTimer));
  elGallery.addEventListener('scroll', () => clearTimeout(pressTimer), { passive: true });
  elGrid.addEventListener('click', (e) => {
    if (longPress) { longPress = false; return; }
    const b = e.target.closest('.tile');
    if (elGrid.classList.contains('editing')) {
      if (b && e.target.closest('.del')) {
        const t = tiles[+b.dataset.i]; looks = looks.filter((L) => L !== t.look); saveLooks(); DU.audio.off();
        renderTabs(); renderGrid(); if (looks.length) elGrid.classList.add('editing');
      } else { elGrid.classList.remove('editing'); DU.audio.tick(); }
      return;
    }
    if (!b) return;
    b.classList.remove('press'); void b.offsetWidth; b.classList.add('press');
    tap(tiles[+b.dataset.i]);
  });
  elTabs.addEventListener('click', (e) => {
    const b = e.target.closest('.tab'); if (!b || b.dataset.cat === st.cat) return;
    st.cat = b.dataset.cat; open = null; save(); renderTabs(); renderGrid(); DU.audio.tick();
  });
  $('#pet-hit').addEventListener('click', () => { if (!st.pet) return; petHop(); DU.audio.meow(); sparkle(petBox(), 6); });
  $('#doll-hit').addEventListener('click', () => { hop(); DU.audio.giggle(); sparkle({ x: 160, y: 120, width: 280, height: 600 }, 10); });

  // ---------- кнопки ----------
  const btnMusic = $('#btn-music'), btnSound = $('#btn-sound');
  function syncButtons() { btnMusic.classList.toggle('off', !st.music); btnSound.classList.toggle('off', !st.sound); $('#btn-pet').classList.toggle('off', !st.pet); }
  btnMusic.addEventListener('click', () => { st.music = !st.music; DU.audio.setMusic(st.music); save(); syncButtons(); });
  btnSound.addEventListener('click', () => { st.sound = !st.sound; DU.audio.setSound(st.sound); save(); syncButtons(); if (st.sound) DU.audio.tick(); });
  $('#btn-undress').addEventListener('click', () => {
    if (!Object.keys(st.worn).length) return;
    st.worn = {}; save(); renderDoll(); refreshOn(); DU.audio.whoosh(); hop();
  });
  // случайный наряд под текущую сцену: зимой пуховик и шапка, в дождь дождевик, на пляже купальник
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const chance = (p) => Math.random() < p;
  function randomLook() {
    const L = {}, has = (id) => !!(R.byId[id] && R.data[id]);
    const put = (id, color) => { if (!has(id)) return; const it = R.byId[id]; L[it.slot] = { id, color: color || rnd(it.colors) }; };
    const any = (ids) => { const ok = ids.filter(has); if (ok.length) put(rnd(ok)); };
    const sc = st.scene;
    const body = (tops, bottoms, dresses, pDress) => { if (dresses.length && chance(pDress)) any(dresses); else { any(tops); any(bottoms); } };
    if (sc === 'beach') {
      any(['swimsuit', 'swimsuit', 'sundress', 'romper']); any(['sandals', 'sandals', 'flats']);
      if (chance(0.7)) any(['sunhat', 'cap']); if (chance(0.6)) put('sunglasses');
    } else if (sc === 'winter') {
      // зимний комбинезон сам себе куртка: с ним без пуховика
      if (has('snowsuit') && chance(0.35)) put('snowsuit');
      else { body(['sweater', 'hoodie', 'longsleeve'], ['jeans', 'leggings', 'skirt', 'overalls'], [], 0); any(['puffer', 'puffer', 'coat', 'furcoat']); }
      put('winterboots'); any(['beanie', 'beanie', 'cathat']);
      if (L.bottom && L.bottom.id === 'skirt') put('tights');
      if (chance(0.7)) put('mittens'); if (chance(0.6)) put('scarf');
    } else if (sc === 'rain') {
      body(['tshirt', 'longsleeve', 'hoodie', 'sweater'], ['jeans', 'leggings', 'skirt', 'overalls'], ['sundress', 'jumpsuit', 'tshirtdress'], 0.25);
      put('raincoat'); put('rainboots');
    } else if (sc === 'autumn') {
      body(['sweater', 'hoodie', 'longsleeve', 'blouse'], ['jeans', 'leggings', 'skirt', 'overalls'], [], 0);
      if (chance(0.6)) any(['coat', 'denimjacket', 'cardigan']); any(['sneakers', 'rainboots', 'flats']);
      if (L.bottom && L.bottom.id === 'skirt' && L.shoes && L.shoes.id !== 'rainboots') put('tights');
      if (chance(0.4)) any(['beret', 'beanie', 'cathat']); if (chance(0.3)) put('scarf');
    } else if (sc === 'night') {
      put('pajamas'); if (chance(0.6)) put('slippers'); if (chance(0.5)) any(['bow', 'headband']);
    } else {
      body(['tshirt', 'blouse', 'longsleeve', 'hoodie', 'sweater'], ['jeans', 'skirt', 'tutu', 'shorts', 'leggings', 'overalls'], ['sundress', 'partydress', 'romper', 'jumpsuit', 'tshirtdress'], 0.4);
      // дома иногда в тапочках-зайчиках
      if (sc === 'room' && chance(0.3) && has('slippers')) put('slippers'); else any(['sneakers', 'flats', 'sandals']);
      if (L.shoes && L.shoes.id !== 'slippers' && chance(L.shoes.id === 'sandals' ? 0.15 : 0.3)) any(['socks', 'socks', 'kneesocks', 'tights']);
      if (chance(0.25)) any(['denimjacket', 'cardigan']);
      if (chance(0.45)) any(['bow', 'headband', 'cap', 'sunhat', 'beret']);
      if (chance(0.15)) put('sunglasses');
    }
    // сумочка в 60% нарядов и украшение в половине, кроме ночи. Под сцену: зимой без сумок в руке (варежки), на пляже корзинка,
    // зимой из украшений только сережки (бусы под курткой, браслет под варежкой)
    if (sc !== 'night') {
      const BAGS = { beach: ['basket', 'basket', 'crossbag', 'heartbag'], winter: ['crossbag', 'heartbag', 'backpack'],
        rain: ['handbag', 'crossbag', 'heartbag', 'backpack'], autumn: ['crossbag', 'heartbag', 'backpack', 'handbag', 'clutch'] };
      if (chance(0.6)) any(BAGS[sc] || ['crossbag', 'heartbag', 'backpack', 'handbag', 'clutch', 'basket']);
      if (chance(0.5)) any(sc === 'winter' ? ['earrings'] : ['necklace', 'bracelet', 'earrings']);
    }
    // прическа: чаще натуральный цвет, иногда сказочный
    if (chance(0.6)) { const hs = R.items.filter((i) => i.cat === 'hair' && has(i.id)); if (hs.length) { const it = rnd(hs);
      put(it.id, chance(0.7) ? rnd(it.colors.filter((c) => ['orig', 'blonde', 'orange', 'black'].includes(c))) : rnd(it.colors)); } }
    // котенок одевается всегда: одна вещь по погоде обязательно, иногда вторая (зимой шапочка, в дождь дождевичок, на пляже очки)
    {
      const head = ['pet-bow', 'pet-crown'], two = (main, extra, p) => { any(main); if (chance(p)) any(extra); };
      if (sc === 'winter') two(['pet-beanie'], ['pet-scarf', 'pet-sweater'], 0.7);
      else if (sc === 'rain') two(['pet-raincoat'], head, 0.3);
      else if (sc === 'beach') two(['pet-sunglasses', 'pet-sunglasses', 'pet-crown'], head, 0.4);
      else if (sc === 'autumn') two(['pet-scarf', 'pet-sweater'], ['pet-beanie', 'pet-bow'], 0.5);
      else if (sc === 'night') any(['pet-bow', 'pet-collar']);
      else { two(head.concat(['pet-collar']), ['pet-collar'].concat(head), 0.5); if (chance(0.15)) put('pet-sunglasses'); }
    }
    // несовместимое на всякий случай убираем тем же правилом, что при загрузке
    for (const slot of R.ORDER.slice().reverse()) { if (!L[slot]) continue; const it = R.byId[L[slot].id];
      for (const c of (R.CONFLICTS[slot] || []).concat((it && it.conflicts) || [])) delete L[c]; }
    return L;
  }
  $('#btn-random').addEventListener('click', () => {
    // котенка случайный наряд одевает всегда, но с нами ли он, решает кнопка с лапкой
    st.worn = randomLook(); for (const w of Object.values(st.worn)) st.last[w.id] = w.color;
    open = null; save(); renderDoll(); renderGrid(); hop(); if (st.pet) petHop(); DU.audio.whoosh();
    sparkle({ x: 160, y: 60, width: 280, height: 760 }, 16);
  });
  $('#btn-save').addEventListener('click', saveLook);
  // котенок с нами или дома: кнопка с лапкой и первая плитка во вкладке котенка
  const btnPet = $('#btn-pet');
  if (!R.pet) btnPet.hidden = true;
  function togglePet() {
    st.pet = !st.pet; save(); renderDoll(); refreshOn(); syncButtons();
    if (st.pet) { DU.audio.meow(); petHop(); sparkle(petBox(), 8); } else DU.audio.off();
  }
  btnPet.addEventListener('click', togglePet);
  const btnFs = $('#btn-fs');
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (!document.documentElement.requestFullscreen || standalone) btnFs.hidden = true;
  btnFs.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); });

  window.addEventListener('pointerdown', function first() { DU.audio.music = st.music; DU.audio.sound = st.sound; DU.audio.unlock(); window.removeEventListener('pointerdown', first); });
  window.addEventListener('touchend', DU.audio.wake, { passive: true });
  window.addEventListener('click', DU.audio.wake);
  // батарея: без касаний 30 с анимация сцены замирает, через 2 минуты засыпает звук (касание будит), свернутая игра стоит целиком
  const sceneLayer = $('#scene-svg'); let idleScene = 0, idleSound = 0;
  function awake() {
    if (sceneLayer.animationsPaused && sceneLayer.animationsPaused()) sceneLayer.unpauseAnimations();
    clearTimeout(idleScene); clearTimeout(idleSound);
    idleScene = setTimeout(() => sceneLayer.pauseAnimations && sceneLayer.pauseAnimations(), 30000);
    idleSound = setTimeout(() => DU.audio.sleep(), 120000);
  }
  window.addEventListener('pointerdown', awake);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(idleScene); clearTimeout(idleSound); if (sceneLayer.pauseAnimations) sceneLayer.pauseAnimations(); DU.audio.sleep(); } else awake();
  });
  awake();
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  DU.audio.music = st.music; DU.audio.sound = st.sound;
  syncButtons(); renderScene(); renderDoll(); renderTabs(); renderGrid();
  DU.state = st;
  document.body.classList.add('ready');
})();
