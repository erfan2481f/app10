/* Adaptive chiptune, generated live: pad + bass + melody + percussion/heartbeat.
   Scales use a quarter-flat second (Shur colour). Tension raises tempo and drums; a dying flame brings a heartbeat and muffles the sound. */
(function (AK) {
  'use strict';
  var M = AK.music = { stats: { notes: 0, bars: 0 } };
  var SHUR = [0, 1.5, 3, 5, 7, 8, 10], CHAHAR = [0, 1.5, 4, 5, 7, 8.5, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], MAHUR = [0, 2, 4, 5, 7, 9, 11];
  var MOODS = {
    menu: { bpm: 72, root: 146.83, sc: SHUR, prog: [0, 5, 3, 0], arp: 0.35, drums: 0, lead: 'triangle' },
    embers: { bpm: 86, root: 146.83, sc: SHUR, prog: [0, 3, 6, 0], arp: 0.55, drums: 0.3, lead: 'square' },
    sand: { bpm: 76, root: 130.81, sc: CHAHAR, prog: [0, 1, 0, 4], arp: 0.45, drums: 0.35, lead: 'square' },
    snow: { bpm: 60, root: 164.81, sc: MINOR, prog: [0, 5, 2, 4], arp: 0.3, drums: 0, lead: 'sine' },
    rain: { bpm: 80, root: 123.47, sc: MINOR, prog: [0, 6, 5, 4], arp: 0.6, drums: 0.2, lead: 'triangle' },
    ash: { bpm: 66, root: 110.0, sc: SHUR, prog: [0, 1, 0, 6], arp: 0.3, drums: 0.15, lead: 'sine' },
    camp: { bpm: 64, root: 146.83, sc: MAHUR, prog: [0, 3, 4, 0], arp: 0.5, drums: 0, lead: 'triangle' },
    end: { bpm: 70, root: 130.81, sc: MAHUR, prog: [0, 4, 3, 0], arp: 0.45, drums: 0, lead: 'triangle' }
  };
  M.MOODS = MOODS;
  var cur = 'menu', want = 'menu', tn = 0.2, fl = 90, timer = 0, nextT = 0, step = 0, filt = null, bus = null, rng = null, voices = 0;
  function ctx() { return AK.audio.ctx; }
  function degree(m, d, oct) { var n = m.sc.length, o = Math.floor(d / n); return m.root * Math.pow(2, (m.sc[((d % n) + n) % n] + 12 * (o + (oct || 0))) / 12); }
  function ensureGraph() {
    if (bus) return true;
    var c = ctx(); if (!c || !AK.audio.musBus) return false;
    filt = c.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 5200; bus = c.createGain(); bus.gain.value = 0.9;
    bus.connect(filt); filt.connect(AK.audio.musBus); var send = c.createGain(); send.gain.value = 0.18; filt.connect(send); if (AK.audio.revIn) send.connect(AK.audio.revIn);
    return true;
  }
  function note(type, f, t, dur, vol, o) {
    if (voices > 28) return; o = o || {};
    var c = ctx(), osc = c.createOscillator(), g = c.createGain(), a = o.a || 0.008;
    osc.type = type; osc.frequency.setValueAtTime(f, t); if (o.det) osc.detune.setValueAtTime(o.det, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, dur * (o.hold || 0.3))); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(bus); voices++; osc.onended = function () { voices--; }; osc.start(t); osc.stop(t + dur + 0.02); M.stats.notes++;
  }
  function hat(t, vol, dur, freq) {
    var c = ctx(), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); if (!AK.audio.noiseBuf) return;
    s.buffer = AK.audio.noiseBuf; f.type = 'highpass'; f.frequency.value = freq || 6500; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 3); s.stop(t + dur + 0.02); M.stats.notes++;
  }
  /* one sixteenth-note step; 16 steps = a bar */
  function playStep(m, t, s, sp) {
    var bar = Math.floor(step / 16), root = m.prog[bar % m.prog.length], beat = s % 4 === 0;
    if (s === 0) {
      M.stats.bars++; rng = AK.rngFor('mus:' + cur + ':' + (bar % 8));
      var len = sp * 16;                                                              /* layer 1: pad chord */
      [0, 2, 4].forEach(function (k, i) { note(i === 1 ? 'triangle' : 'sawtooth', degree(m, root + k, 0), t, len * 0.98, 0.022, { a: len * 0.25, hold: 0.7, det: i === 2 ? 6 : -4 }); });
    }
    if (s === 0 || s === 8 || (tn > 0.55 && (s === 4 || s === 12)) || (tn > 0.75 && s === 14))                  /* layer 2: bass */
      note('triangle', degree(m, root, -1), t, sp * 3.4, 0.11, { hold: 0.2 });
    if (s % 2 === 0 && rng.next() < m.arp * (0.55 + tn * 0.7)) {                                                /* layer 3: melody */
      var shape = [0, 2, 4, 7, 5, 3, 1, 6], d = root + shape[(s / 2 + (rng.next() < 0.3 ? rng.int(0, 2) : 0)) % 8];
      note(m.lead, degree(m, d, 1), t, sp * (beat ? 2.6 : 1.6), m.lead === 'square' ? 0.028 : 0.05, { a: m.lead === 'sine' ? 0.03 : 0.006 });
    }
    var dr = m.drums + Math.max(0, tn - 0.4);                                                                   /* layer 4: percussion */
    if (dr > 0.2 && s % 4 === 2) hat(t, 0.018 + dr * 0.03, 0.05);
    if (dr > 0.45 && s % 2 === 1 && rng.next() < 0.4) hat(t, 0.012, 0.03, 9000);
    if (dr > 0.6 && (s === 0 || s === 10)) note('sine', 110, t, 0.18, 0.16, { to: 45 });
    if (dr > 0.75 && s === 8) hat(t, 0.06, 0.14, 2200);
    if (fl < 25 && (s === 0 || s === 2 || s === 8 || s === 10)) note('sine', s % 8 === 0 ? 62 : 52, t, 0.16, s % 8 === 0 ? 0.22 : 0.16, { to: 38 });
  }
  function tick() {
    var c = ctx(); if (!c || !bus || c.state !== 'running') return;
    if (!AK.S || AK.S.settings.music <= 0.001) { nextT = 0; return; }
    if (nextT < c.currentTime) nextT = c.currentTime + 0.05;
    while (nextT < c.currentTime + 0.35) {
      if (step % 16 === 0 && want !== cur) cur = want;                    /* change mood only on a bar line */
      var m = MOODS[cur], bpm = m.bpm * (1 + Math.max(0, tn - 0.4) * 0.35), sp = 60 / bpm / 4;
      playStep(m, nextT, step % 16, sp);
      nextT += sp; step++;
    }
  }
  M.setMood = function (mood, tension, flame) {
    if (mood && MOODS[mood]) want = mood;
    if (tension != null) tn = Math.max(0, Math.min(1, tension));
    if (flame != null) fl = flame;
    if (filt && ctx()) filt.frequency.setTargetAtTime(fl < 25 ? 1400 : fl < 45 ? 2800 : 5200, ctx().currentTime, 0.6);
  };
  M.state = function () { return { mood: cur, want: want, tn: tn, fl: fl, running: !!timer }; };
  M.start = function () { if (timer || !ensureGraph()) return; nextT = 0; timer = setInterval(tick, 90); };
  M.stop = function () { clearInterval(timer); timer = 0; nextT = 0; };
  AK.bus.on('audio:ready', function () { M.start(); });
  AK.bus.on('app:hidden', function () { M.stop(); });
  AK.bus.on('app:visible', function () { if (AK.audio.ready) M.start(); });
})(window.AK = window.AK || {});
