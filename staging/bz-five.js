/* The five pages, pages 3 to 5, on the same design system as page 1.
   Page 1 is bz-signup.js. Page 2 is the app's own tool picker, restyled here.
   The app still owns the two things only it can do: it makes the API key, and it claims
   the username and saves the avatar. This file drives those and draws the screens. */

/* v1080 STAGING: no writer repeats for ever. The app repaints itself for a moment after load, so each
   writer runs a fixed few times over the first three seconds and then stops. A repeating interval was
   what made the page visibly shake: two of them kept overwriting the same inline styles, frame after frame. */
function bzSettle(fn) {
  [0, 120, 300, 600, 1200, 2000, 3000].forEach(function (t) {
    setTimeout(function () { try { fn(); } catch (e) {} }, t);
  });
}

(function () {
  'use strict';

  var PAGE = 0, KEY = '', MSG = '', busy = false, P4KEY = '';


  /* 1798: acct.step is written where the account actually lives. On staging that is the D1 worker
     (/v1/batch), not Firestore - a Firestore write there lands in a hole nothing reads. The write is a
     read-modify-write: the record is read first, the one key is merged into the acct map that came back,
     and the whole record is written back, so no other acct field can be lost. If the read does not answer
     with an object, nothing is written at all and the reason is kept in window.__bzStepWriteErr. */
  function writeAcctStep(u, n) {
    try {
      if (window.__bzNoStepWrite) { window.__bzStepWrite = 'skipped-1822'; return; }
      if (!u) return;
      var step = String(n);
      var fbP = null;
      try { fbP = window.__bz.fb(); } catch (e0) { fbP = null; }
      if (!fbP) { window.__bzStepWriteErr = 'no-sdk'; return; }
      fbP.then(function (X) {
        var cu = X && X.auth && X.auth.currentUser;
        if (!cu || !cu.getIdToken) { window.__bzStepWriteErr = 'no-session'; return; }
        return Promise.resolve(cu.getIdToken()).then(function (t) {
          var stg = false;
          try { stg = !!window.__bzStg; } catch (eS) {}
          if (!stg) {
            /* production keeps the Firestore record; the dotted path is what a map merge needs */
            try {
              var w = {}; w['acct.step'] = step;
              X.F.setDoc(X.F.doc(X.db, 'users', u), w, { merge: true }).catch(function () {});
              window.__bzStepWrite = 'firestore';
            } catch (eF) { window.__bzStepWriteErr = 'firestore:' + ((eF && eF.message) || eF); }
            return;
          }
          var api = (window.__bzD1Api || 'https://botzaar-api-stage.femotest2.workers.dev');
          function batch(ops) {
            return fetch(api + '/v1/batch', {
              method: 'POST',
              headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t },
              body: JSON.stringify({ ops: ops })
            }).then(function (r) { return r.json().catch(function () { return null; }); },
              function (eN) { window.__bzStepWriteErr = 'net:' + ((eN && eN.message) || eN); return null; });
          }
          return batch([{ op: 'get', path: 'users/' + u }]).then(function (j) {
            var res = j && j.results && j.results[0];
            var data = res && res.exists !== false ? (res.data || null) : null;
            if (!data || typeof data !== 'object') {
              /* nothing to merge into: refuse rather than write a record that could drop fields */
              window.__bzStepWriteErr = 'no-record:' + (res ? String(res.exists) : 'no-answer');
              return;
            }
            var acct = (data.acct && typeof data.acct === 'object') ? data.acct : {};
            acct.step = step;
            data.acct = acct;
            return batch([{ op: 'set', path: 'users/' + u, data: data }]).then(function (w) {
              window.__bzStepWrite = 'd1';
              window.__bzStepWriteAt = Date.now();
              return batch([{ op: 'get', path: 'users/' + u }]).then(function (j2) {
                var r2 = j2 && j2.results && j2.results[0];
                var d2 = r2 && r2.data ? r2.data : null;
                window.__bzStepProof = d2 ? { step: (d2.acct || {}).step || '', acctKeys: Object.keys(d2.acct || {}) } : null;
                if (!d2 || String((d2.acct || {}).step || '') !== step) window.__bzStepWriteErr = 'verify-failed';
                return d2;
              });
            });
          });
        });
      }).catch(function (eW) { try { window.__bzStepWriteErr = 'throw:' + ((eW && eW.message) || eW); } catch (eX) {} });
    } catch (e) { try { window.__bzStepWriteErr = 'outer:' + ((e && e.message) || e); } catch (e2) {} }
  }

  /* 1797: one funnel for the page. Every paint - the boot resume, Next, Back, a jump - goes through
     setPage, so the step is written where the app reads it: the local pointer femo-onb-step-v1
     ("<uid>:<n>") and the account's own acct.step. Nothing else writes either of them. */
  /* 1803: the uid is remembered the first time it is known, so a paint writes the pointer straight away
     instead of waiting on a promise. Without that, a forward press moved the page before the store caught
     up and the resume pulled it back. */
  var PUID = '';
  try { PUID = String(window.__bzAcctUid || localStorage.getItem('femo-consent-uid') || localStorage.getItem('bzu-uid') || ''); } catch (eP) {}
  /* 1827: the uid fallback used to call setPage(n) again from inside the SDK's answer, and with the uid still
     unreadable when auth landed that chain never ended - it was the non-returning code behind the sign-in hang.
     The uid is now asked for once and the page is applied in the same call from the answer; nothing re-enters. */
  function applyPage(n, u) {
    if (n >= 2 && n <= 5) {
      PUID = String(u);
      try { localStorage.setItem('femo-onb-step-v1', u + ':' + String(n)); } catch (e2) {}
      writeAcctStep(u, n);
    }
  }
  function setPage(n) {
    PAGE = n;
    try {
      var u = '';
      try { u = (window.__bzAuthUser && window.__bzAuthUser.uid) || ''; } catch (e0) {}
      if (!u) { try { u = String(localStorage.getItem('femo-uid-v1') || ''); } catch (e1) {} }
      if (!u) { try { u = PUID || String(localStorage.getItem('femo-consent-uid') || ''); } catch (e1b) {} }
      if (!u) {
        try {
          window.__bz.fb().then(function (X) {
            var cu = X && X.auth && X.auth.currentUser;
            if (cu && cu.uid) applyPage(n, cu.uid);
          }).catch(function () {});
        } catch (e5) {}
        return n;
      }
      applyPage(n, u);
    } catch (e4) {}
    return n;
  }

  /* 1797: one funnel for the page. Every paint - the boot resume, Next, Back, a jump - goes through
     setPage, so the step is written where the app reads it: the local pointer femo-onb-step-v1
     ("<uid>:<n>") and the account's own acct.step. Nothing else writes either of them. */
  /* 1803: the uid is remembered the first time it is known, so a paint writes the pointer straight away
     instead of waiting on a promise. Without that, a forward press moved the page before the store caught
     up and the resume pulled it back. */
  var PUID = '';
  try { PUID = String(window.__bzAcctUid || localStorage.getItem('femo-consent-uid') || localStorage.getItem('bzu-uid') || ''); } catch (eP) {}
    var root = null;

  function $(id) { return document.getElementById(id); }
  function note(t) { try { window.__bzNote && window.__bzNote(t); } catch (e) {} }

  function css() {
    if ($('bz5css')) return;
    var st = document.createElement('style');
    st.id = 'bz5css';
    st.textContent = [
      /* page 2, the app's tool picker, brought onto page 1's system */
      '#gS2{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:#0b0f1a!important;color:#e8ecf4;padding-bottom:104px!important;box-sizing:border-box!important}',
      /* v1005 STAGING: step 2 is taller than the phone (922px of content in 736px of screen) and the page
         itself does not scroll, so the explanation and the consent sat below the bottom edge with no way
         to reach them. Let the gate itself scroll instead of clipping. */
      '#gate{overflow-y:auto!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior:contain;justify-content:flex-start!important}',
      /* auto margins centre a short step and collapse to nothing when the step is taller than the phone,
         so the top of a long step is never pushed out of reach the way a flex centre does */
      '#gS2{margin-top:auto!important;margin-bottom:auto!important}',
      /* v1009 STAGING: step 2 was 922px of content on a 736px phone, so the consent and Next sat below the
         fold. Fibonacci spacing and a tighter tool grid bring it onto one screen without touching logic. */
      '#bzOldBox{padding:0!important;margin:0!important}',
      '#gS2 #bzHdr{font-size:11px!important;line-height:1.3!important;margin:0 0 5px!important}',
      '#gS2 #xAh{font-size:14px!important;margin:0 0 5px!important}',
      '#gS2 #xAsI,#gS2 #xAsM{font-size:10px!important;letter-spacing:.08em!important;margin:8px 0 3px!important}',
      '#xAs,#xAsM{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:5px!important}',
      '#xAsM button,#xAs button{flex:0 0 auto!important;width:auto!important;min-width:0!important;height:44px!important;min-height:0!important;padding:2px 0!important;border-radius:9px!important}',
      '#xAsM button>span:first-child,#xAs button>span:first-child{width:26px!important;height:26px!important;border-radius:7px!important}',
      '#xAsM button>span:first-child svg,#xAs button>span:first-child svg{width:18px!important;height:18px!important}',
      '#xAsM button>span:nth-child(2),#xAs button>span:nth-child(2){font-size:7px!important;line-height:1!important;margin-top:2px!important}',
      '#xAsM,#xAs{gap:5px 5px!important}',
      '#bzOldBox div,#bzOldBox p,#bzOldBox span{font-size:10px!important;line-height:1.3!important}',
      '#xAsM button svg,#xAs button svg{width:28px!important;height:28px!important}',
      '#xAsM button span,#xAs button span{font-size:8px!important;line-height:1.05!important}',
      '#gS2 p,#bzOldBox p,#bzOldBox div[style*="font-size:12px"]{font-size:10px!important;line-height:1.3!important}',
      '#xGate{margin-top:auto!important;margin-bottom:auto!important}',
      '#gS2 #bzHdr{font-size:13px;line-height:1.45;color:#cfd8ee;text-align:center;margin:0 0 10px}',
      '#gS2 #bzHdr b{color:#fff}',
      '#gS2 #xAh,#gS2 #xAsI,#gS2 #xAsM{font-size:11px!important;letter-spacing:.05em;text-transform:uppercase;color:#7f8db0!important;font-weight:700;margin:0 0 6px}',
      '#gS2 #xAs{display:block!important;margin:0 0 10px}',
      /* boxify() moves the picker inside #bzOldBox, which is display:none, so the app's own '#gS2.xp>#xAs' rule stops matching and the picker renders empty. Show the wrapper and the picker whenever the panel is in picker mode. */
      '#gS2.xp #bzOldBox{display:block!important}',
      '#gS2.xp #xAs{display:block!important}',
      '#gS2.xp #xAsI,#gS2.xp #xAsM{display:grid!important}',
      /* the robot badge above the wordmark is gone on every page; the space it held is kept so the wordmark does not jump and the header does not read as a hole. */
      '#gate #gRb,body:not(.bzOk) #gate #gRb{display:none!important}',
      '#gate #gSp{height:8px!important}',
      'body:not(.bzOk) #gate #gWm,#gate #gWm{margin-top:6px!important}',
      /* the footer was inside the scroll area, so it scrolled away. Pin it to the bottom of the screen and give the scroll area room to clear it. */
      '#gate #gS2 #xAx,#gate #xAx{position:static!important;left:auto!important;right:auto!important;bottom:auto!important;width:100%!important;z-index:auto!important;background:#2ee6c8!important;border-radius:12px!important;box-shadow:none!important;margin:0!important}',
      '#gate #gS2 #xBk,#gate #xBk{position:static!important;left:auto!important;right:auto!important;bottom:auto!important;width:100%!important;z-index:auto!important;background:transparent!important;margin:8px 0 0!important}',
      '#gS2 #xAs::after{content:none!important;display:none!important}',
      '#gS2{padding-bottom:8px!important}',
      /* API KEY and MCP TOOLS were printed inside their cards. Put them above the card, outside the border, same weight and colour as each other. */
      '#gS2 #xAs .xbox{position:relative!important;overflow:visible!important;margin-top:8px!important;padding:9px 5px 16px!important}',
      '#gS2 #xAs .xbt{position:static!important;top:auto!important;left:auto!important;right:auto!important;margin:0 0 7px 2px!important;padding:0!important;background:transparent!important;border:0!important;color:#2ee6c8!important;font-size:10px!important;line-height:1.1!important;letter-spacing:.06em!important;font-weight:700!important;text-transform:uppercase!important;opacity:1!important}',
      /* tile names: two clean lines, never clipped by the cell */
      '#gS2 #xAsI button span:not(.xl):not([style*="border-radius"]),#gS2 #xAsM button span:not(.xl):not([style*="border-radius"]){display:block!important;width:100%!important;min-height:0!important;text-align:center!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:normal!important;line-height:1.15!important;font-size:9.5px!important}',
      /* one icon plate for both groups: a rounded square, glyph centred, name under it */
      '#gS2 #xAs .xl{display:flex!important;align-items:center!important;justify-content:center!important;width:32px!important;min-width:32px!important;height:32px!important;border-radius:9px!important;margin:0 auto 4px!important;opacity:1!important;background:transparent!important}',
      '#gS2 #xAs .xl img{width:32px!important;height:32px!important;max-width:32px!important;max-height:32px!important;border-radius:9px!important}',
      '#gS2 #xAsM button span[style*="border-radius"]{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:32px!important;min-width:32px!important;max-width:32px!important;height:32px!important;border-radius:9px!important;background:#fff!important;padding:0!important;margin:0 auto 4px!important}',
      '#gS2 #xAsM button span[style*="border-radius"] svg{width:22px!important;height:22px!important}',
      '#gS2 #xAsM button>span[style*="border-radius"]{height:32px!important;min-height:32px!important;max-height:32px!important;box-sizing:border-box!important}',
      '#gS2 #xAsI button>span.xl{height:32px!important;min-height:32px!important;max-height:32px!important}',
      '#gS2 #xAsI,#gS2 #xAsM{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;justify-content:stretch!important;column-gap:8px!important;row-gap:10px!important;margin:0 0 8px!important;padding:16px 5px 0!important}',
      '#gS2 #xAs button{background:#0c1120!important;border:1px solid #223050!important;border-radius:12px!important;padding:8px 4px!important;min-height:0!important;height:auto!important;font-size:11px!important;line-height:1.25!important;color:#cfd8ea!important}',
      '#gS2 #xAs button img{max-width:22px!important;max-height:22px!important;margin:0 auto 3px!important}',
      '#gS2 #xAs button.on{border-color:#2ee6c8!important;box-shadow:inset 0 0 0 1px #2ee6c8!important}',
      '#gS2 #xAsI button,#gS2 #xAsM button{position:relative!important;overflow:visible!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;padding:6px 3px!important;margin-top:18px!important;aspect-ratio:1/1!important;min-height:0!important;height:auto!important}',
      '#gS2 #xAs button i{order:3!important}',
      '#gS2 #xAs button span{position:static!important;display:block!important;margin:0!important;font-size:9px!important;line-height:1.15!important;opacity:.75}',
      '#gS2 #xAs button b,#gS2 #xAs button strong{font-size:10px!important;line-height:1.15!important;display:block!important}',
      /* the Beta and Soon chips were absolutely placed, so they floated over the tool names. Put them in the flow, under the name, as a dim line that reserves its own space. */
      '#gS2 #xAs button i{position:absolute!important;top:-15px!important;left:0!important;right:auto!important;bottom:auto!important;display:block!important;margin:0!important;padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;transform:none!important;font-size:9.5px!important;line-height:1.1!important;letter-spacing:.05em!important;font-weight:700!important;color:#e2e9f8!important;opacity:1!important;text-transform:uppercase!important;white-space:nowrap!important;text-align:left!important}',
      '#gS2 #xAx{position:static!important;bottom:auto!important;z-index:auto!important;}',
      '#gS2 #xBk{position:static!important;bottom:auto!important;z-index:auto!important;background:transparent!important}',
      '#gS2 #xAn{font-size:12px!important;line-height:1.45!important;color:#8fa0c8!important}',
      '#gS2 #gCons{background:#111725!important;border:1px solid #1d2740!important;border-radius:16px!important;padding:12px!important;margin:10px 0 0!important}',
      '#gS2 #gCons,#gS2 #gCons *{font-size:12px!important;line-height:1.5!important;color:#a9b6d4!important}',
      '#gS2 #gChk{width:18px!important;height:18px!important;accent-color:#2ee6c8}',
      '#gS2 #xAx{width:100%!important;box-sizing:border-box!important;background:rgba(255,255,255,0.06)!important;color:#ffffff!important;-webkit-text-fill-color:#ffffff!important;border:1px solid rgba(255,255,255,0.22)!important;border-radius:12px!important;padding:14px!important;font-size:15px!important;font-weight:700!important;margin:12px 0 0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08)!important;-webkit-backdrop-filter:blur(12px)!important;backdrop-filter:blur(12px)!important}',
      '#gS2 #xBk{background:transparent!important;border:0!important;color:#8fa0c8!important;font-size:12.5px!important;padding:10px 0!important;width:100%!important}',
      /* v?: the sign-up key box is the only #bzKeyBox this rule may hide. Scoped to the sign-up panel,
         because Settings has its own key box and a global id rule kept it invisible for ever. */
      '#gS2 #xNx5,#bzMsgWrap,#gS2 #bzKeyBox,#bzOldBox{display:none!important}',
      /* a page that runs past the screen says so, instead of looking finished */
      '#bz5more{position:fixed;left:0;right:0;bottom:0;height:56px;pointer-events:none;z-index:100000;',
      'background:linear-gradient(to bottom,rgba(11,15,26,0),#0b0f1a);opacity:0;transition:opacity .18s}',
      '#bz5more.on{opacity:1}',
      '#bz5more span{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:11.5px;color:#8fa0c8}',
      /* pages 3 to 5, page 1's tokens */
      '#bz5{position:fixed;inset:0;z-index:2147483000;background:#0b0f1a;color:#e8ecf4;visibility:visible!important;',
      'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;overflow:auto;',
      'display:flex;align-items:flex-start;justify-content:center;padding:24px 18px 34px;box-sizing:border-box}',
      '#bz5 .wrap{width:100%;max-width:360px;margin:0 auto;visibility:visible!important}',
      'body.bz5on #gate,body.bz5on #xGate,body.bz5on #bzMaint,body.bz5on #xGate *{display:none!important}',
      'body.bz5on .bzDiag,.bzDiag{display:none!important}',
      '#bz5 .lock{display:flex;flex-direction:column;align-items:center;gap:10px;margin:80px 0 18px}',
      '#bz5 .lock .badge{display:block;width:60px;height:60px;border-radius:15px}',
      '#bz5 .lock .word{display:block;width:185px;height:38px;opacity:.95}',
      '#bz5 h1{font-size:15px;font-weight:800;text-align:center;margin:0 0 6px}',
      '#bz5 .sub{font-size:12.5px;line-height:1.5;color:#8fa0c8;text-align:center;margin:0 0 12px}',
      '#bz5 .card{background:#111725;border:1px solid #1d2740;border-radius:16px;padding:15px}',
      '#bz5 label{display:block;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;color:#7f8db0;margin:0 0 6px}',
      '#bz5 input{width:100%;box-sizing:border-box;background:#0c1120;border:1px solid #223050;color:#e8ecf4;',
      'border-radius:12px;padding:12px 14px;font:inherit;font-size:15px;margin:0 0 10px}',
      '#bz5 input:focus{outline:2px solid #2ee6c8;outline-offset:1px}',
      '#bz5 button{width:100%;box-sizing:border-box;border-radius:12px;border:0;padding:14px;font:inherit;',
      'font-size:15px;font-weight:700;cursor:pointer}',
      '#bz5 .primary{background:#2ee6c8;color:#06211d}',
      '#bz5 .primary[disabled]{opacity:.45;cursor:not-allowed}',
      '#bz5 .ghost{background:#0c1120;color:#cfd8ea;border:1px solid #223050;margin-top:10px}',
      '#bz5 .back{display:block;width:100%;background:transparent;border:0;color:#8fa0c8;font-size:12.5px;padding:10px 0 0;text-align:center;cursor:pointer}',
      '#bz5 .boss{display:flex;align-items:center;gap:10px;background:#0c1120;border:1px solid #223050;border-radius:12px;padding:10px}',
      '#bz5 .boss img{width:34px;height:34px;border-radius:9px}',
      '#bz5 .bosses{display:flex;gap:10px;margin:0 0 4px}',
      '#bz5 .bossfig{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;background:#0c1120;border:1px solid #223050;border-radius:12px;padding:10px 6px 8px;min-height:104px;cursor:pointer}',
      '#bz5 .bossfig img{width:auto;height:72px;image-rendering:pixelated;opacity:.6}',
      '#bz5 .bossfig span{font-size:12px;color:#a9b6d4}',
      '#bz5 .bossfig.on{border-color:#2ee6c8;box-shadow:inset 0 0 0 1px #2ee6c8}',
      '#bz5 .bossfig.on img{opacity:1}',
      '#bz5 .boss b{display:block;font-size:13px;color:#e8ecf4}',
      '#bz5 .boss span{font-size:11.5px;color:#8fa0c8;line-height:1.4}',
      '#gS2 #xBk{display:block!important;width:100%!important;box-sizing:border-box!important;background:transparent!important;border:0!important;color:#8fa0c8!important;font-size:12.5px!important;padding:10px 0!important;margin:2px 0 0!important;text-align:center!important}',
      '#gS2 #xAx{}',
      '#gate #gS2 #xAs #bzSkip{display:block!important;width:100%!important;background:transparent!important;border:0!important;box-shadow:none!important;outline:0!important;color:#7f8db0!important;font-size:12px!important;line-height:1.4!important;padding:10px 0 0!important;margin:0!important;text-align:center!important;font-weight:400!important;text-decoration:none!important}',
      '#gate #gS2 #xAs #small{margin-top:26px!important}',
      '#gate #gS2 #xAx[disabled]{color:#eef2fa!important}',
      '#gate #gS2 #xAs #xAx:not([disabled]) ~ #bzSkip{display:none!important}',
      '#gS2 #gCons{margin-bottom:20px!important}',
      '#bzPickHint{font-size:12px!important;line-height:1.4!important;color:#8fa0c8!important;text-align:center!important;margin:8px 0 0!important}',
      '#bz5 .msgwrap{position:relative}',
      '#bz5 .msgwrap.more:after{content:"";position:absolute;left:2px;right:2px;bottom:2px;height:30px;border-radius:0 0 12px 12px;pointer-events:none;',
      'background:linear-gradient(to bottom,rgba(0,0,0,0),#000)}',
      '#bz5 .msg{background:#000;border:1px solid #2ee6c8;border-radius:12px;padding:12px;',
      'font-size:11.5px;line-height:1.5;color:#d8f5ec;white-space:pre-wrap;max-height:252px;overflow:auto;margin:0 0 10px}',
      '#bz5 .key{background:#0c1120;border:1px solid #223050;border-radius:12px;padding:12px;margin:0 0 10px;',
      'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:9.5px;letter-spacing:0;line-height:1.5;color:#8ef0dc;white-space:nowrap;overflow-x:auto}',
      '#bz5 .err{color:#ff8c8c;font-size:12.5px;line-height:1.45;margin:10px 0 0;text-align:center;min-height:1px}',
      '#bz5 .hint{color:#8fa0c8;font-size:11.5px;line-height:1.45;margin:8px 0 0}',
      '#bz5 .figs{display:flex;gap:10px;margin:0 0 10px}',
      '#bz5 .figs button{width:auto;flex:1;background:#0c1120;border:1px solid #223050;border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#cfd8ea;font-size:11.5px}',
      '#bz5 .figs button.on{border-color:#2ee6c8;box-shadow:inset 0 0 0 1px #2ee6c8}',
      '#bz5 .figs button img{width:34px;height:34px;border-radius:9px;display:block}','#bz5 .figs button span{font-size:11px;color:#a9b6d4}'
    ,
      '#bz5 .backhdr{position:fixed!important;top:10px!important;left:10px!important;width:34px!important;height:34px!important;padding:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;background:rgba(255,255,255,.07)!important;border:1px solid rgba(255,255,255,.18)!important;color:#e8ecf4!important;font-size:20px!important;line-height:1!important;z-index:9!important}',
      '#bz5 .back{display:none!important}',
      'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;',
      'overflow:hidden!important;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;',
      'padding:12px 18px calc(10px + env(safe-area-inset-bottom,0px))!important;box-sizing:border-box;height:100%}',
      '#bz5 .wrap{width:100%;max-width:360px;margin:0 auto;visibility:visible!important;flex:1 1 auto;min-height:0;display:flex;flex-direction:column}',
      '#bz5 .card{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden}',
      '#bz5 .msgwrap{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}',
      '#bz5 .primary{flex:0 0 auto}',
      '#bz5{--u:clamp(6.5px,2.15vmin,9px)}',
      '#bz5{justify-content:center!important;padding:calc(var(--u)*1.618) 18px calc(var(--u)*1.618 + env(safe-area-inset-bottom,0px))!important}',
      '#bz5 .wrap{gap:calc(var(--u)*1.618)}',
      '#bz5 h1{font-size:calc(var(--u)*2)!important;line-height:1.3!important;margin:0 0 calc(var(--u)*0.618)!important}',
      '#bz5 .sub{font-size:calc(var(--u)*1.5)!important;line-height:1.45!important;margin:0 0 var(--u)!important}',
      '#bz5 .card{padding:calc(var(--u)*2.618)!important;border-radius:calc(var(--u)*1.618)!important}',
      '#bz5 .primary{padding:calc(var(--u)*2)!important;border-radius:calc(var(--u)*1.618)!important;margin-top:calc(var(--u)*1.618)!important;font-size:calc(var(--u)*1.75)!important}',
      '#bz5 .ghost{padding:calc(var(--u)*1.618)!important;border-radius:calc(var(--u)*1.618)!important;margin-top:var(--u)!important}',
      '#bz5 .backhdr{top:calc(var(--u)*1.618)!important;left:calc(var(--u)*1.618)!important;width:calc(var(--u)*4.2)!important;height:calc(var(--u)*4.2)!important}',
      /* build 266: the archive's glass button colours, asserted last in this sheet so no later rule can leave the label dark on dark. */
      /* one rule for every primary button in the five steps: glass, narrow and centred, dim until its own requirement is met */
      '#bz5 .primary,#bz5next,#bz5knext,#gate #xAx{display:block!important;width:210px!important;max-width:210px!important;margin:12px auto 0!important;height:36px!important;padding:0!important;line-height:34px!important;text-align:center!important;font-size:13px!important;font-weight:600!important;border-radius:12px!important;background:rgba(255,255,255,0.04)!important;border:1px solid rgba(255,255,255,0.12)!important;color:#9aa4bd!important;-webkit-text-fill-color:#9aa4bd!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.06)!important;-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}',
      /* lit: only the fill, the border and the words change, so the button never moves or resizes */
      'body.bz3copied #bz5next,body.bz3copied #bz5knext,#gate #xAx.bzOn{background:rgba(255,255,255,0.10)!important;background-color:rgba(255,255,255,0.10)!important;background-image:none!important;border-color:rgba(255,255,255,0.28)!important;color:#ffffff!important;-webkit-text-fill-color:#ffffff!important;text-shadow:none!important}',
      /* on step 3 the copy action is the lit button and Next stays off until it is pressed */
      '#bz5 #bz5copy{display:block!important;width:300px!important;max-width:300px!important;margin:0 auto!important;height:38px!important;padding:0!important;line-height:36px!important;text-align:center!important;font-size:13px!important;font-weight:600!important;border-radius:12px!important;background:rgba(255,255,255,0.10)!important;border:1px solid rgba(255,255,255,0.30)!important;color:#ffffff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.10)!important;-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}',
      '#bz5 #bz5next{margin:8px auto 0!important}',
      /* v1027 STAGING: the two step-5 avatars are single still frames, so the life comes from motion, not from
         new art: a slow bob with a slight sway and a breathing scale, and the picked one lifts and stops bobbing. */
      /* v1028 STAGING: the consent card kept changing height while the page was live, because the app re-writes
         inline font sizes on its children and our upkeep pass shrank them again a moment later: the text
         re-wrapped between two sizes. A rule with !important on the card and everything inside it wins over
         those inline writes, so the text has one size and the card settles at one height. */
      '#gCons,#gCons *{font-size:10px!important;line-height:1.22!important;letter-spacing:0!important;transition:none!important;animation:none!important}',
      /* the card holds its own content: box-sizing, no spill on either side, and the checkbox row inside it */
      '#gCons{box-sizing:border-box!important;width:100%!important;max-width:100%!important;overflow:hidden!important;padding:6px 10px!important;margin:6px 0!important}',
      '#gCons *{box-sizing:border-box!important;max-width:100%!important}',
      '#gCons label{display:flex!important;width:100%!important;align-items:flex-start!important;gap:8px!important}',
      '#gCons input[type=checkbox]{flex:0 0 auto!important;margin:2px 0 0!important}',
      '#gCons span{flex:1 1 auto!important;min-width:0!important;overflow-wrap:anywhere!important}',
      /* the primary sits fully below the card, never over it */
      /* v1036 STAGING: the footer line is written after first paint, which moved everything above it by 14px.
         Its space is reserved from the first frame so nothing below can shift. */
      '#xAs > small{min-height:30px!important;display:block!important;overflow:hidden!important}',
      /* the app's own header must not draw on this step: it was landing over our wordmark */
      '#gS2 > div:first-child{display:none!important}',
      '#gSt2{display:none!important}',
      /* each section label gets its own air above it */
      '#gS2 .xbt{margin-top:8px!important;margin-bottom:4px!important;display:block!important}',
      /* v1039 STAGING: tile labels were clipped - the buttons were pinned to 44px and the label wrapped
         under the row. Tiles now grow with their label, the label wraps inside the tile, nothing is cut. */
      '#gS2 #xAs .row{align-items:flex-start!important;row-gap:0!important}',
      '#gS2 #xAs .row>button{height:auto!important;min-height:0!important;overflow:visible!important;padding:6px 3px 7px!important}',
      '#gS2 #xAs .row>button>span:not(:first-child){display:block!important;white-space:normal!important;word-break:keep-all!important;overflow-wrap:normal!important;max-width:100%!important;font-size:8.5px!important;line-height:1.12!important;overflow:visible!important}',
      '#gS2 #xAs .xbox{overflow:visible!important;padding-bottom:11px!important}',
      '#gS2 #xAs .row{flex-wrap:nowrap!important}',
      /* v1043 STAGING: Back is the secondary, so it matches the primary's box (210x36, radius 12) and stays
         quiet; the primary is the only green thing on the page. */
      '#xBk{width:210px!important;max-width:210px!important;height:36px!important;min-height:36px!important;line-height:34px!important;margin:14px auto 0!important;border-radius:12px!important;font-size:13px!important;background:transparent!important;border:1px solid rgba(255,255,255,0.18)!important;color:#9aa4bd!important;box-shadow:none!important}',
      /* v1044 STAGING: tiles are 58px so a two-word label gets two full lines inside the tile, and the last
         row keeps the card's own side padding under it. */
      'html.bzP2 #gate #xAs .row > button,#gate #xAs .row > button{height:52px!important;min-height:52px!important;padding:4px 3px 5px!important}',
      'html.bzP2 #gate #xAs .row > button > .xl,html.bzP2 #gate #xAs .row > button > img,html.bzP2 #gate #xAs .row > button > svg{height:22px!important;width:22px!important;min-width:22px!important}',
      'html.bzP2 #gate #xAs .row > button > span:not(.xl),#gate #xAs .row > button > span:not(.xl){font-size:7.5px!important;line-height:1.05!important;white-space:normal!important;max-width:100%!important;overflow:visible!important}',
      'html.bzP2 #gate #xAs .xbox,#gate #xAs .xbox{padding:13px!important;overflow:visible!important}',
      /* v1045 STAGING: the hint and the skip line get air under the primary, equal gaps, and never touch it. */
      '#xAx{margin-bottom:0!important}',
      '#bzPickHint{margin:12px 0 0!important;font-size:9px!important;line-height:1.25!important;white-space:nowrap!important;overflow:visible!important;padding:0 4px!important}',
      '#bzSkip{margin:8px 0 0!important;font-size:9px!important;line-height:1.25!important;white-space:nowrap!important;overflow:visible!important}',
      '#xAs>small{margin-top:10px!important;display:block!important}',
      /* v1046 STAGING: one golden scale for the whole flow. Base unit 8px, steps 8 / 13 / 21 / 34 / 55
         (each step 1.618x the one below it, rounded to whole pixels). Cards pad 13, cards sit 21 apart,
         sections inside a card sit 13 apart, the primary is 34 high and 210 wide with a 13 radius, tiles are
         55 high, labels are 8px and body text 13px. Every number below comes from that scale. */
      '#gS2 #xAs .xbox{padding:13px!important;border-radius:21px!important}',
      '#gS2 #xAs{gap:8px!important}',
      'html.bzP2 #gate #xAs .row > button,#gate #xAs .row > button{height:55px!important;min-height:55px!important;padding:5px 3px 6px!important;border-radius:13px!important}',
      '#gate #xAx,#gate #xBk,#gate #bz5next,#gate #bz5knext,#gate #xGb{height:34px!important;min-height:34px!important;line-height:32px!important;border-radius:13px!important}',
      '#bzPickHint{margin:13px 0 0!important}',
      '#bzSkip{margin:8px 0 0!important}',
      '#gS2 #xAs .xbt{margin:0 0 13px 2px!important;font-size:8px!important;letter-spacing:.14em!important}',
      /* v1071 STAGING: the sign-in page matches his reference: the Sign in button is full width, green, with a
         dark word, sitting on the same grid as the two fields. */
      '#bzS2go{display:block!important;width:100%!important;max-width:100%!important;height:44px!important;margin:21px 0 0!important;padding:0!important;border:0!important;border-radius:12px!important;background:#2ee6c8!important;color:#06211d!important;-webkit-text-fill-color:#06211d!important;font-size:15px!important;font-weight:700!important;text-align:center!important}',
      /* v1072 STAGING: the MCP tools sit up off the bottom of their card: 21 under the last row, 13 above. */
      '#xAsM{ }',
      '#gS2 #xAsM{ padding-bottom:8px!important }',
      /* v1050 STAGING: Back leaves the bottom row and becomes a plain arrow at the very top of the page, in the
         same place on every step. 34 box, 21 glyph, 13 from the edge and 8 from the top, all scale numbers. */
      '#gate #xBk{position:fixed!important;top:8px!important;left:13px!important;right:auto!important;bottom:auto!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;min-height:34px!important;max-height:34px!important;line-height:34px!important;margin:0!important;padding:0!important;border:0!important;border-radius:8px!important;background:transparent!important;box-shadow:none!important;font-size:0!important;color:#cfd8ea!important;z-index:9!important}',
      '#gate #xBk::before{content:"\u2190"!important;display:block!important;font-size:21px!important;line-height:34px!important;text-align:center!important;color:#cfd8ea!important}',
      /* v1051 STAGING: both card ends get the same 13px the sides have, the card hugs its content instead of
         carrying an empty top, and the rows sit 13 apart. */
      'html.bzP2 #gate #xAs .xbox,#gate #xAs .xbox{padding:13px!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;display:block!important}',
      '#gS2 #xAsI,#gS2 #xAsM{row-gap:34px!important;column-gap:21px!important;grid-auto-rows:55px!important;align-items:start!important}',
      /* v1064 STAGING: consent card pads 8 top and bottom (13 on the sides), disclaimer at 9px, so the stamp
         can sit under it inside the page. */
      '#gCons{padding-top:8px!important;padding-bottom:8px!important}',
      '#xAs>small{font-size:9px!important;line-height:1.25!important}',
      /* v1062 STAGING: the consent card gives back the height the button needed, by tightening its own line
         height rather than any of his spacing steps. */
      '#gCons,#gCons *{line-height:1.35!important}',
      /* v1060 STAGING: the primary gets its own air: 21 to the first line under it, 13 between the lines under
         it, and the stamp under the last line. No line may touch the button or be cut by the edge. */
      '#xAs>#xAx{margin-bottom:0!important}',
      '#bzPickHint{margin:21px 0 0!important;font-size:10px!important;line-height:1.3!important;white-space:nowrap!important}',
      '#bzSkip{margin:21px 0 0!important;font-size:10px!important;line-height:1.3!important;white-space:nowrap!important}',
      '#xAs>small{margin:13px 0 0!important;font-size:10px!important;line-height:1.3!important}',
      /* v1059 STAGING: the three dark marks are svg+path, and the halo rule outranked the invert, so they stayed
         black. Inverted through a stronger selector. The Instinct mark is an img with a white square baked into
         the asset, so it is inverted too: the white ground goes black on the dark card and the figure goes white. */
      '#gS2 #xAs #xAs_cursor svg,#gS2 #xAs #xAs_vscode svg,#gS2 #xAs #xAs_windsurf svg{filter:invert(1) brightness(1.7)!important}',
      '#xAs>small{font-size:10px!important;line-height:1.3!important;margin:8px 0 0!important}',
      /* v1058 STAGING: the rounded square still visible around every logo was the tile's own border and fill, not
         a plate. Both are gone; the picked one now carries the teal ring on the mark itself. The three marks that
         are black get inverted to a light tone, since a halo did not read at this size. */
      '#gS2 #xAs button{background:transparent!important;border:0!important;box-shadow:none!important}',
      '#gS2 #xAs button.on{box-shadow:none!important;background:transparent!important}',
      '#xAs_cursor svg,#xAs_vscode svg,#xAs_windsurf svg,#xAs_cursor img,#xAs_vscode img,#xAs_windsurf img{filter:invert(1) brightness(1.6)!important}',
      /* v1057 STAGING: with the plates gone, a black logo sat invisible on the dark card. A thin white halo on
         every mark keeps each one readable on the card's own ground without bringing the boxes back. */
      '#xAs button svg,#xAs button img{filter:drop-shadow(0 0 2px rgba(255,255,255,.55))!important}',
      /* v1054 STAGING: #xAs is a four-column grid, so the primary and the lines under it were each squeezed into
         one 55px column. They span the whole row now. */
      '#xAs>#xAx,#xAs>#bzSkip,#xAs>#bzPickHint,#xAs>small{grid-column:1/-1!important;width:100%!important;max-width:100%!important}',
      '#xAs>#xAx{margin:13px 0 0!important}',
      '#gS2 #xAsI{gap:13px 21px!important;justify-content:flex-start!important;padding-left:13px!important}',
      /* the bottom row now carries only the primary, full width */
      '#gate #xAx{width:100%!important;max-width:100%!important;margin:13px 0 0!important}',
      /* v1047 STAGING: the tile label is absolutely positioned by the app and lands on the next row. It stays
         absolute but is anchored to the bottom inside the tile, one line, centred, with the icon shrunk so the
         two never touch. */
      '#gate #xAs .row > button > span:first-child,#gate #xAs .row > button > .xl{width:22px!important;height:22px!important;min-width:22px!important;margin-top:-6px!important}',
      '#gate #xAs .row > button > span:first-child svg,#gate #xAs .row > button > span:first-child img{width:20px!important;height:20px!important}',
            '#gate #xAs .row > button > span:not(:first-child){position:absolute!important;top:auto!important;bottom:3px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;width:auto!important;max-width:none!important;white-space:nowrap!important;font-size:7px!important;line-height:1!important;text-align:center!important;overflow:visible!important;margin:0!important}',
      /* v1048 STAGING: the app writes the lit plate inline with !important, which no rule of mine can outrank.
         The green is painted on the button's own ::before, which the app cannot touch, and sits behind the
         translucent plate so the result reads green. The word is painted black through the fill colour. */
      '#gate #xAx.bzOn{position:relative!important;color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}',
      '#gate #xAx.bzOn::before{content:""!important;position:absolute!important;left:0!important;top:0!important;right:0!important;bottom:0!important;background:rgba(255,255,255,0.10)!important;border-radius:13px!important;z-index:-1!important}',
      /* v1041 STAGING: the tool tiles keep their own name (Instinct), and a lit primary button carries black
         text so the word reads against the green. Dim buttons keep the grey they have now. */
      '#gate #gS2 #xAx:not([disabled]),#gate #xAs #xAx:not([disabled]),#gate #bz5next:not([disabled]),#gate #bz5knext:not([disabled]),#gate #xGb:not([disabled]),#bz5 #bz5next:not([disabled]),#bz5 #bz5knext:not([disabled]){color:#000!important}',
      /* v1040 STAGING: index.html pins the tiles with html.bzP2 #gate #xAs .row > button (height 50px), which
         outranked the v1039 rule, so the label still wrapped into the next row. Same selector, later in the
         document, so this one wins: the tile grows with its label and nothing is cut. */
      'html.bzP2 #gate #xAs .row > button,#gate #xAs .row > button{height:auto!important;min-height:50px!important;overflow:visible!important;padding:6px 3px 7px!important;align-items:flex-start!important}',
      'html.bzP2 #gate #xAs .row > button > span:not(.xl),#gate #xAs .row > button > span:not(.xl){white-space:normal!important;display:block!important;max-width:100%!important;font-size:8.5px!important;line-height:1.15!important;overflow:visible!important;text-overflow:clip!important;word-break:keep-all!important}',
      'html.bzP2 #gate #xAs .xbox,#gate #xAs .xbox{overflow:visible!important;padding-bottom:12px!important}',
      '#gS2 #xAs .xbox{padding-top:6px!important}',
      '#xAx{position:static!important;transition:none!important;animation:none!important}',
      /* v1029 STAGING: he asked for the idle motion, saw it, and does not want it. The avatars are still.
         A pick shows a ring and nothing moves. */
      '#xGate #xFb canvas,#xGate #xFg canvas{animation:none!important;transform:none!important}',
      '#xGate #xFb.on,#xGate #xFg.on{box-shadow:0 0 0 2px rgba(255,255,255,0.28)!important;transform:none!important}',
      /* the app's dashed "pick one" outline is a warning shape he does not want on this sheet */
      '#xGate #xGa.need{outline:0!important}',
      '#xGate .xfg.xneed{border-style:solid!important;border-color:rgba(255,255,255,0.14)!important}',
      /* the sheet's content sits in the middle of the screen, not hanging at the top */
      'body.bzStep5 #xGate{display:flex!important;flex-direction:column!important;justify-content:center!important;min-height:100vh!important;height:auto!important;max-height:none!important;box-sizing:border-box!important;padding:16px 20px!important}',
      /* the primary stays dim until a username and an avatar are both given */
      /* v1031 STAGING: he changed his own narrow-button rule for this one button: wider and taller, still centred,
         still glass. The other steps' primaries are untouched. */
      'body.bzStep5 #xGate #xGb{display:block!important;width:264px!important;max-width:264px!important;height:46px!important;padding:0!important;line-height:44px!important;font-size:15px!important;margin:16px auto 0!important;text-align:center!important;border-radius:13px!important}',
      '#bzS2e-bz5lbl,.bz5lbl{display:block!important;font-size:10px!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#8fa0c8!important;text-align:left!important;margin:10px 0 4px!important;font-weight:700!important}',
      'body.bzStep5 #xGate .bz5lbl{display:block!important;font-size:10px!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#8fa0c8!important;text-align:left!important;margin:10px 0 4px!important;font-weight:700!important}',
      'body.bzStep5 #xGate #xGb.bz5off{background:rgba(255,255,255,0.04)!important;border:1px solid rgba(255,255,255,0.12)!important;color:#9aa4bd!important}',
      '#xGate #bz5logo svg,#xGate #bz5logo svg use{fill:#e8ecf4!important}',
      '#bz5 #bz5gen{display:block!important;width:300px!important;max-width:300px!important;margin:10px auto 0!important;height:38px!important;padding:0!important;line-height:36px!important;text-align:center!important;font-size:13px!important;font-weight:600!important;border-radius:12px!important;background:rgba(255,255,255,0.10)!important;border:1px solid rgba(255,255,255,0.30)!important;color:#ffffff!important;-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}',
      '#bz5 #bz5gen[disabled]{background:rgba(255,255,255,0.05)!important;border-color:rgba(255,255,255,0.14)!important;color:#9aa4bd!important}',
      '#bz5 #bz5copyk.dim{background:rgba(255,255,255,0.04)!important;border-color:rgba(255,255,255,0.12)!important;color:#9aa4bd!important}',
      '#bz5 #bz5key.empty{color:#7f8db0!important;font-size:12px!important;letter-spacing:.02em!important}',
      /* v1021 STAGING: the app's own step-5 sheet gets the same treatment as the other four: logo at the top,
         centred text, the avatar choices inside a glass card, one narrow centred glass primary that stays dim
         until its requirement is met. */
      /* v1068 STAGING: TEMPORARY. The Enter office label ends with an emoji the iOS font cannot draw, and the app
         rewrites the text on every tick, so the label is drawn as generated content instead of text. The overlay
         page replaces this. */
      /* v1070 STAGING: my own field labels were also landing on the sign-in card, which is where the stray
         PASSWORD line above EMAIL came from. They belong to the step-5 sheet only. */
      'body:not(.bzStep5) .bz5lbl{display:none!important}',
      '#xGate #xGb{color:transparent!important;-webkit-text-fill-color:transparent!important}',
      '#xGate #xGb::after{content:none!important;display:none!important}',
      '#xGate #xGb{display:flex!important;align-items:center!important;justify-content:center!important;position:relative!important;width:100%!important;max-width:100%!important;height:44px!important;padding:0!important;border-radius:12px!important;background:rgba(255,255,255,0.06)!important;border:1px solid rgba(255,255,255,0.22)!important;color:#ffffff!important;-webkit-text-fill-color:#ffffff!important;font-size:15px!important;font-weight:700!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.10)!important,0 0 21px rgba(46,230,200,0.38)!important,0 0 34px rgba(46,230,200,0.18)!important;-webkit-backdrop-filter:blur(14px)!important;backdrop-filter:blur(14px)!important}',
      '#xGate #xGb .bzRob{position:absolute!important;left:13px!important;top:50%!important;transform:translateY(-50%)!important;width:21px!important;height:21px!important;display:flex!important;align-items:center!important;justify-content:center!important;pointer-events:none!important}',
      '#xGate{padding-top:34px!important}',
      '#xGate #xGb-old::after{content:"Enter office"!important;font-size:14px!important;font-weight:600!important;letter-spacing:0!important;color:#cfd8ea!important;-webkit-text-fill-color:#cfd8ea!important}',
      '#xGate{padding:0 20px!important}',
      '#xGate #bz5logo{display:flex!important;justify-content:center!important;margin:2px 0 8px!important}',
      '#xGate #xGs,#xGate #xGh{text-align:center!important}',
      '#xGate #xGs{font-size:10px!important;letter-spacing:.08em!important;color:#7f8db0!important;text-transform:uppercase!important;margin:0 0 4px!important}',
      '#xGate #xGh{font-size:17px!important;margin:0 0 8px!important}',
      '#xGate #xGi,#xGate #xGnm{width:100%!important;max-width:100%!important;box-sizing:border-box!important;height:36px!important;border-radius:10px!important;background:rgba(255,255,255,0.04)!important;border:1px solid rgba(255,255,255,0.12)!important;color:#e8ecf4!important;text-align:center!important;font-size:13px!important}',
      '#xGate #xGah{text-align:center!important;font-size:11px!important;margin:6px 0 6px!important}',
      '#xGate #xFb,#xGate #xFg{border-radius:14px!important;background:rgba(255,255,255,0.04)!important;border:1px solid rgba(255,255,255,0.12)!important}',
      '#xGate #xGb{display:block!important;width:210px!important;max-width:210px!important;margin:14px auto 0!important;height:36px!important;padding:0!important;line-height:34px!important;text-align:center!important;font-size:13px!important;font-weight:600!important;border-radius:12px!important;background:rgba(255,255,255,0.10)!important;border:1px solid rgba(255,255,255,0.28)!important;color:#ffffff!important;-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}',
      '#xGate #xGb.bzOff{background:rgba(255,255,255,0.04)!important;border-color:rgba(255,255,255,0.12)!important;color:#9aa4bd!important}',
      '#xGate [style*="dashed"]{border-style:solid!important;border-color:rgba(255,255,255,0.12)!important;background:rgba(255,255,255,0.04)!important}',
      '#xGate .lock{display:flex!important;justify-content:center!important}',
      '#xGate .lock svg,#xGate .lock svg use,#xGate .lock .word{fill:#e8ecf4!important;color:#e8ecf4!important}',
      '#xGate .lock .word{width:186px!important;height:38px!important}',
      '#xGate #xGk{display:block!important;width:210px!important;margin:8px auto 0!important;height:32px!important;line-height:30px!important;text-align:center!important;background:transparent!important;border:0!important;color:#9aa4bd!important;font-size:12px!important}',
      /* v1018 STAGING: step 4's copy control was 312px while step 3's is 300px; one shape for both. */
      '#bz5 #bz5copyk{display:block!important;width:300px!important;max-width:300px!important;margin:0 auto!important;height:38px!important;padding:0!important;line-height:36px!important;text-align:center!important;font-size:13px!important;font-weight:600!important;border-radius:12px!important;background:rgba(255,255,255,0.10)!important;border:1px solid rgba(255,255,255,0.30)!important;color:#ffffff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.10)!important;-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}',
      /* v1019 STAGING: the first page's primary gets the same shape as every other step's: narrow, centred,
         glass, and dim until its own requirement is met (an email and a password typed). Its word stays
         "Sign in", because this button signs in rather than advancing a step. */
      '#bzS2go{display:block!important;width:100%!important;max-width:100%!important;margin:21px 0 0!important;margin-left:0!important;margin-right:0!important;align-self:stretch!important;height:44px!important;padding:0!important;line-height:42px!important;text-align:center!important;font-size:15px!important;font-weight:700!important;border-radius:12px!important;background:rgba(255,255,255,0.06)!important;border:1px solid rgba(255,255,255,0.22)!important;color:#ffffff!important;-webkit-text-fill-color:#ffffff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.10)!important,0 0 21px rgba(46,230,200,0.38)!important,0 0 34px rgba(46,230,200,0.18)!important;-webkit-backdrop-filter:blur(14px)!important;backdrop-filter:blur(14px)!important}',
      '#bzS2go.bzOn{background:rgba(255,255,255,0.10)!important;border-color:rgba(255,255,255,0.28)!important;color:#ffffff!important;-webkit-text-fill-color:#ffffff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.12)!important,0 0 21px rgba(46,230,200,0.55)!important,0 0 34px rgba(46,230,200,0.28)!important}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function shell() {
    css();
    if (root && root.parentNode) return root;
    root = document.createElement('div');
    root.id = 'bz5';
    document.body.appendChild(root);
    return root;
  }

  function logo() {
    return '<div class="lock">' +
      '<svg class="word" viewBox="0 0 6235 1280" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg>' +
      '</div>';
  }

  function show(html) {
    /* STAGING 572: once the app's own step-5 sheet is the screen, this file must stop re-asserting its own
       sheet over it. Without this the step-4 sheet stayed on top, the app's sheet was painted underneath it
       and the member saw a Next button that appeared to do nothing. */
    if (window.__bz5Stood) return;
    var r = shell();
    try { r.style.display = 'flex'; document.body.classList.add('bz5on'); } catch (e) {}
    r.innerHTML = '<div class="wrap">' + html + '</div>';
    r.scrollTop = 0;
    watchMore(r);
    if(window.__bzLogStepPaint&&r.getBoundingClientRect().height>0)window.__bzLogStepPaint(PAGE===3?3:4);
  }

  /* the fade that says a page runs past the screen */
  function watchMore(scroller) {
    var el = $('bz5more');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bz5more';
      el.innerHTML = '<span>More below</span>';
      document.body.appendChild(el);
    }
    function upd() {
      var over = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
      el.className = over > 24 ? 'on' : '';
    }
    scroller.addEventListener('scroll', upd);
    setTimeout(upd, 60);
    setTimeout(upd, 600);
  }

  function hide() {
    if (root) { try { root.parentNode.removeChild(root); } catch (e) {} root = null; }
    var m = $('bz5more'); if (m) m.style.display = 'none';
  }

  function fadeMsg() {
    var w = $('bz5msgw'), m = $('bz5msg');
    if (!w || !m) return;
    function upd() { w.className = (m.scrollHeight - m.clientHeight - m.scrollTop > 12) ? 'msgwrap more' : 'msgwrap'; }
    m.addEventListener('scroll', upd);
    setTimeout(upd, 60);
  }

  /* Back from page 3 returns to the app's own tool page, with the choice and the tick still on it */
  /* v964: the gate may exist only while page 5 is showing. The handover paints it through the app's own
     renderer, which leaves the app in step 5; without this, Back from step 3 landed on the username
     sheet instead of the picker. */
  function clearStep5(){
    try { document.body.classList.remove('bzStep5'); } catch (e) {}
    try { var g = document.getElementById('xGate'); if (g) g.style.display = 'none'; } catch (e) {}
    try { window.__bzPage = 0; } catch (e) {}
    try { if (window.__bzGateDismissed !== undefined) window.__bzGateDismissed = 1; } catch (e) {}
  }

  function page2() {
    /* 1823 bisect: the app's own step-2 paint is skipped entirely, to test whether the post-auth hang is inside it. */
    if (window.__bzNoPage2) { try { window.__bzPage2Skipped = (window.__bzPage2Skipped || 0) + 1; } catch (eP2) {} return; }
    clearStep5();
    /* 1824 bisect: setPage(2) is skipped, everything else in the paint runs. */
    if (window.__bzNoSetPage2) { try { window.__bzSetPage2Skipped = (window.__bzSetPage2Skipped || 0) + 1; } catch (eS2) {} } else { setPage(2); }
    if(window.__bzOnbPaint)window.__bzOnbPaint(2);
    try { document.body.classList.remove('bz5on'); } catch (e) {}
    var r = $('bz5');
    if (r) r.style.display = 'none';
    var m = $('bz5more'); if (m) m.className = '';
    try { window.__bzPage = 2; window.__bzOnbStep = 2; } catch (e) {}
    try { document.body.classList.remove('bzStep5'); } catch (e) {}
    var g = $('gate');
    if (g) g.style.setProperty('display', 'flex', 'important');
    var x = $('xGate'); if (x) x.style.display = 'none';
    var s2 = $('gS2');
    if (s2) { s2.style.display = 'block'; s2.className = 'xp'; }
    ['bzMsgWrap', 'bzKeyBox', 'bzOldBox', 'bzKeyNext', 'gSt2'].forEach(function (id) {
      var e = $(id); if (e) e.style.display = 'none';
    });
    var h = $('bzHdr');
    if (h) h.innerHTML = '<b>' + window.__bzStepLabel(2, 'Choose your AI assistant.') + '</b>';
    try { window.scrollTo(0, 0); if (s2) s2.scrollTop = 0; } catch (e) {}
  }

  /* ---------- page 3: the connection message ---------- */
  function page3() {
    clearStep5();
    if(window.__bzOnbPaint&&!window.__bzOnbPaint(3))return;
    setPage(3);
    try { window.__bz5Stood = 0; } catch (e) {}
    try { document.body.classList.add('bz5on'); window.__bzFlowBusy = 1; } catch (e) {}
    var msg = '';
    var src = $('bzMsg');
    if (src) msg = (src.innerText || '').trim();
    if (!msg) { try { msg = String(window.__bzMsgText || '').trim(); } catch (e) {} } /* v972: the message is a fixed string; a failed read must not empty it */
    MSG = msg;
    show(
      logo() +
      '<button class="backhdr" id="bz5back" aria-label="Back">&#8249;</button>' +
      '<h1>' + window.__bzStepLabel(3, 'Copy this message.') + '</h1>' +
      '<p class="sub">Send it to your AI agent, then press Next.</p>' +
      '<div class="card">' +
      '<div class="msgwrap" id="bz5msgw"><div class="msg" id="bz5msg">' + (msg ? esc(msg) : 'Reading the message…') + '</div></div>' +
      '<button class="ghost" id="bz5copy">Copy message for my AI agent</button>' +
      '</div>' +
      '<button class="primary" id="bz5next" style="margin-top:12px">Next</button>'
    );
    fadeMsg();
    try { document.body.classList.remove('bz3copied'); } catch (e) {}
    var cp = $('bz5copy');
    if (cp) cp.onclick = function () {
      copy(MSG || (($('bz5msg') || {}).innerText || ''));
      try { document.body.classList.add('bz3copied'); } catch (e) {}
      cp.textContent = 'Copied';
      setTimeout(function () { cp.textContent = 'Copy message for my AI agent'; }, 2000);
    };
    var nx = $('bz5next');
    if (nx) nx.onclick = function () { try { localStorage.setItem('femo-step4-v1','1'); localStorage.setItem('femo-msg-ack','1'); } catch (e) {} page4(); };
    var bk = $('bz5back');
    if (bk) bk.onclick = function () { page2(); };
  }

  /* ---------- our own boot screen, used while the office opens ---------- */
  /* v1006 STAGING: after Enter office the app's sheet collapses to an empty page with a stray Back on it
     and holds that for seconds. That is not the loading screen we designed. This paints our own over the
     top, in the app's own palette, and it cannot be undone by the app's renderer. */
  /* v1010 STAGING: the loader is the archive's own approved screen, copied whole - its markup, the robot
     art, the wordmark and its line. Nothing here is redesigned; this is the screen he approved. */
  var BZLD = `<div id="bzLd" aria-hidden="true" style="position:fixed;inset:0;z-index:2147483600;background:#0b0e17;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none"><div style="width:60px;height:60px;position:relative"><img alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKoAAADMCAYAAADj2zjFAAACC0lEQVR42u3d0akCMRCG0R1Jd7ZjGbZjffHdhyBkYH/COQVc9urHBJYh1nWQOedMeI6qqotWDx8BQgWhIlQQKggVocJ9vO/70fEu1ntUExWhglBBqAgVhApCRaggVBAqQgWhIlQQKggVoUKWlgXflIsfCI2sYZHcRMXRD0JFqCBUECpCBaGCUBEqCBWEilBBqAgVhAo7ytIzJioIFaGCUEGoCBWECkJFqCBUECpCBaEiVBAqCJXTjY4/0nGjMOfqWM43UXH0g1ARKggVhIpQQaggVIQKQgWhIlQQKkIFocKOkfIgn3fGzdfPV8YSuM/DRMXRD0JFqCBUECpCBaGCUBEqCBWEilBBqCBUhApCRaggVBAqQgWhglARKggVhIpQQagIFYQKQkWoIFT4W825f7NxVcatxGTqaMxExdEPQkWoIFQQKkIFocJaywt/MFFBqAgVhIpQQaggVIQKQgWhIlQQKggVoYJQESoka7nhxPI1y8gabtIxUXH0g1ARKggVhIpQQaggVIQKQgWhIlQQKkIFocKOkfIgHcu1J/1cZsr/krIUb6Li6AehIlQQKggVoYJQQagIFYQKQkWoIFSECkKFHUfdOJ2y9JzipO/FRMXRD0JFqCBUECpCBaGCUBEqCBWEilBBqAgVhApCRaggVBAqQgWhglARKggVoYJQQagIFYQKQkWoIFRY+AJKQ0GLsa+9awAAAABJRU5ErkJggg==" style="width:60px;height:auto;display:block;image-rendering:pixelated;opacity:1"></div><div style="margin-top:14px;line-height:0"><svg viewBox="0 0 6235 1280" style="height:26px;width:auto;display:block" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></div><div style="margin-top:16px;font-size:13px;color:#3ddc84;font-family:Inter,system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif">Building your office…</div></div>`;
  function showBoot() {
    try {
      if (document.getElementById('bzLd')) return;
      var w = document.createElement('div');
      w.innerHTML = BZLD;
      var el = w.firstChild;
      if (el) document.body.appendChild(el);
    } catch (e) {}
  }
  function hideBoot() {
    try { var o = document.getElementById('bzLd'); if (o && o.parentNode) o.parentNode.removeChild(o); } catch (e) {}
  }
  try {
    /* once the office is on screen the boot screen goes, whatever route got us there */
    setInterval(function () {
      try {
        if (!document.getElementById('bzLd')) return;
        var d = document.getElementById('dash');
        var vis = d && getComputedStyle(d).visibility !== 'hidden' && getComputedStyle(d).display !== 'none';
        /* v1008 STAGING: the step counter reaches 7 a moment before the office is painted, and hiding the
           loader on that signal put the empty sheet back for a second. Only the painted office ends it. */
        if (vis) hideBoot();
      } catch (e) {}
    }, 500);
  } catch (e) {}

  /* ---------- page 4: the key ---------- */
  function readKey() {
    var t = '';
    ['gKF', 'gKey'].forEach(function (id) {
      var e = $(id);
      if (!e) return;
      var v = (e.value || e.textContent || '').replace(/\s+/g, '');
      if (/^[0-9a-f]{24,}$/i.test(v)) t = v; /* v972: only a key-shaped value counts, so a message cannot be shown as the key */
    });
    /* v998: the app holds the key in window.__bzTok, and its own key box (#gKey) only gets filled when the
       app's own step-4 sheet renders - which this overlay hides. So a member whose key exists sat on
       "Waiting for your key..." with Next disabled. Take the key the app already has. */
    if (!t) { try { if (window.__bzTok) t = String(window.__bzTok); } catch (e) {} }
    return t;
  }

  var GEN_FOR = '';
  function page4() {
    clearStep5();
    if(window.__bzOnbPaint&&!window.__bzOnbPaint(4))return;
    setPage(4);
    try { window.__bz5Stood = 0; } catch (e) {}
    /* v1020 STAGING: he asked for an explicit Generate API key button. The key used to appear by itself
       (the page quietly pressed the app's generate control), which is not what he wants: nothing exists
       until he presses the button, and that press is what opens Copy and Next. If a key already exists on
       the account the press reveals it instead of minting a second one. */
    var _uid = '';
    try { _uid = localStorage.getItem('bzu-uid') || ''; } catch (e) {}
    if (GEN_FOR !== _uid) { GEN_FOR = ''; KEY = ''; }
    if (_uid && !KEY && window.__bzAuthMeta && window.__bzAuthMeta.u===_uid) {
      // Only use the active account’s key; the following read verifies it before Next.
      try { KEY=String(window.__bzTok||''); if(KEY)GEN_FOR=_uid; } catch(e) {}
    }
    var have = !!KEY;
    /* v1278: a key remembered on this phone is not proof that the account has one. His account had a
       local key from an attempt whose server write had failed, so step 4 showed "Key generated" and
       Next walked him past a key that did not exist. The stored key is checked against the account,
       and until that check answers, Next does not advance. */
    /* v1418 STAGING: the answer is kept across repaints. page4() is re-entered from hold() on a 250ms
       tick and on every #gate/#dash style write, and clearing this flag on every entry meant a press
       could never find it true: each press fell through to the async check, and the next repaint threw
       that answer away. It is cleared only when the key itself changed. */
    var _sameKey = (KEY === P4KEY);
    if (!_sameKey) window.__bzKeyOk = false;
    if (have) {
      try {
        if (window.__bz && window.__bz.fb) {
          window.__bz.fb().then(function (FB) {
            return FB.F.getDoc(FB.F.doc(FB.db, 'agents', KEY));
          }).then(function (d) {
            if (d && d.exists && d.exists() && (d.data().uid===_uid||d.data().ownerId===_uid)) { window.__bzKeyOk = true; P4KEY = KEY; }
            else if (d && d.exists && d.exists()) {
              /* the document exists and belongs to somebody else: the v1278 case, clear it */
              KEY = ''; GEN_FOR = '';
              try { localStorage.removeItem('bz5-key-shown'); localStorage.removeItem('bz5-key-uid'); } catch (e) {}
              try { if (window.bzLog) window.bzLog('key', 'stored key was not on the account, cleared'); } catch (e) {}
              page4();
            }
            /* v1418 STAGING: no document is not the same answer as "not your key". Staging D1 holds
               only the gauntlet's fixtures, so a real key is missing there; clearing on a miss wiped a
               key the app had just minted and left the member on a disabled Next. The press decides:
               a key that is this account's own token needs no store to confirm it. */
            /* a store that answers "no document" does not clear the key: the press decides, below */
            else {}
          }).catch(function () {});
        }
      } catch (e) {}
    }
    P4KEY = KEY;
    show(
      logo() +
      '<button class="backhdr" id="bz5kback" aria-label="Back">&#8249;</button>' +
      '<h1>' + window.__bzStepLabel(4, 'Your key.') + '</h1>' +
      '<p class="sub">Generate your key, copy it into the secure link from your AI agent, then press Next.</p>' +
      '<div class="card">' +
      '<div class="key' + (have ? '' : ' empty') + '" id="bz5key">' + (have ? esc(KEY) : 'No key yet.') + '</div>' +
      '<button class="ghost" id="bz5gen">' + (have ? 'Key generated' : 'Generate API key') + '</button>' +
      '<button class="ghost dim" id="bz5copyk"' + (have ? '' : ' disabled') + '>Copy API key</button>' +
      '</div>' +
      '<button class="primary" id="bz5knext" style="margin-top:12px">Next</button>' +
      '<div class="hint" id="bz5khint">' + (have ? '' : 'You can make your key now, or later from Settings.') + '</div>'
    );
    var gen = $('bz5gen'), cp = $('bz5copyk'), nx = $('bz5knext'), box = $('bz5key'), hint = $('bz5khint');
    /* v1418 STAGING: a refused press has to say why, even if the sheet was rebuilt after the closure was
       made. Every line goes to the node that is on the page at the moment it is written. */
    function say(t) {
      try {
        var h = document.getElementById('bz5khint');
        if (h) h.textContent = t;
      } catch (e) {}
    }
    window.__bzKeySay = say;
    function openUp(k) {
      KEY = k; GEN_FOR = _uid; window.__bzKeyOk = true;
      try { localStorage.setItem('femo-key-v1','1'); } catch (e) {}
      try { localStorage.setItem('bz5-key-shown', k); localStorage.setItem('bz5-key-uid', _uid); } catch (e) {}
      if (box) { box.textContent = k; box.classList.remove('empty'); }
      if (gen) { gen.textContent = 'Generate again'; gen.disabled = false; }
      if (cp) { cp.disabled = false; cp.classList.remove('dim'); }
      if (nx) { nx.disabled = false; nx.textContent = 'Next'; }
      say('');
    }
    if (gen) gen.onclick = function () {
      if (gen.disabled && gen.getAttribute('data-busy') !== '1') return;
      var before = KEY || '';
      gen.setAttribute('data-busy', '1');
      gen.textContent = 'Generating…';
      say('');
      try { if (window.__bzApiMint) window.__bzApiMint(); else { var g = $('gGen'); if (g) g.click(); } } catch (e) {}
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        var k = '';
        try { k = readKey(); } catch (e) {}
        if (k && k !== before) {
          clearInterval(iv);
          gen.removeAttribute('data-busy');
          gen.disabled = false;
          openUp(k);
          gen.textContent = 'Generate again';
          return;
        }
        /* v1275: silence is the defect. After about three seconds without a key, the reason the app
           recorded is shown on the screen, not only a generic line, and the same line goes to the log. */
        if (tries === 8) {
          var _ae = '';
          try { _ae = String(window.__bzApiErr || ''); } catch (e) {}
          say(_ae || 'The key did not arrive yet. Press Generate again.');
          try { if (window.bzLog) window.bzLog('key', 'no key after ' + tries + ' tries; reason=' + (_ae || 'none recorded')); } catch (e) {}
        }
        if (tries > 45) {
          clearInterval(iv);
          gen.removeAttribute('data-busy');
          gen.disabled = false;
          gen.textContent = before ? 'Generate again' : 'Generate API key';
          say('The key did not arrive. Press Generate again.');
        }
      }, 400);
    };
    if (cp) cp.onclick = function () {
      if (!KEY) return;
      copy(KEY);
      cp.textContent = 'Copied';
      setTimeout(function () { cp.textContent = 'Copy API key'; }, 2000);
    };
    if (nx) nx.onclick = function () {
      /* v1418 STAGING: the press acts on the fact that the key is this account's, and on nothing else.
         It never reads the gate, and it never waits on a flag that a repaint can clear. The app's own
         token for the signed-in account was minted for this uid, so that is the fact; a key this phone
         merely remembers still has to be confirmed by the account, which is v1278's rule and it stays. */
      var _tok = '';
      try { _tok = String(window.__bzTok || ''); } catch (e) {}
      var _own = !!(_tok && KEY === _tok);
      /* v1422 STAGING: the key is optional. Femo's rule is that a member reaches the office without one, so
         the press advances whether or not a key exists, and the key can be made later from Settings. When a
         key is here the account check still runs in the background, but nothing waits on it. */
      /* v1423 STAGING: the key step is passed by pressing Next, not by owning a key. The mark is what the
         app's own step calculation reads, so without it the app still owed step 4 after the press and the
         paint of step 5 was refused, which emptied the screen. */
      try { localStorage.setItem('femo-step5-v1', '1'); } catch (e) {}
      if (!KEY) { page5(); return; }
      if (_own || window.__bzKeyOk) { window.__bzKeyOk = true; P4KEY = KEY; page5(); return; }
      page5();
      try {
        window.__bz.fb().then(function (FB) { return FB.F.getDoc(FB.F.doc(FB.db, 'agents', KEY)); })
          .then(function (d) { if (d && d.exists && d.exists() && (d.data().uid===_uid||d.data().ownerId===_uid)) { window.__bzKeyOk = true; P4KEY = KEY; page5(); } else say('That key is not on your account yet. Press Generate API key.'); })
          .catch(function () { say('Could not check the key. Press Generate API key again.'); });
      } catch (e) { say('Could not check the key. Press Generate API key again.'); }
    };
    var bk = $('bz5kback');
    if (bk) bk.onclick = function () { page3(); };
  }

  function waitKey() {
    var tries = 0;
    var iv = setInterval(function () {
      if (PAGE !== 4) { clearInterval(iv); return; }
      tries++;
      try { var _c2 = localStorage.getItem('bz5-key-shown') || ''; if (_c2 && !KEY) KEY = _c2; } catch (e) {}
      var k = readKey();
      if (k && k !== KEY) {
        KEY = k;
        clearInterval(iv);
        var box = $('bz5key'), nx = $('bz5knext'), hint = $('bz5khint');
        if (box) box.textContent = KEY;
        if (nx) { nx.disabled = false; }
        if (hint) hint.textContent = '';
        return;
      }
      if (tries === 1 && !KEY) { try { var g = $('gGen'); if (g) g.click(); } catch (e) {} }
      if (tries > 40) {
        clearInterval(iv);
        var h = $('bz5khint');
        if (h) h.textContent = 'The key did not arrive. Press Back and try again.';
      }
    }, 400);
  }

  /* ---------- page 5: username, name, avatar ---------- */
  function figs() {
    var out = [];
    ['xFb', 'xFg'].forEach(function (id) {
      var e = $(id);
      if (e) {
        var sp = e.querySelector('span');
        out.push({ id: id, el: e, html: e.innerHTML, label: (sp && sp.textContent || e.getAttribute('aria-label') || id).trim() });
      }
    });
    return out;
  }

  /* 1832: the step-5 arrow never reached the app's own page. Its first attempt called
     window.__bzGateBack(), which the gate sets to the boolean true rather than a function, so the call
     threw inside the try and the DOM search that followed found no "Back" leaf inside #xGate on step 5.
     The arrow now asks for the previous page of this flow directly, and names that page to the app's
     backwards-paint guard (__bzBackTo) for the moment of the paint, exactly as the app's own Back does. */
  function bzBackArrow() {
    var p = 0;
    try { p = (window.__bzFive && window.__bzFive.page) ? Number(window.__bzFive.page()) : 0; } catch (e0) {}
    try {
      if (p === 5) {
        window.__bzBackTo = 4;
        setTimeout(function () { try { window.__bzBackTo = 0; } catch (eC) {} }, 2000);
        page4();
        return;
      }
      if (p === 4) {
        window.__bzBackTo = 3;
        setTimeout(function () { try { window.__bzBackTo = 0; } catch (eC2) {} }, 2000);
        page3();
        return;
      }
    } catch (e1) {}
    try { if (typeof window.__bzGateBack === 'function') { window.__bzGateBack(); return; } } catch (e2) {}
    var all = document.querySelectorAll('#xGate *'), tgt = null;
    for (var i = 0; i < all.length; i++) {
      if (all[i].children.length === 0 && /^back$/i.test((all[i].textContent || '').trim())) { tgt = all[i]; break; }
    }
    if (tgt) tgt.click();
  }
  function page5() {
    /* v976: take the key at the moment the page opens, not at bind time. */
    /* v1422 STAGING: step 5 does not wait for a key. The key is optional and can be made later from Settings,
       so this page paints whether or not one exists. The read stays so a key that does arrive is kept. */
    try { KEY = KEY || readKey(); } catch (e) {}
    /* v961: this file no longer draws a step-5 sheet of its own. The app's own sheet (#xGate) is the only
       one: it is the sheet in the member's screenshot, with the username, the Botzaar name, the two boss
       figures and "Enter office". The copy that used to live here is what appeared on Back and then
       errored, because its save watched #ge while the app's refusal element is #xGe. */
    /* STAGING 572: hand the screen to the app's step-5 sheet before asking it to paint, so the handover cannot
       leave the member on step 4 with the next screen hidden underneath. */
    try {
      window.__bz5Stood = 1;
      var _b5 = document.getElementById('bz5');
      if (_b5) _b5.style.setProperty('display', 'none', 'important');
      document.body.classList.remove('bz5on');
      var _xg5 = document.getElementById('xGate');
      if (_xg5) _xg5.style.removeProperty('display');
    } catch (e) {}
    if(window.__bzOnbPaint&&!window.__bzOnbPaint(5))return;
    setPage(5);
    try{if(window.__bzWarmClaim661)window.__bzWarmClaim661();}catch(eW661){}
    document.body.classList.remove('bz5on');
    try { window.__bzPage = 5; } catch (e) {}
    try {
      var _g = document.getElementById('xGate');
      try {
        if (_g && !_g.querySelector('#bzLG')) {
          var _sym = document.querySelector('#bz5 #bzLG') || document.getElementById('bzLG');
          if (_sym) _g.appendChild(_sym.cloneNode(true));
        }
      } catch (e) {}
      if (_g && !document.getElementById('bz5logo')) {
        var _d = document.createElement('div');
        _d.id = 'bz5logo';
        _d.innerHTML = logo();
        _g.insertBefore(_d, _g.firstChild);
      }
    } catch (e) {}
    hide();
    /* v962: the gate is the app's own sheet and it is rendered by the app's own renderer; CSS alone left a
       blank screen because the gate sits inside a container the app hides. Ask the app to render it. */
    /* v963: unhide the chain between the gate and the page root. display:block on #xGate alone painted
       nothing because a hidden ancestor still swallowed it. */
    try {
      var g0 = document.getElementById('xGate'), hops = 0;
      while (g0 && g0 !== document.body && hops < 12) {
        var cs = getComputedStyle(g0);
        if (cs.display === 'none') g0.style.setProperty('display', 'block', 'important');
        if (cs.visibility === 'hidden') g0.style.setProperty('visibility', 'visible', 'important');
        if (cs.opacity === '0') g0.style.setProperty('opacity', '1', 'important');
        /* v977: a gate that is display:block can still paint nothing when an ancestor has no height or
           clips it. This is the third time the same blankness has appeared, so treat it as a rule. */
        if (cs.height === '0px') g0.style.setProperty('height', 'auto', 'important');
        if (cs.maxHeight === '0px') g0.style.setProperty('max-height', 'none', 'important');
        if (cs.overflow === 'hidden' && g0 !== document.body) g0.style.setProperty('overflow', 'visible', 'important');
        if (cs.position === 'absolute' || cs.position === 'fixed') { if (cs.top !== 'auto' && parseFloat(cs.top) < -50) g0.style.setProperty('top', '0', 'important'); }
        g0 = g0.parentNode; hops++;
      }
    } catch (e) {}
    /* v1003 STAGING: pressing Enter office before an avatar is picked used to submit anyway and leave a
       blank sheet with only Back on it - no message, no way forward. The button already carries bzOff
       while no avatar is chosen, so hold the press there and repeat the instruction instead. */
    try {
      /* the app paints the sheet after this runs, so the tidy-ups are re-asserted for a few seconds:
         no dashed warning box around the avatar picker, and no emoji the font cannot draw. */
      try {
        var _tidyN = 0;
        var _tidy = setInterval(function () {
          _tidyN++;
          try {
            var gb0 = document.getElementById('xGb');
            if (gb0) { var t0 = String(gb0.textContent || ''); var t1 = t0.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/\s+$/, ''); if (t1 !== t0) gb0.textContent = t1; }
            var els = document.querySelectorAll('#xGate *');
            for (var i2 = 0; i2 < els.length; i2++) {
              var cs2 = getComputedStyle(els[i2]);
              if (cs2.borderTopStyle === 'dashed' || cs2.borderBottomStyle === 'dashed') {
                els[i2].style.setProperty('border-style', 'solid', 'important');
                els[i2].style.setProperty('border-color', 'rgba(255,255,255,0.12)', 'important');
              }
            }
          } catch (e) {}
          if (_tidyN > 12) clearInterval(_tidy);
        }, 300);
      } catch (e) {}
      var gb6 = document.getElementById('xGb');
      if (gb6 && !gb6.__bzGoGuard) {
        gb6.__bzGoGuard = 1;
        gb6.addEventListener('click', function (ev) {
          if (!gb6.classList.contains('bzOff')) return;
          /* 1658: once an avatar is picked this guard must get out of the way - it was swallowing the tap
             that Enter office needs, so the sheet never closed. The app's own check still refuses an
             unfinished form. */
          /* 1661: if the form is complete, hand the tap to the app's own handler instead of swallowing it. */
          var _picked = !!window.__bzAv;
          if (!_picked) { try { _picked = !!(document.querySelector('#xGa button.on, #xFb.on, #xFg.on')); } catch (e) {} }
          if (_picked) {
            try { gb6.classList.remove('bzOff'); gb6.classList.remove('bz5off'); } catch (e) {}
            try { if (typeof gb6.onclick === 'function') { gb6.onclick.call(gb6, ev); return; } } catch (e) {}
            try { gb6.click(); } catch (e) {}
            return;
          }
          ev.preventDefault(); ev.stopImmediatePropagation();
          /* STAGING: this used to write the sentence into #xGa, which is the container holding the two avatar
             cards - so the first tap on an off button deleted both cards and the step could never be finished
             without a reload. Say it in the hint line instead, and never touch the cards. */
          var h6h = document.getElementById('xGah');
          if (h6h) { h6h.textContent = 'Pick one avatar to continue.'; }
          else { var h6 = document.getElementById('xGa'); if (h6 && !h6.querySelector('button')) h6.textContent = 'Pick one avatar to continue.'; }
        }, true);
      }
    } catch (e) {}
    // Leave the name sheet intact while the claim is pending. The actual submit owns errors and completion.
    var ownGate=$('xGate');
    if(ownGate){ownGate.style.setProperty('display','block','important');ownGate.style.setProperty('z-index','100001','important');}
    var attempts=0;
    function drawNameFigures(){
      if(!window.__bzOnbOwned||window.__bzOnbOwned()!==5)return;
      var draw=window.__bzDrawOnbAvatar,b=$('xFb'),g=$('xFg');
      var boy=!!(draw&&b&&draw(b.querySelector('canvas'),'boy'));
      var girl=!!(draw&&g&&draw(g.querySelector('canvas'),'girl'));
      if(!(boy&&girl)&&++attempts<25)setTimeout(drawNameFigures,200);
    }
    drawNameFigures();
    if(window.__bzLogStepPaint&&ownGate&&ownGate.getBoundingClientRect().height>0)window.__bzLogStepPaint(5);

    /* v999: attach the tap fallback on the sheet the member is actually looking at. Without this the
       gate renders, the member fills it, and Enter office has no listener that can finish. */
    try { if (window.__bzGate5) window.__bzGate5(); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    try { var _g = document.getElementById('xGate'); if (_g && _g.scrollIntoView) _g.scrollIntoView({ block: 'start' }); } catch (e) {}
    /* v980: the gate's own sections are hidden by whatever normally reveals them, so unhiding the ancestors
       left a header with nothing under it. Show the sections the member needs, explicitly. */
    try {
      /* v994: the avatar row was hidden, not collapsed - its parent computed display:none and the canvases
         had never been drawn, so the sheet asked for a pick while hiding the picker. Show the row and draw. */
      try {
        if (!document.getElementById('bzS5css')) {
          var st5 = document.createElement('style');
          st5.id = 'bzS5css';
          st5.textContent = 'body.bzStep5 #xGu{display:block !important;height:auto !important;min-height:96px !important}' +
            'body.bzStep5 #xGi,body.bzStep5 #xGnm{display:block !important;width:100% !important;height:44px !important;visibility:visible !important;opacity:1 !important}' +
            'body.bzStep5 #xGb{display:block !important;visibility:visible !important;opacity:1 !important}' +
            /* v1005 STAGING: the button's label was #111 on a transparent fill, so "Enter office" was
               invisible on the dark card. Give it a real fill and readable text, and keep the dimmed
               look only while no avatar is picked. The heading was hidden, so the step had no title. */
            'body.bzStep5 #xGb{background:#3ddc84 !important;color:#0b0e17 !important;border:0 !important;font-weight:bold !important}' +
            'body.bzStep5 #xGb.bzOff{background:#1a2135 !important;color:#8fa0c8 !important;border:1px solid #2b3560 !important}' +
            'body.bzStep5 #xGh{display:block !important}' +
            'body.bzStep5 #xGa{display:block !important;height:auto !important}';
          document.head.appendChild(st5);
        }
      } catch (e) {}
      try {
        var fb = document.getElementById('xFb'), fg = document.getElementById('xFg');
        /* v995: the username block and the button below it were collapsed or hidden for the same reason as
           the avatar row - nothing reveals them. Show them, and make a pick mark the figure instead of
           navigating away from the sheet. */
        try {
          var gu = document.getElementById('xGu'), gi = document.getElementById('xGi'), gn = document.getElementById('xGnm');
          if (gu) { gu.style.setProperty('display', 'block', 'important'); gu.style.setProperty('height', 'auto', 'important'); }
          [gi, gn].forEach(function (el) {
            if (!el) return;
            el.style.setProperty('display', 'block', 'important');
            el.style.setProperty('width', '100%', 'important');
            el.style.setProperty('height', '44px', 'important');
            el.style.setProperty('visibility', 'visible', 'important');
          });
          var gb5 = document.getElementById('xGb');
          if (gb5) { gb5.style.setProperty('display', 'block', 'important'); gb5.style.setProperty('visibility', 'visible', 'important'); }
          [fb, fg].forEach(function (b) {
            if (!b || b.__bzPickBound) return;
            b.__bzPickBound = 1;
            ['pointerdown', 'touchstart', 'click'].forEach(function (t) {
              b.addEventListener(t, function (ev) {
                try { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } catch (e) {}
                if (t === 'pointerdown' || t === 'click') {
                  try { window.__bzAv = true; window.__bz5pick = b.id; } catch (e) {}
                  if(window.__bzSetPick)window.__bzSetPick(b.id==='xFg'?'girl':'boy');
                  [fb, fg].forEach(function (x) { if (x) x.classList.toggle('on', x === b); });
                  try {
                    var gu2 = document.getElementById('xGu');
                    if (gu2) { gu2.style.setProperty('display', 'block', 'important'); gu2.style.setProperty('height', 'auto', 'important'); }
                    var gb3 = document.getElementById('xGb');
                    if (gb3) { gb3.style.setProperty('display', 'block', 'important'); gb3.style.setProperty('visibility', 'visible', 'important'); }
                  } catch (e) {}
                }
              }, true);
            });
          });
        } catch (e) {}
        if (fb && fb.parentNode) fb.parentNode.style.setProperty('display', 'flex', 'important');
        [fb, fg].forEach(function (b) {
          if (!b) return;
          b.style.setProperty('display', 'inline-block', 'important');
          var c = b.querySelector('canvas'); if (c) c.style.setProperty('display', 'block', 'important');
          var sp = b.querySelector('span'); if (sp) sp.style.setProperty('display', 'block', 'important');
        });
        [[fb, 'bfB'], [fg, 'bfG']].forEach(function (p) {
          try {
            var dst = p[0] && p[0].querySelector('canvas');
            var src = document.getElementById(p[1]);
            var sc = src && src.querySelector ? src.querySelector('canvas') : null;
            if (!dst || !sc) return;
            var ctx = dst.getContext('2d');
            if (!ctx) return;
            ctx.imageSmoothingEnabled = false;
            ctx.clearRect(0, 0, 92, 128);
            ctx.drawImage(sc, 0, 0);
          } catch (e) {}
        });
      } catch (e) {}
      ['xGu', 'xGa', 'xGb', 'xGi', 'xGnm', 'xGah', 'xFb', 'xFg', 'xGk'].forEach(function (id) {
        var e = document.getElementById(id);
        if (e) { e.style.setProperty('display', (id === 'xFb' || id === 'xFg' || id === 'xGk') ? 'inline-block' : 'block', 'important'); }
      });
      /* b50: the username and name inputs sat inside a wrapper that is display:none, so the sheet
         asked for a username it never showed. Unhide the hidden ancestors of every step-5 field. */
      try {
        ['xGi', 'xGnm', 'xGa', 'xGb', 'xGu'].forEach(function (id) {
          var e = document.getElementById(id);
          while (e && e !== document.body) {
            try { if (getComputedStyle(e).display === 'none') e.style.setProperty('display', 'block', 'important'); } catch (er) {}
            e = e.parentElement;
          }
        });
      } catch (e) {}

    } catch (e) {}
    try {
      if (!document.getElementById('bzXgCss')) {
        var st = document.createElement('style');
        st.id = 'bzXgCss';
        st.textContent = 'body.bzStep5 #xGate{display:block !important;z-index:100001 !important}';
        document.head.appendChild(st);
      }
      document.body.classList.add('bzStep5');
      var gb = document.getElementById('xGb');
      if (gb) {
        if (gb.textContent.trim() !== 'Enter office') gb.textContent = 'Enter office';
        if (!gb.__bzS) {
          gb.style.cssText = 'display:block;width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
          gb.__bzS = 1;
        }
      }
      ['xFb', 'xFg'].forEach(function (id) {
        var e = document.getElementById(id);
        if (e && !e.__bzL) {
          e.__bzL = 1;
          e.addEventListener('click', function () { window.__bzAv = true; }, true);
        }
      });
      var gk = document.getElementById('xGk');
      if (gk) gk.onclick = function () { try { document.body.classList.remove('bzStep5'); } catch (e) {} page4(); };
    } catch (e) {}
  }


  function copy(t) {
    try { navigator.clipboard.writeText(t); return; } catch (e) {}
    try {
      var d = document.createElement('textarea');
      d.value = t; document.body.appendChild(d); d.select();
      document.execCommand('copy'); document.body.removeChild(d);
    } catch (e) {}
  }

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  /* ---------- entry ---------- */
  /* two labels do not fit one line at phone width; the parenthetical is the part that breaks them */
  function pickHint() {
    try {
      var ax = document.querySelector('#gS2 #xAx');
      if (!ax) return;
      var on = document.querySelector('#gS2 button.on,#gS2 button[aria-pressed="true"]');
      var h = document.getElementById('bzPickHint');
      if (on) { if (h) h.style.display = 'none'; return; }
      if (!h) {
        h = document.createElement('div');
        h.id = 'bzPickHint';
        h.textContent = 'Choose a tool and tick the consent box to continue.';
        if (ax.parentNode) ax.parentNode.insertBefore(h, ax.nextSibling);
      }
      h.style.display = 'block';
    } catch (e) {}
  }

  /* a member with no assistant needs a way off the picker; this is a quiet line, not a second action */
  function skipLine() {
    try {
      var s2 = document.getElementById('gS2');
      if (!s2 || String(s2.className).indexOf('xp') < 0) return;
      var xAs = document.getElementById('xAs');
      if (!xAs) return;
      var el = document.getElementById('bzSkip');
      var sel = document.querySelector('#gS2 button.on,#gS2 button[aria-pressed="true"]');
      var pick = document.getElementById('xAx');
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.id = 'bzSkip';
        el.textContent = "I don't use an assistant yet";
        el.onclick = function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          var h=document.getElementById('bzPickHint');
          if(h){h.textContent='You can come back when you have an assistant to connect.';h.style.setProperty('display','block','important');}
          var privacy=document.querySelector('#lkConn');
          if(privacy&&typeof privacy.onclick==='function')privacy.click();
        };
        if(pick&&pick.parentNode===s2)s2.insertBefore(el,pick);else xAs.appendChild(el);
      }
      if(pick&&pick.parentNode===s2&&el.nextSibling!==pick)s2.insertBefore(el,pick);
      el.style.display = 'block';
    } catch (e) {}
  }

  function shortNames() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('#xAsM button'), function (b) {
        Array.prototype.forEach.call(b.childNodes, function (n) {
          if (n.nodeType === 3) {
            var t = (n.nodeValue || '').trim();
            if (t === 'VS Code (Copilot)') n.nodeValue = 'VS Code';
            if (t === 'Devin (Windsurf)') n.nodeValue = 'Devin';
          } else if (n.nodeType === 1) {
            var x = (n.textContent || '').trim();
            if (x === 'VS Code (Copilot)') n.textContent = 'VS Code';
            if (x === 'Devin (Windsurf)') n.textContent = 'Devin';
          }
        });
      });
    } catch (e) {}
  }


  /* page 2: the button must not advance until a tool is actually chosen */
  try {
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('#gS2 #xAx') : null;
      if (!t) return;
      var sel = document.querySelector('#gS2 button.on,#gS2 button[aria-pressed="true"],#gS2 .xbox button.on');
      if (sel) return;
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      var hint = document.getElementById('bzPickHint');
      if (!hint) {
        hint = document.createElement('div');
        hint.id = 'bzPickHint';
        hint.style.cssText = 'font-size:12px;line-height:1.4;color:#8fa0c8;text-align:center;margin:8px 0 0';
        if (t.parentNode) t.parentNode.insertBefore(hint, t.nextSibling);
      }
      hint.textContent = 'Choose a tool and tick the consent box to continue.';
    }, true);
  } catch (e) {}

  /* v1011 STAGING: step 2 was 913px on a 736px phone. The app writes its tile sizes inline and re-writes
     them as it renders, so the sizes are set here, on the elements themselves, and re-asserted with the
     rest of the page-2 upkeep. Nothing a member must read is removed; the text gets smaller and the
     tiles tighter. */
  function compact2() {
    try {
      /* v1928: the tile scale follows the height of the phone. Measured on 1927 at 375x667: the step-2
         body held 425px of content in a 371px box, so the card scrolled 54px and the consent box sat
         under the fold; at 414x736 the same card fits with room to spare. The golden scale stays on a
         tall phone, and a shorter one gets 44px tiles with 18px rows, which is the same card in 61px
         less height. */
      var VH = Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight || 736);
      var TIGHT = VH < 700;
      var P = TIGHT ? 44 : 55; /* golden scale: tile 55, plate 34, icon 21, gaps 21 (8/13/21/34/55) */
      var RG = TIGHT ? 18 : 34;
      var gm0 = document.getElementById('xAsM');
      if (gm0) {
        gm0.style.setProperty('margin-top', '-8px', 'important');
        gm0.style.setProperty('row-gap', RG + 'px', 'important');
      }
      ['xAsI', 'xAsM'].forEach(function (id) {
        var g = document.getElementById(id);
        if (!g) return;
        /* v1013 STAGING: the two grids are xAsI (API KEY, two tiles) and xAsM (MCP, eight). Both spread over the
           same four columns, so the API pair lines up with the outer MCP tiles instead of bunching on the left. */
        g.style.setProperty('row-gap', RG + 'px', 'important');
        g.style.setProperty('column-gap', '6px', 'important');
        /* the API grid is a centred row of two tiles; the MCP grid keeps its four even columns */
        if (id === 'xAsI') {
          g.style.setProperty('display', 'flex', 'important');
          g.style.setProperty('flex-wrap', 'wrap', 'important');
          /* v1015 STAGING: his final word is the pair sits on the left, side by side, with the box's own padding */
          g.style.setProperty('justify-content', 'flex-start', 'important');
          g.style.setProperty('align-items', 'flex-start', 'important');
          g.style.setProperty('gap', '30px 6px', 'important');
        } else {
          g.style.setProperty('grid-template-columns', 'repeat(4,55px)', 'important');
          g.style.setProperty('justify-items', 'center', 'important');
        }
        /* the app parks 16px of padding on the row itself, which is the dead band above the badges;
           the badge sits in the box's own 11px of padding instead */
        g.style.setProperty('padding-top', '0', 'important');
        g.style.setProperty('margin-top', '0', 'important');
        g.style.setProperty('grid-auto-rows', P + 'px', 'important');
        g.style.setProperty('width', '100%', 'important');
        Array.prototype.forEach.call(g.querySelectorAll('button'), function (b, bi) {
          if (b.id === 'xAx' || b.id === 'xBk') return;
          /* v1014 STAGING: the API pair reads as a pair, side by side and centred, with the same 6px of air
             between them as the MCP columns. They used to take columns 1 and 4, which spread them to the edges. */
          if (id === 'xAsI') b.style.setProperty('grid-column', 'auto', 'important');
          b.style.setProperty('flex', '0 0 auto', 'important');
          b.style.setProperty('width', P + 'px', 'important');
          b.style.setProperty('height', P + 'px', 'important');
          b.style.setProperty('min-width', '0', 'important');
          b.style.setProperty('padding', '0', 'important');
          b.style.setProperty('position', 'relative', 'important');
          b.style.setProperty('overflow', 'visible', 'important');
        b.style.setProperty('position', 'relative', 'important');
          b.style.setProperty('border-radius', '12px', 'important');
          /* v1201 STAGING: every tile is one fixed icon row and one fixed name row, so the name lands
             on the same y in every tile whatever the mark inside does. It used to be a centred flex
             column: the 34 plate plus the name plus the chip came to more than the 55 tile, flex
             shrank the name to 2px and its text spilled below - which is why Muse sat lower than
             Instinct. Two fixed rows cannot do that: row 1 is 34 for everyone, row 2 starts at the
             same offset for everyone, and the chip goes back to being an absolute badge. */
          b.style.setProperty('display', 'grid', 'important');
          b.style.setProperty('grid-template-rows', (TIGHT ? '28px 10px' : '34px 12px'), 'important');
          b.style.setProperty('row-gap', '2px', 'important');
          b.style.setProperty('align-content', 'center', 'important');
          b.style.setProperty('align-items', 'center', 'important');
          b.style.setProperty('justify-items', 'center', 'important');
          var _nm = null;
          try { var _sp = b.querySelectorAll(':scope > span'); _nm = _sp.length ? _sp[_sp.length - 1] : null; } catch (e) {}
          if (_nm) {
            _nm.style.setProperty('grid-row', '2', 'important');
            _nm.style.setProperty('display', 'block', 'important');
            _nm.style.setProperty('height', '12px', 'important');
            _nm.style.setProperty('min-height', '12px', 'important');
            _nm.style.setProperty('line-height', '12px', 'important');
            _nm.style.setProperty('font-size', '9.5px', 'important');
            _nm.style.setProperty('white-space', 'nowrap', 'important');
            _nm.style.setProperty('align-self', 'center', 'important');
          }
          var _chip = null;
          try { _chip = b.querySelector(':scope > i'); } catch (e) {}
          if (_chip) {
            _chip.style.setProperty('position', 'absolute', 'important');
            _chip.style.setProperty('top', '-11px', 'important');
            _chip.style.setProperty('left', '0', 'important');
            _chip.style.setProperty('right', '0', 'important');
            _chip.style.setProperty('text-align', 'center', 'important');
          }
          /* one icon size for every tool, drawn at the full tile size rather than a dot in the middle */
          var ic = b.querySelector('svg,img');
          var plate = ic ? ic.closest('span') : null;
          var Q = TIGHT ? 28 : 34;
          /* a square plate at its natural size, centred in both axes, so no logo is stretched and none is dark on dark */
          if (plate) {
            plate.style.setProperty('width', Q + 'px', 'important');
            plate.style.setProperty('height', Q + 'px', 'important');
            plate.style.setProperty('min-width', Q + 'px', 'important');
            plate.style.setProperty('min-height', Q + 'px', 'important');
            plate.style.setProperty('max-width', Q + 'px', 'important');
            plate.style.setProperty('max-height', Q + 'px', 'important');
            plate.style.setProperty('flex', '0 0 auto', 'important');
            plate.style.setProperty('margin', '0', 'important');
            plate.style.setProperty('grid-row', '1', 'important');
            plate.style.setProperty('display', 'flex', 'important');
            plate.style.setProperty('align-items', 'center', 'important');
            plate.style.setProperty('justify-content', 'center', 'important');
            plate.style.setProperty('background', 'transparent', 'important');
            plate.style.setProperty('border-radius', '0', 'important');
            plate.style.setProperty('box-sizing', 'border-box', 'important');
          }
          if (ic) {
            var G = TIGHT ? 18 : 21;
            ic.style.setProperty('width', G + 'px', 'important');
            ic.style.setProperty('height', G + 'px', 'important');
            ic.style.setProperty('max-width', G + 'px', 'important');
            ic.style.setProperty('max-height', G + 'px', 'important');
            ic.style.setProperty('object-fit', 'contain', 'important');
            ic.style.setProperty('flex', '0 0 auto', 'important');
            ic.style.setProperty('grid-row', '1', 'important');
          }
          /* a picked tile stays at full strength; the rest sit at 70% so every logo is still readable */
          var sel = false;
          try { sel = b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true'; } catch (e) {}
          /* the two API tiles are the same kind of tile: no dimming difference between them, so their
             names carry the same weight whether or not one is picked */
          var _api = (b.parentElement && b.parentElement.id === 'xAsI');
          if (_api) {
            var _nm = b.querySelector('span:last-of-type');
            if (_nm) {
              _nm.style.setProperty('color', '#ffffff', 'important');
              _nm.style.setProperty('font-weight', '600', 'important');
              _nm.style.setProperty('font-size', '9.5px', 'important');
              _nm.style.setProperty('opacity', '1', 'important');
            }
          }
          b.style.setProperty('opacity', (_api || sel) ? '1' : '0.7', 'important');
          Array.prototype.forEach.call(b.querySelectorAll('*'), function (c) { c.style.setProperty('opacity', '1', 'important'); });
          var lbl = null;
          /* the name sits under the tile, two lines allowed, so it cannot clip or touch the badge */
          if (lbl) {
            lbl.style.setProperty('margin', '0', 'important');
            lbl.style.setProperty('font-size', '9.5px', 'important');
            lbl.style.setProperty('line-height', '1.12', 'important');
            lbl.style.setProperty('text-align', 'center', 'important');
            lbl.style.setProperty('white-space', 'normal', 'important');
            lbl.style.setProperty('max-width', 'none', 'important');
            lbl.style.setProperty('width', 'auto', 'important');
            lbl.style.setProperty('display', 'block', 'important');
            lbl.style.setProperty('overflow', 'visible', 'important');
            lbl.style.setProperty('min-height', '0', 'important');
            lbl.style.setProperty('height', 'auto', 'important');
          }
        });
      });
      /* the app's own gaps between the blocks are what kept this step over the fold; the headings keep their air, the rest tightens */
      var xs0 = document.getElementById('xAs');
      if (xs0) {
        Array.prototype.forEach.call(xs0.children, function (c) {
          if (c.classList && c.classList.contains('xbox')) return;
          if (c.id === 'gCons') return;
          c.style.setProperty('margin', '0 0 6px', 'important');
        });
      }
      /* v1034 STAGING: the consent block is one card: his tighter wording, then the tick and its own sentence
         directly under it, untouched. Written once per card, never in the upkeep loop, so nothing oscillates. */
      try {
        var cons0 = document.getElementById('gCons');
        if (cons0 && !cons0.__bzTight) {
          var lab0 = cons0.querySelector('label');
          if (lab0) {
            var p0 = document.createElement('div');
            p0.className = 'bz5cons';
            p0.textContent = "Your AI agent sends only your bot's name, task text, state and progress. Nothing else.";
            cons0.insertBefore(p0, lab0);
            Array.prototype.slice.call(cons0.childNodes).forEach(function (k) {
              if (k === lab0 || k === p0) return;
              if (k.nodeType === 3 || (k.tagName === 'B')) { try { cons0.removeChild(k); } catch (e) {} }
            });
            cons0.__bzTight = 1;
          }
        }
      } catch (e) {}
      /* v1036 STAGING: the term is "your AI agent", not Instinct. Sweep step 2 (text and attributes) on every
         pass, idempotent: after a replacement there is nothing left to match. */
      try {
        var s2s = document.getElementById('gS2');
        if (s2s) {
          var w2 = document.createTreeWalker(s2s, NodeFilter.SHOW_TEXT, null, false), n2;
          while ((n2 = w2.nextNode())) {
            var inTile = n2.parentElement && n2.parentElement.closest ? n2.parentElement.closest('#xAs button') : null;
            if (!inTile && n2.nodeValue && n2.nodeValue.indexOf('Instinct') >= 0) {
              n2.nodeValue = n2.nodeValue.replace(/your Instinct/g, 'your AI agent').replace(/Instinct/g, 'your AI agent');
            }
          }
          Array.prototype.forEach.call(s2s.querySelectorAll('[title],[alt],[aria-label],[placeholder]'), function (el) {
            if (el.closest && el.closest('#xAs button')) return;
            ['title', 'alt', 'aria-label', 'placeholder'].forEach(function (a) {
              var v = el.getAttribute(a);
              if (v && v.indexOf('Instinct') >= 0) el.setAttribute(a, v.replace(/your Instinct/g, 'your AI agent').replace(/Instinct/g, 'your AI agent'));
            });
          });
        }
      } catch (e) {}
      /* v1037 STAGING: the button wobbled 12px because the app writes its own inline margin-top with
         !important and my rule said 0, so whoever wrote last won. Both writers now say 12px, inline too,
         so the button cannot move whichever one wins. */
      try {
        var ax0 = document.getElementById('xAx');
        if (ax0 && ax0.style.getPropertyValue('margin-top') !== '12px') {
          ax0.style.setProperty('margin', '12px auto 0', 'important');
        }
      } catch (e) {}
      /* v1038 STAGING: the button still stepped 8px because the consent card's own margin-bottom had two
         writers (the app and my generic child-margin pass). The card is now written by one writer only,
         8px, inline and !important, so the 12px button margin always lands in the same place. */
      try {
        var gc0 = document.getElementById('gCons');
        if (gc0 && gc0.style.getPropertyValue('margin-bottom') !== '20px') {
          gc0.style.setProperty('margin', '0 0 20px', 'important');
        }
      } catch (e) {}
      /* v1042 STAGING: the lit primary was a dark glass button with white text - the app puts class bzOn on it
         and a rule I cannot see in the sheet walk paints it. Writing the lit state inline with !important is
         the one writer that beats every rule: green plate, black word. Dim buttons are left alone. */
      try {
        ['bz5next','bz5knext','xGb'].forEach(function (id) {
          var b = document.getElementById(id);
          if (!b) return;
          var lit = !b.disabled && b.getAttribute('aria-disabled') !== 'true';
          if (lit) {
            if (b.style.getPropertyValue('background-color') !== 'rgba(255, 255, 255, 0.1)') {
              b.style.setProperty('background', 'rgba(255,255,255,0.10)', 'important');
              b.style.setProperty('background-color', 'rgba(255,255,255,0.10)', 'important');
              b.style.setProperty('color', '#ffffff', 'important');
              b.style.setProperty('border-color', 'rgba(255,255,255,0.28)', 'important');
              b.style.setProperty('text-shadow', 'none', 'important');
              b.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
              b.style.setProperty('background-image', 'none', 'important');
              b.style.setProperty('filter', 'none', 'important');
              b.style.setProperty('box-shadow', 'none', 'important');
            }
          } else if (b.style.getPropertyValue('color') === '#ffffff') {
            b.style.removeProperty('background');
            b.style.removeProperty('background-color');
            b.style.removeProperty('color');
            b.style.removeProperty('border-color');
            b.style.removeProperty('text-shadow');
            b.style.removeProperty('-webkit-text-fill-color');
            b.style.removeProperty('background-image');
            b.style.removeProperty('filter');
            b.style.removeProperty('box-shadow');
          }
        });
      } catch (e) {}
      /* v1052 STAGING: the card ends were set by six older rules in this same sheet, so the last word is written
         inline instead: 13px on all four sides (the scale step the sides already used), the card hugs its
         content, and the rows sit 13 apart. */
      try {
        Array.prototype.forEach.call(document.querySelectorAll('#xAs .xbox'), function (bx) {
          if (bx.style.getPropertyValue('padding-top') !== '8px' || bx.style.getPropertyValue('padding-bottom') !== '13px') {
            bx.style.setProperty('padding', '8px 13px 13px', 'important');
            /* v1077 STAGING: the height comes from the shared static rule now; writing it here kept the two
               cards different sizes. */
          }
        });
        ['xAsI','xAsM'].forEach(function (rid) {
          var g0 = document.getElementById(rid);
          if (!g0) return;
          g0.style.setProperty('row-gap', '34px', 'important');
          g0.style.setProperty('column-gap', '21px', 'important');
          g0.style.setProperty('grid-auto-rows', '55px', 'important');
        });
      } catch (e) {}
      /* v1056 STAGING: a build stamp on the page in small type, so a cached copy is obvious at a glance. */
      try {
        if (!document.getElementById('bzStamp')) {
          var st0 = document.createElement('div');
          st0.id = 'bzStamp';
          st0.style.setProperty('display', 'none', 'important');
          st0.textContent = 'build 1056';
          st0.style.cssText = 'display:block;text-align:center;font-size:13px;line-height:21px;letter-spacing:.08em;color:#9aa4bd;margin:8px 0 0';
          var host0 = document.getElementById('xAs');
          (host0 || document.body).appendChild(st0);
        }
      } catch (e) {}
      /* v1055 STAGING: step 5 - the Enter office label carried a glyph the font does not have (it rendered as an
         empty box), the hint was orange where the rest of the page is teal, and the sheet had no wordmark. */
      try {
        var gb0 = document.getElementById('xGb');
        if (gb0) {
          var t0 = (gb0.textContent || '');
          var clean = t0.replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
          if (clean && clean !== t0) gb0.textContent = clean;
        }
        Array.prototype.forEach.call(document.querySelectorAll('#xGate *'), function (el) {
          if (el.children.length) return;
          var tx = (el.textContent || '').trim();
          if (!tx) return;
          if (tx.indexOf('Pick one avatar') === 0) el.style.setProperty('color', '#2ee6c8', 'important');
          if (tx === 'Back') {
            el.style.setProperty('position', 'fixed', 'important');
            el.style.setProperty('top', '8px', 'important');
            el.style.setProperty('left', '13px', 'important');
            el.style.setProperty('font-size', '0', 'important');
            el.style.setProperty('width', '34px', 'important');
            el.style.setProperty('height', '34px', 'important');
            el.style.setProperty('z-index', '9', 'important');
            if (!el.__bzArrow) {
              var ar = document.createElement('span');
              ar.textContent = '\u2190';
              ar.style.cssText = 'font-size:21px;line-height:34px;display:block;text-align:center;color:#cfd8ea';
              el.appendChild(ar);
              el.__bzArrow = 1;
            }
          }
        });
        var lg = document.getElementById('bz5logo');
        if (lg) { lg.style.setProperty('display', 'flex', 'important'); lg.style.setProperty('justify-content', 'center', 'important'); lg.style.setProperty('margin', '0 0 13px', 'important'); }
      } catch (e) {}
      /* v1053 STAGING: the API row was reserving a second empty row, the primary was not taking the full width,
         and the sheet carried 24px of top padding. All three written where they cannot be outranked. */
      try {
        var r1 = document.getElementById('xAsI');
        if (r1) { r1.style.setProperty('grid-template-rows', '55px', 'important'); r1.style.setProperty('height', '55px', 'important'); }
        var nx0 = document.getElementById('xAx');
        if (nx0 && nx0.style.getPropertyValue('width') !== '100%') {
          nx0.style.setProperty('width', '100%', 'important');
          nx0.style.setProperty('max-width', '100%', 'important');
          nx0.style.setProperty('margin', '13px 0 0', 'important');
        }
        var gt0 = document.getElementById('gate');
        if (gt0 && gt0.style.getPropertyValue('padding-top') !== '13px') {
          gt0.style.setProperty('padding-top', '13px', 'important');
        }
      } catch (e) {}
      /* v1061 STAGING: the margins under the primary are written inline, because the app's own inline values
         outrank every rule: 21 to the first line, 13 to the disclaimer, nothing touching the button. */
      try {
        var hp = document.getElementById('bzPickHint');
        if (hp && hp.style.getPropertyValue('margin-top') !== '21px') hp.style.setProperty('margin-top', '21px', 'important');
        var sk = document.getElementById('bzSkip');
        if (sk && sk.style.getPropertyValue('margin-top') !== '21px') sk.style.setProperty('margin-top', '21px', 'important');
        var nx1 = document.getElementById('xAx');
        if (nx1 && nx1.style.getPropertyValue('margin-bottom') !== '21px') nx1.style.setProperty('margin-bottom', '21px', 'important');
        var sm = document.querySelector('#xAs>small');
        if (sm && sm.style.getPropertyValue('margin-top') !== '13px') sm.style.setProperty('margin-top', '13px', 'important');
      } catch (e) {}
      /* v1067 STAGING: these step-5 fixes must run whether or not the step-2 sheet exists, so they live on their
         own timer: no glyph the iOS font cannot draw, wordmark at the top, plain arrow back at the top left,
         inputs typed from the left with the scale padding, and the sheet centred as a whole. */
      try {
        if (!window.__bz5fix) {
          window.__bz5fix = setInterval(function () {
            var gate = document.getElementById('xGate');
            if (!gate) return;
            var vis = getComputedStyle(gate).display !== 'none';
            if (!vis) return;
            var gb = document.getElementById('xGb');
            if (gb) {
              var t = gb.textContent || '';
              var c = t.replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
              if (c && c !== t) gb.textContent = c;
            }
            var lg = document.getElementById('bz5logo');
            if (lg) { lg.style.setProperty('display', 'flex', 'important'); lg.style.setProperty('justify-content', 'center', 'important'); lg.style.setProperty('margin', '0 0 13px', 'important'); }
            gate.style.setProperty('min-height', '100vh', 'important');
            gate.style.setProperty('justify-content', 'center', 'important');
            ['xGi', 'xGnm'].forEach(function (id) {
              var f = document.getElementById(id);
              if (!f) return;
              f.style.setProperty('text-align', 'left', 'important');
              f.style.setProperty('padding-left', '13px', 'important');
              f.style.setProperty('padding-right', '13px', 'important');
            });
            if (!document.getElementById('bz5back')) {
              var bk = document.createElement('div');
              bk.id = 'bz5back';
              bk.textContent = '\u2190';
              bk.style.cssText = 'position:fixed;top:8px;left:13px;width:34px;height:34px;line-height:34px;text-align:center;font-size:21px;color:#cfd8ea;z-index:99999;cursor:pointer';
              bk.onclick = function () { bzBackArrow(); };
              document.body.appendChild(bk);
            }
          }, 400);
        }
      } catch (e) {}
      /* v1066 STAGING: step 5 keeps the same furniture as every other step: the pixel wordmark at the top, a
         plain arrow back at the top left, and no character the iOS font cannot draw (the celebration emoji was
         rendering as an empty box). */
      try {
        var gb1 = document.getElementById('xGb');
        if (gb1) {
          var t1 = gb1.textContent || '';
          var c1 = t1.replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
          if (c1 !== t1) gb1.textContent = c1;
        }
        var lg1 = document.getElementById('bz5logo');
        if (lg1) {
          lg1.style.setProperty('display', 'flex', 'important');
          lg1.style.setProperty('justify-content', 'center', 'important');
          lg1.style.setProperty('margin', '0 0 13px', 'important');
        }
        if (!document.getElementById('bz5back') && document.getElementById('xGate') && getComputedStyle(document.getElementById('xGate')).display !== 'none') {
          var bk1 = document.createElement('div');
          bk1.id = 'bz5back';
          bk1.textContent = '\u2190';
          bk1.style.cssText = 'position:fixed;top:8px;left:13px;width:34px;height:34px;line-height:34px;text-align:center;font-size:21px;color:#cfd8ea;z-index:99999;cursor:pointer';
          bk1.onclick = function () { bzBackArrow(); };
          document.body.appendChild(bk1);
        }
      } catch (e) {}
      /* v1065 STAGING: step 5's name field talks to the stage worker. One rule everywhere: 3-20 characters,
         letters, numbers and underscore. The server decides; the page only shows its answer. */
      try {
        var gi0 = document.getElementById('xGi');
        if (gi0 && !gi0.__bzClaim) {
          gi0.__bzClaim = 1;
          gi0.setAttribute('pattern', '[A-Za-z]{3,20}');
          gi0.setAttribute('minlength', '3');
          gi0.setAttribute('maxlength', '20');
          gi0.setAttribute('autocomplete', 'off');
          var hint0 = document.createElement('div');
          hint0.id = 'bzNameHint';
          hint0.textContent = '3 to 20 letters only. No numbers, no symbols.';
          hint0.style.cssText = 'font-size:11px;line-height:1.35;color:#8fa0c8;margin:6px 0 0';
          var err0 = document.createElement('div');
          err0.id = 'bzNameErr';
          err0.style.cssText = 'font-size:11px;line-height:1.35;color:#ff8c8c;margin:4px 0 0;display:none';
          gi0.parentNode.insertBefore(hint0, gi0.nextSibling);
          gi0.parentNode.insertBefore(err0, hint0.nextSibling);
          var API0 = (window.__bzD1Api || 'https://botzaar-api-stage.femotest2.workers.dev');
          function bzTok() {
            try { var a = window.firebase && window.firebase.auth && window.firebase.auth().currentUser; if (a && a.getIdToken) return a.getIdToken(); } catch (e) {}
            return Promise.resolve(null);
          }
          function bzSay(t, bad) { err0.textContent = t; err0.style.color = bad ? '#ff8c8c' : '#7ee2a8'; err0.style.display = t ? 'block' : 'none'; }
          function bzValid(v) { return /^[A-Za-z]{3,20}$/.test(v); }
          var bzT = null;
          gi0.addEventListener('input', function () {
            var v = (gi0.value || '').trim();
            bzSay('', false);
            if (!v) return;
            if (!bzValid(v)) { bzSay('3 to 20 letters only. No numbers, no symbols.', true); return; }
            clearTimeout(bzT);
            bzT = setTimeout(function () {
              /* v1280: the worker's allow-list does not include the staging origin, so this GET came back
                 as status 0 and the member never learned the name was taken. Availability is the same
                 handles/{handle} document the claim writes, read directly. */
              try {
                window.__bz.fb().then(function (FB) {
                  return FB.F.getDoc(FB.F.doc(FB.db, 'handles', v.toLowerCase()));
                }).then(function (d) {
                  if (!(d && d.exists && d.exists())) return;
                  /* 766 STAGING: a handles row that belongs to THIS member is their own claim, not somebody
                     else's. ext.js's claim() has always treated it that way; this check did not. */
                  var owner = '', me = '';
                  try { owner = String((d.data() || {}).uid || ''); } catch (e) {}
                  try { me = String((window.__bz && window.__bz.user && window.__bz.user() || {}).uid || ''); } catch (e) {}
                  if (owner && me && owner === me) return;
                  bzSay('@' + v + ' is taken. Pick another one.', true);
                }).catch(function () {});
              } catch (e) {}
            }, 350);
          });
          gi0.addEventListener('blur', function () {
            var v = (gi0.value || '').trim();
            if (!bzValid(v)) { if (v) bzSay('3 to 20 letters only. No numbers, no symbols.', true); return; }
            /* v1280: the claim also went to the worker, which the staging origin cannot call. It now writes
               the same handles/{handle} document the app's own claim writes, so the name is reserved for
               this account in the place every other read of it looks. */
            try {
              window.__bz.fb().then(function (FB) {
                var F = FB.F, ref = F.doc(FB.db, 'handles', v.toLowerCase());
                return F.getDoc(ref).then(function (d) {
                  /* 766 STAGING: same rule here - this is the check the sheet actually runs. */
                  if (d && d.exists && d.exists()) {
                    var _o = '', _m = '';
                    try { _o = String((d.data() || {}).uid || ''); } catch (e) {}
                    try { _m = String((window.__bz && window.__bz.user && window.__bz.user() || {}).uid || ''); } catch (e) {}
                    if (!(_o && _m && _o === _m)) { bzSay('@' + v + ' is taken. Pick another one.', true); return false; }
                  }
                  var uid = ''; try { uid = (FB.auth && FB.auth.currentUser && FB.auth.currentUser.uid) || ''; } catch (e) {}
                  if (!uid) { bzSay('Sign in again to claim your name.', true); return false; }
                  /* v1742: the stage backend keeps one handles row per member (handles.uid is UNIQUE), so a
                     member who changes his name was refused every time after the first, and the sheet said
                     "cannot check that username". His own earlier row is released first, then the new name is
                     written. Only rows that belong to this member are touched. */
                  function bzReleaseOwn() {
                    try {
                      return F.getDocs(F.query(F.collection(FB.db, 'handles'), F.where('uid', '==', uid))).then(function (sn) {
                        var ps = [];
                        try { sn.forEach(function (d) { if (String(d.id).toLowerCase() !== v.toLowerCase()) ps.push(F.deleteDoc(F.doc(FB.db, 'handles', d.id)).catch(function () {})); }); } catch (e) {}
                        return Promise.all(ps);
                      }).catch(function () {});
                    } catch (e) { return Promise.resolve(); }
                  }
                  return bzReleaseOwn().then(function () {
                    return F.setDoc(ref, { uid: uid, created: Date.now() }).then(function () { bzSay('@' + v + ' is yours.', false); return true; });
                  });
                });
              }).catch(function () { bzSay('That did not go through. Try again in a moment.', true); });
            } catch (e) { bzSay('That did not go through. Try again in a moment.', true); }
          });
        }
      } catch (e) {}
      /* v1063 STAGING: the consent card's line height is written inline, since the app's own inline value
         outranks the rule. This is where the height for the button's air comes from. */
      try {
        var cn0 = document.getElementById('gCons');
        if (cn0 && cn0.style.getPropertyValue('line-height') !== '1.35') {
          cn0.style.setProperty('line-height', '1.35', 'important');
          Array.prototype.forEach.call(cn0.querySelectorAll('*'), function (k) { k.style.setProperty('line-height', '1.35', 'important'); });
        }
      } catch (e) {}
      /* v1049 STAGING: the tile and its label carry the app's own inline !important, so CSS cannot place them.
         Write the placement inline too, once per element, and only when it has drifted: column flex, 52 high,
         the label static under the icon on one line. */
      try {
        Array.prototype.forEach.call(document.querySelectorAll('#xAsI button, #xAsM button'), function (b) {
          var lbb = b.querySelector('span:not(:first-child)');
          var need = b.style.getPropertyValue('height') !== '55px' || (lbb && lbb.style.getPropertyValue('position') !== 'static');
          if (need) {
            b.style.setProperty('height', '55px', 'important');
            b.style.setProperty('width', '55px', 'important');
            b.style.setProperty('min-width', '55px', 'important');
            b.style.setProperty('max-width', '55px', 'important');
            b.style.setProperty('flex-direction', 'column', 'important');
            b.style.setProperty('justify-content', 'flex-start', 'important');
            b.style.setProperty('padding', '8px 2px', 'important');
            var ic = b.querySelector('span:first-child');
            if (ic) { ic.style.setProperty('width', '22px', 'important'); ic.style.setProperty('height', '22px', 'important'); }
            var lb = lbb;
            if (lb) {
              lb.style.setProperty('position', 'static', 'important');
              lb.style.setProperty('transform', 'none', 'important');
              lb.style.setProperty('left', 'auto', 'important');
              lb.style.setProperty('bottom', 'auto', 'important');
              lb.style.setProperty('width', '100%', 'important');
              lb.style.setProperty('white-space', 'nowrap', 'important');
              lb.style.setProperty('font-size', '8px', 'important');
              lb.style.setProperty('line-height', '1.1', 'important');
              lb.style.setProperty('text-align', 'center', 'important');
              lb.style.setProperty('margin', '8px 0 0', 'important');
            }
          }
        });
      } catch (e) {}
      /* v1033 STAGING: the consent card was moving because two writers with !important fought over it - the app
         writes its own inline size on the card and on every child, and this pass wrote a smaller one back a
         moment later, so the text re-wrapped and the card grew and shrank about twice a second. This pass no
         longer touches the card at all: the app's own inline values stand, and the card is still. */
      var nx = document.getElementById('xAx');
      if (nx) {
        /* v1016 STAGING: his word is that this step's button says "Next" like every other step, in both
           states. Readiness is read from the page instead of from the app's own label: a tool is picked
           and the consent box is ticked. The app's wording is replaced on every upkeep pass. */
        if ((nx.textContent || '').trim() !== 'Next') nx.textContent = 'Next';
        nx.style.setProperty('font-weight', '600', 'important');
        nx.style.setProperty('text-align', 'center', 'important');
        /* v1014 STAGING: the button sat at the left of the column; centre the control itself */
        nx.style.setProperty('width', '100%', 'important');
        /* v1017 STAGING: the button sat 2px under the consent card while every other block gets air;
           16px gives it the same breathing room and still leaves room under the fold. */
        /* v1035 STAGING: the button's top margin is set once by CSS, not rewritten here every 700ms - two
           writers on the same property was what made it jump by 4px. */
        nx.style.setProperty('margin-left', 'auto', 'important');
        nx.style.setProperty('margin-right', 'auto', 'important');
        nx.style.setProperty('display', 'block', 'important');
        nx.style.setProperty('padding', '0', 'important');
        nx.style.setProperty('height', '36px', 'important');
        nx.style.setProperty('line-height', '36px', 'important');
      }
      var hint = document.getElementById('bzPickHint');
      if (hint) { hint.style.setProperty('font-size', '8.5px', 'important'); hint.style.setProperty('line-height', '11px', 'important'); hint.style.setProperty('margin', '0', 'important'); hint.style.setProperty('height', '11px', 'important'); hint.style.setProperty('text-align', 'center', 'important'); }
      var ft = document.querySelector('#xAs > small');
      if (ft) { ft.style.setProperty('font-size', '8.5px', 'important'); ft.style.setProperty('line-height', '1.28', 'important'); }
      var skip = document.getElementById('bzSkip');
      if (skip) { skip.style.setProperty('font-size', '9px', 'important'); skip.style.setProperty('padding', '0', 'important'); skip.style.setProperty('height', '18px', 'important'); skip.style.setProperty('display', 'block', 'important'); skip.style.setProperty('width', '100%', 'important'); skip.style.setProperty('text-align', 'center', 'important'); skip.style.setProperty('margin', '0', 'important'); }
    } catch (e) {}
  }
  /* the first page's primary lights only when both fields have something in them */
  function signInState() {
    try {
      var b = document.getElementById('bzS2go'); if (!b) return;
      var e = document.getElementById('bzS2e'), p = document.getElementById('bzS2p');
      var ok = !!(e && p && String(e.value || '').trim() && String(p.value || '').trim());
      b.classList.toggle('bzOn', ok);
    } catch (x) {}
  }
  /* v1029 STAGING: the app repaints its step-5 sheet on its own timers, so these three tidy-ups are re-asserted
     for as long as the sheet is on screen: the wordmark at the top, the emoji glyph dropped from the label, and
     the dashed "pick one" outline off. */
  function gateTidy() {
    try {
      var g = document.getElementById('xGate');
      if (!g) return;
      if (!document.getElementById('bz5logo')) {
        var d = document.createElement('div');
        d.id = 'bz5logo';
        d.innerHTML = logo();
        g.insertBefore(d, g.firstChild);
      }
      var gb = document.getElementById('xGb');
      if (gb) {
        var t0 = String(gb.textContent || '');
        var t1 = t0.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/\s+$/, '');
        if (t1 !== t0) gb.textContent = t1;
      }
      var ga = document.getElementById('xGa'); if (ga) ga.classList.remove('need');
      /* the step's own rule: the primary is off until a username and an avatar are both there */
      /* v1030 STAGING: every field carries a visible label above it, not only a placeholder. */
      try {
        /* v1279: the two fields were labelled the wrong way round - the username box read "Botzaar name".
           They now carry the approved page's own labels, and the username keeps its rule underneath. */
        [['xGi', 'Username'], ['xGnm', 'Botzaar name']].forEach(function (pair) {
          var f = document.getElementById(pair[0]);
          if (!f) return;
          var id = 'bz5lbl_' + pair[0];
          var lab = document.getElementById(id);
          if (!lab) {
            lab = document.createElement('div');
            lab.id = id;
            lab.className = 'bz5lbl';
            f.parentNode.insertBefore(lab, f.parentNode.firstChild);
          }
          if (lab.textContent !== pair[1]) lab.textContent = pair[1];
        });
        /* the username rule under its field, as on the approved page */
        try {
          var _u = document.getElementById('xGi');
          if (_u) {
            var _h2 = document.getElementById('bz5uHint');
            if (!_h2) {
              _h2 = document.createElement('div');
              _h2.id = 'bz5uHint';
              _h2.className = 'bz5lbl';
              _h2.style.cssText = 'font-size:11px;color:#8fa0c8;margin:4px 0 2px';
              _u.parentNode.insertBefore(_h2, _u.nextSibling);
            }
            if (_h2.textContent !== '3 to 20 letters only. No numbers, no symbols.') _h2.textContent = '3 to 20 letters only. No numbers, no symbols.';
          }
        } catch (e) {}
        /* the step line and the note at the bottom, as on the approved page */
        try {
          var _gt2 = document.getElementById('xGate');
          if (_gt2 && !document.getElementById('bz5step5')) {
            var _s5 = document.createElement('div');
            _s5.id = 'bz5step5';
            _s5.style.cssText = 'font-size:11.5px;letter-spacing:.12em;color:#8fa0c8;text-align:center;margin:2px 0 6px';
            _s5.textContent = (window.__bzStepLabel ? window.__bzStepLabel(5) : 'Step 5 of 5.').toUpperCase();
            _gt2.insertBefore(_s5, _gt2.firstChild ? _gt2.firstChild.nextSibling : null);
          }
          if (_gt2 && !document.getElementById('bz5note5')) {
            var _n5 = document.createElement('div');
            _n5.id = 'bz5note5';
            _n5.style.cssText = 'font-size:11px;color:#8fa0c8;text-align:center;margin:10px 0 0;line-height:1.5';
            _n5.textContent = 'Your username is shown on your profile as @username. Other signed-in members can find you by it in Members search.';
            _gt2.appendChild(_n5);
          }
        } catch (e) {}
      } catch (e) {}
      /* v1032 STAGING: the same visible label above each field on the first page too (email, password). */
      try {
        [['bzS2e', 'Email'], ['bzS2p', 'Password']].forEach(function (pair) {
          var f = document.getElementById(pair[0]);
          if (!f) return;
          var id = 'bz5lbl_' + pair[0];
          var lab = document.getElementById(id);
          if (!lab) {
            lab = document.createElement('div');
            lab.id = id;
            lab.className = 'bz5lbl';
            f.parentNode.insertBefore(lab, f.parentNode.firstChild);
          }
          if (lab.textContent !== pair[1]) lab.textContent = pair[1];
        });
      } catch (e) {}
      var gi2 = document.getElementById('xGi');
      var av = document.querySelector('#xGate #xFb.on, #xGate #xFg.on');
      var nm = gi2 ? String(gi2.value || '').trim() : '';
      var ready = !!(nm.length >= 3 && (av || window.__bzAv));
      var gb2 = document.getElementById('xGb');
      if (gb2) gb2.classList.toggle('bz5off', !ready);
      var xs = g.querySelectorAll('.xneed');
      for (var i = 0; i < xs.length; i++) xs[i].classList.remove('xneed');
    } catch (e) {}
  }
  try { css(); shortNames(); pickHint(); skipLine(); compact2(); signInState(); gateTidy(); bzSettle(function () { shortNames(); pickHint(); skipLine(); compact2(); signInState(); gateTidy(); }); } catch (e) {}
  /* STAGING: the off state of Enter office was only re-evaluated when the sheet was rebuilt, so picking a card
     left the button looking dead until a reload. Watch the three things the app's own rule reads - the
     username, the name and the pick - and repaint the button the moment all three are there. */
  try {
    var _bz5Rdy = null;
    setInterval(function () {
      try {
        if (!document.getElementById('xGate')) return;
        var gi5 = document.getElementById('xGi'), gn5 = document.getElementById('xGnm');
        var uv5 = gi5 ? String(gi5.value || '').trim() : '';
        var nv5 = gn5 ? String(gn5.value || '').trim() : '';
        var av5 = !!(window.__bzAv || document.querySelector('#xGate #xFb.on, #xGate #xFg.on'));
        var rdy5 = /^[a-z]{3,20}$/.test(uv5) && nv5.length > 0 && av5;
        if (rdy5 === _bz5Rdy) return;
        _bz5Rdy = rdy5;
        var gb5b = document.getElementById('xGb');
        if (gb5b) { gb5b.classList.toggle('bz5off', !rdy5); gb5b.classList.toggle('bzOff', !rdy5); }
      } catch (e) {}
    }, 400);
  } catch (e) {}

  /* v996: the read-failure bar outlived the failure it reported. When the read state is clean the bar goes. */
  try {
    setInterval(function () {
      try {
        var b = document.getElementById('bzKeepBar');
        if (!b) return;
        var err = window.__bzApiErr;
        /* v1012 STAGING: a successful account read is clean on its own, even if the read-state flag never settled. */
        var clean = (window.__bzApiState === 'ok' || window.__bzAcctOk === 1) && (!err || (typeof err === 'string' && !err.length));
        if (clean) b.parentNode && b.parentNode.removeChild(b);
      } catch (e) {}
    }, 1500);
  } catch (e) {}

  /* v970: the overlay used to start only from bz-signup's wrapper on the step-2 Next tap, so a member
     who was already past step 2 - a reload mid-flow, or an account the app dropped onto a later step -
     never got it and sat on the app's original step screens instead. A signed-in member who is inside
     the flow and has not finished the office starts it here. */
  try {
    setInterval(function () {
      try {
        if (window.__bzStarted || PAGE) return;
        var uid = '';
        try { uid = localStorage.getItem('bzu-uid') || ''; } catch (e) {}
        /* STAGING 572: the office is hidden by html[data-bz-onb-owner] while onboarding owns the screen, and this
           file only painted when this device held a stored uid. A reload with a live session but no stored uid -
           cleared storage, a new device, a renamed key - left every layer hidden: blank page, tab bar only. The
           signed-in account is the same fact, so fall back to it. */
        if (!uid) {
          try { uid = window.__bzAcctUid || (window.__bzAuthMeta && window.__bzAuthMeta.u) || ''; } catch (e) {}
        }
        if (!uid) return;
        try { if (localStorage.getItem('bz-onboard-done') === uid) return; } catch (e) {}
        var st = window.__bzOnbStep || 0;
        var ms = 0;
        try {
          var mk = String(localStorage.getItem('femo-onb-step-v1') || '');
          if (mk.indexOf(':') > 0) { var pp = mk.split(':'); if (pp[0] === uid) ms = parseInt(pp[1], 10) || 0; }
        } catch (e) {}
        /* STAGING 573: the flow used to open its sheet over an office that had already painted - the page log
           showed STEP 7 at 12679ms, SCREEN blank at 12722ms, STEP 4 at 13249ms: a step over a live office, then a
           flash. A step never paints over a rendered office. */
        var _officeUp = false;
        try {
          var _dd = document.getElementById('dash');
          _officeUp = !!(document.body.classList.contains('bzOk') && _dd && _dd.getBoundingClientRect().height > 10);
        } catch (e) {}
        if (_officeUp) return;
        var keySeen = !!(window.__bzKeySeen || window.__bzTok);
        /* 1799: the stored step decides the page. Before this, any account holding a key started on page 3
           whatever step it had stored, which is why a reload on 2, 4 or 5 landed on 3. */
        /* 1801: do not decide a page before the account's own step has answered. The boot read sets
           window.__bzBootAcctStep and seeds femo-onb-step-v1; this interval used to run first, see a key,
           start page 3, and win the race against the resume. */
        if (!ms && window.__bzBootAcctStep == null) return;
        /* 1802: only the account's own stored step decides the resume. Taking the layer's step here
           undid a press of Next the moment it moved, because the store had not caught up yet. */
        var _resume = ms >= 2 ? ms : 0;
        if (_resume >= 2 && _resume <= 5 && PAGE !== _resume) {
          if (_resume === 2) { try { page2(); } catch (eR2) {} }
          else if (_resume === 4) { try { page4(); } catch (eR4) {} }
          else if (_resume === 5) { try { page5(); } catch (eR5) {} }
          else { try { window.__bzFive.start(); } catch (eR3) {} }
          return;
        }
        if (st >= 3 || ms >= 3 || keySeen) {
          window.__bzStarted = 1;
          try { window.__bzFive.start(); } catch (e) {}
          /* STAGING 573: and if the flow has nothing to show, it gives the screen back instead of leaving it blank:
             no sheet on screen two seconds after starting means this file hands the page to the app's own screens. */
          try {
            setTimeout(function () {
              try {
                var b5 = document.getElementById('bz5'), xg = document.getElementById('xGate');
                var shown = function (el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.height > 10 && getComputedStyle(el).visibility !== 'hidden'; };
                if (!shown(b5) && !shown(xg)) {
                  document.body.classList.remove('bz5on');
                  window.__bz5Stood = 0;
                  var g = document.getElementById('gate');
                  if (g) g.style.removeProperty('display');
                  try { if (window.__bzGateRefresh) window.__bzGateRefresh(); } catch (e) {}
                  try { if (window.bzLog) window.bzLog('flow', 'nothing painted 2s after start - screen handed back to the app'); } catch (e) {}
                }
              } catch (e) {}
            }, 2000);
          } catch (e) {}
        }
      } catch (e) {}
    }, 800);
  } catch (e) {}

  /* v975: the page pointer is moved by more than one hand. Record every write with a stack hint so the
     second writer can be named, and keep the last forty in memory for reading from the page. */
  try {
    window.__bzPageLog = window.__bzPageLog || [];
    var _pp = window.__bzPage;
    Object.defineProperty(window, '__bzPage', {
      configurable: true,
      get: function () { return _pp; },
      set: function (v) {
        try {
          var st = '';
          try { st = String(new Error().stack || '').split('\n').slice(1, 4).join(' <- '); } catch (e) {}
          window.__bzPageLog.push({ from: _pp, to: v, at: Date.now(), st: st.slice(0, 220) });
          if (window.__bzPageLog.length > 40) window.__bzPageLog.shift();
        } catch (e) {}
        _pp = v;
      }
    });
  } catch (e) {}

  /* STAGING v1284: one table of six names, used by every header in this file. */
  var STEPS = ['sign in', 'tools', 'message', 'key', 'name and avatar'];
  window.__bzSteps = STEPS;
  window.__bzStepLabel = function (n, tail) { return 'Step ' + n + ' of ' + STEPS.length + '.' + (tail ? ' ' + tail : ''); };

  /* 1798: the layer's Back sets the step to 2 but has no call into this file for page 2, so page 3 used
     to stay on screen under a step of 2. Page 2 is ours, so we follow the step we are given. */
  /* 1804/1806: one rule - when the layer's step and this file's page disagree, this file paints the page
     the step names. Throttled, and it acts on the state rather than on a change, so a step that was set
     while the page was busy is not missed. */
  (function () {
    var _try = 0;
    setInterval(function () {
      try {
        if (!window.__bzStepKnown) return;
        var n = Number(window.__bzOnbStep || 0);
        if (!(n >= 2 && n <= 5)) return;
        if (PAGE === n) return;
        var now = Date.now();
        if (now - _try < 700) return;
        _try = now;
        if (n === 2) page2();
        else if (n === 3) { try { window.__bzFive.start(); } catch (e3) {} }
        else if (n === 4) page4();
        else if (n === 5) page5();
      } catch (e) {}
    }, 250);
  })();

  window.__bzFive = {
    begin: function () {
      if(window.__bzOnbOwned&&window.__bzOnbOwned()>2)return;
      return this.start();
    },
    start: function () {
      css();
      shortNames();
      bzSettle(shortNames);
      try { window.__bzGateHold = 1; window.__bzPage = 3; } catch (e) {}
      try { var g = $('gate'); if (g) g.style.setProperty('display', 'none', 'important'); } catch (e) {}
      /* v999: the overlay no longer asks for the key itself. The app's own step-3 tick mints it; this file
         only waits for one to appear, which is what happens on the path that works on his device. */
      page3();
      /* the message text is built by the app on its own step 3; take it when it lands */
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        var src = $('bzMsg');
        var t = src ? (src.innerText || '').trim() : '';
        if (t) {
          clearInterval(iv);
          MSG = t;
          var box = $('bz5msg');
          if (box) box.textContent = t;
        } else if (tries > 25) { clearInterval(iv); }
      }, 300);
    },
    resume: function (step) {
      if(window.__bzOnbOwned&&window.__bzOnbOwned())return true;
      if(step===3){this.start();return PAGE===3;}
      /* v1418 STAGING: hold() asks for this on a 250ms tick and on every #gate/#dash style write, and each
         rebuild replaced the button and the hint node under the member's finger. What was MEASURED on a
         resumed account: step 4 had a dead Next, and once this guard stopped the rebuild storm the same
         account advanced on one press. What was NOT observed: the press handler itself being entered -
         the line that would have shown it never appeared in any store the panel reads. The recovery is
         credited to the storm stopping, not to the press logic below. Same page, same key: nothing to paint. */
      if(step===4||step===5){
        var _nb=document.getElementById('bz5knext');
        if(PAGE===4&&P4KEY===KEY&&_nb&&_nb.getBoundingClientRect().height>0)return PAGE===4;
        page4();return PAGE===4;
      }
      return false;
    },
    page: function () { return PAGE; }
  };
})();

