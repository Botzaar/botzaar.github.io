// Botzaar data client: the same calls the app already makes (doc, collection, query, where,
// orderBy, limit, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, onSnapshot),
// answered by the Botzaar API on Cloudflare Workers + D1 instead of Firestore.
// Sign-in stays Firebase Auth; the ID token travels with every request.

import { getAuth } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const API = (typeof window !== 'undefined' && window.__bzD1Api) || 'https://botzaar-api-stage.femotest2.workers.dev';
let AUTH = null;
let AUTH_WAIT = null;

export function getFirestore(app) {
  try { AUTH = getAuth(app); } catch (e) { AUTH = null; }
  /* 2244: mint the token as soon as the app hands us its auth, so the first comments read does not have
     to wait for sign-in to settle and then for the id token before it can ask the server anything. */
  try {
    let _w = 0;
    const _warm = function () {
      token().then(function (t) { if (!t && ++_w < 20) setTimeout(_warm, 1500); }, function () { if (++_w < 20) setTimeout(_warm, 1500); });
    };
    setTimeout(_warm, 500);
  } catch (e) {}
  return { __bzD1: true, app };
}

function authReady() {
  if (AUTH) return Promise.resolve(AUTH);
  if (!AUTH_WAIT) {
    AUTH_WAIT = new Promise((res) => {
      const t = setInterval(() => { if (AUTH) { clearInterval(t); res(AUTH); } }, 50);
      setTimeout(() => { clearInterval(t); res(AUTH); }, 10000);
    });
  }
  return AUTH_WAIT;
}
/* authReady resolves as soon as the auth OBJECT exists, and token() then finds no currentUser and
   answers '' at once - which is the 0ms token wait behind every bare request. Wait for a signed-in
   USER instead, bounded, so a genuinely public read still goes out when nobody is signed in. */
function userReady(ms) {
  const limit = ms || 3000;
  return new Promise(function (res) {
    const t0 = Date.now();
    const t = setInterval(function () {
      let u = null;
      try { u = AUTH && AUTH.currentUser; } catch (e) {}
      if (u || Date.now() - t0 > limit) { clearInterval(t); res(u || null); }
    }, 50);
  });
}

/* 641: one token per page load. token() used to ask the auth service on every data call, and on a fresh
   session that ask can take seconds: the READT line measured 2s for the first call and 6.9s for the second,
   which is the 6s cap expiring, the request going out unauthenticated, a 401, and a retry. The token is now
   fetched once, shared by every call while it is fresh, and only a 401 may throw it away. The 6s race stays
   as the last resort it was meant to be. */
let TOK = '', TOK_AT = 0, TOK_P = null, TOK_DROP_AT = 0, TOK_DROP_N = 0, TOK_EMPTY_N = 0;
const TOK_TTL_MS = 240000;
/* 706: instrumentation only, no behaviour change. token() answers with an empty string on five different
   paths and the member sees the same dash whichever one it was. One line per empty answer names the path,
   and says whether a token was already held at entry, how old it was, whether another mint was in flight,
   and how long ago tokenDrop() ran - so one load says whether this was a mint that failed, a mint that
   raced out, or a token thrown away by somebody else's 401. */
function _tokEmpty(reason, entry, extra) {
  try {
    TOK_EMPTY_N++;
    const now = Date.now();
    console.log('[bz-tok-empty] ' + JSON.stringify({
      r: reason,
      n: TOK_EMPTY_N,
      tokSet: entry ? entry.tokSet : (TOK ? 1 : 0),
      tokAge: entry ? entry.tokAge : (TOK ? (now - TOK_AT) : -1),
      pInFlight: entry ? entry.pInFlight : 0,
      dropAgo: TOK_DROP_AT ? (now - TOK_DROP_AT) : -1,
      dropN: TOK_DROP_N,
      at: Math.round((typeof performance !== 'undefined' && performance.now) ? performance.now() : now)
    }) + (extra ? (' ' + extra) : ''));
  } catch (e) {}
}
/* 2244: the page can hold two copies of this module - ext.js imports it with a build query and the app's
   own compat path imports it with a content hash - and only the copy that had getFirestore(app) called on
   it has AUTH. The other copy minted no token, so its reads went out with no credential and the worker
   answered "sign in required". Ask the app's own signed-in user for the token before giving up. */
