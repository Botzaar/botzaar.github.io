/* Botzaar shell cache: the loading splash paints instantly on cold start.
   Cache-first for the app's own files, refreshed in the background (stale-while-revalidate).
   Only same-origin GETs inside this script's own folder are touched; everything else goes straight to the network. */
var C='bz-sw1';
var BASE=self.location.pathname.slice(0,self.location.pathname.lastIndexOf('/')+1);
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
var r=e.request;
if(r.method!=='GET')return;
var u;try{u=new URL(r.url);}catch(x){return;}
if(u.origin!==self.location.origin)return;
if(u.pathname.indexOf(BASE)!==0)return;
e.respondWith(caches.open(C).then(function(c){
return c.match(r).then(function(hit){
var net=fetch(r).then(function(resp){
if(resp&&resp.ok){try{c.put(r,resp.clone());}catch(x){}}
return resp;
}).catch(function(){return hit||Response.error();});
return hit||net;
});
}));
});
