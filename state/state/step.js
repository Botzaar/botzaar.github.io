/* One source of truth for which onboarding step is showing. Nothing else decides it. */
(function () {
  var KEY = 'bz-step-v2';
  var BZ = (window.BZ = window.BZ || {});
  BZ.listeners = BZ.listeners || [];

  BZ.step = function () {
    var v = parseInt(localStorage.getItem(KEY) || '0', 10);
    return v >= 3 && v <= 5 ? v : 0;
  };
  BZ.set = function (n) {
    localStorage.setItem(KEY, String(n));
    BZ.emit();
  };
  BZ.on = function (fn) {
    BZ.listeners.push(fn);
  };
  BZ.emit = function () {
    BZ.listeners.forEach(function (fn) {
      try {
        fn(BZ.step());
      } catch (e) {}
    });
  };
})();
