/* Botzaar - a build never lands on top of something a member is typing.
   The version watchers in ext.js and index.html reload the page the moment they see a newer build on
   the server. That is right for a stale page and wrong for a member mid-comment: the recording from
   his phone is a comment field, the keyboard, then the loading screen and the timeline - a deploy
   landing while he typed, taking the words with it.
   This defines the one question both watchers now ask first: is there unsaved typing on screen? While
   the answer is yes the reload waits, and it is tried again; the moment the field is blurred or
   emptied, the next check reloads as before. */
(function () {
  function typing() {
    try {
      var a = document.activeElement;
      if (!a) return false;
      var t = (a.tagName || "").toUpperCase();
      if (t !== "INPUT" && t !== "TEXTAREA" && a.isContentEditable !== true) {
        /* a comment box left open with text in it counts even after the keyboard is gone */
        var boxes = document.querySelectorAll(".ci input, .cmxF input, .tlEd textarea");
        for (var i = 0; i < boxes.length; i++) {
          if (String(boxes[i].value || "").length > 0) return true;
        }
        return false;
      }
      if (a.type === "checkbox" || a.type === "radio" || a.type === "button" || a.type === "submit") return false;
      return String(a.value || a.textContent || "").length > 0;
    } catch (e) { return false; }
  }
  /* 2482: a build must not reload a page the member is working in, ever.
     The first version waited for blur and reloaded after it, which is the same interruption one
     beat later. Once the member has touched this page at all, the watcher stands down for the life
     of the page: the new build arrives on his next real navigation, which reloads anyway. */
  var touched = false;
  try {
    ["pointerdown", "keydown", "touchstart", "focusin"].forEach(function (ev) {
      window.addEventListener(ev, function () { touched = true; }, true);
    });
  } catch (e) {}
  function hold() {
    if (touched) return true;
    return typing();
  }
  window.__bzHoldReload = hold;
})();