async function tokenFallback() {
  try {
    const u = (window.__bz && window.__bz.user && window.__bz.user());
    if (u && typeof u.getIdToken === 'function') {
      const t = await u.getIdToken();
      if (t) return String(t);
    }
  } catch (e) {}
  try {
    const m = await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js');
    const a2 = m.getAuth();
    if (a2 && a2.currentUser && typeof a2.currentUser.getIdToken === 'function') {
      const t = await a2.currentUser.getIdToken();
      if (t) return String(t);
    }
  } catch (e) {}
  return '';
}
function token() {
  if (TOK && (Date.now() - TOK_AT) < TOK_TTL_MS) return Promise.resolve(TOK);
  if (TOK_P) return TOK_P;
  const _E = { tokSet: TOK ? 1 : 0, tokAge: TOK ? (Date.now() - TOK_AT) : -1, pInFlight: 0 };
  TOK_P = (async function () {
    try {
      const a = await authReady();
      if (!a) { const _tf = await tokenFallback(); if (_tf) { TOK = _tf; TOK_AT = Date.now(); return _tf; } _tokEmpty('no-auth', _E); return ''; }
      /* STAGING: a read issued in the moment between signing in and the session being restored went out with
         no token, came back refused as unauthenticated, and the app showed that refusal to the member as a
         failed account read. Wait for the session to be decided once, then ask for the token. */
      try { if (a.authStateReady) await a.authStateReady(); } catch (e) {}
      const u = a && a.currentUser;
      if (!u) { const _tf = await tokenFallback(); if (_tf) { TOK = _tf; TOK_AT = Date.now(); return _tf; } _tokEmpty('no-user', _E); return ''; }
      let _timedOut = false;
      try {
        const t = await Promise.race([
          u.getIdToken(),
          new Promise(function (res) { setTimeout(function () { _timedOut = true; res(''); }, 6000); })
        ]);
        if (t) { TOK = String(t); TOK_AT = Date.now(); return t; }
        const _tf = await tokenFallback();
        if (_tf) { TOK = _tf; TOK_AT = Date.now(); return _tf; }
        _tokEmpty(_timedOut ? 'race-timeout' : 'idtoken-empty', _E, 'uid=' + String(u.uid || '').slice(0, 10));
        return '';
      } catch (e) { _tokEmpty('idtoken-threw', _E, 'msg=' + String((e && (e.code || e.message)) || e).slice(0, 60)); return ''; }
    } catch (e) { _tokEmpty('auth-threw', _E, 'msg=' + String((e && e.message) || e).slice(0, 60)); return ''; }
  })().then(function (t) { TOK_P = null; return t; }, function () { TOK_P = null; _tokEmpty('promise-rejected', _E); return ''; });
  return TOK_P;
}
function tokenDrop() { TOK = ''; TOK_AT = 0; TOK_DROP_AT = Date.now(); TOK_DROP_N++; }

function errOf(res) {
  const e = new Error(res.message || res.error || 'failed');
  e.code = res.error === 'permission-denied' ? 'permission-denied' : (res.error || 'failed');
  return e;
}

/* v951: a request that never answers is not an error and never will be, so it is given a deadline.
   Without one, a stalled connection (what iOS does to a request it suspends) hung here for ever and
   the live feed simply never arrived. */
