/* Botzaar - two Arabic strings that are content, not dictionary keys.
   1. The project card's default line is stored in English ("Your agent in your office") and was
      painted as-is inside the Arabic UI. It is data, so it cannot go in the dictionary: this maps
      that one exact string to Arabic for display, and leaves every other description alone.
   2. The like button's accessible name was the literal "Favorite", so a screen reader read an
      English word inside an Arabic page. It becomes إعجاب in Arabic and is left as it is otherwise.
   Both are display-only: nothing is written back to the database, and removing this file restores
   the previous behaviour exactly. */
(function () {
  var DESC_EN = "Your agent in your office";
  var DESC_AR = "وكيلك في مكتبك";
  function isAr() {
    try {
      var h = document.documentElement;
      return /(^|\s)lang-ar(\s|$)/.test(String(h.className || "")) || h.getAttribute("dir") === "ar";
    } catch (e) { return false; }
  }
  function fix() {
    if (!isAr()) return;
    try {
      var lk = document.querySelectorAll('button[data-a="like"][aria-label="Favorite"]');
      for (var i = 0; i < lk.length; i++) lk[i].setAttribute("aria-label", "إعجاب");
      var ds = document.querySelectorAll("#xPL .ds, #xProjSec .ds, #bzPosts .ds");
      for (var j = 0; j < ds.length; j++) {
        if (String(ds[j].textContent || "").trim() === DESC_EN) {
          ds[j].textContent = DESC_AR;
          ds[j].setAttribute("dir", "rtl");
        }
      }
    } catch (e) {}
  }
  setInterval(fix, 700);
  document.addEventListener("click", function () { setTimeout(fix, 250); }, true);
  try { window.addEventListener("bzlang", fix); } catch (e) {}
  fix();
})();
