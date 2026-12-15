/* Step 5: the name and the avatar, and nothing else. It writes the same two keys the app's own
 sheet writes, so the office opens on the same state. */
(function () {
  var BZ = (window.BZ = window.BZ || {});
  BZ.screens = BZ.screens || {};
  var HKEY = 'femo-handle-v1';
  var STKEY = 'femo-handle-st-v1';
  var DONE = 'bz-onboard-done';

  function readHandle() {
    try {
      return JSON.parse(localStorage.getItem(HKEY) || '""') || '';
    } catch (e) {
      return '';
    }
  }

  BZ.screens.identity = {
    title: 'Step 5 of 5.',
    sub: 'Pick the name your office shows, then open it.',
    render: function (host) {
      var av = document.createElement('div');
      av.id = 'bz5av';
      av.style.cssText = 'text-align:center;margin:0 0 10px';
      var lab = document.createElement('div');
      lab.textContent = 'Your name';
      lab.style.cssText =
        'text-align:left;font-size:11px;letter-spacing:.08em;color:#8a95b0;margin:0 0 6px;text-transform:uppercase';
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.id = 'bz5name';
      inp.value = readHandle();
      inp.maxLength = 24;
      inp.autocomplete = 'off';
      inp.style.cssText =
        'width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid #2c3656;background:#0b0e17;color:#fff;font:inherit;font-size:16px';
      var note = document.createElement('div');
      note.style.cssText = 'text-align:left;font-size:11.5px;color:#8a95b0;margin:8px 0 0;line-height:1.5';
      var go = document.createElement('button');
      go.type = 'button';
      go.id = 'bz5go';
      go.textContent = 'Enter office';
      go.style.cssText =
        'width:100%;margin:12px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
      var back = document.createElement('button');
      back.type = 'button';
      back.id = 'bz5back';
      back.textContent = 'Back';
      back.style.cssText =
        'width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:1px solid #2c3656;background:transparent;color:#cfd8ee;font:inherit;font-size:14px';

      function clean(v) {
        return String(v || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9_.-]/g, '')
          .slice(0, 24);
      }
      function paint() {
        var v = clean(inp.value) || 'me';
        try {
          if (window.__bzRobotImg) {
            av.innerHTML = window.__bzRobotImg(v, 96, '#5fd0c4');
          }
        } catch (e) {}
      }
      inp.oninput = function () {
        paint();
        note.textContent = '';
      };
      inp.onkeydown = function (e) {
        if (e.key === 'Enter') go.click();
      };
      var pick = 'boy';
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;margin:10px 0 0';
      function tile(label, val) {
        var t = document.createElement('button');
        t.type = 'button';
        t.textContent = label;
        t.setAttribute('data-av', val);
        t.style.cssText =
          'flex:1;padding:11px;border-radius:12px;border:1px solid #2c3656;background:#161d2f;color:#fff;font:inherit;font-size:13px;font-weight:bold';
        t.onclick = function () {
          pick = val;
          paintTiles();
        };
        row.appendChild(t);
        return t;
      }
      function paintTiles() {
        [].forEach.call(row.children, function (c) {
          var on = c.getAttribute('data-av') === pick;
          c.style.borderColor = on ? '#5fd0c4' : '#2c3656';
          c.style.background = on ? '#12332f' : '#161d2f';
        });
      }
      tile('Boy', 'boy');
      tile('Girl', 'girl');
      paintTiles();
      var busy = false;
      go.onclick = function () {
        if (busy) return;
        var v = clean(inp.value);
        if (v.length < 3) {
          note.textContent = 'Type a name of 3 to 20 letters or numbers.';
          inp.focus();
          return;
        }
        var gi = document.getElementById('xGi');
        var gnm = document.getElementById('xGnm');
        var gb = document.getElementById('xGb');
        var tb = document.getElementById(pick === 'girl' ? 'xFg' : 'xFb');
        if (!gi || !gnm || !gb) {
          note.textContent = 'The app is still loading. Try again in a moment.';
          return;
        }
        busy = true;
        go.textContent = 'Checking...';
        note.textContent = '';
        try {
          gi.value = v;
          gi.dispatchEvent(new Event('input', { bubbles: true }));
          gnm.value = v.slice(0, 14);
          gnm.dispatchEvent(new Event('input', { bubbles: true }));
          if (tb) tb.click();
          gi.value = v;
          gb.click();
        } catch (e) {}
        var n = 0;
        var iv = setInterval(function () {
          n++;
          var ok = false;
          try {
            ok = JSON.parse(localStorage.getItem(STKEY) || '""') === 'claimed' && !!readHandle();
          } catch (e) {}
          if (ok) {
            clearInterval(iv);
            setTimeout(function () {
              try {
                location.reload();
              } catch (e) {}
            }, 600);
            return;
          }
          var ge = document.getElementById('xGe');
          var msg = ge && ge.textContent ? ge.textContent.trim() : '';
          if (msg && !/checking/i.test(msg) && n > 2) {
            clearInterval(iv);
            busy = false;
            go.textContent = 'Enter office';
            note.textContent = msg;
            return;
          }
          if (n > 40) {
            clearInterval(iv);
            busy = false;
            go.textContent = 'Enter office';
            note.textContent = 'The server did not answer. Tap Enter office again.';
          }
        }, 300);
      };
      back.onclick = function () {
        BZ.set(4);
      };

      host.appendChild(av);
      host.appendChild(lab);
      host.appendChild(inp);
      host.appendChild(row);
      host.appendChild(note);
      host.appendChild(go);
      host.appendChild(back);
      paint();
      inp.focus();
    },
  };
})();
