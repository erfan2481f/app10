(function (AK) {
  'use strict';
  var D = { fa: {}, en: {} }, lang = 'fa', warned = {}, nf = {};
  function add(list) { for (var i = 0; i < list.length; i++) { D.fa[list[i][0]] = list[i][1]; D.en[list[i][0]] = list[i][2]; } }
  function t(key, vars) {
    var s = D[lang][key];
    if (s === undefined) { s = D.fa[key]; if (s === undefined) { if (!warned[key]) { warned[key] = 1; console.warn('[i18n] missing', key); } return key; } }
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
    return s;
  }
  function num(n) {
    var f = nf[lang];
    if (f === undefined) { try { f = nf[lang] = new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US'); } catch (e) { f = nf[lang] = null; } }
    n = Math.round(n * 100) / 100;
    return f ? f.format(n) : String(n);
  }
  function digits(s) { return lang === 'fa' ? AK.u.toFa(s) : String(s); }
  function setLang(l) {
    lang = l === 'en' ? 'en' : 'fa';
    var h = document.documentElement; h.lang = lang; h.dir = lang === 'fa' ? 'rtl' : 'ltr';
    if (AK.S) AK.S.settings.lang = lang;
    AK.bus.emit('lang', lang);
  }
  /* pick the text field of a content object by language: {fa,en} */
  function pick(o) { if (o == null) return ''; if (typeof o === 'string') return o; return o[lang] != null ? o[lang] : o.fa; }
  AK.i18n = { add: add, t: t, num: num, digits: digits, setLang: setLang, pick: pick, dict: D, lang: function () { return lang; } };
  AK.t = t;
})(window.AK = window.AK || {});
