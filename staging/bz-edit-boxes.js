/* bz-edit-boxes.js - 2383 STAGING
   Puts every Edit Profile field in its own soft-black box. Styles are set on the elements themselves
   (inline, important) so the app's own sheet and the design sheets cannot win over them.
     no flag    design 1: label above its own soft-black box (the chosen default)
     ?fields=1  label above its own soft-black box
     ?fields=2  label inside the box, value under it in the same box
     ?fields=3  underlined field, no box fill, label left and value right
   Pastel black only: #16171b fills, #24262c hairlines. No navy. Every control stays. */
(function () {
  'use strict';
  if (window.__bzEditBoxes) return;
  window.__bzEditBoxes = 1;

  var m = /[?&]fields=([123])(?:&|$)/.exec(String(location.search || ''));
  /* 2379: design 1 (label above its own box) is now the default; ?fields=2 and ?fields=3 stay as alternates */
  var v = m ? m[1] : '1';

  var SOFT = '#16171b';
  var HAIR = '#24262c';

  function set(el, k, val) { if (el && el.style) el.style.setProperty(k, val, 'important'); }

  function paint(row) {
    if (!row || !row.classList || !row.classList.contains('bzEr')) return;
    var label = row.querySelector('.bzEl');
    var input = row.querySelector('input, textarea');
    var btn = row.querySelector('.bzSet');

    if (v === '1') {
      set(row, 'display', 'flex'); set(row, 'flex-wrap', 'wrap'); set(row, 'align-items', 'center');
      set(row, 'height', 'auto'); set(row, 'background', 'transparent');
      set(row, 'border', '0'); set(row, 'border-radius', '0'); set(row, 'box-shadow', 'none');
      set(row, 'margin', '12px 12px'); set(row, 'padding', '0');
      set(label, 'display', 'block'); set(label, 'flex', '0 0 100%');
      set(label, 'font-size', '9.5px'); set(label, 'letter-spacing', '1.2px');
      set(label, 'color', '#8b8f9b'); set(label, 'margin', '0 0 6px 3px'); set(label, 'text-align', 'left');
      set(input, 'display', 'block'); set(input, 'width', 'auto'); set(input, 'flex', '1 1 auto'); set(input, 'box-sizing', 'border-box');
      set(input, 'height', input && input.tagName === 'TEXTAREA' ? '76px' : '46px');
      set(input, 'background', SOFT); set(input, 'border', '1px solid ' + HAIR);
      set(input, 'border-radius', '12px'); set(input, 'padding', '0 13px');
      set(input, 'font-size', '14px'); set(input, 'color', '#e9ebef'); set(input, 'text-align', 'left');
      set(btn, 'margin-top', '0'); set(btn, 'flex', '0 0 auto'); set(btn, 'margin-inline-start', '8px');
      set(btn, 'height', '36px'); set(btn, 'border-radius', '11px');
      return;
    }

    if (v === '2') {
      set(row, 'display', 'flex'); set(row, 'flex-wrap', 'wrap'); set(row, 'align-items', 'center'); set(row, 'height', 'auto');
      set(row, 'background', SOFT); set(row, 'border', '1px solid ' + HAIR);
      set(row, 'border-radius', '14px'); set(row, 'box-shadow', 'none');
      set(row, 'margin', '10px 12px'); set(row, 'padding', '9px 14px 8px');
      set(label, 'display', 'block'); set(label, 'flex', '0 0 100%');
      set(label, 'font-size', '9px'); set(label, 'letter-spacing', '1.1px');
      set(label, 'color', '#787c88'); set(label, 'margin', '0 0 1px'); set(label, 'text-align', 'left');
      set(input, 'display', 'block'); set(input, 'width', 'auto'); set(input, 'flex', '1 1 auto'); set(input, 'box-sizing', 'border-box');
      set(input, 'height', input && input.tagName === 'TEXTAREA' ? '46px' : '26px');
      set(input, 'background', 'transparent'); set(input, 'border', '0'); set(input, 'padding', '0');
      set(input, 'font-size', '14.5px'); set(input, 'color', '#eceef2'); set(input, 'text-align', 'left');
      set(btn, 'margin-top', '0'); set(btn, 'flex', '0 0 auto'); set(btn, 'margin-inline-start', '8px');
      set(btn, 'height', '34px'); set(btn, 'border-radius', '10px');
      return;
    }

    if (v === '3') {
      /* underlined field: no box fill, just a hairline under each row */
      set(row, 'display', 'flex'); set(row, 'align-items', 'center');
      set(row, 'height', '54px');
      set(row, 'background', 'transparent'); set(row, 'border', '0');
      set(row, 'border-bottom', '1px solid ' + HAIR);
      set(row, 'border-radius', '0'); set(row, 'box-shadow', 'none');
      set(row, 'margin', '0 14px'); set(row, 'padding', '0 2px');
      set(label, 'display', 'block'); set(label, 'flex', '0 0 108px');
      set(label, 'font-size', '9.5px'); set(label, 'letter-spacing', '1.1px');
      set(label, 'color', '#82868f'); set(label, 'margin', '0'); set(label, 'text-align', 'left');
      set(input, 'flex', '1 1 auto'); set(input, 'width', 'auto'); set(input, 'box-sizing', 'border-box');
      set(input, 'height', input && input.tagName === 'TEXTAREA' ? '40px' : '44px');
      set(input, 'background', 'transparent'); set(input, 'border', '0'); set(input, 'padding', '0');
      set(input, 'font-size', '14px'); set(input, 'color', '#e9ebef'); set(input, 'text-align', 'left');
      set(btn, 'height', '30px'); set(btn, 'border-radius', '9px'); set(btn, 'margin-inline-start', '10px');
      return;
    }

    /* v === '0': label left, value right, in a soft-black box */
    set(row, 'display', 'flex'); set(row, 'align-items', 'center');
    set(row, 'height', '56px');
    set(row, 'background', SOFT); set(row, 'border', '1px solid ' + HAIR);
    set(row, 'border-radius', '14px');
    set(row, 'box-shadow', 'none'); set(row, 'margin', '8px 12px'); set(row, 'padding', '0 14px');
    set(label, 'display', 'block'); set(label, 'flex', '0 0 108px');
    set(label, 'font-size', '9.5px'); set(label, 'letter-spacing', '1.1px');
    set(label, 'color', '#82868f'); set(label, 'margin', '0'); set(label, 'text-align', 'left');
    set(input, 'flex', '1 1 auto'); set(input, 'width', 'auto'); set(input, 'box-sizing', 'border-box');
    set(input, 'height', input && input.tagName === 'TEXTAREA' ? '40px' : '44px');
    set(input, 'background', 'transparent'); set(input, 'border', '0'); set(input, 'padding', '0');
    set(input, 'font-size', '14px'); set(input, 'color', '#e9ebef');
    set(input, 'text-align', 'left');
    set(btn, 'height', '30px'); set(btn, 'border-radius', '9px'); set(btn, 'margin-inline-start', '10px');
  }


  /* ---------- live availability on the username field (2380) ---------- */
  var RXU = /^[a-z0-9_]{3,20}$/;
  var RESERVED = ['admin', 'boss', 'botzaar', 'root', 'support', 'instinct', 'system', 'official', 'moderator', 'null', 'undefined'];
  function meUser() { try { return (window.__bz && window.__bz.user && window.__bz.user()) || null; } catch (e) { return null; } }
  function verdict(h, cb) {
    var u = meUser();
    if (!u || !window.__bz || !window.__bz.fb) return cb('error');
    window.__bz.fb().then(function (FB) {
      var F = FB.F, ref = F.doc(FB.db, 'handles', h);
      var p = (F.getDocFromServer ? F.getDocFromServer(ref) : Promise.reject(new Error('no server read')))
        .catch(function () { return F.getDoc(ref); });
      return p.then(function (sn) {
        if (!(sn && sn.exists && sn.exists())) return 'free';
        var owner = ''; try { owner = String((sn.data() || {}).uid || ''); } catch (e) {}
        return owner && owner === u.uid ? 'free' : 'taken';
      });
    }).then(function (v) { cb(v); }, function () { cb('error'); });
  }
  function watchUserRow(pp, urow) {
    var inp = urow.querySelector('input');
    if (!inp || inp.__bzAvWatch) return;
    inp.__bzAvWatch = 1;
    var line = pp.querySelector('#bzUserCheck');
    if (!line) {
      line = document.createElement('div');
      line.id = 'bzUserCheck';
      line.setAttribute('role', 'status');
      if (urow.nextSibling) urow.parentNode.insertBefore(line, urow.nextSibling);
      else urow.parentNode.appendChild(line);
    }
    set(line, 'font-size', '11px'); set(line, 'line-height', '1.5'); set(line, 'text-align', 'left');
    set(line, 'margin', '7px 16px 0'); set(line, 'font-weight', '400'); set(line, 'min-height', '16px');
    var tok = 0;
    function say(text, color) { line.textContent = text || ''; set(line, 'color', color || '#7b7f8b'); }
    inp.addEventListener('input', function () {
      var v = String(inp.value || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (v !== inp.value) { var at = inp.selectionStart; inp.value = v; try { inp.setSelectionRange(at, at); } catch (e) {} }
      var t = ++tok;
      if (!v) { say('', '#7b7f8b'); return; }
      if (v.length < 3) { say('3 to 20 lowercase letters, numbers or underscore.', '#7b7f8b'); return; }
      if (RESERVED.indexOf(v) >= 0 || !RXU.test(v)) { say('That username is unavailable. Pick another.', '#ff6b6b'); return; }
      say('Checking\u2026', '#7b7f8b');
      setTimeout(function () {
        if (t !== tok) return;
        verdict(v, function (res) {
          if (t !== tok) return;
          if (res === 'free') say('That username is available.', '#3ddc97');
          else if (res === 'taken') say('That username is taken. Try another.', '#ff6b6b');
          else say('Cannot check that right now. Try again in a moment.', '#7b7f8b');
        });
      }, 450);
    });
  }


  /* ---------- 2381/2382: Settings takes design 1's field look ----------
     Design 1 is a caption above a soft-black box. On Settings the box is the block itself
     (PRIVACY, OFFICE, ACCOUNT ...) and the rows keep Settings' own rhythm inside it. */
  function settingsRun() {
    var setEl = document.getElementById('xSet');
    if (!setEl) return false;
    var blocks = document.querySelectorAll('#xSetN .card, #xSet .card, #xSet .sec');
    for (var i = 0; i < blocks.length; i++) {
      var blk = blocks[i];
      set(blk, 'background', '#16171b'); set(blk, 'border', '1px solid #24262c');
      set(blk, 'border-radius', '14px'); set(blk, 'box-shadow', 'none');
      set(blk, 'padding', '12px 14px'); set(blk, 'margin', '0 12px 16px');
      var h3 = blk.querySelector('h3'); if (h3) set(h3, 'display', 'none');
      var rows = blk.querySelectorAll('.row');
      for (var r = 0; r < rows.length; r++) {
        set(rows[r], 'border-bottom', '1px solid #202329');
        set(rows[r], 'padding', '0');
        set(rows[r], 'height', '56px');
      }
    }
    var caps = setEl.querySelectorAll('.cap, .bzCap');
    for (var c = 0; c < caps.length; c++) {
      set(caps[c], 'display', 'block'); set(caps[c], 'font-size', '9.5px');
      set(caps[c], 'letter-spacing', '1.1px'); set(caps[c], 'line-height', '1.45');
      set(caps[c], 'color', '#8b8f9b'); set(caps[c], 'margin', '0 15px 6px');
      set(caps[c], 'text-align', 'left'); set(caps[c], 'font-weight', '700');
      set(caps[c], 'text-transform', 'uppercase');
    }
    var sts = setEl.querySelectorAll('.st');
    for (var t = 0; t < sts.length; t++) {
      set(sts[t], 'font-size', '12px'); set(sts[t], 'color', '#8b8f9b');
      set(sts[t], 'text-align', 'left');
    }
    return true;
  }

  function run() {
    var pp = document.getElementById('pp');
    if (!pp) return false;
    pp.classList.add('bzF' + v);
    var cards = pp.querySelectorAll('.bzECard');
    for (var c = 0; c < cards.length; c++) {
      set(cards[c], 'background', 'transparent'); set(cards[c], 'border', '0');
      set(cards[c], 'box-shadow', 'none'); set(cards[c], 'padding', '0');
      set(cards[c], 'margin', '0'); set(cards[c], 'border-radius', '0');
    }
    var rows = pp.querySelectorAll('.bzEr');
    for (var i = 0; i < rows.length; i++) paint(rows[i]);
    /* keep the app's own dated line ("you can change your username again on ...") and drop any static copy.
       The static note is left alone here: removing and rebuilding it on every pass left it flipping
       between English and the reader's language, because the pass had just translated the node this
       code then threw away. It is dropped below, and only when the app's own dated line is present. */
    var stale = pp.querySelector('#bzUserNote');
    var setBtn = pp.querySelector('.bzSet');
    var urow = setBtn ? (setBtn.closest ? setBtn.closest('.bzEr') : null) : null;
    if (urow) watchUserRow(pp, urow);
    var foundDated = false;
    var all = pp.querySelectorAll('div,span,p');
    for (var k = 0; k < all.length; k++) {
      var el = all[k];
      if (el.children.length || el.id === 'bzUserNote') continue;
      if (!/change your username again on/i.test(el.textContent || '')) continue;
      foundDated = true;
      set(el, 'font-size', '11px'); set(el, 'line-height', '1.5');
      set(el, 'color', '#7b7f8b'); set(el, 'text-align', 'left');
      set(el, 'margin', '7px 16px 0'); set(el, 'font-weight', '400');
      set(el, 'letter-spacing', '0');
    }
    if (foundDated && stale && stale.parentNode) stale.parentNode.removeChild(stale);
    if (!foundDated && urow && urow.parentNode && !document.getElementById('bzUserNote')) {
      var note = document.createElement('div');
      note.id = 'bzUserNote';
      var NOTE = 'You can change your username once every 7 days.';
      note.setAttribute('data-bzi18n', NOTE);
      note.textContent = (window.__bzTr ? window.__bzTr(NOTE) : NOTE);
      if (urow.nextSibling) urow.parentNode.insertBefore(note, urow.nextSibling);
      else urow.parentNode.appendChild(note);
      set(note, 'font-size', '11px'); set(note, 'line-height', '1.5');
      set(note, 'color', '#7b7f8b'); set(note, 'text-align', 'left');
      set(note, 'margin', '7px 16px 0'); set(note, 'font-weight', '400');
      set(note, 'letter-spacing', '0');
    }
    return true;
  }

  var pending = null;
  function soon() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; run(); }, 120);
  }

  function boot() {
    run();
    settingsRun();
    var sPending = null;
    var sObs = new MutationObserver(function () {
      if (sPending) return;
      sPending = setTimeout(function () { sPending = null; settingsRun(); }, 150);
    });
    var sAttach = setInterval(function () {
      var st = document.getElementById('xSet');
      if (st) { sObs.observe(st, { childList: true, subtree: true }); settingsRun(); clearInterval(sAttach); }
    }, 300);
    setTimeout(function () { clearInterval(sAttach); }, 60000);
    var tries = 0;
    var t = setInterval(function () {
      if (run() || ++tries > 120) clearInterval(t);
    }, 250);
    var obs = new MutationObserver(soon);
    var attach = setInterval(function () {
      var pp = document.getElementById('pp');
      if (pp) { obs.observe(pp, { childList: true, subtree: true }); clearInterval(attach); }
    }, 300);
    setTimeout(function () { clearInterval(attach); }, 30000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
