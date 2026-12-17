/* Botzaar shell: network-first for all same-origin GETs - a fresh deploy shows on the next load.
   Cache is only an offline fallback. Bump C on every behavior change; old caches are wiped on activate. */
var C='bz-sw5';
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
e.respondWith(caches.open(C).then(function(c){
return fetch(r,{cache:'no-store'}).then(function(resp){
if(resp&&resp.ok){try{c.put(r,resp.clone());}catch(x){}}
return resp;
}).catch(function(){return c.match(r).then(function(hit){return hit||Response.error();});});
}));
});
