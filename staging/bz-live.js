// Cutover client: reads answer from D1, writes go to Firestore first and are then mirrored to D1.
// Why writes still go to Firestore: it is what makes the switch one line to undo. Revert the import
// and the app is exactly as it is today, with every write made in the meantime already in Firestore.
//
// Every reference is built twice, once for D1 and once for Firestore, and the pair travels together.
// That is what lets a failed D1 read fall back to the same query on Firestore instead of failing:
// a D1 reference cannot be handed to the Firestore SDK.

import * as F from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import * as D from './bz-d1.js?v=dffa3dde36';

let DB = null;
let FDB = null;
/* STAGING v353: D1ONLY was used on every write in this module but never declared anywhere, so every
   write through the cutover client threw "D1ONLY is not defined" - the agent link, the inbox document
   and everything else that writes. The switch is off unless a page sets window.__bzD1Only, which is
   the behaviour the header of this file describes: writes go to Firestore and are mirrored to D1. */
const D1ONLY = (() => { try { return window.__bzD1Only === true; } catch (e) { return false; } })();

export function getFirestore(app) {
  FDB = F.getFirestore(app);
  try { DB = D.getFirestore(app); } catch (e) { DB = null; }
  return FDB;
}

const tag = (inner, alt) => ({ __bz: true, inner, alt: alt || inner });
const isTag = (x) => !!(x && x.__bz);
const innerOf = (x) => (isTag(x) ? x.inner : x);
const altOf = (x) => (isTag(x) ? x.alt : x);
const pathOf = (x) => {
  const i = innerOf(x);
  if (!i) return '';
  return i.__path || i.path || (i._query && i._query.path && i._query.path.canonicalString && i._query.path.canonicalString()) || '';
};

function note(name, e) {
  try { (window.__bzMirror = window.__bzMirror || []).push(name + ': ' + ((e && e.code) || e) + ' | ' + ((e && e.message) || '')); } catch (x) {}
}

function fDocFromPath(path) {
  const parts = String(path).split('/').filter(Boolean);
  return F.doc(FDB, parts[0], ...parts.slice(1));
}

export function collection(parent, ...parts) {
  return tag(D.collection(DB, ...parts), F.collection(FDB, ...parts));
}

export function doc(parent, ...parts) {
  if (isTag(parent)) {
    const p = pathOf(parent);
    const path = [p, ...parts.filter(Boolean)].join('/');
    return tag(D.doc(DB, ...path.split('/')), fDocFromPath(path));
  }
  const path = parts.filter(Boolean).join('/');
  return tag(D.doc(DB, ...path.split('/')), fDocFromPath(path));
}

export function where(...args) { return { __bzC: 'where', args }; }
export function orderBy(...args) { return { __bzC: 'orderBy', args }; }
export function limit(...args) { return { __bzC: 'limit', args }; }

export function query(ref, ...cs) {
  const build = (mod) => cs.map((c) => (c && c.__bzC ? mod[c.__bzC](...c.args) : c));
  return tag(D.query(innerOf(ref), ...build(D)), F.query(altOf(ref), ...build(F)));
}

async function readD(name, dCall, fCall) {
  try {
    return await dCall();
  } catch (e) {
    note('read-fallback ' + name, e);
    /* STAGING: Firestore is not a fallback here. It is refused and slow on staging, and falling back to it
       is what turned a read that arrived a moment early into a 30-second stall and then a refusal on
       screen. Ask D1 once more instead, and let the caller see the error if it still fails. */
    if (STAGING) {
      try {
        await new Promise(function (r9) { setTimeout(r9, 350); });
        return await dCall();
      } catch (e2) {
        note('read-retry-failed ' + name, e2);
        throw e2;
      }
    }
    return await fCall();
  }
}

