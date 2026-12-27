/* Juice: background ember particles, screen shake, hit-stop, flashes, haptics, floating numbers. */
(function (AK) {
  'use strict';
  var fx = AK.fx = { freezeUntil: 0, mode: 'embers', intensity: 1 };
  var cv, ctx, W = 0, H = 0, DPR = 1, parts = [], running = false, last = 0, tAcc = 0, cols = ['#ff8a3d', '#ffd166'], hiddenFlag = false;
  var MAXP = 64;
  function reduced() { return !!(AK.S && AK.S.settings.reduceMotion); }
  fx.frozen = function () { return performance.now() < fx.freezeUntil; };
  fx.hitstop = function (ms) { if (reduced()) return; fx.freezeUntil = Math.max(fx.freezeUntil, performance.now() + ms); };
  fx.shake = function (px, ms) {
    if (reduced()) return;
    var el = document.getElementById('app'); if (!el) return;
    el.style.setProperty('--sh', (px || 6) + 'px'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    clearTimeout(fx._st); fx._st = setTimeout(function () { el.classList.remove('shake'); }, ms || 320);
  };
  fx.flash = function (color, alpha, ms) {
    if (reduced()) return;
    var f = document.getElementById('flash'); if (!f) return;
    f.style.background = color || '#fff'; f.style.setProperty('--fo', alpha == null ? 0.6 : alpha);
    f.style.animation = 'none'; void f.offsetWidth; f.style.animation = 'flashout ' + (ms || 360) + 'ms ease-out forwards';
  };
  var HAP = { tap: [6], soft: [4], confirm: [12], success: [16, 30, 26], fail: [55, 40, 55], crit: [12, 24, 12, 24, 50], heart: [26, 90, 20], thud: [38], warn: [30, 40, 30], reward: [10, 20, 10, 20, 16], long: [80] };
  fx.haptic = function (name) {
    if (!AK.S || !AK.S.settings.vibe) return;
    try { if (navigator.vibrate) navigator.vibrate(HAP[name] || HAP.tap); } catch (e) { /* unsupported */ }
  };
  fx.pop = function (el, text, cls) {
    if (!el || reduced()) return;
    var r = el.getBoundingClientRect(), d = document.createElement('div');
    d.className = 'float ' + (cls || ''); d.textContent = text;
    d.style.left = (r.left + r.width / 2 - 20) + 'px'; d.style.top = (r.top + r.height / 2 - 10) + 'px';
    document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 950);
  };
  /* ---- particles ---- */
  var MODES = {
    embers: { n: 26, spawn: function (p, r) { p.x = r() * W; p.y = H + 6; p.vx = (r() - 0.5) * 14; p.vy = -(14 + r() * 30); p.life = 4 + r() * 5; p.s = 2 + (r() < 0.25 ? 1 : 0); p.c = r() < 0.5 ? 0 : 1; p.w = r() * 6; } },
    snow: { n: 50, spawn: function (p, r) { p.x = r() * W; p.y = -6; p.vx = (r() - 0.5) * 18; p.vy = 18 + r() * 30; p.life = 8; p.s = 2 + (r() < 0.3 ? 1 : 0); p.c = 2; p.w = r() * 6; } },
    sand: { n: 44, spawn: function (p, r) { p.x = -6; p.y = r() * H; p.vx = 60 + r() * 90; p.vy = (r() - 0.5) * 16; p.life = 6; p.s = 2; p.c = 3; p.w = r() * 6; } },
    rain: { n: 56, spawn: function (p, r) { p.x = r() * W; p.y = -8; p.vx = -18; p.vy = 240 + r() * 120; p.life = 3; p.s = 2; p.c = 4; p.w = 0; } },
    ash: { n: 30, spawn: function (p, r) { p.x = r() * W; p.y = -6; p.vx = (r() - 0.5) * 12; p.vy = 10 + r() * 20; p.life = 8; p.s = 2; p.c = 5; p.w = r() * 6; } },
    stars: { n: 36, spawn: function (p, r) { p.x = r() * W; p.y = r() * H; p.vx = 0; p.vy = 0; p.life = 2 + r() * 3; p.s = 2; p.c = 2; p.w = r() * 6; } },
    none: { n: 0, spawn: function () { } }
  };
  var PCOL = ['#ff8a3d', '#ffd166', '#cfe8ff', '#d9b38c', '#8fb8ff', '#9a93b0'];
  fx.setMode = function (m) { fx.mode = MODES[m] ? m : 'embers'; if (fx.mode === 'none') parts.length = 0; };
  fx.setFlame = function (id) {
    var c = AK.pixel.flameColors(id, 0); cols = [c[2], c[1]]; PCOL[0] = c[2]; PCOL[1] = c[1];
    var s = document.body.style; s.setProperty('--flame-core', c[0]); s.setProperty('--flame-mid', c[1]); s.setProperty('--flame-out', c[2]); s.setProperty('--flame-edge', c[3]);
  };
  function resize() {
    if (!cv) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.max(1, Math.floor(W * DPR)); cv.height = Math.max(1, Math.floor(H * DPR));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = false;
  }
  function rnd() { return Math.random(); }
  function tick(ts) {
    if (!running) return;
    requestAnimationFrame(tick);
    var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    if (document.hidden || reduced() || fx.mode === 'none') { if (reduced() && ctx) ctx.clearRect(0, 0, W, H); return; }
    if (fx.frozen()) return;
    var m = MODES[fx.mode], want = Math.round(m.n * fx.intensity), i, p;
    tAcc += dt;
    while (parts.length < Math.min(want, MAXP) && rnd() < 0.5) { p = { x: 0, y: 0, vx: 0, vy: 0, life: 1, s: 2, c: 0, w: 0, a: 0, age: 0 }; m.spawn(p, rnd); if (fx.mode === 'embers' || fx.mode === 'stars') p.age = rnd() * p.life * 0.5; parts.push(p); if (parts.length > MAXP) break; }
    ctx.clearRect(0, 0, W, H);
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.age += dt;
      if (p.age > p.life || p.x > W + 8 || p.y < -10 || p.y > H + 10) { if (parts.length > want) { parts.splice(i, 1); continue; } p.age = 0; m.spawn(p, rnd); continue; }
      p.x += (p.vx + Math.sin(tAcc * 2 + p.w) * 6) * dt; p.y += p.vy * dt;
      var k = p.age / p.life, a = fx.mode === 'stars' ? 0.35 + 0.65 * Math.abs(Math.sin(p.age * 1.7 + p.w)) : (k < 0.15 ? k / 0.15 : k > 0.7 ? (1 - k) / 0.3 : 1);
      ctx.globalAlpha = Math.max(0, Math.min(1, a)) * (fx.mode === 'embers' ? 0.85 : 0.6);
      ctx.fillStyle = PCOL[p.c] || '#fff';
      if (fx.mode === 'rain') ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 6); else ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }
  fx.init = function () {
    cv = document.getElementById('fxcanvas'); if (!cv) return;
    ctx = cv.getContext('2d'); resize(); window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () { hiddenFlag = document.hidden; });
    running = true; last = performance.now(); requestAnimationFrame(tick);
  };
  fx.stop = function () { running = false; };
})(window.AK = window.AK || {});
