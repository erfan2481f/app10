/* Versioned save: main + rolling backup + corrupt copy, migration, text export/import code. */
(function (AK) {
  'use strict';
  var KEY = 'akhgar.save.v1', BAK = 'akhgar.bak.v1', BAD = 'akhgar.bad.v1', CUR = 1;
  var mem = {}, S = null, timer = 0, lastBak = 0, volatileStore = false;
  var L = (function () {
    try { var k = '__akt'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; }
    catch (e) {
      volatileStore = true;
      return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); }, removeItem: function (k) { delete mem[k]; } };
    }
  })();
  function defaults() {
    return {
      v: CUR, created: 0, lastSeen: 0, guard: 0,
      profile: { name: '', avatar: 'ava', frame: 0 },
      settings: { sfx: 0.8, music: 0.6, vibe: true, lang: 'fa', reduceMotion: false, cb: false, text: 1, leftHand: false, timers: true, crt: true, theme: 'dusk', flame: 'ember', typeSpeed: 1 },
      prog: { xp: 0, level: 1, tp: 0, talents: {}, coins: 0, gems: 0, shields: 0, rerolls: 1, lvRewards: {} },
      own: { travelers: { ava: 1, arzhang: 1 }, flames: { ember: 1 }, themes: { dusk: 1 }, boosts: {}, deals: {} },
      sel: { traveler: 'ava', diff: 1, boosts: [] },
      stats: { scenes: 0, checks: 0, passes: 0, crits: 0, burned: 0, fed: 0, saved: 0, runs: 0, days: 0, dispatches: 0, endless: 0, bestScore: 0, bestDispatch: 0, bestEndless: 0, playSec: 0, acts: {}, endings: {}, maxStreak: 0, dogPets: 0, logoTaps: 0, spent: 0, used: 0, chapters: 0 },
      cards: {}, codex: {}, ach: {}, achClaimed: {},
      quests: { dayKey: '', daily: [], weekKey: '', weekly: [], bonusD: 0, bonusW: 0 },
      cal: { last: '', streak: 0, idx: 0 },
      hearth: { last: 0 },
      run: null, disp: { key: '', done: false, score: 0, stars: 0, run: null }, endl: null,
      seen: { hints: {}, intro: 0, ver: '', eggs: {} }, flags: {}
    };
  }
  function migrate(s) {
    var v = s.v || 0;
    if (v < 1) s.v = 1;
    /* future: if (v < 2) { ... s.v = 2; } */
    return s;
  }
  function parse(raw) {
    if (!raw) return null;
    try { var o = JSON.parse(raw); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch (e) { /* corrupt */ }
    return null;
  }
  function load() {
    var raw = null, src = 'new', o;
    try { raw = L.getItem(KEY); } catch (e) { /* ignore */ }
    o = parse(raw);
    if (o) src = 'main';
    else {
      if (raw) { try { L.setItem(BAD, raw); } catch (e) { /* ignore */ } }
      var rb = null; try { rb = L.getItem(BAK); } catch (e) { /* ignore */ }
      o = parse(rb); if (o) src = 'backup';
    }
    var d = defaults();
    var ns = o ? AK.u.deepMerge(d, migrate(o)) : d;
    if (S) { Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, ns); } else S = ns;
    if (!S.created) S.created = Date.now();
    api.source = src;
    api.recovered = src === 'backup' || (!!raw && src === 'new');
    return S;
  }
  function flush() {
    if (!S) return;
    clearTimeout(timer);
    try {
      var json = JSON.stringify(S), prev = L.getItem(KEY), now = Date.now();
      if (prev && (now - lastBak > 120000 || !L.getItem(BAK)) && parse(prev)) { L.setItem(BAK, prev); lastBak = now; }
      L.setItem(KEY, json);
    } catch (e) { console.warn('[store] save failed', e); }
  }
  function touch() { clearTimeout(timer); timer = setTimeout(flush, 350); AK.bus.emit('save'); }
  function exportCode() {
    flush();
    var body = AK.u.b64enc(AK.u.lzwEnc(AK.u.utf8(JSON.stringify(S))));
    return 'AKH1.' + body + '.' + AK.u.crc32(body).toString(36);
  }
  function importCode(code) {
    try {
      code = String(code || '').replace(/\s+/g, '');
      var m = /^AKH1\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/.exec(code);
      if (!m) return { ok: false, err: 'format' };
      if (AK.u.crc32(m[1]).toString(36) !== m[2]) return { ok: false, err: 'crc' };
      var o = JSON.parse(AK.u.unutf8(AK.u.lzwDec(AK.u.b64dec(m[1]))));
      if (!o || typeof o !== 'object' || Array.isArray(o) || !o.prog || !o.settings) return { ok: false, err: 'data' };
      var ns = AK.u.deepMerge(defaults(), migrate(o));
      Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, ns);
      flush(); AK.bus.emit('save:import');
      return { ok: true };
    } catch (e) { return { ok: false, err: 'data' }; }
  }
  function reset() {
    var d = defaults(); d.created = Date.now();
    Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, d);
    flush(); AK.bus.emit('save:import');
  }
  var api = AK.store = { load: load, flush: flush, touch: touch, exportCode: exportCode, importCode: importCode, reset: reset, defaults: defaults, parse: parse, source: 'new', recovered: false, volatile: function () { return volatileStore; }, keys: { KEY: KEY, BAK: BAK, BAD: BAD }, version: CUR };
  Object.defineProperty(AK, 'S', { get: function () { return S; }, configurable: true });
})(window.AK = window.AK || {});