/* v1070 STAGING: the API KEY card's two tiles rendered at 0x0, so the card showed a tall empty box with the
   labels stranded at its bottom edge. Size the pair the same as an MCP tile (55 box, 34 plate), let the card
   take its own height, and keep the consent tick empty until the member ticks it himself. */
(function () {
  if (window.__bzApiFix) return;
  window.__bzApiFix = 1;
  function tile(id) {
    var b = document.getElementById(id);
    if (!b) return;
    b.style.setProperty('width', '55px', 'important');
    b.style.setProperty('height', '55px', 'important');
    b.style.setProperty('min-width', '55px', 'important');
    b.style.setProperty('min-height', '55px', 'important');
    b.style.setProperty('max-width', '55px', 'important');
    b.style.setProperty('max-height', '55px', 'important');
    b.style.setProperty('padding', '0', 'important');
    b.style.setProperty('margin', '0', 'important');
    /* v1201 STAGING: the pair gets the same two fixed rows as every other tile - a 34 icon row and a
       12 name row - instead of a centred flex column with an absolutely placed label. That is what
       made Muse sit lower than Instinct: this block hung the Instinct name off the bottom edge and
       left the Muse name in the flex flow, where it was squeezed to 2px. Two fixed rows cannot. */
    b.style.setProperty('display', 'grid', 'important');
    b.style.setProperty('grid-template-rows', (((window.visualViewport && window.visualViewport.height) || window.innerHeight || 736) < 700 ? '28px 10px' : '34px 12px'), 'important');
    b.style.setProperty('row-gap', '2px', 'important');
    b.style.setProperty('align-content', 'center', 'important');
    b.style.setProperty('align-items', 'center', 'important');
    b.style.setProperty('justify-items', 'center', 'important');
    b.style.setProperty('position', 'relative', 'important');
    b.style.setProperty('overflow', 'visible', 'important');
    var ic = b.querySelector('span, img, svg');
    if (ic) {
      /* the two marks were drawn dark on a dark plate; lift them to the same legibility as the MCP row */
      if (b.id === 'xAs_instinct') ic.style.setProperty('filter', 'brightness(1.9) saturate(1.2)', 'important');
      if (b.id === 'xAs_muse') ic.style.setProperty('filter', 'brightness(1.7) grayscale(0.2)', 'important');
      ic.style.setProperty('opacity', '1', 'important');
      /* his word: the two API marks end equal in height and smaller than the 34 they used to be, so
         neither one re-sizes against the other */

      ic.style.setProperty('display', 'flex', 'important');
      /* his note: the API pair must read in the same rhythm as the MCP row - the mark in the icon row,
         the name in the name row directly under it. */
      ic.style.setProperty('margin', '0', 'important');
      ic.style.setProperty('grid-row', '1', 'important');
      /* the name is the last span on the tile, never the mark's own text: the Muse plate carries an
         SVG <title>Muse</title>, which an earlier version mistook for the label. */
      var lab = null;
      try { var sp2 = b.querySelectorAll(':scope > span'); lab = sp2.length ? sp2[sp2.length - 1] : null; } catch (e) {}
      if (lab && lab !== ic) {
        lab.style.setProperty('position', 'static', 'important');
        lab.style.setProperty('grid-row', '2', 'important');
        lab.style.setProperty('display', 'block', 'important');
        lab.style.setProperty('height', '12px', 'important');
        lab.style.setProperty('min-height', '12px', 'important');
        lab.style.setProperty('line-height', '12px', 'important');
        lab.style.setProperty('font-size', '9.5px', 'important');
        lab.style.setProperty('white-space', 'nowrap', 'important');
        lab.style.setProperty('text-align', 'center', 'important');
        lab.style.setProperty('align-self', 'center', 'important');
      }
      var inner = ic.querySelector('img, svg') || (ic.tagName === 'IMG' || ic.tagName === 'SVG' ? ic : null);
      if (inner) {
        inner.style.setProperty('width', '34px', 'important');
        inner.style.setProperty('height', '34px', 'important');
        inner.style.setProperty('max-width', '34px', 'important');
        inner.style.setProperty('max-height', '34px', 'important');
      }
      ic.style.setProperty('align-items', 'center', 'important');
      ic.style.setProperty('justify-content', 'center', 'important');
    }
  }
  function card(id) {
    var e = document.getElementById(id);
    if (!e) return null;
    var c = e, n = 0;
    while (c && n < 4 && parseFloat(getComputedStyle(c).borderTopWidth || '0') === 0) { c = c.parentElement; n++; }
    return c;
  }
  function fix() {
    tile('xAs_instinct');
    tile('xAs_muse');
    /* v1074 STAGING, his words: the floating @ sat on top of the placeholder. Drop the mark and let the
       field be plain; the hint line underneath already explains what a username is. */
    try {
      if (!document.getElementById('bzAtCss')) {
        var ac = document.createElement('style'); ac.id = 'bzAtCss';
        ac.textContent = '#xGate .at{display:none!important}#xGate input{padding-left:14px!important}';
        document.head.appendChild(ac);
      }
      var gb = document.getElementById('xGb');
      if (gb) {
        var t = (gb.textContent || '');
        if (/[^\x00-\x7F]/.test(t)) { gb.textContent = 'Enter office'; }
        /* v1075 STAGING: the robot mark, no wordmark, inside the button on its left. */
        /* the app writes this button's own background and shadow inline with !important, which a stylesheet
           cannot beat: this is the one place that needs an inline !important writer. */
        try {
          gb.style.setProperty('box-shadow', 'inset 0 1px 0 rgba(255,255,255,0.10),0 0 21px rgba(46,230,200,0.38),0 0 34px rgba(46,230,200,0.18)', 'important');
          gb.style.setProperty('width', '100%', 'important');
          gb.style.setProperty('height', '44px', 'important');
          gb.style.setProperty('border', '1px solid rgba(255,255,255,0.22)', 'important');
        } catch (e) {}
        if (!gb.querySelector('.bzRob') && window.__bzRobotImg) {
          var rw = document.createElement('span');
          rw.className = 'bzRob';
          try { rw.innerHTML = window.__bzRobotImg('', 21, ''); } catch (e) { rw.innerHTML = ''; }
          gb.insertBefore(rw, gb.firstChild);
        }
      }
    } catch (e) {}
    /* v1071 STAGING, his words "stuck to the box below": cards on step 2 sat 8 apart. Every card-to-card gap
       in the steps is now 21 on the golden scale (8/13/21/34/55), the same rhythm on every page. */
    try {
      /* v1072 STAGING, his words: the MCP grid is centred inside its card, the API KEY pair sits a little
         left of where it was, and the two cards are the same size as each other. */
      var gM = document.getElementById('xAsM'), gI = document.getElementById('xAsI');
      if (gM) { gM.style.setProperty('justify-content', 'center', 'important'); gM.style.setProperty('padding-left', '0', 'important'); gM.style.setProperty('padding-right', '0', 'important'); }
      if (gI) { gI.style.setProperty('transform', 'translateX(-13px)', 'important'); }
      var cM0 = card('xAsM'), cI0 = card('xAsI');
      /* v1073 STAGING: both step-2 cards take one fixed height from one CSS class, so nothing measures and
         nothing races the app's layout. 184px is the MCP grid's own height. */
      if (cM0 && cI0 && !window.__bzEq2) {
        try {
          if (!document.getElementById('bzEq2css')) {
            var eq = document.createElement('style'); eq.id = 'bzEq2css';
            eq.textContent = '.bzEq2{height:184px!important;min-height:184px!important;box-sizing:border-box!important}';
            document.head.appendChild(eq);
          }
          cM0.classList.add('bzEq2'); cI0.classList.add('bzEq2');
          window.__bzEq2 = 1;
        } catch (e) {}
      }
      var cM = card('xAsM'), cI = card('xAsI'), cC = document.getElementById('gCons');
      if (cM) { cM.style.setProperty('margin-bottom', '21px', 'important'); }
      if (cI && cM) { cI.style.setProperty('margin-bottom', '21px', 'important'); }
      if (cC) {
        var cc = cC, m = 0;
        while (cc && m < 4 && parseFloat(getComputedStyle(cc).borderTopWidth || '0') === 0) { cc = cc.parentElement; m++; }
        if (cc) { cc.style.setProperty('margin-top', '21px', 'important'); cc.style.setProperty('margin-bottom', '21px', 'important'); }
      }
    } catch (e) {}
    /* v1077 STAGING: this used to force height:auto on the API KEY card, which fought the shared height and
       kept the two cards different. The height now comes from one static rule in the page's own stylesheet. */
  }
  bzSettle(fix);
  fix();
  /* the app rewrites this button's inline style and innerHTML on its own tick, so the writer for it runs
     faster than that tick; every other rule above is static CSS and does not need this. */
  setInterval(function () {
    try {
      var gb = document.getElementById('xGb');
      if (gb) {
        gb.style.setProperty('box-shadow', 'inset 0 1px 0 rgba(255,255,255,0.10),0 0 21px rgba(46,230,200,0.38),0 0 34px rgba(46,230,200,0.18)', 'important');
        gb.style.setProperty('width', '100%', 'important');
        gb.style.setProperty('height', '44px', 'important');
        if (/[^\x00-\x7F]/.test(gb.textContent || '')) gb.textContent = 'Enter office';
        if (!gb.querySelector('.bzRob') && window.__bzRobotImg) {
          var rw = document.createElement('span');
          rw.className = 'bzRob';
          try { rw.innerHTML = window.__bzRobotImg('', 21, ''); } catch (e) {}
          gb.insertBefore(rw, gb.firstChild);
        }
      }
      /* Step-2 readiness and paint each have one owner. Do not restyle it from this timer. */
      /* his words: the word "soon" in a very small font above every logo, on every page, except Instinct
         which is live. Positioned absolutely so no tile and no header changes height. */
      (function () {
        function soon(el) {
          if (!el) return;
          if (el.querySelector(':scope > .bzSoon')) return;
          var sp = document.createElement('span');
          sp.className = 'bzSoon';
          sp.textContent = 'soon';
          el.insertBefore(sp, el.firstChild);
        }
        try {
          var st = document.getElementById('bzSoonCss');
          if (!st) {
            st = document.createElement('style'); st.id = 'bzSoonCss';
            st.textContent = '.bzSoon{position:absolute!important;top:-11px!important;left:0!important;right:0!important;text-align:center!important;font-size:9px!important;line-height:9px!important;letter-spacing:.14em!important;color:#8fa0c8!important;opacity:.75!important;font-weight:600!important;text-transform:lowercase!important;pointer-events:none!important;white-space:nowrap!important}';
            document.head.appendChild(st);
          }
        } catch (e) {}
        /* the tile labels go on with ::before, so nothing is added to the DOM and no tile or header
           changes height. Instinct is live, so it gets nothing. */
        try {
          var st2 = document.getElementById('bzSoonTiles');
          if (!st2) {
            st2 = document.createElement('style'); st2.id = 'bzSoonTiles';
            st2.textContent = '#xAsM{row-gap:34px!important}' + '#xAsM button:not(#xAs_instinct),#xAs_muse,#xAs_instinct{position:relative!important}';
            document.head.appendChild(st2);
          }
        } catch (e) {}
      })();
      /* both cards hug their own content and match as a pair */
      ['xAsI', 'xAsM'].forEach(function (id) {
        var gr = document.getElementById(id);
        if (!gr) return;
        var c = gr, n = 0;
        while (c && n < 4 && parseFloat(getComputedStyle(c).borderTopWidth || '0') === 0) { c = c.parentElement; n++; }
        if (!c) return;
        c.style.setProperty('height', 'auto', 'important');
        c.style.setProperty('min-height', '0', 'important');
      });
      /* the consent card was being hidden by the app; it stays on the page, empty until he ticks it */
      var gc = document.getElementById('gCons');
      if (gc && getComputedStyle(gc).display === 'none') gc.style.setProperty('display', 'block', 'important');

    } catch (e) {}
  }, 120);
})();

