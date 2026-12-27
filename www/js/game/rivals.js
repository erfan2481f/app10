/* Eight named AI rivals with their own voices. Their scores are generated locally and are stable for a given day. */
(function (AK) {
  'use strict';
  var Rv = AK.rivals = {};
  function R(id, fa, en, life, daily, upfa, upen, dnfa, dnen) { return { id: id, fa: fa, en: en, life: life, daily: daily, up: [upfa, upen], down: [dnfa, dnen] }; }
  Rv.LIST = [
    R('sepehr', 'استاد سپهر', 'Master Sepehr', 1180, 860, 'حسابش را کرده‌ام: هنوز یک قدم جلوترم.', "I've done the sums: still one step ahead.", 'همه‌چیز قیمتی دارد؛ جلوه‌ی تو هم.', 'Everything has a price; so does your shine.'),
    R('mahtab', 'مهتاب', 'Mahtab', 1020, 800, 'آهسته برو؛ شب بلند است.', 'Go slowly; the night is long.', 'برو، من اینجا منتظرم.', 'Go on; I am waiting here.'),
    R('captain', 'ناخدا', 'The Captain', 900, 740, 'باد با من است، امروز.', 'The wind is with me today.', 'به ساحل می‌رسی، فقط کمی دیرتر.', 'You will reach the shore, a little late.'),
    R('bahram', 'بهرام', 'Bahram', 790, 690, 'پستم را رها نمی‌کنم.', 'I will not leave my post.', 'ایستادی؟ خوب است. ایستادن هم هنر است.', 'You held? Good. Holding is an art too.'),
    R('nasim', 'نسیم', 'Nasim', 680, 640, 'ترسم کمتر شده؛ نمره‌ام بیشتر.', 'My fear is smaller; my score bigger.', 'مراقب باش، چراغت می‌لرزد.', 'Careful, your lamp is trembling.'),
    R('simin', 'سیمین', 'Simin', 590, 590, 'یک بار هم که شده، از تو دزدیدم.', 'For once, I stole it from you.', 'این‌بار، من پشتِ توام.', 'This time I am behind you.'),
    R('hermit', 'پیرمردِ گردنه', 'The Pass Hermit', 500, 540, 'خیلی دیر فهمیدم، ولی فهمیدم.', 'I understood late, but I understood.', 'دیر نیست؛ کسی نگفته دیر است.', 'It is not late; nobody said so.'),
    R('zoghal', 'زغال', 'Zoghal', 410, 480, 'واق!', 'Woof!', 'واق… واق.', 'Woof... woof.')
  ];
  Rv.board = function (kind, ts) {
    var S = AK.S, dk = AK.cal.dayKey(ts || AK.cal.nowTs()), daily = kind === 'daily';
    var rows = Rv.LIST.map(function (r, i) {
      var g = AK.rngFor('rv:' + kind + ':' + dk + ':' + r.id), base = daily ? r.daily : r.life, jit = daily ? 0.14 : 0.1;
      return { id: r.id, fa: r.fa, en: r.en, score: Math.round(base * (1 + (g.next() * 2 - 1) * jit)), up: r.up, down: r.down };
    });
    var mine = daily ? (S.disp.key === dk && S.disp.done ? S.disp.score : 0) : S.stats.bestScore;
    rows.push({ id: 'me', fa: S.profile.name || 'تو', en: S.profile.name || 'You', score: mine, me: true });
    rows.sort(function (a, b) { return b.score - a.score || (a.me ? -1 : 1); });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    return rows;
  };
  Rv.myRank = function (kind) { var b = Rv.board(kind); for (var i = 0; i < b.length; i++) if (b[i].me) return b[i].rank; return b.length; };
})(window.AK = window.AK || {});
