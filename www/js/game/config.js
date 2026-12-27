/* Static configuration: flags, difficulty, flame colourways, UI themes. */
(function (AK) {
  'use strict';
  var cfg = AK.cfg = {
    PRO: false, VERSION: '1.0.0', BUILD: 1, APP_ID: 'com.fhwwbwlb.app',
    MAXLV: 30, FLAME_MAX: 100, TOTAL_DAYS: 30, SLOTS: 6, DECAY: 3.6,
    DIFFS: [
      { id: 0, fa: 'آرام', en: 'Gentle', decay: 0.75, chk: 1, coin: 0.8, noRR: false },
      { id: 1, fa: 'معمولی', en: 'Standard', decay: 1, chk: 0, coin: 1, noRR: false },
      { id: 2, fa: 'سخت', en: 'Harsh', decay: 1.15, chk: -1, coin: 1.3, noRR: true }
    ],
    FLAMES: [
      { id: 'ember', fa: 'اخگر', en: 'Ember', c: ['#fff1c1', '#ffd166', '#ff8a3d', '#d63a32'], light: [255, 160, 80], price: 0, cur: 'c' },
      { id: 'spirit', fa: 'روحِ آبی', en: 'Blue Spirit', c: ['#e9fbff', '#8fd8ff', '#3d8bff', '#2438a8'], light: [110, 170, 255], price: 120, cur: 'c' },
      { id: 'verdigris', fa: 'زنگارِ سبز', en: 'Verdigris', c: ['#f0ffe6', '#9bf0a5', '#2fbf71', '#146b45'], light: [110, 230, 150], price: 200, cur: 'c' },
      { id: 'violet', fa: 'بنفشه‌ی شب', en: 'Night Violet', c: ['#fbeaff', '#d9a0ff', '#a45cf2', '#5a2aa8'], light: [190, 130, 255], price: 300, cur: 'c' },
      { id: 'moon', fa: 'مهتاب', en: 'Moonlight', c: ['#ffffff', '#e6ecff', '#aebbe8', '#6b79b0'], light: [200, 215, 255], price: 450, cur: 'c' },
      { id: 'gold', fa: 'زرین', en: 'Gilded', c: ['#fffbe0', '#ffe36e', '#ffc21f', '#c78500'], light: [255, 215, 100], price: 8, cur: 'g' },
      { id: 'crimson', fa: 'ارغوانِ خون', en: 'Crimson', c: ['#ffe3e3', '#ff8d8d', '#e5303b', '#7d0f23'], light: [255, 100, 100], price: 15, cur: 'g' },
      { id: 'aurora', fa: 'شفق', en: 'Aurora', c: ['#f0fff8', '#8ff5d0', '#46d1c2', '#6a4bd6'], light: [120, 240, 200], price: 25, cur: 'g', anim: true }
    ],
    THEMES: [
      { id: 'dusk', fa: 'غروب', en: 'Dusk', pv: ['#17142e', '#ff8a3d'], price: 0, cur: 'c' },
      { id: 'phosphor', fa: 'فسفر', en: 'Phosphor', pv: ['#0b2216', '#5dff8a'], price: 150, cur: 'c' },
      { id: 'sepia', fa: 'سپیا', en: 'Sepia', pv: ['#372a1b', '#d9a05b'], price: 200, cur: 'c' },
      { id: 'amber', fa: 'کهربا', en: 'Amber', pv: ['#201405', '#ffb000'], price: 250, cur: 'c' },
      { id: 'gameboy', fa: 'زیتونی', en: 'Olive Handheld', pv: ['#16461a', '#e4ff5e'], price: 350, cur: 'c' },
      { id: 'midnight', fa: 'نیمه‌شب', en: 'Midnight', pv: ['#0b1432', '#6ea8ff'], price: 500, cur: 'c' },
      { id: 'rose', fa: 'گل‌سرخ', en: 'Rose', pv: ['#2e1022', '#ff6fa5'], price: 10, cur: 'g' },
      { id: 'ice', fa: 'یخ', en: 'Ice', pv: ['#0e2230', '#6fe3ff'], price: 20, cur: 'g' }
    ],
    byId: function (list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; },
    /* PRO flag keeps one clean place for lock/unlock logic: owned in save, or everything when PRO is on */
    owned: function (kind, id) { return cfg.PRO || !!(AK.S && AK.S.own[kind] && AK.S.own[kind][id]); },
    diff: function (id) { return cfg.DIFFS[id] || cfg.DIFFS[1]; }
  };
})(window.AK = window.AK || {});
