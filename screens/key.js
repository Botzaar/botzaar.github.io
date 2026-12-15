/* Step 4: the key, and nothing else. If the app has not made one yet, this screen asks it to. */
(function () {
  var BZ = (window.BZ = window.BZ || {});
  BZ.screens = BZ.screens || {};

  function keyText() {
    var t = '';
    try {
      var kf = document.getElementById('gKF');
      var k = document.getElementById('gKey');
      t = (kf && (kf.innerText || kf.textContent)) || (k && (k.textContent || '')) || '';
    } catch (e) {}
    t = String(t).replace(/\s+/g, '');
    if (!t) {
      try {
        if (window.__bzTok) t = String(window.__bzTok).replace(/\s+/g, '');
      } catch (e) {}
    }
    return t;
  }

  var asked = false;
  function askApp() {
    if (asked) return;
    asked = true;
    try {
      var gen = document.getElementById('gGen');
      if (gen) gen.click();
    } catch (e) {}
  }

  function copyText(t) {
    try {
      var ta = document.createElement('textarea');
      ta.value = t;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (e) {
        try {
          navigator.clipboard.writeText(t);
        } catch (e2) {}
      }
      document.body.removeChild(ta);
      return true;
    } catch (e) {
      return false;
    }
  }

  BZ.screens.key = {
    title: 'Step 4 of 5.',
    sub: 'Your key is below. Copy it, then press Next.',
    render: function (host) {
      var box = document.createElement('div');
      box.id = 'bz4box';
      box.style.cssText =
        'text-align:left;background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:10px;margin:0 0 10px;font-size:12px;line-height:1.5;color:#bdeccb;word-break:break-all';
      var copy = document.createElement('button');
      copy.type = 'button';
      copy.id = 'bz4copy';
      copy.style.cssText =
        'width:100%;margin:8px 0 0;padding:11px;border-radius:10px;border:1px solid #2c3656;background:#161d2f;color:#fff;font:inherit;font-size:13px;font-weight:bold';
      var next = document.createElement('button');
      next.type = 'button';
      next.id = 'bz4next';
      next.textContent = 'Next';
      next.style.cssText =
        'width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
      var back = document.createElement('button');
      back.type = 'button';
      back.id = 'bz4back';
      back.textContent = 'Back';
      back.style.cssText =
        'width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:1px solid #2c3656;background:transparent;color:#cfd8ee;font:inherit;font-size:14px';

      var have = '';
      function paint() {
        var t = keyText();
        if (t && t !== have) {
          have = t;
          box.textContent = t;
          copy.textContent = 'Copy API key';
        }
        if (!t) {
          box.textContent = 'Making your key now. It fills in here by itself, in a few seconds.';
          copy.textContent = 'Waiting for the key';
        }
      }
      copy.onclick = function () {
        if (!have) return;
        if (!copyText(have)) return;
        copy.textContent = 'Copied';
        setTimeout(paint, 1800);
      };
      next.onclick = function () {
        BZ.set(5);
      };
      back.onclick = function () {
        BZ.set(3);
      };

      host.appendChild(box);
      host.appendChild(copy);
      host.appendChild(next);
      host.appendChild(back);
      paint();
      askApp();
      var n = 0;
      var iv = setInterval(function () {
        n++;
        paint();
        if (have || n > 60) clearInterval(iv);
      }, 500);
    },
  };
})();