export function getDoc(ref) {
  /* v2172: the same two connect documents, read from Firestore first. Nothing else changes store. */
  if (FIRE_FIRST_DOC.test(pathOf(ref))) return F.getDoc(altOf(ref)).catch(() => D.getDoc(innerOf(ref)));
  // A document D1 does not hold is not an error there, but today's app would still find it in
  // Firestore (the directory's RTDB copy can lag), so a miss asks Firestore the same way a failure does.
  return readD('get ' + pathOf(ref), async () => {
    const got = await D.getDoc(innerOf(ref));
    if (!got || typeof got.exists !== 'function' || got.exists()) return got;
    if (STAGING) return got;
    const fb = await F.getDoc(altOf(ref));
    if (fb && typeof fb.exists === 'function' && fb.exists()) note('read-fallback miss ' + pathOf(ref), { code: 'not-in-d1' });
    return fb;
  }, () => F.getDoc(altOf(ref)));
}

export function getDocFromServer(ref) {
  const p = pathOf(ref);
  /* v2172: Firestore first for the two connect documents, D1 only if Firestore itself fails. */
  if (FIRE_FIRST_DOC.test(p)) return F.getDocFromServer(altOf(ref)).catch(() => (D.getDocFromServer ? D.getDocFromServer(innerOf(ref)) : D.getDoc(innerOf(ref))));
  return readD('get ' + p, () => (D.getDocFromServer ? D.getDocFromServer(innerOf(ref)) : D.getDoc(innerOf(ref))), () => F.getDocFromServer(altOf(ref)));
}

/* v681 STAGING: the app asks for its counts with getCountFromServer, and this module never exported it,
   so every count fell back to listing up to 80 documents per card. The count is routed to Firestore, which
   is where the post documents it counts are written first; a caller that cannot count still gets the old
   list path, because ext.js checks for the function before using it. */
export function getCountFromServer(q) {
  if (typeof F.getCountFromServer !== 'function') return Promise.reject(new Error('no-count-support'));
  return F.getCountFromServer(altOf(q));
}

export function getDocs(q) {
  // v925: the documents a query returns carried a bare {id, path} as their ref, so any delete or update built
  // from one went to Firestore as an object it does not accept and was refused. The account-delete sweep deletes
  // exactly that way, so every collection it read back reported "could not be removed". Each ref is now the same
  // D1-and-Firestore pair every other reference in this file is, so it can be deleted through either side.
  //
  // Carried on top of v925: an empty D1 answer is not proof the query has no matches, because a document that
  // exists only in Firestore reads as empty here. Firestore is asked the same query and its answer is preferred
  // when it has rows. Both answers are tagged the same way, so a sweep that deletes through either side still
  // gets a reference Firestore accepts.
  const tagAll = (s) => {
    try {
      const arr = (s && s.docs) || [];
      for (const d of arr) {
        try { if (d && d.ref && d.ref.path) d.ref = tag(d.ref, fDocFromPath(d.ref.path)); } catch (e) {}
      }
    } catch (e) {}
    return s;
  };
  return readD('query ' + pathOf(q), async () => {
    const got = tagAll(await D.getDocs(innerOf(q)));
    const n = (got && typeof got.size === 'number') ? got.size : 0;
    if (n > 0) return got;
    if (STAGING) return got;
    let fb = null;
    try { fb = tagAll(await F.getDocs(altOf(q))); }
    catch (e) { note('fallback-failed ' + pathOf(q), e); return got; }
    if (fb && fb.size > 0) { note('read-fallback empty ' + pathOf(q), { code: 'd1-empty' }); return fb; }
    return got;
  }, () => F.getDocs(altOf(q)).catch((e) => { note('fallback-failed ' + pathOf(q), e); throw e; }));
}

/* v951: the Firestore fallback is a last resort with a hard cap, never a loop. Firestore's free quota
   is what took the site down in December, so a stall may fall back a small fixed number of times per
   session with a long floor between attempts, and after that the office stays usable with the counters
   late. Every fallback is counted and written to the log, because a fallback means D1 stalled. */
