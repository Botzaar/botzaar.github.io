/* bz-agent-review.js - 2358 STAGING
   The button in Settings / Instinct connection reads "Choose another agent". Tapping it walks the two
   sign-up pages the member asked for - step 2 (choose your tool) and step 3 (the connection message) -
   and ends on Done, back in Settings.

   It is a review, not a second sign-up. The pages are the real ones, drawn by the app's own renderer,
   so they cannot drift from the sign-up; nothing is written: no tool, no consent, no draft, no step,
   no key. The sign-out control inside the page is inert while the review is open. */
(function () {
  'use strict';
  if (window.__bzAgentReview) return;

  var HOST = 'bzAgRev';
  var page = 2;
  var open = false;

  function el(id) { return document.getElementById(id); }

  function host() {
    var h = el(HOST);
    if (h) return h;
    h = document.createElement('div');
    h.id = HOST;
    h.setAttribute('role', 'dialog');
    h.setAttribute('aria-label', 'Choose another agent');
    h.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:#0b0f1a;overflow-y:auto;' +
      'display:none;-webkit-overflow-scrolling:touch';
    document.body.appendChild(h);
    return h;
  }

  /* the page renderer asks for a translator by name; outside the sign-up module there is no global
     one, and without it the renderer throws and the page never draws */
  function translator() {
    if (typeof window.fxT === 'function') return window.fxT;
    var t = function (s) { return s; };
    window.fxT = t;
    return t;
  }

  function draw() {
    var h = host();
    var html = '';
    translator();
    try { html = (window.BZ && window.BZ.render) ? String(window.BZ.render('C', page)) : ''; } catch (e) { html = ''; }
    if (!html) { shut(); return false; }

    /* the page's own styles are scoped to #bzStepsV2, so the page goes inside one */
    h.innerHTML = '<div id="bzStepsV2" style="height:100%">' + html + '</div>';
    var box = h.querySelector('#bzStepsV2');

    var ph = h.querySelector('.ph');
    if (ph) { ph.style.width = '100%'; ph.style.maxWidth = '460px'; ph.style.margin = '0 auto'; }

    /* the decorative robot band sits where the buttons go in this shorter page; it is not part of what
       the two steps say, so it stays out of the review */
    var band = h.querySelector('.band');
    if (band) band.style.display = 'none';

    /* the page's own button row, pinned to the bottom of the page with the page's own background */
    var foot = h.querySelector('.foot');
    if (foot) foot.style.cssText = 'position:absolute;left:0;right:0;bottom:0;z-index:4;padding:14px 18px ' +
      'calc(16px + env(safe-area-inset-bottom,0px));background:#0b0f1a';

    /* a review writes nothing: the page's own sign-out control does not work here */
    Array.prototype.forEach.call(h.querySelectorAll('[data-signout]'), function (b) {
      b.style.pointerEvents = 'none';
      b.setAttribute('aria-hidden', 'true');
    });

    /* Next always works in a review: nothing has to be chosen or ticked just to look at the pages */
    Array.prototype.forEach.call(h.querySelectorAll('button[disabled]'), function (b) {
      b.disabled = false;
      b.removeAttribute('disabled');
    });

    var nx = h.querySelector('[data-nav="next"]');
    var bk = h.querySelector('[data-nav="back"]');
    if (nx) {
      if (page === 3) nx.textContent = 'Done';
      nx.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); step(1); }, true);
    }
    if (bk) bk.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); step(-1); }, true);
    Array.prototype.forEach.call(h.querySelectorAll('[data-skip],[data-nav="skip"]'), function (s) {
      s.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); step(1); }, true);
    });

    /* tapping a tool marks it on screen and records nothing */
    Array.prototype.forEach.call(h.querySelectorAll('[data-tile]'), function (t) {
      t.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (/soon/.test(String(t.className))) return;
        Array.prototype.forEach.call(box.querySelectorAll('[data-tile]'), function (o) { o.classList.remove('on'); });
        t.classList.add('on');
      }, true);
    });

    var cp = h.querySelector('[data-copy]');
    if (cp) cp.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var m = h.querySelector('[data-msgbox]');
      var txt = m ? String(m.innerText || m.textContent || '') : '';
      var said = function () { cp.textContent = 'Copied'; };
      try {
        if (txt && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(said, said);
        else said();
      } catch (err) { said(); }
    }, true);

    h.style.display = 'block';
    h.scrollTop = 0;
    return true;
  }

  function step(d) {
    var to = page + d;
    if (to < 2 || to > 3) { shut(); return; }
    page = to;
    draw();
  }

  function shut() {
    open = false;
    var h = el(HOST);
    if (h) { h.style.display = 'none'; h.innerHTML = ''; }
    var s = el('xSet');
    if (s) {
      s.style.display = 'block';
      try { document.body.classList.add('bzSetOpen'); } catch (e) {}
    }
    var b = el('iaConn');
    if (b) { try { b.scrollIntoView({ block: 'center' }); } catch (e) {} }
  }

  window.__bzAgentReview = function () {
    try { page = 2; open = true; return draw(); } catch (e) { return false; }
  };
  window.__bzAgentReviewClose = shut;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && open) shut();
  });
})();
