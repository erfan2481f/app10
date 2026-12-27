/* Meta layer: routes game events to XP, coins, quests, cards and badges. Keeps the screens free of bookkeeping. */
(function (AK) {
  'use strict';
  var M = AK.meta = { fresh: [], started: false }, ST = AK.story;
  AK.i18n.add([['meta.level', 'سطح {n} شدی!', 'Level {n}!'], ['meta.badge', 'نشانِ تازه: {name}', 'New badge: {name}'], ['meta.badges', '{n} نشانِ تازه در تالار', '{n} new badges in the Hall'], ['meta.card', 'کارتِ تازه: {name}', 'New card: {name}'], ['meta.codex', 'مدخلِ تازه: {name}', 'New codex entry: {name}']]);
  function ui() { return AK.ui && AK.ui.toast ? AK.ui : null; }
  function lang() { return AK.i18n.lang(); }
  function nm(o) { return lang() === 'en' ? o.en : o.fa; }
  function xp(n) { if (n > 0) AK.progress.addXP(Math.round(n * AK.economy.xpMult())); }
  M.giveCard = function (id, quiet) {
    var S = AK.S; if (!ST.cards[id] || S.cards[id]) return false;
    S.cards[id] = 1; M.fresh.push(id); AK.quests.note('cards', 1); AK.store.touch(); AK.bus.emit('card:new', id);
    if (!quiet && ui()) { ui().toast(AK.t('meta.card', { name: nm(ST.cards[id]) }), { icon: 'card', kind: 'gain' }); AK.audio.sfx('card'); }
    return true;
  };
  M.giveCodex = function (id) {
    var S = AK.S; if (!ST.codex[id] || S.codex[id]) return false;
    S.codex[id] = 1; AK.store.touch();
    if (ui()) ui().toast(AK.t('meta.codex', { name: nm(ST.codex[id]) }), { icon: 'book', kind: 'gain' });
    return true;
  };
  /* cards earned by playing at special times or by small rituals */
  M.metaCards = function () {
    var S = AK.S;
    if (S.stats.dogPets >= 10) M.giveCard('x_dog');
    AK.cal.events(AK.cal.nowTs()).forEach(function (e) { if (e.card) M.giveCard(e.card); });
  };
  M.badges = function () {
    var S = AK.S, got = AK.ach.check();
    if (ui() && got.length) {
      var one = got.length === 1;
      ui().toast(one ? AK.t('meta.badge', { name: nm(got[0].def) + ' ' + AK.i18n.digits(got[0].tier) }) : AK.t('meta.badges', { n: AK.i18n.num(got.length) }), { icon: 'trophy', kind: 'gain', ms: 2800 }); AK.audio.sfx('ach');
    }
    if (ui()) {
      AK.ui.setBadge('quests', AK.quests.claimable() > 0); AK.ui.setBadge('me', S.prog.tp > 0);
      AK.ui.setBadge('home', AK.cal.status(AK.cal.nowTs()).can);
    }
    return got;
  };
  M.actReward = function (n, run) {
    var S = AK.S, first = !S.stats.acts[n]; S.stats.acts[n] = 1; S.stats.chapters++;
    var g = AK.economy.grant(AK.economy.rewards.act(n, first, run.df)); AK.quests.note('chapters', 1); M.badges();
    return { g: g, first: first };
  };
  function onEvents(d) {
    var S = AK.S, Q = AK.quests;
    (d.ev || []).forEach(function (e) {
      switch (e.k) {
        case 'check': S.stats.checks++; if (e.ok) { S.stats.passes++; Q.note('passes', 1); xp(e.crit === 's' ? 8 : 3); } else xp(1); if (e.crit === 's') { S.stats.crits++; Q.note('crits', 1); } break;
        case 'burn': S.stats.burned++; Q.note('burned', 1); xp(2); break;
        case 'use': S.stats.used++; Q.note('used', 1); break;
        case 'day': S.stats.days += e.n; Q.note('days', e.n); break;
        case 'card': M.giveCard(e.id); break;
        case 'codex': M.giveCodex(e.id); break;
      }
    });
    M.badges(); AK.store.touch();
  }
  function onRunEnd(d) {
    var S = AK.S, sm = d.sm, run = d.run, Ec = AK.economy, rw, Q = AK.quests;
    if (d.slot === 'story') {
      var ec = 'e_' + sm.ending; if (ST.cards[ec]) M.giveCard(ec, true);
      if (/^ash/.test(sm.ending)) M.giveCodex('ash_end');
      rw = Ec.rewards.ending({ ending: sm.ending, first: sm.first, df: run.df }); Q.note('runs', 1); if (sm.ending !== 'road') Q.note('endings', 1);
    } else if (d.slot === 'dispatch') {
      rw = Ec.rewards.dispatch(sm.stars || 0); Q.note('dispatch', 1); M.giveCodex('road_daily');
    } else rw = Ec.rewards.endless(sm.steps || 0);
    sm.rw = Ec.grant(rw); sm.fresh = M.fresh.slice(); M.fresh = [];
    M.badges();
  }
  M.start = function () {
    if (M.started) return; M.started = true;
    var bus = AK.bus, now = AK.cal.nowTs();
    AK.cal.hearthTouch(now); AK.quests.refresh(now);
    bus.on('run:start', function () { M.fresh = []; M.metaCards(); });
    bus.on('scene:enter', function () { AK.quests.note('scenes', 1); xp(1); });
    bus.on('story:events', onEvents);
    bus.on('run:end', onRunEnd);
    bus.on('spent', function (amt) { AK.quests.note('spent', amt || 0); M.badges(); });
    bus.on('earned', function () { if (AK.ui && AK.ui.walletSync) AK.ui.walletSync(); });
    bus.on('level', function (lv) { if (ui()) { ui().toast(AK.t('meta.level', { n: AK.i18n.num(lv) }), { icon: 'xp', kind: 'gain', ms: 2600 }); AK.audio.sfx('levelup'); AK.fx.haptic('success'); } });
    M.badges();
  };
})(window.AK = window.AK || {});
