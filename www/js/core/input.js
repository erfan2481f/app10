/* Device-level input: Android back button, visibility pause, zoom/context-menu guards, keyboard shortcuts for desktop testing. */
(function (AK) {
  'use strict';
  var inp = AK.input = {};
  inp.init = function () {
    var App = AK.u.env.plugin('App');
    try { if (App && App.addListener) App.addListener('backButton', function () { AK.ui.back(); }); } catch (e) { /* not native */ }
    /* browser fallback: keep one history entry so the back gesture is ours */
    try {
      history.replaceState({ ak: 1 }, ''); history.pushState({ ak: 2 }, '');
      window.addEventListener('popstate', function () { AK.ui.back(); try { history.pushState({ ak: 2 }, ''); } catch (e) { /* ignore */ } });
    } catch (e) { /* ignore */ }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { AK.store.flush(); AK.bus.emit('app:hidden'); } else AK.bus.emit('app:visible');
    });
    window.addEventListener('pagehide', function () { AK.store.flush(); });
    if (App && App.addListener) { try { App.addListener('appStateChange', function (s) { if (s && s.isActive === false) { AK.store.flush(); AK.bus.emit('app:hidden'); } else AK.bus.emit('app:visible'); }); } catch (e) { /* ignore */ } }
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); });
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'Escape') { AK.ui.back(); return; }
      if (/^[1-9]$/.test(e.key)) AK.bus.emit('key:choice', +e.key - 1);
      else if (e.key === ' ' || e.key === 'Enter') AK.bus.emit('key:next');
    });
  };
})(window.AK = window.AK || {});
