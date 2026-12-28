/* Botzaar - the Find screen, as he asked for it.
   1. No bottom tab bar while the Find panel is up, and the results get the space back.
   2. Close is two-state: keyboard up, it drops the keyboard and leaves the panel and its results
      exactly where they are. Keyboard already down, it closes the panel and returns him to the
      screen he opened Find from, which is the 23:40 behaviour.
   3. The saved tab and the bar's active button are written to that origin screen on close, because
      with the panel hidden and the saved tab left at "mem" the 500ms tick reopens Find (measured on
      served 2194: none -> block within 2.5s).
   A click the app fires itself (a tab switch closes Find by calling xTlSPX.click()) is not trusted
   and is left alone. Only a real press gets the two-state behaviour. */
(function () {
  function q(id) { return document.getElementById(id); }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none"; }
  function barOn() {
    var b = q("xbar"); if (!b) return "";
    for (var i = 0; i < b.children.length; i++) if (b.children[i].classList.contains("on")) return b.children[i].getAttribute("data-t") || "";
    return "";
  }
  function markTab(t) { var b = q("xbar"); if (!b) return; for (var i = 0; i < b.children.length; i++) { var c = b.children[i]; if (c.classList) c.classList.toggle("on", c.getAttribute("data-t") === t); } }
  function saveTab(t) {
    try {
      var u = (window.__bz && window.__bz.user) ? window.__bz.user() : null;
      var uid = (u && u.uid) || "";
      if (uid && /^(hq|tl|mem|bl|pr)$/.test(t)) sessionStorage.setItem("bz-open-tab:" + location.pathname, JSON.stringify({ uid: uid, tab: t }));
    } catch (e) {}
  }
  function screenEl() {
    var ids = ["xTl", "xMem", "mem", "pp", "dash"];
    for (var i = 0; i < ids.length; i++) { var e = q(ids[i]); if (shown(e)) return e; }
    return q("dash");
  }
  function focused() {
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
  function pin(el) {
    if (!el) return;
    var disp = el === q("dash") ? "flex" : "block";
    el.style.setProperty("display", disp, "important");
    var t0 = Date.now(), iv = setInterval(function () {
      if (Date.now() - t0 > 1500) { clearInterval(iv); return; }
      if (getComputedStyle(el).display === "none") el.style.setProperty("display", disp, "important");
    }, 16);
  }

  var last = { tab: "hq", el: null, scroll: 0 }, wasOpen = false;

  /* The app itself forces the bar back to display:flex on every tick while any screen is up
     (want = ... || fino || signed ? "flex" : "none"), so an inline style loses the race within
     about 400ms. A stylesheet rule with !important beats the inline style it writes, and the
     class on <html> is the switch. */
  function styleOnce() {
    if (document.getElementById("bzFindCss")) return;
    var st = document.createElement("style");
    st.id = "bzFindCss";
    st.textContent = "html.bzFindOn #xbar{display:none!important}html.bzFindOn #xTlSP{padding-bottom:16px!important}";
    document.head.appendChild(st);
  }
  function findOn() { styleOnce(); try { document.documentElement.classList.add("bzFindOn"); } catch (e) {} }
  function findOff() { try { document.documentElement.classList.remove("bzFindOn"); } catch (e) {} }

  setInterval(function () {
    try {
      var sp = q("xTlSP"), open = !!(sp && shown(sp));
      if (open && !wasOpen) {
        window.__bzFC7 = { tab: last.tab, el: last.el, scroll: last.scroll, at: Date.now() };
        findOn();
      }
      if (!open) {
        if (wasOpen) findOff();
        var t = q("xTl");
        last = { tab: barOn() || "hq", el: screenEl(), scroll: t ? t.scrollTop : 0 };
      }
      wasOpen = open;
    } catch (e) {}
  }, 100);

  function closePanel() {
    var st = window.__bzFC7 || {};
    var tab = st.tab || "tl", el = st.el, t = q("xTl");
    if (tab === "mem") tab = "tl";
    var i = q("xTlSIn"); if (i) i.value = "";
    findOff();
    try { if (window.__navT) { clearInterval(window.__navT); window.__navT = null; } } catch (x) {}
    if (t && t.getAttribute("data-findonly")) t.removeAttribute("data-findonly");
    if (tab === "tl" && el === t) {
      if (t) { t.style.display = "block"; t.scrollTop = st.scroll || 0; }
      var d0 = q("dash"); if (d0) d0.style.display = "none";
      markTab("tl"); saveTab("tl"); window.__bzTabPrev = "tl";
      last = { tab: "tl", el: t, scroll: t ? t.scrollTop : 0 };
      return;
    }
    if (el && el !== t) pin(el);
    if (t) t.style.display = "none";
    if (tab === "hq") { try { if (window.__bz && window.__bz.show) window.__bz.show(); } catch (x) {} }
    markTab(tab); saveTab(tab); window.__bzTabPrev = tab;
    last = { tab: tab, el: el, scroll: 0 };
  }

  /* Chromium gives the button focus on a real press; iOS Safari does not. So the keyboard state has
     to be read before focus moves, on pointerdown/touchstart, not on the click. */
  var wasTyping = false;
  function notePress(e) {
    var b = e.target && e.target.closest ? e.target.closest("#xTlSPX") : null;
    if (!b) return;
    wasTyping = focused() || kbUp();
  }
  document.addEventListener("pointerdown", notePress, true);
  document.addEventListener("touchstart", notePress, true);

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#xTlSPX") : null;
    if (!b) return;
    if (e.isTrusted === false) return;
    e.preventDefault();
    e.stopPropagation();
    var typing = wasTyping || focused() || kbUp();
    wasTyping = false;
    if (typing) { blurAll(); return; }
    closePanel();
  }, true);
})();
