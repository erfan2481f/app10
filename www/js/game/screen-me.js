/* Quests, profile ("me") with rivals, and the talent tree. */
(function (AK) {
  'use strict';
  var ui = AK.ui, esc = AK.u.esc, t = AK.t, num = AK.i18n.num, Q = AK.quests, P = AK.progress, board = 'life';
  AK.i18n.add([
    ['q.title', 'ماموریت‌ها', 'Quests'], ['q.daily', 'امروز', 'Today'], ['q.weekly', 'این هفته', 'This week'], ['q.claim', 'دریافت', 'Claim'], ['q.done', 'گرفته شد', 'Claimed'], ['q.bonus', 'جایزه‌ی همه‌ی ماموریت‌ها', 'All-quests bonus'],
    ['q.reset', 'ماموریت‌ها هر روز و هر شنبه تازه می‌شوند', 'Quests refresh daily and every Saturday'], ['q.got', '+{c} سکه · +{x} تجربه', '+{c} coins · +{x} XP'],
    ['me.title', 'من', 'Me'], ['me.level', 'سطح {n}', 'Level {n}'], ['me.xp', '{a} / {b} تجربه', '{a} / {b} XP'], ['me.maxlv', 'بالاترین سطح', 'Max level'], ['me.name', 'اسم تو', 'Your name'],
    ['me.namep', 'اسم (تا ۱۶ حرف)', 'Name (up to 16 letters)'], ['me.save', 'ذخیره', 'Save'], ['me.talents', 'درخت استعداد', 'Talent tree'], ['me.tp', 'امتیاز: {n}', 'Points: {n}'], ['me.stats', 'آمار', 'Stats'],
    ['me.board', 'رتبه‌بندی', 'Leaderboard'], ['me.life', 'بهترین سفر', 'Best journey'], ['me.daily', 'پیکِ امروز', 'Today\'s dispatch'], ['me.share', 'اشتراک پروفایل', 'Share profile'], ['me.settings', 'تنظیمات', 'Settings'],
    ['st.runs', 'سفرها', 'Journeys'], ['st.endings', 'پایان‌ها', 'Endings'], ['st.cards', 'کارت‌ها', 'Cards'], ['st.days', 'روزهای سفر', 'Days travelled'], ['st.scenes', 'صحنه‌ها', 'Scenes'], ['st.passes', 'چک‌های موفق', 'Checks passed'],
    ['st.crits', 'بحرانی‌ها', 'Criticals'], ['st.best', 'بهترین امتیاز', 'Best score'], ['st.disp', 'پیک‌ها', 'Dispatches'], ['st.bestd', 'بهترین پیک', 'Best dispatch'], ['st.endless', 'رکورد راهِ بی‌پایان', 'Endless record'], ['st.streak', 'بلندترین استریک', 'Longest streak'],
    ['tal.title', 'درخت استعداد', 'Talent tree'], ['tal.flame', 'شعله', 'Flame'], ['tal.bond', 'یاران', 'Bond'], ['tal.road', 'راه', 'Road'], ['tal.cost', '{n} امتیاز', '{n} pt'], ['tal.have', 'داری', 'Owned'],
    ['tal.req', 'نیازمند استعدادِ قبلی', 'Needs the previous talent'], ['tal.tp', 'امتیازِ کافی نداری', 'Not enough points'], ['tal.bought', 'استعداد گرفته شد', 'Talent gained'], ['tal.respec', 'بازنشانی استعدادها', 'Reset talents'],
    ['tal.respecq', 'همه‌ی استعدادها بازنشانی و امتیازها برگردانده می‌شود. ادامه؟', 'All talents are reset and the points returned. Continue?'], ['tal.points', 'امتیازهای باقی‌مانده: {n}', 'Points left: {n}']
  ]);
  var lang = function () { return AK.i18n.lang(); }, nm = function (o) { return lang() === 'en' ? o.en : o.fa; };
  function qrow(scope, q, i) {
    var done = q.prog >= q.goal, rw = Q.reward(q), pct = Math.round(q.prog / q.goal * 100);
    return '<div class="qrow' + (done ? ' done' : '') + '"><div class="top"><b>' + esc(Q.text(q, lang())) + '</b>' +
      (q.claimed ? '<span class="chip">' + esc(t('q.done')) + '</span>' : done ? '<button class="btn sm primary" data-act="quests.claim" data-arg="' + scope + ':' + i + '" data-snd="claim">' + esc(t('q.claim')) + '</button>' : '<span class="muted small">' + num(q.prog) + ' / ' + num(q.goal) + '</span>') + '</div>' +
      ui.bar('xp', pct) + '<div class="rwchips" style="margin-top:6px"><span class="chip">' + ui.ic('coin') + num(rw.c) + '</span><span class="chip">' + ui.ic('xp') + num(rw.xp) + '</span></div></div>';
  }
  function bonusRow(scope) {
    var ready = Q.bonusReady(scope), taken = scope === 'w' ? AK.S.quests.bonusW : AK.S.quests.bonusD, rw = scope === 'w' ? ui.ic('gem') + '3 ' + ui.ic('shield') + '1' : ui.ic('coin') + '20 ' + ui.ic('gem') + '1';
    return '<div class="qrow' + (ready ? ' done' : '') + '" style="opacity:' + (ready || taken ? 1 : 0.7) + '"><div class="top"><b>' + ui.ic('trophy') + ' ' + esc(t('q.bonus')) + '</b>' + (taken ? '<span class="chip">' + esc(t('q.done')) + '</span>' : ready ? '<button class="btn sm primary" data-act="quests.bonus" data-arg="' + scope + '" data-snd="claim">' + esc(t('q.claim')) + '</button>' : '') + '</div><div class="rwchips"><span class="chip">' + rw + '</span></div></div>';
  }
  ui.register('quests', {
    nav: true, tab: 'quests',
    render: function () {
      Q.refresh(); var S = AK.S, h = '<h3>' + ui.ic('scroll') + ' ' + esc(t('q.daily')) + '</h3>';
      S.quests.daily.forEach(function (q, i) { h += qrow('d', q, i); }); h += bonusRow('d');
      h += '<h3 style="margin-top:14px">' + ui.ic('calendar') + ' ' + esc(t('q.weekly')) + '</h3>';
      S.quests.weekly.forEach(function (q, i) { h += qrow('w', q, i); }); h += bonusRow('w') + '<p class="small muted center" style="margin-top:10px">' + esc(t('q.reset')) + '</p>';
      return ui.header(t('q.title'), {}) + ui.body(h, 'quests');
    }
  });
  ui.act('quests.claim', function (a) {
    var p = a.split(':'), g = Q.claim(p[0], +p[1]); if (!g) return;
    AK.audio.sfx('coin'); ui.toast(t('q.got', { c: num(g.coins), x: num(g.xp) }), { icon: 'coin', kind: 'gain' }); AK.meta.badges(); ui.refresh();
  });
  ui.act('quests.bonus', function (sc) {
    var g = Q.claimBonus(sc); if (!g) return; var items = sc === 'w' ? [{ ic: 'shield', label: lang() === 'en' ? 'Streak shield' : 'سپرِ استریک', n: 1 }] : [];
    ui.rewards({ title: t('q.bonus'), coins: g.coins, gems: g.gems, items: items }).then(function () { AK.meta.badges(); ui.refresh(); });
  });
  function statsHtml() {
    var S = AK.S, st = S.stats, rows = [['st.runs', st.runs], ['st.endings', Object.keys(st.endings).filter(function (k) { return st.endings[k] > 0; }).length], ['st.cards', Object.keys(S.cards).length], ['st.days', st.days], ['st.scenes', st.scenes],
      ['st.passes', st.passes], ['st.crits', st.crits], ['st.best', st.bestScore], ['st.disp', st.dispatches], ['st.bestd', st.bestDispatch], ['st.endless', st.bestEndless], ['st.streak', st.maxStreak]];
    return '<div class="grid g2">' + rows.map(function (r) { return '<div class="stat"><span>' + esc(t(r[0])) + '</span><b>' + num(r[1]) + '</b></div>'; }).join('') + '</div>';
  }
  function boardHtml() {
    var rows = AK.rivals.board(board), me, h = '<div class="tabs"><button class="tab' + (board === 'life' ? ' on' : '') + '" data-act="me.board" data-arg="life" data-snd="tab">' + esc(t('me.life')) + '</button><button class="tab' + (board === 'daily' ? ' on' : '') + '" data-act="me.board" data-arg="daily" data-snd="tab">' + esc(t('me.daily')) + '</button></div><div class="list">';
    rows.forEach(function (r) { if (r.me) me = r; h += '<div class="item' + (r.me ? ' hot' : '') + '" style="padding:8px 10px"><span class="rank">' + num(r.rank) + '</span><div class="meta"><b>' + esc(nm(r)) + '</b></div><b>' + num(r.score) + '</b></div>'; });
    h += '</div>'; var near = null;
    if (me) { var i = me.rank - 1; near = rows[i - 1] && !rows[i - 1].me ? { r: rows[i - 1], m: rows[i - 1].up } : rows[i + 1] ? { r: rows[i + 1], m: rows[i + 1].down } : null; }
    if (near && near.m) h += '<p class="small center" style="margin-top:8px"><b>' + esc(nm(near.r)) + ':</b> «' + esc(lang() === 'en' ? near.m[1] : near.m[0]) + '»</p>';
    return h;
  }
  ui.register('me', {
    nav: true, tab: 'me',
    render: function () {
      var S = AK.S, pr = S.prog, need = P.xpNeed(pr.level), max = pr.level >= AK.cfg.MAXLV, h = '';
      h += '<div class="card px-box"><div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:12px"><button class="avatar" data-act="goto" data-arg="hall" aria-label="avatar">' + AK.sprites.img('tv:' + S.sel.traveler) + '</button><div class="grow"><button class="btn sm ghost" style="padding:0" data-act="me.name" data-snd="open"><h2 style="margin:0">' + esc(S.profile.name || t('me.name')) + ' ✎</h2></button>' +
        '<div class="row" style="margin:4px 0"><span class="lvl">' + esc(t('me.level', { n: num(pr.level) })) + '</span><span class="chip">' + ui.ic('xp') + esc(max ? t('me.maxlv') : t('me.xp', { a: num(pr.xp), b: num(need) })) + '</span></div><div class="xpbar">' + ui.bar('xp', P.pct()) + '</div></div></div>' +
        '<div class="row" style="margin-top:10px"><button class="btn sm primary" data-act="goto" data-arg="talents">' + ui.ic('xp') + ' ' + esc(t('me.talents')) + ' · ' + esc(t('me.tp', { n: num(pr.tp) })) + '</button><button class="btn sm" data-act="goto" data-arg="settings">' + ui.ic('gear') + ' ' + esc(t('me.settings')) + '</button><button class="btn sm" data-act="me.share" data-snd="open">' + ui.ic('share') + ' ' + esc(t('me.share')) + '</button></div></div>';
      h += '<h3 style="margin-top:14px">' + esc(t('me.stats')) + '</h3>' + statsHtml() + '<h3 style="margin-top:14px">' + esc(t('me.board')) + '</h3>' + boardHtml();
      return ui.header(t('me.title'), {}) + ui.body(h, 'me');
    }
  });
  ui.act('me.board', function (k) { board = k; ui.refresh(); });
  ui.act('me.name', function () {
    ui.modal({ title: t('me.name'), html: '<input class="field" id="name-in" maxlength="16" placeholder="' + esc(t('me.namep')) + '" value="' + esc(AK.S.profile.name) + '">', dismissVal: false, buttons: [{ t: t('cancel'), snd: 'back', v: false }, { t: t('me.save'), cls: 'primary', v: true }] }).then(function (v) {
      if (!v) return; var el = document.getElementById('name-in'); AK.S.profile.name = (el ? el.value : '').trim().slice(0, 16); AK.store.touch(); ui.refresh();
    });
  });
  ui.act('me.share', function () { if (AK.share) AK.share.profile(); });
  function talentHtml() {
    var pr = AK.S.prog, h = '<div class="row sp"><span class="chip cur">' + ui.ic('xp') + '<b>' + esc(t('tal.points', { n: num(pr.tp) })) + '</b></span><button class="btn sm ghost" data-act="talent.respec" data-snd="back">' + esc(t('tal.respec')) + '</button></div>';
    P.BRANCHES.forEach(function (br) {
      h += '<div class="brtitle">' + ui.ic(br === 'flame' ? 'flame' : br === 'bond' ? 'hope' : 'bag') + '<h3 style="margin:0">' + esc(t('tal.' + br)) + '</h3></div>';
      P.TALENTS.filter(function (x) { return x.br === br; }).forEach(function (x) {
        var own = P.owns(x.id), c = P.canBuy(x.id), cls = own ? 'own' : c.ok ? 'can' : 'no';
        h += '<button class="node ' + cls + '" data-act="talent.buy" data-arg="' + x.id + '" data-snd="' + (own ? 'tap2' : c.ok ? 'unlock' : 'locked') + '"><div class="meta"><b>' + esc(nm(x)) + '</b><small>' + esc(lang() === 'en' ? x.den : x.dfa) + '</small></div>' + (own ? '<span class="chip">' + ui.ic('check') + esc(t('tal.have')) + '</span>' : '<span class="chip">' + esc(t('tal.cost', { n: num(x.cost) })) + '</span>') + '</button>';
      });
    });
    return h;
  }
  ui.register('talents', { nav: false, render: function () { return ui.header(t('tal.title'), { back: true, noCur: true }) + ui.body(talentHtml(), 'talents'); } });
  ui.act('talent.buy', function (id) {
    if (P.owns(id)) return; var r = P.buy(id);
    if (r.ok) { AK.audio.sfx('unlock'); AK.fx.haptic('reward'); ui.toast(t('tal.bought'), { icon: 'xp', kind: 'gain' }); AK.meta.badges(); }
    else { AK.audio.sfx('error'); ui.toast(r.why === 'req' ? t('tal.req') : t('tal.tp'), { icon: 'lock', kind: 'warn' }); }
    ui.refresh();
  });
  ui.act('talent.respec', function () {
    ui.confirm(t('tal.respecq'), { yes: t('tal.respec') }).then(function (y) { if (y) { P.respec(); AK.meta.badges(); ui.refresh(); } });
  });
})(window.AK = window.AK || {});
