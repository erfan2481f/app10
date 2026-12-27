/* Home (the hearth) and the journey setup screen. */
(function (AK) {
  'use strict';
  var ui = AK.ui, esc = AK.u.esc, t = AK.t, num = AK.i18n.num, ST = AK.story, G = AK.game;
  AK.i18n.add([
    ['home.continue', 'ادامه‌ی سفر', 'Continue the journey'], ['home.new', 'شروع سفرِ تازه', 'Start a new journey'], ['home.newq', 'سفرِ جاری رها می‌شود و پیشرفتِ آن از دست می‌رود. ادامه می‌دهی؟', 'The current journey will be abandoned and its progress lost. Continue?'],
    ['home.info', 'پرده {a} · روز {d} · شعله {f}', 'Act {a} · Day {d} · Flame {f}'],
    ['home.disp', 'پیکِ امروز', 'Today\'s Dispatch'], ['home.disp.d', 'شش گام با «آوا»؛ امروز سرنوشت برای همه یکی است.', 'Six steps as Ava; today everyone shares the same fate.'],
    ['home.disp.go', 'برو', 'Go'], ['home.disp.res', 'نتیجه', 'Result'], ['home.disp.done', 'امروز رسیدی', 'You arrived today'], ['home.disp.cont', 'ادامه', 'Continue'],
    ['home.endless', 'راهِ بی‌پایان', 'Endless Road'], ['home.endless.d', 'تا شعله‌ات نمرده ادامه بده؛ جاده با هر پیروزی سخت‌تر می‌شود.', 'Go on while your flame lives; the road hardens with every win.'], ['home.best', 'بهترین: {n}', 'Best: {n}'],
    ['home.cal', 'جایزه‌ی روزانه', 'Daily reward'], ['home.cal.claim', 'دریافت جایزه', 'Claim reward'], ['home.cal.done', 'امروز را گرفتی؛ فردا برگرد', 'Claimed today; come back tomorrow'], ['home.streak', 'استریک {n} روز', '{n}-day streak'],
    ['home.shield', 'سپر: {n}', 'Shields: {n}'], ['home.cal.broken', 'استریک شکسته شد؛ از روز اول', 'Streak broken; starting over'], ['home.day', 'روز {n}', 'Day {n}'],
    ['home.hearth', 'اجاق', 'Hearth'], ['home.hearth.d', 'اجاق در نبودت گرم ماند: {n} سکه آماده است.', 'The hearth stayed warm: {n} coins are ready.'], ['home.hearth.take', 'برداشتن', 'Collect'], ['home.hearth.none', 'کمی بعد دوباره سر بزن.', 'Check back a little later.'],
    ['ev.weekend', 'آخر هفته‌ی دوبرابر', 'Double weekend'], ['ev.weekend.d', 'سکه‌های امروز دوبرابر است.', 'Coins are doubled today.'], ['ev.yalda', 'شب یلدا', 'Yalda night'], ['ev.yalda.d', 'بلندترین شب؛ تجربه دوبرابر و کارتی ویژه.', 'The longest night; double XP and a special card.'],
    ['ev.fire', 'هفته‌ی چهارشنبه‌سوری', 'Fire Wednesday week'], ['ev.fire.d', 'آتش جشن است؛ سکه ۱٫۵ برابر و کارتی ویژه.', 'Fire is a feast; 1.5× coins and a special card.'], ['ev.nowruz', 'نوروز', 'Nowruz'], ['ev.nowruz.d', 'سال نو؛ سکه و تجربه ۱٫۵ برابر.', 'A new year; 1.5× coins and XP.'],
    ['setup.title', 'آماده‌ی سفر', 'Ready to travel'], ['setup.tv', 'مسافر', 'Traveler'], ['setup.df', 'دشواری', 'Difficulty'], ['setup.boost', 'بسته‌های پیش از سفر', 'Pre-journey packs'], ['setup.go', 'برو', 'Go'], ['setup.boost.none', 'بسته‌ای نداری؛ از بازارچه بخر.', 'You own no packs; buy some in the market.'],
    ['setup.boost.max', 'حداکثر دو بسته', 'At most two packs'], ['setup.locked', 'قفل است. بهایش {p} {c} در بازارچه.', 'Locked. It costs {p} {c} in the market.'], ['setup.ability', 'توانایی', 'Ability'], ['cur.c', 'سکه', 'coins'], ['cur.g', 'جواهر', 'gems'], ['cur.reroll', 'تاسِ دوباره', 'Reroll'],
    ['diff.0', 'آرام', 'Gentle'], ['diff.0.d', 'شعله آهسته‌تر می‌کاهد و تاس مهربان‌تر است؛ سکه ×۰٫۸', 'The flame shrinks slower and dice are kinder; coins ×0.8'], ['diff.1', 'معمولی', 'Standard'], ['diff.1.d', 'تجربه‌ی اصلی.', 'The intended experience.'],
    ['diff.2', 'سخت', 'Harsh'], ['diff.2.d', 'شعله تندتر می‌کاهد، تاسِ دوباره نداری؛ سکه ×۱٫۳', 'The flame shrinks faster and no rerolls; coins ×1.3'],
    ['new.title', 'اخگر — نسخه‌ی {v}', 'Akhgar — version {v}'],
    ['new.1', 'پنج پرده، دوازده پایان، هشت مسافرِ باز‌شدنی', 'Five acts, twelve endings, eight unlockable travelers'], ['new.2', 'پیکِ روزانه و راهِ بی‌پایان، با رقبای محلی', 'The Daily Dispatch and the Endless Road, with local rivals'],
    ['new.3', 'کارت‌های خاطره، دانشنامه، نشان‌ها و درخت استعداد', 'Memory cards, a codex, badges and a talent tree'], ['new.4', 'رویدادهای ایرانی: یلدا، چهارشنبه‌سوری، نوروز', 'Iranian events: Yalda, Fire Wednesday, Nowruz'], ['new.5', 'همه‌چیز آفلاین است؛ پیشرفتت را با کد متنی نگه می‌داری', 'Everything is offline; keep your progress as a text code']
  ]);
  var lang = function () { return AK.i18n.lang(); }, nm = function (o) { return lang() === 'en' ? o.en : o.fa; };
  var heroScene = null;
  function rewardIcon(rw) { return rw.g && !rw.c ? 'gem' : rw.rr ? 'die' : rw.box ? 'bag' : rw.sh ? 'shield' : 'coin'; }
  function rewardText(rw) { var a = []; if (rw.c) a.push(num(rw.c)); if (rw.g) a.push(num(rw.g) + '◆'); return a.join('+'); }
  function calHtml() {
    var C = AK.cal, ts = C.nowTs(), st = C.status(ts), S = AK.S, h = '';
    for (var i = 0; i < 7; i++) {
      var rw = C.REWARDS[i], got = !st.can ? i <= S.cal.idx : i < st.idx;
      h += '<div class="day' + (st.can && i === st.idx ? ' cur' : '') + (got ? ' got' : '') + '">' + ui.ic(rewardIcon(rw)) + '<b>' + esc(rewardText(rw)) + '</b><span>' + esc(t('home.day', { n: num(i + 1) })) + '</span></div>';
    }
    return '<div class="tile" style="grid-column:1/3;min-height:0"><div class="row sp"><h3>' + ui.ic('calendar') + ' ' + esc(t('home.cal')) + '</h3><span class="chip">' + esc(t('home.streak', { n: num(st.can ? st.streak : S.cal.streak) })) + '</span>' +
      '<span class="chip">' + ui.ic('shield') + esc(t('home.shield', { n: num(S.prog.shields) })) + '</span></div><div class="days">' + h + '</div>' +
      (st.can ? '<button class="btn primary block" data-act="home.claim" data-snd="claim">' + esc(t('home.cal.claim')) + '</button>' + (st.broken ? '<p class="small muted center">' + esc(t('home.cal.broken')) + '</p>' : '') : '<p class="small muted center">' + esc(t('home.cal.done')) + '</p>') + '</div>';
  }
  function stars(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆'; return s; }
  function dispatchTile() {
    var d = G.dispatchState(), body, btn;
    if (d.done) { body = '<span class="stars">' + stars(d.stars) + '</span> <b>' + num(d.score) + '</b>'; btn = '<button class="btn sm block" data-act="home.dispatch">' + esc(t('home.disp.res')) + '</button>'; }
    else { body = esc(t('home.disp.d')); btn = '<button class="btn sm primary block" data-act="home.dispatch">' + esc(G.has('dispatch') ? t('home.disp.cont') : t('home.disp.go')) + '</button>'; }
    return '<div class="tile"><h3>' + ui.ic('sun') + ' ' + esc(t('home.disp')) + '</h3><p>' + body + '</p>' + btn + '</div>';
  }
  function endlessTile() {
    var best = AK.S.stats.bestEndless;
    return '<div class="tile"><h3>' + ui.ic('skip') + ' ' + esc(t('home.endless')) + '</h3><p>' + esc(t('home.endless.d')) + (best ? '<br><b>' + esc(t('home.best', { n: num(best) })) + '</b>' : '') + '</p><button class="btn sm block" data-act="home.endless">' + esc(G.has('endless') ? t('home.disp.cont') : t('home.disp.go')) + '</button></div>';
  }
  function hearthTile() {
    var n = AK.cal.hearthPending(AK.cal.nowTs());
    return '<div class="tile" style="grid-column:1/3;min-height:0"><div class="row sp"><div class="grow"><h3>' + ui.ic('lantern') + ' ' + esc(t('home.hearth')) + '</h3><p>' + esc(n > 0 ? t('home.hearth.d', { n: num(n) }) : t('home.hearth.none')) + '</p></div>' +
      '<button class="btn sm' + (n > 0 ? ' primary' : ' off') + '" data-act="home.hearth" data-snd="coin">' + ui.ic('coin') + ' ' + esc(t('home.hearth.take')) + '</button></div></div>';
  }
  function banners() {
    return AK.cal.events(AK.cal.nowTs()).map(function (e) { return '<div class="banner">' + ui.ic(e.id === 'weekend' ? 'coin' : e.id === 'yalda' ? 'sun' : 'flame') + '<div><b>' + esc(t('ev.' + e.id)) + '</b><br><span class="muted">' + esc(t('ev.' + e.id + '.d')) + '</span></div></div>'; }).join('');
  }
  ui.register('home', {
    nav: true, tab: 'home',
    render: function () {
      var S = AK.S, has = G.has('story'), run = S.run, h = '';
      h += '<div class="title-bar"><button class="ibtn" data-act="goto" data-arg="settings" aria-label="settings">' + ui.ic('gear') + '</button><h1 class="grow center">' + esc(t('app.name')) + '</h1><div class="row" style="flex-wrap:nowrap">' + ui.curChips() + '</div></div>';
      var b = '<div class="hero"><canvas id="home-cv"></canvas><div class="tagline">' + esc(t('app.tag')) + '</div></div>' + banners();
      if (has) b += '<p class="small muted center" style="margin-bottom:6px">' + esc(t('home.info', { a: num(run.act), d: num(run.day), f: num(run.fl) })) + '</p><button class="btn primary block cta-big" data-act="home.continue" data-snd="confirm">' + esc(t('home.continue')) + '</button>';
      b += '<button class="btn block' + (has ? '' : ' primary cta-big') + '" style="margin-top:8px" data-act="home.new" data-snd="confirm">' + esc(t('home.new')) + '</button>';
      b += '<div class="grid g2" style="margin-top:12px">' + dispatchTile() + endlessTile() + calHtml() + hearthTile() + '</div>';
      return h + ui.body(b, 'home');
    },
    mount: function (el) {
      AK.quests.refresh(); AK.meta.badges();
      var cv = AK.u.$('#home-cv', el); heroScene = new AK.Scene(cv);
      heroScene.set({ bg: 'camp', fx: 'embers', who: [], party: [], you: AK.S.sel.traveler, flame: 86, flameId: AK.S.settings.flame, tn: 0.15, snap: true }); heroScene.start();
      if (AK.music && AK.music.setMood) AK.music.setMood('menu', 0.1, 90);
      if (AK.S.seen.ver !== AK.cfg.VERSION) setTimeout(function () { if (ui.current() === 'home') AK.whatsNew(true); }, 700);
    },
    unmount: function () { if (heroScene) { heroScene.stop(); heroScene = null; } }
  });
  ui.act('home.continue', function () { G.resume('story'); });
  ui.act('home.new', function () {
    if (!G.has('story')) { ui.go('setup'); return; }
    ui.confirm(t('home.newq'), { danger: true, yes: t('home.new') }).then(function (y) { if (y) { G.slot = 'story'; G.abandon(); ui.go('setup'); } });
  });
  ui.act('home.dispatch', function () { if (G.dispatchState().done) dispatchResult(); else G.startDispatch(); });
  ui.act('home.endless', function () { G.startEndless(); });
  ui.act('home.claim', function () {
    var r = AK.cal.claim(AK.cal.nowTs()); if (!r) return;
    var items = []; if (r.rw.rerolls) items.push({ ic: 'die', label: t('cur.reroll'), n: r.rw.rerolls }); if (r.rw.shields) items.push({ ic: 'shield', label: lang() === 'en' ? 'Streak shield' : 'سپرِ استریک', n: r.rw.shields });
    if (r.rw.boost) { var b = AK.economy.boost(r.rw.boost); items.push({ ic: b.ic, label: nm(b), n: 1 }); }
    ui.rewards({ title: t('home.cal'), coins: r.rw.coins, gems: r.rw.gems, items: items, note: t('home.streak', { n: num(r.st.streak) }) }).then(function () { AK.meta.badges(); ui.refresh(); });
  });
  ui.act('home.hearth', function () {
    var n = AK.cal.hearthCollect(AK.cal.nowTs()); if (n > 0) { AK.audio.sfx('coin'); ui.toast('+' + num(n) + ' ' + t('cur.coin'), { icon: 'coin', kind: 'gain' }); }
    ui.refresh();
  });
  function dispatchResult() {
    var d = G.dispatchState(), rows = AK.rivals.board('daily').slice(0, 6), h = '<p class="center"><span class="stars" style="font-size:28px">' + stars(d.stars) + '</span><br><b style="font-size:22px">' + num(d.score) + '</b></p><div class="list" style="margin-top:8px">';
    rows.forEach(function (r) { h += '<div class="item' + (r.me ? ' hot' : '') + '" style="padding:6px 10px"><b style="min-width:26px">' + num(r.rank) + '</b><div class="meta"><b>' + esc(nm(r)) + '</b></div><b>' + num(r.score) + '</b></div>'; });
    ui.modal({ title: t('home.disp.done'), html: h + '</div>' });
  }
  AK.whatsNew = function (mark) {
    var h = '<div class="list">' + [1, 2, 3, 4, 5].map(function (i) { return '<div class="item" style="padding:8px 10px"><div class="meta"><b style="font-weight:600">' + esc(t('new.' + i)) + '</b></div></div>'; }).join('') + '</div>';
    if (mark) { AK.S.seen.ver = AK.cfg.VERSION; AK.store.touch(); }
    return ui.modal({ title: t('new.title', { v: AK.cfg.VERSION }), html: h });
  };
  function tvGrid() {
    var S = AK.S;
    return '<div class="tvgrid">' + ST.travList.map(function (id) {
      var tv = ST.trav[id], own = AK.cfg.owned('travelers', id), on = S.sel.traveler === id;
      return '<button class="tv' + (on ? ' on' : '') + (own ? '' : ' lk') + '" data-act="setup.tv" data-arg="' + id + '" data-snd="' + (own ? 'tab' : 'locked') + '"><span class="sp">' + AK.sprites.img('tv:' + id) + '</span><span>' + esc(nm(tv)) + '</span>' +
        (own ? '' : '<span class="pr">' + ui.ic(tv.cur === 'g' ? 'gem' : 'coin') + num(tv.price) + '</span>') + '</button>';
    }).join('') + '</div>';
  }
  function setupBody() {
    var S = AK.S, tv = ST.trav[S.sel.traveler], h = '';
    h += '<h3>' + esc(t('setup.tv')) + '</h3>' + tvGrid();
    h += '<div class="card px-box" style="margin-top:8px"><b>' + esc(nm(tv)) + ' — ' + esc(lang() === 'en' ? tv.ren : tv.rfa) + '</b><p class="small muted">' + esc(lang() === 'en' ? tv.ben : tv.bfa) + '</p><div class="tags" style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0">' +
      AK.engine.STATS.map(function (s) { return '<span class="cchip">' + esc(t('stat.' + s)) + ' ' + num(tv.st[s]) + '</span>'; }).join('') + '</div><p class="small"><b>' + esc(t('setup.ability')) + ':</b> ' + esc(lang() === 'en' ? tv.spen : tv.spfa) + '</p></div>';
    h += '<h3 style="margin-top:12px">' + esc(t('setup.df')) + '</h3><div class="col">' + AK.cfg.DIFFS.map(function (d) { return '<button class="opt' + (S.sel.diff === d.id ? ' on' : '') + '" data-act="setup.df" data-arg="' + d.id + '" data-snd="tab"><span class="bs"><b>' + esc(t('diff.' + d.id)) + '</b><small>' + esc(t('diff.' + d.id + '.d')) + '</small></span></button>'; }).join('') + '</div>';
    var owned = AK.economy.BOOSTS.filter(function (b) { return S.own.boosts[b.id] > 0; });
    h += '<h3 style="margin-top:12px">' + esc(t('setup.boost')) + '</h3>';
    if (!owned.length) h += '<p class="small muted">' + esc(t('setup.boost.none')) + '</p>';
    else h += '<div class="col">' + owned.map(function (b) { var on = S.sel.boosts.indexOf(b.id) >= 0; return '<button class="opt' + (on ? ' on' : '') + '" data-act="setup.boost" data-arg="' + b.id + '" data-snd="tab">' + ui.ic(b.ic) + '<span class="bs"><b>' + esc(nm(b)) + ' ×' + num(S.own.boosts[b.id]) + '</b><small>' + esc(lang() === 'en' ? b.den : b.dfa) + '</small></span></button>'; }).join('') + '</div>';
    h += '<button class="btn primary block cta-big" style="margin-top:16px" data-act="setup.go" data-snd="confirm">' + esc(t('setup.go')) + '</button>';
    return h;
  }
  ui.register('setup', { nav: false, render: function () { return ui.header(t('setup.title'), { back: true }) + ui.body(setupBody(), 'setup'); } });
  ui.act('setup.tv', function (id) {
    if (AK.cfg.owned('travelers', id)) { AK.S.sel.traveler = id; AK.store.touch(); ui.refresh(); return; }
    var tv = ST.trav[id]; ui.toast(t('setup.locked', { p: num(tv.price), c: t('cur.' + tv.cur) }), { icon: 'lock', kind: 'warn', ms: 3000 });
  });
  ui.act('setup.df', function (d) { AK.S.sel.diff = +d; AK.store.touch(); ui.refresh(); });
  ui.act('setup.boost', function (id) {
    var l = AK.S.sel.boosts, i = l.indexOf(id);
    if (i >= 0) l.splice(i, 1); else if (l.length >= 2) { ui.toast(t('setup.boost.max'), { kind: 'warn' }); return; } else l.push(id);
    AK.store.touch(); ui.refresh();
  });
  ui.act('setup.go', function () { G.startRun({}); });
})(window.AK = window.AK || {});