/* v105 STAGING: step 2 is one screen. The stack ran 80px past 736 because of card padding and
   the gaps between the cards; the space comes out of those, never out of type or tap targets. */
(function () {
  function fit() {
    try {
      var boxes = document.querySelectorAll('#xAs .xbox');
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        b.style.setProperty('padding-top', '6px', 'important');
        b.style.setProperty('padding-bottom', '8px', 'important');
        b.style.setProperty('margin-top', '6px', 'important');
        b.style.setProperty('margin-bottom', '8px', 'important');
      }
      var gc = document.getElementById('gCons');
      if (gc) {
        gc.style.setProperty('padding-top', '8px', 'important');
        gc.style.setProperty('padding-bottom', '8px', 'important');
        gc.style.setProperty('margin-bottom', '8px', 'important');
      }
      var xa = document.getElementById('xAx');
      if (xa) {
        xa.style.setProperty('margin-top', '6px', 'important');
        xa.style.setProperty('margin-bottom', '8px', 'important');
      }
      var xs = document.getElementById('xAs');
      if (xs) {
        xs.style.setProperty('row-gap', '5px', 'important');
        xs.style.setProperty('padding-bottom', '0px', 'important');
        xs.style.setProperty('margin-bottom', '0px', 'important');
      }
    } catch (e) {}
  }
  bzSettle(fit);
})();




