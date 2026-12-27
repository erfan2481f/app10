/* Minimal browser-ish environment for running the game's pure logic in node. */
const path = require('path');
const store = {};
global.window = global; global.AK = global.AK || {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, clear: () => { Object.keys(store).forEach(k => delete store[k]); } };
global.document = { documentElement: { lang: 'fa', dir: 'rtl', style: { setProperty() { } } }, createElement() { return { getContext() { return null; } }; }, addEventListener() { }, hidden: false, body: { classList: { toggle() { } }, setAttribute() { } } };
const root = path.join(__dirname, '..', '..', 'www', 'js');
const tests = [];
const T = module.exports = {
  root,
  load(...files) { files.forEach(f => require(path.join(root, f))); },
  test(name, fn) { tests.push([name, fn]); },
  ok(c, m) { if (!c) throw new Error(m || 'assertion failed'); },
  eq(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error((m ? m + ': ' : '') + 'expected ' + y + ' got ' + x); },
  near(a, b, e, m) { if (!(Math.abs(a - b) <= e)) throw new Error((m ? m + ': ' : '') + 'expected ≈' + b + ' got ' + a); },
  async run(label) {
    let fails = 0; console.log('\n== ' + label + ' ==');
    for (const [name, fn] of tests) {
      try { await fn(); console.log('  ok   ' + name); } catch (e) { fails++; console.log('  FAIL ' + name + '\n       ' + (e && e.message)); }
    }
    console.log(fails ? '  ' + fails + ' FAILED of ' + tests.length : '  all ' + tests.length + ' passed');
    return fails;
  }
};
