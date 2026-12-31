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

  var m = /[?&]set=([123])(?:&|$)/.exec(String(location.search || ''));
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
      '#xSet.bzV3 #bzSetDelNote{margin:10px 2px 6px!important;font-size:11px!important}'
  };

  function css() {
    var id = 'bzSetVariantCss';
    if (document.getElementById(id)) return;
    var st = document.createElement('style');
    st.id = id;
    st.textContent = CSS[v];
    document.head.appendChild(st);
  }

  function run() {
    var s = document.getElementById('xSet');
    if (!s) return;
    css();
    var want = 'bzV' + v;
    if (!s.classList.contains(want)) s.classList.add(want);
  }

  setInterval(run, 700);
  if (document.readyState !== 'loading') setTimeout(run, 300);
  else document.addEventListener('DOMContentLoaded', run);
})();
