/* Coins and gems (both earned in play; nothing is sold for money), the shop catalogue, seeded daily deals, reward formulas. */
(function (AK) {
  'use strict';
  var Ec = AK.economy = {}, ST = AK.story;
  Ec.BOOSTS = [
    { id: 'oil', ic: 'i_oil', price: 60, fa: 'روغنِ ذخیره', en: 'Spare Oil', dfa: 'یک شیشه روغن در کوله‌ات.', den: 'A flask of oil in your pack.' },
    { id: 'rations', ic: 'i_bread', price: 50, fa: 'توشه‌ی اضافه', en: 'Extra Rations', dfa: '۴ توشه‌ی بیشتر.', den: '4 more supplies.' },
    { id: 'calm', ic: 'hope', price: 60, fa: 'دلِ آرام', en: 'Calm Heart', dfa: '۱۵ امیدِ بیشتر.', den: '15 more hope.' },
    { id: 'map', ic: 'i_map', price: 70, fa: 'نقشه‌ی راه', en: 'Road Map', dfa: 'یک نقشه‌ی کهنه برای مسیر‌یابی.', den: 'An old map for navigation.' },
    { id: 'flint', ic: 'i_flint', price: 80, fa: 'چخماقِ آماده', en: 'Ready Flint', dfa: 'یک چخماق.', den: 'A flint.' },
    { id: 'luck', ic: 'die', price: 100, fa: 'بختِ همراه', en: 'Companion Luck', dfa: 'یک تاسِ دوباره‌ی اضافه.', den: 'One extra reroll.' }
  ];
  var PLUR = { traveler: 'travelers', flame: 'flames', theme: 'themes', boost: 'boosts' };
  Ec.boost = function (id) { return AK.cfg.byId(Ec.BOOSTS, id); };
  Ec.entry = function (kind, id) {
    var o = kind === 'traveler' ? ST.trav[id] : kind === 'flame' ? AK.cfg.byId(AK.cfg.FLAMES, id) : kind === 'theme' ? AK.cfg.byId(AK.cfg.THEMES, id) : Ec.boost(id);
    if (!o) return null;
    return { kind: kind, id: id, fa: o.fa, en: o.en, price: o.price, cur: kind === 'boost' ? 'c' : o.cur };
  };
  Ec.cosmetics = function () {
    var out = [];
    ST.travList.forEach(function (id) { if (ST.trav[id].price > 0) out.push(['traveler', id]); });
    AK.cfg.FLAMES.forEach(function (f) { if (f.price > 0) out.push(['flame', f.id]); });
    AK.cfg.THEMES.forEach(function (f) { if (f.price > 0) out.push(['theme', f.id]); });
    return out;
  };
  Ec.owned = function (kind, id) { return kind === 'boost' ? false : AK.cfg.owned(PLUR[kind], id); };
  Ec.can = function (cur, price) { var p = AK.S.prog; return cur === 'g' ? p.gems >= price : p.coins >= price; };
  Ec.spend = function (cur, amt) {
    var p = AK.S.prog; if (!Ec.can(cur, amt)) return false;
    if (cur === 'g') p.gems -= amt; else { p.coins -= amt; AK.S.stats.spent += amt; AK.bus.emit('spent', amt); }
    AK.store.touch(); return true;
  };
  Ec.coinMult = function (df) { var m = AK.cfg.diff(df == null ? 1 : df).coin * AK.cal.mult(AK.cal.nowTs()).coin; if (AK.S.prog.talents.r4) m *= 1.1; return m; };
  Ec.xpMult = function () { return AK.cal.mult(AK.cal.nowTs()).xp; };
  /* grant {coins,gems,xp}; returns what was added plus levels reached */
  Ec.grant = function (rw) {
    var p = AK.S.prog, out = { coins: Math.round(rw.coins || 0), gems: Math.round(rw.gems || 0), xp: Math.round(rw.xp || 0), levels: [] };
    p.coins += out.coins; p.gems += out.gems;
    if (out.xp) { var r = AK.progress.addXP(out.xp); out.levels = r.levels; out.gems += r.gems; }
    AK.store.touch(); AK.bus.emit('earned', out); return out;
  };
  Ec.rewards = {
    dispatch: function (stars) { return { coins: Math.round((25 + 15 * stars) * Ec.coinMult(1)), xp: Math.round((40 + 20 * stars) * Ec.xpMult()), gems: stars >= 3 ? 1 : 0 }; },
    chapter: function () { return { coins: Math.round(12 * Ec.coinMult(1)), xp: Math.round(15 * Ec.xpMult()) }; },
    act: function (a, first, df) { return { coins: Math.round((40 + 8 * a) * Ec.coinMult(df)), xp: Math.round((80 + 20 * a) * Ec.xpMult()), gems: first ? 3 : 0 }; },
    ending: function (o) {
      var e = ST.endings[o.ending] || { q: 0, cls: 0 };
      return { coins: Math.round((30 + e.q * 0.5 + e.cls * 20) * Ec.coinMult(o.df)), xp: Math.round((60 + e.q * 0.6 + e.cls * 25) * Ec.xpMult()), gems: o.first ? (e.cls >= 3 ? 8 : e.cls >= 1 ? 5 : 1) : 0 };
    },
    endless: function (steps) { return { coins: Math.round(Math.min(220, steps * 6) * Ec.coinMult(1)), xp: Math.round(Math.min(260, steps * 8) * Ec.xpMult()), gems: steps >= 25 ? 2 : steps >= 15 ? 1 : 0 }; }
  };
  /* ---- seeded daily deals: 3 items, 25-40% off, stable for the whole day ---- */
  Ec.deals = function (dayKey) {
    var r = AK.rngFor('deals:' + dayKey), pool = Ec.cosmetics().concat(Ec.BOOSTS.map(function (b) { return ['boost', b.id]; })), S = AK.S, out = [];
    r.shuffle(pool).forEach(function (x) {
      if (out.length >= 3) return;
      var e = Ec.entry(x[0], x[1]), key = dayKey + ':' + x[0] + ':' + x[1], bought = !!S.own.deals[key];
      if (x[0] !== 'boost' && Ec.owned(x[0], x[1]) && !bought) return;
      var off = 25 + r.int(0, 15), price = Math.max(1, Math.min(e.price - 1, Math.round(e.price * (100 - off) / 100)));
      out.push({ kind: x[0], id: x[1], cur: e.cur, base: e.price, price: price, off: off, key: key });
    });
    return out;
  };
  Ec.dealBought = function (d) { return !!AK.S.own.deals[d.key]; };
  Ec.buy = function (kind, id, deal) {
    var S = AK.S, e = Ec.entry(kind, id); if (!e) return { ok: false, err: 'none' };
    if (deal && Ec.dealBought(deal)) return { ok: false, err: 'owned' };
    if (kind !== 'boost' && Ec.owned(kind, id)) return { ok: false, err: 'owned' };
    var price = deal ? deal.price : e.price;
    if (!Ec.can(e.cur, price)) return { ok: false, err: 'funds' };
    Ec.spend(e.cur, price);
    if (kind === 'boost') S.own.boosts[id] = Math.min(9, (S.own.boosts[id] || 0) + 1); else S.own[PLUR[kind]][id] = 1;
    if (deal) S.own.deals[deal.key] = 1;
    AK.store.touch(); AK.bus.emit('bought', { kind: kind, id: id }); return { ok: true };
  };
  Ec.equip = function (kind, id) {
    if (!Ec.owned(kind, id)) return false;
    var S = AK.S; if (kind === 'flame') S.settings.flame = id; else if (kind === 'theme') S.settings.theme = id; else if (kind === 'traveler') S.sel.traveler = id; else return false;
    AK.store.touch(); return true;
  };
  Ec.buyShield = function () {
    var p = AK.S.prog; if (p.shields >= 2) return { ok: false, err: 'max' }; if (p.gems < 4) return { ok: false, err: 'funds' };
    p.gems -= 4; p.shields++; AK.store.touch(); return { ok: true };
  };
  Ec.buyRerolls = function () {
    var p = AK.S.prog; if (p.rerolls >= 9) return { ok: false, err: 'max' }; if (!Ec.spend('c', 40)) return { ok: false, err: 'funds' };
    p.rerolls++; AK.store.touch(); return { ok: true };
  };
})(window.AK = window.AK || {});
