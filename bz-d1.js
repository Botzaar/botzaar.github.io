// Botzaar data client: the same calls the app already makes (doc, collection, query, where,
// orderBy, limit, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, onSnapshot),
// answered by the Botzaar API on Cloudflare Workers + D1 instead of Firestore.
// Sign-in stays Firebase Auth; the ID token travels with every request.

import { getAuth } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const API = (typeof window !== 'undefined' && window.__bzD1Api) || 'https://botzaar-api.femotest1.workers.dev';
let AUTH = null;
let AUTH_WAIT = null;

export function getFirestore(app) {
  try { AUTH = getAuth(app); } catch (e) { AUTH = null; }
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

/* 641: one token per page load. token() used to ask the auth service on every data call, and on a fresh
   session that ask can take seconds: the READT line measured 2s for the first call and 6.9s for the second,
   which is the 6s cap expiring, the request going out unauthenticated, a 401, and a retry. The token is now
   fetched once, shared by every call while it is fresh, and only a 401 may throw it away. The 6s race stays
   as the last resort it was meant to be. */
let TOK = '', TOK_AT = 0, TOK_P = null;
const TOK_TTL_MS = 240000;
function token() {
  if (TOK && (Date.now() - TOK_AT) < TOK_TTL_MS) return Promise.resolve(TOK);
  if (TOK_P) return TOK_P;
  TOK_P = (async function () {
    try {
      const a = await authReady();
      if (!a) return '';
      /* STAGING: a read issued in the moment between signing in and the session being restored went out with
         no token, came back refused as unauthenticated, and the app showed that refusal to the member as a
         failed account read. Wait for the session to be decided once, then ask for the token. */
      try { if (a.authStateReady) await a.authStateReady(); } catch (e) {}
      const u = a && a.currentUser;
      if (!u) return '';
      try {
        const t = await Promise.race([
          u.getIdToken(),
          new Promise(function (res) { setTimeout(function () { res(''); }, 6000); })
        ]);
        if (t) { TOK = String(t); TOK_AT = Date.now(); }
        return t || '';
      } catch (e) { return ''; }
    } catch (e) { return ''; }
  })().then(function (t) { TOK_P = null; return t; }, function () { TOK_P = null; return ''; });
  return TOK_P;
}
function tokenDrop() { TOK = ''; TOK_AT = 0; }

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
  const t = await token();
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
  var _K=window.__bzD1Log||(window.__bzD1Log=[]);_K.push({op:String((ops&&ops[0]&&ops[0].path)||'?').slice(0,44),tok:_tokMs,net:(typeof _netMs==='number'?_netMs:-1),st:r.status,att:attempt||0,at:Math.round((typeof performance!=='undefined'&&performance.now)?performance.now():Date.now()),src:_src});if(_K.length>10)_K.shift();}catch(eK){}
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
    QUEUE.push({ op, resolve, reject });
    if (!TIMER) TIMER = setTimeout(flush, 8);
  });
}

async function flush() {
  TIMER = null;
  if (FLUSHING) { TIMER = setTimeout(flush, 8); return; }
  FLUSHING = true;
  try {
    while (QUEUE.length) {
      const chunk = QUEUE.splice(0, 40);
      let results;
      try {
        results = await call(chunk.map((x) => x.op));
      } catch (e) {
        chunk.forEach((x) => x.reject(e));
        continue;
      }
      chunk.forEach((x, i) => {
        const res = results[i];
        if (!res || res.error) x.reject(errOf(res || { error: 'failed' }));
        else x.resolve(res);
      });
    }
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

export async function getDoc(ref) {
  /* v955 STAGING: a document that does not exist is a miss, never a refusal. The API answers
     permission-denied for a document it does not hold, and a new member's whole account is a
     document that does not exist yet, so every new member's first read came back as an error.
     A miss here lets the Firestore fallback answer, and Firestore is still where a real refusal
     is decided - it is the next call, and its answer is what the app sees. */
  try {
    const r = await one({ op: 'get', path: ref.__path });
    return snap(ref.__path.split('/').pop(), r.exists ? r.data : null, ref.__path);
  } catch (e) {
    if (e && e.code === 'permission-denied') {
      try { (window.__bzD1Miss = window.__bzD1Miss || []).push(ref.__path); } catch (x) {}
      return snap(ref.__path.split('/').pop(), null, ref.__path);
    }
    throw e;
  }
}
export const getDocFromServer = getDoc;

function strip(c) {
  if (c.__type === 'where') return { t: 'where', f: c.f, op: c.op, v: c.v };
  if (c.__type === 'orderBy') return { t: 'orderBy', f: c.f, dir: c.dir };
  if (c.__type === 'limit') return { t: 'limit', n: c.n };
  return { t: 'noop' };
}

export async function getDocs(q) {
  const ref = q.__type === 'query' ? q : { __path: q.__path, cs: [] };
  const r = await one({ op: 'query', path: ref.__path, constraints: (ref.cs || []).map(strip) });
  return qsnap(r.docs || [], ref.__path);
}

export async function setDoc(ref, data, opts) {
  const merge = !!(opts && opts.merge);
  await one({ op: 'set', path: ref.__path, data: data || {}, merge });
}
export async function updateDoc(ref, data) {
  await one({ op: 'update', path: ref.__path, data: data || {} });
}
export async function deleteDoc(ref) {
  await one({ op: 'delete', path: ref.__path });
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
export function onSnapshot(target, next, onError) {
  let stopped = false;
  let last = '';
  let busy = false;
  const tick = async () => {
    if (stopped || busy) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    try { var _ld672 = document.getElementById('bzLd'); if (_ld672 && getComputedStyle(_ld672).display !== 'none' && _ld672.getBoundingClientRect().height > 40) return; } catch (eL672) {}
    busy = true;
    try {
      const isQuery = target.__type === 'query';
      const s = isQuery ? await getDocs(target) : await getDoc(target);
      const sig = JSON.stringify(isQuery ? s.docs.map((d) => [d.id, d.data()]) : [s.id, s.data()]);
      if (sig !== last) { last = sig; if (typeof next === 'function') next(s); }
    } catch (e) { if (typeof onError === 'function') onError(e); }
    finally { busy = false; }
  };
  tick();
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
  const r = await one({ op: 'count', path, constraints: (constraints || []).map(strip) });
  return (r && typeof r.count === 'number') ? r.count : 0;
}
