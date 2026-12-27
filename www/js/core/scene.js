/* The signature effect: the world is lit only by the flame. Low-res frame -> dithered light pass -> nearest-neighbour upscale. */
(function (AK) {
  'use strict';
  var BD = AK.backdrops, SP = AK.sprites, P = AK.pixel, W = BD.W, H = BD.H;
  var BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  var PCOL = { embers: [255, 150, 60], snow: [236, 242, 255], sand: [214, 172, 112], rain: [140, 172, 232], ash: [150, 146, 164], stars: [255, 240, 200], none: [0, 0, 0] };
  var PCNT = { embers: 22, snow: 46, sand: 38, rain: 54, ash: 28, stars: 0, none: 0 };
  function Scene(canvas, o) {
    o = o || {};
    this.cv = canvas; this.dctx = canvas.getContext('2d');
    this.low = document.createElement('canvas'); this.low.width = W; this.low.height = H; this.lctx = this.low.getContext('2d');
    this.img = this.lctx.createImageData(W, H); this.fr = new Uint8ClampedArray(W * H * 4);
    this.t = 0; this.flame = 70; this.flameT = 70; this.tn = 0.3; this.bd = BD.get('bazaar'); this.sprites = []; this.parts = []; this.fxMode = 'embers';
    this.run = false; this.last = 0; this.acc = 0; this.pl = null; this.flameId = 'ember'; this.fk = 0; this.rnd = new AK.RNG(1234); this.you = 'ava'; this.party = []; this.who = [];
    this.static = !!o.static; this.shakeT = 0; this.cine = 0; this.noyou = false;
    this.resize();
  }
  Scene.prototype.resize = function () {
    var w = this.cv.clientWidth || 360, dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cv.width = Math.max(W, Math.round(w * dpr)); this.cv.height = Math.max(H, Math.round(w * dpr * H / W));
    this.dctx.imageSmoothingEnabled = false; this.dirty = true;
  };
  Scene.prototype.setFlame = function (pct, now) { this.flameT = pct; if (now) this.flame = pct; this.dirty = true; };
  Scene.prototype.set = function (o) {
    this.bd = BD.get(o.bg || 'bazaar'); this.fxMode = o.fx || 'embers'; this.tn = o.tn == null ? 0.3 : o.tn;
    this.you = o.you || this.you; this.party = o.party || []; this.who = o.who || []; this.flameId = o.flameId || this.flameId; this.noyou = !!o.noyou;
    this.layout(); this.initParts();
    if (o.flame != null) this.setFlame(o.flame, o.snap);
    this.dirty = true;
  };
  Scene.prototype.layout = function () {
    var gy = this.bd.gy, L = [], humans = this.party.filter(function (c) { return c !== 'zoghal'; }).slice(0, 3), dog = this.party.indexOf('zoghal') >= 0;
    var ys = humans.length ? [44, 28, 12, 60] : [36];
    if (!this.noyou) L.push({ id: 'tv:' + this.you, x: ys[0], y: gy, flip: false, ph: 0, you: true });
    if (!this.noyou) humans.forEach(function (c, i) { L.push({ id: c, x: ys[Math.min(i + 1, 3)], y: gy, flip: false, ph: 1 + i * 1.7 }); });
    if (dog && !this.noyou) L.push({ id: 'zoghal', x: humans.length ? 54 : 52, y: gy + 2, flip: false, ph: 2.2 });
    var pos = this.who.length <= 1 ? [100] : this.who.length === 2 ? [108, 84] : [112, 94, 76];
    this.who.forEach(function (id, i) { L.push({ id: id, x: pos[i], y: gy + (SP.get(id).big ? 1 : 0), flip: true, ph: 3 + i, npc: true }); });
    this.sprites = L;
    var me = L[0]; this.lx = this.bd.light ? this.bd.light[0] : (this.noyou ? 64 : me.x + 9); this.ly = this.bd.light ? this.bd.light[1] : (this.noyou ? gy - 14 : gy - 12);
  };
  Scene.prototype.initParts = function () {
    var n = PCNT[this.fxMode] || 0, i; this.parts = [];
    for (i = 0; i < n; i++) this.parts.push(this.spawn({}, true));
  };
  Scene.prototype.spawn = function (p, init) {
    var r = this.rnd, m = this.fxMode;
    p.x = r.float(0, W); p.y = init ? r.float(0, H) : (m === 'embers' ? H + 1 : -2);
    if (m === 'embers') { p.vx = r.float(-3, 3); p.vy = -r.float(5, 14); p.y = init ? r.float(30, H) : H - r.int(0, 10); }
    else if (m === 'snow') { p.vx = r.float(-4, 4); p.vy = r.float(8, 16); }
    else if (m === 'sand') { p.x = init ? p.x : -2; p.vx = r.float(44, 80); p.vy = r.float(-3, 5); }
    else if (m === 'rain') { p.vx = -6; p.vy = r.float(90, 130); }
    else { p.vx = r.float(-3, 3); p.vy = r.float(4, 10); }
    p.w = r.float(0, 6.28); return p;
  };
  Scene.prototype.pulse = function (kind) { if (AK.S && AK.S.settings.reduceMotion) return; this.pl = { k: kind, t: 0, d: kind === 'hit' ? 0.45 : 0.7 }; this.dirty = true; };
  Scene.prototype.update = function (dt) {
    this.t += dt;
    var d = this.flameT - this.flame; if (Math.abs(d) > 0.05) { this.flame += d * Math.min(1, dt * 3.2); this.dirty = true; }
    this.fk += (this.rnd.next() - 0.5) * 0.10; this.fk *= 0.86;
    if (this.pl) { this.pl.t += dt; if (this.pl.t > this.pl.d) this.pl = null; }
    var m = this.fxMode, i, p;
    for (i = 0; i < this.parts.length; i++) {
      p = this.parts[i]; p.x += (p.vx + Math.sin(this.t * 1.7 + p.w) * (m === 'embers' ? 4 : m === 'snow' ? 3 : 0)) * dt; p.y += p.vy * dt;
      if (p.y < -3 || p.y > H + 3 || p.x > W + 3 || p.x < -3) this.spawn(p, false);
    }
  };
  function blit(f, g, x0, y0, flip) {
    var w = g.w, h = g.h, d = g.r.d, i, j, k, s, X, Y;
    for (j = 0; j < h; j++) { Y = y0 + j; if (Y < 0 || Y >= H) continue; for (i = 0; i < w; i++) { s = (j * w + (flip ? w - 1 - i : i)) * 4; if (!d[s + 3]) continue; X = x0 + i; if (X < 0 || X >= W) continue; k = (Y * W + X) * 4; f[k] = d[s]; f[k + 1] = d[s + 1]; f[k + 2] = d[s + 2]; f[k + 3] = 255; } }
  }
  Scene.prototype.draw = function () {
    var bd = this.bd, f = this.fr, i, j, k, t = this.t, fl = this.flame / 100, g, s;
    f.set(bd.d);
    var emit = [];
    for (i = 0; i < this.sprites.length; i++) {
      s = this.sprites[i]; g = SP.get(s.id);
      var bob = g.sway ? Math.round(Math.sin(t * 1.4 + s.ph) * 1.6) : (Math.sin(t * 2.4 + s.ph) > 0.35 ? -1 : 0);
      var ox = g.sway ? Math.round(Math.sin(t * 0.9 + s.ph) * 2) : 0, x0 = Math.round(s.x - g.w / 2) + ox, y0 = Math.round(s.y - g.h) + bob - g.lift;
      for (j = -(g.w >> 1); j <= (g.w >> 1); j++) { var sk = (Math.round(s.y) * W + Math.round(s.x) + j) * 4, sk2 = sk + W * 4; if (sk >= 0 && sk2 < f.length) { f[sk] *= 0.5; f[sk + 1] *= 0.5; f[sk + 2] *= 0.55; if (Math.abs(j) < (g.w >> 1) - 1) { f[sk2] *= 0.7; f[sk2 + 1] *= 0.7; f[sk2 + 2] *= 0.75; } } }
      blit(f, g, x0, y0, s.flip); s.box = [x0, y0, g.w, g.h];
      for (j = 0; j < g.emit.length; j++) { var e = g.emit[j]; emit.push([s.flip ? x0 + g.w - 1 - e[0] - (e[2] - 1) : x0 + e[0], y0 + e[1], e[2], e[3], e[4]]); }
    }
    /* lantern in the hand of the first sprite */
    var me = this.sprites[0], lx = Math.round(this.lx), ly = Math.round(this.ly);
    if (!bd.light && me && me.you) { for (j = -3; j <= 2; j++) for (i = -2; i <= 2; i++) if (i === -2 || i === 2 || j === -3 || j === 2) { k = ((ly + j) * W + lx + i) * 4; if (k >= 0) { f[k] = 199; f[k + 1] = 123; f[k + 2] = 58; f[k + 3] = 255; } } }
    if (bd.camp) { for (i = 0; i < 6; i++) { k = ((57 + (i & 1)) * W + 61 + i * 1) * 4; f[k] = 90; f[k + 1] = 58; f[k + 2] = 30; f[k + 3] = 255; } }
    /* particles */
    var pc = PCOL[this.fxMode] || PCOL.none, m = this.fxMode;
    for (i = 0; i < this.parts.length; i++) { var p = this.parts[i], px = Math.round(p.x), py = Math.round(p.y); if (px < 0 || px >= W || py < 0 || py >= H) continue; for (j = 0; j < (m === 'rain' ? 3 : 1); j++) { if (py + j >= H) break; k = ((py + j) * W + px) * 4; f[k] = pc[0]; f[k + 1] = pc[1]; f[k + 2] = pc[2]; f[k + 3] = 255; } }
    /* ---- light pass ---- */
    var amb = bd.amb * (0.55 + 0.45 * fl), pl = this.pl, R = 9 + 0.62 * this.flame, rm = 1, flash = 0, fr = 0, fg = 0, fb = 0;
    R *= 1 + this.fk;
    if (this.flame < 25) { var hb = Math.max(0, Math.sin(t * 5.5)); R *= 1 + 0.09 * hb * hb; }
    if (pl) { var q = 1 - pl.t / pl.d; if (pl.k === 'flare' || pl.k === 'burn') { rm = 1 + 0.5 * q; if (pl.k === 'burn') { flash = 0.22 * q; fr = 255; fg = 140; fb = 40; } } else if (pl.k === 'hit') { flash = 0.35 * q; fr = 255; fg = 40; fb = 40; } else if (pl.k === 'dim') rm = 1 - 0.45 * q; else if (pl.k === 'good') { flash = 0.18 * q; fr = 255; fg = 220; fb = 120; } }
    R *= rm;
    var lc = P.flameLight(this.flameId), lr = lc[0] / 255, lg = lc[1] / 255, lb = lc[2] / 255, lxx = this.lx, lyy = this.ly;
    var ar = amb * 0.80 * (bd.red ? 1.3 : 1), ag = amb * 0.88 * (bd.red ? 0.9 : 1), ab = amb * 1.06 * (bd.red ? 0.8 : 1), vig = 0.16 + 0.34 * this.tn, o = this.img.data;
    for (j = 0; j < H; j++) {
      var dy = (j + 0.5 - lyy) * 1.2, ny = (j - H / 2) / (H / 2);
      for (i = 0; i < W; i++) {
        k = (j * W + i) * 4;
        var dx = i + 0.5 - lxx, d = Math.sqrt(dx * dx + dy * dy), I = d < R ? 1 - d / R : 0;
        I = I * I * (3 - 2 * I);
        var qv = Math.min(1, Math.floor(I * 6 + (BAY[j & 3][i & 3] + 0.5) / 16) / 6), nx = (i - W / 2) / (W / 2), v = 1 - vig * (nx * nx + ny * ny) * 0.5;
        var rr = f[k] * (ar + qv * lr * 1.35) * v + flash * fr, gg = f[k + 1] * (ag + qv * lg * 1.2) * v + flash * fg, bb = f[k + 2] * (ab + qv * lb) * v + flash * fb;
        o[k] = rr > 255 ? 255 : rr; o[k + 1] = gg > 255 ? 255 : gg; o[k + 2] = bb > 255 ? 255 : bb; o[k + 3] = 255;
      }
    }
    this.lctx.putImageData(this.img, 0, 0);
    /* emissive layer (glowing windows, eyes, flames) drawn after lighting */
    var ctx = this.lctx, cols = P.flameColors(this.flameId, t);
    for (i = 0; i < bd.emit.length; i++) { var e2 = bd.emit[i], c2 = e2[4]; ctx.fillStyle = 'rgb(' + c2[0] + ',' + c2[1] + ',' + c2[2] + ')'; ctx.globalAlpha = 0.55 + 0.45 * Math.min(1, amb + 0.3); ctx.fillRect(e2[0], e2[1], e2[2], e2[3]); }
    ctx.globalAlpha = 1;
    for (i = 0; i < emit.length; i++) { ctx.fillStyle = emit[i][4]; ctx.fillRect(emit[i][0], emit[i][1], emit[i][2], emit[i][3]); }
    var pw = 0.35 + 0.65 * fl;
    if (bd.camp) P.drawFlame(ctx, bd.camp[0] - 5, bd.camp[1] - 13, 10, 14, cols, t, pw);
    else if (this.sprites.length && this.sprites[0].you || this.noyou) { P.drawFlame(ctx, lx - 2, ly - 8, 4, 7, cols, t, pw); ctx.fillStyle = cols[1]; ctx.fillRect(lx - 1, ly - 2, 3, 3); ctx.fillStyle = cols[0]; ctx.fillRect(lx, ly - 1, 1, 1); }
    /* upscale */
    var dc = this.dctx, sx = 0, sy = 0;
    if (this.shakeT > 0) { sx = Math.round((this.rnd.next() - 0.5) * 6); sy = Math.round((this.rnd.next() - 0.5) * 4); }
    dc.imageSmoothingEnabled = false; dc.drawImage(this.low, 0, 0, W, H, sx, sy, this.cv.width, this.cv.height);
    this.dirty = false;
  };
  Scene.prototype.pick = function (x, y) {
    for (var i = this.sprites.length - 1; i >= 0; i--) { var b = this.sprites[i].box; if (b && x >= b[0] - 2 && x <= b[0] + b[2] + 2 && y >= b[1] - 2 && y <= b[1] + b[3] + 2) return this.sprites[i].id; }
    return null;
  };
  Scene.prototype.start = function () {
    if (this.run) return; this.run = true; var self = this, last = performance.now();
    if (this.static || (AK.S && AK.S.settings.reduceMotion)) { this.draw(); this.stat = true; }
    (function loop(ts) {
      if (!self.run) return; requestAnimationFrame(loop);
      if (document.hidden || AK.fx.frozen()) return;
      var dt = Math.min(0.1, (ts - last) / 1000); self.acc += dt; last = ts;
      if (self.stat) { if (self.dirty) { self.flame = self.flameT; self.draw(); } return; }
      if (self.acc < 0.032) return; dt = self.acc; self.acc = 0;
      if (self.shakeT > 0) self.shakeT -= dt;
      self.update(dt); self.draw();
    })(last);
  };
  Scene.prototype.stop = function () { this.run = false; };
  Scene.prototype.shake = function (s) { this.shakeT = s || 0.25; };
  /* one-off static render (album art, share card) */
  Scene.snapshot = function (o) {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 144;
    var sc = new Scene(cv, { static: true }); sc.cv.width = 256; sc.cv.height = 144;
    sc.set({ bg: o.bg, fx: 'none', who: o.who || [], party: o.party || [], you: o.you || 'ava', tn: o.tn == null ? 0.3 : o.tn, flame: o.flame == null ? 75 : o.flame, snap: true, flameId: o.flameId, noyou: !!o.noyou });
    sc.t = o.t || 1.3; sc.draw(); return cv;
  };
  AK.Scene = Scene;
})(window.AK = window.AK || {});
