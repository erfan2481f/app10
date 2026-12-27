/* Procedural pixel backdrops (128x72). Each returns {d: RGBA bytes, emit: glowing rects, amb, gy (ground line), light override}. */
(function (AK) {
  'use strict';
  var P = AK.pixel, W = 128, H = 72, BD = AK.backdrops = { W: W, H: H };
  var BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  var cc = {};
  function C(h) { return cc[h] || (cc[h] = P.rgb(h)); }
  function Buf() { this.d = new Uint8ClampedArray(W * H * 4); this.emit = []; }
  Buf.prototype.set = function (x, y, c) { if (x < 0 || y < 0 || x >= W || y >= H) return; var k = (y * W + x) * 4; this.d[k] = c[0]; this.d[k + 1] = c[1]; this.d[k + 2] = c[2]; this.d[k + 3] = 255; };
  Buf.prototype.rect = function (x, y, w, h, c) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) this.set(i, j, c); };
  Buf.prototype.disc = function (cx, cy, r, c) { for (var j = Math.floor(cy - r); j <= cy + r; j++) for (var i = Math.floor(cx - r); i <= cx + r; i++) if ((i + .5 - cx) * (i + .5 - cx) + (j + .5 - cy) * (j + .5 - cy) <= r * r) this.set(i, j, c); };
  Buf.prototype.poly = function (pts, c) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, i, j;
    for (i = 0; i < pts.length; i += 2) { minx = Math.min(minx, pts[i]); maxx = Math.max(maxx, pts[i]); miny = Math.min(miny, pts[i + 1]); maxy = Math.max(maxy, pts[i + 1]); }
    for (j = Math.floor(miny); j <= maxy; j++) for (i = Math.floor(minx); i <= maxx; i++) {
      var x = i + .5, y = j + .5, ins = false;
      for (var a = 0, b = pts.length - 2; a < pts.length; b = a, a += 2) { var xi = pts[a], yi = pts[a + 1], xj = pts[b], yj = pts[b + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; }
      if (ins) this.set(i, j, c);
    }
  };
  Buf.prototype.glow = function (x, y, w, h, c) { this.emit.push([Math.round(x), Math.round(y), Math.round(w), Math.round(h), c]); };
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  /* vertical dithered gradient through colour stops */
  function sky(B, stops, y1) {
    y1 = y1 == null ? H : y1;
    for (var y = 0; y < y1; y++) {
      var s = 0; while (s < stops.length - 2 && y >= stops[s + 1][0]) s++;
      var a = stops[s], b = stops[s + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0] || 1))), ca = C(a[1]), cb = C(b[1]);
      for (var x = 0; x < W; x++) B.set(x, y, t > (BAY[y & 3][x & 3] + 0.5) / 16 ? cb : ca);
    }
  }
  function stars(B, r, n, ymax) { for (var i = 0; i < n; i++) { var x = r.int(0, W - 1), y = r.int(0, ymax), b = r.next(); B.set(x, y, b < 0.2 ? [255, 244, 214] : b < 0.55 ? [190, 200, 235] : [110, 120, 170]); } }
  function ridge(B, r, base, amp, c, rim) {
    var f1 = r.float(0.035, 0.08), f2 = r.float(0.1, 0.21), p1 = r.float(0, 6.28), p2 = r.float(0, 6.28);
    for (var x = 0; x < W; x++) {
      var h = Math.round(base + amp * (Math.sin(x * f1 + p1) + 0.5 * Math.sin(x * f2 + p2)));
      B.rect(x, h, 1, H - h, c); if (rim) B.set(x, h, rim);
    }
  }
  function peaks(B, r, base, n, hmin, hmax, c, cap) {
    for (var i = 0; i < n; i++) {
      var x = r.int(-6, W + 6), h = r.int(hmin, hmax), w = Math.round(h * r.float(0.9, 1.5));
      B.poly([x - w, base, x, base - h, x + w, base], c);
      if (cap) B.poly([x - w * 0.28, base - h * 0.72, x, base - h, x + w * 0.28, base - h * 0.72, x + w * 0.1, base - h * 0.6, x - w * 0.1, base - h * 0.66], cap);
    }
  }
  function building(B, r, x, base, w, h, c, o) {
    o = o || {};
    B.rect(x, base - h, w, h, c);
    var roof = o.roof || r.pick(['flat', 'dome', 'minaret', 'slant']);
    if (roof === 'dome') B.disc(x + w / 2, base - h, w / 2 - 0.5, c), B.rect(x + w / 2, base - h - w / 2 - 2, 1, 2, c);
    else if (roof === 'minaret') { B.rect(x + w / 2 - 1, base - h - 9, 2, 9, c); B.rect(x + w / 2 - 2, base - h - 11, 4, 2, c); }
    else if (roof === 'slant') B.poly([x - 1, base - h, x + w / 2, base - h - 5, x + w + 1, base - h], c);
    if (o.lit) for (var wy = base - h + 3; wy < base - 3; wy += 5) for (var wx = x + 2; wx < x + w - 2; wx += 4) if (r.next() < o.litP) B.glow(wx, wy, 2, 2, o.lit);
  }
  function skyline(B, r, base, c, o) { var x = -4; while (x < W) { var w = r.int(7, 15), h = r.int(8, o && o.maxh || 26); building(B, r, x, base, w, h, c, o); x += w + r.int(0, 3); } }
  function ground(B, y, c1, c2, stripe) {
    B.rect(0, y, W, H - y, c1);
    for (var x = 0; x < W; x++) for (var j = y; j < H; j += 3) if (((x + j * 3) & 3) === 0) B.set(x, j, c2);
    if (stripe) B.rect(0, y, W, 1, stripe);
  }
  function lampPosts(B, r, base, xs, post, litc, p) {
    xs.forEach(function (x) { B.rect(x, base - 14, 1, 14, post); B.rect(x - 1, base - 16, 3, 3, post); if (r.next() < p) { B.glow(x, base - 15, 1, 1, litc); B.glow(x - 1, base - 16, 3, 1, litc); } });
  }
  function statue(B, x, base, c, glow) {
    B.disc(x, base - 16, 2.6, c); B.poly([x - 3.5, base - 13, x + 3.5, base - 13, x + 5, base, x - 5, base], c); B.rect(x + 4, base - 11, 1, 6, c);
    B.rect(x + 4, base - 7, 3, 4, c); if (glow) B.glow(x + 5, base - 6, 1, 2, glow);
  }
  var DEF = {};
  DEF.bazaar = function (B, r) {
    sky(B, [[0, '#1f1442'], [22, '#5b2a73'], [40, '#c2477a'], [54, '#ff8a4d'], [62, '#ffc070']], 64);
    B.disc(98, 56, 9, C('#ffd9a0')); B.disc(98, 56, 6, C('#fff0c8'));
    skyline(B, r, 56, C('#3a2358'), { maxh: 24, lit: [255, 200, 110], litP: 0.18 });
    B.rect(0, 56, W, 8, C('#26173f'));
    skyline(B, r, 62, C('#1c1233'), { maxh: 14, roof: 'flat' });
    for (var s = 0; s < 8; s++) { var sx = s * 17 + r.int(0, 6); B.poly([sx, 52, sx + 12, 52, sx + 14, 58, sx - 2, 58], C(r.pick(['#8a2f4d', '#2f6f78', '#b8662f', '#5a3a8a']))); }
    ground(B, 62, C('#241a35'), C('#33264a'), C('#3a2d4c'));
    lampPosts(B, r, 62, [10, 34, 58, 82, 106], C('#17102a'), [255, 209, 102], 0.4);
    return { amb: 0.58, gy: 63 };
  };
  DEF.bazaar_fire = function (B, r) {
    sky(B, [[0, '#2a0a14'], [24, '#7a1f2a'], [44, '#e0502a'], [62, '#ffb050']], 64);
    skyline(B, r, 58, C('#2a0d18'), { maxh: 26, lit: [255, 160, 70], litP: 0.5 });
    for (var f = 0; f < 6; f++) { var fx = r.int(6, 120), fy = r.int(34, 50); B.glow(fx, fy, 3, 4, [255, 122, 42]); B.glow(fx + 1, fy - 2, 1, 3, [255, 209, 102]); B.glow(fx - 1, fy + 3, 5, 2, [214, 58, 50]); }
    for (var sm = 0; sm < 4; sm++) { var mx = r.int(10, 118); for (var q = 0; q < 26; q++) { var yy = 40 - q, wx = Math.round(Math.sin(q * 0.3 + sm) * 3); if (((q + sm) & 1) === 0) B.rect(mx + wx, yy, 3, 1, C('#3d2630')); } }
    skyline(B, r, 64, C('#1c0a12'), { maxh: 12, roof: 'flat' });
    ground(B, 62, C('#2a1218'), C('#4a1c20'), C('#6a2a22'));
    return { amb: 0.5, gy: 63, red: 1 };
  };
  DEF.workshop = function (B, r) {
    sky(B, [[0, '#3b271c'], [60, '#24160f']], 60);
    for (var s = 0; s < 3; s++) { var sy = 16 + s * 14; B.rect(2, sy, 66, 2, C('#5a3a22')); for (var i = 0; i < 9; i++) { var bx = 4 + i * 7 + r.int(0, 2), bh = r.int(4, 8); B.rect(bx, sy - bh, 3, bh, C(r.pick(['#7a4a8a', '#a0693a', '#2f6f78', '#8a2f4d', '#b8863a']))); B.rect(bx, sy - bh - 1, 3, 1, C('#1a1020')); } }
    B.rect(90, 8, 28, 26, C('#120a06')); B.rect(92, 10, 24, 22, C('#5a2a73'));
    B.glow(92, 10, 24, 6, [120, 60, 150]); B.glow(92, 16, 24, 7, [200, 90, 120]); B.glow(92, 23, 24, 9, [255, 150, 80]);
    B.rect(103, 10, 2, 22, C('#120a06')); B.rect(92, 20, 24, 2, C('#120a06'));
    B.rect(30, 0, 1, 7, C('#120a06')); B.rect(28, 7, 5, 4, C('#6f6a85')); B.glow(29, 8, 3, 2, [255, 209, 102]);
    B.rect(0, 58, W, 14, C('#2b1b12')); for (var p = 0; p < W; p += 9) B.rect(p, 58, 1, 14, C('#1d120b')); B.rect(0, 58, W, 1, C('#4a2f1c'));
    B.rect(52, 48, 32, 3, C('#4a2f1c')); B.rect(54, 51, 3, 9, C('#33200f')); B.rect(80, 51, 3, 9, C('#33200f'));
    return { amb: 0.36, gy: 62 };
  };
  DEF.gate = function (B, r) {
    sky(B, [[0, '#140f2e'], [30, '#3a1f4a'], [50, '#b8402a'], [62, '#ff9a50']], 64);
    stars(B, r, 26, 28);
    skyline(B, r, 60, C('#2a1030'), { maxh: 18, lit: [255, 170, 80], litP: 0.5 });
    B.glow(52, 44, 24, 18, [120, 36, 24]);
    B.rect(24, 20, 20, 44, C('#120c1f')); B.rect(84, 20, 20, 44, C('#120c1f'));
    for (var k = 0; k < 4; k++) { B.rect(24 + k * 6, 16, 4, 4, C('#120c1f')); B.rect(84 + k * 6, 16, 4, 4, C('#120c1f')); }
    B.rect(44, 28, 40, 6, C('#120c1f')); B.disc(64, 36, 13, C('#120c1f')); B.disc(64, 38, 10, C('#6a2a22')); B.rect(54, 38, 20, 26, C('#6a2a22'));
    B.glow(55, 44, 18, 18, [150, 54, 30]);
    B.poly([55, 61, 73, 61, 100, 72, 28, 72], C('#2b2038'));
    B.rect(0, 61, 56, 11, C('#16101f')); B.rect(72, 61, 56, 11, C('#16101f'));
    B.glow(30, 30, 2, 2, [255, 209, 102]); B.glow(98, 30, 2, 2, [255, 209, 102]);
    return { amb: 0.42, gy: 66 };
  };
  DEF.hills = function (B, r) {
    sky(B, [[0, '#07061a'], [30, '#101a3a'], [60, '#27406a']], 64);
    stars(B, r, 60, 40); B.disc(100, 14, 5, C('#e9edff')); B.disc(102, 13, 4, C('#101a3a'));
    ridge(B, r, 48, 6, C('#0e1c33'), C('#1d3454')); ridge(B, r, 56, 5, C('#0a1426'), C('#152741')); ridge(B, r, 63, 4, C('#070e1b'));
    B.poly([60, 66, 70, 66, 88, 72, 44, 72], C('#1d2f4a'));
    return { amb: 0.34, gy: 66 };
  };
  DEF.plain_road = function (B, r) {
    sky(B, [[0, '#06051a'], [36, '#14183a'], [58, '#3a2b52'], [64, '#6a3a52']], 64);
    stars(B, r, 70, 44); ridge(B, r, 58, 2, C('#120f28'));
    B.rect(0, 59, W, 13, C('#14122a')); for (var x = 0; x < W; x += 3) B.set(x, 60 + (x * 7) % 9, C('#1d1a38'));
    B.poly([60, 59, 68, 59, 100, 72, 28, 72], C('#241f3d'));
    B.rect(108, 40, 2, 20, C('#0a0818')); B.rect(103, 44, 6, 1, C('#0a0818')); B.rect(110, 48, 6, 1, C('#0a0818')); B.rect(106, 38, 1, 5, C('#0a0818'));
    return { amb: 0.3, gy: 65 };
  };
  DEF.camp = function (B, r) {
    sky(B, [[0, '#07061a'], [34, '#101a3a'], [60, '#1f2f58']], 64);
    stars(B, r, 70, 42); ridge(B, r, 52, 5, C('#0c1530'), C('#1a2c4e')); ridge(B, r, 60, 3, C('#080e1f'));
    B.poly([8, 62, 24, 40, 40, 62], C('#1d1a36')); B.poly([24, 40, 20, 62, 28, 62], C('#2d2a4d'));
    B.poly([86, 62, 102, 42, 118, 62], C('#1d1a36')); B.poly([102, 42, 98, 62, 106, 62], C('#2d2a4d'));
    B.rect(0, 62, W, 10, C('#0e0c20')); for (var x = 0; x < W; x += 2) B.set(x, 63 + (x * 5) % 8, C('#171430'));
    B.rect(56, 62, 16, 2, C('#3a2414')); B.rect(58, 60, 12, 2, C('#4a2f1c'));
    return { amb: 0.3, gy: 66, light: [64, 55], camp: [64, 57] };
  };
  DEF.dunes = function (B, r) {
    sky(B, [[0, '#0a0c26'], [26, '#17285a'], [50, '#2c5a7a'], [62, '#e0a060']], 64);
    stars(B, r, 64, 34);
    ridge(B, r, 52, 4, C('#1b2f55'), C('#7a8aa8')); ridge(B, r, 58, 5, C('#233b66'), C('#caa072')); ridge(B, r, 64, 4, C('#1a2b4d'), C('#b88a5a'));
    return { amb: 0.34, gy: 67 };
  };
  DEF.ruins = function (B, r) {
    sky(B, [[0, '#0a0c26'], [26, '#17285a'], [50, '#2c4a6a'], [62, '#b08a60']], 64); stars(B, r, 56, 34);
    ridge(B, r, 54, 4, C('#1b2f55'), C('#7a8aa8')); ridge(B, r, 61, 4, C('#233b66'), C('#caa072'));
    B.disc(86, 56, 7, C('#14102a')); B.disc(86, 56, 5, C('#233b66')); B.disc(100, 59, 5, C('#14102a')); B.disc(100, 59, 3, C('#233b66'));
    B.poly([70, 62, 112, 54, 116, 60, 76, 66], C('#14102a')); B.rect(76, 52, 2, 14, C('#14102a'));
    for (var i = 0; i < 14; i++) B.set(r.int(60, 120), r.int(63, 70), C(i % 3 ? '#d8d2c0' : '#a9a3bd'));
    B.rect(0, 66, W, 6, C('#1a2b4d')); B.rect(40, 62, 3, 5, C('#14102a')); B.rect(38, 60, 7, 3, C('#d8d2c0'));
    return { amb: 0.3, gy: 67 };
  };
  DEF.oasis = function (B, r) {
    sky(B, [[0, '#070a22'], [30, '#12265a'], [56, '#24507a']], 64); stars(B, r, 70, 40);
    ridge(B, r, 56, 4, C('#142848'), C('#5a7aa0'));
    B.rect(34, 60, 60, 8, C('#1a4a78')); for (var x = 34; x < 94; x += 2) B.set(x, 62 + ((x * 3) % 5), C('#5aa0d0'));
    [[22, 58], [104, 56], [116, 60]].forEach(function (p) { B.rect(p[0], p[1] - 22, 2, 22, C('#0a0e1c')); for (var k = -1; k <= 1; k += 2) { B.poly([p[0] + 1, p[1] - 22, p[0] + 1 + k * 11, p[1] - 17, p[0] + 1 + k * 3, p[1] - 20], C('#0c1a24')); } });
    [[14, 62], [100, 64]].forEach(function (p) { B.poly([p[0], p[1], p[0] + 10, p[1] - 14, p[0] + 20, p[1]], C('#2a2448')); B.glow(p[0] + 9, p[1] - 6, 3, 4, [190, 220, 255]); });
    for (var q = 0; q < 6; q++) { var lx = 30 + q * 11; B.rect(lx, 52, 1, 8, C('#0a0e1c')); B.glow(lx - 1, 50, 3, 2, [200, 228, 255]); }
    B.rect(0, 66, W, 6, C('#101c36'));
    return { amb: 0.32, gy: 67 };
  };
  DEF.plain_storm = function (B, r) {
    sky(B, [[0, '#120c0c'], [26, '#3a261c'], [50, '#6a4a30'], [64, '#8a6a44']], 66);
    for (var y = 6; y < 64; y += 3) for (var x = 0; x < W; x++) if (((x + y * 5) % 11) < 3 && r.next() < 0.5) B.set((x + y) % W, y, C(y > 40 ? '#a07a50' : '#4a3426'));
    ridge(B, r, 56, 5, C('#2a1c14'), C('#6a4a30')); ridge(B, r, 63, 4, C('#1c120c'));
    for (var k = 0; k < 40; k++) B.set(r.int(0, W - 1), r.int(8, 66), C('#c8a070'));
    return { amb: 0.34, gy: 67 };
  };
  DEF.snow_pass = function (B, r) {
    sky(B, [[0, '#1a1840'], [28, '#4a4a8a'], [52, '#a8a8d8'], [64, '#d8d8f0']], 64); stars(B, r, 18, 20);
    peaks(B, r, 56, 6, 18, 34, C('#4a4f8a'), C('#e8ecff')); peaks(B, r, 62, 5, 12, 24, C('#33376a'), C('#cfd6f2'));
    ridge(B, r, 62, 3, C('#242650'), C('#e8ecff')); B.rect(0, 64, W, 8, C('#cfd6f2')); for (var x = 0; x < W; x += 2) B.set(x, 65 + (x * 7) % 6, C('#aab4e0'));
    return { amb: 0.46, gy: 67 };
  };
  DEF.ice_hall = function (B, r) {
    sky(B, [[0, '#06121c'], [40, '#0d2a3a'], [64, '#14465a']], 66);
    for (var i = 0; i < 14; i++) { var x = i * 10 + r.int(0, 6), h = r.int(8, 22); B.poly([x, 0, x + 6, 0, x + 3, h], C('#9fe0ff')); B.poly([x + 1, 0, x + 5, 0, x + 3, h - 4], C('#3a8aa8')); }
    B.rect(0, 62, W, 10, C('#16465a')); for (var q = 0; q < 24; q++) B.rect(r.int(0, W - 8), r.int(63, 70), r.int(4, 14), 1, C('#7acfe8'));
    for (var s = 0; s < 8; s++) statue(B, 8 + s * 15, 60, C('#6fb8d8'), [190, 235, 255]);
    return { amb: 0.34, gy: 68 };
  };
  DEF.avalanche = function (B, r) {
    sky(B, [[0, '#24224a'], [30, '#5a5a98'], [58, '#b4b4d8']], 64); peaks(B, r, 50, 5, 20, 36, C('#3a3f7a'), C('#e8ecff'));
    for (var c = 0; c < 9; c++) B.disc(r.int(10, 118), r.int(8, 28), r.int(5, 11), C(c % 2 ? '#d8dcf0' : '#b8bce0'));
    B.poly([0, 40, 128, 24, 128, 72, 0, 72], C('#e0e4f8')); B.poly([0, 52, 128, 44, 128, 72, 0, 72], C('#cfd6f2'));
    B.rect(40, 60, 48, 12, C('#0a0e1c')); B.rect(0, 58, 42, 2, C('#9fe0ff')); B.rect(86, 58, 42, 2, C('#9fe0ff')); B.rect(40, 57, 48, 2, C('#bff0ff'));
    return { amb: 0.4, gy: 59 };
  };
  DEF.harbor_fog = function (B, r) {
    sky(B, [[0, '#0d1a1a'], [30, '#1e3a3a'], [54, '#4a6a60'], [64, '#7a8a78']], 66);
    B.rect(0, 58, W, 14, C('#16282a')); for (var y = 59; y < 72; y += 2) for (var x = 0; x < W; x += 3) B.set((x + y * 5) % W, y, C('#2a4a4a'));
    [[18, 40], [64, 34], [108, 42]].forEach(function (m) { B.rect(m[0], m[1], 1, 22, C('#0c1818')); B.poly([m[0] + 1, m[1] + 2, m[0] + 11, m[1] + 18, m[0] + 1, m[1] + 18], C('#101e1e')); B.rect(m[0] - 7, 58, 16, 2, C('#0c1818')); });
    for (var f = 0; f < 5; f++) { var fy = 40 + f * 5; for (var fx = 0; fx < W; fx++) if (((fx + f * 7) % 5) < 2 && ((fx >> 1) + f) % 2 === 0) B.set(fx, fy + (fx % 3), C('#8aa098')); }
    [10, 50, 90, 120].forEach(function (x) { B.rect(x, 46, 1, 14, C('#0c1818')); B.glow(x - 1, 44, 3, 3, [255, 209, 102]); B.glow(x - 2, 43, 5, 1, [200, 150, 60]); });
    return { amb: 0.38, gy: 64 };
  };
  DEF.harbor_dock = function (B, r) {
    sky(B, [[0, '#0d1a1a'], [30, '#1e3a3a'], [56, '#4a6a60']], 58); skyline(B, r, 56, C('#101e1e'), { maxh: 22, lit: [255, 209, 102], litP: 0.45 });
    B.rect(0, 56, W, 16, C('#2a2218')); for (var p = 0; p < W; p += 8) B.rect(p, 56, 1, 16, C('#1a140c')); B.rect(0, 56, W, 1, C('#4a3a28'));
    [[6, 48], [100, 44]].forEach(function (c) { B.rect(c[0], c[1], 14, 12, C('#4a3a24')); B.rect(c[0], c[1], 14, 1, C('#6a5434')); B.rect(c[0] + 6, c[1], 1, 12, C('#2a1e12')); });
    [30, 70, 118].forEach(function (x) { B.rect(x, 40, 1, 18, C('#0c1818')); B.glow(x - 1, 38, 3, 3, [255, 209, 102]); });
    return { amb: 0.36, gy: 64 };
  };
  DEF.guild_hall = function (B, r) {
    sky(B, [[0, '#1a0a14'], [64, '#3a1220']], 64);
    [14, 40, 88, 114].forEach(function (x) { B.rect(x - 4, 0, 8, 62, C('#0c0710')); B.rect(x - 5, 0, 10, 3, C('#2a1420')); B.rect(x - 5, 59, 10, 3, C('#2a1420')); });
    [[32, 8], [64, 4], [96, 8]].forEach(function (c) { B.rect(c[0], 0, 1, c[1], C('#0c0710')); B.glow(c[0] - 4, c[1], 9, 2, [210, 230, 255]); B.glow(c[0] - 2, c[1] + 2, 5, 2, [180, 205, 245]); });
    B.rect(0, 62, W, 10, C('#16080e')); B.poly([52, 62, 76, 62, 100, 72, 28, 72], C('#6a1a28')); B.rect(52, 62, 24, 1, C('#d9a850'));
    return { amb: 0.4, gy: 66 };
  };
  DEF.ship_storm = function (B, r) {
    sky(B, [[0, '#0a0f1a'], [26, '#1a2a3a'], [52, '#3a5a6a']], 60); B.glow(96, 4, 14, 2, [200, 220, 255]); B.glow(100, 6, 5, 8, [160, 190, 235]);
    B.rect(0, 50, W, 22, C('#10222c')); for (var y = 51; y < 60; y += 2) for (var x = 0; x < W; x += 2) if (((x * 3 + y) % 7) < 2) B.set(x, y, C('#3a6a7a'));
    B.rect(63, 8, 2, 56, C('#1a120c')); B.poly([65, 10, 100, 40, 65, 44], C('#2a2a38')); B.poly([63, 14, 40, 42, 63, 44], C('#242430'));
    B.rect(0, 58, W, 14, C('#3a2a1e')); for (var p = 0; p < W; p += 10) B.rect(p, 58, 1, 14, C('#241812')); B.rect(0, 58, W, 2, C('#5a4028'));
    for (var q = 4; q < W; q += 16) B.rect(q, 50, 2, 8, C('#2a1e14'));
    B.glow(14, 36, 3, 3, [220, 235, 255]); B.glow(12, 35, 7, 1, [150, 170, 210]);
    return { amb: 0.34, gy: 66 };
  };
  DEF.tower_base = function (B, r) {
    sky(B, [[0, '#06051a'], [34, '#101a3a'], [60, '#1f2f58']], 62); stars(B, r, 80, 44);
    ridge(B, r, 62, 4, C('#06050f'), C('#1a2540')); B.rect(0, 62, W, 10, C('#0a0814'));
    B.poly([90, 62, 94, 12, 104, 12, 108, 62], C('#10101c')); B.rect(93, 8, 12, 5, C('#10101c')); B.rect(95, 4, 8, 4, C('#10101c'));
    for (var w = 0; w < 4; w++) B.rect(98, 22 + w * 10, 2, 4, C('#2a2a44'));
    B.glow(96, 0, 6, 6, [235, 240, 255]); B.glow(94, 2, 10, 2, [190, 200, 235]); B.glow(97, 0, 4, 12, [150, 165, 215]);
    B.poly([40, 62, 60, 62, 70, 72, 20, 72], C('#14122a'));
    return { amb: 0.3, gy: 66 };
  };
  DEF.tower_in = function (B, r) {
    sky(B, [[0, '#120c24'], [64, '#201638']], 62);
    for (var y = 0; y < 62; y += 6) for (var x = ((y / 6) & 1) * 6; x < W; x += 12) B.rect(x, y, 11, 5, C(((x + y) % 5) ? '#1c1432' : '#241a40'));
    B.poly([10, 62, 20, 62, 20, 20, 15, 12, 10, 20], C('#0a0714')); B.rect(11, 20, 8, 42, C('#0a0714'));
    for (var s = 0; s < 8; s++) statue(B, 30 + s * 12, 62, C('#d9a850'), [255, 220, 130]);
    B.rect(0, 62, W, 10, C('#0e0a1c')); for (var q = 0; q < W; q += 7) B.rect(q, 62, 1, 10, C('#1a1430'));
    return { amb: 0.32, gy: 66 };
  };
  DEF.tower_top = function (B, r) {
    sky(B, [[0, '#0a0a1c'], [64, '#16122e']], 62); stars(B, r, 30, 30);
    B.rect(0, 62, W, 10, C('#0a0814')); B.disc(64, 64, 26, C('#14102a')); B.rect(0, 56, 18, 16, C('#0e0a1c')); B.rect(110, 56, 18, 16, C('#0e0a1c'));
    B.glow(57, 0, 14, 62, [230, 235, 255]); B.glow(60, 0, 8, 62, [255, 255, 255]); B.glow(40, 50, 48, 4, [150, 160, 215]);
    return { amb: 0.44, gy: 66, light: [64, 50] };
  };
  DEF.dawn = function (B, r) {
    sky(B, [[0, '#3a2a5a'], [24, '#c2477a'], [44, '#ff8a4d'], [58, '#ffd68a']], 62); B.disc(64, 60, 12, C('#fff0c8')); B.disc(64, 60, 9, C('#ffffff'));
    ridge(B, r, 60, 3, C('#3a2248'), C('#ffb070')); ridge(B, r, 64, 3, C('#241632')); B.rect(0, 66, W, 6, C('#160e22'));
    return { amb: 0.9, gy: 67 };
  };
  DEF.void = function (B, r) { sky(B, [[0, '#05040d'], [64, '#16122e']], 72); stars(B, r, 48, 60); B.rect(0, 62, W, 10, C('#0a0814')); return { amb: 0.3, gy: 66 }; };
  var cache = {};
  BD.get = function (key) {
    if (cache[key]) return cache[key];
    var fn = DEF[key] || DEF.dunes, B = new Buf(), r = new AK.RNG(AK.hash('bd:' + key)), meta = fn(B, r) || {};
    var out = { key: key, d: B.d, emit: B.emit, amb: meta.amb == null ? 0.3 : meta.amb, gy: meta.gy || 64, light: meta.light || null, camp: meta.camp || null, red: meta.red || 0 };
    return (cache[key] = out);
  };
  BD.DEF = DEF; BD.has = function (k) { return !!DEF[k]; }; BD.Buf = Buf; BD.helpers = { sky: sky, stars: stars, ridge: ridge, peaks: peaks, building: building, skyline: skyline, ground: ground, lampPosts: lampPosts, C: C, mixc: mixc };
})(window.AK = window.AK || {});