const STAGING = (typeof window !== 'undefined') && /stage/i.test(window.__bzD1Api || '');
const FB_MAX = STAGING ? 0 : 2, FB_FLOOR_MS = 120000;
function fbAllowed() {
  const n = window.__bzFbFallbacks || 0, last = window.__bzFbLast || 0;
  if (n >= FB_MAX) return false;
  if (last && Date.now() - last < FB_FLOOR_MS) return false;
  return true;
}
function fbTake(why, path) {
  if (!fbAllowed()) {
    note('fallback-capped ' + path, { code: why || 'stall' });
    try { if (window.bzLog) window.bzLog('live', 'fallback capped at ' + (window.__bzFbFallbacks || 0) + ' for this session, staying on D1'); } catch (x) {}
    return false;
  }
  window.__bzFbFallbacks = (window.__bzFbFallbacks || 0) + 1;
  window.__bzFbLast = Date.now();
  try { if (window.bzLog) window.bzLog('live', 'd1 stalled (' + (why || 'error') + '), firestore fallback ' + window.__bzFbFallbacks + '/' + FB_MAX); } catch (x) {}
  return true;
}
/* 1693: an agent posts its updates straight to Firestore at inbox/<key>/events - that is the documented
   path in connect.html - and nothing copies them into D1. The office listened to D1 only and fell back to
   Firestore only on an ERROR, so an update that lived in Firestore alone was never seen. The office now
   listens to both for that one path and merges them by document id, so an event that exists in both shows
   once (Firestore's copy wins, it is the one the agent wrote). */
function mergeEventSnaps(a, b) {
  const map = new Map();
  const add = (sn) => { try { const list = (sn && sn.docs) || []; list.forEach((d) => { const id = (d && d.id) || (d && d.ref && d.ref.id); if (id) map.set(id, d); }); } catch (e) {} };
  add(a); add(b);
  const docs = Array.from(map.values());
  return { docs: docs, size: docs.length, empty: docs.length === 0, metadata: { fromCache: false, hasPendingWrites: false },
    forEach(fn) { docs.forEach((d) => fn(d)); }, docChanges() { return []; } };
}
export function onSnapshot(ref, cb, err, opts) {
  const path = pathOf(ref);
  if (/^inbox\/[^/]+\/events$/.test(path)) {
    let d1 = null, fb = null, stopped = false;
    const emit = () => { if (stopped) return; try { if (typeof cb === 'function') cb(mergeEventSnaps(d1, fb)); } catch (e) { try { if (err) err(e); } catch (x) {} } };
    let u1 = function () {}, u2 = function () {};
    try { u1 = D.onSnapshot(innerOf(ref), (s) => { d1 = s; emit(); }, (e) => { try { window.bzLog && window.bzLog('events', 'D1 listen ' + ((e && e.code) || e)); } catch (x) {} }, opts); } catch (e) {}
    try { u2 = F.onSnapshot(altOf(ref), (s) => { fb = s; emit(); }, (e) => { try { window.bzLog && window.bzLog('events', 'Firestore listen ' + ((e && e.code) || e)); } catch (x) {} }); } catch (e) {}
    return function () { stopped = true; try { u1 && u1(); } catch (e) {} try { u2 && u2(); } catch (e) {} };
  }
  /* D1ONLY: no subscription is opened at all. The caller gets one snapshot from D1 and a no-op
     unsubscribe, so nothing can hold a Firestore listener open while the switch is on. */
  if (D1ONLY) {
    try { window.__bzNoSub = (window.__bzNoSub || 0) + 1; window.__bzNoSubLast = path; } catch (x) {}
    let stop = false;
    Promise.resolve().then(() => D.getDoc(innerOf(ref))).then((sn) => {
      if (!stop && typeof cb === 'function') cb(sn);
    }).catch((e) => { note('listen-off ' + path, e); if (typeof err === 'function') err(e); });
    return function () { stop = true; };
  }
  try {
    return D.onSnapshot(innerOf(ref), cb, (e) => {
      note('listen ' + path, e);
      if (!fbTake((e && e.code) || 'error', path)) { try { if (err) err(e); } catch (x) {} return function () {}; }
      try { return F.onSnapshot(altOf(ref), cb, err); } catch (x) { if (err) err(x); }
    });
  } catch (e) {
    note('listen ' + path, e);
    if (!fbTake((e && e.code) || 'error', path)) { try { if (err) err(e); } catch (x) {} return function () {}; }
    return F.onSnapshot(altOf(ref), cb, err);
  }
}

/* v955 STAGING: a refused mirror is never silent. The write already landed in Firestore, so the
   member sees nothing - which is exactly why a mirror that fails on every write could go unnoticed
   while the D1 copy fell further behind. Every refusal is counted, and the first one of a session
   is written to the log with its path and code. */