const CALL_TIMEOUT_MS = 8000;
async function call(ops, attempt) {
  attempt = attempt || 0;
  /* 642: instrumentation only - the token wait and the request round trip are timed separately, so one reload
     says which of the two is the slow part. Every attempt records its own line. */
  const _t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  let t = await token();
  /* The first requests of a boot used to go out with no credential, because token() answers with an
     empty string until sign-in resolves. The worker answered them unauthenticated and the page painted
     that empty answer as if it were the truth: a dash where a follower count belongs, "No comments yet"
     over a post that has comments. Wait for auth once here, in the one place every request passes
     through, rather than retrying per caller. If the token is still empty after that, send it and let
     the refusal be a real one. */
  if (!t) {
    try { await authReady(); } catch (e) {}
    try { await userReady(3000); } catch (e) {}
    try { t = await token(); } catch (e) {}
  }
  const _tokMs = Math.round(((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - _t0);
  const headers = { 'content-type': 'application/json' };
  if (t) headers.authorization = 'Bearer ' + t;
  let r;
  let ctl = null, to = 0;
  try { ctl = new AbortController(); } catch (e) { ctl = null; }
  if (ctl) to = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, CALL_TIMEOUT_MS);
  try {
    const _n0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    r = await fetch(API + '/v1/batch', { method: 'POST', headers, body: JSON.stringify({ ops }), signal: ctl ? ctl.signal : undefined });
    var _netMs = Math.round(((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - _n0);
  } catch (e) {
    const err = new Error(ctl && ctl.signal && ctl.signal.aborted ? 'stalled' : 'offline');
    err.code = ctl && ctl.signal && ctl.signal.aborted ? 'deadline-exceeded' : 'unavailable';
    /* STAGING: one retry, because a request that arrived before the session did, or that lost a slow
       connection, is not a refusal. Everything here is idempotent for the same payload. */
    if (attempt < 1) { await new Promise(function (r9) { setTimeout(r9, 500); }); return call(ops, attempt + 1); }
    throw err;
  } finally { if (to) clearTimeout(to); }
  try{var _src='';try{_src=String((new Error()).stack||'').split('\n').slice(2,4).join('|').replace(/https?:\/\/[^ )]+/g,'').replace(/\s+/g,' ').slice(0,110);}catch(eS){}
  var _K=window.__bzD1Log||(window.__bzD1Log=[]);_K.push({op:String((ops&&ops[0]&&ops[0].path)||'?'),kind:String((ops&&ops[0]&&ops[0].op)||'?'),n:(ops&&ops.length)||0,tok:_tokMs,tokLen:(t?String(t).length:0),net:(typeof _netMs==='number'?_netMs:-1),st:r.status,att:attempt||0,at:Math.round((typeof performance!=='undefined'&&performance.now)?performance.now():Date.now()),src:_src});if(_K.length>10)_K.shift();}catch(eK){}
  if (r.status === 401) {
    if (attempt < 1) {
      /* 641: a 401 is the one thing that may throw the shared token away; the retry then asks once more. */
      try { tokenDrop(); } catch (e0) {}
      try { const a = await authReady(); if (a && a.authStateReady) await a.authStateReady(); } catch (e) {}
      await new Promise(function (r9) { setTimeout(r9, 400); });
      return call(ops, attempt + 1);
    }
    const err = new Error('sign in again'); err.code = 'unauthenticated'; throw err;
  }
  if (!r.ok) {
    if (attempt < 1 && r.status >= 500) { await new Promise(function (r9) { setTimeout(r9, 500); }); return call(ops, attempt + 1); }
    const err = new Error('http ' + r.status); err.code = 'unavailable'; throw err;
  }
  const j = await r.json();
  return j.results || [];
}

let QUEUE = [];
let FLUSHING = false;
let TIMER = null;

function enqueue(op) {
  return new Promise((resolve, reject) => {
    QUEUE.push({ op, resolve, reject, t0: (typeof performance !== 'undefined' ? performance.now() : Date.now()) });
    if (!TIMER) TIMER = setTimeout(flush, 8);
  });
}

/* 690: chunks no longer queue behind each other. Measured: one request to this worker 132ms, three at once
   268ms, three one after another 421ms - so two requests really are in the air together, and until now the
   flush loop forbade it by awaiting each chunk before taking the next. The boot's reads were eleven round
   trips taken one at a time.
   Reads overlap, writes do not. A chunk made only of get/query/count ops runs alongside the others; a chunk
   carrying any write waits for everything in flight and then runs alone, so a write can never overtake a
   read that was queued before it and the order the app asked for is the order the server sees. */
const MAX_INFLIGHT = 4;
const READ_OPS = { get: 1, query: 1, count: 1 };
async function flush() {
  TIMER = null;
  if (FLUSHING) { TIMER = setTimeout(flush, 8); return; }
  FLUSHING = true;
  const live = new Set();
  try {
    while (QUEUE.length) {
      const chunk = QUEUE.splice(0, 40);
      const readsOnly = chunk.every((x) => READ_OPS[x && x.op && x.op.op]);
      if (!readsOnly && live.size) { await Promise.all(Array.from(live)); }
      const run = (async function () {
        let results;
        const tChunk = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        const oldest = chunk.reduce(function (m, x) { return Math.min(m, x.t0 || tChunk); }, tChunk);
        const rec = { n: chunk.length, kind: String((chunk[0] && chunk[0].op && chunk[0].op.op) || '?'), path: String((chunk[0] && chunk[0].op && chunk[0].op.path) || '?').slice(0, 40), wait: Math.round(tChunk - oldest) };
        try {
          results = await call(chunk.map((x) => x.op));
          rec.net = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now())) - tChunk);
          /* If every answer says unauthenticated, the chunk went out before the session existed. Wait for
             a user and ask once more, rather than rejecting a whole chunk of reads because the token was
             not there yet. A single refused op still settles as its own rejection below. */
          const allAuth = results && results.length && results.every(function (x) { return x && x.error === 'unauthenticated'; });
          if (allAuth && !chunk.__retried) {
            chunk.__retried = 1;
            let u = null;
            try { u = await userReady(3000); } catch (e) {}
            if (u) {
              results = await call(chunk.map((x) => x.op));
              rec.retried = 1;
            }
          }
        } catch (e) {
          chunk.forEach((x) => x.reject(e));
          return;
        }
        const tBack = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        if (rec.net === undefined) rec.net = Math.round(tBack - tChunk);
        try { var _LAG = window.__bzLag || (window.__bzLag = []); _LAG.push(rec); if (_LAG.length > 24) _LAG.shift(); } catch (eL) {}
        chunk.forEach((x, i) => {
          const res = results[i];
          if (!res || res.error) x.reject(errOf(res || { error: 'failed' }));
          else x.resolve(res);
        });
      })();
      if (readsOnly) {
        const p = run.then(function () { live.delete(p); }, function () { live.delete(p); });
        live.add(p);
        if (live.size >= MAX_INFLIGHT) { await Promise.race(Array.from(live)); }
      } else {
        await run;
      }
    }
    if (live.size) await Promise.all(Array.from(live));
  } finally { FLUSHING = false; }
}

