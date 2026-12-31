/* bz-settings-variants.js - 2367 STAGING
   Three Settings designs behind a URL flag, so nothing replaces the page he has now:
     ?set=1  grouped list    - one list, section headers inside it, hairline dividers, no cards
     ?set=2  generous cards  - a card per section, more air, taller rows, bigger radius
     ?set=3  compact two-column - label left, value right, 36px rows, flat background
   Without the flag this file does nothing. Every control stays where it is and keeps its job;
   only layout changes. The bottom space that keeps Delete account clear of the bars comes from
   the tidy pass and is untouched here. */
(function () {
  'use strict';
  if (window.__bzSetVariants) return;
  window.__bzSetVariants = 1;

  var m = /[?&]set=([1234])(?:&|$)/.exec(String(location.search || ''));
  if (!m) return;
  var v = m[1];

  var CSS = {
    /* 1 - one list, headers inside it, hairline dividers, no card edges */
    '1':
      '#xSet.bzV1 #xSetN .card,#xSet.bzV1 .sec{background:transparent!important;border:0!important;' +
        'border-radius:0!important;padding:0 16px!important;margin:0!important}' +
      '#xSet.bzV1 .cap{margin:0!important;padding:20px 16px 8px!important;border-top:1px solid #232c44!important;' +
        'font-size:10.5px!important;letter-spacing:1.2px!important;color:#7f8db0!important}' +
      '#xSet.bzV1 #xSetN .card .row,#xSet.bzV1 .sec .row{height:52px!important;border-bottom:1px solid #1c2437!important}' +
      '#xSet.bzV1 .sec>div,#xSet.bzV1 .sec>button{margin-top:0!important}' +
      '#xSet.bzV1 .sec button{border-radius:0!important;border:0!important;border-bottom:1px solid #1c2437!important;' +
        'background:transparent!important;height:52px!important;font-size:13.5px!important}' +
      '#xSet.bzV1 #bzKeyCard>*{margin-top:0!important}' +
      '#xSet.bzV1 #bzKeyBox2{border-bottom:1px solid #1c2437!important;padding:10px 0!important}' +
      '#xSet.bzV1 #bzConnRow{gap:0!important}' +
      '#xSet.bzV1 #bzConnRow>button{border-radius:0!important;border:0!important;border-left:1px solid #1c2437!important;height:52px!important}' +
      '#xSet.bzV1 #xLgG{padding:0!important;gap:0!important}' +
      '#xSet.bzV1 #xLgG button{border-radius:0!important;border:0!important;border-bottom:1px solid #1c2437!important;height:44px!important}',

    /* 2 - a card per section, generous spacing, taller rows */
    '2':
      '#xSet.bzV2 #xSetN .card,#xSet.bzV2 .sec{border-radius:22px!important;padding:10px 20px!important;' +
        'margin:26px 0 0!important;background:#151d33!important;border:1px solid #26314e!important;' +
        'box-shadow:0 10px 26px rgba(0,0,0,.28)!important}' +
      '#xSet.bzV2 .cap{margin:30px 6px 12px!important;font-size:11px!important;letter-spacing:1.6px!important;' +
        'color:#93a1c4!important}' +
      '#xSet.bzV2 #xSetN .card .row{height:64px!important}' +
      '#xSet.bzV2 .sec>div,#xSet.bzV2 .sec>button{margin-top:14px!important}' +
      '#xSet.bzV2 .sec button{height:50px!important;border-radius:14px!important;font-size:14px!important}' +
      '#xSet.bzV2 #bzConnRow>button{height:50px!important;border-radius:14px!important}' +
      '#xSet.bzV2 #xLgG{gap:10px!important;padding:14px 0!important}' +
      '#xSet.bzV2 #xLgG button{height:48px!important;border-radius:14px!important}',

    /* 3 - compact two-column: label left, value right, flat background */
    '3':
      '#xSet.bzV3 #xSetN .card,#xSet.bzV3 .sec{background:transparent!important;border:0!important;' +
        'border-radius:0!important;padding:0 12px!important;margin:8px 0 0!important}' +
      '#xSet.bzV3 .cap{margin:18px 12px 4px!important;font-size:9.5px!important;letter-spacing:.9px!important;' +
        'color:#6f7d9c!important}' +
      '#xSet.bzV3 #xSetN .card .row{height:38px!important;border-bottom:1px solid #1b2233!important;' +
        'justify-content:space-between!important}' +
      '#xSet.bzV3 #xSetN .card .row>span:first-child{font-size:12.5px!important;color:#9aa7c4!important}' +
      '#xSet.bzV3 .sec>div,#xSet.bzV3 .sec>button{margin-top:6px!important}' +
      '#xSet.bzV3 .sec button{height:36px!important;border-radius:9px!important;font-size:12px!important}' +
      '#xSet.bzV3 #bzConnRow>button{height:36px!important;border-radius:9px!important;font-size:11px!important}' +
      '#xSet.bzV3 #xLgG{gap:6px!important;padding:6px 0!important}' +
      '#xSet.bzV3 #xLgG button{height:32px!important;border-radius:9px!important;font-size:11px!important}' +
      '#xSet.bzV3 #bzSetDelNote{margin:10px 2px 6px!important;font-size:11px!important}',

    /* 4 - iOS grouped list: a small grey header above one card per section, one row per setting with
       an icon chip on the left and its control on the right, and the header collapses its section */
    '4':
      '#xSet.bzV4 .cap{display:flex!important;align-items:center!important;justify-content:space-between!important;' +
        'margin:22px 8px 8px!important;font-size:11px!important;letter-spacing:.2px!important;color:#8fa0c8!important;' +
        'cursor:pointer!important;user-select:none!important}' +
      '#xSet.bzV4 .cap::after{content:"\\2304";font-size:14px;line-height:1;color:#6f7d9c}' +
      '#xSet.bzV4 .cap.bzShut::after{transform:rotate(-90deg)}' +
      '#xSet.bzV4 #xSetN .card,#xSet.bzV4 .sec{background:#131a2c!important;border:1px solid #232c44!important;' +
        'border-radius:16px!important;padding:0 16px!important;margin:0!important}' +
      '#xSet.bzV4 #xSetN .card.bzShut,#xSet.bzV4 .sec.bzShut{display:none!important}' +
      '#xSet.bzV4 #xSetN .card .row,#xSet.bzV4 .sec .row{height:54px!important;border-bottom:1px solid #1c2437!important;' +
        'justify-content:space-between!important;gap:12px!important}' +
      '#xSet.bzV4 #xSetN .card>*:last-child,#xSet.bzV4 .sec>*:last-child{border-bottom:0!important}' +
      '#xSet.bzV4 .sec>div,#xSet.bzV4 .sec>button{margin:0!important;border-radius:0!important;' +
        'border:0!important;border-bottom:1px solid #1c2437!important;background:transparent!important;' +
        'text-align:left!important;padding:0 0 0 40px!important;height:54px!important;font-size:14px!important}' +
      '#xSet.bzV4 .sec>#bzKeyCard{margin:0!important;border-bottom:1px solid #1c2437!important}' +
      '#xSet.bzV4 #bzKeyCard>*{margin:0!important;border-radius:0!important;border:0!important;' +
        'border-bottom:1px solid #1c2437!important;background:transparent!important;padding-left:40px!important}' +
      '#xSet.bzV4 #bzKeyBox2{padding:12px 0 12px 40px!important;font-size:13px!important}' +
      '#xSet.bzV4 #bzConnRow{width:100%!important;gap:0!important;margin:0!important;border-bottom:1px solid #1c2437!important}' +
      '#xSet.bzV4 #bzConnRow>button{height:54px!important;border-radius:0!important;border:0!important;' +
        'border-left:1px solid #1c2437!important;background:transparent!important;font-size:13px!important}' +
      '#xSet.bzV4 #bzConnRow>button:first-child{border-left:0!important}' +
      '#xSet.bzV4 #xLgG{padding:8px 0!important;gap:8px!important}' +
      '#xSet.bzV4 #xLgG button{height:40px!important;border-radius:10px!important}' +
      '#xSet.bzV4 .bzChip{flex:0 0 26px!important;width:26px!important;height:26px!important;border-radius:8px!important;' +
        'background:#1c2437!important;color:#9fb0d4!important;display:inline-flex!important;align-items:center!important;' +
        'justify-content:center!important;font-size:13px!important;margin-inline-end:10px!important}' +
      '#xSet.bzV4 .row>span:first-child,#xSet.bzV4 .sec>button{display:flex!important;align-items:center!important}'
  };

  function css() {
    var id = 'bzSetVariantCss';
    if (document.getElementById(id)) return;
    var st = document.createElement('style');
    st.id = id;
    st.textContent = CSS[v];
    document.head.appendChild(st);
  }

  /* a small glyph per row, picked from what the row says */
  var GLYPH = [
    [/profile/i, '\u25C9'], [/photo/i, '\u25C9'], [/email/i, '\u2709'], [/map/i, '\u2316'],
    [/pi account/i, '\u03C0'], [/password/i, '\u26BF'], [/language/i, 'A'], [/google/i, 'G'],
    [/api key/i, '\u26BF'], [/copy/i, '\u2398'], [/revoke/i, '\u2715'], [/agent/i, '\u2699'],
    [/sign out/i, '\u23FB'], [/delete/i, '\u232B'], [/botzaar name/i, '\u25A0'], [/age/i, '#'],
    [/about/i, '\u2261'], [/username/i, '@']
  ];
  function glyphFor(text) {
    for (var i = 0; i < GLYPH.length; i++) if (GLYPH[i][0].test(text)) return GLYPH[i][1];
    return '\u2022';
  }
  function chips(s) {
    var rows = s.querySelectorAll('#xSetN .card .row, .sec>button, .sec>div.st');
    Array.prototype.forEach.call(rows, function (r) {
      if (r.querySelector('.bzChip')) return;
      var label = r.querySelector('span') || r;
      var text = (label.textContent || r.textContent || '').trim();
      if (!text) return;
      var c = document.createElement('span');
      c.className = 'bzChip';
      c.textContent = glyphFor(text);
      r.insertBefore(c, r.firstChild);
    });
  }
  function collapse(s) {
    var caps = s.querySelectorAll('.cap');
    Array.prototype.forEach.call(caps, function (c) {
      if (c.getAttribute('data-bzfold')) return;
      var block = c.nextElementSibling;
      if (!block) return;
      c.setAttribute('data-bzfold', '1');
      c.addEventListener('click', function () {
        var shut = block.classList.toggle('bzShut');
        c.classList.toggle('bzShut', shut);
      });
    });
  }

  function run() {
    var s = document.getElementById('xSet');
    if (!s) return;
    css();
    var want = 'bzV' + v;
    if (!s.classList.contains(want)) s.classList.add(want);
    if (v === '4') {
      try { chips(s); collapse(s); } catch (e) {}
    }
  }

  setInterval(run, 700);
  if (document.readyState !== 'loading') setTimeout(run, 300);
  else document.addEventListener('DOMContentLoaded', run);
})();
