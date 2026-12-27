/* Balance calibration: survival rate of a smart bot per difficulty for different base decay values. */
const T = require('./tests/harness');
T.load('core/util.js', 'core/rng.js', 'core/bus.js', 'core/store.js', 'core/i18n.js', 'game/config.js', 'core/pixel.js', 'core/backdrops.js', 'core/sprites.js', 'game/engine.js', 'game/story-data.js', 'game/story-a1.js', 'game/story-a2.js', 'game/story-a3.js', 'game/story-a4.js', 'game/story-a5.js', 'game/lore.js', 'game/generator.js');
const E = AK.engine, ST = AK.story; localStorage.clear(); AK.store.load();
function smart(r) {
  for (let g = 0; g < 6; g++) {
    if (r.fl < 42 && r.inv.oil) { E.use(r, 'oil'); continue; } if (r.fl < 36 && r.inv.coal) { E.use(r, 'coal'); continue; } if (r.su <= 2 && r.inv.bread) { E.use(r, 'bread'); continue; } if (r.su <= 2 && r.inv.water) { E.use(r, 'water'); continue; }
    if (r.hp < 32 && r.inv.med) { E.use(r, 'med'); continue; } if (r.hp < 30 && r.inv.honey) { E.use(r, 'honey'); continue; }
    if (r.fl < 26) { const junk = Object.keys(r.inv).filter(i => !ST.items[i].key && !['rope', 'compass', 'mirror', 'flute'].includes(i)).sort((a, b) => ST.items[b].burn - ST.items[a].burn)[0]; if (junk) { E.burn(r, junk); continue; } }
    break;
  }
  if (r.gen && r.gen.kind === 'endless') AK.gen.ensure(r);
  const v = E.view(r, 'fa'), open = v.choices.filter(c => c.ok); if (!open.length) return false; const chs = E.choices(E.cur(r)); let best = null, bv = -9;
  open.forEach(c => { let s = c.chk ? c.chk.p : 0.6; if (chs[c.i].go === 'a4_sell') s -= 0.6; if (chs[c.i].go === 'a5_lone') s -= 0.3; s -= c.costs.reduce((a, k) => a + (k.k === 'fl' ? 0.02 * -k.n : k.k === 'i' ? 0.15 : 0.01 * -k.n), 0); s += Math.random() * 0.06; if (s > bv) { bv = s; best = c; } });
  E.choose(r, best.i); return true;
}
module.exports = { smart };
if (require.main === module) {
  const N = +process.argv[2] || 200, decays = (process.argv[3] || '2.6,3.2,3.8').split(',').map(Number);
  decays.forEach(d => {
    AK.cfg.DECAY = d; const out = [];
    [0, 1, 2].forEach(df => { let ok = 0; const ends = {}; for (let i = 0; i < N; i++) { const r = E.newRun({ tv: 'ava', seed: 9000 + i, df, rr: 2 }); let n = 0; while (!r.over && n < 500 && smart(r)) n++; ends[r.over] = (ends[r.over] || 0) + 1; if (!/^ash|road/.test(r.over)) ok++; } out.push((ok / N).toFixed(2)); if (df === 1) console.log('   endings@standard', JSON.stringify(ends)); });
    console.log('decay', d, 'survive gentle/standard/harsh', out.join(' / '));
  });
}
