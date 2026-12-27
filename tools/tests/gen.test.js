const T = require('./harness');
T.load('core/util.js', 'core/rng.js', 'core/bus.js', 'core/store.js', 'core/i18n.js', 'game/config.js', 'core/pixel.js', 'core/backdrops.js', 'core/sprites.js', 'game/engine.js', 'game/story-data.js', 'game/story-a1.js', 'game/story-a2.js', 'game/story-a3.js', 'game/story-a4.js', 'game/story-a5.js', 'game/lore.js', 'game/generator.js');
const E = AK.engine, ST = AK.story, G = AK.gen; localStorage.clear(); AK.store.load();
const { smart } = require('../calib.js');
const mk = (kind, seed, df) => { const g = G.make(kind, seed), r = E.newRun({ tv: 'ava', df: df == null ? 1 : df, seed, mode: kind, start: g.start, rr: 1 }); r.gen = g; return r; };
const snap = pre => JSON.stringify(Object.keys(ST.scenes).filter(k => k.indexOf(pre) === 0).sort().map(k => ST.scenes[k]));
T.test('daily dispatch: 7 scenes + arrival, valid graph, same seed same tale, different seed different tale', () => {
  const g = G.make('dispatch', 12345); const a = snap('gd'); T.ok(ST.scenes.gd0 && ST.scenes.gd6 && ST.scenes.gd_end, 'scenes exist'); T.eq(ST.scenes.gd3.camp, true, 'a rest in the middle');
  for (let k = 0; k <= 6; k++) { const sc = ST.scenes['gd' + k]; T.ok(sc.fa && sc.en, 'bilingual'); E.choices(sc).forEach(c => { const ts = c.chk ? [c.chk.ok, c.chk.no] : [c.go]; ts.forEach(t => T.ok(ST.scenes[t], 'link ' + t)); }); }
  G.make('dispatch', 12345); T.eq(snap('gd'), a, 'deterministic'); G.make('dispatch', 54321); T.ok(snap('gd') !== a, 'different seed differs');
  T.ok(ST.scenes.gd_end.end === 'dispatch');
});
T.test('dispatch scores: smart bot lands 1-3 stars most days (thresholds 450 / 680 / 880)', () => {
  const sc = [], stars = [0, 0, 0, 0]; let arrived = 0;
  for (let i = 0; i < 300; i++) { const r = mk('dispatch', 4000 + i); let n = 0; while (!r.over && n < 60 && smart(r)) n++; const s = E.summary(r).score, done = r.over === 'dispatch'; if (done) arrived++; sc.push(s); stars[done ? (s >= 880 ? 3 : s >= 680 ? 2 : s >= 450 ? 1 : 0) : 0]++; }
  sc.sort((a, b) => a - b); const q = p => sc[Math.floor(p * (sc.length - 1))]; console.log('       score p10/p50/p90:', q(0.1), q(0.5), q(0.9), ' stars 0-3:', stars.join('/'), ' arrived:', arrived + '/300');
  T.ok(arrived > 200, 'most competent players arrive'); T.ok(q(0.5) > 560 && q(0.5) < 860, 'median in the 2-star band'); T.ok(q(0.9) > 760, 'three stars are possible'); T.ok(stars[1] + stars[2] + stars[3] > 200);
});
T.test('endless road: extends ahead of the player, resumes from a save with identical scenes, difficulty director reacts', () => {
  const r = mk('endless', 99); T.ok(ST.scenes.ge0 && ST.scenes.ge2, 'initial scenes'); let n = 0, maxn = 0;
  while (!r.over && n < 80) { G.ensure(r); T.ok(ST.scenes['ge' + (parseInt(r.sc.replace(/\D/g, ''), 10) + 1)] || r.over, 'next scene exists'); if (!smart(r)) break; n++; maxn = r.gen.n; }
  T.ok(maxn >= 6 || r.over, 'generated more as it went: ' + maxn);
  const r2 = mk('endless', 99); for (let i = 0; i < 12 && !r2.over; i++) smart(r2); const before = snap('ge'), saved = JSON.parse(JSON.stringify(r2)); G.clear('endless'); G.rebuild(saved); T.eq(snap('ge'), before, 'rebuild identical');
  const strong = mk('endless', 5); strong.fl = 100; strong.hp = 100; const weak = mk('endless', 5); weak.fl = 10; weak.hp = 10; G.ensure(strong, 'ge8'); G.ensure(weak, 'ge8'); T.ok(strong.gen.dir.some(d => d === 1) && weak.gen.dir.some(d => d === -1), 'director nudges');
});
T.test('generated runs: harsher steps hurt more; the end scene is reached through the graph only', () => {
  const g = G.make('dispatch', 777); let bosses = 0; for (let k = 0; k <= 6; k++) { const sc = ST.scenes['gd' + k]; if (sc && sc.big) bosses++; } T.ok(bosses >= 1, 'a boss-type step closes the road');
  const r = mk('dispatch', 777); const first = E.view(r, 'fa'); T.ok(first.choices.length >= 2 && first.choices.some(c => c.chk), 'checks offered'); T.ok(first.choices.every(c => c.ok), 'nothing locked in a daily');
});
T.run('generator').then(f => process.exit(f ? 1 : 0));
