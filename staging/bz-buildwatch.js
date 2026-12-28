/* Botzaar - notice a newer build when the app comes back to the foreground and move onto it.
   Silent: no banner, no toast.
   The comparison is against the build stamped on THIS document - the ?v= hook on its own script
   tags, which only changes when a new index.html is served - not against window.__bzBuild. The page
   sets __bzBuild from build.json at load, so on a stale tab it already reads the new number and
   would hide the very case this exists for.
   Guards: never while a text field has focus, never within 1.5s of typing, never while a write is
   marked in flight, and one reload per served build so it cannot loop. */
(function () {
  var KEY = "bz-buildwatch-seen";
  var busy = 0, lastInput = 0, checking = false;

  function noteInput() { lastInput = Date.now(); }
  document.addEventListener("input", noteInput, true);
  document.addEventListener("keydown", noteInput, true);

  window.__bzBusy = function (n) { busy = Math.max(0, busy + (n || 1)); };

  function typing() {
    try {
      var a = document.activeElement;
      if (!a) return false;
      var tag = (a.tagName || "").toUpperCase();
      return tag === "INPUT" || tag === "TEXTAREA" || a.isContentEditable === true;
    } catch (e) { return false; }
  }

  function docBuild() {
    var best = 0;
    try {
      var ss = document.scripts || [];
      for (var i = 0; i < ss.length; i++) {
        var m = /[?&]v=(\d+)/.exec(ss[i].src || "");
        if (m) { var n = parseInt(m[1], 10); if (n > best) best = n; }
      }
    } catch (e) {}
    return best;
  }

  function safe() { return !typing() && busy === 0 && (Date.now() - lastInput) > 1500; }

  function check() {
    if (checking) return;
    if (document.visibilityState !== "visible") return;
    if (!safe()) return;
    var mine = docBuild();
    if (!mine) return;
    checking = true;
    fetch("build.json?cb=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        checking = false;
        var want = j && /^\d+$/.test(String(j.build)) ? parseInt(j.build, 10) : 0;
        if (!want || want <= mine) return;
        try {
          if (sessionStorage.getItem(KEY) === String(want)) return;
        } catch (e) { return; }
        if (!safe()) return;
        try { sessionStorage.setItem(KEY, String(want)); } catch (e) {}
        location.replace(location.pathname + "?v=" + want);
      })
      .catch(function () { checking = false; });
  }

  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", check);
})();