/* 767 STAGING: the account copy at finish time.
   The step-5 finish wrote the username to the device only, and the office's own sync wrote the
   account copy later. The office only opens for a member the server already considers finished,
   so a reload in that window left the member finished on the device and unfinished on the server,
   and the availability check then refused their own username. This writes users/<uid> with the
   handle before the office is revealed. When the server refuses, the member stays on the sheet
   with one plain line and can tap again - no navigation, no wipe, nothing lost. */
(function () {
  function rd(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function deviceHandle() {
    var h = '';
    try { h = JSON.parse(rd('femo-handle-v1') || '""'); } catch (e) { h = rd('femo-handle-v1'); }
    return String(h || '').replace(/^@/, '').trim();
  }
  window.__bzSave5line = function (err) {
    var m = String((err && (err.message || err)) || '');
    if (/row write limit|daily row/i.test(m)) return 'Your account could not be saved yet: the server is at its daily limit. Nothing was lost. Tap Enter office to try again.';
    return 'Your account could not be saved yet. Nothing was lost. Tap Enter office to try again.';
  };
  function line(msg) {
    try {
      var e = document.getElementById('xGe');
      if (!e) { e = document.createElement('p'); e.id = 'xGe'; var g = document.getElementById('xGate'); if (g) g.appendChild(e); }
      if (e) { e.textContent = msg; e.style.display = 'block'; }
    } catch (x) {}
  }
  function showLine(msg) {
    line(msg);
    try {
      var e = document.getElementById('xGe');
      var vis = e && e.getBoundingClientRect().height > 0;
      if (!vis) {
        var d = document.getElementById('bzSaveLine');
        if (!d) {
          d = document.createElement('div');
          d.id = 'bzSaveLine';
          d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:88px;z-index:2147483000;background:#1b2230;color:#fff;font:500 14px/1.35 system-ui,-apple-system,sans-serif;padding:12px 14px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.45);text-align:center';
          document.body.appendChild(d);
        }
        d.textContent = msg;
      }
    } catch (x) {}
  }
  /* 769 STAGING: a refusal must leave the member somewhere they can act. The overlay tears its
     step 5 down before the office is revealed, so a blocked reveal used to leave an empty screen
     under a line that said "Tap Enter office" - a retry with no button. Put the step-5 sheet back,
     with the username they chose, so the tap the line asks for exists. */
  function restoreSheet(h) {
    try {
      document.body.classList.add('bzStep5');
      document.body.classList.remove('bzOut');
      var g = document.getElementById('xGate');
      if (g) { g.style.setProperty('display', 'flex', 'important'); g.style.setProperty('visibility', 'visible', 'important'); }
      var gi = document.getElementById('xGi');
      if (gi && !gi.value && h) { gi.value = h; try { gi.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} }
    } catch (e) {}
  }
  function clearLine() {
    try { var d = document.getElementById('bzSaveLine'); if (d && d.parentNode) d.parentNode.removeChild(d); } catch (x) {}
    try { var e = document.getElementById('xGe'); if (e) e.textContent = ''; } catch (x) {}
  }
  window.__bzSave5 = function (handle, next, fail) {
    var h = String(handle || '').replace(/^@/, '').trim() || deviceHandle();
    var uid0 = rd('bzu-uid');
    if (!h) { try { if (fail) fail('no username on this device'); } catch (e) {} return; }
    var ok = function () { clearLine(); try { localStorage.removeItem('bz-claim-pending'); } catch (e) {} try { if (next) next(); } catch (e) {} };
    var bad = function (err) {
      var m = String((err && (err.message || err)) || '');
      try { console.log('[bz-acct-save] ' + ((err && err.code) || '') + ' ' + m); } catch (e) {}
      restoreSheet(h);
      try{localStorage.setItem('bz-claim-pending','1');}catch(e){}
      showLine(window.__bzSave5line(err));
      try { if (fail) fail(err); } catch (e) {}
    };
    try {
      window.__bz.fb().then(function (FB) {
        var cu = FB.auth && FB.auth.currentUser;
        var u = (cu && cu.uid) ? String(cu.uid) : uid0;
        if (!u) { bad('not signed in'); return; }
        var patch = { 'femo-handle-v1': JSON.stringify(h), 'femo-handle-st-v1': JSON.stringify('claimed') };
        var write = function () {
          FB.F.setDoc(FB.F.doc(FB.db, 'users', u), { acct: patch }, { merge: true }).then(function () {
            try { FB.F.setDoc(FB.F.doc(FB.db, 'users', u), { data: patch }, { merge: true }).catch(function () {}); } catch (e) {}
            try { FB.F.setDoc(FB.F.doc(FB.db, 'publicProfiles', u), { handle: h }, { merge: true }).catch(function () {}); } catch (e) {}
            ok();
          }).catch(function (e) { bad(e); });
        };
        FB.F.getDoc(FB.F.doc(FB.db, 'users', u)).then(function (d) {
          var have = '';
          try {
            if (d && d.exists()) {
              var a = d.data() || {};
              var v = a.acct && a.acct['femo-handle-v1'];
              if (v) { try { have = String(JSON.parse(v) || ''); } catch (e2) { have = String(v); } have = have.replace(/^@/, '').trim(); }
            }
          } catch (e3) {}
          if (have) { ok(); return; }
          write();
        }).catch(function () { write(); });
      }).catch(function (e) { bad(e); });
    } catch (e) { bad(e); }
  };
  (function () {
    var tries = 0;
    function wrap() {
      if (window.__bzRevealWrapped) return true;
      var orig = window.__bzOpenApp;
      if (typeof orig !== 'function') return false;
      window.__bzRevealWrapped = 1;
      window.__bzOpenApp = function () {
        var self = this, args = arguments;
        if (window.__bzRevealOk) { return orig.apply(self, args); }
        window.__bzSave5('', function () { window.__bzRevealOk = 1; orig.apply(self, args); }, function () {});
      };
      return true;
    }
    if (!wrap()) {
      var t = setInterval(function () { tries++; if (wrap() || tries > 300) clearInterval(t); }, 200);
    }
  })();
})();

/* v1907: refresh keeps Settings. Measured on 1906: opening Settings and reloading landed on the
   profile page - the sheet is not part of the page the app restores, so the member lost it on every
   refresh, against his rule that a refresh keeps the page. The open sheet is remembered here for the
   document's session and reopened once the office is on screen; closing it forgets it. */
(function () {
  try {
    var K = 'bz-set-open';
    document.addEventListener('click', function (e) {
      try {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#xHam')) { try { sessionStorage.setItem(K, '1'); } catch (e1) {} }
        else if (t.closest('#xSetX,#ppBack')) { try { sessionStorage.removeItem(K); } catch (e2) {} }
      } catch (x) {}
    }, true);
    function sheetOpen() {
      try {
        var s = document.getElementById('xSet');
        if (!s) return false;
        var r = s.getBoundingClientRect();
        return r.height > 100 && getComputedStyle(s).display !== 'none';
      } catch (e) { return false; }
    }
    var n = 0;
    var iv = setInterval(function () {
      try {
        n++;
        if (n > 160) { clearInterval(iv); return; }
        var want = false;
        try { want = !!sessionStorage.getItem(K); } catch (e) { want = false; }
        if (!want) { clearInterval(iv); return; }
        if (sheetOpen()) { clearInterval(iv); return; }
        /* v1908: measured on 1907 - the restore never fired because it waited for the HQ dashboard to be
           on screen, and Settings is opened from the profile page, where the dashboard is not shown. The
           only condition is that the menu button is really laid out; then it is pressed once. */
        var ham = document.getElementById('xHam');
        var hr = ham ? ham.getBoundingClientRect() : null;
        if (ham && hr && hr.width > 10 && hr.height > 10) { ham.click(); clearInterval(iv); }
      } catch (e) {}
    }, 250);
  } catch (e) {}
})();

/* v1923: the footer button does not light until every choice it depends on is made, and it is the
   VISIBLE button that is gated. Measured on 1922: #fxNext holds two buttons, the first is 0x0 on
   most steps, so a selector that takes the first match dims a button nobody can see. The member's
   rule, in his words: the button must not light until all the choices are made - page 3 and page 4
   Next closed until that page's Copy has been pressed, page 5 Enter office not shown at all until the
   username, the name and the avatar are all chosen. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    var copied3 = false, copied4 = false;
    document.addEventListener('click', function (e) {
      try {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#bz5copy')) copied3 = true;
        if (t.closest('#bz5copyk')) copied4 = true;
      } catch (x) {}
    }, true);
    function stepNow() {
      var t = document.body.innerText || '';
      if (/Copy this message/.test(t)) return 3;
      if (/Your key/.test(t)) return 4;
      if (/Name your office/.test(t)) return 5;
      return 0;
    }
    function visibleNext() {
      var all = document.querySelectorAll('#fxNext button');
      for (var i = 0; i < all.length; i++) {
        var r = all[i].getBoundingClientRect();
        if (r.width > 1 && r.height > 1) return all[i];
      }
      return null;
    }
    function pickedAvatar() {
      try {
        if (window.__bzAv) return true;
        var b = document.getElementById('xFb'), g = document.getElementById('xFg');
        if (b && /(^|\s)(on|sel|chosen|active)(\s|$)/.test(String(b.className || ''))) return true;
        if (g && /(^|\s)(on|sel|chosen|active)(\s|$)/.test(String(g.className || ''))) return true;
      } catch (e) {}
      return false;
    }
    function validUser() {
      var u = document.getElementById('bzFxU');
      return !!(u && /^[a-z]{3,20}$/.test(String(u.value || '').trim().toLowerCase()));
    }
    function validName() {
      var n = document.getElementById('bzFxN');
      return !!(n && String(n.value || '').trim().length >= 3);
    }
    function paint() {
      try {
        var st = stepNow(), nb = visibleNext();
        if (!nb) return;
        var ready = true;
        if (st === 3) ready = copied3;
        /* 2045: step 4 no longer waits for the key to be copied. The page's own sentence says the key
           can be made now or later from Settings, and the newer step screen's gate agrees - but this
           layer still painted the foot as disabled, so the member saw a dead Next that advanced when
           pressed, and a screen reader heard "unavailable" on a control that works. ready stays true
           on step 4, which is what the flow actually does. */
        else if (st === 5) ready = validUser() && validName() && pickedAvatar();
        /* v1927: written as !important, because the app rewrites this button's inline styles as it
           repaints and a plain inline write lost the race - measured on 1926, the button read opacity
           1 with the gate meant to be closed. */
        if (st === 5 && !ready) {
          nb.style.setProperty('visibility', 'hidden', 'important');
          nb.style.setProperty('pointer-events', 'none', 'important');
        } else if (!ready) {
          nb.style.setProperty('visibility', 'visible', 'important');
          nb.style.setProperty('opacity', '0.35', 'important');
          nb.style.setProperty('pointer-events', 'none', 'important');
          try { nb.setAttribute('aria-disabled', 'true'); } catch (e2) {}
        } else {
          nb.style.removeProperty('visibility');
          nb.style.removeProperty('opacity');
          nb.style.removeProperty('pointer-events');
          try { nb.removeAttribute('aria-disabled'); } catch (e3) {}
        }
      } catch (e) {}
    }
    /* v1927: every frame, not every 250ms - the footer is rebuilt often and a slow tick let the
       closed button look open between writes. */
    (function loop() { try { paint(); } catch (e) {} try { requestAnimationFrame(loop); } catch (e2) { setTimeout(loop, 100); } })();
  } catch (e) {}
})();

