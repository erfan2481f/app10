/* The ending screen (story / dispatch / endless) and the act-summary modal. */
(function (AK) {
  'use strict';
  var ui = AK.ui, esc = AK.u.esc, t = AK.t, num = AK.i18n.num, ST = AK.story;
  AK.i18n.add([
    ['end.first', 'پایانِ تازه!', 'A new ending!'], ['end.record', 'رکورد تازه', 'New record'], ['end.score', 'امتیاز', 'Score'], ['end.days', 'روز', 'Days'], ['end.alive', 'همراهانِ زنده', 'Companions alive'], ['end.flame', 'شعله', 'Flame'],
    ['end.rewards', 'جایزه‌ها', 'Rewards'], ['end.cards', 'کارت‌های تازه', 'New cards'], ['end.again', 'سفرِ تازه', 'New journey'], ['end.home', 'خانه', 'Home'], ['end.share', 'اشتراک‌گذاری', 'Share'], ['end.lvl', 'سطح {n} شدی', 'You reached level {n}'],
    ['end.disp.next', 'فردا پیکِ تازه‌ای هست.', 'A new dispatch comes tomorrow.'], ['end.road', 'پایانِ جاده', 'End of the road'], ['end.steps', 'گام‌ها', 'Steps'], ['end.fail', 'شعله مرد؛ ولی گام‌هایت ثبت شد.', 'The flame died; your steps are recorded.'],
    ['act.sum', 'پایانِ پرده {n}', 'End of act {n}'], ['act.rank', 'رتبه', 'Rank'], ['act.go', 'ادامه', 'Continue']
  ]);
  var lang = function () { return AK.i18n.lang(); }, nm = function (o) { return lang() === 'en' ? o.en : o.fa; };
  var ASHBG = { ash1: 'bazaar_fire', ash2: 'dunes', ash3: 'snow_pass', ash4: 'harbor_fog', ash5: 'tower_in' };
  AK.endBg = function (id) { return { dawn: 'dawn', fires: 'dawn', true: 'dawn', honest: 'void', lone: 'void', pyre: 'tower_top', sold: 'guild_hall', dispatch: 'camp', road: 'camp' }[id] || ASHBG[id] || 'void'; };
  function grade(sm) { if (sm.tone === 'ash') return 'D'; var s = sm.score; return s >= 900 ? 'S' : s >= 600 ? 'A' : s >= 350 ? 'B' : 'C'; }
  function stars(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆'; return s; }
  function rewardChips(rw) { return '<div class="chips">' + (rw.coins ? '<span class="chip cur">' + ui.ic('coin') + '<b>+' + num(rw.coins) + '</b></span>' : '') + (rw.gems ? '<span class="chip cur">' + ui.ic('gem') + '<b>+' + num(rw.gems) + '</b></span>' : '') + (rw.xp ? '<span class="chip cur">' + ui.ic('xp') + '<b>+' + num(rw.xp) + '</b></span>' : '') + '</div>'; }
  ui.register('ending', {
    nav: false, noHist: true,
    render: function (p) {
      var sm = p.sm, e = ST.endings[sm.ending] || { fa: '', en: '', tone: 'ash' }, art, h = '', rw = sm.rw || {};
      art = AK.Scene.snapshot({ bg: AK.endBg(sm.ending), party: sm.alive || [], you: sm.tv || 'ava', flame: Math.max(14, sm.fl || 50), tn: 0.3, flameId: AK.S.settings.flame }).toDataURL();
      h += '<div class="endsum"><img class="px art" src="' + art + '" alt="">';
      if (sm.slot === 'story') {
        h += (sm.first ? '<p class="chip" style="margin:10px auto 0;background:var(--accent);color:#2a1204">' + esc(t('end.first')) + '</p>' : '') + '<h1 style="margin:10px 0 2px;font-size:30px">' + esc(nm(e)) + '</h1><p class="muted">' + esc(t('tone.' + e.tone)) + '</p><div class="grade">' + grade(sm) + '</div>' +
          '<p><b style="font-size:26px">' + num(sm.score) + '</b> ' + (sm.record ? '<span class="chip" style="background:var(--ok);color:#06210d">' + esc(t('end.record')) + '</span>' : '') + '</p>';
        h += '<div class="chips"><span class="chip">' + esc(t('end.days')) + ' ' + num(sm.day) + '</span><span class="chip">' + ui.ic('flame') + ' ' + num(sm.fl) + '</span><span class="chip">' + ui.ic('hope') + ' ' + num(sm.hp) + '</span><span class="chip">' + ui.ic('die') + ' ' + num(sm.passes) + '/' + num(sm.checks) + '</span></div>';
        if (sm.alive && sm.alive.length) h += '<div class="row" style="justify-content:center;gap:8px;margin-top:4px">' + sm.alive.map(function (c) { return '<span class="avatar" style="width:52px;height:68px">' + AK.sprites.img(c) + '</span>'; }).join('') + '</div><p class="small muted">' + esc(t('end.alive')) + '</p>';
      } else if (sm.slot === 'dispatch') {
        h += '<h1 style="margin:10px 0 2px;font-size:28px">' + esc(t('home.disp')) + '</h1>' + (sm.done ? '<div class="grade stars">' + stars(sm.stars) + '</div>' : '<p class="muted">' + esc(t('end.fail')) + '</p>') + '<p><b style="font-size:26px">' + num(sm.score) + '</b> ' + (sm.record ? '<span class="chip" style="background:var(--ok);color:#06210d">' + esc(t('end.record')) + '</span>' : '') + '</p>';
        var rows = AK.rivals.board('daily').slice(0, 5); h += '<div class="list" style="text-align:start">' + rows.map(function (r) { return '<div class="item' + (r.me ? ' hot' : '') + '" style="padding:6px 10px"><span class="rank">' + num(r.rank) + '</span><div class="meta"><b>' + esc(nm(r)) + '</b></div><b>' + num(r.score) + '</b></div>'; }).join('') + '</div><p class="small muted">' + esc(t('end.disp.next')) + '</p>';
      } else {
        h += '<h1 style="margin:10px 0 2px;font-size:28px">' + esc(t('home.endless')) + '</h1><p class="muted">' + esc(t('end.road')) + '</p><p><b style="font-size:26px">' + num(sm.score) + '</b> ' + (sm.record ? '<span class="chip" style="background:var(--ok);color:#06210d">' + esc(t('end.record')) + '</span>' : '') + '</p>';
      }
      h += '<h3 style="margin-top:8px">' + esc(t('end.rewards')) + '</h3>' + rewardChips(rw);
      if (rw.levels && rw.levels.length) h += '<p class="chip" style="background:var(--accent);color:#2a1204">' + esc(t('end.lvl', { n: num(rw.levels[rw.levels.length - 1]) })) + '</p>';
      if (sm.fresh && sm.fresh.length) h += '<h3 style="margin-top:10px">' + esc(t('end.cards')) + '</h3><div class="thumbs">' + sm.fresh.map(function (id) { return '<img class="px" src="' + AK.lore.artURL(id) + '" alt="">'; }).join('') + '</div>';
      h += '<div class="col" style="margin-top:16px">' + (sm.slot === 'story' ? '<button class="btn block" data-act="end.share" data-snd="open">' + ui.ic('share') + ' ' + esc(t('end.share')) + '</button><button class="btn primary block" data-act="end.again" data-snd="confirm">' + esc(t('end.again')) + '</button>' : '') + '<button class="btn block" data-act="end.home" data-snd="back">' + esc(t('end.home')) + '</button></div></div>';
      return ui.body(h, 'ending');
    },
    mount: function (el, p) {
      AK.audio.sfx('ending'); AK.fx.haptic('long'); AK.fx.flash('#ffd166', 0.35, 700);
      if (AK.music && AK.music.setMood) AK.music.setMood('end', 0.2, 80);
      var sm = p.sm, e = ST.endings[sm.ending]; if (e && e.tone === 'ash') AK.audio.sfx('flameLow');
    }
  });
  ui.act('end.share', function () { var p = ui.params(); if (p && p.sm) AK.share.end(p.sm); });
  ui.act('end.again', function () { ui.go('setup', {}, { reset: true }); });
  ui.act('end.home', function () { ui.go('home', {}, { reset: true }); });
  AK.actSummary = function (n, run, g, first) {
    var score = run.fl / 2 + run.hp / 2 + 15 * AK.engine.alive(run).length, rank = score >= 85 ? 'S' : score >= 65 ? 'A' : score >= 45 ? 'B' : 'C';
    var h = '<div class="center"><div class="grade">' + rank + '</div><p class="muted">' + esc(t('act.rank')) + '</p>' + rewardChips({ coins: g.coins, gems: g.gems, xp: g.xp }) + (first ? '<p class="small muted">' + esc(lang() === 'en' ? 'First clear bonus' : 'پاداشِ اولین عبور') + '</p>' : '') + '</div>';
    AK.audio.sfx('unlock'); AK.fx.haptic('reward');
    return ui.modal({ title: t('act.sum', { n: num(n) }) + ' — ' + nm(ST.acts[n]), html: h, buttons: [{ t: t('act.go'), cls: 'primary' }] });
  };
})(window.AK = window.AK || {});