async function one(op) { return enqueue(op); }

function pathOf(parts) {
  const out = [];
  for (const p of parts) {
    if (p && typeof p === 'object' && p.__path) out.push(p.__path);
    else if (p !== undefined && p !== null) out.push(String(p));
  }
  return out.join('/');
}

export function doc(db, ...parts) { return { __type: 'doc', __path: pathOf(parts) }; }
export function collection(db, ...parts) { return { __type: 'col', __path: pathOf(parts) }; }
export function where(field, op, value) { return { __type: 'where', f: field, op, v: value }; }
export function orderBy(field, dir) { return { __type: 'orderBy', f: field, dir: dir || 'asc' }; }
export function limit(n) { return { __type: 'limit', n }; }
export function query(ref, ...cs) {
  // v924: a query built on top of another query used to throw the first query's constraints away, and the
  // app's own 100-row cap builds exactly that kind of query. Every filtered read then asked the server for
  // the whole collection, so a member's delete sweep saw other members' rows and never finished.
  const base = (ref && ref.__type === 'query' && Array.isArray(ref.cs)) ? ref.cs : [];
  return { __type: 'query', __path: ref && ref.__path ? ref.__path : '', cs: base.concat(cs.filter(Boolean)) };
}

function snap(id, data, path) {
  const exists = data !== null && data !== undefined;
  return {
    id, ref: { id, path: path || id },
    exists: () => exists,
    data: () => (exists ? data : undefined),
    get: (f) => (exists && data ? data[f] : undefined),
  };
}
function qsnap(docs, path) {
  const arr = docs.map((d) => snap(d.id, d.data, path + '/' + d.id));
  return {
    docs: arr, size: arr.length, empty: arr.length === 0,
    forEach: (fn) => arr.forEach(fn),
  };
}

/* 687: one read per document per boot. Measured on 684: the account document was read six times in one
   boot, one after another, each a full round trip - 730, 1394, 1384, 947, 764 and 280ms - so about 5.2
   seconds of the boot went on re-reading one document that had not changed. Two identical reads no longer
   both go out: a read already in flight is joined rather than repeated, and an answer younger than
   READ_TTL_MS is reused. Any write to a path throws that path's entry away, before and after the write,
   so a member's own write can never be undone by a cached read. */
const READ_TTL_MS = 5000;
const RCACHE = new Map();
const RGEN = new Map();
function rGen(path) { return RGEN.get(path) || 0; }
function rGet(key) {
  const e = RCACHE.get(key);
  if (!e) return null;
  if (e.p) return e.p;
  if (Date.now() - e.at > READ_TTL_MS) { RCACHE.delete(key); return null; }
  return Promise.resolve(e.r);
}
/* 688: the server read gets its own short cache. It exists so three parts of the boot asking for the same
   account document share one request instead of three - measured on 687: the account document was still
   read two to three times inside nine seconds, because it goes through getDocFromServer and the 687
   document cache does not cover it. Its life is deliberately shorter than the document cache (1.5s rather
   than 5s): it is still a server read, it is just not three of them for one document. */
