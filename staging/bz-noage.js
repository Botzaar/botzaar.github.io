/* bz-noage.js - STAGING
   He asked for the Age field to be gone from Edit Profile, and for no age to show
   anywhere on the profile. The field is #ppAge, sitting in its own .bzEr row with a
   .bzEl label above it; the row is hidden rather than removed so the app's own
   fill code keeps finding the input. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.id = 'bzNoAgeCss';
  st.textContent = '#ppAge{display:none!important}';
  (document.head || document.documentElement).appendChild(st);

  function hide() {
    var a = document.getElementById('ppAge');
    if (!a) return;
    var row = a.closest ? a.closest('.bzEr') : null;
    if (row) {
      if (row.style.getPropertyValue('display') !== 'none') row.style.setProperty('display', 'none', 'important');
      return;
    }
    /* no design row around it: hide the input and the label that belongs to it */
    a.style.setProperty('display', 'none', 'important');
    var prev = a.previousElementSibling;
    while (prev && !/^(LABEL|DIV|SPAN)$/.test(prev.tagName)) prev = prev.previousElementSibling;
    if (prev && /^age$/i.test((prev.textContent || '').trim())) prev.style.setProperty('display', 'none', 'important');
  }

  var tries = 0;
  var iv = setInterval(function () {
    hide();
    if (++tries > 240) clearInterval(iv);
  }, 500);
  try {
    new MutationObserver(hide).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  document.addEventListener('DOMContentLoaded', hide);
  setTimeout(hide, 1200);
  setTimeout(hide, 3000);
})();
