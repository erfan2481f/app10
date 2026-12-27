/* The market (بازارچه): seeded daily deals, travelers, flames, themes, pre-journey packs. Gems are earned in-game only; nothing here is sold for money. */
(function (AK) {
  'use strict';
  var ui = AK.ui, esc = AK.u.esc, t = AK.t, num = AK.i18n.num, ST = AK.story, Ec = AK.economy, tab = 'deals';
  AK.i18n.add([
    ['mk.title', 'بازارچه', 'Market'], ['mk.deals', 'امروز', 'Today'], ['mk.travelers', 'مسافران', 'Travelers'], ['mk.flames', 'شعله‌ها', 'Flames'], ['mk.themes', 'تم‌ها', 'Themes'], ['mk.boosts', 'بسته‌ها', 'Packs'],
    ['mk.equip', 'انتخاب', 'Equip'], ['mk.equipped', 'انتخاب‌شده', 'Equipped'], ['mk.owned', 'داری', 'Owned'], ['mk.funds', 'موجودی کافی نیست', 'Not enough funds'], ['mk.bought', 'خریده شد: {name}', 'Bought: {name}'],
    ['mk.left', 'پیشنهادها تا نیمه‌شب می‌مانند', 'Deals last until midnight'], ['mk.gems', 'جواهر فقط با بازی‌کردن به‌دست می‌آید؛ هیچ‌چیز با پول واقعی فروخته نمی‌شود.', 'Gems are earned only by playing; nothing is sold for real money.'],
    ['mk.shield', 'سپرِ استریک', 'Streak shield'], ['mk.shield.d', 'یک روزِ غیبت را می‌پوشاند (حداکثر ۲). داری: {n}', 'Covers one missed day (max 2). You have: {n}'], ['mk.reroll', 'تاسِ دوباره', 'Reroll token'],
    ['mk.reroll.d', 'برای سفرِ بعدی (حداکثر ۹). داری: {n}', 'For your next journey (max 9). You have: {n}'], ['mk.sold', 'خریداری‌شده', 'Purchased'], ['mk.max', 'سقف', 'Max']
  ]);
  var lang = function () { return AK.i18n.lang(); }, nm = function (o) { return lang() === 'en' ? o.en : o.fa; };
  function curIc(c) { return ui.ic(c === 'g' ? 'gem' : 'coin'); }
  function preview(kind, id) {
    if (kind === 'traveler') return '<div class="prev"><span class="tvimg">' + AK.sprites.img('tv:' + id) + '</span></div>';
    if (kind === 'flame') return '<div class="prev"><img class="px" src="' + AK.pixel.flameIconURL(id) + '" alt=""></div>';
    if (kind === 'theme') { var th = AK.cfg.byId(AK.cfg.THEMES, id); return '<div class="prev"><i style="background:linear-gradient(135deg,' + th.pv[0] + ' 50%,' + th.pv[1] + ' 50%)"></i></div>'; }
    var b = Ec.boost(id); return '<div class="prev">' + ui.ic(b.ic) + '</div>';
  }
  function equipped(kind, id) { var S = AK.S; return kind === 'flame' ? S.settings.flame === id : kind === 'theme' ? S.settings.theme === id : kind === 'traveler' ? S.sel.traveler === id : false; }
  function desc(kind, id) {
    if (kind === 'traveler') { var tv = ST.trav[id]; return (lang() === 'en' ? tv.ren : tv.rfa) + ' · ' + (lang() === 'en' ? tv.spen : tv.spfa); }
    if (kind === 'boost') { var b = Ec.boost(id); return lang() === 'en' ? b.den : b.dfa; }
    return '';
  }
  function row(kind, id, deal, idx) {
    var e = Ec.entry(kind, id), own = kind !== 'boost' && Ec.owned(kind, id), price = deal ? deal.price : e.price, cur = e.cur, poor = !Ec.can(cur, price), boughtDeal = deal && Ec.dealBought(deal), action;
    if (kind === 'boost' && !deal) action = '<button class="pricebtn' + (poor ? ' poor' : '') + '" data-act="market.buy" data-arg="boost:' + id + '" data-snd="none">' + curIc(cur) + num(price) + '</button>';
    else if (own || boughtDeal) action = kind !== 'boost' && own ? (equipped(kind, id) ? '<span class="chip">' + esc(t('mk.equipped')) + '</span>' : '<button class="btn sm" data-act="market.equip" data-arg="' + kind + ':' + id + '" data-snd="equip">' + esc(t('mk.equip')) + '</button>') : '<span class="chip">' + esc(t('mk.sold')) + '</span>';
    else action = '<button class="pricebtn' + (poor ? ' poor' : '') + '" data-act="market.buy" data-arg="' + (deal ? 'deal:' + idx : kind + ':' + id) + '" data-snd="none">' + (deal ? '<s>' + num(deal.base) + '</s>' : '') + curIc(cur) + num(price) + '</button>';
    var cnt = kind === 'boost' && AK.S.own.boosts[id] ? ' ×' + num(AK.S.own.boosts[id]) : '';
    return '<div class="item" style="position:relative">' + (deal ? '<span class="pct">−' + num(deal.off) + (lang() === 'fa' ? '٪' : '%') + '</span>' : '') + preview(kind, id) + '<div class="meta"><b>' + esc(nm(e)) + cnt + '</b><span>' + esc(desc(kind, id)) + '</span></div>' + action + '</div>';
  }
  function body() {
    var S = AK.S, h = '', dk = AK.cal.dayKey(AK.cal.nowTs());
    if (tab === 'deals') {
      var deals = Ec.deals(dk); h += '<p class="muted small">' + esc(t('mk.left')) + '</p><div class="list" style="margin-top:8px">' + deals.map(function (d, i) { return row(d.kind, d.id, d, i); }).join('') + '</div>';
      h += '<h3 style="margin-top:14px">' + esc(t('mk.shield')) + '</h3><div class="item"><div class="prev">' + ui.ic('shield') + '</div><div class="meta"><span>' + esc(t('mk.shield.d', { n: num(S.prog.shields) })) + '</span></div><button class="pricebtn' + (S.prog.gems < 4 ? ' poor' : '') + '" data-act="market.shield" data-snd="none">' + ui.ic('gem') + '4</button></div>';
    } else if (tab === 'travelers') h += '<div class="list">' + ST.travList.map(function (id) { return row('traveler', id); }).join('') + '</div>';
    else if (tab === 'flames') h += '<div class="list">' + AK.cfg.FLAMES.map(function (f) { return row('flame', f.id); }).join('') + '</div>';
    else if (tab === 'themes') h += '<div class="list">' + AK.cfg.THEMES.map(function (f) { return row('theme', f.id); }).join('') + '</div>';
    else {
      h += '<div class="list">' + Ec.BOOSTS.map(function (b) { return row('boost', b.id); }).join('') + '</div>';
      h += '<h3 style="margin-top:14px">' + esc(t('mk.reroll')) + '</h3><div class="item"><div class="prev">' + ui.ic('die') + '</div><div class="meta"><span>' + esc(t('mk.reroll.d', { n: num(S.prog.rerolls) })) + '</span></div><button class="pricebtn' + (S.prog.coins < 40 ? ' poor' : '') + '" data-act="market.reroll" data-snd="none">' + ui.ic('coin') + '40</button></div>';
    }
    return h + '<p class="small muted center" style="margin-top:14px">' + esc(t('mk.gems')) + '</p>';
  }
  function tabs() {
    return '<div class="tabs">' + [['deals', 'mk.deals'], ['travelers', 'mk.travelers'], ['flames', 'mk.flames'], ['themes', 'mk.themes'], ['boosts', 'mk.boosts']].map(function (x) { return '<button class="tab' + (tab === x[0] ? ' on' : '') + '" data-act="market.tab" data-arg="' + x[0] + '" data-snd="tab">' + esc(t(x[1])) + '</button>'; }).join('') + '</div>';
  }
  ui.register('market', { nav: true, tab: 'market', render: function () { return ui.header(t('mk.title'), {}) + '<div class="scr-body" data-sk="market">' + tabs() + body() + '</div>'; } });
  ui.act('market.tab', function (k) { tab = k; ui.refresh(); });
  function result(r, name, kind, id) {
    if (r.ok) {
      AK.audio.sfx('buy'); AK.fx.haptic('reward'); ui.toast(t('mk.bought', { name: name }), { icon: 'bag', kind: 'gain' });
      if (kind === 'flame' || kind === 'theme') { Ec.equip(kind, id); ui.applySettings(); }
    } else { AK.audio.sfx('error'); AK.fx.haptic('warn'); ui.toast(r.err === 'funds' ? t('mk.funds') : r.err === 'max' ? t('mk.max') : t('mk.owned'), { icon: 'lock', kind: 'warn' }); }
    ui.walletSync(); ui.refresh();
  }
  ui.act('market.buy', function (a) {
    var p = a.split(':'), kind = p[0], id = p[1], deal = null;
    if (kind === 'deal') { deal = Ec.deals(AK.cal.dayKey(AK.cal.nowTs()))[+id]; kind = deal.kind; id = deal.id; }
    var e = Ec.entry(kind, id); result(Ec.buy(kind, id, deal), nm(e), kind, id);
  });
  ui.act('market.equip', function (a) { var p = a.split(':'); if (Ec.equip(p[0], p[1])) { ui.applySettings(); ui.refresh(); } });
  ui.act('market.shield', function () { result(Ec.buyShield(), t('mk.shield'), 'shield', ''); });
  ui.act('market.reroll', function () { result(Ec.buyRerolls(), t('mk.reroll'), 'reroll', ''); });
})(window.AK = window.AK || {});
