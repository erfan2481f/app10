const T = require('./harness');
T.load('core/util.js', 'core/rng.js', 'core/bus.js', 'core/store.js', 'core/i18n.js', 'game/config.js', 'core/pixel.js', 'core/backdrops.js', 'core/sprites.js', 'game/engine.js', 'game/story-data.js', 'game/story-a1.js', 'game/story-a2.js', 'game/story-a3.js', 'game/story-a4.js', 'game/story-a5.js', 'game/lore.js');
const ST = AK.story, fs = require('fs'), path = require('path');
T.test('36 cards and 25 codex entries, bilingual, with valid art recipes', () => {
  T.eq(ST.cardList.length, 36); T.eq(ST.codexList.length, 25);
  ST.cardList.forEach(id => { const c = ST.cards[id]; T.ok(c.fa && c.en && c.cfa && c.cen && c.hfa && c.hen, 'text ' + id); T.ok(AK.backdrops.has(c.bg), 'bg ' + id); c.who.concat(c.party).forEach(w => T.ok(AK.sprites.DEF[w], 'sprite ' + w)); });
  ST.codexList.forEach(id => { const c = ST.codex[id]; T.ok(c.fa && c.en && c.tfa.length > 20 && c.ten.length > 20, 'codex text ' + id); });
});
T.test('every card and codex entry can actually be earned', () => {
  const src = ['a1', 'a2', 'a3', 'a4', 'a5'].map(a => fs.readFileSync(path.join(T.root, 'game', 'story-' + a + '.js'), 'utf8')).join('\n');
  const inStory = new Set((src.match(/\bc:(\w+)/g) || []).map(s => s.slice(2))), inCx = new Set((src.match(/\bcx:(\w+)/g) || []).map(s => s.slice(3)));
  const endingCards = new Set(ST.endList.map(e => 'e_' + e).concat(['e_dawn']));
  const meta = new Set(['x_dog', 'x_yalda', 'x_fire', 'x_nowruz']);
  ST.cardList.forEach(id => T.ok(inStory.has(id) || endingCards.has(id) || meta.has(id), 'card never granted: ' + id));
  const metaCx = new Set(['ash_end', 'road_daily']); ST.codexList.forEach(id => T.ok(inCx.has(id) || metaCx.has(id), 'codex never granted: ' + id));
  endingCards.forEach(id => { if (id !== 'e_ash1' && !/^e_ash/.test(id) && id !== 'e_road') T.ok(ST.cards[id], 'ending card defined: ' + id); });
});
T.run('lore').then(f => process.exit(f ? 1 : 0));
