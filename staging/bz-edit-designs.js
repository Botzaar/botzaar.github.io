/* bz-edit-designs.js - 2370 STAGING
   Three layouts for the Edit Profile page, behind ?edit=1|2|3, so he can pick one. Same page, same
   controls, only the grouping and the spacing change. Without the flag this file does nothing.
     ?edit=1  label above, full-width box - a plain form sheet, one field per block
     ?edit=2  compact two-column - label left, value right, hairline rows in one list
     ?edit=3  grouped cards - "Your details" and "Account" as two cards, the photo and the boss figure
              standing on their own */
(function () {
  'use strict';
  if (window.__bzEditDesigns) return;
  window.__bzEditDesigns = 1;

  var m = /[?&]edit=([123])(?:&|$)/.exec(String(location.search || ''));
  if (!m) return;
  var v = m[1];

  var CSS = {
    '1':
      '#pp.bzE1 .bzEr{display:block!important;margin-top:18px!important}' +
      '#pp.bzE1 .bzEl{display:block!important;flex:none!important;width:auto!important;' +
        'margin:0 2px 8px!important;font-size:10.5px!important;letter-spacing:1.2px!important}' +
      '#pp.bzE1 .bzEr input,#pp.bzE1 .bzEr textarea{width:100%!important;box-sizing:border-box!important;' +
        'height:46px!important;border-radius:12px!important}' +
      '#pp.bzE1 #bzUnRow{display:grid!important;grid-template-columns:1fr auto!important;gap:10px!important;' +
        'align-items:center!important}' +
      '#pp.bzE1 #bzUnRow .bzEl{grid-column:1 / -1!important;margin-bottom:0!important}' +
      '#pp.bzE1 .bzEr .bzSet{height:46px!important;border-radius:12px!important}' +
      '#pp.bzE1 .bzUm{padding-inline-start:0!important;text-align:center!important}',

    '2':
      '#pp.bzE2 .bzEr{display:flex!important;align-items:center!important;min-height:44px!important;' +
        'margin:0!important;padding:0 2px!important;border-bottom:1px solid #1c2437!important}' +
      '#pp.bzE2 .bzEl{flex:0 0 40%!important;font-size:11px!important;letter-spacing:.06em!important;' +
        'color:#8fa0c8!important}' +
      '#pp.bzE2 .bzEr input,#pp.bzE2 .bzEr textarea{flex:1 1 auto!important;min-width:0!important;' +
        'background:transparent!important;border:0!important;text-align:right!important;padding:0!important;' +
        'height:40px!important;font-size:13.5px!important}' +
      '#pp.bzE2 .bzEr .bzSet{height:32px!important;padding:0 12px!important;margin-inline-start:8px!important}' +
      '#pp.bzE2 .bzUm{padding-inline-start:0!important;text-align:right!important;font-size:11px!important}',

    '3':
      '#pp.bzE3 .bzCard{background:#131a2c;border:1px solid #232c44;border-radius:16px;' +
        'padding:4px 16px 12px;margin-top:16px}' +
      '#pp.bzE3 .bzCardH{font-size:10.5px;letter-spacing:1.2px;font-weight:700;color:#8fa0c8;' +
        'margin:14px 2px 0}' +
      '#pp.bzE3 .bzCard .bzEr{display:flex!important;align-items:center!important;margin-top:12px!important}' +
      '#pp.bzE3 .bzCard .bzEl{flex:0 0 96px!important}' +
      '#pp.bzE3 .bzCard .bzUm{padding-inline-start:108px!important}'
  };

  function css() {
    var id = 'bzEditDesignCss';
    if (document.getElementById(id)) return;
    var st = document.createElement('style');
    st.id = id;
    st.textContent = CSS[v];
    document.head.appendChild(st);
  }

  function rowOf(el) {
    var p = el;
    while (p && p.parentNode && !(p.classList && p.classList.contains('bzEr'))) p = p.parentNode;
    return p && p.classList && p.classList.contains('bzEr') ? p : el;
  }

  function card(title, ids) {
    var first = document.getElementById(ids[0]);
    if (!first) return;
    var row0 = rowOf(first);
    var id = 'bzG' + title.replace(/\W+/g, '');
    if (document.getElementById(id)) return;
    if (!row0 || !row0.parentNode) return;
    var c = document.createElement('div');
    c.className = 'bzCard';
    c.id = id;
    var h = document.createElement('div');
    h.className = 'bzCardH';
    h.textContent = title;
    c.appendChild(h);
    row0.parentNode.insertBefore(c, row0);
    ids.forEach(function (fid) {
      var f = document.getElementById(fid);
      if (!f) return;
      var r = rowOf(f);
      if (r && r.parentNode) c.appendChild(r);
    });
    return c;
  }

  function group() {
    var c1 = card('YOUR DETAILS', ['ppName', 'ppAge', 'ppBio']);
    var c2 = card('ACCOUNT', ['ppEmail', 'bzUnIn']);
    var note = document.getElementById('bzUnMsg');
    if (c2 && note && note.parentNode !== c2) c2.appendChild(note);
    return !!(c1 || c2);
  }

  function run() {
    var p = document.getElementById('pp');
    if (!p) return;
    css();
    var want = 'bzE' + v;
    if (!p.classList.contains(want)) p.classList.add(want);
    if (v === '3') { try { group(); } catch (e) {} }
  }

  setInterval(run, 700);
  if (document.readyState !== 'loading') setTimeout(run, 300);
  else document.addEventListener('DOMContentLoaded', run);
})();
