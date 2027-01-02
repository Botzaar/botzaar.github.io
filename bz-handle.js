/* Botzaar - three layout corrections that only bite away from a phone, plus the handle at 320.
   1. The handle gave way first: it carries flex 1 3 auto in a row shared with the name, so at 320 it
      ellipsised to "@b…" while there was still room. Under 400px it stops shrinking and the row
      wraps, so the handle drops to its own line and shows in full.
   2. Wide screens had no cap: #xTl was 1280 wide at 1280 and the feed stretched to fill it. The feed
      and the bar's row are capped at 720px and centred, which is the reading column the rest of the
      app's proportions imply. Below 431 nothing changes, because the phone is already narrower.
   3. Like, Comment and Share were 26x21 and 24x21. The hit area is grown to at least 44x44 with a
      pseudo-element, so the glyphs and the card's shape stay exactly as they are. */
(function () {
  var CSS = ""
    + "@media (max-width:400px){"
    + "#xTlF .tlNm,#bzPosts .tlNm,#xTlSR .tlNm{flex-wrap:wrap!important}"
    + "#xTlF .tlHd,#bzPosts .tlHd,#xTlSR .tlHd{flex:0 0 auto!important;max-width:100%!important}"
    + "}"
    + "#xTlF .tlR button,#bzPosts .tlR button,#xTlSR .tlR button{position:relative}"
    + "#xTlF .tlR button::after,#bzPosts .tlR button::after,#xTlSR .tlR button::after{"
    + "content:\"\";position:absolute;left:-9px;right:-9px;top:-12px;bottom:-12px}"
    + "@media (min-width:431px){"
    + "#xTl{max-width:720px!important;margin-left:auto!important;margin-right:auto!important}"
    + "#xbar{max-width:720px!important;margin-left:auto!important;margin-right:auto!important}"
    + "}";
  function css() {
    var st = document.getElementById("bzHandleCss");
    if (!st) { st = document.createElement("style"); st.id = "bzHandleCss"; document.head.appendChild(st); }
    if (st.textContent !== CSS) st.textContent = CSS;
  }
  css();
  setInterval(css, 1500);
})();
