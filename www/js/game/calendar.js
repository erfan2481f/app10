/* Day keys, Saturday weeks, clock-rollback guard, daily reward streak, Iranian events (via the Persian calendar), the hearth. */
(function (AK) {
  'use strict';
  var C = AK.cal = {};
  C.REWARDS = [{ c: 25 }, { c: 40 }, { c: 30, rr: 1 }, { c: 60 }, { g: 2 }, { c: 90, box: 1 }, { c: 150, g: 5, sh: 1 }];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  C.dayKey = function (ts) { var d = new Date(ts); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  function keyToUTC(k) { var a = k.split('-'); return Date.UTC(+a[0], +a[1] - 1, +a[2]); }
  C.dayDiff = function (a, b) { return Math.round((keyToUTC(b) - keyToUTC(a)) / 86400000); };
  C.weekKey = function (ts) {
    var d = new Date(ts), back = (d.getDay() + 1) % 7;                       // Saturday = 0
    var s = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
    return 'W' + s.getFullYear() + '-' + p2(s.getMonth() + 1) + '-' + p2(s.getDate());
  };
  /* never let the clock go backwards (protects streaks and daily content from rollback tricks) */
  C.nowTs = function () {
    var t = Date.now(), S = AK.S; if (!S) return t;
    if (S.guard && t < S.guard) return S.guard;
    S.guard = t; return t;
  };
  var pf = null;
  C.persian = function (ts) {
    try {
      pf = pf || new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' });
      var o = {}; pf.formatToParts(new Date(ts)).forEach(function (x) { if (x.type === 'month' || x.type === 'day' || x.type === 'year') o[x.type] = parseInt(x.value, 10); });
      if (o.month && o.day) return { y: o.year, m: o.month, d: o.day };
    } catch (e) { /* fall through */ }
    var g = new Date(ts), m = g.getMonth() + 1, d = g.getDate();                 // rough fallback if Intl lacks the calendar
    if (m === 12 && d >= 21 && d <= 22) return { y: 0, m: 9, d: 30 };
    if (m === 3 && d >= 14 && d <= 17) return { y: 0, m: 12, d: 25 };
    if (m === 3 && d >= 21 && d <= 25) return { y: 0, m: 1, d: d - 20 };
    return { y: 0, m: 0, d: 0 };
  };
  C.events = function (ts) {
    var out = [], dow = new Date(ts).getDay(), p = C.persian(ts);
    if (dow === 4 || dow === 5) out.push({ id: 'weekend', coin: 2, xp: 1 });
    if (p.m === 9 && p.d === 30) out.push({ id: 'yalda', coin: 1.5, xp: 2, card: 'x_yalda' });
    if (p.m === 12 && p.d >= 22 && p.d <= 26) out.push({ id: 'fire', coin: 1.5, xp: 1, card: 'x_fire' });
    if (p.m === 1 && p.d >= 1 && p.d <= 5) out.push({ id: 'nowruz', coin: 1.5, xp: 1.5, card: 'x_nowruz' });
    return out;
  };
  C.mult = function (ts) { var c = 1, x = 1; C.events(ts).forEach(function (e) { c = Math.max(c, e.coin); x = Math.max(x, e.xp); }); return { coin: c, xp: x }; };
  /* ---- daily reward streak ---- */
  C.status = function (ts) {
    var S = AK.S, today = C.dayKey(ts), last = S.cal.last;
    if (last === today) return { can: false, idx: S.cal.idx, streak: S.cal.streak, shield: 0, broken: false };
    var gap = last ? C.dayDiff(last, today) : 0, streak = S.cal.streak, shield = 0, broken = false;
    if (!last) streak = 1;
    else if (gap <= 1) streak += 1;
    else if (gap === 2 && S.prog.shields > 0) { streak += 1; shield = 1; }
    else { streak = 1; broken = true; }
    return { can: true, idx: (streak - 1) % 7, streak: streak, shield: shield, broken: broken };
  };
  C.claim = function (ts) {
    var st = C.status(ts); if (!st.can) return null;
    var S = AK.S, r = C.REWARDS[st.idx], rw = { coins: r.c || 0, gems: r.g || 0, rerolls: r.rr || 0, shields: r.sh || 0, boost: null };
    if (st.shield) S.prog.shields--;
    S.cal.last = C.dayKey(ts); S.cal.streak = st.streak; S.cal.idx = st.idx;
    if (st.streak > S.stats.maxStreak) S.stats.maxStreak = st.streak;
    if (rw.rerolls) S.prog.rerolls = Math.min(9, S.prog.rerolls + rw.rerolls);
    if (rw.shields) S.prog.shields = Math.min(2, S.prog.shields + rw.shields);
    if (r.box) { var bs = AK.economy.BOOSTS, b = bs[AK.hash('box:' + S.cal.last) % bs.length]; S.own.boosts[b.id] = (S.own.boosts[b.id] || 0) + 1; rw.boost = b.id; }
    S.prog.coins += rw.coins; S.prog.gems += rw.gems;
    AK.store.touch(); AK.bus.emit('earned', rw); AK.bus.emit('daily:claim', st);
    return { st: st, rw: rw };
  };
  /* ---- hearth: 5 coins an hour while you are away, at most 8 hours' worth ---- */
  C.hearthTouch = function (ts) { var h = AK.S.hearth; if (!h.last) { h.last = ts; AK.store.touch(); } };
  C.hearthPending = function (ts) { var h = AK.S.hearth; if (!h.last) return 0; return Math.floor(Math.min(8, Math.max(0, (ts - h.last) / 3600000)) * 5); };
  C.hearthCollect = function (ts) {
    var n = C.hearthPending(ts), h = AK.S.hearth;
    if (n > 0) { AK.S.prog.coins += n; h.last = ts; AK.store.touch(); AK.bus.emit('earned', { coins: n }); }
    return n;
  };
})(window.AK = window.AK || {});
