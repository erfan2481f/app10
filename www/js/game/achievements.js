/* 12 badges x 3 tiers; each tier pays 2 / 5 / 10 gems once. */
(function (AK) {
  'use strict';
  var A = AK.ach = {}, GEMS = [2, 5, 10];
  function D(id, fa, en, dfa, den, t, v) { return { id: id, fa: fa, en: en, dfa: dfa, den: den, t: t, v: v }; }
  A.DEFS = [
    D('reader', 'خواننده', 'Reader', 'صحنه‌های داستان را بخوان', 'Read story scenes', [50, 300, 1000], function (S) { return S.stats.scenes; }),
    D('steady', 'دستِ استوار', 'Steady Hand', 'آزمون‌ها را با موفقیت بگذران', 'Pass checks', [10, 60, 250], function (S) { return S.stats.passes; }),
    D('lucky', 'بخت‌یار', 'Lucky', 'موفقیتِ بحرانی بگیر', 'Land critical successes', [3, 15, 50], function (S) { return S.stats.crits; }),
    D('burner', 'آتش‌افروز', 'Firestarter', 'چیزها را به شعله بسپار', 'Feed things to the flame', [5, 25, 100], function (S) { return S.stats.burned; }),
    D('wanderer', 'راهی', 'Wanderer', 'روزهای سفر را بشمار', 'Count the days you travel', [30, 150, 500], function (S) { return S.stats.days; }),
    D('journeys', 'سفرکرده', 'Journeyman', 'سفرها را به پایان ببر', 'Finish journeys', [1, 5, 20], function (S) { return S.stats.runs; }),
    D('endings', 'پایان‌شناس', 'Ending Hunter', 'پایان‌های گوناگون ببین', 'See different endings', [3, 8, 12], function (S) { return Object.keys(S.stats.endings).filter(function (k) { return S.stats.endings[k] > 0 && k !== 'road' && k !== 'dispatch'; }).length; }),
    D('collector', 'کارت‌جمع‌کن', 'Collector', 'کارت‌های خاطره را جمع کن', 'Collect memory cards', [6, 18, 36], function (S) { return Object.keys(S.cards).length; }),
    D('scholar', 'دانشور', 'Scholar', 'مدخل‌های دانشنامه را کشف کن', 'Discover codex entries', [8, 16, 25], function (S) { return Object.keys(S.codex).length; }),
    D('bearers', 'حامل‌ها', 'Bearers', 'مسافران را باز کن', 'Unlock travelers', [3, 5, 8], function (S) { return Object.keys(S.own.travelers).length; }),
    D('spender', 'بازارگرد', 'Market-goer', 'سکه خرج کن', 'Spend coins', [200, 1000, 5000], function (S) { return S.stats.spent; }),
    D('streak', 'وفادار', 'Faithful', 'بلندترین استریکِ روزانه', 'Longest daily streak', [3, 7, 30], function (S) { return S.stats.maxStreak; })
  ];
  A.count = function () { return A.DEFS.length * 3; };
  A.value = function (d) { return d.v(AK.S); };
  A.tier = function (d) { return AK.S.ach[d.id] || 0; };
  A.owned = function () { return A.DEFS.reduce(function (s, d) { return s + A.tier(d); }, 0); };
  A.check = function () {
    var S = AK.S, got = [];
    A.DEFS.forEach(function (d) {
      var v = A.value(d), reached = 0, have = S.ach[d.id] || 0;
      for (var i = 0; i < 3; i++) if (v >= d.t[i]) reached = i + 1;
      for (var t = have + 1; t <= reached; t++) { S.prog.gems += GEMS[t - 1]; got.push({ id: d.id, def: d, tier: t, gems: GEMS[t - 1] }); }
      if (reached > have) S.ach[d.id] = reached;
    });
    if (got.length) { AK.store.touch(); AK.bus.emit('earned', { gems: got.reduce(function (s, g) { return s + g.gems; }, 0) }); }
    return got;
  };
})(window.AK = window.AK || {});
