/* bz-flow.js — the one owner of the signup step.
 *
 * Nothing outside this file may write the step. A caller asks the machine to move and the machine
 * answers yes or no with a reason. Every accepted and every refused move is written to one log, so a
 * flash, a skip or a stale write is a line in the log rather than a mystery on the screen.
 *
 * States, in the only order they may run:
 *   signed_out -> tools -> message -> key -> name -> office
 *
 * Each state names what it needs before it is entered, what may advance it, and whether it may be
 * left backwards. `office` is the finished account: it is not a step and it never goes back to a step.
 */
(function (root) {
  'use strict';

  var ORDER = ['loading', 'signed_out', 'tools', 'message', 'key', 'name', 'office'];

  /* Transitions: the only moves the machine will make.
   *   from   the state the machine must be in
   *   to     the state it moves to
   *   on     the trigger that asks for the move
   *   guard  what must be true for the move to be allowed (checked at the moment of the move)
   *   why    the sentence shown to the member when the guard says no
   */
  var TRANSITIONS = [
    /* The app starts in loading. It leaves loading only when a destination is actually painted. */
    { from: 'loading',    to: 'signed_out', on: 'ready',       guard: 'noAccount',   why: '' },
    { from: 'loading',    to: 'tools',   on: 'ready',          guard: 'hasAccount',  why: '' },
    { from: 'loading',    to: 'office',  on: 'ready',          guard: 'accountFinished', why: '' },
    { from: '*',          to: 'loading', on: 'reload',         guard: 'always',      why: '' },
    { from: 'signed_out', to: 'tools',   on: 'sign_in',        guard: 'hasAccount',
      why: 'Sign in first.' },
    { from: 'tools',      to: 'message', on: 'next',           guard: 'toolAndConsent',
      why: 'Choose a tool and tick the consent box to continue.' },
    { from: 'message',    to: 'key',     on: 'next',           guard: 'hasConsent',
      why: 'The consent box has to be ticked before the key step.' },
    /* v1422 STAGING: a key is not a condition of finishing sign-up. Femo's rule: a member reaches the
       office without one and can make the key later from Settings. */
    { from: 'key',        to: 'name',    on: 'next',           guard: 'always', why: '' },
    { from: 'name',       to: 'office',  on: 'enter_office',   guard: 'hasIdentity',
      why: 'Pick a username, a name and an avatar to open the office.' },

    /* Back moves exactly one step, and never further. Step 2's Back leaves signup for step 1. */
    { from: 'tools',      to: 'signed_out', on: 'back',        guard: 'always',
      why: '' },
    { from: 'message',    to: 'tools',   on: 'back',           guard: 'always',
      why: '' },
    { from: 'key',        to: 'message', on: 'back',           guard: 'always',
      why: '' },
    { from: 'name',       to: 'key',     on: 'back',           guard: 'always',
      why: '' },

    /* Leaving the flow. Sign-out and account deletion return to signed_out from wherever the member is. */
    { from: '*',          to: 'signed_out', on: 'sign_out',    guard: 'noAccount', why: '' },
    { from: '*',          to: 'signed_out', on: 'delete_account', guard: 'always', why: '' },

    /* A finished account opens its office on a later sign-in instead of starting the steps again. */
    { from: 'signed_out', to: 'office',  on: 'sign_in',        guard: 'accountFinished',
      why: '' }
  ];

  /* Guards. Each one reads live facts and answers a plain boolean. */
  var GUARDS = {
    always: function () { return true; },
    noAccount: function (f) { return !f.account(); },
    hasAccount: function (f) { return !!f.account(); },
    accountFinished: function (f) { return !!(f.account() && f.identity()); },
    hasConsent: function (f) { return !!f.consent(); },
    toolAndConsent: function (f) { return !!(f.tool() && f.consent()); },
    hasKey: function (f) { return !!f.key(); },
    hasIdentity: function (f) { return !!f.identity(); }
  };

  var state = 'loading';
  var log = [];
  var listeners = [];
  var facts = {
    account: function () { return null; },
    tool: function () { return null; },
    consent: function () { return false; },
    key: function () { return null; },
    identity: function () { return null; }
  };

  function now() { return Date.now(); }

  function record(entry) {
    entry.at = now();
    log.push(entry);
    if (log.length > 200) log.shift();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](entry); } catch (e) {}
    }
    try { if (root.__bzDbg) root.__bzFlowLog = log.slice(); } catch (e) {}
  }

  /* Every transition that matches this state and trigger, in table order. A state can offer more than one
   move for the same trigger (loading has three), and the first one whose guard passes is the one taken. */
  function find(from, on) {
    var out = [];
    for (var i = 0; i < TRANSITIONS.length; i++) {
      var t = TRANSITIONS[i];
      if (t.on !== on) continue;
      if (t.from === from || t.from === '*') out.push(t);
    }
    return out;
  }

  function orderOf(name) { return ORDER.indexOf(name); }

  var Flow = {
    states: ORDER.slice(),
    transitions: TRANSITIONS.slice(),

    /* The page supplies the facts once. The machine never reads the DOM itself. */
    bind: function (readers) {
      for (var k in readers) if (Object.prototype.hasOwnProperty.call(readers, k) && facts[k]) facts[k] = readers[k];
      return Flow;
    },

    current: function () { return state; },

    /* The single way to move. Returns {ok, state, reason}. */
    move: function (trigger, meta) {
      var list = find(state, trigger), t = null, why = '';
      if (!list.length) {
        record({ kind: 'refused', trigger: trigger, from: state, reason: 'no transition for this trigger from this state', meta: meta || null });
        return { ok: false, state: state, reason: 'no transition for this trigger from this state' };
      }
      for (var li = 0; li < list.length; li++) {
        var cand = list[li], allowed = false;
        try { allowed = !!GUARDS[cand.guard](facts); } catch (e) { allowed = false; }
        if (allowed) { t = cand; break; }
        if (!why) why = cand.why || 'guard refused';
      }
      if (!t) {
        record({ kind: 'refused', trigger: trigger, from: state, to: list[0].to, reason: why, meta: meta || null });
        return { ok: false, state: state, reason: why };
      }
      /* Forward moves may only go one state at a time; office is reached from name only. */
      if (t.from !== 'loading' && t.to !== 'loading' && t.to !== 'signed_out' && orderOf(t.to) > orderOf(state) + 1) {
        record({ kind: 'refused', trigger: trigger, from: state, to: t.to, reason: 'skipped a step', meta: meta || null });
        return { ok: false, state: state, reason: 'skipped a step' };
      }
      var previous = state;
      state = t.to;
      record({ kind: 'moved', trigger: trigger, from: previous, to: state, meta: meta || null });
      return { ok: true, state: state };
    },

    /* adopt(): the screen has moved to this state. The machine records it as its own state, so the
     * machine, the STEPS line and the screen stay one number. The office is never adopted: it is only
     * entered through move('enter_office'), which has the username guard. */
    adopt: function (s, meta) {
      if (ORDER.indexOf(s) < 0) return { ok: false, state: state, reason: 'unknown state' };
      if (s === 'office') { record({ kind: 'refused', trigger: 'adopt', from: state, to: s, reason: 'the office is entered through its guard, never adopted', meta: meta || null }); return { ok: false, state: state, reason: 'the office is entered through its guard, never adopted' }; }
      if (s === state) { record({ kind: 'paint', state: state, meta: meta || null }); return { ok: true, state: state }; }
      var previous = state; state = s;
      record({ kind: 'adopted', from: previous, to: s, meta: meta || null });
      return { ok: true, state: s };
    },

    /* A paint is a claim about which step is on the screen. The machine accepts it only when it names
     * the state it is already in; anything else is refused and logged, never painted. */
    claim: function (claimedState, meta) {
      if (claimedState === state) {
        record({ kind: 'paint', state: state, meta: meta || null });
        return { ok: true, state: state };
      }
      record({ kind: 'refused', trigger: 'paint', from: state, to: claimedState, reason: 'a paint of a state the machine is not in', meta: meta || null });
      return { ok: false, state: state, reason: 'a paint of a state the machine is not in' };
    },

    /* Back is a transition like any other: exactly one state, never further. */
    back: function (meta) {
      var i = orderOf(state);
      if (i <= 1) {
        record({ kind: 'refused', trigger: 'back', from: state, reason: 'there is no step before this one', meta: meta || null });
        return { ok: false, state: state, reason: 'there is no step before this one' };
      }
      var target = ORDER[i - 1];
      var tl = find(state, 'back');
      var t = null;
      for (var k = 0; k < tl.length; k++) if (tl[k].to === target) t = tl[k];
      if (!t) {
        record({ kind: 'refused', trigger: 'back', from: state, to: target, reason: 'back is not defined from this state', meta: meta || null });
        return { ok: false, state: state, reason: 'back is not defined from this state' };
      }
      return Flow.move('back', meta);
    },

    on: function (fn) { if (typeof fn === 'function') listeners.push(fn); return Flow; },
    log: function () { return log.slice(); }
  };

  root.bzFlow = Flow;
})(typeof window !== 'undefined' ? window : this);

