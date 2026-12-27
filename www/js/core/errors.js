/* Friendly global error handling: soft toast first, safe-mode card on repeated errors. */
(function () {
  'use strict';
  var E = window.AK_ERR = { n: 0, last: '', times: [], log: [] };
  var T = {
    fa: { t: 'اتفاق کوچکی افتاد', b: 'سفرت امن است؛ پیشرفتت ذخیره شده. می‌توانی ادامه بدهی یا صفحه را از نو بسازی.', c: 'ادامه', e: 'کد ذخیره', r: 'بارگذاری دوباره', toast: 'یک خطای کوچک رخ داد؛ سفر امن است' },
    en: { t: 'A small thing went wrong', b: 'Your journey is safe and your progress is saved. You can continue or reload the page.', c: 'Continue', e: 'Save code', r: 'Reload', toast: 'A small error happened; your journey is safe' }
  };
  function L() { return (document.documentElement.lang || 'fa') === 'en' ? T.en : T.fa; }
  function showFatal() {
    try {
      var f = document.getElementById('fatal'); if (!f) return;
      var t = L();
      f.querySelector('[data-fatal-title]').textContent = t.t;
      f.querySelector('[data-fatal-body]').textContent = t.b;
      f.querySelector('[data-fatal-msg]').textContent = E.last.slice(0, 240);
      f.querySelector('[data-act="fatal.close"]').textContent = t.c;
      f.querySelector('[data-act="fatal.export"]').textContent = t.e;
      f.querySelector('[data-act="fatal.reload"]').textContent = t.r;
      f.hidden = false;
    } catch (e) { /* nothing left to do */ }
  }
  function report(msg) {
    E.n++; E.last = String(msg || 'error');
    E.log.push(E.last); if (E.log.length > 20) E.log.shift();
    var now = Date.now();
    E.times.push(now); E.times = E.times.filter(function (x) { return now - x < 10000; });
    try { if (window.AK && AK.store && AK.store.flush) AK.store.flush(); } catch (e) { /* ignore */ }
    if (E.times.length >= 3) showFatal();
    else { try { if (window.AK && AK.ui && AK.ui.toast) AK.ui.toast(L().toast, { kind: 'warn' }); } catch (e) { /* ignore */ } }
  }
  window.addEventListener('error', function (ev) {
    var tg = ev && ev.target;
    if (tg && tg !== window && tg.tagName === 'SCRIPT') { report('script load: ' + (tg.src || '')); return; }
    if (ev && ev.message) report(ev.message + (ev.lineno ? ' @' + ev.lineno : ''));
  }, true);
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason; report((r && r.message) || String(r));
  });
  E.showFatal = showFatal;
})();
