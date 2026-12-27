/* The journey screen: HUD, flame-lit stage, typewriter narration, choices with odds and costs, dice, bag / party / journal / pause sheets. */
(function (AK) {
  'use strict';
  var ui = AK.ui, E = AK.engine, ST = AK.story, esc = AK.u.esc, t = AK.t, num = AK.i18n.num;
  function $(id) { return document.getElementById(id); }
  function lang() { return AK.i18n.lang(); }
  function nm(o) { return lang() === 'en' ? o.en : o.fa; }
  AK.i18n.add([
    ['story.act', 'پرده {n}', 'Act {n}'], ['story.day', 'روز {d} از {t}', 'Day {d} of {t}'], ['story.step', 'گام {n}', 'Step {n}'], ['mode.dispatch', 'پیکِ روزانه', 'Daily Dispatch'], ['mode.endless', 'راهِ بی‌پایان', 'Endless Road'],
    ['story.finish', 'پایانِ سفر', 'End of the journey'], ['story.pause', 'مکث', 'Pause'], ['story.resume', 'ادامه‌ی سفر', 'Continue'], ['story.leave', 'بازگشت به خانه (ذخیره می‌شود)', 'Back home (saved)'], ['story.abandon', 'رها کردن سفر', 'Abandon journey'],
    ['story.abandonq', 'سفر برای همیشه رها شود؟', 'Abandon this journey for good?'], ['story.settings', 'تنظیمات', 'Settings'], ['act.card', 'پرده {n}', 'Act {n}'], ['pet.hint', 'نوازشش کن', 'Pet him'],
    ['bag.title', 'کوله‌پشتی', 'Pack'], ['bag.empty', 'کوله خالی است.', 'Your pack is empty.'], ['bag.slots', 'جا: {n} از {m}', 'Slots: {n} of {m}'], ['bag.use', 'مصرف', 'Use'], ['bag.burnq', '«{name}» برای همیشه می‌سوزد و {n} شعله می‌دهد. مطمئنی؟', '“{name}” will burn forever and give {n} flame. Sure?'], ['bag.key', 'یادگاری', 'Keepsake'],
    ['party.title', 'همراهان', 'Companions'], ['party.none', 'تنها هستی.', 'You travel alone.'], ['party.dead', 'از دست رفته', 'Lost'], ['party.left', 'رفته', 'Gone'],
    ['jr.title', 'یادداشت‌ها', 'Journal'], ['jr.empty', 'هنوز چیزی ننوشته‌ای.', 'Nothing written yet.'], ['jr.day', 'روز {n}', 'Day {n}'],
    ['dice.title', 'آزمونِ «{s}» — حداقل {t}', '“{s}” check — need {t}'], ['dice.reroll', 'تاسِ دوباره ({n})', 'Reroll ({n})'], ['dice.accept', 'قبول', 'Accept'], ['dice.go', 'ادامه', 'Continue'], ['dice.win', 'موفق!', 'Success!'], ['dice.lose', 'ناموفق', 'Failed'],
    ['dice.crit', 'موفقیتِ بحرانی!', 'Critical success!'], ['dice.fumble', 'شکستِ بحرانی!', 'Critical failure!'], ['dice.sum', '{a} + {b} = {c}', '{a} + {b} = {c}'],
    ['part.hope', 'امید', 'Hope'], ['part.diff', 'دشواری', 'Difficulty'], ['part.tal', 'همدلی', 'Fellowship'], ['part.cap', 'سقف', 'Cap'],
    ['hint.flame', 'نوارِ بالا، شعله‌ی توست؛ هر روز کم می‌شود. با سوزاندنِ چیزها در کوله می‌توانی سیرش کنی؛ اما آنچه سوخت برنمی‌گردد.', 'The bar on top is your flame; it shrinks every day. Burn things from your pack to feed it, but what burns never returns.'],
    ['hint.odds', 'کنار هر گزینه‌ی آزمون، شانسِ موفقیت را می‌بینی. دوست‌ها، آیتم‌ها و امید روی آن اثر می‌گذارند.', 'Each check shows its odds. Friends, items and hope change them.'],
    ['hint.burn', 'شعله کم‌جان است. از کوله (آیکون کیسه) چیزی را بسوزان یا مصرف کن.', 'The flame is weak. Open your pack (bag icon) to burn or use something.'],
    ['cost.fl', 'شعله', 'flame'], ['cost.su', 'توشه', 'supplies'], ['cost.hp', 'امید', 'hope'], ['cost.dn', 'دینار', 'dinar'], ['cost.d', 'روز', 'days']
  ]);
  var run, view, scene, pend, busy, tw, tmrH, lowH, bagSh, hintQ = [], actSumQ = null, offKeys = [], actCardT = 0, SPEED = [0.6, 1, 1.8, 99];
  function actLabel() { return run.mode === 'story' ? t('story.act', { n: num(run.act) }) + ' — ' + nm(ST.acts[run.act] || {}) : t('mode.' + run.mode); }
  function dayText() { return run.mode === 'story' ? t('story.day', { d: num(Math.min(run.day, AK.cfg.TOTAL_DAYS)), t: num(AK.cfg.TOTAL_DAYS) }) : t('story.step', { n: num(Math.max(1, run.turn)) }); }
  function hudHtml() {
    return '<div class="hud"><div class="hud-top"><span class="hud-act">' + esc(actLabel()) + '</span><span class="hud-day">' + esc(dayText()) + '</span></div>' +
      '<div class="hud-flame' + (run.fl <= 25 ? ' low' : '') + '" id="hud-flame">' + ui.ic('flame') + '<div class="bar big"><div class="bar-fill flame" id="m-flbar" style="width:' + run.fl + '%"></div></div><b id="m-fl">' + num(run.fl) + '</b></div>' +
      '<div class="hud-chips"><span class="chip' + (run.su <= 2 ? ' low' : '') + '" id="m-suc">' + ui.ic('supply') + '<b id="m-su">' + num(run.su) + '</b></span><span class="chip">' + ui.ic('dinar') + '<b id="m-dn">' + num(run.dn) + '</b></span>' +
      '<span class="chip">' + ui.ic('hope') + '<span class="bar mini"><span class="bar-fill hope" id="m-hpbar" style="width:' + run.hp + '%"></span></span><b id="m-hp">' + num(run.hp) + '</b></span><span class="chip" id="m-pn">' + ui.ic('party') + '<b>' + num(E.alive(run).length) + '</b></span></div></div>';
  }
  function hudUpdate() {
    var set = function (id, v) { var e = $(id); if (e) e.textContent = v; };
    set('m-fl', num(run.fl)); set('m-su', num(run.su)); set('m-dn', num(run.dn)); set('m-hp', num(run.hp));
    var b = $('m-flbar'); if (b) b.style.width = run.fl + '%'; b = $('m-hpbar'); if (b) b.style.width = run.hp + '%';
    var hf = $('hud-flame'); if (hf) hf.classList.toggle('low', run.fl <= 25); var sc = $('m-suc'); if (sc) sc.classList.toggle('low', run.su <= 2); var pn = $('m-pn'); if (pn) pn.lastChild.textContent = num(E.alive(run).length);
    var ha = AK.u.$('.hud-act'); if (ha) ha.textContent = actLabel(); var hd = AK.u.$('.hud-day'); if (hd) hd.textContent = dayText();
  }
  ui.register('story', {
    nav: false, noHist: true,
    render: function () {
      run = AK.game.get(); if (!run) return '<div class="scr-body"></div>';
      return hudHtml() + '<div class="stage" id="stage"><canvas id="story-cv"></canvas><div class="lbx top"></div><div class="lbx bot"></div>' +
        '<button class="ibtn pausebtn" data-act="story.pause" data-snd="open" aria-label="pause">' + ui.ic('pause') + '</button><div class="tools"><button class="ibtn" data-act="story.bag" aria-label="bag">' + ui.ic('bag') + '</button><button class="ibtn" data-act="story.party" aria-label="party">' + ui.ic('party') + '</button><button class="ibtn" data-act="story.journal" aria-label="journal">' + ui.ic('scroll') + '</button></div></div>' +
        '<div class="story-body" id="story-body" data-sk="story"><div class="narr" id="narr" data-act="story.skip" data-snd="none"></div><div class="choices" id="choices"></div></div>';
    },
    mount: function () {
      run = AK.game.get(); if (!run) { ui.go('home', {}, { reset: true }); return; }
      if (run.gen) AK.gen.rebuild(run);
      scene = new AK.Scene($('story-cv')); scene.start(); $('story-cv').addEventListener('click', petDog); window.addEventListener('resize', onResize);
      offKeys = [AK.bus.on('key:choice', function (i) { var b = AK.u.$$('#choices .choice')[i]; if (b) b.click(); }), AK.bus.on('key:next', function () { if (tw && !tw.isDone()) tw.skip(); else { var f = AK.u.$('[data-act="story.finish"]'); if (f) f.click(); } }), AK.bus.on('hint:closed', function () { pumpHints(); var sb = $('story-body'); if (sb && !sb.querySelector('.hint')) scrollToChoices(); })];
      lowH = setInterval(function () { if (run && run.fl > 0 && run.fl <= 20 && !ui.modalOpen() && !ui.sheetOpen()) { AK.audio.sfx('heartbeat'); AK.fx.haptic('heart'); } }, 2600);
      enterScene(true);
    },
    unmount: function () {
      if (tw) tw.stop(); clearTimer(); clearInterval(lowH); window.removeEventListener('resize', onResize); offKeys.forEach(function (f) { f(); }); offKeys = [];
      if (scene) { scene.stop(); scene = null; } var d = $('dice-ov'); if (d) d.parentNode.removeChild(d); if (AK.music && AK.music.setMood) AK.music.setMood('menu', 0.1, 80);
    },
    onBack: function () { if (!busy) openPause(); return true; }
  });
  function onResize() { if (scene) scene.resize(); }
  function petDog(e) {
    if (!scene || busy) return; var r = $('story-cv').getBoundingClientRect(), id = scene.pick((e.clientX - r.left) / r.width * 128, (e.clientY - r.top) / r.height * 72);
    if (id !== 'zoghal' && id !== 'pup') return;
    var S = AK.S; S.stats.dogPets++; AK.audio.sfx('xp'); AK.fx.haptic('soft'); AK.fx.pop($('story-cv'), '♥', 'up'); AK.store.touch();
    if (S.stats.dogPets === 10) { AK.meta.metaCards(); ui.toast(lang() === 'fa' ? 'زغال دمش را تکان می‌دهد' : 'Zoghal wags his tail', { icon: 'hope', kind: 'gain' }); }
  }
  /* ---------------- scene flow ---------------- */
  function enterScene(first) {
    busy = false; pend = null; clearTimer();
    if (run.gen) AK.gen.ensure(run);
    view = E.view(run, lang()); AK.game.put(run);
    if (!first || run.turn <= 1) { AK.S.stats.scenes++; AK.bus.emit('scene:enter', { run: run }); }
    if (view.ck) AK.store.flush(); else AK.store.touch();
    scene.set({ bg: view.bg, fx: view.fx, who: view.who, party: E.alive(run), you: run.tv, flame: run.fl, flameId: AK.S.settings.flame, tn: view.tn, snap: !!first });
    $('stage').classList.toggle('big', !!view.big); hudUpdate();
    if (AK.music && AK.music.setMood) AK.music.setMood(view.camp ? 'camp' : view.fx, view.tn, run.fl);
    if (view.camp) AK.audio.sfx('crackle');
    $('choices').innerHTML = ''; $('story-body').scrollTop = 0;
    tw = ui.typewriter($('narr'), view.text, { speed: SPEED[AK.S.settings.typeSpeed] || 1, onDone: function () { revealChoices(); }, onImpact: function () { if (scene) { scene.pulse('hit'); scene.shake(0.3); } } });
  }
  var COSTIC = { fl: 'flame', su: 'supply', hp: 'hope', dn: 'dinar', d: 'calendar' };
  function costChip(k) {
    if (k.k === 'i') { var it = ST.items[k.id]; return '<span class="cchip cost">' + ui.ic(it.ic) + esc(nm(it)) + '</span>'; }
    return '<span class="cchip cost">' + ui.ic(COSTIC[k.k]) + (k.k === 'd' ? '+' + num(k.n) : num(k.n)) + '</span>';
  }
  function choiceHtml(c, n) {
    var chips = '';
    if (c.chk) { var pct = Math.round(c.chk.p * 100); chips += '<span class="cchip chk ' + (pct >= 65 ? 'hi' : pct >= 40 ? 'mid' : 'lo') + '">' + ui.ic('die') + esc(t('stat.' + c.chk.s)) + ' ' + num(pct) + (lang() === 'fa' ? '٪' : '%') + '</span>'; }
    c.costs.forEach(function (k) { chips += costChip(k); });
    if (!c.ok) chips += '<span class="cchip lock">' + ui.ic('lock') + esc(c.why) + '</span>';
    return '<button class="choice enter' + (c.chk ? ' check' : '') + (c.ok ? '' : ' locked') + '" style="animation-delay:' + (n * 45) + 'ms" data-act="' + (c.ok ? 'story.pick' : 'story.locked') + '" data-arg="' + c.i + '" data-snd="' + (c.ok ? 'choose' : 'none') + '"><span class="cn">' + num(n) + '</span><span class="ct">' + esc(c.text) + '</span>' + (chips ? '<span class="cm">' + chips + '</span>' : '') + '</button>';
  }
  function revealChoices() {
    if (!run || !view) return; var box = $('choices'), sb = $('story-body'); if (!box) return;
    if (actSumQ) { var q = actSumQ; actSumQ = null; var rr = AK.meta.actReward(q, run); AK.actSummary(q, run, rr.g, rr.first); }
    if (view.end) { box.innerHTML = '<button class="btn primary block cta-big enter" data-act="story.finish" data-snd="confirm">' + esc(t('story.finish')) + '</button>'; }
    else {
      box.innerHTML = view.choices.map(function (c, n) { return choiceHtml(c, n + 1); }).join('');
      if (view.tm && AK.S.settings.timers) startTimer(view.tm.sec, view.tm.def);
      if (view.choices.some(function (c) { return c.chk; })) queueHint('h.odds', 'hint.odds');
    }
    queueHint('h.flame', 'hint.flame'); if (run.fl <= 30) queueHint('h.burn', 'hint.burn'); pumpHints();
    if (sb.querySelector('.hint')) sb.scrollTop = 0; else scrollToChoices();          /* a new hint stays in view until dismissed */
  }
  function scrollToChoices() {
    var box = $('choices'), sb = $('story-body'); if (!box || !sb || !box.firstChild) return;
    var rb = box.getBoundingClientRect(), rs = sb.getBoundingClientRect(), top = rb.top - rs.top + sb.scrollTop, target = rb.height + 40 < sb.clientHeight ? top + rb.height - sb.clientHeight + 24 : top - 16;
    sb.scrollTop = Math.max(0, target);
  }
  function queueHint(id, key) { if (!AK.S.seen.hints[id] && !hintQ.some(function (h) { return h[0] === id; })) hintQ.push([id, key]); }
  function pumpHints() { if (ui.hintOpen() || !$('story-body')) return; while (hintQ.length) { var h = hintQ.shift(); if (AK.S.seen.hints[h[0]]) continue; ui.hint(h[0], t(h[1]), { inline: $('story-body') }); break; } }
  ui.act('story.skip', function () { if (tw && !tw.isDone()) tw.skip(); });
  ui.act('story.locked', function (i, el) {
    var c = view && view.choices.filter(function (x) { return x.i === +i; })[0]; AK.audio.sfx('locked'); AK.fx.haptic('warn');
    if (el) { el.classList.remove('lockshake'); void el.offsetWidth; el.classList.add('lockshake'); } if (c) ui.toast(c.why, { icon: 'lock', kind: 'warn' });
  });
  ui.act('story.pick', function (i) {
    if (busy || !run || !view) return; busy = true; clearTimer(); pend = E.pick(run, +i);
    if (pend.bad) { busy = false; return; }
    if (pend.chk) showDice(); else commit();
  });
  /* ---------------- timers ---------------- */
  function clearTimer() { clearInterval(tmrH); tmrH = 0; var x = $('tmr'); if (x && x.parentNode) x.parentNode.removeChild(x); }
  function startTimer(sec, def) {
    clearTimer(); var box = $('choices'), d = document.createElement('div'); d.id = 'tmr'; d.className = 'timer'; d.innerHTML = '<div class="timer-fill" id="tmr-f" style="width:100%"></div>'; box.parentNode.appendChild(d);
    var total = sec * 1000, left = total;
    tmrH = setInterval(function () {
      if (ui.modalOpen() || ui.sheetOpen() || ui.hintOpen() || document.hidden || $('dice-ov') || busy) return;
      left -= 100; var f = $('tmr-f'); if (f) f.style.width = Math.max(0, left / total * 100) + '%'; if (left <= 3000 && left % 1000 === 0) AK.audio.sfx('tick');
      if (left <= 0) { clearTimer(); var ok = view.choices.filter(function (c) { return c.ok; }), pick = ok.filter(function (c) { return c.i === def; })[0] || ok[0]; if (pick) { var b = AK.u.$('#choices .choice[data-arg="' + pick.i + '"]'); if (b) b.click(); } }
    }, 100);
  }
  /* ---------------- dice ---------------- */
  function partLabel(p) {
    if (p.k === 'stat') return t('stat.' + p.id) + ' ' + num(p.v);
    var v = (p.v > 0 ? '\u200E+' : '\u200E') + num(p.v);
    if (p.k === 'item') return nm(ST.items[p.id]) + ' ' + v;
    if (p.k === 'comp') return nm(ST.comps[p.id]) + ' ' + v;
    if (p.k === 'trav') return nm(ST.trav[p.id]) + ' ' + v;
    return t('part.' + p.k) + ' ' + v;
  }
  function showDice() {
    var host = $('layer-modal'), ov = document.createElement('div'); ov.className = 'ov dice-ov'; ov.id = 'dice-ov';
    ov.innerHTML = '<div class="px-wrap" style="width:100%;max-width:380px"><div class="dice px-box" style="background:var(--panel)"><div class="dice-h">' + ui.ic('die') + '<b>' + esc(t('dice.title', { s: t('stat.' + pend.chk.s), t: num(pend.chk.t) })) + '</b></div>' +
      '<div class="die" id="die">?</div><div class="dice-parts" id="dice-parts"></div><div class="dice-sum" id="dice-sum"></div><div class="dice-v" id="dice-v"></div><div class="dice-b" id="dice-b"></div></div></div>';
    host.appendChild(ov); rollAnim();
  }
  function rollAnim() {
    var c = pend.chk, die = $('die'), n = 0, fast = AK.S.settings.reduceMotion; $('dice-b').innerHTML = ''; $('dice-v').textContent = ''; $('dice-v').className = 'dice-v'; $('dice-sum').textContent = ''; die.className = 'die';
    $('dice-parts').innerHTML = E.modParts(run, c.s, c.tag).map(function (p) { return '<span class="cchip' + (p.v < 0 ? ' cost' : '') + '">' + esc(partLabel(p)) + '</span>'; }).join('');
    AK.audio.sfx('dice'); AK.fx.haptic('tap');
    function land() {
      die.textContent = num(c.roll); die.className = 'die landed ' + (c.ok ? 'win' : 'lose'); $('dice-sum').textContent = t('dice.sum', { a: num(c.roll), b: num(Math.abs(c.mod)), c: num(c.total) }).replace('+', c.mod < 0 ? '−' : '+');
      var v = $('dice-v'); v.textContent = c.crit === 's' ? t('dice.crit') : c.crit === 'f' ? t('dice.fumble') : c.ok ? t('dice.win') : t('dice.lose'); v.className = 'dice-v ' + (c.ok ? 'ok' : 'bad');
      AK.audio.sfx(c.crit === 's' ? 'crit' : c.crit === 'f' ? 'critFail' : c.ok ? 'success' : 'fail'); AK.fx.haptic(c.crit === 's' ? 'crit' : c.ok ? 'success' : 'fail'); if (c.crit) { AK.fx.hitstop(90); AK.fx.flash(c.ok ? '#ffd166' : '#e5484d', 0.35, 420); }
      var b = '';
      if (pend.canReroll) b = '<button class="btn" data-act="story.reroll" data-snd="dice">' + ui.ic('die') + ' ' + esc(t('dice.reroll', { n: num(run.rr + run.frr) })) + '</button><button class="btn primary" data-act="story.fate" data-snd="confirm">' + esc(t('dice.accept')) + '</button>';
      else b = '<button class="btn primary" data-act="story.fate" data-snd="confirm">' + esc(t('dice.go')) + '</button>';
      $('dice-b').innerHTML = b;
    }
    if (fast) { land(); return; }
    var h = setInterval(function () { n++; die.textContent = num(1 + Math.floor(Math.random() * 10)); die.classList.toggle('tumble'); if (n >= 11) { clearInterval(h); land(); } }, 75);
  }
  ui.act('story.reroll', function () { if (!pend || !pend.canReroll) return; E.reroll(run, pend); AK.game.put(run); rollAnim(); });
  ui.act('story.fate', function () { var d = $('dice-ov'); if (d) d.parentNode.removeChild(d); if (!pend) return; pend.final = true; commit(); });
  /* ---------------- committing a choice ---------------- */
  function commit() {
    var ev = E.commit(run, pend); AK.game.put(run); AK.store.touch(); AK.bus.emit('story:events', { run: run, ev: ev }); fxEvents(ev); enterScene();
  }
  function floatHud(id, text, cls) { var e = $(id); if (e) AK.fx.pop(e, text, cls); }
  function actCard(n) {
    var host = $('layer-hint'), d = document.createElement('div'); d.className = 'ov actcard'; d.style.pointerEvents = 'none';
    d.innerHTML = '<div class="ac"><div class="ac-n">' + esc(t('act.card', { n: num(n) })) + '</div><h1>' + esc(nm(ST.acts[n])) + '</h1></div>'; host.appendChild(d); AK.audio.sfx('unlock'); AK.fx.flash('#ffd166', 0.25, 500);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2200);
  }
  function fxEvents(ev) {
    ev.forEach(function (e) {
      var label;
      switch (e.k) {
        case 'fl':
          if (e.d < 0) { if (scene) scene.pulse('dim'); floatHud('m-fl', String(e.d).replace('-', '−'), 'down'); if (e.d <= -6) { AK.fx.shake(5, 260); AK.fx.haptic('thud'); AK.audio.sfx('flameLow'); } }
          else { if (scene) scene.pulse('flare'); floatHud('m-fl', '+' + e.d, 'up'); AK.audio.sfx('flame'); } break;
        case 'hp': if (e.d < 0) { if (scene) scene.pulse('hit'); AK.fx.haptic('heart'); floatHud('m-hp', String(e.d).replace('-', '−'), 'down'); } else floatHud('m-hp', '+' + e.d, 'up'); break;
        case 'su': floatHud('m-su', (e.d > 0 ? '+' : '−') + Math.abs(e.d), e.d > 0 ? 'up' : 'down'); if (e.d < 0 && run.su <= 2 && run.su - e.d > 2) ui.toast(lang() === 'fa' ? 'توشه رو به تمام شدن است' : 'Supplies are running low', { icon: 'supply', kind: 'warn' }); break;
        case 'dn': floatHud('m-dn', (e.d > 0 ? '+' : '−') + Math.abs(e.d), e.d > 0 ? 'up' : 'down'); break;
        case 'item': case 'rel': case 'party': case 'dead': case 'saved': label = E.evLabel(e, lang()); if (label) ui.toast(label, { icon: e.k === 'item' ? ST.items[e.id].ic : e.k === 'dead' ? 'skull' : 'hope', kind: (e.d < 0 && e.k !== 'party') || e.k === 'dead' ? 'warn' : 'gain' }); if (e.k === 'dead') { AK.audio.sfx('stinger'); AK.fx.hitstop(140); AK.fx.shake(8, 380); } if (e.k === 'party') AK.audio.sfx('equip'); break;
        case 'drop': ui.toast((lang() === 'fa' ? 'جا نبود؛ رها شد: ' : 'No room; dropped: ') + nm(ST.items[e.id]), { icon: ST.items[e.id].ic, kind: 'warn' }); break;
        case 'full': ui.toast(lang() === 'fa' ? 'کوله پر است' : 'Pack is full', { icon: 'bag', kind: 'warn' }); break;
        case 'partyfull': ui.toast(lang() === 'fa' ? 'جایی برای همراهِ دیگر نیست' : 'No room for another companion', { icon: 'party', kind: 'warn' }); break;
        case 'revive': ui.toast(lang() === 'fa' ? 'ققنوس: از خاکستر برخاستی' : 'Phoenix: you rise from the ash', { icon: 'flame', kind: 'gain', ms: 3000 }); AK.audio.sfx('levelup'); break;
        case 'starve': ui.toast(lang() === 'fa' ? 'گرسنه‌اید؛ توشه تمام شد' : 'Hungry; the supplies ran out', { icon: 'supply', kind: 'warn' }); break;
        case 'late': ui.toast(lang() === 'fa' ? 'دیر شده؛ شعله زودتر می‌کاهد' : 'Too late; the flame shrinks faster', { icon: 'calendar', kind: 'warn' }); break;
        case 'shortcut': ui.toast(lang() === 'fa' ? 'میان‌بر: یک روز کوتاه‌تر' : 'Shortcut: one day shorter', { icon: 'skip', kind: 'gain' }); break;
        case 'act': actCard(e.n); break;
        case 'actEnd': actSumQ = e.n; break;
      }
    });
    hudUpdate();
  }
  /* ---------------- sheets ---------------- */
  function tagChips(tags) { return Object.keys(tags || {}).map(function (k) { return '<span class="cchip">' + esc(t('tag.' + k)) + ' +' + num(tags[k]) + '</span>'; }).join(''); }
  AK.i18n.add([['tag.creature', 'جانور', 'Creatures'], ['tag.fear', 'ترس', 'Fear'], ['tag.terrain', 'زمین', 'Terrain'], ['tag.gear', 'ابزار', 'Gear'], ['tag.nav', 'راه‌یابی', 'Navigation'], ['tag.lore', 'دانش', 'Lore'], ['tag.guild', 'صنف', 'Guild'], ['tag.cold', 'سرما', 'Cold'], ['tag.sick', 'بیماری', 'Sickness'], ['tag.lock', 'قفل', 'Locks']]);
  function bagHtml() {
    var ids = Object.keys(run.inv), h = '<p class="muted small" style="margin-bottom:8px">' + esc(t('bag.slots', { n: num(E.itemCount(run)), m: num(E.slots(run)) })) + '</p>';
    if (!ids.length) return h + '<p class="center muted">' + esc(t('bag.empty')) + '</p>';
    return h + '<div class="list">' + ids.map(function (id) {
      var it = ST.items[id];
      return '<div class="item"><div class="ico">' + ui.ic(it.ic) + '</div><div class="meta"><b>' + esc(nm(it)) + (run.inv[id] > 1 ? ' ×' + num(run.inv[id]) : '') + (it.key ? ' · ' + esc(t('bag.key')) : '') + '</b><span>' + esc(lang() === 'en' ? it.den : it.dfa) + '</span>' + (it.tags ? '<span class="tags">' + tagChips(it.tags) + '</span>' : '') + '</div><div class="col">' +
        (E.canUse(run, id) ? '<button class="btn sm" data-act="story.use" data-arg="' + id + '" data-snd="xp">' + esc(t('bag.use')) + '</button>' : '') + '<button class="btn sm danger" data-act="story.burn" data-arg="' + id + '" data-snd="none">' + ui.ic('flame') + ' +' + num(E.burnValue(run, id)) + '</button></div></div>';
    }).join('') + '</div>';
  }
  function refreshBag() { if (bagSh && !bagSh.closed) bagSh.set(bagHtml()); }
  ui.act('story.bag', function () { if (busy) return; bagSh = ui.sheet({ title: t('bag.title'), html: bagHtml(), onClose: function () { bagSh = null; } }); });
  ui.act('story.use', function (id) { var ev = E.use(run, id); if (!ev) return; AK.game.put(run); AK.bus.emit('story:events', { run: run, ev: ev }); fxEvents(ev); refreshBag(); });
  function doBurn(id) {
    var ev = E.burn(run, id); if (!ev) return; AK.game.put(run); AK.audio.sfx('burn'); AK.fx.haptic('crit'); if (scene) { scene.pulse('burn'); scene.shake(0.2); }
    AK.bus.emit('story:events', { run: run, ev: ev }); fxEvents(ev); refreshBag();
  }
  ui.act('story.burn', function (id) {
    var it = ST.items[id]; if (!it || !run.inv[id]) return;
    if (it.key || it.burn >= 9) ui.confirm(t('bag.burnq', { name: nm(it), n: num(E.burnValue(run, id)) }), { danger: true, yes: t('burn') }).then(function (y) { if (y) doBurn(id); }); else doBurn(id);
  });
  ui.act('story.party', function () {
    if (busy) return; var ids = run.party.concat(Object.keys(run.dead).filter(function (c) { return run.party.indexOf(c) < 0; })).concat(Object.keys(run.left).filter(function (c) { return run.party.indexOf(c) < 0 && !run.dead[c]; })), h;
    if (!ids.length) h = '<p class="center muted">' + esc(t('party.none')) + '</p>';
    else h = '<div class="list">' + ids.map(function (id) {
      var co = ST.comps[id], dead = !!run.dead[id], gone = !dead && !!run.left[id] && run.party.indexOf(id) < 0, rel = Math.max(0, Math.min(5, run.rel[id] || 0)), hearts = '';
      for (var i = 0; i < 5; i++) hearts += '<i class="hrt' + (i < rel ? ' on' : '') + '"></i>';
      return '<div class="item' + (dead || gone ? ' locked' : '') + '"><div class="ico" style="width:56px;flex-basis:56px;height:64px">' + AK.sprites.img(id) + '</div><div class="meta"><b>' + esc(nm(co)) + (dead ? ' · ' + esc(t('party.dead')) : gone ? ' · ' + esc(t('party.left')) : '') + '</b><span>' + esc(lang() === 'en' ? co.ben : co.bfa) + '</span><span class="hrts">' + hearts + '</span><span class="tags">' + tagChips(co.tags) + '</span></div></div>';
    }).join('') + '</div>';
    ui.sheet({ title: t('party.title'), html: h });
  });
  ui.act('story.journal', function () {
    if (busy) return; var h = run.jr.length ? '<div class="list">' + run.jr.slice().reverse().map(function (j) { return '<div class="item"><div class="ico">' + ui.ic('scroll') + '</div><div class="meta"><b>' + esc(t('jr.day', { n: num(j.d) })) + '</b><span>' + esc(lang() === 'en' ? j.en : j.fa) + '</span></div></div>'; }).join('') + '</div>' : '<p class="center muted">' + esc(t('jr.empty')) + '</p>';
    ui.sheet({ title: t('jr.title'), html: h });
  });
  function openPause() {
    ui.sheet({ title: t('story.pause'), html: '<div class="col"><button class="btn primary block" data-act="sheet.close" data-snd="back">' + esc(t('story.resume')) + '</button><button class="btn block" data-act="story.settings" data-snd="open">' + ui.ic('gear') + ' ' + esc(t('story.settings')) + '</button>' +
      '<button class="btn block" data-act="story.leave" data-snd="back">' + esc(t('story.leave')) + '</button><button class="btn block danger" data-act="story.abandon" data-snd="back">' + esc(t('story.abandon')) + '</button></div>' });
  }
  ui.act('story.pause', function () { if (!busy) openPause(); });
  ui.act('story.settings', function () { if (AK.settings) AK.settings.sheet(); });
  ui.act('story.leave', function () { AK.store.flush(); ui.closeSheets(); ui.go('home', {}, { reset: true }); });
  ui.act('story.abandon', function () {
    ui.confirm(t('story.abandonq'), { danger: true, yes: t('story.abandon') }).then(function (y) { if (y) { AK.game.abandon(); ui.closeSheets(); ui.go('home', {}, { reset: true }); } });
  });
  ui.act('story.finish', function () { if (!run) return; var sm = AK.game.finish(run); ui.go('ending', { sm: sm }, { replace: true }); });
  AK.bus.on('intro:done', function () { AK.game.startRun({ tv: 'ava', df: 1 }); });
})(window.AK = window.AK || {});
