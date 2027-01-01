/* bz-settings-tidy.js - 2362 STAGING
   The Settings page read as two different pages stacked: PRIVACY / OFFICE / PI NETWORK / LANGUAGE are
   small captions over one kind of card, and ACCOUNT LINKS / Instinct connection / ACCOUNT were a
   second style - their own background, their own radius, the heading inside the box, buttons of three
   different heights. This pass puts all of it on one system: the same caption above the same card, one
   10px rhythm inside a block, one button height, and the three-button row level with the full-width
   rows above it. Only layout is set here; nothing is removed and no control changes its job. */
(function () {
  'use strict';
  if (window.__bzSetTidy) return;
  window.__bzSetTidy = 1;

  function $(id) { return document.getElementById(id); }

  function css() {
    if ($('bzSetTidyCss')) return;
    var st = document.createElement('style');
    st.id = 'bzSetTidyCss';
    st.textContent =
      /* one card, the same one the top blocks already use */
      '#xSet .sec{background:#131a2c!important;border:1px solid #232c44!important;border-radius:16px!important;' +
        'padding:2px 16px 12px!important;margin:16px 0 0!important}' +
      '#xSet #bzSetOutSec{margin-bottom:12px!important}' +
      /* its label moves above the card, as a caption like the others */
      '#xSet .bzCap{margin:16px 4px 6px!important;font-size:10.5px!important;line-height:1.25!important;' +
        'letter-spacing:1.2px!important;font-weight:700!important;color:#8fa0c8!important}' +
      '#xSet .sec>h3{display:none!important}' +
      /* one rhythm inside a block */
      '#xSet .sec>div,#xSet .sec>button{margin-top:10px!important}' +
      '#xSet .sec>.st,#xSet .sec #bzSetDelNote{margin:10px 0 0!important;font-size:12px!important;' +
        'line-height:1.45!important;color:#8fa0c8!important}' +
      '#xSet .sec .acct>div{margin-top:10px!important}' +
      '#xSet .sec #bzKeyCard>*{margin-top:8px!important}' +
      '#xSet .sec #bzKeyCard>*:first-child{margin-top:0!important}' +
      /* a card inside a card is not a thing: the Google block sits flat on the card */
      '#xSet #xGLink{background:transparent!important;border:0!important;border-radius:0!important;padding:10px 0 0!important}' +
      /* one button height and radius inside every block */
      '#xSet .sec button{height:45px!important;border-radius:12px!important;font-size:13.5px!important;' +
        'box-sizing:border-box!important}' +
      /* the three-button row spans the card, level with the full-width rows above it */
      '#xSet #bzConnRow{width:100%!important;margin-top:10px!important}' +
      /* the note under ACCOUNT sits off the buttons, not against them */
      /* 2369: the delete warning sits under Sign out, centred, with room of its own - its second
         line was being covered by the Delete account button */
      '#xSet #bzSetDelNote{display:block!important;height:auto!important;max-height:none!important;' +
        'min-height:0!important;overflow:visible!important;white-space:normal!important;' +
        'text-align:center!important;line-height:1.5!important;padding:0 8px!important;' +
        'margin:16px 0 16px!important}' +
      '#xSet #bzSetDel{margin-top:0!important}' +
      /* 2371: the build line sits a little lower, with air under the header rule */
      '#xSet #xVerF{margin-top:10px!important}' +
      /* 2371: the photo sheet keeps the Save photo button clear of the tab bar, and still scrolls */
      '#xCrop{padding-bottom:104px!important}' +
      /* 2371: X and Facebook marks under the ACCOUNT block, marks only */
      '#xSet #bzSocial{display:flex!important;align-items:center!important;justify-content:center!important;' +
        'gap:26px!important;margin:18px 0 4px!important}' +
      '#xSet #bzSocial a{display:inline-flex!important;align-items:center!important;justify-content:center!important;' +
        'width:46px!important;height:46px!important;border-radius:14px!important;background:#161c2e!important;' +
        'border:1px solid #2b3560!important;text-decoration:none!important}' +
      '#xSet #bzSocial svg{width:22px!important;height:22px!important;fill:#cfd9f5!important}' +
      '#xSet #bzSetDel{margin-bottom:0!important}' +
      /* the sheet scrolls under a fixed Save bar and the tab bar; without this the last block
         (Delete account) cannot be scrolled clear of them */
      /* the app sets the sheet padding on #xSet.v3, which outranks a plain #xSet rule */
      '#xSet.v3{padding-bottom:140px!important}' +
      /* one gap before every caption: the two note lines above a caption had their own 10px */
      '#xSet #xProfNote,#xSet #bzPiMsg{margin-bottom:0!important}';
    document.head.appendChild(st);
  }

  /* the h3 as the label he should read: the text node only, so a help mark or a FREE tag beside it
     does not end up in the caption */
  function labelOf(h3) {
    var t = '';
    for (var i = 0; i < h3.childNodes.length; i++) {
      var n = h3.childNodes[i];
      if (n.nodeType === 3) { var s = (n.nodeValue || '').trim(); if (s) { t = s; break; } }
    }
    if (!t) t = (h3.textContent || '').trim();
    return t.replace(/\s*[?:]+$/, '');
  }

  /* the bottom blocks were built with their heading inside the box; the heading becomes the caption
     above it, so every block on the page reads the same way. A block that is not on screen (the page
     keeps several hidden sections in the same sheet) gets no caption, and one it already had is
     hidden with it - a caption for a hidden block would float on the page on its own. */
  /* a section whose own content is all hidden is not a section: nothing is drawn for it */
  function emptySection(sec) {
    var kids = sec.children;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].tagName === 'H3') continue;
      var r = kids[i].getBoundingClientRect();
      if (r.height > 1 && r.width > 1) return false;
    }
    return true;
  }

  /* 2428: a section whose content is all hidden still draws its own card - that is the empty pill
     under Delete account. The captions already had the test for it (emptySection); this uses the
     same answer on the block itself, but it never hides the block. Hiding it would be a trap: a
     display:none block measures its own content as zero for ever, so it could never come back.
     Instead the card's paint is neutralised - background, border, padding, margin, shadow - and the
     block keeps its place and its children. The moment anything inside it has size, its own inline
     style is put back exactly as it was. The ACCOUNT card is never touched. */
  var BZ_PAINT = ['background', 'border', 'padding', 'margin', 'box-shadow'];
  var BZ_SAVED = {};
  function neutralIfEmpty(sec, i) {
    if (!sec || sec.id === 'bzSetOutSec') return;
    var on = !!sec.getAttribute('data-bzempty');
    if (emptySection(sec)) {
      if (on) return;
      BZ_SAVED[i] = sec.getAttribute('style') || '';
      sec.setAttribute('data-bzempty', '1');
      sec.style.setProperty('background', 'transparent', 'important');
      sec.style.setProperty('border', '0', 'important');
      sec.style.setProperty('padding', '0', 'important');
      sec.style.setProperty('margin', '0', 'important');
      sec.style.setProperty('box-shadow', 'none', 'important');
    } else if (on) {
      sec.removeAttribute('data-bzempty');
      var keep = BZ_SAVED[i];
      for (var p = 0; p < BZ_PAINT.length; p++) sec.style.removeProperty(BZ_PAINT[p]);
      if (keep) sec.setAttribute('style', keep);
      delete BZ_SAVED[i];
    }
  }

  function cap(sec) {
    var h3 = sec.querySelector('h3');
    if (!h3) return;
    var label = labelOf(h3);
    /* 2365: he renamed this block - the caption reads "AI agent connection", nothing else changes */
    if (label === 'Instinct connection') label = 'AI agent connection';
    if (!label) return;
    var id = 'bzCap' + (sec.id || label.replace(/\W+/g, ''));
    var existing = $(id);
    var onScreen = sec.getBoundingClientRect().height > 1 && !emptySection(sec);
    if (!onScreen) {
      if (existing) existing.style.display = 'none';
      return;
    }
    if (existing) {
      if ((existing.textContent || '').trim() !== label) existing.textContent = label;
      existing.style.display = '';
      h3.style.display = 'none';
      return;
    }
    var c = document.createElement('div');
    c.className = 'cap bzCap';
    c.id = id;
    c.textContent = label;
    sec.parentNode.insertBefore(c, sec);
    h3.style.display = 'none';
  }

  function dropAggregate() {
    /* 2368: the public-aggregate block is an owner-only maintenance control the app has hidden since
       v899. He asked for it gone, so it is removed from the page instead of being captioned or hidden:
       the caption that kept appearing under it was mine, printed for a block with nothing in it. The
       mechanism itself stays reachable through window.__bzAggRun(). */
    var agg = $('bzAggCard');
    if (agg && agg.parentNode) agg.parentNode.removeChild(agg);
    var old = $('bzCapbzAggCard');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  /* 2371: Botzaar's own X and Facebook, as marks only, under the ACCOUNT block */
  var X_PATH = 'M18.9 1.2h3.7l-8.1 9.2 9.5 12.4h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.9L0 1.2h7.6l5.2 6.9zM17.6 20.6h2L6.5 3.2H4.3z';
  var FB_PATH = 'M13.5 21v-8.1h2.7l.4-3.1h-3.1V7.8c0-.9.3-1.5 1.6-1.5h1.7V3.5c-.3 0-1.3-.1-2.5-.1-2.4 0-4 1.5-4 4.2v2.3H7.5v3.1h2.7V21z';
  function social() {
    var sec = $('bzSetOutSec');
    if (!sec || $('bzSocial')) return;
    var row = document.createElement('div');
    row.id = 'bzSocial';
    row.innerHTML =
      '<a href="https://x.com/botzaar_ai" target="_blank" rel="noopener" aria-label="Botzaar on X">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + X_PATH + '"/></svg></a>' +
      '<a href="https://www.facebook.com/profile.php?id=61597128274558" target="_blank" rel="noopener" aria-label="Botzaar on Facebook">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + FB_PATH + '"/></svg></a>';
    sec.appendChild(row);
  }

  function run() {
    var s = $('xSet');
    if (!s) return;
    css();
    dropAggregate();
    try { social(); } catch (e) {}
    /* 2366: the sheet's padding comes from the app's own rule set, which outranks any stylesheet rule
       here, so the space that lets the last block clear the fixed Save bar and tab bar is written
       inline with priority - inline !important beats every rule */
    try {
      if (s.style.getPropertyValue('padding-bottom') !== '140px') s.style.setProperty('padding-bottom', '140px', 'important');
    } catch (e) {}
    var secs = s.querySelectorAll('.sec');
    for (var i = 0; i < secs.length; i++) { cap(secs[i]); neutralIfEmpty(secs[i], i); }
  }

  setInterval(run, 700);
  if (document.readyState !== 'loading') setTimeout(run, 300);
  else document.addEventListener('DOMContentLoaded', run);
})();
