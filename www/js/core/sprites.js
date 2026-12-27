/* Characters, companions, creatures: composed from shapes, outlined automatically (pixel look, tiny token cost). */
(function (AK) {
  'use strict';
  var P = AK.pixel, SP = AK.sprites = {}, DEF = {}, cache = {};
  function sc(shapes, k) {
    return shapes.map(function (s) {
      var t = s.slice(), i;
      switch (s[0]) {
        case 'c': t[1] *= k; t[2] *= k; t[3] *= k; break;
        case 'e': case 'r': t[1] *= k; t[2] *= k; t[3] *= k; t[4] *= k; break;
        case 'p': t[1] = s[1].map(function (v) { return v * k; }); break;
        case 'l': for (i = 1; i <= 5; i++) t[i] *= k; break;
      }
      return t;
    });
  }
  function human(o) {
    var skin = o.skin || 'e', coat = o.coat, hair = o.hair || 'B', acc = o.acc || 'y', st = o.style || 'short', sh = [];
    sh.push(['r', 4.6, 15, 2.2, 4.8, 'd'], ['r', 7.4, 15, 2.2, 4.8, 'd']);
    sh.push(['l', 4.2, 8.8, 2.6, 13, 1.8, coat]);
    sh.push(['p', [4, 7.6, 10, 7.6, 11.3, 15.6, 2.7, 15.6], coat]);
    sh.push(['r', 3.4, 12.4, 7.2, 1.1, acc]);
    sh.push(['l', 9.8, 8.8, 11.8, 12.6, 1.8, coat]);
    sh.push(['c', 7, 4.4, 3, skin]);
    if (st === 'hood') { sh.push(['p', [3, 5.4, 3.6, 1.4, 7, -0.2, 10.4, 1.4, 11, 5.4, 10.2, 8.4, 3.8, 8.4], coat], ['c', 7, 4.9, 2.2, skin]); }
    else {
      if (st !== 'bald') sh.push(['e', 7, 2.8, 3.3, 2.1, hair]);
      if (st === 'long') sh.push(['r', 3.8, 3, 1.5, 5.6, hair], ['r', 8.7, 3, 1.5, 5.6, hair]);
      if (st === 'bun') sh.push(['c', 7, 0.8, 1.4, hair]);
      if (st === 'cap') sh.push(['r', 3.4, 2.3, 7.2, 1, coat], ['r', 4.4, 0.2, 5.2, 2.2, coat]);
      if (st === 'bald') sh.push(['r', 3.8, 3.6, 1, 2.2, hair], ['r', 9.2, 3.6, 1, 2.2, hair]);
    }
    sh.push(['r', 5.5, 4.3, 1, 1, 'k'], ['r', 8, 4.3, 1, 1, 'k']);
    if (o.beard) sh.push(['p', [4.4, 6, 9.6, 6, 8.6, 9.4, 7, 10.2, 5.4, 9.4], o.beard === true ? 'p' : o.beard]);
    if (o.cane) sh.push(['l', 12, 10, 12.6, 19.4, 1.2, 'b']);
    if (o.sword) sh.push(['l', 2.6, 12, 0.8, 17.4, 1.2, 'a']);
    return sh;
  }
  function dog() {
    return [['l', 2.2, 5.4, 0.6, 2.6, 1.2, 'd'], ['r', 3.4, 8, 1.4, 3, 'd'], ['r', 5.6, 8.4, 1.4, 2.6, 'd'], ['r', 9, 8.4, 1.4, 2.6, 'd'], ['r', 11, 8, 1.4, 3, 'd'], ['e', 7, 6.5, 5, 2.8, 'd'], ['r', 4, 5, 6, 0.8, 'A'], ['c', 12.6, 4.6, 2.4, 'd'], ['r', 13.6, 5, 2.2, 1.6, 'd'], ['p', [11.2, 3.4, 11.6, 0.8, 13, 2.6], 'd'], ['p', [13, 2.8, 14.2, 0.8, 14.6, 3.4], 'd'], ['r', 13, 4, 0.9, 0.9, 'Y']];
  }
  function hound() {
    return [['r', 3, 11, 2, 5, 'd'], ['r', 7, 11.5, 2, 4.5, 'd'], ['r', 15, 11.5, 2, 4.5, 'd'], ['r', 19, 11, 2, 5, 'd'], ['e', 12, 8.5, 10, 5, 'd'],
      ['p', [3, 5.5, 5, 1.5, 7.4, 4.8, 9.6, 1, 12, 4.6, 14.4, 0.6, 16.6, 4.6, 19, 2, 19.6, 6], 'V'], ['l', 2.5, 7, 0, 3, 2, 'd'],
      ['c', 22.5, 5.6, 4, 'd'], ['r', 23, 6.4, 4.4, 3, 'd'], ['p', [20.4, 3, 20.6, -0.6, 23, 2], 'd'], ['p', [24, 2, 26, -0.4, 26, 3.4], 'd'], ['r', 24, 8.6, 3.6, 0.8, 'p']];
  }
  function shade() {
    return [['p', [6, 0, 10, 4, 11, 12, 9.6, 17.4, 8.4, 14.6, 6, 20, 3.6, 14.6, 2.4, 17.4, 1, 12, 2, 4], 'n'], ['p', [6, 2, 8.6, 5, 9.4, 12, 6, 17, 2.6, 12, 3.4, 5], 'V']];
  }
  function herald() {
    return [['p', [17, 0, 25, 6, 30, 20, 33, 46, 1, 46, 4, 20, 9, 6], 'n'], ['p', [17, 4, 22, 9, 26, 22, 29, 44, 5, 44, 8, 22, 12, 9], 'k'], ['p', [17, 0, 20, 3, 17, 8, 14, 3], 'V'],
      ['l', 6, 22, 3, 40, 2, 'V'], ['l', 28, 22, 31, 40, 2, 'V'], ['r', 12, 12, 4, 4, 'd'], ['r', 20, 12, 4, 4, 'd'], ['p', [8, 30, 12, 24, 17, 31, 22, 24, 26, 30, 17, 46], 'V']];
  }
  var LOOK = {
    simin: { coat: 'n', hair: 'k', style: 'hood', acc: 'm' }, bahram: { coat: 'A', hair: 'a', style: 'short', acc: 'r', beard: true, sword: true },
    nasim: { coat: 'p', hair: 'B', style: 'long', acc: 'm' }, mahak: { coat: 'm', hair: 'B', style: 'bun', acc: 'y' },
    ostad: { coat: 'b', hair: 'p', style: 'bald', acc: 'B', beard: true, cane: true }
  };
  DEF.simin = { shapes: human(LOOK.simin), w: 14, h: 20 }; DEF.bahram = { shapes: human(LOOK.bahram), w: 14, h: 20 };
  DEF.nasim = { shapes: human(LOOK.nasim), w: 14, h: 20 }; DEF.ostad = { shapes: human(LOOK.ostad), w: 14, h: 20 };
  DEF.mahak = { shapes: sc(human(LOOK.mahak), 0.72), w: 11, h: 15 };
  DEF.zoghal = { shapes: dog(), w: 16, h: 11 }; DEF.pup = { shapes: sc(dog(), 0.62), w: 11, h: 8 };
  DEF.hound = { shapes: hound(), w: 28, h: 17, emit: [[23, 4, 2, 1, '#ff4a4a'], [26, 4, 1, 1, '#ff4a4a']], big: true };
  DEF.shade = { shapes: shade(), w: 12, h: 21, emit: [[4, 7, 1, 2, '#e6b8ff'], [7, 7, 1, 2, '#e6b8ff']], sway: true, lift: 3 };
  DEF.seller = { shapes: human({ coat: 'T', hair: 'a', style: 'cap', acc: 'y', beard: 'a' }).concat([['r', 6, 9, 2, 2, 'y']]), w: 14, h: 20 };
  DEF.herald = { shapes: herald(), w: 34, h: 47, emit: [[13, 13, 2, 2, '#bfe4ff'], [21, 13, 2, 2, '#bfe4ff']], sway: true, big: true, lift: 0 };
  DEF.hermit = { shapes: human({ coat: 'a', hair: 'w', style: 'bald', acc: 's', beard: 'w', cane: true }), w: 14, h: 20 };
  DEF.guard = { shapes: human({ coat: 'V', hair: 'k', style: 'hood', acc: 'y', cane: true }), w: 14, h: 20 };
  DEF.sepehr = { shapes: human({ coat: 'R', hair: 'a', style: 'cap', acc: 'y', cane: true }), w: 14, h: 20 };
  DEF.captain = { shapes: human({ coat: 'G', hair: 'B', style: 'bun', acc: 'r' }), w: 14, h: 20 };
  DEF.keeper = { shapes: human({ coat: 'l', hair: 'Y', style: 'long', acc: 'y' }).concat([['p', [3.4, 15.6, 10.6, 15.6, 12, 19.6, 2, 19.6], 'l']]), w: 14, h: 20, emit: [[6, 9, 3, 3, '#fff4c8']], sway: true, lift: 1 };
  SP.look = LOOK; SP.human = human; SP.scale = sc; SP.DEF = DEF;
  SP.def = function (id) {
    if (DEF[id]) return DEF[id];
    var m = /^tv:(\w+)$/.exec(id);
    if (m && AK.story.trav[m[1]]) { var l = AK.story.trav[m[1]].look; return (DEF[id] = { shapes: human({ coat: l.coat, hair: l.hair, style: l.style, acc: l.acc }), w: 14, h: 20 }); }
    return DEF.simin;
  };
  SP.get = function (id) {
    if (cache[id]) return cache[id];
    var d = SP.def(id), r = P.raster(d.shapes, d.w, d.h);
    return (cache[id] = { r: r, w: d.w, h: d.h, emit: d.emit || [], sway: d.sway, lift: d.lift || 0, big: d.big, cv: null });
  };
  SP.canvas = function (id) { var g = SP.get(id); return g.cv || (g.cv = P.toCanvas(g.r)); };
  var urls = {};
  SP.url = function (id) { return urls[id] || (urls[id] = SP.canvas(id).toDataURL()); };
  SP.img = function (id, cls) { var g = SP.get(id); return '<img class="px ' + (cls || '') + '" src="' + SP.url(id) + '" width="' + g.w + '" height="' + g.h + '" alt="" draggable="false">'; };
})(window.AK = window.AK || {});
