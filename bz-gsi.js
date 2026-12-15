/* Google sign-in without Firebase's redirect or its auth iframe.
   Google Identity Services hands the page an ID token and Firebase adopts it with
   signInWithCredential: same account, same uid, because the email matches.
   Google's own button is the button. Nothing is drawn over it and nothing hides it. */
(function () {
  'use strict';
  var VER = 'g5';
  var CLIENT = '446684351514-kdl84jrlgtn3u7t3v4qttqbv7qtmbech.apps.googleusercontent.com';
  function log(kind, msg) { try { if (window.bzLog) window.bzLog(kind, msg); } catch (e) {} }
  log('gsi', 'script ' + VER + ' loaded');

  /* the app's own Google button never shows on this card, by rule, from the first paint */
  try {
    var css = document.createElement('style');
    css.id = 'bzGsiCss';
    css.textContent = 'html[data-gsihideg="1"] #bzS2g{visibility:hidden!important}' +
      /* Google's iframe paints nothing until it has been rendered with our locale, so no other
         language can appear under his thumb, not even for a frame. It is revealed at once after. */
      '#bzGsiWrap iframe{opacity:0}';
    (document.head || document.documentElement).appendChild(css);
    document.documentElement.setAttribute('data-gsihideg', '1');
  } catch (e) {}

  function onCredential(resp) {
    try {
      if (!resp || !resp.credential) { log('gsi', 'no credential returned'); return; }
      log('gsi', 'credential received, exchanging with firebase');
      window.__bz.fb().then(function (X) {
        return X.A.signInWithCredential(X.auth, X.A.GoogleAuthProvider.credential(resp.credential));
      }).then(function (r) {
        log('gsi', 'firebase signed in ' + (r && r.user ? (r.user.email || '') : '') + ' uid=' + (r && r.user ? (r.user.uid || '') : ''));
        try { window.__bzSignup.decide(r.user); } catch (e) {}
      }).catch(function (e) {
        log('gsi', 'signInWithCredential failed: ' + ((e && e.code) || '') + ' ' + String((e && e.message) || '').slice(0, 160));
      });
    } catch (e) { log('gsi', 'throw ' + String(e && e.message)); }
  }

  var ready = false;
  function load(cb) {
    if (window.google && window.google.accounts && window.google.accounts.id) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = function () { cb(); };
    s.onerror = function () { log('gsi', 'client script failed to load'); };
    document.head.appendChild(s);
  }

  function mount() {
    var btn = document.getElementById('bzS2g');
    if (!btn || !ready) return;
    if (btn.getAttribute('data-gsi') === VER) return;
    btn.setAttribute('data-gsi', VER);
    var wrap = document.getElementById('bzGsiWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'bzGsiWrap';
      wrap.style.cssText = 'margin:6px 0 2px';
      btn.parentNode.insertBefore(wrap, btn);
    }
    wrap.innerHTML = '';
    /* Google draws its button inside an iframe that is 50px wider than the width you ask for,
       with the button centred in it. Asking for the card's width minus that 50 makes the iframe
       exactly the card's width, so the button's own edges are the card's edges. */
    var cardW = 300;
    try { cardW = Math.min(400, Math.max(200, Math.floor(btn.parentNode.clientWidth || 300))); } catch (e) { cardW = 300; }
    var askW = Math.max(200, cardW - 50);
    wrap.style.width = cardW + 'px';
    wrap.style.overflow = 'visible';
    /* Google positions its iframe 10px left of the box it is given; this puts the button's own
       left and right edges on the card's, which is what he asked for */
    wrap.style.marginLeft = '10px';
    try {
      window.google.accounts.id.renderButton(wrap, {
        theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with',
        width: askW, locale: 'en'
      });
      log('gsi', 'button ' + VER + ' rendered card=' + cardW + ' asked=' + askW);
      (function reveal(n) {
        var ifr = wrap.querySelector('iframe');
        if (!ifr) { if (n < 40) setTimeout(function () { reveal(n + 1); }, 100); return; }
        try { ifr.style.setProperty('opacity', '1', 'important'); } catch (e) { ifr.style.opacity = '1'; }
        log('gsi', 'button ' + VER + ' shown');
      })(0);
    } catch (e) { log('gsi', 'renderButton threw ' + String(e && e.message)); }
  }
  setInterval(mount, 500);

  load(function () {
    try {
      window.google.accounts.id.initialize({
        client_id: CLIENT, callback: onCredential, ux_mode: 'popup',
        auto_select: false, locale: 'en', use_fedcm_for_button: false, itp_support: false
      });
      ready = true;
      try { window.google.accounts.id.disableAutoSelect(); } catch (e2) {}
      try { window.google.accounts.id.cancel(); } catch (e3) {}
      log('gsi', 'initialised ' + VER + ' client=' + CLIENT.slice(0, 20));
      mount();
    } catch (e) { log('gsi', 'init threw ' + String(e && e.message)); }
  });
})();
