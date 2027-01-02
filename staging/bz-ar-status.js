/* Botzaar - the office status words in Arabic.
   The alerts painter had its own English-to-Arabic map; the office has the same problem in a
   different place. agText() in index.html returns English words for every agent state, and the
   member's own row in the employee list is built from a raw lowercase status, so the Arabic office
   showed "FEMO working · Stand by · 23:17" while every other row was Arabic.
   This file translates the words, not the screen: agText is wrapped so every list, card and roster
   that calls it gets the Arabic word, and a sweep catches the text already painted - whole words
   only, and only a leading status word in a "status · task · time" line, so a task name that
   happens to contain one of these words is left alone. Display only; nothing is written back. */
(function () {
  var AR = {
    "Working": "يعمل",
    "Waiting on you": "بانتظار ردك",
    "Stand by": "في وضع الانتظار",
    "Sleeping": "نائم",
    "No desk": "بلا مكتب",
    "No desk yet": "لا مكتب بعد",
    "Waiting for tasks": "بانتظار مهام",
    "Resting": "مستريح",
    "Working at the desk": "يعمل على المكتب",
    "working": "يعمل",
    "sleeping": "نائم",
    "idle": "غير مشغول",
    "Idle": "غير مشغول"
  };
  function isAr() {
    try {
      var h = document.documentElement;
      return /(^|\s)lang-ar(\s|$)/.test(String(h.className || "")) || h.getAttribute("dir") === "ar" || h.getAttribute("lang") === "ar";
    } catch (e) { return false; }
  }
  function swap(t) {
    var s = String(t || "");
    var k = s.trim();
    if (!k) return null;
    if (AR[k]) return s.replace(k, AR[k]);
    /* a leading status word in a "status · task · time" line */
    var m = /^(\s*)([^·]+?)(\s*·\s*)/.exec(s);
    if (m) {
      var w = m[2].trim();
      if (AR[w]) return m[1] + AR[w] + m[3] + s.slice(m[0].length);
    }
    return null;
  }
  function sweep() {
    if (!isAr()) return;
    try {
      var roots = [document.getElementById("dash"), document.getElementById("empCard"), document.getElementById("xTlSR")];
      for (var r = 0; r < roots.length; r++) {
        var root = roots[r];
        if (!root) continue;
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        var n;
        while ((n = w.nextNode())) {
          var out = swap(n.nodeValue);
          if (out !== null && out !== n.nodeValue) n.nodeValue = out;
        }
      }
    } catch (e) {}
  }
  try {
    var orig = window.agText;
    if (typeof orig === "function" && !orig.__bzArStatus) {
      var wrapped = function (k, nm) {
        var t = orig(k, nm);
        if (isAr() && AR[t]) return AR[t];
        return t;
      };
      wrapped.__bzArStatus = 1;
      window.agText = wrapped;
    }
  } catch (e) {}
  setInterval(sweep, 600);
  document.addEventListener("click", function () { setTimeout(sweep, 250); }, true);
  sweep();
})();
