/* Botzaar - the two Settings rows that looked live and did nothing.
   1. Show my photo: the panel binds one delegated click listener on its container, and that
      container is replaced when the panel rebuilds, so the live switch has no listener left. The
      switch's own state comes from window.__bzPriv.togglePhoto, which is intact. This binds the
      switch that is actually on screen and calls the app's own toggle, so the state and the save
      stay the app's, not a second copy.
   2. Password: #bzPwBtn has an onclick that toggles #bzPwBox, but the panel's rebuild pass closes
      the box again on the next DOM change. This owns the open state, keeps the box open while it is
      open, adds the eye toggle the row was missing, and leaves the app's own Save (#bzPwGo) to do
      the saving. The button also stops saying "Set" to an account that already has a password.
   Nothing here writes to the account by itself: every change goes through the app's own handlers. */
(function () {
  var pwOpen = false;
  function el(id) { return document.getElementById(id); }
  function ar() { try { return /(^|\s)lang-ar(\s|$)/.test(String(document.documentElement.className || "")); } catch (e) { return false; } }
  function label(t) { var b = el("bzPwBtn"); if (b) b.textContent = t; }

  function paintPw() {
    var box = el("bzPwBox");
    if (box) {
      box.style.setProperty("display", pwOpen ? "block" : "none", "important");
      if (pwOpen) {
        var inp = el("bzPwIn");
        if (inp && inp.type === "password" && !inp.value && !box.__bzFocus) { box.__bzFocus = 1; try { inp.focus(); } catch (e) {} }
      }
    }
    var b = el("bzPwBtn");
    if (b) {
      var has = false;
      try {
        var u = window.__bz && window.__bz.user ? window.__bz.user() : null;
        (u && u.providerData || []).forEach(function (p) { if (p && p.providerId === "password") has = true; });
      } catch (e) {}
      if (!b.__bzBusy) label(pwOpen ? (ar() ? "إغلاق" : "Close") : (has ? (ar() ? "تغيير" : "Change") : (ar() ? "تعيين" : "Set")));
    }
  }

  function eye() {
    var box = el("bzPwBox");
    if (!box || el("bzPwEye")) return;
    var inp = el("bzPwIn");
    if (!inp) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "bzPwEye"; b.className = "b";
    b.setAttribute("aria-label", "Show password");
    b.textContent = "👁";
    b.style.marginLeft = "6px";
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var i = el("bzPwIn"); if (!i) return;
      var shown = i.type === "text";
      i.type = shown ? "password" : "text";
      b.setAttribute("aria-label", shown ? "Show password" : "Hide password");
    }, true);
    inp.parentNode.insertBefore(b, inp.nextSibling);
  }

  function wire() {
    var ph = el("xPrivPh");
    if (ph && !ph.__bzPhFix) {
      ph.__bzPhFix = 1;
      ph.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        try { if (window.__bzPriv && window.__bzPriv.togglePhoto) window.__bzPriv.togglePhoto(); } catch (x) {}
        setTimeout(function () {
          try {
            var on = ph.getAttribute("aria-checked") === "true";
            ph.classList.toggle("on", on);
          } catch (x) {}
        }, 80);
      }, true);
    }
    var pw = el("bzPwBtn");
    if (pw && !pw.__bzPwFix) {
      pw.__bzPwFix = 1;
      pw.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        pwOpen = !pwOpen;
        var box = el("bzPwBox"); if (box) box.__bzFocus = 0;
        paintPw();
      }, true);
    }
    eye();
    paintPw();
  }
  setInterval(wire, 800);
  document.addEventListener("click", function () { setTimeout(wire, 120); }, true);
  wire();
})();
