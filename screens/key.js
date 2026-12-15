/* Step 4: the key, and nothing else. */
(function () {
  var BZ = (window.BZ = window.BZ || {});
  BZ.screens = BZ.screens || {};

  function keyText() {
    var kf = document.getElementById('gKF');
    var k = document.getElementById('gKey');
    var t = (kf && (kf.innerText || kf.textContent)) || (k && (k.textContent || '')) || '';
    return String(t).replace(/\s+/g, '');
  }

  BZ.screens.key = {
    title: 'Step 4 of 5.',
    sub: 'Your key is below. Copy it, then press Next.',
    render: function (host) {
      var t = keyText();
      var box = document.createElement('div');
      box.id = 'bz4box';
      box.style.cssText =
        'text-align:left;background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:10px;margin:0 0 10px;font-size:12px;line-height:1.5;color:#bdeccb;word-break:break-all';
      box.textContent = t || 'Your key is being made. This page fills in when it is ready.';

      var copy = document.createElement('button');
      copy.type = 'button';
      copy.id = 'bz4copy';
      copy.textContent = t ? 'Copy API key' : 'Waiting for the key';
      copy.style.cssText =
        'width:100%;margin:8px 0 0;padding:11px;border-radius:10px;border:1px solid #2c3656;background:#161d2f;color:#fff;font:inherit;font-size:13px;font-weight:bold';
      copy.onclick = function () {
        if (!t) return;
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
        } catch (e) {}
        copy.textContent = 'Copied';
        setTimeout(function () {
          copy.textContent = 'Copy API key';
        }, 2000);
      };

      var next = document.createElement('button');
      next.type = 'button';
      next.id = 'bz4next';
      next.textContent = 'Next';
      next.style.cssText =
        'width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
      next.onclick = function () {
        BZ.set(5);
      };

      var back = document.createElement('button');
      back.type = 'button';
      back.id = 'bz4back';
      back.textContent = 'Back';
      back.style.cssText =
        'width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:1px solid #2c3656;background:transparent;color:#cfd8ee;font:inherit;font-size:14px';
      back.onclick = function () {
        BZ.set(3);
      };

      host.appendChild(box);
      host.appendChild(copy);
      host.appendChild(next);
      host.appendChild(back);
      if (!t) setTimeout(function () { try { BZ.emit(); } catch (e) {} }, 1500);
    },
  };
})();