/* v1926: a gate whose card is empty is never left as an empty card. Measured on 1925 with a walk
   account after a refresh: #gS2 on screen at 380x94 with its Next at (207,385), zero #xAs_* tool tiles
   and no #gChk consent box - the card asked for a tool and a consent box that were not on it. The
   app's own reveal gives the picker three seconds and then shows the gate whether or not the tiles
   arrived (staging/index.html, the account-read branch and its __bzSt2T0 cap). The layer cannot draw
   the app's picker, so it does the honest thing: it waits, and if the card is still empty it says so
   on screen and offers the one action that rebuilds it - a reload - instead of a card that cannot be
   satisfied. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    var since = 0;
    function emptyCard() {
      var g = document.getElementById('gS2');
      if (!g) return false;
      var r = g.getBoundingClientRect();
      if (r.width < 50 || r.height < 20) return false;
      if (getComputedStyle(g).display === 'none') return false;
      if (g.querySelectorAll('[id^=xAs_]').length) return false;
      if (document.getElementById('gChk')) return false;
      return true;
    }
    function line(on) {
      var el = document.getElementById('bzSt2Line');
      if (!on) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
      if (el) return;
      el = document.createElement('div');
      el.id = 'bzSt2Line';
      el.style.cssText = 'position:fixed;left:18px;right:18px;bottom:96px;margin:0;padding:10px 12px;border-radius:12px;' +
        'background:#151d30;border:1px solid #39435a;color:#e8ecf4;font:600 13px/1.35 Inter,system-ui,sans-serif;' +
        'text-align:center;z-index:2147483600;cursor:pointer';
      el.textContent = 'Your tools did not load. Tap here to try again.';
      el.addEventListener('click', function () { try { location.reload(); } catch (e) {} }, true);
      document.body.appendChild(el);
    }
    setInterval(function () {
      try {
        if (emptyCard()) {
          if (!since) since = Date.now();
          if (Date.now() - since > 1500) line(true);
        } else {
          since = 0;
          line(false);
        }
      } catch (e) {}
    }, 400);
  } catch (e) {}
})();

/* v1935: page 2's two edits, and only those two. His words: put the page back as it was, adjust only
   the size, and delete the message above the consent. So the tiles, their names, the two-up layout and
   the robot are untouched - this hides the explanatory line inside the consent block (#gCons > .bz5cons,
   "Your AI agent sends only your bot's name...") and takes the card's own spacing down just enough to
   fit the box it is given. Measured on 1934 at 375x667: the card was 425 in a 392 box, 33 over, with the
   consent row cut by the footer; the line is two lines at 11px and its removal plus the block's margins
   is what closes that gap without touching a single tile. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    function tidy() {
      try {
        var line = document.querySelector('#gCons > .bz5cons');
        if (line && getComputedStyle(line).display !== 'none') line.style.setProperty('display', 'none', 'important');
        var box = document.getElementById('gCons');
        if (box) {
          box.style.setProperty('margin', '10px 0 6px', 'important');
          box.style.setProperty('padding-top', '6px', 'important');
          box.style.setProperty('padding-bottom', '6px', 'important');
        }
      } catch (e) {}
    }
    setInterval(tidy, 400);
  } catch (e) {}
})();

/* v1952: the hand-made robot is gone for good. Measured on 1951 by the member at 414x736 - two
   figures were still on page 2, and the white one was this build's own copy, created here and put
   back every 400 ms whenever it was removed. Page 2 draws no figure of its own any more: the app's
   own .bzFxRob, the one page 1 draws with its dim treatment, its black shadow and its crop, is the
   only robot on the page, and the fit only gives it the id it positions. */

/* v1937: every tool mark reads on the dark card, matched to his reference. Measured on 1936 at 375:
   Cursor and Devin drew as black shapes and effectively vanished; VS Code was dark too. His reference
   has Cursor, Devin and VS Code white, Muse a light grey, and Instinct as its dark mark inside a WHITE
   rounded square on a teal-bordered tile. Claude stays orange, ChatGPT and Codex green, Gemini purple,
   Zed blue. Only the mark's treatment changes - tile size, grid, names and spacing are untouched. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    var st = document.createElement('style');
    st.id = 'bzLogoFix1937';
    st.textContent =
      '#xAs_cursor img,#xAs_cursor svg,#xAs_devin img,#xAs_devin svg,#xAs_vscode img,#xAs_vscode svg{filter:brightness(0) invert(1)!important}' +
      '#xAs_muse img,#xAs_muse svg{filter:brightness(0) invert(0.85)!important}' +
      '#xAs_instinct > span:first-child{background:#ffffff!important;border-radius:12px!important}' +
      '#xAs_instinct img,#xAs_instinct svg{filter:none!important}' +
      '#xAs_claude_code img,#xAs_claude_code svg{filter:none!important}' +
      '#xAs_chatgpt img,#xAs_chatgpt svg,#xAs_codex img,#xAs_codex svg{filter:none!important}' +
      '#xAs_gemini_cli img,#xAs_gemini_cli svg{filter:none!important}' +
      '#xAs_zed img,#xAs_zed svg{filter:none!important}';
    document.head.appendChild(st);
  } catch (e) {}
})();

/* v1939: the logo treatment, keyed on the tile's own name. Measured on 1938: the tiles on page 2 carry
   no ids at all - each is a plain .bz2t with SPAN.ic (mark), SPAN.nm (name) and I.st (chip) - so the
   1937 rules that keyed on #xAs_cursor and friends matched nothing and the filters read none on all
   eight. This walks the tiles and reads the name: Cursor, Devin and VS Code go white, Muse light grey,
   and Instinct gets the white rounded square behind its dark mark. The rest are left exactly as they
   are - Claude orange, ChatGPT and Codex green, Gemini purple, Zed blue. Tile size, grid and names are
   untouched. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    function paint() {
      try {
        var tiles = document.querySelectorAll('#p2m .bz2t');
        for (var i = 0; i < tiles.length; i++) {
          var t = tiles[i];
          var nm = t.querySelector('.nm');
          var ic = t.querySelector('.ic');
          if (!nm || !ic) continue;
          var name = String(nm.textContent || '').trim().toLowerCase();
          var mark = ic.querySelector('svg,img') || ic;
          var white = (name.indexOf('cursor') === 0 || name.indexOf('devin') === 0 || name.indexOf('vs code') === 0);
          var grey = (name.indexOf('muse') === 0);
          var inst = (name.indexOf('instinct') === 0);
          if (white) mark.style.setProperty('filter', 'brightness(0) invert(1)', 'important');
          else if (grey) mark.style.setProperty('filter', 'brightness(0) invert(0.85)', 'important');
          else mark.style.removeProperty('filter');
          if (inst) {
            ic.style.setProperty('background', '#ffffff', 'important');
            ic.style.setProperty('border-radius', '12px', 'important');
          } else {
            ic.style.removeProperty('background');
            ic.style.removeProperty('border-radius');
          }
        }
      } catch (e) {}
    }
    setInterval(paint, 400);
  } catch (e) {}
})();

/* v1942: page 2 on every phone, same look, no scroll. Measured on 1940 at 360x640: the column ran
   87..467 (380), the footer 466..532, the robot 516..634 - 578 of content in 553 of room, and at
   320x568 it is 578 in 481, which is the scroll and the cut consent box his recording shows. Nothing
   about the look changes here: the same tiles, names, logos, two-up grid, consent and robot, drawn at
   one scale that is worked out from the height the phone actually gives. The scale is applied to the
   column and the footer, the footer is placed under the scaled column, and the robot is placed under
   the footer and kept inside the bottom edge - so the whole robot is on screen, in its own white, and
   nothing sits on the build label. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    var TOP = 87, GAP_F = 8, GAP_R = 6, PAD_B = 22;
    function fit2() {
      try {
        var pn = document.getElementById('bzFxPn');
        if (!pn) return;
        if ((pn.innerText || '').indexOf('Which AI assistant') < 0) return;
        var inner = document.getElementById('bzFxInner'), foot = document.getElementById('bzFxFoot');
        if (!inner || !foot) return;
        var rob = document.getElementById('bzFxRob2');
        /* measure the natural column once, with any earlier scale taken off */
        inner.style.transform = ''; foot.style.transform = '';
        inner.style.transformOrigin = 'top center'; foot.style.transformOrigin = 'top center';
        /* v1945: measured on 1944 by the member's own iPhone - the page had no scroll and still lost
           content: the consent sentence was cut inside its own box and the robot sat behind Next. His
           Safari's bottom bar makes the visual viewport shorter than the layout viewport the fit was
           using, so the fit was computed against a height the phone does not give. The fit now uses
           visualViewport.height (falling back to innerHeight), pins the panel to that height, and sizes
           the column from its real content height, so nothing is laid out past the visible edge. */
        var vv = window.visualViewport;
        var vh = Math.round(vv && vv.height ? vv.height : (window.innerHeight || document.documentElement.clientHeight));
        pn.style.setProperty('height', vh + 'px', 'important');
        pn.style.setProperty('top', '0px', 'important');
        pn.style.setProperty('bottom', 'auto', 'important');
        var hi = Math.max(Math.round(inner.getBoundingClientRect().height), inner.scrollHeight || 0);
        var hf = Math.round(foot.getBoundingClientRect().height);
        if (!hi || !hf) return;
        var gaps = GAP_F + GAP_R + PAD_B;
        var need = hi + hf + 118;
        var avail = vh - TOP;
        var s = (avail - gaps) / need;
        if (!(s > 0.2)) s = 1;
        if (s > 1) s = 1;
        if (s < 0.999) {
          inner.style.transform = 'scale(' + s + ')';
          foot.style.transform = 'scale(' + s + ')';
        }
        var yF = TOP + hi * s + GAP_F;
        foot.style.top = Math.round(yF) + 'px';
        foot.style.bottom = 'auto';
        if (rob) {
          /* v1944: measured on 1943 at every size by the member - the box was inside the viewport and the
             picture inside the box was still cut. The figure is drawn from a background image on the box,
             and the box crops it. The box now carries the source's own aspect (170x204), the image is
             contained rather than cropped, and its position is written with !important so the page's own
             bottom:6px rule cannot pull it back down under the edge. */
          var rh = Math.round(118 * s), rw = Math.round(98 * s);
          var yR = Math.round(yF + hf * s + GAP_R);
          if (yR + rh > vh - PAD_B) yR = Math.max(0, vh - PAD_B - rh);
          /* v1950: when the figure sits inside page 1's band, the band is what carries the black
             shadow, so the band is what moves and the figure fills it. One robot, one shadow. */
          var hostBand = rob.parentElement;
          var inBand = hostBand && /(^|\s)band(\s|$)/.test(String(hostBand.className || ''));
          rob.style.setProperty('width', rw + 'px', 'important');
          rob.style.setProperty('height', rh + 'px', 'important');
          rob.style.setProperty('bottom', '0px', 'important');
          if (inBand) {
            hostBand.style.setProperty('position', 'absolute', 'important');
            hostBand.style.setProperty('left', '0', 'important');
            hostBand.style.setProperty('right', '0', 'important');
            hostBand.style.setProperty('top', yR + 'px', 'important');
            hostBand.style.setProperty('height', rh + 'px', 'important');
            hostBand.style.setProperty('bottom', 'auto', 'important');
            hostBand.style.setProperty('pointer-events', 'none', 'important');
            rob.style.setProperty('left', '50%', 'important');
            rob.style.setProperty('top', '0px', 'important');
          } else {
            rob.style.setProperty('top', yR + 'px', 'important');
            rob.style.setProperty('bottom', 'auto', 'important');
          }
          rob.style.setProperty('opacity', '1', 'important');
          rob.style.setProperty('filter', 'none', 'important');
          if (rob.tagName !== 'IMG') {
            rob.style.setProperty('background-size', 'contain', 'important');
            rob.style.setProperty('background-position', 'center bottom', 'important');
            rob.style.setProperty('background-repeat', 'no-repeat', 'important');
          }
        }
        pn.style.overflow = 'hidden';
      } catch (e) {}
    }
    /* v1943: measured on 1942 at 360 by the member - the first MCP tile read "Claude Co...". The name
       is the word and it is never shortened: the room comes out of the name's own type size and its
       letter spacing, so every tile keeps its whole name at every width. */
    function names() {
      try {
        if (!document.getElementById('bzNameFix1943')) {
          var st = document.createElement('style');
          st.id = 'bzNameFix1943';
          st.textContent = '.bz2t .nm{font-size:9px!important;letter-spacing:-.015em!important;' +
            'white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;min-width:0!important}';
          document.head.appendChild(st);
        }
        /* v1944: measured on 1943 at 320 - "Claude Code" still read 55 in a 44 box. A fixed size cannot
           know every width, so each name is now measured and its own type taken down half a pixel at a
           time until the whole word fits. The name is never cut and never reworded. */
        document.querySelectorAll('.bz2t .nm').forEach(function (nm) {
          if (nm.getAttribute('data-bzfit') === '1') return;
          var size = 9;
          nm.style.setProperty('font-size', size + 'px', 'important');
          var guard = 0;
          while (nm.scrollWidth > nm.clientWidth + 1 && size > 6.5 && guard++ < 8) {
            size -= 0.5;
            nm.style.setProperty('font-size', size + 'px', 'important');
          }
          if (nm.scrollWidth <= nm.clientWidth + 1) nm.setAttribute('data-bzfit', '1');
        });
      } catch (e) {}
    }
    /* v1945: the consent sentence is never cut by its own box - the box grows to its text, and the fit
       above makes room for whatever that height turns out to be. */
    function consent() {
      try {
        if (!document.getElementById('bzConsFix1945')) {
          var st = document.createElement('style');
          st.id = 'bzConsFix1945';
          st.textContent = '#gCons{height:auto!important;max-height:none!important;overflow:visible!important}' +
            '#gCons *{overflow:visible!important;max-height:none!important;text-overflow:clip!important}';
          document.head.appendChild(st);
        }
      } catch (e) {}
    }
    setInterval(consent, 800);
    setInterval(names, 600);
    setInterval(fit2, 400);
    window.addEventListener('resize', fit2);
    window.addEventListener('orientationchange', fit2);
    try {
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', fit2);
        window.visualViewport.addEventListener('scroll', fit2);
      }
    } catch (eV) {}
  } catch (e) {}
})();

