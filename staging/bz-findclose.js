/* Botzaar - Close on the Find panel returns to the screen it was opened from.
   Loaded last on staging. Timeline path: in place, no teardown, scroll kept.
   Any other screen: keeps the app's own close, only stops the reopen loop. */
(function () {
  function q(id) { return document.getElementById(id); }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none"; }
  function markTab(t) {
    var b = q("xbar"); if (!b) return;
    for (var i = 0; i < b.children.length; i++) {
      var c = b.children[i];
      if (c.classList) c.classList.toggle("on", c.getAttribute("data-t") === t);
    }
  }
  function saveTab(t) {
    try {
      var u = (window.__bz && window.__bz.user) ? window.__bz.user() : null;
      var uid = (u && u.uid) || "";
      if (uid && /^(hq|tl|mem|bl|pr)$/.test(t))
        sessionStorage.setItem("bz-open-tab:" + location.pathname, JSON.stringify({ uid: uid, tab: t }));
    } catch (e) {}
  }
  function screenNow() {
    if (shown(q("xTl"))) return "tl";
    if (shown(q("mem"))) return "bl";
    if (shown(q("pp"))) return "pr";
    if (shown(q("dash"))) return "hq";
    return "hq";
  }
  var last = { from: "hq", scroll: 0 }, wasOpen = false;
  setInterval(function () {
    try {
      var sp = q("xTlSP"), open = !!(sp && shown(sp));
      if (open && !wasOpen) window.__bzFC = { from: last.from, scroll: last.scroll, at: Date.now() };
      if (!open) { var t = q("xTl"); last = { from: screenNow(), scroll: t ? t.scrollTop : 0 }; }
      wasOpen = open;
    } catch (e) {}
  }, 100);
  function restoreToTimeline() {
    var st = window.__bzFC || last || { from: "tl", scroll: 0 };
    var t = q("xTl"), m = q("mem"), d = q("dash"), sp = q("xTlSP");
    if (sp) sp.style.display = "none";
    try { if (window.__navT) { clearInterval(window.__navT); window.__navT = null; } } catch (e) {}
    if (t && t.getAttribute("data-findonly")) t.removeAttribute("data-findonly");
    if (t) { t.style.display = "block"; t.scrollTop = st.scroll || 0; }
    if (d) d.style.display = "none";
    if (m) m.style.display = "none";
    markTab("tl"); saveTab("tl"); window.__bzTabPrev = "tl";
    last = { from: "tl", scroll: t ? t.scrollTop : 0 };
    var i = q("xTlSIn"); if (i) i.value = "";
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#xTlSPX") : null;
    if (!b) return;
    var st = window.__bzFC;
    if (!st) return;
    if (st.from === "tl") { e.preventDefault(); e.stopPropagation(); restoreToTimeline(); return; }
    markTab(st.from); saveTab(st.from); window.__bzTabPrev = st.from;
    last = { from: st.from, scroll: 0 };
  }, true);
})();