const SERVER_TTL_MS = 1500;
const SCACHE = new Map();
function sGet(key) {
  const e = SCACHE.get(key);
  if (!e) return null;
  if (e.p) return e.p;
  if (Date.now() - e.at > SERVER_TTL_MS) { SCACHE.delete(key); return null; }
  return Promise.resolve(e.r);
}
/* every path carries a generation. A write bumps it, and a read that started before the bump is not
   allowed to store its answer, so a read that was already in the air when a write landed can never put
   the pre-write document back into the cache. */
function rDrop(path) {
  if (!path) return;
  RGEN.set(path, rGen(path) + 1);
  RCACHE.delete('d:' + path);
  SCACHE.delete('s:' + path);
  const pre = 'd:' + path + '/', pres = 's:' + path + '/';
  RCACHE.forEach(function (v, k) { if (k.indexOf(pre) === 0) RCACHE.delete(k); });
  SCACHE.forEach(function (v, k) { if (k.indexOf(pres) === 0) SCACHE.delete(k); });
}
function rSnap(path, r) {
  /* a fresh snapshot and a fresh data object per caller: two callers that share one cached answer must
     never share the object one of them might edit */
  var d = (r && r.exists && r.data) ? r.data : null;
  if (d) { try { d = JSON.parse(JSON.stringify(d)); } catch (e) { d = Object.assign({}, d); } }
  return snap(String(path).split('/').pop(), d, path);
}

/* 714: many documents by key in one op. A follower or following list of fourteen rows used to be fourteen
   separate gets, which is fourteen queue entries and fourteen promises for one list. This is one op and one
   D1 statement. The docs come back in the order asked, a document that does not exist comes back with
   exists:false rather than being dropped, and a refused one carries its error, so a caller can tell a
   missing profile from a slow one. Fifty ids at most; anything larger is refused rather than silently
   truncated. */
export function mget(path, ids) {
  const list = (ids || []).map(function (x) { return String(x); });
  if (!list.length) return Promise.resolve({ docs: [] });
  return one({ op: 'mget', path: String(path || ''), ids: list }).then(function (r) {
    return (r && Array.isArray(r.docs)) ? r : { docs: [] };
  });
}

export async function getDoc(ref, tries) {
  tries = tries || 0;
  const path = (ref && ref.__path) || '';
  const key = 'd:' + path;
  const gen = rGen(path);
  const hit = rGet(key);
  if (hit) {
    const r0 = await hit;
    /* 688: a joiner checks the generation too. Before this, read A went out, read B joined A, a write
       landed and completed, and A's answer was handed to B - a document already superseded. A moved
       generation means B asks for itself instead of accepting it.
       The retry is capped at one on purpose: under a burst of writes to one path a read that kept
       retrying could bounce for as long as the writes kept landing, and a read that never returns is
       worse than a read that returns one slightly old answer. One retry, then the request goes out
       regardless and whatever comes back is the answer. */
    if (rGen(path) === gen) return rSnap(path, r0);
    if (tries < 1) return getDoc(ref, tries + 1);
  }
  const p = (async function () {
    /* v955 STAGING: a document that does not exist is a miss, never a refusal. The API answers
       permission-denied for a document it does not hold, and a new member's whole account is a
       document that does not exist yet, so every new member's first read came back as an error.
       A miss here lets the Firestore fallback answer, and Firestore is still where a real refusal
       is decided - it is the next call, and its answer is what the app sees. */
    try {
      const r = await one({ op: 'get', path });
      return { exists: !!r.exists, data: r.exists ? r.data : null };
    } catch (e) {
      if (e && e.code === 'permission-denied') {
        try { (window.__bzD1Miss = window.__bzD1Miss || []).push(path); } catch (x) {}
        return { exists: false, data: null };
      }
      throw e;
    }
  })();
  RCACHE.set(key, { p });
  let r1;
  try { r1 = await p; } catch (e2) { if (rGen(path) === gen) RCACHE.delete(key); throw e2; }
  /* 688: only ever store or remove the entry this read created. The old code deleted the key outright
     when the generation had moved, which threw away a newer read's fresh entry and cost an extra fetch. */
  const cur = RCACHE.get(key);
  if (rGen(path) === gen) { if (!cur || cur.p === p) RCACHE.set(key, { r: r1, at: Date.now() }); }
  else if (cur && cur.p === p) RCACHE.delete(key);
  return rSnap(path, r1);
}
/* 688: the server read is never served from the document cache. It shares only a 1.5s answer with other
   server reads of the same path, and joins one already in flight, so three callers in one boot cost one
   request instead of three. A write to the path still throws it away through rDrop. */