function mirrorFail(name, e) {
  note(name, e);
  try {
    window.__bzMirrorFail = (window.__bzMirrorFail || 0) + 1;
    window.__bzMirrorFailLast = { at: Date.now(), name: name, code: (e && e.code) || String(e) };
    if (window.__bzMirrorFail === 1 && window.bzLog) {
      window.bzLog('mirror', 'D1 mirror refused: ' + name + ' (' + ((e && e.code) || e) + ') - the write is in Firestore only');
    }
  } catch (x) {}
}
function mirror(name, fn) {
  try {
    const p = fn();
    if (p && p.catch) p.catch((e) => mirrorFail(name, e));
  } catch (e) { mirrorFail(name, e); }
}

/* STAGING: relationship rows, handle claims and the account record are written straight to D1.
   Firestore refuses a follow row (its rules only allow a pending row) and the staging project's
   Firestore copy is not the store the app reads back from, so a follow written to Firestore first
   never reached D1 at all - the button said "Not sent" and nothing was stored. The same is true of
   a handle claim: the row the follow rule checks for was never created. And the same is true of the
   account record: users/{uid} was written Firestore first, so the row was still missing when the next
   screen read it back and the app said "Could not read your account just now". */
/* 1691: agents/ and inbox/ join the D1-native paths. They were the only two documents written on every
   page load, and they took the Firestore-first branch, so each load spent Firestore quota for nothing:
   the same two documents, same values, rewritten each time. They are read D1-first like the rest. */
/* 1692: agents/ and inbox/ are matched as DOCUMENTS only. 1691 matched the prefix, so the subcollection
   inbox/<key>/events - the path agents post their updates to - became D1-native too, and the office read
   D1 for events that only exist in Firestore. The two documents are native; their events are not. */
/* v2172: agents/<key> and inbox/<key> are the two documents the connect flow needs, and connect.html's
   documented endpoint reads them from Firestore. While they were D1-native (1691) the app wrote them to
   D1 only, so every member's key was refused at that endpoint. They are Firestore-first again, and the
   non-native branch of setDoc/updateDoc/deleteDoc still mirrors them into D1, so the office's own
   queries keep seeing them. */
const D1_NATIVE = /^(?:(?:follows|handles|users|posts)\/)/;
/* v2172: and their READS go to Firestore first. readD asks D1 first and falls back only when the D1 call
   throws, and a D1 "no such document" is an answer, not a throw, so removing them from D1_NATIVE above
   would still have left every read - including the mint's own confirmation - answered by D1. This list is
   exactly the two connect documents and nothing else. */
const FIRE_FIRST_DOC = /^(?:agents|inbox)\/[^/]+$/;
/* S4 cutover: posts, comments, likes and shares are written to D1 first, and every such write is
   still mirrored into Firestore for the length of the cutover window, so a member on a cached old
   client keeps working and a revert to a Firestore-reading build loses nothing. Turning the window
   off is deleting posts from this pattern. */
const D1_MIRROR = /^posts\//;
/* v1425 STAGING: handles/ is D1-native, and the publicProjects rule decides whether the caller owns the
   name by reading handles/<handle> IN FIRESTORE. A handle claimed only in D1 left that document missing,
   and every project save was denied with "Missing or insufficient permissions". The rule is right; the
   document is what was missing. Every handles/ write now goes to D1 as before AND to Firestore, and a
   rename deletes the old document from both. One write per handle per session: the follow flows re-write
   the member's own handle row on every friend action, and those repeats are skipped here. */
