/* Botzaar - a full-screen sheet follows the keyboard both ways.
   Add project, Settings and the other fixed overlays are sized to the layout viewport (inset:0).
   On iOS the keyboard shrinks the visual viewport but not the layout viewport, so with the keyboard
   up the sheet keeps its old height and whatever sits under the keyboard is unreachable; when the
   keyboard leaves, the sheet is left short of the bottom of the screen - a band nothing paints - and
   the content stays where the keyboard pushed it until something else forces a reflow.
   This ties every open fixed sheet to the visual viewport, height and top, so the sheet is exactly
   the visible area at all times. The handlers run synchronously, so the frame the keyboard leaves
   already has the full height: no band, no lag, and the squeezed content gets its room back.
   It never touches #xbar; the bar rule in bz-findclose.js owns that. Sheets that are not fixed
   overlays (the timeline, the profile) are left alone. */
(function () {
  var IDS = ["xAdd", "xSet", "xCrop", "xTlC", "xTlP", "pp", "xMem", "xPv", "xTl"];
  function vp() { try { return window.visualViewport; } catch (e) { return null; } }
  function open(el) {
    try {
      if (!el) return false;
      var cs = getComputedStyle(el);
      return cs.display !== "none" && cs.position === "fixed";
    } catch (e) { return false; }
  }
  function fit() {
    var v = vp(); if (!v) return;
    var h = Math.round(v.height), top = Math.round(v.offsetTop);
    if (!h) return;
    var hs = h + "px", ts = top + "px";
    for (var i = 0; i < IDS.length; i++) {
      var el = document.getElementById(IDS[i]);
      if (!open(el)) continue;
      if (el.style.height !== hs) el.style.height = hs;
      if (el.style.top !== ts) el.style.top = ts;
      if (el.style.bottom !== "auto") el.style.bottom = "auto";
    }
  }
  function soon() { setTimeout(fit, 0); }
  var v = vp();
  if (v) { v.addEventListener("resize", fit); v.addEventListener("scroll", fit); }
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", soon);
  document.addEventListener("focusin", fit, true);
  document.addEventListener("focusout", fit, true);
  document.addEventListener("click", soon, true);
  document.addEventListener("touchend", soon, true);
  document.addEventListener("visibilitychange", fit);
  /* the safety net only: every route above already fits synchronously */
  setInterval(fit, 250);
  fit();
})();
