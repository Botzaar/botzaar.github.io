/* Botzaar shell: network-first for all same-origin GETs - a fresh deploy shows on the next load.
   Cache is only an offline fallback. Bump C on every behavior change; old caches are wiped on activate. */
var C='bz-sw6';
var BASE=self.location.pathname.slice(0,self.location.pathname.lastIndexOf('/')+1);
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){
e.waitUntil(caches.keys().then(function(ks){
return Promise.all(ks.map(function(k){if(k!==C)return caches.delete(k);}));
}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
var r=e.request;
if(r.method!=='GET')return;
var u;try{u=new URL(r.url);}catch(x){return;}
if(u.origin!==self.location.origin)return;
if(u.pathname.indexOf(BASE)!==0)return;
/* v1765: a document is NEVER answered from the cache. Navigations go to the network every time, so a
   member can never be held on an older page by this worker. The cache covers static assets only.
   Offline gets one plain line, not a stale page. */
if(r.mode==='navigate'||r.destination==='document'){
e.respondWith(fetch(r,{cache:'no-store'}).catch(function(){
return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
'<body style="background:#070b14;color:#e8ecf4;font:16px/1.5 system-ui,-apple-system,sans-serif;padding:48px 22px;text-align:center">'+
'You are offline. Open Botzaar again when the connection is back.</body>',{headers:{'content-type':'text/html; charset=utf-8'}});
}));
return;
}
e.respondWith(caches.open(C).then(function(c){
return fetch(r,{cache:'no-store'}).then(function(resp){
if(resp&&resp.ok){try{c.put(r,resp.clone());}catch(x){}}
return resp;
}).catch(function(){return c.match(r).then(function(hit){return hit||Response.error();});});
}));
});
