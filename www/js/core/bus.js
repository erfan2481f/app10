(function (AK) {
  'use strict';
  var h = {};
  AK.bus = {
    on: function (e, fn) { (h[e] = h[e] || []).push(fn); return function () { AK.bus.off(e, fn); }; },
    off: function (e, fn) { if (h[e]) h[e] = h[e].filter(function (f) { return f !== fn; }); },
    once: function (e, fn) { var off = AK.bus.on(e, function (d) { off(); fn(d); }); return off; },
    emit: function (e, d) { (h[e] || []).slice().forEach(function (f) { try { f(d); } catch (err) { console.error('[bus]', e, err); } }); },
    count: function (e) { return (h[e] || []).length; }
  };
})(window.AK = window.AK || {});
