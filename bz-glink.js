/* Botzaar - "Link Google to this account" always visibly does something.
   The button in ext.js was a two-tap control with no visible first step on a phone: the first tap
   only flipped its own label to "Link anyway" and printed a thin line, so a member taps once, sees
   nothing, and calls it dead. The second tap then ran linkWithPopup, and where a popup cannot open
   (installed app, in-app browser, a browser that blocks it) the only feedback was one grey line.
   This file takes the button over:
   1. the first tap opens a real confirmation row with two buttons, so a tap always produces
      something a member can see and answer;
   2. confirming runs the popup, and if the popup is blocked or unsupported it falls back to
      linkWithRedirect - a full page round trip to Google that cannot be silently swallowed - and
      says "Opening Google..." before it leaves;
   3. every failure says what happened in the same place, and the button is always left usable.
   It reads and writes nothing else: same provider, same account, same row. */
(function () {
  function el(id) { return document.getElementById(id); }
  function say(t) { var m = el("xGLM"); if (m) m.textContent = t || ""; }
  function label(t) { try { window.__T && window.__T(el("xGB"), t); } catch (e) {} }
  var CSS = "#bzGlRow{display:flex;gap:8px;margin-top:8px}#bzGlRow button{flex:1;padding:10px 12px;border-radius:12px;font:inherit;font-size:13px;font-weight:bold;border:1px solid #2b3560;background:#161c2e;color:#e8ecf4}#bzGlYes{border-color:#ff6b6b;color:#ff8f8f}";
  function css() {
    if (el("bzGlCss")) return;
    var s = document.createElement("style"); s.id = "bzGlCss"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function close() {
    var r = el("bzGlRow"); if (r && r.parentNode) r.parentNode.removeChild(r);
    var c = el("xGC"); if (c) c.style.display = "none";
    var b = el("xGB"); if (b) { b.__armed = false; b.disabled = false; label("Link Google to this account"); }
  }
  function openConfirm() {
    var b = el("xGB"); if (!b || el("bzGlRow")) return;
    css();
    b.__armed = true; b.disabled = true; label("Confirm below");
    var c = el("xGC");
    if (c) { c.textContent = "Linking replaces the sign-in on this account. It can't be undone."; c.style.display = "block"; }
    var row = document.createElement("div"); row.id = "bzGlRow";
    row.innerHTML = '<button type="button" id="bzGlNo">Cancel</button><button type="button" id="bzGlYes">Link Google</button>';
    (c && c.parentNode ? c.parentNode : b.parentNode).insertBefore(row, (c && c.nextSibling) || b.nextSibling);
    el("bzGlNo").onclick = function (ev) { ev.preventDefault(); close(); say(""); };
    el("bzGlYes").onclick = function (ev) { ev.preventDefault(); run(); };
  }
  function done(email) {
    close();
    var b = el("xGB"); if (b) { b.disabled = true; b.style.opacity = ".7"; b.style.display = "none"; }
    var t = el("xGT"); if (t) t.textContent = email ? "Google account: " + email : "Google is linked to this account.";
    say("Google is now linked to this account.");
  }
  function fail(code) {
    close();
    var k = String(code || "").replace("auth/", "");
    if (/provider-already-linked/.test(k)) { say("Google is already linked to this account."); return; }
    if (/credential-already-in-use|email-already-in-use/.test(k)) { say("That Google account is already tied to a different Botzaar account. Nothing was changed here."); return; }
    if (/requires-recent-login/.test(k)) { say("Sign out and sign in again, then tap Link Google."); return; }
    say("Could not link Google (" + (k || "error") + "). Nothing was changed.");
  }
  function run() {
    var b = el("xGB"); if (b) { b.disabled = true; b.__busy = true; }
    say("Opening Google...");
    var fb = null;
    try { fb = window.__bz && window.__bz.fb ? window.__bz.fb() : null; } catch (e) { fb = null; }
    if (!fb) { say("Could not reach the server."); if (b) { b.disabled = false; b.__busy = false; } return; }
    fb.then(function (FB) {
      var A = FB.A, auth = FB.auth, cu = auth && auth.currentUser;
      if (!cu) { say("Sign in first."); if (b) { b.disabled = false; b.__busy = false; } return; }
      var prov = new A.GoogleAuthProvider();
      A.linkWithPopup(cu, prov).then(function () {
        var email = ""; try { (auth.currentUser.providerData || []).forEach(function (p) { if (p && p.providerId === "google.com" && p.email) email = p.email; }); } catch (e) {}
        done(email);
      }).catch(function (e) {
        var k = String((e && e.code) || "");
        if (/popup-closed-by-user|cancelled-popup-request/.test(k)) {
          /* the member closed the Google window: that is an answer, not a failure */
          say("Google was closed before it finished. Nothing was changed.");
          if (b) { b.disabled = false; b.__busy = false; }
          return;
        }
        var meaningful = /provider-already-linked|credential-already-in-use|email-already-in-use|requires-recent-login/.test(k);
        if (!meaningful) {
          /* a popup cannot open here: take the full page round trip instead, and say so first */
          say("Google cannot open in a popup here. Opening Google in this page...");
          try {
            A.linkWithRedirect(cu, prov).then(function () {
              say("Finish signing in with Google, then come back to Botzaar.");
            }).catch(function (e2) {
              say("Google did not open here (" + (String((e2 && e2.code) || "").replace("auth/", "") || "blocked") + "). Open Botzaar in Safari and link Google there.");
              if (b) { b.disabled = false; b.__busy = false; }
            });
          } catch (x) {
            say("Google did not open here. Open Botzaar in Safari and link Google there.");
            if (b) { b.disabled = false; b.__busy = false; }
          }
          return;
        }
        fail(k);
      });
    }).catch(function () { say("Could not reach the server."); if (b) { b.disabled = false; b.__busy = false; } });
  }
  function wire() {
    var b = el("xGB");
    if (!b || b.__bzGl) return;
    b.__bzGl = 1;
    b.onclick = function (ev) {
      try { ev.preventDefault(); } catch (e) {}
      if (b.disabled || b.__busy) return;
      openConfirm();
    };
  }
  setInterval(wire, 700);
  wire();
})();