export async function getDocFromServer(ref, tries) {
  tries = tries || 0;
  const path = (ref && ref.__path) || '';
  const key = 's:' + path;
  const gen = rGen(path);
  const hit = sGet(key);
  if (hit) {
    const r0 = await hit;
    if (rGen(path) === gen) return rSnap(path, r0);
    /* the same one-retry cap as getDoc: a read must always come back, even under a write burst */
    if (tries < 1) return getDocFromServer(ref, tries + 1);
  }
  const p = (async function () {
    try {
      const r = await one({ op: 'get', path });
      return { exists: !!r.exists, data: r.exists ? r.data : null };
    } catch (e) {
      if (e && e.code === 'permission-denied') return { exists: false, data: null };
      throw e;
    }
  })();
  SCACHE.set(key, { p });
  let r1;
  try { r1 = await p; } catch (e2) { if (rGen(path) === gen) SCACHE.delete(key); throw e2; }
  const cur = SCACHE.get(key);
  if (rGen(path) === gen) { if (!cur || cur.p === p) SCACHE.set(key, { r: r1, at: Date.now() }); }
  else if (cur && cur.p === p) SCACHE.delete(key);
  return rSnap(path, r1);
}

function strip(c) {
  if (c.__type === 'where') return { t: 'where', f: c.f, op: c.op, v: c.v };
  if (c.__type === 'orderBy') return { t: 'orderBy', f: c.f, dir: c.dir };
  if (c.__type === 'limit') return { t: 'limit', n: c.n };
  return { t: 'noop' };
}

/* 2244: a read that must not wait behind the shared queue. The queue runs chunks in order and one slow
   chunk (a follows count measured at 13s on staging) held every read behind it, so a comments list sat on
   "Loading comments..." for as long as that chunk took. This goes straight to the worker with its own
   token wait and its own deadline, so one caller can always get an answer on time. */
export async function fastQuery(path, constraints, ms) {
  const to = ms || 6000;
  let t = '';
  try { await authReady(); } catch (e) {}
  try { await userReady(2500); } catch (e) {}
  /* The first mint of a session is slow: the token is empty until Firebase finishes restoring the user and
     then asking for an id token. Ask again a few times rather than sending a request that can only be
     refused, and rather than failing a read the user is waiting for. */
  for (let k = 0; k < 4 && !t; k++) {
    try { t = await token(); } catch (e) {}
    if (!t) { try { await userReady(1500); } catch (e) {} await new Promise(function (r9) { setTimeout(r9, 900); }); }
  }
  const headers = { 'content-type': 'application/json' };
  if (t) headers.authorization = 'Bearer ' + t;
  let ctl = null;
  try { ctl = new AbortController(); } catch (e) { ctl = null; }
  const timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, to) : 0;
  try {
    const r = await fetch(API + '/v1/batch', { method: 'POST', headers, body: JSON.stringify({ ops: [{ op: 'query', path: String(path || ''), constraints: constraints || [] }] }), signal: ctl ? ctl.signal : undefined });
    const j = await r.json();
    const res = (j && j.results && j.results[0]) || {};
    if (res.error) { const e = new Error(res.message || res.error); e.code = res.error; throw e; }
    return res.docs || [];
  } catch (e) {
    const err = new Error(ctl && ctl.signal && ctl.signal.aborted ? 'stalled' : String((e && e.message) || 'offline'));
    err.code = ctl && ctl.signal && ctl.signal.aborted ? 'deadline-exceeded' : ((e && e.code) || 'unavailable');
    throw err;
  } finally { if (timer) clearTimeout(timer); }
}

export async function getDocs(q) {
  const ref = q.__type === 'query' ? q : { __path: q.__path, cs: [] };
  const r = await one({ op: 'query', path: ref.__path, constraints: (ref.cs || []).map(strip) });
  return qsnap(r.docs || [], ref.__path);
}

