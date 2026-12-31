/* bz-edit-fields.js - 2375 STAGING
   Three treatments for the Edit Profile field boxes, behind ?fields=1|2|3, on top of the black
   Settings-inspired page. Pastel black throughout: no navy, only a muted near-black lifted off the
   page. Every control stays where it is.
     ?fields=1  label above its own soft-black box
     ?fields=2  label inside the box, value under it in the same box
     ?fields=3  hairline box with a faint fill, label left and value right
   Without the flag this file does nothing. */
(function () {
  'use strict';
  if (window.__bzEditFields) return;
  window.__bzEditFields = 1;

  var m = /[?&]fields=([123])(?:&|$)/.exec(String(location.search || ''));
  if (!m) return;
  var v = m[1];

  /* the box styles the page already carries (2374) are as specific as these, so every rule below
     names the same shapes and the sheet is injected last: on a tie the later rule wins. */
  var S = '#pp.bzF' + v;
  var ROW = S + ' .bzEr,' + S + ' .bzEr:last-child,' +
            S + ' .bzECard .bzEr,' + S + ' .bzECard .bzEr:last-child,' +
            S + '.bzE1 .bzEr,' + S + '.bzE2 .bzEr,' + S + '.bzE3 .bzEr';

  var CSS = {
    '1':
      ROW + '{display:block!important;height:auto!important;background:transparent!important;' +
        'border:0!important;border-radius:0!important;margin:12px 12px!important;padding:0!important;' +
        'box-shadow:none!important}' +
      S + ' .bzEl{display:block!important;flex:none!important;font-size:9.5px!important;' +
        'letter-spacing:1.2px!important;color:#8b8f9b!important;margin:0 0 6px 3px!important}' +
      S + ' .bzEr input,' + S + ' .bzEr textarea{display:block!important;width:100%!important;' +
        'box-sizing:border-box!important;height:46px!important;background:#16171b!important;' +
        'border:1px solid #24262c!important;border-radius:12px!important;padding:0 13px!important;' +
        'font-size:14px!important;color:#e9ebef!important;text-align:left!important}' +
      S + ' .bzEr textarea{height:auto!important;min-height:72px!important;padding:11px 13px!important}' +
      S + ' .bzEr .bzSet{margin-top:9px!important;height:36px!important;border-radius:11px!important}',

    '2':
      ROW + '{display:block!important;height:auto!important;background:#16171b!important;' +
        'border:1px solid #24262c!important;border-radius:14px!important;margin:10px 12px!important;' +
        'padding:9px 14px 8px!important;box-shadow:none!important}' +
      S + ' .bzEl{display:block!important;flex:none!important;font-size:9px!important;' +
        'letter-spacing:1.1px!important;color:#787c88!important;margin:0 0 1px!important}' +
      S + ' .bzEr input,' + S + ' .bzEr textarea{display:block!important;width:100%!important;' +
        'box-sizing:border-box!important;height:26px!important;background:transparent!important;' +
        'border:0!important;padding:0!important;font-size:14.5px!important;color:#eceef2!important;' +
        'text-align:left!important}' +
      S + ' .bzEr textarea{height:auto!important;min-height:44px!important;padding:2px 0 0!important}' +
      S + ' .bzEr .bzSet{margin-top:6px!important;height:34px!important;border-radius:10px!important}',

    '3':
      ROW + '{display:flex!important;align-items:center!important;height:52px!important;' +
        'background:#111216!important;border:1px solid #2a2d34!important;border-radius:10px!important;' +
        'margin:8px 12px!important;padding:0 14px!important;box-shadow:none!important}' +
      S + ' .bzEl{flex:0 0 108px!important;font-size:9.5px!important;letter-spacing:1.1px!important;' +
        'color:#82868f!important;margin:0!important}' +
      S + ' .bzEr input,' + S + ' .bzEr textarea{flex:1 1 auto!important;width:auto!important;' +
        'background:transparent!important;border:0!important;padding:0!important;height:44px!important;' +
        'font-size:14px!important;color:#e9ebef!important;text-align:right!important}' +
      S + ' .bzEr textarea{height:auto!important;min-height:40px!important}' +
      S + ' .bzEr .bzSet{height:30px!important;border-radius:9px!important;margin-inline-start:10px!important}' +
      S + ' .bzUm{margin:0 14px 8px!important;text-align:right!important}'
  };

  function sheet() {
    if (document.getElementById('bzEditFieldsCss')) return;
    var st = document.createElement('style');
    st.id = 'bzEditFieldsCss';
    st.textContent = CSS[v];
    document.head.appendChild(st);
  }

  function mark() {
    var pp = document.getElementById('pp');
    if (pp) pp.classList.add('bzF' + v);
    return !!pp;
  }

  function boot() {
    sheet();
    if (mark()) return;
    var n = 0;
    var t = setInterval(function () {
      if (mark() || ++n > 120) clearInterval(t);
    }, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { sheet(); mark(); });
})();
