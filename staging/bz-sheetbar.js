/* bz-sheetbar.js - STAGING
   The photo sheet (#xCrop) is a fixed full-screen overlay, so on a short phone the
   bottom button can end up behind the tab bar and only its top edge shows. Stop the
   sheet above the tab bar and keep its button pinned to the bottom of the sheet. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.id = 'bzSheetBarCss';
  css.textContent = [
    '#xCrop{bottom:calc(64px + env(safe-area-inset-bottom,0px))!important;padding-bottom:14px!important;box-shadow:0 calc(64px + env(safe-area-inset-bottom,0px)) 0 0 #0b0e17!important}',
    '#xCrop .crSave{position:sticky;bottom:0;z-index:2;margin-bottom:0!important}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);
})();
