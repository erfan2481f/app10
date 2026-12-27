/* Daily (3, tiers 1-3) and weekly (3) quests, seeded by date; bonus chest for finishing all three. */
(function (AK) {
  'use strict';
  var Q = AK.quests = {};
  var DAILY = [
    ['scenes', [12, 25, 45], 'صحنه‌ی داستان بخوان: {n}', 'Read {n} story scenes'], ['passes', [2, 4, 7], '{n} آزمون را با موفقیت بگذران', 'Pass {n} checks'], ['crits', [1, 1, 2], '{n} موفقیتِ بحرانی بگیر', 'Land {n} critical successes'],
    ['burned', [1, 2, 3], '{n} چیز را به شعله بسپار', 'Feed {n} items to the flame'], ['used', [1, 2, 3], '{n} آیتم را مصرف کن', 'Use {n} items'], ['days', [3, 5, 8], '{n} روز در سفر بگذران', 'Travel {n} days'],
    ['chapters', [1, 1, 2], '{n} پرده را تمام کن', 'Finish {n} act(s)'], ['dispatch', [1, 1, 1], 'پیکِ امروز را بازی کن', "Play today's dispatch"], ['cards', [1, 1, 2], '{n} کارتِ خاطره بگیر', 'Collect {n} memory card(s)'],
    ['spent', [40, 90, 150], '{n} سکه خرج کن', 'Spend {n} coins'], ['runs', [1, 1, 1], 'یک سفر را تا پایان برسان', 'Finish a journey'], ['endings', [1, 1, 1], 'به یک پایان برس', 'Reach an ending']
  ];
  var WEEKLY = [
    ['scenes', [120, 220, 350], '{n} صحنه بخوان', 'Read {n} scenes'], ['passes', [20, 35, 55], '{n} آزمون را بگذران', 'Pass {n} checks'], ['chapters', [2, 4, 6], '{n} پرده را تمام کن', 'Finish {n} acts'],
    ['dispatch', [3, 5, 7], '{n} پیکِ روزانه را بازی کن', 'Play {n} daily dispatches'], ['endings', [1, 2, 3], 'به {n} پایان برس', 'Reach {n} ending(s)'], ['cards', [3, 6, 10], '{n} کارت جمع کن', 'Collect {n} cards'],
    ['days', [20, 40, 70], '{n} روز سفر کن', 'Travel {n} days'], ['spent', [200, 400, 700], '{n} سکه خرج کن', 'Spend {n} coins']
  ];
  Q.DAILY = DAILY; Q.WEEKLY = WEEKLY;
  function gen(list, seed, w) {
    var r = AK.rngFor(seed), pick = r.shuffle(list.map(function (t, i) { return i; })).slice(0, 3);
    return pick.map(function (ti, i) { var t = list[ti]; return { k: t[0], ti: ti, tier: i + 1, goal: t[1][i], prog: 0, claimed: false, w: !!w }; });
  }
  Q.refresh = function (ts) {
    var S = AK.S, q = S.quests, dk = AK.cal.dayKey(ts || AK.cal.nowTs()), wk = AK.cal.weekKey(ts || AK.cal.nowTs()), changed = false;
    if (q.dayKey !== dk) { q.dayKey = dk; q.daily = gen(DAILY, 'qd:' + dk, false); q.bonusD = 0; changed = true; }
    if (q.weekKey !== wk) { q.weekKey = wk; q.weekly = gen(WEEKLY, 'qw:' + wk, true); q.bonusW = 0; changed = true; }
    if (changed) AK.store.touch();
    return changed;
  };
  Q.note = function (k, n) {
    var q = AK.S.quests, hit = false;
    [q.daily, q.weekly].forEach(function (list) { list.forEach(function (x) { if (x.k === k && !x.claimed && x.prog < x.goal) { x.prog = Math.min(x.goal, x.prog + (n == null ? 1 : n)); hit = true; } }); });
    if (hit) AK.store.touch();
    return hit;
  };
  Q.text = function (q, lang) { var t = (q.w ? WEEKLY : DAILY)[q.ti]; return (lang === 'en' ? t[3] : t[2]).replace('{n}', AK.i18n.num(q.goal)); };
  Q.reward = function (q) { var i = q.tier - 1, k = q.w ? 4 : 1; return { c: [15, 25, 40][i] * k, xp: [20, 35, 60][i] * k }; };
  Q.claim = function (scope, i) {
    var q = AK.S.quests, x = (scope === 'w' ? q.weekly : q.daily)[i];
    if (!x || x.claimed || x.prog < x.goal) return null;
    x.claimed = true; var r = Q.reward(x), g = AK.economy.grant({ coins: r.c, xp: r.xp }); AK.bus.emit('quest:claim', x); return { coins: g.coins, xp: g.xp };
  };
  Q.bonusReady = function (scope) {
    var q = AK.S.quests, list = scope === 'w' ? q.weekly : q.daily, taken = scope === 'w' ? q.bonusW : q.bonusD;
    return !taken && list.length === 3 && list.every(function (x) { return x.claimed; });
  };
  Q.claimBonus = function (scope) {
    if (!Q.bonusReady(scope)) return null;
    var q = AK.S.quests, p = AK.S.prog;
    if (scope === 'w') { q.bonusW = 1; p.shields = Math.min(2, p.shields + 1); AK.economy.grant({ gems: 3 }); return { coins: 0, gems: 3, shields: 1 }; }
    q.bonusD = 1; AK.economy.grant({ coins: 20, gems: 1 }); return { coins: 20, gems: 1 };
  };
  /* anything claimable? (drives the nav badge) */
  Q.claimable = function () {
    var q = AK.S.quests, n = 0;
    [q.daily, q.weekly].forEach(function (l) { l.forEach(function (x) { if (!x.claimed && x.prog >= x.goal) n++; }); });
    return n + (Q.bonusReady('d') ? 1 : 0) + (Q.bonusReady('w') ? 1 : 0);
  };
})(window.AK = window.AK || {});
