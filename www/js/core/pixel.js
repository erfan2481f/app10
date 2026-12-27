/* Pixel engine, part 1: shape rasteriser with auto outline, icon library (UI + 24 items), procedural flame. */
(function (AK) {
  'use strict';
  var P = AK.pixel = {};
  var PAL = { K: '#1b1530', p: '#f3e7c9', a: '#a9a3bd', A: '#6f6a85', o: '#ff8a3d', y: '#ffd166', Y: '#fff1c1', r: '#e5484d', R: '#8f2430', t: '#46d1c2', T: '#2a8f93', m: '#ff7ca8', g: '#7ddf8a', G: '#3d8f55', b: '#a0693a', B: '#5d3a22', v: '#7a63c9', V: '#4a3a86', n: '#2d2a5c', w: '#ffffff', s: '#8fd8ff', S: '#3d8bff', k: '#0d0b1a', d: '#2b2540', e: '#d9b38c', E: '#8a6a4a', l: '#e8d9b0', c: '#c77b3a' };
  P.PAL = PAL;
  var rgbCache = {};
  function rgb(c) {
    if (rgbCache[c]) return rgbCache[c];
    var h = PAL[c] || c, v;
    if (h.charAt(0) !== '#') h = '#ff00ff';
    if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    v = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
    return (rgbCache[c] = v);
  }
  P.rgb = rgb;
  function inPoly(pts, x, y) {
    var ins = false;
    for (var i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
      var xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function inSeg(x1, y1, x2, y2, th, x, y) {
    var dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy, t = l2 ? ((x - x1) * dx + (y - y1) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var px = x1 + t * dx - x, py = y1 + t * dy - y;
    return px * px + py * py <= (th / 2) * (th / 2);
  }
  function hit(s, x, y) {
    switch (s[0]) {
      case 'c': return (x - s[1]) * (x - s[1]) + (y - s[2]) * (y - s[2]) <= s[3] * s[3];
      case 'e': return Math.pow((x - s[1]) / s[3], 2) + Math.pow((y - s[2]) / s[4], 2) <= 1;
      case 'r': return x >= s[1] && x < s[1] + s[3] && y >= s[2] && y < s[2] + s[4];
      case 'p': return inPoly(s[1], x, y);
      case 'l': return inSeg(s[1], s[2], s[3], s[4], s[5], x, y);
    }
    return false;
  }
  /* shape forms: ['c',cx,cy,r,col] ['e',cx,cy,rx,ry,col] ['r',x,y,w,h,col] ['p',[x,y,...],col] ['l',x1,y1,x2,y2,th,col]; col '0' erases */
  function colOf(s) { return s[0] === 'p' ? s[2] : s[0] === 'l' ? s[6] : s[0] === 'c' ? s[4] : s[5]; }
  P.raster = function (shapes, w, h, o) {
    o = o || {};
    var d = new Uint8ClampedArray(w * h * 4), i, x, y, k;
    for (i = 0; i < shapes.length; i++) {
      var s = shapes[i], cn = colOf(s), er = cn === '0', c = er ? null : rgb(cn);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        if (hit(s, x + 0.5, y + 0.5)) {
          k = (y * w + x) * 4;
          if (er) d[k + 3] = 0; else { d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
        }
      }
    }
    if (o.outline !== false) {
      var oc = rgb(o.outline || 'K'), out = new Uint8ClampedArray(d);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        k = (y * w + x) * 4;
        if (d[k + 3]) continue;
        if ((x > 0 && d[k - 1]) || (x < w - 1 && d[k + 7]) || (y > 0 && d[k - w * 4 + 3]) || (y < h - 1 && d[k + w * 4 + 3])) { out[k] = oc[0]; out[k + 1] = oc[1]; out[k + 2] = oc[2]; out[k + 3] = 255; }
      }
      d = out;
    }
    return { w: w, h: h, d: d };
  };
  P.toCanvas = function (r) {
    var c = document.createElement('canvas'); c.width = r.w; c.height = r.h;
    var x = c.getContext('2d'), id = x.createImageData(r.w, r.h); id.data.set(r.d); x.putImageData(id, 0, 0);
    return c;
  };
  /* ---- icon library (12x12) ---- */
  var I = {
    coin: [['c', 6, 6, 5, 'y'], ['c', 6, 6, 3.4, 'o'], ['c', 6, 6, 2.2, 'y'], ['r', 3, 3, 2, 1, 'Y']],
    dinar: [['c', 6, 6, 5, 'a'], ['c', 6, 6, 3.4, 'A'], ['c', 6, 6, 2.2, 'a'], ['r', 3, 3, 2, 1, 'w']],
    gem: [['p', [1, 5, 3, 2, 9, 2, 11, 5, 6, 11], 't'], ['p', [3, 2, 9, 2, 8, 5, 4, 5], 's'], ['p', [6, 5, 8, 5, 6, 11], 'T']],
    xp: [['p', [6, 1, 7.4, 4.4, 11, 4.6, 8.2, 7, 9.1, 10.6, 6, 8.6, 2.9, 10.6, 3.8, 7, 1, 4.6, 4.6, 4.4], 'y'], ['r', 5, 4, 1.4, 2, 'Y']],
    supply: [['e', 6, 7, 5, 3.4, 'c'], ['e', 6, 6.2, 4, 2.2, 'e'], ['l', 4, 5, 5.2, 7, 0.9, 'B'], ['l', 6.4, 4.6, 7.5, 6.8, 0.9, 'B']],
    hope: [['c', 4, 4.2, 2.8, 'm'], ['c', 8, 4.2, 2.8, 'm'], ['p', [1.3, 5.2, 10.7, 5.2, 6, 10.6], 'm'], ['r', 3, 3, 1.2, 1, 'w']],
    lock: [['c', 6, 4.2, 3.4, 'a'], ['c', 6, 4.6, 1.8, '0'], ['r', 2, 5.5, 8, 5.5, 'y'], ['r', 5.4, 7, 1.2, 2.4, 'K']],
    check: [['l', 2, 6, 5, 9, 1.8, 'g'], ['l', 5, 9, 10, 3, 1.8, 'g']],
    cross: [['l', 2.5, 2.5, 9.5, 9.5, 1.8, 'r'], ['l', 9.5, 2.5, 2.5, 9.5, 1.8, 'r']],
    lantern: [['p', [3, 4, 9, 4, 8, 2.2, 4, 2.2], 'A'], ['r', 3, 4, 6, 6, 'y'], ['r', 4, 5, 4, 4, 'Y'], ['r', 3, 10, 6, 1, 'A'], ['l', 4.4, 2.2, 6, 1, 0.8, 'a'], ['l', 6, 1, 7.6, 2.2, 0.8, 'a']],
    book: [['r', 2, 2, 8, 9, 'v'], ['r', 2, 2, 2, 9, 'V'], ['r', 4.6, 3, 4.6, 7, 'p'], ['r', 8, 2, 1.3, 4, 'r']],
    bag: [['c', 6, 3.5, 2.4, 'a'], ['c', 6, 3.9, 1.3, '0'], ['p', [3, 4.4, 9, 4.4, 10.6, 10.8, 1.4, 10.8], 'b'], ['c', 6, 7.8, 1.7, 'y']],
    scroll: [['r', 3, 2, 6, 8, 'p'], ['e', 3, 2.6, 1.6, 1.4, 'l'], ['e', 9, 9.4, 1.6, 1.4, 'l'], ['r', 4.4, 4, 3.2, 0.9, 'A'], ['r', 4.4, 6, 3.2, 0.9, 'A'], ['r', 4.4, 8, 2, 0.9, 'A']],
    me: [['c', 6, 4, 2.3, 'e'], ['e', 6, 2.9, 2.5, 1.3, 'B'], ['p', [2, 11, 3, 7.6, 9, 7.6, 10, 11], 'v']],
    gear: [['c', 6, 6, 3.6, 'a'], ['r', 5, 1, 2, 2.2, 'a'], ['r', 5, 8.8, 2, 2.2, 'a'], ['r', 1, 5, 2.2, 2, 'a'], ['r', 8.8, 5, 2.2, 2, 'a'], ['l', 2.8, 2.8, 3.8, 3.8, 2, 'a'], ['l', 9.2, 2.8, 8.2, 3.8, 2, 'a'], ['l', 2.8, 9.2, 3.8, 8.2, 2, 'a'], ['l', 9.2, 9.2, 8.2, 8.2, 2, 'a'], ['c', 6, 6, 1.6, '0']],
    right: [['p', [3, 2, 10, 6, 3, 10], 'p']],
    left: [['p', [9, 2, 2, 6, 9, 10], 'p']],
    pause: [['r', 3, 2, 2.6, 8, 'p'], ['r', 6.6, 2, 2.6, 8, 'p']],
    share: [['l', 3, 6, 9, 3, 0.9, 'p'], ['l', 3, 6, 9, 9, 0.9, 'p'], ['c', 3, 6, 1.9, 'p'], ['c', 9, 3, 1.9, 'p'], ['c', 9, 9, 1.9, 'p']],
    calendar: [['r', 2, 3, 8, 8, 'p'], ['r', 2, 3, 8, 2.6, 'r'], ['r', 3.6, 1.4, 1, 2.4, 'A'], ['r', 7.4, 1.4, 1, 2.4, 'A'], ['r', 3.6, 6.6, 1.4, 1.2, 'A'], ['r', 5.4, 6.6, 1.4, 1.2, 'A'], ['r', 7.2, 6.6, 1.4, 1.2, 'A'], ['r', 3.6, 8.6, 1.4, 1.2, 'A']],
    shield: [['p', [6, 1, 10.5, 2.5, 10, 7, 6, 11, 2, 7, 1.5, 2.5], 't'], ['p', [6, 2.4, 9, 3.4, 8.7, 6.6, 6, 9.3, 3.3, 6.6, 3, 3.4], 's'], ['p', [6, 2.4, 9, 3.4, 8.7, 6.6, 6, 9.3], 'S']],
    die: [['r', 1.5, 1.5, 9, 9, 'p'], ['r', 3, 3, 1.5, 1.5, 'k'], ['r', 5.3, 5.3, 1.5, 1.5, 'k'], ['r', 7.5, 7.5, 1.5, 1.5, 'k']],
    party: [['c', 4, 3.8, 1.9, 'e'], ['c', 8.2, 3.8, 1.9, 'e'], ['p', [1, 11, 1.8, 7, 6.2, 7, 7, 11], 'o'], ['p', [5.2, 11, 6, 7.4, 10.4, 7.4, 11.2, 11], 'v']],
    info: [['c', 6, 6, 5, 't'], ['r', 5.2, 5, 1.6, 4, 'k'], ['r', 5.2, 3, 1.6, 1.3, 'k']],
    trophy: [['p', [3, 2, 9, 2, 8.5, 6, 6, 8, 3.5, 6], 'y'], ['c', 2.8, 3.8, 1.5, 'y'], ['c', 9.2, 3.8, 1.5, 'y'], ['r', 5.2, 7.6, 1.6, 2, 'y'], ['r', 3.4, 9.6, 5.2, 1.4, 'b']],
    card: [['r', 2, 1.5, 8, 9.5, 'p'], ['r', 3, 2.6, 6, 4.4, 's'], ['c', 7, 3.8, 1, 'y'], ['p', [3, 7, 5, 4.6, 6.4, 6, 7.4, 5.4, 9, 7], 'G'], ['r', 3, 8.3, 5, 0.9, 'A']],
    sun: [['c', 6, 6, 2.7, 'y'], ['l', 6, 1, 6, 2.4, 1, 'y'], ['l', 6, 9.6, 6, 11, 1, 'y'], ['l', 1, 6, 2.4, 6, 1, 'y'], ['l', 9.6, 6, 11, 6, 1, 'y'], ['l', 2.6, 2.6, 3.6, 3.6, 1, 'y'], ['l', 8.4, 8.4, 9.4, 9.4, 1, 'y'], ['l', 2.6, 9.4, 3.6, 8.4, 1, 'y'], ['l', 8.4, 3.6, 9.4, 2.6, 1, 'y']],
    skull: [['e', 6, 5, 4.2, 4, 'p'], ['r', 3.8, 7.5, 4.4, 3.4, 'p'], ['r', 3.6, 4.4, 1.8, 1.8, 'K'], ['r', 6.6, 4.4, 1.8, 1.8, 'K'], ['r', 5.4, 7.2, 1.2, 1.2, 'K']],
    home: [['p', [6, 1, 11, 6, 1, 6], 'r'], ['r', 2.5, 6, 7, 5, 'l'], ['r', 5, 7.6, 2, 3.4, 'B']],
    eye: [['e', 6, 6, 5, 3, 'p'], ['c', 6, 6, 2, 't'], ['c', 6, 6, 0.9, 'k']],
    skip: [['p', [1.5, 2, 6, 6, 1.5, 10], 'p'], ['p', [6, 2, 10.5, 6, 6, 10], 'p']],
    flame: null,
    /* ---- items (24) ---- */
    i_oil: [['r', 5, 1, 2, 1.3, 'b'], ['r', 5, 2.2, 2, 2.2, 'a'], ['e', 6, 7.3, 3.9, 3.5, 'o'], ['r', 4, 5.8, 1.1, 2.6, 'y']],
    i_coal: [['p', [1.5, 9, 3.5, 4.5, 7, 5, 10, 8.5, 9, 10.8, 2.8, 10.8], 'd'], ['p', [5, 5, 7, 2.6, 9.6, 5.4, 7.4, 7.6], 'A'], ['r', 3.4, 8.2, 1, 1, 'o'], ['r', 8, 6, 1, 1, 'y']],
    i_compass: [['c', 6, 6, 5, 'y'], ['c', 6, 6, 3.8, 'p'], ['p', [6, 2.2, 7.4, 6, 4.6, 6], 'r'], ['p', [6, 9.8, 7.4, 6, 4.6, 6], 'A'], ['c', 6, 6, 0.8, 'k']],
    i_rope: [['c', 6, 6, 5, 'b'], ['c', 6, 6, 3.3, 'c'], ['c', 6, 6, 1.7, '0'], ['l', 9, 9, 11, 11, 1.2, 'b']],
    i_letter: [['r', 1.5, 3, 9, 6.6, 'p'], ['p', [1.5, 3, 10.5, 3, 6, 6.8], 'l'], ['c', 6, 6.4, 1.7, 'r']],
    i_flute: [['l', 2, 10, 10, 2, 1.9, 'b'], ['r', 4, 8, 1, 1, 'k'], ['r', 6, 6, 1, 1, 'k'], ['r', 8, 4, 1, 1, 'k']],
    i_mirror: [['p', [3, 10.6, 1.6, 4, 6, 1.2, 10.4, 3, 8.4, 10.6], 's'], ['p', [4, 4.4, 6, 2.2, 6.4, 5.2], 'w'], ['p', [8.4, 10.6, 10.4, 3, 6.6, 6.6], 'S']],
    i_whistle: [['r', 1.5, 5.5, 6.5, 3, 'a'], ['c', 8, 7.4, 3, 'a'], ['r', 6.6, 3.5, 2.6, 1.3, 'A'], ['c', 2.2, 9.6, 1.2, 'y']],
    i_mask: [['p', [1.5, 2, 4.5, 4, 7.5, 4, 10.5, 2, 10, 8, 6, 11, 2, 8], 'o'], ['p', [4, 8, 6, 11, 8, 8, 6, 6.6], 'w'], ['r', 3.4, 5.3, 1.7, 1, 'k'], ['r', 6.9, 5.3, 1.7, 1, 'k'], ['r', 5.4, 9.8, 1.2, 1, 'k']],
    i_med: [['r', 3, 4.2, 6, 6.8, 'm'], ['r', 4.5, 2, 3, 2.4, 'a'], ['r', 4, 1, 4, 1.4, 'A'], ['r', 5.4, 5.5, 1.2, 4, 'w'], ['r', 4, 6.9, 4, 1.2, 'w']],
    i_blanket: [['r', 1.5, 2.5, 9, 7.8, 'v'], ['r', 1.5, 4.6, 9, 1.2, 'p'], ['r', 1.5, 7.2, 9, 1.2, 'p']],
    i_purse: [['e', 6, 7.2, 4.6, 3.8, 'b'], ['r', 4.2, 2.6, 3.6, 2.6, 'b'], ['r', 3.8, 3.2, 4.4, 1, 'y'], ['c', 6, 7.5, 1.7, 'y']],
    i_key: [['c', 3.8, 3.8, 2.8, 'y'], ['c', 3.8, 3.8, 1.2, '0'], ['l', 5.6, 5.6, 10, 10, 1.5, 'y'], ['r', 8, 9, 2, 1, 'y'], ['r', 9.6, 7.8, 1, 1.5, 'y']],
    i_flint: [['p', [1.8, 9.6, 3, 5, 6, 3, 9, 5.6, 10.6, 9.6], 'a'], ['p', [6, 3, 9, 5.6, 10.6, 9.6, 6, 9.6], 'A'], ['r', 8.6, 1.6, 1, 1, 'y'], ['r', 10, 3.2, 1, 1, 'o'], ['r', 6.8, 0.8, 1, 1, 'Y']],
    i_map: [['r', 1.5, 2.5, 9, 7.8, 'l'], ['r', 4.4, 2.5, 0.8, 7.8, 'e'], ['r', 7, 2.5, 0.8, 7.8, 'e'], ['r', 3, 7.2, 1, 1, 'r'], ['r', 5.6, 5, 1, 1, 'r'], ['r', 8, 7.6, 1.6, 1.6, 'r']],
    i_knife: [['l', 2.6, 9.6, 8.4, 3.6, 2, 'a'], ['l', 8.4, 3.6, 10.6, 1.4, 2.2, 'b'], ['l', 7.4, 2.8, 9.2, 4.6, 1.3, 'y']],
    i_honey: [['r', 2.5, 4.2, 7, 6.6, 'o'], ['r', 2, 2.6, 8, 2, 'b'], ['r', 4, 6, 4, 2.6, 'Y'], ['r', 5.5, 4.2, 1.1, 1.6, 'y']],
    i_bread: [['e', 6, 6.9, 5, 3.4, 'c'], ['e', 6, 6.1, 4, 2.2, 'e'], ['l', 4, 5, 5.2, 7, 0.9, 'B'], ['l', 6.4, 4.6, 7.6, 6.8, 0.9, 'B']],
    i_water: [['e', 6, 7, 3.9, 4, 'b'], ['r', 5, 1.6, 2, 2.6, 'B'], ['p', [6, 5.6, 7.3, 8.2, 4.7, 8.2], 's']],
    i_goggles: [['r', 1, 5, 10, 2, 'B'], ['c', 3.6, 6, 2.7, 'A'], ['c', 8.4, 6, 2.7, 'A'], ['c', 3.6, 6, 1.8, 's'], ['c', 8.4, 6, 1.8, 's'], ['r', 2.6, 5, 1, 1, 'w'], ['r', 7.4, 5, 1, 1, 'w']],
    i_pick: [['l', 3, 10.4, 8.2, 3.2, 1.4, 'b'], ['p', [3.6, 3.6, 10.4, 1.8, 9.4, 4.4, 6.4, 4.6], 's'], ['p', [3.6, 3.6, 2, 5.4, 5, 4.6], 'S']],
    i_amulet: [['l', 3, 1.6, 6, 5.6, 0.9, 'a'], ['l', 9, 1.6, 6, 5.6, 0.9, 'a'], ['p', [6, 4.6, 9.4, 7.2, 6, 11, 2.6, 7.2], 't'], ['p', [6, 6, 7.5, 7.3, 6, 9, 4.5, 7.3], 'Y']],
    i_musicbox: [['r', 1.5, 5, 9, 5.8, 'b'], ['r', 1.5, 3.4, 9, 1.8, 'c'], ['r', 10, 6, 1.4, 1, 'y'], ['r', 5.4, 7, 1.2, 1.6, 'y']],
    i_portrait: [['r', 1.5, 1.5, 9, 9, 'y'], ['r', 3, 3, 6, 6, 'n'], ['c', 6, 5.3, 1.5, 'e'], ['p', [3.2, 9, 4.2, 7, 7.8, 7, 8.8, 9], 'm']]
  };
  P.ICONS = I;
  var cvCache = {}, urlCache = {};
  P.iconCanvas = function (name) {
    if (cvCache[name]) return cvCache[name];
    var sh = I[name];
    if (!sh) { sh = I.info; }
    return (cvCache[name] = P.toCanvas(P.raster(sh, 12, 12)));
  };
  P.iconURL = function (name) { return urlCache[name] || (urlCache[name] = P.iconCanvas(name).toDataURL()); };
  P.img = function (name, cls) { return '<img class="px ' + (cls || '') + '" src="' + P.iconURL(name) + '" alt="" draggable="false">'; };
  /* ---- flame colours (animated aurora cycles through three tints) ---- */
  var AUR = [['#f0fff8', '#8ff5d0', '#46d1c2', '#6a4bd6'], ['#f6f0ff', '#d3a8ff', '#8f5cf2', '#2a6fd6'], ['#f0ffe8', '#b6f58a', '#46d17a', '#1f8f9a']];
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')'; }
  P.flameColors = function (id, t) {
    var f = AK.cfg.byId(AK.cfg.FLAMES, id) || AK.cfg.FLAMES[0];
    if (!f.anim) return f.c;
    var s = ((t || 0) / 2.5) % 3, i = Math.floor(s), k = s - i, a = AUR[i], b = AUR[(i + 1) % 3];
    return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)];
  };
  P.flameLight = function (id) { var f = AK.cfg.byId(AK.cfg.FLAMES, id) || AK.cfg.FLAMES[0]; return f.light; };
  /* teardrop flame drawn into an existing 2d context cell grid (x,y = top-left, w,h in px of the target ctx) */
  P.drawFlame = function (ctx, x, y, w, h, cols, t, power) {
    power = power == null ? 1 : power;
    var hh = Math.max(3, Math.round(h * (0.35 + 0.65 * power))), top = y + (h - hh);
    for (var j = 0; j < hh; j++) {
      var ny = (j + 0.5) / hh, hw;
      if (ny < 0.62) hw = 0.9 * Math.pow(ny / 0.62, 1.4); else { var q = (ny - 0.62) / 0.38; hw = 0.9 * Math.sqrt(Math.max(0, 1 - q * q)); }
      if (hw < 0.04) continue;
      var lean = 0.22 * Math.sin(ny * 3.4 + (t || 0) * 5.2) * (1 - ny) + 0.1 * Math.sin((t || 0) * 9 + ny * 6) * (1 - ny);
      for (var i = 0; i < w; i++) {
        var nx = (i + 0.5) / w * 2 - 1, d = Math.abs(nx - lean) / hw;
        if (d > 1) continue;
        ctx.fillStyle = d < 0.22 && ny > 0.5 ? cols[0] : d < 0.5 && ny > 0.32 ? cols[1] : d < 0.78 ? cols[2] : cols[3];
        ctx.fillRect(x + i, top + j, 1, 1);
      }
    }
  };
  I.flame = null;
  P.flameIconURL = function (id) {
    var key = 'flame:' + id;
    if (urlCache[key]) return urlCache[key];
    var c = document.createElement('canvas'); c.width = 12; c.height = 12;
    var x = c.getContext('2d'); P.drawFlame(x, 2, 0, 8, 12, P.flameColors(id, 0), 0, 1);
    return (urlCache[key] = c.toDataURL());
  };
  P.clearFlameCache = function () { Object.keys(urlCache).forEach(function (k) { if (k.indexOf('flame:') === 0) delete urlCache[k]; }); };
  var old = P.iconURL;
  P.iconURL = function (name) { return name === 'flame' ? P.flameIconURL(AK.S ? AK.S.settings.flame : 'ember') : old(name); };
  P.img = function (name, cls) { return '<img class="px ' + (cls || '') + '" src="' + P.iconURL(name) + '" alt="" draggable="false">'; };
})(window.AK = window.AK || {});
