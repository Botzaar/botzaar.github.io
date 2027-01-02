/* Botzaar - the timeline post menu has to be above the cards under it.
   The ••• menu is appended inside the card's header, and the card that follows it paints over the
   lower part of the menu. "Edit post" sat high enough to be hit; "Delete post" hit-tested as the next
   card's DIV.tlP, so a finger landed on the card and the button never ran. The same menu on the
   profile's Posts tab worked because nothing overlaps it there.
   This raises the card that owns an open menu above its siblings and puts the menu itself on a high
   layer, and drops both again when the menu closes. Nothing else about the menu changes. */
(function () {
  var CSS = ".tlMenu{position:absolute!important;z-index:60!important}#xTlF .tlP{position:relative}";
  function css() {
    var st = document.getElementById("bzTlMenuCss");
    if (!st) { st = document.createElement("style"); st.id = "bzTlMenuCss"; document.head.appendChild(st); }
    if (st.textContent !== CSS) st.textContent = CSS;
  }
  var owner = null;
  function release() {
    if (owner) { try { owner.style.zIndex = ""; owner.style.contain = owner.__bzCont || ""; } catch (e) {} owner = null; }
  }
  function raise(card) {
    if (owner === card) return;
    release();
    if (!card) return;
    owner = card;
    try {
      card.style.position = "relative";
      card.style.zIndex = "40";
      /* the cards carry contain:content, and paint containment clips the menu to the card's own box:
         the part of the menu that hangs below the card was never painted there and hit-tested as the
         next card. Dropping paint containment for the card that owns the open menu is what makes the
         Delete item the element under the tap. */
      if (!card.__bzCont) card.__bzCont = getComputedStyle(card).contain || "";
      card.style.contain = "layout style";
    } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var btn = t.closest('[data-a="mn"]');
    if (btn) {
      var card = btn.closest(".tlP");
      /* the app builds or removes the menu on this same click, so decide after it has */
      setTimeout(function () {
        css();
        var menu = card && card.querySelector(".tlMenu");
        if (menu) raise(card); else release();
      }, 0);
      return;
    }
    if (t.closest(".tlMenu") || t.closest('[data-a="pe"]') || t.closest('[data-a="pd"]') || t.closest('[data-a="pc"]') || t.closest('[data-a="ps"]')) {
      setTimeout(function () { if (!document.querySelector(".tlMenu")) release(); }, 0);
    }
  }, true);
  css();
})();
