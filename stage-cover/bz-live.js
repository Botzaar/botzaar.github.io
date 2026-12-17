// Cutover client: reads answer from D1, writes go to Firestore first and are then mirrored to D1.
// Why writes still go to Firestore: it is what makes the switch one line to undo. Revert the import
// and the app is exactly as it is today, with every write made in the meantime already in Firestore.
//
// Every reference is built twice, once for D1 and once for Firestore, and the pair travels together.
// That is what lets a failed D1 read fall back to the same query on Firestore instead of failing:
// a D1 reference cannot be handed to the Firestore SDK.

import * as F from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import * as D from './bz-d1.js';

let DB = null;
let FDB = null;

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

/* v173 STAGING: reads answer from D1 only.

   Firestore reads are what the free quota refuses (429 RESOURCE_EXHAUSTED on every read, the
   service account included), so a read that fell back to Firestore was not a rescue: it was the
   same failure one round trip later, with the member waiting. A document D1 does not hold is a
   miss here, a document it holds is the answer, and a D1 error is an error the app can name.
   Writes still go to Firestore first and are mirrored to D1, exactly as before. */
function d1Read(name, path) {
  try {
    const C = (window.__bzD1Reads = window.__bzD1Reads || { n: 0, paths: [] });
    C.n++;
    if (C.paths.length < 200) C.paths.push(name + ' ' + path);
  } catch (e) {}
}

/* v174 STAGING: four places in the app do not use the reader above - they build a Firestore REST
   URL by hand and fetch a member's own document. That was a second way to Firestore, invisible to
   this file, and today it answers 429 to the member's own token. They now call window.__bzUserDoc,
   which asks the Worker and hands back the same shape they already parse ({ok, status, json()}). */
function faux(status, body) {
  return {
    ok: status === 200,
    status: status,
    json: function () { return Promise.resolve(body || {}); },
  };
}

export async function rawUserDoc(uid) {
  const id = String(uid || '');
  if (!id) return faux(0);
  d1Read('get', 'users/' + id);
  try {
    const s = await D.getDoc(D.doc(DB, 'users', id));
    if (!s || typeof s.exists !== 'function' || !s.exists()) return faux(404);
    const d = s.data() || {};
    const fields = {};
    for (const k of Object.keys(d)) {
      const v = d[k];
      if (typeof v === 'string') fields[k] = { stringValue: v };
      else if (typeof v === 'number') fields[k] = { integerValue: String(v) };
      else if (typeof v === 'boolean') fields[k] = { booleanValue: v };
      else fields[k] = { stringValue: JSON.stringify(v) };
    }
    return faux(200, { fields: fields });
  } catch (e) {
    note('rawUserDoc ' + id, e);
    return faux(0);
  }
}
try { window.__bzUserDoc = rawUserDoc; } catch (e) {}

export function getDoc(ref) {
  const path = pathOf(ref);
  d1Read('get', path);
  return D.getDoc(innerOf(ref));
}

export function getDocFromServer(ref) {
  const path = pathOf(ref);
  d1Read('get', path);
  return D.getDocFromServer ? D.getDocFromServer(innerOf(ref)) : D.getDoc(innerOf(ref));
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
  /* v173 STAGING: the query's answer is D1's answer, empty included. See the note above getDoc. */
  d1Read('query', pathOf(q));
  return D.getDocs(innerOf(q)).then(tagAll);
}

/* v951: the Firestore fallback is a last resort with a hard cap, never a loop. Firestore's free quota
   is what took the site down in December, so a stall may fall back a small fixed number of times per
   session with a long floor between attempts, and after that the office stays usable with the counters
   late. Every fallback is counted and written to the log, because a fallback means D1 stalled. */
const FB_MAX = 2, FB_FLOOR_MS = 120000;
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
/* v173 STAGING: a live view is D1's polling listener and nothing else. A listener that fell back
   to a refused Firestore read showed the member an empty office and no way to know why. */
