/* Player level (1-30), talent tree (12 talents, 22 points). */
(function (AK) {
  'use strict';
  var P = AK.progress = {};
  P.BRANCHES = ['flame', 'bond', 'road'];
  function T(id, br, cost, req, fa, en, dfa, den) { return { id: id, br: br, cost: cost, req: req, fa: fa, en: en, dfa: dfa, den: den }; }
  P.TALENTS = [
    T('f1', 'flame', 1, null, 'دلِ گرم', 'Warm Heart', 'سفر را با ۵ شعله‌ی بیشتر شروع می‌کنی.', 'Start each journey with 5 more flame.'),
    T('f2', 'flame', 1, 'f1', 'سوختِ کم‌مصرف', 'Thrifty Wick', 'شعله هر روز ۱۰٪ کمتر می‌کاهد.', 'The flame shrinks 10% slower each day.'),
    T('f3', 'flame', 2, 'f2', 'آتش‌افروز', 'Firestarter', 'هر چیز سوزانده‌شده ۲۰٪ شعله‌ی بیشتر می‌دهد.', 'Burned things give 20% more flame.'),
    T('f4', 'flame', 3, 'f3', 'ققنوس', 'Phoenix', 'یک‌بار در هر سفر، از شعله‌ی مرده با ۲۵ برمی‌گردی.', 'Once per journey, rise from a dead flame at 25.'),
    T('b1', 'bond', 1, null, 'دلِ آرام', 'Calm Heart', 'با ۱۰ امیدِ بیشتر شروع می‌کنی.', 'Start with 10 more hope.'),
    T('b2', 'bond', 2, 'b1', 'اعتماد', 'Trust', 'اولین افزایشِ اعتماد با هر همراه، یکی بیشتر است.', 'The first trust gain with each companion is one higher.'),
    T('b3', 'bond', 2, 'b2', 'همدلی', 'Fellowship', 'با دو همراه یا بیشتر، آزمون‌ها ۱+ می‌گیرند.', 'With two or more companions, checks get +1.'),
    T('b4', 'bond', 3, 'b3', 'پیمان', 'Pact', 'یک‌بار در هر سفر، یک همراهِ در حال مرگ جان به‌در می‌برد.', 'Once per journey, a dying companion survives.'),
    T('r1', 'road', 1, null, 'کوله‌پشتی', 'Rucksack', 'با ۳ توشه‌ی بیشتر شروع می‌کنی.', 'Start with 3 more supplies.'),
    T('r2', 'road', 2, 'r1', 'جای اضافه', 'Spare Pocket', 'یک جای بیشتر در کوله.', 'One more pack slot.'),
    T('r3', 'road', 2, 'r2', 'بختِ همراه', 'Good Fortune', 'در هر سفر یک تاسِ دوباره‌ی اضافه.', 'One extra reroll per journey.'),
    T('r4', 'road', 2, 'r3', 'چانه‌زن', 'Haggler', 'سکه‌ی بیشتر: ۱۰٪ بیش از همیشه.', 'Earn 10% more coins.')
  ];
  var BY = {}; P.TALENTS.forEach(function (t) { BY[t.id] = t; });
  P.get = function (id) { return BY[id]; };
  P.xpNeed = function (lv) { return Math.round(60 + 25 * (lv - 1) + 1.5 * (lv - 1) * (lv - 1)); };
  P.totalXp = function (lv) { var s = 0; for (var i = 1; i < lv; i++) s += P.xpNeed(i); return s; };
  P.totalPoints = function () { return P.TALENTS.reduce(function (s, t) { return s + t.cost; }, 0); };
  P.pct = function () { var p = AK.S.prog; return p.level >= AK.cfg.MAXLV ? 100 : Math.round(p.xp / P.xpNeed(p.level) * 100); };
  P.owns = function (id) { return !!AK.S.prog.talents[id]; };
  P.talentMap = function () { var m = {}; Object.keys(AK.S.prog.talents).forEach(function (k) { if (AK.S.prog.talents[k]) m[k] = 1; }); return m; };
  P.canBuy = function (id) {
    var t = BY[id], p = AK.S.prog; if (!t) return { ok: false, why: 'none' };
    if (p.talents[id]) return { ok: false, why: 'own' };
    if (t.req && !p.talents[t.req]) return { ok: false, why: 'req' };
    if (p.tp < t.cost) return { ok: false, why: 'tp' };
    return { ok: true };
  };
  P.buy = function (id) {
    var c = P.canBuy(id); if (!c.ok) return c;
    var p = AK.S.prog; p.tp -= BY[id].cost; p.talents[id] = 1; AK.store.touch(); AK.bus.emit('talent', id); return { ok: true };
  };
  P.respec = function () {
    var p = AK.S.prog, back = 0;
    Object.keys(p.talents).forEach(function (k) { if (BY[k]) back += BY[k].cost; });
    p.talents = {}; p.tp += back; AK.store.touch(); return back;
  };
  /* adds XP; returns the new levels reached. Level 10/20/30 each add a bonus point and 5 gems. */
  P.addXP = function (n) {
    var p = AK.S.prog, levels = [], max = AK.cfg.MAXLV, gems = 0;
    if (!(n > 0) || p.level >= max) return { levels: levels, gems: 0 };
    p.xp += Math.round(n);
    while (p.level < max && p.xp >= P.xpNeed(p.level)) {
      p.xp -= P.xpNeed(p.level); p.level++; p.tp++; levels.push(p.level);
      if (p.level % 10 === 0 && !p.lvRewards[p.level]) { p.lvRewards[p.level] = 1; p.tp++; p.gems += 5; gems += 5; }
    }
    if (p.level >= max) p.xp = 0;
    AK.store.touch();
    levels.forEach(function (l) { AK.bus.emit('level', l); });
    return { levels: levels, gems: gems };
  };
})(window.AK = window.AK || {});
