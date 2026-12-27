const T = require('./harness');
T.load('core/util.js', 'core/rng.js', 'core/bus.js', 'core/store.js', 'core/i18n.js');
const fresh = () => { localStorage.clear(); AK.store.load(); };
T.test('rng: same seed same stream, state can be saved and resumed', () => {
  const a = new AK.RNG(42), b = new AK.RNG(42); for (let i = 0; i < 50; i++) T.eq(a.next(), b.next());
  const c = new AK.RNG(7); c.next(); c.next(); const st = c.getState(), x = c.next(), d = new AK.RNG(1); d.setState(st); T.eq(d.next(), x);
  T.eq(AK.hash('akhgar'), AK.hash('akhgar')); T.ok(AK.hash('a') !== AK.hash('b'));
  const r = new AK.RNG(9); for (let i = 0; i < 200; i++) { const v = r.int(1, 10); T.ok(v >= 1 && v <= 10); }
});
T.test('util: lzw + base64 round trip on binary-ish and Persian text', () => {
  const samples = ['', 'a', 'aaaaaaaaaaaaaaaaaaaa', JSON.stringify({ n: 'اخگر', list: Array.from({ length: 400 }, (_, i) => 'سفر ' + i) }), String.fromCharCode(...Array.from({ length: 600 }, (_, i) => (i * 37) % 256))];
  samples.forEach(s => { const bytes = AK.u.utf8(s), enc = AK.u.lzwEnc(bytes), dec = AK.u.lzwDec(enc); T.eq(Array.from(dec), Array.from(bytes)); T.eq(Array.from(AK.u.b64dec(AK.u.b64enc(enc))), Array.from(enc), 'base64'); });
  const big = AK.u.utf8(JSON.stringify(Array.from({ length: 5000 }, (_, i) => ({ i, t: 'x' + i % 17 })))); T.ok(AK.u.lzwEnc(big).length < big.length, 'compresses');
  T.eq(Array.from(AK.u.lzwDec(AK.u.lzwEnc(big))), Array.from(big), 'dictionary reset path');
});
T.test('store: defaults, forward-compatible merge, export/import round trip', () => {
  fresh(); const S = AK.S; T.eq(S.prog.level, 1); T.eq(S.settings.lang, 'fa'); S.prog.coins = 123; S.cards.a1_lamp = 1; S.profile.name = 'آوا';
  const code = AK.store.exportCode(); T.ok(/^AKH1\.[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(code), 'code format');
  S.prog.coins = 0; S.cards = {}; const r = AK.store.importCode('  ' + code.slice(0, 20) + '\n' + code.slice(20) + '  '); T.ok(r.ok); T.eq(AK.S.prog.coins, 123); T.eq(AK.S.profile.name, 'آوا'); T.ok(AK.S.cards.a1_lamp);
  T.eq(AK.store.importCode('AKH1.abc.def').err, 'crc'); T.eq(AK.store.importCode('garbage').err, 'format'); T.eq(AK.store.importCode(code.slice(0, -1) + (code.slice(-1) === 'a' ? 'b' : 'a')).ok, false);
  T.eq(AK.u.deepMerge({ a: 1, b: { c: 2 } }, { b: { d: 3 }, e: 4 }), { a: 1, b: { c: 2, d: 3 }, e: 4 });
});
T.test('store: corrupt main save recovers from the backup, corrupt copy is kept', () => {
  fresh(); AK.S.prog.coins = 77; AK.store.flush(); AK.S.prog.coins = 88; AK.store.flush();
  localStorage.setItem(AK.store.keys.KEY, '{"broken'); AK.store.load(); T.ok(AK.store.recovered, 'flag'); T.eq(AK.store.source, 'backup'); T.ok(AK.S.prog.coins === 77 || AK.S.prog.coins === 88, 'coins from backup: ' + AK.S.prog.coins);
  T.ok(localStorage.getItem(AK.store.keys.BAD), 'corrupt copy kept');
  localStorage.clear(); AK.store.load(); T.eq(AK.store.source, 'new'); AK.store.reset(); T.eq(AK.S.prog.coins, 0);
});
T.test('i18n: both languages, placeholders, number formatting, direction', () => {
  AK.i18n.add([['t.x', 'سلام {n}', 'Hello {n}']]); AK.i18n.setLang('fa'); T.eq(AK.t('t.x', { n: 'علی' }), 'سلام علی'); T.eq(document.documentElement.dir, 'rtl');
  AK.i18n.setLang('en'); T.eq(AK.t('t.x', { n: 'Ali' }), 'Hello Ali'); T.eq(document.documentElement.dir, 'ltr'); T.eq(AK.i18n.num(1234), '1,234');
  AK.i18n.setLang('fa'); T.eq(AK.i18n.num(12), '۱۲'); T.eq(AK.i18n.pick({ fa: 'الف', en: 'a' }), 'الف');
});
T.run('core').then(f => process.exit(f ? 1 : 0));
