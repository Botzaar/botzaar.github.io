/* Botzaar - Close on the Find panel returns to the screen it was opened from.
   Captures the screen that is actually up (element + tab) when Find opens, and puts
   that same screen back on Close. Timeline: in place, scroll kept. HQ / notifications:
   shown in place and held visible while the app's own repaint settles. The search
   input is blurred before the panel is hidden, so iOS drops the keyboard. */
(function () {
  function q(id) { return document.getElementById(id); }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none"; }
  function barOn() {
    var b = q("xbar"); if (!b) return "";
    for (var i = 0; i < b.children.length; i++) if (b.children[i].classList.contains("on")) return b.children[i].getAttribute("data-t") || "";
    return "";
  }
  function markTab(t) { var b = q("xbar"); if (!b) return; for (var i = 0; i < b.children.length; i++) { var c = b.children[i]; if (c.classList) c.classList.toggle("on", c.getAttribute("data-t") === t); } }
  function saveTab(t) { try { var u = (window.__bz && window.__bz.user) ? window.__bz.user() : null; var uid = (u && u.uid) || ""; if (uid && /^(hq|tl|mem|bl|pr)$/.test(t)) sessionStorage.setItem("bz-open-tab:" + location.pathname, JSON.stringify({ uid: uid, tab: t })); } catch (e) {} }
  function screenEl() {
    var ids = ["xTl", "xMem", "mem", "pp", "dash"];
    for (var i = 0; i < ids.length; i++) { var e = q(ids[i]); if (shown(e)) return e; }
    return q("dash");
  }
  var last = { tab: "hq", el: null, scroll: 0 }, wasOpen = false;
  function capture() {
    var t = q("xTl");
    last = { tab: barOn() || "hq", el: screenEl(), scroll: t ? t.scrollTop : 0 };
    window.__bzFC4 = { tab: last.tab, el: last.el, scroll: last.scroll, at: Date.now() };
  }
  setInterval(function () {
    try {
      var sp = q("xTlSP"), open = !!(sp && shown(sp));
      if (open && !wasOpen) window.__bzFC4 = { tab: last.tab, el: last.el, scroll: last.scroll, at: Date.now() };
      if (!open) { var t = q("xTl"); last = { tab: barOn() || "hq", el: screenEl(), scroll: t ? t.scrollTop : 0 }; window.__last4 = last; }
      wasOpen = open;
    } catch (e) {}
  }, 100);
  function pin(el) {
    if (!el) return;
    var disp = el === q("dash") ? "flex" : "block";
    el.style.setProperty("display", disp, "important");
    var t0 = Date.now(), iv = setInterval(function () {
      if (Date.now() - t0 > 1500) { clearInterval(iv); return; }
      if (getComputedStyle(el).display === "none") el.style.setProperty("display", disp, "important");
    }, 16);
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("#xTlSPX") : null;
    if (!b) return;
    var st = window.__bzFC4;
    if (!st) return;
    var tab = st.tab || "hq", el = st.el, t = q("xTl");
    if (tab !== "tl" && tab !== "hq" && tab !== "bl" && tab !== "pr") {
      markTab(tab); saveTab(tab); window.__bzTabPrev = tab;
      return;
    }
    e.preventDefault(); e.stopPropagation();
    try {
      var f = q("xTlSIn"); if (f && f.blur) f.blur();
      var a = document.activeElement; if (a && a !== document.body && a.blur) a.blur();
    } catch (x) {}
    var sp = q("xTlSP"); if (sp) sp.style.display = "none";
    try { if (window.__navT) { clearInterval(window.__navT); window.__navT = null; } } catch (x) {}
    if (t && t.getAttribute("data-findonly")) t.removeAttribute("data-findonly");
    var i = q("xTlSIn"); if (i) i.value = "";
    if (tab === "tl" && el === t) {
      if (t) { t.style.display = "block"; t.scrollTop = st.scroll || 0; }
      var d0 = q("dash"); if (d0) d0.style.display = "none";
      markTab("tl"); saveTab("tl"); window.__bzTabPrev = "tl";
      last = { tab: "tl", el: t, scroll: t ? t.scrollTop : 0 };
      return;
    }
    if (el && el !== t) { pin(el); }
    if (t) t.style.display = "none";
    if (tab === "hq") { try { if (window.__bz && window.__bz.show) window.__bz.show(); } catch (x) {} }
    markTab(tab); saveTab(tab); window.__bzTabPrev = tab;
    last = { tab: tab, el: el, scroll: 0 };
  }, true);
})();