/* v187: the live feed can run on the worker's socket instead of a listener, behind one flag so it flips back in a
   single line. The listener stays untouched underneath: flag off, socket refused, or socket closed all fall back to it.
   Protocol agreed with the worker: {t:"snapshot",events,at,n} first, then {t:"event",event,at,n}; {t:"ping"} gets
   {t:"pong"}. A drop falls back to GET /live/<box> on a slow poll, never a reconnect loop. */
var BZ_WS_ON = (function(){try{return window.__bzLiveWS!==false;}catch(e){return true;}})();
var BZ_WS_URL = 'wss://botzaar-api.femotest1.workers.dev/live/';
var BZ_WS_API = 'https://botzaar-api.femotest1.workers.dev/live/';
function wsBoxFor(path){
  try{var m=/^inbox\/([^\/]+)\/events$/.exec(String(path||''));return m?m[1]:'';}catch(e){return '';}
}
function wsSubscribe(box, cb, err){
  var closed=false, ws=null, poll=0;
  function emitSnapshot(events, at, n){
    try{ var docs=(events||[]).map(function(e){ return { id: e.id || (e.key||''), data: function(){ return e; }, exists: function(){ return true; } }; });
      cb({ docs: docs, size: docs.length, empty: docs.length===0, forEach: function(f){ docs.forEach(f); }, metadata:{ fromCache:false }, __ws:{at:at,n:n} }); }catch(x){}
  }
  function startPoll(){
    if(closed)return;
    clearInterval(poll);
    poll=setInterval(function(){
      if(closed)return;
      fetch(BZ_WS_API+box).then(function(r){return r.ok?r.json():null;}).then(function(j){
        if(j&&j.t==='snapshot'){ emitSnapshot(j.events,j.at,j.n); }
      }).catch(function(){});
    }, 8000);
  }
  function connect(){
    if(closed)return;
    try{ ws=new WebSocket(BZ_WS_URL+box); }catch(e){ startPoll(); return; }
    ws.onmessage=function(ev){ try{
      var m=JSON.parse(ev.data||'{}');
      if(m.t==='snapshot'){ emitSnapshot(m.events,m.at,m.n); }
      else if(m.t==='event'){ emitSnapshot([m.event],m.at,m.n); }
    }catch(e){} };
    ws.onopen=function(){ clearInterval(poll); try{window.bzLog&&window.bzLog('live','ws open');}catch(e){} };
    ws.onclose=function(){ if(closed)return; try{window.bzLog&&window.bzLog('live','ws closed, polling');}catch(e){} startPoll(); };
    ws.onerror=function(){ try{ if(ws)ws.close(); }catch(e){} };
  }
  connect();
  var ka=setInterval(function(){ try{ if(ws&&ws.readyState===1)ws.send(JSON.stringify({t:'ping'})); }catch(e){} },25000);
  return function(){ closed=true; clearInterval(poll); clearInterval(ka); try{ if(ws)ws.close(); }catch(e){} };
}
export function onSnapshot(ref, cb, err) {
  var path=pathOf(ref);
  d1Read('listen', path);
  if(BZ_WS_ON){
    var box=wsBoxFor(path);
    if(box) return wsSubscribe(box, cb, err);
  }
  return D.onSnapshot(innerOf(ref), cb, (e) => { note('listen ' + path, e); try { if (err) err(e); } catch (x) {} });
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

export async function setDoc(ref, data, opts) {
  const r = await F.setDoc(altOf(ref), data, opts);
  mirror('set ' + pathOf(ref), () => D.setDoc(D.doc(DB, ...pathOf(ref).split('/')), data, opts));
  return r;
}

export async function updateDoc(ref, data) {
  const r = await F.updateDoc(altOf(ref), data);
  mirror('update ' + pathOf(ref), () => D.updateDoc(D.doc(DB, ...pathOf(ref).split('/')), data));
  return r;
}

export async function deleteDoc(ref) {
  const r = await F.deleteDoc(altOf(ref));
  mirror('delete ' + pathOf(ref), () => D.deleteDoc(D.doc(DB, ...pathOf(ref).split('/'))));
  return r;
}

export async function addDoc(col, data) {
  const ref = await F.addDoc(altOf(col), data);
  mirror('add ' + ref.path, () => D.setDoc(D.doc(DB, ...ref.path.split('/')), data));
  return ref;
}
