/* bz-onboarding: loads the modular screens and hands the onboarding panel to src-less root modules.
   One source of truth for the step lives in bz-state.js; each screen is its own file. */
(function () {
  try {
    if (window.__bzModular) return;
    window.__bzModular = 1;
    var files = [
      '/state/step.js?v=3',
      '/screens/message.js?v=3',
      '/screens/key.js?v=3',
      '/screens/identity.js?v=3',
      '/core/router.js?v=3',
    ];
    (function next(i) {
      if (i >= files.length) {
        setTimeout(start, 300);
        return;
      }
      var s = document.createElement('script');
      s.src = files[i];
      s.onload = function () {
        next(i + 1);
      };
      s.onerror = function () {
        next(i + 1);
      };
      document.head.appendChild(s);
    })(0);

    function start() {
      setInterval(function () {
        try {
          if (!window.BZ) return;
          if (window.BZ.step()) return;
          var s2 = document.getElementById('gS2');
          var vis =
            s2 &&
            getComputedStyle(s2).display !== 'none' &&
            s2.getBoundingClientRect().height > 0 &&
            !/\b(xp|xq)\b/.test(String(s2.className || ''));
          var signedIn = !!localStorage.getItem('bzu-uid');
          if (vis && signedIn) window.BZ.set(3);
        } catch (e) {}
      }, 700);
    }
  } catch (e) {}
})();
