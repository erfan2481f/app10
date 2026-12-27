const T = require('./harness');
T.load('core/util.js', 'core/rng.js', 'core/bus.js', 'core/store.js', 'core/i18n.js', 'game/config.js', 'core/pixel.js', 'core/backdrops.js', 'core/sprites.js', 'game/engine.js', 'game/story-data.js', 'game/story-a1.js', 'game/story-a2.js', 'game/story-a3.js', 'game/story-a4.js', 'game/story-a5.js', 'game/lore.js');
const E = AK.engine, ST = AK.story, SC = ST.scenes;
localStorage.clear(); AK.store.load();
const scenes = Object.values(SC);
const edges = sc => { const out = []; E.choices(sc).forEach(c => { if (c.go) out.push(c.go); if (c.goIf) c.goIf.forEach(g => out.push(g[1])); if (c.chk) { out.push(c.chk.ok, c.chk.no); } }); return out; };
const fxStrings = sc => { const a = []; ['on', 'nxe'].forEach(k => sc[k] && a.push(sc[k])); E.choices(sc).forEach(c => ['e', 'eok', 'eno', 'ecrit'].forEach(k => c[k] && a.push(c[k]))); (sc.tx || []).forEach(x => 0); return a; };
const condStrings = sc => { const a = []; (sc.tx || []).forEach(x => x.r && a.push(x.r)); E.choices(sc).forEach(c => { c.r && a.push(c.r); c.goIf && c.goIf.forEach(g => a.push(g[0])); }); return a; };
const AUTO = new Set(['a1_ash', 'a2_ash', 'a3_ash', 'a4_ash', 'a5_ash', 'ash_any', 'dsp_ash']);
T.test('content size: about 140 hand-written bilingual scenes, 12 endings', () => {
  const real = scenes.filter(s => /^a\d_/.test(s.id)); T.ok(real.length >= 135, 'scenes: ' + real.length);
  real.forEach(s => { T.ok(s.fa && s.en, 'bilingual ' + s.id); T.ok(s.fa.length > 25 && s.en.length > 25, 'text length ' + s.id); });
  T.eq(ST.endList.length, 12); ST.endList.forEach(id => T.ok(ST.endings[id].fa && ST.endings[id].en));
});
T.test('every reference resolves: scenes, items, companions, backdrops, sprites, cards, codex', () => {
  scenes.forEach(sc => {
    edges(sc).concat(sc.nx ? [sc.nx] : []).concat(sc.nxIf ? sc.nxIf.map(g => g[1]) : []).forEach(t => T.ok(SC[t], sc.id + ' -> missing scene ' + t));
    T.ok(AK.backdrops.has(sc.bg), sc.id + ' bg ' + sc.bg);
    (sc.who || []).forEach(w => T.ok(AK.sprites.DEF[w], sc.id + ' sprite ' + w));
    const endish = sc.end || E.choices(sc).length; T.ok(endish, sc.id + ' is a dead end');
    fxStrings(sc).forEach(s => E.parseFx(s).forEach(o => { if (o.k === 'i') T.ok(ST.items[o.id], sc.id + ' item ' + o.id); if (o.k === 'p' || o.k === 'x' || o.k === 'r') T.ok(ST.comps[o.id], sc.id + ' comp ' + o.id); if (o.k === 'c') T.ok(ST.cards[o.id], sc.id + ' card ' + o.id); if (o.k === 'cx') T.ok(ST.codex[o.id], sc.id + ' codex ' + o.id); }));
    condStrings(sc).forEach(s => E.compile(s));
    if (sc.end) T.ok(ST.endings[sc.end], sc.id + ' ending ' + sc.end);
  });
  Object.values(ST.items).forEach(it => { T.ok(it.fa && it.en && it.dfa && it.den, 'item text ' + it.id); T.ok(AK.pixel.ICONS[it.ic], 'icon ' + it.ic); if (it.use) E.parseFx(it.use); if (it.bd) E.parseFx(it.bd); });
  T.eq(Object.keys(ST.items).length, 24); T.eq(ST.travList.length, 8); T.eq(Object.keys(ST.comps).length, 5);
});
T.test('every scene is reachable from the first scene', () => {
  const seen = new Set(['a1_open']), q = ['a1_open'];
  while (q.length) { const s = SC[q.pop()]; edges(s).concat(s.nx ? [s.nx] : []).concat(s.nxIf ? s.nxIf.map(g => g[1]) : []).forEach(t => { if (!seen.has(t)) { seen.add(t); q.push(t); } }); }
  scenes.forEach(sc => { if (!AUTO.has(sc.id) && !/^g[de]/.test(sc.id)) T.ok(seen.has(sc.id), 'unreachable: ' + sc.id); });
});
T.test('odds: always between 10% and 90%, modifiers explain themselves', () => {
  const r = E.newRun({ tv: 'ava', seed: 5 }); const o = E.odds(r, 'tongue', 7, 'fear'); T.ok(o.p >= 0.1 && o.p <= 0.9); T.ok(o.mod >= 4);
  r.fl = 50; T.ok(E.odds(r, 'hands', 99).p === 0.1, 'impossible still 10% (critical)'); T.ok(E.odds(r, 'hands', 1).p === 0.9, 'sure thing still 90%');
  const parts = E.modParts(r, 'tongue', 'fear'); T.ok(parts.some(p => p.k === 'trav'), 'traveler bonus shown'); r.hp = 5; T.ok(E.mod(r, 'tongue', 'fear') < o.mod, 'despair hurts');
});
T.test('effects: resources clamp, items stack and respect pack slots, burning feeds the flame', () => {
  const r = E.newRun({ tv: 'ava', seed: 9 }); E.apply(r, 'fl+500 hp+500 su+500'); T.eq([r.fl, r.hp, r.su], [100, 100, 20]);
  E.apply(r, 'fl-500'); T.eq(r.fl, 0); r.fl = 50; E.apply(r, 'i+oil i+oil'); T.eq(r.inv.oil, 2);
  ['coal', 'rope', 'compass', 'bread', 'water'].forEach(i => E.apply(r, 'i+' + i)); T.ok(E.itemCount(r) <= E.slots(r), 'slots respected');
  const before = r.fl; E.use(r, 'oil'); T.eq(r.fl, before + 15); const ev = E.burn(r, 'oil'); T.ok(r.fl > before); T.ok(ev.some(e => e.k === 'burn'));
  E.apply(r, 'i+portrait'); const hp = r.hp; E.burn(r, 'portrait'); T.ok(r.hp < hp && r.flags.burned_portrait, 'burning the portrait costs hope');
  E.apply(r, 'p+simin p+bahram p+nasim p+mahak'); T.eq(r.party.filter(c => c !== 'zoghal').length, 3, 'party cap is three humans'); E.apply(r, 'p+zoghal'); T.ok(r.party.includes('zoghal'), 'the dog is extra');
  E.apply(r, 'x:simin'); T.ok(r.dead.simin && !r.party.includes('simin'));
});
T.test('days drain the flame (fractional decay), starvation hurts', () => {
  const r = E.newRun({ tv: 'ava', seed: 3, df: 1 }), f0 = r.fl; E.apply(r, 'd+4'); T.ok(f0 - r.fl >= 12 && f0 - r.fl <= 17, 'about 3.6/day: ' + (f0 - r.fl)); T.eq(r.day, 5);
  r.su = 0; const h = r.hp; E.apply(r, 'd+1'); T.ok(r.hp < h, 'starving');
  const g = E.newRun({ tv: 'ava', seed: 3, df: 0 }), k = E.newRun({ tv: 'ava', seed: 3, df: 2 }); E.apply(g, 'd+8'); E.apply(k, 'd+8'); T.ok(g.fl > k.fl, 'gentle slower than harsh');
});
T.test('determinism: same seed and choices give the same journey; a saved run resumes identically', () => {
  const play = (seed, saveAt) => {
    let r = E.newRun({ tv: 'ava', seed, rr: 2 }), n = 0, snap = null; const trail = [];
    while (!r.over && n < 300) {
      if (n === saveAt) { r = JSON.parse(JSON.stringify(r)); }
      const v = E.view(r, 'fa'), open = v.choices.filter(c => c.ok); if (!open.length) break; const c = open[(n * 7 + seed) % open.length];
      E.choose(r, c.i); trail.push(r.sc + ':' + r.fl + ':' + r.rs); n++;
    }
    return trail.join('|') + '#' + r.over;
  };
  T.eq(play(123, -1), play(123, -1)); T.eq(play(123, 12), play(123, -1), 'resume equals uninterrupted'); T.ok(play(123, -1) !== play(124, -1));
});
function smart(r, opts) {
  opts = opts || {};
  for (let guard = 0; guard < 6; guard++) {
    if (r.fl < 42 && r.inv.oil) { E.use(r, 'oil'); continue; } if (r.fl < 36 && r.inv.coal) { E.use(r, 'coal'); continue; }
    if (r.su <= 2 && r.inv.bread) { E.use(r, 'bread'); continue; } if (r.su <= 2 && r.inv.water) { E.use(r, 'water'); continue; } if (r.hp < 32 && r.inv.med) { E.use(r, 'med'); continue; } if (r.hp < 30 && r.inv.honey) { E.use(r, 'honey'); continue; }
    if (r.fl < 26) { const junk = Object.keys(r.inv).filter(i => !ST.items[i].key && !['rope', 'compass', 'mirror', 'flute'].includes(i)).sort((a, b) => ST.items[b].burn - ST.items[a].burn)[0]; if (junk) { E.burn(r, junk); continue; } }
    break;
  }
  const v = E.view(r, 'fa'), open = v.choices.filter(c => c.ok); if (!open.length) return false;
  const chs = E.choices(E.cur(r)); let best = null, bv = -9; open.forEach(c => { let s = c.chk ? c.chk.p : 0.6; if (chs[c.i].go === 'a4_sell') s -= 0.6; if (chs[c.i].go === 'a5_lone') s -= 0.3; s -= c.costs.reduce((a, k) => a + (k.k === 'fl' ? 0.02 * -k.n : k.k === 'i' ? 0.15 : 0.01 * -k.n), 0); s += Math.random() * 0.06; if (s > bv) { bv = s; best = c; } });
  E.choose(r, best.i); return true;
}
const runBot = (df, seed) => { const r = E.newRun({ tv: 'ava', seed, df, rr: 2 }); let n = 0; while (!r.over && n < 500 && smart(r)) n++; return { r, n }; };
T.test('bots: 300 smart + 300 random runs never throw and always terminate', () => {
  let ends = {}; for (let i = 0; i < 300; i++) { const { r, n } = runBot(1, 1000 + i); T.ok(r.over, 'smart run ended (n=' + n + ')'); ends[r.over] = (ends[r.over] || 0) + 1; }
  for (let i = 0; i < 300; i++) { const r = E.newRun({ tv: 'ava', seed: 5000 + i }); let n = 0; while (!r.over && n < 600) { const open = E.view(r, 'fa').choices.filter(c => c.ok); E.choose(r, open[Math.floor(Math.random() * open.length)].i); n++; } T.ok(r.over, 'random run ended'); }
  console.log('       smart-bot endings:', JSON.stringify(ends));
});
T.test('balance: reach-an-ending rates by difficulty (smart bot)', () => {
  const rate = df => { let ok = 0, N = 250; for (let i = 0; i < N; i++) { const { r } = runBot(df, 9000 + i); if (r.over && !/^ash|road/.test(r.over)) ok++; } return ok / N; };
  const g = rate(0), s = rate(1), h = rate(2); console.log('       survive gentle/standard/harsh:', g.toFixed(2), s.toFixed(2), h.toFixed(2));
  T.ok(g > s && s > h, 'harder is harder'); T.ok(s > 0.4 && s < 0.8, 'standard 40-80%: ' + s); T.ok(g > 0.75, 'gentle forgiving'); T.ok(h < 0.5, 'harsh bites');
});
T.test('every one of the 12 endings is reachable (directed search with a prepared pack)', () => {
  const dist = {}; // BFS distance to each ending scene over the graph
  const target = { dawn: 'a5_dawn', fires: 'a5_fires', honest: 'a5_honest', pyre: 'a5_pyre_comp', lone: 'a5_lone', sold: 'a4_sell', true: 'a5_true', ash1: 'a1_ash', ash2: 'a2_ash', ash3: 'a3_ash', ash4: 'a4_ash', ash5: 'a5_ash' };
  const distTo = to => { const d = { [to]: 0 }, rev = {}; scenes.forEach(s => edges(s).concat(s.nx ? [s.nx] : []).concat(s.nxIf ? s.nxIf.map(g => g[1]) : []).forEach(t => (rev[t] = rev[t] || []).push(s.id))); const q = [to]; while (q.length) { const x = q.shift(); (rev[x] || []).forEach(p => { if (d[p] == null) { d[p] = d[x] + 1; q.push(p); } }); } return d; };
  Object.keys(target).forEach(end => {
    const d = distTo(target[end]); let hit = false;
    for (let t = 0; t < 4000 && !hit; t++) {
      const r = E.newRun({ tv: 'ava', seed: 777 + t, rr: 9, tal: { f4: 1, b4: 1 }, know: { cards: {}, codex: {} } }); r.flags.all_endings = 1; let n = 0;
      E.apply(r, 'fl+30 hp+30 su+10 p+simin p+nasim p+mahak r:simin+2 r:nasim+2 r:mahak+2');
      while (!r.over && n < 200) {
        if (/^ash/.test(end) === false && r.fl < 40) E.apply(r, 'fl+40'); if (r.hp < 40 && !/pyre/.test(end)) E.apply(r, 'hp+20'); if (/pyre/.test(end) && r.hp > 50) E.apply(r, 'hp-' + (r.hp - 45));
        if (/^ash/.test(end) && r.act === +end.slice(3) && r.fl > 3) r.fl = 3;
        const v = E.view(r, 'fa'), open = v.choices.filter(c => c.ok); if (!open.length) break;
        const sc = E.cur(r), ch = E.choices(sc); let pick = null, bd = 1e9;
        const wander = Math.random() < 0.15;
        open.forEach(c => { const cc = ch[c.i], ts = cc.chk ? [cc.chk.ok, cc.chk.no] : cc.goIf ? cc.goIf.map(g => g[1]).concat([cc.go]) : [cc.go]; const m = Math.min.apply(null, ts.map(x => d[x] == null ? 999 : d[x])) + Math.random() * 0.4; if (wander ? Math.random() < 0.4 || !pick : m < bd) { bd = m; pick = c; } });
        E.choose(r, pick.i); n++;
      }
      if (r.over === end) hit = true;
    }
    T.ok(hit, 'ending never reached: ' + end);
  });
});
T.test('lock gating: locked choices cannot be picked; hidden ones stay out of the list', () => {
  const r = E.newRun({ tv: 'ava', seed: 1 }); E.apply(r, 'x:simin'); E.enter(r, 'a5_choice'); const v = E.view(r, 'fa'); const ch = E.choices(E.cur(r));
  ch.forEach((c, i) => { const inList = v.choices.find(x => x.i === i); if (c.r && E.unmet(r, c.r)) { if (c.hide) T.ok(!inList, 'hidden stays hidden'); else { T.ok(inList && !inList.ok && inList.why, 'locked shows why'); T.ok(E.pick(r, i).bad, 'cannot pick'); } } });
  T.ok(v.choices.some(c => c.ok), 'something is always open');
});
T.test('death: flame zero -> act ash ending; Phoenix revives once', () => {
  const r = E.newRun({ tv: 'ava', seed: 2 }); E.enter(r, 'a2_open'); r.fl = 1; E.apply(r, 'fl-9'); const ev = E.commit(r, { i: 0, from: 'a2_open', chk: null, next: 'a2_track', fx: '' }); T.eq(r.over, 'ash2');
  const p = E.newRun({ tv: 'ava', seed: 2, tal: { f4: 1 } }); E.enter(p, 'a2_open'); p.fl = 0; E.commit(p, { i: 0, from: 'a2_open', chk: null, next: 'a2_track', fx: '' }); T.ok(!p.over && p.fl === 25 && p.usedRevive, 'revived at 25');
  p.fl = 0; E.commit(p, { i: 0, from: 'a2_track', chk: null, next: 'a2_wreck', fx: '' }); T.eq(p.over, 'ash2', 'only once');
});
T.test('summary: score rewards survivors and kind endings', () => {
  const a = E.newRun({ tv: 'ava', seed: 4 }); a.over = 'fires'; a.fl = 40; a.hp = 60; E.apply(a, 'p+simin p+nasim'); const b = E.newRun({ tv: 'ava', seed: 4 }); b.over = 'lone'; b.fl = 40; b.hp = 60;
  T.ok(E.summary(a).score > E.summary(b).score); T.ok(E.summary(a).score > 400);
});
T.run('story').then(f => process.exit(f ? 1 : 0));
