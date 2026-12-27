/* Settings: one HTML builder shared by the full screen and the in-journey sheet. */
(function (AK) {
  'use strict';
  var ui = AK.ui, esc = AK.u.esc, t = AK.t, num = AK.i18n.num, S = function () { return AK.S; }, sheetH = null;
  var St = AK.settings = {};
  AK.i18n.add([
    ['set.title', 'تنظیمات', 'Settings'], ['set.audio', 'صدا', 'Sound'], ['set.sfx', 'افکت‌ها', 'Effects'], ['set.music', 'موسیقی', 'Music'], ['set.vibe', 'لرزش', 'Vibration'], ['set.lang', 'زبان', 'Language'],
    ['set.access', 'دسترس‌پذیری', 'Accessibility'], ['set.rm', 'کاهش حرکت', 'Reduce motion'], ['set.rm.d', 'بدون لرزش صفحه، جرقه و چشمک', 'No screen shake, flashes or particles'],
    ['set.cb', 'حالت کوررنگی', 'Colour-blind mode'], ['set.cb.d', 'رنگ‌های جایگزین و الگو روی نوارها', 'Alternative colours and patterns on bars'], ['set.text', 'اندازه‌ی متن', 'Text size'],
    ['set.lh', 'حالت چپ‌دست', 'Left-handed mode'], ['set.lh.d', 'دکمه‌ها به سمت دیگر می‌روند', 'Buttons move to the other side'], ['set.timers', 'انتخاب‌های زمان‌دار', 'Timed choices'], ['set.timers.d', 'اگر خاموش باشد، هیچ نواری تمام نمی‌شود', 'If off, no bar ever runs out'],
    ['set.crt', 'خطوط صفحه‌ی قدیمی', 'Retro scanlines'], ['set.type', 'سرعت متن', 'Text speed'], ['set.type.0', 'آهسته', 'Slow'], ['set.type.1', 'عادی', 'Normal'], ['set.type.2', 'تند', 'Fast'], ['set.type.3', 'یکجا', 'Instant'],
    ['set.look', 'ظاهر', 'Appearance'], ['set.theme', 'تم رابط', 'Interface theme'], ['set.flame', 'رنگ شعله', 'Flame colour'], ['set.more', 'بازارچه را ببین', 'See the market'],
    ['set.save', 'ذخیره', 'Save data'], ['set.export', 'کدِ ذخیره', 'Save code'], ['set.export.d', 'پیشرفتت را به‌صورت یک متن بیرون بده', 'Export your progress as text'], ['set.import', 'بازیابی با کد', 'Restore from code'],
    ['set.reset', 'پاک‌کردن همه‌چیز', 'Erase everything'], ['set.resetq', 'همه‌ی پیشرفت، کارت‌ها و خریدهایت برای همیشه پاک می‌شود. مطمئنی؟', 'All progress, cards and purchases will be erased forever. Sure?'],
    ['set.about', 'درباره', 'About'], ['set.new', 'چه چیزی جدیده', 'What\'s new'], ['set.privacy', 'حریم خصوصی: اخگر آفلاین است و هیچ داده‌ای جمع نمی‌کند.', 'Privacy: Akhgar is offline and collects no data.'],
    ['set.codeh', 'این متن را جایی امن نگه دار:', 'Keep this text somewhere safe:'], ['set.pasteh', 'کد را اینجا بچسبان:', 'Paste the code here:'], ['set.paste', 'چسباندن', 'Paste'], ['set.apply', 'بازیابی', 'Restore'],
    ['set.ok', 'بازیابی شد', 'Restored'], ['set.bad', 'کد درست نیست', 'The code is not valid'], ['set.bad.crc', 'کد ناقص است؛ از اول تا آخر کپی کن', 'The code is incomplete; copy it from start to end']
  ]);
  var lang = function () { return AK.i18n.lang(); }, nm = function (o) { return lang() === 'en' ? o.en : o.fa; };
  function sw(key, on) { return '<button class="sw' + (on ? ' on' : '') + '" data-act="set.toggle" data-arg="' + key + '" data-snd="toggle" role="switch" aria-checked="' + (on ? 'true' : 'false') + '"></button>'; }
  function row(lb, d, ctl) { return '<div class="setrow"><div class="lb">' + esc(lb) + (d ? '<small>' + esc(d) + '</small>' : '') + '</div>' + ctl + '</div>'; }
  function seg(key, labels, cur) { return '<div class="seg">' + labels.map(function (l, i) { return '<button class="tab' + (cur === i ? ' on' : '') + '" data-act="set.pick" data-arg="' + key + ':' + i + '" data-snd="tab">' + esc(l) + '</button>'; }).join('') + '</div>'; }
  St.html = function () {
    var s = S().settings, h = '';
    h += '<div class="sec"><h3>' + esc(t('set.audio')) + '</h3><div class="card px-box">' +
      row(t('set.sfx'), '', '<input type="range" min="0" max="100" value="' + Math.round(s.sfx * 100) + '" data-in="set.sfx" data-chg="set.sfxend" style="max-width:150px">') +
      row(t('set.music'), '', '<input type="range" min="0" max="100" value="' + Math.round(s.music * 100) + '" data-in="set.music" style="max-width:150px">') +
      row(t('set.vibe'), '', sw('vibe', s.vibe)) + '</div></div>';
    h += '<div class="sec"><h3>' + esc(t('set.lang')) + '</h3><div class="card px-box">' + seg('lang', [t('lang.fa'), t('lang.en')], lang() === 'fa' ? 0 : 1) + '</div></div>';
    h += '<div class="sec"><h3>' + esc(t('set.access')) + '</h3><div class="card px-box">' +
      row(t('set.rm'), t('set.rm.d'), sw('reduceMotion', s.reduceMotion)) + row(t('set.cb'), t('set.cb.d'), sw('cb', s.cb)) + row(t('set.lh'), t('set.lh.d'), sw('leftHand', s.leftHand)) +
      row(t('set.timers'), t('set.timers.d'), sw('timers', s.timers)) + row(t('set.crt'), '', sw('crt', s.crt)) +
      '<div class="setrow"><div class="lb">' + esc(t('set.text')) + '</div></div>' + seg('text', ['A', 'A+', 'A++', 'A+++'], s.text) +
      '<div class="setrow"><div class="lb">' + esc(t('set.type')) + '</div></div>' + seg('typeSpeed', [t('set.type.0'), t('set.type.1'), t('set.type.2'), t('set.type.3')], s.typeSpeed) + '</div></div>';
    h += '<div class="sec"><h3>' + esc(t('set.look')) + '</h3><div class="card px-box"><div class="setrow"><div class="lb">' + esc(t('set.theme')) + '</div></div><div class="seg">' +
      AK.cfg.THEMES.filter(function (x) { return AK.cfg.owned('themes', x.id); }).map(function (x) { return '<button class="swatch' + (s.theme === x.id ? ' on' : '') + '" data-act="set.equip" data-arg="theme:' + x.id + '" data-snd="equip"><i style="background:' + x.pv[1] + '"></i>' + esc(nm(x)) + '</button>'; }).join('') +
      '</div><div class="setrow"><div class="lb">' + esc(t('set.flame')) + '</div></div><div class="seg">' +
      AK.cfg.FLAMES.filter(function (x) { return AK.cfg.owned('flames', x.id); }).map(function (x) { return '<button class="swatch' + (s.flame === x.id ? ' on' : '') + '" data-act="set.equip" data-arg="flame:' + x.id + '" data-snd="equip"><i style="background:' + x.c[2] + '"></i>' + esc(nm(x)) + '</button>'; }).join('') +
      '</div><div style="margin-top:8px"><button class="btn sm ghost" data-act="goto" data-arg="market">' + esc(t('set.more')) + '</button></div></div></div>';
    h += '<div class="sec"><h3>' + esc(t('set.save')) + '</h3><div class="card px-box"><div class="col">' +
      '<button class="btn block" data-act="set.export" data-snd="open">' + esc(t('set.export')) + '</button><button class="btn block" data-act="set.import" data-snd="open">' + esc(t('set.import')) + '</button>' +
      '<button class="btn block danger" data-act="set.reset" data-snd="back">' + esc(t('set.reset')) + '</button></div></div></div>';
    h += '<div class="sec"><h3>' + esc(t('set.about')) + '</h3><div class="card px-box"><div class="col"><button class="btn block" data-act="set.new" data-snd="open">' + esc(t('set.new')) + '</button><p class="muted small center">' + esc(t('set.privacy')) + '</p></div></div></div>';
    h += '<p class="ver">' + esc(t('app.name')) + ' v' + AK.cfg.VERSION + '</p>';
    return h;
  };
  St.refresh = function () { if (sheetH && !sheetH.closed) sheetH.set(St.html()); else ui.refresh(); };
  St.sheet = function () { sheetH = ui.sheet({ title: t('set.title'), html: St.html(), onClose: function () { sheetH = null; } }); };
  ui.register('settings', { nav: false, render: function () { return ui.header(t('set.title'), { back: true, noCur: true }) + ui.body(St.html(), 'settings'); } });
  function save() { AK.store.touch(); }
  ui.act('set.toggle', function (k) { var s = S().settings; s[k] = !s[k]; save(); ui.applySettings(); St.refresh(); });
  ui.act('set.pick', function (a) {
    var p = a.split(':'), k = p[0], v = +p[1], s = S().settings;
    if (k === 'lang') { AK.i18n.setLang(v === 1 ? 'en' : 'fa'); save(); St.refresh(); return; }
    s[k] = v; save(); ui.applySettings(); St.refresh();
  });
  ui.act('set.equip', function (a) { var p = a.split(':'); AK.economy.equip(p[0], p[1]); ui.applySettings(); St.refresh(); });
  ui.input('set.sfx', function (v) { S().settings.sfx = +v / 100; AK.audio.applyVolumes(); save(); });
  ui.input('set.sfxend', function () { AK.audio.sfx('coin'); });
  ui.input('set.music', function (v) { S().settings.music = +v / 100; AK.audio.applyVolumes(); save(); });
  ui.act('set.export', function () {
    var code = AK.store.exportCode();
    ui.modal({ title: t('set.export'), html: '<p class="small muted">' + esc(t('set.codeh')) + '</p><textarea class="field" readonly id="exp-code" rows="6">' + esc(code) + '</textarea>', dismissVal: false,
      buttons: [{ t: t('close'), snd: 'back', v: false }, { t: t('copy'), cls: 'primary', v: true }] }).then(function (v) {
      if (v) ui.copy(code).then(function (ok) { ui.toast(ok ? t('copied') : t('error'), { kind: ok ? 'gain' : 'warn' }); });
    });
  });
  ui.act('set.import', function () {
    ui.modal({ title: t('set.import'), html: '<p class="small muted">' + esc(t('set.pasteh')) + '</p><textarea class="field" id="imp-code" rows="6" placeholder="AKH1…"></textarea><button class="btn sm" style="margin-top:8px" data-act="set.pastecode" data-snd="tap2">' + esc(t('set.paste')) + '</button>', dismissVal: false,
      buttons: [{ t: t('cancel'), snd: 'back', v: false }, { t: t('set.apply'), cls: 'primary', v: true }] }).then(function (v) {
      if (!v) return;
      var el = document.getElementById('imp-code'), r = AK.store.importCode(el ? el.value : '');
      if (r.ok) { AK.i18n.setLang(AK.S.settings.lang); ui.applySettings(); ui.toast(t('set.ok'), { kind: 'gain' }); ui.go('home', {}, { reset: true }); }
      else ui.toast(r.err === 'crc' ? t('set.bad.crc') : t('set.bad'), { kind: 'warn', ms: 3200 });
    });
  });
  ui.act('set.pastecode', function () {
    try { navigator.clipboard.readText().then(function (v) { var el = document.getElementById('imp-code'); if (el) el.value = v; }, function () { ui.toast(t('error'), { kind: 'warn' }); }); } catch (e) { ui.toast(t('error'), { kind: 'warn' }); }
  });
  ui.act('set.reset', function () {
    ui.confirm(t('set.resetq'), { danger: true, yes: t('set.reset') }).then(function (y) {
      if (!y) return; AK.store.reset(); AK.i18n.setLang(S().settings.lang); ui.applySettings(); ui.closeSheets(); ui.go('boot', {}, { reset: true });
    });
  });
  ui.act('set.new', function () { if (AK.whatsNew) AK.whatsNew(); });
})(window.AK = window.AK || {});
