(function(){try{var s=document.createElement('script');s.src='missing-control.js';document.head.appendChild(s);}catch(e){}})();
/* Botzaar - the Find screen: field at the top, results below, no Close button, and no bottom tab
   bar while he is typing. The bar comes back by every route the keyboard can leave - the accessory
   Done, tapping a result, the app blurring the field, the viewport growing - because its visibility
   is tied to both conditions at once: the field is not focused AND the visual viewport is at full
   height. Show it only when both hold; hide it when either says the keyboard is there.
   The app itself forces the bar back to display:flex on every tick (want = ... || find-open ||
   signed ? "flex" : "none", and a signed-in user is always "flex"), so an inline hide loses within
   about 400ms. A stylesheet rule with !important beats the inline style it writes, and the class on
   <html> is the switch. The Close button is hidden the same way; with the bar as the exit it had
   nothing left to do. */
(function () {
  function q(id) { return document.getElementById(id); }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none"; }
  function findOn() { var sp = q("xTlSP"); return !!sp && shown(sp); }
  function typing() {
    try {
      var a = document.activeElement;
      if (!a) return false;
      var t = (a.tagName || "").toUpperCase();
      return t === "INPUT" || t === "TEXTAREA" || a.isContentEditable === true;
    } catch (e) { return false; }
  }
  function vvGap() {
    try {
      var vv = window.visualViewport;
      if (!vv) return 0;
      return window.innerHeight - vv.height - vv.offsetTop;
    } catch (e) { return 0; }
  }
  function vvFull() { return vvGap() <= 80; }
  /* On iOS the field keeps focus when the keyboard leaves - the accessory Done does not blur it -
     so focus alone cannot decide this or the bar would stay hidden on the route he uses most. The
     viewport is the authority once it has been seen to move; focus is the fallback for a browser
     where it never does. */
  var vvBase = null, vvMoved = false;
  function noteVV() {
    try {
      var vv = window.visualViewport;
      if (!vv) return;
      if (vvBase === null) vvBase = vv.height;
      else if (Math.abs(vv.height - vvBase) > 40) vvMoved = true;
    } catch (e) {}
  }
  var CSS = "html.bzFindKb #xbar{display:none!important}html.bzFindKb #xTlSP{padding-bottom:16px!important}#xTlSPX{display:none!important}";
  function styleOnce() {
    var st = document.getElementById("bzFindCss");
    if (!st) { st = document.createElement("style"); st.id = "bzFindCss"; document.head.appendChild(st); }
    if (st.textContent !== CSS) st.textContent = CSS;
  }
  function apply() {
    try {
      styleOnce();
      noteVV();
      var hide = findOn() && (!vvFull() || (typing() && !vvMoved));
      var root = document.documentElement;
      if (hide !== root.classList.contains("bzFindKb")) root.classList.toggle("bzFindKb", hide);
    } catch (e) {}
  }
  /* Every handler above applies synchronously, so the bar is back in the same frame the keyboard
     leaves. The interval is a safety net only: it can re-hide or re-show, but the show never waits
     on it. */
  setInterval(apply, 100);
  document.addEventListener("focusin", apply, true);
  document.addEventListener("focusout", apply, true);
  document.addEventListener("input", apply, true);
  try {
    var vv = window.visualViewport;
    if (vv) { vv.addEventListener("resize", apply); vv.addEventListener("scroll", apply); }
  } catch (e) {}
  window.addEventListener("resize", apply);
  apply();
})();
