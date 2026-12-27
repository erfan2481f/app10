const T = require('./harness');
const path = require('path');
T.load('core/util.js', 'core/rng.js', 'core/bus.js', 'core/store.js', 'core/i18n.js', 'game/config.js', 'game/story-data.js', 'game/engine.js');
const gdir = path.join(__dirname, '..', '..', 'www', 'js', 'game');
['progress', 'calendar', 'economy', 'quests', 'achievements', 'rivals'].forEach(f => require(path.join(gdir, f + '.js')));
const P = AK.progress, C = AK.cal, Ec = AK.economy, Q = AK.quests, A = AK.ach, Rv = AK.rivals;
let clock = Date.UTC(2026, 11, 7, 10, 0, 0); const realNow = Date.now; Date.now = () => clock;
const fresh = () => { localStorage.clear(); AK.store.load(); };
const day = (n, h = 10) => Date.UTC(2026, 11, 7 + n, h - 0, 0, 0);
T.test('xp curve and talent math match the design document', () => {
  T.eq(P.xpNeed(1), 60); T.eq(P.xpNeed(10), 407); T.ok(Math.abs(P.totalXp(30) - 23400) < 600, 'to level 30 ≈ 23.4k: ' + P.totalXp(30));
  T.eq(P.totalPoints(), 22); T.eq(P.TALENTS.length, 12);
  fresh(); let r = P.addXP(60); T.eq(AK.S.prog.level, 2); T.eq(AK.S.prog.tp, 1); T.eq(r.levels, [2]);
  r = P.addXP(1e6); T.eq(AK.S.prog.level, 30); T.eq(AK.S.prog.xp, 0); T.eq(AK.S.prog.tp, 29 + 3, 'one per level + bonuses at 10/20/30'); T.eq(AK.S.prog.gems, 15);
  T.eq(P.addXP(500).levels, [], 'cap');
});
T.test('talents: requirements, cost, respec', () => {
  fresh(); AK.S.prog.tp = 3; T.eq(P.canBuy('f2').why, 'req'); T.ok(P.buy('f1').ok); T.ok(P.buy('f2').ok); T.eq(P.canBuy('f3').why, 'tp'); T.eq(AK.S.prog.tp, 1);
  T.eq(P.respec(), 2); T.eq(AK.S.prog.tp, 3); T.eq(Object.keys(P.talentMap()).length, 0);
});
T.test('calendar keys, weeks start Saturday, clock rollback never loses days', () => {
  fresh(); T.eq(C.dayKey(day(0)), '2026-12-07'); const wk = C.weekKey(Date.UTC(2026, 11, 12, 12)), wk2 = C.weekKey(Date.UTC(2026, 11, 18, 12)), wk3 = C.weekKey(Date.UTC(2026, 11, 19, 12));
  T.eq(wk, wk2, 'Sat..Fri same week'); T.ok(wk3 !== wk2, 'next Saturday starts a new week');
  clock = day(5); const a = C.nowTs(); clock = day(1); const b = C.nowTs(); T.ok(b >= a, 'guard holds the clock'); clock = day(0);
});
T.test('iranian calendar events: weekend, Yalda, fire week, Nowruz', () => {
  const ev = ts => C.events(ts).map(e => e.id);
  T.ok(ev(Date.UTC(2026, 11, 10, 12)).includes('weekend'), 'Thursday'); T.ok(ev(Date.UTC(2026, 11, 11, 12)).includes('weekend'), 'Friday'); T.ok(!ev(Date.UTC(2026, 11, 9, 12)).includes('weekend'), 'Wednesday');
  const p = C.persian(Date.UTC(2026, 11, 21, 12)); T.eq([p.m, p.d], [9, 30], 'Yalda = 30 Azar = 21 Dec 2026'); T.ok(ev(Date.UTC(2026, 11, 21, 12)).includes('yalda'));
  T.ok(ev(Date.UTC(2027, 2, 16, 12)).includes('fire'), 'esfand 25'); T.ok(ev(Date.UTC(2027, 2, 22, 12)).includes('nowruz'), 'farvardin 2');
  T.near(C.mult(Date.UTC(2026, 11, 21, 12)).xp, 2, 1e-9);
});
T.test('daily reward: 7-day cycle, streak, shield saves one missed day, break resets', () => {
  fresh(); const S = AK.S; const out = [];
  for (let d = 0; d < 7; d++) { clock = day(d); const r = C.claim(C.nowTs()); out.push(r.st.idx); T.ok(r.st.streak === d + 1); }
  T.eq(out, [0, 1, 2, 3, 4, 5, 6]); T.eq(S.stats.maxStreak, 7); T.eq(S.prog.shields, 1, 'day 7 gives a shield'); T.ok(S.prog.gems >= 2 + 5);
  clock = day(7); T.eq(C.status(C.nowTs()).idx, 0, 'cycle wraps'); T.ok(C.claim(C.nowTs())); T.eq(C.claim(C.nowTs()), null, 'once per day');
  clock = day(9); let st = C.status(C.nowTs()); T.ok(st.can && st.shield === 1 && st.streak === 9, 'shield covers a missed day'); C.claim(C.nowTs()); T.eq(S.prog.shields, 0);
  clock = day(13); st = C.status(C.nowTs()); T.ok(st.broken && st.streak === 1, 'no shield: streak resets');
  clock = day(0);
});
T.test('hearth: 5 coins an hour, capped at 8 hours', () => {
  fresh(); clock = day(0); C.hearthTouch(clock); T.eq(C.hearthPending(clock + 2 * 3600e3), 10); T.eq(C.hearthPending(clock + 40 * 3600e3), 40);
  T.eq(C.hearthCollect(clock + 40 * 3600e3), 40); T.eq(AK.S.prog.coins, 40); T.eq(C.hearthPending(clock + 40 * 3600e3), 0);
});
T.test('shop: ownership, funds, daily deals are stable and fair', () => {
  fresh(); const S = AK.S; S.prog.coins = 1000; S.prog.gems = 30;
  T.eq(Ec.buy('flame', 'spirit').ok, true); T.eq(Ec.buy('flame', 'spirit').err, 'owned'); T.eq(S.prog.coins, 880); T.ok(Ec.equip('flame', 'spirit') && S.settings.flame === 'spirit');
  T.eq(Ec.buy('flame', 'crimson').ok, true); T.eq(S.prog.gems, 15); T.eq(Ec.buy('traveler', 'houman').ok, true);
  S.prog.coins = 5; T.eq(Ec.buy('boost', 'oil').err, 'funds'); T.eq(Ec.equip('theme', 'ice'), false, 'cannot equip unowned');
  const d1 = Ec.deals('2026-12-07'), d2 = Ec.deals('2026-12-07'); T.eq(d1, d2); T.eq(d1.length, 3);
  d1.forEach(d => { T.ok(!Ec.owned(d.kind, d.id), 'deals skip owned'); T.ok(d.off >= 25 && d.off <= 40); T.ok(d.price < d.base); });
  S.prog.coins = 5000; S.prog.gems = 500; const deal = d1[0]; T.ok(Ec.buy(deal.kind, deal.id, deal).ok); T.eq(Ec.buy(deal.kind, deal.id, deal).err, 'owned');
  T.ok(Ec.deals('2026-12-07').some(d => d.key === deal.key), 'a bought deal stays on the list');
  S.prog.gems = 20; S.prog.shields = 0; T.ok(Ec.buyShield().ok); T.ok(Ec.buyShield().ok); T.eq(Ec.buyShield().err, 'max');
});
T.test('PRO flag unlocks everything without touching the save', () => {
  fresh(); T.eq(Ec.owned('theme', 'ice'), false); AK.cfg.PRO = true; T.eq(Ec.owned('theme', 'ice'), true); T.ok(Ec.equip('theme', 'ice')); AK.cfg.PRO = false;
});
T.test('quests: 3 daily + 3 weekly, deterministic per date, claim + bonus rules', () => {
  fresh(); clock = day(0); Q.refresh(C.nowTs()); const S = AK.S; T.eq(S.quests.daily.length, 3); T.eq(S.quests.weekly.length, 3);
  T.eq(S.quests.daily.map(q => q.tier), [1, 2, 3]); const ids = S.quests.daily.map(q => q.k);
  fresh(); Q.refresh(C.nowTs()); T.eq(AK.S.quests.daily.map(q => q.k), ids, 'same day same quests');
  const q0 = AK.S.quests.daily[0]; Q.note(q0.k, 999); T.ok(q0.prog >= q0.goal); const g = Q.claim('d', 0); T.ok(g.coins > 0); T.eq(Q.claim('d', 0), null);
  AK.S.quests.daily.slice(1).forEach((q, i) => { Q.note(q.k, 999); Q.claim('d', i + 1); }); T.ok(Q.bonusReady('d')); const b = Q.claimBonus('d'); T.eq(b.gems, 1); T.eq(Q.claimBonus('d'), null);
  clock = day(1); T.ok(Q.refresh(C.nowTs()), 'new day regenerates'); T.eq(AK.S.quests.daily.every(q => !q.claimed), true); clock = day(0);
});
T.test('badges: 12 x 3 tiers, gems 2/5/10 once each', () => {
  fresh(); const S = AK.S; T.eq(A.count(), 36); T.eq(A.check().length, 0, 'a brand new save earns no badges'); S.stats.scenes = 60; S.stats.passes = 70; let n = A.check(); T.eq(n.length, 3, 'reader 1, steady 2'); T.eq(S.prog.gems, 2 + 2 + 5);
  T.eq(A.check().length, 0, 'not twice'); S.stats.scenes = 5000; n = A.check(); T.eq(n.length, 2); T.eq(S.prog.gems, 9 + 5 + 10); T.eq(A.tier(A.DEFS[0]), 3);
});
T.test('rivals: stable per day, player ranked, scores plausible', () => {
  fresh(); clock = day(0); const b1 = Rv.board('life', clock), b2 = Rv.board('life', clock); T.eq(b1, b2); T.eq(b1.length, 9); T.ok(b1.every((x, i) => i === 0 || b1[i - 1].score >= x.score), 'sorted');
  const d = Rv.board('daily', clock); T.ok(d.filter(x => !x.me).every(x => x.score > 300 && x.score < 1100), 'daily scores in the dispatch range');
  AK.S.stats.bestScore = 99999; T.eq(Rv.myRank('life'), 1);
});
T.test('economy simulation: 30 days for ghost, casual (4 days a week) and active players', () => {
  const plays = { ghost: d => d % 3 === 0, casual: d => [0, 1, 3, 5].includes(d % 7), active: () => true };
  const sim = (kind) => {
    fresh(); const S = AK.S; let firstBuy = null, neg = false;
    for (let d = 0; d < 30; d++) {
      clock = day(d); const ts = C.nowTs(); Q.refresh(ts);
      if (!plays[kind](d)) continue;
      C.claim(ts);
      S.quests.daily.forEach((q, i) => { if (kind === 'active' || q.tier === 1 || (kind === 'casual' && q.tier === 2 && d % 2)) { Q.note(q.k, 999); Q.claim('d', i); } });
      if (Q.bonusReady('d')) Q.claimBonus('d');
      if (d % 7 === 6) S.quests.weekly.forEach((q, i) => { if (kind === 'active') { Q.note(q.k, 999); Q.claim('w', i); } });
      if (kind === 'active' && Q.bonusReady('w')) Q.claimBonus('w');
      if (kind !== 'ghost') { Ec.grant(Ec.rewards.dispatch(kind === 'active' ? 2 : 1)); Ec.grant(Ec.rewards.chapter(1)); if (kind === 'active') Ec.grant(Ec.rewards.chapter(1)); }
      if (kind === 'active' && d % 2 === 0) { Ec.grant(Ec.rewards.act(1, d < 10, 1)); Ec.grant(Ec.rewards.ending({ ending: d % 12 < 5 ? 'dawn' : 'lone', first: d < 12, df: 1 })); }
      C.hearthTouch(ts); S.hearth.last = ts - 6 * 3600e3; C.hearthCollect(ts);
      if (kind !== 'ghost' && d % 2 === 0) Ec.spend('c', 60);
      if (S.prog.coins < 0 || S.prog.gems < 0) neg = true;
      const cheap = Ec.cosmetics().filter(x => !Ec.owned(x[0], x[1])).map(x => Ec.entry(x[0], x[1])).filter(e => e.cur === 'c').sort((a, b) => a.price - b.price);
      while (cheap.length && S.prog.coins >= cheap[0].price) { const e = cheap.shift(); Ec.buy(e.kind, e.id); if (firstBuy == null) firstBuy = d + 1; }
    }
    const cosm = Ec.cosmetics().filter(x => Ec.owned(x[0], x[1]) && Ec.entry(x[0], x[1]).cur === 'c').length;
    return { firstBuy, cosm, coins: S.prog.coins, gems: S.prog.gems, level: S.prog.level, neg };
  };
  const g = sim('ghost'), c = sim('casual'), a = sim('active'), total = Ec.cosmetics().filter(x => Ec.entry(x[0], x[1]).cur === 'c').length;
  console.log('       30d ghost :', JSON.stringify(g)); console.log('       30d casual:', JSON.stringify(c)); console.log('       30d active:', JSON.stringify(a), 'of', total, 'coin cosmetics');
  T.ok(!g.neg && !c.neg && !a.neg, 'never negative'); T.ok(c.firstBuy <= 3, 'first purchase by day 3 for casual: ' + c.firstBuy); T.ok(g.firstBuy && g.firstBuy <= 8, 'ghost buys something within a week: ' + g.firstBuy);
  T.ok(a.cosm > c.cosm && c.cosm > g.cosm, 'more play, more owned'); T.ok(c.cosm < total, 'casual keeps goals after 30 days: ' + c.cosm + '/' + total); T.ok(a.gems < 160, 'gems never overflow: ' + a.gems);
});
T.run('meta + economy').then(f => { Date.now = realNow; process.exit(f ? 1 : 0); });
