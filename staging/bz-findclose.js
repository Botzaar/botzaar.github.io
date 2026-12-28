/* Botzaar - the Find screen, tied to the keyboard rather than to the panel.
   Keyboard up on Find: no bottom tab bar, and the results run to the bottom edge.
   Close: the keyboard goes and the bar comes back at the bottom. The panel, the query and the
   results stay exactly where they are - Close never closes the panel and never navigates.
   The app itself forces the bar back to display:flex on every tick (want = ... || find-open ||
   signed ? "flex" : "none", and a signed-in user is always "flex"), so an inline hide loses within
   about 400ms. A stylesheet rule with !important beats the inline style it writes, and the class on
   <html> is the switch.
   A click the app fires itself (a tab switch closes Find by calling xTlSPX.click()) is not trusted
   and is left alone. */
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
  function kbUp() {
    try {
      var vv = window.visualViewport;
      if (!vv) return false;
      return (window.innerHeight - vv.height - vv.offsetTop) > 80;
    } catch (e) { return false; }
  }
  function blurAll() {
    try {
      var f = q("xTlSIn"); if (f && f.blur) f.blur();
      var a = document.activeElement; if (a && a !== document.body && a.blur) a.blur();
    } catch (e) {}
  }
  function styleOnce() {
    if (document.getElementById("bzFindCss")) return;
    var st = document.createElement("style");
    st.id = "bzFindCss";
    st.textContent = "html.bzFindKb #xbar{display:none!important}html.bzFindKb #xTlSP{padding-bottom:16px!important}";
    document.head.appendChild(st);
  }
  function apply() {
    try {
      styleOnce();
      var want = findOn() && (typing() || kbUp());
      var root = document.documentElement;
      if (want !== root.classList.contains("bzFindKb")) root.classList.toggle("bzFindKb", want);
    } catch (e) {}
  }
  setInterval(apply, 100);
  document.addEventListener("focusin", apply, true);
  document.addEventListener("focusout", function () { setTimeout(apply, 60); setTimeout(apply, 320); }, true);
  document.addEventListener("input", apply, true);

  /* Chromium gives the button focus on a real press; iOS does not. Either way the press itself means
     "drop the keyboard", so the handler does not need to read the state first. */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#xTlSPX") : null;
    if (!b) return;
    if (e.isTrusted === false) return;
    e.preventDefault();
    e.stopPropagation();
    blurAll();
    apply();
    setTimeout(apply, 60);
    setTimeout(apply, 320);
  }, true);
})();
