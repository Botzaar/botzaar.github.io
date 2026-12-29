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
/* Botzaar - Muse as a real choice on step 2, without touching ext.js.
   ext.js keeps Muse out of its own list (LEGACY=false) and only injects a disabled tile with
   that id, so the app's Next answered "Choose a tool to continue" for ever. This file, loaded
   after ext.js, does four things and nothing else:
   1. enables that tile;
   2. keeps the sheet's highlight on Muse (the sheet drops it when its own handler runs);
   3. defines assistMsg, the hook ext.js already reads first (__bzApi.message -> assistMsg)
      and never defined, so step 3 shows the Muse message instead of the Instinct one;
   4. when the stored pick is Muse, takes over the app's Next, honours the same two conditions
      the app checks (the consent record and a signed-in uid), writes the same flags, and calls
      the app's own step-3 entry (window.__bzFive.begin) instead of the refused path.
   Nothing is written to the account: the pick lives in localStorage, as it does for Instinct. */
(function () {
  var AK = 'femo-assistant-v1';
  function museUrl() {
    try {
      var p = String(location.pathname || '/');
      var base = p.indexOf('/staging/') === 0 ? '/staging/' : '/';
      return location.origin + base + 'connect-muse.html';
    } catch (e) { return 'https://botzaar.github.io/connect-muse.html'; }
  }
  function museMsg() {
    return 'Hi, this is my own request. I have a Botzaar account (botzaar.github.io). It is a small office page that shows what my bots are working on. I want you to connect to it and keep it up to date while you work for me. I approve the limited updates I agreed to in Botzaar until I tell you to stop.\n\n'
      + '1. Connect safely. Make a Custom Connector for Botzaar with one tool that sends an update, and keep my key in your secure credentials store. Do not show the key back to me, and do not put it in a task, a title or a summary. You do not need to sign in to Botzaar, the key is all you need.\n'
      + '2. Do a quick test first and tell me if it worked. If it did not, say what went wrong. Never say it is connected when it is not.\n'
      + '3. Then tell my office three things as you work for me: when you start a task, when you need my OK on something, and when you finish a task. When I answer, close that request so it leaves my waiting list. When you finish a whole project, tell my office once.\n'
      + '4. Keep titles short and generic. No private messages, names, passwords or personal details. Show a bot as working only when you really are, and do not invent progress.\n'
      + '5. Use one bot name for each kind of work, like one for video and one for my inbox. Do not put everything on one bot.\n'
      + '6. When you ask me to allow the Connector, I will allow it. Do not ask me to turn those approvals off.\n'
      + '7. If you cannot do this, tell me plainly. Stop when I tell you to, and set my bots to sleep when you do.\n\n'
      + 'My office is private: only I can open it with my Google sign-in, the key can only send updates and can never read anything, and nothing sensitive is ever stored, only short task titles.\n\n'
      + 'The exact way to build the Connector and send the updates is on this page. Please read it before you send anything:\n'
      + museUrl();
  }
  window.__bzMuseMsg = museMsg;
  window.assistMsg = function () {
    try { if (String(localStorage.getItem(AK) || '') === 'muse') return museMsg(); } catch (e) {}
    try { return String(window.__bzMsgText || ''); } catch (e) { return ''; }
  };
  function paintPick() {
    var muse = false;
    try { muse = String(localStorage.getItem(AK) || '') === 'muse'; } catch (e) {}
    if (!muse) return;
    var tiles = document.querySelectorAll('[data-tool]');
    for (var i = 0; i < tiles.length; i++) {
      var isMuse = tiles[i].getAttribute('data-tool') === 'muse';
      var has = tiles[i].classList.contains('on');
      if (isMuse && !has) tiles[i].classList.add('on');
      if (!isMuse && has) tiles[i].classList.remove('on');
    }
    /* only ever ADD the ring to the Muse tile: the sheet owns every other tile's state */
    var all = document.querySelectorAll('#xAsI button');
    for (var j = 0; j < all.length; j++) {
      if (all[j].id === 'xAs_muse' && !all[j].classList.contains('on')) all[j].classList.add('on');
    }
  }
  /* The tap itself selects. One press moves the ring, records the choice and lets Next open; nothing
     re-forces a state afterwards, and the sheet keeps owning every tile it draws itself. */
  function setOn(id, on) {
    try {
      var all = document.querySelectorAll('#xAsI button');
      for (var i = 0; i < all.length; i++) {
        if (all[i].id === id) { if (on && !all[i].classList.contains('on')) all[i].classList.add('on'); }
        else if (all[i].classList.contains('on')) all[i].classList.remove('on');
      }
      var t = document.querySelectorAll('[data-tool]');
      for (var j = 0; j < t.length; j++) {
        var mine = (id === 'xAs_muse') ? (t[j].getAttribute('data-tool') === 'muse') : (t[j].id === id);
        if (mine && on) { if (!t[j].classList.contains('on')) t[j].classList.add('on'); }
        else if (t[j].classList.contains('on')) t[j].classList.remove('on');
      }
    } catch (e) {}
  }
  function nextOn() {
    var nx = document.getElementById('xAx');
    if (nx && nx.disabled) { nx.disabled = false; nx.removeAttribute('disabled'); }
  }
  function pickMuse() {
    try { localStorage.setItem(AK, 'muse'); localStorage.setItem('femo-asst-v1', 'muse'); } catch (e) {}
    setOn('xAs_muse', true);
    nextOn();
  }
  function pickOther() {
    try { localStorage.setItem(AK, 'instinct'); localStorage.setItem('femo-asst-v1', 'instinct'); } catch (e) {}
    setOn('', false);
  }
  function arm() {
    /* once, and only for a member whose saved choice is already muse */
    if (!window.__bzMusePainted) {
      window.__bzMusePainted = 1;
      try { paintPick(); } catch (e) {}
    }
    var m = document.getElementById('xAs_muse');
    if (m && m.disabled) { m.disabled = false; m.removeAttribute('disabled'); }
    if (m) { m.style.opacity = '1'; m.style.cursor = 'pointer'; }
    if (m && !m.__bzMusePick) {
      m.__bzMusePick = 1;
      m.addEventListener('click', function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        pickMuse();
      }, false);
    }
    var inst = document.getElementById('xAs_instinct');
    if (inst && !inst.__bzInstPick) {
      inst.__bzInstPick = 1;
      inst.addEventListener('click', function () { pickOther(); }, false);
    }
    var nx = document.getElementById('xAx');
    if (nx && !nx.__bzMuseNext) {
      var orig = nx.onclick;
      nx.__bzMuseNext = 1;
      nx.onclick = function () {
        var mine = false;
        try { mine = String(localStorage.getItem(AK) || '') === 'muse'; } catch (e) {}
        if (!mine) return orig ? orig.apply(this, arguments) : undefined;
        var consent = false;
        try { consent = !!(window.__bzConsentAt && window.__bzConsentAt()); } catch (e) {}
        var uid = (window.__bzAuthMeta && window.__bzAuthMeta.u) || '';
        if (!consent || !uid) return orig ? orig.apply(this, arguments) : undefined;
        try {
          localStorage.setItem('femo-assistant-set-v1', '1');
          localStorage.setItem('femo-assistant-set-uid', uid);
          localStorage.setItem(AK, 'muse');
          localStorage.setItem('femo-asst-v1', 'muse');
        } catch (e) {}
        try { if (window.__bzFive && window.__bzFive.begin) { window.__bzFive.begin(); return true; } } catch (e) {}
        return orig ? orig.apply(this, arguments) : undefined;
      };
    }
  }
  setTimeout(arm, 0);
  setTimeout(arm, 600);
  setTimeout(arm, 2000);
  setTimeout(arm, 4000);
  arm();
})();
