/* Web Audio only: no files. Master chain = bus -> compressor -> out, with a generated reverb send. */
(function (AK) {
  'use strict';
  var A = AK.audio = { ctx: null, ready: false, voices: 0 };
  var ctx, master, comp, sfxBus, musBus, revIn, revOut, noiseBuf, last = {}, MAXV = 40;

  function impulse(sec, decay) {
    var rate = ctx.sampleRate, len = Math.floor(rate * sec), buf = ctx.createBuffer(2, len, rate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch), lp = 0;
      for (var i = 0; i < len; i++) {
        var n = Math.random() * 2 - 1; lp += (n - lp) * 0.35;           // darker tail = warmer room
        d[i] = lp * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }
  A.init = function () {
    if (ctx) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC({ latencyHint: 'interactive' });
    } catch (e) { return false; }
    A.ctx = ctx;
    master = ctx.createGain(); master.gain.value = 1;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.005; comp.release.value = 0.18;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); musBus = ctx.createGain();
    sfxBus.connect(master); musBus.connect(master);
    revIn = ctx.createGain(); revIn.gain.value = 1;
    var conv = ctx.createConvolver(); conv.buffer = impulse(2.1, 2.6);
    revOut = ctx.createGain(); revOut.gain.value = 0.42;
    revIn.connect(conv); conv.connect(revOut); revOut.connect(master);
    var nb = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), nd = nb.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    noiseBuf = nb;
    A.master = master; A.musBus = musBus; A.sfxBus = sfxBus; A.revIn = revIn; A.noiseBuf = noiseBuf; A.comp = comp;
    A.ready = true; A.applyVolumes();
    AK.bus.emit('audio:ready');
    return true;
  };
  A.resume = function () { if (ctx && ctx.state !== 'running') { try { return ctx.resume(); } catch (e) { /* ignore */ } } return null; };
  A.suspend = function () { if (ctx && ctx.state === 'running') { try { ctx.suspend(); } catch (e) { /* ignore */ } } };
  A.now = function () { return ctx ? ctx.currentTime : 0; };
  A.applyVolumes = function () {
    if (!ctx || !AK.S) return;
    var t = ctx.currentTime, s = AK.S.settings;
    sfxBus.gain.setTargetAtTime(Math.pow(s.sfx, 1.4), t, 0.04);
    musBus.gain.setTargetAtTime(Math.pow(s.music, 1.4) * 0.62, t, 0.08);
  };
  A.duck = function (to, ms) {
    if (!ctx) return; var t = ctx.currentTime, base = Math.pow(AK.S.settings.music, 1.4) * 0.62;
    musBus.gain.cancelScheduledValues(t); musBus.gain.setTargetAtTime(base * to, t, 0.03); musBus.gain.setTargetAtTime(base, t + (ms || 600) / 1000, 0.25);
  };

  /* ---- voice helpers ---- */
  function tone(type, f, dur, vol, delay, o) {
    if (!ctx || A.voices > MAXV) return;
    o = o || {};
    var t0 = ctx.currentTime + (delay || 0) + 0.004, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    if (o.det) osc.detune.value = o.det;
    if (o.vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = f * 0.02; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    var a = o.a == null ? 0.004 : o.a;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var out = osc;
    if (o.lp) { var fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); out = fl; }
    out.connect(g); g.connect(o.dest || sfxBus);
    if (o.send) { var s = ctx.createGain(); s.gain.value = o.send; g.connect(s); s.connect(revIn); }
    A.voices++; osc.onended = function () { A.voices--; };
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function noise(dur, vol, delay, o) {
    if (!ctx || A.voices > MAXV) return;
    o = o || {};
    var t0 = ctx.currentTime + (delay || 0) + 0.004, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.to), t0 + dur);
    f.Q.value = o.q || 1;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + (o.a || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(o.dest || sfxBus);
    if (o.send) { var s = ctx.createGain(); s.gain.value = o.send; g.connect(s); s.connect(revIn); }
    A.voices++; src.onended = function () { A.voices--; };
    src.start(t0, Math.random() * (noiseBuf.duration - dur - 0.1)); src.stop(t0 + dur + 0.05);
  }
  A.tone = tone; A.noise = noise;
  function arp(type, freqs, step, dur, vol, o) { freqs.forEach(function (f, i) { tone(type, f, dur, vol, i * step, o); }); }

  var S = {
    tap: function () { tone('square', 760, 0.05, 0.06, 0, { to: 520 }); },
    tap2: function () { tone('triangle', 540, 0.07, 0.11, 0, { to: 440 }); },
    confirm: function () { tone('square', 660, 0.06, 0.07); tone('square', 990, 0.1, 0.07, 0.06); },
    back: function () { tone('square', 520, 0.09, 0.06, 0, { to: 320 }); },
    toggle: function () { tone('triangle', 880, 0.05, 0.1); tone('triangle', 1180, 0.07, 0.1, 0.05); },
    tab: function () { tone('triangle', 620, 0.07, 0.1, 0, { to: 740 }); },
    open: function () { tone('triangle', 300, 0.16, 0.1, 0, { to: 720, send: 0.2 }); },
    close: function () { tone('triangle', 720, 0.14, 0.08, 0, { to: 300 }); },
    choose: function () { tone('square', 440, 0.05, 0.06); tone('square', 660, 0.08, 0.06, 0.05); },
    coin: function () { tone('square', 988, 0.06, 0.07); tone('square', 1319, 0.26, 0.07, 0.06, { send: 0.2 }); },
    gem: function () { arp('triangle', [1568, 2093, 2637], 0.055, 0.24, 0.09, { send: 0.5 }); },
    xp: function () { arp('triangle', [523, 659, 784], 0.05, 0.1, 0.09); },
    levelup: function () { arp('square', [523, 659, 784, 1047], 0.09, 0.16, 0.06, { send: 0.3 }); tone('triangle', 262, 0.8, 0.12, 0, { send: 0.4 }); tone('triangle', 392, 0.7, 0.1, 0.2); },
    claim: function () { S.coin(); setTimeout(S.gem, 120); },
    buy: function () { S.coin(); tone('square', 1568, 0.1, 0.05, 0.14); },
    equip: function () { tone('square', 700, 0.05, 0.06); arp('triangle', [1046, 1318], 0.05, 0.12, 0.08, { send: 0.3 }); },
    unlock: function () { arp('triangle', [392, 523, 659, 784, 1047], 0.06, 0.16, 0.09, { send: 0.4 }); },
    ach: function () { arp('square', [784, 1047, 1319, 1568, 2093], 0.08, 0.2, 0.055, { send: 0.35 }); tone('triangle', 523, 0.7, 0.1, 0.05, { send: 0.4 }); tone('triangle', 659, 0.7, 0.08, 0.05); },
    error: function () { tone('sawtooth', 170, 0.2, 0.08, 0, { to: 90, lp: 900 }); },
    locked: function () { tone('square', 210, 0.05, 0.07); tone('square', 190, 0.07, 0.07, 0.07); },
    flame: function () { noise(0.55, 0.2, 0, { f: 400, to: 2600, q: 0.8, a: 0.12, send: 0.3 }); tone('triangle', 90, 0.5, 0.18, 0, { to: 150 }); },
    flameLow: function () { noise(0.6, 0.15, 0, { type: 'lowpass', f: 1400, to: 200, a: 0.05 }); },
    crackle: function () { for (var i = 0; i < 7; i++) noise(0.03, 0.1, Math.random() * 0.45, { type: 'highpass', f: 2500 + Math.random() * 3000, q: 0.5, a: 0.002 }); },
    burn: function () { noise(0.7, 0.2, 0, { f: 900, to: 240, q: 0.9, a: 0.05, send: 0.2 }); S.crackle(); tone('sawtooth', 140, 0.5, 0.05, 0, { to: 60, lp: 500 }); },
    dice: function () { for (var i = 0; i < 6; i++) { var d = i * (0.06 + i * 0.012); noise(0.04, 0.14, d, { f: 2200 + i * 150, q: 3, a: 0.002 }); tone('triangle', 380 + Math.random() * 200, 0.04, 0.05, d); } },
    success: function () { arp('square', [523, 659, 784], 0.07, 0.1, 0.065); tone('triangle', 262, 0.4, 0.1, 0, { send: 0.3 }); },
    fail: function () { arp('square', [392, 330, 262], 0.11, 0.14, 0.06, { det: -15 }); tone('triangle', 131, 0.5, 0.09, 0.05); },
    crit: function () { S.success(); arp('triangle', [2093, 2637, 3136], 0.06, 0.25, 0.07, { send: 0.5 }); noise(0.3, 0.08, 0, { type: 'highpass', f: 4000, to: 9000, a: 0.05 }); },
    critFail: function () { tone('sawtooth', 110, 0.5, 0.1, 0, { to: 55, lp: 600 }); noise(0.3, 0.2, 0, { type: 'lowpass', f: 500, to: 80, a: 0.01 }); },
    thud: function () { tone('sine', 95, 0.2, 0.3, 0, { to: 40 }); noise(0.12, 0.14, 0, { type: 'lowpass', f: 600, to: 120, a: 0.005 }); },
    thunder: function () { noise(1.5, 0.32, 0, { type: 'lowpass', f: 450, to: 60, a: 0.04, send: 0.5 }); tone('sine', 52, 1.3, 0.25, 0.05, { to: 34 }); },
    wind: function () { noise(1.6, 0.1, 0, { f: 500, to: 900, q: 0.6, a: 0.6, send: 0.3 }); },
    door: function () { noise(0.09, 0.2, 0, { type: 'lowpass', f: 700, to: 200, a: 0.004 }); tone('sine', 120, 0.14, 0.2, 0, { to: 60 }); },
    step: function () { noise(0.05, 0.1, 0, { type: 'lowpass', f: 700, to: 300, a: 0.004 }); },
    page: function () { noise(0.14, 0.07, 0, { type: 'highpass', f: 2600, to: 6000, a: 0.04 }); },
    heartbeat: function () { tone('sine', 56, 0.14, 0.34, 0, { to: 40 }); tone('sine', 46, 0.16, 0.24, 0.2, { to: 36 }); },
    whisper: function () { for (var i = 0; i < 5; i++) noise(0.18, 0.045, i * 0.14, { f: 2200 + Math.random() * 1600, q: 2, a: 0.05, send: 0.5 }); },
    howl: function () { tone('sine', 300, 0.95, 0.09, 0, { to: 520, vib: 6, a: 0.25, send: 0.5 }); tone('sine', 520, 0.9, 0.07, 0.6, { to: 340, vib: 6, a: 0.2, send: 0.5 }); },
    tick: function () { tone('square', 1200, 0.02, 0.05); },
    type: function () { tone('square', 380 + Math.random() * 280, 0.02, 0.022); },
    stinger: function () { [98, 104, 147].forEach(function (f) { tone('sawtooth', f, 0.8, 0.07, 0, { lp: 700, send: 0.4 }); }); noise(0.7, 0.14, 0, { f: 300, to: 1500, q: 0.7, a: 0.4 }); S.thud(); },
    card: function () { noise(0.1, 0.07, 0, { type: 'highpass', f: 3000, to: 7000, a: 0.03 }); arp('triangle', [880, 1175], 0.06, 0.14, 0.07, { send: 0.3 }); },
    rest: function () { arp('triangle', [262, 392, 330], 0.25, 1.2, 0.07, { send: 0.5 }); },
    ending: function () { [262, 330, 392, 523].forEach(function (f, i) { tone('triangle', f, 2.4, 0.08, i * 0.08, { send: 0.7, a: 0.2 }); }); },
    sword: function () { noise(0.2, 0.16, 0, { type: 'highpass', f: 2400, to: 7000, a: 0.01 }); tone('square', 1800, 0.06, 0.04, 0.02, { to: 900 }); },
    lullaby: function () { arp('triangle', [523, 440, 392, 330], 0.22, 0.5, 0.07, { send: 0.6, vib: 5 }); },
    tension: function () { tone('sawtooth', 70, 1.2, 0.07, 0, { to: 90, lp: 300, a: 0.5 }); }
  };
  A.names = Object.keys(S);
  A.sfx = function (name) {
    if (!ctx || !AK.S || AK.S.settings.sfx <= 0.001) return;
    var f = S[name]; if (!f) return;
    var t = performance.now(); if (last[name] && t - last[name] < (name === 'type' ? 36 : 28)) return; last[name] = t;
    if (ctx.state === 'suspended') A.resume();
    try { f(); } catch (e) { console.warn('[audio]', name, e); }
  };
  AK.bus.on('app:hidden', function () { A.suspend(); });
  AK.bus.on('app:visible', function () { if (A.ready) A.resume(); });
})(window.AK = window.AK || {});
