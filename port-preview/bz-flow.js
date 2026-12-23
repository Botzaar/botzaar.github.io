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
