/* staging only: Google sign-in without Firebase's redirect or its auth iframe.
   Google Identity Services hands the page a Google ID token, and Firebase's
   signInWithCredential adopts it. Same account, same uid: the email matches and
   one-account-per-email links it. Nothing here runs unless ?gsi=1. */
(function () {
  'use strict';
  if (!/[?&]gsi=1\b/.test(location.search)) return;
  var CLIENT = '446684351514-kdl84jrlgtn3u7t3v4qttqbv7qtmbech.apps.googleusercontent.com';
  function log(kind, msg) { try { if (window.bzLog) window.bzLog(kind, msg); } catch (e) {} }
  function load(cb) {
    if (window.google && window.google.accounts && window.google.accounts.id) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = function () { cb(); };
    s.onerror = function () { log('gsi', 'client script failed'); };
    document.head.appendChild(s);
  }
  function onCredential(resp) {
    try {
      if (!resp || !resp.credential) { log('gsi', 'no credential returned'); return; }
      log('gsi', 'credential received, exchanging with firebase');
      window.__bz.fb().then(function (X) {
        var cred = X.A.GoogleAuthProvider.credential(resp.credential);
        return X.A.signInWithCredential(X.auth, cred);
      }).then(function (r) {
        log('gsi', 'firebase signed in ' + (r && r.user ? (r.user.email || '') : ''));
        try { window.__bzSignup.decide(r.user); } catch (e) {}
      }).catch(function (e) {
        log('gsi', 'signInWithCredential failed: ' + ((e && e.code) || '') + ' ' + String((e && e.message) || '').slice(0, 160));
      });
    } catch (e) { log('gsi', 'throw ' + String(e && e.message)); }
  }
  /* The card is repainted every time the app decides, so the wiring has to follow the button:
     whenever a fresh #bzS2g appears, a real Google button is rendered in its place. */
  function wireButton() {
    var btn = document.getElementById('bzS2g');
    if (!btn || !(window.google && window.google.accounts && window.google.accounts.id)) return;
    if (btn.getAttribute('data-gsi') === '1') return;
    btn.setAttribute('data-gsi', '1');
    var wrap = document.getElementById('bzGsiWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'bzGsiWrap';
      wrap.style.cssText = 'margin:6px 0 2px';
      btn.parentNode.insertBefore(wrap, btn);
    }
    wrap.innerHTML = '';
    try {
      window.google.accounts.id.renderButton(wrap, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', width: 300 });
      btn.style.display = 'none';
      log('gsi', 'google button on the card');
    } catch (e) { log('gsi', 'renderButton threw ' + String(e && e.message)); btn.style.display = ''; }
  }
  setInterval(wireButton, 600);
  function wire() {
    load(function () {
      try {
        window.google.accounts.id.initialize({ client_id: CLIENT, callback: onCredential, ux_mode: 'popup', auto_select: false });
        var btn = document.getElementById('bzS2g');
        if (btn) {
          btn.textContent = 'Sign in with Google (GIS)';
          btn.onclick = function () {
            try { window.google.accounts.id.prompt(); } catch (e) { log('gsi', 'prompt threw ' + String(e && e.message)); }
            try {
              window.google.accounts.id.renderButton(document.getElementById('bzS2gWrap') || btn.parentNode, { theme: 'outline', size: 'large', text: 'signin_with', width: 320 });
            } catch (e) {}
          };
        }
        log('gsi', 'ready client=' + CLIENT.slice(0, 20));
      } catch (e) { log('gsi', 'init threw ' + String(e && e.message)); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(wire, 400); });
  else setTimeout(wire, 400);
})();
