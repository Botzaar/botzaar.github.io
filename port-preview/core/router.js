/* The router owns the onboarding panel: exactly one screen is mounted at a time, and while it is
   mounted the app's own onboarding panel is hidden so nothing can paint a second screen underneath. */
(function () {
  var BZ = (window.BZ = window.BZ || {});
  var HOST = 'bzHost';

  function host() {
    var h = document.getElementById(HOST);
    if (h) return h;
    h = document.createElement('div');
    h.id = HOST;
    h.style.cssText =
      'position:fixed;inset:0;z-index:2147482000;background:#080b14;display:none;flex-direction:column;padding:16px 14px;box-sizing:border-box;overflow:auto;-webkit-overflow-scrolling:touch';
    document.body.appendChild(h);
    return h;
  }

  function appPanel() {
    return document.getElementById('gS2');
  }

  function mount() {
    var h = host();
    var step = BZ.step();
    var screen = BZ.screens && BZ.screens[step === 3 ? 'message' : step === 4 ? 'key' : step === 5 ? 'identity' : ''];
    if (!step || !screen) {
      h.style.display = 'none';
      var p0 = appPanel();
      if (p0) p0.style.visibility = '';
      return;
    }
    if (h.style.display === 'flex' && h.getAttribute('data-step') === String(step) && h.firstChild) {
      var p1 = appPanel();
      if (p1) p1.style.visibility = 'hidden';
      return;
    }
    h.setAttribute('data-step', String(step));
    h.style.display = 'flex';
    var p = appPanel();
    if (p) p.style.visibility = 'hidden';
    h.innerHTML = '';
    var head = document.createElement('div');
    head.style.cssText = 'text-align:center;margin:6px 0 12px';
    head.innerHTML =
      '<div style="font-size:13px;color:#cfd8ee;line-height:1.45"><b style="color:#fff">' +
      (screen.title || '') +
      '</b>' +
      (screen.sub || '') +
      '</div>';
    h.appendChild(head);
    var body = document.createElement('div');
    h.appendChild(body);
    try {
      screen.render(body);
    } catch (e) {}
  }

  /* While the app is still on the tool-choice step (class xp), nothing from the later steps may show under it. */
  (function () {
    var st = document.createElement('style');
    st.textContent =
      '#gS2.xp #bzMsgWrap,#gS2.xp #bzMsgCopy,#gS2.xp #bzMsgNext,#gS2.xp #bzMsgNext25,#gS2.xp #gBack,#gS2.xp #gKF,#gS2.xp #gKey,#gS2.xp #gCopyK,#gS2.xp #gGen,#gS2.xp #xNx5,#gS2.xp #bzKeyBox{display:none!important}';
    document.head.appendChild(st);
  })();

  BZ.on(mount);
  window.addEventListener('load', function () {
    setTimeout(mount, 400);
  });
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(mount, 400);
  });
  var n = 0;
  var iv = setInterval(function () {
    n++;
    mount();
    if (n > 3000) clearInterval(iv);
  }, 500);
  window.__bzRouterMount = mount;
})();
