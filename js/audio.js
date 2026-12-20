'use strict';
// Звук: короткие эффекты и тихая музыкальная шкатулка.
// Все синтезируется на лету, файлов нет.
(function () {
  const A = (DU.audio = { music: true, sound: true });
  let ctx = null, master = null, musicBus = null, timer = null;

  function ensure() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    // iPad в беззвучном режиме глушит звук страниц; категория playback играет как видео, громкость кнопками
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* старый Safari */ }
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.0;
    musicBus.connect(master);
    return ctx;
  }

  function tone(freq, t0, dur, { type = 'sine', vol = 0.2, to = null, bus = null } = {}) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(bus || master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  A.unlock = function () { ensure(); if (A.music) A.startMusic(); };
  // iPad включает звук только из touchend или click и глушит его, когда игра уходит в фон
  let primed = false;
  A.wake = function () {
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume();
    // iOS открывает звук только после ноты, сыгранной прямо в касании: одна беззвучная выборка
    if (!primed) { primed = true; const b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.start(0); }
  };
  // сон: звуковой движок останавливается целиком (музыка встает на паузу), будит касание через wake
  A.sleep = function () { if (ctx && ctx.state === 'running') ctx.suspend(); };

  A.pop = function () {
    if (!A.sound || !ensure()) return;
    const t = ctx.currentTime;
    tone(520, t, 0.14, { to: 900, vol: 0.22 });
    tone(1320, t + 0.07, 0.16, { type: 'triangle', vol: 0.08 });
    tone(1760, t + 0.13, 0.2, { type: 'triangle', vol: 0.06 });
  };
  A.off = function () {
    if (!A.sound || !ensure()) return;
    const t = ctx.currentTime;
    tone(760, t, 0.18, { to: 300, vol: 0.18 });
  };
  A.tick = function () {
    if (!A.sound || !ensure()) return;
    tone(980, ctx.currentTime, 0.07, { type: 'triangle', vol: 0.1 });
  };
  A.giggle = function () {
    if (!A.sound || !ensure()) return;
    const t = ctx.currentTime;
    [0, 0.09, 0.18].forEach((d, i) => tone(880 + i * 120, t + d, 0.08, { type: 'sine', vol: 0.14, to: 1100 + i * 120 }));
  };
  A.whoosh = function () {
    if (!A.sound || !ensure()) return;
    const t = ctx.currentTime;
    tone(1200, t, 0.35, { to: 200, vol: 0.12, type: 'triangle' });
  };

  // мяу: два скользящих тона, вверх и вниз
  A.meow = function () {
    if (!A.sound || !ensure()) return;
    const t = ctx.currentTime;
    tone(620, t, 0.16, { to: 980, type: 'triangle', vol: 0.16 });
    tone(980, t + 0.14, 0.34, { to: 520, type: 'triangle', vol: 0.15 });
    tone(1960, t + 0.14, 0.2, { to: 1100, type: 'sine', vol: 0.03 });
  };
  // затвор фотоаппарата: щелчок шумом и короткий звон
  A.shutter = function () {
    if (!A.sound || !ensure()) return;
    const t = ctx.currentTime, n = Math.floor(ctx.sampleRate * 0.09), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.8; g.gain.value = 0.5;
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
    tone(1568, t + 0.1, 0.25, { type: 'triangle', vol: 0.09 });
    tone(2093, t + 0.18, 0.3, { type: 'triangle', vol: 0.07 });
  };

  // ---------- музыка ----------
  const MUSIC_VOL = 0.05;
  // До мажор пентатоника, мелодия случайным шагом, бас по аккордам
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  const CHORDS = [0, -3, -7, -5]; // C Am F G (смещение корня в полутонах от C)
  const C5 = 523.25;
  let step = 0, pos = 4, nextT = 0;
  function schedule() {
    while (nextT < ctx.currentTime + 0.4) {
      const bar = Math.floor(step / 8) % 4;
      if (step % 8 === 0) {
        const root = 130.81 * Math.pow(2, CHORDS[bar] / 12);
        tone(root, nextT, 2.2, { type: 'sine', vol: 0.5, bus: musicBus });
        tone(root * 1.5, nextT + 0.01, 2.0, { type: 'sine', vol: 0.22, bus: musicBus });
      }
      if (step % 2 === 0 || Math.random() < 0.3) {
        pos = Math.max(0, Math.min(SCALE.length - 1, pos + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        const f = C5 * Math.pow(2, SCALE[pos] / 12);
        tone(f, nextT, 0.9, { type: 'triangle', vol: 0.45, bus: musicBus });
        tone(f * 2, nextT, 0.5, { type: 'sine', vol: 0.12, bus: musicBus });
      }
      step++;
      nextT += 0.3;
    }
  }
  A.startMusic = function () {
    if (!ensure() || timer) return;
    nextT = ctx.currentTime + 0.1;
    musicBus.gain.setTargetAtTime(MUSIC_VOL, ctx.currentTime, 0.4);
    timer = setInterval(schedule, 120);
  };
  A.stopMusic = function () {
    if (!ctx || !timer) return;
    clearInterval(timer);
    timer = null;
    musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
  };
  A.setMusic = function (on) { A.music = on; if (on) A.startMusic(); else A.stopMusic(); };
  A.setSound = function (on) { A.sound = on; };
})();
