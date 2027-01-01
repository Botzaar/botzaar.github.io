/* 2427: an empty card was showing under Delete account in Settings - a .sec element with no
   heading, no text and no children, drawn as a full-width rounded pill. Which script builds it
   depends on the member, so this does not guess: any .sec inside Settings that has no text and
   no element children is hidden, and it is shown again the moment it gains content. Only
   display is touched, never the node, so a section that fills in later comes back on its own. */
(function () {
  'use strict';
  function sweep() {
    var set = document.getElementById('xSet');
    if (!set) return;
    var kids = set.children, i, c, empty;
    for (i = 0; i < kids.length; i++) {
      c = kids[i];
      if (!c.classList || !c.classList.contains('sec')) continue;
      if (c.id === 'bzSetOutSec') continue;
      empty = !(c.textContent || '').trim() && c.children.length === 0;
      if (empty) {
        if (!c.getAttribute('data-bzempty')) {
          c.setAttribute('data-bzempty', '1');
          c.style.setProperty('display', 'none', 'important');
        }
      } else if (c.getAttribute('data-bzempty')) {
        c.removeAttribute('data-bzempty');
        c.style.removeProperty('display');
      }
    }
  }
  function start() {
    sweep();
    setInterval(sweep, 800);
    try {
      new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