const isHandle = (p) => /^handles\//.test(String(p || ''));
const handleSeen = new Set();
function handleMirror(path, data, opts) {
  try {
    if (opts && opts.merge && handleSeen.has(path)) return Promise.resolve();
    handleSeen.add(path);
    return F.setDoc(fDocFromPath(path), data, opts || {}).catch((e) => {
      handleSeen.delete(path);
      note('handle mirror ' + path, e);
      if (window.bzLog) window.bzLog('mirror', 'Firestore handle mirror refused: ' + path + ' (' + ((e && e.code) || e) + ')');
    });
  } catch (e) {
    note('handle mirror ' + path, e);
    return Promise.resolve();
  }
}
function handleMirrorDelete(path) {
  try { return F.deleteDoc(fDocFromPath(path)).catch(() => {}); } catch (e) { return Promise.resolve(); }
}
const d1Native = (p) => D1_NATIVE.test(String(p || ''));
export async function setDoc(ref, data, opts) {
  if (D1ONLY || d1Native(pathOf(ref))) {
    const p = pathOf(ref);
    const r = await D.setDoc(D.doc(DB, ...p.split('/')), data, opts);
    if (isHandle(p)) await handleMirror(p, data, opts);
    if (D1_MIRROR.test(p)) mirror('set ' + p, () => F.setDoc(fDocFromPath(p), data, opts || {}));
    return r;
  }
  const r = await F.setDoc(altOf(ref), data, opts);
  mirror('set ' + pathOf(ref), () => D.setDoc(D.doc(DB, ...pathOf(ref).split('/')), data, opts));
  return r;
}

export async function updateDoc(ref, data) {
  if (D1ONLY || d1Native(pathOf(ref))) {
    const p = pathOf(ref);
    const r = await D.updateDoc(D.doc(DB, ...p.split('/')), data);
    if (isHandle(p)) await handleMirror(p, data, { merge: true });
    if (D1_MIRROR.test(p)) mirror('update ' + p, () => F.updateDoc(fDocFromPath(p), data));
    return r;
  }
  const r = await F.updateDoc(altOf(ref), data);
  mirror('update ' + pathOf(ref), () => D.updateDoc(D.doc(DB, ...pathOf(ref).split('/')), data));
  return r;
}

export async function deleteDoc(ref) {
  /* v2174: the two connect documents are deleted from BOTH stores, always. Firestore first, because that is
     the store the documented endpoint and the rules read, and a Firestore refusal that only means the
     document is not there (permission-denied is what the rules answer for a missing document, not-found
     is the SDK's own) is treated as already gone, not as a failure. D1 is deleted as well and is not
     optional: a leftover D1 row for a dead key would be returned by the load path's inbox query, and the
     member would be shown a key that no longer works. If either store cannot be cleared, this throws, so
     the mint stops at delete-previous-key and says so instead of leaving a dead key behind. */
  const _fp = pathOf(ref);
  if (FIRE_FIRST_DOC.test(_fp)) {
    const _gone = (e) => { const c = (e && e.code) || ''; return c === 'permission-denied' || c === 'not-found'; };
    let _fsOk = false, _fsErr = null;
    try { await F.deleteDoc(altOf(ref)); _fsOk = true; }
    catch (e) { _fsErr = e; if (_gone(e)) _fsOk = true; else note('delete firestore ' + _fp, e); }
    let _d1Ok = false, _d1Err = null;
    for (let _i = 0; _i < 2 && !_d1Ok; _i++) {
      try { await D.deleteDoc(D.doc(DB, ..._fp.split('/'))); _d1Ok = true; }
      catch (e) { _d1Err = e; note('delete d1 ' + _fp, e); }
    }
    if (_fsOk && _d1Ok) return;
    throw (_d1Ok ? _fsErr : _d1Err) || new Error('delete failed');
  }
  if (D1ONLY || d1Native(_fp)) {
    const p = pathOf(ref);
    const r = await D.deleteDoc(D.doc(DB, ...p.split('/')));
    if (D1_MIRROR.test(p)) mirror('delete ' + p, () => F.deleteDoc(fDocFromPath(p)));
    if (isHandle(p)) { handleSeen.delete(p); await handleMirrorDelete(p); }
    return r;
  }
  const r = await F.deleteDoc(altOf(ref));
  mirror('delete ' + pathOf(ref), () => D.deleteDoc(D.doc(DB, ...pathOf(ref).split('/'))));
  return r;
}

export async function addDoc(col, data) {
  if (D1ONLY) return D.addDoc(D.collection(DB, ...pathOf(col).split('/').filter(Boolean)), data);
  const ref = await F.addDoc(altOf(col), data);
  mirror('add ' + ref.path, () => D.setDoc(D.doc(DB, ...ref.path.split('/')), data));
  return ref;
}
