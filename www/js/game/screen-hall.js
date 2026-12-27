/* The Hall: everything you have collected. Tabs: cards, endings, bearers, codex, badges. */
(function (AK) {
  'use strict';
  var ui = AK.ui, esc = AK.u.esc, t = AK.t, num = AK.i18n.num, ST = AK.story, tab = 'cards';
  AK.i18n.add([
    ['hall.title', 'تالار', 'The Hall'], ['hall.cards', 'کارت‌ها', 'Cards'], ['hall.endings', 'پایان‌ها', 'Endings'], ['hall.bearers', 'حامل‌ها', 'Bearers'], ['hall.codex', 'دانشنامه', 'Codex'], ['hall.badges', 'نشان‌ها', 'Badges'],
    ['hall.count', '{n} از {m}', '{n} of {m}'], ['hall.hidden', 'پنهان', 'Hidden'], ['hall.act', 'پرده {n}', 'Act {n}'], ['hall.secret', 'کارتِ ویژه', 'Special card'], ['hall.seen', '{n} بار', '{n}×'],
    ['hall.unseen', 'هنوز ندیده‌ای', 'Not seen yet'], ['hall.true', 'پایانِ حقیقی؛ پنج پایانِ دیگر را ببین', 'The true ending; see the five main endings first'],
    ['hall.play', 'با او بروم', 'Travel as them'], ['hall.buy', 'در بازارچه', 'In the market'], ['hall.owned', 'داری', 'Owned'], ['hall.cycle', 'هشت چهره‌ی روی سکو؛ همه‌شان حامل بوده‌اند.', 'Eight faces on the dais; each of them was a bearer.'],
    ['tone.good', 'روشن', 'Bright'], ['tone.bitter', 'تلخ‌وشیرین', 'Bittersweet'], ['tone.dark', 'تاریک', 'Dark'], ['tone.ash', 'خاکستر', 'Ash'],
    ['badge.next', 'تا مرحله‌ی بعد: {n}', 'To next tier: {n}'], ['badge.max', 'تمام', 'Complete'], ['codex.locked', 'هنوز ناشناخته', 'Not yet known'], ['codex.where', 'در پرده‌ی {n} پیدایش می‌کنی', 'You will find it in act {n}']
  ]);
  var lang = function () { return AK.i18n.lang(); }, nm = function (o) { return lang() === 'en' ? o.en : o.fa; };
  var END_SCENE = { dawn: 'a5_dawn', fires: 'a5_fires', honest: 'a5_honest', pyre: 'a5_pyre', lone: 'a5_lone', true: 'a5_true', sold: 'a4_sell', ash1: 'a1_ash', ash2: 'a2_ash', ash3: 'a3_ash', ash4: 'a4_ash', ash5: 'a5_ash' };
  AK.hallEndScene = END_SCENE;
  function tabs() {
    return '<div class="tabs">' + [['cards', 'hall.cards'], ['endings', 'hall.endings'], ['bearers', 'hall.bearers'], ['codex', 'hall.codex'], ['badges', 'hall.badges']].map(function (x) {
      return '<button class="tab' + (tab === x[0] ? ' on' : '') + '" data-act="hall.tab" data-arg="' + x[0] + '" data-snd="tab">' + esc(t(x[1])) + '</button>';
    }).join('') + '</div>';
  }
  function cardsHtml() {
    var S = AK.S, have = ST.cardList.filter(function (id) { return S.cards[id]; }).length;
    var h = '<p class="muted small" style="margin-bottom:8px">' + esc(t('hall.count', { n: num(have), m: num(ST.cardList.length) })) + '</p><div class="grid g2">';
    ST.cardList.forEach(function (id) {
      var c = ST.cards[id], own = S.cards[id];
      h += '<button class="cardtile' + (own ? '' : ' lk') + '" data-act="hall.card" data-arg="' + id + '" data-snd="' + (own ? 'card' : 'tap2') + '">' +
        (own ? '<img class="px" src="' + AK.lore.artURL(id) + '" alt="">' : '<div class="q">?</div>') + '<b>' + esc(own ? nm(c) : (c.act ? t('hall.act', { n: num(c.act) }) : t('hall.secret'))) + '</b>' + (own ? '' : '<small>' + esc(lang() === 'en' ? c.hen : c.hfa) + '</small>') + '</button>';
    });
    return h + '</div>';
  }
  function endingsHtml() {
    var S = AK.S, h = '<div class="list">', all = ['dawn', 'fires', 'honest', 'pyre', 'lone', 'sold', 'ash1', 'ash2', 'ash3', 'ash4', 'ash5', 'true'];
    var seen = all.filter(function (id) { return S.stats.endings[id] > 0; }).length;
    h = '<p class="muted small" style="margin-bottom:8px">' + esc(t('hall.count', { n: num(seen), m: num(all.length) })) + '</p>' + h;
    all.forEach(function (id) {
      var e = ST.endings[id], n = S.stats.endings[id] || 0, hide = id === 'true' && !n;
      h += '<button class="item' + (n ? '' : ' locked') + '" style="width:100%;text-align:start" data-act="hall.ending" data-arg="' + id + '" data-snd="tap2"><div class="ico">' + ui.ic(n ? (e.tone === 'ash' ? 'skull' : e.tone === 'dark' ? 'eye' : 'sun') : 'lock') + '</div><div class="meta"><b>' + esc(n ? nm(e) : '؟؟؟') + '</b><span>' + esc(n ? t('tone.' + e.tone) + ' · ' + t('hall.seen', { n: num(n) }) : (hide ? t('hall.true') : t('hall.unseen'))) + '</span></div></button>';
    });
    return h + '</div>';
  }
  function bearersHtml() {
    var h = '<p class="muted small" style="margin-bottom:8px">' + esc(t('hall.cycle')) + '</p><div class="list">';
    ST.travList.forEach(function (id) {
      var tv = ST.trav[id], own = AK.cfg.owned('travelers', id);
      h += '<div class="item' + (own ? '' : ' locked') + '"><div class="ico" style="width:56px;flex-basis:56px;height:72px">' + AK.sprites.img('tv:' + id) + '</div><div class="meta"><b>' + esc(nm(tv)) + ' — ' + esc(lang() === 'en' ? tv.ren : tv.rfa) + '</b><span>' + esc(lang() === 'en' ? tv.ben : tv.bfa) + '</span><span class="tags">' +
        AK.engine.STATS.map(function (s) { return '<span class="cchip">' + esc(t('stat.' + s)) + ' ' + num(tv.st[s]) + '</span>'; }).join('') + '</span><span><b style="color:var(--accent2)">' + esc(lang() === 'en' ? tv.spen : tv.spfa) + '</b></span></div><div class="col">' +
        (own ? '<button class="btn sm" data-act="hall.play" data-arg="' + id + '">' + esc(t('hall.play')) + '</button>' : '<button class="btn sm" data-act="goto" data-arg="market">' + ui.ic(tv.cur === 'g' ? 'gem' : 'coin') + num(tv.price) + '</button>') + '</div></div>';
    });
    return h + '</div>';
  }
  function codexHtml() {
    var S = AK.S, have = ST.codexList.filter(function (id) { return S.codex[id]; }).length, h = '<p class="muted small" style="margin-bottom:8px">' + esc(t('hall.count', { n: num(have), m: num(ST.codexList.length) })) + '</p><div class="list">';
    ST.codexList.forEach(function (id) {
      var c = ST.codex[id], own = S.codex[id];
      h += '<div class="item' + (own ? '' : ' locked') + '"><div class="ico">' + ui.ic(own ? 'eye' : 'lock') + '</div><div class="meta"><b>' + esc(own ? nm(c) : t('codex.locked')) + '</b><span>' + esc(own ? (lang() === 'en' ? c.ten : c.tfa) : (c.act ? t('codex.where', { n: num(c.act) }) : t('hall.hidden'))) + '</span></div></div>';
    });
    return h + '</div>';
  }
  function badgesHtml() {
    var h = '<p class="muted small" style="margin-bottom:8px">' + esc(t('hall.count', { n: num(AK.ach.owned()), m: num(AK.ach.count()) })) + '</p><div class="list">';
    AK.ach.DEFS.forEach(function (d) {
      var v = AK.ach.value(d), tier = AK.ach.tier(d), nextT = d.t[tier], pips = '';
      for (var i = 0; i < 3; i++) pips += '<span class="pip' + (i < tier ? ' on' : '') + '">' + (i < tier ? '★' : '☆') + '</span>';
      var pct = nextT ? Math.min(100, Math.round(v / nextT * 100)) : 100;
      h += '<div class="item"><div class="ico">' + ui.ic('trophy') + '</div><div class="meta"><b>' + esc(nm(d)) + ' <span class="stars" style="font-size:14px">' + pips + '</span></b><span>' + esc(lang() === 'en' ? d.den : d.dfa) + ' · ' + num(Math.min(v, d.t[2])) + ' / ' + num(nextT || d.t[2]) + '</span>' + ui.bar('xp', pct) + '</div></div>';
    });
    return h + '</div>';
  }
  var BODY = { cards: cardsHtml, endings: endingsHtml, bearers: bearersHtml, codex: codexHtml, badges: badgesHtml };
  ui.register('hall', { nav: true, tab: 'hall', render: function () { return ui.header(t('hall.title'), {}) + '<div class="scr-body" data-sk="hall">' + tabs() + BODY[tab]() + '</div>'; } });
  ui.act('hall.tab', function (k) { tab = k; ui.refresh(); });
  ui.act('hall.card', function (id) {
    var c = ST.cards[id]; if (!AK.S.cards[id]) { ui.toast(lang() === 'en' ? c.hen : c.hfa, { icon: 'card', ms: 2800 }); return; }
    ui.modal({ title: nm(c), html: '<img class="px" style="width:100%;height:auto;border:3px solid var(--line)" src="' + AK.lore.artURL(id) + '" alt=""><p class="center" style="margin-top:10px;font-weight:700">' + esc(lang() === 'en' ? c.cen : c.cfa) + '</p><p class="center small muted">' + esc(c.act ? t('hall.act', { n: num(c.act) }) : t('hall.secret')) + '</p>' });
  });
  ui.act('hall.ending', function (id) {
    var e = ST.endings[id], n = AK.S.stats.endings[id] || 0; if (!n) { ui.toast(id === 'true' ? t('hall.true') : t('hall.unseen'), { icon: 'lock', kind: 'warn' }); return; }
    var sc = ST.scenes[END_SCENE[id]], tx = sc ? (lang() === 'en' ? sc.en : sc.fa).replace(/[~^]/g, '') : '';
    ui.modal({ title: nm(e), html: '<p style="white-space:pre-line;line-height:2">' + esc(tx.replace(/\{n\}/g, lang() === 'en' ? ST.trav[AK.S.sel.traveler].en : ST.trav[AK.S.sel.traveler].fa)) + '</p>' });
  });
  ui.act('hall.play', function (id) { AK.S.sel.traveler = id; AK.store.touch(); ui.go('setup'); });
  AK.bus.on('card:new', function () { if (ui.current() === 'hall') ui.refresh(); });
})(window.AK = window.AK || {});