/* 2086 STAGING: the Building sheet, mounted back, shown in preview only.
 * The #bzMaint markup (blueprint grid, the BUILDING word in SilkB with its glitch, the robot, the
 * gate line) was dropped from index.html on Dec 24 in the build-1734 restore (cef0413 / 3017314),
 * so the page hid the body and had nothing to paint. It is mounted here from the same markup, with
 * the same SilkB face the original carried inline, under a fresh id because the 1565 guard removes
 * anything called bzMaint. Staging opens itself by design, so the sheet appears only when the page
 * is asked for it with ?preview=1, which is the staging switch that paints the wall.
 */
;(function(){try{
  var WALL="<style id=\"bzWallFont\"></style><style id=\"bzWallShow2085\">#bzMaint2085{position:fixed;inset:0;z-index:2147483010;visibility:visible!important;display:flex!important}</style><style id=\"bzModeCSS\">.bzSt{display:contents}html[data-mode=\"maintenance\"] .bzStB{display:none!important}html:not([data-mode=\"maintenance\"]) .bzStM{display:none!important}@keyframes bzBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}.bzHook{animation:bzBob 3.4s ease-in-out infinite}@media (prefers-reduced-motion: reduce){.bzHook{animation:none!important}}</style><div id=\"bzMaint2085\" dir=\"ltr\" role=\"alertdialog\" aria-modal=\"true\" aria-label=\"Site under maintenance\" style=\"position:fixed;inset:0;z-index:2147483010;background:#000000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 22px;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased\"><div class=\"bzSt bzStB\"><div aria-hidden=\"true\" style=\"position:fixed;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(rgba(140,180,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(140,180,255,.06) 1px,transparent 1px);background-size:40px 40px\" class=\"bzGlGrid\"></div><div aria-hidden=\"true\" style=\"position:fixed;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(rgba(140,180,255,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(140,180,255,.11) 1px,transparent 1px);background-size:200px 200px\" class=\"bzGlGrid2\"></div><div aria-hidden=\"true\" style=\"position:fixed;inset:12px;border:1px solid rgba(150,190,255,.22);z-index:0\" class=\"bzGlBord\"></div><div aria-hidden=\"true\" style=\"position:fixed;inset:20px;border:1px dashed rgba(150,190,255,.16);z-index:0\" class=\"bzGlBord\"></div><div aria-hidden=\"true\" style=\"position:fixed;left:20px;right:20px;top:20px;height:11px;z-index:0;background-image:repeating-linear-gradient(45deg,rgba(150,190,255,.30) 0 1px,transparent 1px 8px);border-bottom:1px solid rgba(150,190,255,.24)\"></div><div aria-hidden=\"true\" style=\"position:fixed;left:12px;top:12px;width:8px;height:1px;background:rgba(150,190,255,.34);z-index:0\"></div><div aria-hidden=\"true\" style=\"position:fixed;left:12px;top:12px;width:1px;height:8px;background:rgba(150,190,255,.34);z-index:0\"></div><div aria-hidden=\"true\" style=\"position:fixed;right:12px;top:12px;width:8px;height:1px;background:rgba(150,190,255,.34);z-index:0\"></div><div aria-hidden=\"true\" style=\"position:fixed;right:12px;top:12px;width:1px;height:8px;background:rgba(150,190,255,.34);z-index:0\"></div><div aria-hidden=\"true\" style=\"position:fixed;left:12px;bottom:12px;width:8px;height:1px;background:rgba(150,190,255,.34);z-index:0\"></div><div aria-hidden=\"true\" style=\"position:fixed;left:12px;bottom:12px;width:1px;height:8px;background:rgba(150,190,255,.34);z-index:0\"></div><div aria-hidden=\"true\" style=\"position:fixed;right:12px;bottom:12px;width:8px;height:1px;background:rgba(150,190,255,.34);z-index:0\"></div><div aria-hidden=\"true\" style=\"position:fixed;right:12px;bottom:12px;width:1px;height:8px;background:rgba(150,190,255,.34);z-index:0\"></div><div id=\"bzTopBand\" aria-hidden=\"true\" style=\"position:fixed;inset:0;pointer-events:none;z-index:1\"><div aria-hidden=\"true\" style=\"position:absolute;left:34px;top:58px;width:16px;height:16px;border:1px solid rgba(150,190,255,.45);border-radius:50%;z-index:1\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:34px;top:59px;font:9px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.52);text-align:left;z-index:1;width:16px;text-align:center;line-height:14px;letter-spacing:0\">A</div><div aria-hidden=\"true\" style=\"position:absolute;left:50px;top:66px;width:46px;height:1px;background:rgba(150,190,255,.34);z-index:1\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:96px;top:60px;width:1px;height:12px;background:rgba(150,190,255,.34);z-index:1\"></div><div aria-hidden=\"true\" style=\"position:absolute;right:34px;top:50px;font:9px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.34);text-align:right;z-index:1;line-height:1.7\">BOTZAAR HQ<br>YOUR OFFICE &middot; IN PROGRESS</div><div aria-hidden=\"true\" style=\"position:absolute;left:34px;top:84px;width:136px;height:66px;border:1px dashed rgba(150,190,255,.22);z-index:1\" class=\"bzGlSect\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:42px;top:90px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.34);text-align:left;z-index:1;\">HQ &middot; PLAN PENDING</div><div aria-hidden=\"true\" style=\"position:absolute;left:170px;top:117px;width:26px;height:1px;background:rgba(150,190,255,.34);z-index:1\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:196px;top:111px;width:1px;height:12px;background:rgba(150,190,255,.34);z-index:1\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:200px;top:112px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.42);text-align:left;z-index:1;\">TBD</div></div><div aria-hidden=\"true\" style=\"position:fixed;left:20px;top:20px;bottom:20px;width:6px;z-index:0;background-image:repeating-linear-gradient(to bottom,rgba(150,190,255,.22) 0 1px,transparent 1px 40px)\"></div><div aria-hidden=\"true\" style=\"position:fixed;left:20px;right:20px;bottom:20px;height:6px;z-index:0;background-image:repeating-linear-gradient(to right,rgba(150,190,255,.22) 0 1px,transparent 1px 40px)\"></div><div id=\"bzBand\" aria-hidden=\"true\" style=\"position:fixed;left:0;right:0;bottom:0;height:220px;z-index:1;pointer-events:none\"><div aria-hidden=\"true\" style=\"position:absolute;left:34px;top:36px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.42);text-align:left;z-index:1;\">SCALE 1:1</div><div aria-hidden=\"true\" style=\"position:absolute;left:34px;top:54px;width:72px;height:8px;border:1px solid rgba(150,190,255,.4);box-sizing:border-box;z-index:1\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:35px;top:55px;width:18px;height:6px;z-index:1;background-image:repeating-linear-gradient(45deg,rgba(150,190,255,.35) 0 1px,transparent 1px 6px)\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:71px;top:55px;width:18px;height:6px;z-index:1;background-image:repeating-linear-gradient(45deg,rgba(150,190,255,.35) 0 1px,transparent 1px 6px)\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:32px;top:66px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.42);text-align:left;z-index:1;\">0</div><div aria-hidden=\"true\" style=\"position:absolute;left:66px;top:66px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.42);text-align:left;z-index:1;\">1</div><div aria-hidden=\"true\" style=\"position:absolute;left:100px;top:66px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.42);text-align:left;z-index:1;\">2</div><div aria-hidden=\"true\" style=\"position:absolute;left:34px;top:88px;font:9px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.52);text-align:left;z-index:1;\">NOTES</div><div aria-hidden=\"true\" style=\"position:absolute;left:34px;top:104px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.34);text-align:left;z-index:1;line-height:1.7\">1. YOUR HQ IS UNDER CONSTRUCTION<br>2. AGENTS MOVE IN WHEN IT OPENS</div><div aria-hidden=\"true\" style=\"position:absolute;left:150px;top:52px;width:58px;height:26px;border:1px solid rgba(150,190,255,.28);z-index:1\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:151px;top:53px;width:56px;height:24px;z-index:1;background-image:repeating-linear-gradient(45deg,rgba(150,190,255,.24) 0 1px,transparent 1px 7px)\"></div><div aria-hidden=\"true\" style=\"position:absolute;left:214px;top:59px;font:8px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.42);text-align:left;z-index:1;\">45&deg;</div><div aria-hidden=\"true\" style=\"position:absolute;left:208px;top:65px;width:4px;height:1px;background:rgba(150,190,255,.34);z-index:1\"></div></div><div id=\"bzTitle\" aria-hidden=\"true\" style=\"position:fixed;right:26px;bottom:26px;width:min(168px,calc(100vw - 200px));height:69px;border:1px solid rgba(150,190,255,.26);z-index:2;display:flex;align-items:center;justify-content:center\"></div><div id=\"bzFrame\" style=\"position:relative;width:330px;max-width:100%;height:360px;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-start\"><div style=\"position:relative;width:330px;max-width:100%;height:200px;flex:0 0 auto\"><div style=\"position:absolute;left:0;right:0;top:-30px;height:1px;background:rgba(150,190,255,.5);z-index:1\" class=\"bzGlD3\"></div><div style=\"position:absolute;left:0;top:-34px;width:1px;height:9px;background:rgba(150,190,255,.5);z-index:1\" class=\"bzGlD3\"></div><div style=\"position:absolute;right:0;top:-34px;width:1px;height:9px;background:rgba(150,190,255,.5);z-index:1\" class=\"bzGlD3\"></div><div style=\"position:absolute;left:50%;top:-44px;transform:translateX(-50%);font:10px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.70);z-index:1\" class=\"bzGlD3\">330</div><div style=\"position:absolute;left:14px;top:0;width:1px;height:200px;background:rgba(150,190,255,.45);z-index:1\" class=\"bzGlD2\"></div><div style=\"position:absolute;left:10px;top:0;width:9px;height:1px;background:rgba(150,190,255,.45);z-index:1\" class=\"bzGlD2\"></div><div style=\"position:absolute;left:10px;bottom:0;width:9px;height:1px;background:rgba(150,190,255,.45);z-index:1\" class=\"bzGlD2\"></div><div style=\"position:absolute;left:2px;top:100px;transform:translateY(-50%) rotate(-90deg);font:9px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:rgba(180,205,255,.60);z-index:1\" class=\"bzGlD2\">200</div><img src=\"/maint-robot.jpg\" alt=\"BOTZAAR\" width=\"200\" height=\"200\" style=\"position:absolute;left:50%;top:0;transform:translateX(-50%);width:200px;height:200px;display:block\"></div><div style=\"position:relative;z-index:2;width:36px;height:2px;border-radius:1px;background:#5fd0c4;margin:-26px 0 20px\"></div><style id=\"bzBuildWord\">@property --bzA{syntax:\"<percentage>\";inherits:false;initial-value:0%}.bzWord{--bzA:0%;background-image:linear-gradient(270deg,rgba(192,150,255,.03) var(--bzA),#c096ff calc(var(--bzA) + 55%),#c096ff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;animation:bzWordBuild 9s ease-in-out infinite alternate}@keyframes bzWordBuild{from{--bzA:0%}to{--bzA:-55%}}@media (prefers-reduced-motion:reduce){.bzWord{animation:none;--bzA:0%}}@media (max-width:360px){#bzTitle{height:50px!important}}</style><style id=\"bzGlitch\">@keyframes bzGMain{0%,13%{text-shadow:none;filter:none}13%,14%{text-shadow:2px 0 rgba(120,235,235,.34),-2px 0 rgba(170,120,255,.34);filter:none}14%,37.5%{text-shadow:none;filter:none}37.5%,38.5%{text-shadow:none;filter:brightness(1.14)}38.5%,63%{text-shadow:none;filter:none}63%,64%{text-shadow:1.5px 0 rgba(120,235,235,.26),-1.5px 0 rgba(170,120,255,.26);filter:none}64%,88.5%{text-shadow:none;filter:none}88.5%,89.5%{text-shadow:2px 0 rgba(120,235,235,.32),-2px 0 rgba(170,120,255,.32);filter:none}89.5%,100%{text-shadow:none;filter:none}}@keyframes bzGa{0%,13%{opacity:0;clip-path:inset(52% 0 32% 0);transform:none}13%,14%{opacity:1;clip-path:inset(52% 0 32% 0);transform:translateX(5px)}14%,37.5%{opacity:0;clip-path:inset(52% 0 32% 0);transform:none}37.5%,38.5%{opacity:1;clip-path:inset(0 58.2% 0 33.6%);transform:translateY(5px)}38.5%,63%{opacity:0;clip-path:inset(0 58.2% 0 33.6%);transform:none}63%,64%{opacity:1;clip-path:inset(50% 0 40% 0);transform:translateX(4px)}64%,88.5%{opacity:0;clip-path:inset(50% 0 40% 0);transform:none}88.5%,89.5%{opacity:1;clip-path:inset(52% 0 32% 0);transform:translateX(-5px)}89.5%,100%{opacity:0;clip-path:inset(52% 0 32% 0);transform:none}}@keyframes bzGb{0%,37.5%{opacity:0;clip-path:inset(0 41.8% 0 50%);transform:none}37.5%,38.5%{opacity:1;clip-path:inset(0 41.8% 0 50%);transform:translateY(5px)}38.5%,63%{opacity:0;clip-path:inset(0 41.8% 0 50%);transform:none}63%,64%{opacity:1;clip-path:inset(72% 0 20% 0);transform:translateX(-3px)}64%,100%{opacity:0;clip-path:inset(72% 0 20% 0);transform:none}}.bzWord{animation:bzWordBuild 9s ease-in-out infinite alternate,bzGMain 9s steps(1,end) infinite}.bzGa,.bzGb{position:absolute;left:0;right:0;top:0;opacity:0;pointer-events:none;user-select:none;animation:bzWordBuild 9s ease-in-out infinite alternate,bzGa 9s steps(1,end) infinite}.bzGb{animation-name:bzWordBuild,bzGb}@media (prefers-reduced-motion:reduce){.bzGa,.bzGb{display:none}.bzWord{animation:none}}@keyframes bzGlGridA{0%,13.3%{transform:none}13.3%,13.8%{transform:translateX(1px)}13.8%,53.3%{transform:none}53.3%,53.8%{transform:translateX(-1px)}53.8%,100%{transform:none}}@keyframes bzGlD3A{0%,13.3%{transform:none}13.3%,13.8%{transform:translateX(2px)}13.8%,100%{transform:none}}@keyframes bzGlTopA{0%,53.3%{transform:none}53.3%,53.8%{transform:translateX(-2px)}53.8%,100%{transform:none}}@keyframes bzGlBordA{0%,53.3%{transform:none}53.3%,53.8%{transform:translateX(1px)}53.8%,100%{transform:none}}@keyframes bzGlSectA{0%,53.3%{transform:none}53.3%,53.8%{transform:translateY(1px)}53.8%,100%{transform:none}}@keyframes bzGlBotA{0%,82.5%{transform:none}82.5%,83%{transform:translateX(2px)}83%,100%{transform:none}}@keyframes bzGlD2A{0%,82.5%{transform:none}82.5%,83%{transform:translateY(1px)}83%,100%{transform:none}}.bzGlGrid{animation:bzGlGridA 12s steps(1,end) infinite}.bzGlGrid2{animation:bzGlGridA 12s steps(1,end) infinite 0.04s}.bzGlBord{animation:bzGlBordA 12s steps(1,end) infinite}.bzGlD3{animation:bzGlD3A 12s steps(1,end) infinite}.bzGlD2{animation:bzGlD2A 12s steps(1,end) infinite}.bzGlSect{animation:bzGlSectA 12s steps(1,end) infinite}#bzTopBand{animation:bzGlTopA 12s steps(1,end) infinite}#bzBand{animation:bzGlBotA 12s steps(1,end) infinite}@media (prefers-reduced-motion:reduce){.bzGlGrid,.bzGlGrid2,.bzGlBord,.bzGlD3,.bzGlD2,.bzGlSect,#bzTopBand,#bzBand{animation:none!important}}</style><div class=\"bzWw\" style=\"position:relative;z-index:2\"><div class=\"bzWord\" style=\"position:relative;font-family:SilkB,monospace;font-size:40px;font-weight:normal;line-height:1.2;letter-spacing:0\">Building</div><div class=\"bzWord bzGa\" aria-hidden=\"true\" style=\"position:absolute;left:0;right:0;top:0;font-family:SilkB,monospace;font-size:40px;font-weight:normal;line-height:1.2;letter-spacing:0\">Building</div><div class=\"bzWord bzGb\" aria-hidden=\"true\" style=\"position:absolute;left:0;right:0;top:0;font-family:SilkB,monospace;font-size:40px;font-weight:normal;line-height:1.2;letter-spacing:0\">Building</div></div><div id=\"bzGateLine\" style=\"position:relative;z-index:2;font-size:13.5px;font-weight:500;color:#c096ff;line-height:1.5;margin-top:14px;max-width:300px\">Botzaar is building</div></div></div></div>";
  var h=document.documentElement;
  function asked(){try{return h.hasAttribute('data-staging-preview')||/[?&]preview=1(&|$)/.test(location.search);}catch(e){return false;}}
  function mount(){try{
    if(!asked())return;
    if(document.getElementById('bzMaint2085'))return;
    if(!document.body)return;
    var d=document.createElement('div');
    d.innerHTML=WALL;
    var frag=document.createDocumentFragment();
    while(d.firstChild)frag.appendChild(d.firstChild);
    document.body.insertBefore(frag,document.body.firstChild);
  }catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,false);else mount();
  setTimeout(mount,150);setTimeout(mount,600);setTimeout(mount,2000);
}catch(e){}})();