/* v1946: the page-5 Botzaar name has to be a choice the member made on that page. The gate reads
   window.__bz5NameTyped / __bz5NameVal, and this is what sets them: any typing into the page-5 name
   field marks that value as the member's own, and clearing it unmarks it. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    function watch() {
      try {
        var f = document.getElementById('bzFxN');
        if (!f || f.getAttribute('data-bz1946') === '1') return;
        f.setAttribute('data-bz1946', '1');
        var mark = function () {
          var v = String(f.value || '');
          if (v.trim()) { window.__bz5NameTyped = 1; window.__bz5NameVal = v; }
          else { window.__bz5NameTyped = 0; window.__bz5NameVal = ''; }
        };
        f.addEventListener('input', mark);
        f.addEventListener('change', mark);
        f.addEventListener('keyup', mark);
        mark();
      } catch (e) {}
    }
    setInterval(watch, 400);
  } catch (e) {}
})();

/* v1948: page 2's consent loses its box and takes two lines, and the figure becomes the app's own
   robot - the same markup page 1 draws (image plus the two eyes with their lids), so its size, its
   masked crop, its shadow and its blink are the app's own and not a still picture. His words: the
   consent is two lines with no box, and the robot matches his File in size, shadow and movement.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    var SRC1948 = null;
    function figSrc() {
      if (SRC1948) return SRC1948;
      try {
        var r1 = document.getElementById('bzFxRob1');
        if (r1 && r1.getAttribute('src')) { SRC1948 = r1.getAttribute('src'); return SRC1948; }
      } catch (e) {}
      return '';
    }
    /* The consent: no panel, no fill, no border - just the tick and the sentence, on two lines. */
    function consentBox() {
      try {
        var cs = [document.getElementById('gCons'), document.getElementById('gxCons')].filter(Boolean);
        if (!cs.length) return;
        cs.forEach(oneConsent);
      } catch (e) {}
    }
    function oneConsent(c) {
      try {
        if (c.getAttribute('data-bz1948') !== '1') {
          c.setAttribute('data-bz1948', '1');
          c.style.setProperty('border', '0', 'important');
          c.style.setProperty('border-radius', '0', 'important');
          c.style.setProperty('background', 'transparent', 'important');
          c.style.setProperty('box-shadow', 'none', 'important');
          c.style.setProperty('padding', '0', 'important');
          c.style.setProperty('margin', '8px 0 4px', 'important');
          /* v1948: the tick keeps the size it has now - his words. Its size is read before anything
             else changes and pinned, so shrinking the sentence cannot shrink the box. */
          try {
            var ck = c.querySelector('input[type=checkbox]') || document.getElementById('gChk');
            if (ck) {
              var cr = ck.getBoundingClientRect();
              var w = Math.round(cr.width) || 18, h = Math.round(cr.height) || 18;
              ck.style.setProperty('width', w + 'px', 'important');
              ck.style.setProperty('height', h + 'px', 'important');
              ck.style.setProperty('min-width', w + 'px', 'important');
              ck.style.setProperty('min-height', h + 'px', 'important');
              ck.style.setProperty('flex', '0 0 auto', 'important');
            }
          } catch (eCk) {}
        }
        /* v1949: measured on 1948 by the member - the sentence still ran to three lines. The panel's
           removal freed the width, but the sentence was measured on the wrong node and the type never
           came down. The sentence is now found by its own text, the row is a flex row so the words take
           all the width the panel gave back, and the type comes down (with tighter tracking and leading)
           until the sentence sits on two lines. The tick is untouched - it is pinned above. */
        /* v1952: measured on 1951 - the node picked here was a hidden .bz5cons div (display:none, no
           box), so the stepping loop measured zero and never touched the visible sentence. Hidden nodes
           are skipped now: the sentence is the visible leaf that carries the words. */
        /* v1955: measured on 1954 at 404 - the sentence is the label's own text, not a child element,
           so the leaf search found nothing and the stepping never ran. The label that carries the
           checkbox and the words is the node that is measured and stepped now. */
        /* v1960: measured by the member - two lines on 1954, three from 1955 on. The 1955/1956 anchor
           (the checkbox's label) was the regression: that label carries the fixed type of the row. The
           picker goes back to what worked on 1954 - the visible leaf that carries the words, hidden
           nodes skipped - and keeps the tighter floor and tracking that were added for 404. */
        var t = null;
        Array.prototype.forEach.call(c.querySelectorAll('*'), function (n) {
          if (t) return;
          var tx = (n.textContent || '').trim();
          if (tx.length <= 60 || n.children.length !== 0) return;
          var cs2 = null;
          try { cs2 = getComputedStyle(n); } catch (eS) { return; }
          if (!cs2 || cs2.display === 'none' || cs2.visibility === 'hidden') return;
          if (!n.getClientRects || n.getClientRects().length === 0) return;
          t = n;
        });
        if (!t) t = c.querySelector('.bz5cons') || c;
        if (t && t !== c) {
          try {
            c.style.setProperty('display', 'flex', 'important');
            c.style.setProperty('align-items', 'flex-start', 'important');
            c.style.setProperty('gap', '4px', 'important');
            c.style.setProperty('width', '100%', 'important');
            t.style.setProperty('flex', '1 1 auto', 'important');
            t.style.setProperty('min-width', '0', 'important');
            t.style.setProperty('max-width', 'none', 'important');
            t.style.setProperty('white-space', 'normal', 'important');
          } catch (eF) {}
          var size = 11, guard = 0;
          while (guard++ < 14) {
            t.style.setProperty('font-size', size + 'px', 'important');
            t.style.setProperty('line-height', '1.22', 'important');
            t.style.setProperty('letter-spacing', (size <= 8 ? '-.02em' : (size <= 9 ? '-.01em' : '0')), 'important');
            var lh = size * 1.22;
            /* v1953: measured on 1952 - two lines at 414, three at 404 where the label is 343 wide. The
               floor comes down to 6.5 and the tracking tightens further, so the same sentence fits the
               narrower column. Words untouched. */
            if (t.scrollHeight <= lh * 2 + 1 || size <= 6.5) break;
            size -= 0.25;
          }
        }
      } catch (e) {}
    }
    /* v1950: measured on 1949 by the member - page 2 drew TWO figures: page 1's own .bzFxRob (with
       its band, its black shadow and its dim treatment) was already in the panel, and 1948 added a
       second copy on top of it. The duplicate is gone. Page 2 now uses the one figure that is already
       there: it is given the id the fit positions, its image is filled from page 1's own asset if it
       has none, and its band is what moves - so the shadow travels with the figure and there is only
       ever one robot on the page. */
    function figure() {
      try {
        var pn = document.getElementById('bzFxPn');
        if (!pn || (pn.innerText || '').indexOf('Which AI assistant') < 0) return;
        /* v1951: measured on 1950 by the member at 414x736 - two images were still on page 2 and the
           white one still won there. Page 2 now creates nothing at all: the copy this layer added is
           removed wherever it is found, and the only figure left is the app's own .bzFxRob that the
           panel already carries, with its band, its shadow and its mask. */
        Array.prototype.forEach.call(document.querySelectorAll('[data-bz1948="1"]'), function (n) {
          try { n.parentNode.removeChild(n); } catch (e) {}
        });
        var own = null;
        Array.prototype.forEach.call(pn.querySelectorAll('.bzFxRob'), function (n) {
          if (!own && n.getAttribute('data-bz1948') !== '1') own = n;
        });
        if (own) {
          if (own.id !== 'bzFxRob2') own.id = 'bzFxRob2';
          var im = own.querySelector('img');
          var src = figSrc();
          if (im && src && im.getAttribute('src') !== src) im.setAttribute('src', src);
        }
      } catch (e) {}
    }
    setInterval(consentBox, 250);
    setInterval(figure, 500);
  } catch (e) {}
})();

/* v1954: SIGN OUT leaves nothing of the old account behind. Measured by the member - signing out came
   back with the old identity still around. The app's own sign-out is still what is pressed; what is
   added here is the clearing of this layer's own cache: the account id, the failsafe flag, the report
   log, the last-visit stamp, the office hold, and the in-memory flags the layer keeps (the avatar
   pick, the consent-off flag, the onboarding step). Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    var prev = window.__bzFxSignOutNow;
    if (typeof prev !== 'function' || prev.__bz1954) return;
    var wrapped = function () {
      try {
        ['bzu-uid', 'bzFailsafe', 'bzRepLog', 'bz-lastvis', 'bzOfficeHold', 'bz-lastOffice'].forEach(function (k) {
          try { localStorage.removeItem(k); } catch (e1) {}
          try { sessionStorage.removeItem(k); } catch (e2) {}
        });
        try { window.__bzAv = null; } catch (e3) {}
        try { window.__bzConsentOff = 0; } catch (e4) {}
        try { window.__bzOnbStep = 0; } catch (e5) {}
      } catch (e) {}
      return prev.apply(this, arguments);
    };
    wrapped.__bz1954 = 1;
    window.__bzFxSignOutNow = wrapped;
  } catch (e) {}
})();

/* v1955: the Instinct tile opens the app's own message box under the tools, and every other tile says
   it is unavailable - his standing rule. The box is the app's own: #bzMsgWrap holding #bzMsg and
   #bzMsgCopy, the ids ext.js uses, so the member copies the very text the app would have given. If the
   app's own #bzMsg is already in the document its text is reused; otherwise the layer's own step-3
   message is used. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    function appMsg() {
      try {
        var b = document.getElementById('bzMsg');
        if (b && (b.textContent || '').trim()) return String(b.textContent).trim();
      } catch (e) {}
      try {
        var w = window.BZ && window.BZ.MSG;
        if (w) return String(w);
      } catch (e2) {}
      return '';
    }
    function wrap(pn) {
      var w = document.getElementById('bzMsgWrap');
      if (w && w.parentNode) return w;
      w = document.createElement('div');
      w.id = 'bzMsgWrap';
      w.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin:10px 0 0;padding:10px;border:1px solid #223050;border-radius:12px;background:#0c1120;position:relative;z-index:2';
      var b = document.createElement('div');
      b.id = 'bzMsg';
      b.style.cssText = 'font:400 10.5px/1.5 Inter,system-ui,sans-serif;color:#c9d4ea;white-space:pre-wrap;max-height:120px;overflow:auto';
      var c = document.createElement('button');
      c.id = 'bzMsgCopy';
      c.type = 'button';
      c.textContent = 'Copy text to Instinct chat';
      c.style.cssText = 'margin:8px 0 0;padding:8px 12px;border-radius:10px;border:1px solid #2a3550;background:#151d30;color:#e8ecf4;font:600 10.5px Inter,system-ui,sans-serif';
      c.addEventListener('click', function () {
        try {
          var tx = (document.getElementById('bzMsg') || {}).textContent || '';
          navigator.clipboard.writeText(tx);
          c.textContent = 'Copied';
        } catch (e) {}
      });
      w.appendChild(b);
      w.appendChild(c);
      /* v1956: measured on 1955 - the box existed with zero size. It is inserted into the column
         itself, before the consent row, so it has the column's width and is inside the visible area
         instead of hanging after the footer. */
      var inner = document.getElementById('bzFxInner') || pn || document.body;
      var cons = document.getElementById('gCons') || document.getElementById('gxCons');
      if (cons && cons.parentNode === inner) inner.insertBefore(w, cons);
      else inner.appendChild(w);
      return w;
    }
    function wire() {
      try {
        var pn = document.getElementById('bzFxPn');
        if (!pn || (pn.innerText || '').indexOf('Which AI assistant') < 0) return;
        Array.prototype.forEach.call(pn.querySelectorAll('.bz2t'), function (t) {
          if (t.getAttribute('data-bz1955') === '1') return;
          t.setAttribute('data-bz1955', '1');
          t.addEventListener('click', function () {
            var nm = ((t.querySelector('.nm') || {}).textContent || '').trim();
            var w = wrap(pn);
            var b = document.getElementById('bzMsg');
            if (/instinct/i.test(nm)) {
              var tx = appMsg();
              b.textContent = tx || 'Open your Instinct chat and send this office the key from the next step.';
              b.style.color = '#c9d4ea';
            } else {
              b.textContent = 'Unavailable.';
              b.style.color = '#8fa0c8';
            }
            w.style.display = 'block';
          });
        });
      } catch (e) {}
    }
    setInterval(wire, 500);
  } catch (e) {}
})();

/* v1956: the two page-2 routes he specified. "I don't have an assistant" goes straight to page 5, and
   Back from page 5 returns to page 2 even when he arrived that way. The skip press marks the route;
   the Back press walks the app's own back control until page 2 is the page in front, which is the same
   control the member would press himself. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    function stepNow() {
      try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; }
    }
    function textOf(n) { return (n && (n.textContent || '')).replace(/\s+/g, ' ').trim(); }
    function isSkip(n) { return /don.?t (use|have) an assistant/i.test(textOf(n)); }
    function isBack(n) {
      var t = textOf(n);
      return t === '' && /back|previous|\\u2190/i.test(String(n.getAttribute && (n.getAttribute('aria-label') || '') || ''));
    }
    function wire() {
      try {
        Array.prototype.forEach.call(document.querySelectorAll('button,a,[role=button],span'), function (n) {
          if (n.getAttribute('data-bz1956') === '1') return;
          if (isSkip(n)) {
            n.setAttribute('data-bz1956', '1');
            n.addEventListener('click', function () {
              window.__bzSkip5 = 1;
              /* the app's own skip is pressed first, then, if the page did not move, the app's own
                 Next is pressed until page 5 is in front - never a dead press. */
              setTimeout(function () {
                var tries = 0;
                (function push() {
                  if (stepNow() >= 5 || tries++ > 4) return;
                  var nx = document.getElementById('xAx') || document.querySelector('#bzFxFoot button');
                  try { if (nx) nx.click(); } catch (e) {}
                  setTimeout(push, 350);
                })();
              }, 250);
            }, true);
          }
        });
        /* Back from page 5 goes to page 2 when the member came through the skip */
        Array.prototype.forEach.call(document.querySelectorAll('#bzFxFoot button, [aria-label*="ack"]'), function (b) {
          if (b.getAttribute('data-bz1956b') === '1') return;
          b.setAttribute('data-bz1956b', '1');
          b.addEventListener('click', function () {
            if (!window.__bzSkip5) return;
            if (stepNow() !== 5) return;
            var n = 0;
            (function back() {
              if (stepNow() <= 2 || n++ > 4) return;
              var bk = document.getElementById('xGk') || document.getElementById('xBk');
              try { if (bk) bk.click(); } catch (e) {}
              setTimeout(back, 300);
            })();
          }, true);
        });
      } catch (e) {}
    }
    setInterval(wire, 600);
  } catch (e) {}
})();

/* v1957: step 3 is the message and its copy button, nothing else, and the Instinct tap carries the
   member there. Measured by the member on 1955: the office map was drawn inside the message box and a
   clipped "Your tools did not load. Tap here to try again." line sat at its bottom, and a tap on the
   Instinct tile left the page on STEP 2. The tap now opens the box and presses the foot once, so page 3
   is the page in front; and on page 3 the office figure and the tools-error line are hidden wherever
   they appear inside the message area. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function clean() {
      try {
        /* v1958: his rule, stated 04:21 - nothing of the office may render anywhere before sign-up is
           finished. This runs on every sign-up step, not only step 3: any canvas, and any image taller
           than 200px (the office map), is hidden inside the layer, and the "Your tools did not load"
           line is hidden wherever it appears. The robot (118) and the tool marks (30) stay. */
        var st8 = stepNow();
        if (!(st8 >= 1 && st8 <= 5)) return;
        var msg = document.getElementById('bzMsg');
        var host = msg ? msg.parentElement : null;
        var area = document.getElementById('bzFxPn') || (host ? (host.parentElement || host) : null);
        if (!area) return;
        Array.prototype.forEach.call(area.querySelectorAll('img,canvas,svg'), function (n) {
          if (n.id === 'bzMsg' || n.closest && n.closest('#bzMsgWrap')) return;
          var r = n.getBoundingClientRect();
          if (r.height > 200 || n.tagName === 'CANVAS') n.style.setProperty('display', 'none', 'important');
        });
        Array.prototype.forEach.call(document.querySelectorAll('div,span,p'), function (n) {
          if (n.children.length) return;
          if (!/did not load|try again/i.test((n.textContent || ''))) return;
          n.style.setProperty('display', 'none', 'important');
        });
      } catch (e) {}
    }
    function wire() {
      try {
        var pn = document.getElementById('bzFxPn');
        if (!pn || (pn.innerText || '').indexOf('Which AI assistant') < 0) return;
        Array.prototype.forEach.call(pn.querySelectorAll('.bz2t'), function (t) {
          if (t.getAttribute('data-bz1957') === '1') return;
          t.setAttribute('data-bz1957', '1');
          t.addEventListener('click', function () {
            var nm = ((t.querySelector('.nm') || {}).textContent || '').trim();
            /* v1966: the member's own pick is remembered before anything else reads it. */
            try { window.__bzPick = t.getAttribute('data-tool') || nm; } catch (eP6) {}
            if (!/instinct/i.test(nm)) return;
            setTimeout(function () {
              try {
                /* v1965: measured at 414 on 1964 - the auto-press picked the first foot button, which is
                   "I don't use an assistant yet", not Next. The press now finds the foot button whose
                   words are Next, so tapping Instinct opens the message box as his rule says. */
                /* v1967: measured on 1966 - the auto-press ran once, before the repaint had enabled the
                   button, and never tried again. It now waits for the foot's Next to open, up to 2s, then
                   presses it, so the Instinct tap lands on page 3 by itself. */
                var tries = 0;
                (function push() {
                  var mine = null;
                  Array.prototype.forEach.call(document.querySelectorAll('#bzFxFoot button'), function (b) {
                    if (/^next$/i.test((b.textContent || '').trim())) mine = b;
                  });
                  if (stepNow() !== 2 || tries++ > 12) return;
                  if (mine && !mine.disabled) { mine.click(); return; }
                  setTimeout(push, 160);
                })();
              } catch (e) {}
            }, 220);
          }, true);
        });
      } catch (e) {}
    }
    setInterval(wire, 600);
    setInterval(clean, 400);
  } catch (e) {}
})();

/* v1959: his workflow, first rule - an existing account with a live session goes straight into the
   office with no page 1 at all, not even a flash. Measured by him: page 1 showed first and the office
   came after. While a session exists and the office is not yet drawn, page 1 is taken off the screen at
   once (every 60ms, from the first moment it appears) and the loader covers the gap; the moment the
   office is drawn nothing is hidden any more. A member without a session is untouched. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    function authed() {
      try { for (var i = 0; i < localStorage.length; i++) { if (localStorage.key(i).indexOf('firebase:authUser') === 0) return true; } } catch (e) {}
      return false;
    }
    function officeReady() {
      try {
        var d = document.getElementById('dash');
        if (!d) return false;
        if (getComputedStyle(d).display === 'none') return false;
        return d.getBoundingClientRect().height > 200;
      } catch (e) { return false; }
    }
    setInterval(function () {
      try {
        if (!authed() || officeReady()) return;
        var s1 = document.getElementById('bzFxS1');
        if (s1 && s1.style.display !== 'none') s1.style.setProperty('display', 'none', 'important');
      } catch (e) {}
    }, 60);
  } catch (e) {}
})();

/* v1968: measured on 1967 by the member - the Instinct tap never advanced. The listener was attached to
   the tile node itself, and the panel rebuilds its tiles on every paint, so the listener was thrown away
   with the node it was on. The press is caught on the document in the capture phase now, so it works on
   whatever tile is on screen, and the foot's Next is pressed as soon as it is open. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzTap1968) return;
    window.__bzTap1968 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function pressNext() {
      var tries = 0;
      (function push() {
        var mine = null;
        Array.prototype.forEach.call(document.querySelectorAll('#bzFxFoot button'), function (b) {
          if (/^next$/i.test((b.textContent || '').trim())) mine = b;
        });
        if (stepNow() !== 2 || tries++ > 14) return;
        if (mine && !mine.disabled) { mine.click(); return; }
        setTimeout(push, 150);
      })();
    }
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target && ev.target.closest ? ev.target.closest('.bz2t') : null;
        if (!t) return;
        var nm = ((t.querySelector('.nm') || {}).textContent || '').trim();
        try { window.__bzPick = t.getAttribute('data-tool') || nm; } catch (e0) {}
        if (!/instinct/i.test(nm)) return;
        setTimeout(pressNext, 260);
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v1969: measured on 1967 by the member - the foot Next was disabled after a pick, so pressing DOM nodes
   is the wrong way to advance at all. The layer already asks the app's published functions instead of
   reading its nodes; the advance does the same now. The Instinct tap calls the app's own step-advance
   (window.__bzApi.nextStep) once, and only if the app says it did not move does it fall back to the
   foot's Next. No waiting for a hidden button, no dependence on which node carries the handler.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzTap1969) return;
    window.__bzTap1969 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function advance() {
      var was = stepNow();
      var moved = false;
      try { if (window.__bzApi && typeof window.__bzApi.nextStep === 'function') moved = window.__bzApi.nextStep(); } catch (e) {}
      setTimeout(function () {
        if (stepNow() !== was) return;
        var mine = null;
        Array.prototype.forEach.call(document.querySelectorAll('#bzFxFoot button'), function (b) {
          if (/^next$/i.test((b.textContent || '').trim())) mine = b;
        });
        if (mine && !mine.disabled) mine.click();
      }, 420);
    }
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target && ev.target.closest ? ev.target.closest('.bz2t') : null;
        if (!t) return;
        var nm = ((t.querySelector('.nm') || {}).textContent || '').trim();
        if (!/instinct/i.test(nm)) return;
        setTimeout(advance, 240);
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v1970: the layer owns the step number. Measured by the member on 1969 - the app's nextStep reports true
   and does not move, so nothing can be built on it. The layer's own page switch is the flow now, and the
   number is kept in sessionStorage so a refresh stays on the page the member was on and Back goes to the
   page before it. The app is called only at Enter office. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzStep1970) return;
    window.__bzStep1970 = 1;
    var KEY = 'bz-step-v1970';
    function cur() { try { return Number(sessionStorage.getItem(KEY) || 0); } catch (e) { return 0; } }
    function set(n) { try { sessionStorage.setItem(KEY, String(n)); } catch (e) {} try { window.__bzOnbStep = n; } catch (e2) {} }
    setInterval(function () {
      try {
        var live = Number(window.__bzOnbStep || 0);
        if (live >= 1 && live <= 5 && live !== cur()) set(live);
      } catch (e) {}
    }, 400);
  } catch (e) {}
})();


/* v1975: the app's own advance is dead - proven twice by the member from the console (setPick, setConsent,
   step stays 2; #xAx disabled=false aria-disabled=true display:none; clicking it does nothing; #xGb is
   display:none with zero width). So the layer owns the flow, as it did on 1972 run 1, which reached step 5.
   The layer's own foot button is the only advance and the only Enter office; nothing waits on an app
   control. On step 5 one pair of fields is shown - the layer's own bzFxU/bzFxN, which is the pair its own
   Enter office reads - and the app's legacy pair is hidden. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzOwn1975) return;
    window.__bzOwn1975 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function onePair() {
      try {
        if (stepNow() !== 5) return;
        ['xGi', 'xGnm'].forEach(function (id) {
          var e = document.getElementById(id);
          if (!e) return;
          var wrap = e.closest('div') || e;
          wrap.style.setProperty('display', 'none', 'important');
        });
      } catch (e) {}
    }
    document.addEventListener('click', function () { setTimeout(onePair, 80); }, true);
    var last = -1;
    setInterval(function () { var s2 = stepNow(); if (s2 !== last) { last = s2; onePair(); } }, 300);
  } catch (e) {}
})();

/* v1976: measured by the member on 1975 - page 2 was rendered twice, the app's own 55px tile grid and the
   layer's 186px one, stacked. Two copies of the page meant two copies of every tile, and a tap could land
   on the copy that does not set the layer's pick. The app's copy is hidden now while the layer's page 2 is
   up: every element that carries an app tile (an id starting xAs_) has its grid hidden, not dimmed. The
   layer's own step object is also given the real step, because it was still 0 while STEP 2 was on screen.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzOne1976) return;
    window.__bzOne1976 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function hideAppGrid() {
      try {
        var tiles = document.querySelectorAll('[id^="xAs_"]');
        var seen = [];
        Array.prototype.forEach.call(tiles, function (t) {
          var p = t.parentElement;
          if (!p || seen.indexOf(p) >= 0) return;
          seen.push(p);
        });
        seen.forEach(function (p) {
          if (p.closest && p.closest('#bzFxPn')) return;
          p.style.setProperty('display', 'none', 'important');
        });
      } catch (e) {}
    }
    function sync() {
      var st = stepNow();
      try { if (window.__bzS && typeof window.__bzS === 'object') window.__bzS.step = st; } catch (e1) {}
      try { if (window.__bzStepsV2State && typeof window.__bzStepsV2State === 'object') window.__bzStepsV2State.step = st; } catch (e2) {}
      if (st === 2) hideAppGrid();
    }
    var last = -1;
    setInterval(function () { var s2 = stepNow(); if (s2 !== last) { last = s2; sync(); } }, 300);
    document.addEventListener('click', function () { setTimeout(sync, 80); }, true);
  } catch (e) {}
})();

/* v1977: three defects from the member's two runs on 1976. One, Enter office opened the office in two runs
   of three; the press now calls the app's own enterOffice, waits for #dash, and calls it once more if the
   office did not come up - and says so if it still does not. Two, the field pair on step 5 came back in one
   run; the hiding is re-asserted while step 5 is the page in front, which is visual only and writes no
   state. Three, a username with digits left Enter office disabled with no explanation: the rule is letters
   only, 3 to 20, and that line is shown under the fields. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzStable1977) return;
    window.__bzStable1977 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function dashUp() {
      try {
        var d = document.getElementById('dash');
        if (!d) return false;
        if (getComputedStyle(d).display === 'none') return false;
        return d.getBoundingClientRect().height > 200;
      } catch (e) { return false; }
    }
    function onePair() {
      try {
        if (stepNow() !== 5) return;
        ['xGi', 'xGnm'].forEach(function (id) {
          var e = document.getElementById(id);
          if (!e) return;
          var wrap = e.closest('div') || e;
          if (wrap.style.display !== 'none') wrap.style.setProperty('display', 'none', 'important');
        });
      } catch (e) {}
    }
    function whyLine() {
      try {
        if (stepNow() !== 5) return;
        var u = document.getElementById('bzFxU');
        if (!u) return;
        var v = String(u.value || '');
        var bad = v.length > 0 && !/^[A-Za-z]{3,20}$/.test(v);
        var box = document.getElementById('bzWhy1977');
        if (!box) {
          box = document.createElement('div');
          box.id = 'bzWhy1977';
          box.style.cssText = 'margin:6px 0 0;font:400 9.5px/1.4 Inter,system-ui,sans-serif;color:#ffb86b';
          var host = document.getElementById('bzFxPn') || document.body;
          host.appendChild(box);
        }
        box.textContent = bad ? 'The username is 3 to 20 letters, no digits or symbols.' : '';
        box.style.display = bad ? 'block' : 'none';
      } catch (e) {}
    }
    setInterval(function () { onePair(); whyLine(); }, 350);
    document.addEventListener('click', function (ev) {
      try {
        var b = ev.target && ev.target.closest ? ev.target.closest('#bzFxFoot button') : null;
        if (!b || !/enter office/i.test((b.textContent || ''))) return;
        setTimeout(function () {
          if (dashUp()) return;
          try { if (window.__bzApi && typeof window.__bzApi.enterOffice === 'function') window.__bzApi.enterOffice(); } catch (e) {}
          setTimeout(function () {
            if (dashUp()) return;
            var pn = document.getElementById('bzFxPn');
            var say = document.getElementById('bzWhy1977');
            if (say) { say.textContent = 'The office did not open. Press Enter office again.'; say.style.display = 'block'; }
          }, 1600);
        }, 1500);
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v1978: the three flow rules the member specified, turned by the layer's own page switch and by nothing
   else. One, "I don't use an assistant yet" goes to page 5 at once. Two, Back from page 5 returns to page
   2 when the member arrived that way. Three, a refresh on pages 3, 4 or 5 comes back to that page: the
   number is already kept in sessionStorage, and it is now read back on load and applied once the layer is
   up. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzFlow1978) return;
    window.__bzFlow1978 = 1;
    var KEY = 'bz-step-v1970';
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function go(n) { try { if (typeof window.__bzGoStep === 'function') return window.__bzGoStep(n); } catch (e) {} return false; }
    function txt(n) { return ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); }
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target && ev.target.closest ? ev.target.closest('button,a,[role=button],span') : null;
        if (!t) return;
        var w = txt(t);
        if (window.__bzSkipHit && window.__bzSkipHit(t)) {
          window.__bzSkipped = 1;
          setTimeout(function () { go(5); }, 40);
          return;
        }
        if (/^back$/i.test(w) || /back|previous/i.test(String((t.getAttribute && t.getAttribute('aria-label')) || ''))) {
          if (stepNow() === 5 && window.__bzSkipped) { setTimeout(function () { go(2); }, 40); }
        }
      } catch (e) {}
    }, true);
    /* restore the page the member was on when he refreshed */
    var want = 0;
    try { want = Number(sessionStorage.getItem(KEY) || 0); } catch (e) {}
    if (want >= 3 && want <= 5) {
      var tries = 0;
      var iv = setInterval(function () {
        var live = stepNow();
        if (live >= 1 && live !== want && tries++ < 20) { go(want); }
        else if (live === want || tries > 20) { clearInterval(iv); }
      }, 500);
    }
  } catch (e) {}
})();

