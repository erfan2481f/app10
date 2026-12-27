(function (AK) {
  'use strict';
  var u = AK.u = {};
  u.$ = function (s, r) { return (r || document).querySelector(s); };
  u.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  u.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  u.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  u.lerp = function (a, b, t) { return a + (b - a) * t; };
  u.now = function () { return Date.now(); };
  u.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  u.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  u.pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  u.debounce = function (fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; };
  u.isObj = function (o) { return !!o && typeof o === 'object' && !Array.isArray(o); };
  u.sum = function (a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; };
  u.range = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; };
  u.uniq = function (a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); };
  /* deep merge: structure of def, values from src; keys only in src are kept (forward compatible) */
  u.deepMerge = function (def, src) {
    if (!u.isObj(def) || !u.isObj(src)) return src === undefined ? def : src;
    var out = {}, k;
    for (k in def) out[k] = Object.prototype.hasOwnProperty.call(src, k) ? (u.isObj(def[k]) && u.isObj(src[k]) ? u.deepMerge(def[k], src[k]) : (src[k] === undefined ? def[k] : src[k])) : def[k];
    for (k in src) if (!(k in out)) out[k] = src[k];
    return out;
  };
  u.crc32 = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return function (str) { var c = 0xFFFFFFFF; for (var i = 0; i < str.length; i++) c = t[(c ^ str.charCodeAt(i)) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  })();
  u.utf8 = function (s) { return new TextEncoder().encode(s); };
  u.unutf8 = function (b) { return new TextDecoder().decode(b); };
  u.b64enc = function (bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i += 0x2000) s += String.fromCharCode.apply(null, Array.prototype.slice.call(bytes, i, i + 0x2000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  u.b64dec = function (str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '=';
    var s = atob(str), b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  };
  /* LZW with fixed 12-bit codes, dictionary reset when full; used for the text save code */
  u.lzwEnc = function (bytes) {
    var dict = new Map(), next = 258, codes = [], w = '';
    for (var i = 0; i < bytes.length; i++) {
      var c = String.fromCharCode(bytes[i]), wc = w + c;
      if (w === '' || dict.has(wc)) { w = wc; continue; }
      codes.push(w.length === 1 ? w.charCodeAt(0) : dict.get(w));
      if (next < 4096) dict.set(wc, next++); else { codes.push(256); dict = new Map(); next = 258; }
      w = c;
    }
    if (w !== '') codes.push(w.length === 1 ? w.charCodeAt(0) : dict.get(w));
    codes.push(257);
    var out = new Uint8Array(Math.ceil(codes.length / 2) * 3), o = 0;
    for (var j = 0; j < codes.length; j += 2) {
      var a = codes[j], b = j + 1 < codes.length ? codes[j + 1] : 0;
      out[o++] = a >> 4; out[o++] = ((a & 15) << 4) | (b >> 8); out[o++] = b & 255;
    }
    return out;
  };
  u.lzwDec = function (bytes) {
    var codes = [], i;
    for (i = 0; i + 2 < bytes.length; i += 3) { codes.push((bytes[i] << 4) | (bytes[i + 1] >> 4)); codes.push(((bytes[i + 1] & 15) << 8) | bytes[i + 2]); }
    var dict = [], next = 258, prev = null, res = [];
    for (var k = 0; k < codes.length; k++) {
      var code = codes[k], entry;
      if (code === 257) break;
      if (code === 256) { dict = []; next = 258; prev = null; continue; }
      if (code < 256) entry = String.fromCharCode(code);
      else if (dict[code] !== undefined) entry = dict[code];
      else if (code === next && prev !== null) entry = prev + prev.charAt(0);
      else throw new Error('lzw');
      res.push(entry);
      if (prev !== null && next < 4096) dict[next++] = prev + entry.charAt(0);
      prev = entry;
    }
    var s = res.join(''), b = new Uint8Array(s.length);
    for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  };
  u.ease = {
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    inOutQuad: function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    outBack: function (t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: function (t) { return t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1; }
  };
  u.FA = '۰۱۲۳۴۵۶۷۸۹';
  u.toFa = function (s) { return String(s).replace(/\d/g, function (d) { return u.FA[d]; }); };
  u.env = {
    cap: function () { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); },
    plugin: function (n) { try { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[n] || null; } catch (e) { return null; } },
    sysReduce: function () { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  };
})(window.AK = window.AK || {});
