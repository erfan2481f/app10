/* Boot screen, the three-beat intro, and AK.start(). */
(function (AK) {
  'use strict';
  var ui = AK.ui, esc = AK.u.esc, t = AK.t;
  AK.i18n.add([
    ['intro.1', 'چراغ‌بازار، غروب. یکی‌یکی چراغ‌ها خاموش می‌شوند و هر خاموشی آهی‌ست.', 'Lamp Bazaar, dusk. One by one the lamps go out, and every darkness is a sigh.'],
    ['intro.2', 'استادِ پیر فانوسی مسی به دستت می‌دهد. «اخگر نباید بمیرد. سی شب وقت داری.»', 'The old master puts a copper lantern in your hands. “The ember must not die. You have thirty nights.”'],
    ['intro.3', 'شعله هرچه بخورد پس نمی‌دهد؛ و راه تا برجِ سپیده، بلند است.', 'Whatever the flame eats, it never gives back; and the road to the Tower of Dawn is long.'],
    ['intro.next', 'ادامه', 'Continue'], ['boot.cont', 'ادامه', 'Continue'], ['egg.logo', 'شعله چشمک زد؛ یک جواهر!', 'The flame winked; a gem!']
  ]);
  var introT = null, introScene = null, beat = 0;
  function logoURL() {
    var c = document.createElement('canvas'); c.width = 16; c.height = 20; var x = c.getContext('2d');
    AK.pixel.drawFlame(x, 1, 0, 14, 20, AK.pixel.flameColors(AK.S.settings.flame, 0), 0, 1); return c.toDataURL();
  }
  ui.register('boot', {
    nav: false, noHist: true,
    render: function () {
      var S = AK.S;
      return '<div class="langsw"><button class="ibtn" style="width:auto;padding:0 12px" data-act="boot.lang" data-arg="' + (AK.i18n.lang() === 'fa' ? 'en' : 'fa') + '">' + (AK.i18n.lang() === 'fa' ? 'EN' : 'فا') + '</button></div>' +
        '<div class="scr boot"><img class="logo px" id="logo" data-act="boot.logo" data-snd="none" src="' + logoURL() + '" alt="" draggable="false"><h1>' + esc(t('app.name')) + '</h1><p class="tag">' + esc(t('app.tag')) + '</p>' +
        '<button class="btn primary cta-big" data-act="boot.go" data-snd="confirm">' + esc(S.seen.intro ? t('boot.cont') : t('boot.start')) + '</button><p class="small muted">' + esc(t('boot.hint')) + '</p><div class="ver">v' + AK.cfg.VERSION + '</div></div>';
    },
    mount: function () { AK.fx.setMode('embers'); }
  });
  ui.act('boot.lang', function (l) { AK.i18n.setLang(l); AK.store.touch(); ui.refresh(); });
  ui.act('boot.logo', function () {
    var S = AK.S; S.stats.logoTaps++; var img = document.getElementById('logo'); AK.audio.init(); AK.audio.sfx('flame');
    if (S.stats.logoTaps >= 7 && !S.seen.eggs.logo) { S.seen.eggs.logo = 1; S.prog.gems += 1; ui.toast(t('egg.logo'), { icon: 'gem', kind: 'gain' }); AK.audio.sfx('gem'); AK.fx.flash('#ffd166', 0.3, 500); ui.walletSync(); }
    if (img) { img.classList.remove('pop'); void img.offsetWidth; img.classList.add('pop'); } AK.store.touch();
  });
  ui.act('boot.go', function () {
    AK.audio.init(); AK.audio.resume();
    if (!AK.S.seen.intro) ui.go('intro', {}, { reset: true }); else ui.go('home', {}, { reset: true });
  });
  /* ---------- intro ---------- */
  var BEATS = [{ bg: 'bazaar', who: ['ostad'], fx: 'embers', fl: 70 }, { bg: 'workshop', who: ['ostad'], fx: 'embers', fl: 80 }, { bg: 'gate', who: [], fx: 'embers', fl: 85 }];
  ui.register('intro', {
    nav: false, noHist: true,
    render: function () {
      return '<div class="scr intro" style="position:absolute;inset:0"><div class="stage"><canvas id="intro-cv"></canvas></div><div class="txt" id="intro-t"></div><div class="row" style="justify-content:space-between;margin-top:8px"><button class="btn ghost" data-act="intro.skip" data-snd="back">' + esc(t('skip')) + '</button><button class="btn primary" data-act="intro.next" data-snd="confirm">' + esc(t('intro.next')) + '</button></div></div>';
    },
    mount: function () { introScene = new AK.Scene(document.getElementById('intro-cv')); introScene.start(); beat = 0; playBeat(); },
    unmount: function () { if (introT) introT.stop(); if (introScene) { introScene.stop(); introScene = null; } }
  });
  function playBeat() {
    var b = BEATS[beat]; introScene.set({ bg: b.bg, fx: b.fx, who: b.who, party: [], you: 'ava', flame: b.fl, tn: 0.2, flameId: AK.S.settings.flame, snap: beat === 0 });
    if (AK.music && AK.music.setMood) AK.music.setMood('menu', 0.2 + beat * 0.1, b.fl);
    introT = ui.typewriter(document.getElementById('intro-t'), t('intro.' + (beat + 1)), { speed: 1, mute: false });
  }
  ui.act('intro.next', function () {
    if (introT && !introT.isDone()) { introT.skip(); return; }
    beat++; if (beat >= BEATS.length) finishIntro(); else playBeat();
  });
  ui.act('intro.skip', function () { finishIntro(); });
  function finishIntro() { AK.S.seen.intro = 1; AK.S.seen.ver = AK.cfg.VERSION; AK.store.flush(); AK.bus.emit('intro:done'); }   /* new players don't need release notes */
  AK.start = function () {
    AK.store.load(); AK.i18n.setLang(AK.S.settings.lang); ui.applySettings();
    AK.fx.init(); AK.input.init(); AK.meta.start();
    if (AK.S.settings.reduceMotion === false && AK.u.env.sysReduce() && !AK.S.seen.rmAsked) { AK.S.seen.rmAsked = 1; AK.S.settings.reduceMotion = true; ui.applySettings(); }
    ui.go('boot', {}, { reset: true });
    if (AK.store.recovered) ui.toast(t('boot.recovered'), { kind: 'warn', ms: 3600 });
    if (AK.store.volatile()) ui.toast(t('boot.volatile'), { kind: 'warn', ms: 4200 });
    document.addEventListener('pointerdown', function unlock() { AK.audio.init(); AK.audio.resume(); }, { once: true, passive: true });
  };
  AK.start();
})(window.AK = window.AK || {});
