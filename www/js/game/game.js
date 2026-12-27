/* Run manager: three slots (story journey, daily dispatch, endless road), start / resume / abandon / finish. */
(function (AK) {
  'use strict';
  var G = AK.game = { slot: 'story' }, E = AK.engine, ST = AK.story;
  G.get = function (slot) { slot = slot || G.slot; var S = AK.S; return slot === 'story' ? S.run : slot === 'dispatch' ? S.disp.run : S.endl; };
  G.put = function (run, slot) { slot = slot || G.slot; var S = AK.S; if (slot === 'story') S.run = run; else if (slot === 'dispatch') S.disp.run = run; else S.endl = run; };
  G.clear = function (slot) { G.put(null, slot); AK.store.touch(); };
  G.has = function (slot) { return !!G.get(slot); };
  G.dispatchState = function () {
    var d = AK.S.disp, key = AK.cal.dayKey(AK.cal.nowTs());
    return d.key === key ? { key: key, done: !!d.done, score: d.score, stars: d.stars } : { key: key, done: false, score: 0, stars: 0 };
  };
  function enter() { AK.ui.go('story', {}, { reset: true }); }
  G.resume = function (slot) {
    slot = slot || 'story'; var r = G.get(slot); if (!r) return false;
    G.slot = slot;
    if (r.over) { AK.ui.go('ending', { sm: G.finish(r) }, { reset: true }); return true; }
    enter(); return true;
  };
  G.startRun = function (o) {
    o = o || {}; var S = AK.S, tv = o.tv || S.sel.traveler, df = o.df == null ? S.sel.diff : o.df;
    if (!AK.cfg.owned('travelers', tv)) tv = 'ava';
    var boosts = (o.boosts || S.sel.boosts || []).filter(function (b) { return S.own.boosts[b] > 0; }).slice(0, 2);
    boosts.forEach(function (b) { S.own.boosts[b]--; if (S.own.boosts[b] <= 0) delete S.own.boosts[b]; });
    S.sel.boosts = (S.sel.boosts || []).filter(function (b) { return S.own.boosts[b] > 0; });
    var rr = Math.min(S.prog.rerolls, 3); S.prog.rerolls -= rr;
    S.run = E.newRun({ tv: tv, df: df, tal: AK.progress.talentMap(), know: { cards: S.cards, codex: S.codex }, boosts: boosts, rr: rr, mode: 'story' });
    if (['dawn', 'fires', 'honest', 'pyre', 'lone'].every(function (e) { return S.stats.endings[e] > 0; })) S.run.flags.all_endings = 1;
    G.slot = 'story'; AK.store.touch(); AK.bus.emit('run:start', { slot: 'story', run: S.run }); enter(); return S.run;
  };
  G.startDispatch = function () {
    var S = AK.S, key = AK.cal.dayKey(AK.cal.nowTs());
    if (S.disp.key !== key) S.disp = { key: key, done: false, score: 0, stars: 0, run: null };
    if (S.disp.done) return false;
    if (!S.disp.run) {
      var seed = AK.hash('dispatch:' + key), gen = AK.gen.make('dispatch', seed);
      var run = E.newRun({ tv: 'ava', df: 1, seed: seed, mode: 'dispatch', start: gen.start, tal: {}, know: { cards: {}, codex: {} }, boosts: [], rr: 1 });
      run.gen = gen; S.disp.run = run; AK.bus.emit('run:start', { slot: 'dispatch', run: run });
    }
    G.slot = 'dispatch'; AK.store.touch(); enter(); return true;
  };
  G.startEndless = function () {
    var S = AK.S;
    if (!S.endl) {
      var seed = (Math.random() * 4294967296) >>> 0, gen = AK.gen.make('endless', seed), tv = AK.cfg.owned('travelers', S.sel.traveler) ? S.sel.traveler : 'ava';
      var run = E.newRun({ tv: tv, df: S.sel.diff, seed: seed, mode: 'endless', start: gen.start, tal: AK.progress.talentMap(), know: { cards: {}, codex: {} }, boosts: [], rr: 1 });
      run.gen = gen; S.endl = run; AK.bus.emit('run:start', { slot: 'endless', run: run });
    }
    G.slot = 'endless'; AK.store.touch(); enter(); return true;
  };
  function endlessScore(run) { return Math.round(run.score + run.stats.passes * 10 + run.turn * 25); }
  G.endlessScore = endlessScore;
  G.abandon = function () {
    var S = AK.S, run = G.get(); if (!run) return;
    if (G.slot === 'story') S.prog.rerolls = Math.min(9, S.prog.rerolls + Math.max(0, run.rr || 0));
    if (G.slot === 'endless') { var sc = endlessScore(run); if (sc > S.stats.bestEndless) S.stats.bestEndless = sc; }
    G.clear();
  };
  G.finish = function (run) {
    var S = AK.S, slot = G.slot, sm = E.summary(run); sm.slot = slot;
    if (slot === 'story') {
      S.prog.rerolls = Math.min(9, S.prog.rerolls + Math.max(0, run.rr || 0));
      sm.first = !(S.stats.endings[sm.ending] > 0); sm.record = sm.score > S.stats.bestScore;
      S.stats.endings[sm.ending] = (S.stats.endings[sm.ending] || 0) + 1; S.stats.runs++;
      if (sm.record) S.stats.bestScore = sm.score;
      S.run = null;
    } else if (slot === 'dispatch') {
      sm.done = run.over === 'dispatch'; sm.stars = sm.done ? (sm.score >= 880 ? 3 : sm.score >= 680 ? 2 : sm.score >= 450 ? 1 : 0) : 0;
      sm.record = sm.score > S.stats.bestDispatch; if (sm.record) S.stats.bestDispatch = sm.score;
      S.stats.dispatches++; S.disp.done = true; S.disp.score = sm.score; S.disp.stars = sm.stars; S.disp.run = null;
    } else {
      sm.score = endlessScore(run); sm.steps = run.turn; sm.record = sm.score > S.stats.bestEndless;
      if (sm.record) S.stats.bestEndless = sm.score; S.stats.endless++; S.endl = null;
    }
    AK.bus.emit('run:end', { run: run, sm: sm, slot: slot });
    AK.store.touch(); AK.store.flush();
    return sm;
  };
})(window.AK = window.AK || {});