export async function setDoc(ref, data, opts) {
  const merge = !!(opts && opts.merge);
  rDrop(ref.__path);
  await one({ op: 'set', path: ref.__path, data: data || {}, merge });
  rDrop(ref.__path);
}
export async function updateDoc(ref, data) {
  rDrop(ref.__path);
  await one({ op: 'update', path: ref.__path, data: data || {} });
  rDrop(ref.__path);
}
export async function deleteDoc(ref) {
  rDrop(ref.__path);
  await one({ op: 'delete', path: ref.__path });
  rDrop(ref.__path);
}
export async function addDoc(col, data) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const ref = { __type: 'doc', __path: col.__path + '/' + id };
  await setDoc(ref, data);
  return ref;
}

/* 604: the poll was 4000ms and every tick fired whether or not the previous one had come back. A batch takes
   seconds on a phone, so the queue never drained and the account read waited behind it and never got its
   turn. Fifteen seconds gives the queue room, a tick that is still in flight is skipped instead of stacked,
   and nothing polls while the page is hidden. */
const POLL_MS = 15000;
/* 672: eighteen subscriptions each ran their own setInterval, so their ticks were staggered and each one became its own
   POST - measured on the served host at 670: 18 /v1/batch requests in 15.6 seconds, 69 a minute, one every 0.87s, each
   taking 369 to 1532ms (median 591ms). The transport already coalesces anything that lands inside its 8ms window
   (enqueue/flush above, 40 ops per POST), so the cost was never the interval - it was that the ticks never arrived
   together. They do now: one shared timer drives every subscription in the same synchronous burst, so their ops land in
   one window and go out as one POST. Nothing about what is read, or when, changes for any single screen.
   Second change: nothing polls while the approved loader is up. That is the boot window where the account read is
   queued behind traffic that can only be producing stale copies of screens nobody can see yet. */
const SUBS = [];
let SHARED = null;
function pollAll() {
  for (let i = 0; i < SUBS.length; i++) { try { SUBS[i](); } catch (e) {} }
}

/* 2290: a paced subscription runs on its own clock instead of the shared 15s timer. The office screen
   wants one refresh every 20s while it is the screen in front of the member, and nothing at all while
   it is not: no timer while the tab is in the background, no request while another screen is open.
   A paced tick goes out only when its own gate answers yes, and the timer exists only while some gate
   is open, so leaving the office or the tab costs no requests. The app opens the gate when it paints
   the office (it calls window.__bzPaceWake), and the page calls the same hook when it comes back from
   the background.
   The page can hold two copies of this module - ext.js imports it with a build query and the app with a
   content hash - so the wake hook is registered once and reaches every copy's list, not only the last
   copy loaded. Each copy keeps its own list and its own timers. */
