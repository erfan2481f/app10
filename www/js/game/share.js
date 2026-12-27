/* Share cards drawn on a canvas, sent through Capacitor Share + Filesystem (inside try/catch), with browser fallbacks. */
(function (AK) {
  'use strict';
  var Sh = AK.share = {}, ST = AK.story, t = AK.t, num = AK.i18n.num;
  AK.i18n.add([['share.end', 'در «اخگر» به پایانِ «{name}» رسیدم؛ امتیازم {score}.', 'In Akhgar I reached the ending “{name}” with a score of {score}.'], ['share.profile', 'در «اخگر» سطح {lv} هستم و {cards} کارتِ خاطره دارم.', 'In Akhgar I am level {lv} with {cards} memory cards.'],
    ['share.saved', 'تصویر آماده شد', 'Image ready'], ['share.fail', 'اشتراک‌گذاری ممکن نشد', 'Sharing was not possible']]);
  var lang = function () { return AK.i18n.lang(); }, nm = function (o) { return lang() === 'en' ? o.en : o.fa; };
  var FONT = '"Vazirmatn","Noto Sans Arabic","Noto Naskh Arabic","Segoe UI",system-ui,sans-serif';
  function themeColors() { var cs = getComputedStyle(document.body); return { bg: cs.getPropertyValue('--ink').trim() || '#0d0b1a', panel: cs.getPropertyValue('--night').trim() || '#17142e', line: cs.getPropertyValue('--line').trim() || '#4a3a86', text: cs.getPropertyValue('--text').trim() || '#f3e7c9', acc: cs.getPropertyValue('--accent').trim() || '#ff8a3d', acc2: cs.getPropertyValue('--accent2').trim() || '#ffd166', muted: cs.getPropertyValue('--muted').trim() || '#a9a3bd' }; }
  function text(ctx, s, x, y, size, color, weight) { ctx.font = (weight || 700) + ' ' + size + 'px ' + FONT; ctx.fillStyle = color; ctx.direction = lang() === 'fa' ? 'rtl' : 'ltr'; ctx.textAlign = 'center'; ctx.fillText(s, x, y); }
  function frame(ctx, W, H, c) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c.panel); g.addColorStop(1, c.bg); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = c.line; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
  }
  Sh.card = function (kind, d) {
    var W = 1080, H = 1350, cv = document.createElement('canvas'), ctx; cv.width = W; cv.height = H; ctx = cv.getContext('2d'); var c = themeColors(); frame(ctx, W, H, c);
    var art, title, lines, sub;
    if (kind === 'end') {
      var bg = AK.endBg(d.ending, d.act); art = AK.Scene.snapshot({ bg: bg, party: d.alive || [], you: d.tv || 'ava', flame: Math.max(18, d.fl || 60), tn: 0.3, flameId: AK.S.settings.flame });
      var e = ST.endings[d.ending]; title = e ? nm(e) : ''; sub = e ? t('tone.' + e.tone) : '';
      lines = [t('end.score') + ': ' + num(d.score), t('end.days') + ': ' + num(d.day), t('end.alive') + ': ' + num((d.alive || []).length)];
    } else {
      art = AK.Scene.snapshot({ bg: 'camp', you: AK.S.sel.traveler, flame: 88, tn: 0.15, flameId: AK.S.settings.flame }); title = AK.S.profile.name || t('me.name'); sub = t('me.level', { n: num(AK.S.prog.level) });
      lines = [t('hall.cards') + ': ' + num(Object.keys(AK.S.cards).length) + ' / ' + num(ST.cardList.length), t('hall.badges') + ': ' + num(AK.ach.owned()) + ' / ' + num(AK.ach.count()), t('st.best') + ': ' + num(AK.S.stats.bestScore)];
    }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(art, 0, 0, art.width, art.height, 36, 150, W - 72, Math.round((W - 72) * 9 / 16));
    ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.strokeRect(36, 150, W - 72, Math.round((W - 72) * 9 / 16));
    text(ctx, t('app.name'), W / 2, 112, 84, c.acc2, 800);
    var y = 150 + Math.round((W - 72) * 9 / 16) + 110; text(ctx, title, W / 2, y, 76, c.text, 800); y += 64; text(ctx, sub, W / 2, y, 40, c.acc, 700);
    y += 100; lines.forEach(function (s) { text(ctx, s, W / 2, y, 44, c.text, 600); y += 66; });
    text(ctx, t('app.tag'), W / 2, H - 70, 34, c.muted, 600);
    return cv;
  };
  Sh.send = function (cv, msg) {
    var Share = AK.u.env.plugin('Share'), FS = AK.u.env.plugin('Filesystem'), url = cv.toDataURL('image/png'), b64 = url.split(',')[1];
    function fallback() {
      try { var a = document.createElement('a'); a.href = url; a.download = 'akhgar.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a); } catch (e) { /* ignore */ }
      AK.ui.copy(msg).then(function () { AK.ui.toast(t('share.saved'), { icon: 'share', kind: 'gain' }); });
    }
    var p;
    try {
      if (Share && FS) p = FS.writeFile({ path: 'akhgar-' + Date.now() + '.png', data: b64, directory: 'CACHE' }).then(function (r) { return Share.share({ title: t('app.name'), text: msg, url: r.uri, dialogTitle: t('app.name') }); });
      else if (navigator.canShare && cv.toBlob) p = new Promise(function (res, rej) { cv.toBlob(function (b) { try { var f = new File([b], 'akhgar.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: msg }).then(res, rej); else rej(new Error('nofiles')); } catch (e) { rej(e); } }, 'image/png'); });
      else p = Promise.reject(new Error('noshare'));
    } catch (e) { p = Promise.reject(e); }
    return p.then(function () { return true; }, function () { fallback(); return false; });
  };
  Sh.end = function (sm) { var e = ST.endings[sm.ending]; return Sh.send(Sh.card('end', sm), t('share.end', { name: e ? nm(e) : '', score: num(sm.score) })); };
  Sh.profile = function () { return Sh.send(Sh.card('profile', {}), t('share.profile', { lv: num(AK.S.prog.level), cards: num(Object.keys(AK.S.cards).length) })); };
})(window.AK = window.AK || {});
