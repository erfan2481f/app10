/* UI kernel. Screens are registered objects {render, mount, unmount, refresh, nav, tab, onBack}.
   Every clickable thing carries a data-act attribute (plus data-arg) and a handler registered with ui.act(). No alert/confirm/prompt anywhere. */
(function (AK) {
  'use strict';
  var ui = AK.ui = {};
  var $ = AK.u.$, esc = AK.u.esc;
  var screens = ui.screens = {}, actions = ui.actions = {}, hist = [], cur = null, curParams = null, modals = [], sheets = [], badges = {}, hintEl = null;
  var TABS = [
    { id: 'home', ic: 'lantern', k: 'nav.journey' }, { id: 'hall', ic: 'book', k: 'nav.hall' }, { id: 'market', ic: 'bag', k: 'nav.market' },
    { id: 'quests', ic: 'scroll', k: 'nav.quests' }, { id: 'me', ic: 'me', k: 'nav.me' }
  ];
  ui.act = function (n, f) { actions[n] = f; };
  ui.register = function (n, d) { screens[n] = d; };
  ui.current = function () { return cur; };
  ui.params = function () { return curParams; };
  ui.ic = function (name, cls) { return AK.pixel.img(name, cls); };
  ui.back_ic = function () { return AK.i18n.lang() === 'fa' ? 'right' : 'left'; };

  /* ---------- screens ---------- */
  function saveScroll(root) {
    var m = {}; AK.u.$$('[data-sk]', root).forEach(function (e) { m[e.getAttribute('data-sk')] = [e.scrollTop, e.scrollLeft]; }); return m;
  }
  function restoreScroll(root, m) {
    AK.u.$$('[data-sk]', root).forEach(function (e) { var v = m[e.getAttribute('data-sk')]; if (v) { e.scrollTop = v[0]; e.scrollLeft = v[1]; } });
  }
  function navUpdate(def) {
    var nav = $('#nav'); if (!nav) return;
    if (!def || !def.nav) { nav.className = ''; nav.innerHTML = ''; return; }
    nav.className = 'on';
    nav.innerHTML = TABS.map(function (t) {
      var b = badges[t.id];
      return '<button class="nav-b' + (def.tab === t.id ? ' on' : '') + '" data-act="nav" data-arg="' + t.id + '" data-snd="tab">' + AK.pixel.img(t.ic) + '<span>' + esc(AK.t(t.k)) + '</span>' + (b ? '<i class="dot"></i>' : '') + '</button>';
    }).join('');
  }
  ui.setBadge = function (tab, on) { var v = !!on; if (!!badges[tab] !== v) { badges[tab] = v; if (cur && screens[cur] && screens[cur].nav) navUpdate(screens[cur]); } };
  function show(name, params, opts) {
    var def = screens[name], host = document.getElementById('screen');
    if (cur && screens[cur] && screens[cur].unmount) { try { screens[cur].unmount(); } catch (e) { console.error(e); } }
    ui.closeSheets();
    cur = name; curParams = params || {};
    var html = '';
    try { html = def.render(curParams); } catch (e) { console.error('[ui] render', name, e); html = '<div class="scr-body"><p class="center">⚠</p></div>'; }
    host.innerHTML = '<div class="scr' + (opts && opts.noAnim ? '' : ' enter') + '" data-screen="' + name + '">' + html + '</div>';
    navUpdate(def);
    var el = host.firstChild;
    if (def.mount) { try { def.mount(el, curParams); } catch (e) { console.error('[ui] mount', name, e); } }
    AK.bus.emit('screen', name);
  }
  ui.go = function (name, params, opts) {
    opts = opts || {};
    if (!screens[name]) { console.error('[ui] unknown screen', name); return; }
    if (cur && !opts.replace && cur !== name) { var d = screens[cur]; if (!(d && d.noHist)) hist.push({ n: cur, p: curParams }); if (hist.length > 12) hist.shift(); }
    if (opts.reset) hist.length = 0;
    show(name, params, opts);
  };
  ui.refresh = function () {
    if (!cur) return;
    var def = screens[cur], host = $('#screen').firstChild; if (!host) return;
    if (def.refresh) { def.refresh(host, curParams); return; }
    var keep = saveScroll(host);
    if (def.unmount) { try { def.unmount(); } catch (e) { console.error(e); } }
    host.innerHTML = def.render(curParams);
    restoreScroll(host, keep); navUpdate(def);
    if (def.mount) def.mount(host, curParams);
  };
  ui.scr = function (html) { return html; };
  ui.body = function (html, key) { return '<div class="scr-body" data-sk="' + (key || 'body') + '">' + html + '</div>'; };
  ui.header = function (title, o) {
    o = o || {};
    var left = o.back ? '<button class="ibtn" data-act="back" data-snd="back" aria-label="back">' + ui.ic(ui.back_ic()) + '</button>' : '<span style="width:44px"></span>';
    var right = o.right != null ? o.right : (o.noCur ? '' : ui.curChips());
    return '<div class="title-bar">' + left + '<h1 class="grow center">' + esc(title) + '</h1><div class="row" style="flex-wrap:nowrap;justify-content:flex-end;min-width:44px">' + right + '</div></div>';
  };
  ui.curChips = function () {
    var p = AK.S.prog;
    return '<span class="chip cur" data-act="goto" data-arg="market" data-snd="tab">' + ui.ic('coin') + '<b data-wallet="coins">' + AK.i18n.num(p.coins) + '</b></span><span class="chip cur" data-act="goto" data-arg="market" data-snd="tab">' + ui.ic('gem') + '<b data-wallet="gems">' + AK.i18n.num(p.gems) + '</b></span>';
  };
  ui.walletSync = function () {
    var p = AK.S.prog;
    AK.u.$$('[data-wallet]').forEach(function (e) { var k = e.getAttribute('data-wallet'); if (p[k] != null) e.textContent = AK.i18n.num(p[k]); });
  };
  ui.bar = function (kind, pct, extra) { return '<div class="bar ' + (extra || '') + '"><div class="bar-fill ' + kind + '" style="width:' + AK.u.clamp(pct, 0, 100) + '%"></div></div>'; };
  ui.back = function () {
    if (modals.length) { var m = modals[modals.length - 1]; if (m.dismiss !== false) m.close(m.dismissVal); return true; }
    if (sheets.length) { sheets[sheets.length - 1].close(); return true; }
    var def = screens[cur];
    if (def && def.onBack && def.onBack() === true) return true;
    if (hist.length) { var h = hist.pop(); show(h.n, h.p, { back: true }); return true; }
    if (cur && cur !== 'home' && cur !== 'boot' && screens.home) { show('home', {}); return true; }
    if (cur === 'home') { exitPrompt(); return true; }
    return false;
  };
  function exitPrompt() {
    ui.confirm(AK.t('exit.body'), { title: AK.t('exit.title'), yes: AK.t('exit.yes'), no: AK.t('cancel') }).then(function (y) {
      if (!y) return;
      AK.store.flush();
      var App = AK.u.env.plugin('App');
      try { if (App && App.exitApp) App.exitApp(); else window.close(); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- action delegation ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null; if (!el) return;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    var name = el.getAttribute('data-act'), fn = actions[name];
    if (!fn) { console.warn('[ui] no action', name); return; }
    var snd = el.getAttribute('data-snd'); if (snd !== 'none') AK.audio.sfx(snd || 'tap');
    try { fn(el.getAttribute('data-arg'), el, e); } catch (err) { console.error('[act] ' + name, err); throw err; }
  }, false);
  var inputs = ui.inputs = {};
  ui.input = function (n, f) { inputs[n] = f; };
  document.addEventListener('input', function (e) { var el = e.target, n = el && el.getAttribute && el.getAttribute('data-in'); if (n && inputs[n]) inputs[n](el.value, el, e); }, false);
  document.addEventListener('change', function (e) { var el = e.target, n = el && el.getAttribute && el.getAttribute('data-chg'); if (n && inputs[n]) inputs[n](el.value, el, e); }, false);
  ui.act('back', function () { ui.back(); });
  ui.act('nav', function (id) { ui.go(id, {}, { reset: true }); });
  ui.act('goto', function (id) { if (screens[id]) ui.go(id, {}); });

  /* ---------- modal / confirm ---------- */
  ui.modal = function (o) {
    return new Promise(function (resolve) {
      var host = $('#layer-modal'), ov = document.createElement('div'); ov.className = 'ov';
      var btns = o.buttons || [{ t: AK.t('ok'), cls: 'primary' }];
      ov.innerHTML = '<div class="px-wrap" style="width:100%;max-width:420px;max-height:86%;display:flex"><div class="modal px-box" role="dialog" aria-modal="true">' +
        (o.title ? '<div class="mh">' + esc(o.title) + '</div>' : '') + '<div class="mb" data-sk="modal">' + (o.html != null ? o.html : '<p>' + esc(o.text || '') + '</p>') + '</div><div class="mf">' +
        btns.map(function (b, i) { return '<button class="btn ' + (b.cls || '') + '" data-act="modal.b" data-arg="' + i + '" data-snd="' + (b.snd || 'confirm') + '">' + (b.html != null ? b.html : esc(b.t)) + '</button>'; }).join('') + '</div></div></div>';
      host.appendChild(ov);
      var m = {
        el: ov, dismiss: o.dismiss, dismissVal: o.dismissVal === undefined ? null : o.dismissVal, btns: btns,
        close: function (v) {
          if (m.closed) return; m.closed = true;
          var i = modals.indexOf(m); if (i >= 0) modals.splice(i, 1);
          ov.style.transition = 'opacity 120ms'; ov.style.opacity = '0'; setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 130);
          if (o.onClose) o.onClose(v);
          resolve(v);
        }
      };
      modals.push(m);
      ov.addEventListener('click', function (e) { if (e.target === ov && m.dismiss !== false) m.close(m.dismissVal); });
      if (o.onMount) o.onMount(ov, m);
      AK.audio.sfx('open');
    });
  };
  ui.act('modal.b', function (arg) {
    var m = modals[modals.length - 1]; if (!m) return;
    var b = m.btns[+arg]; m.close(b && b.v !== undefined ? b.v : +arg);
  });
  ui.confirm = function (text, o) {
    o = o || {};
    return ui.modal({ title: o.title, text: text, dismissVal: false, buttons: [{ t: o.no || AK.t('cancel'), v: false, snd: 'back' }, { t: o.yes || AK.t('yes'), v: true, cls: o.danger ? 'danger' : 'primary' }] });
  };
  ui.notice = function (text, title) { return ui.modal({ title: title, text: text }); };
  ui.modalOpen = function () { return modals.length > 0; };

  /* ---------- sheet ---------- */
  ui.sheet = function (o) {
    var host = $('#layer-sheet'), ov = document.createElement('div'); ov.className = 'sheet-ov';
    ov.innerHTML = '<div class="px-wrap" style="width:100%;max-width:560px;max-height:82%;display:flex"><div class="sheet px-box" style="width:100%;max-height:100%"><div class="sh"><span>' + esc(o.title || '') + '</span><button class="ibtn" data-act="sheet.close" data-snd="back" aria-label="close">' + ui.ic('cross') + '</button></div><div class="sb" data-sk="sheet">' + (o.html || '') + '</div></div></div>';
    host.appendChild(ov); host.style.pointerEvents = 'auto';
    var h = {
      el: ov, body: ov.querySelector('.sb'),
      set: function (html) { var k = saveScroll(h.body.parentNode); h.body.innerHTML = html; restoreScroll(h.body.parentNode, k); },
      close: function () {
        if (h.closed) return; h.closed = true; var i = sheets.indexOf(h); if (i >= 0) sheets.splice(i, 1);
        if (ov.parentNode) ov.parentNode.removeChild(ov); if (!sheets.length) host.style.pointerEvents = 'none';
        if (o.onClose) o.onClose();
      }
    };
    ov.addEventListener('click', function (e) { if (e.target === ov) h.close(); });
    sheets.push(h); if (o.onMount) o.onMount(h);
    AK.audio.sfx('open');
    return h;
  };
  ui.act('sheet.close', function () { var h = sheets[sheets.length - 1]; if (h) h.close(); });
  ui.closeSheets = function () { while (sheets.length) sheets[sheets.length - 1].close(); };
  ui.sheetOpen = function () { return sheets.length > 0; };

  /* ---------- toast / hint ---------- */
  ui.toast = function (text, o) {
    o = o || {}; var host = $('#layer-toast'); if (!host) return;
    var d = document.createElement('div'); d.className = 'toast ' + (o.kind || '');
    d.innerHTML = (o.icon ? AK.pixel.img(o.icon) : '') + '<span>' + esc(text) + '</span>';
    host.appendChild(d); while (host.children.length > 3) host.removeChild(host.firstChild);
    setTimeout(function () { d.style.transition = 'opacity 200ms'; d.style.opacity = '0'; setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 220); }, o.ms || 2300);
  };
  ui.hint = function (id, text, o) {
    o = o || {};
    var S = AK.S; if (!S || S.seen.hints[id] || hintEl) return false;
    var host = $('#layer-hint'), d = document.createElement('div'); d.className = 'hint';
    if (o.top != null) { d.style.top = o.top + 'px'; d.style.bottom = 'auto'; } else if (o.bottom != null) d.style.bottom = o.bottom + 'px';
    d.innerHTML = '<div>' + esc(text) + '</div><button class="btn sm primary" data-act="hint.ok" data-snd="confirm">' + esc(AK.t('hint.ok')) + '</button>';
    if (o.inline) { d.classList.add('inline'); o.inline.insertBefore(d, o.inline.firstChild); } else host.appendChild(d);
    hintEl = { el: d, id: id }; AK.audio.sfx('open');
    return true;
  };
  ui.act('hint.ok', function () {
    if (!hintEl) return; AK.S.seen.hints[hintEl.id] = 1; AK.store.touch();
    if (hintEl.el.parentNode) hintEl.el.parentNode.removeChild(hintEl.el); hintEl = null; AK.bus.emit('hint:closed');
  });
  ui.hintOpen = function () { return !!hintEl; };

  /* ---------- rewards modal ---------- */
  ui.rewards = function (r) {
    var rows = [];
    function row(ic, label, n) { return '<div class="rw"><span class="rw-ic">' + AK.pixel.img(ic) + '</span><span class="grow">' + esc(label) + '</span><b data-countup="' + n + '">+' + AK.i18n.num(n) + '</b></div>'; }
    if (r.coins) rows.push(row('coin', AK.t('cur.coin'), r.coins));
    if (r.gems) rows.push(row('gem', AK.t('cur.gem'), r.gems));
    if (r.xp) rows.push(row('xp', AK.t('cur.xp'), r.xp));
    (r.items || []).forEach(function (it) { rows.push('<div class="rw"><span class="rw-ic">' + AK.pixel.img(it.ic) + '</span><span class="grow">' + esc(it.label) + '</span><b>' + (it.n > 1 ? '×' + AK.i18n.num(it.n) : '') + '</b></div>'); });
    var html = (r.note ? '<p class="muted center" style="margin-bottom:8px">' + esc(r.note) + '</p>' : '') + '<div class="rw-list">' + rows.join('') + '</div>';
    AK.audio.sfx('claim'); AK.fx.haptic('reward');
    return ui.modal({ title: r.title || AK.t('claim'), html: html, buttons: [{ t: AK.t('ok'), cls: 'primary' }] });
  };

  /* ---------- helpers ---------- */
  ui.copy = function (text) {
    return new Promise(function (res) {
      function fallback() {
        try { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;left:-999px'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); res(!!ok); } catch (e) { res(false); }
      }
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { res(true); }, fallback); else fallback(); } catch (e) { fallback(); }
    });
  };
  ui.countUp = function (el, to, ms) {
    var t0 = performance.now(), dur = ms || 700;
    (function step(t) { var k = Math.min(1, (t - t0) / dur); el.textContent = '+' + AK.i18n.num(Math.round(to * AK.u.ease.outCubic(k))); if (k < 1) requestAnimationFrame(step); })(t0);
  };
  /* typewriter keeps the full text laid out (hidden tail) so lines never re-wrap and Arabic shaping stays correct. Markers: ~ pause, ^ impact */
  ui.typewriter = function (el, raw, o) {
    o = o || {};
    var segs = [], plain = '', i, c;
    for (i = 0; i < raw.length; i++) { c = raw.charAt(i); if (c === '~') segs.push({ p: 380 }); else if (c === '^') segs.push({ sh: 1 }); else { segs.push({ c: c }); plain += c; } }
    el.innerHTML = '<span class="tw-v"></span><span class="tw-h"></span>';
    var tv = el.firstChild, th = el.lastChild, idx = 0, si = 0, timer = 0, done = false, speed = o.speed || 1;
    th.textContent = plain;
    function finish(silent) { clearTimeout(timer); tv.textContent = plain; th.textContent = ''; if (!done) { done = true; if (o.onDone) o.onDone(silent); } }
    var ctl = { skip: function () { if (!done) finish(true); }, isDone: function () { return done; }, stop: function () { clearTimeout(timer); done = true; } };
    if (AK.S.settings.reduceMotion || speed >= 9) { finish(true); return ctl; }
    function step() {
      if (done) return;
      if (AK.fx.frozen()) { timer = setTimeout(step, 30); return; }
      var s = segs[si++]; if (!s) { finish(false); return; }
      if (s.p) { timer = setTimeout(step, s.p / speed); return; }
      if (s.sh) { AK.fx.shake(5, 260); AK.audio.sfx('thud'); AK.fx.hitstop(70); AK.fx.haptic('thud'); if (o.onImpact) o.onImpact(); timer = setTimeout(step, 220 / speed); return; }
      idx++; tv.textContent = plain.slice(0, idx); th.textContent = plain.slice(idx);
      if (idx % 3 === 0 && !o.mute) AK.audio.sfx('type');
      var d = 26 / speed; if (/[،,:؛;]/.test(s.c)) d += 120 / speed; else if (/[.!؟?…]/.test(s.c)) d += 260 / speed;
      timer = setTimeout(step, d);
    }
    step();
    return ctl;
  };
  var TSCALE = [0.9, 1, 1.12, 1.26];
  ui.applySettings = function () {
    var s = AK.S.settings, b = document.body;
    b.setAttribute('data-theme', s.theme); b.classList.toggle('cb', !!s.cb); b.classList.toggle('rm', !!s.reduceMotion);
    b.classList.toggle('crt', !!s.crt && !s.reduceMotion); b.classList.toggle('lh', !!s.leftHand);
    document.documentElement.style.setProperty('--tscale', TSCALE[s.text] || 1);
    AK.fx.setFlame(s.flame); AK.pixel.clearFlameCache(); if (AK.audio.ready) AK.audio.applyVolumes();
  };
  ui.act('fatal.close', function () { var f = $('#fatal'); if (f) f.hidden = true; if (window.AK_ERR) { window.AK_ERR.times = []; } });
  ui.act('fatal.reload', function () { try { AK.store.flush(); } catch (e) { /* ignore */ } location.reload(); });
  ui.act('fatal.export', function () {
    var code = AK.store.exportCode();
    ui.copy(code).then(function (ok) { ui.toast(ok ? AK.t('copied') : AK.t('error'), { kind: ok ? 'gain' : 'warn' }); });
  });
  AK.i18n.add([['error', 'ناموفق', 'Failed']]);
  AK.bus.on('lang', function () { if (cur) ui.refresh(); });
})(window.AK = window.AK || {});