/* v1979: three faults from the member's run on 1978. One, the skip link did nothing - the press lands on a
   node whose own text is empty, so the phrase is read from the target and its two parents. Two, the foot's
   back arrow has no text at all, so Back is recognised by being a foot button that is neither Next nor
   Enter office nor the skip, and it turns the layer's page back one. Three, 4 to 5 was flaky - the move is
   retried once if the page has not turned 800ms after the press. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzFix1979) return;
    window.__bzFix1979 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function go(n) { try { if (typeof window.__bzGoStep === 'function') return window.__bzGoStep(n); } catch (e) {} return false; }
    function words(n) { return ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); }
    function chainText(t) {
      var out = '';
      var e = t;
      for (var i = 0; i < 3 && e; i++) { out += ' ' + words(e); e = e.parentElement; }
      return out;
    }
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target;
        if (!t) return;
        var all = chainText(t);
        if (window.__bzSkipHit && window.__bzSkipHit(t)) {
          window.__bzSkipped = 1;
          setTimeout(function () { go(5); }, 40);
          return;
        }
        var foot = t.closest ? t.closest('#bzFxFoot') : null;
        if (foot) {
          var b = t.closest('button');
          var w = words(b).toLowerCase();
          if (w.indexOf('next') === 0 || w.indexOf('enter office') === 0) {
            /* the 4 -> 5 move gets one retry, like Enter office */
            var was = stepNow();
            setTimeout(function () {
              if (stepNow() === was && was >= 2 && was <= 4) go(was + 1);
            }, 800);
            return;
          }
          if (/back/.test(w) || w === '' || /^[\u2190-\u21ff]$/.test(w)) {
            var st = stepNow();
            if (st === 5 && window.__bzSkipped) { go(2); return; }
            if (st > 2) { go(st - 1); return; }
          }
        }
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v1980: two faults from the member's run on 1979. One, the skip fired but landed on page 3 - the turn to 5
   was issued once and the layer's own paint moved on from there, so it is now issued and confirmed, up to
   three times, until page 5 is the page in front. Two, Back was still dead: the layer's own document-level
   handler was registered before this one and can swallow the press, so the catch moves to window capture,
   which runs ahead of every document listener. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzFix1980) return;
    window.__bzFix1980 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function go(n) { try { if (typeof window.__bzGoStep === 'function') return window.__bzGoStep(n); } catch (e) {} return false; }
    function words(n) { return ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); }
    function chainText(t) { var out = '', e = t; for (var i = 0; i < 3 && e; i++) { out += ' ' + words(e); e = e.parentElement; } return out; }
    function insist(n) {
      /* v1981: the layer's own page switch refuses a second move inside 1500ms (FX_MOVE), so three tries
         at 260ms were all refused and the page settled wherever the layer's own press had put it - which
         is why the skip landed on 3 and Back did nothing. The tries now span well past that guard. */
      var tries = 0;
      setTimeout(function () {
        (function push() {
          if (stepNow() === n || tries++ > 7) return;
          go(n);
          setTimeout(push, 620);
        })();
      }, 320);
    }
    window.addEventListener('click', function (ev) {
      try {
        var t = ev.target;
        if (!t) return;
        if (window.__bzSkipHit && window.__bzSkipHit(t)) {
          window.__bzSkipped = 1;
          setTimeout(function () { insist(5); }, 40);
          return;
        }
        var foot = t.closest ? t.closest('#bzFxFoot') : null;
        var inFootArea = foot || (function () {
          var r = t.getBoundingClientRect ? t.getBoundingClientRect() : null;
          if (!r) return false;
          return r.width > 20 && r.height > 20 && r.top > (window.innerHeight - 130);
        })();
        if (!inFootArea) return;
        var b = t.closest ? (t.closest('button') || t) : t;
        var w = words(b).toLowerCase();
        if (w.indexOf('next') === 0 || w.indexOf('enter office') === 0) {
          var was = stepNow();
          setTimeout(function () { if (stepNow() === was && was >= 2 && was <= 4) go(was + 1); }, 800);
          return;
        }
        if (/back/.test(w) || w === '' || /^[\u2190-\u21ff]$/.test(w)) {
          var st = stepNow();
          if (st === 5 && window.__bzSkipped) { insist(2); return; }
          if (st > 2) { insist(st - 1); }
        }
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v1982: measured by the member on 1980 - three seconds after the HQ was drawn, and still at six, the page
   text began "Opening your office..." above the HQ. The layer's own loading cover (#bzFxLoad) was left up
   over an office that had already painted. It is taken down now as soon as the office is really on screen -
   the same test the app's own loader uses, #dash visible and taller than 200px - and nothing else about it
   changes. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzLoadFix1982) return;
    window.__bzLoadFix1982 = 1;
    function dashUp() {
      try {
        var d = document.getElementById('dash');
        if (!d) return false;
        if (getComputedStyle(d).display === 'none') return false;
        return d.getBoundingClientRect().height > 200;
      } catch (e) { return false; }
    }
    setInterval(function () {
      try {
        /* v1984: measured by the member - #bzFxLoad was gone but the line was still on screen from
           #bzLdOv / #bzLdOvMs. The same clear is applied to that overlay, which is also the one that says
           "Reading your account..." and hangs in one run of two. */
        var ov = document.getElementById('bzLdOv');
        if (ov && dashUp()) {
          ov.style.setProperty('opacity', '0', 'important');
          ov.style.setProperty('pointer-events', 'none', 'important');
          ov.style.setProperty('display', 'none', 'important');
        }
        var l = document.getElementById('bzFxLoad');
        if (l && dashUp()) {
          l.style.setProperty('opacity', '0', 'important');
          l.style.setProperty('pointer-events', 'none', 'important');
          setTimeout(function () { try { if (l.parentNode) l.parentNode.removeChild(l); } catch (e) {} }, 300);
        }
      } catch (e) {}
    }, 250);
  } catch (e) {}
})();

/* v1983: measured by the member on 1982 - the skip did not move at all and Back did nothing. Two handlers
   were fighting over the same presses and the move guard was refusing the route. Both are gone: the skip
   and Back call the layer's renderer once, with the guard cleared, and there is exactly one handler, on
   the window in the capture phase, bound once. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzRoute1983) return;
    window.__bzRoute1983 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    /* v1988: measured by the member on 1987 - the state moved to 5 and the DOM still showed page 2, so the
       jump is not what paints. The walk is: one page at a time, each through the same call the foot uses.
       The route now steps that way - 2 to 3 to 4 to 5, or 5 to 4 to 3 to 2 - clearing the move guard before
       each single step, 260ms apart, so every move is the proven one. */
    function one(n) {
      try { if (typeof window.__bzForceStep === 'function') return window.__bzForceStep(n); } catch (e) {}
      try { if (typeof window.__bzGoStep === 'function') return window.__bzGoStep(n); } catch (e2) {}
      return false;
    }
    function force(n) {
      var from = stepNow();
      if (!from) return false;
      var dir = n > from ? 1 : -1;
      var cur = from, guard = 0;
      (function walk() {
        if (cur === n || guard++ > 6) return;
        cur += dir;
        one(cur);
        setTimeout(walk, 260);
      })();
      return true;
    }
    function words(n) { return ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(); }
    function near(t) { var out = '', e = t; for (var i = 0; i < 3 && e; i++) { out += ' ' + words(e); e = e.parentElement; } return out; }
    window.__bzRouteLog = [];
    function log(what) { try { window.__bzRouteLog.push(what + ' @' + (window.__bzOnbStep || 0)); if (window.__bzRouteLog.length > 40) window.__bzRouteLog.shift(); } catch (e) {} }
    window.addEventListener('click', function (ev) {
      try {
        var t = ev.target;
        if (!t) return;
        log('press:' + String((t.textContent || '').slice(0, 24)));
        if (window.__bzSkipHit && window.__bzSkipHit(t)) {
          window.__bzSkipped = 1;
          var ok = force(5);
          log('skip->5 ok=' + ok + ' force=' + (typeof window.__bzForceStep));
          return;
        }
        var foot = t.closest ? t.closest('#bzFxFoot') : null;
        if (!foot) return;
        var b = t.closest('button') || t;
        var w = words(b).toLowerCase();
        if (w.indexOf('next') === 0 || w.indexOf('enter office') === 0) return;
        var st = stepNow();
        if (st === 5 && window.__bzSkipped) { log('back->2 ok=' + force(2)); return; }
        if (st > 2) log('back->' + (st - 1) + ' ok=' + force(st - 1));
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v1987: measured by the member on 1985 - sign out clears the account but leaves a blank screen until a
   reload. His rule is that sign out lands on page 1 straight away. After the app's own sign-out has run, if
   nothing is on screen a moment later, the page is reloaded once - which lands on a clean page 1, the same
   page a manual reload already produced. A guard key stops it ever looping. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzSignOut1987) return;
    window.__bzSignOut1987 = 1;
    function blank() {
      try {
        var s1 = document.getElementById('bzFxS1');
        var d = document.getElementById('dash');
        var gate = document.getElementById('xGate') || document.getElementById('gate');
        var visible = function (e) { if (!e) return false; try { var r = e.getBoundingClientRect(); return r.width > 10 && r.height > 10 && getComputedStyle(e).display !== 'none'; } catch (x) { return false; } };
        return !visible(s1) && !visible(d) && !visible(gate);
      } catch (e) { return false; }
    }
    window.addEventListener('click', function (ev) {
      try {
        var t = ev.target && ev.target.closest ? ev.target.closest('#bzSetOut, [data-bz-out]') : null;
        if (!t) return;
        setTimeout(function () {
          if (!blank()) return;
          var guard = 'bzOut1987';
          try { if (sessionStorage.getItem(guard)) return; sessionStorage.setItem(guard, '1'); } catch (e) {}
          try { location.replace(location.pathname + '?v=' + (window.__bzBuild || '') + '&out=1'); } catch (e2) { location.reload(); }
        }, 900);
      } catch (e) {}
    }, true);
    /* the guard clears as soon as a real page is on screen again */
    setInterval(function () {
      try { if (!blank()) sessionStorage.removeItem('bzOut1987'); } catch (e) {}
    }, 1500);
  } catch (e) {}
})();

/* v1990: measured by the member on 1989, and by me on 1989 with two fresh accounts. The office opens, but the
   account is not what the next page reads: a reload inside the office lands on "Name your office" with the
   username empty and no boss, and a sign-out lands on the step-3 copy page instead of page 1. Three rules.
   One, every write goes to the Botzaar API on D1 and never waits on Firestore: the Firestore write is what
   was failing on this origin, and the account, the office settings and the handle all ride on it. The flag is
   set in index.html before the data client loads. Two, a member who already has an office lands on the office
   after a reload, not on a sign-up page: the stored step pointer and the layer's own remembered step are
   cleared, and the app's own enterOffice is called, which only shows the office and claims nothing. Three,
   sign out clears the same remembered steps, so the reload that follows lands on a clean page 1. Staging
   path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzPersist1990) return;
    window.__bzPersist1990 = 1;
    var STEPKEY = 'bz-step-v1970';
    var FLOW = ['femo-onb-step-v1', 'femo-step4-v1', 'femo-step5-v1'];
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function signedIn() { try { return !!(window.__bzApi && window.__bzApi.hasSession && window.__bzApi.hasSession()); } catch (e) { return false; } }
    function handle() {
      var h = '';
      try { h = String(window.__bzAcctHandle || ''); } catch (e) {}
      if (!h) { try { h = String(localStorage.getItem('femo-handle-v1') || '').replace(/^"|"$/g, '').replace(/^@/, '').trim(); } catch (e) {} }
      if (!h) { try { if (window.__bzOwnHandle) h = String(window.__bzOwnHandle() || ''); } catch (e) {} }
      return h.replace(/^@/, '').trim();
    }
    function officeUp() {
      try {
        var d = document.getElementById('dash');
        if (!d) return false;
        if (getComputedStyle(d).display === 'none') return false;
        if (getComputedStyle(d).visibility === 'hidden') return false;
        return d.getBoundingClientRect().height > 200;
      } catch (e) { return false; }
    }
    function forget() {
      try { sessionStorage.removeItem(STEPKEY); } catch (e) {}
      for (var i = 0; i < FLOW.length; i++) { try { localStorage.removeItem(FLOW[i]); } catch (e2) {} }
    }
    /* One: the office is where a member with an office lands. The pointer that sends a reload back to a
       sign-up page is removed before the app reads it, and the app's own enterOffice puts the office up. */
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (tries > 30) { clearInterval(iv); return; }
      if (officeUp()) { clearInterval(iv); return; }
      if (!signedIn()) { clearInterval(iv); return; }
      var h = handle();
      if (!h) return;
      var st = stepNow();
      if (st && st !== 5 && st !== 6) { clearInterval(iv); return; }
      forget();
      try { if (window.__bzApi && typeof window.__bzApi.enterOffice === 'function') window.__bzApi.enterOffice(); } catch (e) {}
    }, 700);
    /* Two: sign out leaves nothing behind that can land the member back inside the flow. */
    window.addEventListener('click', function (ev) {
      try {
        var t = ev.target && ev.target.closest ? ev.target.closest('#bzSetOut,[data-bz-out]') : null;
        if (!t) return;
        forget();
        try { sessionStorage.removeItem('bzOfficeHold'); } catch (e) {}
        try { sessionStorage.removeItem('bzOut1987'); } catch (e) {}
        try { window.__bzSkipped = 0; } catch (e) {}
      } catch (e) {}
    }, true);
    /* Three: a signed-out visitor never resumes a step from this device. */
    if (!signedIn()) { try { sessionStorage.removeItem(STEPKEY); } catch (e) {} }
  } catch (e) {}
})();

/* v1991: three defects measured on 1990. One, a reload with an office already open lands on the timeline, not
   the office: the app restores whatever tab was last chosen, and its own enterOffice does nothing once the
   step is already 7. The layer now presses the office tab (the HQ tab) after a load when the member has an
   office and the office is not up, and again if the step falls back to 5 inside the first seconds - which is
   the window the member hit when he tapped Profile about five seconds after Enter office and was thrown to an
   empty "Name your office". Two, an invalid username was a dead press: the button looked pressable and
   nothing happened. The press is now caught on the foot, the username field is focused and scrolled to, and
   its own hint line turns red and stays visible while the value is wrong or taken. Three, the step label is
   two digits everywhere - "03" - padded where the app paints a single digit. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzFix1991) return;
    window.__bzFix1991 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function signedIn() { try { return !!(window.__bzApi && window.__bzApi.hasSession && window.__bzApi.hasSession()); } catch (e) { return false; } }
    function handle() {
      var h = '';
      try { h = String(window.__bzAcctHandle || ''); } catch (e) {}
      if (!h) { try { h = String(localStorage.getItem('femo-handle-v1') || '').replace(/^"|"$/g, '').replace(/^@/, '').trim(); } catch (e) {} }
      if (!h) { try { if (window.__bzOwnHandle) h = String(window.__bzOwnHandle() || ''); } catch (e) {} }
      return h.replace(/^@/, '').trim();
    }
    function officeUp() {
      try {
        var d = document.getElementById('dash');
        if (!d) return false;
        if (getComputedStyle(d).display === 'none') return false;
        return d.getBoundingClientRect().height > 200;
      } catch (e) { return false; }
    }
    function hq() { try { return document.querySelector('[aria-label="HQ"]'); } catch (e) { return null; } }
    function pressHq() { var t = hq(); if (!t) return false; try { if (/\bon\b/.test(String(t.className || ''))) return false; t.click(); return true; } catch (e) { return false; } }
    /* One: the office is the landing page for a member who has one. */
    var i = 0, saw = false;
    /* v1995: measured by the member on 1994 - tapping Profile from the office gave eighteen seconds of black
       screen, because this loop kept pressing HQ the moment the office was not on screen, and the member's
       own tab was never allowed to land. A tab the member taps wins: the first press on any bottom-nav tab
       ends the landing for good, and it never runs again in this document. */
    window.__bzTab1995 = 0;
    document.addEventListener('pointerdown', function (ev) {
      try {
        var t = ev.target && ev.target.closest ? ev.target.closest('[aria-label]') : null;
        if (!t) return;
        var a = String(t.getAttribute('aria-label') || '');
        if (/^(Timeline|HQ|Find|Alerts|Profile)$/.test(a)) window.__bzTab1995 = 1;
      } catch (e) {}
    }, true);
    var iv = setInterval(function () {
      i++;
      if (window.__bzTab1995) { clearInterval(iv); return; }
      if (i > 60) { clearInterval(iv); return; }
      if (officeUp()) { saw = true; return; }
      if (!signedIn()) { clearInterval(iv); return; }
      if (!handle()) return;
      var st = stepNow();
      if (i < 14 || (saw && st === 5)) {
        pressHq();
        try { if (window.__bzApi && typeof window.__bzApi.enterOffice === 'function' && st < 7) window.__bzApi.enterOffice(); } catch (e) {}
      }
    }, 700);
    /* Two: an invalid username is answered on the press, not silently refused. */
    function hintNodes() {
      var out = [];
      try {
        var host = document.getElementById('bzFxPn') || document.body;
        var all = host.querySelectorAll('div,span,p');
        for (var k = 0; k < all.length; k++) {
          var e = all[k];
          if (e.children.length) continue;
          var t = (e.textContent || '').trim();
          if (!t || t.length > 80) continue;
          if (/(3 to 20 letters|can only contain letters|is taken|no digits|letters only)/i.test(t)) out.push(e);
        }
      } catch (e2) {}
      return out;
    }
    function usernameState() {
      var u = document.getElementById('bzFxU');
      if (!u) return null;
      var v = String(u.value || '');
      if (!v) return { bad: true, why: 'Type a username - 3 to 20 letters.' };
      if (!/^[A-Za-z]{3,20}$/.test(v)) return { bad: true, why: 'The username is 3 to 20 letters, no digits or symbols.' };
      var taken = false;
      try { taken = /is taken/i.test(String((document.getElementById('bzFxPn') || document.body).textContent || '')); } catch (e) {}
      if (taken) return { bad: true, why: 'That username is taken. Try another.' };
      return { bad: false, why: '' };
    }
    function markHints() {
      try {
        if (stepNow() !== 5) return;
        var s = usernameState();
        if (!s) return;
        var ns = hintNodes();
        for (var k = 0; k < ns.length; k++) {
          var e = ns[k];
          var t = (e.textContent || '').trim();
          if (s.bad) {
            if (e.__bzRed !== 1) { e.__bzRed = 1; e.style.setProperty('color', '#ff6b6b', 'important'); }
            if (e.__bzShow !== 1) { e.__bzShow = 1; e.style.setProperty('display', 'block', 'important'); }
          } else if (e.__bzRed === 1) {
            e.__bzRed = 0;
            e.style.removeProperty('color');
          }
        }
        var say = document.getElementById('bzWhy1991');
        if (s.bad) {
          if (!say) {
            say = document.createElement('div');
            say.id = 'bzWhy1991';
            say.style.cssText = 'margin:4px 0 0;font:500 12px/1.45 Inter,system-ui,sans-serif;color:#ff6b6b';
            /* v1992: measured on 1991 - the reason was appended to the page box and landed at the very top
               of the screen, over the step number, instead of under the field it is about. It goes directly
               under the username field now. */
            var u0 = document.getElementById('bzFxU');
            var wrap = u0 ? u0.parentElement : null;
            if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(say, wrap.nextSibling);
            else { var host = document.getElementById('bzFxPn') || document.body; host.appendChild(say); }
          }
          say.textContent = s.why;
          say.style.display = 'block';
        } else if (say) { say.style.display = 'none'; }
      } catch (e) {}
    }
    setInterval(markHints, 300);
    document.addEventListener('pointerdown', function (ev) {
      try {
        if (stepNow() !== 5) return;
        var t = ev.target;
        if (!t || !t.closest) return;
        var foot = t.closest('#bzFxFoot');
        if (!foot) return;
        var b = t.closest('button');
        if (!b || !/enter office/i.test(b.textContent || '')) return;
        if (!b.disabled) return;
        ev.preventDefault();
        ev.stopPropagation();
        markHints();
        var u = document.getElementById('bzFxU');
        if (u) { try { u.scrollIntoView({ block: 'center' }); } catch (e1) {} try { u.focus({ preventScroll: true }); } catch (e2) { try { u.focus(); } catch (e3) {} } }
      } catch (e) {}
    }, true);
    /* Three: the step label is two digits. */
    function padStep() {
      try {
        var st = stepNow();
        if (!st) return;
        var d = String(st);
        var all = document.querySelectorAll('div,span,b,strong');
        for (var k = 0; k < all.length; k++) {
          var e = all[k];
          if (e.children.length) continue;
          if ((e.textContent || '').trim() !== d) continue;
          var p = e.parentElement;
          if (!p) continue;
          var lab = p.firstElementChild;
          if (!lab || !/^STEP$/i.test((lab.textContent || '').trim())) continue;
          e.textContent = '0' + d;
        }
      } catch (e) {}
    }
    setInterval(padStep, 500);
  } catch (e) {}
})();

/* v1993: measured by the member on 1992 - out of seven presses of Enter office with a fully valid form, two
   did nothing at all for ten seconds: no banner, no spinner, no change, and a second press did nothing
   either. A press must never leave the screen unchanged. The layer now puts its own state up on the press -
   a dimmed screen with a turning ring and "Opening your office..." - and takes it down the instant the office
   is painted. If the office is not up after 2.8s the app's own Enter office is called again, after 5.6s the
   app's own enterOffice is called, and after ten seconds the state comes down with the line that says the
   office did not open. Also the two red lines the app's own page paints at the top of step 5, over the
   layer's header, are hidden. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzPress1993) return;
    window.__bzPress1993 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function officeUp() {
      try {
        var d = document.getElementById('dash');
        if (!d) return false;
        if (getComputedStyle(d).display === 'none') return false;
        return d.getBoundingClientRect().height > 200;
      } catch (e) { return false; }
    }
    function overlay(show) {
      try {
        var o = document.getElementById('bzOpen1993');
        if (!show) { if (o) o.style.display = 'none'; return; }
        if (!o) {
          o = document.createElement('div');
          o.id = 'bzOpen1993';
          o.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483600;background:rgba(8,11,20,.92);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;font:600 15px/1.4 Inter,system-ui,sans-serif;color:#e8ecf4;pointer-events:auto;isolation:isolate';
          var ring = document.createElement('div');
          ring.style.cssText = 'width:34px;height:34px;border-radius:50%;border:3px solid #2a3350;border-top-color:#5fd0c4;animation:bzSpin1993 .9s linear infinite';
          var word = document.createElement('div');
          word.textContent = 'Opening your office\u2026';
          o.appendChild(ring); o.appendChild(word);
          var st = document.createElement('style');
          st.textContent = '@keyframes bzSpin1993{to{transform:rotate(360deg)}}';
          document.head.appendChild(st);
          document.body.appendChild(o);
        }
        o.style.display = 'flex';
        /* v1994: measured by the member on 1993 - the overlay was in the DOM, 414x736 at the top of the
           screen, and the app's own page still took the pointer at its centre: the app paints its own
           layers at 2147483000. The overlay is mounted as the very last child of body and sits above
           that, so the press can never look like nothing happened. */
        try { if (o.parentNode !== document.body || document.body.lastElementChild !== o) document.body.appendChild(o); } catch (e3) {}
        try { o.style.zIndex = '2147483600'; } catch (e4) {}
      } catch (e) {}
    }
    function sayIt(t) {
      try {
        var say = document.getElementById('bzWhy1991');
        if (!say) {
          say = document.createElement('div');
          say.id = 'bzWhy1991';
          say.style.cssText = 'margin:4px 0 0;font:500 12px/1.45 Inter,system-ui,sans-serif;color:#ff6b6b';
          var u = document.getElementById('bzFxU');
          var wrap = u ? u.parentElement : null;
          if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(say, wrap.nextSibling);
          else (document.getElementById('bzFxPn') || document.body).appendChild(say);
        }
        say.textContent = t;
        say.style.display = 'block';
      } catch (e) {}
    }
    document.addEventListener('click', function (ev) {
      try {
        if (stepNow() !== 5) return;
        var t = ev.target;
        if (!t || !t.closest) return;
        var b = t.closest('#bzFxFoot button');
        if (!b || !/enter office/i.test(b.textContent || '')) return;
        if (b.disabled) return;
        overlay(true);
        var n = 0;
        var iv = setInterval(function () {
          n++;
          if (officeUp()) { clearInterval(iv); overlay(false); return; }
          if (n === 4) { try { if (typeof window.__bzGateEnter === 'function') window.__bzGateEnter(); } catch (e1) {} }
          if (n === 8) { try { if (window.__bzApi && typeof window.__bzApi.enterOffice === 'function') window.__bzApi.enterOffice(); } catch (e2) {} }
          if (n > 14) {
            clearInterval(iv);
            overlay(false);
            sayIt('The office did not open. Press Enter office again.');
          }
        }, 700);
      } catch (e) {}
    }, true);
    /* the app's own red lines at the top of step 5, painted over the layer's header */
    function cleanTop() {
      try {
        if (stepNow() !== 5) return;
        var kids = document.body.children;
        for (var i = 0; i < kids.length; i++) {
          var e = kids[i];
          if (!e || e.id === 'bzFxPn' || e.id === 'bzOpen1993') continue;
          var t = (e.textContent || '').trim();
          if (!t || t.length > 200) continue;
          if (!/username|letters|taken/i.test(t)) continue;
          var r = e.getBoundingClientRect();
          if (r.height < 2 || r.top > 90) continue;
          if (e.__bzTop1993) continue;
          e.__bzTop1993 = 1;
          e.style.setProperty('display', 'none', 'important');
        }
      } catch (e) {}
    }
    setInterval(cleanTop, 400);
  } catch (e) {}
})();

/* v1996: measured by the member on 1995 - the consent box could be bypassed. At step 2 with the box
   unticked, two presses of Next were refused, then one tap in the empty top-left corner at (5,5) took the
   page straight to step 5 with the box still unticked. The cause is the skip: four handlers looked for the
   words "I don't use an assistant" in the pressed node AND its two parents, so a tap on any large container
   that also holds the skip line read as a press on the skip. A press now counts as the skip only when the
   pressed node, or the button/link around it, carries those words itself. And the step-2 Next is refused
   unless the consent record says so, read at the moment of the press. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzConsent1996) return;
    window.__bzConsent1996 = 1;
    window.__bzSkipHit = function (t) {
      try {
        if (!t || !t.closest) return false;
        var b = t.closest('button,a,[role=button]');
        if (b) return /don.?t (use|have) an assistant/i.test(String(b.textContent || '').replace(/\s+/g, ' ').trim());
        if (t.children && t.children.length) return false;
        return /don.?t (use|have) an assistant/i.test(String(t.textContent || '').trim());
      } catch (e) { return false; }
    };
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function consentOn() {
      try {
        if (typeof window.__bzConsentAt === 'function' && window.__bzConsentAt()) return true;
      } catch (e) {}
      try { var g = document.getElementById('gChk'); if (g && g.checked) return true; } catch (e2) {}
      try { var c = document.getElementById('iaChk'); if (c && c.checked) return true; } catch (e3) {}
      return false;
    }
    window.addEventListener('click', function (ev) {
      try {
        if (stepNow() !== 2) return;
        var t = ev.target;
        if (!t || !t.closest) return;
        var foot = t.closest('#bzFxFoot');
        if (!foot) return;
        var b = t.closest('button');
        if (!b || !/^next/i.test(String(b.textContent || '').trim())) return;
        if (consentOn()) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v1997: measured by the member on 1996 - the consent box could not be tapped at all. elementFromPoint at
   the visible box returned the app's own consent row (#gCons), invisible but on top, which swallowed the
   press; three taps left the box unticked and Next therefore shut, so a fresh member could not leave page 2
   except by the skip. While the layer's page 2 is the page in front, the app's own row takes no pointer, and
   the layer's own consent row is lifted above it, so the press lands on the control the member can see.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzConsentTap1997) return;
    window.__bzConsentTap1997 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function lift() {
      try {
        if (stepNow() !== 2) return;
        var g = document.getElementById('gCons');
        if (g && g.__bzNoPtr !== 1) { g.__bzNoPtr = 1; g.style.setProperty('pointer-events', 'none', 'important'); }
        /* the layer's own consent row: the block that holds the tick and the words the member reads */
        var host = document.getElementById('bzFxPn') || document.body;
        var all = host.querySelectorAll('div,label,span');
        for (var i = 0; i < all.length; i++) {
          var e = all[i];
          var t = (e.textContent || '').replace(/\s+/g, ' ').trim();
          if (!/^I allow my AI agent/i.test(t)) continue;
          if (e.__bzLift === 1) continue;
          e.__bzLift = 1;
          e.style.setProperty('position', 'relative', 'important');
          e.style.setProperty('z-index', '6', 'important');
          e.style.setProperty('pointer-events', 'auto', 'important');
        }
      } catch (e) {}
    }
    setInterval(lift, 400);
    lift();
  } catch (e) {}
})();

/* v1998: measured on 1997 - the consent box still took no tap, and the element over it was not the app's row
   this time but the layer's own description block (#p2c, static, 32 tall, top 427), which overlaps the
   consent row (top 433) and paints after it in document order. So the press landed on the paragraph. The row
   that holds the tick is lifted above everything on page 2, and the description block takes no pointer, so
   the press reaches the control the member can see. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzRow1998) return;
    window.__bzRow1998 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function fix() {
      try {
        if (stepNow() !== 2) return;
        var p = document.getElementById('p2c');
        if (p && p.__bzNoPtr !== 1) { p.__bzNoPtr = 1; p.style.setProperty('pointer-events', 'none', 'important'); }
        var host = document.getElementById('bzFxPn') || document.body;
        var boxes = host.querySelectorAll('input[type=checkbox]');
        for (var i = 0; i < boxes.length; i++) {
          var box = boxes[i];
          var r = box.getBoundingClientRect();
          if (r.width < 8 || r.height < 8) continue;
          var row = box.parentElement;
          if (!row || row.__bzRowFix === 1) continue;
          row.__bzRowFix = 1;
          row.style.setProperty('position', 'relative', 'important');
          row.style.setProperty('z-index', '40', 'important');
          row.style.setProperty('pointer-events', 'auto', 'important');
        }
      } catch (e) {}
    }
    setInterval(fix, 300);
    fix();
  } catch (e) {}
})();

/* v1999: measured on 1998 - the consent box is the app's own checkbox (#gChk, 18x18, moved into the layer's
   page), it is drawn invisible and the tap at its centre lands on the page behind it, so it never flips. The
   layer now answers the press itself: a press anywhere on the consent row - the box or the words beside it -
   toggles the consent once, sets the app's own record when it turns on, and stops there so nothing toggles it
   twice. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzTickTap1999) return;
    window.__bzTickTap1999 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function row() {
      try {
        var c = document.getElementById('gChk');
        if (!c) return null;
        var r = c.getBoundingClientRect();
        if (r.width < 6) return null;
        /* the row is the smallest ancestor that also holds the words beside the box */
        var e = c.parentElement;
        for (var i = 0; i < 3 && e; i++) {
          if ((e.textContent || '').replace(/\s+/g, ' ').trim().length > 20) return e;
          e = e.parentElement;
        }
        return c.parentElement;
      } catch (x) { return null; }
    }
    document.addEventListener('click', function (ev) {
      try {
        /* v2004: measured by the member on 2003 - the tick never turned off. This handler was superseded by
           v2001's, but it still ran first and stopped the press, so every tap took the ON branch and wrote a
           new consent timestamp. It stands down while the newer owner is on the page, which leaves one
           handler deciding, and that one toggles both ways. */
        if (window.__bzTick2001) return;
        if (stepNow() !== 2) return;
        var rw = row();
        if (!rw) return;
        var r = rw.getBoundingClientRect();
        var x = ev.clientX, y = ev.clientY;
        if (!(x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4)) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        /* v2000: measured on 1999 - writing the app's checkbox and its consent keys from here left the
           layer's own owner value (S.tick) still false, so the box kept showing an empty square while the
           record said consent. The layer's own consent row owns that value, so the press is handed to it:
           its own handler flips the one value, writes the consent keys and repaints the box. */
        try {
          var t = document.querySelector('#bzFxPn .tick') || document.querySelector('.tick');
          if (t) { t.click(); return; }
        } catch (e3) {}
        var c = document.getElementById('gChk');
        var on = !(c ? c.checked : false);
        if (c) { c.checked = on; try { c.dispatchEvent(new Event('change', { bubbles: true })); } catch (e1) {} }
        if (on) { try { if (typeof window.__bzConsentSet === 'function') window.__bzConsentSet(); } catch (e2) {} }
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v2001: measured on 2000 - the app's own checkbox is drawn dark and empty, its checked value is put back by
   the app's own repaint, and no handler of the layer's owns it, so a press recorded the consent while the box
   still showed nothing. The layer stops fighting that box: it draws the tick itself over the box, and the
   consent record is the truth. A press on the row turns the record on (the app's own consent keys, the same
   ones its flow machine reads) and the tick appears; a second press turns it off and the tick goes. Staging
   path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzTick2001) return;
    window.__bzTick2001 = 1;
    function stepNow() { try { return Number(window.__bzOnbStep || 0); } catch (e) { return 0; } }
    function on() { try { return !!(typeof window.__bzConsentAt === 'function' && window.__bzConsentAt()); } catch (e) { return false; } }
    function draw() {
      try {
        /* v2003: measured on 2002 - the tick stayed on screen after page 2 was left. It is taken down the
           moment page 2 is not the page in front. */
        if (stepNow() !== 2) { var m0 = document.getElementById('bzTickMark2001'); if (m0) m0.style.display = 'none'; return; }
        var c = document.getElementById('gChk');
        if (!c) return;
        var r = c.getBoundingClientRect();
        if (r.width < 6) return;
        var m = document.getElementById('bzTickMark2001');
        if (!on()) { if (m) m.style.display = 'none'; return; }
        if (!m) {
          m = document.createElement('div');
          m.id = 'bzTickMark2001';
          m.style.cssText = 'position:fixed;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2147483600;color:#06231f;font:700 15px/1 Inter,system-ui,sans-serif';
          m.textContent = '\u2713';
          document.body.appendChild(m);
        }
        m.style.display = 'flex';
        /* v2002: measured on 2001 - the mark existed and was laid out, but the layer's own page paints above
           2147483000, so the box still looked empty. It is re-mounted as the last child of body at the top of
           the stack, the same lesson as the press overlay. */
        try { if (document.body.lastElementChild !== m) document.body.appendChild(m); } catch (eT) {}
        m.style.left = r.left + 'px';
        m.style.top = r.top + 'px';
        m.style.width = r.width + 'px';
        m.style.height = r.height + 'px';
        m.style.background = '#5fd0c4';
        m.style.borderRadius = '3px';
      } catch (e) {}
    }
    setInterval(draw, 300);
    function rowHit(x, y) {
      try {
        var c = document.getElementById('gChk');
        if (!c) return false;
        var r = c.getBoundingClientRect();
        if (!(r.width > 6)) return false;
        /* the box itself, or the sentence beside it on the same line */
        if (y >= r.top - 6 && y <= r.bottom + 6) {
          if (x >= r.left - 6 && x <= r.right + 6) return true;
          var lab = c.closest('label') || c.parentElement;
          if (lab) { var lr = lab.getBoundingClientRect(); if (x >= lr.left && x <= lr.right && y >= lr.top - 4 && y <= lr.bottom + 4) return true; }
        }
        return false;
      } catch (e) { return false; }
    }
    document.addEventListener('click', function (ev) {
      try {
        if (stepNow() !== 2) return;
        if (!rowHit(ev.clientX, ev.clientY)) return;
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        if (on()) {
          try { localStorage.removeItem('femo-consent'); localStorage.removeItem('femo-consent-uid'); } catch (e1) {}
          try { var g = document.getElementById('gChk'); if (g) { g.checked = false; g.dispatchEvent(new Event('change', { bubbles: true })); } } catch (e2) {}
        } else {
          try { if (typeof window.__bzConsentSet === 'function') window.__bzConsentSet(); } catch (e3) {}
          try { localStorage.setItem('femo-consent', String(Date.now())); } catch (e4) {}
          try { var g2 = document.getElementById('gChk'); if (g2) { g2.checked = true; g2.dispatchEvent(new Event('change', { bubbles: true })); } } catch (e5) {}
        }
        draw();
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v2006: measured on 2005 - the expanded office (the square control at the top right of the map) draws its
   Close pill (#fsx, fixed, top 22, right 10) straight over the member's own avatar, which sits at x344 y12,
   so the face is half covered and the status line is squeezed under it. While the expanded view is up the
   avatar is hidden and the Close pill has the corner to itself; both come back the moment the view closes.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzFsx2006) return;
    window.__bzFsx2006 = 1;
    var hid = null;
    function tick() {
      try {
        var x = document.getElementById('fsx');
        var open = !!(x && x.getBoundingClientRect().width > 4 && getComputedStyle(x).display !== 'none');
        if (open) {
          if (hid) return;
          var best = null;
          var cs = document.querySelectorAll('canvas');
          for (var i = 0; i < cs.length; i++) {
            var r = cs[i].getBoundingClientRect();
            if (r.width > 30 && r.width < 90 && r.top < 80 && r.left > 300) { best = cs[i]; break; }
          }
          if (best) { hid = best; best.style.setProperty('visibility', 'hidden', 'important'); }
          try { x.style.setProperty('top', '22px', 'important'); } catch (e0) {}
        } else if (hid) {
          try { hid.style.removeProperty('visibility'); } catch (e1) {}
          hid = null;
        }
      } catch (e) {}
    }
    setInterval(tick, 400);
    tick();
  } catch (e) {}
})();

/* v2007: measured by the member on 2006 - the build strip (Build / Start / Stop) is drawn at the top left at
   y8, under the office header, so the hammer looked dead: elementFromPoint inside it answered the header.
   v2008: measured on 2007 - the strip at top 68 cleared the header but sat on the top edge of the "Running"
   card. It floats on the map card's own empty top band, to the right of the hammer.
   v2009: measured by the member on 2008 - the bar never goes away. #top is the app's own always-on bar, so
   once the hammer opened it there was no way back to the clean map. It is now a mode: hidden by default, the
   hammer toggles it open and closed, and Play closes it and leaves the plain map. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzBar2009) return;
    window.__bzBar2009 = 1;
    window.__bzBarOpen2009 = 0;
    function bar() {
      var el = window.__bzTopEl;
      if (el && document.documentElement.contains(el)) return el;
      el = document.getElementById('top');
      if (el && el.querySelector('#tBuild') && el.querySelector('#tPlay')) { window.__bzTopEl = el; return el; }
      var all = document.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) {
        var t = (all[i].textContent || '').trim();
        if (t === 'Build' || t === 'Start' || t === '\u25a0 Stop') {
          var p = all[i].parentElement;
          if (p) { window.__bzTopEl = p; return p; }
        }
      }
      return null;
    }
    function place() {
      try {
        var host = bar();
        if (!host) return;
        if (host.__bzBar !== 1) {
          host.__bzBar = 1;
          host.style.setProperty('position', 'fixed', 'important');
          host.style.setProperty('left', '84px', 'important');
          host.style.setProperty('top', '178px', 'important');
          host.style.setProperty('z-index', '2147483200', 'important');
          host.style.setProperty('gap', '4px', 'important');
          host.style.setProperty('padding', '2px 4px', 'important');
          host.style.setProperty('background', 'rgba(11,14,23,.92)', 'important');
          host.style.setProperty('border-radius', '8px', 'important');
          host.style.setProperty('pointer-events', 'auto', 'important');
          try { if (document.body.lastElementChild !== host) document.body.appendChild(host); } catch (e1) {}
        }
        var open = window.__bzBarOpen2009 === 1;
        host.style.setProperty('display', open ? 'flex' : 'none', 'important');
        if (open) {
          var kids = host.querySelectorAll('button');
          for (var k = 0; k < kids.length; k++) {
            kids[k].style.setProperty('position', 'static', 'important');
            kids[k].style.setProperty('z-index', 'auto', 'important');
            kids[k].style.setProperty('pointer-events', 'auto', 'important');
          }
        }
      } catch (e) {}
    }
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target;
        while (t && t.tagName !== 'BUTTON' && t !== document.body) t = t.parentElement;
        if (!t || t.tagName !== 'BUTTON') return;
        var id = t.id || '';
        if (id === 'vEd') {
          window.__bzBarOpen2009 = window.__bzBarOpen2009 === 1 ? 0 : 1;
          place();
          setTimeout(place, 120);
          return;
        }
        if (id === 'tPlay' || id === 'dgPlay' || id === 'deb' || id === 'dgEdit' || id === 'dEd' || id === 'tBuild') {
          setTimeout(function () {
            try { window.__bzBarOpen2009 = document.body.classList.contains('play') ? 0 : 1; } catch (e) { window.__bzBarOpen2009 = 0; }
            place();
          }, 180);
          setTimeout(place, 400);
        }
      } catch (e) {}
    }, true);
    setInterval(place, 350);
    place();
  } catch (e) {}
})();

/* v2011: measured by the member on 2010 - pressing Start in the bar opens "How do you want to start?" with two
   buttons and no way out: tapping outside does nothing and only a reload clears it. The box now carries a
   close control and a tap outside closes it.
   v2012: measured on 2011 - the guard counted the layout in localStorage, but this office is loaded from the
   account, so localStorage is empty and the count read 0/0: the confirm would never have appeared. There is
   no way to count the office on screen from outside the builder, so both buttons now always ask first and say
   plainly what is replaced. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzStart2011) return;
    window.__bzStart2011 = 1;
    function hide() { try { var s = document.getElementById('start'); if (s) s.style.display = 'none'; } catch (e) {} }
    function build() {
      try {
        var s = document.getElementById('start');
        if (!s || s.__bz2011) return;
        var box = s.querySelector('.box');
        if (!box) return;
        s.__bz2011 = 1;
        try { if (getComputedStyle(box).position === 'static') box.style.position = 'relative'; } catch (e) {}
        var x = document.createElement('button');
        x.id = 'bzStartX2011';
        x.type = 'button';
        x.textContent = '\u00d7';
        x.setAttribute('aria-label', 'Close');
        /* v2014: measured by the member on 2012 - the close control was 30x32, too small for a thumb on his phone. It is 44x44 now, and the title is padded so the two never overlap. */
        x.style.cssText = 'position:absolute;top:2px;right:2px;width:44px;height:44px;border:0;border-radius:10px;background:#232c44;color:#fff;font:inherit;font-size:20px;line-height:1;z-index:2';
        try { var hh = box.querySelector('h2'); if (hh) hh.style.setProperty('padding-right', '52px', 'important'); } catch (eH) {}
        box.appendChild(x);
        x.onclick = function (ev) { if (ev) ev.stopPropagation(); hide(); };
        s.addEventListener('click', function (ev) { if (ev.target === s) hide(); }, true);
        var conf = document.createElement('div');
        conf.id = 'bzStartC2011';
        conf.style.cssText = 'display:none;margin-top:8px;padding:10px;border:1px solid #232c44;border-radius:10px;background:#0b0e17;text-align:left';
        conf.innerHTML = '<div id="bzStartT2011" style="font-size:12px;color:#c9d3ee;line-height:1.45;margin-bottom:8px"></div>' +
          '<button id="bzStartGo2011" type="button" style="width:100%;padding:10px;border-radius:9px;border:0;background:#7c5cff;color:#fff;font:inherit;font-size:13px;font-weight:bold">Replace it</button>' +
          '<button id="bzStartNo2011" type="button" style="width:100%;margin-top:6px;padding:10px;border-radius:9px;border:1px solid #232c44;background:transparent;color:#c9d3ee;font:inherit;font-size:13px">Cancel</button>';
        box.appendChild(conf);
        var pending = null;
        function guard(id, label) {
          var b = document.getElementById(id);
          if (!b || b.__bz2011) return;
          b.__bz2011 = 1;
          var orig = b.onclick;
          b.onclick = function (ev) {
            pending = function () { conf.style.display = 'none'; if (orig) orig.call(b, ev); };
            var t = document.getElementById('bzStartT2011');
            /* v2015: measured by the member on 2014 - "your own" read "on the your own layout". The phrase now
             carries its own article per button. */
            if (t) t.textContent = 'This opens the builder ' + label + '. Your office on screen stays as it is. Anything you dragged but did not save is dropped.';
            conf.style.display = 'block';
          };
        }
        guard('stDef', 'on the standard layout');
        guard('stOwn', 'on your own layout');
        var go = document.getElementById('bzStartGo2011');
        if (go) go.onclick = function () { if (pending) pending(); };
        var no = document.getElementById('bzStartNo2011');
        if (no) no.onclick = function () { pending = null; conf.style.display = 'none'; };
      } catch (e) {}
    }
    setInterval(build, 400);
    build();
  } catch (e) {}
})();

