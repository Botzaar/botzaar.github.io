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
 lab.style.cssText = 'text-align:left;font-size:11px;letter-spacing:.08em;color:#8a95b0;margin:0 0 6px;text-transform:uppercase';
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
 return String(v || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 24);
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
 go.onclick = function () {
 var v = clean(inp.value);
 if (!v) {
 note.textContent = 'Type a name first, letters and numbers.';
 inp.focus();
 return;
 }
 try {
 var uid = localStorage.getItem('bzu-uid') || '';
 localStorage.setItem(HKEY, JSON.stringify(v));
 localStorage.setItem(STKEY, JSON.stringify('claimed'));
 localStorage.setItem('femo-handle-uid-v1', uid);
 localStorage.setItem(DONE, uid);
 } catch (e) {}
 var nx = document.getElementById('xNx5');
 try {
 if (nx) nx.click();
 } catch (e) {}
 setTimeout(function () {
 try {
 location.reload();
 } catch (e) {}
 }, 400);
 };
 back.onclick = function () {
 BZ.set(4);
 };

 host.appendChild(av);
 host.appendChild(lab);
 host.appendChild(inp);
 host.appendChild(note);
 host.appendChild(go);
 host.appendChild(back);
 paint();
 inp.focus();
 },
 };
})();
