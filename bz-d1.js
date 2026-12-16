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

async function token() {
  const a = await authReady();
  const u = a && a.currentUser;
  if (!u) return '';
  try {
    return await Promise.race([
      u.getIdToken(),
      new Promise(function (res) { setTimeout(function () { res(''); }, 6000); })
    ]);
  } catch (e) { return ''; }
}

function errOf(res) {
  const e = new Error(res.message || res.error || 'failed');
  e.code = res.error === 'permission-denied' ? 'permission-denied' : (res.error || 'failed');
  return e;
}

/* v951: a request that never answers is not an error and never will be, so it is given a deadline.
   Without one, a stalled connection (what iOS does to a request it suspends) hung here for ever and
   the live feed simply never arrived. */
const CALL_TIMEOUT_MS = 8000;
async function call(ops) {
  const t = await token();
  const headers = { 'content-type': 'application/json' };
  if (t) headers.authorization = 'Bearer ' + t;
  let r;
  let ctl = null, to = 0;
  try { ctl = new AbortController(); } catch (e) { ctl = null; }
  if (ctl) to = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, CALL_TIMEOUT_MS);
  try {
    r = await fetch(API + '/v1/batch', { method: 'POST', headers, body: JSON.stringify({ ops }), signal: ctl ? ctl.signal : undefined });
  } catch (e) {
    const err = new Error(ctl && ctl.signal && ctl.signal.aborted ? 'stalled' : 'offline');
    err.code = ctl && ctl.signal && ctl.signal.aborted ? 'deadline-exceeded' : 'unavailable';
    throw err;
  } finally { if (to) clearTimeout(to); }
  if (r.status === 401) { const err = new Error('sign in again'); err.code = 'unauthenticated'; throw err; }
  if (!r.ok) { const err = new Error('http ' + r.status); err.code = 'unavailable'; throw err; }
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

const POLL_MS = 4000;
export function onSnapshot(target, next, onError) {
  let stopped = false;
  let last = '';
  const tick = async () => {
    if (stopped) return;
    try {
      const isQuery = target.__type === 'query';
      const s = isQuery ? await getDocs(target) : await getDoc(target);
      const sig = JSON.stringify(isQuery ? s.docs.map((d) => [d.id, d.data()]) : [s.id, s.data()]);
      if (sig !== last) { last = sig; if (typeof next === 'function') next(s); }
    } catch (e) { if (typeof onError === 'function') onError(e); }
  };
  tick();
  const h = setInterval(tick, POLL_MS);
  return () => { stopped = true; clearInterval(h); };
}

export async function getCountFromServer(q) {
  const s = await getDocs(q);
  return { data: () => ({ count: s.size }) };
}