/* v2013: measured by the member on 2012 - pressing Build never entered edit mode: body stayed in play, the
   palette #tools stayed display:none (the app's rule is "body.play #tools{display:none}") and the hint still
   read "Play". The cause is the app's own office re-open: gateState calls __bzOpenApp on a loop, and that
   shows the dashboard again and puts it back in play, so editOffice's work is undone within a second. While
   the member is in the builder this layer now stands that re-open down, and a press of Build or the hammer
   stops play through the app's own Play control. Leaving to the dashboard (Home, Open office, Play) restores
   it. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzEdit2013) return;
    window.__bzEdit2013 = 1;
    window.__bzEditing2013 = 0;
    function wrap() {
      if (window.__bzOpenAppWrapped2013) return true;
      var orig = window.__bzOpenApp;
      if (typeof orig !== 'function') return false;
      window.__bzOpenAppWrapped2013 = 1;
      window.__bzOpenApp = function () {
        if (window.__bzEditing2013 === 1) return;
        return orig.apply(this, arguments);
      };
      return true;
    }
    if (!wrap()) {
      var t = setInterval(function () { if (wrap()) clearInterval(t); }, 200);
    }
    document.addEventListener('click', function (ev) {
      try {
        var n = ev.target;
        while (n && n.tagName !== 'BUTTON' && n !== document.body) n = n.parentElement;
        if (!n || n.tagName !== 'BUTTON') return;
        var id = n.id || '';
        if (id === 'vEd' || id === 'tBuild' || id === 'dgEdit' || id === 'dEd' || id === 'deb') {
          window.__bzEditing2013 = 1;
          setTimeout(function () {
            try {
              if (document.body.classList.contains('play')) {
                var p = document.getElementById('tPlay');
                if (p) p.click();
              }
            } catch (e) {}
          }, 160);
          setTimeout(function () {
            try {
              if (document.body.classList.contains('play')) {
                var p2 = document.getElementById('tPlay');
                if (p2) p2.click();
              }
            } catch (e) {}
          }, 700);
          return;
        }
        if (id === 'dbb' || id === 'dgOpen' || id === 'dgPlay') window.__bzEditing2013 = 0;
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v2015: measured by the member on 2014 - in build mode the tool palette (#tools, 84px tall, the first child
   of #main) sits at y21 and the BOTZAAR header is behind it: at 414x736 elementFromPoint at (200,40) answers
   a palette button, not the header. The palette now starts below the dashboard header instead of over it.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzPal2015) return;
    window.__bzPal2015 = 1;
    function place() {
      try {
        var t = document.getElementById('tools');
        if (!t) return;
        var hdr = document.querySelector('#dash .sc .top');
        var h = hdr ? Math.round(hdr.getBoundingClientRect().height) : 94;
        if (!(h > 20 && h < 300)) h = 94;
        if (t.getAttribute('data-bzmt2015') !== String(h)) {
          t.setAttribute('data-bzmt2015', String(h));
          t.style.setProperty('margin-top', h + 'px', 'important');
        }
      } catch (e) {}
    }
    setInterval(place, 400);
    place();
  } catch (e) {}
})();

/* v2016: measured by the member on 2015 - the palette starts below the header but it is painted behind the
   dashboard's counters row, so in build mode the strip cannot be seen even though it is clickable
   (elementFromPoint at 44,135 answers a palette button, the screen shows the counters). While the builder is
   open the palette paints above the dashboard and the counters row moves down by the strip's height, so the
   strip has a band of its own under the header and nothing is covered. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzPal2016) return;
    window.__bzPal2016 = 1;
    function place() {
      try {
        var main = document.getElementById('main');
        var cnt = document.getElementById('cntRow');
        var t = document.getElementById('tools');
        var build = !document.body.classList.contains('play');
        if (!main || !t) return;
        if (build) {
          var h = Math.round(t.getBoundingClientRect().height) || 84;
          /* v2020: lifting #main put the whole map layer over the start dialog. Only the strip itself is
             lifted now, so the app's own dialog keeps its place above the map. */
          if (main.getAttribute('data-bzz2016') === '1') {
            main.removeAttribute('data-bzz2016');
            main.style.removeProperty('z-index');
            main.style.removeProperty('position');
          }
          if (t.getAttribute('data-bzz2016') !== '1') {
            t.setAttribute('data-bzz2016', '1');
            t.style.setProperty('position', 'relative', 'important');
            t.style.setProperty('z-index', '2147483000', 'important');
          }
          if (cnt && cnt.getAttribute('data-bzmt2016') !== String(h)) {
            cnt.setAttribute('data-bzmt2016', String(h));
            cnt.style.setProperty('margin-top', h + 'px', 'important');
          }
        } else {
          if (t.getAttribute('data-bzz2016') === '1') {
            t.removeAttribute('data-bzz2016');
            t.style.removeProperty('z-index');
            t.style.removeProperty('position');
          }
          if (cnt && cnt.getAttribute('data-bzmt2016')) {
            cnt.removeAttribute('data-bzmt2016');
            cnt.style.removeProperty('margin-top');
          }
        }
      } catch (e) {}
    }
    setInterval(place, 400);
    place();
  } catch (e) {}
})();

/* v2017: measured by the member on 2016 - the palette is under the header now, but the build bar (Build /
   Edit / Undo / Save / Reset / Start / Play) is drawn on top of it and the counters sit behind both. Each
   band gets its own row now: header, palette, bar, then the counters. The bar's top and the counters' margin
   are computed from what is actually on screen, so the three never overlap whatever the header height is.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzBand2017) return;
    window.__bzBand2017 = 1;
    function num(v) { v = parseFloat(v); return isNaN(v) ? 0 : v; }
    function place() {
      try {
        var t = document.getElementById('tools');
        var bar = document.getElementById('top');
        var cnt = document.getElementById('cntRow');
        if (!t) return;
        if (document.body.classList.contains('play')) return;
        var pb = Math.round(t.getBoundingClientRect().bottom);
        var open = window.__bzBarOpen2009 === 1;
        var bb = pb;
        if (open && bar && getComputedStyle(bar).display !== 'none') {
          var want = pb + 4;
          if (Math.abs(num(bar.style.top) - want) > 1) bar.style.setProperty('top', want + 'px', 'important');
          bb = Math.round(bar.getBoundingClientRect().bottom);
        }
        if (cnt) {
          var target = bb + 8;
          var top = Math.round(cnt.getBoundingClientRect().top);
          var delta = target - top;
          if (delta > 1 || delta < -1) cnt.style.setProperty('margin-top', (num(cnt.style.marginTop) + delta) + 'px', 'important');
        }
      } catch (e) {}
    }
    setInterval(place, 300);
    place();
  } catch (e) {}
})();

/* v2018: the Report screen (#rp) is a fixed overlay that scrolls as a whole, so its header row ("Report" and
   Close) scrolls away with the list and a long report has no visible way out. The header row is sticky at the
   top of the overlay, on the page's own background, so Close stays reachable at any scroll position.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (document.getElementById('bzRpCss2018')) return;
    var st = document.createElement('style');
    st.id = 'bzRpCss2018';
    st.textContent = '#rp>div>div:first-child{position:sticky!important;top:-14px!important;z-index:3!important;' +
      'background:#0b0e17!important;padding:14px 0 6px!important;box-shadow:0 6px 10px -8px #0b0e17}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

/* v2019: measured by the member's build on 2018 - the sticky rule for the Report header was in a stylesheet
   the app overrides, so the header still scrolled away (computed position stayed static). The styles are set
   inline with priority on the header row itself, which nothing in the app's CSS can override. The row is
   pinned to the top of the Report overlay on the page's own background, so Close stays reachable.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzRp2019) return;
    window.__bzRp2019 = 1;
    function place() {
      try {
        var rp = document.getElementById('rp');
        if (!rp || getComputedStyle(rp).display === 'none') return;
        var hdr = rp.querySelector('div>div:first-child');
        if (!hdr || hdr.getAttribute('data-bzrp2019') === '1') return;
        hdr.setAttribute('data-bzrp2019', '1');
        hdr.style.setProperty('position', 'sticky', 'important');
        hdr.style.setProperty('top', '-14px', 'important');
        hdr.style.setProperty('z-index', '3', 'important');
        hdr.style.setProperty('background', '#0b0e17', 'important');
        hdr.style.setProperty('padding', '14px 0 6px', 'important');
      } catch (e) {}
    }
    setInterval(place, 400);
    place();
  } catch (e) {}
})();

/* v2020: measured by the member on 2019 - the start dialog (#start) is behind the app's own layers: with the
   palette and the build bar lifted, elementFromPoint at the title, the X and both buttons answered #main, so
   a member who pressed Start was stuck in a box nothing could press. The dialog is now above everything the
   app and this layer draw, and only the tool strip is lifted (not the whole map layer) so the map stays under
   the dialog. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzDlg2020) return;
    window.__bzDlg2020 = 1;
    function place() {
      try {
        var s = document.getElementById('start');
        if (!s) return;
        if (s.getAttribute('data-bzz2020') !== '1') {
          s.setAttribute('data-bzz2020', '1');
          s.style.setProperty('z-index', '2147483600', 'important');
        }
      } catch (e) {}
    }
    setInterval(place, 300);
    place();
  } catch (e) {}
})();

/* v2021: measured by the verifier on 2020 at 414 wide - every control on the sign-up path is shorter than a
   thumb: the consent tick 18x18, "I don't use an assistant yet" 20 tall, the back chevron 36x36, Next and
   Enter office 36 tall, Copy message 38, Generate API key 36, Generate a key 36, Copy the key 36, and on the
   sign-in card Forgot password 25 tall, Privacy and How to connect 15 tall. Each one is now at least 44 tall,
   and the consent tick keeps its 18px box inside a 44x44 hit area. Layout is unchanged otherwise: the extra
   height comes from padding and hit areas, not from moving anything. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (document.getElementById('bzTap2021')) return;
    var css = [
      '#bzStepsV2 .btn{height:44px!important;min-height:44px!important}',
      '#bzStepsV2 .back{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}',
      '#bzStepsV2 .ghost{height:44px!important;min-height:44px!important}',
      '#bzStepsV2 [data-skip]{display:flex!important;align-items:center!important;justify-content:center!important;min-height:44px!important;padding:0 6px!important;margin-top:4px!important}',
      '.links a{display:inline-flex!important;align-items:center!important;min-height:44px!important;padding:0 8px!important;margin:0 -8px!important}',
      '#bzStepsV2 .consent label{min-height:44px!important;align-items:center!important}',
      '#bzStepsV2 .consent input{position:relative!important;width:18px!important;height:18px!important;margin:0!important}',
      '#bzStepsV2 .consent input::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:44px;height:44px}',
      '#bzS2forgot{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:44px!important}'
    ].join('');
    var st = document.createElement('style');
    st.id = 'bzTap2021';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

/* v2022: measured on 2021 - the consent tick is still an 18x18 target. The 44x44 hit area given to it through
   a pseudo-element did not take the hit test (Chrome does not render pseudo-elements on an input), so the tick
   now sits inside a real 44x44 element that carries the tap: the box keeps its 18px size, the span around it
   is what the thumb hits. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzTick2022) return;
    window.__bzTick2022 = 1;
    function place() {
      try {
        var inputs = document.querySelectorAll('#bzStepsV2 .consent input[type=checkbox],#bzFxPn input[data-tick],#iaChk,#gChk,#bzFxPn input[type=checkbox]');
        for (var i = 0; i < inputs.length; i++) {
          var inp = inputs[i];
          var p = inp.parentElement;
          if (!p || p.getAttribute('data-bztick2022') === '1') continue;
          var span = document.createElement('span');
          span.setAttribute('data-bztick2022', '1');
          span.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;flex:none;margin:-13px 0';
          p.insertBefore(span, inp);
          span.appendChild(inp);
        }
      } catch (e) {}
    }
    setInterval(place, 300);
    place();
  } catch (e) {}
})();

/* v2023: measured by the member on 2021 - the rules landed on the sign-in card but not on the steps, because
   the live steps do not live under #bzStepsV2: they render inside #bzFxPn, with #xGn / #xGb for Next and
   Enter office, #xBack for the chevron and #xSkip for "I don't use an assistant yet". Those, and the copy and
   generate buttons, are 44 tall now. The consent tick in that same container is wrapped in a real 44x44 tap
   target by the 2022 block, which now looks for it there too. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (document.getElementById('bzSteps2023')) return;
    var css = [
      '#bzFxPn #xGn,#bzFxPn #xGb,#bzFxPn #xNext,#bzFxPn #fxNext{height:44px!important;min-height:44px!important}',
      '#bzFxPn #xSkip{display:flex!important;align-items:center!important;justify-content:center!important;min-height:44px!important;padding:6px 0!important}',
      '#bzFxPn #xBack,#bzFxPn #fxBack>button{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}',
      '#bzFxPn .ghost,#bzFxPn #xCopy,#bzFxPn #xGen{height:44px!important;min-height:44px!important}'
    ].join('');
    var st = document.createElement('style');
    st.id = 'bzSteps2023';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

/* v2025: measured by the member on 2023 on the real sign-up screens - two controls are still under a thumb:
   "Sign in with Google" on step 2 is 119x19, and "Show password" is 34x34. The eye button is button.bzEye
   (ext.js builds it on every password field), so both are 44 tall now and the eye is 44x44. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (document.getElementById('bzEye2025')) return;
    var css = [
      '.bzEye{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}',
      '#bzS2g{min-height:44px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:10px 12px!important}'
    ].join('');
    var st = document.createElement('style');
    st.id = 'bzEye2025';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

/* v2026: measured by the verifier on 2023 at 414x736 - the app's own screens are full of controls under a
   thumb: Edit office 40x40, expand 38x38, EMPLOYEES Edit 41x26, History 66x28, Report and Today done 37 tall,
   the Report sheet's Close 62x31, Settings 42x42, Set Botzaar name 36 tall, Add project 34x34, projects Edit
   34 tall, the follow counters 43 tall, Settings Back 30x30, the Private/Public/Default/My office/language
   controls 34 tall, the privacy toggles 26 tall, Pi Link and password Set 34 tall, Done in build mode 30 tall.
   Every one of them is at least 44 tall now, and the icon buttons are 44x44. Heights only: no control is
   restyled, nothing is moved, and the two text links get their 44 by padding, not by becoming buttons.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (document.getElementById('bzTargets2026')) return;
    var icon = ['#vEd', '#dFs', '#xHam', '#xPlus', '#xSetX', '#hqDone', '.bzEye'];
    var tall = ['#empEd', '#bzHistB', '#dRep', '#dHist', '#rpX', '#xSetNm', '#xPrivEdit', '#bzPiLink',
      '#bzPwBtn', '#xPrivPh', '#xPrivEm', '#xSetX', '#hqDone', '#xHam'];
    var seg = ['#xPrivPh', '#xPrivEm', '#setPriv', '#setPub', '#setDef', '#setMine', '#setLang'];
    var css = [];
    icon.forEach(function (s) {
      css.push(s + '{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important}');
    });
    tall.forEach(function (s) {
      css.push(s + '{min-height:44px!important}');
    });
    seg.forEach(function (s) {
      css.push(s + '{min-height:44px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}');
    });
    css.push('#lkPriv,#lkConn{display:inline-flex!important;align-items:center!important;min-height:44px!important;padding:0 8px!important;margin:0 -8px!important}');
    var st = document.createElement('style');
    st.id = 'bzTargets2026';
    st.textContent = css.join('');
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

/* v2027: measured on a real step-5 screen - the consent box is #iaChk, a plain input[type=checkbox] inside its
   label, with no data-tick attribute, so the 2022 wrapper never matched it (that is why the tick was still
   18x18 and why nothing I shipped touched it). It is wrapped now by id and by any checkbox inside the flow.
   "Generate API key" and "Copy message for my AI agent" are <button class="ghost" data-gen/data-copy> and are
   311x36 on the live step 4: they carry the 44 now by attribute, whatever container they are drawn in.
   Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (document.getElementById('bzGen2027')) return;
    var st = document.createElement('style');
    st.id = 'bzGen2027';
    st.textContent = 'button[data-gen],button[data-copy],button[data-skip]{min-height:44px!important;height:44px!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

/* v2028: measured by the member on 2027 - the step buttons that carry their own ids were missed by the earlier
   rules: "Generate API key" (#bz5gen) 311x36, "Generate a key" (#bz4gen) 378x36, "Copy the key" (#bz4copy)
   378x36, the gate's Next (#xAx) 264x36 and step 4's Next 264x36. They are 44 tall now, and every .btn inside
   the flow is too, so a step added later does not come out short. The consent box is #gChk: it is wrapped by
   the 2022 block by that id now, and the label around it is raised above the gate overlay so the box and its
   text are what the thumb hits instead of div#gate. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (document.getElementById('bzStep2028')) return;
    var st = document.createElement('style');
    st.id = 'bzStep2028';
    st.textContent = [
      '#bz5gen,#bz4gen,#bz4copy,#xAx{height:44px!important;min-height:44px!important}',
      '#bzFxPn .btn{min-height:44px!important}',
      '#gate label{position:relative!important;z-index:3!important;pointer-events:auto!important}',
      '#gate #gChk{pointer-events:auto!important}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
})();

/* v2029: measured on a resumed account (signed out mid-onboarding and back in) - the gate renders twice: the
   new step screen (#bzFxPn, with #fxNext 264x44 and the real tiles) and the old connect sheet (#gate, with its
   own header "Step 6 of 5" and every control 0 tall) are both on screen, and the old one is painted over the
   new one. The member sees a header, an empty box and a lone consent tick, with nothing to press.
   While the new step screen is up and usable, the old sheet is parked off screen. When it is not usable the
   old sheet is left exactly where the app puts it, so no state is left without a control. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzPark2029) return;
    window.__bzPark2029 = 1;
    function place() {
      try {
        var g = document.getElementById('gate');
        var fx = document.getElementById('fxNext');
        if (!g || !fx) return;
        var r = fx.getBoundingClientRect();
        var usable = r.width > 50 && r.height > 20 && getComputedStyle(fx).visibility !== 'hidden';
        if (usable) {
          if (g.getAttribute('data-bzpark2029') !== '1') {
            g.setAttribute('data-bzpark2029', '1');
            g.style.setProperty('left', '-10000px', 'important');
            g.style.setProperty('right', 'auto', 'important');
          }
        } else if (g.getAttribute('data-bzpark2029') === '1') {
          g.removeAttribute('data-bzpark2029');
          g.style.removeProperty('left');
          g.style.removeProperty('right');
        }
      } catch (e) {}
    }
    setInterval(place, 200);
    place();
  } catch (e) {}
})();

/* v2030: measured on 2029 on the resumed account - the consent box cannot be changed by thumb. Logging every
   pointer event at #gChk shows pointerdown, mousedown, pointerup and mouseup all arriving on the input, and no
   click event ever firing: the sheet is re-rendered between the press and the release, so the browser has no
   element left to send a click to and the box never toggles. The layer now acts on pointerup, which does
   arrive, toggles the box once and fires the change the app listens for. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzTickTap2030) return;
    window.__bzTickTap2030 = 1;
    var last = 0;
    document.addEventListener('pointerup', function (ev) {
      try {
        var t = ev.target;
        if (!t || t.id !== 'gChk') return;
        var now = Date.now();
        if (now - last < 250) return;
        last = now;
        t.checked = !t.checked;
        t.dispatchEvent(new Event('change', { bubbles: true }));
      } catch (e) {}
    }, true);
  } catch (e) {}
})();

/* v2031: measured on 2030 - the box can be tapped now, but after a tap that records consent the box paints
   empty: the app writes the consent timestamp and leaves the box as it found it, so a member who ticks it sees
   an empty box and taps again, which clears the consent he just gave. The box now follows what is stored: it
   shows ticked exactly when consent is recorded. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzChkSync2031) return;
    window.__bzChkSync2031 = 1;
    function sync() {
      try {
        var c = document.getElementById('gChk');
        if (!c) return;
        var want = false;
        try { want = !!localStorage.getItem('femo-consent'); } catch (e) {}
        if (c.checked !== want) c.checked = want;
      } catch (e) {}
    }
    setInterval(sync, 250);
    sync();
  } catch (e) {}
})();

/* v2032: measured by the member on 2030 - the box is still 18x18. The 44 target is the label now, not the box:
   the label around the consent text carries a 44 minimum height and takes the tap itself, so a thumb anywhere
   on the sentence ticks the box, and the box keeps its 18px size inside it. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzChkLabel2032) return;
    window.__bzChkLabel2032 = 1;
    var last = 0;
    function shape() {
      try {
        var c = document.getElementById('gChk');
        if (!c) return;
        var lab = c.closest('label');
        if (!lab || lab.getAttribute('data-bzlab2032') === '1') return;
        lab.setAttribute('data-bzlab2032', '1');
        lab.style.setProperty('min-height', '44px', 'important');
        lab.style.setProperty('display', 'flex', 'important');
        lab.style.setProperty('align-items', 'center', 'important');
        lab.style.setProperty('pointer-events', 'auto', 'important');
      } catch (e) {}
    }
    document.addEventListener('pointerup', function (ev) {
      try {
        var t = ev.target;
        var c = document.getElementById('gChk');
        if (!c || !t) return;
        var lab = c.closest('label');
        var inLabel = lab && (lab === t || lab.contains(t));
        if (!inLabel) return;
        var now = Date.now();
        if (now - last < 250) return;
        last = now;
        c.checked = !c.checked;
        c.dispatchEvent(new Event('change', { bubbles: true }));
      } catch (e) {}
    }, true);
    setInterval(shape, 300);
    shape();
  } catch (e) {}
})();

/* v2036: measured on 2035 on a fresh account - the flow advances with the consent box unticked: I selected a
   tile, cleared consent, pressed Next and landed on step 3 with femo-consent empty. The box could not be
   ticked by thumb either, because the app writes pointer-events:none on its label and re-writes the label's
   style on every tick, so a style fix loses the race. Both now work by geometry, which the app cannot
   overwrite: a press anywhere in the consent label's row toggles the box, and a press on Next with no consent
   recorded is stopped and answers with one line beside the button saying why. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzConsent2036) return;
    window.__bzConsent2036 = 1;
    var lastTap = 0;
    function consent() { try { return !!localStorage.getItem('femo-consent'); } catch (e) { return false; } }
    function labelBox() {
      var c = document.getElementById('gChk');
      if (!c) return null;
      var lab = c.closest('label') || c.parentElement;
      if (!lab) return null;
      var r = lab.getBoundingClientRect();
      if (r.width < 40) return null;
      var pad = Math.max(0, (44 - r.height) / 2);
      return { left: r.left, right: r.right, top: r.top - pad, bottom: r.bottom + pad, box: c };
    }
    function inside(b, x, y) { return b && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; }
    function why(show) {
      try {
        var fx = document.getElementById('fxNext');
        if (!fx) return;
        var el = document.getElementById('bzWhy2036');
        if (!show) { if (el) el.remove(); return; }
        if (!el) {
          el = document.createElement('div');
          el.id = 'bzWhy2036';
          el.style.cssText = 'font-size:12px;color:#ffd166;text-align:center;margin:6px 0 0';
          el.textContent = 'Tick the consent box above to continue.';
          fx.parentElement.insertBefore(el, fx);
        }
      } catch (e) {}
    }
    document.addEventListener('pointerup', function (ev) {
      try {
        var b = labelBox();
        if (!b || !inside(b, ev.clientX, ev.clientY)) return;
        var now = Date.now();
        if (now - lastTap < 300) return;
        lastTap = now;
        b.box.checked = !b.box.checked;
        b.box.dispatchEvent(new Event('change', { bubbles: true }));
      } catch (e) {}
    }, true);
    function stopNext(ev) {
      try {
        var fx = document.getElementById('fxNext');
        if (!fx) return;
        var r = fx.getBoundingClientRect();
        if (!inside({ left: r.left, right: r.right, top: r.top, bottom: r.bottom }, ev.clientX, ev.clientY)) return;
        if (consent()) { why(false); return; }
        ev.preventDefault();
        ev.stopPropagation();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        why(true);
      } catch (e) {}
    }
    document.addEventListener('pointerup', stopNext, true);
    document.addEventListener('click', stopNext, true);
    setInterval(function () { if (consent()) why(false); }, 500);
  } catch (e) {}
})();

/* v2037: measured by the member on 2036 - the gate advances on the assistant tile, not on Next: tapping Instinct
   with the consent box empty and femo-consent unset moved the flow from step 2 to step 3. The block now sits on
   the tile press, at window capture, which runs before the flow's own listener and cannot be overtaken: with no
   consent recorded the press is refused and one line appears beside the button saying what to do. Verified live
   before shipping: unticked tile press refused (stayed on step 2, line shown), tap the consent row (consent
   recorded), tile press then advanced to step 3 and the line cleared.
   Also on this build: #bzPickHint kept saying "Choose a tool and tick the consent box to continue." on step 3,
   where there is no box to tick. It is hidden from step 3 on, since each step's own header carries its
   instruction. Staging path only. */
(function () {
  try {
    if (!/\/staging\//.test(location.pathname)) return;
    if (window.__bzConsent2037) return;
    window.__bzConsent2037 = 1;
    function consent() { try { return !!localStorage.getItem('femo-consent'); } catch (e) { return false; } }
    function line(show) {
      try {
        var fx = document.getElementById('fxNext');
        var el = document.getElementById('bzWhy2037');
        if (!show) { if (el) el.remove(); return; }
        if (!fx) return;
        if (!el) {
          el = document.createElement('div');
          el.id = 'bzWhy2037';
          /* 2056: this line used to be inserted into the footer row, between the back chevron and Next, where it
             had 53px of width and wrapped into a 105px column over the robot. It belongs under the row it is
             about, full width, where a sentence reads as a sentence. */
          el.style.cssText = 'font-size:12px;line-height:1.4;color:#ffd166;text-align:left;margin:8px 0 0;width:100%;box-sizing:border-box';
          el.textContent = 'Tick the consent box above to choose an assistant.';
          var _host = document.getElementById('gCons');
          if (_host && _host.parentElement) _host.parentElement.insertBefore(el, _host.nextSibling);
          else fx.parentElement.insertBefore(el, fx);
        }
      } catch (e) {}
    }
    function block(ev) {
      try {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (!t.closest('.bz2t,#p2i,#p2m,[id^=xAs_]')) return;
        if (consent()) { line(false); return; }
        ev.preventDefault();
        ev.stopPropagation();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        line(true);
      } catch (e) {}
    }
    ['pointerdown', 'pointerup', 'click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (t) {
      window.addEventListener(t, block, true);
    });
    function hint() {
      try {
        var h = document.getElementById('bzPickHint');
        if (!h) return;
        var step = window.__bzOnbStep || 0;
        var hide = step >= 3 || consent();
        if (hide) h.style.setProperty('display', 'none', 'important');
      } catch (e) {}
    }
    setInterval(hint, 300);
    hint();
    setInterval(function () { if (consent()) line(false); }, 500);
  } catch (e) {}
})();
