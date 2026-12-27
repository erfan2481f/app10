/* Story engine: pure logic, no DOM. Works in browser and node (tests, bots).
   Run state is a plain JSON object so it saves and resumes exactly (RNG state included). */
(function (AK) {
  'use strict';
  var ST = AK.story = AK.story || {};
  ST.scenes = ST.scenes || {}; ST.items = ST.items || {}; ST.comps = ST.comps || {}; ST.trav = ST.trav || {};
  ST.enc = ST.enc || {}; ST.endings = ST.endings || {}; ST.cards = ST.cards || {}; ST.codex = ST.codex || {}; ST.acts = ST.acts || {};
  var E = AK.engine = {};
  var STATS = E.STATS = ['heart', 'mind', 'tongue', 'hands'];
  var SNAME = { heart: { fa: 'دل', en: 'Heart' }, mind: { fa: 'ذهن', en: 'Mind' }, tongue: { fa: 'زبان', en: 'Tongue' }, hands: { fa: 'دست', en: 'Hands' } };
  var RES = { fl: { fa: 'شعله', en: 'Flame' }, su: { fa: 'توشه', en: 'Supplies' }, hp: { fa: 'امید', en: 'Hope' }, dn: { fa: 'دینار', en: 'Dinar' } };
  E.SNAME = SNAME; E.RES = RES;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function L(o, lang) { if (o == null) return ''; if (typeof o === 'string') return o; return o[lang] != null ? o[lang] : o.fa; }

  /* ---------- authoring helpers ---------- */
  ST.scene = function (id, o) {
    o.id = id;
    if (!o.act) { var m = /^a(\d)_/.exec(id); o.act = m ? +m[1] : 0; }
    ST.scenes[id] = o; return o;
  };
  /* S(id,bg,tension,'who,who',fa,en,choicesOrNext,opts): compact scene authoring */
  ST.S = function (id, bg, tn, who, fa, en, ch, o) {
    var sc = { bg: bg, tn: tn, who: who ? who.split(',') : [], fa: fa, en: en };
    if (typeof ch === 'string') sc.nx = ch; else if (ch) sc.ch = ch;
    if (o) for (var k in o) sc[k] = o[k];
    return ST.scene(id, sc);
  };
  /* C(fa,en,go,fx,req,opt): plain choice. K(fa,en,stat,target,ok,no,opt): skill check choice. */
  ST.C = function (fa, en, go, e, r, opt) { var c = { fa: fa, en: en, go: go }; if (e) c.e = e; if (r) c.r = r; if (opt) for (var k in opt) c[k] = opt[k]; return c; };
  ST.K = function (fa, en, stat, t, ok, no, opt) {
    opt = opt || {}; var c = { fa: fa, en: en, chk: { s: stat, t: t, ok: ok, no: no, tag: opt.tag || null } };
    for (var k in opt) if (k !== 'tag') c[k] = opt[k];
    return c;
  };

  /* ---------- condition + effect compilers (cached) ---------- */
  function cmp(a, op, b) { return op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : op === '<' ? a < b : a === b; }
  function humans(r) { return r.party.filter(function (c) { return c !== 'zoghal'; }).length; }
  var condCache = {}, effCache = {};
  function tokFn(tok) {
    if (tok.indexOf('|') > 0) { var parts = tok.split('|').map(tokFn); return function (r) { for (var i = 0; i < parts.length; i++) if (parts[i](r)) return true; return false; }; }
    var neg = false, m; if (tok.charAt(0) === '!') { neg = true; tok = tok.slice(1); }
    var f = null;
    if ((m = /^(heart|mind|tongue|hands)(>=|<=|>|<|=)(\d+)$/.exec(tok))) { f = (function (a, op, n) { return function (r) { return cmp(E.stat(r, a), op, n); }; })(m[1], m[2], +m[3]); }
    else if ((m = /^(fl|su|hp|dn|d|act|diff|pn)(>=|<=|>|<|=)(\d+)$/.exec(tok))) {
      f = (function (k, op, n) { return function (r) { var v = k === 'd' ? r.day : k === 'act' ? r.act : k === 'diff' ? r.df : k === 'pn' ? humans(r) : r[k]; return cmp(v, op, n); }; })(m[1], m[2], +m[3]);
    }
    else if ((m = /^i:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return (r.inv[id] || 0) > 0; }; })(m[1]); }
    else if ((m = /^f:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return !!r.flags[id]; }; })(m[1]); }
    else if ((m = /^p:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return r.party.indexOf(id) >= 0 && !r.dead[id]; }; })(m[1]); }
    else if ((m = /^x:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return !!r.dead[id]; }; })(m[1]); }
    else if ((m = /^l:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return !!r.left[id]; }; })(m[1]); }
    else if ((m = /^r:(\w+)(>=|<=|>|<|=)(-?\d+)$/.exec(tok))) { f = (function (id, op, n) { return function (r) { return cmp(r.rel[id] || 0, op, n); }; })(m[1], m[2], +m[3]); }
    else if ((m = /^t:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return r.trait === id; }; })(m[1]); }
    else if ((m = /^tal:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return !!r.tal[id]; }; })(m[1]); }
    else if ((m = /^n:(\w+)(>=|<=|>|<|=)(\d+)$/.exec(tok))) { f = (function (id, op, n) { return function (r) { return cmp(r.n[id] || 0, op, n); }; })(m[1], m[2], +m[3]); }
    else if ((m = /^cx:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return !!(r.know.codex[id] || r.cx[id]); }; })(m[1]); }
    else if ((m = /^c:(\w+)$/.exec(tok))) { f = (function (id) { return function (r) { return !!(r.cards[id] || r.know.cards[id]); }; })(m[1]); }
    else throw new Error('bad condition token: ' + tok);
    return neg ? function (r) { return !f(r); } : f;
  }
  E.compile = function (expr) {
    if (!expr) return null;
    if (condCache[expr]) return condCache[expr];
    var toks = expr.split(/\s+/).filter(Boolean).map(function (t) { return { t: t, f: tokFn(t) }; });
    var fn = function (r) { for (var i = 0; i < toks.length; i++) if (!toks[i].f(r)) return toks[i].t; return null; };
    return (condCache[expr] = fn);
  };
  E.test = function (r, expr) { if (!expr) return true; return E.compile(expr)(r) === null; };
  E.unmet = function (r, expr) { return expr ? E.compile(expr)(r) : null; };
  function parseFx(str) {
    if (effCache[str]) return effCache[str];
    var ops = [];
    str.split(/\s+/).forEach(function (t) {
      if (!t) return; var m;
      if ((m = /^(fl|su|hp|dn|xp|rr|sc)([+-]\d+)$/.exec(t))) ops.push({ k: m[1], n: +m[2] });
      else if ((m = /^d\+(\d+)$/.exec(t))) ops.push({ k: 'd', n: +m[1] });
      else if ((m = /^i([+-])(\w+)$/.exec(t))) ops.push({ k: 'i', n: m[1] === '+' ? 1 : -1, id: m[2] });
      else if ((m = /^r:(\w+)([+-]\d+)$/.exec(t))) ops.push({ k: 'r', id: m[1], n: +m[2] });
      else if ((m = /^p([+-])(\w+)$/.exec(t))) ops.push({ k: 'p', n: m[1] === '+' ? 1 : -1, id: m[2] });
      else if ((m = /^x:(\w+)$/.exec(t))) ops.push({ k: 'x', id: m[1] });
      else if ((m = /^f([+-])(\w+)$/.exec(t))) ops.push({ k: 'f', n: m[1] === '+' ? 1 : -1, id: m[2] });
      else if ((m = /^c:(\w+)$/.exec(t))) ops.push({ k: 'c', id: m[1] });
      else if ((m = /^cx:(\w+)$/.exec(t))) ops.push({ k: 'cx', id: m[1] });
      else if ((m = /^st:(\w+)([+-]\d+)$/.exec(t))) ops.push({ k: 'st', id: m[1], n: +m[2] });
      else if ((m = /^n:(\w+)([+-]\d+)$/.exec(t))) ops.push({ k: 'n', id: m[1], n: +m[2] });
      else throw new Error('bad effect token: ' + t);
    });
    return (effCache[str] = ops);
  }
  E.parseFx = parseFx;

  /* ---------- run lifecycle ---------- */
  E.newRun = function (o) {
    o = o || {};
    var tv = ST.trav[o.tv || 'ava'], seed = (o.seed != null ? o.seed : (Math.random() * 4294967296)) >>> 0, tal = o.tal || {}, df = o.df == null ? 1 : o.df;
    var r = {
      v: 1, id: seed, seed: seed, rs: seed || 1, tv: tv.id, trait: tv.trait, sp: tv.sp || '', name: tv.fa, nameEn: tv.en, df: df, mode: o.mode || 'story',
      sc: o.start || 'a1_open', act: 1, day: 1, turn: 0,
      fl: 75 + (tal.f1 ? 5 : 0), su: 10 + (tal.r1 ? 3 : 0), hp: 60 + (tal.b1 ? 10 : 0), dn: 20,
      st: { heart: tv.st.heart, mind: tv.st.mind, tongue: tv.st.tongue, hands: tv.st.hands }, sb: {},
      inv: {}, n: {}, party: [], rel: {}, dead: {}, left: {}, flags: {}, seen: {}, cards: {}, cx: {}, know: o.know || { cards: {}, codex: {} },
      rr: (o.rr || 0) + (tal.r3 ? 1 : 0), frr: tv.sp === 'stand' ? 1 : 0, usedRevive: false, savedOne: false, scUsed: {}, b2: {}, fr: 0,
      tal: tal, jr: [], log: [], score: 0, xpGain: 0, acts: {}, over: null,
      stats: { checks: 0, passes: 0, crits: 0, fed: 0, burned: 0, used: 0, days: 0, cards: 0, fails: 0 }
    };
    (tv.items || []).forEach(function (id) { r.inv[id] = 1; });
    (o.boosts || []).forEach(function (b) { if (b === 'oil') r.inv.oil = (r.inv.oil || 0) + 1; else if (b === 'rations') r.su += 4; else if (b === 'calm') r.hp = Math.min(100, r.hp + 15); else if (b === 'map') r.inv.map = (r.inv.map || 0) + 1; else if (b === 'flint') r.inv.flint = (r.inv.flint || 0) + 1; else if (b === 'luck') r.rr += 1; });
    var first = r.sc; r.sc = null; E.enter(r, first);
    return r;
  };
  function rng(r) { var g = new AK.RNG(1); g.setState(r.rs); return g; }
  function keep(r, g) { r.rs = g.getState(); }
  E.cur = function (r) { var s = ST.scenes[r.sc]; if (!s) throw new Error('missing scene ' + r.sc); return s; };
  E.slots = function (r) { return AK.cfg.SLOTS + (r.tal.r2 ? 1 : 0); };
  E.itemCount = function (r) { return Object.keys(r.inv).length; };
  E.stat = function (r, s) { return (r.st[s] || 0) + (r.sb[s] || 0); };

  /* ---------- checks ---------- */
  function hopeMod(r) { return r.hp >= 70 ? 1 : r.hp <= 10 ? -2 : r.hp <= 30 ? -1 : 0; }
  E.modParts = function (r, stat, tag) {
    var parts = [{ k: 'stat', id: stat, v: E.stat(r, stat) }], tb = 0, v;
    if (tag) {
      Object.keys(r.inv).forEach(function (id) { var it = ST.items[id]; if (r.inv[id] > 0 && it && it.tags && it.tags[tag]) { v = it.tags[tag]; tb += v; parts.push({ k: 'item', id: id, v: v }); } });
      r.party.forEach(function (c) { var co = ST.comps[c]; if (!r.dead[c] && (r.rel[c] || 0) >= 0 && co && co.tags && co.tags[tag]) { v = co.tags[tag]; tb += v; parts.push({ k: 'comp', id: c, v: v }); } });
      var tv = ST.trav[r.tv]; if (tv && tv.tags && tv.tags[tag]) { v = tv.tags[tag]; tb += v; parts.push({ k: 'trav', id: r.tv, v: v }); }
      if (tb > 6) parts.push({ k: 'cap', v: 6 - tb });
    }
    var h = hopeMod(r); if (h) parts.push({ k: 'hope', v: h });
    if (r.tal.b3 && r.party.length >= 2) parts.push({ k: 'tal', id: 'b3', v: 1 });
    var d = AK.cfg.diff(r.df).chk; if (d) parts.push({ k: 'diff', v: d });
    return parts;
  };
  E.mod = function (r, stat, tag) { var s = 0; E.modParts(r, stat, tag).forEach(function (p) { s += p.v; }); return s; };
  function critRange(r) { return r.sp === 'fortune' ? { hi: 9, lo: 2 } : { hi: 10, lo: 1 }; }
  E.odds = function (r, stat, t, tag) {
    var m = E.mod(r, stat, tag), cr = critRange(r), win = 0;
    for (var x = 1; x <= 10; x++) { if (x >= cr.hi) win++; else if (x <= cr.lo) continue; else if (x + m >= t) win++; }
    return { p: win / 10, mod: m };
  };
  function roll(r, stat, t, tag) {
    var g = rng(r), x = g.int(1, 10), m = E.mod(r, stat, tag), cr = critRange(r), crit = null, ok;
    keep(r, g);
    if (x >= cr.hi) { ok = true; crit = 's'; } else if (x <= cr.lo) { ok = false; crit = 'f'; } else ok = x + m >= t;
    return { roll: x, mod: m, total: x + m, t: t, ok: ok, crit: crit, s: stat, tag: tag || null };
  }
  E.canReroll = function (r) { return !AK.cfg.diff(r.df).noRR && (r.rr > 0 || r.frr > 0); };

  /* ---------- views ---------- */
  E.choices = function (sc) {
    if (sc.ch && sc.ch.length) return sc.ch;
    if (sc.nx) return (sc._nx = sc._nx || [{ fa: 'ادامه', en: 'Continue', go: sc.nx, e: sc.nxe || '' }]);
    if (sc.nxIf) return (sc._nx = sc._nx || [{ fa: 'ادامه', en: 'Continue', goIf: sc.nxIf, go: sc.nxIf[sc.nxIf.length - 1][1], e: sc.nxe || '' }]);
    return [];
  };
  function tpl(s, r, lang) { return String(s).replace(/\{n\}/g, lang === 'en' ? r.nameEn : r.name); }
  E.text = function (r, sc, lang) {
    var out = tpl(L(sc, lang), r, lang);
    if (sc.tx) sc.tx.forEach(function (x) { if (E.test(r, x.r)) out += '\n' + tpl(L(x, lang), r, lang); });
    return out;
  };
  E.whyText = function (tok, lang) {
    var neg = tok.charAt(0) === '!', t = neg ? tok.slice(1) : tok, m, nm;
    if (t.indexOf('|') > 0) return t.split('|').map(function (x) { return E.whyText(x, lang); }).join(lang === 'en' ? ' or ' : ' یا ');
    var fa = lang !== 'en';
    if ((m = /^(heart|mind|tongue|hands)(>=|>)(\d+)$/.exec(t))) return (fa ? 'نیازمند ' : 'Needs ') + SNAME[m[1]][fa ? 'fa' : 'en'] + ' ' + (+m[3] + (m[2] === '>' ? 1 : 0));
    if ((m = /^(fl|su|hp|dn)(>=|>)(\d+)$/.exec(t))) return (fa ? 'نیازمند ' : 'Needs ') + RES[m[1]][fa ? 'fa' : 'en'] + ' ' + (+m[3] + (m[2] === '>' ? 1 : 0));
    if ((m = /^(fl|su|hp|dn)(<=|<)(\d+)$/.exec(t))) return (fa ? 'فقط وقتی ' : 'Only when ') + RES[m[1]][fa ? 'fa' : 'en'] + (fa ? ' کم است' : ' is low');
    if ((m = /^i:(\w+)$/.exec(t))) { var it = ST.items[m[1]]; nm = it ? L(it, lang) : m[1]; return neg ? (fa ? 'فقط بدون «' + nm + '»' : 'Only without ' + nm) : (fa ? 'نیازمند «' + nm + '»' : 'Needs ' + nm); }
    if ((m = /^p:(\w+)$/.exec(t))) { var co = ST.comps[m[1]]; nm = co ? L(co, lang) : m[1]; return fa ? 'نیازمند همراهی ' + nm : 'Needs ' + nm + ' beside you'; }
    if ((m = /^r:(\w+)(>=|>)(-?\d+)$/.exec(t))) { var c2 = ST.comps[m[1]]; nm = c2 ? L(c2, lang) : m[1]; return fa ? 'نیازمند اعتمادِ ' + nm : 'Needs ' + nm + '\'s trust'; }
    if ((m = /^t:(\w+)$/.exec(t))) return fa ? 'ویژه‌ی یک مسافر' : 'A traveler\'s own path';
    if ((m = /^cx:(\w+)$/.exec(t))) return fa ? 'نیازمند دانستنِ رازی' : 'Needs hidden knowledge';
    if ((m = /^f:(\w+)$/.exec(t))) return neg ? (fa ? 'دیگر ممکن نیست' : 'No longer possible') : (fa ? 'هنوز چیزی را نمی‌دانی' : 'You do not know enough yet');
    return fa ? 'قفل' : 'Locked';
  };
  E.costs = function (fx) {
    var out = [];
    if (!fx) return out;
    parseFx(fx).forEach(function (o) { if ((o.k === 'fl' || o.k === 'su' || o.k === 'hp' || o.k === 'dn') && o.n < 0) out.push({ k: o.k, n: o.n }); else if (o.k === 'd') out.push({ k: 'd', n: o.n }); else if (o.k === 'i' && o.n < 0) out.push({ k: 'i', id: o.id }); });
    return out;
  };
  E.view = function (r, lang) {
    lang = lang || 'fa';
    var sc = E.cur(r), chs = E.choices(sc), list = [];
    chs.forEach(function (c, i) {
      var unmet = c.r ? E.unmet(r, c.r) : null;
      if (unmet && c.hide) return;
      var v = { i: i, text: tpl(L(c, lang), r, lang), ok: !unmet, why: unmet ? (c.why ? L(c.why, lang) : E.whyText(unmet, lang)) : '', chk: null, costs: E.costs(c.e) };
      if (c.chk) { var od = E.odds(r, c.chk.s, c.chk.t, c.chk.tag); v.chk = { s: c.chk.s, t: c.chk.t, tag: c.chk.tag, p: od.p, mod: od.mod }; }
      list.push(v);
    });
    var tm = sc.tm ? { sec: sc.tm, def: Math.max(0, sc.df || 0) } : null;
    return { id: sc.id, act: sc.act, bg: sc.bg, fx: sc.fx || (ST.acts[sc.act] && ST.acts[sc.act].fx) || 'embers', tn: sc.tn == null ? 0.25 : sc.tn, who: sc.who || [], text: E.text(r, sc, lang), choices: list, tm: tm, camp: !!sc.camp, end: sc.end || null, ck: sc.ck || null, big: !!sc.big };
  };

  /* ---------- picking and committing ---------- */
  E.pick = function (r, i) {
    var sc = E.cur(r), c = E.choices(sc)[i];
    if (!c) throw new Error('bad choice ' + i + ' in ' + r.sc);
    if (c.r && !E.test(r, c.r)) return { bad: true };
    var pend = { i: i, from: r.sc, chk: null, next: c.go, fx: c.e || '', final: true, canReroll: false };
    if (c.goIf) for (var q = 0; q < c.goIf.length; q++) if (E.test(r, c.goIf[q][0])) { pend.next = c.goIf[q][1]; break; }
    if (c.chk) {
      var k = c.chk, res = roll(r, k.s, k.t, k.tag);
      pend.chk = res; pend.c = c;
      applyCheckOutcome(pend, c);
      pend.canReroll = !res.ok && E.canReroll(r); pend.final = !pend.canReroll;
    }
    return pend;
  };
  function applyCheckOutcome(pend, c) {
    var res = pend.chk;
    pend.next = res.ok ? c.chk.ok : c.chk.no;
    pend.fx = (c.e || '') + ' ' + (res.ok ? (c.eok || '') : (c.eno || '')) + (res.crit === 's' && c.ecrit ? ' ' + c.ecrit : '');
  }
  E.reroll = function (r, pend) {
    if (!pend.canReroll) return pend;
    if (r.frr > 0) r.frr--; else r.rr--;
    var k = pend.c.chk, res = roll(r, k.s, k.t, k.tag); res.rerolled = true;
    pend.chk = res; applyCheckOutcome(pend, pend.c); pend.canReroll = false; pend.final = true; pend.rerolled = true;
    return pend;
  };
  E.commit = function (r, pend) {
    var ev = [], c = pend.chk;
    r.log.push([pend.from, pend.i, c ? (c.ok ? 1 : 0) : -1]); if (r.log.length > 300) r.log.shift();
    if (c) {
      r.stats.checks++; if (c.ok) r.stats.passes++; else r.stats.fails++;
      ev.push({ k: 'check', ok: c.ok, crit: c.crit, roll: c.roll, total: c.total, t: c.t, s: c.s });
      if (c.crit === 's') { r.stats.crits++; chg(r, 'hp', 5, ev); } else if (c.crit === 'f') chg(r, 'fl', -4, ev);
    }
    ev = ev.concat(E.apply(r, pend.fx));
    var nxt = pend.next, dth = checkDeath(r, nxt, ev);
    if (dth) nxt = dth;
    ev = ev.concat(E.enter(r, nxt));
    var d2 = checkDeath(r, r.sc, ev);
    if (d2 && d2 !== r.sc) ev = ev.concat(E.enter(r, d2));
    return ev;
  };
  /* simple one-call API for bots and tests */
  E.choose = function (r, i, noReroll) {
    var p = E.pick(r, i); if (p.bad) return null;
    if (p.canReroll && !noReroll) E.reroll(r, p);
    return { pend: p, ev: E.commit(r, p) };
  };
  function checkDeath(r, nxt, ev) {
    if (r.over || r.fl > 0) return null;
    var n = ST.scenes[nxt]; if (n && n.end) return null;
    if (r.tal.f4 && !r.usedRevive) { r.usedRevive = true; r.fl = 25; ev.push({ k: 'revive' }); return null; }
    var id = r.mode !== 'story' ? 'dsp_ash' : 'a' + r.act + '_ash'; return ST.scenes[id] ? id : 'ash_any';
  }
  E.enter = function (r, id) {
    var sc = ST.scenes[id];
    if (!sc && E.onMissing) { E.onMissing(r, id); sc = ST.scenes[id]; }
    if (!sc) throw new Error('no scene ' + id);
    var ev = [];
    if (sc.act && sc.act !== r.act) { ev.push({ k: 'act', n: sc.act, from: r.act }); r.act = sc.act; r.frr = (r.sp === 'stand' ? 1 : 0) + (r.frr > 0 && r.sp !== 'stand' ? r.frr : 0); }
    r.sc = id; r.seen[id] = (r.seen[id] || 0) + 1; r.turn++;
    if (sc.on) ev = ev.concat(E.apply(r, sc.on));
    if (sc.jr) r.jr.push({ d: r.day, fa: sc.jr[0], en: sc.jr[1] });
    if (sc.ck) ev.push({ k: 'ck', id: sc.ck === true ? id : sc.ck });
    if (sc.actEnd) { r.acts[sc.actEnd] = 1; ev.push({ k: 'actEnd', n: sc.actEnd }); }
    if (sc.end) { r.over = sc.end; ev.push({ k: 'end', id: sc.end }); }
    return ev;
  };

  /* ---------- effects ---------- */
  function chg(r, key, n, ev) {
    if (key === 'hp' && n < 0 && r.sp === 'faith') n = Math.round(n * 0.7);
    var max = key === 'fl' ? AK.cfg.FLAME_MAX : key === 'hp' ? 100 : key === 'su' ? 20 : 999, old = r[key];
    r[key] = clamp(old + n, 0, max);
    if (r[key] !== old) ev.push({ k: key, d: r[key] - old });
  }
  function giveItem(r, id, ev) {
    var it = ST.items[id]; if (!it) throw new Error('unknown item ' + id);
    if (!r.inv[id] && E.itemCount(r) >= E.slots(r)) {
      var worst = null, wv = 1e9;
      Object.keys(r.inv).forEach(function (k) { var o = ST.items[k]; if (o && !o.key) { var v = o.val || 1; if (v < wv) { wv = v; worst = k; } } });
      if (!worst) { ev.push({ k: 'full', id: id }); return; }
      delete r.inv[worst]; ev.push({ k: 'drop', id: worst });
    }
    r.inv[id] = Math.min(9, (r.inv[id] || 0) + 1); ev.push({ k: 'item', id: id, d: 1 });
  }
  function advanceDay(r, n, ev) {
    if (r.sp === 'shortcut' && n >= 2 && !r.scUsed[r.act]) { n--; r.scUsed[r.act] = 1; ev.push({ k: 'shortcut' }); }
    var df = AK.cfg.diff(r.df);
    for (var i = 0; i < n; i++) {
      r.day++; r.stats.days++;
      var a = ST.acts[r.act] || {}, extra = a.decay || 0;
      if (extra > 0 && r.inv.blanket) extra = Math.max(0, extra - 2);
      var raw = (AK.cfg.DECAY || 2.6) * df.decay * (r.tal.f2 ? 0.9 : 1) + extra + (r.fr || 0), loss = Math.floor(raw);
      r.fr = raw - loss; chg(r, 'fl', -loss, ev);
      var need = 1 + (humans(r) >= 3 ? 1 : 0);
      if (r.su >= need) r.su -= need; else { r.su = 0; chg(r, 'hp', -5, ev); chg(r, 'fl', -1, ev); ev.push({ k: 'starve' }); }
      if (r.day > AK.cfg.TOTAL_DAYS) { chg(r, 'fl', -4, ev); ev.push({ k: 'late' }); }
    }
    ev.push({ k: 'day', n: n, day: r.day });
  }
  E.apply = function (r, fx) {
    var ev = [];
    if (!fx) return ev;
    parseFx(fx).forEach(function (o) {
      var rel, now;
      switch (o.k) {
        case 'fl': case 'su': case 'hp': case 'dn': chg(r, o.k, o.n, ev); break;
        case 'xp': r.xpGain += o.n; break;
        case 'sc': r.score += o.n; break;
        case 'rr': r.rr += o.n; ev.push({ k: 'rr', d: o.n }); break;
        case 'd': advanceDay(r, o.n, ev); break;
        case 'i': if (o.n > 0) giveItem(r, o.id, ev); else if (r.inv[o.id]) { r.inv[o.id]--; if (r.inv[o.id] <= 0) delete r.inv[o.id]; ev.push({ k: 'item', id: o.id, d: -1 }); } break;
        case 'r':
          rel = r.rel[o.id] || 0; var n2 = o.n;
          if (r.tal.b2 && n2 > 0 && !r.b2[o.id]) { r.b2[o.id] = 1; n2++; }
          now = clamp(rel + n2, -3, 5); r.rel[o.id] = now; if (now !== rel) ev.push({ k: 'rel', id: o.id, d: now - rel }); break;
        case 'p':
          if (o.n > 0) {
            if (r.party.indexOf(o.id) < 0 && !r.dead[o.id] && !r.left[o.id]) {
              if (o.id !== 'zoghal' && humans(r) >= 3) ev.push({ k: 'partyfull', id: o.id }); else { r.party.push(o.id); ev.push({ k: 'party', id: o.id, d: 1 }); }
            }
          } else if (r.party.indexOf(o.id) >= 0) { r.party.splice(r.party.indexOf(o.id), 1); r.left[o.id] = 1; ev.push({ k: 'party', id: o.id, d: -1 }); }
          break;
        case 'x':
          if (r.dead[o.id]) break;
          if (r.tal.b4 && !r.savedOne && r.party.indexOf(o.id) >= 0) { r.savedOne = true; r.flags['saved_' + o.id] = 1; ev.push({ k: 'saved', id: o.id }); break; }
          if (r.party.indexOf(o.id) >= 0) r.party.splice(r.party.indexOf(o.id), 1);
          r.dead[o.id] = 1; ev.push({ k: 'dead', id: o.id }); break;
        case 'f': if (o.n > 0) { if (!r.flags[o.id]) { r.flags[o.id] = 1; ev.push({ k: 'flag', id: o.id }); } } else delete r.flags[o.id]; break;
        case 'c': if (!r.cards[o.id]) { r.cards[o.id] = 1; r.stats.cards++; ev.push({ k: 'card', id: o.id, fresh: !r.know.cards[o.id] }); } break;
        case 'cx': if (!r.cx[o.id]) { r.cx[o.id] = 1; ev.push({ k: 'codex', id: o.id, fresh: !r.know.codex[o.id] }); } break;
        case 'n': r.n[o.id] = (r.n[o.id] || 0) + o.n; break;
        case 'st': r.sb[o.id] = (r.sb[o.id] || 0) + o.n; ev.push({ k: 'st', id: o.id, d: o.n }); break;
      }
    });
    return ev;
  };

  /* ---------- items ---------- */
  E.use = function (r, id) {
    var it = ST.items[id]; if (!it || !it.use || !(r.inv[id] > 0)) return null;
    r.inv[id]--; if (r.inv[id] <= 0) delete r.inv[id];
    r.stats.used++;
    var ev = [{ k: 'use', id: id }].concat(E.apply(r, it.use));
    if (/^fl\+/.test(it.use)) { r.stats.fed++; }
    return ev;
  };
  E.burnValue = function (r, id) { var it = ST.items[id]; var n = it && it.burn != null ? it.burn : 4; return Math.round(n * (r.tal.f3 ? 1.2 : 1)); };
  E.burn = function (r, id) {
    var it = ST.items[id]; if (!it || !(r.inv[id] > 0)) return null;
    var n = E.burnValue(r, id), ev = [{ k: 'burn', id: id, n: n }];
    r.inv[id]--; if (r.inv[id] <= 0) delete r.inv[id];
    r.stats.burned++; r.stats.fed++; r.flags['burned_' + id] = 1;
    chg(r, 'fl', n, ev);
    if (it.bd) ev = ev.concat(E.apply(r, it.bd));
    return ev;
  };
  E.canUse = function (r, id) { var it = ST.items[id]; return !!(it && it.use && r.inv[id] > 0); };

  /* ---------- summary / score ---------- */
  E.alive = function (r) { return r.party.filter(function (c) { return !r.dead[c]; }); };
  E.summary = function (r) {
    var end = ST.endings[r.over] || { tone: 'dark', q: 0 }, df = AK.cfg.diff(r.df), al = E.alive(r).length;
    var raw = r.fl * 2 + r.hp + r.su * 3 + Math.round(r.dn / 2) + al * 40 + r.stats.cards * 12 + (end.q || 0) + r.score + r.stats.passes * 2;
    return { ending: r.over, tone: end.tone, score: Math.max(0, Math.round(raw * (df.id === 2 ? 1.25 : df.id === 0 ? 0.85 : 1))), day: r.day, fl: r.fl, hp: r.hp, su: r.su, alive: E.alive(r), dead: Object.keys(r.dead), cards: Object.keys(r.cards), checks: r.stats.checks, passes: r.stats.passes, crits: r.stats.crits, burned: r.stats.burned, fed: r.stats.fed, acts: Object.keys(r.acts).map(Number), tv: r.tv, df: r.df, mode: r.mode, xp: r.xpGain };
  };
  /* used by UI to describe a change event in words */
  E.evLabel = function (e, lang) {
    var fa = lang !== 'en';
    switch (e.k) {
      case 'fl': case 'su': case 'hp': case 'dn': return (e.d > 0 ? '+' : '') + e.d + ' ' + RES[e.k][fa ? 'fa' : 'en'];
      case 'item': { var it = ST.items[e.id]; return (e.d > 0 ? '+ ' : '− ') + (it ? L(it, lang) : e.id); }
      case 'rel': { var c = ST.comps[e.id]; return (c ? L(c, lang) : e.id) + (e.d > 0 ? ' ♥' : ' ✕'); }
      case 'party': { var c2 = ST.comps[e.id]; return (c2 ? L(c2, lang) : e.id) + (e.d > 0 ? (fa ? ' همراهت شد' : ' joins you') : (fa ? ' رفت' : ' leaves')); }
      case 'dead': { var c3 = ST.comps[e.id]; return (c3 ? L(c3, lang) : e.id) + (fa ? ' را از دست دادی' : ' is lost'); }
      case 'saved': { var c4 = ST.comps[e.id]; return (c4 ? L(c4, lang) : e.id) + (fa ? ' جان به‌در برد' : ' survived'); }
      case 'st': return (e.d > 0 ? '+' : '') + e.d + ' ' + SNAME[e.id][fa ? 'fa' : 'en'];
    }
    return '';
  };
  E.L = L;
})(window.AK = window.AK || {});
