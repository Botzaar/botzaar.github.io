/* bz-edit-designs.js - 2374 STAGING
   The Edit Profile page in the same design language as Settings, behind ?edit=1|2|3, so he can pick
   one. Nothing new is added: the same controls, regrouped and spaced the way the matching Settings
   direction is.
     ?edit=1  mirrors Settings ?set=1 - grouped list: small caps headers, hairlines, no card edges
     ?edit=2  mirrors Settings ?set=2 - generous cards: a caption above a card per group
     ?edit=3  mirrors Settings ?set=3 - compact two-column: label left, value right, flat, tight
   Without the flag this file does nothing. */
(function () {
  'use strict';
  if (window.__bzEditDesigns) return;
  window.__bzEditDesigns = 1;

  var m = /[?&]edit=([123])(?:&|$)/.exec(String(location.search || ''));
  if (!m) return;
  var v = m[1];

  /* 2373: the Edit Profile sheet is painted black exactly like Settings (#0b0e17), with the
     Settings card fill and hairline, so the two pages read as one system. */
  var CAP = '#pp .bzECap{font-weight:700!important;color:#8fa0c8!important;margin:0!important}' +
    '#pp .open{background:#0b0e17!important}' +
    '#pp{background:#0b0e17!important}';

  var CSS = {
    /* the numbers are the ones Settings ?set=1 uses */
    '1':
      CAP +
      '#pp.bzE1 .bzECap{padding:20px 16px 8px!important;border-top:1px solid #232c44!important;' +
        'font-size:10.5px!important;letter-spacing:1.2px!important;color:#7f8db0!important}' +
      '#pp.bzE1 .bzEr{display:flex!important;align-items:center!important;margin:0!important;' +
        'padding:0 16px!important;height:52px!important;border-bottom:1px solid #1c2437!important}' +
      '#pp.bzE1 .bzEl{flex:0 0 110px!important;font-size:10.5px!important;letter-spacing:1.2px!important;' +
        'color:#8fa0c8!important}' +
      '#pp.bzE1 .bzEr input,#pp.bzE1 .bzEr textarea{background:transparent!important;border:0!important;' +
        'padding:0!important;height:48px!important;font-size:14px!important}' +
      '#pp.bzE1 .bzEr .bzSet{height:34px!important;border-radius:10px!important}' +
      '#pp.bzE1 .bzUm{padding-inline-start:126px!important;margin:0 0 8px!important}',

    /* the numbers are the ones Settings ?set=2 uses */
    '2':
      CAP +
      '#pp.bzE2 .bzECap{margin:30px 6px 12px!important;font-size:11px!important;letter-spacing:1.6px!important;' +
        'color:#93a1c4!important}' +
      '#pp.bzE2 .bzECard{background:#131a2c!important;border:1px solid #232c44!important;border-radius:22px!important;' +
        'padding:10px 20px!important;margin:0!important;box-shadow:0 10px 26px rgba(0,0,0,.28)!important}' +
      '#pp.bzE2 .bzECard .bzEr{display:flex!important;align-items:center!important;margin:0!important;' +
        'height:64px!important;border-bottom:1px solid #1c2437!important}' +
      '#pp.bzE2 .bzECard .bzEr:last-child{border-bottom:0!important}' +
      '#pp.bzE2 .bzEl{flex:0 0 120px!important;font-size:10.5px!important;letter-spacing:1.2px!important;' +
        'color:#8fa0c8!important}' +
      '#pp.bzE2 .bzEr input,#pp.bzE2 .bzEr textarea{background:transparent!important;border:0!important;' +
        'padding:0!important;height:52px!important;font-size:15px!important}' +
      '#pp.bzE2 .bzEr .bzSet{height:40px!important;border-radius:14px!important}' +
      '#pp.bzE2 .bzUm{padding-inline-start:136px!important;margin:6px 0 10px!important}',

    /* the numbers are the ones Settings ?set=3 uses */
    '3':
      CAP +
      '#pp.bzE3 .bzECap{margin:18px 12px 4px!important;font-size:9.5px!important;letter-spacing:.9px!important;' +
        'color:#6f7d9c!important}' +
      '#pp.bzE3 .bzEr{display:flex!important;align-items:center!important;justify-content:space-between!important;' +
        'margin:0 12px!important;height:38px!important;border-bottom:1px solid #1b2233!important}' +
      '#pp.bzE3 .bzEl{flex:0 0 40%!important;font-size:11px!important;letter-spacing:.06em!important;' +
        'color:#9aa7c4!important}' +
      '#pp.bzE3 .bzEr input,#pp.bzE3 .bzEr textarea{background:transparent!important;border:0!important;' +
        'text-align:right!important;padding:0!important;height:34px!important;font-size:13px!important}' +
      '#pp.bzE3 .bzEr .bzSet{height:28px!important;border-radius:9px!important;padding:0 10px!important}' +
      '#pp.bzE3 .bzUm{margin:2px 12px 6px!important;padding-inline-start:0!important;text-align:right!important;' +
        'font-size:11px!important}'
  };

  /* 2374: every field is its own soft-black box - a muted near-black lifted off the page, no navy. */
  var BOX =
    '#pp .bzEr,#pp .bzECard .bzEr,#pp .bzEr:last-child,#pp .bzECard .bzEr:last-child{' +
      'background:#15171c!important;border:1px solid #23252b!important;border-radius:14px!important;' +
      'margin:8px 12px!important;padding:0 14px!important;box-sizing:border-box!important;' +
      'box-shadow:none!important}' +
    '#pp .bzECard{background:transparent!important;border:0!important;box-shadow:none!important;' +
      'padding:0!important;margin:0!important}' +
    '#pp.bzE2 .bzEr{height:58px!important}' +
    '#pp.bzE3 .bzEr{height:48px!important}' +
    '#pp .bzUm{margin:0 12px 10px!important}';

  function css() {
    var id = 'bzEditDesignCss';
    if (document.getElementById(id)) return;
    var st = document.createElement('style');
    st.id = id;
    st.textContent = CSS[v] + BOX;
    document.head.appendChild(st);
  }

  function rowOf(el) {
    var p = el;
    while (p && p.parentNode && !(p.classList && p.classList.contains('bzEr'))) p = p.parentNode;
    return p && p.classList && p.classList.contains('bzEr') ? p : el;
  }

  function capFor(id, text) {
    if (document.getElementById(id)) return;
    var first = document.getElementById(id === 'bzECapProfile' ? 'ppName' : 'bzUnIn');
    if (!first) return;
    var row = rowOf(first);
    if (!row || !row.parentNode) return;
    var c = document.createElement('div');
    c.className = 'cap bzECap';
    c.id = id;
    c.textContent = text;
    row.parentNode.insertBefore(c, row);
  }

  function group() {
    var first = document.getElementById('ppName');
    var user = document.getElementById('bzUnIn');
    if (!first || !user) return;
    var r0 = rowOf(first), r1 = rowOf(user);
    if (!r0 || !r1 || !r0.parentNode || !r1.parentNode) return;
    if (document.getElementById('bzECardProfile')) return;
    var mk = function (id, ids) {
      var c = document.createElement('div');
      c.className = 'bzECard';
      c.id = id;
      r0.parentNode.insertBefore(c, rowOf(document.getElementById(ids[0])));
      ids.forEach(function (fid) {
        var f = document.getElementById(fid);
        if (!f) return;
        var r = rowOf(f);
        if (r && r.parentNode) c.appendChild(r);
      });
      return c;
    };
    var a = mk('bzECardProfile', ['ppName', 'ppAge', 'ppBio', 'ppEmail']);
    var b = mk('bzECardUser', ['bzUnIn']);
    var note = document.getElementById('bzUnMsg');
    if (b && note && note.parentNode !== b) b.appendChild(note);
    if (a) capFor2(a, 'PROFILE');
    if (b) capFor2(b, 'USERNAME');
  }

  function capFor2(card, text) {
    var id = 'bzECap' + text.replace(/\W+/g, '');
    if (document.getElementById(id)) return;
    var c = document.createElement('div');
    c.className = 'cap bzECap';
    c.id = id;
    c.textContent = text;
    card.parentNode.insertBefore(c, card);
  }

  function run() {
    var p = document.getElementById('pp');
    if (!p) return;
    css();
    var want = 'bzE' + v;
    if (!p.classList.contains(want)) p.classList.add(want);
    try {
      if (v === '2') group();
      else { capFor('bzECapProfile', 'PROFILE'); capFor('bzECapUser', 'USERNAME'); }
    } catch (e) {}
  }

  setInterval(run, 700);
  if (document.readyState !== 'loading') setTimeout(run, 300);
  else document.addEventListener('DOMContentLoaded', run);
})();