function makePace() { return { list: [], timers: new Map() }; }
const PACE = makePace();
function paceGateOpen(p) { try { return typeof p.gate === 'function' ? !!p.gate() : true; } catch (e) { return false; } }
function paceOpen(P, ms) {
  for (let i = 0; i < P.list.length; i++) { if (P.list[i].ms === ms && paceGateOpen(P.list[i])) return true; }
  return false;
}
function paceStop(P, ms) { const t = P.timers.get(ms); if (t) { clearInterval(t); P.timers.delete(ms); } }
function paceRun(P, ms) {
  for (let i = 0; i < P.list.length; i++) {
    const p = P.list[i];
    if (p.ms !== ms) continue;
    if (!paceGateOpen(p)) continue;
    try { p.tick(); } catch (e) {}
  }
  if (!paceOpen(P, ms)) paceStop(P, ms);
}
function paceArm(P, ms) {
  if (!paceOpen(P, ms) || P.timers.has(ms)) return;
  P.timers.set(ms, setInterval(function () { paceRun(P, ms); }, ms));
}
function paceWakeOne(P) {
  const held = Array.from(P.timers.keys());
  for (let i = 0; i < held.length; i++) { if (!paceOpen(P, held[i])) paceStop(P, held[i]); }
  const seen = [];
  for (let i = 0; i < P.list.length; i++) {
    const ms = P.list[i].ms;
    if (seen.indexOf(ms) < 0) { seen.push(ms); paceArm(P, ms); }
  }
}
export function paceWake() { paceWakeOne(PACE); }
try {
  if (typeof window !== 'undefined') {
    const REG = window.__bzPaceReg || (window.__bzPaceReg = []);
    if (REG.indexOf(PACE) < 0) REG.push(PACE);
    window.__bzPaceWake = function () { for (let i = 0; i < REG.length; i++) { try { paceWakeOne(REG[i]); } catch (e) {} } };
  }
} catch (eP0) {}
try {
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', function () { paceWakeOne(PACE); });
  }
} catch (eP1) {}
export function onSnapshot(target, next, onError, opts) {
  let stopped = false;
  let last = '';
  let busy = false;
  /* 2290: opts.pace = { ms, gate }. With it the subscription leaves the shared timer and keeps its own
     clock: one read every ms milliseconds, and only while gate() says the screen is the one in front. */
  const paceMs = (opts && opts.pace && Number(opts.pace.ms) > 0) ? Math.max(5000, Math.min(600000, Math.round(Number(opts.pace.ms)))) : 0;
  const gate = (opts && opts.pace && typeof opts.pace.gate === 'function') ? opts.pace.gate : null;
  const tick = async () => {
    if (stopped || busy) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    try { var _ld672 = document.getElementById('bzLd'); if (_ld672 && getComputedStyle(_ld672).display !== 'none' && _ld672.getBoundingClientRect().height > 40) return; } catch (eL672) {}
    busy = true;
    try {
      /* 2242: a collection ref is not a doc. It used to fall into getDoc and send op 'get' on a
         three-segment path, which the API refuses as "bad path", so any comments list that
         subscribed to its collection errored and the count stayed empty. Anything that is not an
         explicit doc is read as a query. */
      const isQuery = !target || target.__type !== 'doc';
      const s = isQuery ? await getDocs(target) : await getDoc(target);
      const sig = JSON.stringify(isQuery ? s.docs.map((d) => [d.id, d.data()]) : [s.id, s.data()]);
      if (sig !== last) { last = sig; if (typeof next === 'function') next(s); }
    } catch (e) { if (typeof onError === 'function') onError(e); }
    finally { busy = false; }
  };
  tick();
  /* 2290: a paced subscription is not in SUBS, so the shared 15s timer never drives it. */
  if (paceMs) {
    const entry = { tick: tick, ms: paceMs, gate: gate };
    PACE.list.push(entry);
    paceArm(PACE, paceMs);
    return () => {
      stopped = true;
      var _kp = PACE.list.indexOf(entry); if (_kp >= 0) PACE.list.splice(_kp, 1);
      if (!paceOpen(PACE, paceMs)) paceStop(PACE, paceMs);
    };
  }
  SUBS.push(tick);
  if (!SHARED) SHARED = setInterval(pollAll, POLL_MS);
  return () => {
    stopped = true;
    var _k = SUBS.indexOf(tick); if (_k >= 0) SUBS.splice(_k, 1);
    if (!SUBS.length && SHARED) { clearInterval(SHARED); SHARED = null; }
  };
}

export async function getCountFromServer(q) {
  const s = await getDocs(q);
  return { data: () => ({ count: s.size }) };
}

/* STAGING: a server-side count. getCountFromServer above pages the rows through getDocs, so it can
   never return more than one page. Follower and following totals need the whole set counted on the
   server, which is what the API's count op does. */
export async function countDocs(path, constraints) {
  const op = { op: 'count', path, constraints: (constraints || []).map(strip) };
  let r = await one(op);
  /* The counts on a profile fire during boot, and token() answers with an empty string until sign-in
     resolves, so the request goes out with no credential and comes back unauthenticated. Wait for auth
     and ask once more instead of showing a dash for the rest of the session. */
  if (r && r.error === 'unauthenticated') {
    try { await authReady(); } catch (e) {}
    r = await one(op);
  }
  if (r && typeof r.count === 'number') return r.count;
  /* A failure is not a zero. Every other outcome - a refusal, a permission-denied, a deadline, an
     offline - used to leave this function as the number 0, so the profile painted a confident zero over
     a table that had the rows. Return null instead, let the caller show a dash or a retry, and leave a
     trace so the next one can be explained. */
  try {
    console.warn('[bz-count-failed]', path, JSON.stringify(constraints || []), (r && (r.error || r.message)) || r);
    window.__bzCountFail = (window.__bzCountFail || 0) + 1;
    (window.__bzCountFailLast = window.__bzCountFailLast || []).push({ path, at: Date.now(), why: (r && (r.error || r.message)) || String(r) });
    if (window.__bzCountFailLast.length > 10) window.__bzCountFailLast.shift();
  } catch (e) {}
  return null;
}
