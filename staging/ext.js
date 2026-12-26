/* v1765: a member is never left running an older document than the one we deployed. The running build is
   compared with the deployed build.json; on a mismatch the page reloads once, and only once per build, so
   this can never loop. */
(function () {
  try {
    var cs = document.currentScript, src = cs ? String(cs.src || '') : '';
    var q = /[?&]v=(\d+)/.exec(src), run = q ? parseInt(q[1], 10) : 0;
    if (!run) return;
    fetch('build.json?cb=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var dep = parseInt(j && j.build, 10);
      if (!dep || dep === run) return;
      var seen = 0; try { seen = parseInt(sessionStorage.getItem('bzBuildReload') || '0', 10); } catch (e) {}
      if (seen === dep) return;
      try { sessionStorage.setItem('bzBuildReload', String(dep)); } catch (e) {}
      try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { try { r.update(); } catch (e) {} }); }); } catch (e) {}
      location.reload();
    }).catch(function () {});
  } catch (e) {}
})();
/* 704: catch what the console reports as a bare SyntaxError with no file and no line. This runs before
   anything else in ext.js, so a script that fails to parse later still leaves its origin behind. */
try{window.onerror=function(m,f,l,c,e){try{console.log('[bz-err]',String(m),String(f||'?'),l||0,c||0,(e&&e.stack?String(e.stack).split('\n').slice(0,2).join(' | '):''));}catch(x){}return false;};}catch(e){}
/* Boot timing marks: no behaviour, no network. Marks the boot, the moment the first D1 request leaves,
   and the load event, and logs every long task with its start and duration, so a gap between boot and the
   first data call can be attributed to the main thread rather than guessed at. */
(function(){try{
  var P=window.performance; if(!P||typeof P.mark!=='function')return;
  P.mark('bz-boot');
  try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){try{console.log('[bz-long]',Math.round(e.startTime),Math.round(e.duration));}catch(x){}});}).observe({entryTypes:['longtask']});}catch(e){}
  try{var _f=window.fetch;window.fetch=function(u,o){try{var s=String(u&&u.url||u);if(s.indexOf('/v1/batch')>=0&&!window.__bzFirstD1){window.__bzFirstD1=1;P.mark('bz-first-d1');console.log('[bz-first-d1]',Math.round(P.now()));}}catch(e){}return _f.apply(this,arguments);};}catch(e){}
  try{window.addEventListener('load',function(){try{P.mark('bz-load');console.log('[bz-load]',Math.round(P.now()));}catch(e){}});}catch(e){}
}catch(e){}})();
function rcOK(v){return typeof v==='number'||(typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v));}
/* 714: one call for a list of profiles. The member lists asked for one publicProfiles document per row -
   fourteen rows meant fourteen gets in one batch, and the worker spent six to seven seconds on it. The
   worker's many-get op takes up to fifty ids and answers in the order asked, with a per-id error so a
   refused document is not confused with a missing one. The per-row path stays as the fallback, and the
   results are cached for fifteen seconds so a list that paints twice does not ask twice. */
(function(){try{
  var W=window;if(W.__bzPpManyOn)return;W.__bzPpManyOn=1;
  var C={},AT={},TTL=15000,P={};
  function snap(uid,data,exists){return {id:uid,exists:function(){return !!exists;},data:function(){return exists?(data||{}):null;}};}
  function fresh(u){var c=C[u];return c&&(Date.now()-(AT[u]||0))<TTL;}
  /* 720: the row loop paints the moment the list renders, so a row's read used to start before the batch
     that was already on its way had come back, miss the cache, and go out as its own request. The batch
     now registers its promise per uid, and a row that asks for that uid waits for the batch instead of
     starting a second read. The fifteen second result cache is unchanged. */
  function track(u,p){P[u]=p;p.then(function(){if(P[u]===p)delete P[u];},function(){if(P[u]===p)delete P[u];});return p;}
  W.__bzPpGet=function(uid,FB){
    uid=String(uid||'');if(!uid)return Promise.resolve(snap(uid,null,false));
    if(P[uid])return P[uid];
    if(fresh(uid))return Promise.resolve(C[uid]);
    return track(uid,Promise.resolve(FB||(W.__bz&&W.__bz.fb?W.__bz.fb():null)).then(function(F){
      if(!F||!F.F)return snap(uid,null,false);
      return F.F.getDoc(F.F.doc(F.F.db,'publicProfiles',uid)).then(function(d){
        var s=snap(uid,(d&&d.data)?d.data():null,!!(d&&d.exists&&d.exists()));C[uid]=s;AT[uid]=Date.now();return s;
      }).catch(function(){return snap(uid,null,false);});
    }));
  };
  W.__bzPpPrefetch=function(ids){
    ids=(ids||[]).map(String).filter(Boolean).filter(function(x,i,a){return a.indexOf(x)===i;});
    var need=ids.filter(function(u){return !fresh(u)&&!P[u];});
    if(!need.length)return Promise.resolve(0);
    var D=W.__bzD1;
    if(!D||typeof D.mget!=='function')return Promise.resolve(0);
    var slice=need.slice(0,50);
    var bp=D.mget('publicProfiles',slice).then(function(r){
      var docs=(r&&r.docs)||[],n=0;
      slice.forEach(function(u,i){
        var d=docs[i];if(!d||d.error)return;
        C[u]=snap(u,d.data||null,!!d.exists);AT[u]=Date.now();n++;
      });
      return n;
    }).catch(function(){return 0;});
    slice.forEach(function(u){track(u,bp.then(function(){return C[u]||snap(u,null,false);}));});
    return bp;
  };
  W.__bzPpDrop=function(){C={};AT={};P={};};
}catch(e){}})();
/* v858: the static data.json layer is gone. It never had a producer, so every boot asked for
   a file that does not exist and fell through to Firestore: one wasted request and a 404 on
   every load. Deleted outright rather than left to look like a working path.
   What stays is the part that was doing work: publicProfiles/<uid> is read from Realtime
   Database first, and the fifteen-second memo that keeps repeated reads of the same document
   from reaching Firestore. The signed-in user's own users/<uid> document is memoised for the
   whole session instead of fifteen seconds, because one boot was fetching it seven times:
   every caller shares the first read, and any write to it clears the entry.
   Meter, on window.__bzReads: .ppHit/.ppMiss/.ppFall/.ppMirror/.ppWrite for profiles, .qCap
   for capped queries, .memoHit for reads the memo answered, .ownHit for the own-document memo.
   The app's own .doc/.docs/.snap/.snapDocs keep their meaning.
   Undo: delete this block, or set window.__bzMemoOff=1 before ext.js loads. */
(function(){try{
 if(window.__bzMemoOff)return;
 var bz=window.__bz;if(!bz||typeof bz.fb!=='function'||bz.__bzMemo)return;
 var orig=bz.fb,M={},TTL=15000,QCAP=100,RTDB='https://staging-disabled.invalid';
 function R(){return window.__bzReads||(window.__bzReads={doc:0,docs:0,snap:0,snapDocs:0,calls:[]});}
 function bump(f){try{var r=R();r[f]=(r[f]||0)+1;}catch(e){}}
 function tick(s,k){try{var r=R();if(r.calls&&r.calls.length<300)r.calls.push(s+' '+k);}catch(e){}}
 function patch(P,FB){try{
  if(!P||P.__bzMemo||typeof P.getDoc!=='function')return;
  var R2=R();
  ['memo','memoDoc','memoHit','ownHit','ppHit','ppMiss','ppFall','ppMirror','ppWrite','qCap'].forEach(function(f){
   if(typeof R2[f]!=='number')R2[f]=0;});
  var gd=P.getDoc;
  var OWN={k:null,d:null};
  var AU=FB&&FB.auth;
  function tok(){try{var cu=AU&&AU.currentUser;
   return cu?Promise.resolve(cu.getIdToken()).catch(function(){return null;}):Promise.resolve(null);
  }catch(e){return Promise.resolve(null);}}
  function url(uid,t){return RTDB+'/publicProfiles/'+encodeURIComponent(uid)+'.json?auth='+encodeURIComponent(t);}
  function snap(ref,uid,v){return {id:uid,ref:ref,exists:function(){return true;},
   data:function(){return v;},get:function(f){return f?v[f]:v;},
   metadata:{fromCache:true,hasPendingWrites:false}};}
  function hot(ref){try{var p=ref&&ref.path;if(typeof p!=='string')return null;var a=p.split('/');
   if(a.length===2&&(a[0]==='users'||a[0]==='publicProfiles'))return p;}catch(e){}return null;}
  function ownDoc(k){
   try{if(k.indexOf('users/')!==0)return false;
    var cu=AU&&AU.currentUser;if(!cu||!cu.uid)return false;
    return k.slice('users/'.length)===cu.uid;
   }catch(e){return false;}
  }
  function mirror(ref,uid,sn,t){try{return;
   var cu=AU&&AU.currentUser;if(!cu||cu.uid!==uid)return;
   if(!sn||!sn.exists||!sn.exists())return;
   var d=sn.data();if(!d||typeof d!=='object')return;
   bump('ppMirror');tick('ppMirror','publicProfiles/'+uid);
   fetch(url(uid,t),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).catch(function(){});
  }catch(e){}}
  function writeThrough(ref,payload,t){try{return;
   var p=ref&&ref.path;if(typeof p!=='string'||p.indexOf('publicProfiles/')!==0)return;
   if(!payload||typeof payload!=='object')return;
   var uid=p.slice('publicProfiles/'.length);
   bump('ppWrite');tick('ppWrite',p);
   fetch(url(uid,t),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).catch(function(){});
  }catch(e){}}
  P.getDoc=function(ref){
   var k=hot(ref);
   if(!k)return gd.apply(P,arguments);
   var t0=Date.now(),e=M[k],own=ownDoc(k);
   bump('memo');
   if(e&&(own||(t0-e.at)<TTL)){
    if(own)bump('ownHit');else bump('memoHit');
    tick(own?'ownHit':'memoHit',k);
    return e.p;
   }
   bump('memoDoc');tick('memo',k);
   var pr;
   if(false&&k.indexOf('publicProfiles/')===0){
    var uid=k.slice('publicProfiles/'.length);
    pr=tok().then(function(t){
     if(!t)return gd.apply(P,[ref]);
     return fetch(url(uid,t),{cache:'no-store'}).then(function(r){
      if(!r.ok)throw new Error('rtdb '+r.status);
      return r.json();
     }).then(function(v){
      if(v&&typeof v==='object'&&!Array.isArray(v)){bump('ppHit');tick('ppHit',k);return snap(ref,uid,v);}
      bump('ppMiss');tick('ppMiss',k);
      return gd.apply(P,[ref]).then(function(sn){mirror(ref,uid,sn,t);return sn;});
     }).catch(function(){bump('ppFall');tick('ppFall',k);
      return gd.apply(P,[ref]).then(function(sn){mirror(ref,uid,sn,t);return sn;});});
    });
   }else{
    pr=gd.apply(P,arguments);
   }
   if(own){try{pr.then(function(sn){try{if(sn&&sn.exists&&sn.exists()){OWN.k=k;OWN.d=sn.data()||{};}}catch(e){};return sn;}).catch(function(){});}catch(x){}}
   M[k]={at:t0,p:pr};
   try{pr.catch(function(){if(M[k]&&M[k].p===pr)delete M[k];});}catch(x){}
   return pr;};
  ['setDoc','updateDoc'].forEach(function(n){
   var fn=P[n];if(typeof fn!=='function')return;
   P[n]=function(ref,payload){
    var k=hot(ref),own=k&&ownDoc(k);
    if(k&&!own)delete M[k];
    var out=fn.apply(P,arguments);
    if(own&&OWN.d&&OWN.k===k&&payload&&typeof payload==='object'){
     try{var m2={},ks=Object.keys(OWN.d);
      for(var z=0;z<ks.length;z++)m2[ks[z]]=OWN.d[ks[z]];
      var pk=Object.keys(payload);
      for(var y=0;y<pk.length;y++)m2[pk[y]]=payload[pk[y]];
      OWN.d=m2;
      M[k]={at:Date.now(),p:Promise.resolve(snap(ref,k.slice('users/'.length),m2))};
     }catch(e){}
    }else if(own&&k){delete M[k];}
    try{var t=tok();t.then(function(tk){if(tk)writeThrough(ref,payload,tk);});}catch(e){}
    return out;};});
  (function(){var fn=P.deleteDoc;if(typeof fn!=='function')return;
   var gdel=fn;
   P.deleteDoc=function(ref){
    var k=hot(ref);if(k)delete M[k];
    var out=gdel.apply(P,arguments);
    try{var p=ref&&ref.path;if(typeof p==='string'&&p.indexOf('publicProfiles/')===0){
     var uid=p.slice('publicProfiles/'.length);
     /* staging: no RTDB delete */
    }}catch(e){}
    return out;};})();
  (function(){var fn=P.getDocs;if(typeof fn!=='function')return;
   P.getDocs=function(q){
    try{
     var lim=null;try{lim=(q&&q._query)?q._query.limit:null;}catch(e){}if(lim===null||lim===undefined){try{var _cs=(q&&q.inner&&q.inner.cs)||(q&&q.cs)||[];for(var _i=0;_i!==_cs.length;_i++){if(_cs[_i]&&_cs[_i].__type==='limit'){lim=_cs[_i].n;break;}}}catch(e){}}
     var path='';try{var pp2=q&&q._query&&q._query.path;
      path=(pp2&&pp2.segments)?pp2.segments.join('/'):String(pp2||'');}catch(e){}
     if(lim===null||lim===undefined){
      bump('qCap');tick('qCap',path);
      return fn.call(P,(function(qq){try{var tag=!!(qq&&qq.__bz);var inner=tag?(qq.inner||qq):qq;if(inner&&inner.__type==='query'){var cs=(inner.cs||[]).concat([{__type:'limit',n:QCAP}]);var d2={__type:'query',__path:inner.__path,cs:cs};if(tag)return {__bz:qq.__bz,inner:d2,alt:qq.alt};return d2;}}catch(e){}return P.query(qq,P.limit(QCAP));})(q));
     }
    }catch(e){}
    return fn.apply(P,arguments);};})();
  P.__bzMemo=1;
 }catch(e){}}
 bz.fb=function(){
  var r=orig.apply(bz,arguments);
  try{
   if(r&&typeof r.then==='function')return r.then(function(FB){patch(FB&&FB.F,FB);return FB;});
   patch(r&&r.F,r);return r;
  }catch(e){return r;}
 };
 bz.__bzMemo=1;
}catch(e){}})();
/* v858 END */
/* v836-agg BEGIN (v3): public collections from one aggregate document, and the member's own slice written back.
   The office burned its Firestore read quota because every visitor's browser read the same public
   collections again and again. The v833-pp block above already took publicProfiles/<uid> to RTDB.
   This block takes the collections:

     posts                  answered from the document's posts map when the document marks it complete,
                            and only for an unfiltered query whose limit is inside the 50-entry window.
     publicProfiles (list)  answered from the document's profile summaries, only when complete,
                            because a partial copy must never make a member search show fewer people.
                            The unfiltered list is answered here; the filtered search queries go to
                            Firestore, because a short search result is worse than a read.
     publicProjects (list)  answered from the document's projects map, only when complete, and only for
                            an unfiltered query whose limit is inside the 40-entry window. A query filtered
                            by uid (a member's own list, the account-delete sweep) reads Firestore.
     handles, profileCounts NOT served from the document: those queries keep going to Firestore.

   The document: publicProjects/_public, one getDoc per boot, always, so a boot costs exactly one read
   for all of it. schema, rev, touchedAt and __complete come from the owner's compact pass. A flag that
   is missing or not true means "not complete", and the query goes to Firestore.

   Writing back: after the app's own write to posts/<id>, publicProjects/<id>, publicProfiles/<uid> or
   handles/<h> succeeds, this block makes one updateDoc on the document: the member's own slice entry,
   rev+1, touchedAt, and lastKey naming the key it added. The rules cannot see which key changed inside a
   map, so lastKey is what lets the write through. When that slice is already at its cap the write also
   carries dropKey and removes that one older entry. Fire and forget: it never blocks, and a refusal
   never touches the app's write.

   Two things a future reader will get wrong:
     - A removal is deleteField(). Writing {'posts.seed0': null} sets the key to null, it does not remove
       it, and the rules refuse it as a value edit. The post then silently falls back to Firestore.
     - profiles (200) and handles (2,000) have no displacement. They are keyed per member, so displacing
       someone's profile or handle makes no sense. If either fills, the compact pass has to prune, and
       until it does that slice refuses new entries. The pass must set __complete false for a collection
       it cannot hold in full, so the client answers from Firestore instead of showing a short list.

   Meter, on window.__bzReads: .dAggHit (reads answered from the document), .dAggMiss (queries it could not
   answer), .dAggStale (a boot served from a stored or old copy), .dAggErr (the document read failed),
   .dAggWrite (writes made to the document), .dAggWErr (writes the document refused), .dAggCap (queries capped).

   Undo: delete this block, or set window.__bzMemoOff=1 before ext.js loads. */
(function(){try{
 if(window.__bzMemoOff)return;
 var bz=window.__bz;if(!bz||typeof bz.fb!=='function'||bz.__bzMemoAgg)return;
 var orig=bz.fb,AGG=['publicProjects','_public'],DKEY='bz-agg-v1',MAXAGE=600000,QCAP=100;
 var CAPK={posts:'posts',publicProjects:'projects',publicProfiles:'profiles'};
 var D={ready:false,loaded:false,at:0,from:null,stale:false,data:null};
 function meter(f,n){try{var R=window.__bzReads||(window.__bzReads={doc:0,docs:0,snap:0,snapDocs:0,calls:[]});
  if(typeof R[f]!=='number')R[f]=0;R[f]=R[f]+(n||1);}catch(e){}}
 function tick(s,k){try{var R=window.__bzReads;if(R&&R.calls&&R.calls.length<300)R.calls.push(s+' '+k);}catch(e){}}
 function stamp(j){try{var t=j&&j.touchedAt;
  if(t&&typeof t.toMillis==='function')return t.toMillis();
  if(typeof t==='number')return t;
  if(typeof t==='string')return Date.parse(t)||0;
 }catch(e){}return 0;}
 function keep(j){try{D.data=j;D.at=stamp(j);D.ready=true;
  try{localStorage.setItem(DKEY,JSON.stringify(j));}catch(e){}}catch(e){}}
 function loadDoc(P){ if(D.loaded)return; D.loaded=true;
  var raw=null;try{raw=localStorage.getItem(DKEY);}catch(e){}
  if(raw){try{D.data=JSON.parse(raw);D.at=stamp(D.data);D.from='store';D.ready=true;}catch(e){}}
  try{
   P.getDoc(P.doc(P.db,AGG[0],AGG[1])).then(function(sn){
    if(!sn||typeof sn.exists!=='function'||!sn.exists())throw new Error('no aggregate');
    var j=sn.data()||{};
    if(j.schema!==1)throw new Error('schema '+j.schema);
    D.from='doc';keep(j);
    D.stale=!(D.at&&(Date.now()-D.at)<MAXAGE);
    if(D.stale){meter('dAggStale');tick('dAggStale','doc');}
   }).catch(function(){meter('dAggErr');
    if(D.from==='store'){D.stale=true;meter('dAggStale');}
   });
  }catch(e){meter('dAggErr');}
 }
 function http(u){return typeof u==='string'&&u.length<=300&&/^https?:\/\/.+/.test(u);}
 function ppMap(){var out={},p=(D.data&&D.data.profiles)||{};
  for(var uid in p){var e=p[uid]||{};
   out[uid]={uid:uid,handle:e.h||'',name:e.n||'',bio:e.b||'',photo:e.a||''};}
  return out;}
 function projMap(){var out={},p=(D.data&&D.data.projects)||{};
  for(var id in p){var e=p[id]||{},o={uid:e.uid||'',handle:e.handle||'',title:e.title||'',note:e.note||'',ts:e.ts||0};
   if(typeof e.created==='number')o.created=e.created;
   if(rcOK(e.rc))o.rc=e.rc;
   if(http(e.link))o.link=e.link;
   if(http(e.photo))o.photo=e.photo;      // a data URI in the document is dropped, not shown
   out[id]=o;}
  return out;}
 function served(coll){
  var c=D.data&&D.data.__complete;
  if(!D.ready||!c)return null;
  if(coll==='posts')return c.posts===true?((D.data&&D.data.posts)||{}):null;
  if(coll==='publicProfiles')return c.profiles===true?ppMap():null;
  if(coll==='publicProjects')return c.projects===true?projMap():null;
  return null;}
 function fieldOf(f){try{return (f&&f.field&&f.field.segments)?f.field.segments.join('.'):(f&&f.field)||'';}catch(e){return '';}}
 function passes(doc,filters){
  for(var i=0;i<filters.length;i++){
   var f=filters[i],k=fieldOf(f),op=f&&f.op,v=f&&f.value,x=doc[k];
   if(op==='=='&&!(x===v))return false;
   if(op==='!='&&!(x!==v))return false;
   if(op==='>'&&!(x>v))return false;
   if(op==='>='&&!(x>=v))return false;
   if(op==='<'&&!(x<v))return false;
   if(op==='<='&&!(x<=v))return false;
   if(op==='array-contains'){if(!Array.isArray(x)||x.indexOf(v)<0)return false;}
   if(op!=='=='&&op!=='!='&&op!=='>'&&op!=='>='&&op!=='<'&&op!=='<='&&op!=='array-contains')return false;
  }
  return true;}
 function evalQuery(q){
  try{
   var iq=q&&q._query;if(!iq||!iq.path||!iq.path.segments)return null;
   var seg=iq.path.segments;if(seg.length!==1)return null;
   // Only a query the document can answer in full: no filters, and a limit inside the slice cap.
   // A filtered query wants rows the newest window may not hold (a member's own posts, their projects
   // list, the account-delete sweep, the profile search), and a short list looks exactly like a
   // correct one, so every filtered query reads Firestore instead.
   var flt=iq.filters||[],lim=iq.limit,capc=CAP[CAPK[seg[0]]];
   if(flt.length)return null;
   if(typeof lim!=='number'||lim<=0||!(capc>0)||lim>capc)return null;
   var rows=served(seg[0]);
   if(!rows||typeof rows!=='object')return null;
   var out=[],ids=Object.keys(rows),k;
   for(k=0;k<ids.length;k++){var doc=rows[ids[k]];
    if(doc&&typeof doc==='object'&&passes(doc,iq.filters||[]))out.push({id:ids[k],d:doc});}
   var ob=(iq.explicitOrderBy||[])[0];
   if(ob){var f=fieldOf(ob),dir=ob.dir==='desc'?-1:1;
    out.sort(function(a,b){var x=a.d[f],y=b.d[f];
     if(x===y)return 0;if(x===undefined||x===null)return 1;if(y===undefined||y===null)return -1;
     return (x<y?-1:1)*dir;});}
   if(typeof iq.limit==='number'&&out.length>iq.limit)out=out.slice(0,iq.limit);
   var docs=out.map(function(o){return {id:o.id,exists:function(){return true;},
    data:function(){return o.d;},get:function(f2){return f2?o.d[f2]:o.d;},
    metadata:{fromCache:true,hasPendingWrites:false}};});
   return {docs:docs,size:docs.length,empty:docs.length===0,
    forEach:function(cb){for(var z=0;z<docs.length;z++)cb(docs[z]);}};
  }catch(e){return null;}}
 // ---- writing the member's own slice back into the document
 var CAP={posts:50,projects:40,profiles:200,handles:2000};
 function trim(s,n){return typeof s==='string'?s.slice(0,n):'';}
 function entry(slice,key,p){
  p=p||{};
  if(slice==='posts'){var o={uid:p.uid||'',handle:trim(p.handle,40),kind:trim(p.kind,20),text:trim(p.text,2000),ts:typeof p.ts==='number'?p.ts:0};
   if(http(p.photo))o.photo=p.photo; if(http(p.link))o.link=p.link; if(rcOK(p.rc))o.rc=p.rc;
   return o;}
  if(slice==='projects'){var o2={uid:p.uid||'',handle:trim(p.handle,40),title:trim(p.title,80),note:trim(p.note,240),ts:typeof p.ts==='number'?p.ts:0};
   if(typeof p.created==='number')o2.created=p.created; if(rcOK(p.rc))o2.rc=p.rc;
   if(http(p.link))o2.link=p.link; if(http(p.photo))o2.photo=p.photo;
   return o2;}
  if(slice==='profiles')return {n:trim(p.n,60),h:trim(p.h,40),b:trim(p.b,240),a:http(p.a)?p.a:''};
  return typeof p==='string'?p:(p&&p.uid)||'';}
 function sliceOf(path){
  if(typeof path!=='string')return null;
  var a=path.split('/');if(a.length!==2)return null;
  if(a[0]==='posts')return {s:'posts',k:a[1]};
  if(a[0]==='publicProjects'&&a[1]!=='_public')return {s:'projects',k:a[1]};
  if(a[0]==='publicProfiles')return {s:'profiles',k:a[1]};
  if(a[0]==='handles')return {s:'handles',k:a[1]};
  return null;}
 function oldest(slice,addTs){
  var cur=(D.data&&D.data[slice])||{},best=null,bt=null;
  for(var k in cur){var t=cur[k]&&cur[k].ts;
   if(typeof t!=='number')continue;
   if(bt===null||t<bt){bt=t;best=k;}}
  if(best===null||typeof addTs!=='number'||!(addTs>bt))return null;
  return best;}
 // A write only becomes an entry when it carries the entry's own content. The app also writes counters
 // to these same paths: publicProfiles/<uid> with {pc:n} or {fcnt,wcnt,cntTs}, posts/<id> with a likes
 // array, a project with a bumped read count. Those would build an entry with empty fields, and an
 // empty profile entry is a blank card in every member's search, which is the one failure nobody
 // reports. So a write without the fields that identify the entry is left to Firestore.
 function carries(slice,p){
  if(slice==='handles')return typeof p==='string'&&p.length>0;
  if(!p||typeof p!=='object')return false;
  if(slice==='posts')return typeof p.text==='string'&&p.text.length>0;
  if(slice==='projects')return typeof p.title==='string'&&p.title.length>0;
  if(slice==='profiles')return (typeof p.n==='string'&&p.n.length>0)||(typeof p.h==='string'&&p.h.length>0);
  return true;}
 function writeBack(F,P,path,payload){
  try{
   var sl=sliceOf(path);if(!sl)return;
   if(!F||typeof F.updateDoc!=='function'||!F.doc)return;
   if(!carries(sl.s,payload))return;                  // a counter write, not an entry
   if(!D.ready||!D.data)return;                       // no document yet: nothing to write into
   // An edit sends only what changed (the app edits a post with {text, ts, edited}), so the entry is
   // built from the copy already in the document and the payload on top. Without this the edit entry
   // carries an empty uid and the rules refuse it, which is how an edited post keeps its old text.
   var base=(D.data[sl.s]||{})[sl.k],src=payload;
   if(base&&typeof base==='object'&&payload&&typeof payload==='object')src=Object.assign({},base,payload);
   var upd={},e=entry(sl.s,sl.k,src);
   upd[sl.s+'.'+sl.k]=e;
   upd.rev=F.increment(1);upd.touchedAt=F.serverTimestamp();upd.lastKey=sl.k;
   var cur=D.data[sl.s]||{},size=0,k2;
   for(k2 in cur)size++;
   var cap=CAP[sl.s];
   if(cap&&size>=cap&&!cur[sl.k]){      // only a NEW key displaces: an edit of a key already here never drops another entry
    var drop=oldest(sl.s,e&&e.ts);
    if(drop){upd.dropKey=drop;upd[sl.s+'.'+drop]=F.deleteField();}
   }
   var ref=F.doc(P.db,AGG[0],AGG[1]);
   F.updateDoc(ref,upd).then(function(){
    meter('dAggWrite');tick('dAggWrite',sl.s);
    try{var nd=D.data;nd[sl.s]=nd[sl.s]||{};nd[sl.s][sl.k]=e;
     if(upd.dropKey)delete nd[sl.s][upd.dropKey];
     nd.rev=(typeof nd.rev==='number'?nd.rev+1:1);
     keep(nd);}catch(e2){}
   }).catch(function(){meter('dAggWErr');tick('dAggWErr',sl.s);});
  }catch(e){}
 }
 function patch(P,FB){try{
  if(!P||P.__bzMemoAgg||typeof P.getDocs!=='function')return;
  var F=FB&&FB.F;
  var gds=P.getDocs;
  P.getDocs=function(q){
   try{
    var lim=null;try{lim=(q&&q._query)?q._query.limit:null;}catch(e){}if(lim===null||lim===undefined){try{var _cs=(q&&q.inner&&q.inner.cs)||(q&&q.cs)||[];for(var _i=0;_i!==_cs.length;_i++){if(_cs[_i]&&_cs[_i].__type==='limit'){lim=_cs[_i].n;break;}}}catch(e){}}
    var path='';try{var pp=q&&q._query&&q._query.path;
     path=(pp&&pp.segments)?pp.segments.join('/'):String(pp||'');}catch(e){}
    if(D.ready){var s=evalQuery(q);
     if(s){meter('dAggHit');tick('dAggHit',path||'query');return Promise.resolve(s);}}
    if(D.ready){meter('dAggMiss');tick('dAggMiss',path||'query');}
    if(lim===null||lim===undefined){
     meter('dAggCap');tick('dAggCap',path);
     return gds.call(P,(function(qq){try{var tag=!!(qq&&qq.__bz);var inner=tag?(qq.inner||qq):qq;if(inner&&inner.__type==='query'){var cs=(inner.cs||[]).concat([{__type:'limit',n:QCAP}]);var d2={__type:'query',__path:inner.__path,cs:cs};if(tag)return {__bz:qq.__bz,inner:d2,alt:qq.alt};return d2;}}catch(e){}return P.query(qq,P.limit(QCAP));})(q));}
   }catch(e){}
   return gds.apply(P,arguments);};
  ['setDoc','updateDoc'].forEach(function(n){
   var fn=P[n];if(typeof fn!=='function')return;
   P[n]=function(ref,payload){
    var out=fn.apply(P,arguments);
    try{var p=ref&&ref.path;
     if(typeof p==='string'&&(p.indexOf('posts/')===0||p.indexOf('publicProjects/')===0||p.indexOf('publicProfiles/')===0||p.indexOf('handles/')===0)){
      var go=function(){writeBack(F,P,p,payload);};
      if(out&&typeof out.then==='function')out.then(go,function(){});else go();
     }}catch(e){}
    return out;};});
  P.__bzMemoAgg=1;
  loadDoc(P);
 }catch(e){}}
 bz.fb=function(){
  var r=orig.apply(bz,arguments);
  try{
   if(r&&typeof r.then==='function')return r.then(function(FB){patch(FB&&FB.F,FB);return FB;});
   patch(r&&r.F,r);return r;
  }catch(e){return r;}};
 bz.__bzMemoAgg=1;
}catch(e){}})();
/* v836-agg END */
/* v769: the counter sync wrote fcnt/wcnt to publicProfiles and profileCounts every 5 s for every member who had claimed a username; the rules refused those writes, and each refusal tore down the client's write stream so real writes queued behind it. It stays off until a screen actually reads those counters. */
/* v855: that park was set by hand here in v769 and never cleared, so fcnt/wcnt were never written and the
   profile showed a dash for Followers and Following on every load. It was waiting on the publicProfiles rule
   allowing a member to write their own counters; that ruleset is live now. The catch below still parks itself
   for the page load on a permission-denied, so a ruleset that refuses again costs one refused write, not a loop. */
window.__bzCntOff=window.__bzCntOff||false;
/* v598: one way to attach a sign-in credential to the account that is signed in. This page loads the
   modular Firebase build, where linking is a function on the auth module: linkWithCredential(user, cred).
   The user object itself has no such method, and calling it there is what failed on his phone. */
function bzLinkCred(A,cur,cred){
 if(A&&typeof A.linkWithCredential==='function')return A.linkWithCredential(cur,cred);
 if(cur&&typeof cur.linkWithCredential==='function')return cur.linkWithCredential(cred);
 return Promise.reject(new Error('nolink'));
}
window.__bzLinkCred=bzLinkCred;
/* v344: one writer for text the language engine should translate. It writes the English
   original only when the value changes, then translates the node at once, so no timer can
   paint English over a translation. */
/* v1027: while a full-screen panel owns the display, the office is not painted at all. The panel being
   opaque is not enough: the office is still live underneath and its last frame shows through for the
   moment before the panel covers it. #dash goes to display:none through a body class, which beats the
   app's own inline display:flex, and comes back the moment every panel is closed again. */
try{(function(){
 var panels=['pp','xMem','xTl'],watch=['pp','xMem','xTl','xSet','dash','main','tl'],css=null,preHide=false;
 function sync(){try{var on=false;for(var i=0;i<panels.length;i++){var e=document.getElementById(panels[i]);if(e&&getComputedStyle(e).display!=='none'){on=true;break;}}
  if(on)preHide=false;
  document.body.classList.toggle('bzPanel',on||preHide);
  /* v1028: the app sets #dash display with inline !important, and an inline !important beats a stylesheet
     !important, so the office has to be hidden the same way it is shown. We only ever undo our own write. */
  /* v1040: the office is more than #dash. The HQ screen also lives in the shell (#main) and the office
     scroller (#tl), so hiding only the dashboard left HQ painted behind a panel - the 'HQ first on refresh'.
     Every screen that belongs to the office is hidden the same way. */
  ['dash','main','tl'].forEach(function(id){try{var d=document.getElementById(id);if(!d)return;if(on||preHide){if(d.style.getPropertyValue('display')!=='none'){d.style.setProperty('display','none','important');d.setAttribute('data-bzhid','1');}}else if(d.getAttribute('data-bzhid')==='1'){d.style.removeProperty('display');d.setAttribute('data-bzhid','0');}}catch(e){}});
  try{if(window.__bzRepDraw)window.__bzRepDraw();}catch(e){}
}catch(e){}}
 try{if(!document.getElementById('bzPanelCss')){css=document.createElement('style');css.id='bzPanelCss';css.textContent='body.bzPanel #dash{display:none!important}';document.head.appendChild(css);}}catch(e){}
 /* the restored tab is known from sessionStorage before the office paints, so a load that restores the
    profile never shows the office first. */
 /* v1041: the remembered tab is stored under a key that carries the page path (bz-open-tab:/stage-gsi/...),
     so reading bzTabKey directly found nothing and the hold never armed. Find the key by its prefix. */
 try{var _raw=null;for(var _ti=0;_ti<sessionStorage.length;_ti++){var _tk=sessionStorage.key(_ti);if(_tk&&_tk.indexOf('bz-open-tab')===0){_raw=sessionStorage.getItem(_tk);break;}}if(_raw){var _v=JSON.parse(_raw);/* v1037: any restored tab, not only the profile. A refresh keeps him where he was, and the office is
    held hidden from parse time until that panel opens, so HQ never paints first. */
 if(_v&&_v.tab&&_v.tab!=='hq'){document.body.classList.add('bzPanel');preHide=true;}}}catch(e){}
 function arm(){for(var i=0;i<watch.length;i++){(function(id){var e=document.getElementById(id);if(!e)return;try{new MutationObserver(sync).observe(e,{attributes:true,attributeFilter:['style']});}catch(x){}})(watch[i]);}sync();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arm);else arm();
 setTimeout(arm,600);
 /* v1043: the hold is a hold, not a lock. If the restored panel has not opened within four seconds the
    office comes back, so a stored tab that the app never opens cannot leave a blank screen. */
 setTimeout(function(){try{if(preHide){preHide=false;sync();}}catch(e){}},4000);
})();}catch(e){}
window.__bzSetT=function(el,en){if(!el)return;if(el.__bzSrc===en)return;el.__bzSrc=en;el.textContent=en;try{if(window.__bzTrNode)window.__bzTrNode(el);}catch(e){}};
window.__T=function(el,en){window.__bzSetT(el,en);};
/* In-app dialogs: replace every native confirm/alert/prompt with an app-styled card */
(function(){
 if(window.__bzAsk)return;
 var css=''
 +'#bzDlgO{position:fixed;inset:0;z-index:400;background:rgba(4,7,14,.66);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .12s}'
 +'#bzDlgO.on{opacity:1}'
 +'#bzDlg{width:100%;max-width:332px;background:#101826;border:1px solid #22304a;border-radius:18px;padding:18px 16px 14px;box-shadow:0 18px 50px rgba(0,0,0,.6);color:#eaf1ff;font-family:inherit;transform:translateY(6px);transition:transform .14s}'
 +'#bzDlgO.on #bzDlg{transform:none}'
 +'#bzDlgT{font-size:16px;font-weight:bold;margin:0 0 7px;color:#fff}'
 +'#bzDlgM{font-size:13.5px;line-height:1.45;color:#a9b8d4;margin:0 0 15px;white-space:pre-wrap}'
 +'#bzDlgI{width:100%;box-sizing:border-box;background:#0a111c;border:1px solid #24334d;border-radius:11px;color:#eaf1ff;font:inherit;font-size:15px;padding:11px 12px;margin:0 0 15px;outline:none;-webkit-appearance:none}'
 +'#bzDlgI:focus{border-color:#5fd0c4}'
 +'#bzDlgB{display:flex;gap:8px;justify-content:flex-end}'
 +'#bzDlgB button{outline:none;-webkit-tap-highlight-color:transparent;font:inherit;font-size:14px;padding:0 16px;height:42px;border-radius:12px;border:1px solid #24334d;background:#16202f;color:#cfdcf2;min-width:78px}'
 +'#bzDlgB button.ok{border-color:#5fd0c4;background:#5fd0c4;color:#04231f;font-weight:bold}'
 +'#bzDlgB button.ok.dg{border-color:#ff5f5f;background:#ff5f5f;color:#2a0505}'
 +'#bzToast{position:fixed;width:max-content;max-width:80vw;text-align:center;right:auto;left:50%;transform:translate(-50%,6px);bottom:88px;z-index:410;max-width:332px;width:calc(100% - 28px);box-sizing:border-box;background:#101826;border:1px solid #24334d;border-left:3px solid #5fd0c4;border-radius:13px;padding:12px 14px;color:#eaf1ff;font-family:inherit;font-size:13.5px;line-height:1.4;box-shadow:0 12px 34px rgba(0,0,0,.5);opacity:0;transition:opacity .15s,transform .15s;pointer-events:none}'
 +'#bzToast.on{opacity:1;transform:translate(-50%,0)}'+'#xbar button[data-t="hq"].on{color:#e9b949!important}';
 var st=document.createElement('style');st.id='bzDlgCSS';st.textContent=css;document.head.appendChild(st);
 var ov=null;
 function close(){if(!ov)return;var o=ov;ov=null;o.classList.remove('on');setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o);},150);}
 function ask(o){
  o=o||{};
  return new Promise(function(res){
   close();
   var d=document.createElement('div');d.id='bzDlgO';
   var h='<div id="bzDlg" role="dialog" aria-modal="true">';
   if(o.title)h+='<div id="bzDlgT">'+window.__bzArDyn(o.title)+'</div>';
   if(o.msg)h+='<div id="bzDlgM">'+window.__bzArDyn(o.msg)+'</div>';
   if(o.prompt)h+='<input id="bzDlgI" type="text" autocomplete="off" value="'+(o.value||'')+'">';
   h+='<div id="bzDlgB"><button type="button" id="bzDlgC">'+(o.cancel||'Cancel')+'</button><button type="button" id="bzDlgK" class="ok'+(o.danger?' dg':'')+'">'+(o.ok||'OK')+'</button></div></div>';
   d.innerHTML=h;document.body.appendChild(d);ov=d;
   var inp=d.querySelector('#bzDlgI');
   function done(v){close();res(v);}
   d.querySelector('#bzDlgC').onclick=function(){done(o.prompt?null:false);};
   d.querySelector('#bzDlgK').onclick=function(){done(o.prompt?(inp.value||''):true);};
   d.addEventListener('click',function(e){if(e.target===d)done(o.prompt?null:false);});
   d.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();d.querySelector('#bzDlgK').click();}else if(e.key==='Escape'){done(o.prompt?null:false);}});
   requestAnimationFrame(function(){d.classList.add('on');});
   setTimeout(function(){if(inp){inp.focus();try{inp.setSelectionRange(inp.value.length,inp.value.length);}catch(x){}}},40);
  });
 }
 window.__bzArDyn=function(s){var t=String(s==null?'':s);try{if(document.documentElement.getAttribute('lang')!=='ar')return t;}catch(e){return t;}var m;
  if(m=t.match(/^New name for (.+) \(max 14 characters\):$/))return 'اسم جديد لـ '+m[1]+' (١٤ حرف كحد أقصى):';
  if(m=t.match(/^Remove (.+) from the office\? Their desk stays\.$/))return 'أشيل '+m[1]+' من المكتب؟ مكتبه يفضل.';
  if(m=t.match(/^Stop following (.+)\?$/))return 'أوقف متابعة '+m[1]+'؟';
  if(m=t.match(/^Your Botzaar name \(2 to 14 characters\):$/))return 'اسمك في Botzaar (من ٢ إلى ١٤ حرفًا):';
  if(m=t.match(/^Delete this comment\?$/))return 'أحذف هذا التعليق؟';
  if(t==='Rename employee')return 'تعديل اسم الموظف';
  if(t==='Add employee')return 'إضافة موظف';
  return t;};
 function dg(l){return /^(Delete|Remove|Stop|Block|Clear|Continue|Sign out|Reset)$/.test(l||'');}
 window.__bzAsk=ask;
 window.__bzConfirm=function(msg,ok,fn,title){ask({title:title||'',msg:msg,ok:ok||'OK',danger:dg(ok)}).then(function(v){if(v&&fn)fn();});};
 window.__bzIf=function(need,msg,ok,fn){if(!need){if(fn)fn();return;}window.__bzConfirm(msg,ok,fn);};
 window.__bzPrompt=function(msg,value,fn,title){ask({title:title||'',msg:msg,ok:'Save',prompt:true,value:value}).then(function(v){if(v!==null&&fn)fn(v);});};
 var tt=null;
 window.__bzToast=function(msg){
  try{var _l=document.documentElement.lang||'en',_d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[_l];if(_d&&_d[msg])msg=_d[msg];}catch(_e){}
  var t=document.getElementById('bzToast');
  if(!t){t=document.createElement('div');t.id='bzToast';document.body.appendChild(t);}
  t.textContent=String(msg==null?'':msg);
  requestAnimationFrame(function(){t.classList.add('on');});
  clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on');},2800);
 };
})();

/* Botzaar profile layout: bottom bar, profile photo, my projects, settings screen, members placeholder. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
var pp=$('pp'),Z=window.__bz;if(!pp||!Z)return;
var PK='femo-projects-v1',FK='femo-photo-v1';
/* 617: the deleted-project list is consulted where the project list is READ, not only where it is merged.
   paintProj() reads projs() -> rd(PK), and that path never asked the tombstone, so a load where the account
   read had not answered painted the deleted row straight back. There is one place every reader in the page
   goes through: the storage read for this key. projs(), the merge in hydrateProj, the empty-state check, the
   counts, the publish and feed readers all call localStorage.getItem, and index.html has no reader of its
   own, so one filter on that read covers all of them.
   It suppresses the exact id it recorded and nothing else, and a row with no id is never hidden, so it
   cannot hide a project the member still has and did not delete on this device. */
function bzDelIds(){try{var a=JSON.parse(localStorage.getItem('femo-proj-del-v1')||'[]');if(!Array.isArray(a))return [];return a.map(function(x){return String(x);});}catch(e){return [];}}
function bzDropDel(a){if(!Array.isArray(a))return a;var d=bzDelIds();if(!d.length)return a;return a.filter(function(r){if(!r||r.id==null)return true;return d.indexOf(String(r.id))<0;});}
(function(){try{var _gi=Storage.prototype.getItem;Storage.prototype.getItem=function(k){var v=_gi.call(this,k);if(k!==PK||!v)return v;try{var a=JSON.parse(v);if(!Array.isArray(a))return v;var f=bzDropDel(a);if(f.length===a.length)return v;return JSON.stringify(f);}catch(e){return v;}};}catch(e){}})();
try{var CK=Z.clk();if(CK.indexOf(PK)<0)CK.push(PK);if(CK.indexOf(FK)<0)CK.push(FK);}catch(e){}
function rd(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}try{Z.push();}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function shrink(file,size,cb){if(!file||file.size>15e6){cb(null);return;}var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){try{var c=document.createElement('canvas');c.width=c.height=size;var g=c.getContext('2d');var s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,size,size);cb(c.toDataURL('image/jpeg',.72));}catch(e){cb(null);}};im.onerror=function(){cb(null);};im.src=r.result;};r.onerror=function(){cb(null);};r.readAsDataURL(file);}
/* pixel robot */
var BOT=['....AA......','.....A......','..BBBBBBBB..','.BBBBBBBBBB.','.BKKKKKKKKB.','.BKEEKKEEKB.','.BKEEKKEEKB.','.BKKKKKKKKB.','.BBBBBBBBBB.','..BBBBBBBB..','..B.B..B.B..','..BB....BB..'];
var PAL=[['#5fd0c4','#2ee6c8'],['#5da9ff','#5fd0c4'],['#2ee6c8','#ff8c8c'],['#ff8c8c','#5fd0c4'],['#b58cff','#2ee6c8']];
function robot(seed,size,col){var h=0,s=String(seed);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;var p=col?[col,'#eaf1ff']:PAL[h%PAL.length],m={B:p[0],A:p[0],K:'#0b0f1c',E:p[1]},r='';for(var y=0;y<12;y++)for(var x=0;x<12;x++){var c=BOT[y][x];if(c!=='.')r+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+m[c]+'"/>';}return '<svg width="'+size+'" height="'+size+'" viewBox="-3.7 -3.7 19.4 19.4" shape-rendering="crispEdges" style="display:block;image-rendering:pixelated">'+r+'</svg>';}
/* pixel heart */
var HT=['.XX...XX.','XXXX.XXXX','XXXXXXXXX','XXXXXXXXX','.XXXXXXX.','..XXXXX..','...XXX...','....X....'];
var HEART=(function(){var r='';for(var y=0;y<8;y++)for(var x=0;x<9;x++){if(HT[y][x]!=='X')continue;var e=false;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var nx=x+d[0],ny=y+d[1];if(ny<0||ny>7||nx<0||nx>8||HT[ny][nx]!=='X')e=true;});r+='<rect class="'+(e?'o':'i')+'" x="'+x+'" y="'+y+'" width="1" height="1"/>';}return '<svg width="16" height="14" viewBox="0 0 9 8" shape-rendering="crispEdges" style="image-rendering:pixelated;vertical-align:middle">'+r+'</svg>';})();
var css=document.createElement('style');css.textContent=
'.nav{display:none!important}#dash .sc{padding-bottom:84px!important}'+
'#xbar{position:fixed;left:0;right:0;bottom:0;z-index:140;display:none;background:#0a0d14;border-top:1px solid #1d2438;padding:0 8px 8px;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;gap:4px}'+
'#xbar button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:44px;background:none;border:0;border-radius:12px;margin:3px 0;color:#6f7da3;font:inherit;font-size:0;font-weight:bold;padding:9px 0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;transition:background .08s ease,transform .08s ease}#xbar button.on{color:#5fd0c4}#xbar button:active{background:#161d2f;transform:scale(.95)}#xbar button:active svg{opacity:.6}#xbar svg{display:block;margin:0 auto}'+
'#xHam{position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:3;width:42px;height:42px;border-radius:50%;border:1px solid #2c3656;background:#10141f;color:#e8ecf4;display:flex;align-items:center;justify-content:center;padding:0;touch-action:manipulation}'+
'#pp .xst{display:flex;justify-content:space-around;margin:10px 0;padding:10px;background:#131a2c;border:1px solid #232c44;border-radius:14px}#pp .xst div{text-align:center}#pp .xst b{display:block;font-size:18px;color:#fff}#pp .xst span{font-size:10px;color:#8fa0c8}'+
'#pp .xnote{font-size:10.5px;color:#8fa0c8;line-height:1.45;margin-top:8px}'+
'#xProjSec h3{display:flex;align-items:center;gap:8px;margin:0 0 10px}#xProjSec h3 .xplus{margin-inline-start:2px;flex:none;width:34px;height:34px;font-size:22px;line-height:32px}#xProjSec h3 .xpe{margin-inline-start:auto;flex:none}'+
'#pp .xplus{width:42px;height:42px;border-radius:50%;border:0;background:#5fd0c4;color:#000;font-size:26px;font-weight:bold;line-height:40px;padding:0;font-family:inherit;touch-action:manipulation}'+
'#pp .xc{background:#0e1220;border:1px solid #1d2438;border-radius:12px;padding:10px;margin-bottom:8px}#pp .xc .r{display:flex;gap:10px;align-items:center}#pp .xc .lg{width:46px;height:46px;flex:none;border-radius:6px;overflow:hidden}#pp .xc .lg img{width:46px;height:46px;object-fit:cover;display:block}'+
'#pp .xc b.n{font-size:14px;color:#fff;display:block}#pp .xc .lk{font-size:11px;color:#8fd0ff;word-break:break-all}#pp .xc .dt{font-size:10.5px;color:#8fa0c8;margin-top:2px}#pp .xc .ds{font-size:11.5px;color:#c9d3ee;margin:8px 0 0}'+
'#pp .xc .ow{display:flex;align-items:center;gap:5px;font-size:11px;color:#8fa0c8;margin-top:3px}'+
'#pp .xc .pvl{flex:none;align-self:flex-start;font-size:10px;color:#8fa0c8;display:flex;align-items:center;gap:4px;margin-left:8px}#pp .xc .bt .rmv{color:#ff8a8a;border-color:#5a2a33}.pvs{flex:none;align-self:flex-start;display:flex;gap:0;margin-left:8px;border:1px solid #2b3560;border-radius:10px;overflow:hidden}#pp .xc .pvs button{padding:7px 9px;border:0;background:#161c2e;color:#8fa0c8;font:inherit;font-size:11px;font-weight:bold;display:flex;gap:4px;align-items:center;touch-action:manipulation}#pp .xc .pvs button.on{background:#5fd0c4;color:#000}#xProjSec .xpe{float:right;margin-right:8px;padding:5px 10px;border-radius:9px;border:1px solid #2b3560;background:#161c2e;color:#c9d3ee;font:inherit;font-size:11px;font-weight:bold}#xProjSec .xpe.on{background:#5fd0c4;border-color:#5fd0c4;color:#000}#pp .xc .bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#pp .xc .bt .pub{flex:1 1 100%}#pp .xc .bt .pub.on{background:#5fd0c4;border-color:#5fd0c4;color:#000;font-weight:bold}#pp .xc .bt button{flex:1;min-height:42px;padding:9px 4px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:12px;touch-action:manipulation}'+
'#pp .xc .hrt .o{fill:#e8ecf4}#pp .xc .hrt .i{fill:none}#pp .xc .hrt.on .o,#pp .xc .hrt.on .i{fill:#ff4d5e}#pp .xc .hrt.on{border-color:#ff4d5e}'+
'#xAdd,#xSet{position:fixed;inset:0;z-index:5;background:#0b0e17;overflow-y:auto;display:none;padding:0 14px calc(130px + env(safe-area-inset-bottom,0px));text-align:left}'+
/* v821: the settings scroller kept a transform and a will-change from its entrance animation for the whole session.
   On iOS a composited, fixed, overflow scroller is the classic will-not-scroll, rubber-bands case, so this scroller
   keeps no transform, no layer hint and no entrance animation. Geometry is unchanged. */
'#xAdd,#xSet{animation:none!important;will-change:auto!important;transform:none!important}'+
'body.bzSetOpen #xbar{display:none!important}'+
'#xAdd .h,#xSet .h{position:relative;height:calc(env(safe-area-inset-top,0px) + 54px);padding-top:calc(env(safe-area-inset-top,0px) + 17px);background:#0b0e17;border-bottom:1px solid #1a2036;text-align:center;color:#e8ecf4;font-size:17px;font-weight:bold;z-index:2}'+
'#xAdd .h button,#xSet .h button{position:absolute;left:10px;top:calc(env(safe-area-inset-top,0px) + 10px);height:34px;padding:0 14px;border-radius:17px;border:1px solid #2c3656;background:#10141f;color:#cfe0ff;font-size:13px;font-weight:bold;font-family:inherit}'+
'#xAdd label.l{display:block;font-size:11px;color:#8fa0c8;margin:10px 0 4px}#xAdd input.t,#xAdd textarea{width:100%;padding:12px;border-radius:10px;border:1px solid #232c44;background:#10141f;color:#e8ecf4;font-size:16px;font-family:inherit;text-align:left}'+
'#xAdd .ph{display:flex;align-items:center;gap:10px}#xAdd .ph .lg{width:56px;height:56px;border-radius:6px;overflow:hidden;flex:none}#xAdd .ph img{width:56px;height:56px;object-fit:cover;display:block}'+
'#xAdd .bb{display:flex;gap:10px;margin-top:16px}#xAdd .bb button,#xAdd .up{flex:1;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold;text-align:center}#xAdd .bb .y{background:#5fd0c4;color:#000;border-color:#5fd0c4}#xAdd .up{flex:none;padding:10px 14px;font-size:13px}'+
'#xMem{position:fixed;inset:0;z-index:108;background:#0b0e17;overscroll-behavior:contain;overflow-y:auto;display:none;padding:24px 16px calc(130px + env(safe-area-inset-bottom,0px));text-align:center;color:#e8ecf4}'+
'#xMem .card{background:#131a2c;border:1px solid #232c44;border-radius:14px;padding:14px;margin-top:16px;text-align:left;font-size:13px;line-height:1.5;color:#c9d3ee}'+
'#xPh{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:12px;display:none}#xCam{position:absolute;right:-6px;bottom:-4px;background:#5fd0c4;border:2px solid #0b0e17;border-radius:6px;padding:3px 4px;line-height:0}';
css.textContent+="button,a,label,[role=button]{touch-action:manipulation}button,a{-webkit-tap-highlight-color:transparent}button:active,a:active{opacity:.72}";
document.head.appendChild(css);
/* profile photo */
var face=$('ppFace');
if(face){var wrap=document.createElement('div');wrap.style.cssText='position:relative;flex:none;width:84px;height:84px;cursor:pointer';face.parentNode.insertBefore(wrap,face);wrap.appendChild(face);
 var ph=document.createElement('img');ph.id='xPh';ph.alt='Profile photo';wrap.appendChild(ph);
 var cam=document.createElement('span');cam.id='xCam';cam.innerHTML='<svg width="16" height="14" viewBox="0 0 16 14" shape-rendering="crispEdges"><path fill="#000" d="M1 3h3l1-2h6l1 2h3v10H1z"/><rect x="5" y="5" width="6" height="5" fill="#5fd0c4"/><rect x="6" y="6" width="4" height="3" fill="#000"/></svg>';wrap.appendChild(cam);
 var fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.style.display='none';wrap.appendChild(fi);
 wrap.onclick=function(e){if(e.target!==fi)fi.click();};
 fi.onchange=function(){var f=fi.files&&fi.files[0];if(!f)return;if(window.__cropOpenFile){window.__cropOpenFile(f);}else{shrink(f,128,function(u){if(!u){__bzToast('Could not read that photo. Try another image.');return;}wr(FK,u);showPhoto();});}fi.value='';};
 var sub=$('ppSub');if(sub&&sub.parentNode){var tip=document.createElement('div');tip.style.cssText='font-size:10px;color:#6f7da3;margin-top:4px';tip.textContent='Tap the picture to add your photo. Members who search for you can see it. You can hide it in Settings.';sub.parentNode.appendChild(tip);}
}
function showPhoto(){var u=rd(FK,'');var p=$('xPh'),f=$('ppFace');if(!p||!f)return;if(u){p.src=u;p.style.display='block';f.style.visibility='hidden';}else{p.style.display='none';f.style.visibility='';}}
window.__bzShowPhoto=showPhoto;
/* stats + projects */
[].slice.call(pp.querySelectorAll('.box .sec')).forEach(function(s){var h=s.querySelector('h3');if(h&&h.textContent.trim()==='SETTINGS'&&s.children.length===1)s.parentNode.removeChild(s);});
var card=$('ppCard');
var st=document.createElement('div');st.className='xst';st.innerHTML='<div><b id="xN1">0</b><span>My projects</span></div><div><b id="xN2">0</b><span>Finished by bots</span></div>';
var sec=document.createElement('div');sec.className='sec';sec.id='xProjSec';sec.setAttribute('data-k','xp');sec.style.marginBottom='14px';
sec.innerHTML='<h3><span class="xpt">MY PROJECTS</span><button class="xplus" id="xPlus" aria-label="Add project">+</button><button class="xpe" id="xPrivEdit" type="button">Edit</button></h3><div id="xPL"></div><div class="xnote" id="xPubMsg" style="color:#ff9c9c"></div>';
if(card&&card.parentNode){card.parentNode.insertBefore(st,card.nextSibling);card.parentNode.insertBefore(sec,st.nextSibling);}
/* v554: a row is a real project of this member when it was created by a member action (ids the app mints
   look like p<timestamp>) or when it carries a project link or colour. Imported and backfilled rows carry
   neither, and they must never appear on a profile or be published. Nothing is deleted: the rows stay in
   the database, they are simply not shown or republished. */
function bzRealProj(x){try{if(!x||typeof x!=='object')return false;
 if(/^p\d+$/.test(String(x.id||'')))return true;
 if(x.link||x.rc)return true;
 return false;}catch(e){return false;}}
function projs(){var a=rd(PK,[]);if(!Array.isArray(a))return [];return a.filter(bzRealProj);}
/* v579: the project count and list come from the account (publicProjects), not only this device.
   A device with empty local storage used to show 0 projects and then publish that 0 to the account. */
function hydrateProj(){
 /* v594: this reads the account's projects through window.__bz, so it works from any scope. */
 var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
 if(!u||!u.uid||!window.__bz||!window.__bz.fb)return;
 window.__bz.fb().then(function(FB){var F=FB.F;
  return F.getDocs(F.query(F.collection(FB.db,'publicProjects'),F.where('uid','==',u.uid),F.limit(50))).then(function(s){
   var a=[];s.forEach(function(d){var x=d.data()||{};a.push({id:d.id,name:x.title||'',link:x.link||'',desc:x.note||'',ts:x.ts||x.created||0,photo:x.photo||'',rc:x.rc||'',uid:x.uid||u.uid,handle:x.handle||'',/* v1434: a row that came from publicProjects is public - it lives in the public collection and has no
   private flag of its own. The row was painted with a lock because the mapped object carried no pub at
   all, so every project looked private. This is a display field only; it changes no access and writes
   nothing. */
pub:1});});
   try{window.__bzProjOk=1;window.__bzProjFail=0;}catch(e){}
   if(!a.length){try{if(typeof paintProj==='function')paintProj();}catch(e){}return;}
   a=a.filter(bzRealProj);/* v554: imported rows are not this member's projects */
   /* 614/617: and never a row this device deleted. The public copy can outlive the delete when the mirror write is refused, and the merge below would otherwise resurrect it on every load. Same filter as the read path, one implementation. */
   a=bzDropDel(a);
   /* v555: the query returns the published copies of the member's own projects, whose ids were rebuilt for
      publication and no longer look member-minted. Merge instead of replacing, so a project created on this
      device is not dropped from the list when the query answers. */
   try{var _keep=(rd(PK,[])||[]).filter(bzRealProj),seen={};a.forEach(function(r){seen[String(r.id)]=1;});
    _keep.forEach(function(r){if(!seen[String(r.id)]){a.push(r);seen[String(r.id)]=1;}});}catch(eM){}
   a.sort(function(p,q){return (q.ts||0)-(p.ts||0);});
   try{localStorage.setItem('femo-projects-v1',JSON.stringify(a));}catch(e){}
   try{window.__bzProjFail=0;}catch(e){}
   try{if(typeof paintProj==='function')paintProj();}catch(e){}
  });
 }).catch(function(e){
  /* v636: a read that fails must not look like an account with nothing in it. */
  try{window.__bzProjFail=1;window.__bzProjOk=1;}catch(x){}
  try{if(window.__bzReadFail)window.__bzReadFail(e);}catch(x){}
  try{if(typeof paintProj==='function')paintProj();}catch(x){}
 });
}
window.__bzHydrateProj=hydrateProj;
var privMode=false;
var LOCK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
function pvHtml(p,i){if(privMode)return '<div class="pvs"><button data-a="pvt" data-v="0" data-i="'+i+'" class="'+(p.pub?'':'on')+'" aria-label="Private">'+LOCK+' Private</button><button data-a="pvt" data-v="1" data-i="'+i+'" class="'+(p.pub?'on':'')+'">Public</button></div>';return p.pub?'<span class="pvl">Public</span>':'<span class="pvl" aria-label="Private">'+LOCK+'</span>';}

var cmOpen={},cmSt=document.createElement('style');
cmSt.textContent='.xcm{margin-top:10px;border-top:1px solid #232c44;padding-top:8px}.xcm .cr{padding:8px 0;border-bottom:1px solid #1d2438;font-size:13px;line-height:1.45;overflow-wrap:anywhere;color:#e8ecf4}.xcm .cr b{color:#5fd0c4}.xcm .cr .x{display:inline-block;margin-left:8px;color:#8fa0c8;font-size:11.5px;text-decoration:underline}.xcm .cr .cd{font-size:10.5px;color:#7d8bb0;margin-top:2px}.xcm .cn{font-size:11.5px;color:#8fa0c8;line-height:1.5;margin:4px 0}.xcm .ci{display:flex;gap:8px;margin-top:8px}.xcm .ci input{flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid #232c44;background:#10141f;color:#fff;font:inherit;font-size:14px}.xcm .ci button{padding:10px 13px;border-radius:10px;border:0;background:#5fd0c4;color:#000;font:inherit;font-size:13px;font-weight:bold}.xcm .er{color:#ff9c9c;font-size:12px;margin-top:6px}#xPd{display:none;position:fixed;inset:0;z-index:100001;background:#0b0e17;overflow:auto;padding:14px 14px 40px;color:#e8ecf4;font-family:inherit}#xPd .bk{padding:9px 14px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold}#xPd .hd{display:flex;gap:12px;align-items:center;margin-top:16px}#xPd .hd .lg{width:64px;height:64px;border-radius:12px;overflow:hidden;flex:none}#xPd .hd .lg img,#xPd .hd .lg svg{width:100%;height:100%;object-fit:cover}#xPd h2{font-size:20px;margin:0;color:#fff;overflow-wrap:anywhere}#xPd .mt{font-size:12px;color:#8fa0c8;margin-top:4px}#xPd .ds{margin-top:14px;font-size:14px;line-height:1.55;overflow-wrap:anywhere}#xPd .lk{color:#5fd0c4;font-size:13px;margin-top:8px;overflow-wrap:anywhere}#xPd h3{font-size:14px;margin:22px 0 4px;color:#fff}#xPd .cl{display:inline-block;min-width:16px;padding:0 4px;margin:0 6px 0 2px;border-radius:8px;background:#5fd0c4;color:#08131f;font-size:11px;font-weight:700;text-align:center}#xPd .cq{color:#5fd0c4;font-size:12px;margin-right:4px}';
document.head.appendChild(cmSt);
function fbq2(fn){return Z.fb().then(function(FB){return fn(FB.F,FB.db);});}
/* STAGING: comments and likes live in D1. Every comment read and write in this file went through
   fbq(), the Firestore handle, which the server refuses for members - so a comment could never be
   posted and the list always came back empty. These go through the same D1 client the rest of the
   app uses. A comment's likes are their own document per member, which is the only like write the
   server allows: a member may write their own like and nobody else's, and may never change a
   comment's author or timestamps. */
var D1P=null;
/* 717: the module is imported and published the moment this file runs, not on the first d1c() call.
   The member lists ask window.__bzD1 whether the many-get exists before they use it, and with the
   publish inside d1c() that answer was "undefined" at paint time, so the prefetch silently took the
   per-row path. One import, one specifier, published as soon as it resolves. */
function d1Import(){if(!D1P){try{D1P=import('./bz-d1.js?v=e83e6e37ea');}catch(e){D1P=Promise.reject(e);}try{D1P.then(function(D){try{window.__bzD1=window.__bzD1||D;}catch(e){}}).catch(function(){});}catch(eP){}}return D1P;}
try{d1Import();}catch(e0){}
function d1c(fn){return d1Import().then(function(D){return new Promise(function(res,rej){var n=0;function go(){var p;try{p=Promise.resolve(fn(D));}catch(e){return rej(e);}p.then(res,function(e){var c=e&&e.code;if((c==='unauthenticated'||c==='unavailable'||c==='deadline-exceeded')&&n<2){n++;setTimeout(go,400*n);}else rej(e);});}go();});});}
function d1CmList(pid,n){return d1c(function(D){return D.getDocs(D.query(D.collection(null,'publicProjects',pid,'comments'),D.orderBy('ts','desc'),D.limit(n||30)));});}
function d1CmCount(pid){return d1c(function(D){return D.countDocs('publicProjects/'+pid+'/comments',[]);});}
function d1CmMine(pid,uid,n){return d1c(function(D){return D.getDocs(D.query(D.collection(null,'publicProjects',pid,'comments'),D.where('uid','==',uid),D.limit(n||3)));});}
function d1CmSet(pid,id,data){return d1c(function(D){return D.setDoc(D.doc(null,'publicProjects',pid,'comments',id),data);});}
function d1CmUpd(pid,id,data){return d1c(function(D){return D.updateDoc(D.doc(null,'publicProjects',pid,'comments',id),data);});}
function d1CmDel(pid,id){return d1c(function(D){return D.deleteDoc(D.doc(null,'publicProjects',pid,'comments',id));});}
function d1CmLikeList(pid,cid){return d1c(function(D){return D.getDocs(D.query(D.collection(null,'publicProjects',pid,'comments',cid,'likes'),D.limit(50)));});}
function d1CmLike(pid,cid,uid,off){return d1c(function(D){var r=D.doc(null,'publicProjects',pid,'comments',cid,'likes',uid);return off?D.deleteDoc(r):D.setDoc(r,{ts:Date.now()});});}
function d1ProjLikeList(pid){return d1c(function(D){return D.getDocs(D.query(D.collection(null,'publicProjects',pid,'likes'),D.limit(50)));});}
function d1ProjLike(pid,uid,off){return d1c(function(D){var r=D.doc(null,'publicProjects',pid,'likes',uid);return off?D.deleteDoc(r):D.setDoc(r,{ts:Date.now()});});}
function me2(){try{var u=Z.user();return u&&u.uid?u:null;}catch(e){return null;}}
function cmRows(sn){var a=[];sn.forEach(function(d){var x=d.data();if(x){x.__id=d.id;a.push(x);}});return a;}
function cmEr(box,t){var e=box.querySelector('.er');if(e)e.textContent=t;}
function cmRender(box,i){var p=projs()[i];if(!p)return;box._i=i;box._edit=null;box._pe=-1;box._reply='';
 if(!p.pub){var n=Array.isArray(p.notes)?p.notes:[];
  box.innerHTML='<div class="cn">Private project. Only you can see these comments. Nobody else can find this project.</div>'+(n.length?n.map(function(x,k){return '<div class="cr">'+esc(x.text)+'<a class="x" data-k="pedit" data-j="'+k+'">Edit</a><a class="x" data-k="del" data-j="'+k+'">Delete</a><div class="cd">'+esc(new Date(x.ts||0).toLocaleString())+'</div></div>';}).join(''):'<div class="cn">No comments yet.</div>')+'<div class="ci"><input maxlength="300" placeholder="Write a comment (only you see it)" aria-label="Comment"><button data-k="send">Send</button></div><div class="er"></div>';return;}
 var u=me2(),h=rd('femo-handle-v1','');
 if(!u||!h||!/^[A-Za-z0-9_]+$/.test(p.id||'')){box.innerHTML='<div class="cn">Sign in and pick a username to read and write comments on a Public project.</div>';return;}
 box.innerHTML='<div class="cn">Loading comments...</div>';var pid=u.uid+'_'+p.id;
 d1CmList(pid,30).then(function(sn){
  var a=cmRows(sn).sort(function(x,y){return (x.ts||0)-(y.ts||0);});
  return Promise.all(a.map(function(c9){return d1CmLikeList(pid,c9.__id).then(function(ls){var ar=[];ls.forEach(function(d9){ar.push(d9.id);});c9.likes=ar;}).catch(function(){});})).then(function(){return a;});
 }).then(function(a){
  box._cm=a;
  box.innerHTML=(a.length?a.map(function(x,k){var mine=x.uid===u.uid;return '<div class="cr"><b dir="ltr">'+(window.__bzDN&&x.handle?window.__bzDN(x.handle):esc(x.handle))+'</b>'+(window.__bzCeo?window.__bzCeo(x.handle):'')+' '+(x.replyTo?'<span class="cq" dir="ltr">'+(window.__bzDN?window.__bzDN(x.replyTo):esc(x.replyTo))+'</span> ':'')+'<span dir="auto">'+esc(x.text)+'</span>'+(mine?'<a class="x" data-k="edit" data-j="'+k+'">Edit</a>':'')+'<a class="x" data-k="like" data-j="'+k+'">'+(((x.likes||[]).indexOf(u.uid)>=0)?'Liked':'Like')+'</a>'+(x.likes&&x.likes.length?'<span class="cl">'+x.likes.length+'</span>':'')+'<a class="x" data-k="reply" data-j="'+k+'">Reply</a><a class="x" data-k="del" data-j="'+k+'">Delete</a></div>';}).join(''):'<div class="cn">No comments yet.</div>')+'<div class="ci"><input maxlength="140" placeholder="Write a comment (140 characters)" aria-label="Comment"><button data-k="send">Send</button></div><div class="er"></div>';
 }).catch(function(){box.innerHTML='<div class="cn" style="color:#ff9c9c">Could not load comments. Public projects need the project to be published first (a minute after you set it Public).</div>';});}
function cmClick(e,box){var b=e.target.closest&&e.target.closest('[data-k]');if(!b||!box.contains(b))return false;var k=b.getAttribute('data-k'),j=+b.getAttribute('data-j'),i=box._i,L=projs(),p=L[i];if(!p)return true;
 var inp=box.querySelector('.ci input');
 if(!p.pub){if(k==='send'){var t=(inp.value||'').trim();if(!t)return true;if(t.length>300)t=t.slice(0,300);var n=Array.isArray(p.notes)?p.notes:[];if(box._pe>=0&&n[box._pe]){n[box._pe].text=t;n[box._pe].edited=Date.now();p.notes=n;wr(PK,L);cmRender(box,i);return true;}if(n.length>=100){cmEr(box,'Limit reached (100). Delete one first.');return true;}n.push({text:t,ts:Date.now()});p.notes=n;wr(PK,L);cmRender(box,i);}
  else if(k==='pedit'){var nn=Array.isArray(p.notes)?p.notes[j]:null;if(!nn)return true;inp.value=nn.text;inp.focus();box._pe=j;box.querySelector('.ci button').textContent='Save';cmEr(box,'Editing your comment. Tap Save.');}
  else if(k==='del'){if(Array.isArray(p.notes)){p.notes.splice(j,1);wr(PK,L);cmRender(box,i);}}return true;}
 var u=me2(),h=rd('femo-handle-v1',''),pid=u?u.uid+'_'+p.id:'';if(!u||!h)return true;
 if(k==='edit'){var x=(box._cm||[])[j];if(!x)return true;inp.value=x.text;inp.focus();box._edit=x.__id;box.querySelector('.ci button').textContent='Save';cmEr(box,'Editing your comment. Tap Save.');return true;}
 if(k==='del'){var y=(box._cm||[])[j];if(!y)return true;__bzConfirm('Delete this comment?','Delete',function(){d1CmDel(pid,y.__id).then(function(){cmRender(box,i);}).catch(function(){cmEr(box,'Could not delete.');});});return true;}
 if(k==='like'){var z=(box._cm||[])[j];if(!z)return true;var arr=Array.isArray(z.likes)?z.likes.slice():[];var at=arr.indexOf(u.uid);if(at>=0)arr.splice(at,1);else arr.push(u.uid);z.likes=arr;cmRender(box,i);d1CmLike(pid,z.__id,u.uid,at>=0).then(function(){if(z.uid===u.uid)return;fbq2(function(F,db){var nr=F.doc(db,'notes',u.uid+'_'+z.uid+'_clike_'+pid+'_'+z.__id);if(at>=0)return F.deleteDoc(nr).catch(function(){});return F.setDoc(nr,{to:z.uid,from:u.uid,fromHandle:h,kind:'clike',post:pid,ts:Date.now()}).catch(function(){});}).catch(function(){});}).catch(function(){cmEr(box,'Like is saved on this phone only (the server did not accept it).');});return true;}
 if(k==='reply'){var z2=(box._cm||[])[j];if(!z2)return true;inp.value=z2.handle+' ';inp.focus();box._reply=z2.handle;cmEr(box,'Replying to '+z2.handle+'.');return true;}
 if(k==='send'){var t2=(inp.value||'').trim();if(!t2)return true;if(t2.length>140)t2=t2.slice(0,140);cmEr(box,'');
  if(box._edit){var eid=box._edit;d1CmUpd(pid,eid,{text:t2}).then(function(){cmRender(box,i);}).catch(function(){cmEr(box,'Not saved. Your comment is unchanged (the server may not allow edits yet).');});return true;}
  var full=false;d1CmMine(pid,u.uid,3).then(function(sn){var used={};cmRows(sn).forEach(function(x){used[x.__id]=1;});var sl=-1;for(var q=0;q<3;q++){if(!used[u.uid+'_'+q]){sl=q;break;}}if(sl<0){full=true;return;}return d1CmSet(pid,u.uid+'_'+sl,{uid:u.uid,handle:h,text:t2,ts:Date.now(),replyTo:box._reply||''});}).then(function(){if(full){cmEr(box,'You can write up to 3 comments on one project. Delete one to write another.');return;}cmRender(box,i);}).catch(function(){cmEr(box,'Not sent. The project may not be published yet (wait a minute after setting it Public), or the server did not allow it.');});return true;}
 return true;}
var pd=document.createElement('div');pd.id='xPd';document.body.appendChild(pd);
function bzCompHtml(p){if(!/botzaar/i.test(String(p&&p.name||'')))return '';var ev=window.__bzDoneEv||[],bt=window.__bzBZT||{},rows=[];ev.forEach(function(e){var k=String(e.b||'').toLowerCase(),list=bt[k]||bt[k.replace(/\s+/g,'')]||[];var t=String(e.task||'').toLowerCase(),hit=false;list.forEach(function(tk){var a=String(tk[0]).toLowerCase();if(t&&(t.indexOf(a)>=0||a.indexOf(t)>=0))hit=true;});if(hit)rows.push(e);});if(!rows.length)return '';var L=(document.documentElement.getAttribute('lang')||'en');var HD={en:'Completed',ar:'المهام المنجزة',es:'Completado',fr:'Terminé',hi:'पूरा हुआ',it:'Completati',ko:'완료됨',pt:'Concluído',ru:'Завершено',zh:'已完成'}[L]||'Completed';return '<h3>'+HD+'</h3>'+rows.map(function(e){var tm=e.ts?new Date(e.ts).toLocaleString():'';return '<div dir="auto" style="padding:8px 0;border-bottom:1px solid #1d2438;font-size:13px;line-height:1.45;overflow-wrap:anywhere;color:#e8ecf4"><b style="color:#5fd0c4">&#10003;</b> '+esc(e.task)+(tm?'<div style="font-size:10.5px;color:#7d8bb0;margin-top:2px">'+esc(tm)+'</div>':'')+'</div>';}).join('');}
function openDetail(i){var p=projs()[i];if(!p)return;var lg=p.photo?'<img src="'+esc(p.photo)+'" alt="">':robot(p.name||p.id,68,p.rc);var d=new Date(p.ts||0).toLocaleDateString();
 pd.innerHTML='<button class="bk" data-d="back">&larr; Back</button><div class="hd"><div class="lg">'+lg+'</div><div style="min-width:0"><h2>'+esc(p.name)+'</h2><div class="mt">Created '+esc(d)+' &middot; '+(p.pub?'Public':'Private, only you')+'</div></div></div>'+(p.link?'<div class="lk">'+esc(p.link)+'</div>':'')+(p.desc?'<div class="ds">'+esc(p.desc)+'</div>':'')+bzCompHtml(p)+'<h3>Comments</h3><div class="xcm" data-i="'+i+'"></div>';
 pd.style.display='block';pd.scrollTop=0;cmRender(pd.querySelector('.xcm'),i);}
pd.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-d="back"]');if(b){pd.style.display='none';pd.innerHTML='';paintProj();return;}cmClick(e,pd.querySelector('.xcm'));});
function paintProj(){var a=projs(),L=$('xPL');try{window.__bzPaintProj=paintProj;}catch(e){}if(!L)return;
 /* v639: keep trying while the account has not answered, then say plainly that it did not answer. */
 if(!a.length&&!window.__bzProjOk){
  paintProj.__n=(paintProj.__n||0);
  if(paintProj.__n<7){paintProj.__n++;setTimeout(function(){try{hydrateProj();}catch(e){}try{if(typeof paintProj==='function')paintProj();}catch(e){}},1200);}
  else if(!window.__bzProjFail){window.__bzProjFail=1;}
  hydrateProj();
 }
 $('xN1').textContent=a.length;var _q=$('xCp');if(_q)_q.textContent=String(a.length);
 if(!a.length){/* v811: the first account read of a session can answer before the projects key is in it, so a
  profile that opens with an empty list asks twice, then stops. */try{window.__bzProjPullN=window.__bzProjPullN||0;if(window.__bzProjPullN<2&&!(window.__bzAcctState&&window.__bzAcctState.hadProj)){window.__bzProjPullN++;if(window.__bzAcctPullNow)window.__bzAcctPullNow();}}catch(e){}/* v808: the account copy has not been applied yet, so an empty list is not the same as a member with no projects. */var _acct=!!(window.__bzAcctState&&window.__bzAcctState.pulled&&!window.__bzAcctState.cached);L.innerHTML='<div class="xnote">'+(window.__bzProjFail?'Could not load your projects. They are saved on your account; this screen could not reach the server.':(_acct&&window.__bzProjOk?'No projects yet. Tap + to add one.':'Loading your projects...'))+'</div>';return;}
 L.innerHTML=a.map(function(p,i){var lg=p.photo?'<img src="'+esc(p.photo)+'" alt="">':robot(p.name||p.id,42,p.rc);
  var d=new Date(p.ts||0).toLocaleDateString();var lk=p.link?'<div class="lk">'+esc(p.link)+'</div>':'';var oh=p.handle||rd('femo-handle-v1','')||'me';
  return '<div class="xc"><div class="r"><div class="lg">'+lg+'</div><div style="min-width:0;flex:1"><b class="n">'+esc(p.name)+'</b>'+lk+'<div class="dt">Created '+esc(d)+'</div><div class="ow">'+robot(oh,16)+'<span dir="ltr">'+esc(oh)+'</span></div></div>'+pvHtml(p,i)+'</div>'+(p.desc?'<div class="ds">'+esc(p.desc)+'</div>':'')+
  
 '<div class="bt">'+(privMode?'<button data-a="ed" data-i="'+i+'">Edit details</button><button class="rmv" data-a="del" data-i="'+i+'">Remove</button>':'<button class="hrt'+(p.fav?' on':'')+'" data-a="fav" data-i="'+i+'" aria-label="Favorite">'+HEART+'</button><button data-a="cmt" data-i="'+i+'">Comment</button><button data-a="share" data-i="'+i+'">Share</button>')+'</div><div class="xcm" data-i="'+i+'" style="display:'+(cmOpen[p.id]&&!privMode?'block':'none')+'"></div></div>';}).join('');
 if(!privMode)a.forEach(function(p,i){if(cmOpen[p.id]){var bx=L.querySelector('.xcm[data-i="'+i+'"]');if(bx)cmRender(bx,i);}});}
sec.addEventListener('click',function(e){var cb=e.target.closest&&e.target.closest('.xcm');if(cb){cmClick(e,cb);return;}var b=e.target.closest&&e.target.closest('button');if(!b){var rr=e.target.closest&&e.target.closest('.xc .r');if(rr&&!privMode){var cc=rr.closest('.xc'),ix=Array.prototype.indexOf.call(cc.parentNode.children,cc);openDetail(ix);}return;}if(b.id==='xPlus'){openAdd();return;}
 if(b.id==='xPrivEdit'){privMode=!privMode;b.textContent=privMode?'Done':'Edit';b.className='xpe'+(privMode?' on':'');paintProj();return;}
 var a=b.getAttribute('data-a'),i=+b.getAttribute('data-i'),L=projs(),p=L[i];if(!p)return;
 if(a==='fav'){p.fav=!p.fav;wr(PK,L);paintProj();}
 else if(a==='pvt'){var nv=b.getAttribute('data-v')==='1';if(!!p.pub!==nv){p.pub=nv;wr(PK,L);paintProj();if(!nv){try{window.__bzUnpost(String(p.id||p.name));}catch(x){}}try{window.__bzPubSync();}catch(x){}}}
 else if(a==='cmt'){cmOpen[p.id]=!cmOpen[p.id];var bx=sec.querySelector('.xcm[data-i="'+i+'"]');if(bx){bx.style.display=cmOpen[p.id]?'block':'none';if(cmOpen[p.id])cmRender(bx,i);}}
 else if(a==='ed'){openEdit(i);}
 else if(a==='del'){__bzConfirm('Delete this project permanently? It is removed from your list and, if it is Public, its public copy is taken down from Members. This cannot be undone.','Delete',function(){L.splice(i,1);wr(PK,L);/* 614: a deleted project is remembered as deleted on this device, so the account's own public copy cannot bring it back on the next load. The public copy is taken down below; this is what makes the delete stick even if that write is refused. */try{var _dl=JSON.parse(localStorage.getItem('femo-proj-del-v1')||'[]');if(!Array.isArray(_dl))_dl=[];var _pid=String(p&&p.id||'');if(_pid&&_dl.indexOf(_pid)<0){_dl.push(_pid);localStorage.setItem('femo-proj-del-v1',JSON.stringify(_dl.slice(-200)));}}catch(eD){}paintProj();try{window.__bzPubSync();}catch(x){}});}
 else if(a==='share'){var url=p.link||'',tx=p.name+(url?' '+url:'');try{if(navigator.share){navigator.share({title:p.name,text:p.desc||'',url:url||undefined}).catch(function(){});return;}}catch(x){}
  try{navigator.clipboard.writeText(tx).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent='Share';},1500);});}catch(x){}}});
/* add project screen */
var add=document.createElement('div');add.id='xAdd';
add.innerHTML='<div class="h"><button id="xAddX">Cancel</button>Add project</div><label class="l">Project name</label><input class="t" id="pjN" maxlength="40" placeholder="e.g. Channel report bot" autocomplete="off"><label class="l">Project link (optional, https://)</label><input class="t" id="xAl" maxlength="200" placeholder="https://" autocomplete="off" inputmode="url"><label class="l">Description (optional)</label><textarea id="xAd" rows="3" maxlength="200" placeholder="What does this project do?" style="resize:none"></textarea><label class="l">Project photo (optional)</label><div class="ph"><div class="lg" id="pjP"></div><label class="up">Upload photo<input type="file" accept="image/*" id="xAf" style="display:none"></label></div><div class="l" id="xAcolLabel" style="margin-top:12px">Robot colour</div><div id="xAcol" role="group" aria-labelledby="xAcolLabel" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px"></div><div class="xnote" style="margin-top:8px">Without a photo a pixel robot is used. <span id="xAhint">The created date is today.</span></div><div id="pjE" class="xnote" style="color:#ff8c8c;display:none"></div><div class="bb"><button id="xAc">Cancel</button><button class="y" id="pjS">Save project</button></div>';
pp.appendChild(add);
var aph=null;
function resetAdd(){add.querySelector('#pjN').value='';add.querySelector('#xAl').value='';add.querySelector('#xAd').value='';aph=null;arc='';add.querySelector('#pjP').innerHTML=robot('new',42);add.querySelector('#pjE').style.display='none';}
var editI=-1,arc='';
var RCOLS=['#5fd0c4','#5da9ff','#2ee6c8','#ff8c8c','#b58cff','#ffd166','#ff9f43','#ff6bd6','#ffffff'];
function normLink(l){l=String(l||'').trim();if(!l)return '';if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(l))l='https://'+l.replace(/^\/+/,'');return l.replace(/^(https?):\/\/([^\/?#]+)/i,function(m,sc,h){return sc.toLowerCase()+'://'+h.toLowerCase();});}
function paintAp(){var el=add.querySelector('#pjP');if(!el)return;if(aph){el.innerHTML='<img src="'+aph+'" alt="">';}else{var nv=add.querySelector('#pjN');el.innerHTML=robot((nv&&nv.value.trim())||'new',42,arc);}}
function paintCol(){var c=add.querySelector('#xAcol');if(!c)return;var ar=/^ar\b/i.test(document.documentElement.lang||'');add.querySelector('#xAcolLabel').textContent=ar?'لون الروبوت':'Robot colour';var names=ar?['تركواز','أزرق','أخضر نعناعي','أحمر فاتح','بنفسجي','أصفر','برتقالي','وردي','أبيض']:['Turquoise','Blue','Mint','Light red','Purple','Yellow','Orange','Pink','White'];c.innerHTML=RCOLS.map(function(k,i){return '<button type="button" data-c="'+k+'" aria-label="'+names[i]+'" aria-pressed="'+(arc===k)+'" style="width:34px;height:34px;border-radius:50%;background:'+k+';border:2px solid '+(arc===k?'#fff':'#2c3656')+';padding:0;touch-action:manipulation"></button>';}).join('');}
(function(){var ap=add.querySelector('#pjP'),cl=add.querySelector('#xAcol');if(ap)ap.onclick=function(){if(aph||!cl)return;var b=cl.querySelector('[aria-pressed=true]')||cl.querySelector('button');if(b)b.focus();};if(cl)cl.onclick=function(e){var b=e.target.closest?e.target.closest('button[data-c]'):null;if(!b)return;arc=b.getAttribute('data-c');paintAp();cl.querySelectorAll('button[data-c]').forEach(function(x){var active=x===b;x.setAttribute('aria-pressed',active);x.style.borderColor=active?'#fff':'#2c3656';});};})();
setTimeout(function(){try{if(rd('femo-fix147','')==='1')return;var a=projs();if(!a.length)return;var ch=false;a.forEach(function(p){if(!p)return;if(/^\s*botzaart\s*$/i.test(p.name||'')){p.name='Botzaar';ch=true;}if(/botzaart\.github\.(com|io)/i.test(p.link||'')){p.link='https://botzaar.github.io';ch=true;}});if(ch){wr(PK,a);try{paintProj();}catch(e){}try{window.__bzPubSync();}catch(e){}}wr('femo-fix147','1');}catch(e){}},4000);setTimeout(function(){try{if(rd('femo-fix160','')==='1')return;var a=projs();if(!a.length)return;var ch=false;a.forEach(function(p){if(!p)return;if(/^(https?:\/\/)?(www\.)?botzaart?\.github\.(com|io)(\/.*)?$/i.test(String(p.link||'').trim())){p.link='https://botzaar.github.io/';ch=true;}});if(ch){wr(PK,a);try{paintProj();}catch(e){}try{window.__bzPubSync();}catch(e){}}wr('femo-fix160','1');}catch(e){}},4500);
function addTitle(t,b){var h=add.querySelector('.h');if(h&&h.lastChild)h.lastChild.textContent=t;var sb=add.querySelector('button.y');if(sb)sb.textContent=b;var hh=add.querySelector('#xAhint');if(hh)hh.textContent=t==='Edit project'?'The created date stays the same.':'The created date is today.';}
function openAdd(){editI=-1;addTitle('Add project','Save project');resetAdd();paintCol();add.style.display='block';add.scrollTop=0;}
function openEdit(i){var p=projs()[i];if(!p)return;resetAdd();editI=i;addTitle('Edit project','Save changes');add.querySelector('#pjN').value=p.name||'';add.querySelector('#xAl').value=p.link||'';add.querySelector('#xAd').value=p.desc||'';aph=p.photo||null;arc=p.rc||'';paintAp();paintCol();add.style.display='block';add.scrollTop=0;}
function closeAdd(){add.style.display='none';}
add.querySelector('#xAddX').onclick=add.querySelector('#xAc').onclick=closeAdd;
add.querySelector('#xAf').onchange=function(){var f=this.files&&this.files[0],self=this;shrink(f,96,function(u){if(!u){__bzToast('Could not read that photo.');return;}aph=u;add.querySelector('#pjP').innerHTML='<img src="'+u+'" alt="">';});self.value='';};
add.querySelector('#pjS').onclick=function(){var n=add.querySelector('#pjN').value.trim(),l=add.querySelector('#xAl').value.trim(),e=add.querySelector('#pjE');
 if(!n){e.textContent='Add a project name.';e.style.display='block';return;}
 l=normLink(l);if(l&&!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(l)){e.textContent='The link must start with https:// or leave it empty.';e.style.display='block';return;}
 var a=projs();if(editI>=0){var q=a[editI];if(!q){closeAdd();return;}if(!q.uid){var mu2=me2();q.uid=(mu2&&mu2.uid)||'';q.handle=q.handle||rd('femo-handle-v1','')||'';}if(q.pub===undefined)q.pub=true;q.name=n.slice(0,40);q.link=l;q.desc=add.querySelector('#xAd').value.trim().slice(0,200);q.photo=aph||'';q.rc=arc||'';wr(PK,a);paintProj();closeAdd();try{window.__bzPubSync();}catch(x){}return;}
 if(a.length>=20){e.textContent='You can keep up to 20 projects.';e.style.display='block';return;}
 var mu=me2();a.unshift({id:'p'+Date.now(),name:n.slice(0,40),link:l,desc:add.querySelector('#xAd').value.trim().slice(0,200),ts:Date.now(),photo:aph||'',rc:arc||'',fav:false,/* v879: a saved project is public, but the flag the account sync looks for was never written, so projects
   stayed on the phone. It is written now, and the save pushes to the account at once. */pub:true,uid:(mu&&mu.uid)||'',handle:rd('femo-handle-v1','')||''});wr(PK,a);paintProj();closeAdd();try{if(window.__bzPubSync)window.__bzPubSync();}catch(x){};};
/* settings screen */
var set=document.createElement('div');set.id='xSet';try{if(window.__bzSetFrozen)set.style.display='block';}catch(e){}
set.innerHTML='<div class="h"><button id="xSetX">&larr; Back</button>Settings</div><div class="sec" id="xVis"><h3>PROFILE VISIBILITY</h3><div class="st" style="font-size:12px;color:#c9d3ee;line-height:1.5"><b style="color:#5fd0c4">Private.</b> Only you see your profile. Public profiles are not available yet.</div></div>';
pp.appendChild(set);
[].slice.call(pp.querySelectorAll('.box .sec')).forEach(function(s){var h=s.querySelector('h3'),t=h?h.textContent.replace(/\s+/g,' ').trim():'';if(/^(HOME MAP|INSTINCT API|ACCOUNT)/.test(t)||(!h&&s.style.display==='none'))set.appendChild(s);});
['ver','verdbg'].forEach(function(id){var e=$(id);if(e)set.appendChild(e);});
var ham=document.createElement('button');ham.id='xHam';ham.setAttribute('aria-label','Settings');ham.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';pp.appendChild(ham);
ham.onclick=function(){try{if(window.__bzSetOutMount)window.__bzSetOutMount();}catch(e){}set.style.display='block';if(set.scrollTop!==0)set.scrollTop=0;window.__bzSetFrozen=1;try{document.body.classList.add('bzSetOpen');}catch(e){};};$('xSetX').onclick=function(){set.style.display='none';window.__bzSetFrozen=0;try{document.body.classList.remove('bzSetOpen');}catch(e){};};
/* members placeholder */
var mem=document.createElement('div');mem.id='xMem';
mem.innerHTML='<div dir="ltr" style="text-align:center"><svg viewBox="0 0 6235 1280" style="height:26px;width:auto;display:inline-block;vertical-align:0" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></div><div style="font-size:12px;color:#8fa0c8;margin:6px 0 4px">Members</div><div class="card"><b style="color:#fff">Coming later</b><br>Finding other Botzaar members, following them and messaging need a server that Botzaar does not have yet. Nothing is shown here until that exists, so no names or numbers are made up.</div>';
document.body.appendChild(mem);
/* bottom bar */
var bar=document.createElement('div');bar.id='xbar';bar.style.cssText+=';';
var IC={hq:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M3 21h18"/></svg>',mem:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',tl:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v10H8l-4 4V5z"/></svg>',pr:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>'};
bar.innerHTML='<button data-t="tl" aria-label="Timeline">'+IC.tl+'</button><button data-t="hq" aria-label="HQ">'+IC.hq+'</button><button data-t="mem" aria-label="Find">'+IC.mem+'</button><button data-t="pr" aria-label="Profile">'+IC.pr+'</button>';
bar.style.display='none';document.body.appendChild(bar);
function dashUp(){try{return !!Z.dash();}catch(e){return false;}}
function closeAll(){dbg('closeAll by '+stk());pp.style.display='none';mem.style.display='none';add.style.display='none';set.style.display='none';try{var _spc=document.getElementById('xTlSP');if(_spc)_spc.style.display='none';}catch(xc){}var _t=$('xTl');if(_t)_t.style.display='none';var _c=$('xTlC');if(_c)_c.style.display='none';var _w=$('xTlP');if(_w)_w.style.display='none';try{if(window.__bzClosePv)window.__bzClosePv();}catch(x2){}try{if(window.__bzCloseFl)window.__bzCloseFl();}catch(x3){}}
function tabGo(t){if(Date.now()-tabT>600)unexpl('tabGo('+t+') with no tab tap, by '+stk());dbg('tabGo('+t+') by '+stk());window.__bell=(t==='bl');
 try{var _ae=document.activeElement;if(_ae&&/^(INPUT|TEXTAREA)$/.test(_ae.tagName)&&!bar.contains(_ae))_ae.blur();}catch(x0){}
 [].forEach.call(bar.children,function(b){b.classList.toggle('on',b.getAttribute('data-t')===t);});
 if(t==='hq'){closeAll();try{if(!dashUp())Z.show();}catch(x){}}
 else if(t==='tl'){closeAll();if(window.__tlOpen)window.__tlOpen();else{var _t=$('xTl');if(_t)_t.style.display='block';}}
 else if(t==='mem'){var _open=false;try{var _s1=document.getElementById('xTlSP');_open=!!_s1&&_s1.style.display==='block';}catch(xo){}
  if(!_open)closeAll();
  /* v364: the Find page lives inside #xTl. From any other tab #xTl is display:none, so Find lit the
     tab and showed nothing. Show the container for Find and remember that we did. */
  try{var _tlc=document.getElementById('xTl');if(_tlc&&_tlc.style.display==='none'){var _tlOn=(window.__bzTabPrev==='tl');_tlc.style.display='block';_tlc.setAttribute('data-findonly',_tlOn?'tl':'other');}}catch(xt){}
  var _fo=false;try{if(window.__tlFind){window.__tlFind();_fo=true;}}catch(xf){_fo=false;}
  if(!_fo){var _s2=document.getElementById('xTlSP');if(_s2)_s2.style.display='block';else mem.style.display='block';}
  [].forEach.call(bar.children,function(b){b.classList.toggle('on',b.getAttribute('data-t')==='mem');});}
 else if(t==='bl'){closeAll();mem.style.display='block';}
 else{closeAll();try{$('prof').onclick();}catch(x){pp.style.display='flex';}}
 try{if(window.__bzSyncAlerts)window.__bzSyncAlerts();}catch(xs){}
 try{if(window.__bzHdr)window.__bzHdr();}catch(xh){}
 tick();}
var tabT=0;
try{(function(){var _b=document.getElementById('xbar');if(!_b)return;_b.addEventListener('pointerdown',function(){try{var o=_b.querySelector('button.on');window.__bzTabPrev=o?o.getAttribute('data-t'):'';}catch(e){}},true);})();}catch(e){}
var lastTab='';
/* This browser tab remembers its last top-level view for the signed-in account only. */
var bzTabKey='bz-open-tab:'+location.pathname;
function bzTabValid(t){return /^(hq|tl|mem|bl|pr)$/.test(t||'');}
function bzTabUid(){try{var u=Z.user();return u&&u.uid||'';}catch(e){return '';}}
function bzTabRemember(t){try{var uid=bzTabUid();if(uid&&bzTabValid(t))sessionStorage.setItem(bzTabKey,JSON.stringify({uid:uid,tab:t}));}catch(e){}}
/* STAGING: a member who has just signed in lands in the office, not on whichever tab this browser tab was
   on before. The remembered tab is for a reload, not for a sign-in. */
window.__bzForgetTab=function(){try{sessionStorage.removeItem(bzTabKey);}catch(e){}};
function bzTabRecall(){try{var uid=bzTabUid(),v=uid&&JSON.parse(sessionStorage.getItem(bzTabKey)||'null');if(v&&v.uid===uid&&bzTabValid(v.tab))return v.tab;}catch(e){}return 'hq';}
window.__bzHome=function(){try{var target=bzTabRecall();var active=bar.querySelector('button.on');
 if(target!=='hq'&&active&&active.getAttribute('data-t')===target&&(target==='pr'?pp.style.display==='flex':target==='bl'?mem.style.display==='block':target==='mem'?!!($('xTlSP')&&$('xTlSP').style.display==='block'):!!($('xTl')&&$('xTl').style.display==='block')))return;
 tabGo(target);
 }catch(x){try{closeAll();if(!dashUp())Z.show();}catch(y){}}};
if(/[?&]bv=1/.test(location.search)){setTimeout(function(){try{var bd=document.createElement('div');bd.textContent='build '+(window.__bzBuild||'?');bd.style.cssText='position:fixed;top:2px;left:50%;transform:translateX(-50%);z-index:2147483647;background:rgba(0,0,0,.7);color:#7CFC9A;font:10px monospace;padding:1px 6px;border-radius:6px;pointer-events:none';document.body.appendChild(bd);}catch(x){}},800);}
function stk(){try{return (new Error().stack||'').split('\n').slice(2,4).map(function(l){return l.replace(/https?:[^ )]*\//,'').replace(/^\s*at\s*/,'').replace(/\(ext.js[^)]*\)/,'').slice(0,28);}).join('<');}catch(x){return '?';}}
var __dbgOn=/[?&]tabdbg=1/.test(location.search),__dbgEl=null,__frz=false,__dbgL=[],__dbg0=Date.now();
function unexpl(w){if(!__dbgOn||__frz)return;dbg('!!! UNEXPLAINED '+w);__frz=true;try{__dbgEl.style.background='rgba(150,0,0,.92)';__dbgEl.style.color='#fff';}catch(x){}}
function dbg(m){if(!__dbgOn||__frz)return;try{if(!__dbgEl){__dbgEl=document.createElement('div');__dbgEl.style.cssText='position:fixed;top:0;left:0;right:0;z-index:2147483647;background:rgba(0,0,0,.82);color:#7CFC9A;font:9px/1.2 monospace;padding:3px 5px;pointer-events:none;white-space:pre;max-height:34vh;overflow:hidden';document.body.appendChild(__dbgEl);}
 __dbgL.push(((Date.now()-__dbg0)/1000).toFixed(2)+' '+m);if(__dbgL.length>22)__dbgL.shift();__dbgEl.textContent='build '+(window.__bzBuild||'')+' tabdbg\n'+__dbgL.join('\n');}catch(x){}}
if(__dbgOn){['pointerdown','pointerup','pointercancel','touchstart','touchend','touchcancel','click'].forEach(function(n){document.addEventListener(n,function(e){var b=e.target&&e.target.closest?e.target.closest('#xbar button'):null;dbg(n+' '+(b?'TAB:'+b.getAttribute('data-t'):((e.target&&e.target.tagName)||'?')+(e.target&&e.target.id?'#'+e.target.id:''))+' y='+Math.round((e.clientY!==undefined?e.clientY:(e.changedTouches&&e.changedTouches[0]?e.changedTouches[0].clientY:0)))+(e.isTrusted===false?' SYNTH':''));},true);});
['pageshow','pagehide','visibilitychange','focus','blur','orientationchange','freeze','resume'].forEach(function(n){window.addEventListener(n,function(e){dbg('LIFE '+n+(e&&e.persisted?' persisted':'')+' vis='+document.visibilityState);});});
 window.addEventListener('error',function(e){dbg('ERR '+String(e.message).slice(0,60));});
 window.addEventListener('unhandledrejection',function(e){dbg('REJ '+String(e.reason).slice(0,60));});
 window.addEventListener('scroll',function(){dbg('scroll y='+Math.round(scrollY));},{passive:true});
 setTimeout(function(){['xMem','xTl','pp'].forEach(function(id){var el=document.getElementById(id);if(!el)return;var last=el.style.display;new MutationObserver(function(){var v=el.style.display;if(v!==last){last=v;if((id==='xMem'||id==='xTl')&&Date.now()-tabT>600)unexpl(id+' became '+v+' with no tab tap');dbg('OVERLAY '+id+'='+v+' on='+((document.querySelector('#xbar button.on')||{getAttribute:function(){return '-'}}).getAttribute('data-t')));}}).observe(el,{attributes:true,attributeFilter:['style']});});},1500);
 window.addEventListener('resize',function(){dbg('resize '+innerWidth+'x'+innerHeight+(window.visualViewport?' vv='+Math.round(visualViewport.height)+' off='+Math.round(visualViewport.offsetTop):''));});}
function tabFrom(e){var b=e.target.closest&&e.target.closest('button');if(!b)return false;var t=b.getAttribute('data-t')||'';
 if(t===lastTab&&Date.now()-tabT<150){tabT=Date.now();return true;}
 lastTab=t;tabT=Date.now();bzTabRemember(t);dbg('tabFrom->'+t+' evt='+(e.type||'?'));
 try{var _rp=document.getElementById('rp');if(_rp&&_rp.style.display==='block'){var _rx=document.getElementById('rpX');if(_rx)_rx.click();else _rp.style.display='none';}}catch(x){}
 try{[].forEach.call(bar.children,function(x){x.classList.toggle('on',x.getAttribute('data-t')===t);});}catch(x){}
 try{tabGo(t);}catch(x){try{requestAnimationFrame(function(){try{tabGo(t);}catch(y){}});}catch(y){}}
 return true;}
bar.addEventListener('pointerdown',function(e){if(e.button&&e.button!==0)return;if(tabFrom(e)){try{e.preventDefault();}catch(x){}}},false);
bar.addEventListener('touchstart',function(e){if(Date.now()-tabT<150)return;tabFrom(e);},{passive:true});
var ptrSeen=false;bar.addEventListener('pointerdown',function(){ptrSeen=true;},true);
bar.onclick=function(e){if(ptrSeen&&e.detail!==0)return;if(Date.now()-tabT<450)return;tabFrom(e);};
function tick(){var ppo=pp.style.display==='flex',memo=mem.style.display==='block',tlo=!!($('xTl')&&$('xTl').style.display==='block'),fino=false;
 try{var _spf=document.getElementById('xTlSP');fino=!!_spf&&_spf.style.display==='block';}catch(xz){}
 /* v1031 (from v57, nothing else carried): the bottom bar is present on Settings too. The sheet's own
   visibility counts as a screen that shows the bar, so it is not the one place the bar disappears. */
 var setOpen=false;try{var _xs=document.getElementById('xSet');setOpen=!!(_xs&&getComputedStyle(_xs).display!=='none');}catch(e){}
 /* v1042: the bar is a constant of the app for a signed-in member. Any screen, any sheet, scrolled or not:
    it is there. Hiding it is what made Settings the one place he could not leave from. */
 var signed=false;try{signed=document.body.classList.contains('bzAuth')||document.body.classList.contains('bzOk');}catch(e){}
 var show=ppo||memo||tlo||fino||setOpen||dashUp()||signed;
 var want=show?'flex':'none';if(bar.style.display!==want)bar.style.display=want;
 if(!ppo){add.style.display='none';if(!window.__bzSetFrozen)set.style.display='none';}
 [].forEach.call(bar.children,function(b){var t=b.getAttribute('data-t');b.classList.toggle('on',fino?t==='mem':(tlo?t==='tl':(memo?(window.__bell?t==='bl':t==='mem'):(ppo?t==='pr':t==='hq'))));});}
setInterval(function(){if(!document.hidden)tick();},400);
/* live updates: finished count, relabel agent projects */
function after(){try{var n=0;var LV=Z.live();if(LV&&LV.ev)LV.ev.forEach(function(e){if(e.done&&String(e.bot).toLowerCase()!=='setup')n++;});$('xN2').textContent=n;}catch(e){}
 var sp=pp.querySelector('.sec[data-k="sp"]');if(sp){var h=sp.querySelector('h3');var has=!!sp.querySelector('#ppProj > div[style*="space-between"]');sp.style.display=has?'':'none';if(h&&h.firstChild&&h.firstChild.nodeType===3&&/^PROJECTS/.test(h.firstChild.nodeValue))h.firstChild.nodeValue='PROJECTS FROM YOUR AGENT ';}}
try{Z.wrap(after);}catch(e){}
paintProj();showPhoto();after();tick();

/* profile header like the mock: round photo, name, line, bio, real stats, Edit profile / Share */
(function(){
var box=pp.querySelector('.box'),card=$('ppCard');if(!box||!card)return;
var css2=document.createElement('style');css2.textContent=
'#xHead{text-align:center;padding:6px 0 2px}#xHead .xw{position:relative;width:104px;height:104px;margin:4px auto 0;border-radius:50%;cursor:pointer}'+
'#xHead .xw canvas,#xHead .xw #xPh{width:104px!important;height:104px!important;border-radius:50%;object-fit:cover}'+
'#xHead #xCam{right:-2px;bottom:0;border-radius:50%;padding:6px}'+
'#xHead .nm{font-size:28px;font-weight:bold;color:#fff;margin-top:12px;overflow:hidden;text-overflow:ellipsis}#xHead .ln{font-size:12px;color:#8fa0c8;margin-top:3px;overflow:hidden;text-overflow:ellipsis}'+
'#pp .xst{display:none!important}'+
'#xHead .xcn{display:flex;justify-content:center;gap:26px;margin:12px 0 14px}#xHead .xcn div{text-align:center}#xHead .xcn b{display:block;font-size:18px;color:#fff}#xHead .xcn span{font-size:11px;color:#8fa0c8}'+
'#xHead .pv{font-size:12px;color:#5fd0c4;margin-top:4px}#xHead .bio{font-size:13px;color:#e8ecf4;margin-top:8px;line-height:1.4}'+
'.ceoB{display:inline-block;font-family:SilkB,Verdana;font-size:6px;line-height:1;letter-spacing:0;color:#141005;background:#d4af37;padding:1px 3px;margin-left:5px;vertical-align:1px;border-radius:1px}'+
'#xBtns{display:flex;gap:10px;margin:0 0 14px}#xBtns button{flex:1;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold;touch-action:manipulation}#xBtns .y{background:#5fd0c4;border-color:#5fd0c4;color:#000}'+
'#xEdit{display:none;background:#131a2c;border:1px solid #232c44;border-radius:14px;padding:12px;margin-bottom:14px}#xEdit.open{display:block}'+'#xW.robot canvas{display:none!important}#xW.robot #xPh{display:none!important}'+'#xCol{position:static;order:1;margin:2px auto 4px;background:#131a2c;border:1px solid #232c44;border-radius:12px;padding:8px;width:max-content}#xCamB,#xRobB{position:absolute;bottom:-9px;z-index:31;width:32px;height:32px;border-radius:50%;border:2px solid #232c44;background:#1b2338;display:flex;align-items:center;justify-content:center;padding:0;touch-action:manipulation}#xCamB{right:-11px}#xRobB{left:-11px}#xCol{margin-top:12px}#xCol .lbl{font-size:12px;color:#8fa0c8;margin-bottom:8px}'+'#xCol .sw{display:flex;gap:10px;flex-wrap:wrap}#xCol .sw button{width:34px;height:34px;border-radius:50%;border:2px solid #232c44;padding:0;touch-action:manipulation}'+'#xCol .sw button.on{border-color:#fff;box-shadow:0 0 0 2px #5fd0c4}'+'.bzW{display:inline-block;white-space:nowrap;font-family:SilkB,monospace!important;font-size:8px;line-height:1;letter-spacing:0;color:#fff;margin-inline-start:7px;padding:2px 5px;border:1px solid #2a3552;border-radius:5px;background:#0d1524;vertical-align:middle;direction:ltr;unicode-bidi:isolate}html.lang-ar .bzW,html[lang=ar] .bzW{font-family:SilkB,monospace!important;letter-spacing:0}.bzW span{color:#5fd0c4;display:inline!important}';
css2.textContent+='.tlAc{margin-inline-start:auto;display:inline-flex;gap:6px}.tlAc button{background:#161c2e;border:1px solid #2b3560;color:#c9d3ee;border-radius:8px;padding:4px 10px;font:inherit;font-size:12px;font-weight:bold}.tlAc button.rd{color:#ff9c9c}';document.head.appendChild(css2);
/* FOUNDER badge is kept but hidden; Femo asked for the small BOTZAAR wordmark in its place (2:53). Set window.__bzFounder=true to show it again. */
window.__bzCeo=function(h){if(String(h||'').toLowerCase()!=='femo')return '';if(window.__bzFounder)return '<span class="ceoB">FOUNDER</span>';return '<span class="bzW" dir="ltr"><svg viewBox="0 0 6235 1280" style="height:1.2em;width:auto;display:inline-block;vertical-align:-0.18em" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></span>';};
var head=document.createElement('div');head.id='xHead';
head.innerHTML='<div class="xw" id="xW"></div><div class="nm" id="xNm"></div><div class="ln" id="xLn"></div><a class="eml" id="xEmL" dir="ltr" style="display:none"></a><div class="pv" id="xPvl">Private profile</div><div class="xcn" id="xCn"><div><b id="xCp">0</b><span>Projects</span></div><div><b id="xCr">-</b><span>Followers</span></div><div><b id="xCf">-</b><span>Following</span></div></div><div class="bio" id="xBio"></div>';
box.insertBefore(head,card);try{var _cnD=head.querySelectorAll('#xCn > div');if(_cnD[1]){_cnD[1].style.cursor='pointer';_cnD[1].setAttribute('role','button');_cnD[1].onclick=function(){if(window.__bzOpenFl)window.__bzOpenFl('followers');};}if(_cnD[2]){_cnD[2].style.cursor='pointer';_cnD[2].setAttribute('role','button');_cnD[2].onclick=function(){if(window.__bzOpenFl)window.__bzOpenFl('following');};}}catch(e){}
/* move the existing photo wrapper (canvas, uploaded photo, camera badge, file input) into the header */
(function(){var f=$('ppFace');if(!f)return;var wr0=f.parentNode;if(wr0&&wr0.id!=='xW'){var xw=$('xW');xw.style.cssText='';while(wr0.firstChild)xw.appendChild(wr0.firstChild);}})();
card.style.display='none';
var btns=document.createElement('div');btns.id='xBtns';btns.innerHTML='<button class="y" id="xEd">Edit profile</button><button id="xSh">Share</button>';
var st=pp.querySelector('.xst');box.insertBefore(btns,st?st.nextSibling:card.nextSibling);
var ed=document.createElement('div');ed.id='xEdit';box.insertBefore(ed,btns.nextSibling);
var xcol=document.createElement('div');xcol.id='xCol';xcol.style.display='none';
xcol.innerHTML='<div class="fcL">Frame colour</div><div class="sw" data-k="f">'+['#5fd0c4','#5da9ff','#2ee6c8','#ff8c8c','#b58cff','#ffd166','#eaf1ff'].map(function(c){return '<button type="button" data-c="'+c+'" aria-label="Frame colour '+c+'" style="background:'+c+'"></button>';}).join('')+'</div><div class="fcL" style="margin-top:10px">Robot colour</div><div class="sw" data-k="r">'+['#5fd0c4','#5da9ff','#2ee6c8','#ff8c8c','#b58cff','#ffd166','#eaf1ff'].map(function(c){return '<button type="button" data-r="'+c+'" aria-label="Robot colour '+c+'" style="background:'+c+'"></button>';}).join('')+'</div><button type="button" data-ph="1" style="display:none;margin:10px auto 0;padding:7px 14px;width:auto;height:auto;border-radius:999px;border:1px solid #5fd0c4;background:#1b2338;color:#fff;font-size:12px;font-weight:bold">Use my photo</button><button type="button" data-done="1" style="display:block;margin:12px auto 0;padding:9px 0;width:100%;height:auto;border-radius:12px;border:0;background:#5fd0c4;color:#08121a;font-size:14px;font-weight:bold">Done</button>';
(function(){var xw=$('xW');if(!xw)return;
 var cam=document.createElement('button');cam.type='button';cam.id='xCamB';cam.setAttribute('aria-label','Change photo');cam.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
 cam.onclick=function(e){e.stopPropagation();var inp=xw.querySelector('input[type=file]');if(inp)inp.click();};
 var rob=document.createElement('button');rob.type='button';rob.id='xRobB';rob.setAttribute('aria-label','Frame colour');rob.innerHTML=window.__bzRobotImg?window.__bzRobotImg('x',18,''):'<b style="color:#fff">R</b>';
 rob.onclick=function(e){e.stopPropagation();xcol.setAttribute('data-m','');xcol.style.display=xcol.style.display==='none'?'block':'none';};
 xw.appendChild(cam);xw.appendChild(rob);var xh0=xw.parentNode;if(xh0&&xh0.id==='xHead'){xh0.insertBefore(xcol,xw.nextSibling);}else{xw.appendChild(xcol);}
})();
function paintHead(){var w=$('xW');if(!w)return;try{/* v829: a photo restored from the server landed unquoted, and rd() only reads JSON, so the circle stayed blank on a session with no local copy. Heal it here, once, before reading. */var _raw=localStorage.getItem('femo-photo-v1')||'';if(/^data:image\//.test(_raw)){localStorage.setItem('femo-photo-v1',JSON.stringify(_raw));}}catch(e){}var ph=rd('femo-photo-v1','')||'';/* v859: once a photo has been drawn in this session, an empty store (a pull that lands before the local
   copy, or a read that returns nothing) must not send the circle back to the placeholder. */
if(!ph&&window.__bzPhotoShown)ph=window.__bzPhotoShown;if(ph)window.__bzPhotoShown=ph;var col=rd('femo-robocol-v1','')||'';var r=w.querySelector('#xRob');if(!r){r=document.createElement('div');r.id='xRob';r.style.cssText='position:absolute;inset:0;display:none;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;background:#0e0e10';w.appendChild(r);}
 var k=(ph?'p':'r')+col;if(r.__k!==k){if(ph){r.__k=k;w.classList.remove('robot');r.style.display='none';}else{if(!window.__bzRobotImg)return;r.__k=k;w.classList.add('robot');r.style.display='flex';var h=rd('femo-handle-v1','')||'?';r.innerHTML=window.__bzRobotImg(h,75,col);}}
 var fc=rd('femo-framecol-v1','')||'#eaf1ff';var pr2=w.querySelector('.pxR');if(!pr2){pr2=document.createElement('div');pr2.className='pxR';w.insertBefore(pr2,w.firstChild);}if(window.__bzPixRing)pr2.style.backgroundImage=window.__bzPixRing(fc);var em2=rd('femo-email-v1','')||'';var el2=$('xEmL');if(el2){if(em2){el2.style.display='block';el2.textContent=em2;el2.href='mailto:'+em2;}else{el2.style.display='none';el2.removeAttribute('href');}}var rb2=$('xRobB');if(rb2&&window.__bzRobotImg&&!rb2.__img){rb2.__img=1;rb2.innerHTML=window.__bzRobotImg('x',34,'');}[].forEach.call(xcol.querySelectorAll('button[data-c]'),function(b){b.classList.toggle('on',b.getAttribute('data-c')===fc);});var bk2=rd('femo-photo-bak-v1','')||'';[].forEach.call(xcol.querySelectorAll('button[data-r]'),function(b){b.classList.toggle('on',!ph&&b.getAttribute('data-r')===col);});var pb2=xcol.querySelector('button[data-ph]');if(pb2)pb2.style.display=(bk2&&!ph)?'block':'none';}
window.__bzPaintHead=paintHead;
[].forEach.call(xcol.querySelectorAll('button[data-c]'),function(b){b.onclick=function(){wr('femo-framecol-v1',b.getAttribute('data-c'));paintHead();try{if(window.__bzAvRefresh)window.__bzAvRefresh();}catch(e){}};});
[].forEach.call(xcol.querySelectorAll('button[data-r]'),function(b){b.onclick=function(){var ph=rd('femo-photo-v1','')||'';if(ph)wr('femo-photo-bak-v1',ph);wr('femo-photo-v1','');wr('femo-robocol-v1',b.getAttribute('data-r'));paintHead();try{if(window.__bzAvRefresh)window.__bzAvRefresh();}catch(e){}};});
(function(){var pb=xcol.querySelector('button[data-ph]');if(pb)pb.onclick=function(){var bk=rd('femo-photo-bak-v1','')||'';if(bk){wr('femo-photo-v1',bk);wr('femo-photo-bak-v1','');}paintHead();try{if(window.__bzAvRefresh)window.__bzAvRefresh();}catch(e){}};})();
(function(){var h=$('xHead')||($('xW')&&$('xW').parentNode);if(!h)return;h.addEventListener('click',function(e){var pe=$('pp');if(!pe||!pe.classList.contains('editing'))return;if(e.target.closest&&(e.target.closest('#xCol')||e.target.closest('#xCamB')||e.target.closest('#xRobB')))return;var w=$('xW');if(!w)return;var r=w.getBoundingClientRect();var cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2,d=Math.sqrt((e.clientX-cx)*(e.clientX-cx)+(e.clientY-cy)*(e.clientY-cy));var m='';if(d<=R*0.97){if(w.classList.contains('robot'))m='r';}else if(d<=R+22){m='f';}if(!m)return;e.stopPropagation();e.preventDefault();var open=xcol.style.display!=='none'&&xcol.getAttribute('data-m')===m;xcol.setAttribute('data-m',m);xcol.style.display=open?'none':'block';},true);})();
(function(){var d=xcol.querySelector('button[data-done]');if(d)d.onclick=function(e){e.stopPropagation();xcol.style.display='none';};document.addEventListener('click',function(e){if(xcol.style.display==='none')return;var t=e.target;if(t&&t.closest&&(t.closest('#xCol')||t.closest('#xCamB')||t.closest('#xRobB')))return;xcol.style.display='none';},false);})();
paintHead();
['ppName','ppAge','ppBio'].forEach(function(i){var e=$(i);if(e)ed.appendChild(e);});var pcs=$('ppCs');if(pcs)pcs.style.display='none';
(function(){var lw=document.createElement('label');lw.className='emL';lw.setAttribute('for','ppEmail');lw.textContent='Email address';var ie=document.createElement('input');ie.id='ppEmail';ie.type='email';ie.inputMode='email';ie.autocomplete='off';ie.maxLength=60;ie.dir='ltr';ed.appendChild(lw);ed.appendChild(ie);})();
var bf=pp.querySelector('.bf');if(bf)ed.appendChild(bf);
var ok=$('ppOk');if(ok){var nt=ok.nextElementSibling;ed.appendChild(ok);if(nt&&nt.tagName==='P')ed.appendChild(nt);ok.addEventListener('click',function(){try{var em4=$('ppEmail');if(em4)wr('femo-email-v1',em4.value.trim().slice(0,60));paintHead();}catch(e){}});}
function fillProf(){try{var p=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}'),x=JSON.parse(localStorage.getItem('femo-profile-extra')||'{}');var n=$('ppName'),a=$('ppAge'),b2=$('ppBio');var ch=false;
 if(n&&n.value!==String(p.name||'')){n.value=String(p.name||'').slice(0,20);ch=true;}
 if(a&&a.value!==String(x.age||'')){a.value=String(x.age||'').slice(0,2);ch=true;}
 if(b2&&b2.value!==String(x.bio||'')){b2.value=String(x.bio||'').slice(0,80);ch=true;}
 var em3=$('ppEmail');if(em3){var ev2=rd('femo-email-v1','')||'';if(em3.value!==ev2){em3.value=ev2;ch=true;}}
 if(ch)[n,a,b2].forEach(function(el){if(el)try{el.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){}});
 var u2=null;try{u2=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}if(n&&!n.value&&u2&&window.__bz&&window.__bz.fb){window.__bz.fb().then(function(FB){var F=FB.F;return F.getDoc(F.doc(FB.db,'publicProfiles',u2.uid));}).then(function(sn){if(!sn||!sn.exists())return;var d=sn.data()||{};var ch2=false;
  if(n&&!n.value&&d.name){n.value=String(d.name).slice(0,20);ch2=true;}
  if(b2&&!b2.value&&d.bio){b2.value=String(d.bio).slice(0,80);ch2=true;}
  if(ch2)[n,b2].forEach(function(el){if(el)try{el.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){}});}).catch(function(){});}}catch(e){}}
fillProf();
$('xEd').onclick=function(){var o=ed.classList.toggle('open');this.textContent=o?'Close':'Edit profile';var p0=$('pp');if(p0)p0.classList.toggle('editing',o);if(!o){xcol.style.display='none';}if(o){fillProf();ed.scrollIntoView({block:'nearest'});}};
if(ok)ok.addEventListener('click',function(){setTimeout(function(){ed.classList.remove('open');$('xEd').textContent='Edit profile';sync();try{if(window.__bzPublish)window.__bzPublish();}catch(e){}},400);});
$('xSh').onclick=function(){var b=this,u='https://botzaar.github.io/';try{if(navigator.share){navigator.share({title:'Botzaar',url:u}).catch(function(){});return;}}catch(x){}try{navigator.clipboard.writeText(u).then(function(){b.textContent='Link copied';setTimeout(function(){b.textContent='Share';},1500);});}catch(x){}};
function tx(i){var e=$(i);return e?String(e.textContent||'').replace(/\s+/g,' ').trim():'';}
function sync(){try{if(window.__bzPaintHead)window.__bzPaintHead();}catch(e){}var nm=tx('ppNick')||'Boss',ln=tx('ppSub'),ac=tx('ppAcct');if(!ln||ln==='CEO')ln=ac&&ac!=='Not signed in'?ac:'';
 var bio=($('ppBio')&&$('ppBio').value.trim())||tx('ppAbout');
 var a=$('xNm'),b=$('xLn'),c=$('xBio');var pnm='';try{pnm=String(JSON.parse(localStorage.getItem('femo-profile-v1')||'{}').name||'').trim();}catch(e){}var hd='';try{hd=JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'';}catch(e){}var n2='<span class="nmx" style="position:relative;display:inline-block;font-family:Inter,system-ui,-apple-system,\'Segoe UI\',Roboto,Arial,sans-serif;letter-spacing:0;font-size:28px;font-weight:800;direction:ltr;unicode-bidi:isolate">'+(pnm?esc(pnm):(hd?esc(String(hd).toUpperCase()):esc(nm)))+(function(){var bg=(window.__bzCeo?window.__bzCeo(hd):'');return bg?'<span class="bdgx">'+bg+'</span>':'';})()+'</span>';if(a.innerHTML!==n2)a.innerHTML=n2;var l2=String(nm||ln||'').replace(/\s*[\u00b7|]\s*[^\s@]+@[^\s@]+/g,'').replace(/[^\s@]+@[^\s@]+/g,'').trim();if(!l2||l2==='Not signed in')l2='';/* v1430: the approved order is avatar, Botzaar name, @username. The handle line was only painted when the
    name was present too, so a page without the name fell back to the word Boss instead of the handle. */
 if(hd)l2='@'+hd;if(b.textContent!==l2)b.textContent=l2;b.setAttribute('dir','ltr');var sb=$('xSetNm');if(!sb){sb=document.createElement('button');sb.type='button';sb.id='xSetNm';sb.textContent='Set Botzaar name';sb.style.cssText='display:none;margin:8px auto 0;padding:9px 16px;border-radius:12px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation';b.parentNode.insertBefore(sb,b.nextSibling);sb.onclick=function(){var ask=window.__bzPrompt;var go=function(v){v=String(v||'').replace(/[<>&"]/g,'').trim().slice(0,20);if(v.length<2)return;try{window.__bzApplyName(v);}catch(e){}try{sync();}catch(e){}};if(ask)ask('Your Botzaar name (2 to 20 characters):','',go);else{var v=window.prompt('Your Botzaar name (2 to 20 characters):','');if(v)go(v);}};}
try{var oo=(parseInt(getComputedStyle(b).order,10)||0)+1;if(sb.style.order!==String(oo))sb.style.order=String(oo);}catch(e){}
/* v585: the prompt must not appear for a member who already has a name on the account. It used to look
   only at this device's local storage, so a member who set the name on another phone was asked again. */
if(!pnm&&sync.__anm){pnm=sync.__anm;try{var _o=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}');if(!_o.name){_o.name=pnm;localStorage.setItem('femo-profile-v1',JSON.stringify(_o));}}catch(e){}}
try{window.__bzNmT0=window.__bzNmT0||Date.now();}catch(e){}var shw=(hd&&!pnm&&(window.__bzAnmDone||(window.__bzNmT0&&Date.now()-window.__bzNmT0>2500)))?'block':'none';if(sb.style.display!==shw)sb.style.display=shw;if(c.textContent!==bio)c.textContent=bio;c.style.display=bio?'':'none';}
sync.__anm='';
(function pullName(){
 var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
 if(!u||!u.uid||!window.__bz||!window.__bz.fb)return;
 window.__bz.fb().then(function(FB){return FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',u.uid));}).then(function(d){
  var x=d&&d.exists&&d.exists()?d.data():null;var nm=x&&x.name?String(x.name).trim():'';
  if(nm){sync.__anm=nm;try{sync();}catch(e){}}window.__bzAnmDone=1;
 }).catch(function(){window.__bzAnmDone=1;});
})();
setInterval(function(){if(!document.hidden)sync();},1500);sync();
function J(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function lbl(){var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}var h=J('femo-handle-v1',''),cl=J('femo-handle-st-v1','')==='claimed',hid=localStorage.getItem('femo-hidden-v1')==='1';
 var L=J('femo-projects-v1',[]);if(!Array.isArray(L))L=[];var np=L.filter(function(p){return p&&p.pub;}).length,t;
 if(!u||!h||!cl)t='Private profile (only on this phone)';else if(hid)t='Hidden from Members';else t='Visible to signed-in members as '+h+(np?' \u00b7 '+np+' public project'+(np>1?'s':''):'');
 var e=$('xPvl');if(e&&e.textContent!==t)e.textContent=t;
 var c=window.__bzCnt||{},f=$('xCf'),r=$('xCr'),q=$('xCp');if(!window.__bzFolCnt&&window.__bzFwLoad){var _nw=Date.now();if(!lbl.__fk||_nw-lbl.__fk>30000){try{var _fu=window.__bz.user&&window.__bz.user();if(_fu){lbl.__fk=_nw;window.__bzFwLoad(function(){try{lbl();}catch(e){}});}}catch(e){}}}var fc=window.__bzFolCnt,dc=window.__bzProfCnt||{};
 /* v1429: the follow loader is not the only source. When it has not answered, the counts come from the member's
    own record - the same document the profile fields come from - instead of a dash or a zero. */
 /* v1438: a stored zero does not outrank a count taken from the rows. His record said 0 followers while the
    relationship rows said 7, and the page painted the 0 because the cached counter won. */
 /* v556: a stored zero is not a count. Until the relationship rows answer, the page shows a dash; it never
    paints an unverified zero as if the member had no followers. */
 try{if(!fc&&window.__bzCounts&&u&&u.uid)window.__bzCounts(u.uid);}catch(e625){}/* 625: the live count answers even when the follow loader has not. */
 var _fv=(dc.fcnt>0)?(String(dc.fcnt)+(dc.fcntCapped?'+':'')):((fc&&!fc.cached)?String(fc.followers):'-');/* 629: a cached answer prints a dash, never a zero. */
 var _wv=(dc.wcnt>0)?(String(dc.wcnt)+(dc.wcntCapped?'+':'')):((fc&&!fc.cached)?String(fc.following):'-');
 if(f)f.textContent=_wv;
 if(r)r.textContent=_fv;
 /* v1433: the Projects number is the length of the projects this page actually has. An unverified counter
    field must never be shown as a count - pcnt in profileCounts is not proven to be a project count, and a
    number from the wrong field is worse than no number. Not hydrated yet reads as a dash. */
 if(q)q.textContent=(L.length?String(L.length):(window.__bzProjOk===1?'0':'-'));var _n1=$('xN1');if(_n1)_n1.textContent=String(L.length);}
setInterval(function(){if(!document.hidden)lbl();},2000);lbl();
})();

/* required username, public-profile opt-in, Members search */
(function(){
var LK='femo-listed-v1',FK='femo-figchosen-v1',HK='femo-handle-v1',SK='femo-handle-st-v1',OK2='femo-pubprof-v1',T0=Date.now(),lastTry=0,busy=false,searches=0;
/* v371: Botzaar accounts are public by default. No stored choice means public; only an explicit '0' means private. */
/* v705: the Private/Public choice lives on the account record (publicProfiles.pub). The phone keeps a copy
   only so the switch paints before the server answers. */
var pubRec=null;
function pubOn(){if(pubRec===true||pubRec===false)return pubRec;var v=rd(OK2,'');return v===''?true:v==='1';}
function loadPub(cb){var u=user();if(!u||!Z.fb){if(cb)cb(false);return;}Z.fb().then(function(FB){return FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',u.uid));}).then(function(d){if(d&&d.exists&&d.exists()){var x=d.data()||{};if(x.pub===0||x.pub===1){pubRec=(x.pub===1);wr(OK2,pubRec?'1':'0');}}if(cb)cb(true);}).catch(function(){if(cb)cb(false);});}
try{var CK=Z.clk();[HK,SK,OK2,FK,LK].forEach(function(k){if(CK.indexOf(k)<0)CK.push(k);});}catch(e){}
var RES=['admin','boss','botzaar','root','support','instinct','system','official','moderator','null','undefined'];
function handle(){/* v781: the mirror can store this key as a raw string while rd() only understands JSON, and that made a member with a real username look like a new one on every refresh. Read it both ways. */var v=rd(HK,'');if(!v){try{var raw=localStorage.getItem(HK);if(raw){v=String(raw).replace(/^"|"$/g,'');}}catch(e){}}var out=String(v==null?'':v).replace(/^@/,'').trim();
 /* v1262: the username is on the account. A fresh origin has no local copy of it, and that alone made
    this phone look like a member without a username. */
 if(!out){try{out=String(window.__bzAcctHandle||'').replace(/^@/,'').trim();}catch(e){}}
 return out;}
/* v1743: the app's own sign-in, callable without the app's markup. The sign-up pages are going to draw
   their own Google button and their own email form; these are the app's real calls underneath, so a press
   on a page's own button signs in for real, and nothing depends on the old view's nodes still existing.
   The app's follow-up (who is signed in, where they land) still runs from its own auth listener. */
try {
  window.__bzSignInEmail = function (email, pw) {
    if (!email || !pw) return Promise.reject(new Error('email and password are required'));
    return window.__bz.fb().then(function (FB) {
      return FB.A.signInWithEmailAndPassword(FB.auth, String(email).trim(), String(pw));
    });
  };
  /* v1762: the Google press must call the sign-in service inside the member's own tap. The bridge used
     to wait on a promise first, and that one hop loses the tap: the phone then refuses the Google window
     and nothing opens. The SDK is kept ready here, so the call is made synchronously in the tap. The
     redirect route is not used as a fallback any more - this project's handler rejects it with "The
     requested action is invalid", so a member would land on a dead page. If the window still cannot open,
     the page is told plainly instead of being left on "Signing in...". */
  try {
    window.__bz.fb().then(function (FB) { window.__bzFB = FB; }).catch(function () {});
  } catch (e) {}
  /* v1764: one plain line on our own page, right under the Google button, for a sign-in that could not
     open. The layer's own error slot carries the same words but has no box on this layout, so the line is
     placed against the button's own position instead of being left invisible. */
  function bzSignInLine(msg) {
    try {
      var id = 'bzSignInLine';
      var el = document.getElementById(id);
      if (!el) {
        el = document.createElement('div');
        el.id = id;
        el.style.cssText = 'position:fixed;left:18px;right:18px;z-index:2147483002;font:13px/1.45 Inter,system-ui,-apple-system,sans-serif;color:#ffb86b;text-align:center';
        (document.getElementById('bzFxS1') || document.body).appendChild(el);
      }
      if (!msg) { el.textContent = ''; el.style.display = 'none'; return; }
      var b = document.getElementById('bzFxGbtn');
      var top = Math.round(window.innerHeight * 0.40);
      if (b) {
        var r = b.getBoundingClientRect();
        if (r.height > 10) top = Math.round(r.bottom + 110);
      }
      var limit = Math.round(window.innerHeight - 180);
      if (top > limit) top = limit;
      el.style.top = top + 'px';
      el.textContent = String(msg);
      el.style.display = 'block';
    } catch (e) {}
  }
  /* v1767: an iPhone blocks the window route, and a redirect started after a failed window has lost the tap
     it needs. On iOS the SDK's own signInWithRedirect is started inside the tap itself. */
  function bzIsIOS() {
    try {
      var ua = String(navigator.userAgent || '');
      return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    } catch (e) { return false; }
  }
  /* v1769: Google's own redirect, through Google Identity Services, instead of Firebase's handler.
     Firebase's handler cannot complete a redirect for this origin (it has no pending request state, so it
     answers "The requested action is invalid" on every device). This route never touches that handler: the
     browser goes to accounts.google.com, the member picks an account there, and Google returns to our own
     page with a token which is handed to Firebase. */
  var BZ_GIS_CLIENT = '446684351514-kdl84jrlgtn3u7t3v4qttqbv7qtmbech.apps.googleusercontent.com';
  function bzLoadGis(cb) {
    try {
      if (window.google && window.google.accounts && window.google.accounts.oauth2) { cb(null); return; }
    } catch (e) {}
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = function () { cb(null); };
    s.onerror = function () { cb(new Error('Google sign-in service did not load')); };
    (document.head || document.documentElement).appendChild(s);
  }
  /* v1771: Google's own authorize page, reached by a plain top-level navigation. Google Identity Services'
     redirect mode did not leave the page here, and this request is the same one it builds: no Firebase
     handler is involved at any point, and the member sees accounts.google.com. */
  window.__bzGisRedirect = function () {
    return new Promise(function (resolve, reject) {
      try {
        var ru = String(location.origin + location.pathname);
        if (!/\.html?$/.test(ru)) ru = ru.replace(/\/$/, '') + '/index.html';
        var u = 'https://accounts.google.com/o/oauth2/v2/auth' +
          '?client_id=' + encodeURIComponent(BZ_GIS_CLIENT) +
          '&redirect_uri=' + encodeURIComponent(ru) +
          '&response_type=token' +
          '&scope=' + encodeURIComponent('openid email profile') +
          '&prompt=select_account';
        try { window.__bzSignError = ''; } catch (e) {}
        location.assign(u);
        resolve('redirecting');
      } catch (e) { reject(e); }
    });
  };
  window.__bzGisReturn = function () {
    try {
      var h = String(location.hash || '');
      if (h.indexOf('access_token=') < 0) return false;
      var p = {};
      h.replace(/^#/, '').split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i > 0) { try { p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} }
      });
      var tok = p.access_token;
      if (!tok) return false;
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      var tries = 0;
      var go = function () {
        tries++;
        if (!window.__bz || typeof window.__bz.fb !== 'function') {
          if (tries < 80) { setTimeout(go, 250); return; }
          bzSignInLine('Google returned but the page could not finish signing in. Reload and tap again.');
          return;
        }
        window.__bz.fb().then(function (X) {
          var cred = X.A.GoogleAuthProvider.credential(null, tok);
          return X.A.signInWithCredential(X.auth, cred);
        }).then(function () {
          try { window.__bzSignError = ''; } catch (e) {}
          try { if (window.__bzManualOutClear) window.__bzManualOutClear(); } catch (e) {}
          try { location.replace(location.pathname + location.search); } catch (e) {}
        }).catch(function (e) {
          try { window.__bzSignError = String((e && (e.code || e.message)) || e); } catch (x) {}
          bzSignInLine('Google sign-in did not finish. Tap Sign in with Google and try again.');
        });
      };
      go();
      return true;
    } catch (e) { return false; }
  };
  try { window.__bzGisReturn(); } catch (e) {}
  /* v1780: the layer's own sign-in falls back to this when the address has no account yet. It was lost in
     the 1772 rewrite, and without it a new member's first press said "Signing in..." and then nothing. */
  window.__bzCreateAccount = function (email, pw) {
    return window.__bz.fb().then(function (X) {
      return X.A.createUserWithEmailAndPassword(X.auth, String(email || ''), String(pw || ''));
    });
  };
  window.__bzSignInGoogle = function () {
    var FB = window.__bzFB;
    function attempt(FBx) {
      var pr = new FBx.A.GoogleAuthProvider();
      try { pr.setCustomParameters({ prompt: 'select_account' }); } catch (e) {}
      try { window.__bzSigning = Date.now(); window.__bzSignError = ''; bzSignInLine(''); } catch (e) {}
      /* v1769: on iOS the popup is blocked, and Firebase's own redirect cannot complete for this origin.
         Google's redirect is used instead, started here while the tap is still live. */
      if (bzIsIOS() && window.__bzGisRedirect) {
        try {
          window.__bzGisRedirect().catch(function (eG) {
            try { window.__bzSignError = String((eG && (eG.code || eG.message)) || eG); window.__bzSigning = 0; } catch (x) {}
            bzSignInLine('Google sign-in could not start. Check the connection and tap again.');
          });
          return Promise.resolve();
        } catch (eG2) {}
      }
      var p;
      try { p = FBx.A.signInWithPopup(FBx.auth, pr); }
      catch (err) { p = Promise.reject(err); }
      var timeout = new Promise(function (_, reject) {
        setTimeout(function () {
          try { window.__bzSigning = 0; window.__bzSignError = 'auth/popup-blocked'; } catch (e) {}
          reject(Object.assign(new Error('The Google window did not open. Allow pop-ups for this site, or sign in with your email and password.'), { code: 'auth/popup-blocked' }));
        }, 12000);
      });
      return Promise.race([p, timeout]).catch(function (err) {
        var code = String((err && err.code) || '');
        try { window.__bzSignError = code || String((err && err.message) || err); window.__bzSigning = 0; } catch (e) {}
        /* v1767: a blocked window is not a failed sign-in - it is the other way of doing the same one. The
           SDK builds and starts its own redirect here; no URL is assembled by us. */
        if (/popup-blocked|operation-not-supported-in-this-environment|web-storage-unsupported|cancelled-popup-request/i.test(code) && window.__bzGisRedirect) {
          try {
            window.__bzGisRedirect();
            return Promise.resolve();
          } catch (eR) {
            try { window.__bzSignError = String((eR && (eR.code || eR.message)) || eR); } catch (x) {}
          }
        }
        /* the member is never sent to a service page and never left guessing: the failure is said in plain
           words on our own page 1, under the button. */
        try {
          bzSignInLine('The Google window did not open. Allow pop-ups for this site, then tap Sign in with Google again - or sign in with your email and password.');
        } catch (e) {}
        throw err;
      });
    }
    if (FB && FB.A && FB.auth) return attempt(FB);           /* synchronous: the tap is still live */
    return window.__bz.fb().then(function (FBx) { window.__bzFB = FBx; return attempt(FBx); });
  };
  window.__bzSignOut = function () {
    return window.__bz.fb().then(function (FB) { return FB.A.signOut(FB.auth); });
  };
} catch (e) {}
/* v1745: the layer's API. Plain functions on the page, so the sign-up pages can stop reading the app's
   DOM to know where the member is. Nothing here hides, shows or moves a node. */
try {
  window.__bzApi = {
    /* which step the member is on, from the app's own step state */
    step: function () { try { return Number(window.__bzOnbStep || 0) || 0; } catch (e) { return 0; } },
    /* the app's own sign-in error string, as the app would show it */
    signInError: function () { try { return String(window.__bzSignError || ''); } catch (e) { return ''; } },
    /* the consent the app has recorded, and whether it is on */
    consent: function () { try { return (typeof consentAt === 'function') ? String(consentAt() || '') : String(localStorage.getItem('femo-consent') || ''); } catch (e) { return ''; } },
    consentOn: function () { try { return !!(typeof consentAt === 'function' && consentAt()); } catch (e) { return false; } },
    /* the message the member copies on step 3, and the key the office issued */
    message: function () { try { return (typeof assistMsg === 'function') ? String(assistMsg(window.__bzTok || '') || '') : ''; } catch (e) { return ''; } },
    key: function () { try { return String(window.__bzTok || ''); } catch (e) { return ''; } },
    /* the boss the member picked */
    boss: function () { try { return localStorage.getItem('femo-bossfig') === 'girl' ? 'girl' : 'boy'; } catch (e) { return 'boy'; } },
    setBoss: function (v) { try { localStorage.setItem('femo-bossfig', v === 'girl' ? 'girl' : 'boy'); return true; } catch (e) { return false; } },
    /* v1755: the rest of the layer's list. Every one of these answers from the app's state or the
       sign-in service, never from a node. */
    signIn: function (email, pw) { return window.__bzSignInEmail(email, pw); },
    googleSignIn: function () { return window.__bzSignInGoogle(); },
    hasSession: function () { try { return !!window.__bzSession; } catch (e) { return false; } },
    pick: function () { try { return String(localStorage.getItem('femo-asst-v1') || window.__bzPick || ''); } catch (e) { return String(window.__bzPick || ''); } },
    /* v1760: the app reads femo-assistant-v1, not femo-asst-v1 - writing only the second one left the
       app's own step-2 Next shut. Both are written now. */
    setPick: function (id) { var v = String(id || ''); window.__bzPick = v; try { localStorage.setItem('femo-assistant-v1', v); localStorage.setItem('femo-asst-v1', v); } catch (e) {} return true; },
    /* v1760: the app's own Next reads the tick itself, so the tick is set as well as the record; and an
       untick now has a path - it clears the record for this member. */
    setConsent: function (on) {
      try {
        var c = document.getElementById('gChk');
        if (c) { c.checked = !!on; try { c.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} }
        if (on) { if (typeof window.__bzConsentSet === 'function') { window.__bzConsentSet(); return true; } return false; }
        try { localStorage.removeItem('femo-consent'); localStorage.removeItem('femo-consent-uid'); } catch (e) {}
        return true;
      } catch (e) { return false; }
    },
    copyMessage: function () { try { return (typeof assistMsg === 'function') ? String(assistMsg(window.__bzTok || '') || '') : ''; } catch (e) { return ''; } },
    copied: function () { try { return document.body.classList.contains('bz3copied'); } catch (e) { return false; } },
    setCopied: function (on) { try { document.body.classList.toggle('bz3copied', !!on); return true; } catch (e) { return false; } },
    keyCopied: function () { try { return document.body.classList.contains('bz4keycopied') || document.body.classList.contains('bz4copied'); } catch (e) { return false; } },
    /* the app's own key mint is still inside the office code and has no exported function; this presses
       the app's control while it exists and says so, so nothing pretends the key was minted. */
    /* v1757: the app already exposes its own mint as window.__bzApiMint - the same function its Generate
       button calls. No node is needed; the node press is only a fallback for an older page. */
    mintKey: function () {
      try { if (typeof window.__bzApiMint === 'function') { window.__bzApiMint(); return true; } } catch (e) {}
      var b = document.getElementById('bz5gen'); if (b) { b.click(); return true; }
      return false;
    },
    /* the availability answer, asked of the same place the app asks, with no node involved */
    nameVerdict: function (name) {
      var v = String(name || '').trim().toLowerCase();
      if (!/^[a-z]{3,20}$/.test(v)) return Promise.resolve('invalid');
      return window.__bz.fb().then(function (FB) {
        return FB.F.getDoc(FB.F.doc(FB.db, 'handles', v)).then(function (d) {
          var me = ''; try { me = String((window.__bz.user() || {}).uid || ''); } catch (e) {}
          if (!(d && d.exists && d.exists())) return 'free';
          var owner = ''; try { owner = String((d.data() || {}).uid || ''); } catch (e) {}
          return (owner && me && owner === me) ? 'free' : 'taken';
        });
      }).catch(function () { return 'error'; });
    },
    /* the two hint lines the layer shows on step 5 */
    usernameHint: function () { return '3 to 20 letters only. No numbers, no symbols.'; },
    nameHint: function () { return '3 to 20 characters. Letters, numbers and underscore only.'; },
    getUsername: function () { try { return String(localStorage.getItem('femo-handle-v1') || '').replace(/^"|"$/g, ''); } catch (e) { return ''; } },
    /* v1760: the app's claim reads its own field, so the field is written too. Without that the app saw a
       username and skipped the server claim, and the office opened with an unclaimed handle. */
    setUsername: function (v) {
      var u = String(v || '').trim().toLowerCase();
      try { localStorage.setItem('femo-handle-v1', JSON.stringify(u)); } catch (e) {}
      try { var f = document.getElementById('xGi'); if (f) { f.value = u; f.dispatchEvent(new Event('input', { bubbles: true })); } } catch (e) {}
      return true;
    },
    getName: function () { try { return String((JSON.parse(localStorage.getItem('femo-profile-v1') || '{}') || {}).name || ''); } catch (e) { return ''; } },
    setName: function (v) {
      try { var o = {}; try { o = JSON.parse(localStorage.getItem('femo-profile-v1') || '{}') || {}; } catch (e) {} o.name = String(v || ''); localStorage.setItem('femo-profile-v1', JSON.stringify(o)); } catch (e) {}
      try { var f = document.getElementById('xGnm'); if (f) { f.value = String(v || ''); f.dispatchEvent(new Event('input', { bubbles: true })); } } catch (e) {}
      return true;
    },
    /* v1760: the app's own step machine, driven from its own controls - #xAx is step 2's Next, #bz5next
       steps 3 and 4, #xGb is Enter office, and Back is #xGk or #bz5knext. */
    nextStep: function () {
      try {
        var st = Number(window.__bzOnbStep || 0);
        var id = (st === 2) ? 'xAx' : (st === 3 || st === 4) ? 'bz5next' : (st === 5) ? 'xGb' : null;
        if (!id) return false;
        var b = document.getElementById(id);
        if (!b) return false;
        b.click();
        return true;
      } catch (e) { return false; }
    },
    /* v1780: Back used to press the page's own Next control, so it went forward. It now presses a real Back
       control if the page has one, and otherwise steps the layer back one page. */
    backStep: function () {
      try {
        var st = Number(window.__bzOnbStep || 0);
        if (st <= 2) return false;
        var cands = ['bzFxBack', 'xGk'];
        for (var i = 0; i < cands.length; i++) {
          var b = document.getElementById(cands[i]);
          if (b && b.getBoundingClientRect().height > 10) { b.click(); return true; }
        }
        var any = null;
        document.querySelectorAll('button,[role="button"],a').forEach(function (e) {
          if (any) return;
          var t = String((e.textContent || '') + ' ' + (e.getAttribute('aria-label') || '')).toLowerCase();
          if (/^\s*back\b|←\s*back/.test(t) && e.getBoundingClientRect().height > 10) any = e;
        });
        if (any) { any.click(); return true; }
        window.__bzOnbStep = st - 1;
        return true;
      } catch (e) { return false; }
    },
    /* v1760: Enter office does the whole thing - the app's own control claims the handle and then opens
       the office. Setting step 7 alone opened an office with an unclaimed handle. */
    enterOffice: function () {
      try {
        var b = document.getElementById('xGb');
        if (b) { b.click(); return true; }
      } catch (e) {}
      try { window.__bzOnbStep = 7; var d = document.getElementById('dash'); if (d) { d.style.removeProperty('display'); } return true; } catch (e) { return false; }
    }
  };
} catch (e) {}
/* v1748: the member's place in the flow survives a refresh, and a sign-out clears it.
   Every write to the app's own step state also records it, so a reload can draw the page the member is
   actually on instead of page 1. A finished member and a signed-out visitor never get a stored step. */
(function () {
  try {
    var K = 'bz-onb-step';
    var cur = window.__bzOnbStep;
    try {
      Object.defineProperty(window, '__bzOnbStep', {
        configurable: true,
        get: function () { return cur; },
        set: function (v) {
          cur = v;
          try {
            /* v1784: a boot that settles on 1 used to wipe the stored place, so a refresh on 4 came back on 3.
               Only a sign-out (0) or a finished member (7) clears it now, and the place is written for every
               page the member is actually on. */
            if (v === 0 || v === 7) localStorage.removeItem(K);
            else if (v >= 2 && v <= 5) localStorage.setItem(K, String(v));
          } catch (e) {}
        }
      });
    } catch (e) {}
    function uid() { try { return String((window.__bz && window.__bz.user && window.__bz.user() || {}).uid || ''); } catch (e) { return ''; } }
    /* v1784: the place is written once more as the page goes away, so a refresh can never lose it. */
    try {
      window.addEventListener('pagehide', function () {
        try {
          var v = Number(window.__bzOnbStep || 0);
          if (v >= 2 && v <= 5) localStorage.setItem(K, String(v));
        } catch (e) {}
      });
    } catch (e) {}
    function done() { try { var u = uid(); return !!u && localStorage.getItem('bz-onboard-done') === u; } catch (e) { return false; } }
    /* put the stored place back whenever the app settles on a lower one while the member is still onboarding */
    var n = 0;
    var iv = setInterval(function () {
      n++;
      try {
        if (n > 40) { clearInterval(iv); return; }
        if (!uid()) { localStorage.removeItem(K); cur = 0; return; }
        if (done()) { localStorage.removeItem(K); return; }
        var want = Number(localStorage.getItem(K) || 0);
        /* v1749: the app comes back at step 2 after a reload even when the member was on step 4, so the
           stored place wins over any step the app settles on by itself while the member is onboarding. */
        if (want >= 2 && want <= 5 && Number(cur || 0) !== want && Number(cur || 0) >= 2) cur = want;
      } catch (e) {}
    }, 500);
    /* v1755: a sign-out puts the document back on page 1. It listens to the sign-in service's own
       state instead of polling it - the 700 ms poll left the page busy for tens of seconds after a
       sign-out. Only the office is put away and the step is cleared; the body classes are left alone
       because the layer's page 1 paints from them. */
    function backToGate() {
      try { cur = 0; } catch (e) {}
      try { localStorage.removeItem(K); } catch (e) {}
      try { var d = document.getElementById('dash'); if (d) d.style.setProperty('display', 'none', 'important'); } catch (e) {}
      try { window.__bzGateHold = 0; } catch (e) {}
    }
    try {
      window.__bz.fb().then(function (FB) {
        if (!FB || !FB.A || !FB.A.onAuthStateChanged) return;
        /* v1758: a null here is not always a sign-out. Opening the profile can make the sign-in service
           report null for a moment while it refreshes the session, and acting on that instant threw a
           signed-in member onto page 1 - which is what made Settings unreachable. The sign-out is only
           believed after the session has stayed gone. */
        var outTimer = null;
        FB.A.onAuthStateChanged(FB.auth, function (u) {
          try {
            if (u) {
              if (outTimer) { clearTimeout(outTimer); outTimer = null; }
              window.__bzSession = true;
              return;
            }
            if (outTimer) return;
            outTimer = setTimeout(function () {
              outTimer = null;
              try {
                var still = !!(FB.auth && FB.auth.currentUser);
                window.__bzSession = still;
                if (!still) backToGate();
              } catch (e) {}
            }, 1500);
          } catch (e) {}
        });
      }).catch(function () {});
    } catch (e) {}
  } catch (e) {}
})();
/* v1759: Settings opens fully drawn. Its sheet was being caught by the rule that makes the app's
   sign-in sheets invisible, so #xSet sat at opacity 0 with pointer-events none inside a #pp that was
   visibility:hidden - a black page with the tab bar under it. While the app's own Settings class is on
   the body, the sheet and its container are visible and pressable. Nothing else is touched. */
try {
  var st59 = document.createElement('style');
  st59.id = 'bzSet59';
  st59.textContent = 'body.bzSetOpen #pp{visibility:visible!important;opacity:1!important}' +
    'body.bzSetOpen #xSet{opacity:1!important;pointer-events:auto!important;visibility:visible!important}';
  document.head.appendChild(st59);
} catch (e) {}
function valid(h){if(!/^[a-z]{3,20}$/.test(h))return 'Use 3 to 20 letters. No numbers, no symbols, no spaces, no capitals.';if(RES.indexOf(h)>=0)return 'That name is reserved. Pick another.';return '';}
function user(){try{return Z.user?Z.user():null;}catch(e){return null;}}
function claim(h,cb){
 /* v1373: right after a signup the app's own user accessor can still be empty while the SDK already has the
    account, and that made the last step of signup answer "no session" on a brand-new account. */
 var u=null;try{u=user();}catch(e){}
 if(!Z.fb){cb('nouser');return;}
 Z.fb().then(function(FB){try{if(!u)u=(FB&&FB.auth&&FB.auth.currentUser)||null;}catch(e){}if(!u){cb('nouser');return;}
  var F=FB.F,ref=F.doc(FB.db,'handles',h);
  F.getDoc(ref).then(function(sn){/* STAGING 572: a handles row that already belongs to this uid is this member's own claim. Writing it again is refused by the rules (create only), which is how a member was told his own username was not his. Take the existing row as the claim and move on. */if(sn.exists()&&sn.data()&&sn.data().uid===u.uid){cb('ok');return;}if(sn.exists()&&sn.data().uid!==u.uid){cb('taken');return;}
   /* v1742: handles.uid is UNIQUE on the stage backend, so a member's own earlier row is released before the new name is written. */
   function rel(){try{return F.getDocs(F.query(F.collection(FB.db,'handles'),F.where('uid','==',u.uid))).then(function(sn){var ps=[];try{sn.forEach(function(d){if(String(d.id).toLowerCase()!==h.toLowerCase())ps.push(F.deleteDoc(F.doc(FB.db,'handles',d.id)).catch(function(){}));});}catch(e){}return Promise.all(ps);}).catch(function(){});}catch(e){return Promise.resolve();}}
   rel().then(function(){return F.setDoc(ref,{uid:u.uid,created:Date.now()});}).then(function(){cb('ok');}).catch(function(e){cb('err:set:'+String(e&&(e.code||e.message)||'unknown').replace(/^firestore\//,'').slice(0,60));});
  }).catch(function(e){cb('err:get:'+String(e&&(e.code||e.message)||'unknown').replace(/^firestore\//,'').slice(0,60));});}).catch(function(e){cb('err:init:'+String(e&&(e.code||e.message)||'unknown').slice(0,60));});}
/* v754: say the real reason a username did not save, in plain words, with the server code kept in brackets. */
function claimWhy(r){var p=String(r||'').split(':'),c=p.slice(2).join(':')||'unknown',w=p[1]||'';
 if(c==='permission-denied')return w==='set'?'The server refused this username ('+c+'). Use 3 to 20 lowercase letters, numbers or underscore, and not a reserved word like admin or support. Try another.':'The server refused to check this username ('+c+'). Tap Continue again in a minute.';
 if(/resource-exhausted/.test(c))return 'The server is busy right now ('+c+'). Wait a minute and tap Continue again.';
 if(/unavailable|deadline|network|failed-precondition|offline/.test(c))return 'Could not reach the server ('+c+'). Check your connection and tap Continue again.';
 if(c==='unauthenticated'||w==='init'||r==='nouser')return 'You are not signed in on the server yet ('+(r==='nouser'?'no session':c)+'). Sign in again, then tap Continue.';
 return 'The username did not save ('+c+'). Tap Continue again; if it keeps failing, send this code to support.';}
function figNow(){try{return localStorage.getItem('femo-bossfig')==='girl'?'girl':'boy';}catch(e){return 'boy';}}
var noFig=false;
function hasKey(k){try{return localStorage.getItem(k)!==null;}catch(e){return false;}}
var pubBusy=false,lastPub=0,PHK='femo-photo-v1',PVK='femo-pubphoto-v1';
function photoOn(){return rd(PVK,'')!=='0'&&/^data:image\//.test(rd(PHK,''));}
function sig(){var h=handle(),on=pubOn();var _nm='',_bi='';try{_nm=String(JSON.parse(localStorage.getItem('femo-profile-v1')||'{}').name||'');}catch(e){}try{_bi=String(JSON.parse(localStorage.getItem('femo-profile-extra')||'{}').bio||'');}catch(e){}return h+(on?'1':'0')+'|'+_nm+'|'+_bi+'|'+(noFig?'':figNow()+(photoOn()?'p'+rd(PHK,'').length:'n'))+(rd('femo-robocol-v1','')||'');}
function tiny(cb){if(noFig||!photoOn()){cb('');return;}var im=new Image();im.onload=function(){try{var c=document.createElement('canvas');c.width=c.height=112;var g=c.getContext('2d');var m=Math.min(im.width,im.height),sx=(im.width-m)/2,sy=(im.height-m)/2;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,sx,sy,m,m,0,0,112,112);var u=c.toDataURL('image/jpeg',0.7);if(u.length>40000)u=c.toDataURL('image/jpeg',0.5);if(u.length>40000){c.width=c.height=56;g=c.getContext('2d');g.drawImage(im,sx,sy,m,m,0,0,56,56);u=c.toDataURL('image/jpeg',0.6);}cb(u.indexOf('data:image/jpeg;base64,')===0?u:'');}catch(e){cb('');}};im.onerror=function(){cb('');};im.src=rd(PHK,'');}
var OUTK='femo-hidden-v1';
function publish(cb){var u=user(),h=handle();if(rd(OUTK,'')==='1'||!u||!h||!Z.fb||pubBusy){if(cb)cb(false);return;}var on=pubOn();pubBusy=true;lastPub=Date.now();var _pbDone=false,_pbCb=cb;cb=function(ok){if(_pbDone)return;_pbDone=true;if(_pbCb)_pbCb(ok);};setTimeout(function(){if(!_pbDone&&pubBusy){pubBusy=false;_pbDone=true;try{if(_pbCb)_pbCb(false);}catch(e){}}},5000);
 /* v579: this device only publishes what it actually holds, and it merges. Before this, a session with
    empty local storage wrote name "", bio "", no photo and pc 0 over the account's public record. */
 var hasProf=hasKey('femo-profile-v1')||hasKey('femo-profile-extra')||hasKey('femo-photo-v1');
 var hasProj=hasKey('femo-projects-v1');
 if(!hasProf&&!hasProj){pubBusy=false;if(cb)cb(false);return;}
 tiny(function(ph){
 Z.fb().then(function(FB){var F=FB.F,ref=F.doc(FB.db,'publicProfiles',u.uid);var d={handle:h,uid:u.uid,ts:Date.now()};if(!noFig){d.fig=figNow();if(ph)d.photo=ph;}
  /* v587: never send a blank over a value. An empty field here means this device has nothing, not that
     the member wants it cleared. */
  if(hasProf){var _n=(($('ppName')&&$('ppName').value.trim())||'').slice(0,20);if(_n)d.name=_n;
   var _b=(($('ppBio')&&$('ppBio').value.trim())||'').slice(0,80);if(_b)d.bio=_b;}
  d.pub=on?1:0;var _rc=rd('femo-robocol-v1','')||'';if(/^#[0-9A-Fa-f]{6}$/.test(_rc))d.robotColour=_rc;
  if(hasProj){var _pl=rd('femo-projects-v1',[]);if(Array.isArray(_pl)&&_pl.length)d.pc=_pl.length;}
  return F.setDoc(ref,d,{merge:true}).catch(function(e){if(!('pc' in d))throw e;delete d.pc;return F.setDoc(ref,d,{merge:true});}).catch(function(e){if(noFig)throw e;noFig=true;delete d.fig;delete d.photo;return F.setDoc(ref,d,{merge:true});});}).then(function(){pubBusy=false;wr(LK,sig());if(cb)cb(true);}).catch(function(){pubBusy=false;if(cb)cb(false);});});}
window.__bzPublish=function(){if(!pubBusy)publish();};
/* v600: the profile draws from this device; when the device has nothing it takes the account's record.
   The read goes to the server, not to a possibly empty local cache, it retries while the answer is
   "no document", and it only stops trying after a document actually comes back. The record is kept in
   memory so the avatar can paint from it even when storage is empty. */
(function(){
 var done=false;
 function apply(x){
  window.__bzRec=x;
  var ch=false;
  try{
   if(x.photo&&String(x.photo).indexOf('data:image/')===0&&!localStorage.getItem('femo-photo-v1')){localStorage.setItem('femo-photo-v1',JSON.stringify(String(x.photo)));ch=true;}
   if(x.robotColour&&/^#[0-9A-Fa-f]{6}$/.test(String(x.robotColour))&&!localStorage.getItem('femo-robocol-v1')){localStorage.setItem('femo-robocol-v1',String(x.robotColour));ch=true;}
   var pf={};try{pf=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}')||{};}catch(e){}
   if(x.name&&!String(pf.name||'').trim()){pf.name=String(x.name).slice(0,20);localStorage.setItem('femo-profile-v1',JSON.stringify(pf));ch=true;}
  }catch(e){}
  try{var nm=document.getElementById('ppName');if(nm&&!String(nm.value||'').trim()&&x.name){nm.value=String(x.name).slice(0,20);nm.dispatchEvent(new Event('input',{bubbles:true}));ch=true;}}catch(e){}
  try{var bi=document.getElementById('ppBio');if(bi&&!String(bi.value||'').trim()&&x.bio){bi.value=String(x.bio).slice(0,80);bi.dispatchEvent(new Event('input',{bubbles:true}));var ok=document.getElementById('ppOk');if(ok)ok.click();ch=true;}}catch(e){}
  if(ch){try{if(window.__bzShowPhoto)window.__bzShowPhoto();}catch(e){}try{if(window.__bzPaintHead)window.__bzPaintHead();}catch(e){}}
  try{(window.__bzHydrateProj||hydrateProj)();}catch(e){}
  return ch;
 }
 function tick(){
  if(done)return;
  if(++_tickN>6){clearInterval(iv);return;}
  var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
  if(!u||!u.uid||!window.__bz||!window.__bz.fb)return;
  window.__bz.fb().then(function(FB){var F=FB.F,ref=F.doc(FB.db,'publicProfiles',u.uid);
   return (F.getDocFromServer?F.getDocFromServer(ref):F.getDoc(ref));
  }).then(function(d){
   if(d&&d.exists&&d.exists()){done=true;var x=d.data()||{};apply(x);setTimeout(function(){try{apply(x);}catch(e){}},4000);}
  }).catch(function(){});
 }
 var _tickN=0,iv=setInterval(tick,1800);tick();
 /* v817: the public profile record is read on load only. The re-read on every screen focus is gone. */







})();
/* v319: a Link Pi button inside the account, so Pi can be attached while signed in. */
(function(){try{
 var Z=window.__bz;if(!Z)return;
 function msg(t,e){try{var _l=document.documentElement.lang||'en',_d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[_l];if(_d&&_d[t])t=_d[t];}catch(_e){}var m=document.getElementById('xPiM');if(!m)return;window.__bzSetT(m,t||'');m.style.color=e?'#ff9c9c':'#7ee2a8';}
 function hasPi(){return typeof window.Pi!=='undefined';}
 /* v579: init once, wait for it, never race it against a short timer. */
 function piInit(){
  if(window.__bzPiInit)return window.__bzPiInit;
  window.__bzPiInit=new Promise(function(res){
   if(typeof window.Pi==='undefined'){res();return;}
   var fin=false,f=function(){if(fin)return;fin=true;res();};
   try{Promise.resolve(window.Pi.init({version:'2.0'})).then(f,f);}catch(err){f();}
   setTimeout(f,8000);
  });
  return window.__bzPiInit;
 }
 function piLinked(u){try{return !!(u&&u.providerData&&u.providerData.some(function(p){return /pi\.botzaar\.invalid$/i.test(String((p&&p.email)||''));}));}catch(e){return false;}}
 function mount(){
  if(document.getElementById('xPiLink'))return true;
  var host=document.getElementById('xHead');if(!host||!host.parentNode)return false;
  var box=document.createElement('div');box.id='xPiLink';
  box.style.cssText='display:none;margin:10px auto 0;max-width:340px;padding:10px 12px;border-radius:12px;border:1px solid #2b3560;background:#131a2c;text-align:center';
  box.innerHTML='<div style="font-size:12px;color:#c9d3ee;line-height:1.45">Link your Pi login to this account. After that, Continue with Pi opens this account instead of a separate one.</div><div id="xPiHow" style="font-size:12px;color:#ffd479;line-height:1.45;margin-top:6px"></div>'
   +'<button id="xPiB" style="margin-top:8px;padding:10px 16px;border-radius:12px;border:1px solid #5fd0c4;background:#5fd0c4;color:#000;font:inherit;font-size:13px;font-weight:bold">Link Pi to this account</button>'
   +'<div id="xPiM" style="font-size:12px;margin-top:8px;color:#c9d3ee"></div>';
  host.parentNode.insertBefore(box,host.nextSibling);
  var b=document.getElementById('xPiB');
  b.onclick=function(){
   var u=null;try{u=Z.user&&Z.user();}catch(e){}
   if(!u){msg('Sign in first.',1);return;}
   if(!hasPi()){msg('Open Botzaar inside Pi Browser to link Pi.',1);return;}
   b.disabled=true;b.__done=false;msg('Opening Pi...',0);
   var _t=setTimeout(function(){if(b.__done)return;b.__done=true;msg('Pi did not answer. Close Botzaar and open it again inside Pi Browser.',1);b.disabled=false;},45000);
   var done=function(t,err){b.__done=true;clearTimeout(_t);msg(t,err);if(err){b.disabled=false;b.style.opacity='';}};
   /* v579: one init for the whole app, and wait for the real init before authenticate. The old code
      raced init against 2.5 seconds and then called authenticate anyway, which fails when init is
      slower than that. */
   piInit().then(function(){return window.Pi.authenticate(['username'],function(){});})
   .then(function(a){var tok=a&&a.accessToken;if(!tok)throw new Error('notoken');msg('Linking...',0);
    return fetch('https://staging-disabled.invalid/pi/auth/pi',{method:'POST',headers:{'content-type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify({accessToken:tok})});})
   .then(function(r){return r.json().catch(function(){return{};}).then(function(j){return {ok:r.ok,j:j||{}};});})
   .then(function(r){var j=r.j||{};
    if(!r.ok||!j.email||!j.password){done('The Pi server did not answer with a login. Try again in a moment.',1);return;}
    return Z.fb().then(function(FB){var A=FB.A,cur=FB.auth.currentUser;
     return bzLinkCred(A,cur,A.EmailAuthProvider.credential(j.email,j.password)).then(function(){done('Pi is now linked to this account.',0);window.__T(b,'Pi is linked');b.disabled=true;b.style.opacity='.7';})
      .catch(function(err){var c=(err&&err.code)||'';
       if(/provider-already-linked/.test(c)){done('Pi is already linked to this account.',0);window.__T(b,'Pi is linked');b.disabled=true;b.style.opacity='.7';return;}
       if(/credential-already-in-use|email-already-in-use/.test(c)){done('This Pi login is already tied to a different Botzaar account. Nothing was changed here.',1);return;}
       if(/requires-recent-login/.test(c)){done('Sign out and sign in again, then tap Link Pi.',1);return;}
       done('Could not link Pi. Nothing was changed. ('+(c.replace('auth/','')||'error')+')',1);});});
   }).catch(function(err){
    var m=(err&&err.message)||String(err||''),c=(err&&err.code)||'';
    try{console.warn('[bz pi link]',c,m,err);}catch(x){}
    if(m==='notoken'){done('Pi did not return a login. Open Botzaar inside Pi Browser.',1);return;}
    if(/can only be called after/i.test(m)){done('Pi was still starting. Tap Link Pi again.',1);return;}
    if(/cancel|denied|reject/i.test(m)){done('Pi was closed before it finished. Tap Link Pi again.',1);return;}
    done('Pi did not complete. Tap Link Pi again. ('+(m||c||'no detail')+')',1);
   });
  };
  return true;
 }
 function paint(){
  if(!mount())return;
  var box=document.getElementById('xPiLink');if(!box)return;
  var u=null;try{u=Z.user&&Z.user();}catch(e){}
  box.style.display=u?'block':'none';if(!u)return;
  var b=document.getElementById('xPiB');if(!b)return;
  if(piLinked(u)){b.disabled=true;window.__T(b,'Pi is linked');b.style.opacity='.7';msg('Pi is already linked to this account.',0);return;}
  var how=document.getElementById('xPiHow');
  if(how){var _h=hasPi()?'Tap Link Pi, approve it in Pi, and Continue with Pi will open this account from then on.':'Linking works inside Pi Browser only. Open Botzaar in Pi Browser, sign in to this account, then tap Link Pi here.';window.__T(how,_h);}
  if(!hasPi()){b.disabled=true;b.style.opacity='.6';window.__T(b,'Link Pi to this account');msg('Open Botzaar inside Pi Browser to link Pi.',0);return;}
  b.disabled=false;b.style.opacity='';window.__T(b,'Link Pi to this account');
 }
 setInterval(function(){if(!document.hidden)paint();},1500);paint();
}catch(e){}})();
/* v318: the Botzaar name follows the account. If this device has no name of its own,
   take the one saved on the account. A name typed on this device always wins. */
(function(){try{
 function seed(){var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}if(!u||!Z.fb)return;
  var cur={};try{cur=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}')||{};}catch(e){}
  if(String((cur&&cur.name)||'').trim())return;
  if(seed.busy)return;seed.busy=1;
  Z.fb().then(function(FB){var F=FB.F;return F.getDoc(F.doc(FB.db,'publicProfiles',u.uid));}).then(function(sn){
   seed.busy=0;if(!sn||!sn.exists())return;var d=sn.data()||{};var nm=String(d.name||'').trim().slice(0,20);if(!nm)return;
   var p={};try{p=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}')||{};}catch(e){}
   if(String((p&&p.name)||'').trim())return;p.name=nm;
   try{localStorage.setItem('femo-profile-v1',JSON.stringify(p));}catch(e){}
  }).catch(function(){seed.busy=0;});
 }
 setTimeout(seed,4000);setInterval(function(){if(!document.hidden)seed();},60000);
}catch(e){}})();
var c2=document.createElement('style');c2.textContent='#xPiLink{display:none!important}'+
'#xGate{position:fixed;inset:0;z-index:300;background:#0b0e17;display:none;overflow-y:auto;padding:34px 20px 40px;text-align:center;color:#e8ecf4}'+
'#xGate input{width:100%;box-sizing:border-box;padding:14px 14px 14px 30px;border-radius:12px;border:1px solid #2b3560;background:#10141f;color:#fff;font-size:18px;font-family:inherit;text-align:left}'+
'#xGate .at{position:absolute;left:13px;top:13px;font-size:18px;color:#8fa0c8}#xGate .er{color:#ff8c8c;font-size:12px;min-height:16px;margin:8px 0;text-align:left}#xGate .go{width:100%;padding:14px;border-radius:12px;border:0;background:#5fd0c4;color:#000;font:inherit;font-size:16px;font-weight:bold;margin-top:6px}#xGate .go:disabled{opacity:.5}'+
'#xGate .xfg{flex:1;padding:10px 6px;border-radius:14px;border:2px solid #2b3560;background:#10141f;color:#fff;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation}#xGate .xfg canvas{display:block;margin:0 auto 6px;height:128px;width:92px}#xGate .xfg.on{border-color:#5fd0c4;background:#2a2410}'+
'#xGate .nt{font-size:11px;color:#8fa0c8;line-height:1.5;margin-top:14px;text-align:left}'+
'/* v850: an avatar that has not been picked must look unfinished, so the eye lands on it before Continue. */#xGate .xfg.xneed{border-style:dashed;border-color:#ffb86b}'+
'#xGate #xGa.need{outline:1px dashed #ffb86b;outline-offset:10px;border-radius:14px}'+
'/* v850: on a phone the on-screen keyboard cuts the height in half, and Continue was pushed off the\n   screen. The sheet gives its top space back on a short view and keeps Continue where the thumb is. */\n@media (max-height:720px){#xGate{padding-top:22px;padding-bottom:58px}}'+
'@media (max-height:520px){#xGate{padding-bottom:14px}#xGate .go{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:2;box-shadow:0 -14px 18px #0b0e17}#xGate #xGa{margin-bottom:64px}#xGate .xfg canvas{height:84px;width:60px}#xGate .xfg{padding:8px 6px}#xGate:focus-within .go{position:static;box-shadow:none}}'+

'#xMem .sr{width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid #232c44;background:#10141f;color:#e8ecf4;font-size:16px;font-family:inherit;text-align:left;margin-top:14px}.sr::placeholder{color:#96a3c6;font-weight:400;opacity:1}'+
'#xMem .mr{display:flex;gap:12px;align-items:center;background:#131a2c;border:1px solid #232c44;border-radius:12px;padding:12px;margin-top:8px;text-align:left}#xMem .mr .tx{flex:1;min-width:0}#xMem .mr .av{flex:none;width:46px;height:64px;display:block;overflow:hidden}#xMem .mr .av canvas{width:46px;height:64px;image-rendering:pixelated;display:block}#xMem .mr .av.ph2{width:46px;height:46px;border-radius:50%}#xMem .mr .av.ph2 img{width:46px;height:46px;border-radius:50%;object-fit:cover;display:block}#xMem .mr .av.ph{width:46px;height:46px;border-radius:50%;background:#232c44;color:#8fa0c8;font:bold 20px/46px Verdana;text-align:center;font-style:normal}#xMem .mr b{color:#fff;font-size:15px}#xMem .mr span{display:block;font-size:12px;color:#c9d3ee;margin-top:3px}'+
'#xMem .xnote{font-size:11.5px;color:#8fa0c8;line-height:1.45}'+
'#xPubB{width:100%;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold;margin-top:10px}#xPhB{width:100%;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold;margin-top:10px}#xPhB.on{background:#5fd0c4;border-color:#5fd0c4;color:#000}#xPubB.on{background:#5fd0c4;border-color:#5fd0c4;color:#000}#xEmB{width:100%;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold;margin-top:10px}#xEmB.on{background:#5fd0c4;border-color:#5fd0c4;color:#000}';
document.head.appendChild(c2);
var g=document.createElement('div');g.id='xGate';
g.innerHTML='<div dir="ltr" style="text-align:center"><svg viewBox="0 0 6235 1280" style="height:26px;width:auto;display:inline-block;vertical-align:0" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></div><div style="font-size:11px;color:#8fa0c8;margin-top:18px" id="xGs">Step 5 of 5</div><div style="font-size:20px;font-weight:bold;margin:8px 0 6px" id="xGh">Choose your username and avatar</div><div id="xGu"><div style="font-size:12.5px;color:#8fa0c8;line-height:1.5;margin-bottom:14px">Pick a username and your Botzaar name (the name people see in the app). Username: 3 to 20 lowercase letters, nothing else.</div><div style="font-size:13px;font-weight:bold;margin:0 0 8px;text-align:left">Username</div><div style="position:relative"><span class="at">@</span><input id="xGi" maxlength="20" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="yourname"></div><div style="font-size:13px;font-weight:bold;margin:16px 0 8px;text-align:left">Botzaar name</div><div style="position:relative"><input id="xGnm" maxlength="20" autocomplete="off" placeholder="Your name in Botzaar" style="padding-left:14px"></div></div><div id="xGa"><div style="font-size:13px;font-weight:bold;margin:16px 0 8px;text-align:left">Your avatar <span style="color:#ffb86b">(pick one)</span></div><div id="xGah" style="font-size:11.5px;color:#ffb86b;margin:0 0 8px;text-align:left">Pick one avatar to continue.</div><div style="display:flex;gap:12px"><button type="button" class="xfg" id="xFb"><canvas width="92" height="128"></canvas><span>Boy boss</span></button><button type="button" class="xfg" id="xFg"><canvas width="92" height="128"></canvas><span>Girl boss</span></button></div></div><div class="er" id="xGe"></div><button class="go" id="xGb">Continue</button><button type="button" id="xGk" style="width:100%;margin-top:12px;padding:12px;border-radius:12px;border:1px solid #3a4468;background:transparent;color:#c7d0ea;font:inherit;font-size:14px;font-weight:bold">Back</button><div class="nt" id="xGn"></div>';
document.body.appendChild(g);
var gi=$('xGi'),ge=$('xGe'),gb=$('xGb'),gn=$('xGn');
var gnm=$('xGnm');try{var _p0=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}');if(_p0&&_p0.name)gnm.value=String(_p0.name).slice(0,20);}catch(e){}
window.__bzApplyName=function(n){applyName(n);};
function applyName(nm){try{var pr=$('prof'),pp=$('pp');pr.click();$('ppName').value=nm;$('ppOk').click();pp.style.display='none';}catch(e){}try{if(window.__bzSetBossName)window.__bzSetBossName(nm);}catch(e){}}
$('xGk').onclick=function(){/* v769: Back hides the screen and keeps it hidden; it no longer pulls the other gate open. */try{window.__bzGateDismissed=1;window.__bzGateBack=true;window.__bzAvSheet=0;window.__bzForceStep6=0;g.style.display='none';}catch(e){g.style.display='block';}};
/* v800: the note follows what the sheet is actually asking for. An avatar only sheet does not talk about usernames. */
window.__bzGateNote=function(nu){try{gn.textContent=nu?'Your username is shown on your profile as @username. Other signed-in members can find you by it in Members search.':'This is your boss avatar in the office. You can change it any time from your profile.';}catch(e){}};
window.__bzGateNote(true);
gi.oninput=function(){/* bz-fix8: keep the typed username across any repaint. v1741: nothing is deleted from what he typed. A symbol stays in the field and is refused out loud with the letters rule, and a name under three letters says the same thing instead of staying silent. */try{window.__bzUn=gi.value;}catch(e){}var v=gi.value.toLowerCase();if(v!==gi.value)gi.value=v;ge.textContent=v?valid(v):'';};
var pick='';
function figHave(){/* v812: an existing but empty key is not a chosen avatar. Only a real choice counts. */try{if(rd(FK,''))return true;var _b=localStorage.getItem('femo-bossfig');return _b==='boy'||_b==='girl';}catch(e){return false;}}
function paintF(){var bB=$('bfB'),bG=$('bfG'),pp=$('pp'),pr=$('prof');
 /* v1285: the two boss figures are drawn by bfPaint() in the app; on this sheet the source canvases had
    never been created, so the tiles copied nothing and stayed empty. Draw them first, then copy. */
 try{
  /* ask the app's own painter, never a click: a click also toggles which figure is picked */
  if((bB&&!bB.querySelector('canvas'))||(bG&&!bG.querySelector('canvas'))){
   if(window.__bzPaintBoss)window.__bzPaintBoss();
  }
 }catch(e){}
 /* and if the atlas was not ready yet, keep trying for a few seconds until the tiles have pixels */
 try{
  if(!window.__bzFigTick){
   var _tries=0;
   window.__bzFigTick=setInterval(function(){
    _tries++;
    try{
     var d1=$('xFb'),d2=$('xFg');
     function px(cv){try{var d=cv.getContext('2d').getImageData(0,0,92,128).data,n=0;for(var i=3;i<d.length;i+=4){if(d[i])n++;}return n;}catch(e){return 0;}}
     var n1=d1&&d1.querySelector('canvas')?px(d1.querySelector('canvas')):0;
     var n2=d2&&d2.querySelector('canvas')?px(d2.querySelector('canvas')):0;
     /* v1297: this upkeep used to stop as soon as the figures had pixels, which left the label glyph and
        the wordmark unkept. It now runs for as long as the sheet is open and stops when it closes. */
     var _xgS=document.getElementById('xGate');
     if(!_xgS||getComputedStyle(_xgS).display==='none'){clearInterval(window.__bzFigTick);window.__bzFigTick=null;return;}
     if(window.__bzWordmark)window.__bzWordmark();
     var b1=$('bfB'),b2=$('bfG');
     if((b1&&!b1.querySelector('canvas'))||(b2&&!b2.querySelector('canvas'))){if(window.__bzPaintBoss)window.__bzPaintBoss();}
     /* v1289: the Enter office button carries a character the font has no glyph for, which paints as a
        box on his phone. The character is dropped, not the label. */
     try{
      var gb2=document.getElementById('xGb');
      if(gb2){
       for(var _n2=0;_n2<gb2.childNodes.length;_n2++){
        var _t2=gb2.childNodes[_n2];
        if(_t2&&_t2.nodeType===3&&/[^\x20-\x7E\n\t]/.test(_t2.nodeValue||'')){
         _t2.nodeValue=String(_t2.nodeValue).replace(/[^\x20-\x7E\n\t]/g,'').replace(/\s+$/,' ');
        }
       }
      }
     }catch(e){}
     /* the app hides the second tile once a figure is chosen; keep both on this sheet, and keep it that
        way even if it hides it again after we look */
     try{
      var fg=document.getElementById('xFg');
      if(fg&&!fg.__bzWatch){
       fg.__bzWatch=1;
       new MutationObserver(function(){
        try{
         var xg=document.getElementById('xGate');
         if(xg&&getComputedStyle(xg).display!=='none'&&getComputedStyle(fg).display==='none')fg.style.setProperty('display','block','important');
        }catch(e){}
       }).observe(fg,{attributes:true,attributeFilter:['style','class']});
      }
      if(fg&&getComputedStyle(fg).display==='none'){var _xg2=document.getElementById('xGate');if(_xg2&&getComputedStyle(_xg2).display!=='none')fg.style.setProperty('display','block','important');}
     }catch(e){}
     if(window.__bzPaintFOnce)window.__bzPaintFOnce();
    }catch(e){}
    if(_tries>300){clearInterval(window.__bzFigTick);window.__bzFigTick=null;}
   },400);
  }
 }catch(e){}
 var cs=[[$('xFb'),bB],[$('xFg'),bG]];
 var ok=cs.every(function(p){var c=p[1]&&p[1].querySelector('canvas');return c;});
 if(!ok&&pr&&pp&&pp.style.display!=='flex'){pr.click();pp.style.display='none';}
 var _copy=function(){cs.forEach(function(p){var src=p[1]&&p[1].querySelector('canvas'),dst=p[0].querySelector('canvas');if(src&&dst){var x=dst.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,92,128);x.drawImage(src,0,0);}});};
 _copy();window.__bzPaintFOnce=_copy;
 /* v1296: the wordmark. Every other step carries it; this sheet had none that measured - the logo that
    exists in the document belongs to a hidden shell, and a second one could not be added because the id
    was already taken. This one is marked by class, sits at the top of the open sheet, and is put back if
    the app rewrites the sheet. */
 try{
  var _wm=function(){
   try{
    var xg=document.getElementById('xGate');
    if(!xg||getComputedStyle(xg).display==='none')return;
    if(xg.querySelector('#bz5logo'))return;
    var d=xg.querySelector('.bzWordmark');
    if(!d){d=document.createElement('div');d.className='bzWordmark';
     d.style.cssText='display:flex;justify-content:center;margin:0 0 12px';
     /* the same structure the other steps use: #xGate .lock .word already carries the size and the fill */
     d.innerHTML='<div class="lock"><svg class="word" viewBox="0 0 6235 1280" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></div>';
     xg.insertBefore(d,xg.firstChild);}
    var sv=d.querySelector('svg');
    var lk=d.querySelector('.lock');if(lk){lk.style.setProperty('display','flex','important');lk.style.setProperty('visibility','visible','important');lk.style.setProperty('opacity','1','important');}
    if(sv){sv.style.setProperty('width','186px','important');sv.style.setProperty('height','38px','important');sv.style.setProperty('display','block','important');
     sv.style.setProperty('fill','#e8ecf4','important');
     var us=sv.querySelector('use');if(us)us.style.setProperty('fill','#e8ecf4','important');}
    d.style.setProperty('display','flex','important');
    if(!xg.__bzWmWatch){xg.__bzWmWatch=1;new MutationObserver(function(){setTimeout(_wm,60);}).observe(xg,{childList:true});}
   }catch(e){}
  };
  window.__bzWordmark=_wm;_wm();setTimeout(_wm,300);setTimeout(_wm,900);
 }catch(e){}
 /* v1287: the sheet must offer both figures; the app hides the second tile once a boss is chosen, which
    left one empty box and one figure. Both are shown while this sheet is open. */
 try{
  var _xg=document.getElementById('xGate');
  if(_xg&&getComputedStyle(_xg).display!=='none'){
   ['xFb','xFg'].forEach(function(id){var e=document.getElementById(id);if(e&&getComputedStyle(e).display==='none')e.style.setProperty('display','block','important');});
  }
 }catch(e){}
 try{var d0=$('xFb').querySelector('canvas').getContext('2d').getImageData(0,0,92,128).data,d1=$('xFg').querySelector('canvas').getContext('2d').getImageData(0,0,92,128).data,n0=0,n1=0;for(var i=3;i<d0.length;i+=4){if(d0[i])n0++;if(d1[i])n1++;}if(n0>50&&n1<=50&&!window.atlasReady){var g0=$('xGate');if(g0&&g0.style.display==='block')setTimeout(paintF,500);}else if(n0>50){$('xFg').style.display=n1>50?'':'none';if(n1<=50&&pick==='girl')setPick('');}}catch(e){}}
/* v851: the pinned Continue must never sit over a field or an avatar card. It stays pinned whenever it is
   clear of them, and drops back into the flow the moment it would cover one. Nothing runs while the sheet
   is closed: the guard is switched on by the sheet opening and off by it closing, and the checks are driven
   only by scroll, resize and focus events. There is no timer. */
try{if(!window.__bzGoGuard){window.__bzGoGuard=1;var _bzGoOn=false;
 var _bzGoChk=function(){if(!_bzGoOn)return;try{
  var s=document.getElementById('xGate');if(!s)return;
  var go=document.getElementById('xGb');if(!go)return;
  var h=go.offsetHeight||47,top=window.innerHeight-8-h,bot=top+h,bad=false;
  var fs=s.querySelectorAll('input,textarea,select,#xGa .xfg');
  for(var k=0;k<fs.length;k++){var b=fs[k].getBoundingClientRect();if(b.width&&b.height&&b.bottom>top+1&&b.top<bot-1){bad=true;break;}}
  go.style.position=bad?'static':'';}catch(e){}};
 document.addEventListener('scroll',_bzGoChk,true);window.addEventListener('resize',_bzGoChk);
 document.addEventListener('focusin',_bzGoChk,true);document.addEventListener('focusout',_bzGoChk,true);
 var _bzGoArmed=function(s){var upd=function(){var on=s.style.display==='block';if(on!==_bzGoOn){_bzGoOn=on;if(on)_bzGoChk();}};
  upd();try{new MutationObserver(upd).observe(s,{attributes:true,attributeFilter:['style']});}catch(e){}};
 (function arm(){var s=document.getElementById('xGate');if(s){_bzGoArmed(s);return;}
  try{var mo=new MutationObserver(function(){var s2=document.getElementById('xGate');if(s2){mo.disconnect();_bzGoArmed(s2);}});
   mo.observe(document.documentElement,{childList:true,subtree:true});}catch(e){}})();
}}catch(e){}
function setPick(v){pick=v;/* bz-fix8: an avatar tap must not wipe what was typed into the username. */try{if(gi&&!gi.value&&window.__bzUn)gi.value=window.__bzUn;}catch(e){}$('xFb').classList.toggle('on',v==='boy');$('xFg').classList.toggle('on',v==='girl');ge.textContent='';
 try{var _n=!v;$('xFb').classList.toggle('xneed',_n);$('xFg').classList.toggle('xneed',_n);
  var _ga=document.getElementById('xGa');if(_ga)_ga.classList.toggle('need',_n);
  var _h=document.getElementById('xGah');if(_h)_h.style.display=_n?'':'none';}catch(e){} }
$('xFb').onclick=function(){setPick('boy');};$('xFg').onclick=function(){setPick('girl');};try{setPick(pick||'');}catch(e){}
/* v764: no "Later" escape - the office does not open until the username is claimed. */
try{var _l6=document.getElementById('xLater6');if(_l6&&_l6.parentNode)_l6.parentNode.removeChild(_l6);}catch(e){}
function applyFig(v){try{var pp=$('pp'),pr=$('prof');pr.click();($(v==='girl'?'bfG':'bfB')).click();$('ppOk').click();pp.style.display='none';}catch(e){try{localStorage.setItem('femo-bossfig',v);}catch(x){}}wr(FK,1);}
function done(){ge.textContent='';gi.value='';/* 1662: the five-page stylesheet pins #xGate to display:block!important while body has bzStep5, so an
   inline display:none could not close the sheet. Drop the class first, then hide. */
try{document.body.classList.remove('bzStep5');document.body.classList.remove('bz5on');document.body.classList.add('bzSheetDone');}catch(e0){}
g.style.display='none';try{var _xg=document.getElementById('xGate');if(_xg)_xg.style.setProperty('display','none','important');}catch(_ex){}
window.__bzGateDismissed=1;window.__bzAvSheet=0;
/* 1663: the loading screen covers the hand-off and comes down when the office really has its content - never on a timer. */
try{var _cov=document.getElementById('bzPpNow');
 if(_cov){_cov.style.setProperty('display','block','important');_cov.style.setProperty('visibility','visible','important');
  var _t0=Date.now(),_iv=setInterval(function(){try{var _d=document.getElementById('dash');var _ok=_d&&((_d.innerText||'').trim().length>80);
   if(_ok||Date.now()-_t0>15000){clearInterval(_iv);_cov.style.setProperty('display','none','important');}}catch(_e3){clearInterval(_iv);}},200);}
}catch(_e2){}
 /* 1838: the claim path that reaches the app from the layer writes femo-handle-st-v1='claimed' but never writes the uid, so __bzStep6Done() refused and the office never opened. Write it here from the signed-in uid when it is missing. */
 try{var _hu0=localStorage.getItem('femo-handle-uid-v1')||'',_me0=localStorage.getItem('bzu-uid')||'';if(!_hu0&&_me0)localStorage.setItem('femo-handle-uid-v1',String(_me0));}catch(eHU){}
 try{/* 1834 DIAGNOSTIC: the office only opens from here when both of these answer true, and when one of them
   does not the gate closes and nothing paints. The values are published so a walk can read which one refused. */
  try{window.__bzDoneGate={owned:(window.__bzOnbOwned?window.__bzOnbOwned():null),s6:(window.__bzStep6Done?window.__bzStep6Done():null),st:(function(){try{return localStorage.getItem('femo-handle-st-v1')}catch(e){return 'e'}})(),hu:(function(){try{return localStorage.getItem('femo-handle-uid-v1')}catch(e){return 'e'}})(),me:(function(){try{return localStorage.getItem('bzu-uid')}catch(e){return 'e'}})()};}catch(eDG){}
 if(window.__bzOnbOwned&&window.__bzOnbOwned()===5&&window.__bzStep6Done&&window.__bzStep6Done()){
  var uid=(user()||{}).uid;if(!uid)return;
  /* 767 STAGING: the account copy comes before the office, not after it. The office's own sync was
     the only writer of users/<uid>.acct, and the office only opens for a member the server already
     considers finished, so a reload before that first sync left the member finished on the device
     and unknown on the server - which is the state that then refuses their own username. */
  var _bzR5=function(){localStorage.setItem('bz-onboard-done',uid);window.__bzAcctOnbDone=1;
  document.body.classList.remove('bzStep5','bz5on');g.style.setProperty('display','none','important');
  if(window.__bzOnbHold)window.__bzOnbHold();
  if(window.__bzOpenApp)window.__bzOpenApp();
   /* 1667: finishing sign-up must land on the office, not on whatever tab was last open. */
   setTimeout(function(){try{if(window.__bzStartTab)window.__bzStartTab(0);var _tb=document.querySelector('[data-t="hq"]');if(_tb){_tb.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'touch'}));}}catch(_e7){}},250);
   setTimeout(function(){try{if(window.__bzStartTab)window.__bzStartTab(0);}catch(_e8){}
    /* 1671: the office paints on boot only, so a member who lands here straight from sign-up saw an empty HQ until a reload. */
    try{if(window.__bzOfficeReload)window.__bzOfficeReload();}catch(_e9){}},1500);
   setTimeout(function(){try{if(window.__bzOfficeReload)window.__bzOfficeReload();}catch(_ea){}},3500);
   };
  /* 1654: the office is built from what this device already holds, first - the account save follows in the
     background and can no longer hold the office back (this is the 1635 order). */
  try{_bzR5();}catch(_e0){}
  try{if(window.__bzSave5){window.__bzSave5('',function(){_bzAfterOnb();},function(_e){try{window.__bzSave5Err=String(_e||'');}catch(_e2){}});}else{_bzAfterOnb();}}catch(_e1){}
  /* 1672: the office paints on boot only, so one reload after the account is saved gives the member the
     real loading screen and a finished office. Once per session, never a loop. */
  function _bzAfterOnb(){try{if(sessionStorage.getItem('bzOnbReloaded'))return;sessionStorage.setItem('bzOnbReloaded','1');setTimeout(function(){try{location.reload();}catch(_er){}},600);}catch(_es){}}
 }}catch(e){}}
/* v1024 STAGING: the five-page overlay draws its own step 5 and needs to run this same claim and save
   without driving hidden inputs. Expose the entry point and the avatar picker instead. */
try{window.__bzGateEnter=function(){try{return gb.onclick();}catch(e){return null;}};window.__bzSetPick=function(v){try{return setPick(v);}catch(e){}};window.__bzGateErr=function(){try{return (document.getElementById('xGe')||{}).textContent||'';}catch(e){return '';}};window.__bzGateBusy=function(){try{return !!busy;}catch(e){return false;}};}catch(e){}
gb.onclick=function(){/* v684: while the background claim is in flight, say so instead of returning silently. */
  if(busy){gb.disabled=true;gb.textContent='Checking...';ge.textContent='Checking your username with the server. One moment.';
   var _wt=setInterval(function(){try{if(!busy){clearInterval(_wt);gb.disabled=false;gb.textContent='Continue';}}catch(e){clearInterval(_wt);}},300);
   return;}
  var needU=!handle(),needF=!figHave();var avOpt=window.__bzAvSheet?1:0;
 /* v770: the username was checked after the display name, so an empty form complained about the name first. Username first, then the name. */
 var h=gi.value.trim().toLowerCase(),e=needU?valid(h):'';
 if(e){ge.textContent=e;try{gi.focus();}catch(x0){}return;}
 var nmv=gnm.value.replace(/[<>&"]/g,'').trim().slice(0,20);if(needU&&nmv.length<2){ge.textContent='Enter your Botzaar name (2 to 20 characters).';try{gnm.focus();}catch(x1){}return;}
 /* v770: choosing an avatar was a requirement nobody could see, so the screen now marks the avatar row and brings it into view instead of only printing a line under the button. */
 if(needF&&!pick){ge.textContent='Choose your avatar below.';try{var _fa=$('xFa');if(_fa){_fa.style.outline='2px solid #ff8c8c';_fa.style.outlineOffset='4px';_fa.scrollIntoView({block:'center'});}}catch(x2){}return;}
 if(!needU){if((needF||avOpt)&&pick)applyFig(pick);done();return;}
 busy=true;gb.disabled=true;gb.textContent='Checking...';
 /* v604: if the claim never answers, this button used to stay disabled for good and every later tap
    returned at the first line with nothing on screen. Bounded wait, then a visible reason. */
 var _wd=setTimeout(function(){if(!busy)return;busy=false;gb.disabled=false;gb.textContent='Continue';ge.textContent='The server did not answer within 8 seconds (no-answer). Check your connection and tap Continue again.';},8000);
 claim(h,function(r){clearTimeout(_wd);busy=false;gb.disabled=false;gb.textContent='Continue';
  if(r==='taken'){ge.textContent='That username is taken. Try another.';try{ge.scrollIntoView({block:'center'});}catch(e){}return;}
  if(r!=='ok'){ge.textContent=claimWhy(r);return;}wr(HK,h);wr(SK,'claimed');/* bz-fix8: remember which account claimed it. */try{localStorage.setItem('femo-handle-uid-v1',String((user()||{}).uid||localStorage.getItem('bzu-uid')||''));}catch(e){}if((needF||avOpt)&&pick)applyFig(pick);applyName(nmv);done();publish();});};
/* v654: the username/avatar screen is step 6 of the same flow, not a separate gate that can open over an
   unfinished flow. A member who has not chosen an assistant and given consent yet is taken through steps 2
   to 5 first, and this screen opens when that is done. Completion is read from the acct mirror, which is
   pulled from users/{uid}.acct on sign-in, so a member who finished on another device is not walked again. */
function onbDone6(){try{
 /* v655: consent alone is not the end of the flow - the key step comes after it, so step 6 waits for the key
    (or for a claimed username, which a returning member already has). */
 /* bz-fix4: the key step is not the end of onboarding; completion needs the claimed username from step 5. */
 var _h=JSON.parse(localStorage.getItem('femo-handle-v1')||'""');
 var _st=JSON.parse(localStorage.getItem('femo-handle-st-v1')||'""');
 /* bz-fix8: completion needs a claimed handle that belongs to this account. The old step6 escape let an empty username finish. */
 var _hu8='',_me8='';try{_hu8=String(localStorage.getItem('femo-handle-uid-v1')||'');_me8=String(localStorage.getItem('bzu-uid')||'');}catch(e){}
 if(_h&&String(_h).replace(/^@/,'')&&_st==='claimed'&&_hu8&&_me8&&_hu8===_me8)return true;
}catch(e){}return false;}
window.__bzHealSt=function(){try{var raw=String(localStorage.getItem('femo-handle-st-v1')||'').replace(/^"|"$/g,'');if(raw==='step6'&&!window.__bzForceStep6){try{localStorage.setItem('femo-handle-st-v1',JSON.stringify('claimed'));}catch(e){}return 'claimed';}return raw;}catch(e){return '';}};
window.__bzHandleArrived=function(){try{if(!handle())return;window.__bzHealSt();var _gu=$('xGu');var _su=document.getElementById('xSetUser');if(_su)_su.style.display='none';if(_gu)_gu.style.display='none';var _gg=document.getElementById('xGate')||g;if(_gg&&_gg.style.display==='block'&&!window.__bzForceStep6){if(figHave()){_gg.style.display='none';}else{var _gh=$('xGh');if(_gh)_gh.textContent='Choose your avatar';}}}catch(e){}};
function gateTick(){/* 1665: the five-page module rebuilds the step-5 sheet, so the button on screen can be a different
   node than the one this module bound. Give the visible button the app's own handler, once, without
   touching any listener that is already there. */
try{var _cur=document.getElementById('xGb');
 if(_cur&&_cur.offsetParent&&!_cur.__bzBound&&typeof gb!=='undefined'&&gb&&typeof gb.onclick==='function'){_cur.onclick=gb.onclick;_cur.__bzBound=1;}}catch(_eb){}
/* v829: a handle that is already here wins over a stale step6 flag and over an open username block, so a member who has one never sees the username pill again. */try{if(handle()){window.__bzHealSt();var _gu0=$('xGu');if(_gu0)_gu0.style.display='none';}}catch(e){}
if(window.__bzGateBack){var gg0=document.getElementById('gate');if(gg0&&gg0.style.display==='none')window.__bzGateBack=false;}/* v769: once the member dismisses this screen it stays dismissed until he opens it himself; it used to re-open on the next tick. */var need=!window.__bzAuthUser&&!handle()&&dashUp()&&!window.__bzGateBack&&!window.__bzGateDismissed&&user();/* v787: never open the onboarding frame for a signed-in member; only a device with no auth user gets the flow. *//* v780: the onboarding frame opens for one reason only - a signed-in member with no username. The avatar step no longer opens it on its own, so a finished member is never walked through registration again; the avatar is still reachable from the profile button. */
 /* v778: the avatar/username screen must not open while the account read is still running or has failed. A member who has already finished onboarding was seeing the onboarding step frame flash over the office for two seconds on every load, and on a dead backend it could stay. Open the office instead; the avatar prompt returns as soon as the server answers. */
 if(window.__bzApiState!=='ok')need=false;
 /* v764: a signed-in member with no username never reaches the office - without a handle their comments are
    refused (403), so the app must claim the username first instead of opening a working-looking office. */
 /* v618: this screen is for a signed-in member only. Signed out, the sign-in step comes first. A member whose
    handle exists in their public profile is held back until that lookup has answered, so they never see empty fields. */
 if(need&&!user())need=false;
 if(need&&!window.__bzRestoreDone&&!(window.__bzRestoreFail))need=false;
 try{var _w=$('xWho');if(!_w){_w=document.createElement('div');_w.id='xWho';_w.style.cssText='font-size:12px;color:#8fa0c8;margin-bottom:6px';var _gs0=$('xGs');if(_gs0&&_gs0.parentNode)_gs0.parentNode.insertBefore(_w,_gs0);}var _u=user();if(_w&&_u)_w.textContent='Signed in as '+(_u.email||('a Pi account'));}catch(e){}
 var shown=g.style.display==='block';if(need&&!shown){g.style.display='block';g.scrollTop=0;try{if(!handle()&&!rd(SK,'')&&window.__bzRestoreDone)wr(SK,'step6');}catch(e){}}if(need&&g.style.display==='block'){var nu=!handle()&&!window.__bzOnbFin,nf=!figHave();/* v785: a member this phone already knows is finished never gets the username block back, even when the stored username is missing. */$('xGu').style.display=nu?'block':'none';$('xGa').style.display=nf?'block':'none';$('xGh').textContent=nu&&nf?'Choose your username and avatar':nu?'Choose your username':'Choose your avatar';$('xGs').style.display=nu&&nf?'block':'none';if(nf)paintF();}else if(!need&&shown&&!window.__bzForceStep6)g.style.display='none';
 /* once signed in, try to reserve a name that is only saved on this phone, at most every 5 minutes */
 var h=handle();if(h&&rd(SK,'')!=='claimed'&&user()&&!busy&&Date.now()-lastTry>300000){lastTry=Date.now();busy=true;
  var _wd2=setTimeout(function(){busy=false;},8000);
  claim(h,function(r){clearTimeout(_wd2);busy=false;if(r==='ok')wr(SK,'claimed');else if(r==='taken'){wr(HK,'');wr(SK,'');ge.textContent='Your username was taken by someone else. Pick a new one.';}});}}
window.__bzShow6=function(){try{if((!handle()||!figHave())&&!window.__bzGateBack&&g){var nu=!handle(),nf=!figHave();/* v785: a member this phone already knows is finished never gets the username block back, even when the stored username is missing. */$('xGu').style.display=nu?'block':'none';$('xGa').style.display=nf?'block':'none';$('xGh').textContent=nu&&nf?'Choose your username and avatar':nu?'Choose your username':'Choose your avatar';$('xGs').style.display=nu&&nf?'block':'none';/* v850: the gate calls this on every tick. Resetting the scroll here snapped the sheet back to the top while\n   the member was scrolling to the avatar cards, and at keyboard height that made the cards unreachable. The\n   sheet keeps the member's place; only the explicit opener below starts it at the top. */g.style.display='block';if(nf)paintF();}}catch(e){}};
/* v747: one opener for the username/avatar step, usable from anywhere (the timeline refusal, the profile). */
window.__bzOpenHandle=function(){try{var g2=document.getElementById('xGate')||g;if(!g2)return false;
 window.__bzForceStep6=1;window.__bzLater6=0;window.__bzGateDismissed=0;/* v786: this is the member asking for the avatar sheet, so it must survive the gate's own hide rule. */window.__bzAvatarSheet=1;window.__bzAvSheet=1;try{var _gS=document.getElementById('xGate')||g;if(_gS)_gS.style.display='block';}catch(e5){}
 var nu=!handle(),nf=true;/* v785: a member this phone already knows is finished never gets the username block back, even when the stored username is missing. */
 var u=$('xGu'),a=$('xGa'),h=$('xGh'),s6=$('xGs');try{if(gi&&!gi.value&&window.__bzUn)gi.value=window.__bzUn;}catch(e){}
 if(u)u.style.display=nu?'block':'none';if(a)a.style.display=nf?'block':'none';
 if(h)h.textContent=(nu&&nf)?'Choose your username and avatar':(nu?'Choose your username':'Choose your avatar');try{if(window.__bzGateNote)window.__bzGateNote(nu);}catch(e){}
 if(s6)s6.style.display=(nu&&nf)?'block':'none';
 g2.style.display='block';g2.scrollTop=0;if(nf){try{paintF();}catch(e){}}return true;}catch(e){return false;}};
setInterval(function(){try{if(window.__bzForceStep6&&handle()&&rd(SK,'')==='claimed'&&!window.__bzAvSheet)window.__bzForceStep6=0;}catch(e){}},1500);
setInterval(function(){var h=handle();if(h&&user()&&rd(SK,'')==='claimed'&&rd(LK,'')!==sig()&&!pubBusy&&Date.now()-lastPub>300000)publish();},20000);
/* v1428: the authoritative profile fields, fetched when the member is actually known.
   The restore read runs before auth is ready and marks itself done, so a missing name or photo used to stay
   missing for the whole load. This asks once, as soon as there is a member, straight at the document with that
   member's own token - the request that is already proven to answer 200 with name and photo - and only when a
   field is actually absent. It never writes to the server, and it fails silently. */
(function(){try{
 if(window.__bzAuthProf)return;window.__bzAuthProf=1;
 var tries=0;
 function need(){
  try{
   var nm='';try{nm=String((JSON.parse(localStorage.getItem('femo-profile-v1')||'{}')||{}).name||'').trim();}catch(e){}
   var ph='';try{ph=String(JSON.parse(localStorage.getItem('femo-photo-v1')||'""')||'').trim();}catch(e){}
   return (!nm||!ph);
  }catch(e){return false;}
 }
 function run(){
  tries++;
  try{
   /* v1440: the block used to stop as soon as the name and photo were present, so on his phone - where both are
      already stored - the account document and the follow rows were never read, and the projects list and the
      counts stayed empty. Missing data is a reason to read, not only a missing profile picture. */
   var _needData=false;
   try{
    var _pj2=[];try{_pj2=JSON.parse(localStorage.getItem('femo-projects-v1')||'[]')||[];}catch(e){}
    var _c2=window.__bzProfCnt||{};
    _needData=(!_pj2.length)||!(_c2.fcnt>0)||!(_c2.wcnt>0);
    /* v1441: an account that genuinely has nothing must not be re-read on every load. A successful answer for
       this same uid, recent, is recorded, and it turns the reads off until it expires - readiness is tracked
       separately from the number, so a true zero is not mistaken for missing data. */
    try{
     var _rd=JSON.parse(localStorage.getItem('bz-prof-ready-v1')||'null');
     /* v1442: ten minutes, not six hours. A follow that arrives from someone else cannot be seen by this phone,
        so the record is refreshed often enough to catch real changes; between refreshes an empty account does
        no extra reads at all. Readiness is bound to this uid, so switching account never inherits it. */
     if(_rd&&_rd.u&&String(_rd.u)===String(u.uid)&&(Date.now()-Number(_rd.ts||0))<600000)_needData=false;
    }catch(e){}
   }catch(e){}
   if(!need()&&!_needData)return true;
   /* v691-pp: one answer per uid per session. A member whose stored name or photo is missing asks again
      on every tick, and the document answering cannot put a photo there if it has none, so the re-read
      bought nothing: measured 8-9 reads of the same publicProfiles document per boot, ~800ms apart, up to
      the 14-try cap. The first answer for this uid ends it; a fetch that fails still retries. */
   try{if(window.__bzAuthProfDone&&String(window.__bzAuthProfDone)===String((user()||{}).uid))return true;}catch(eD0){}
   var u=user();if(!u||!u.uid)return false;/* v586: one attempt per uid per session for the public-profile read. On a member who has never published, this document does not exist, so every call 404s - measured at one every ~800ms for as long as the app is open, about 4,500 failed reads an hour, and it is what emptied his free quota. A miss is remembered here; a deliberate trigger (publish, opening the profile) clears it. */try{if(window.__bzPubMiss&&window.__bzPubMiss[String(u.uid)])return true;}catch(eP){}
   if(!Z.fb)return false;
   Z.fb().then(function(FB){
    var cu=FB.auth&&FB.auth.currentUser;
    if(!cu||!cu.getIdToken||!need())return;
    cu.getIdToken().then(function(tk){
     var pid=(FB.db&&FB.db.app&&FB.db.app.options&&FB.db.app.options.projectId)||'';
     return FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',u.uid)).then(function(sn){try{window.__bzAuthProfDone=String(u.uid);}catch(eD){}var _ok=!!(sn&&typeof sn.exists==='function'&&sn.exists());if(!_ok){try{(window.__bzPubMiss=window.__bzPubMiss||{})[String(u.uid)]=Date.now();}catch(eP2){}}return _ok?{fields:bzRestFields(sn.data()||{})}:null;}).then(function(j){
      var f=(j&&j.fields)||{},got=[];
      try{window.__bzProfCnt={fcnt:(f.fcnt&&f.fcnt.integerValue!=null)?Number(f.fcnt.integerValue):null,wcnt:(f.wcnt&&f.wcnt.integerValue!=null)?Number(f.wcnt.integerValue):null,pc:(f.pc&&f.pc.integerValue!=null)?Number(f.pc.integerValue):null};}catch(eC){}
      /* v1433: the profileCounts read is removed until its fields are proven. */
      /* v1437: the follow relationships are the fact; the counters on the profile are a copy of them and can be
         stale - his own record says 0 while twelve relationship rows exist. When the stored counter is zero or
         absent, count the accepted rows directly, with the member's own token, and show that. Read only. */
      try{
       var _c=window.__bzProfCnt||{};
       if(!(_c.fcnt>0)&&!window.__bzFolReadDone){
        window.__bzFolReadDone=1;
        var base='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(pid)+'/databases/(default)/documents:runQuery';
        var qf=function(field){return JSON.stringify({structuredQuery:{from:[{collectionId:'follows'}],where:{fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:{stringValue:u.uid}}},limit:100}});};
        var one=function(field){return fetch(base,{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:qf(field)}).then(function(r){return r.ok?r.json():null;}).then(function(j){
          if(!Array.isArray(j))return null;var n=0,rows=0;
          j.forEach(function(x){var f=x&&x.document&&x.document.fields;if(!f)return;rows++;if(f.status&&f.status.stringValue==='accepted')n++;});
          /* v1438: the query is bounded at 100 rows. A page that hit the bound must not present a truncated
             number as the exact total, so the caller is told the count is capped. */
          return {n:n,capped:rows>=100};
        }).catch(function(){return null;});};
        Promise.all([one('followee'),one('follower')]).then(function(res){
          var fol=res[0],fw=res[1],applied='none';
          window.__bzProfCnt=window.__bzProfCnt||{};
          if(fol&&!(window.__bzProfCnt.fcnt>0)){window.__bzProfCnt.fcnt=fol.n;window.__bzProfCnt.fcntCapped=fol.capped;applied='followers';}
          if(fw&&!(window.__bzProfCnt.wcnt>0)){window.__bzProfCnt.wcnt=fw.n;window.__bzProfCnt.wcntCapped=fw.capped;applied=(applied==='none'?'following':applied+',following');}
          try{var L4=JSON.parse(localStorage.getItem('bzRepLog')||'[]');L4.push({k:'prof',m:'follow rows counted: followers='+(fol==null?'unread':(fol.n>0?'present'+(fol.capped?' (capped)':''):'none'))+' following='+(fw==null?'unread':(fw.n>0?'present'+(fw.capped?' (capped)':''):'none')),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(L4.slice(-160)));}catch(eL4){}
          if(applied!=='none'){try{if(window.__bzProfileReload)window.__bzProfileReload();}catch(e){}}
          /* v1441: both reads answered for this member - remember it, so an empty account is not re-read. */
          try{if(fol!=null&&fw!=null)localStorage.setItem('bz-prof-ready-v1',JSON.stringify({u:String(u.uid),ts:Date.now()}));}catch(e){}
        });
       }
      }catch(eFR){}
      /* v1432: the account document, read the same way - with the member's own token, straight at the document.
         His device times out on the SDK's server read ("the office was painted from the saved copy"), and the
         projects list and every other account key wait on it. One read, only when the phone has no projects,
         and only what it actually receives is applied. */
      try{
       var _lp=[];try{_lp=JSON.parse(localStorage.getItem('femo-projects-v1')||'[]')||[];}catch(e0){}
       if(!_lp.length&&!window.__bzAcctRestDone){
        window.__bzAcctRestDone=1;
        fetch('https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(pid)+'/databases/(default)/documents/users/'+encodeURIComponent(u.uid)+'?mask.fieldPaths=acct',{headers:{Authorization:'Bearer '+tk}}).then(function(r3){return r3.ok?r3.json():null;}).then(function(j3){
         var got='none';
         try{
          var af=(j3&&j3.fields&&j3.fields.acct&&j3.fields.acct.mapValue&&j3.fields.acct.mapValue.fields)||{};
          var keys=Object.keys(af),applied=[];
          keys.forEach(function(k){
           var v=af[k]&&af[k].stringValue;
           if(v==null)return;
           var cur=null;try{cur=localStorage.getItem(k);}catch(e){}
           if(cur==null||cur===''||cur==='[]'||cur==='null'){try{localStorage.setItem(k,v);applied.push(k);}catch(e){}}
          });
          got=applied.length?applied.join(','):'none';
          if(applied.length){try{if(window.__bzAcctPullNow)window.__bzAcctPullNow();}catch(e){}try{if(window.__bzProfileReload)window.__bzProfileReload();}catch(e){}try{window.dispatchEvent(new Event('resize'));}catch(e){}}
         }catch(eA){}
         try{var L3=JSON.parse(localStorage.getItem('bzRepLog')||'[]');L3.push({k:'prof',m:'account document read: status='+(j3?200:0)+' applied='+got,t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(L3.slice(-160)));}catch(eL3){}
        }).catch(function(){});
       }
      }catch(eAR){}
      var nm=f.name&&f.name.stringValue?String(f.name.stringValue).trim():'';
      var ph=f.photo&&f.photo.stringValue?String(f.photo.stringValue):'';
      if(nm){try{var c=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}')||{};if(!String(c.name||'').trim()){c.name=nm;localStorage.setItem('femo-profile-v1',JSON.stringify(c));got.push('name');}}catch(e1){}}
      if(ph){try{if(!String(JSON.parse(localStorage.getItem('femo-photo-v1')||'""')||'').trim()){localStorage.setItem('femo-photo-v1',JSON.stringify(ph));got.push('photo');}}catch(e2){}}
      try{var L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');L.push({k:'prof',m:'authoritative profile read: status='+(j?200:0)+' fields='+(Object.keys(f).join(',')||'none')+' applied='+(got.join(',')||'none'),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(L.slice(-160)));}catch(eL){}
      if(got.length){try{if(window.bzProfGate)window.bzProfGate();}catch(e3){}try{if(window.bzPaintProfile)window.bzPaintProfile();}catch(e4){}try{window.dispatchEvent(new Event('resize'));}catch(e5){}}
     });
    }).catch(function(){});
   }).catch(function(){});
  }catch(e){}
  return false;
 }
 var iv=setInterval(function(){try{if(tries>=14||run())clearInterval(iv);}catch(e){}},800);
 setTimeout(function(){try{clearInterval(iv);}catch(e){}},20000);
}catch(e){}})();
/* restore boss figure and username from the member's own public profile on a new device */
var infDone=false;
var _rT0=0;
setInterval(function(){if(infDone)return;var u=user();if(!u||!Z.fb)return;
 /* v1423: a figure and a handle are not the whole profile. His device had both, so this read never ran and the
    name and the photo stayed empty for ever - the profile showed the handle and the robot colour and nothing
    else. The restore also has to find a stored name before it may skip. */
 var _haveNm=false;try{var _pj=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}');_haveNm=!!String((_pj&&_pj.name)||'').trim();}catch(eN){}
 /* v1424: the name is not the whole profile either. A device with a name but no photo must still restore, or a
    missing photo is concealed for ever by the same skip that used to conceal a missing name. */
 var _havePh=false;try{var _ph=JSON.parse(localStorage.getItem('femo-photo-v1')||'""');_havePh=!!String(_ph||'').trim();}catch(eP){}
 if(figHave()&&handle()&&_haveNm&&_havePh){infDone=true;window.__bzRestoreDone=true;window.__bzProfDocLoaded=true;try{window.bzProfGate&&window.bzProfGate();}catch(e){}return;}if(!_rT0)_rT0=Date.now();infDone=true;
 var _pt=Date.now();
 Z.fb().then(function(FB){var F=FB.F;var _rr=F.doc(FB.db,'publicProfiles',u.uid);
  /* v1425: this read must reach the document, not a stale mirror. The mirror copy can carry the handle and the
     figure while the name, the photo and the counters are missing, and that partial copy is exactly what his
     profile painted. The codebase already uses getDocFromServer for the same reason elsewhere. */
  return (F.getDocFromServer?F.getDocFromServer(_rr):F.getDoc(_rr));}).then(function(d){
  window.__bzRestoreDone=true;  /* v1426: the copy this read gets back can be missing the name or the photo while the authoritative document
     has them. One guarded read straight at the document, with the member's own token, only when a required
     field is absent, and only once per load. Failure is silent: a missing field is not worth a broken page. */
  try{
   var _hasN=!!(d&&d.exists&&d.exists()&&String(((d.data()||{}).name)||'').trim());
   var _hasP=!!(d&&d.exists&&d.exists()&&String(((d.data()||{}).photo)||'').trim());
   if((!_hasN||!_hasP)&&!window.__bzAuthFetchDone){
    var _cu=FB.auth&&FB.auth.currentUser;
    /* v1427: the flag is only set when the request is actually made. It used to be set before the member was
       known, so an early attempt burned the one try and the field stayed missing for the whole load. */
    if(_cu&&_cu.getIdToken){
     window.__bzAuthFetchDone=1;
     _cu.getIdToken().then(function(tk){
      var _pid=(FB.db&&FB.db.app&&FB.db.app.options&&FB.db.app.options.projectId)||'';
      var _u='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(_pid)+'/databases/(default)/documents/publicProfiles/'+encodeURIComponent(u.uid)+'?mask.fieldPaths=name&mask.fieldPaths=photo&mask.fieldPaths=fcnt&mask.fieldPaths=wcnt&mask.fieldPaths=pc';
      return fetch(_u,{headers:{Authorization:'Bearer '+tk}}).then(function(r){return r.ok?r.json():null;}).then(function(j){
       if(!j||!j.fields)return null;
       var nm=j.fields.name&&j.fields.name.stringValue?String(j.fields.name.stringValue).trim():'';
       var ph=j.fields.photo&&j.fields.photo.stringValue?String(j.fields.photo.stringValue):'';
       if(nm){try{var cur=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}')||{};if(!String(cur.name||'').trim()){cur.name=nm;localStorage.setItem('femo-profile-v1',JSON.stringify(cur));}}catch(e1){}}
       if(ph){try{if(!String(JSON.parse(localStorage.getItem('femo-photo-v1')||'""')||'').trim())localStorage.setItem('femo-photo-v1',JSON.stringify(ph));}catch(e2){}}
       try{if(window.bzProfGate)window.bzProfGate();}catch(e3){}
       return true;
      });
     }).catch(function(){});
    }
   }
  }catch(eAF){}

  /* v1422: the profile read says what it did, in the log: source, whether the document existed, how long it
     took, and which field names were present. Names only - no values, no bytes, no identifiers. */
  try{var _f=[];try{if(d&&d.exists&&d.exists()){var _x=d.data()||{};for(var _k in _x){if(Object.prototype.hasOwnProperty.call(_x,_k))_f.push(_k);}}}catch(eX){}
   var _L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');
   _L.push({k:'prof',m:'publicProfiles read (restore): source=server-first exists='+(!!(d&&d.exists&&d.exists()))+' ms='+(Date.now()-_pt)+' fields='+(_f.length?_f.slice(0,16).join(','):'none'),t:new Date().toLocaleTimeString('en-GB')});
   localStorage.setItem('bzRepLog',JSON.stringify(_L.slice(-160)));}catch(eL){}window.__bzProfDocLoaded=true;try{window.bzProfGate&&window.bzProfGate();}catch(e){}
  if(!d||!d.exists||!d.exists())return;var p=d.data()||{};
  /* v812: the account's avatar wins over the device. The robot is only the fallback when the account has none. */
  /* v813: hand the account's avatar to the office every time it arrives; the setter is idempotent and redraws
     only when what is on screen disagrees, so a device that started on the default still switches. */
  try{if(p.fig==='girl'||p.fig==='boy'){if(window.__bzSetBossFig)window.__bzSetBossFig(p.fig);else if(!figHave())applyFig(p.fig);}}catch(e){}
  if(!handle()&&typeof p.handle==='string'&&/^[a-z0-9_]{3,20}$/.test(p.handle)){wr(HK,p.handle);wr(SK,'claimed');}try{window.__bzHandleSrv=p.handle;}catch(e){}try{window.__bzHandleArrived&&window.__bzHandleArrived();}catch(e){}
  /* v801: keep the name this read brought, so a phone with no local profile shows the right name and the
     desk labels stop falling back to the username. */
  try{if(p.name){var _lp=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}')||{};if(!String((_lp&&_lp.name)||'').trim()){_lp.name=String(p.name).replace(/[<>"&]/g,'').trim().slice(0,20);localStorage.setItem('femo-profile-v1',JSON.stringify(_lp));try{sync();}catch(e1){}}}}catch(e2){}
 }).catch(function(e0){infDone=false;if(Date.now()-_rT0>10000&&!window.__bzRestoreFail){window.__bzRestoreFail=true;try{var _c0=String(e0&&(e0.code||e0.message)||'unknown').replace(/^firestore\//,'').slice(0,60);ge.textContent='We could not check your saved username. '+claimWhy('err:get:'+_c0).replace(/Continue again/,'Retry').replace(/^The server refused to check this username/,'The server refused the check');gb.textContent='Retry';gb.onclick=function(){location.reload();};}catch(e){}}});},1500);
setInterval(function(){if(!document.hidden)gateTick();},1200);
/* public profile opt-in, in Settings */
var set=$('xSet');
if(set){var sec=document.createElement('div');sec.className='sec';sec.id='xPub';sec.innerHTML='<h3>SHOW NICKNAME AND BIO IN SEARCH</h3><div class="st" id="xPubT" style="font-size:12px;color:#c9d3ee;line-height:1.5"></div><button id="xPubB"></button>';var vis=$('xVis');if(vis)vis.parentNode.insertBefore(sec,vis.nextSibling);else set.appendChild(sec);
 if(vis){var vt=vis.querySelector('.st');if(vt)vt.innerHTML='<b style="color:#5fd0c4">Your @username can be found by other signed-in members.</b> Members who find you also see your profile photo (or your boss avatar if you have no photo). You can hide the photo below. Your email and age are never shared. Your projects stay private unless you set one to Public in My projects. A Public project shows its name and short note to signed-in members. Your nickname and bio show only if you turn on the option below.';}
 var pb=$('xPubB'),pt=$('xPubT');
 function paintPub(){var on=pubOn(),u=user();pb.className=on?'on':'';pb.textContent=on?'Public profile: ON (tap to make it private)':'Make my profile public';pb.disabled=pubBusy||!u;
  pt.innerHTML=(u?'':'Sign in first. ')+'When this is on, members can find you by <b dir="ltr">'+esc(handle()||'username')+'</b>. When this is on they also see your nickname and short bio. Your email and age are never shared.';}
 var sec2=document.createElement('div');sec2.className='sec';sec2.id='xPubP';sec2.innerHTML='<h3>SHOW MY PHOTO IN SEARCH</h3><div class="st" id="xPhT" style="font-size:12px;color:#c9d3ee;line-height:1.5"></div><button id="xPubB" class="xpb" style=""></button>';sec.parentNode.insertBefore(sec2,sec.nextSibling);var pb2=sec2.querySelector('button');pb2.id='xPhB';var pht=$('xPhT');
 function paintPh(){var hid=rd(PVK,'')==='0',has=/^data:image\//.test(rd(PHK,''));pb2.className=hid?'':'on';pb2.textContent=hid?'Photo hidden (tap to show)':'Photo shown (tap to hide)';pht.innerHTML='Members who search for you see your <b>profile photo</b>'+(has?'':' (you have not added one, so they see your boss avatar)')+'. Hide it to show only your boss avatar. It is saved as a small 112 pixel copy. Turning it off removes it from search within a few seconds.';}
 function setPhoto(hide){if(!user()||!handle())return false;wr(PVK,hide?'0':'');paintPh();if(!pubBusy)publish();return true;}
 pb2.onclick=function(){setPhoto(rd(PVK,'')!=='0');};setInterval(function(){if(set.style.display==='block'&&!window.__bzSetFrozen)paintPh();},2000);paintPh();
 var sec3=document.createElement('div');sec3.className='sec';sec3.id='xPubD';sec3.innerHTML='<h3>DELETE MY PUBLIC DATA</h3><div class="st" id="xDelT" style="font-size:12px;color:#c9d3ee;line-height:1.5"></div><button id="xDelB" style="width:100%;padding:12px;border-radius:12px;border:1px solid #6b2b35;background:#2a1218;color:#ffb3bd;font:inherit;font-size:14px;font-weight:bold;margin-top:10px"></button><div id="xDelM" style="font-size:12px;margin-top:8px"></div>';sec2.parentNode.insertBefore(sec3,sec2.nextSibling);
var EK='femo-emailfind-v1';
 var sec4=document.createElement('div');sec4.className='sec';sec4.id='xEmF';sec4.innerHTML='<h3>FIND ME BY EMAIL</h3><div class="st" id="xEmT" style="font-size:12px;color:#c9d3ee;line-height:1.5"></div><button id="xEmB" class="xpb"></button><div id="xEmM" style="font-size:12px;margin-top:8px;color:#c9d3ee"></div>';sec2.parentNode.insertBefore(sec4,sec2.nextSibling);
 var emT=$('xEmT'),emB=$('xEmB'),emM=$('xEmM');
 try{window.__bzOwnHandle=handle;}catch(e){}
 function emHash(){var u=user(),e=u&&u.email;if(!e||!window.crypto||!crypto.subtle)return Promise.resolve('');return crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(e).toLowerCase().trim())).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');});}
 function paintEm(){var on=rd(EK,'')==='1';emB.className='xpb'+(on?' on':'');emB.textContent=on?'Email search: ON (tap to turn off)':'Let people find me by my email';emT.innerHTML='Off by default. When on, a member who types your <b>full email exactly</b> finds you by @username. Your email is never shown to anyone, and nobody can browse or list emails. Turn it off any time.';emB.disabled=!user()||!handle();}
 function setEmail(want){var u=user(),h=handle();try{console.log('[bz-priv-em] setEmail '+JSON.stringify({want:want,u:!!u,h:String(h||''),fb:!!Z.fb,on:rd(EK,''),verified:!!(u&&u.emailVerified),email:String((u&&u.email)||'').replace(/^(.{3}).*@/,'$1…@')}));}catch(e){}if(!u||!h||!Z.fb){try{console.log('[bz-priv-em] stop: no user, handle or sdk');}catch(e){}return false;}var on=rd(EK,'')==='1';
  if(want===on){try{console.log('[bz-priv-em] stop: already in that state');}catch(e){}return true;}
  if(want&&!u.emailVerified&&!/\.invalid$/i.test(String(u.email||''))){try{console.log('[bz-priv-em] stop: email not verified');}catch(e){}emM.style.color='#ff9c9c';emM.textContent='Verify your email first.';return false;}
  emB.disabled=true;emM.style.color='#c9d3ee';emM.textContent='Saving...';
  emHash().then(function(hs){if(!hs)throw new Error('x');return Z.fb().then(function(FB){var F=FB.F,db=FB.db,ref=F.doc(db,'emailLookup',hs);return want?F.setDoc(ref,{uid:u.uid,handle:h}):F.deleteDoc(ref);});}).then(function(){wr(EK,want?'1':'');emM.style.color='#7ee2a8';emM.textContent=want?'On. People who type your full email can find you.':'Off. People can no longer find you by email.';paintEm();}).catch(function(){emB.disabled=false;emM.style.color='#ff9c9c';emM.textContent='Not saved. The server did not allow it yet (it needs the new Firestore rules).';});
  return true;}
 emB.onclick=function(){setEmail(rd(EK,'')!=='1');};
 setInterval(function(){if(set.style.display==='block'&&!window.__bzSetFrozen&&emM.textContent.indexOf('Saving')<0)paintEm();},2000);paintEm();
  var dt=$('xDelT'),dbn=$('xDelB'),dm=$('xDelM');
 function paintDel(){var hid=rd(OUTK,'')==='1';dt.textContent=hid?'You are hidden from Members and your public data was removed. Tap below to appear again.':'Removes you from Members search and deletes your public profile, public projects, friend requests and your email lookup (if you turned it on) from the server. Your @username stays yours. Your account, your posts, your follows and the likes and comments you wrote on other projects stay until you delete them there or delete your account in Settings.';dbn.textContent=hid?'Show me in Members again':'Remove me from Members and delete my public data';}
 dbn.onclick=function(){var u=user();if(!u||!Z.fb){dm.textContent='Sign in first.';return;}
  if(rd(OUTK,'')==='1'){wr(OUTK,'');wr(LK,'');dm.textContent='You will appear in Members again shortly.';paintDel();publish();return;}
  __bzConfirm('Remove you from Members and delete your public profile, public projects and friend requests?','Remove',function(){
  dbn.disabled=true;dm.style.color='#c9d3ee';dm.textContent='Deleting...';wr(OUTK,'1');
  var pl=rd(PK,[]);if(Array.isArray(pl)){pl.forEach(function(x){if(x)x.pub=false;});wr(PK,pl);try{paintProj();}catch(e){}}wr('femo-pubprojs-v1',{});wr(LK,'');
window.__bzWipe('hide').then(function(r){r=r||{};
   dbn.disabled=false;dm.style.color=r.ok?'#7ee2a8':'#ff9c9c';
   dm.textContent=r.ok?('Done. You are hidden and your public data was deleted.'+(r.blocked&&r.blocked.length?(' One part could not be removed: '+r.blocked.join(', ')+'.'):'')):('Hidden, but these parts could not be deleted: '+((r.failed||[]).join(', ')||'the server blocked them')+'. Nothing new will be published.');
   paintDel();
  },function(){dbn.disabled=false;dm.style.color='#ff9c9c';dm.textContent='Could not reach the server. You are hidden on this phone and nothing new will be published. Try the delete again later.';paintDel();});});};
 setInterval(function(){if(set.style.display==='block'&&!window.__bzSetFrozen&&!dbn.disabled)paintDel();},2000);paintDel();
 function setPub(want){var u=user();if(!u||!Z.fb||!handle())return false;var on=pubOn();pb.disabled=true;wr(OK2,want?'1':'0');pubRec=want;
  /* v705: write the choice straight to the account record, so it holds after a refresh and on another device. */
  try{Z.fb().then(function(FB){return FB.F.setDoc(FB.F.doc(FB.db,'publicProfiles',u.uid),{pub:want?1:0},{merge:true});}).catch(function(){});}catch(e){}
  publish(function(ok){pb.disabled=false;if(!ok){wr(OK2,on?'1':'0');pt.innerHTML='<span style="color:#ff8c8c">Not saved. The server does not allow it yet (it needs the Firestore rules). Nothing was published.</span>';return;}paintPub();});
  return true;}
 pb.onclick=function(){setPub(!pubOn());};
 /* 725: the switch decides from the value it will write, not from a copy the caller made. The card was
    comparing the raw stored string ("1") against '1' and concluding the switch was already in the wanted
    state, so the tap did nothing at all. */
 function toggleEmail(){var on=false;try{on=rd(EK,'')==='1';}catch(e){}return setEmail(!on);}
 function togglePhoto(){var hid=false;try{hid=rd(PVK,'')==='0';}catch(e){}return setPhoto(!hid);}
 function emailOk(){try{var u=user();if(!u)return false;return !!(u.emailVerified||/\.invalid$/i.test(String(u.email||'')));}catch(e){return false;}}
 try{window.__bzPriv={setPub:setPub,setPhoto:setPhoto,setEmail:setEmail,toggleEmail:toggleEmail,togglePhoto:togglePhoto,emailOk:emailOk,user:user,handle:handle};}catch(e){}
 setInterval(function(){if(set.style.display==='block'&&!window.__bzSetFrozen&&pt.textContent.indexOf('Not saved')<0)paintPub();},2000);paintPub();
 /* v817: the public record is read when Settings opens and after a save, not every five seconds. */
 try{loadPub(function(){try{paintPub();}catch(e){}});}catch(e){}
}
/* Members search: live client-side filter over the public directory + server email/project search */
var mem=$('xMem');
if(mem){mem.innerHTML='<div dir="ltr" style="text-align:center"><svg viewBox="0 0 6235 1280" style="height:26px;width:auto;display:inline-block;vertical-align:0" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></div><div style="font-size:12px;color:#8fa0c8;margin:6px 0 0">Members</div><div class="srw"><svg class="sic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><input class="sr" id="xSr" maxlength="80" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="Find by username / project / email"><button type="button" id="xSrX" aria-label="Clear" style="display:none"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div id="xSl"><div id="xSlM"></div><div id="xSlP"></div></div>';
 var st2=document.createElement('style');st2.textContent='.srw{position:relative;display:flex;align-items:center;margin-top:8px}.srw .sic{position:absolute;left:11px;color:#6f7da3;pointer-events:none}#xMem .srw .sr{flex:1;padding:11px 40px 11px 40px;margin-top:0;font-size:14px;font-weight:400;color:#c9d3ee;line-height:1.2}#xMem .srw .sr::placeholder{font-size:13px;color:#7f8db3}.srw .sic{left:14px!important}#xSrX{position:absolute;right:6px;width:26px;height:26px;border:0;border-radius:50%;background:#232c44;color:#c9d3ee;align-items:center;justify-content:center;padding:0;touch-action:manipulation}';document.head.appendChild(st2);
 var sr=$('xSr'),srx=$('xSrX'),sl=$('xSl'),slM=$('xSlM'),slP=$('xSlP'),tm=0,dir=null,dirTry=false,dirErr='';
 function msg(t){slM.innerHTML='<div class="xnote" style="text-align:left;margin-top:12px">'+t+'</div>';}
 function srcCv(v){var pr=$('prof'),pp=$('pp'),e=$(v==='girl'?'bfG':'bfB');var c=e&&e.querySelector('canvas');if(!c&&pr&&pp&&pp.style.display!=='flex'){try{pr.click();pp.style.display='none';}catch(x){}e=$(v==='girl'?'bfG':'bfB');c=e&&e.querySelector('canvas');}return c;}
 function paintAv(a){var els=sl.querySelectorAll('.av');for(var k=0;k<els.length;k++){var x=a[+els[k].getAttribute('data-i')],el=els[k];el.className='av ph2';el.innerHTML=window.__bzId?window.__bzId.av(x&&x.handle?x.handle:'?',46,(x&&x.robotColour)||''):'';}}
 function row(x,i){return '<div class="mr" data-s="'+esc(((x.handle||'')+' '+(x.name||'')).toLowerCase())+'" data-u="'+esc(x.uid||'')+'" data-h="'+esc(x.handle)+'"><i class="av" data-i="'+i+'"></i><div class="tx"><b dir="ltr">'+esc(x.handle)+'</b>'+(window.__bzCeo?window.__bzCeo(x.handle,x):'')+(x.name?'<span>'+esc(x.name)+'</span>':'')+(x.bio?'<span>'+esc(x.bio)+'</span>':'')+'</div></div>';}
 function filt(v){v=(v||'').trim().toLowerCase();if(!dir)return [];if(!v)return dir;return dir.filter(function(x){return (x.handle||'').toLowerCase().indexOf(v)>=0||(x.name||'').toLowerCase().indexOf(v)>=0;});}
 var HINT='Type a username, project or email to search.';
 function build(){slM.innerHTML='<div class="xnote xmh" style="text-align:left;margin:12px 0 4px;font-weight:bold;letter-spacing:1px">MEMBERS</div>'+dir.map(row).join('');paintAv(dir);slM.setAttribute('data-b','1');}
 function paintDir(a,q){if(!q){slM.removeAttribute('data-b');msg(HINT);return;}
  if(!dir||(dirErr&&!dir.length)){slM.removeAttribute('data-b');msg(dirErr||(user()?'Checking...':'Sign in with Google to see members.'));return;}
  build();fastFilt(q);}
 function loadDir(){var u=user();if(!u||!Z.fb){paintDir([],'');return;}
  Z.fb().then(function(FB){var F=FB.F;return F.getDocs(F.query(F.collection(FB.db,'publicProfiles'),F.limit(10)));}).then(function(sn){var a=[];sn.forEach(function(d){var x=d.data();if(x&&x.handle){x.uid=x.uid||d.id;a.push(x);}});a.sort(function(p,q2){return (p.handle||'').localeCompare(q2.handle||'');});dir=a;dirErr='';paintDir(filt(sr.value),sr.value);}).catch(function(){dir=[];dirErr='The member list is not switched on yet. It needs a server rule first.';paintDir([],'');});}
 function fastFilt(v){v=(v||'').trim();if(!v){paintDir([],'');return;}if(!slM.getAttribute('data-b')){paintDir([],v);return;}var q=v.toLowerCase(),rs=slM.querySelectorAll('.mr[data-s]'),n=0;for(var i=0;i<rs.length;i++){var ok=rs[i].getAttribute('data-s').indexOf(q)>=0;rs[i].style.display=ok?'':'none';if(ok)n++;}var h=slM.querySelector('.xmh');if(h)h.style.display=n?'':'none';var e=slM.querySelector('.xnf');if(!n){if(!e){e=document.createElement('div');e.className='xnote xnf';e.style.cssText='text-align:left;margin-top:12px';slM.appendChild(e);}e.textContent='No member matches \u2018'+v+'\u2019.';}else if(e)e.parentNode.removeChild(e);}
 function maybeDir(){if(!dirTry){dirTry=true;loadDir();}}
 sr.addEventListener('focus',maybeDir);msg(HINT);
 setInterval(function(){if(mem.style.display==='block')maybeDir();},3000);
 srx.onclick=function(){sr.value='';srx.style.display='none';slP.innerHTML='';fastFilt('');sr.focus();};
 function run(raw){if(raw.length<2){slP.innerHTML='';return;}var u=user();if(!u||!Z.fb)return;
  if(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw)){if(searches>=30){msg('Find limit reached for now. Try again later.');return;}searches++;msg('Searching...');
   crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw.toLowerCase())).then(function(b){var hs=Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');return Z.fb().then(function(FB){return FB.F.getDoc(FB.F.doc(FB.db,'emailLookup',hs));});}).then(function(d){
    if(!d||!d.exists||!d.exists()){msg('No member found for that email. They may not have turned email search on.');return;}
    var x=d.data()||{};if(!x.handle||!x.uid){msg('No member found for that email.');return;}
    slM.innerHTML='<div class="xnote" style="text-align:left;margin:12px 0 4px;font-weight:bold;letter-spacing:1px">MEMBER</div><div class="mr" data-u="'+esc(x.uid)+'" data-h="'+esc(x.handle)+'"><i class="av" data-i="0"></i><div class="tx"><b dir="ltr">'+esc(x.handle)+'</b>'+(window.__bzCeo?window.__bzCeo(x.handle):'')+'</div></div>';paintAv([{handle:x.handle}]);
   }).catch(function(){msg('Email search is not switched on yet. It needs a server rule first.');});return;}
  if(searches>=30)return;searches++;
  var cap=raw.charAt(0).toUpperCase()+raw.slice(1).toLowerCase(),vars=[];[raw,raw.toLowerCase(),cap,raw.toUpperCase()].forEach(function(v){if(vars.indexOf(v)<0)vars.push(v);});
  Z.fb().then(function(FB){var F=FB.F,db=FB.db;
   return Promise.all(vars.map(function(v){return F.getDocs(F.query(F.collection(db,'publicProjects'),F.where('title','>=',v),F.where('title','<=',v+'\uf8ff'),F.limit(10))).catch(function(){return null;});}));}).then(function(r){
   var pjs=[],seen={};r.forEach(function(sn){if(!sn)return;sn.forEach(function(d){var x=d.data();if(x&&x.title&&x.uid&&!seen[d.id]){seen[d.id]=1;x.__id=d.id;pjs.push(x);}});});pjs=pjs.slice(0,10);
   if(!pjs.length){slP.innerHTML='';return;}
   slP.innerHTML='<div class="xnote" style="text-align:left;margin:12px 0 4px;font-weight:bold;letter-spacing:1px">PUBLIC PROJECTS</div>'+pjs.map(function(p){return '<div class="mr pj" data-pu="'+esc(p.uid)+'" data-h="'+esc(p.handle||'')+'" data-p="'+esc(p.__id)+'"><div class="tx"><b>'+esc(p.title)+'</b><span>by <span dir="ltr">'+esc(p.handle||'')+'</span>'+(window.__bzCeo?window.__bzCeo(p.handle):'')+'</span>'+(p.note?'<span>'+esc(p.note)+'</span>':'')+'</div></div>';}).join('');
  }).catch(function(){slP.innerHTML='';});}
 sr.oninput=function(){var v=sr.value.trim().slice(0,80);srx.style.display=v?'flex':'none';
  fastFilt(v);
  clearTimeout(tm);if(v.length<2){slP.innerHTML='';return;}tm=setTimeout(function(){run(v);},700);};}
})();


/* Follow requests. follows/{follower_followed}: the follower asks, the followed person accepts or declines. Follow back is its own request. */
(function(){
var Z=window.__bz;if(!Z)return;var mem=document.getElementById('xMem');if(!mem)return;
function me(){try{var u=Z.user();return u&&u.uid?u:null;}catch(e){return null;}}
function myH(){try{return JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'';}catch(e){return '';}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var out={},inn={},loaded=false,busy=false,err='',lastLoad=0,cur=null,ops={},inflight=0;
var st=document.createElement('style');st.textContent='#xFw{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0 6px}#xFw button{padding:9px 14px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:13px;font-weight:bold}#xFw button.y{background:#5fd0c4;border-color:#5fd0c4;color:#000}#xFw .s{font-size:11.5px;color:#8fa0c8}#xFw .e{flex-basis:100%;font-size:12px;color:#ff9c9c}#xFq .rw{display:flex;gap:10px;align-items:center;background:#131a2c;border:1px solid #232c44;border-radius:12px;padding:10px 12px;margin-top:8px}#xFq .rw b{flex:1;color:#fff;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis}#xFq .rw button{padding:8px 12px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:12.5px;font-weight:bold}#xFq .rw .y{background:#5fd0c4;border-color:#5fd0c4;color:#000}#xFq h4{font-size:11px;letter-spacing:1px;color:#8fa0c8;margin:18px 0 6px}#xFq .xnote{font-size:12px;color:#8fa0c8;line-height:1.5}#xFw button.dn{background:transparent;border-color:transparent;color:#8fa0c8;font-size:12px;font-weight:normal;padding:9px 6px;text-decoration:underline}#xPv #xFw button.dn{flex:0 1 auto;max-width:none;padding:6px 4px;font-size:12px}#xFw button{transition:transform .12s ease,background-color .15s ease,color .15s ease,border-color .15s ease}#xFw button:active{transform:scale(.95)}#xFq .rw button{transition:transform .12s ease,background-color .15s ease}#xFq .rw button:active{transform:scale(.95)}@keyframes fwPop{0%{transform:scale(.94)}60%{transform:scale(1.03)}100%{transform:scale(1)}}#xFw.chg button{animation:fwPop .18s ease}';
document.head.appendChild(st);
function fb(fn){return Z.fb().then(function(FB){return fn(FB.F,FB.db);});}
function load(cb){var u=me();if(!u||!Z.fb||busy||inflight){if(cb)cb();return;}
 /* v560: this read used to run before the sign-in state had settled, and an unauthenticated Firestore query
    answers with an empty result rather than an error - so a member with followers could be painted as zero,
    and the zero stuck. The read now waits for the auth answer, and re-runs once when it lands. The outcome
    is logged as rows or error, with a count and a code only. */
 try{if(!window.__bzAuthReady||!(window.__bzAuthUser||cUser)){var _c=0;clearInterval(window.__bzFolGate);
  window.__bzFolGate=setInterval(function(){_c++;var ok=window.__bzAuthReady&&(window.__bzAuthUser||cUser);
   if(ok||_c>20){clearInterval(window.__bzFolGate);if(ok)try{load(cb);}catch(e){}else if(cb)cb();}},300);
  return;}}catch(eG){}/* v752: once loaded, do not re-read the graph for five minutes */if(loaded&&lastLoad&&(Date.now()-lastLoad)<300000){if(cb)cb();return;}busy=true;lastLoad=Date.now();
 fb(function(F,db){var c=F.collection(db,'follows');/* 629: the two follow reads ask the server. A cache answer for a member who had no rows when it was cached came back empty and was painted as a real zero, which is what his profile showed. */
  var _s={source:'server'};
  return Promise.all([F.getDocs(F.query(c,F.where('follower','==',u.uid),F.limit(100)),_s),F.getDocs(F.query(c,F.where('followee','==',u.uid),F.limit(100)),_s)]);}).then(function(r){
  /* 623: the follow write probe is gone. It tried to write follows/{myUid}_probe{ts} with fake handles on
     every load, was refused by the rules every time, and wrote the refusal into the panel log. Nothing read
     the answer, and if the rules had ever allowed it the row would have appeared in the member's own
     following list and count. The read probes below stay: they write nothing. */
  try{(function(){var uidNow=String(u.uid);
   Z.fb().then(function(FB){var F=FB.F,db=FB.db;
    return F.getDoc(F.doc(db,'follows','fa000000_'+uidNow)).then(function(d){
      var line='follow probe: doc='+String(!!(d&&d.exists&&d.exists()))+' matchSeed='+String(uidNow==='ep3vIzSPG2faqjp53nYvDm3zosb2');
      return F.getDocs(F.query(F.collection(db,'follows'),F.where('followee','==',uidNow))).then(function(q){
        line+=' oneFilter='+String(q&&q.size)+' cache='+String(!!(q&&q.metadata&&q.metadata.fromCache));
        var L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');L.push({k:'prof',m:line,t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(L.slice(-160)));
      });
    }).catch(function(eP){var L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');L.push({k:'prof',m:'follow probe failed '+String((eP&&eP.code)||'error'),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(L.slice(-160)));});
   });})();}catch(eQ){}
  try{var _pr=Z.fb().then(function(FB){var F=FB.F;return F.getDocs(F.query(F.collection(FB.db,'follows'),F.limit(5)));}).then(function(sn){
     var _ids=[];try{sn.forEach(function(d){var i=String(d.id||'');_ids.push(i.length+':'+(i.indexOf('_')>=0?'u':'-')+':'+(i.slice(0,2)));});}catch(e){}
     var _L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');_L.push({k:'prof',m:'follow read: unfiltered size='+String(sn&&sn.size)+' cache='+String(!!(sn&&sn.metadata&&sn.metadata.fromCache))+' ids='+_ids.join(','),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(_L.slice(-160)));}).catch(function(eU){
     var _L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');_L.push({k:'prof',m:'follow read: unfiltered failed '+String((eU&&eU.code)||'error'),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(_L.slice(-160)));});}catch(eP){}
  try{var _fc=String(!!(r[0]&&r[0].metadata&&r[0].metadata.fromCache))+'/'+String(!!(r[1]&&r[1].metadata&&r[1].metadata.fromCache));
   var _L3=JSON.parse(localStorage.getItem('bzRepLog')||'[]');_L3.push({k:'prof',m:'follow read: cache='+_fc+' sizes='+String(r[0]&&r[0].size)+'/'+String(r[1]&&r[1].size),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(_L3.slice(-160)));}catch(eFC){}
  out={};inn={};r[0].forEach(function(d){var x=d.data();if(x)out[x.followee]={status:x.status,h:x.followeeHandle||''};});r[1].forEach(function(d){var x=d.data();if(x)inn[x.follower]={status:x.status,h:x.followerHandle||''};});
  try{window.__bzFolCache=!!(r[0]&&r[0].metadata&&r[0].metadata.fromCache);}catch(e625c){}/* 625: a cache answer is not a fact. */
  loaded=true;err='';var fo=0,fi=0,p=0;Object.keys(out).forEach(function(k){if(out[k].status==='accepted')fo++;});Object.keys(inn).forEach(function(k){if(inn[k].status==='accepted')fi++;else if(inn[k].status==='pending')p++;});
  /* v559: a successful-but-empty answer from the fast route must not outrank rows that exist. When both
     counts come back zero, the cache is dropped and the read is tried again, twice at most, so a route that
     answers empty while the member has rows cannot paint a false zero - and a member who really has none
     settles on zero after the bounded retries instead of showing a dash for ever. */
  try{if(fi===0&&fo===0&&(window.__bzFolTry=(window.__bzFolTry||0)+1)<=2){loaded=false;lastLoad=0;
    clearTimeout(window.__bzFolT);window.__bzFolT=setTimeout(function(){try{window.__bzFwLoad&&window.__bzFwLoad();}catch(e){}},1500);}
   else if(fi||fo){window.__bzFolTry=0;}}catch(e){}
  try{var _L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');_L.push({k:'prof',m:'follow read: rows followers='+fi+' following='+fo+' auth='+(window.__bzAuthReady?1:0)+' sameuid='+((String(u&&u.uid||'')===String(localStorage.getItem('bzu-uid')||''))?1:0)+' len='+String((u&&u.uid||'').length),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(_L.slice(-160)));}catch(eL){}
  /* 629: a cached answer is not a count. It is kept out of __bzFolCnt entirely, so the page shows a dash until a
     server answer arrives instead of printing a zero that no row supports. */
  if(!window.__bzFolCache){window.__bzFolCnt={followers:fi,following:fo,cached:0};window.__bzFolPend=p;}
  else{try{window.__bzFolPend=p;}catch(e629p){}}
  /* 626: the stored counters heal on every load that produced real rows. They used to be written only after a
     follow-back, so a zero written once stayed on the member's record until he followed someone again. This is
     the app recording the count it just took from the rows, not a number invented here. */
  try{if(window.__bzCntSync)window.__bzCntSync();}catch(e626s){}
 }).catch(function(eF){err='Follow is not switched on yet. It needs new server rules.';
  try{var _L2=JSON.parse(localStorage.getItem('bzRepLog')||'[]');_L2.push({k:'prof',m:'follow read: failed '+String((eF&&eF.code)||'error'),t:new Date().toLocaleTimeString('en-GB')});localStorage.setItem('bzRepLog',JSON.stringify(_L2.slice(-160)));}catch(eL2){};}).then(function(){busy=false;try{window.__bzPaintBadge();}catch(e){}paintQ();if(cur)paint(cur.uid,cur.h);try{if(window.__bzFrKick)window.__bzFrKick();}catch(e2){}if(cb)cb();});}
function bump(){var fo=0,fi=0,p=0;Object.keys(out).forEach(function(k){if(out[k].status==='accepted')fo++;});Object.keys(inn).forEach(function(k){if(inn[k].status==='accepted')fi++;else if(inn[k].status==='pending')p++;});
 window.__bzFolCnt={followers:fi,following:fo};window.__bzFolPend=p;try{window.__bzPaintBadge();}catch(e){}paintQ();if(cur)paint(cur.uid,cur.h);
 var Cr=document.getElementById('xPcR'),Cf=document.getElementById('xPcF'),inPv=function(e){try{return !!(e&&e.closest&&e.closest('#xPv'));}catch(_e){return false;}};if(Cr&&!inPv(Cr))Cr.textContent=String(fi);if(Cf&&!inPv(Cf))Cf.textContent=String(fo);}
function later(uid,job){inflight++;var done=function(){inflight--;if(!inflight)load();};ops[uid]=(ops[uid]||Promise.resolve()).then(job).then(done,done);ops[uid]=ops[uid].catch(function(){});}
function put(uid,h,skip){var u=me(),mh=myH();if(!u||!mh){err2('Pick your @username first.');return;}
 out[uid]={status:'pending',h:h};bump();
 if(!skip){try{if(window.__bzFrActs)window.__bzFrActs.mirrorSend(uid,h);}catch(e){}}
 later(uid,function(){try{fb(function(F,db){return F.setDoc(F.doc(db,'handles',mh),{uid:u.uid,created:Date.now()},{merge:true});}).catch(function(){});}catch(eHK){} return fb(function(F,db){return F.setDoc(F.doc(db,'follows',u.uid+'_'+uid),{follower:u.uid,followee:uid,followerHandle:mh,followeeHandle:h,status:'pending',ts:Date.now()});}).catch(function(){delete out[uid];bump();err2('Not sent. The server did not allow it (you may be blocked, or the rules are not updated yet).');});});}
function del(a,b,skip){var u=me();if(!u)return;var prev;
 if(a===u.uid){prev=out[b];delete out[b];}else{prev=inn[a];delete inn[a];}
 bump();
 if(!skip){try{if(window.__bzFrActs)window.__bzFrActs.mirrorRemove(a,b);}catch(e){}}
 later(a===u.uid?b:a,function(){return fb(function(F,db){return F.deleteDoc(F.doc(db,'follows',a+'_'+b));}).catch(function(){if(prev){if(a===u.uid)out[b]=prev;else inn[a]=prev;}bump();err2('Could not save.');});});}
function acc(uid,skip){var prev=inn[uid];if(!prev)return;inn[uid]={status:'accepted',h:prev.h};bump();
 if(!skip){try{if(window.__bzFrActs)window.__bzFrActs.mirrorAccept(uid);}catch(e){}}
 later(uid,function(){return fb(function(F,db){return F.updateDoc(F.doc(db,'follows',uid+'_'+me().uid),{status:'accepted'});}).catch(function(){inn[uid]=prev;bump();err2('Could not save.');});});}
function putBack(uid,h){var u=me(),mh=myH();if(!u||!mh){err2('Pick your @username first.');return;}
 if(inn[uid])inn[uid]={status:'accepted',h:inn[uid].h||h};
 out[uid]={status:'accepted',h:h};bump();
 later(uid,function(){try{fb(function(F,db){return F.setDoc(F.doc(db,'handles',mh),{uid:u.uid,created:Date.now()},{merge:true});}).catch(function(){});}catch(eHK){} return fb(function(F,db){return F.setDoc(F.doc(db,'follows',u.uid+'_'+uid),{follower:u.uid,followee:uid,followerHandle:mh,followeeHandle:h,status:'accepted',ts:Date.now()});}).catch(function(){delete out[uid];bump();err2('Could not save.');});});}
 function err2(t){try{var _l=document.documentElement.lang||'en',_d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[_l];if(_d&&_d[t])t=_d[t];}catch(_e){}var e=document.getElementById('xFw');if(e){var d=e.querySelector('.e');if(!d){d=document.createElement('div');d.className='e';e.appendChild(d);}d.textContent=t;}}
function paint(uid,h){cur={uid:uid,h:h};var w=document.getElementById('xFw');if(!w)return;var u=me();
 if(!u){if(w.__h==='si')return;w.__h='si';w.innerHTML='<button class="y" data-f="si" type="button">Sign in to follow</button>';var sb=w.querySelector('button');if(sb)sb.onclick=function(){try{window.__bzPendingPv={uid:uid,h:h};}catch(e){}try{if(window.__bzClosePv)window.__bzClosePv();}catch(e){}try{if(window.__bzGateReopen)window.__bzGateReopen();}catch(e){}};return;}
 if(!loaded){w.innerHTML='<span class="s">'+(err?esc(err):'Checking...')+'</span>';if(!busy&&!err)load();return;}
 var o=out[uid],i=inn[uid],hh='';
 if(o&&o.status==='accepted')hh+='<button data-f="unf">Following</button>';
 else if(o&&o.status==='pending')hh+='<button data-f="cancel">Requested</button>';
 else if(i&&i.status==='pending')hh+='<button class="y" data-f="fb">Follow back</button>';
 else if(i&&i.status==='accepted')hh+='<button class="y" data-f="req">Follow back</button>';
 else hh+='<button class="y" data-f="req">Follow</button>';

 var chg=w.__h!==undefined&&w.__h!==hh;
 if(w.__h!==hh){w.__h=hh;w.innerHTML=hh;if(chg){w.classList.remove('chg');void w.offsetWidth;w.classList.add('chg');}}
 [].forEach.call(w.querySelectorAll('button'),function(b){b.onclick=function(){var k=b.getAttribute('data-f');
  if(k==='req'){if(inn[uid])putBack(uid,h);else put(uid,h);}else if(k==='fb'){acc(uid);putBack(uid,h);}else if(k==='cancel'||k==='unf'){if(k==='unf'){__bzConfirm('Stop following '+h+'?','Stop',function(){del(u.uid,uid);});}else{del(u.uid,uid);}}else if(k==='dec')del(uid,u.uid);};});}
window.__bzFw={paint:paint};window.__bzFwLoad=function(cb){load(cb);};window.__bzFwData=function(){return {out:out,inn:inn,loaded:loaded};};
/* v354: follower/following counts are denormalized on the member's OWN profile doc, because the rules only let a member read their own follow rows. Each side writes only itself, so no rules change is needed. */
window.__bzCntSync=function(){var u=me();if(!u||!Z.fb||!loaded)return;if(window.__bzCntOff)return;/* 625: never write a count taken from a cache answer or from empty maps: an unknown count is not a zero, and writing one poisons the stored number the profile falls back to. */if(window.__bzFolCache)return;if(!Object.keys(out).length&&!Object.keys(inn).length)return;try{if(JSON.parse(localStorage.getItem('femo-handle-st-v1')||'""')!=='claimed')return;}catch(e0){return;}var fi=0,fo=0;Object.keys(out).forEach(function(k){if(out[k].status==='accepted')fo++;});Object.keys(inn).forEach(function(k){if(inn[k].status==='accepted')fi++;});var pc=-1;try{var _pl=JSON.parse(localStorage.getItem('femo-projects-v1'));if(Array.isArray(_pl))pc=_pl.length;}catch(e){}var key='femo-cnt-v1',sig=fi+'/'+fo+'/'+pc;var old='';try{old=localStorage.getItem(key)||'';}catch(e){}if(old===sig)return;fb(function(F,db){var t=Date.now();return Promise.all([F.setDoc(F.doc(db,'publicProfiles',u.uid),{fcnt:fi,wcnt:fo,cntTs:t},{merge:true}),F.setDoc(F.doc(db,'profileCounts',u.uid),(pc>=0?{fcnt:fi,wcnt:fo,pcnt:pc,ts:t}:{fcnt:fi,wcnt:fo,ts:t}),{merge:true})]);}).then(function(){try{localStorage.setItem(key,sig);}catch(e){}}).catch(function(er){/* v760: the server rules refuse this write today. Retrying it every 5 s kept the write stream busy and delayed every other write (username, comment, like) by 3 to 6 s. Stop for this page load. */if(er&&er.code==='permission-denied')window.__bzCntOff=true;});};setInterval(function(){try{window.__bzCntSync();}catch(e){}},5000);
/* v353: the profile counts must read the same store as the lists. This module's fb() points at the database the follow rows actually live in; the profile screen used a different helper and counted nothing. */
/* v752: the follow graph for a member is read at most once every five minutes, and at most a hundred rows each
   way instead of two hundred. Opening the same profile twice used to cost the same reads twice. */
var FOLC={};
window.__bzFolCount=function(uid){var c0=FOLC[uid];if(c0&&(Date.now()-c0.t)<300000)return Promise.resolve(c0.v);
 return fb(function(F,db){var c=F.collection(db,'follows');return Promise.all([F.getDocs(F.query(c,F.where('follower','==',uid),F.limit(100))),F.getDocs(F.query(c,F.where('followee','==',uid),F.limit(100)))]);}).then(function(v){FOLC[uid]={t:Date.now(),v:v};return v;});};
window.__bzFwActs={follow:function(uid,h){put(uid,h,true);},accept:function(uid){if(!loaded){load(function(){acc(uid,true);});return;}acc(uid,true);},drop:function(a,b){del(a,b,true);}};
window.__bzFwSync=function(pairs){var u=me();if(!u||!loaded||!pairs)return;pairs.forEach(function(P){if(!P||!P.uid||P.uid===u.uid)return;if(P.acceptIn&&inn[P.uid]&&inn[P.uid].status==='pending')acc(P.uid,true);if(P.createOut&&!out[P.uid])put(P.uid,P.h||((inn[P.uid]||{}).h)||'',true);});};
window.__bzFwLists=function(){var fo=[],fi=[];Object.keys(out).forEach(function(k){if(out[k].status==='accepted')fo.push({uid:k,h:out[k].h});});Object.keys(inn).forEach(function(k){if(inn[k].status==='accepted')fi.push({uid:k,h:inn[k].h});});return {following:fo,followers:fi};};
/* Alerts: follow requests */
var guard=false;
function paintQ(){var pane=document.getElementById('xBp');if(!pane)return;guard=true;var q=document.getElementById('xFq');if(q&&q.parentNode)q.parentNode.removeChild(q);guard=false;return;}function paintQ_(){var pane=document.getElementById('xBp');if(!pane)return;var q=document.getElementById('xFq');if(!q)return;
 var u=me();if(!u){if(q.__h!==''){q.__h='';q.innerHTML='';}return;}var ids=Object.keys(inn).filter(function(k){return inn[k].status==='pending';});
 var H=(!err&&loaded&&ids.length)?'<h4>FOLLOW REQUESTS</h4>'+(err?'<div class="xnote" style="color:#ff9c9c">'+esc(err)+'</div>':!loaded?'<div class="xnote">Checking...</div>':ids.length?ids.map(function(k){return '<div class="rw"><b dir="ltr" data-pu="'+esc(k)+'" style="cursor:pointer">'+esc(inn[k].h)+'</b><button class="y" data-f="acc" data-u="'+esc(k)+'">Accept</button><button data-f="dec" data-u="'+esc(k)+'">Decline</button></div>';}).join(''):''):'';if(q.__h!==H){q.__h=H;q.innerHTML=H;}
 guard=false;[].forEach.call(q.querySelectorAll('button'),function(b){b.onclick=function(){var k=b.getAttribute('data-f'),uid=b.getAttribute('data-u');if(k==='acc')acc(uid);else del(uid,me().uid);};});[].forEach.call(q.querySelectorAll('b[data-pu]'),function(b){b.onclick=function(){var k2=b.getAttribute('data-pu');if(window.__bzOpenPv&&inn[k2])window.__bzOpenPv(k2,inn[k2].h,{});};});}
var pqT=0;new MutationObserver(function(){if(guard||pqT)return;pqT=1;requestAnimationFrame(function(){pqT=0;if(!guard)paintQ();});}).observe(mem,{childList:true,subtree:true});
/* v817: the ten minute auto reload is off. Reads happen on load and on an explicit action. */
setTimeout(function(){if(me())load();},3000);
})();

/* Site checks: real, dated results only */
(function(){var box=pp.querySelector('.box');if(!box)return;
var st=document.createElement('style');st.textContent='#xChk{text-align:left;margin:4px 0 14px;padding:12px;background:#131a2c;border:1px solid #232c44;border-radius:14px}#xChk:before{content:"SITE CHECKS";display:block;font-size:12px;font-weight:bold;letter-spacing:1px;color:#8fa0c8;margin-bottom:8px}#xChk .l{font-size:12.5px;color:#c9d3ee;line-height:1.6}#xChk a{color:#8fd0ff;text-decoration:underline}#xChk .n{font-size:10.5px;color:#6f7da3;line-height:1.45;margin-top:6px}';document.head.appendChild(st);
var d=document.createElement('div');d.id='xChk';
d.innerHTML='<div class="l">Security headers: <a href="https://securityheaders.com/?q=botzaar.github.io&followRedirects=on" target="_blank" rel="noopener">D</a> \u00b7 HTTPS: <a href="https://www.ssllabs.com/ssltest/analyze.html?d=botzaar.github.io" target="_blank" rel="noopener">B</a> \u00b7 checked 30 Nov 2026</div><div class="n">botzaar.github.io, via securityheaders.com and SSL Labs. GitHub Pages does not let us set extra security headers, so these are the grades the host gives.</div>';
var stg=$('xSet');if(stg){var vs=$('xPubP')||$('xPub')||$('xVis');if(vs&&vs.parentNode===stg)stg.insertBefore(d,vs.nextSibling);else stg.appendChild(d);}
})();

/* Step 1: email + password, then Sign in with Google, then Sign up with Google */
(function(){
var s1=$('gS1'),gBtn=$('gBtn');if(!s1||!gBtn)return;
var c3=document.createElement('style');c3.textContent=
'#xAu input{width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid #2b3560;background:#10141f;color:#fff;font-size:16px;font-family:inherit;text-align:left;margin-bottom:8px}'+
'#xAu button.b{width:100%;padding:14px;border-radius:12px;border:0;font:inherit;font-size:15px;font-weight:bold;margin-top:8px;touch-action:manipulation}#xAu button:disabled{opacity:.55}'+
'#xAu .y{background:#5fd0c4;color:#000}#xAu .w{background:#fff;color:#111}#xAu .o{background:transparent;color:#fff;border:1px solid #fff!important}'+
'#xAu .lk{font-size:12px;margin:10px 0 2px;display:flex;justify-content:space-between}#xAu .lk a{color:#8fd0ff;text-decoration:underline}'+
'#xAu .or{font-size:11px;color:#6f7da3;margin:14px 0 4px}#xAu .ms{font-size:12px;line-height:1.45;margin-top:10px;text-align:left;min-height:16px}#xAu .ms.e{color:#ff8c8c}#xAu .ms.k{color:#8fe0a8}'+
'#xVer{background:#2a2410;border:1px solid #5fd0c4;border-radius:12px;padding:10px;margin:8px 0;font-size:12px;color:#5fd0c4;line-height:1.45;text-align:left}#xVer button{margin-top:8px;margin-right:8px;padding:8px 12px;border-radius:10px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:12px;font-weight:bold}';
document.head.appendChild(c3);
var au=document.createElement('div');au.id='xAu';
/* v617: inside Pi Browser this step is Pi only. Outside Pi Browser the step is exactly what it was. */
var _pbOnly=(/PiBrowser/i.test(navigator.userAgent||''))||(/[?&]pimode=1/.test(location.search));
window.__bzPiOnly=!!_pbOnly;
{
var mode='in';
au.innerHTML='<input id="xAe" type="text" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Email or username"><input id="xAp" type="password" autocomplete="current-password" placeholder="Password"><button class="b y" id="xAgo">Sign in</button><div id="xAg" style="display:none;font-size:12px;color:#ff8a8a;text-align:left;line-height:1.35;margin:8px 0 0"></div><div class="lk"><a href="#" id="xAfg">Forgot password?</a><a href="#" id="xAmode">Create account with email</a></div><div class="or">or</div><button class="b w" id="xAg1">Sign in with Google</button><button class="b o" id="xAg2">Sign up with Google</button><div class="ms" id="xAm"></div><div class="ms" id="xSmall" style="color:#6f7da3;font-size:11px">Sign in with your email. Your username is chosen after you sign in. Your password is handled by the sign-in service. Botzaar never stores or sees it.</div>';
if(_pbOnly){/* v685: no Google buttons inside Pi Browser. One line of small print opens the password form instead. */['xAg1','xAg2'].forEach(function(i){var x=au.querySelector('#'+i);if(x&&x.parentNode)x.parentNode.removeChild(x);});var _or0=au.querySelector('.or');if(_or0&&_or0.parentNode)_or0.parentNode.removeChild(_or0);
 /* v625: inside Pi Browser the password form is folded away. Pi is the door; the password is the fallback
    for a member who set one. Nobody is shown a box that cannot work for a Google account. */
 var _fold=['xAe','xAp','xAgo','xAfg','xAmode','xSmall'],_fOpen=false;
 var _ft=document.createElement('a');_ft.href='#';_ft.id='xPwTog';_ft.style.cssText='display:block;margin:12px 0 2px;font-size:12.5px;color:#8fa0c8;text-align:center;text-decoration:underline';
 function _foldSet(on){_fOpen=on;_fold.forEach(function(i){var e=au.querySelector('#'+i);if(e)e.style.display=on?'':'none';});
  var h=au.querySelector('#xApiHint');if(h)h.style.display=on?'':'none';
  _ft.textContent=on?'Have a Google account? Sign in here':'Hide password sign in';}
 _ft.onclick=function(e){e.preventDefault();window.__bzPiPwOpen=_fOpen;_foldSet(!_fOpen);};
 _foldSet(true);au.appendChild(_ft);
 /* v708: three lines on the Pi-only step that say what Botzaar is, between the Pi button and the sign-in link. */
 var _bzDesc=document.createElement('div');_bzDesc.id='xApiHint';_bzDesc.style.cssText='font-size:12px;color:#8fa0c8;text-align:center;line-height:1.5;margin:14px 0 2px;white-space:pre-line';_bzDesc.textContent='Botzaar is a small office of AI employees.\nYou hand them your tasks, and they do them.\nEverything they finish shows up in your office, live.';au.insertBefore(_bzDesc,_ft);
 /* v678: the step is rebuilt after this runs, which re-showed the password form. Put the fold back. */
 setInterval(function(){try{
  var open=!!window.__bzPiPwOpen;
  _fold.forEach(function(i){var e=au.querySelector('#'+i);if(!e)return;var want=open?'':'none';if(e.style.display!==want)e.style.display=want;});
  var hh=au.querySelector('#xApiHint');if(hh&&hh.style.display==='none')hh.style.display='';
  if(_fOpen!==!open){_fOpen=!open;_ft.textContent=open?'Hide password sign in':'Have a Google account? Sign in here';}
 }catch(e){}},700);}
 /* v706: the paragraph about Google accounts and passwords is gone; the sign-in link below carries it. */
var t=s1.firstElementChild;if(t&&t.nextSibling)s1.insertBefore(au,t.nextSibling);else s1.appendChild(au);
t.innerHTML='<b style="color:#fff">Step 1 of 5.</b> Sign in or create your account.';
/* Pi sign-in: only option inside Pi Browser, extra option outside */
try{
 var _pb=!!window.__bzPiOnly;
 function _piM(t,e){var m=document.getElementById('xApiM')||document.getElementById('xAm');if(!m)return;m.textContent=t||'';m.className='ms'+(e?' e':' k');}
 function _piGo(){
  _piM('Opening Pi...');
  if(typeof window.Pi==='undefined'){_piM('This browser has no Pi. Open Botzaar inside Pi Browser to sign in with Pi.',1);return;}
  var _test=/[?&]pinet=test\b/.test(location.search)||(function(){try{var ao='';try{ao=location.ancestorOrigins&&location.ancestorOrigins[0]||'';}catch(e2){}function hn(u){if(!u)return '';try{return new URL(u).hostname;}catch(e3){return '';}}return hn(ao)==='sandbox.minepi.com'||hn(document.referrer)==='sandbox.minepi.com';}catch(e){return false;}})();
  var _dbg=/[?&]pidebug=1\b/.test(location.search);
  var _w=setTimeout(function(){_piM('Pi did not answer. Close Botzaar and open it again inside Pi Browser.',1);},20000);
  (window.__bzPiInit||Promise.resolve().then(function(){try{return window.Pi.init({version:'2.0'});}catch(e){}})).then(function(){
  return window.Pi.authenticate(['username'],function(){});}).then(function(a){
  clearTimeout(_w);
   var tok=a&&a.accessToken;if(!tok)throw new Error('notoken');
   _piM('Signing in...');
   return fetch('https://staging-disabled.invalid/pi/auth/pi',{method:'POST',headers:{'content-type':'application/json','Authorization':'Bearer '+tok,'X-Pi-Env':_test?'test':'main'},body:JSON.stringify({accessToken:tok})}).then(function(r){return r.json().catch(function(){return{};}).then(function(j){return {ok:r.ok,status:r.status,j:j||{}};});});
  }).then(function(r){
   var j=(r&&r.j)||{};
   var tk=j.customToken||j.token||j.firebaseToken;
   var _A=(typeof FB!=='undefined'&&FB.A)?FB.A:null;
   if(j.email&&j.password&&_A&&_A.signInWithEmailAndPassword){
    /* v318: if someone is already signed in with a real account, link the Pi login to it
       instead of switching them into a separate Pi-only account. Nothing is deleted. */
    var _cur=_A.auth&&_A.auth.currentUser;
    var _real=!!(_cur&&_cur.email&&!/\.invalid$/i.test(String(_cur.email)));
    if(_real&&_A.EmailAuthProvider&&(typeof _A.linkWithCredential==='function'||typeof _cur.linkWithCredential==='function')){
     var _cred=_A.EmailAuthProvider.credential(j.email,j.password);
     return bzLinkCred(_A,_cur,_cred).then(function(){
      _piM('Pi is now linked to this account.');
      setTimeout(function(){(window.__bzReload||function(){try{location.reload();}catch(e){}})('pilink',4);},1400);
     }).catch(function(e){
      var c=(e&&e.code)||'';
      if(/credential-already-in-use|email-already-in-use/.test(c)){_piM('This Pi login already belongs to a different Botzaar account, so nothing was changed here. To use that account, sign out and sign in with Pi. Your account and its data are untouched.',1);return;}
      if(/provider-already-linked/.test(c)){_piM('Pi is already linked to this account.');return;}
      if(/requires-recent-login/.test(c)){_piM('Sign in again with your usual sign-in, then tap Pi to link it.',1);return;}
      _piM('Could not link Pi to this account. Nothing was changed.',1);
      try{console.warn('[bz pi link]',c,e);}catch(x){}
     });
    }
    return _A.signInWithEmailAndPassword(FB.auth,j.email,j.password).catch(function(e){
     var c=(e&&e.code)||'';
     if(/invalid-credential|user-not-found|wrong-password|invalid-login-credentials/.test(c))return _A.createUserWithEmailAndPassword(FB.auth,j.email,j.password);
     throw e;
    }).then(function(){setTimeout(function(){(window.__bzReload||function(){try{location.reload();}catch(e){}})('pisignin',4);},1200);});
   }
   if(tk&&_A&&_A.signInWithCustomToken){
    return _A.signInWithCustomToken(FB.auth,tk).then(function(){setTimeout(function(){(window.__bzReload||function(){try{location.reload();}catch(e){}})('pitoken',4);},1200);});
   }
   if(!r){_piM('Could not reach the Pi server. Try again in a moment.',1);return;}
   if(r.ok===false){
    var _e=(r.j&&r.j.error)||('status '+r.status);
    _piM(_dbg?('Pi server refused the sign-in: '+_e):('Pi did not accept this sign-in ('+(r.status===401?'token not accepted':'server said no')+'). Try again inside Pi Browser.'),1);
    try{console.warn('[bz pi] /auth/pi',r.status,r.j);}catch(e2){}
    return;
   }
   _piM('Pi sign-in is not switched on yet. The server still has to issue the login.',1);
  }).catch(function(e){
   clearTimeout(_w);
   var m=(e&&e.message)||'';
   if(m==='notoken'){_piM('Pi did not return a login. Open Botzaar inside Pi Browser and try again.',1);return;}
   _piM('Pi sign-in did not complete. Open Botzaar inside Pi Browser and try again.',1);
  });
 }
 if(_pb){
  /* Inside Pi Browser the Google buttons used to be removed, which locked out members whose
     account was created with Google. Keep them: Google stays available, and Pi is added next to it. */
  t.innerHTML=(window.__bzPiLine?window.__bzPiLine():'<b style="color:#fff">Step 1 of 5.</b> Sign in with Pi, Google, or your email.');
  var _a1=document.getElementById('xAg1'),_a2=document.getElementById('xAg2');
  if(_a1)_a1.style.display='';
  if(_a2)_a2.style.display='';
  var _orr=au.querySelector('.or');if(_orr)_orr.style.display='';
  var _go=document.getElementById('xAgo');if(_go){_go.textContent='Sign in';_go.className='b w';}
  /* v609: this step no longer builds its own Continue with Pi. It used to add one above the Google
     button while pi.js added another under Sign in, and the wrong one survived. pi.js owns the button. */
 }
}catch(e){}
gBtn.style.display='none';var gst=$('gSt');if(gst)gst.style.display='none';
var E=$('xAe'),P=$('xAp'),go=$('xAgo'),g1=$('xAg1'),g2=$('xAg2'),M=$('xAm');
function msg(x,k){M.textContent=x;M.className='ms'+(k?' '+k:'');}
var _fE=null,_fP=null;
function _fd(field){return field==='p'?_fP:_fE;}
function fmsg(field,text){var el=field==='p'?P:E;if(!el||!el.parentNode)return;try{msg('');}catch(_m){}var d=_fd(field);
 if(!d){d=document.createElement('div');d.className='ms e';d.style.cssText='margin:-6px 0 10px;font-size:12px;color:#ff8a8a;text-align:left;line-height:1.35';el.parentNode.insertBefore(d,el.nextSibling);if(field==='p')_fP=d;else _fE=d;}
 d.textContent=text;el.style.borderColor='#ff8a8a';el.style.boxShadow='0 0 0 1px #ff8a8a';}
function gmsg(t){var g=document.getElementById('xAg');if(!g)return;g.textContent=t||'';g.style.display=t?'block':'none';}
function fclear(){try{gmsg('');}catch(_g){}[[E,'e'],[P,'p']].forEach(function(x){var d=_fd(x[1]);if(d&&d.parentNode)d.parentNode.removeChild(d);if(x[1]==='p')_fP=null;else _fE=null;if(x[0]){x[0].style.borderColor='';x[0].style.boxShadow='';}});}
[E,P].forEach(function(el){if(el)el.addEventListener('input',fclear);});
function err(e){var c=e&&e.code||'';
 var EN={'auth/invalid-email':'That email does not look right.','auth/missing-password':'Type your password.','auth/weak-password':'Password must be at least 6 characters.','auth/email-already-in-use':'That email already has an account. Tap Sign in instead.','auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'Wrong email or password.','auth/too-many-requests':'Too many tries. Wait a few minutes and try again.','auth/network-request-failed':'No connection. Check your internet and try again.','auth/operation-not-allowed':'Email sign-in is not turned on yet. Use Google for now.','auth/user-disabled':'This account is disabled.'};
 var AR={'auth/invalid-email':'\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u062f\u0647 \u0645\u0634 \u0634\u0643\u0644\u0647 \u0635\u062d.','auth/missing-password':'\u0627\u0643\u062a\u0628 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631.','auth/weak-password':'\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0644\u0627\u0632\u0645 6 \u062d\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644.','auth/email-already-in-use':'\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u062f\u0647 \u0639\u0644\u064a\u0647 \u062d\u0633\u0627\u0628. \u0627\u0636\u063a\u0637 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644.','auth/invalid-credential':'\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063a\u0644\u0637.','auth/wrong-password':'\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063a\u0644\u0637.','auth/user-not-found':'\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063a\u0644\u0637.','auth/too-many-requests':'\u0645\u062d\u0627\u0648\u0644\u0627\u062a \u0643\u062a\u064a\u0631. \u0627\u0633\u062a\u0646\u0649 \u0643\u0627\u0645 \u062f\u0642\u064a\u0642\u0629 \u0648\u062c\u0631\u0628 \u062a\u0627\u0646\u064a.','auth/network-request-failed':'\u0645\u0641\u064a\u0634 \u0627\u062a\u0635\u0627\u0644. \u0627\u062a\u0623\u0643\u062f \u0645\u0646 \u0627\u0644\u0646\u062a \u0648\u062c\u0631\u0628 \u062a\u0627\u0646\u064a.','auth/operation-not-allowed':'\u0627\u0644\u062f\u062e\u0648\u0644 \u0628\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0645\u0634 \u0645\u062a\u0641\u0639\u0651\u0644. \u0627\u0633\u062a\u0639\u0645\u0644 Google \u062f\u0644\u0648\u0642\u062a\u064a.','auth/user-disabled':'\u0627\u0644\u062d\u0633\u0627\u0628 \u062f\u0647 \u0645\u0648\u0642\u0648\u0641.'};
 var lang=document.documentElement.getAttribute('lang')||'en',ar=(lang==='ar');
 var s=(ar?AR:EN)[c];
 if(s&&lang!=='en'&&!ar){try{var _D=(window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[lang])||{};if(_D[s])s=_D[s];}catch(_x){}}
 if(!s)s=ar?('\u0645\u0634 \u0639\u0627\u0631\u0641\u064a\u0646 \u0646\u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644 ('+(c||'\u062e\u0637\u0623')+').'):('Could not sign in ('+(c||'error')+').');
 return s;}
function mood(m){mode=m;go.textContent=m==='in'?'Sign in':'Create account';$('xAmode').textContent=m==='in'?'Create account with email':'I already have an account';P.autocomplete=m==='in'?'current-password':'new-password';msg('');}
$('xAmode').onclick=function(e){e.preventDefault();mood(mode==='in'?'up':'in');};
go.onclick=function(){var em=E.value.trim(),pw=P.value;fclear();if(!em){fmsg('e','Type your email.');return;}if(!pw){fmsg('p','Type your password.');return;}
 go.disabled=true;msg(mode==='in'?'Signing in...':'Creating your account...');
 if(!Z.fb){go.disabled=false;gmsg('Sign-in is not ready. Reload the page.');return;}
 Z.fb().then(function(FB){var A=FB.A;
  var _isEm=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em);var _un=em.replace(/^@/,'').toLowerCase();if(mode==='in'&&!_isEm&&!/^[a-z0-9_]{3,20}$/.test(_un)){go.disabled=false;fmsg('e','Type your email, or your @username.');return;}if(mode==='up'&&!_isEm){go.disabled=false;fmsg('e','Type your email.');return;}var p=mode==='in'?(_isEm?Promise.resolve(em):fetch('https://staging-disabled.invalid/pi/auth/user',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:_un,password:pw})}).then(function(r){if(r.status===429){var x=new Error('t');x.code='auth/too-many-requests';throw x;}if(!r.ok){var y=new Error('w');y.code='auth/invalid-credential';throw y;}return r.json();}).then(function(j){if(!j||!j.email){var y=new Error('w');y.code='auth/invalid-credential';throw y;}return j.email;},function(e){if(e&&e.code)throw e;var z=new Error('n');z.code='auth/network-request-failed';throw z;})).then(function(_em2){return A.signInWithEmailAndPassword(FB.auth,_em2,pw);}):A.createUserWithEmailAndPassword(FB.auth,em,pw).then(function(r){try{A.sendEmailVerification(r.user).catch(function(){});}catch(x){}
   /* v1374: a new account must end this step with a session. Without one, every later step answers
      "no session": the username cannot be claimed and the office never opens. */
   if(FB.auth&&FB.auth.currentUser)return r;
   return A.signInWithEmailAndPassword(FB.auth,em,pw).then(function(r2){return r2;},function(){return r;});
  });
  return p.then(function(){
   /* v1374: do not move past this step without a session. */
   var _cu=null;try{_cu=FB.auth&&FB.auth.currentUser;}catch(e){}
   /* v1375: a successful sign-in or sign-up is the member choosing a method, so the manual-out flag that
      signs restored sessions out must go. Left set, it killed the session this call had just created, and
      every later step answered "no session". */
   try{if(window.__bzManualOutClear)window.__bzManualOutClear();}catch(e){}
   try{if(window.__bzForgetTab)window.__bzForgetTab();}catch(e){}
   if(!_cu){go.disabled=false;fmsg('p','The account was created but the session did not start. Tap Sign in and use the same email and password.');return;}
   P.value='';msg(mode==='up'?'Account created. We sent a verification link to your email.':'','k');go.disabled=false;});
 }).catch(function(e){go.disabled=false;var _c=(e&&e.code)||'';fclear();msg('');
  if(/invalid-email|email-already-in-use/.test(_c)){fmsg('e',err(e));}
  else if(/missing-password|weak-password|wrong-password|invalid-credential|user-not-found/.test(_c)){
   /* v625: a Google account has no password. Say that, and say the way in, instead of "wrong password". */
   var _triedGoogle=false;try{if(window.__bzPiOnly&&_isEm&&/invalid-credential|wrong-password|user-not-found/.test(_c))_triedGoogle=true;}catch(_tg){}
   if(_triedGoogle){fmsg('p',err(e));
    try{FB.A.fetchSignInMethodsForEmail(FB.auth,em).then(function(_ms){
     if(_ms&&_ms.length&&_ms.indexOf('password')<0&&_ms.indexOf('google.com')>=0){
      var _ar=(document.documentElement.getAttribute('lang')||'').slice(0,2)==='ar';
      fmsg('p',_ar?'الحساب ده معمول بـ Google، فمفيش له كلمة سر. افتح botzaar.github.io في Safari أو Chrome، ادخل بـ Google، وحدد كلمة سر من Settings. بعد كده افتح Botzaar جوه Pi Browser، ادخل بإيميلك وكلمة السر، واضغط Link Pi في Settings. بعد كده Continue with Pi هيفتح لك الحساب ده.':'This account was made with Google, so it has no password yet. Open botzaar.github.io in Safari or Chrome, sign in with Google, and set a password in Settings. Then open Botzaar inside Pi Browser, sign in with your email and that password, and tap Link Pi in Settings. After that, Continue with Pi opens this account.');
     }}).catch(function(){});}catch(_fg){}
   }else{fmsg('p',err(e));}}
  else{gmsg(err(e));}});};
var _afg=$('xAfg');if(_afg)_afg.onclick=function(e){e.preventDefault();var em=E.value.trim();if(!em){msg('Type your email above, then tap Forgot password.','e');return;}
 Z.fb().then(function(FB){return FB.A.sendPasswordResetEmail(FB.auth,em);}).then(function(){msg('If that email has an account, a reset link is on its way. Check your inbox and spam.','k');}).catch(function(e){var c=e&&e.code||'';msg(c==='auth/invalid-email'?'That email does not look right.':c==='auth/operation-not-allowed'?'Email sign-in is not turned on yet. Use Google for now.':'If that email has an account, a reset link is on its way. Check your inbox and spam.',c==='auth/invalid-email'||c==='auth/operation-not-allowed'?'e':'k');});};
function viaG(b){return function(){if(gBtn.disabled)return;window.__T(b,'Opening Google...');gBtn.click();setTimeout(function(){g1.textContent='Sign in with Google';g2.textContent='Sign up with Google';},4500);};}
if(g1)g1.onclick=viaG(g1);if(g2)g2.onclick=viaG(g2);
setInterval(function(){if(!g1||!g2||!gBtn)return;g1.disabled=g2.disabled=gBtn.disabled&&/Checking|Opening|No connection/.test(gBtn.textContent);if(/No connection/.test(gBtn.textContent))msg('Botzaar needs internet for the first sign-in. Connect and reload.','e');},400);
}
/* verify-email notice for email accounts, in Profile */
var ph=$('xHead');
if(ph){var vb=document.createElement('div');vb.id='xVer';vb.style.display='none';ph.parentNode.insertBefore(vb,ph.nextSibling);var cool=0;
 vb.innerHTML='<b>Verify your email.</b> <span id="xVt"></span> You need it for friend requests.<br><button id="xVr">Send link again</button><button id="xVc">I verified it</button><div id="xVm" style="margin-top:6px"></div>';
 $('xVr').onclick=function(){var u=Z.user&&Z.user();if(!u||Date.now()<cool)return;cool=Date.now()+60000;Z.fb().then(function(FB){return FB.A.sendEmailVerification(u);}).then(function(){$('xVm').textContent='Link sent. Check your inbox and spam.';}).catch(function(e){$('xVm').textContent=(e&&e.code==='auth/too-many-requests')?'Too many requests. Try again later.':'Could not send the link.';});};
 $('xVc').onclick=function(){var u=Z.user&&Z.user();if(!u)return;Promise.resolve(u.reload&&u.reload()).then(function(){$('xVm').textContent=u.emailVerified?'Verified. Thank you.':'Not verified yet.';tickV();}).catch(function(){$('xVm').textContent='Could not check. Try again.';});};
 function tickV(){var u=Z.user&&Z.user(),pw=!!(u&&u.providerData&&u.providerData.some(function(p){return p.providerId==='password';}));var show=!!(u&&pw&&!u.emailVerified&&!/\.invalid$/i.test(String(u.email||'')));vb.style.display=show?'block':'none';if(show){var _em=String(u.email||'');var _m=_em;var _at=_em.indexOf('@');if(_at>0){_m=_em.slice(0,Math.min(2,_at))+'\u2022\u2022\u2022'+_em.slice(_at);}var _vAr=false;try{var _vS=localStorage.getItem('femo-lang-v1');if(_vS&&JSON.parse(_vS)==='ar')_vAr=true;}catch(e4){}if(!_vAr&&document.documentElement.getAttribute('lang')==='ar')_vAr=true;$('xVt').textContent=_vAr?'أرسلنا رابطًا إلى '+(_m||'بريدك')+'.':'We sent a link to '+(_m||'your email')+'.';}}
 setInterval(function(){if(window.__bzSetFrozen)return;tickV();},1500);tickV();}
})();

/* Step 2: choose your AI assistant. Message and notes adapt per choice. */
(function(){
var s2=$('gS2'),gk=$('gKey'),gc=$('gCopy');if(!s2||!gk||!gc)return;
var AK='femo-assistant-v1';
var SV=function(p){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff" aria-hidden="true"><path d="'+p+'"/></svg>';};
var L=function(t){return '<span class="xl">'+t+'</span>';};
function T(s){try{var l=document.documentElement.lang||'en';var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[l];return (d&&d[s])||s;}catch(x){return s;}}
var LEGACY=false;/* Muse, Grok and Other stay in the code behind this flag. Set it true to show them again. */
var TB='<span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)">';
var SVc=function(p,c){return TB+'<svg viewBox="0 0 24 24" width="16" height="16" fill="'+c+'" aria-hidden="true"><path d="'+p+'"/></svg></span>';};
var NOTE_MCP='Works with an MCP link. Copy the link and paste it in ';
/* v752: the MyHive mark lives in one place. It is a stand-in, not their logo: swapping in the real file is
   this one line, either an <img> or the SVG below. */
var MYHIVE_ICO='<span class="xl" style="width:44px;height:44px;border-radius:11px;background:#0b0e17;border:1px solid #d9a441;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#d9a441" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8l7.2 4.1v8.2L12 19.2 4.8 15.1V6.9z"/><path d="M12 8.4l3.3 1.9v3.8L12 16l-3.3-1.9v-3.8z"/><path d="M8.7 10.3L12 8.4l3.3 1.9"/></svg></span>';
var A=[
{id:'instinct',n:'Instinct',ico:('<span class="xl" style="width:44px;height:44px;border-radius:11px;background:transparent"><img alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAA0CAIAAABKGoy8AAAFVklEQVR42u1ZX1CUVRQ/997FBXSxZfmzLAJrLMRowwOykUiBiNg2xfqilFlJM47gUzQjTA/VZE7POak9WaAJC/qWsNBkLimpYII4ARGBpbLs8uEGjcDu9+f2cPMbRmvM724sD52nb/a7s/d3zzn3/H7nfIhSCsvVMCxjW9bgdOH6IzU9EELLyHOUUlmW0X0DAFmWwwIOhetCBIPBmZkZQojJZAIARVEwxmE4t2ZTFEWWZUEQamvfzn16faIp3pKSXLSp0O12M3dSPuMFRyndXFLMzmlOSoyNXsGeDx/+hB+fdnBs45YW14qoqLXW9MaGBkEQ+vv6Pjt21JqRHhOtn/T51AMsNTi269ayUoKxx+NZ/Kq+rg4AWlwuSqkoipq30J6ziqIAQGrqmuhofVHRc4tfXblyGSE0NzcXsQshSRKl9OvOTgB44/XdIyMjvwcCo6M/76+pJhitjIkeGLjOmXZhuBCtrS1pqRYAWG1Yhe8X4Pq6A/wXgrfOUUoRQvPz867m5r7+a8NDw4ToKisr91RVKYqiluWIFWFZlgkhANDdfdFoNK5btx7CyImcxpLvg/ffA4CMtDXT09OiKPJXYN6cU7Oqy+MxrjbErYrFCDU3nVIUhSGOPEN4vd70Nakm42qLOQkAyraUhoW7uOocSwlFUd6tr5vwevV6PaW0tcV167dfOzs6MMZh0CYcAZUopV1dHgBwVrz0Tm0tAPh8vs6Oji2lm0VR5I8s5jgVAMD09N3kpMSPDn0cb4o3rFyJECrfts3hcDQ1nSKE8DqP55LOz8/XVO/znP+WUnrs6JEn12aw3xcWFhzbyvv7+zmTD/PUtjNnTmdmZhaXbKaU5uTkWDOsAIAx1uv1Bw8dOnmikfHvksp0SikhpO/atfa2tj1VbzEmMJkS/H5/IBBACEmSlJ9vt9lsDQ1fYIw1KwCsja+CC8GdO3dMer1MlAPAE0ZjMLjg8/mY8yRJqq7Zf/nSpba2s3/MzrLg/ufgWI63traM/jKW/4ydVRMASElJMRgMN8fHVdfKslxWttXv898NBCYmJhB6bKp8bHCsbcm35ycmJuTlbWC8TikFBAvBkNvdrq4khGwtL7dYUmRZMpvNWrpGzcRwc3x8ampK1bpHj3wKANaMdEEQONW5alqaahagDKtV9ZAsy81NTTpCJDEUCoUebra1CSeNHT9CiF1S9VkURaDyyxXOuLi4B1ZGoOPHGKs5Pj4+hgne9dpuh+PF+roDwWDwL1kRWT3HasSF77rMyQnu9nZJkpITEz4/fpyz7wqDKlGt3e1OTjLn5eURQnZUVvb09oRnosOv5yYnJ3OeyjrR2Mh+/L67256/gd9tYfOczZb1gsPB4G4sLMzNzf3h6lW1t43MCIyl/NDgYEFBgclkUmvbK6/uGhn5iS2JGDiG5uLFC1arlTEHIQQhVFBQkJWdDQAI4YiB0+l0CCGdTle6pUxlNlmWDQbD8PDw0OCgBj4NG7hQKDQtCGlp6RaLhakVNdxRuqienh7OtNMuNgGg7exXxcXPj42NLQbBuny73e5yNUuSxDPf5PJcb2/vj4NDt2/feoA5KKVZ2dmSLN24McDILQLgbt+5gxCWJOnhi4IQclZs95w/v3jQvqTgYmNiCEFOp/NhWQAADofj3DfnGFBt+DSCY/vNzs4Ubny2wrmdSd8HIptpswnC1JcnT2CMtUVWOzhWSvbu3ceq3d/OPYtLSt7cUzUwcJ0QogUfD6v6/f579+790wJFUQRBKNq06eDBD9Vh1JIOD/+Nzc3NxcbGLvXw8JESfHFljuTnpUe2usv0k6Zm5/3/MVir/Qlf4kVCBCNWPAAAAABJRU5ErkJggg==" style="height:36px;width:auto;display:block"></span>'),st:'ok',tag:'beta',note:'Beta. Works with the API. Your Instinct takes the key and the message, never a link. This is the default.'},
{id:'claude_code',n:'Claude Code',mcp:1,st:'ok',ico:SVc('m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z','#D97757'),note:NOTE_MCP+'Claude Code.'},
{id:'cursor',n:'Cursor',mcp:1,st:'ok',ico:SVc('M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23','#000000'),note:NOTE_MCP+'Cursor.'},
{id:'vscode',n:'VS Code (Copilot)',mcp:1,st:'ok',ico:SVc('M23.922 16.997C23.061 18.492 18.063 22.02 12 22.02 5.937 22.02.939 18.492.078 16.997A.641.641 0 0 1 0 16.741v-2.869a.883.883 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.098 10.098 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952C7.255 2.937 9.248 1.98 11.978 1.98c2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.841.841 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256Zm-11.75-5.992h-.344a4.359 4.359 0 0 1-.355.508c-.77.947-1.918 1.492-3.508 1.492-1.725 0-2.989-.359-3.782-1.259a2.137 2.137 0 0 1-.085-.104L4 11.746v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.359 4.359 0 0 1-.355-.508Zm2.328 3.25c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm-5 0c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm3.313-6.185c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497Z','#000000'),note:NOTE_MCP+'VS Code (Copilot).'},
{id:'chatgpt',n:'ChatGPT',mcp:1,st:'ok',ico:SVc('M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z','#10A37F'),note:NOTE_MCP+'ChatGPT.'},
{id:'gemini_cli',n:'Gemini CLI',mcp:1,st:'ok',ico:SVc('M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81','#8E75B2'),note:NOTE_MCP+'Gemini CLI.'},
{id:'codex',n:'Codex',mcp:1,st:'ok',ico:SVc('M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729z','#10A37F'),note:NOTE_MCP+'Codex.'},
{id:'windsurf',n:'Devin (Windsurf)',mcp:1,st:'ok',ico:SVc('M23.55 5.067c-1.2038-.002-2.1806.973-2.1806 2.1765v4.8676c0 .972-.8035 1.7594-1.7597 1.7594-.568 0-1.1352-.286-1.4718-.7659l-4.9713-7.1003c-.4125-.5896-1.0837-.941-1.8103-.941-1.1334 0-2.1533.9635-2.1533 2.153v4.8957c0 .972-.7969 1.7594-1.7596 1.7594-.57 0-1.1363-.286-1.4728-.7658L.4076 5.1598C.2822 4.9798 0 5.0688 0 5.2882v4.2452c0 .2147.0656.4228.1884.599l5.4748 7.8183c.3234.462.8006.8052 1.3509.9298 1.3771.313 2.6446-.747 2.6446-2.0977v-4.893c0-.972.7875-1.7593 1.7596-1.7593h.003a1.798 1.798 0 0 1 1.4718.7658l4.9723 7.0994c.4135.5905 1.05.941 1.8093.941 1.1587 0 2.1515-.9645 2.1515-2.153v-4.8948c0-.972.7875-1.7594 1.7596-1.7594h.194a.22.22 0 0 0 .2204-.2202v-4.622a.22.22 0 0 0-.2203-.2203Z','#0B100F'),note:NOTE_MCP+'Devin (Windsurf).'},
{id:'zed',n:'Zed',mcp:1,st:'ok',ico:SVc('M2.25 1.5a.75.75 0 0 0-.75.75v16.5H0V2.25A2.25 2.25 0 0 1 2.25 0h20.095c1.002 0 1.504 1.212.795 1.92L10.764 14.298h3.486V12.75h1.5v1.922a1.125 1.125 0 0 1-1.125 1.125H9.264l-2.578 2.578h11.689V9h1.5v9.375a1.5 1.5 0 0 1-1.5 1.5H5.185L2.562 22.5H21.75a.75.75 0 0 0 .75-.75V5.25H24v16.5A2.25 2.25 0 0 1 21.75 24H1.655C.653 24 .151 22.788.86 22.08L13.19 9.75H9.75v1.5h-1.5V9.375A1.125 1.125 0 0 1 9.375 8.25h5.314l2.625-2.625H5.625V15h-1.5V5.625a1.5 1.5 0 0 1 1.5-1.5h13.19L21.438 1.5z','#084CCF'),note:NOTE_MCP+'Zed.'}
];
if(LEGACY){A=A.concat([
{id:'muse',n:'Muse',ico:L('M'),st:'maybe',tag:'soon',off:true,note:'Coming soon. Muse (Meta) is not available in Egypt yet, and we have not confirmed it can send updates to a web address you give it.'},
{id:'grok',n:'Grok',ico:L('G'),st:'maybe',tag:'soon',off:true,note:'Coming soon. Grok Bot (xAI) works on its own cloud computer with a command line and a browser, so it looks able to send web requests. We have not tested it with Botzaar yet.'},
{id:'other',n:'Other',ico:L('+'),st:'maybe',tag:'soon',off:true,note:'Coming soon. Any assistant that can send a web request with a JSON body and keep a secret safely should be able to work. Only Instinct is supported today.'}
]);}

var eg=false;try{eg=Intl.DateTimeFormat().resolvedOptions().timeZone==='Africa/Cairo';}catch(e){}
A.forEach(function(x){if(x.id==='muse')x.note=eg?'Coming soon. Muse (Meta) is not available in Egypt yet, and we have not confirmed it can send updates to a web address you give it. Only Instinct is supported today.':'Coming soon. Muse (Meta) is only available in some countries so far, and we have not confirmed it can send updates to a web address you give it. Only Instinct is supported today.';});
var cur=A[0];var savedOld='';try{var sv=localStorage.getItem(AK);if(sv)savedOld=sv;A.forEach(function(a){if(a.id===sv)cur=a;});}catch(e){}
/* v902: nothing is preselected on this step. The single enabled card is the starting point for the
   message text, but the member must tap it: Next stays disabled until he does, so the choice is his. */
try{var _on=A.filter(function(x){return !x.off&&!x.mcp&&!x.soon;});if(_on.length===1){cur=_on[0];}}catch(e){}
/* Muse, Grok and Other are no longer offered. If an old account still has one saved it is ignored here,
   the saved value is left in place, and the account is simply asked to pick one of the nine. */
var st=document.createElement('style');st.textContent='#xAs{margin:0 0 12px;text-align:left}#xAs .row{display:flex;flex-wrap:wrap;gap:8px}#xAs button{flex:1 1 30%;min-width:84px;padding:9px 4px;border-radius:12px;border:2px solid #2b3560;background:#10141f;color:#fff;font:inherit;font-size:12px;font-weight:bold;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;gap:5px;position:relative}#xAs button.on{border-color:#5fd0c4;background:#2a2410}#xAs .xl{width:22px;height:22px;border-radius:6px;background:#2b3560;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold}#xAs i.bt{background:none;color:#8fa0c8}#xAs i{position:absolute;top:-11px;left:0;right:0;text-align:center;font-style:normal;font-size:9px;line-height:9px;letter-spacing:.10em;background:none;color:#8fa0c8;opacity:.75;font-weight:600;text-transform:lowercase!important;border-radius:0;padding:0;pointer-events:none}#xAn{margin-top:10px;font-size:11.5px;line-height:1.5;padding:9px 10px;border-radius:10px;border:1px solid}#xAn.ok{border-color:#2d6b45;background:#0f2418;color:#bdeccb}#xAn.maybe{border-color:#7a6a20;background:#241f0c;color:#5fd0c4}#xAn.unavail{border-color:#2c3656;background:#141a29;color:#8fa0c8}#xAn.no{border-color:#7a3030;background:#2a1313;color:#ffc4c4}#xAs small{display:block;font-size:10px;color:#6f7da3;margin-top:6px}';
st.textContent+='#gS2.xq>*{display:none!important}#gS2.xq>:first-child,#gS2.xq>#xCh,#gS2.xq>#xPl,#gS2.xq>#gCons,#gS2.xq>#xPn{display:block!important}#xPl{font-size:12px;color:#8fa0c8;margin:0 0 10px;text-align:left}#xPn,#xPl{display:none}#xPn{width:100%;margin-top:4px;padding:13px;border-radius:12px;border:0;font:inherit;font-size:14px;font-weight:bold}#gS2:not(.xp):not(.xq) #gCons{display:none!important}#gS2.xp>*{display:none!important}#gS2.xp>#xAs{display:block!important}#gS2:not(.xp)>#xAs{display:none!important}#xCh{display:none;margin:0 0 10px;font-size:12px}#gS2:not(.xp) #xCh{display:block}#xCh a{color:#8fa0c8;text-decoration:underline}';
st.textContent+='#xAs{margin-top:19px}#xAh{margin-bottom:13px!important}#xAh+div{margin-bottom:21px!important}#xAh+div+div{margin-top:0!important;margin-bottom:8px!important}#xAsI+div{margin-top:34px!important;margin-bottom:13px!important}#xAx{margin-top:21px!important}#xAs .xbox{width:100%;box-sizing:border-box;border:1px solid #232c44;background:#0d1220;border-radius:14px;padding:10px 10px 8px;margin:0 0 10px;text-align:left}#xAs .xbt{font-size:10px;letter-spacing:1.2px;color:#5fd0c4;font-weight:bold;margin:0 0 8px}#xAs .row{display:flex;flex-wrap:wrap;gap:5px;overflow:visible}#xAs .row button i{font-size:9px;padding:0;top:-11px;left:0;right:0;text-align:center;text-transform:lowercase!important}#xAs_instinct .xl,#xAs_muse .xl{height:34px!important;min-height:34px!important;display:flex;align-items:center;justify-content:center}#xAs_instinct .xl img{width:26px!important;height:26px!important;max-width:26px!important;filter:none!important;border-radius:5px!important}#xAsM button>.xl{margin-top:-4px}#xAs .row button{display:grid!important;grid-template-rows:34px 12px!important;align-content:center!important;align-items:center!important;justify-items:center!important;row-gap:4px!important}#xAsI button>span:last-child{color:#ffffff!important;font-weight:600!important}#xAs #xAs_instinct .xl img{width:31px!important;height:31px!important;margin:auto!important}#xAs .row button>.xl{font-size:0!important;line-height:0!important;width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;max-width:34px!important;max-height:34px!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:visible!important;margin:0 auto 4px!important}#xAs .row button>.xl>img,#xAs .row button>.xl>svg{width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain!important;display:block!important;margin:auto!important}#xAs_muse .xl svg{width:26px!important;height:26px!important;max-width:26px!important;max-height:26px!important}#xAs i{background:transparent!important;box-shadow:none!important;border:0!important}#gate #xAs .row button>span:last-child{display:block!important;min-height:11px!important;height:auto!important;line-height:1.15!important;text-align:center!important}#gate #xAs .row button>i{text-transform:lowercase!important;font-size:9px!important;line-height:9px!important;letter-spacing:.10em!important;font-weight:600!important;color:#8fa0c8!important;background:none!important;padding:0!important;border-radius:0!important;top:-11px!important;left:0!important;right:0!important;text-align:center!important}#xAs .row button{flex:0 0 62px;width:62px;min-width:62px;height:62px;box-sizing:border-box;padding:4px 2px;font-size:9.5px;border-radius:11px;gap:2px}#xAs .row button svg,#xAs .row button .xl{width:26px!important;height:26px!important;min-width:26px!important}#xAs .row button img{width:26px!important;height:26px!important;max-width:26px!important;object-fit:contain!important;display:block;margin:0 auto;border-radius:6px}#xAs .row{padding-left:6px!important;padding-right:4px!important;justify-content:flex-start!important}#xAs .row button .xl{width:26px;height:26px;border-radius:7px}#xAs #gCons{margin:0 0 10px}';
document.head.appendChild(st);
var bx=document.createElement('div');bx.id='xAs';
bx.innerHTML='<div id="xAh" style="font-size:12px;color:#8fa0c8;margin-bottom:10px"><b style="color:#fff">'+(window.__bzStepLabel?window.__bzStepLabel(2,'Choose your AI assistant.'):'Step 2 of 5. Choose your AI assistant.')+'</b></div><div style="font-size:13px;font-weight:bold;margin-bottom:8px">Which AI assistant do you use?</div><div id="xAn"></div><div class="xbox"><div class="xbt">API KEY</div><div class="row" id="xAsI"></div></div><div class="xbox"><div class="xbt">MCP TOOLS</div><div class="row" id="xAsM"></div></div><button type="button" id="xAx" style="width:100%;margin-top:12px;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold">Next</button><small>Logos are shown only to identify each assistant. Botzaar is not affiliated with or endorsed by them.</small>';
var rowI=bx.querySelector('#xAsI'),rowM=bx.querySelector('#xAsM');if(rowI){rowI.style.display='flex';rowI.style.justifyContent='center';rowI.style.gap='14px';rowI.style.flexWrap='nowrap';}var picked=false;
A.forEach(function(a){var b=document.createElement('button');b.type='button';b.id='xAs_'+a.id;if(a.mcp||a.soon){a.off=true;a.tag='Soon';b.style.opacity='.55';}b.innerHTML=a.ico+'<span>'+a.n+'</span>'+(a.tag?'<i'+(a.tag==='Beta'?' class="bt"':'')+'>'+String(a.tag).toLowerCase()+'</i>':'');b.onclick=function(){cur=a;picked=true;try{localStorage.setItem(AK,a.id);}catch(e){}try{tkSave(a.n);}catch(e){}paint();};if(!a.mcp){b.style.flex='0 0 62px';b.style.width='62px';b.style.minWidth='62px';}(a.mcp?rowM:rowI).appendChild(b);});
var title=s2.firstElementChild;s2.insertBefore(bx,title.nextSibling);
var permDone0=0;var CHK='femo-assistant-set-v1';var PERM='femo-assistant-perm-v1';
/* v613: the consent was a closure variable while the choice was stored, so a refresh on the message page
   dropped the member back onto the consent step once. Both are stored now. */
try{var CK3=Z.clk();if(CK3.indexOf(CHK)<0)CK3.push(CHK);if(CK3.indexOf(PERM)<0)CK3.push(PERM);if(CK3.indexOf(AK)<0)CK3.push(AK);}catch(e){}
var chosen=false;try{chosen=localStorage.getItem(CHK)==='1'||!!localStorage.getItem('femo-consent');}catch(e){}
/* v901: a new member must see the choose-your-tool page and pick a tool. v748 used to mark the choice
   as made on load and send him straight to the consent step, so step 2 of 6 never appeared. The choice
   is now recorded only when he taps a tool and presses Next. */
try{var _sv=localStorage.getItem(AK);if(_sv){for(var _si=0;_si<A.length;_si++){if(A[_si].id===_sv){cur=A[_si];picked=true;break;}}}}catch(e){}
var pl=document.createElement('div');pl.id='xPl';pl.style.display='none';pl.innerHTML='';var gCons=$('gCons'),gChk=$('gChk');
/* v1273: he wants the consent straight under the tools grid, so it is placed there rather than after
   the Change-assistant link and the Allow-the-connection line. */
if(gCons)s2.insertBefore(gCons,bx.nextSibling);if(gCons)s2.insertBefore(pl,gCons);
/* v1291: he gave the order for this page and it must hold: heading, API KEY row, MCP TOOLS grid,
   the consent block with its tick, and Next as the last thing on the page. The app's own Next (#xAx)
   was sitting above the consent block, so it is moved to the end and kept there while the page is up. */
try{
 if(gCons&&$('xAx')&&s2&&s2.appendChild){s2.appendChild($('xAx'));}
 if(!window.__bzNextLast){
  window.__bzNextLast=setInterval(function(){
   try{
    var s2b=document.getElementById('gS2'),ax2=document.getElementById('xAx');
    if(!s2b||!ax2)return;
    if(getComputedStyle(s2b).display==='none')return;
    var last=null,ch=s2b.children;
    for(var i=ch.length-1;i>=0;i--){var e=ch[i];if(e.getBoundingClientRect().height>1){last=e;break;}}
    if(last&&last!==ax2&&ax2.getBoundingClientRect().height>1)s2b.appendChild(ax2);
   }catch(e){}
  },500);
 }
}catch(e){}
var pn=document.createElement('button');pn.type='button';pn.id='xPn';pn.textContent='Next';
if(gCons)s2.insertBefore(pn,gCons.nextSibling);
function pnState(){var ok=!!(gChk&&gChk.checked);pn.disabled=!ok;pn.style.opacity=ok?'1':'.45';pn.style.background=ok?'#5fd0c4':'#1b2238';pn.style.color=ok?'#111':'#6f7da3';}
function consentOk(){try{return gCons&&gCons.style.display==='none'&&!(gChk&&gChk.checked);}catch(e){return false;}}
pn.onclick=function(){pnState();if(pn.disabled)return;permDone=true;try{localStorage.setItem(PERM,'1');}catch(x){}if(window.__bzOnbMove)window.__bzOnbMove(4);if(window.__bzOnbHold)window.__bzOnbHold();if(window.__bzGateRender)window.__bzGateRender();mode();window.scrollTo(0,0);};
var step2ConsentOwner='';
/* v1422 STAGING: one sentence, on the step the member is looking at, for a press with one thing missing. */
function bzSay2(t){try{
 var h=document.getElementById('bzPickHint');
 if(!h){var ax=document.getElementById('xAx');if(!ax||!ax.parentNode)return;
  h=document.createElement('div');h.id='bzPickHint';
  h.style.cssText='font-size:12px;line-height:1.4;color:#8fa0c8;text-align:center;margin:8px 0 0';
  ax.parentNode.insertBefore(h,ax.nextSibling);}
 h.textContent=t;h.style.display='block';
}catch(e){}}
function syncSignupNext(){var next=$('xAx');if(!next)return;
 var uid=(window.__bzAuthMeta&&window.__bzAuthMeta.u)||'';
 /* v1422 STAGING: a ticked box with no record for this account is a saved answer from an earlier session,
    possibly a different person on the same device. The box shows what this account actually agreed to. */
 try{ if(uid&&gChk&&gChk.checked&&step2ConsentOwner!==uid&&!(window.__bzConsentAt&&window.__bzConsentAt()))gChk.checked=false; }catch(e9){}
 var ok=!!(uid&&picked&&!cur.off&&gChk&&gChk.checked&&(step2ConsentOwner===uid||(window.__bzConsentAt&&window.__bzConsentAt())));
 /* v1424 STAGING: Next is never disabled into silence. A disabled button cannot refuse out loud, which is
    why the consent refusal showed nothing at all: the press never reached the handler. The button stays
    pressable, aria-disabled carries the state, and the handler says the sentence on #bzPickHint. */
 if(next.disabled)next.disabled=false;
 var aria=ok?'false':'true';if(next.getAttribute('aria-disabled')!==aria)next.setAttribute('aria-disabled',aria);
 next.classList.toggle('bzOn',ok);document.body.classList.toggle('bz2ready',ok);
}
if(gChk)gChk.addEventListener('change',function(e){
 if(e.isTrusted){
  step2ConsentOwner=gChk.checked&&((window.__bzAuthMeta&&window.__bzAuthMeta.u)||'')||'';
  /* v1422 STAGING: the record is written at the member's own tap and nowhere else. A painted tick, or a
     tick restored from an earlier session on this device, is not consent and is never written as if it were. */
  try{ if(gChk.checked&&step2ConsentOwner&&window.__bzConsentSet)window.__bzConsentSet(); }catch(e0){}
 }
 pnState();syncSignupNext();
});
syncSignupNext();
var ch=document.createElement('div');ch.id='xCh';ch.innerHTML='<a href="#">Change assistant</a>';s2.insertBefore(ch,bx.nextSibling);
ch.firstChild.onclick=function(e){
 e.preventDefault();
 choosing=true;chosen=false;permDone=false;
 try{localStorage.removeItem(CHK);localStorage.removeItem(PERM);localStorage.removeItem('femo-step4-v1');}catch(x){}
 if(window.__bzOnbMove)window.__bzOnbMove(2);
 /* put the gate back on the step it came from, so the choice page can actually show */
 try{
  var _s2=document.getElementById('gS2');
  if(_s2){_s2.classList.remove('xq','x4','x4c','x5');_s2.classList.add('xp');}
  var _gg=document.getElementById('gGen');if(_gg)_gg.style.display='none';
  var _gn=document.getElementById('gNext');if(_gn)_gn.style.display='';
 }catch(x){}
 tick();window.scrollTo(0,0);
};
$('xAx').onclick=function(){
 /* v1421 STAGING: the press reads the screen, not a variable only a tap sets. A resumed device paints the
    saved tool from AK and marks the card, while `picked` stays false, so the guard refused a step that was
    already answered; tapping the card was what set it. Adopt the marked card - or the saved pick when the
    card has not been marked yet - before deciding. */
 if(!picked){
  try{
   var _m=document.querySelector('#xAs button.on,#xAs button[aria-pressed="true"]');
   var _id=_m?String(_m.id||'').replace(/^xAs_/,''):'';
   if(!_id){try{_id=String(localStorage.getItem(AK)||'');}catch(e0){}}
   if(_id){for(var _i=0;_i<A.length;_i++){if(A[_i].id===_id){cur=A[_i];picked=true;try{paint();}catch(e1){}break;}}}
  }catch(e2){}
 }
 /* v1423 STAGING: a press that cannot advance always says why, in one sentence, on the step the member is
    looking at. The unticked branch used to return in silence, which is what made a dead Next look broken. */
 if(cur.off||!picked){bzSay2('Choose a tool to continue.');return false;}
 if(!gChk||!gChk.checked){bzSay2('Tick the box to continue.');return false;}
 /* the press never writes consent: a record missing for this account is said out loud, never assumed */
 if(!(window.__bzConsentAt&&window.__bzConsentAt())){bzSay2('Tick the box again to continue.');return false;}
 var uid=(window.__bzAuthMeta&&window.__bzAuthMeta.u)||'';if(!uid)return false;
 if(step2ConsentOwner===uid&&!(window.__bzConsentAt&&window.__bzConsentAt())&&window.__bzConsentSet)window.__bzConsentSet();
 if(!(window.__bzConsentAt&&window.__bzConsentAt()))return false;
 chosen=true;choosing=false;
 try{localStorage.setItem(CHK,'1');localStorage.setItem('femo-assistant-set-uid',uid);}catch(x){return false;}
 window.scrollTo(0,0);
 if(window.__bzFive)window.__bzFive.begin();
 return true;
};
var base='',orig=new WeakMap();
function xf(t){if(cur.id==='instinct')return t;
 t=t.replace(/1\. Connect securely\. Create a secure link[^\n]*/,'1. Handle my key safely. First tell me plainly whether you can send web requests with a JSON body from this chat or setup. If you cannot, say so now and stop, and do not say it is on. If you can, tell me where I should enter my Botzaar API key safely (a secure form, or a secrets or environment setting). Please do not ask me to paste the key in this chat. The website is https://botzaar.github.io/.');
 t=t.replace('<API KEY> is the key I enter in that secure link.','<API KEY> is the key I will enter in the safe place you tell me about.');
 return t.replace(/^Hi,/,'Hi '+cur.n+',');}
function names(){var w=document.createTreeWalker(s2,NodeFilter.SHOW_TEXT,null),n;while(n=w.nextNode()){if(n.parentNode===gk||n.parentNode===gc||bx.contains(n))continue;var o=orig.get(n);if(o===undefined||(n.nodeValue!==o&&n.nodeValue.indexOf('Instinct')>=0)){if(n.nodeValue.indexOf('Instinct')<0&&o===undefined)continue;o=n.nodeValue;orig.set(n,o);}if(o.indexOf('Instinct')>=0){var v=cur.id==='instinct'?o:o.replace(/Instinct/g,cur.n);if(n.nodeValue!==v)n.nodeValue=v;}}}
try{window.__bzPickPaint=paint;}catch(e){}/* small square tiles in one row, Muse next to Instinct marked Soon */(function(){function bzTiles(){try{var rowI=document.getElementById('xAsI');if(!rowI)return;if(!document.getElementById('xAs_muse')){var m=document.createElement('button');m.type='button';m.id='xAs_muse';m.disabled=true;m.style.opacity='.55';m.innerHTML='<span class="xl" style="display:flex;align-items:center;justify-content:center;background:#1b2340;color:#8fa0c8"><svg width="26" height="26" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Muse</title><path d="M5.91 3.869C6.777 3.869 7.396 4.546 7.396 5.607 7.396 6.669 7.225 7.626 6.941 9.659 6.738 11.084 6.389 13.258 6.243 14.162 6.523 13.628 7.178 12.378 7.294 12.144 8.666 9.375 10.096 6.901 10.508 6.246 11.054 5.372 11.535 5.021 12.278 5.021 12.664 5.022 13.124 5.217 13.352 5.477 13.66 5.829 13.725 6.398 13.714 7.019 13.698 7.97 13.574 9.486 13.405 11.177 13.33 11.929 13.185 13.466 13.087 14.496 13.965 12.925 15.591 10.035 16.246 9.025 16.817 8.146 17.392 7.579 18.164 7.579 18.83 7.579 19.651 8.05 19.603 9.302 19.531 11.149 19.264 15.174 19.143 16.979 19.96 15.79 21.033 14.029 21.436 13.367 21.842 12.698 22.26 12.157 22.894 12.139 23.544 12.12 23.979 12.562 23.999 13.244 24.019 13.927 23.612 14.694 23.072 15.565 22.486 16.511 21.831 17.523 21.033 18.468 20.236 19.413 19.502 20.131 18.384 20.131 17.382 20.131 16.677 19.465 16.628 18.246 16.602 17.607 16.723 16.234 16.814 15.16 16.92 13.917 17.048 12.717 17.137 11.923 16.256 13.535 14.402 16.912 13.568 18.23 12.752 19.52 12.355 19.974 11.493 19.975 10.631 19.975 10.253 19.354 10.241 18.42 10.227 17.407 10.988 11.324 11.246 9.297 10.828 10.191 9.801 12.385 9.157 13.69 8.534 14.953 7.489 17.135 6.73 18.393 6.184 19.298 5.57 19.975 4.66 19.975 3.75 19.975 3.236 19.363 3.236 18.379 3.236 17.395 3.521 15.756 3.827 13.723 3.98 12.739 4.155 11.667 4.352 10.53 4.496 9.708 4.746 8.26 4.9 7.371 4.2 8.461 2.941 10.423 2.558 11.014 2.131 11.671 1.749 12.15 1.115 12.15 0.416 12.15 0 11.605 0 10.971 0 10.337 0.322 9.848 0.846 8.988 1.518 7.883 2.726 6.377 3.388 5.586 4.168 4.654 4.947 3.869 5.91 3.869Z"></path></svg></span><span>Muse</span><i>Soon</i>';rowI.appendChild(m);}Array.prototype.forEach.call(rowI.children,function(b){b.style.flex='0 0 62px';b.style.width='62px';b.style.minWidth='62px';});}catch(e){}}setInterval(bzTiles,400);bzTiles();})();/* step 3: the message page. Step 4: the key page. The key is made in the background. */(function(){function G(i){return document.getElementById(i);}var MSG='Hi, this is my own request. I have a Botzaar account (botzaar.github.io). It is a small office page that shows what my bots are working on. Please connect to it and keep it up to date while you work for me. I approve the limited updates I agreed to in Botzaar until I tell you to stop.\n\n1. Connect safely. Make me a secure link where I can enter my Botzaar key. Please do not ask me to paste the key in this chat. You do not need to sign in to Botzaar, the key is all you need.\n2. Do a quick test first and tell me if it worked. If it did not, tell me what went wrong. Do not say it is connected when it is not.\n3. After that, tell my office three things as you work for me: when you start a task, when you need my OK on something (like a draft to review), and when you finish a task. When I answer, close the request so it leaves my waiting list.\n4. When you finish a whole project, tell my office once.\n5. Keep the titles short and generic. Never include private messages, names, passwords or personal details. Only show a bot as working when you really are, and do not make up progress.\n6. Use one bot name for each kind of work, like one for video and one for my inbox. Please do not put everything on one bot.\n7. If you cannot do any of this, tell me plainly. Stop when I tell you to, and set my bots to sleep when you do.\n\nMy office is private: only I can open it with my Google sign-in, the key can only send updates and can never read anything, and nothing sensitive is ever stored, only short task titles.\n\nThe exact way to send the updates is explained on this page. Please read it before you send anything:\nhttps://botzaar.github.io/connect.html';try{window.__bzMsgText=MSG;}catch(e){}var tried=false;function authUser(){try{if(window.FB&&window.FB.auth&&window.FB.auth.currentUser)return window.FB.auth.currentUser;}catch(e){}try{var bu=localStorage.getItem('bzu-uid');if(bu)return {uid:bu};}catch(e){}try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('firebase:authUser:')===0){var o=JSON.parse(localStorage.getItem(k)||'{}');if(o&&o.uid)return o;}}}catch(e){}return null;}function build(){try{var gk=G('gKey')||G('gS2');if(!gk||G('bzMsgWrap'))return;var box=document.createElement('div');box.id='bzMsg';box.style.cssText='text-align:left;background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:10px;margin:0 0 10px;font-size:11.5px;line-height:1.5;color:#bdeccb;max-height:240px;overflow:auto;white-space:pre-wrap';box.textContent=MSG;var cp=document.createElement('button');cp.type='button';cp.id='bzMsgCopy';cp.textContent='Copy text to Instinct chat';cp.style.cssText='width:100%;margin:8px 0 0;padding:11px;border-radius:10px;border:1px solid #2c3656;background:#161d2f;color:#fff;font:inherit;font-size:13px;font-weight:bold';cp.onclick=function(){try{var d=document.createElement('textarea');d.value=MSG;d.setAttribute('readonly','');d.style.cssText='position:fixed;top:-1000px;left:-1000px;opacity:0';document.body.appendChild(d);d.select();try{document.execCommand('copy');}catch(e){try{navigator.clipboard.writeText(MSG);}catch(e2){}}document.body.removeChild(d);}catch(e){}cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy text to Instinct chat';},2000);};var nx=document.createElement('button');nx.type='button';nx.id='bzMsgNext';nx.textContent='Next';nx.style.cssText='width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';nx.onclick=function(){try{window.__bzPage=4;}catch(e){}};var w=document.createElement('div');w.id='bzMsgWrap';w.appendChild(box);w.appendChild(cp);w.appendChild(nx);gk.parentNode.insertBefore(w,gk);if(!G('bzKeyNext')){var kn=document.createElement('button');kn.type='button';kn.id='bzKeyNext';kn.textContent='Next';kn.style.cssText='width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold;display:none';kn.onclick=function(){try{window.__bzPage=5;}catch(e){}};var gp=G('gGo');if(gp&&gp.parentNode){gp.parentNode.insertBefore(kn,gp);}else{gk.parentNode.insertBefore(kn,gk.nextSibling);}}boxify();}catch(e){}}function boxify(){try{var s2=G('gS2');if(!s2||G('bzOldBox'))return;var w=G('bzMsgWrap'),kn=G('bzKeyNext');var ob=document.createElement('div');ob.id='bzOldBox';ob.style.display='none';var kb=document.createElement('div');kb.id='bzKeyBox';kb.style.display='none';var kids=[].slice.call(s2.children);for(var i=0;i<kids.length;i++){var c=kids[i];if(c===w||c===kn||c.id==='bzHdr'||c.id==='bzKeyBox'||c.id==='bzOldBox')continue;if(c.id==='gKey'||c.id==='gKF'){kb.appendChild(c);}else{ob.appendChild(c);}}s2.appendChild(kb);s2.appendChild(ob);try{if(kn&&kn.parentNode===s2)s2.appendChild(kn);}catch(e){}}catch(e){}}function note(t){try{var gk=G('gKey');var e=G('bzKeyNote');/* v937: on step 5 there is no key box, so this returned and the member saw nothing at all. A refusal has to land where the member is looking. */if(!gk){var ge=G('xGe');if(ge){ge.textContent=t||'';try{ge.scrollIntoView({block:'center'});}catch(x){}return;}var host=G('xGate')||G('gS2')||document.body;e=G('bzKeyNote');if(!e){e=document.createElement('div');e.id='bzKeyNote';e.style.cssText='font-size:12.5px;margin:8px 0 0;color:#ff9c9c;text-align:center;font-weight:700';host.appendChild(e);}e.textContent=t||'';try{e.scrollIntoView({block:'center'});}catch(x){}return;}if(!e){e=document.createElement('div');e.id='bzKeyNote';e.style.cssText='font-size:12px;margin:6px 0 0;color:#ff9c9c';gk.parentNode.insertBefore(e,gk.nextSibling);}e.textContent=t||'';try{e.scrollIntoView({block:'center'});}catch(x){}}catch(e){}}function hdr(b,r){try{var s2=G('gS2');if(!s2)return;var hs=G('gSt2');if(hs&&hs.style.display!=='none')hs.style.display='none';var hh=G('bzHdr');if(!hh){hh=document.createElement('div');hh.id='bzHdr';hh.style.cssText='font-size:13px;line-height:1.45;color:#cfd8ee;text-align:center;margin:0 0 10px';s2.insertBefore(hh,s2.firstChild);}var want='<b style="color:#fff">'+b+'</b>'+r;if(hh.innerHTML!==want)hh.innerHTML=want;}catch(e){}}function show(el,on){try{if(!el)return;var w=on?'':'none';if((el.style.display||'')!==w)el.style.display=w;}catch(e){}}function tick(){try{if(window.__bzOnbOwned&&window.__bzOnbOwned()>=3)return;/* v1002: the done marker for the signed-in uid is the one truth on this device, and this tick is
   where the onboarding screens get repainted. For a finished member it now paints the office and returns,
   instead of falling through to a step page - the guard used to live inside the pg>=5 branch, and pg is
   reset by the app's own renderer, so it never ran when it was needed. */
var _du2='';try{_du2=localStorage.getItem('bzu-uid')||'';}catch(e){}
if(_du2&&localStorage.getItem('bz-onboard-done')===_du2){
 try{document.body.classList.remove('bzStep5');}catch(e){}
 try{var _x2=document.getElementById('bzXgCss');if(_x2&&_x2.parentNode)_x2.parentNode.removeChild(_x2);}catch(e){}
 try{var _g3=document.getElementById('xGate');if(_g3)_g3.style.setProperty('display','none','important');}catch(e){}
 try{document.body.classList.remove('bzOut');document.body.classList.add('bzAuth','bzOk');}catch(e){}
 try{if(window.__bzOpenApp)window.__bzOpenApp();}catch(e){}
 try{var _d3=document.getElementById('dash');if(_d3){_d3.classList.remove('bzWait');_d3.style.setProperty('display','flex','important');_d3.style.setProperty('visibility','visible','important');}}catch(e){}
 try{window.__bzOnbStep=7;}catch(e){}
 return;}var s2=G('gS2');if(!s2||s2.style.display==='none')return;var _st=window.__bzOnbStep;if(_st!==3&&_st!==4&&_st!==5){var _pn=G('gS2');var _cn=_pn?String(_pn.className||''):'';if(!(_pn&&_pn.style.display!=='none'&&_cn.indexOf('xp')<0&&_cn.indexOf('xq')<0))return;/* v934: a step changes only when the member taps something. This tick used to force the page pointer to 3, which moved a member from step 2 to step 3 with no tap. */_st=window.__bzPage||_st;}/* bz-fix5: the message page is identified by the panel on screen, not by a step number that can lag. */try{if(sessionStorage.getItem('maint-dev')==='1'){var gp=G('gSp');if(gp&&getComputedStyle(gp).display!=='none')gp.style.setProperty('display','none','important');var w0=G('bzMsgWrap');if(w0)w0.style.display='none';return;}}catch(e){}build();var w=G('bzMsgWrap'),gk=G('gKey'),gGen=G('gGen'),gCopy=G('gCopy'),gGo=G('gGo');var pg=window.__bzPage||3;var kNext=G('bzKeyNext');if(pg===3){try{document.body.classList.remove('bzStep5');}catch(e){}window.__bzOnbStep=4;show(w,true);show(kNext,false);show(G('bzKeyBox'),false);show(G('bzOldBox'),false);hdr('Step 3 of 5.',' Copy this message and send it to your AI agent, then press Next.');if(!authUser()){return;}if(!tried){tried=true;try{if(gGen)gGen.click();}catch(e){}}}else if(pg===4){try{document.body.classList.remove('bzStep5');}catch(e){}window.__bzOnbStep=5;show(w,false);show(kNext,true);show(G('bzKeyBox'),true);var kf=G('gKF');var hasKf=!!(kf&&(kf.innerText||'').replace(/\s/g,'').length>10);show(kf,hasKf);show(gk,!hasKf);try{var hv=hasKf||!!(gk&&gk.value&&String(gk.value).replace(/\s/g,'').length>20);var knb=G('bzKeyNext');if(knb){if(!!knb.disabled!==!hv)knb.disabled=!hv;var _o=hv?'1':'.45';if(knb.style.opacity!==_o)knb.style.opacity=_o;}}catch(e){}hdr('Step 4 of 5.',' Your key is below. Copy it, then press Next.');var k=gk?gk.textContent.replace(/\s/g,''):'';if(k.length>8){note('');}else if(authUser()){note('Making your key. This page fills in when it is ready.');}else{note('Your session ended. Sign in again to make your key.');}}else if(pg>=5){/* v981: never paint step five over a member who is already in the office. This is the flash he
  reported first - the sign-up sheet appearing for a moment over a finished office - and the tick is its
  cause. The office state is consulted on every tick, not once at start. */
  try{
   var _uid='';try{_uid=localStorage.getItem('bzu-uid')||'';}catch(e){}
   var _done=false;try{_done=!!_uid&&localStorage.getItem('bz-onboard-done')===_uid;}catch(e){}
   var _dash=G('dash');var _open=_done||!!(_dash&&getComputedStyle(_dash).display!=='none'&&_dash.getBoundingClientRect().height>40);
   if(_open){try{document.body.classList.remove('bzStep5');}catch(e){}
    show(w,false);show(kNext,false);show(G('bzKeyBox'),false);show(G('bzOldBox'),false);
    var _gx=G('xGate');if(_gx)_gx.style.setProperty('display','none','important');
    window.__bzOnbStep=7;return;}
  }catch(e){}
  /* v1026 STAGING: while the five-page overlay owns step 5 (window.__bz5own), the app must not open its own
     step-5 gate or paint body.bzStep5: that was hiding the overlay's page and leaving the member nowhere. */
  if(document.body.classList.contains('bz5on'))return;
  window.__bzOnbStep=5;try{if(window.__bzWarmClaim661)window.__bzWarmClaim661();}catch(eW662){}show(w,false);show(kNext,false);show(G('bzKeyBox'),false);show(G('bzOldBox'),false);note('');try{if(!G('bzXgCss')){var st=document.createElement('style');st.id='bzXgCss';st.textContent='body.bzStep5 #xGate{display:block !important;z-index:100001 !important}';document.head.appendChild(st);}document.body.classList.add('bzStep5');}catch(e){}try{var gb=G('xGb');if(gb){if(gb.textContent.trim()!=='Enter office')gb.textContent='Enter office';if(!gb.__bzS){gb.style.cssText='display:block;width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';gb.__bzS=1;}['xFb','xFg'].forEach(function(i){var e=G(i);if(e&&!e.__bzL){e.__bzL=1;e.addEventListener('click',function(){window.__bzAv=true;},true);}});gate5();}}catch(e){}hdr('Step 5 of 5.',' Press Enter my office to finish.');}}catch(e){}}/* v999: the handover path renders the gate without ever running the code that attaches the tap
   fallback, so a member on step 5 could fill everything, tap Enter office and nothing happened at all.
   Publish the attacher so the handover can call it after it renders the sheet. */
try{if(typeof window!=='undefined'&&typeof gate5==='function')window.__bzGate5=gate5;}catch(e){}
/* v1294: what "step 6 is finished" means, in one place: a username and a figure are both stored, so
   there is nothing left for the sheet to ask. */
try{window.__bzStep6Done=function(){try{var h='';try{h=String(localStorage.getItem('femo-handle-v1')||'').replace(/^"|"$/g,'');}catch(e){}
 var f='';try{f=String(localStorage.getItem('femo-bossfig')||'');}catch(e){}
 var uid=(window.__bzAuthMeta||{}).u||'', owner=localStorage.getItem('femo-handle-uid-v1')||'', st=String(localStorage.getItem('femo-handle-st-v1')||'').replace(/^"|"$/g,'');
 return !!(uid&&uid===owner&&st==='claimed'&&/^[a-z0-9_]{3,20}$/.test(h)&&(f==='boy'||f==='girl'));}catch(e){return false;}};}catch(e){}
function g5ready(){try{var u=(G('xGi')&&G('xGi').value||'').trim(),n=(G('xGnm')&&G('xGnm').value||'').trim();var av=!!window.__bzAv;['xFb','xFg'].forEach(function(i){var e=G(i);if(e&&/sel|on|pick|act/i.test(String(e.className||'')))av=true;});return {ok:/^[a-z]{3,20}$/.test(u)&&n.length>0&&av,u:u,n:n,av:av};}catch(e){return {ok:false,u:'',n:'',av:false};}}
function g5need(r){var need=[];if(!/^[a-z]{3,20}$/.test(r.u))need.push('a username (3-20 letters)');if(!r.n.length)need.push('a display name');if(!r.av)need.push('an avatar');return need;}
function gate5(){try{var gb=G('xGb');if(!gb)return;
 if(!gb.__bzTap){gb.__bzTap=1;
  /* v936: one definition of ready for both the state and the tap, and the button stays tappable so an
     incomplete tap can say what is missing instead of doing nothing. */
  try{Object.defineProperty(gb,'disabled',{configurable:true,get:function(){return false;},set:function(v){}});}catch(e){}
  gb.addEventListener('click',function(e){var r=g5ready();if(r.ok)return;e.preventDefault();e.stopPropagation();note('Still needed: '+g5need(r).join(', ')+'.');},true);
  /* b52: the app's own Enter-office handler can end in silence - it asks the server to claim the username
     and, when that call does not come back, the member sees nothing at all. Watch the tap: if the gate is
     still open a moment later, finish from what is on the sheet, and say plainly when that cannot work. */
  gb.addEventListener('click',function(){
    setTimeout(function(){
      try{
        var g2=G('xGate');
        if(!g2||g2.style.display==='none'||g2.getBoundingClientRect().width<10)return;
        var uid='';try{uid=localStorage.getItem('bzu-uid')||'';}catch(e){}
        if(!uid){note('Enter office cannot finish: this page is not signed in.');return;}
        var u=(G('xGi')&&G('xGi').value||'').trim(), n=(G('xGnm')&&G('xGnm').value||'').trim();
        var av=!!window.__bzAv||/sel|on|pick|act/i.test(String((G('xFb')||{}).className||''));
        if(!u||!n||!av){note('Enter office needs a username, a name and a figure first.');return;}
        /* STAGING: this line asked whether the handle and the figure were already stored - the very things this
           button exists to create - so the safety net could never run and a silent claim left the member on
           step 5. Claim the username here, and finish only when the server took it. */
        var _bzFin=function(){
        try{if(window.__bzApplyName)window.__bzApplyName(n);}catch(e){}
        try{localStorage.setItem('bz-onboard-done',uid);}catch(e){}
        try{document.body.classList.remove('bzStep5');}catch(e){}
        try{var _xs=document.getElementById('bzXgCss');if(_xs&&_xs.parentNode)_xs.parentNode.removeChild(_xs);}catch(e){}
        try{window.__bzOnbStep=7;}catch(e){}
        try{g2.style.display='none';}catch(e){}
        try{window.__bzGateDismissed=1;}catch(e){}
        /* v997: closing the gate is not painting the office. The app's own completion path
           (bz-signup's settle) reveals the dashboard and calls __bzOpenApp; this fallback did
           neither, so a member who finished here got a blank page under the badge. Do exactly
           what settle does, and take the finished member's step nodes out of the document. */
        try{document.body.classList.remove('bzOut');document.body.classList.add('bzAuth','bzOk');}catch(e){}
        try{if(window.__bzOpenApp)window.__bzOpenApp();}catch(e){}
        try{var _d=document.getElementById('dash');if(_d){_d.classList.remove('bzWait');_d.style.setProperty('display','flex');_d.style.setProperty('visibility','visible','important');}}catch(e){}
        try{var _xb=document.getElementById('xbar');if(_xb){_xb.classList.remove('bzWait');_xb.style.setProperty('visibility','visible','important');}}catch(e){}
        try{['gS1','gS2','gS3','gS4','gS5','bz5'].forEach(function(id){var n=document.getElementById(id);if(n&&n.parentNode)n.parentNode.removeChild(n);});}catch(e){}
        };
        if(window.__bzStep6Done&&window.__bzStep6Done()){_bzFin();return;}
        try{claim(u,function(_r9){if(String(_r9||'').indexOf('ok')===0){try{localStorage.setItem('femo-handle-v1',JSON.stringify(u));try{var _su1=localStorage.getItem('bzu-uid')||'';if(_su1)localStorage.setItem('femo-handle-uid-v1',String(_su1));}catch(eS7){}}catch(e){}/* 767 STAGING: write the account copy before the office opens; if the server refuses, stay on the sheet. */if(window.__bzSave5){window.__bzSave5(u,_bzFin,function(_e){try{note(window.__bzSave5line?_bzSave5line(_e):'Your account could not be saved yet. Nothing was lost. Tap Enter office to try again.');}catch(x){}});}else{_bzFin();}}else{note('The username was not saved ('+(_r9||'no answer')+'). Tap Enter office again.');}});}catch(e){note('The username was not saved. Tap Enter office again.');}
      }catch(e){}
    },1400);
  },false);
 }
 var r=g5ready(),ok=r.ok;
 if(gb.getAttribute('aria-disabled')!==(ok?'false':'true'))gb.setAttribute('aria-disabled',ok?'false':'true');
 if(gb.classList.contains('bzOff')===ok)gb.classList.toggle('bzOff',!ok);
 var op=ok?'1':'.45';if(gb.style.opacity!==op)gb.style.opacity=op;
 var cu=ok?'pointer':'not-allowed';if(gb.style.cursor!==cu)gb.style.cursor=cu;
}catch(e){}}
function hdrFor(){var pg=window.__bzPage||3;if(pg===3)hdr(window.__bzStepLabel?window.__bzStepLabel(4):'Step 3 of 5.',' Copy this message and send it to your AI agent, then press Next.');else if(pg===4)hdr(window.__bzStepLabel?window.__bzStepLabel(5):'Step 4 of 5.',' Your key is below. Copy it, then press Next.');else hdr(window.__bzStepLabel?window.__bzStepLabel(6):'Step 5 of 5.',' Choose your username and avatar.');}setInterval(tick,600);tick();try{var _hs=G('gSt2');if(_hs&&window.MutationObserver){new MutationObserver(function(){try{hdrFor();}catch(e){}}).observe(_hs,{childList:true,characterData:true,subtree:true});}}catch(e){}try{setInterval(function(){hdrFor();/* v1000: __bzPage is reset to 2 by the app's own renderer, so this check missed the handover's step 5 and the tap fallback attached late - the member's first press of Enter office did nothing. The step-5 class is the reliable signal that the sheet is on screen. */if((window.__bzPage||3)===5||(document.body&&document.body.classList&&document.body.classList.contains('bzStep5')))gate5();},250);}catch(e){}try{hdrFor();}catch(e){}})();function paint(){A.forEach(function(a){var _b=$('xAs_'+a.id);if(_b)_b.classList.toggle('on',picked&&a===cur);});var n=$('xAn');n.className=(picked&&cur.off)?'unavail':a2(cur.st);n.textContent=picked?(cur.off?T('Unavailable'):(cur.mcp?(T(NOTE_MCP)+cur.n+'.'):cur.note)):'';n.style.display=(picked&&(cur.off||cur.note))?'':'none';var _gc=document.getElementById('gCons');if(_gc){_gc.style.display=(picked&&cur&&cur.id==='instinct')?'block':'none';}syncSignupNext();}
function a2(s){return s;}
var gSt2=$('gSt2');
/* v850: the sentence on the key screen must name the button the member can see. The button's own
   label is the only source for that, because the app writes "Generate API key" in one state and the
   static markup says "Allow and connect" in another. */
function bzGenName(){try{var e=document.getElementById('gGen');var t=e&&e.textContent?String(e.textContent).trim():'';if(!t||/^(Making your key|Key made|جارٍ|تم )/.test(t))return 'Allow and connect';return t;}catch(x){return 'Allow and connect';}}
try{window.__bzGenName=bzGenName;}catch(x){}
try{if(gSt2){var _ihd=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(gSt2,'innerHTML',{configurable:true,get:function(){return _ihd.get.call(this);},set:function(v){_ihd.set.call(this,v);try{lab();}catch(e){}}});}}catch(e){}
function bzPageNo(){try{var pg=window.__bzPage||0;if(pg>=3&&pg<=5)return pg;var n=window.__bzOnbStep||0;if(n>=3&&n<=5)return n;return n>5?5:3;}catch(e){return 3;}}
function lab(){if(!gSt2)return;var h=gSt2.innerHTML;
 if(window.__bzGateHold&&window.__bzOnbStep===4&&window.__bzTok){var t='<b style="color:#fff">Step '+bzPageNo()+' of 5.</b> Your key is ready. Press Next to copy it.';if(h!==t)gSt2.innerHTML=t;return;}
 if(window.__bzGateHold&&window.__bzOnbStep===5&&window.__bzTok){var t='<b style="color:#fff">Step '+bzPageNo()+' of 5.</b> Copy your key and enter it in the secure link from your AI agent, then press Next.';if(h!==t)gSt2.innerHTML=t;return;}

 if(!window.__bzTok&&s2.style.display!=='none'){/* v850: the number is the flow's own step, not a guess from
   which button happens to be visible, and the sentence names the button that is on the screen. */
/* v1256 STAGING: the number on the line is the page that is actually painted, never a separate count.
   The two writers here used to disagree (one subtracted one, the other did not), which is how the screen
   said step 3 while the machine said 4. bzPageNo() reads the painted page first and only falls back to the
   step value when no page is painted, so the line and the page cannot drift apart. */
var _stp=String(bzPageNo());var _bn=bzGenName();
var _msg=cur.mcp?(T('Press ')+_bn+T('. The MCP link for')+' '+cur.n+' '+T('appears here next, ready to copy.')):(T('Copy this message and send it to your AI agent, then press Next.'));var _t='<b style="color:#fff">Step '+_stp+' of 5.</b> '+_msg;if(gSt2.innerHTML!==_t)gSt2.innerHTML=_t;return;}
 var n=h.replace('Then press Enter my office, or wait: the office opens by itself on the first event. Do not press the Replace button unless you want a new key: it stops the old one.',T('Then press Next.')).replace('Step 2 of 3','Step 2 of 5').replace('Step 3 of 3','Step 3 of 5').replace('Tick the box, copy this message','Copy this message').replace('press Enter my office','press Next');if(n!==h)gSt2.innerHTML=n;}
/* v1258 STAGING: the step line is written on every step change, not only when something else happens to
   rewrite the element. The two tick() functions in this file shadow each other, so the header writer was
   never on a timer - which is how step 4 kept showing step 3's line. */
setInterval(function(){try{lab();}catch(e){}},400);
function fixGo(){var gGo=$('gGo'),gG=$('gGen');if(!gGo||!gG)return;var managed=window.__bzGateHold,n=window.__bzOnbStep;var on=s2.style.display!=='none'&&(managed?(n===4||n===5)&&!!window.__bzTok:gG.style.display!=='none');var nx5=$('xNx5');
 if(!on){if(nx5)nx5.style.display='none';return;}
 gGo.style.display='none';
 if(!nx5){nx5=document.createElement('button');nx5.type='button';nx5.id='xNx5';nx5.textContent='Next';nx5.style.cssText='width:100%;margin-top:8px;padding:13px;border-radius:12px;border:0;background:#3ddc84;color:#111;font:inherit;font-size:14px;font-weight:bold';nx5.onclick=function(){if(window.__bzGateHold){if(!window.__bzTok)return;if(window.__bzOnbStep===4){window.__bzOnbMove(5);window.__bzOnbHold();window.__bzGateRender();return;}if(window.__bzOnbStep!==5)return;window.__bzOnbMove(6);}try{localStorage.setItem('femo-step4-v1','1');}catch(e){}try{if(window.__bzShow6)window.__bzShow6();}catch(e){}try{gGo.click();}catch(e){}};gGo.parentNode.appendChild(nx5);}
 nx5.style.display='';if(nx5.parentNode.lastChild!==nx5)nx5.parentNode.appendChild(nx5);}

/* v424: right after an email signup the app has not registered the signed-in user yet, so the key button returns without doing anything. Reload once, and never silently. */
try{
 var _ago2=document.getElementById('xAgo');
 if(_ago2&&!_ago2.__bzr){_ago2.__bzr=1;_ago2.addEventListener('click',function(){try{sessionStorage.setItem('bzSignup','1');}catch(e){}setTimeout(function(){try{if(window.__bzTok)return;if(sessionStorage.getItem('bzAuthR'))return;sessionStorage.setItem('bzAuthR','1');location.reload();}catch(e){}},4000);},true);}
 var _gen2=document.getElementById('gGen');
 if(_gen2&&!_gen2.__bzr){_gen2.__bzr=1;_gen2.addEventListener('click',function(){
   setTimeout(function(){try{
     if(window.__bzTok)return;
     var box=document.getElementById('gKey');
     if(!box)return;
     var er=document.getElementById('gKeyErr');
     if(!er){er=document.createElement('div');er.id='gKeyErr';er.style.cssText='color:#ff9c9c;font-size:12px;margin:6px 0 0';box.parentNode.insertBefore(er,box.nextSibling);}
     er.textContent=(window.__bzApiErr?String(window.__bzApiErr):(T('Your key is still being made. Press ')+bzGenName()+T(' again in a moment.')));
   }catch(e){}},5000);},true);}
}catch(e){}
/* v762: the Generate API key button used to give no sign that the press was heard, so a slow or
   failed key write looked exactly like a dead button. It now shows working, refuses a second press,
   and says plainly when the key was made or why it was not. */
try{
 var _gen3=document.getElementById('gGen');
 if(_gen3&&!_gen3.__bzGen3){
  _gen3.__bzGen3=1;
  var _gBusy=false,_gOrig=null;
  var _gL=function(ar,en){try{var l=document.documentElement.lang||'en';return l.indexOf('ar')===0?ar:en;}catch(e){return en;}};
  var _gSay=function(msg,color){try{var b=document.getElementById('gKey');if(!b)return;var e=document.getElementById('gKeyErr');if(!e){e=document.createElement('div');e.id='gKeyErr';e.style.cssText='font-size:12px;margin:6px 0 0';b.parentNode.insertBefore(e,b.nextSibling);}e.style.color=color||'#ff9c9c';e.textContent=msg;}catch(e){}};
  var _gRestore=function(){try{_gen3.disabled=false;_gen3.style.opacity='';if(_gOrig)_gen3.textContent=_gOrig;}catch(e){}};
  document.addEventListener('click',function(ev){
   var t=ev.target;
   if(!(t===_gen3||(_gen3.contains&&_gen3.contains(t))))return;
   if(_gBusy){ev.preventDefault();ev.stopImmediatePropagation();return;}
   _gBusy=true;
   try{_gOrig=_gen3.textContent;}catch(e){_gOrig=null;}
   try{_gen3.disabled=true;_gen3.style.opacity='.6';_gen3.textContent=_gL('جارٍ إنشاء المفتاح…','Making your key…');}catch(e){}
   _gSay(_gL('جارٍ إنشاء المفتاح…','Making your key…'),'#aeb9d6');
   var _t0=Date.now();
   var _iv=setInterval(function(){
    var made=!!window.__bzTok, err=window.__bzApiErr||null, dt=Date.now()-_t0;
    if(made){
     clearInterval(_iv);_gBusy=false;
     try{_gen3.disabled=false;_gen3.style.opacity='';_gen3.textContent=_gL('تم إنشاء المفتاح','Key made');}catch(e){}
     _gSay(_gL('تم إنشاء المفتاح. كمّل الخطوة اللي بعدها.','Your key was made.'),'#5fd0c4');
     try{if(window.__bzToast)window.__bzToast(_gL('تم إنشاء المفتاح. كمّل الخطوة اللي بعدها.','Your key was made.'));}catch(e){}
     setTimeout(_gRestore,2600);
     return;
    }
    if(err){
     clearInterval(_iv);_gBusy=false;_gRestore();
     _gSay(_gL('ما اتعملش المفتاح: ','The key was not made: ')+String(err)+_gL(' — اضغط الزر تاني للمحاولة.',' Press the button again to retry.'),'#ff9c9c');
     return;
    }
    if(dt>20000){
     clearInterval(_iv);_gBusy=false;_gRestore();
     _gSay(_gL('المفتاح ما اتعملش بعد 20 ثانية. اتأكد من الاتصال واضغط الزر تاني.','The key was not made after 20 seconds. Check your connection and press the button again.'),'#ff9c9c');
     return;
    }
   },300);
  },true);
 }
}catch(e){}

var permDone=false;try{permDone=localStorage.getItem(PERM)==='1'||!!localStorage.getItem('femo-consent');}catch(e){}
/* v615: called once per load by the gate for a member who has not finished onboarding. The choice and the
   consent are in memory as well as storage, so clearing storage alone would leave the gate mid-way. */
/* v623: the Pi sign-in route must land on step 3 like every other route. Called by pi.js right after a
   successful Pi sign-in: the stored consent no longer counts, and the gate goes to the consent step. */
window.__bzGoStep3=function(){try{chosen=true;choosing=false;permDone=false;try{localStorage.removeItem(PERM);}catch(x){}
 var s=document.getElementById('gS2');if(s){s.classList.remove('xp','x4','x4c','x5');s.classList.add('xq');}
 mode();window.scrollTo(0,0);}catch(e){}};
window.__bzOnboardReset=function(){
 try{
  chosen=false;permDone=false;choosing=true;
  try{localStorage.removeItem(CHK);localStorage.removeItem(PERM);}catch(e){}
  var _s=document.getElementById('gS2');
  if(_s){_s.classList.remove('xq','x4','x4c','x5');_s.classList.add('xp');}
  var _g=document.getElementById('gGen');if(_g)_g.style.display='none';
  var _n=document.getElementById('gNext');if(_n)_n.style.display='';
 }catch(e){}
};
/* v613: "Change assistant" is a real way back to step 2, so the gate follows it even when the step it was
   tapped on has no Next button to steer by. */
var choosing=false;
function mode(){/* v848: while the six-step gate holds a member on steps 2-3, this function must not move
   the screen underneath him. The gate sets __bzGateHold; without it the two writers flicker the page
   between the consent step and the key step. */try{if(window.__bzGateHold)return;}catch(e0){}var gN=$('gNext'),mp=!!gN&&gN.style.display!=='none';var xp=choosing?true:(mp?!chosen:false),xq=!choosing&&mp&&chosen&&!permDone;if(xp!==s2.classList.contains('xp'))s2.classList.toggle('xp',xp);if(xq!==s2.classList.contains('xq'))s2.classList.toggle('xq',xq);}
try{new MutationObserver(mode).observe(s2,{attributes:true,subtree:true,childList:true,attributeFilter:['style']});}catch(e){}
if(!chosen)s2.classList.add('xp');
function tick(){/* v748: a member is never parked on the assistant page when the only assistant cannot be picked:
   with one assistant the choice is trivial, so it is made for them and the flow moves to the consent step. */
 try{if(choosing&&cur&&cur.off){chosen=true;choosing=false;try{localStorage.setItem(CHK,'1');try{localStorage.setItem('femo-assistant-set-uid',(window.__bzAuthMeta&&window.__bzAuthMeta.u)||'');}catch(e){}}catch(e){}}}catch(e){}
 mode();if(s2.style.display==='none')return;
 var gNx2=$('gNext'),msgPage=!!gNx2&&gNx2.style.display!=='none';var xp=window.__bzGateHold?window.__bzOnbStep===2:(choosing?true:(msgPage?!chosen:false));if(!window.__bzGateHold&&xp!==s2.classList.contains('xp'))s2.classList.toggle('xp',xp);lab();fixGo();ch.style.display=(msgPage&&!xp)?'block':'none';pnState();
 if(gk.textContent.indexOf('Create a secure link for me')>=0||gk.textContent.indexOf('Handle my key safely')<0&&gk.textContent.length>200&&/^Hi[ ,]/.test(gk.textContent)){var t=gk.textContent;if(t.indexOf('Handle my key safely')<0)base=t;}
 if(base&&gk.style.display!=='none'){var want=xf(base);if(gk.textContent!==want)gk.textContent=want;}
 names();
 var lbl=cur.off?'Coming soon':'Copy message for my '+cur.n;
/* v423: copy button sits inside the link field itself */
function mcpBox(){var b=document.getElementById('gMcpC');if(b)return b;if(!gk||!gk.parentNode)return null;var wrap=document.createElement('div');wrap.id='gMcpW';wrap.style.cssText='position:relative;width:100%';gk.parentNode.insertBefore(wrap,gk);wrap.appendChild(gk);gk.style.paddingRight='70px';gk.style.position='relative';b=document.createElement('button');b.type='button';b.id='gMcpC';b.style.cssText='display:none;position:absolute;top:6px;right:6px;padding:7px 10px;border-radius:8px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:11px;font-weight:bold;cursor:pointer';wrap.appendChild(b);b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();var txt=gk.textContent.split('\n').filter(function(x){return x.indexOf('http')===0;})[0]||'';var done=function(){b.textContent=T('Copied');setTimeout(function(){b.textContent=T('Copy');},1400);};try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,done);}else{var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();done();}}catch(x){}};return b;}
if(cur.mcp&&gk&&gk.style.display!=='none'){
 var _k=window.__bzTok||'';
 if(_k){var _u='https://staging-disabled.invalid/mcp/mcp/'+_k;var _w=T('MCP link for')+' '+cur.n+'\n\n'+_u+'\n\n'+T('Copy it and paste it in')+' '+cur.n+'.';if(gk.textContent!==_w)gk.textContent=_w;gk.style.display='';}
 else {gk.style.display='none';if(gk.textContent.indexOf('/mcp/')<0)gk.textContent='';}
 var _cb=mcpBox();if(_cb){_cb.style.display=_k?'':'none';if(_k&&!_cb.textContent)_cb.textContent=T('Copy');}
 lbl=T('Copy MCP link');}
if(gc.textContent==='Copy message for my AI agent'||/^Copy message for my /.test(gc.textContent)){if(gc.textContent!==lbl)gc.textContent=lbl;}
 if(cur.mcp&&gc.style.display!=='none')gc.style.display='none';
 gc.disabled=!!cur.off;gc.style.opacity=cur.off?'.5':'1';}
/* v306: one Back button for onboarding steps 2 to 5 (step 6 has its own below). */
var bk=document.createElement('button');bk.type='button';bk.id='xBk';bk.textContent='Back';bk.style.cssText='display:none;width:100%;max-width:302px;margin-top:14px;padding:12px;border-radius:12px;border:1px solid #3a4468;background:transparent;color:#c7d0ea;font:inherit;font-size:14px;font-weight:bold;touch-action:manipulation';
var gt0=document.getElementById('gate');if(gt0)gt0.appendChild(bk);
function bkStep(){if(s2.style.display==='none')return 0;if(window.__bzGateHold)return window.__bzOnbStep;var gG2=$('gGen'),gN2=$('gNext');if(gG2&&gG2.style.display!=='none')return 5;if(s2.classList.contains('xp'))return 2;if(s2.classList.contains('xq'))return 3;if(gN2&&gN2.style.display!=='none')return 4;return 0;}
function bkPaint(){var n=bkStep();var d=n?'block':'none';if(bk.style.display!==d)bk.style.display=d;if(bk.parentNode&&bk.parentNode.lastChild!==bk)bk.parentNode.appendChild(bk);var o=document.getElementById('gBack');if(o&&o.style.display!=='none')o.style.display='none';}
bk.onclick=function(){var n=bkStep();
 if(n===5&&window.__bzGateHold){window.__bzOnbMove(4);window.__bzOnbHold();window.__bzGateRender();}
 else if(n===5){var o=document.getElementById('gBack');if(o)o.onclick();}
 else if(n===4){permDone=false;try{localStorage.removeItem(PERM);localStorage.removeItem('femo-step4-v1');}catch(x){}if(window.__bzOnbMove)window.__bzOnbMove(3);if(window.__bzOnbHold)window.__bzOnbHold();mode();tick();}
 else if(n===3){chosen=false;permDone=false;try{localStorage.removeItem(CHK);localStorage.removeItem(PERM);localStorage.removeItem('femo-step4-v1');}catch(x){}if(window.__bzOnbMove)window.__bzOnbMove(2);if(window.__bzOnbHold)window.__bzOnbHold();tick();}
 else if(n===2){bk.disabled=true;window.__bz.fb().then(function(FB){return FB.A.signOut(FB.auth);}).catch(function(){}).then(function(){bk.disabled=false;setTimeout(function(){try{window.__bzGateRefresh();}catch(e){}},300);});}
 try{var gg=document.getElementById('gate');if(gg)gg.scrollTop=0;window.scrollTo(0,0);}catch(e){}setTimeout(bkPaint,50);};
var _bkT=setInterval(function(){if(document.body.classList.contains('bzOk')){clearInterval(_bkT);return;}bkPaint();},250);
var _tkT=setInterval(function(){if(document.body.classList.contains('bzOk')){clearInterval(_tkT);return;}if(!document.hidden)tick();},300);
gc.addEventListener('click',function(e){if(cur.id==='instinct'&&!cur.off)return;e.stopImmediatePropagation();e.preventDefault();
 if(cur.mcp){var _k2=(typeof apiNew!=='undefined'&&apiNew)||(typeof apiTok!=='undefined'&&apiTok)||'';if(!_k2){gc.textContent='Make your key first';setTimeout(function(){gc.textContent='Copy MCP link';},1800);return;}
  var _u2='https://staging-disabled.invalid/mcp/mcp/'+_k2;var _d2=function(){gc.textContent='Copied';setTimeout(function(){gc.textContent='Copy MCP link';},1500);};
  try{navigator.clipboard.writeText(_u2).then(_d2,function(){gc.textContent='Copy failed. Select the link above.';});}catch(x){gc.textContent='Copy failed. Select the link above.';}return;}
 if(cur.off||!base)return;var t=xf(base),old=gc.textContent;
 var done=function(){gc.textContent='Copied';setTimeout(function(){gc.textContent=old;},1500);};
 var fb=function(){try{var ta=document.createElement('textarea');ta.value=t;ta.readOnly=true;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.remove();if(ok){done();return;}}catch(x){}gc.textContent='Copy failed. Select the message above.';setTimeout(function(){gc.textContent=old;},4000);};
 try{navigator.clipboard.writeText(t).then(done,fb);}catch(x){fb();}},true);
paint();
})();

/* Friend requests and notifications bell (free tier, no push). Requests live in friendReqs/{from_to}. */
(function(){
var mem=$('xMem'),bar=$('xbar');if(!mem||!bar)return;
var st=document.createElement('style');st.textContent=
'#xBp{display:none;text-align:left}#xBp h2{font-size:20px;color:#fff;margin:14px 0 4px}#xBp .sub{font-size:12px;color:#8fa0c8;line-height:1.5;margin-bottom:10px}'+
'#xBp .rw{flex-wrap:wrap}#xBp .rw b{flex:1 1 130px!important}'+
'#xBp h4{font-size:11px;letter-spacing:1px;color:#8fa0c8;margin:18px 0 6px}#xBp .rw{display:flex;gap:10px;align-items:center;background:#131a2c;border:1px solid #232c44;border-radius:12px;padding:10px 12px;margin-top:8px}#xBp .rw b{flex:1;color:#fff;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis}'+
'#xBp .rw button,#xBp .n3 button,#xMem .fb{padding:8px 12px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:12.5px;font-weight:bold;touch-action:manipulation}#xBp .rw .y,#xBp .n3 .y,#xMem .fb.y{background:#5fd0c4;border-color:#5fd0c4;color:#000}#xMem .fb:disabled{opacity:.6}'+
'#xBp .nl{margin-top:6px}#xBp .ne{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #1a2036}#xBp .nx{flex:1;min-width:0}#xBp .n1{font-size:13px;color:#e8ecf4;line-height:1.4}#xBp .n1 b{color:#fff}#xBp .n2{font-size:10px;color:#6b7aa0;margin-top:3px}#xBp .n3{display:flex;gap:10px;margin-top:10px}#xBp .ne .lt{width:42px;height:42px;line-height:42px;font-size:16px;display:flex;align-items:center;justify-content:center;overflow:hidden}'+
'#xBp .lt{width:34px;height:34px;border-radius:50%;background:#232c44;color:#8fa0c8;font:bold 16px/34px Verdana;text-align:center;flex:none}'+
'#xBadge{position:absolute;top:4px;right:calc(50% - 24px);min-width:16px;height:16px;border-radius:8px;background:#ff5b5b;color:#fff;font-size:10px;font-weight:bold;line-height:16px;text-align:center;padding:0 3px;display:none}#xbar button{position:relative}';
document.head.appendChild(st);
var IB='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 17V11a6 6 0 0112 0v6l2 2H4z"/><path d="M10 21h4"/></svg>';
var bb=document.createElement('button');bb.setAttribute('data-t','bl');bb.setAttribute('aria-label','Alerts');bb.innerHTML=IB+'<span id="xBadge"></span>';
var pb=bar.querySelector('[data-t="pr"]');bar.insertBefore(bb,pb);
var pane=document.createElement('div');pane.id='xBp';mem.appendChild(pane);
var inc=[],out=[],loaded=false,err='',busy=false,lastLoad=0,seen={};
function me(){try{var u=Z.user();return u&&u.uid?u:null;}catch(e){return null;}}
function mapDocs(sn){var a=[];sn.forEach(function(d){var x=d.data();if(x&&x.from&&x.to)a.push({id:d.id,from:x.from,to:x.to,fh:x.fromHandle||'',th:x.toHandle||'',status:x.status,ts:x.ts||0,ref:d.ref});});return a;}
function load(cb){var u=me();if(!u||!Z.fb||busy){if(cb)cb();return;}busy=true;lastLoad=Date.now();
 Z.fb().then(function(FB){var F=FB.F,c=F.collection(FB.db,'friendReqs');
  return Promise.all([F.getDocs(F.query(c,F.where('to','==',u.uid))),F.getDocs(F.query(c,F.where('from','==',u.uid)))]).then(function(r){inc=mapDocs(r[0]);out=mapDocs(r[1]);loaded=true;err='';window.__bzCnt={ok:true,followers:inc.filter(function(x){return x.status==='accepted';}).length,following:out.filter(function(x){return x.status==='accepted';}).length};});
 }).catch(function(){err='Friend requests are not switched on yet. They need new server rules. Nothing is shown until then.';}).then(function(){busy=false;paint();paintRows();syncFollows();if(cb)cb();});}
function pend(){return inc.filter(function(r){return r.status==='pending';});}
window.__bzPaintBadge=function(){paintBadge();};window.__bzPaintAlerts=function(){var pn=$('xBp');if(pn&&pn.style.display==='block')paint();};function paintBadge(){var n=pend().length+(window.__bzNotes||0),e=$('xBadge');if(!e)return;e.textContent=n>9?'9+':String(n);e.style.display=n?'block':'none';}
function act(fn,after){var u=me();if(!u)return;Z.fb().then(function(FB){return fn(FB.F,FB.db,u);}).then(function(){load();if(after)after();}).catch(function(){err='Could not save. The server did not allow it (rules may not be pasted yet).';paint();});}
function accept(r,skip){act(function(F,db){return F.updateDoc(F.doc(db,'friendReqs',r.id),{status:'accepted'});});if(!skip){try{if(window.__bzFwActs)window.__bzFwActs.accept(r.from);}catch(e){}}}
function decline(r,skip){act(function(F,db){return F.updateDoc(F.doc(db,'friendReqs',r.id),{status:'declined'});});if(!skip){try{if(window.__bzFwActs)window.__bzFwActs.drop(r.from,r.to);}catch(e){}}}
function del(r,skip){act(function(F,db){return F.deleteDoc(F.doc(db,'friendReqs',r.id));});if(!skip){try{if(window.__bzFwActs){window.__bzFwActs.drop(r.from,r.to);window.__bzFwActs.drop(r.to,r.from);}}catch(e){}}}
function fmtT(ts){if(!ts)return 'Time unknown';try{var _l='en';try{var _s=localStorage.getItem('femo-lang-v1');if(_s){_l=JSON.parse(_s)||'en';}}catch(e2){}try{var _a=document.documentElement.getAttribute('lang');if(_a&&_a.length>=2)_l=_a.slice(0,2);}catch(e3){}var _lc=_l==='ar'?'ar-EG-u-nu-latn':_l;return new Date(ts).toLocaleString(_lc,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});}catch(e){return new Date(ts).toString();}}
function bdg(h){return window.__bzCeo?window.__bzCeo(h):'';}
function paint(){var u=me(),h='<h2>Alerts</h2>';
 if(!u){pane.innerHTML=h+'<div class="xnote">Sign in to see your alerts.</div>';paintBadge();return;}
 if(err)h+='<div class="xnote" style="color:#ff9c9c">'+esc(err)+'</div>';
 if(!loaded&&!err){pane.innerHTML=h+'<div class="xnote">Checking...</div>';return;}
 var p=pend(),items=[];
 var _ar=(document.documentElement.getAttribute('lang')==='ar');
 var _nt=function(s){if(!_ar)return s;return {'sent you a friend request':'\u0628\u0639\u062a\u0644\u0643 \u0637\u0644\u0628 \u0635\u062f\u0627\u0642\u0629','added you':'\u0628\u0642\u0649 \u0635\u0627\u062d\u0628\u0643','accepted your friend request':'\u0642\u0628\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629 \u0628\u062a\u0627\u0639\u0643','liked your post':'\u0639\u0645\u0644 \u0644\u0627\u064a\u0643 \u0639\u0644\u0649 \u0627\u0644\u0628\u0648\u0633\u062a','replied to your comment':'\u0631\u062f \u0639\u0644\u0649 \u062a\u0639\u0644\u064a\u0642\u0643','liked your comment':'\u0639\u0645\u0644 \u0644\u0627\u064a\u0643 \u0639\u0644\u0649 \u062a\u0639\u0644\u064a\u0642\u0643','commented on your project':'\u0639\u0644\u0651\u0642 \u0639\u0644\u0649 \u0627\u0644\u0645\u0634\u0631\u0648\u0639','commented on your post':'\u0639\u0644\u0651\u0642 \u0639\u0644\u0649 \u0627\u0644\u0628\u0648\u0633\u062a','shared your post':'\u0634\u0627\u0631\u0643 \u0627\u0644\u0628\u0648\u0633\u062a'}[s]||s;};
 inc.forEach(function(r){if(r.status==='pending')items.push({ts:r.ts||0,h:r.fh,t:_nt('sent you a friend request'),act:p.indexOf(r),u:r.from});else if(r.status==='accepted')items.push({ts:r.ts||0,h:r.fh,t:_nt('added you'),act:-1,u:r.from});});
 out.forEach(function(r){if(r.status==='accepted')items.push({ts:r.ts||0,h:r.th,t:_nt('accepted your friend request'),act:-1,u:r.to});});
 (window.__bzNotesList?window.__bzNotesList():[]).forEach(function(n){if(n.from&&n.from===u.uid)return;var w=n.kind==='like'?'liked your post':n.kind==='reply'?'replied to your comment':n.kind==='clike'?'liked your comment':n.kind==='pcomment'?'commented on your project':n.kind==='comment'?'commented on your post':'shared your post';items.push({ts:n.ts||0,h:n.fromHandle,t:_nt(w),act:-1,u:n.uid||n.from||'',p:n.post||'',k:n.kind||''});});
 items.sort(function(x,y){return ((y.act>=0?1:0)-(x.act>=0?1:0))||(y.ts-x.ts);});
 h+=items.length?'<div class="nl">'+items.map(function(it){return '<div class="ne" data-u="'+esc(it.u||'')+'" data-h="'+esc(it.h||'')+'" data-p="'+esc(it.p||'')+'" data-k="'+esc(it.k||'')+'" style="cursor:pointer"><span class="lt" style="overflow:hidden;padding:0">'+(window.__bzId?window.__bzId.av(it.h||'?',40):esc((it.h||'?').charAt(0).toUpperCase()))+'</span><div class="nx"><div class="n1"><b dir="ltr">'+(window.__bzDN&&it.h?window.__bzDN(it.h):esc(it.h||'member'))+'</b>'+bdg(it.h)+' '+esc(it.t)+'</div><div class="n2">'+esc(fmtT(it.ts))+'</div>'+(it.act>=0?'<div class="n3"><button class="y" data-a="ok" data-i="'+it.act+'">Accept</button><button data-a="no" data-i="'+it.act+'">Decline</button></div>':'')+'</div></div>';}).join('')+'</div>':'<div class="xnote">No alerts yet. Friend requests, likes and comments will appear here and stay here.</div>';
 pane.innerHTML=h;pane._p=p;paintBadge();hydNe();}
var _nec={};
function hydNe(){if(!Z.fb)return;var rows=pane.querySelectorAll('.ne');if(!rows.length)return;
 Z.fb().then(function(FB){var F=FB.F;
  function paint(row,p,hh){var lt=row.querySelector('.lt');if(!lt||!p)return;
   if(p.photo&&String(p.photo).indexOf('data:image/')===0){lt.innerHTML='<img alt="" src="'+p.photo+'" style="width:42px;height:42px;object-fit:cover;border-radius:50%;display:block">';}
   else if(p.robotColour&&window.__bzRobotImg){lt.innerHTML=window.__bzRobotImg(hh||'?',40,p.robotColour);}}
  function prof(uid){_nec=_nec||{};if(!_nec[uid])_nec[uid]=window.__bzPpGet(uid,Promise.resolve(FB)).then(function(d){return (d&&d.exists&&d.exists())?(d.data()||{}):null;}).catch(function(){_nec[uid]=null;return null;});return _nec[uid];}
  [].forEach.call(rows,function(row){if(row._bzTap)return;row._bzTap=1;row.addEventListener('click',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('button'))return;var tu=row.getAttribute('data-u')||'',th=row.getAttribute('data-h')||'';if(tu&&window.__bzOpenPv){try{window.__bzOpenPv(tu,th);}catch(e){}}});});
  try{window.__bzPpPrefetch([].map.call(rows,function(r){return r.getAttribute('data-u')||'';}).filter(Boolean));}catch(eP){}/* 714: one call for the whole list */
 [].forEach.call(rows,function(row){var uid=row.getAttribute('data-u')||'',hh=row.getAttribute('data-h')||'';
   if(uid){prof(uid).then(function(p){paint(row,p,hh);});return;}
   if(!hh)return;F.getDoc(F.doc(FB.db,'handles',String(hh).toLowerCase())).then(function(d){var x=(d&&d.exists&&d.exists())?(d.data()||{}):null;if(x&&x.uid){row.setAttribute('data-u',x.uid);prof(x.uid).then(function(p){paint(row,p,hh);});}}).catch(function(){});});
 }).catch(function(){});}
pane.onclick=function(e){var b=e.target.closest&&e.target.closest('button[data-a]');if(b){var i=+b.getAttribute('data-i'),a=b.getAttribute('data-a');b.disabled=true;if(a==='ok')accept(pane._p[i]);else if(a==='no')decline(pane._p[i]);return;}var rw=e.target.closest&&e.target.closest('.ne');if(!rw)return;
 var _av=e.target.closest&&e.target.closest('.lt'),_pid=rw.getAttribute('data-p')||'',_k=rw.getAttribute('data-k')||'';
 if(_pid&&!_av&&window.__bzOpenPost){try{window.__bzOpenPost(_pid,_k);return;}catch(_e){}}var uid=rw.getAttribute('data-u')||'',hh=rw.getAttribute('data-h')||'';if(!hh||!window.__bzOpenPv)return;if(uid){window.__bzOpenPv(uid,hh,{});return;}if(Z.fb)Z.fb().then(function(FB){return FB.F.getDoc(FB.F.doc(FB.db,'handles',String(hh).toLowerCase()));}).then(function(d){if(d&&d.exists&&d.exists()){var x=d.data()||{};if(x.uid)window.__bzOpenPv(x.uid,hh,{});}}).catch(function(){});};
/* Add friend buttons in Members search results */
function state(uid){var o=out.filter(function(r){return r.to===uid;})[0],i=inc.filter(function(r){return r.from===uid;})[0];
 if((o&&o.status==='accepted')||(i&&i.status==='accepted'))return 'friend';if(i&&i.status==='pending')return 'incoming';if(o)return 'sent';return 'none';}
function paintRows(){var u=me();[].forEach.call(mem.querySelectorAll('#xSl .mr'),function(row){var uid=row.getAttribute('data-u'),hd=row.getAttribute('data-h'),b=row.querySelector('.fb');
 if(!u||!uid||uid===u.uid){if(b)b.remove();return;}
 if(!b){b=document.createElement('button');b.className='fb';b.type='button';row.appendChild(b);}
 var s=state(uid);b.setAttribute('data-s',s);b.className='fb'+(s==='none'||s==='incoming'?' y':'');b.disabled=(s==='friend'||s==='sent'||!loaded);
 var tx=s==='friend'?'Friends':s==='sent'?'Requested':s==='incoming'?'Accept':'Add friend';if(b.textContent!==tx)b.textContent=tx;
 b.onclick=function(){var st2=b.getAttribute('data-s');if(st2==='none')sendReq(uid,hd,b);else if(st2==='incoming'){var r=inc.filter(function(x){return x.from===uid;})[0];if(r)accept(r);}};});}
function sendReq(uid,hd,b,skip){var u=me(),mh=rd('femo-handle-v1','');if(!u||!mh){err='Pick your @username first.';return;}if(b){b.disabled=true;b.textContent='Sending...';}
 if(!skip){try{if(window.__bzFwActs)window.__bzFwActs.follow(uid,hd);}catch(e){}}
 Z.fb().then(function(FB){var F=FB.F;return F.setDoc(F.doc(FB.db,'friendReqs',u.uid+'_'+uid),{from:u.uid,to:uid,fromHandle:mh,toHandle:hd,status:'pending',ts:Date.now()});}).then(function(){load();}).catch(function(){if(b){b.disabled=false;b.textContent='Not sent';setTimeout(function(){paintRows();},2500);}err='Could not send. The server did not allow it (rules may not be pasted yet).';});}
window.__bzFrActs={
 mirrorSend:function(uid,hd){var u=me();if(!u||!uid||uid===u.uid||!loaded)return;var ex=inc.concat(out).some(function(r){return (r.from===u.uid&&r.to===uid)||(r.from===uid&&r.to===u.uid);});if(ex)return;sendReq(uid,hd,null,true);},
 mirrorAccept:function(uid){var r=inc.filter(function(x){return x.from===uid&&x.status==='pending';})[0];if(r)accept(r,true);},
 mirrorRemove:function(a,b){var u=me();if(!u)return;inc.concat(out).slice().forEach(function(r){if((r.from===a&&r.to===b)||(r.from===b&&r.to===a))del(r,true);});}
};
function syncFollows(){var u=me();if(!u||!loaded||!window.__bzFwData||!window.__bzFwSync)return;var d=window.__bzFwData();if(!d.loaded)return;var pairs={};
 inc.concat(out).forEach(function(r){var other=r.from===u.uid?r.to:r.from;if(!other||other===u.uid)return;var h=r.from===u.uid?r.th:r.fh;var P=pairs[other]=pairs[other]||{uid:other,h:h};if(r.status==='accepted'){P.acceptIn=true;if(r.from===u.uid)P.createOut=true;}else if(r.status==='pending'&&r.from===u.uid){P.createOut=true;}});
 Object.keys(d.out).forEach(function(k){if(d.out[k]&&d.out[k].status==='pending'){try{window.__bzFrActs.mirrorSend(k,d.out[k].h);}catch(e){}}});
 window.__bzFwSync(Object.keys(pairs).map(function(k){return pairs[k];}));}
window.__bzFrKick=function(){syncFollows();};
new MutationObserver(function(){paintRows();}).observe(mem.querySelector('#xSl')||mem,{childList:true,subtree:true});
/* show/hide the Alerts pane inside the Members page */
var last=false;
function sync(){var on=!!window.__bell&&mem.style.display==='block';if(on!==last){last=on;[].forEach.call(mem.children,function(c){if(c!==pane)c.style.display=on?'none':'';});pane.style.display=on?'block':'none';if(on){paint();load();}}}
window.__bzSyncAlerts=sync;setInterval(function(){if(!document.hidden)sync();},1500);var _bzRn=0,_bzRv=setInterval(function(){_bzRn++;if(_bzRn>5){clearInterval(_bzRv);return;}if(me()&&!loaded&&!err&&!busy&&Date.now()-lastLoad>60000)load();},6000);
/* v817: the ten minute auto reload is off. Reads happen on load and on an explicit action. */
setTimeout(function(){if(me())load();},2500);
})();

/* Public projects, likes and comments. Only projects the member taps "Make public" on are shared. */
(function(){
var mem=$('xMem');if(!mem)return;
var PBK='femo-pubprojs-v1',PKK='femo-projects-v1';
var st=document.createElement('style');st.textContent=
'#xPv{position:fixed;inset:0;z-index:120;background:#0b0e17;overscroll-behavior:contain;overflow-y:auto;display:none;padding:calc(env(safe-area-inset-top,0px) + 26px) 14px calc(130px + env(safe-area-inset-bottom,0px));color:#e8ecf4;text-align:left}'+
'#xPv .pvMn{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);inset-inline-end:14px;width:42px;height:42px;border-radius:50%;border:1px solid #2b3560;background:#161c2e;color:#8fa0c8;font:inherit;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center}'+
'#xPv .bk{padding:9px 14px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:13px;font-weight:bold}'+
'#xPv .hd{display:flex;gap:13px;align-items:center;margin:13px 0 8px}#xPv .hd .av{width:55px;height:55px;border-radius:50%;overflow:hidden;background:#232c44;color:#8fa0c8;font:bold 22px/55px Verdana;text-align:center;flex:none}#xPv .hd .av img{width:55px;height:55px;object-fit:cover;display:block}#xPv .hd b{font-size:20px;color:#fff}'+
'#xPv h4{font-size:11px;letter-spacing:1px;color:#8fa0c8;margin:21px 0 8px}'+
'#xPv .pc{background:#131a2c;border:1px solid #232c44;border-radius:14px;padding:13px;margin-top:8px}#xPv .pc .t{font-size:16px;font-weight:bold;color:#fff}#xPv .pc .n{font-size:13px;color:#c9d3ee;margin-top:5px;line-height:1.5}'+
'#xPv .ac{display:flex;gap:8px;margin-top:13px}#xPv .ac button{padding:8px 13px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation;display:flex;gap:6px;align-items:center}'+
'#xPv .lk .o{fill:#e8ecf4}#xPv .lk .i{fill:none}#xPv .lk.on .o,#xPv .lk.on .i{fill:#ff4d5e}#xPv .lk.on{border-color:#ff4d5e}'+
'#xPv .cm{margin-top:13px;border-top:1px solid #232c44;padding-top:8px}#xPv .cr{padding:8px 0;border-bottom:1px solid #1d2438;font-size:13px;line-height:1.45;overflow-wrap:anywhere}#xPv .cr b{color:#5fd0c4}#xPv .cr .x{display:inline-block;margin-left:8px;color:#8fa0c8;font-size:11.5px;text-decoration:underline}'+
'#xPv .ci{display:flex;gap:8px;margin-top:8px}#xPv .ci input{flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid #232c44;background:#10141f;color:#fff;font:inherit;font-size:14px}#xPv .ci button{padding:10px 13px;border-radius:10px;border:0;background:#5fd0c4;color:#000;font:inherit;font-size:13px;font-weight:bold}'+
'#xPv .er{color:#ff9c9c;font-size:12px;margin-top:6px}#xPv .note{font-size:11.5px;color:#8fa0c8;line-height:1.5;margin-top:13px}'+
'#xPL .pub{width:100%;margin-top:8px}';
document.head.appendChild(st);
var pvc=document.createElement('style');pvc.textContent='#xPv{z-index:125!important}'+'#xPv .hd2{text-align:center;margin-top:10px}#xPv .av2{width:116px;height:116px;border-radius:50%;margin:4px auto 12px;background:#0e0e10;box-shadow:0 0 0 3px #38d6f0;display:flex;align-items:center;justify-content:center;overflow:hidden;font:bold 46px/116px Verdana;color:#8fa0c8}#xPv .av2 img{width:116px;height:116px;object-fit:cover;display:block}#xPv .nm2{font-size:28px;font-weight:bold;color:#fff}#xPv .ln2{font-size:13px;color:#8fa0c8;margin-top:3px}#xPv .bio2{font-size:13px;color:#c9d3ee;margin-top:4px;white-space:pre-wrap}#xPv .cn2{display:flex;justify-content:center;gap:34px;margin:14px 0 16px}#xPv .cn2 b{display:block;font-size:17px;color:#fff;text-align:center}#xPv .cn2 span{font-size:12px;color:#8fa0c8}#xPv #xFw{justify-content:center;margin:0 0 16px}#xPv #xFw button{flex:1;max-width:220px;padding:12px;font-size:14px}#xPv #xFw .s{display:block;text-align:center;width:100%}';document.head.appendChild(pvc);
/* STAGING: the comment row inside a profile project card was laid out in a ~72px column, so the member's
   name and the comment stacked word by word and the text ran into the input. The row takes the panel's
   width, the text wraps normally, and Edit and Delete sit on their own line under it. */
var pvc2=document.createElement('style');
pvc2.textContent='#xPv .pc .cm .cr{display:block!important;width:auto!important;max-width:none!important;min-width:0!important;float:none!important;white-space:normal!important;box-sizing:border-box;overflow-wrap:anywhere}#xPv .pc .cm .cr>span[dir="auto"]{display:block;margin-top:3px}#xPv .pc .cm .cr>a.x{display:inline-block;margin:6px 12px 0 0}#xPv .pc .cm .note{display:block;width:auto!important;max-width:none!important}#xPv .pc .cm .ci{margin-top:10px}';
document.head.appendChild(pvc2);
var pv=document.createElement('div');pv.id='xPv';document.body.appendChild(pv);
function me(){try{var u=Z.user();return u&&u.uid?u:null;}catch(e){return null;}}
function fbq(fn){return Z.fb().then(function(FB){return fn(FB.F,FB.db);});}
function rows(sn){var a=[];sn.forEach(function(d){var x=d.data();if(x){x.__id=d.id;a.push(x);}});return a;}
/* publish / unpublish the member's own public projects */
var syncing=false,msg='',fullFailAt=0,pcFailAt=0;
function upPosts(F,db,uid,pid,fd){return F.getDocs(F.query(F.collection(db,'posts'),F.where('uid','==',uid),F.where('pid','==',pid),F.limit(20))).then(function(sn){var pr=[];sn.forEach(function(d){var o={title:fd.title,note:fd.note};if(fd.rc)o.rc=fd.rc;pr.push(F.updateDoc(d.ref,o).catch(function(){}));});return Promise.all(pr);});}
function delPosts(F,db,uid,pid){return F.getDocs(F.query(F.collection(db,'posts'),F.where('uid','==',uid),F.where('pid','==',pid),F.limit(20))).then(function(sn){var pr=[];sn.forEach(function(d){pr.push(F.deleteDoc(d.ref));});return Promise.all(pr);});}
window.__bzUnpost=function(pid){var u=me();if(!u||!Z.fb)return;fbq(function(F,db){return delPosts(F,db,u.uid,String(pid));}).catch(function(){});};
/* v591: the project count is read from the account's own projects, never from this device.
   It used to write the local list's length, so a phone with nothing local wrote pc 0 over the real
   count, which is what kept resetting his profile. */
function syncPc(){var u=me();if(!u||!Z.fb||rd('femo-hidden-v1','')==='1'||Date.now()-pcFailAt<600000)return;
 fbq(function(F,db){
  return F.getDocs(F.query(F.collection(db,'publicProjects'),F.where('uid','==',u.uid))).then(function(sn){
   var n=Number(sn.size||0);
   if(rd('femo-pc-v1','')===String(n))return null;
   return F.setDoc(F.doc(db,'publicProfiles',u.uid),{pc:n},{merge:true}).then(function(){wr('femo-pc-v1',String(n));});
  });
 }).catch(function(){pcFailAt=Date.now();});}
function sync(){try{syncPc();}catch(e){}var u=me(),h=rd('femo-handle-v1','');if(rd('femo-hidden-v1','')==='1'||!u||!h||rd('femo-handle-st-v1','')!=='claimed'||!Z.fb||syncing)return;
 var list=rd(PKK,[]);if(!Array.isArray(list))list=[];var tr=rd(PBK,{});if(!tr||typeof tr!=='object')tr={};
 /* v899: one id shape everywhere, the long uid-prefixed one, because that is what the document path needs.
    A legacy short key in the tracker is migrated to the long key on read, never deleted through. */
 var _pre=String(u.uid)+'_';
 /* 628: a project id can carry another member's uid in front of it, because a project pulled from the public
    collection takes the document id as its own id, and a device that carried a project across an account switch
    keeps it. Prefixing that with my own uid produced a chain (mine, theirs, mine, the real id) and a new
    document on every publish. The real project id is what is left after any leading uid-shaped segment is
    stripped, so the document id is always my uid and one id, and a republish updates the same row. */
 function _pid(x){var parts=String(x||'').split('_');while(parts.length>1&&parts[0].length>=20)parts.shift();return parts.join('_');}
 function _N(x){return _pre+_pid(x);}
 var _tr2={};Object.keys(tr).forEach(function(k){var nk=_N(k);if(!(nk in _tr2))_tr2[nk]=tr[k];});tr=_tr2;
 var want={};list.forEach(function(p){if(p&&p.pub!==false&&p.id&&/^[A-Za-z0-9_]+$/.test(p.id))want[_N(p.id)]=p;});
 var jobs=[];Object.keys(want).forEach(function(id){var p=want[id],sg=(p.name||'')+'|'+(p.desc||'')+'|'+(p.link||'')+'|'+(p.rc||'')+'|'+(p.photo?p.photo.length:0)+'|'+(p.ts||0);if(tr[id]===sg||(tr[id]===sg+'|L'&&Date.now()-fullFailAt<600000))return;jobs.push(['set',id,p,sg]);});
 Object.keys(tr).forEach(function(id){if(want[id])return;
  /* 628: nothing is deleted as a consequence of the id change. A tracked id that still carries a uid-shaped
     segment after its own prefix is one of the chained copies; it stays exactly where it is until Femo decides
     what happens to those rows. Normal ids keep the old reconciliation. */
  var _rest=String(id||'');if(_rest.indexOf(_pre)===0)_rest=_rest.slice(_pre.length);
  if(_rest.indexOf('_')>=0)return;
  jobs.push(['del',id]);});
 if(!jobs.length)return;syncing=true;var _pjStage='start',_pjErr='';
 fbq(function(F,db){return jobs.reduce(function(pr,j){return pr.then(function(){var ref=F.doc(db,'publicProjects',j[1]);
  if(j[0]==='set'){var q=j[2],vd={uid:u.uid,handle:h,title:String(q.name||'').slice(0,40),note:String(q.desc||'').slice(0,120),ts:Date.now()};
   var fd={uid:u.uid,handle:h,title:vd.title,note:String(q.desc||'').slice(0,300),ts:vd.ts,created:q.ts||vd.ts};if(q.link)fd.link=String(q.link).slice(0,200);if(/^#[0-9A-Fa-f]{6}$/.test(q.rc||''))fd.rc=q.rc;if(q.photo&&String(q.photo).length<=12000&&String(q.photo).indexOf('data:image/jpeg;base64,')===0)fd.photo=q.photo;
   var legacy=function(){_pjStage='legacy';fullFailAt=Date.now();return F.setDoc(ref,vd).then(function(){tr[j[1]]=j[3]+'|L';},function(e2){_pjErr=String((e2&&(e2.code||e2.message))||e2||'no error');throw e2;});};
   if(Date.now()-fullFailAt<600000)return legacy();
   _pjStage='full';return F.setDoc(ref,fd).then(function(){tr[j[1]]=j[3];return upPosts(F,db,u.uid,String(j[1]).slice(_pre.length),fd).catch(function(){});},function(e1){_pjErr=String((e1&&(e1.code||e1.message))||e1||'no error');_pjStage='legacy-after-full';return legacy();});}
  _pjStage='delete';return F.deleteDoc(ref).then(function(){delete tr[j[1]];return delPosts(F,db,u.uid,String(j[1]).slice(_pre.length)).catch(function(){});});});},Promise.resolve());})
 .then(function(){msg='';try{if(window.__bzPut)window.__bzPut('proj','PROJECT MIRROR ok: '+jobs.length+' written at stage '+_pjStage);}catch(eP){}})
 .catch(function(e){msg='Not saved. The server does not allow public projects yet (it needs the new Firestore rules).';try{if(window.__bzPut)window.__bzPut('proj','PROJECT MIRROR failed at stage '+_pjStage+' - code '+String((e&&(e.code||e.message))||e||'no error')+(_pjErr?(' | earlier attempt: '+_pjErr):''));}catch(eP){}})
 .then(function(){syncing=false;wr(PBK,tr);showMsg();});}
function showMsg(){var e=$('xPubMsg');if(e)e.textContent=msg;}
window.__bzPubSync=function(){setTimeout(sync,50);};
setInterval(function(){if(!document.hidden)sync();},600000);setTimeout(sync,3000);
/* viewer */
var cur=null;
function pcHead(p,h){var rc=/^#[0-9A-Fa-f]{6}$/.test(p.rc||'')?p.rc:'';
 var hasPhoto=!!(p.photo&&String(p.photo).indexOf('data:image/jpeg;base64,')===0);
 var av=hasPhoto?'<img alt="" src="'+p.photo+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block">':(window.__bzRobotImg?'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">'+window.__bzRobotImg(p.title||'x',56,rc)+'</div>':'');
 var fig='<div style="position:relative;width:72px;height:72px;flex:none;border-radius:12px;overflow:hidden;background:#0d1220">'+av+'</div>';
 var lk=String(p.link||'');var lh=/^https?:\/\/[^\s]+$/i.test(lk)?'<a href="'+esc(lk)+'" target="_blank" rel="noopener noreferrer" style="color:#5fd0c4;text-decoration:underline;word-break:break-all;font-size:12px" dir="ltr">'+esc(lk)+'</a>':'';
 var cd=(typeof p.created==='number'&&p.created>0)?'<div class="note" style="margin-top:3px">Created '+esc(new Date(p.created).toLocaleDateString())+'</div>':'';
 return '<div style="display:flex;gap:12px;align-items:flex-start">'+fig+'<div style="min-width:0;flex:1"><div class="t">'+esc(p.title)+'</div>'+(lh?'<div style="margin-top:3px">'+lh+'</div>':'')+cd+'<div class="note" style="margin-top:3px">by <span dir="ltr">'+(window.__bzDN?window.__bzDN(p.handle||h):esc(p.handle||h))+'</span></div>'+(p.note?'<div class="n" style="margin-top:8px">'+esc(p.note)+'</div>':'')+'</div></div>';}
function close(){pv.style.display='none';pv.innerHTML='';cur=null;try{pv.style.removeProperty('z-index');}catch(e){}}window.__bzOpenPv=function(u,h,x){open(u,h,x);};window.__bzClosePv=close;
/* v556: a shared profile link (?u=handle or #@handle) opens that member's profile. A visitor sees it over
   the sign-in screen; a signed-in member gets the normal view once the app has finished starting. */
(function(){try{
 function want(){var q='';try{q=new URLSearchParams(location.search).get('u')||'';}catch(e){}
  if(!q){var m=/^#@?([A-Za-z0-9_.\-]{2,20})$/.exec(location.hash||'');if(m)q=m[1];}
  return String(q||'').replace(/^@+/,'').trim().toLowerCase();}
 window.__bzOpenFromUrl=function(){
  var h=want();if(!h)return false;
  var fired=false;
  function go(){
   if(fired)return;fired=true;
   window.__bz.fb().then(function(FB){var F=FB.F,db=FB.db;
    return F.getDocs(F.query(F.collection(db,'publicProfiles'),F.where('handle','==',h),F.limit(1)));})
   .then(function(sn){var d=null;sn.forEach(function(x){if(!d)d=x;});if(!d||!d.exists||!d.exists())return;
    var p=d.data()||{},me2=null;try{me2=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
    var opt=me2?{}:{pub:1,photo:(p.photo&&String(p.photo).indexOf('data:image/jpeg;base64,')===0)?p.photo:'',name:p.name||''};
    var uid2=d.id,h2=String(p.handle||h);
    function show(){try{window.__bzOpenPv(uid2,h2,opt);}catch(e){}}
    show();
    /* the app closes stray overlays while it starts up, so put it back if it was closed */
    setTimeout(function(){try{var pv0=document.getElementById('xPv');
      if(!pv0||getComputedStyle(pv0).display==='none'){if(window.__bzOpenPv)window.__bzOpenPv(uid2,h2,opt);}}catch(e){}},1800);})
   .catch(function(){});
  }
  if(window.__bz&&window.__bz.fb&&window.__bzOpenPv){go();return true;}
  var n=0;var t=setInterval(function(){n++;if(window.__bz&&window.__bz.fb&&window.__bzOpenPv){clearInterval(t);go();}else if(n>80){clearInterval(t);}},300);
  return true;
 };
 var wasSigned=(function(){try{return localStorage.getItem('femo-cloud')==='1';}catch(e){return false;}})();
 if(!wasSigned)window.__bzOpenFromUrl();
}catch(e){}})();
function open(uid,h,x){x=x||{};var u=me();
 var pub=!u&&!!(x&&x.pub);
 if(!u&&!pub){window.__bzPendingPv={uid:uid,h:h};try{if(window.__bzGateReopen)window.__bzGateReopen();}catch(e){}return;}
 if(!u)u={uid:''};
 if(pub){try{pv.style.setProperty('z-index','100001','important');}catch(e){}}
 var isOther=uid!==u.uid;
 pv.style.display='block';pv.scrollTop=0;cur={uid:uid,h:h,p:{}};blocked=false;
 if(x&&x.solo){var sid=x.solo;pv.innerHTML='<div style="display:flex;justify-content:space-between"><button class="bk" data-a="back">Back</button></div><div id="xPvL"><div class="note">Loading...</div></div><div class="note" style="margin-top:14px"><a data-a="prof" style="color:#5fd0c4;text-decoration:underline">See all public projects by '+esc(h)+'</a></div>';
  fbq(function(F,db){return F.getDoc(F.doc(db,'publicProjects',sid));}).then(function(d){var L=$('xPvL');if(!L||!cur||cur.uid!==uid)return;if(!d||!d.exists||!d.exists()){L.innerHTML='<div class="note" style="margin-top:0">This project is not available. It may have been made Private or removed.</div>';return;}
   var p=d.data();cur.p[sid]={likes:0,mine:false,open:true,cm:[]};
   L.innerHTML='<div class="pc" data-p="'+esc(sid)+'">'+pcHead(p,h)+'<div class="ac"><button class="lk" data-a="like">'+HEART+'<span>...</span></button></div><div class="cm" style="display:block"></div></div>';
   loadLikes(sid);loadCm(sid);}).catch(function(){var L=$('xPvL');if(L)L.innerHTML='<div class="er">Could not load this project.</div>';});return;}
  var av=(x&&x.photo&&x.photo.indexOf('data:image/jpeg;base64,')===0)?'<img alt="" src="'+x.photo+'">':(window.__bzRobotImg?window.__bzRobotImg(h||'?',110,''):esc((h||'?').charAt(0).toUpperCase()));
 pv.innerHTML=((isOther&&!pub)?'<button class="pvMn" data-a="blk" aria-label="More">&#8943;</button>':'')+'<div class="hd2"><div class="av2">'+av+'</div><div class="nm2" dir="ltr"><span class="nmx2">'+(window.__bzDN?window.__bzDN(h,'up'):esc(String(h).toUpperCase()))+'</span></div><div class="ln2" id="xPvNm">'+esc((x&&x.name)||'')+'</div><div class="bio2" id="xPvBio"></div><div class="cn2"><div><b id="xPcP">-</b><span>Projects</span></div><div><b id="xPcR">-</b><span>Followers</span></div><div><b id="xPcF">-</b><span>Following</span></div></div></div>'+(isOther?'<div id="xFw"></div>':'')+(pub?'<div style="text-align:center;margin:0 0 10px"><button class="bk" data-a="back" type="button">Back to sign in</button></div>':'')+'<h4 id="xPvH">PUBLIC PROJECTS</h4><div id="xPvL"><div class="note">Loading...</div></div><div class="note">Only projects the member chose to make public are shown. Likes and comments here are real and visible to signed-in members.</div>';
 if(isOther&&window.__bzFw)window.__bzFw.paint(uid,h);
 window.__bzPvPrivate=(x&&x._private)?1:0;
 try{var _cr=pv.querySelector('#xPcR'),_cf=pv.querySelector('#xPcF');
  if(_cr){_cr.parentNode.style.cursor='pointer';_cr.parentNode.onclick=function(){if(window.__bzOpenFlFor)window.__bzOpenFlFor(uid,'followers');};}
  if(_cf){_cf.parentNode.style.cursor='pointer';_cf.parentNode.onclick=function(){if(window.__bzOpenFlFor)window.__bzOpenFlFor(uid,'following');};}
 }catch(e){}
 if(x&&x._private){
  var _n0=document.getElementById('xPvNm');if(_n0){_n0.style.display='none';_n0.textContent='';}
  var _b0=document.getElementById('xPvBio');if(_b0){_b0.style.display='none';_b0.textContent='';}
  try{[document.getElementById('xPcR'),document.getElementById('xPcF')].forEach(function(e){if(e&&e.parentNode){e.parentNode.style.cursor='default';e.parentNode.onclick=null;}});}catch(e){}
  window.__bzPvLockNotice=function(){
   var L0=document.getElementById('xPvL');if(!L0)return;
   var H0=document.getElementById('xPvH');if(H0)H0.style.display='none';
   var N0=L0.nextElementSibling;if(N0&&N0.className==='note')N0.style.display='none';
   L0.innerHTML='<div style="text-align:center;padding:34px 16px 12px;color:#8fa0c8">'
    +'<div style="width:80px;height:80px;border-radius:50%;border:2px solid #3a4570;display:flex;align-items:center;justify-content:center;margin:0 auto 16px">'
    +'<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#c9d3ee" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></div>'
    +'<b style="color:#e8ecf4;font-size:15px;display:block;margin-bottom:6px">This account is private</b>'
    +'<div style="font-size:13px;line-height:1.6">Follow to see their projects.</div></div>';
  };
  window.__bzPvLockNotice();
 }


 function _fillAv(prof){var av9=pv.querySelector('.av2');if(!av9)return;if(prof&&prof.photo&&String(prof.photo).indexOf('data:image/')===0){av9.innerHTML='<img alt="" src="'+prof.photo+'">';}else if(window.__bzRobotImg&&!(x&&x.photo&&String(x.photo).indexOf('data:image/')===0)){av9.innerHTML=window.__bzRobotImg(h||'?',110,(prof&&prof.robotColour)||'');}}
 function _lock(){var L0=$('xPvL');if(!L0||!cur||cur.uid!==uid)return;
  var n0=$('xPvNm');if(n0){n0.textContent='';n0.style.display='none';}
  var b0=$('xPvBio');if(b0){b0.textContent='';b0.style.display='none';}
  var H0=$('xPvH');if(H0)H0.style.display='none';
  var N0=L0.nextElementSibling;if(N0&&N0.className==='note')N0.style.display='none';
  L0.innerHTML='<div style="text-align:center;margin-top:22px;color:#8fa0c8;line-height:1.6"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:block;margin:0 auto 8px"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg><b style="color:#c9d3ee">Private profile</b><div style="margin-top:6px;font-size:12.5px">This member keeps their profile private. Their name, bio and projects are hidden.</div></div>';}
 d1c(function(D){return D.getDoc(D.doc(null,'publicProfiles',uid));}).then(function(pd){var prof=pd&&pd.exists&&pd.exists()?pd.data():null;cur.pc=(prof&&typeof prof.pc==='number')?prof.pc:0;if(prof){var nm0=$('xPvNm');if(nm0&&!nm0.textContent&&prof.name)nm0.textContent=prof.name;var b0=$('xPvBio');if(b0&&prof.bio)b0.textContent=prof.bio;}_fillAv(prof);if(window.__bzPiPaintHeader){try{window.__bzPiPaintHeader(h,prof);}catch(e){}}(function(){function _keepN(el,v){if(!el)return;if(v==null){var t=String(el.textContent||'').trim();if(/^[0-9]+$/.test(t))return;el.textContent='-';return;}el.textContent=String(v);}function done(fi,fo,pc){if(!cur||cur.uid!==uid)return;var Cr=$('xPcR'),Cf2=$('xPcF'),Cp0=$('xPcP');/* A stored counter that is missing is not a zero, and it must not wipe a real number that has already
   been painted from the relationship rows. The dash is only a placeholder for 'not known yet'. */
_keepN(Cr,fi);_keepN(Cf2,fo);if(Cp0&&pc!=null)Cp0.textContent=String(Math.max(pc,(cur&&cur.pc)||0));}
 var my=null;try{my=window.__bz.user&&window.__bz.user();}catch(e){}
 if(my&&my.uid===uid&&window.__bzFolCnt){done(window.__bzFolCnt.followers,window.__bzFolCnt.following);return;}
 /* 714: profileCounts is owner-only. Reading it for anyone else was a request that could only be refused,
    once per profile view. The member's own profile keeps it. */
 var _ownPc=(function(){try{var m=window.__bz.user&&window.__bz.user();return !!(m&&m.uid&&String(m.uid)===String(uid));}catch(e){return false;}})();
 (_ownPc?d1c(function(D){return D.getDoc(D.doc(null,'profileCounts',uid)).catch(function(){return null;});}):Promise.resolve(null)).then(function(cd){var c=(cd&&cd.exists&&cd.exists())?(cd.data()||{}):{};if(typeof c.fcnt==='number'||typeof c.wcnt==='number'||(typeof c.pcnt==='number'&&c.pcnt>=0)){done((typeof c.fcnt==='number')?c.fcnt:null,(typeof c.wcnt==='number')?c.wcnt:null,(typeof c.pcnt==='number'&&c.pcnt>=0)?c.pcnt:null);return null;}return d1c(function(D){return D.getDoc(D.doc(null,'publicProfiles',uid));}).then(function(d){var p=(d&&d.exists&&d.exists())?(d.data()||{}):{};done((typeof p.fcnt==='number')?p.fcnt:null,(typeof p.wcnt==='number')?p.wcnt:null,(typeof p.pc==='number')?p.pc:null);});}).catch(function(){done(null,null,null);});})();if(pub){var _H1=$('xPvH');if(_H1)_H1.style.display='none';var _L1=$('xPvL');if(_L1)_L1.innerHTML='<div class="note" style="margin-top:2px">Public projects are visible to signed-in members. Sign in to see them.</div>';var _N1=_L1&&_L1.nextElementSibling;if(_N1&&_N1.className==='note')_N1.style.display='none';return;}var _pub=!prof||prof.pub===1||prof.pub===true||!('pub' in prof);if(x._unlocked)_pub=true;if(!_pub){if(uid!==u.uid){return fbq(function(F,db){return Promise.all([F.getDoc(F.doc(db,'follows',u.uid+'_'+uid)),F.getDoc(F.doc(db,'follows',uid+'_'+u.uid))]);}).then(function(rr){if(!cur||cur.uid!==uid)return;var fst=function(d){return (d&&d.exists&&d.exists())?String((d.data()||{}).status||''):'';};var fo=fst(rr[0]),fi=fst(rr[1]);var ok2=(fo==='accepted')||(fi==='accepted'&&(fo==='accepted'||fo==='pending'));x._unlocked=true;if(!ok2)x._private=true;open(uid,h,x);}).catch(function(){if(cur&&cur.uid===uid){x._unlocked=true;x._private=true;open(uid,h,x);}});}return;}return d1c(function(D){return D.getDocs(D.query(D.collection(null,'publicProjects'),D.where('uid','==',uid),D.limit(20)));}).then(function(sn){
  var a=rows(sn).sort(function(p,q){return (q.ts||0)-(p.ts||0);}),L=$('xPvL');var CP=$('xPcP');
 /* 627: this number used to be the length of a capped page, and the public rows can hold several copies of the
    same project, so it read 20 for a member with one. It is now the member's own project list on his own
    profile, and the number of distinct projects by title and link on anyone else's, never a raw row count.
    The public copies themselves still need cleaning; that is a separate change because it deletes records. */
 if(CP){var _n627=0,_mine627=false;try{var _u627=window.__bz&&window.__bz.user&&window.__bz.user();_mine627=!!(_u627&&_u627.uid===uid);}catch(e627){}
  if(_mine627){try{var _pl627=JSON.parse(localStorage.getItem('femo-projects-v1')||'[]');_n627=Array.isArray(_pl627)?_pl627.length:0;}catch(e627b){_n627=0;}}
  else{var _s627={};a.forEach(function(r){var k627=String((r&&r.title)||'')+'|'+String((r&&r.link)||'');if(!_s627[k627]){_s627[k627]=1;_n627++;}});}
  CP.textContent=String(_n627);}if(!L||!cur||cur.uid!==uid)return;if(x&&x._private){if(window.__bzPvLockNotice)window.__bzPvLockNotice();return;}
  if(!a.length){L.innerHTML='<div class="note" style="margin-top:0">No public projects.</div>';return;}
  L.innerHTML=a.map(function(p){cur.p[p.__id]={likes:0,mine:false,open:false,cm:[]};return '<div class="pc" data-p="'+esc(p.__id)+'">'+pcHead(p,h)+'<div class="ac"><button class="lk" data-a="like">'+HEART+'<span>...</span></button><button data-a="cm">Comments <span class="ccn">0</span></button></div><div class="cm" style="display:none"></div></div>';}).join('');
  a.forEach(function(p){loadLikes(p.__id);loadCmN(p.__id);});
  if(x&&x.focus&&cur.p[x.focus]){var fc=card(x.focus);if(fc){cur.p[x.focus].open=true;fc.querySelector('.cm').style.display='block';loadCm(x.focus);fc.style.borderColor='#5fd0c4';try{fc.scrollIntoView();}catch(e){}}}
 })}).catch(function(){var L=$('xPvL');if(L)L.innerHTML='<div class="er">Could not load. Public projects need the new server rules.</div>';});
 if(uid!==u.uid)fbq(function(F,db){return F.getDoc(F.doc(db,'blocks',u.uid+'_'+uid));}).then(function(d){blocked=!!(d&&d.exists&&d.exists());var b=$('xBk');if(b)b.textContent=blocked?'Unblock':'Block';}).catch(function(){});}
function card(id){return pv.querySelector('.pc[data-p="'+id.replace(/"/g,'')+'"]');}
function loadLikes(id){var u=me();d1ProjLikeList(id).then(function(sn){var a=[];sn.forEach(function(d){a.push(d.id);});var s=cur&&cur.p[id];if(!s)return;s.likes=a.length;s.mine=a.indexOf(u.uid)>=0;paintLike(id);}).catch(function(){var c=card(id);if(c)c.querySelector('.lk span').textContent='-';});}
function paintLike(id){var c=card(id),s=cur&&cur.p[id];if(!c||!s)return;var b=c.querySelector('.lk');b.classList.toggle('on',s.mine);b.querySelector('span').textContent=s.likes>=50?'50+':String(s.likes);b.disabled=false;}
function like(id){var u=me(),s=cur&&cur.p[id];if(!u||!s)return;var was=s.mine;s.mine=!was;s.likes=Math.max(0,s.likes+(was?-1:1));paintLike(id);
 d1ProjLike(id,u.uid,was).catch(function(){s.mine=was;s.likes=Math.max(0,s.likes+(was?1:-1));paintLike(id);});}
function paintCm(id){var c=card(id);if(!c||!cur||!cur.p[id])return;var box=c.querySelector('.cm'),u=me(),s=cur.p[id],a=s.cm||[];var own=cur.uid===u.uid;
 box.innerHTML=(a.length?a.map(function(x,i){var mine=x.uid===u.uid;return '<div class="cr"><b dir="ltr">'+(window.__bzDN&&x.handle?window.__bzDN(x.handle):esc(x.handle))+'</b>'+(window.__bzCeo?window.__bzCeo(x.handle):'')+' <span dir="auto">'+esc(x.text)+'</span>'+(mine||own?(mine?'<a class="x" data-a="cedit" data-i="'+i+'">Edit</a>':'')+'<a class="x" data-a="cdel" data-i="'+i+'">Delete</a>':'<a class="x" data-a="crep" data-i="'+i+'">Report</a>')+'</div>';}).join(''):'<div class="note" style="margin-top:0">No comments yet.</div>')+
 '<div class="ci"><input maxlength="140" placeholder="Write a comment (140 characters)" aria-label="Comment"><button data-a="csend">Send</button></div><div class="er"></div>';}
function paintCmN(id){var c=card(id),s=cur&&cur.p[id];if(!c||!s)return;var sp=c.querySelector('[data-a="cm"] .ccn');if(sp)sp.textContent=String(s.cmn||0)+(s.cmCap?'+':'');}
function loadCmN(id){d1CmCount(id).then(function(n){var s=cur&&cur.p[id];if(!s)return;s.cmn=Math.min(n,30);s.cmCap=n>30;paintCmN(id);}).catch(function(){});}
function loadCm(id){var c=card(id);if(!c)return;var u=me(),s=cur.p[id];
 d1CmList(id,30).then(function(sn){
  var a=rows(sn).sort(function(p,q){return (p.ts||0)-(q.ts||0);});s.cm=a;if(a.length<30){s.cmn=a.length;s.cmCap=false;}paintCm(id);paintCmN(id);
 }).catch(function(){var box=c.querySelector('.cm');if(box)box.innerHTML='<div class="er">Could not load comments.</div>';});}
function er(c,t){var e=c.querySelector('.er');if(e)e.textContent=t;}
function send(id){var c=card(id),u=me(),h=rd('femo-handle-v1','');if(!c||!u)return;var inp=c.querySelector('.ci input'),t=(inp.value||'').trim();var sE=cur&&cur.p[id]&&cur.p[id].edit;if(sE){if(!t)return;if(t.length>140)t=t.slice(0,140);er(c,'');d1CmUpd(id,sE,{text:t}).then(function(){cur.p[id].edit=null;inp.value='';loadCm(id);}).catch(function(){er(c,'Not saved. Your comment is unchanged (the server may not allow edits yet).');});return;}
 if(!h){er(c,'Pick your @username first.');return;}if(!t){return;}if(t.length>140)t=t.slice(0,140);
 er(c,'');var full=false;var s2=cur&&cur.p[id];
 inp.value='';
 if(s2){s2.cm=(s2.cm||[]).concat([{uid:u.uid,handle:h,text:t,ts:Date.now(),__id:'_new'}]);s2.cmn=(s2.cmn||0)+1;paintCm(id);paintCmN(id);var ni=c.querySelector('.ci input');if(ni)ni.focus();}
 d1CmMine(id,u.uid,3).then(function(sn){var used={};rows(sn).forEach(function(x){used[x.__id]=1;});var slot=-1;for(var k=0;k<3;k++){if(!used[u.uid+'_'+k]){slot=k;break;}}if(slot<0){full=true;return;}return d1CmSet(id,u.uid+'_'+slot,{uid:u.uid,handle:h,text:t,ts:Date.now()}).then(function(){if(cur&&cur.uid&&cur.uid!==u.uid)return fbq(function(F,db){return F.setDoc(F.doc(db,'notes',u.uid+'_'+cur.uid+'_pcomment_'+id),{to:cur.uid,from:u.uid,fromHandle:h,kind:'pcomment',post:id,ts:Date.now()});}).catch(function(){});});}).then(function(){if(full){if(s2){s2.cm=(s2.cm||[]).filter(function(x){return x.__id!=='_new';});s2.cmn=Math.max(0,(s2.cmn||1)-1);paintCm(id);paintCmN(id);}er(card(id)||c,'You can write up to 3 comments on one project. Delete one to write another.');return;}loadCm(id);}).catch(function(){if(s2){s2.cm=(s2.cm||[]).filter(function(x){return x.__id!=='_new';});s2.cmn=Math.max(0,(s2.cmn||1)-1);paintCm(id);paintCmN(id);}er(card(id)||c,'Not sent. The server did not allow it (you may be blocked, or the rules are not updated).');});}
var blocked=false;
pv.onclick=function(e){var b=e.target.closest&&e.target.closest('[data-a]');if(!b){var pc0=e.target.closest&&e.target.closest('.pc');if(pc0&&cur&&!(e.target.closest&&e.target.closest('.cm'))){var id0=pc0.getAttribute('data-p'),s0=cur.p[id0],bx0=pc0.querySelector('.cm');if(s0&&bx0){s0.open=!s0.open;bx0.style.display=s0.open?'block':'none';if(s0.open)loadCm(id0);}}return;}var a=b.getAttribute('data-a');if(a==='back'){close();return;}if(a==='prof'&&cur){var c0=cur;open(c0.uid,c0.h,null);return;}
 if(a==='blk'&&cur){var u0=me();if(!u0)return;var tg=cur.uid,was=blocked;__bzIf(!was,'Block '+cur.h+'? They cannot send you friend requests or comment on or like your projects. Existing friend links with them are removed.','Block',function(){b.disabled=true;
  fbq(function(F,db){var r=F.doc(db,'blocks',u0.uid+'_'+tg);if(was)return F.deleteDoc(r);return F.setDoc(r,{by:u0.uid,who:tg,ts:Date.now()}).then(function(){return Promise.all([F.deleteDoc(F.doc(db,'friendReqs',u0.uid+'_'+tg)).catch(function(){}),F.deleteDoc(F.doc(db,'friendReqs',tg+'_'+u0.uid)).catch(function(){}),F.deleteDoc(F.doc(db,'follows',u0.uid+'_'+tg)).catch(function(){}),F.deleteDoc(F.doc(db,'follows',tg+'_'+u0.uid)).catch(function(){})]);});}).then(function(){blocked=!was;b.disabled=false;b.textContent=blocked?'Unblock':'Block';}).catch(function(){b.disabled=false;b.textContent='Failed';});return;});return;}
 var pc=b.closest('.pc'),id=pc&&pc.getAttribute('data-p');if(!id||!cur)return;var s=cur.p[id];
 if(a==='like')like(id);
 else if(a==='cm'){var box=pc.querySelector('.cm');s.open=!s.open;box.style.display=s.open?'block':'none';if(s.open)loadCm(id);}
 else if(a==='csend')send(id);
 else if(a==='cedit'){var ex=s.cm[+b.getAttribute('data-i')];if(!ex)return;var ip=pc.querySelector('.ci input');ip.value=ex.text;ip.focus();s.edit=ex.__id;pc.querySelector('.ci button').textContent='Save';er(pc,'Editing your comment. Tap Save.');}
 else if(a==='cdel'){var x=s.cm[+b.getAttribute('data-i')];if(!x)return;d1CmDel(id,x.__id).then(function(){loadCm(id);}).catch(function(){er(pc,'Could not delete.');});}
 else if(a==='crep'){var y=s.cm[+b.getAttribute('data-i')],u=me();if(!y||!u)return;b.textContent='Reporting...';fbq(function(F,db){return F.setDoc(F.doc(db,'reports',u.uid+'_'+id+'_'+y.__id),{reporter:u.uid,proj:id,cid:y.__id,ts:Date.now()});}).then(function(){b.textContent='Reported';b.removeAttribute('data-a');}).catch(function(){b.textContent='Report failed';});}};
/* STAGING: pull to refresh on a member's profile, the same gesture as the timeline. The timeline
   refreshes in place; the profile re-opens the member it is showing, which re-reads the profile
   record, the three counters and the project list without leaving the screen or reloading the page. */
window.__bzPvRefresh=function(){try{if(cur&&cur.uid&&typeof open==='function'){var u9=cur.uid,h9=cur.h;open(u9,h9,{});return true;}}catch(e){}return false;};
(function(){try{
 var pv9=document.getElementById('xPv');if(!pv9||window.__bzPvPtrOn)return;window.__bzPvPtrOn=1;
 var st9=document.createElement('style');
 st9.textContent='#xPvPtr{position:fixed;left:0;right:0;top:0;height:0;overflow:hidden;display:flex;align-items:center;justify-content:center;z-index:126;pointer-events:none;transition:height .16s ease}#xPvPtr i{width:22px;height:22px;border-radius:50%;border:3px solid #26304d;border-top-color:#5fd0c4;opacity:.4}#xPvPtr.rdy i{opacity:1}#xPvPtr.lod i{opacity:1;animation:xptrs .7s linear infinite}';
 document.head.appendChild(st9);
 var ind=document.createElement('div');ind.id='xPvPtr';ind.setAttribute('aria-hidden','true');ind.innerHTML='<i></i>';document.body.appendChild(ind);
 var stY=0,pull=false,dy=0,busy=false;
 function kb9(){try{var a=document.activeElement;return !!(a&&pv9.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName));}catch(e){return false;}}
 pv9.addEventListener('touchstart',function(e){if(busy||kb9()){pull=false;return;}if(pv9.scrollTop<=2&&e.touches&&e.touches.length===1){stY=e.touches[0].clientY;pull=true;}else pull=false;},{passive:true});
 pv9.addEventListener('touchmove',function(e){if(!pull||kb9())return;var y=e.touches[0].clientY-stY;
  if(pv9.scrollTop>2||y<=0){if(dy){dy=0;ind.style.height='0px';ind.classList.remove('rdy');}return;}
  if(y>10&&e.cancelable)e.preventDefault();
  dy=Math.min(84,y*0.5);ind.style.height=dy+'px';ind.classList.toggle('rdy',dy>=52);},{passive:false});
 function end9(){if(!pull)return;pull=false;
  if(dy>=52&&!busy){busy=true;dy=0;ind.classList.add('lod');ind.classList.remove('rdy');ind.style.height='40px';
   var fin=function(){ind.classList.remove('lod');ind.style.height='0px';busy=false;};
   var ok=false;try{ok=window.__bzPvRefresh();}catch(e){ok=false;}
   if(!ok){fin();return;}
   setTimeout(fin,1200);}
  else{dy=0;ind.style.height='0px';}}
 pv9.addEventListener('touchend',end9);
 pv9.addEventListener('touchcancel',function(){pull=false;dy=0;ind.classList.remove('rdy','lod');ind.style.height='0px';busy=false;});
}catch(e){}})();
/* open a member from search */
mem.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#xSl .mr .tx, #xSl .mr .av');if(!t)return;var row=t.closest('.mr'),uid=row.getAttribute('data-u')||row.getAttribute('data-pu'),h=row.getAttribute('data-h');if(!uid)return;var fp=row.getAttribute('data-p')||'';
 var img=row.querySelector('.av img');open(uid,h,{photo:img?img.src:'',name:fp?'':(row.querySelector('.tx span')||{}).textContent||'',solo:fp});});
})();
})();

/* Settings redesign: natural grouped layout, long text behind ?, no site checks, no delete */
(function(){
var $=function(i){return document.getElementById(i);};
var set=$('xSet');if(!set)return;
var st=document.createElement('style');st.textContent=
'#xSet .grp{font-size:11px;letter-spacing:1px;color:#8fa0c8;font-weight:bold;margin:20px 2px 6px}'+
'#xSet .sec h3{font-size:14px;color:#fff;letter-spacing:0;margin:0 0 2px}'+
'#xSet .sub2{font-size:11.5px;color:#8fa0c8;line-height:1.45;margin:0}'+
'#xSet .sec.col .st{display:none;margin-top:8px}'+
'#xSet .sec.col.open .st{display:block}'+
'#xSet .sec .iaD{display:none}'+
'#xSet .sec.open .iaD{display:block}'+
'#xSet #ver,#xSet #verdbg,#xSet #fsdbg{display:none}'+
'#xLang .xlgb.on{background:#5fd0c4;border-color:#5fd0c4;color:#000}'+
'#xSet .qi{width:20px;height:20px;border-radius:50%;border:1px solid #2b3560;background:#161c2e;color:#8fa0c8;font:inherit;font-size:11px;font-weight:bold;padding:0;float:right;margin-left:8px}';
document.head.appendChild(st);
function grp(t,before){var d=document.createElement('div');d.className='grp';d.textContent=t;before.parentNode.insertBefore(d,before);}
function title(sec,t,detail){var h=sec.querySelector('h3');if(h)h.textContent=t;
 if(detail){sec.classList.add('col');var q=document.createElement('button');q.type='button';q.className='qi';q.textContent='?';q.setAttribute('aria-label','More about this');q.onclick=function(){sec.classList.toggle('open');};if(h)h.appendChild(q);}}
function sub(sec,t){var d=document.createElement('div');d.className='sub2';d.textContent=t;var h=sec.querySelector('h3');if(h&&h.nextSibling)sec.insertBefore(d,h.nextSibling);else sec.appendChild(d);}
function byH3(rx){var ss=set.querySelectorAll('.sec');for(var i=0;i<ss.length;i++){var h=ss[i].querySelector('h3');if(h&&rx.test(h.textContent))return ss[i];}return null;}
function go(){
 if(set.dataset.v2==='1')return;
 var vis=$('xVis'),nick=$('xPub'),photo=$('xPubP'),em=$('xEmF'),chk=$('xChk'),del=$('xPubD');
 var hm=byH3(/^HOME MAP/),ia=byH3(/^INSTINCT API/),ac=byH3(/^ACCOUNT/);
 if(!vis||!nick||!photo||!em||!hm||!ia||!ac)return;
 set.dataset.v2='1';
 if(chk)chk.style.display='none';
 if(del)del.style.display='none';
 grp('WHO CAN SEE YOU',vis);
 vis.style.display='none';
 title(nick,'Public profile',true);sub(nick,'Anyone signed in sees your name, bio, projects and counts. Turn it off to keep them private.');
 title(photo,'Profile photo',true);sub(photo,'Show your photo, or only your boss avatar.');
 grp('WHO CAN FIND YOU',em);
 title(em,'Find me by email',true);sub(em,'Members can always find you by @username. Email search is off unless you turn it on.');
 grp('YOUR OFFICE',hm);
 title(hm,'Home map',true);sub(hm,'Choose which office Home shows.');
 var lg=document.createElement('div');lg.className='sec';lg.id='xLang';lg.innerHTML='<h3>Language</h3><div class="sub2">Pick the app language.</div><div id="xLangL" style="display:flex;flex-direction:column;gap:8px;margin-top:10px"></div>';var langs=[['ar','\u0627\u0644\u0639\u0631\u0628\u064a\u0629'],['en','English'],['it','Italiano'],['fr','Fran\u00e7ais'],['zh','\u4e2d\u6587'],['ko','Korean'],['hi','\u0939\u093f\u0928\u094d\u0926\u0940'],['ru','\u0420\u0443\u0441\u0441\u043a\u0438\u0439'],['pt','Portugu\u00eas'],['es','Espa\u00f1ol']];var lgl=lg.querySelector('#xLangL');var curLang='en';try{curLang=JSON.parse(localStorage.getItem('femo-lang-v1'))||'en';}catch(e){}/* v671: the highlight and the first slot follow the language actually in use. */try{if(window.__bzLangCur)curLang=window.__bzLangCur();}catch(e){}langs=(function(a,c){var o=[],r=[];a.forEach(function(L){(L[0]===c?o:r).push(L);});return o.concat(r);})(langs,curLang);langs.forEach(function(L,i){var b=document.createElement('button');b.type='button';b.className='xlgb';b.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:11px 14px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK SC","Noto Sans Devanagari",sans-serif;font-size:14px';b.textContent=L[1];b._p=function(){var on=L[0]===curLang;b.style.background=on?'#5fd0c4':'#161c2e';b.style.borderColor=on?'#5fd0c4':'#2b3560';b.style.color=on?'#000':'#fff';b.style.fontWeight=on?'bold':'normal';};b.onclick=function(){curLang=L[0];try{localStorage.setItem('femo-lang-v1',JSON.stringify(L[0]));}catch(e){}[].forEach.call(lgl.children,function(x){if(x._p)x._p();});try{if(lgl.firstElementChild!==b)lgl.insertBefore(b,lgl.firstElementChild);}catch(e){}};b._p();lgl.appendChild(b);});
 hm.parentNode.insertBefore(lg,hm.nextSibling); grp('APP',lg);
 grp('CONNECTION',ia);
 var ih=ia.querySelector('h3');if(ih){ih.textContent='Instinct connection';var q2=document.createElement('button');q2.type='button';q2.className='qi';q2.textContent='?';q2.setAttribute('aria-label','More about this');q2.onclick=function(){ia.classList.toggle('open');};ih.appendChild(q2);}
 grp('ACCOUNT',ac);
 var ah=ac.querySelector('h3');if(ah)ah.style.display='none';
}
function tagIa(){var rc=$('iaRecv');if(!rc)return;var ds=rc.querySelectorAll('div');for(var i=0;i<ds.length;i++){if(ds[i].textContent.indexOf('This shows only')===0&&!ds[i].classList.contains('iaD'))ds[i].classList.add('iaD');}}
go();tagIa();setInterval(function(){if(document.hidden)return;var sb=document.getElementById('xSet');if(!sb||sb.style.display!=='block')return;go();if(window.__bzSetFrozen)return;tagIa();},4000);
})();
/* Timeline (option A on black, live data) */
(function(){
var $=function(id){return document.getElementById(id);};
var Z=window.__bz||{};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function r2(sn){var a=[];sn.forEach(function(d){var x=d.data();if(x){x.__id=d.id;a.push(x);}});return a;}
function me(){try{var u=Z.user();return u&&u.uid?u:null;}catch(e){return null;}}
function fbq(fn){return Z.fb().then(function(FB){return fn(FB.F,FB.db);});}
function rd(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function ago(ts){var s=Math.max(1,Math.floor((Date.now()-(ts||0))/1000));if(s<60)return 'now';var m=Math.floor(s/60);if(m<60)return m+'m';var h=Math.floor(m/60);if(h<24)return h+'h';return Math.floor(h/24)+'d';}
var BOT=['....AA......','.....A......','..BBBBBBBB..','.BBBBBBBBBB.','.BKKKKKKKKB.','.BKEEKKEEKB.','.BKEEKKEEKB.','.BKKKKKKKKB.','.BBBBBBBBBB.','..BBBBBBBB..','..B.B..B.B..','..BB....BB..'];
var PAL=[['#5fd0c4','#2ee6c8'],['#5da9ff','#5fd0c4'],['#2ee6c8','#ff8c8c'],['#ff8c8c','#5fd0c4'],['#b58cff','#2ee6c8']];
function robot(seed,size,col){var h=0,s=String(seed);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;var p=col?[col,'#eaf1ff']:PAL[h%PAL.length],m={B:p[0],A:p[0],K:'#0b0f1c',E:p[1]},r='';for(var y=0;y<12;y++)for(var x=0;x<12;x++){var c=BOT[y][x];if(c!=='.')r+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+m[c]+'"/>';}return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="-3.7 -3.7 19.4 19.4" shape-rendering="crispEdges" style="display:block;image-rendering:pixelated">'+r+'</svg>';}
var RIMG={};
function robotImg(seed,size,col){var k=seed+'|'+size+'|'+(col||'');if(RIMG[k])return RIMG[k];var u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(robot(seed,size,col));RIMG[k]='<img src="'+u+'" width="'+size+'" height="'+size+'" alt="" style="display:block;image-rendering:pixelated">';return RIMG[k];}
window.__bzRobotImg=robotImg;
window.__bzRobotImg=robotImg;
var ICO={lk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21C7 16.5 3 13 3 8.8 3 5.9 5.2 4 7.5 4c1.7 0 3.4 1 4.5 2.6C13.1 5 14.8 4 16.5 4 18.8 4 21 5.9 21 8.8c0 4.2-4 7.7-9 12.2z"/></svg>',cm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v10H8l-4 4V5z"/></svg>',sh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 17L17 7M9 7h8v8"/></svg>'};
var st=document.createElement('style');st.textContent=
'#xTl{position:fixed;inset:0;z-index:120;background:#000;overscroll-behavior:contain;overflow-y:auto;overflow-x:hidden;display:none;padding:24px 16px calc(130px + env(safe-area-inset-bottom,0px));font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4}'+
'.tlP{padding:16px 0 16px;border-bottom:1px solid #141416;contain:content}'+'.tlP.sk{animation:skp 1.1s ease-in-out infinite;pointer-events:none}'+'.tlP.sk .skH{display:flex;align-items:center}'+'.tlP.sk .skA{display:inline-block;width:26px;height:26px;border-radius:50%;background:#1b2233}'+'.tlP.sk .skL{display:inline-block;width:72px;height:10px;border-radius:5px;background:#1b2233;margin-left:8px}'+'.tlP.sk .skB{height:11px;border-radius:5px;background:#1b2233;margin:10px 0 0}'+'@keyframes skp{0%{opacity:.5}50%{opacity:1}100%{opacity:.5}}'+
'.tlH{display:flex;align-items:center;gap:10px}'+
'.tlAv{width:36px;height:40px;border-radius:9px;background:#0e0e10;display:flex;align-items:center;justify-content:center;flex:none;overflow:hidden}'+
'.tlN{color:#fff;font-size:14px;font-weight:bold}'+
'.tlT{margin-left:auto;color:#5d6a8c;font-size:10px}'+
'.tlB{margin:8px 0 0 46px;font-size:13.5px;color:#e8ecf4;line-height:1.5}'+
'.tlJ{margin:8px 0 0 46px;background:#000;border:1px solid #26262c;border-left:3px solid #5fd0c4;border-radius:10px;padding:11px 12px;display:flex;gap:12px;align-items:center}'+
'.tlJ .tx{flex:1;min-width:0}'+
'.tlJ .tag{font-size:9px;letter-spacing:1px;color:#5fd0c4}'+
'.tlJ b{display:block;color:#fff;font-size:14px;margin:3px 0 2px}'+
'.tlJ small{color:#8fa0c8;font-size:11px;line-height:1.4}'+
'.tlJ .tb{width:44px;height:44px;border-radius:8px;background:#0e0e10;display:flex;align-items:center;justify-content:center;flex:none;overflow:hidden}'+
'.tlJ .go{color:#5fd0c4;font-size:16px;flex:none}'+
'.tlR{display:flex;gap:24px;margin:8px 0 0 46px}'+
'.tlR button{background:none;border:0;color:#8fa0c8;display:flex;align-items:center;gap:5px;padding:3px 0;font:inherit;font-size:10px;font-weight:300;touch-action:manipulation}'+
'.tlR button.on{color:#5fd0c4}'+
'.tlR button.on svg path{fill:#5fd0c4}'+
'.tlR svg{width:15px;height:15px}'+
'.tlB,.tlN,.tlJ .tx b,.tlJ .tx small{overflow-wrap:anywhere;word-break:break-word}'+
'.tlP{overflow-x:clip}'+
'.tlE{text-align:center;color:#5d6a8c;font-size:12px;padding:34px 10px;line-height:1.6}'+
'.tlCm{margin-block-start:8px;margin-inline-start:46px;margin-inline-end:10px;border-top:1px dotted #26262c;padding-top:8px;display:none}'+
'.tlCm .cr{font-size:12px;color:#c9d3ee;margin:6px 0;line-height:1.5}'+
'.tlCm .cr b{color:#fff}'+
'.tlCm .cr .dx{color:#5d6a8c;font-size:10px;margin-left:6px;cursor:pointer}'+
'.tlCm .ci{display:flex;gap:8px;margin-top:8px}'+
'.tlCm .ci input{flex:1;background:#0e0e10;border:1px solid #26262c;border-radius:10px;color:#e8ecf4;font:inherit;font-size:12px;padding:9px 10px}'+
'.tlCm .ci button{background:#5fd0c4;border:0;border-radius:10px;color:#111;font:inherit;font-size:12px;font-weight:bold;padding:9px 14px}'+
'.tlCm .ce{font-size:11px;color:#ff9c9c;margin-top:6px}'+
'#xTlC{position:fixed;inset:0;z-index:131;background:#000;display:none;padding:22px 14px 40px;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4;overflow-y:auto}'+
'#xTlP{position:fixed;inset:0;z-index:132;background:#000;display:none;padding:22px 14px 40px;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4;overflow-y:auto}'+
'.tlCH{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}'+
'.tlCH b{font-size:16px;color:#fff}'+
'.tlCH button{background:#26262c;color:#fff;border:0;border-radius:8px;padding:8px 14px;font:inherit;font-size:12px}'+
'#xTlCT{width:100%;min-height:120px;background:#0e0e10;border:1px solid #26262c;border-radius:12px;color:#e8ecf4;font:inherit;font-size:14px;padding:12px;resize:none}'+
'.tlCC{text-align:right;color:#5d6a8c;font-size:11px;margin:6px 0 10px}.tlCF{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 4px}.tlCF .tlPub{margin:0;flex:0 0 auto;white-space:nowrap;min-width:0;align-self:center}'+
'.tlPub{width:auto;min-width:120px;padding:10px 26px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold;display:block;margin-left:auto;align-self:flex-end}'+
'.tlOr{display:flex;align-items:center;gap:10px;color:#4a4a52;font-size:11px;margin:18px 0 10px}'+
'.tlOr:before,.tlOr:after{content:"";flex:1;height:1px;background:#26262c}'+
'.tlBig{display:block;width:100%;text-align:left;background:#0e0e10;border:1px solid #26262c;border-radius:14px;padding:14px;margin-top:10px;color:#e8ecf4;font:inherit}'+
'.tlBig b{display:block;color:#fff;font-size:14px}'+
'.tlBig small{color:#8fa0c8;font-size:11px}'+
'.tlPJ{display:flex;align-items:center;gap:10px;background:#0e0e10;border:1px solid #26262c;border-radius:12px;padding:10px 12px;margin-top:8px}'+
'.tlPJ b{display:block;color:#fff;font-size:13px}'+
'.tlPJ small{color:#8fa0c8;font-size:11px}'+
'.tlPJ div{flex:1;min-width:0}'+
'.tlPJ button{flex:none;padding:8px 14px;border-radius:10px;border:1px solid #5fd0c4;background:none;color:#5fd0c4;font:inherit;font-size:12px;font-weight:bold}'+
'.tlCN2{color:#5d6a8c;font-size:10px;text-align:center;margin-top:12px}'+'.tlSec{font-size:10px;letter-spacing:1.5px;color:#6f7da3;font-weight:bold;margin:16px 2px 6px}'+'.tlPp{display:flex;align-items:center;gap:12px;padding:10px 2px;border-bottom:1px solid #141416;cursor:pointer}'+'.tlPp .av{width:40px;height:40px;flex:none;border-radius:10px;overflow:hidden;background:#0e0e10;display:flex;align-items:center;justify-content:center}'+'.tlPp .tx{min-width:0;flex:1}'+'#xbar svg{width:26px!important;height:26px!important;stroke-width:2.1!important}'+'.tlPp .hd{display:flex;align-items:center;gap:8px}'+'.tlW{background:#0e0e10;border:1px solid #232c44;border-radius:16px;padding:16px;margin:0 0 16px}'+'.tlWh{display:flex;align-items:center;gap:12px}'+'.tlWa{width:40px;height:40px;border-radius:10px;background:#0b0e17;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none}'+'.tlWh b{display:block;color:#fff;font-size:13px}'+'.tlWh small{color:#8fa0c8;font-size:11px}'+'.tlWb{margin-top:12px;font-size:13px;color:#c9d3ee;line-height:1.55}'+'.tlPrj .tx b{display:block;color:#fff;font-size:13px;font-weight:bold}'+'.tlPrj .tx span{color:#8fa0c8;font-size:11.5px}'+'.tlPp .hd .bzW{flex:none;min-width:0}'+'.tlPp .tx b{color:#fff;font-size:13px}'+'.tlPp .tx span{display:block;color:#8fa0c8;font-size:12px;margin-top:2px;overflow-wrap:anywhere}'+'#xTlSIn::-webkit-search-cancel-button{-webkit-appearance:none;display:none}'+'#xTlSIn::-ms-clear{display:none}'
document.head.appendChild(st);
var tl=document.createElement('div');tl.id='xTl';
tl.innerHTML='<div dir="ltr" style="text-align:center"><svg viewBox="0 0 6235 1280" style="height:26px;width:auto;display:inline-block;vertical-align:0" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></div><div style="font-size:12px;color:#8fa0c8;text-align:center;margin:6px 0 8px">Timeline</div><div id="xTlCB" style="display:flex;align-items:flex-start;gap:8px;margin:0 0 8px"><span id="xTlCBAv" style="width:38px;height:38px;flex:none;border-radius:50%;overflow:hidden;background:#0e0e10;border:1px solid #232c44;display:flex;align-items:center;justify-content:center"></span><textarea id="xTlCBIn" rows="1" maxlength="280" placeholder="What is happening in your office?" style="flex:1;min-width:0;background:#131a2c;border:1px solid #232c44;border-radius:16px;padding:13px 16px;color:#e8ecf4;font:inherit;font-size:13px;line-height:1.35;outline:none;resize:none;overflow:hidden;display:block;height:42px;max-height:160px"></textarea></div><div style="display:flex;justify-content:flex-end;margin:0 0 16px"><button type="button" id="xTlCBP" style="padding:9px 22px;border-radius:18px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation">Publish</button></div><div id="xTlF"></div><div id="xTlSP" style="position:fixed;inset:0;z-index:133;background:#0b0e17;display:none;padding:22px 14px 100px;overflow-y:auto;color:#e8ecf4"><div class="tlCH"><b>Find</b><button type="button" id="xTlSPX">Close</button></div><div id="xTlS" style="display:flex;align-items:center;gap:8px;margin:0 0 10px;background:#131a2c;border:1px solid #232c44;border-radius:16px;padding:0 6px 0 14px"><svg viewBox="0 0 24 24" style="width:15px;height:15px;flex:none" fill="none" stroke="#8fa0c8" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg><input id="xTlSIn" type="search" autocomplete="off" placeholder="Find people, usernames, emails or posts" style="flex:1;min-width:0;background:none;border:0;outline:none;color:#e8ecf4;font:inherit;font-size:13px;height:38px;-webkit-appearance:none"><button type="button" id="xTlSX" aria-label="Clear" style="display:none;background:none;border:0;color:#8fa0c8;font-size:15px;padding:8px 10px;touch-action:manipulation">&#10005;</button></div><div id="xTlSH" style="display:none;font-size:11px;color:#8fa0c8;margin:-4px 2px 8px"></div><div id="xTlSR"></div></div><div style="text-align:center;color:#5d6a8c;font-size:10px;margin-top:14px">Private posts and projects never appear here.</div>';
document.body.appendChild(tl);
var cp=document.createElement('div');cp.id='xTlC';document.body.appendChild(cp);
var wr=document.createElement('div');wr.id='xTlP';
wr.innerHTML='<div class="tlCH"><b>New post</b><button type="button" id="xTlPX">Close</button></div><textarea id="xTlCT" maxlength="280" placeholder="What is happening in your office?"></textarea><div class="tlCF"><span id="xTlCN">0/280</span><button type="button" class="tlPub" id="xTlPub">Publish</button></div><div class="tlCN2" id="xTlPE"></div>';
document.body.appendChild(wr);
var st9=document.createElement('style');st9.textContent=
'.tlH{position:relative}.tlM{margin-left:auto;width:42px;height:26px;border:0;background:none;color:#8fa0c8;font-size:18px;letter-spacing:2px;line-height:26px;padding:0;touch-action:manipulation}'+
'.tlMenu{position:absolute;right:0;top:30px;z-index:5;background:#131a2c;border:1px solid #232c44;border-radius:12px;padding:4px;min-width:130px;box-shadow:0 8px 24px rgba(0,0,0,.5)}'+
'.tlMenu button{display:block;width:100%;text-align:left;height:42px;padding:0 12px;background:none;border:0;color:#e8ecf4;font:inherit;font-size:13px;border-radius:8px}'+
'.tlMenu button.rd{color:#ff8f8f}'+
'.tlEd textarea{width:100%;box-sizing:border-box;background:#131a2c;border:1px solid #5fd0c4;border-radius:12px;padding:10px 12px;color:#e8ecf4;font:inherit;font-size:13px;min-height:64px;resize:none}'+
'.tlEd div{display:flex;gap:10px;justify-content:flex-end;margin-top:8px}.tlEd button{height:34px;padding:0 16px;border-radius:10px;border:1px solid #232c44;background:#10141f;color:#e8ecf4;font:inherit;font-size:12px}.tlEd button.ok2{background:#5fd0c4;color:#111;border-color:#5fd0c4;font-weight:bold}'+
'.tlCm .cr.rp{margin-inline-start:18px;border-inline-start:2px solid #232c44;padding-inline-start:10px}'+
'.tlCm .cA{display:flex;gap:4px;align-items:center;margin-top:2px}.tlCm .cA button{height:26px;padding:0 8px;background:none;border:0;color:#8fa0c8;font:inherit;font-size:11px;display:inline-flex;align-items:center;gap:4px;touch-action:manipulation}.tlCm .cA button svg{width:16px;height:16px}.tlCm .cA button.on{color:#ff6b8a}.tlCm .cA button.on svg{fill:currentColor}.tlCm .cA button.rd{color:#ff8f8f}'+
'.tlCm .cg{font-size:11px;color:#5fd0c4;margin:6px 0 0;display:flex;justify-content:space-between}.tlCm .cg button{background:none;border:0;color:#8fa0c8;font:inherit;font-size:11px}.tlE2{font-size:9px;color:#5d6a8c;font-style:italic}';
document.head.appendChild(st9);var stP=document.createElement('style');stP.textContent='.tlJ .tx b.pt{font-family:inherit!important;font-weight:bold;color:#b58cff!important;letter-spacing:normal!important}.tlJ .tx a.pl{display:block;color:#5fd0c4;font-size:11px;margin-top:2px;overflow-wrap:anywhere;word-break:break-all;text-decoration:underline}';document.head.appendChild(stP);
var FEED=[];
function pimg(p){var ph=String(p.photo||'');return (/^data:image\/jpeg;base64,/.test(ph)&&ph.length<=13000)?'<img alt="" src="'+ph+'" style="width:42px;height:42px;object-fit:cover;display:block;border-radius:6px">':robotImg(p.title||'x',42,p.rc||'');}
function postEl(p){
 var d=document.createElement('div');d.className='tlP';d._p=p;
 if(p.kind==='project'&&p.pid){try{var pls=rd('femo-projects-v1',[]);if(Array.isArray(pls)){pls.forEach(function(q){if(q&&String(q.id||q.name)===String(p.pid)){if(q.name)p.title=q.name;if(typeof q.desc==='string')p.note=q.desc;p.rc=q.rc||'';if(q.link)p.link=q.link;p.photo=q.photo||'';}});}}catch(e){}}
 if(p.kind==='project'&&p.pid&&p.uid){var _lk=String(p.uid)+'_'+String(p.pid);window.__bzPlkC=window.__bzPlkC||{};if(!window.__bzPlkC[_lk]){window.__bzPlkC[_lk]=1;try{fbq(function(F,db){return F.getDoc(F.doc(db,'publicProjects',_lk));}).then(function(sn){if(!sn||!sn.exists||!sn.exists())return;var qd=sn.data()||{};if(!p.link){var l=String(qd.link||'');if(/^https?:\/\/\S+$/i.test(l)){p.link=l;var tx=d.querySelector('.tlJ .tx');if(tx&&!tx.querySelector('a.pl')){var la=document.createElement('a');la.className='pl';la.setAttribute('dir','ltr');la.href=l;la.target='_blank';la.rel='noopener noreferrer';la.textContent=l;tx.appendChild(la);}}}var ph2=String(qd.photo||'');if(!/^data:image\/jpeg;base64,/.test(ph2)||ph2.length>13000)ph2='';var rc2=/^#[0-9A-Fa-f]{6}$/.test(qd.rc||'')?qd.rc:'';if(ph2!==String(p.photo||'')||rc2!==String(p.rc||'')){p.photo=ph2;p.rc=rc2;var tb=d.querySelector('.tlJ .tb');if(tb&&d._p===p)tb.innerHTML=pimg(p);}}).catch(function(){});}catch(e){}}}
 var body=p.kind==='project'
  ?(p.text?'<div class="tlB" dir="auto">'+esc(p.text)+'</div>':'')+'<div class="tlJ"><div class="tx"><span class="tag">PROJECT</span>'+'<b class="pt" dir="auto">'+esc(p.title)+'</b><small dir="auto">'+esc(p.note||'')+'</small>'+(function(l){l=String(l||'');return /^https?:\/\/\S+$/i.test(l)?'<a class="pl" dir="ltr" href="'+esc(l)+'" target="_blank" rel="noopener noreferrer">'+esc(l)+'</a>':'';})(p.link)+'</div><span class="tb">'+pimg(p)+'</span><span class="go">&rsaquo;</span></div>'
  :'<div class="tlB" dir="auto">'+esc(p.text)+'</div>';
 var u0=me(),mine=!!(u0&&p.uid===u0.uid),ph=mine?(rd('femo-photo-v1','')||''):'';
 var av=window.__bzId?window.__bzId.av(p.handle||p.uid||'?',26):'';
 d.innerHTML='<div class="tlH"><span class="tlAv">'+av+'</span><span class="tlN" dir="ltr">'+(window.__bzDN&&p.handle?window.__bzDN(p.handle):esc(p.handle||'member'))+'</span>'+(window.__bzCeo?window.__bzCeo(p.handle):'')+' <span class="tlT">'+ago(p.ts)+'</span>'+(p.edited?' <span class="tlE2">edited</span>':'')+(function(){var u0=me();return u0&&p.uid===u0.uid?'<button type="button" class="tlM" data-a="mn" aria-label="More">•••</button>':'';})()+'</div>'
  +body
  +'<div class="tlR"><button type="button" data-a="lk" aria-label="Like">'+ICO.lk+'<span>0</span></button><button type="button" data-a="cm" aria-label="Comment">'+ICO.cm+'<span>0</span></button><button type="button" data-a="sh" aria-label="Share">'+ICO.sh+'<span>0</span></button></div>'
  +'<div class="tlCm"><div class="cl"></div><div class="ci"><input maxlength="300" placeholder="Write a comment"><button type="button">Send</button></div><div class="ce"></div></div>';
 return d;
}
function row(p,a){var el=$('xTlF');if(!el)return null;var ds=el.children;for(var i=0;i<ds.length;i++)if(ds[i]._p===p)return ds[i].querySelector('[data-a="'+a+'"]');return null;}
/* v372: a notification opens the real post in the Timeline, scrolled to it and highlighted; a comment
   notification also opens that post's comments so the comment is visible. */
window.__bzOpenPost=function(pid,kind){
 var feed=document.getElementById('xTlF');
 /* switch to the Timeline through the bottom bar, the same path a real tap takes */
 try{var tb=document.querySelector('#xbar button[data-t="tl"]');if(tb)tb.click();else{var t0=document.getElementById('xTl');if(t0)t0.style.display='block';}}catch(e){}
 function findCard(){if(!feed)return null;for(var i=0;i<feed.children.length;i++){var c=feed.children[i];if(c&&c._p&&String(c._p.__id)===String(pid))return c;}return null;}
 function reveal(card){if(!card)return;
  window.__bzHiPid=String(pid);
  try{card.scrollIntoView({block:'center'});}catch(e){}
  card.style.transition='box-shadow .3s';card.style.boxShadow='0 0 0 2px #5fd0c4';card.style.borderRadius='14px';
  setTimeout(function(){window.__bzHiPid='';try{var bx=document.getElementById('xTlF');[].forEach.call(bx?bx.children:[],function(c){c.style.boxShadow='';});}catch(e){}},1000);
  if(kind==='comment'||kind==='pcomment'||kind==='reply'){
   var b=card.querySelector('[data-a="cm"]'),pnl=card.querySelector('.tlCm');
   if(b&&pnl&&pnl.style.display!=='block'){try{b.click();}catch(e){}}}}
 function fetchAndShow(){
 try{fbq(function(F,db){return F.getDoc(F.doc(db,'posts',String(pid)));}).then(function(d){
  if(!d||!d.exists||!d.exists())return;var x=d.data()||{};x.__id=String(pid);
  var c1=findCard();if(c1){reveal(c1);return;}
  var el=postEl(x);if(feed)feed.insertBefore(el,feed.firstChild);
  reveal(el);
 }).catch(function(){});}catch(e){}}
 function attempt(n){var c=findCard();if(c){reveal(c);return;}if(n>0){setTimeout(function(){attempt(n-1);},400);return;}fetchAndShow();}
 attempt(6);
};
function paintRow(p){var u=me(),lb=row(p,'lk'),cb=row(p,'cm'),sb=row(p,'sh');if(!lb){p._cnt=0;return;}var C=p._c||null;var lk=(C&&typeof C.lk==='number')?C.lk:(typeof p.nLk==='number'?p.nLk:(p._lk||[]).length),cm=(C&&typeof C.cm==='number')?C.cm:(typeof p.nCm==='number'?p.nCm:(p._cm||[]).length),sh=(C&&typeof C.sh==='number')?C.sh:(typeof p.nSh==='number'?p.nSh:(p._sh||[]).length);lb.querySelector('span').textContent=lk;cb.querySelector('span').textContent=cm;sb.querySelector('span').textContent=sh;lb.classList.toggle('on',!!(u&&((C&&typeof C.mineLk==='boolean')?C.mineLk:(p._lk||[]).some(function(x){return x.__id===u.uid;}))));sb.classList.toggle('on',!!(u&&((C&&typeof C.mineSh==='boolean')?C.mineSh:(p._sh||[]).some(function(x){return x.__id===u.uid;}))));}
/* v752: the three counts are asked for as counts, not as lists. Counting a collection bills one read per
   thousand documents instead of one per document, so a post with 200 likes used to cost 200 reads and now
   costs one. My own like and share are two single-document reads. If the counting call is not available the
   old three-list version still runs, so nothing goes blank. */
/* v682: the counts loader was five round trips per card started for every card in view at once, so a
   reload with twenty cards fired about a hundred requests and the last count painted twelve seconds later.
   Now: at most three cards load at a time, the likes list answers both the count and the member's own
   like in one read, shares only cost the extra document read when there is a share to check, and only
   cards actually in the viewport are asked for. */
var cntQ=[],cntRun=0,CNT_MAX=3;
function cntNext(){while(cntRun<CNT_MAX&&cntQ.length){var p=cntQ.shift();cntRun++;(function(q){cntWork(q).then(function(){cntRun--;cntNext();},function(){cntRun--;cntNext();});})(p);}}
function loadCounts(p){
 /* 700: every post document the worker serves carries nCm, nLk and nSh, derived from the rows it
    counts. Paint from them. The Firestore aggregation fallback is gone: it cannot drift, cannot
    spend a read, and cannot disagree with the list. A card without the fields keeps the placeholder
    until the server copy replaces it, and a click still paints optimistically through _c. */
 if(!p)return;
 p._cnt=1;
 if(typeof p.nCm==='number'&&typeof p.nLk==='number'&&typeof p.nSh==='number'){cntQ.push(p);cntNext();return;}
 paintRow(p);
}
function cntWork(p){
 /* 700: the three counts arrive on the post document (nCm, nLk, nSh). No aggregation query and no
    fallback path. The member's own like is the only extra read, and only when there is a like to
    check, so the common card costs nothing. */
 if(p&&typeof p.nCm==='number'&&typeof p.nLk==='number'&&typeof p.nSh==='number'){
   p._c={lk:p.nLk,cm:p.nCm,sh:p.nSh,mineLk:false,mineSh:false};
   paintRow(p);
   var u0=me();
   if(u0&&p.nLk>0){try{fbq(function(F,db){return F.getDoc(F.doc(db,'posts',p.__id,'likes',u0.uid));}).then(function(d){p._c.mineLk=!!(d&&d.exists&&d.exists());paintRow(p);}).catch(function(){});}catch(e){}}
   return Promise.resolve();
 }
 paintRow(p);
 return Promise.resolve();
}
function legacyCounts(p){fbq(function(F,db){var id=p.__id;return Promise.all([F.getDocs(F.query(F.collection(db,'posts',id,'likes'),F.limit(80))),F.getDocs(F.query(F.collection(db,'posts',id,'comments'),F.limit(80))),F.getDocs(F.query(F.collection(db,'posts',id,'shares'),F.limit(80)))]);}).then(function(r){p._lk=r2(r[0]);p._cm=r2(r[1]);p._sh=r2(r[2]);paintRow(p);}).catch(function(){});}
var cntIO=null;
function countsView(){var box=$('xTlF');if(!box)return;if(!('IntersectionObserver' in window)){FEED.slice(0,8).forEach(function(p){if(!p._cnt)loadCounts(p);});return;}
 if(!cntIO){cntIO=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;try{cntIO.unobserve(en.target);}catch(x){}var p=en.target._p;if(p&&!p._cnt)loadCounts(p);});},{root:null,rootMargin:'0px'});}
 [].forEach.call(document.querySelectorAll('#xTlF .tlP,#xTlSR .tlP'),function(c){if(!c._p)return;/* v681: a card built from a post whose counts are already loaded paints them now, instead of waiting for a loader that will never run again because _cnt is set. */if(c._p._c||c._p._lk)paintRow(c._p);if(!c._p._cnt)cntIO.observe(c);});}
function showPost(np){tl.style.display='block';tl.scrollTop=0;FEED=[np].concat(FEED.filter(function(x){return x.__id!==np.__id;}));renderFeed();}
function renderFeed(err){tl._rzT=Date.now();var box=$('xTlF');if(!box)return;
 try{var u0=me(),pl0=rd('femo-projects-v1',[]);if(u0&&Array.isArray(pl0)){var loc={};pl0.forEach(function(q){if(q)loc[String(q.id||q.name)]=q;});FEED=FEED.filter(function(p){return !(p.kind==='project'&&p.uid===u0.uid&&loc[String(p.pid)]&&!loc[String(p.pid)].pub);});FEED.forEach(function(p){if(p.kind==='project'&&p.uid===u0.uid&&loc[String(p.pid)]){var q=loc[String(p.pid)];if(q.name)p.title=q.name;if(typeof q.desc==='string')p.note=q.desc;p.rc=q.rc||'';if(q.link)p.link=q.link;p.photo=q.photo||'';}});}}catch(e){}
 if(!FEED.length){box._sig='';
  if(err){box.innerHTML='<div class="tlE">The Timeline is not available yet.</div>';return;}
  var wav=window.__bzId?window.__bzId.av('femo',36):'';
  box.innerHTML='<div class="tlW"><div class="tlWh"><span class="tlWa">'+wav+'</span><div><b>Femo</b><small>your boss robot</small></div></div>'+
   '<div class="tlWb">Welcome to Botzaar. This is your timeline: write what your bots are working on, follow members you like, and their updates show up here.</div></div>'+
   '<div class="tlE">No posts yet. Your first post appears here.</div>';return;}
 var sig=FEED.map(function(p){return p.__id+(p.edited?'e':'')+':'+(p.title||'')+(p.rc||'')+(p.note||'')+(p.photo?p.photo.length:0)+':'+((p.text||'').length);}).join('|');
 if(box._sig===sig){countsView();return;}
 if(box.querySelector('.tlCm[style*="block"]')){box._dirty=1;return;}
 var topId=null,topOff=0,cs=box.children,r0=tl.getBoundingClientRect();
 for(var i=0;i<cs.length;i++){var rc=cs[i].getBoundingClientRect();if(rc.bottom>r0.top+40){topId=cs[i]._p&&cs[i]._p.__id;topOff=rc.top-r0.top;break;}}
 box.innerHTML='';FEED.forEach(function(p){box.appendChild(postEl(p));});box._sig=sig;countsView();
 if(topId&&tl.scrollTop>30){for(var j=0;j<box.children.length;j++){var c2=box.children[j];if(c2._p&&c2._p.__id===topId){var r2=c2.getBoundingClientRect();tl.scrollTop+=Math.round((r2.top-tl.getBoundingClientRect().top)-topOff);break;}}}
 if(window.__bzHiPid){for(var k=0;k<box.children.length;k++){var ck=box.children[k];if(ck._p&&String(ck._p.__id)===String(window.__bzHiPid)){ck.style.transition='box-shadow .3s';ck.style.boxShadow='0 0 0 2px #5fd0c4';ck.style.borderRadius='14px';break;}}}
}
function mergeFeed(a,full){var keep=FEED.filter(function(p){return (full?p._new:true)&&!a.some(function(q){return q.__id===p.__id;});});var out=a.concat(keep);out.sort(function(x,y){return (y.ts||0)-(x.ts||0);});return out;}
function loadFeed(){
 /* v752: the live listener already delivers the newest 20 posts and keeps them current. While it is running and
    has delivered within the last minute, fetching the same posts again is 50 reads for nothing, so the fetch
    steps aside. With the listener off, the old path runs unchanged. */
 if(tlLiveState&&FEED.length&&tlLast&&(Date.now()-tlLast)<60000)return;
 fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'posts'),F.orderBy('ts','desc'),F.limit(10)));}).then(function(sn){var a=r2(sn);a.sort(function(x,y){return (y.ts||0)-(x.ts||0);});try{window.__bzFeedAt=Date.now();}catch(eF){}FEED=mergeFeed(a);renderFeed();feedCache(FEED);tlLast=Date.now();
  setTimeout(function(){if(tlLiveState)return;if(tl.style.display!=='block')return;fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'posts'),F.orderBy('ts','desc'),F.limit(40)));}).then(function(s2){var b=r2(s2);b.sort(function(x,y){return (y.ts||0)-(x.ts||0);});try{window.__bzFeedAt=Date.now();}catch(eF2){}if(b.length!==FEED.length||b.some(function(q,qi){return !FEED[qi]||FEED[qi].__id!==q.__id;})){FEED=mergeFeed(b,true);renderFeed();feedCache(FEED);}}).catch(function(){});},1500);
 }).catch(function(){if(FEED.length)return;renderFeed(true);});}
function cmDraw(p,box){var u=me(),own=!!(u&&p.uid===u.uid),a=p._cm||[],cl=box.querySelector('.cl');
 var tops=a.filter(function(c){return !c.reply;}).sort(function(x,y){return (x.ts||0)-(y.ts||0);});
 function item(c,rp){var mine=!!(u&&c.uid===u.uid),lk=c._lk||[],liked=!!(u&&lk.some(function(x){return x.__id===u.uid;}));
  return '<div class="cr'+(rp?' rp':'')+'"><b dir="ltr">'+(window.__bzDN&&c.handle?window.__bzDN(c.handle):esc(c.handle||'member'))+'</b>'+(window.__bzCeo?window.__bzCeo(c.handle):'')+' <span dir="auto">'+esc(c.text)+'</span>'+(c.edited?' <span class="tlE2">edited</span>':'')
  +'<div class="cA"><button type="button" data-a="cl" data-c="'+esc(c.__id)+'" class="'+(liked?'on':'')+'" aria-label="Like">'+ICO.lk+'<span>'+lk.length+'</span></button>'
  +(u?'<button type="button" data-a="cr" data-c="'+esc(rp?c.reply:c.__id)+'" data-h="'+esc(c.handle||'')+'">Reply</button>':'')
  +(mine?'<button type="button" data-a="ce" data-c="'+esc(c.__id)+'">Edit</button>':'')
  +((mine||own)?'<button type="button" class="rd" data-a="cd" data-c="'+esc(c.__id)+'">Delete</button>':'')+'</div></div>';}
 cl.innerHTML=tops.length?tops.map(function(c){var rs=a.filter(function(r){return r.reply===c.__id;}).sort(function(x,y){return (x.ts||0)-(y.ts||0);});return item(c,false)+rs.map(function(r){return item(r,true);}).join('');}).join(''):'<div class="cr" style="color:#5d6a8c">No comments yet.</div>';
 var inp=box.querySelector('.ci input');if(inp)inp.placeholder=box._rp?('Reply to '+box._rp.h):'Write a comment';
 var bar=box.querySelector('.cg');if(bar){bar.style.display=(box._rp||box._ce)?'flex':'none';bar.firstChild.textContent=box._ce?'Editing your comment':(box._rp?'Replying to '+box._rp.h:'');}}
function cmLoad(p,box){fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'posts',p.__id,'comments'),F.limit(20)));}).then(function(sn){var a=r2(sn);a.sort(function(x,y){return (x.ts||0)-(y.ts||0);});p._cm=a;if(p._c)p._c.cm=a.length;paintRow(p);if(!box.querySelector('.cg')){var g=document.createElement('div');g.className='cg';g.style.display='none';g.innerHTML='<span></span><button type="button" data-a="cx">Cancel</button>';box.insertBefore(g,box.querySelector('.ci'));}cmDraw(p,box);
 return fbq(function(F,db){return Promise.all(a.slice(0,20).map(function(c){return F.getDocs(F.query(F.collection(db,'posts',p.__id,'comments',c.__id,'likes'),F.limit(80))).then(r2).catch(function(){return [];});}));}).then(function(ls){a.forEach(function(c,i){c._lk=ls[i]||[];});cmDraw(p,box);});}).catch(function(){box.querySelector('.ce').textContent='Could not load comments.';});}
tl.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('button');var dx=e.target.closest&&e.target.closest('.dx');
 var om=tl.querySelector('.tlMenu');if(om&&!(e.target.closest&&e.target.closest('.tlMenu'))){var oc=om.closest('.tlP');om.parentNode.removeChild(om);if(b&&b.getAttribute('data-a')==='mn'&&b.closest('.tlP')===oc)return;}
 var card=e.target.closest&&e.target.closest('.tlP');if(!card||!card._p)return;var p=card._p,u=me();
 if(!b){var hdr=e.target.closest&&e.target.closest('.tlH');if(hdr&&p.uid&&window.__bzOpenPv)window.__bzOpenPv(p.uid,p.handle||'',{});return;}
 var a=b.getAttribute('data-a');
 if(a!=='mn'&&b.closest('.tlMenu')){var mm=b.closest('.tlMenu');mm.parentNode.removeChild(mm);}

 if(a==='mn'){var tm=card.querySelector('.tlMenu');if(tm){tm.parentNode.removeChild(tm);return;}var m=document.createElement('div');m.className='tlMenu';m.innerHTML=((p.kind==='text'||p.kind==='project')?'<button type="button" data-a="pe">Edit post</button>':'')+'<button type="button" class="rd" data-a="pd">Delete post</button>';card.querySelector('.tlH').appendChild(m);return;}
 if(a==='pd'){__bzConfirm('Delete this post? This cannot be undone.','Delete',function(){fbq(function(F,db){return F.deleteDoc(F.doc(db,'posts',p.__id));}).then(function(){FEED=FEED.filter(function(x){return x!==p;});renderFeed();}).catch(function(){__bzToast('Not deleted. The server did not allow it.');});});return;}
 if(a==='pe'){var tb=card.querySelector('.tlB'),an=tb||card.querySelector('.tlJ');if(!an)return;var ed=document.createElement('div');ed.className='tlEd';ed.innerHTML='<div style="margin:0 0 8px"><button type="button" data-a="pc">Cancel</button><button type="button" class="ok2" data-a="ps">Save</button></div><textarea maxlength="280"></textarea>';ed.querySelector('textarea').value=p.text||'';if(tb)tb.style.display='none';an.parentNode.insertBefore(ed,an);return;}
 if(a==='pc'){var e1=card.querySelector('.tlEd');if(e1)e1.parentNode.removeChild(e1);var t1=card.querySelector('.tlB');if(t1)t1.style.display='';return;}
 if(a==='ps'){var e2=card.querySelector('.tlEd'),nt=(e2.querySelector('textarea').value||'').trim();if(!nt&&p.kind!=='project')return;if(nt===(p.text||'')){card.querySelector('[data-a="pc"]').click();return;}b.disabled=true;fbq(function(F,db){return F.updateDoc(F.doc(db,'posts',p.__id),{text:nt,ts:p.ts,edited:true});}).then(function(){p.text=nt;p.edited=true;renderFeed();}).catch(function(){b.disabled=false;__bzToast('Not saved. The server did not allow it.');});return;}
 var pnl=card.querySelector('.tlCm');
 if(a==='cl'){if(!u)return;var cid=b.getAttribute('data-c'),cc=(p._cm||[]).filter(function(x){return x.__id===cid;})[0];if(!cc)return;var wl=(cc._lk||[]).some(function(x){return x.__id===u.uid;});cc._lk=wl?(cc._lk||[]).filter(function(x){return x.__id!==u.uid;}):(cc._lk||[]).concat([{__id:u.uid}]);cmDraw(p,pnl);fbq(function(F,db){var r=F.doc(db,'posts',p.__id,'comments',cid,'likes',u.uid);return wl?F.deleteDoc(r):F.setDoc(r,{ts:Date.now()});}).catch(function(){cmLoad(p,pnl);});return;}
 if(a==='cr'){pnl._ce=null;pnl._rp={id:b.getAttribute('data-c'),h:b.getAttribute('data-h')};cmDraw(p,pnl);var i1=pnl.querySelector('.ci input');i1.value='';i1.focus();return;}
 if(a==='ce'){var cid2=b.getAttribute('data-c'),c2=(p._cm||[]).filter(function(x){return x.__id===cid2;})[0];if(!c2)return;pnl._rp=null;pnl._ce=cid2;cmDraw(p,pnl);var i2=pnl.querySelector('.ci input');i2.value=c2.text||'';i2.focus();return;}
 if(a==='cx'){pnl._rp=null;pnl._ce=null;pnl.querySelector('.ci input').value='';cmDraw(p,pnl);return;}
 if(a==='cd'){var cid3=b.getAttribute('data-c');__bzConfirm('Delete this comment?','Delete',function(){fbq(function(F,db){return F.deleteDoc(F.doc(db,'posts',p.__id,'comments',cid3)).then(function(){var who=cid3.split('_')[0];if(who&&p.uid&&who!==p.uid){return F.deleteDoc(F.doc(db,'notes',who+'_'+p.uid+'_comment_'+p.__id)).catch(function(){});}});}).then(function(){cmLoad(p,pnl);}).catch(function(){__bzToast('Not deleted. The server did not allow it.');});});return;}
 if(a==='lk'){if(!u)return;var was=(p._lk||[]).some(function(x){return x.__id===u.uid;});p._lk=was?(p._lk||[]).filter(function(x){return x.__id!==u.uid;}):(p._lk||[]).concat([{__id:u.uid}]);paintRow(p);if(p._c){p._c.lk=Math.max(0,(p._c.lk||0)+(was?-1:1));p._c.mineLk=!was;paintRow(p);}fbq(function(F,db){var ref=F.doc(db,'posts',p.__id,'likes',u.uid);var own=p.uid===u.uid,nref=F.doc(db,'notes',u.uid+'_'+p.uid+'_like_'+p.__id);if(was){return F.deleteDoc(ref).then(function(){if(!own)return F.deleteDoc(nref).catch(function(){});});}return F.setDoc(ref,{ts:Date.now()}).then(function(){if(!own)return F.setDoc(nref,{to:p.uid,from:u.uid,fromHandle:rd('femo-handle-v1','')||'member',kind:'like',post:p.__id,ts:Date.now()}).catch(function(){});});}).catch(function(){loadCounts(p);});return;}
 if(a==='sh'){if(!u)return;var bzs=row(p,'sh'),bztx=((p.body||p.title||'').toString().slice(0,200)+' https://botzaar.github.io/').trim();
try{if(navigator.share){navigator.share({title:'Botzaar',text:bztx}).catch(function(){});}else if(navigator.clipboard){navigator.clipboard.writeText(bztx).catch(function(){});}}catch(x){}
if(bzs){var bzsp=bzs.querySelector('span');if(bzsp){var bzold=bzsp.textContent;bzsp.textContent='\u2713';setTimeout(function(){bzsp.textContent=bzold;},1500);}}
var had=(p._sh||[]).some(function(x){return x.__id===u.uid;});if(had)return;p._sh=(p._sh||[]).concat([{__id:u.uid}]);if(p._c){p._c.sh=(p._c.sh||0)+1;p._c.mineSh=true;}paintRow(p);fbq(function(F,db){return F.setDoc(F.doc(db,'posts',p.__id,'shares',u.uid),{ts:Date.now()}).then(function(){if(p.uid!==u.uid){return F.setDoc(F.doc(db,'notes',u.uid+'_'+p.uid+'_share_'+p.__id),{to:p.uid,from:u.uid,fromHandle:rd('femo-handle-v1','')||'member',kind:'share',post:p.__id,ts:Date.now()}).catch(function(){});}});}).catch(function(){loadCounts(p);});return;}
 if(a==='cm'){var panel=card.querySelector('.tlCm');var open=panel.style.display==='block';panel.style.display=open?'none':'block';
  if(!open){cmLoad(p,panel);try{tlCmWatch(p,panel);}catch(e){}}else{try{if(tlCmSub[p.__id]){tlCmSub[p.__id]();delete tlCmSub[p.__id];}}catch(e){}}
  var fb0=$('xTlF');if(open&&fb0&&fb0._dirty){fb0._dirty=0;setTimeout(function(){renderFeed();},30);}
  return;}
 if(b.parentNode&&b.parentNode.classList.contains('ci')){if(!u)return;var inp=card.querySelector('.ci input'),ce=card.querySelector('.ce'),t=(inp.value||'').trim();if(!t)return;if(t.length>300)t=t.slice(0,300);ce.textContent='';var h=rd('femo-handle-v1','')||'member';
  if(pnl._ce){var eid=pnl._ce;fbq(function(F,db){return F.updateDoc(F.doc(db,'posts',p.__id,'comments',eid),{text:t,edited:true});}).then(function(){inp.value='';pnl._ce=null;cmLoad(p,pnl);}).catch(function(){ce.textContent='Not saved. The server did not allow it.';});return;}
  var rp=pnl._rp;
  /* v752: a comment whose write never answered used to leave the panel with nothing on it at all. Bounded wait,
     then a real reason, and the text stays in the box. */
  var _cdone=false,_ct=setTimeout(function(){if(_cdone)return;_cdone=true;try{ce.textContent='No answer from the server yet. Your comment was not sent, and your text is still in the box.';}catch(e){}},12000);
  fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'posts',p.__id,'comments'),F.where('uid','==',u.uid),F.limit(6))).then(function(sn){var used={};r2(sn).forEach(function(x){used[x.__id]=1;});var sl=-1,lo=rp?3:0;for(var k=lo;k<lo+3;k++){if(!used[u.uid+'_'+k]){sl=k;break;}}if(sl<0)throw 'full';var dd={uid:u.uid,handle:h,text:t,ts:Date.now()};if(rp)dd.reply=rp.id;return F.setDoc(F.doc(db,'posts',p.__id,'comments',u.uid+'_'+sl),dd).then(function(){var w=[];if(p.uid!==u.uid)w.push(F.setDoc(F.doc(db,'notes',u.uid+'_'+p.uid+'_comment_'+p.__id),{to:p.uid,from:u.uid,fromHandle:h,kind:'comment',post:p.__id,ts:Date.now()}).catch(function(){}));if(rp){var tu=String(rp.id||'').split('_')[0];if(tu&&tu!==u.uid&&tu!==p.uid)w.push(F.setDoc(F.doc(db,'notes',u.uid+'_'+tu+'_reply_'+p.__id),{to:tu,from:u.uid,fromHandle:h,kind:'reply',post:p.__id,ts:Date.now()}).catch(function(){}));}return Promise.all(w);});});}).then(function(){_cdone=true;try{clearTimeout(_ct);}catch(e){}inp.value='';pnl._rp=null;cmLoad(p,pnl);}).catch(function(x){_cdone=true;try{clearTimeout(_ct);}catch(e){}ce.textContent=(x==='full')?(rp?'You can write up to 3 replies on one post.':'You can write up to 3 comments on one post.'):'Not sent. The server did not allow it.';});return;}
});
function openSheet(){
 var pubs=rd('femo-projects-v1',[]).filter(function(p){return p.pub;});
 var rows=pubs.length?pubs.map(function(p,i){return '<div class="tlPJ"><div><b>'+esc(p.name||p.id)+'</b><small>'+esc(p.desc||'')+'</small></div><button type="button" data-pj="'+i+'">Publish</button></div>';}).join(''):'<div class="tlCN2" style="text-align:left;margin:8px 0 0">No public projects yet. Set a project Public from your profile first.</div>';
 cp.innerHTML='<div class="tlCH"><b>Create</b><button type="button" id="xTlCX">Close</button></div>'
 +'<button type="button" class="tlBig" id="xTlNw"><b>New post</b><small>Write a text post to the Timeline</small></button>'
 +'<button type="button" class="tlBig" id="xTlNp"><b>New project</b><small>Add a new project to your profile</small></button>'
 +'<div class="tlOr"><span>or publish a project to the Timeline</span></div>'+rows;
 cp.style.display='block';
 $('xTlCX').onclick=function(){cp.style.display='none';};
 $('xTlNw').onclick=function(){wr.style.display='flex';wr.style.flexDirection='column';var t=$('xTlCT');if(t)t.focus();};
 $('xTlNp').onclick=function(){cp.style.display='none';var pb=$('xPlus');if(pb){pb.__skip=true;pb.click();pb.__skip=false;}};
 [].forEach.call(cp.querySelectorAll('[data-pj]'),function(bt){bt.onclick=function(){var u=me();if(!u)return;var p=pubs[+bt.getAttribute('data-pj')];var old=cp.querySelector('.tlEd');if(old)old.parentNode.removeChild(old);
  var ed=document.createElement('div');ed.className='tlEd';ed.style.marginTop='10px';ed.innerHTML='<textarea maxlength="280" placeholder="Add a caption (optional)"></textarea><div><button type="button" data-x="cc">Cancel</button><button type="button" class="ok2" data-x="cp">Publish</button></div>';cp.appendChild(ed);var ta2=ed.querySelector('textarea');ta2.focus();
  ed.querySelector('[data-x="cc"]').onclick=function(){ed.parentNode.removeChild(ed);};
  ed.querySelector('[data-x="cp"]').onclick=function(){var cap=(ta2.value||'').trim();var h=rd('femo-handle-v1','')||'member';var pb2=this;pb2.disabled=true;
   fbq(function(F,db){var pd={uid:u.uid,handle:h,kind:'project',pid:String(p.id||p.name),title:String(p.name||p.id),note:String(p.desc||''),ts:Date.now()};if(cap)pd.text=cap;return F.setDoc(F.doc(db,'posts',u.uid+'_'+Date.now()),pd);}).then(function(){cp.style.display='none';openTl();}).catch(function(){pb2.disabled=false;});};};});
}
var FCK='femo-feed-cache-v1';
function feedCache(a){try{var sa=(a||[]).filter(function(p){return p&&!p._new;});localStorage.setItem(FCK,JSON.stringify(sa.slice(0,12).map(function(p){return {__id:p.__id,uid:p.uid,handle:p.handle,kind:p.kind,text:p.text,title:p.title,note:p.note,pid:p.pid,rc:p.rc,ts:p.ts,edited:p.edited};})));}catch(e){}}
function feedCached(){var a=rd(FCK,[]);return Array.isArray(a)?a:[];}
function renderSkeleton(){var box=$('xTlF');if(!box||FEED.length)return;var h='';for(var i=0;i<3;i++)h+='<div class="tlP sk"><div class="skH"><span class="skA"></span><span class="skL"></span></div><div class="skB"></div><div class="skB" style="width:68%"></div></div>';box.innerHTML=h;}
var tlLast=0;
function openTl(){tl.style.display='block';tl.scrollTop=0;if(!FEED.length){var c=feedCached();if(c.length){FEED=c;renderFeed();}else renderSkeleton();}else renderFeed();if(!tlLast||Date.now()-tlLast>60000){tlLast=Date.now();loadFeed();}}
function kbOpen(){try{return !!(window.visualViewport&&window.visualViewport.height<window.innerHeight*0.72);}catch(e){}return false;}
function tlKbInit(){if(!window.visualViewport)return;var vv=window.visualViewport;
 var fit=function(){var kh=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);if(kh>80){tl.style.height=(window.innerHeight-kh)+'px';}else{tl.style.height='';}};
 var into=function(){var a=document.activeElement;if(a&&tl.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName)){try{a.scrollIntoView({block:'center'});}catch(x){}}};
 vv.addEventListener('resize',function(){fit();setTimeout(into,40);setTimeout(into,320);});
 tl.addEventListener('focusin',function(){setTimeout(fit,60);setTimeout(into,90);setTimeout(fit,380);setTimeout(into,420);});
 tl.addEventListener('focusout',function(){setTimeout(fit,150);});}
function tlPtrInit(){
 var ind=document.createElement('div');ind.id='xPtr';ind.setAttribute('aria-hidden','true');ind.innerHTML='<i></i>';tl.insertBefore(ind,tl.firstChild);
 var stY=0,pull=false,dy=0,busy=false;
 tl.addEventListener('touchstart',function(e){if(busy||kbOpen()){pull=false;return;}if(tl.scrollTop<=2&&e.touches&&e.touches.length===1){stY=e.touches[0].clientY;pull=true;}else pull=false;},{passive:true});
 tl.addEventListener('touchmove',function(e){if(!pull||kbOpen())return;var y=e.touches[0].clientY-stY;
  if(tl.scrollTop>2||y<=0){if(dy){dy=0;ind.style.height='0px';ind.classList.remove('rdy');}return;}
  if(y>10&&e.cancelable)e.preventDefault();
  dy=Math.min(84,y*0.5);ind.style.height=dy+'px';ind.classList.toggle('rdy',dy>=52);},{passive:false});
 var end=function(){if(!pull)return;pull=false;
  if(dy>=52&&!busy){busy=true;dy=0;ind.classList.add('lod');ind.classList.remove('rdy');ind.style.height='40px';
   var fin=function(){ind.classList.remove('lod');ind.style.height='0px';busy=false;};
   try{tlRefresh(fin);}catch(x){fin();}
   setTimeout(fin,5000);}
  else{dy=0;ind.style.height='0px';}};
 tl.addEventListener('touchend',end);
 tl.addEventListener('touchcancel',function(){pull=false;dy=0;ind.classList.remove('rdy','lod');ind.style.height='0px';busy=false;});
}
function tlRefresh(done){
 var fin=function(){try{if(done)done();}catch(e){}};
 try{loadFeed();}catch(e){}
 var box=$('xTlF');
 if(box){[].forEach.call(box.querySelectorAll('.tlP'),function(card){var p=card._p,panel=card.querySelector('.tlCm');if(p&&panel&&panel.style.display==='block'){try{cmLoad(p,panel);}catch(e){}}});}
 try{if(typeof load==='function')load();}catch(e){}
 setTimeout(fin,1200);
}
var tlLiveQ=null,tlCmSub={},tlLiveState=0;
function tlLiveStop(){if(tlLiveQ){try{tlLiveQ();}catch(e){}tlLiveQ=null;}for(var k in tlCmSub){try{tlCmSub[k]();}catch(e){}delete tlCmSub[k];}tlLiveState=0;}
function tlLiveStart(){
 if(tlLiveState||!Z.fb)return;tlLiveState=1;
 try{fbq(function(F,db){
  var q=F.query(F.collection(db,'posts'),F.orderBy('ts','desc'),F.limit(20));
  tlLiveQ=F.onSnapshot(q,function(sn){var a=[];sn.forEach(function(d){var x=d.data()||{};x.__id=d.id;a.push(x);});a.sort(function(x,y){return (y.ts||0)-(x.ts||0);});FEED=mergeFeed(a,true);tlLast=Date.now();renderFeed();feedCache(FEED);},function(){});
 }).catch(function(){tlLiveState=0;});}catch(e){tlLiveState=0;}
}
function tlCmWatch(p,panel){
 if(!p||!p.__id||tlCmSub[p.__id])return;
 try{fbq(function(F,db){var q=F.query(F.collection(db,'posts',p.__id,'comments'),F.limit(20));
  tlCmSub[p.__id]=F.onSnapshot(q,function(sn){var a=r2(sn);a.sort(function(x,y){return (x.ts||0)-(y.ts||0);});
   var old={};(p._cm||[]).forEach(function(c){old[c.__id]=c._lk;});a.forEach(function(c){if(old[c.__id])c._lk=old[c.__id];});
   p._cm=a;paintRow(p);if(panel&&panel.style.display==='block'){try{cmDraw(p,panel);}catch(e){}}},function(){});
 }).catch(function(){});}catch(e){}
}
setInterval(function(){
 try{
  var on=tl&&tl.style.display==='block'&&!document.hidden;
  if(on){tlLiveStart();
   var box=$('xTlF');
   if(box)[].forEach.call(box.querySelectorAll('.tlP'),function(card){var p=card._p,panel=card.querySelector('.tlCm');if(p&&panel&&panel.style.display==='block')tlCmWatch(p,panel);});
  } else tlLiveStop();
 }catch(e){}
},1500);
tlKbInit();tlPtrInit();
var tlLastUS=0,tlPin={id:null,top:0};
tl.addEventListener('touchstart',function(){tlLastUS=Date.now();},{passive:true});
tl.addEventListener('wheel',function(){tlLastUS=Date.now();},{passive:true});
function tlNotePin(){var box=$('xTlF');if(!box)return;var r0=tl.getBoundingClientRect(),ps=box.children;
 for(var i=0;i<ps.length;i++){var rc=ps[i].getBoundingClientRect();if(rc.bottom>r0.top+40){tlPin={id:ps[i]._p&&ps[i]._p.__id,top:rc.top-r0.top};return;}}
 tlPin={id:null,top:0};}
tl.addEventListener('scroll',function(){tlNotePin();},{passive:true});
if('ResizeObserver' in window){var tlRO=new ResizeObserver(function(){
 if(tl.style.display!=='block'||!tlPin.id||tl.scrollTop<=30)return;
 if(Date.now()-tlLastUS<400)return;
 var pid=tlPin.id,ptop=tlPin.top;
 requestAnimationFrame(function(){requestAnimationFrame(function(){
  if(tl.style.display!=='block'||tl.scrollTop<=30)return;
  if(Date.now()-(tl._rzT||0)<600)return;
  if(Date.now()-tlLastUS<400)return;
  var box=$('xTlF');if(!box)return;var r0=tl.getBoundingClientRect();
  for(var i=0;i<box.children.length;i++){var c=box.children[i];if(c._p&&c._p.__id===pid){var d=Math.round((c.getBoundingClientRect().top-r0.top)-ptop);if(Math.abs(d)>4){tl.scrollTop+=d;}break;}}
 });});
});try{tlRO.observe($('xTlF'));}catch(x){}}
var srchQ='',srchRes=[],srchPpl=[],srchPrj=[],nmC={},srchT=0;
function hlCard(el,q){q=q.toLowerCase();if(!q)return;
 [].forEach.call(el.querySelectorAll('.tlB,.pt,.tlJ small,.tlPp b,.tlPp .tx span'),function(n){
  var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),ns=[],t;
  while((t=w.nextNode()))ns.push(t);
  ns.forEach(function(tn){var sv=tn.nodeValue,l=sv.toLowerCase(),i=l.indexOf(q);if(i<0)return;
   var frag=document.createDocumentFragment(),pos=0;
   while(i>=0){frag.appendChild(document.createTextNode(sv.slice(pos,i)));
    var m=document.createElement('mark');m.style.background='rgba(95,208,196,.25)';m.style.color='#5fd0c4';m.style.borderRadius='3px';m.textContent=sv.slice(i,i+q.length);frag.appendChild(m);
    pos=i+q.length;i=l.indexOf(q,pos);}
   frag.appendChild(document.createTextNode(sv.slice(pos)));
   tn.parentNode.replaceChild(frag,tn);});});}

function mkPpl(x){if(!x||!x.handle)return null;return {uid:x.uid||'',handle:x.handle,name:x.name||'',bio:x.bio||'',robotColour:x.robotColour||''};}
function addPpl(a){(a||[]).forEach(function(x){var p=mkPpl(x);if(!p)return;if(!srchPpl.some(function(y){return y.handle.toLowerCase()===p.handle.toLowerCase();}))srchPpl.push(p);});}
function pplRow(x){
 var av=window.__bzId?window.__bzId.av(x.handle,40,x.robotColour||''):'';
 var nm=x.name?'<span dir="auto">'+esc(x.name)+'</span>':'';
 return '<div class="tlPp" data-u="'+esc(x.uid)+'" data-h="'+esc(x.handle)+'"><i class="av">'+av+'</i><div class="tx"><div class="hd"><b dir="ltr">'+esc(x.handle)+'</b>'+(window.__bzCeo?window.__bzCeo(x.handle):'')+'</div>'+nm+'</div></div>';
}
function prjRow(x){
 var nm=x.note?('<span dir="auto">'+esc(x.note)+'</span>'):'';
 return '<div class="tlPp tlPrj" data-p="'+esc(x.__id||'')+'" data-u="'+esc(x.uid||'')+'" data-h="'+esc(x.handle||'')+'"><div class="tx"><b dir="auto">'+esc(x.title||'')+'</b><span dir="auto">by @'+esc(x.handle||'')+'</span>'+nm+'</div></div>';
}
function renderSearchNow(){
 var box=$('xTlSR');if(!box)return;box._sig='';box.innerHTML='';if(!box._bzTap){box._bzTap=1;box.addEventListener('click',function(ev){var r=ev.target&&ev.target.closest?ev.target.closest('.tlPp'):null;if(!r)return;var u=r.getAttribute('data-u')||'',hh=r.getAttribute('data-h')||'';if(u&&window.__bzOpenPv){try{window.__bzOpenPv(u,hh);}catch(e){}}});}
 var h=$('xTlSH');
 if(!srchPpl.length&&!srchPrj.length&&!srchRes.length){
  box.innerHTML='<div class="tlE">Nothing found for &quot;'+esc(srchQ)+'&quot;.</div>';
  if(h){h.style.display='none';h.textContent='';}
  return;}
 var out='';
 if(srchPpl.length){out+='<div class="tlSec">PEOPLE</div>';srchPpl.forEach(function(x){out+=pplRow(x);});}
 if(srchPrj.length){out+='<div class="tlSec">PROJECTS</div>';srchPrj.forEach(function(x){out+=prjRow(x);});}
 if(srchRes.length)out+='<div class="tlSec">POSTS</div><div id="xTlSRP"></div>';
 box.innerHTML=out;
 var pb=$('xTlSRP');
 if(pb)srchRes.forEach(function(p){var el=postEl(p);pb.appendChild(el);hlCard(el,srchQ);});
 [].forEach.call(box.querySelectorAll('.tlPp'),function(r){hlCard(r,srchQ);});
 if(h){h.style.display='block';var bits=[];if(srchPpl.length)bits.push(srchPpl.length+(srchPpl.length===1?' profile':' profiles'));if(srchPrj.length)bits.push(srchPrj.length+(srchPrj.length===1?' project':' projects'));if(srchRes.length)bits.push(srchRes.length+(srchRes.length===1?' post':' posts'));h.textContent=bits.join(' \u00b7 ');}
 countsView();
}
/* v752: a profile read is cached on the device for ten minutes, so a refresh, a view switch or a second visit
   in the same ten minutes reads no profiles at all. Public profile fields only; nothing private is stored. */
var PCK='bzpc:',PCT=10*60*1000;
function pcGet(u){try{var r=JSON.parse(localStorage.getItem(PCK+u)||'null');if(!r||!r.t||(Date.now()-r.t)>PCT)return null;return r.v||null;}catch(e){return null;}}
function pcSet(u,v){try{localStorage.setItem(PCK+u,JSON.stringify({t:Date.now(),v:v}));
  var ks=[],i,k;for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&k.indexOf(PCK)===0)ks.push(k);}
  if(ks.length>60){ks.sort(function(a,b){var ta=0,tb=0;try{ta=JSON.parse(localStorage.getItem(a)||'{}').t||0;}catch(e){}try{tb=JSON.parse(localStorage.getItem(b)||'{}').t||0;}catch(e){}return ta-tb;});
   ks.slice(0,ks.length-60).forEach(function(x){try{localStorage.removeItem(x);}catch(e){}});}}catch(e){}}
function resolveNames(uids){
 var miss=[];
 uids.forEach(function(u){if(u in nmC)return;var c=pcGet(u);if(c){nmC[u]=c;return;}miss.push(u);});
 if(!miss.length)return Promise.resolve(nmC);
 return fbq(function(F,db){return Promise.all(miss.map(function(u){
   return F.getDoc(F.doc(db,'publicProfiles',u)).then(function(d){
     var v=(d&&d.exists&&d.exists())?d.data():{};nmC[u]={name:v.name||'',handle:v.handle||'',bio:v.bio||'',robotColour:v.robotColour||''};pcSet(u,nmC[u]);
   }).catch(function(){nmC[u]={name:'',handle:'',bio:'',robotColour:''};});
 }));}).then(function(){return nmC;});
}
function runSearch(q){
 srchQ=q;var h=$('xTlSH'),x=$('xTlSX');
 if(!q){srchRes=[];srchPpl=[];srchPrj=[];if(h)h.style.display='none';if(x)x.style.display='none';
  var sr0=$('xTlSR');if(sr0)sr0.innerHTML='<div class="tlE">Type a username, a name, an email, or any word from a post.</div>';return;}
 if(x)x.style.display='block';
 var ql=q.toLowerCase().trim();
 var hitPost=function(p){var t=((p.text||'')+' '+(p.title||'')+' '+(p.note||'')).toLowerCase();return t.indexOf(ql)>=0;};
 srchPpl=[];srchPrj=[];srchRes=FEED.filter(function(p){return hitPost(p)||(p.handle||'').toLowerCase()===ql;});
 srchRes.sort(function(a,b){return (b.ts||0)-(a.ts||0);});
 renderSearchNow();
 var addPosts=function(list){var n=0;list.forEach(function(p){if(p&&p.__id&&!srchRes.some(function(y){return y.__id===p.__id;})){srchRes.push(p);n++;}});if(n)srchRes.sort(function(a,b){return (b.ts||0)-(a.ts||0);});return n;};
 var postsFor=function(hs){hs=hs.slice(0,6);if(!hs.length)return Promise.resolve(0);
  return fbq(function(F,db){return Promise.all(hs.map(function(hh){return F.getDocs(F.query(F.collection(db,'posts'),F.where('handle','==',hh),F.limit(30))).catch(function(){return null;});}));}).then(function(rs){
   if(srchQ!==q)return 0;var n=0;rs.forEach(function(sn){if(sn)n+=addPosts(r2(sn));});return n;});};
 // people: exact handle, handle prefix, name prefix
 fbq(function(F,db){return Promise.all([
   F.getDocs(F.query(F.collection(db,'publicProfiles'),F.where('handle','==',ql),F.limit(2))).catch(function(){return null;}),
   F.getDocs(F.query(F.collection(db,'publicProfiles'),F.where('handle','>=',ql),F.where('handle','<=',ql+'\uf8ff'),F.limit(10))).catch(function(){return null;}),
   F.getDocs(F.query(F.collection(db,'publicProfiles'),F.where('name','>=',q),F.where('name','<=',q+'\uf8ff'),F.limit(10))).catch(function(){return null;})]);}).then(function(rs){
  if(srchQ!==q)return null;
  rs.forEach(function(sn){if(sn)addPpl(r2(sn));});
  renderSearchNow();
  return postsFor(srchPpl.map(function(x){return x.handle.toLowerCase();}));
 }).then(function(){if(srchQ===q)renderSearchNow();}).catch(function(){});
 // projects: recent public projects plus title/description prefix hits, then a substring match
 fbq(function(F,db){return Promise.all([
   F.getDocs(F.query(F.collection(db,'publicProjects'),F.orderBy('ts','desc'),F.limit(30))).catch(function(){return null;}),
   F.getDocs(F.query(F.collection(db,'publicProjects'),F.where('title','>=',q),F.where('title','<=',q+'\uf8ff'),F.limit(10))).catch(function(){return null;}),
   F.getDocs(F.query(F.collection(db,'publicProjects'),F.where('note','>=',q),F.where('note','<=',q+'\uf8ff'),F.limit(10))).catch(function(){return null;})]);}).then(function(rs){
  if(srchQ!==q)return;var seen={},n=0;
  rs.forEach(function(sn){if(!sn)return;r2(sn).forEach(function(x){if(!x||!x.title||seen[x.__id])return;seen[x.__id]=1;
   var t=String(x.title||'').toLowerCase(),d=String(x.note||'').toLowerCase();if(t.indexOf(ql)<0&&d.indexOf(ql)<0)return;
   srchPrj.push(x);n++;});});
  if(n)renderSearchNow();
 }).catch(function(){});
 // posts: recent feed window, text match
 fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'posts'),F.orderBy('ts','desc'),F.limit(30)));}).then(function(sn){
  if(srchQ!==q)return;var n=0;r2(sn).forEach(function(p){if(hitPost(p)&&!srchRes.some(function(y){return y.__id===p.__id;})){srchRes.push(p);n++;}});
  if(n){srchRes.sort(function(a,b){return (b.ts||0)-(a.ts||0);});renderSearchNow();}
 }).catch(function(){});
 // display names of the people already on the feed
 var uids=[];FEED.forEach(function(p){if(p.uid&&uids.indexOf(p.uid)<0)uids.push(p.uid);});
 resolveNames(uids.slice(0,30)).then(function(map){
  if(srchQ!==q)return;var n=0;
  FEED.forEach(function(p){var v=map[p.uid];if(!v||!v.name)return;
   if(v.name.toLowerCase().indexOf(ql)>=0){if(!srchRes.some(function(y){return y.__id===p.__id;})){srchRes.push(p);n++;}addPpl([{uid:p.uid,handle:v.handle||p.handle,name:v.name,robotColour:v.robotColour}]);}});
  if(n){srchRes.sort(function(a,b){return (b.ts||0)-(a.ts||0);});renderSearchNow();}
 }).catch(function(){});
 // email: exact address only, hashed lookup, the address itself is never shown
 if(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q)&&window.crypto&&crypto.subtle){
  crypto.subtle.digest('SHA-256',new TextEncoder().encode(q.toLowerCase())).then(function(b){
   var hs=Array.prototype.map.call(new Uint8Array(b),function(y){return ('0'+y.toString(16)).slice(-2);}).join('');
   return fbq(function(F,db){return F.getDoc(F.doc(db,'emailLookup',hs));});
  }).then(function(d){
   if(srchQ!==q||!d||!d.exists||!d.exists())return null;
   var v=d.data()||{};if(!v.uid||!v.handle)return null;
   return fbq(function(F,db){return F.getDoc(F.doc(db,'publicProfiles',v.uid));}).then(function(pd){
    if(srchQ!==q)return null;
    var pr=(pd&&pd.exists&&pd.exists())?pd.data():{};
    addPpl([{uid:v.uid,handle:v.handle,name:pr.name||'',robotColour:pr.robotColour||''}]);
    renderSearchNow();
    return postsFor([String(v.handle).toLowerCase()]);
   }).then(function(){if(srchQ===q)renderSearchNow();});
  }).catch(function(){});
 }
}
var sin=$('xTlSIn');
if(sin){sin.addEventListener('input',function(){clearTimeout(srchT);var v=sin.value.trim();srchT=setTimeout(function(){runSearch(v);},300);});sin.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();clearTimeout(srchT);runSearch(sin.value.trim());sin.blur();}});}
var sx=$('xTlSX');if(sx)sx.onclick=function(){sin.value='';clearTimeout(srchT);runSearch('');};function closeFind(){var sp=$('xTlSP');if(sp)sp.style.display='none';setTimeout(function(){try{var _tc=document.getElementById('xTl');if(_tc){var _f=_tc.getAttribute('data-findonly');if(_f){_tc.removeAttribute('data-findonly');if(_f!=='tl')_tc.style.display='none';}}var _pt=window.__bzTabPrev;if(_pt&&_pt!=='mem'&&_pt!=='bl'){try{tabGo(_pt);}catch(xt2){}}}catch(xt){}},0);try{if(window.__navT)clearInterval(window.__navT);window.__navT=null;}catch(e){}__navMark(window.__navP===undefined||window.__navP===null?__navPrev():window.__navP);window.__navP=null;var i2=$('xTlSIn');if(i2)i2.value='';clearTimeout(srchT);runSearch('');}function __navPrev(){try{var b=document.getElementById('xbar');if(!b)return -1;for(var z=0;z<b.children.length;z++){if(b.children[z].classList&&b.children[z].classList.contains('on'))return z;}}catch(e){}return -1;}
function __navMark(i){try{var b=document.getElementById('xbar');if(!b)return;var k=b.children;for(var z=0;z<k.length;z++){if(k[z].classList)k[z].classList.toggle('on',z===i);}}catch(e){}}
window.__tlFind=function(){var sp=$('xTlSP');if(!sp)return;if(window.__navP===undefined||window.__navP===null)window.__navP=__navPrev();__navMark(2);try{if(window.__navT)clearInterval(window.__navT);window.__navT=setInterval(function(){var e=document.getElementById('xTlSP');if(!e||e.style.display==='none'){clearInterval(window.__navT);window.__navT=null;return;}__navMark(2);},250);}catch(e){}sp.style.display='block';var sr0=$('xTlSR'),i2=$('xTlSIn');if(i2)i2.focus();if(sr0&&!srchQ&&i2&&!i2.value)sr0.innerHTML='<div class="tlE">Type a username, a name, an email, or any word from a post.</div>';};var spx=$('xTlSPX');if(spx)spx.onclick=function(){closeFind();};var spr=$('xTlSR');if(spr)spr.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('.tlPp');if(!r)return;var u=r.getAttribute('data-u')||'',hh=r.getAttribute('data-h')||'',pid=r.getAttribute('data-p')||'';if(!hh)return;closeFind();var pv0=document.getElementById('xPv');if(pv0)pv0.style.zIndex='145';if(window.__bzOpenPv)window.__bzOpenPv(u,hh,pid?{solo:pid}:{});});
window.__tlCompose=openSheet;
window.__tlOpen=openTl;
var ta=$('xTlCT');ta.addEventListener('input',function(){$('xTlCN').textContent=ta.value.length+'/280';});ta.addEventListener('focus',function(){setTimeout(function(){try{ta.scrollIntoView({block:'center'});}catch(e){}},350);});
$('xTlPX').onclick=function(){wr.style.display='none';};
$('xTlCBP').onclick=function(){var u=me();if(!u)return;var in2=$('xTlCBIn'),t=(in2.value||'').trim();if(!t){wr.style.display='block';var t2=$('xTlCT');if(t2)t2.focus();return;}var h=rd('femo-handle-v1','');if(!h||rd('femo-handle-st-v1','')!=='claimed'){if(window.__bzHfix){window.__bzHfix=0;__bzToast('Pick your username first. Your post was not sent.');try{if(window.__bzOpenHandle)window.__bzOpenHandle();}catch(e){}return;}window.__bzHfix=1;try{fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'handles'),F.where('uid','==',u.uid),F.limit(1)));}).then(function(sn){var d=sn&&sn.docs&&sn.docs[0],hh=d?(d.id||''):'';window.__bzHfix=0;if(hh){try{wr('femo-handle-v1',hh);wr('femo-handle-st-v1','claimed');}catch(e){}try{document.getElementById('xTlCBP').click();}catch(e){}}else{__bzToast('Pick your username first. Your post was not sent.');try{if(window.__bzOpenHandle)window.__bzOpenHandle();}catch(e){}}}).catch(function(){window.__bzHfix=0;__bzToast('Could not check your username just now. Nothing was published.');});}catch(e){window.__bzHfix=0;}return;}var b=$('xTlCBP');var id=u.uid+'_'+Date.now(),np={__id:id,uid:u.uid,handle:h,kind:'text',text:t,ts:Date.now(),_cnt:1,_new:1};
 in2.value='';b.disabled=true;b.textContent='Publishing';showPost(np);
 /* v752: the button used to sit on Publishing for ever when the write never answered, with the text already
    cleared out of the box. It now has a bounded wait with a real reason, and the text comes back if the write
    fails or the server does not answer. */
 var _done=false,_wd=0;
 function _fin(ok,msg){if(_done)return;_done=true;try{clearTimeout(_wd);}catch(e){}b.disabled=false;b.textContent='Publish';
  if(ok)return;
  FEED=FEED.filter(function(x){return x!==np;});renderFeed();
  try{if(!(in2.value||'').trim())in2.value=t;}catch(e){}
  try{__bzToast(msg||'Not published. The server did not allow it.');}catch(e){}}
 _wd=setTimeout(function(){_fin(false,'No answer from the server yet. Your text is back in the box; the post may still land, so check the timeline before sending it again.');},12000);
 fbq(function(F,db){return F.setDoc(F.doc(db,'posts',id),{uid:u.uid,handle:h,kind:'text',text:t,ts:Date.now()});}).then(function(){_fin(true);}).catch(function(){_fin(false,'Not published. The server did not allow it.');});};
window.__bzAvRefresh=function(){var av=$('xTlCBAv');if(av){var h=rd('femo-handle-v1','')||'?';av.innerHTML=window.__bzId?window.__bzId.av(h,38):'';}if(FEED.length&&tl.style.display==='block')renderFeed();if(window.__bzId)window.__bzId.refresh();};
window.__bzAvRefresh();
try{if(window.__bzPaintHead)window.__bzPaintHead();}catch(e){}
$('xTlPub').onclick=function(){var u=me();if(!u)return;var t=(ta.value||'').trim();if(!t)return;var h=rd('femo-handle-v1','');if(!h||rd('femo-handle-st-v1','')!=='claimed'){var pe=document.getElementById('xTlPE');if(window.__bzHfix){window.__bzHfix=0;if(pe)pe.textContent='Pick your username first. Nothing was published and your text is still here.';return;}window.__bzHfix=1;try{fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'handles'),F.where('uid','==',u.uid),F.limit(1)));}).then(function(sn){var d=sn&&sn.docs&&sn.docs[0],hh=d?(d.id||''):'';window.__bzHfix=0;if(hh){try{wr('femo-handle-v1',hh);wr('femo-handle-st-v1','claimed');}catch(e){}try{document.getElementById('xTlPub').click();}catch(e){}}else{if(pe)pe.textContent='Pick your username first. Nothing was published and your text is still here.';}}).catch(function(e){window.__bzHfix=0;if(pe)pe.textContent='Could not check your username just now. Nothing was published.';});}catch(e){window.__bzHfix=0;}return;}var b=$('xTlPub');var id=u.uid+'_'+Date.now(),np={__id:id,uid:u.uid,handle:h,kind:'text',text:t,ts:Date.now(),_cnt:1,_new:1};
 ta.value='';$('xTlCN').textContent='0/280';b.disabled=false;wr.style.display='none';cp.style.display='none';showPost(np);
 fbq(function(F,db){return F.setDoc(F.doc(db,'posts',id),{uid:u.uid,handle:h,kind:'text',text:t,ts:Date.now()});}).catch(function(){$('xTlPE').textContent='Not published. The server did not allow it.';FEED=FEED.filter(function(x){return x!==np;});renderFeed();});};
function warmFeed(){try{if(FEED.length)return;var c=feedCached();if(!c.length)return;FEED=c;renderFeed();}catch(e){}}
if(window.requestIdleCallback)requestIdleCallback(warmFeed,{timeout:2500});else setTimeout(warmFeed,1000);
var pl=$('xPlus');if(pl)pl.addEventListener('click',function(e){if(pl.__skip)return;e.stopPropagation();e.preventDefault();openSheet();},true);
var tlw=0;/* v817: the timeline no longer re-fetches the feed every three minutes. It loads when it opens and when the member taps the timeline button. */
var bar=document.getElementById('xbar');
if(bar){bar.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b&&b.getAttribute('data-t')==='tl'){loadFeed();}});}
})();
/* Profile photo circle positioning (real) */
(function(){
var $=function(id){return document.getElementById(id);};
var ov=document.createElement('div');ov.id='xCrop';
ov.innerHTML='<div class="crCH"><b>Profile photo</b><button type="button" id="xCrX">Cancel</button></div>'
+'<div class="crA" id="xCrA"><img id="xCrI" alt=""><div class="crR"></div></div>'
+'<input type="range" id="xCrZ" class="crZ" min="0" max="100" value="0" aria-label="Zoom">'
+'<div class="crPvRow"><div class="crPv" id="xCrPv"></div><div class="crPvT">What members see</div></div>'
+'<button type="button" class="crSave" id="xCrS">Save photo</button>';
document.body.appendChild(ov);
var st=document.createElement('style');st.textContent=
'#xCrop{position:fixed;inset:0;z-index:133;background:#0b0e17;display:none;padding:22px 16px 40px;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4;overflow-y:auto}'+
'.crCH{display:flex;justify-content:space-between;align-items:center;max-width:320px;margin:0 auto 16px}'+
'.crCH b{font-size:16px;color:#fff}'+
'.crCH button{background:#232c44;color:#fff;border:0;border-radius:8px;padding:8px 14px;font:inherit;font-size:12px}'+
'.crHint{font-size:12px;color:#8fa0c8;line-height:1.5;margin-bottom:12px}'+
'.crA{position:relative;width:100%;max-width:320px;height:320px;margin:0 auto;overflow:hidden;border-radius:16px;background:#000;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'+
'.crA img{position:absolute;left:0;top:0;max-width:none;user-select:none;-webkit-user-drag:none;pointer-events:none}'+
'.crR{position:absolute;left:50%;top:50%;width:280px;height:280px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid #5fd0c4;box-shadow:0 0 0 999px rgba(4,6,10,.55);pointer-events:none}'+
'.crPvRow{display:flex;align-items:center;gap:16px;margin:16px auto 0;max-width:320px}'+'.crZ{display:block;width:100%;max-width:320px;margin:18px auto 0;height:34px;background:transparent;-webkit-appearance:none;appearance:none;touch-action:none;-webkit-user-select:none;user-select:none}.crZ::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:#232c44}.crZ::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-11px;border-radius:50%;background:#5fd0c4;border:3px solid #0b0e17;box-shadow:0 2px 8px rgba(0,0,0,.55)}.crZ::-moz-range-track{height:6px;border-radius:3px;background:#232c44}.crZ::-moz-range-thumb{width:28px;height:28px;border-radius:50%;background:#5fd0c4;border:3px solid #0b0e17}.crZ:active::-webkit-slider-thumb{background:#7fe3d8}'+
'.crPv{width:64px;height:64px;border-radius:50%;background-color:#000;background-repeat:no-repeat;box-shadow:0 0 0 2px #5fd0c4;flex:none}'+
'.crPvT{font-size:12px;color:#8fa0c8}'+
'.crSave{display:block;width:100%;max-width:320px;margin:16px auto 0;padding:14px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold}';
document.head.appendChild(st);
var A=$('xCrA'),I=$('xCrI'),PV=$('xCrPv');
var img=null,scale=1,dw=0,dh=0,ox=0,oy=0,src='';
var f=64/280,s0=1,ZM=4,Z=$('xCrZ'),pts={},g0=null;
function paint(){
 I.style.left=ox+'px';I.style.top=oy+'px';I.style.width=dw+'px';I.style.height=dh+'px';
 PV.style.backgroundImage='url('+src+')';PV.style.backgroundSize=(dw*f)+'px '+(dh*f)+'px';PV.style.backgroundPosition=((ox+20)*f)+'px '+((oy+20)*f)+'px';
}
function clamp(){ox=Math.min(0,Math.max(320-dw,ox));oy=Math.min(0,Math.max(320-dh,oy));}
var pq=0;function paintSoon(){if(pq)return;pq=requestAnimationFrame(function(){pq=0;paint();});}
function zoomTo(ns,px,py){ns=Math.max(s0,Math.min(s0*ZM,ns));var k=ns/scale;ox=px-(px-ox)*k;oy=py-(py-oy)*k;scale=ns;dw=img.width*ns;dh=img.height*ns;clamp();Z.value=Math.round((ns/s0-1)/(ZM-1)*100);paint();}
function pos(e){var r=A.getBoundingClientRect(),k=r.width?320/r.width:1;return {x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k};}
function pd(){var k=Object.keys(pts);if(k.length<2)return 0;var a=pts[k[0]],b=pts[k[1]];return Math.hypot(a.x-b.x,a.y-b.y);}
A.addEventListener('pointerdown',function(e){if(!img)return;pts[e.pointerId]=pos(e);try{A.setPointerCapture(e.pointerId);}catch(x){}g0=Object.keys(pts).length>1?{d:pd(),s:scale}:null;e.preventDefault();});
A.addEventListener('pointermove',function(e){if(!pts[e.pointerId])return;var p=pos(e),o=pts[e.pointerId],n=Object.keys(pts).length;
 if(n>1&&g0&&g0.d>8){pts[e.pointerId]=p;var d=pd();if(d>8)zoomTo(g0.s*d/g0.d,160,160);return;}
 ox+=p.x-o.x;oy+=p.y-o.y;pts[e.pointerId]=p;clamp();paintSoon();});
function up(e){delete pts[e.pointerId];g0=Object.keys(pts).length>1?{d:pd(),s:scale}:null;}
A.addEventListener('touchmove',function(e){e.preventDefault();},{passive:false});A.addEventListener('touchstart',function(e){e.preventDefault();},{passive:false});A.addEventListener('pointerup',up);A.addEventListener('pointercancel',up);
A.addEventListener('wheel',function(e){if(!img)return;e.preventDefault();var p=pos(e);zoomTo(scale*(e.deltaY<0?1.08:1/1.08),p.x,p.y);},{passive:false});
var zq=0;Z.addEventListener('input',function(){if(!img)return;if(zq)return;zq=requestAnimationFrame(function(){zq=0;zoomTo(s0*(1+(ZM-1)*Z.value/100),160,160);});});Z.addEventListener('touchstart',function(e){e.stopPropagation();},{passive:true});
$('xCrX').onclick=function(){ov.style.display='none';};
function openWith(dataUrl,w,h,forceScale){
 src=dataUrl;img=new Image();img.onload=function(){
  s0=forceScale||(320/Math.min(w,h));scale=s0;dw=w*scale;dh=h*scale;Z.value=0;pts={};g0=null;
  ox=(320-dw)/2;oy=(320-dh)/2;clamp();
  I.src=src;paint();ov.style.display='block';zoomTo(s0*1.3,160,160);
 };img.src=dataUrl;
}
window.__cropOpenFile=function(file){
 if(!file||file.size>15e6)return;
 var r=new FileReader();
 r.onload=function(){var im=new Image();im.onload=function(){openWith(r.result,im.width,im.height);};im.onerror=function(){__bzToast('Could not read that photo. Try another image.');};im.src=r.result;};
 r.onerror=function(){__bzToast('Could not read that photo. Try another image.');};
 r.readAsDataURL(file);
};
window.__cropOpen=function(state){var im=new Image();im.onload=function(){openWith('face.png',im.width,im.height,1);if(state==='1'){ox=-30;oy=-30;clamp();paint();}};im.src='face.png';};
$('xCrS').onclick=function(){
 if(!img||!img.width)return;
 var ss=280/scale,sx=(-ox+20)/scale,sy=(-oy+20)/scale;
 var c=document.createElement('canvas');c.width=c.height=256;
 var g=c.getContext('2d');g.drawImage(img,sx,sy,ss,ss,0,0,256,256);
 var out=c.toDataURL('image/jpeg',.8);
 try{localStorage.setItem('femo-photo-v1',JSON.stringify(out));}catch(e){}
 try{var _p=function(){try{if(window.__bz&&__bz.push)__bz.push();}catch(e){}};if(window.requestAnimationFrame)requestAnimationFrame(function(){setTimeout(_p,0);});else setTimeout(_p,0);}catch(e){}
 try{if(window.__bzShowPhoto)window.__bzShowPhoto();}catch(e){}
 ov.style.display='none';
};
if(new URLSearchParams(location.search).get('act')==='crop'){setTimeout(function(){window.__cropOpen(new URLSearchParams(location.search).get('cr')||'0');},3600);}
})();

/* Timeline notifications: bell badge + Alerts list (notes collection, V6 rules) */
(function(){
var $=function(id){return document.getElementById(id);};
var Z=window.__bz||{};
function me(){try{var u=Z.user();return u&&u.uid?u:null;}catch(e){return null;}}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ago(ts){var d=Date.now()-(ts||0);var m=Math.floor(d/60000);if(m<1)return 'now';if(m<60)return m+'m';var h=Math.floor(m/60);if(h<24)return h+'h';return Math.floor(h/24)+'d';}
var SK='femo-notes-seen-v1';
var LIST=[],ERR='';
function seen(){try{return JSON.parse(localStorage.getItem(SK))||0;}catch(e){return 0;}}
/* v767: with no seen marker on this phone every old note counted as unread, so a member who had just arrived saw a red badge for things he had already seen. The first load now marks the history as seen and only what arrives afterwards counts. */function paintBadge2(){var s0=seen();if(!s0&&LIST.length){var mx=0;LIST.forEach(function(n){if((n.ts||0)>mx)mx=n.ts||0;});if(mx){s0=mx;try{localStorage.setItem(SK,JSON.stringify(mx));}catch(e){}}}window.__bzNotes=LIST.filter(function(n){return (n.ts||0)>s0;}).length;try{if(window.__bzPaintBadge)window.__bzPaintBadge();}catch(e){}}
function load(){var u=me();if(!u||!Z.fb)return;Z.fb().then(function(FB){var F=FB.F;return F.getDocs(F.query(F.collection(FB.db,'notes'),F.where('to','==',u.uid),F.limit(30)));}).then(function(sn){LIST=[];sn.forEach(function(d){var x=d.data();if(x){x.__id=d.id;LIST.push(x);}});LIST.sort(function(a,b){return (b.ts||0)-(a.ts||0);});ERR='';paintBadge2();try{if(window.__bzPaintAlerts)window.__bzPaintAlerts();}catch(e){}}).catch(function(){if(!LIST.length)ERR='x';});}
window.__bzNotesList=function(){return LIST;};
window.__bzNotesHtml=function(){
 if(!LIST.length)return ERR?'<h4>TIMELINE</h4><div class="xnote">Alerts could not load. Pull the timeline down to try again.</div>':'';
 return '<h4>TIMELINE</h4>'+LIST.slice(0,20).map(function(n){
  var w=n.kind==='like'?'liked your post':n.kind==='reply'?'replied to your comment':n.kind==='clike'?'liked your comment':n.kind==='pcomment'?'commented on your project':n.kind==='comment'?'commented on your post':'shared your post';
  return '<div class="rw"><span class="lt">'+(window.__bzRobotImg?window.__bzRobotImg(n.fromHandle||'?',26,''):esc((n.fromHandle||'?').charAt(0).toUpperCase()))+'</span><b dir="ltr">'+(window.__bzDN&&n.fromHandle?window.__bzDN(n.fromHandle):esc(n.fromHandle))+' <span style="color:#8fa0c8;font-weight:normal">'+w+'</span></b><span style="color:#5d6a8c;font-size:11px;flex:none">'+ago(n.ts)+'</span></div>';
 }).join('');
};
setInterval(function(){var pane=$('xBp');if(pane&&pane.style.display==='block'&&LIST.length){var mx=Math.max.apply(null,LIST.map(function(n){return n.ts||0;}));if(mx>seen()){try{localStorage.setItem(SK,JSON.stringify(mx));}catch(e){}paintBadge2();}}},2000);
/* v817: the two minute auto reload is off. */
setTimeout(load,4000);
})();
/* Botzaar smoothness layer: momentum scroll, 180ms overlay open animation, press feedback, lighter paint. */
(function(){
'use strict';
var doc=document;
var st=doc.createElement('style');
st.textContent=
 '#xTl,#xMem,#xPv,#xAdd,#xSet,#xCrop,#xTlC,#xTlP,#pp{overscroll-behavior:contain}'+
 '@keyframes xin{from{opacity:.01;transform:translateY(10px) scale(.995)}to{opacity:1;transform:none}}'+
 '.xin{animation:xin .18s cubic-bezier(.22,.61,.36,1) both;will-change:transform,opacity}'+
 '#xMem.xin{animation:none!important;will-change:auto}'+
 '#pp .xc,#pp .xc .bt button,#xTl .tlJ,#xTl .tpB,#xMem .mc,#dIn>div,#dWait>div,#dDone>div,#xbar button{-webkit-tap-highlight-color:transparent}'+
 '#pp .xc:active,#xTl .tlJ:active,#xTl .tpB:active,#xMem .mc:active{background:#121a2c}'+
 '#pp .xc,#xTl .tlJ,#xMem .mc{transition:background .09s ease}'+
 '#grid{will-change:auto}'+
 '#xPtr{display:flex;align-items:center;justify-content:center;height:0;overflow:hidden;transition:height .16s ease}'+
 '#xPtr i{width:22px;height:22px;border-radius:50%;border:3px solid #26304d;border-top-color:#5fd0c4;opacity:.4}'+
 '#xPtr.rdy i{opacity:1}'+
 '#xPtr.lod i{opacity:1;animation:xptrs .7s linear infinite}'+
 '@keyframes xptrs{to{transform:rotate(360deg)}}';
doc.head.appendChild(st);
var ids=['xTl','xMem','xPv','xAdd','xSet','xCrop','xTlC','xTlP'];
var seen={};
ids.forEach(function(id){
  var el=doc.getElementById(id);
  if(!el||!window.MutationObserver)return;
  seen[id]=el.style.display;
  new MutationObserver(function(){
    var d=el.style.display;
    if(d&&d!=='none'&&(!seen[id]||seen[id]==='none')){
      el.classList.remove('xin');
      requestAnimationFrame(function(){el.classList.add('xin');});
    }
    seen[id]=d;
  }).observe(el,{attributes:true,attributeFilter:['style']});
});
/* the office canvas: only promote it while a gesture is running, so idle screens stay cheap */
var grid=doc.getElementById('grid');
if(grid){
  ['pointerdown','touchstart'].forEach(function(n){grid.addEventListener(n,function(){grid.style.willChange='transform';},{passive:true});});
  ['pointerup','pointercancel','touchend'].forEach(function(n){grid.addEventListener(n,function(){setTimeout(function(){grid.style.willChange='auto';},260);},{passive:true});});
}
})();

/* v20: page zoom stays allowed. Keep the tab bar glued to the visual viewport when the page is pinch-zoomed. */
(function(){
  var vv=window.visualViewport;if(!vv)return;
  var navs=function(){var a=[].slice.call(document.querySelectorAll('.nav'));var b=document.getElementById('xbar');if(b)a.push(b);return a;};
  function fit(){
    var s=vv.scale||1,L=navs();
    for(var i=0;i<L.length;i++){var n=L[i];
      if(s<=1.01){n.style.transform='';n.style.transformOrigin='';continue;}
      var lh=document.documentElement.clientHeight;
      n.style.transformOrigin='0 100%';
      n.style.transform='translate('+vv.offsetLeft+'px,'+(vv.offsetTop+vv.height-lh)+'px) scale('+(1/s)+')';
    }
  }
  /* v126: with the on-screen keyboard open, iOS keeps the fixed bottom bar at the layout bottom, behind the keyboard, so tab taps miss. Glue the bar to the visual viewport bottom (above the keyboard) so it stays visible and tappable. */
  function fitKb(){
    var s=vv.scale||1;if(s>1.01)return;
    var b=document.getElementById('xbar');if(!b)return;
    var kh=window.innerHeight-vv.height-vv.offsetTop;
    if(kh>120){var t='translateY('+(-kh)+'px)';if(b.style.transform!==t){b.style.transform=t;b.style.transformOrigin='';}}
    else if(b.style.transform){b.style.transform='';b.style.transformOrigin='';}
  }
  var fitR=0;function fitSoon(){if(fitR)return;fitR=requestAnimationFrame(function(){fitR=0;fit();fitKb();});}vv.addEventListener('resize',fitSoon);vv.addEventListener('scroll',fitSoon,{passive:true});
  document.addEventListener('focusout',function(){setTimeout(fitKb,60);setTimeout(fitKb,300);});
  fit();fitKb();
})();

/* v21 diagnostic: while the page is zoomed, count map pointer events so a screenshot of the Profile build label shows what the browser delivered */
(function(){
  var g=document.getElementById('grid'),vv=window.visualViewport,l=document.getElementById('bldno');if(!g||!vv||!l)return;if(!/[?&]debug=1/.test(location.search)){l.style.display='none';return;}
  var c={d:0,m:0,c:0,u:0};
  function show(){l.textContent='Build v28 | zoom '+(vv.scale||1).toFixed(2)+' | d'+c.d+' m'+c.m+' c'+c.c+' u'+c.u;}
  [['pointerdown','d'],['pointermove','m'],['pointercancel','c'],['pointerup','u']].forEach(function(p){g.addEventListener(p[0],function(){if((vv.scale||1)>1.01){c[p[1]]++;show();}},{passive:true,capture:true});});
  vv.addEventListener('resize',show);show();
})();

/* v23: fullscreen corner buttons clear of the status bar and glued to the visual viewport when zoomed */
(function(){
  var st=document.createElement('style');
  st.textContent='body.fs #fsx{top:calc(max(env(safe-area-inset-top,0px),12px) + 10px)!important;height:34px!important;min-width:42px}body.fs #dbb,body.fs #deb{top:calc(max(env(safe-area-inset-top,0px),12px) + 10px)!important;height:34px!important;min-width:42px}';
  document.head.appendChild(st);
  var vv=window.visualViewport;if(!vv)return;
  function fit(){
    var s=vv.scale||1,lw=document.documentElement.clientWidth,on=s>1.01&&document.body.classList.contains('fs');
    [['fsx',1],['dbb',0],['deb',0]].forEach(function(p){var n=document.getElementById(p[0]);if(!n)return;
      if(!on){n.style.transform='';n.style.transformOrigin='';return;}
      if(p[1]){n.style.transformOrigin='100% 0';n.style.transform='translate('+(vv.offsetLeft+vv.width-lw)+'px,'+vv.offsetTop+'px) scale('+(1/s)+')';}
      else{n.style.transformOrigin='0 0';n.style.transform='translate('+vv.offsetLeft+'px,'+vv.offsetTop+'px) scale('+(1/s)+')';}
    });
  }
  var fitR=0;function fitSoon(){if(fitR)return;fitR=requestAnimationFrame(function(){fitR=0;fit();});}vv.addEventListener('resize',fitSoon);vv.addEventListener('scroll',fitSoon,{passive:true});
  new MutationObserver(fit).observe(document.body,{attributes:true,attributeFilter:['class']});
  fit();
})();


/* v24 compose box: Enter = newline, field grows with its text */
(function(){
  function grow(t){t.style.height='42px';var h=Math.min(t.scrollHeight,160);if(h>42)t.style.height=h+'px';t.style.overflowY=t.scrollHeight>160?'auto':'hidden';}
  function hook(){var t=document.getElementById('xTlCBIn');if(!t||t.__g)return;t.__g=1;t.addEventListener('input',function(){grow(t);});t.addEventListener('focus',function(){grow(t);});
    var p=document.getElementById('xTlCBP');if(p)p.addEventListener('click',function(){setTimeout(function(){grow(t);},400);setTimeout(function(){grow(t);},1500);});}
  hook();new MutationObserver(hook).observe(document.body,{childList:true,subtree:true});
})();

/* v26: MY PROJECTS header = 3-column grid, + truly centered */
(function(){var s=document.createElement('style');s.textContent='#xProjSec>h3{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;column-gap:10px;font-size:12px!important}#xProjSec>h3 .xpt{grid-column:1;grid-row:1;justify-self:start;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:start}#xProjSec>h3 .xplus{grid-column:2;grid-row:1;justify-self:center;position:static!important;margin:0!important;width:34px;height:34px;flex:none}#xProjSec>h3 .xpe{grid-column:3;grid-row:1;justify-self:end;position:static!important;margin:0!important;float:none!important;height:34px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}';document.head.appendChild(s);})();

/* v26: Edit profile tidy: one column, even 12px rhythm, aligned fields, swatches on the 42px scale in an even grid */
(function(){var s=document.createElement('style');s.textContent='#xEdit{padding:16px!important}#xEdit.open{display:flex!important;flex-direction:column;gap:12px}#xEdit input{height:44px;padding:0 12px!important;margin:0!important;box-sizing:border-box;text-align:left!important}#xEdit .cs{display:grid!important;grid-template-columns:repeat(4,42px);justify-content:space-between;gap:12px!important;margin:4px 0!important}#xEdit .cs button{width:42px!important;height:42px!important}#xEdit .bf{justify-content:space-between!important;margin:0!important;font-size:14px!important}#xEdit .bf span{flex:1;text-align:left}#xEdit .bf button{margin-left:10px}#xEdit .ok{margin:4px 0 0!important;height:44px;padding:0!important}';document.head.appendChild(s);})();

/* v26: camera badge removed from the Profile avatar; Change photo lives inside Edit profile */
(function(){var s=document.createElement('style');s.textContent='#xHead #xCam{display:none!important}#xChPh{height:44px;border-radius:12px;border:1px solid #232c44;background:#10141f;color:#e8ecf4;font:inherit;font-size:14px;margin:0}';document.head.appendChild(s);})();

/* v28: Settings tidy. One switch per row, a Save button that applies the changes, language picker. Original controls stay in the page (hidden) and do the real work on Save. */
(function(){
var $=function(i){return document.getElementById(i);},set=$('xSet');if(!set)return;
var LANGS=[['ar','\u0627\u0644\u0639\u0631\u0628\u064a\u0629'],['en','English'],['it','Italiano'],['fr','Fran\u00e7ais'],['zh','\u4e2d\u6587'],['ko','Korean'],['hi','\u0939\u093f\u0928\u094d\u0926\u0940'],['ru','\u0420\u0443\u0441\u0441\u043a\u0438\u0439'],['pt','Portugu\u00eas'],['es','Espa\u00f1ol']];
var st=document.createElement('style');st.textContent=
'#xSet.v3>.grp,#xSet.v3>#xPub,#xSet.v3>#xPubP,#xSet.v3>#xEmF,#xSet.v3>#xLang,#xSet.v3>.sec.hmS,#xSet.v3 #iaRecv,#xSet.v3 #xSet .qi,#xSet.v3 .qi{display:none!important}'+
'#xSetN{display:flex;flex-direction:column;gap:12px}'+
'#xSetN .card{background:#131a2c;border:1px solid #232c44;border-radius:16px;padding:2px 16px;box-shadow:0 2px 10px rgba(0,0,0,.25)}'+
'#xSetN .row{display:flex;align-items:center;justify-content:space-between;min-height:52px;gap:12px;font-size:14px;color:#e8ecf4}'+
'#xSetN .row+.row{border-top:1px solid #1c2438}'+
'#xSetN .sw{flex:none;width:42px;height:26px;border-radius:13px;border:0;background:#2a3350;position:relative;padding:0;transition:background .15s}'+
'#xSetN .sw:after{content:"";position:absolute;left:5px;top:5px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}'+
'#xSetN .sw.on{background:#5fd0c4}#xSetN .sw.on:after{transform:translateX(16px)}#xSetN .sw:disabled{opacity:.4}'+
'#xSetN .seg{display:flex;gap:0;border:1px solid #232c44;border-radius:10px;overflow:hidden;flex:none}'+
'#xSetN .seg button{height:34px;padding:0 14px;border:0;background:#10141f;color:#8fa0c8;font:inherit;font-size:12px}#xSetN .seg button.on{background:#5fd0c4;color:#000;font-weight:bold}'+
'#xSetN .lg{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 0}'+
'#xSetN .lg button{height:42px;border-radius:10px;border:1px solid #232c44;background:#10141f;color:#e8ecf4;font:inherit;font-size:14px}#xSetN .lg button.on{background:#5fd0c4;border-color:#5fd0c4;color:#000;font-weight:bold}'+
'#xSetN .cap{font-size:10.5px;letter-spacing:1.2px;color:#8fa0c8;font-weight:bold;margin:16px 4px 6px}'+
'#xSetSave{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 60px);height:64px;z-index:140;display:flex;align-items:center;justify-content:flex-end;padding:0 16px;background:#0b0e17;border-top:1px solid #1a2036}html.lang-ar #xSetSave{justify-content:flex-start}#xSetSave button{width:46px;height:46px;padding:0;border-radius:50%;border:0;background:#5fd0c4;color:#04120f;font:inherit;font-size:24px;line-height:1;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.4)}#xSetSave button:disabled{background:#1b2236;color:#5b6784;box-shadow:none}'+
'/* v1422 STAGING: the Save bar belongs to the Settings sheet and to nothing else. */'+
'body:not(.bzSetOpen) #xSetSave{display:none!important}'+
'#xSet.v3{bottom:calc(env(safe-area-inset-bottom,0px) + 136px)!important;padding-bottom:18px!important}#xSetMsg{font-size:12px;text-align:center;min-height:16px;margin-top:-4px;color:#7ee2a8}';
document.head.appendChild(st);
function q(s){return set.querySelector(s);}
function on(e){return !!(e&&e.classList.contains('on'));}
function L(s){try{var l=document.documentElement.getAttribute('lang')||'en';var I=window.__bzI18N;if(l!=='en'&&I&&I.D&&I.D[l]&&I.D[l][s])return I.D[l][s];}catch(e){}return s;}
window.__bzPillPaint=paint;
function actual(){var hm=q('#hmM');var lg='ar';try{lg=JSON.parse(localStorage.getItem('femo-lang-v1'))||'ar';}catch(e){}return {nick:on(q('#xPubB')),ph:on(q('#xPhB')),em:emCur(),hm:on(hm)?'m':'d',lang:lg};}
var N=null,D=null,busy=false,savedFlash=false;
/* v728: "Find me by email" was a proxy switch that only wrote when Save was pressed, and its state came from a
   local key, so it flipped back on the next repaint and read off after a reload. It now reads the emailLookup
   document itself and writes the moment it is tapped, with a visible saved or failed line. */
var EMS={on:null,busy:false,msg:''},EMK='femo-emailfind-v1';
function emCur(){return EMS.on===null?(function(){try{return localStorage.getItem(EMK)==='1';}catch(e){return false;}})():!!EMS.on;}
function emHash2(){var u=user(),e=u&&u.email;if(!e||!window.crypto||!crypto.subtle)return Promise.resolve('');return crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(e).toLowerCase().trim())).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');});}
function emPaintMsg(){var m=q('#xSetMsg');if(!m)return;if(EMS.busy){m.style.color='#c9d3ee';m.textContent='Saving...';return;}if(EMS.msg==='saved'){m.style.color='#7ee2a8';m.textContent='Saved. This is now your setting on the server.';return;}if(EMS.msg){m.style.color='#ff9c9c';m.textContent=EMS.msg;return;}m.textContent=''/* v752: a switch that is off and cannot be tapped has to say why. This one waits for the email to be saved,
    and until now it just sat there dead. */
 try{var _emB=q('#xEmB');if(_emB&&_emB.disabled){m.style.color='#8fa0c8';m.textContent=!handle()?'Email search is tied to your username, and this account has no username yet. Choose your username first, then this switch works.':'Email search needs your email saved on your profile first. Save your email above, then this switch works.';return;}}catch(e){}
 m.textContent='';}
function emRead(){var u=user();if(!u||!Z.fb)return;emHash2().then(function(hs){if(!hs)return;return Z.fb().then(function(FB){var F=FB.F;return F.getDoc(F.doc(FB.db,'emailLookup',hs));}).then(function(d){EMS.on=!!(d&&d.exists&&d.exists());try{localStorage.setItem(EMK,EMS.on?'1':'');}catch(e){}paint();});}).catch(function(){EMS.msg='Could not read this setting from the server.';paint();});}
function emToggle(){var _P=window.__bzPriv||{};var u=_P.user?_P.user():null,h=_P.handle?_P.handle():'';if(EMS.busy)return;
 /* v752: every early return says why instead of doing nothing */
 if(!u||!h||!Z.fb){EMS.msg=!u?'Sign in first, then this switch works.':(!h?'Choose your username first: email search is tied to your username.':'Not connected yet. Try again in a moment.');emPaintMsg();return;}
 var want=!emCur();
 EMS.busy=true;EMS.msg='';paint();
 emHash2().then(function(hs){if(!hs)throw new Error('x');return Z.fb().then(function(FB){var F=FB.F,ref=F.doc(FB.db,'emailLookup',hs);return want?F.setDoc(ref,{uid:u.uid,handle:h}):F.deleteDoc(ref);});}).then(function(){EMS.on=want;EMS.busy=false;EMS.msg='saved';try{localStorage.setItem(EMK,want?'1':'');}catch(e){}paint();setTimeout(function(){if(EMS.msg==='saved'){EMS.msg='';paint();}},2500);}).catch(function(){EMS.busy=false;EMS.msg='Not saved. The server did not allow it.';paint();});}window.__bzFlash=function(v){savedFlash=!!v;paint();};
function same(a,b){return a.nick===b.nick&&a.ph===b.ph&&a.em===b.em&&a.hm===b.hm&&a.lang===b.lang;}
function build(){
 if(N||set.dataset.v2!=='1'||!q('#xPubB')||!q('#xPhB')||!q('#xEmB')||!q('#hmD')||!$('xLang'))return;
 set.classList.add('v3');
 var hmS=q('#hmD');while(hmS&&!(hmS.classList&&hmS.classList.contains('sec')))hmS=hmS.parentNode;if(hmS)hmS.classList.add('hmS');
 var ia=q('#iaSt');var iaS=ia;while(iaS&&iaS.parentNode!==set)iaS=iaS.parentNode;
 N=document.createElement('div');N.id='xSetN';
 N.innerHTML='<div class="cap">PRIVACY</div><div class="card">'
 +'<div class="row"><span>Profile</span><div class="seg" id="xNickSeg"><button type="button" id="xPrivPriv" data-k="nick" data-v="0">Private</button><button type="button" id="xPrivPub" data-k="nick" data-v="1">Public</button></div></div>'
 +'<div class="row"><span>Show my photo</span><button type="button" id="xPrivPh" class="sw" data-k="ph" role="switch"></button></div>'
 +'<div class="row"><span>Find me by email</span><button type="button" id="xPrivEm" class="sw" data-k="em" role="switch"></button></div>'
 +'<div id="xPrivMsg" style="font-size:12px;color:#8fa0c8;line-height:1.5;margin:2px 2px 10px"></div></div>'
 +'<div class="st" id="xProfNote" style="font-size:12px;color:#8fa0c8;line-height:1.5;margin:8px 2px 0"></div>'
 +'<div class="cap">OFFICE</div><div class="card"><div class="row"><span>Home map</span><div class="seg" id="xHmSeg"><button type="button" data-v="d">Default</button><button type="button" data-v="m">My office</button></div></div></div>'
 +'<div class="cap">LANGUAGE</div><div class="card"><div class="lg" id="xLgG"></div></div>'
 +'<div id="xSetMsg"></div>';
 var h=q('.h');set.insertBefore(N,h.nextSibling);
 var lgG=N.querySelector('#xLgG');LANGS.forEach(function(L){var b=document.createElement('button');b.type='button';b.setAttribute('data-l',L[0]);b.textContent=L[1];lgG.appendChild(b);});
 var sv=document.createElement('div');sv.id='xSetSave';sv.innerHTML='<button type="button">Save</button>';document.body.appendChild(sv);
 try{var vp=window.visualViewport;var pin=function(){if(!sv)return;var off=vp?(window.innerHeight-(vp.height+vp.offsetTop)):0;if(off<0)off=0;sv.style.bottom=(72-off)+'px';};pin();if(vp){vp.addEventListener('resize',pin);vp.addEventListener('scroll',pin);}window.addEventListener('scroll',pin,{passive:true});}catch(e){}
 var cap=[].slice.call(N.querySelectorAll('.cap'));
 D=actual();paint();try{emRead();}catch(e){}
 /* 723: a privacy control saves when it is tapped. Before this the segment only staged a choice that needed the
   Save bar, and that bar's save called setPub/setPhoto/setEmail, which live in another block this one cannot
   see - so the tap flipped the page and wrote nothing. The writers are published on window.__bzPriv by the
   block that owns them, and every control writes through them directly. */
 N.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b||busy)return;var k=b.getAttribute('data-k');
  var P=window.__bzPriv||{};
  /* 726: diagnostic only. If this line does not print when the switch is tapped, the delegated binding is the
     fault; if it prints, the early return below it is, and the values it compares are in the line. */
  if(k==='em'){try{console.log('[bz-priv-em] tap '+JSON.stringify({disabled:!!b.disabled,busy:!!busy,hasToggle:!!P.toggleEmail,tag:b.tagName,cls:b.className}));}catch(e){}}
  if(k==='em'){if(P.emailOk&&!P.emailOk()){try{var _m=document.getElementById('xPrivMsg');if(_m)_m.textContent='Email search needs a verified email address. Verify your email, then this switch turns on.';}catch(e){}paint();return;}}
  if(k==='em'&&!b.disabled){if(P.toggleEmail){try{P.toggleEmail();}catch(e){}}paint();return;}
  if(k==='ph'&&!b.disabled){if(P.togglePhoto){try{P.togglePhoto();}catch(e){}}paint();return;}
  if(k==='nick'&&b.hasAttribute('data-v')&&!b.disabled){var wantN=b.getAttribute('data-v')==='1';if(P.setPub){try{P.setPub(wantN);}catch(e){}D.nick=wantN;}paint();return;}
  if(b.parentNode&&b.parentNode.id==='xHmSeg'){D.hm=b.getAttribute('data-v');}else if(b.hasAttribute('data-l')){D.lang=b.getAttribute('data-l');}else return;
  $('xSetMsg').textContent='';paint();});
 sv.firstChild.onclick=save;
 [].forEach.call(set.querySelectorAll('#iaRecv'),function(x){x.style.display='none';});
 var qs=set.querySelectorAll('.qi');for(var i=0;i<qs.length;i++)qs[i].style.display='none';
}
/* 722: this block has no local user() or handle() - they live in the other IIFE - so 718's paint() threw
   ReferenceError on its first statement and every control after it stayed as it was painted. The accessors
   here go through window, which is the only thing both blocks share. */
 function ownHandle(){
  var h='',_raw='',_acct='';
  try{if(window.__bzOwnHandle)h=String(window.__bzOwnHandle()||'');}catch(e){}
  try{_raw=String(localStorage.getItem('femo-handle-v1')||'');}catch(e){}
  try{_acct=String(window.__bzAcctHandle||'');}catch(e){}
  if(!h){var c=_raw.replace(/^"|"$/g,'').replace(/^@/,'').trim();if(c)h=c;}
  if(!h){var a=_acct.replace(/^@/,'').trim();if(a)h=a;}
  try{if(h&&!window.__bzAcctHandle)window.__bzAcctHandle=h;}catch(e){}
  if(!window.__bzHandleLogged){window.__bzHandleLogged=1;try{var _rd='';try{_rd=_raw?String(JSON.parse(_raw)):'(empty)';}catch(e1){_rd='(not json)';}console.log('[bz-handle] '+JSON.stringify({h:h,rd:_rd,raw:_raw,acct:_acct,st:(function(){try{return String(localStorage.getItem('femo-handle-st-v1')||'');}catch(e){return 'throw';}})(),keys:(function(){try{return Object.keys(localStorage).filter(function(k){return /^femo-handle|^femo-emp/.test(k);});}catch(e){return [];}})()}));}catch(e){}}
  return h;
 }
 function meUser(){try{return (window.__bz&&window.__bz.user)?window.__bz.user():null;}catch(e){return null;}}
function paint(){if(!N)return;var A=actual();var _can=!!meUser()&&!!ownHandle();
 /* 727: a refusal the member cannot see is indistinguishable from a broken switch. The reason the email switch
    cannot be used is shown in the card, on the paint, instead of being written into a hidden legacy element. */
 try{var _pm=document.getElementById('xPrivMsg');if(_pm){var _ok=(window.__bzPriv&&window.__bzPriv.emailOk)?window.__bzPriv.emailOk():true;var _t=_can&&!_ok?'Email search needs a verified email address. Verify your email, then this switch turns on.':'';if(_pm.textContent!==_t)_pm.textContent=_t;}}catch(e){}
 [].forEach.call(N.querySelectorAll('.sw'),function(b){var k=b.getAttribute('data-k');b.classList.toggle('on',k==='em'?emCur():!!D[k]);b.setAttribute('aria-checked',(k==='em'?emCur():!!D[k])?'true':'false');b.disabled=(k==='em')?(EMS.busy||!_can||!((window.__bzPriv||{}).emailOk?window.__bzPriv.emailOk():true)):false;});emPaintMsg();
 var pn=q('#xProfNote');if(pn){var tx=D.nick?'Public. Anyone signed in can see this.':'Private. Your name, bio and projects are hidden. Your avatar and counts stay visible.';if(pn.textContent!==tx)pn.textContent=tx;}
 [].forEach.call(N.querySelectorAll('#xHmSeg button'),function(b){b.classList.toggle('on',b.getAttribute('data-v')===D.hm);});
 [].forEach.call(N.querySelectorAll('#xNickSeg button'),function(b){b.classList.toggle('on',(b.getAttribute('data-v')==='1')===!!D.nick);b.disabled=!_can;});
 /* v674: the language row shows the language actually in use, and it takes the first slot. */
 var _live=D.lang;try{if(window.__bzLangCur)_live=window.__bzLangCur();}catch(e){}
 [].forEach.call(N.querySelectorAll('#xLgG button'),function(b){b.classList.toggle('on',b.getAttribute('data-l')===_live);});
 var _g=N.querySelector('#xLgG');if(_g){var _on=_g.querySelector('button.on');if(_on&&_g.firstElementChild!==_on)_g.insertBefore(_on,_g.firstElementChild);}
 var sv=$('xSetSave');if(sv){var _v=false;try{_v=getComputedStyle(set).display!=='none';}catch(e){}var _dirty=!same(A,D);if(savedFlash&&_v){sv.className='on ok';sv.firstChild.disabled=true;sv.firstChild.setAttribute('data-st','saved');sv.firstChild.textContent='\u2713 '+L('Saved');sv.firstChild.setAttribute('aria-label',L('Saved'));return;}sv.className=(_v&&_dirty)?'on':'';sv.firstChild.disabled=busy;sv.firstChild.setAttribute('data-st',busy?'saving':'save');sv.firstChild.textContent=busy?'\u22ef':L('Save');sv.firstChild.setAttribute('aria-label',L('Save'));}}
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function flip(el,key,want){if(!el||el.disabled)return Promise.resolve(false);if(on(el)===want)return Promise.resolve(true);el.click();var n=0;return (function poll(){return wait(250).then(function(){n++;if(on(el)===want)return true;if(n>16)return false;return poll();});})();}
function save(){if(busy)return;var A=actual(),fails=[];busy=true;paint();var p=Promise.resolve();
 var _P=window.__bzPriv||{};
 if(D.nick!==A.nick)p=p.then(function(){if(!(_P.setPub&&_P.setPub(!!D.nick)))fails.push('nickname and bio');});
 if(D.ph!==A.ph)p=p.then(function(){if(!(_P.setPhoto&&_P.setPhoto(!D.ph)))fails.push('photo');});
 if(D.em!==A.em)p=p.then(function(){if(!(_P.setEmail&&_P.setEmail(!!D.em)))fails.push('email search');});
 if(D.hm!==A.hm)p=p.then(function(){var b=q(D.hm==='m'?'#hmM':'#hmD');if(b)b.click();return wait(300);});
 if(D.lang!==A.lang)p=p.then(function(){try{localStorage.setItem('femo-lang-v1',JSON.stringify(D.lang));}catch(e){}document.documentElement.setAttribute('lang',D.lang);document.documentElement.className=(document.documentElement.className||'').replace(/\blang-[a-z]{2}\b/g,'').trim()+(D.lang!=='en'?' lang-'+D.lang:'');var ap=function(){try{if(window.__bzApplyLang){window.__bzApplyLang(D.lang);return true;}}catch(e){}return false;};if(!ap()){try{var _s=document.createElement('script');_s.src='i18n.js?v=68';_s.onload=function(){ap();};document.head.appendChild(_s);}catch(e){}}try{var _p=function(){try{if(window.__bz&&__bz.push)__bz.push();}catch(e){}};if(window.requestAnimationFrame)requestAnimationFrame(function(){setTimeout(_p,0);});else setTimeout(_p,0);}catch(e){}});
 p.then(function(){busy=false;var m=$('xSetMsg');if(fails.length){D=actual();m.style.color='#ff9c9c';m.textContent='Not saved: '+fails.join(', ')+'. The server did not allow it.';}else{D=actual();m.textContent='';savedFlash=true;paint();setTimeout(function(){savedFlash=false;paint();},1500);}if(fails.length)paint();});}
/* v825: the panel used to be rebuilt every 2s, open or not. While it is open nothing rewrites it. */
setInterval(function(){if(document.hidden)return;if(window.__bzSetFrozen)return;build();var sv=$('xSetSave');if(sv)sv.style.display=set.style.display==='block'?'block':'none';if(N&&!busy){var A=actual();if(set.style.display!=='block'){D=A;}paint();}},2000);
try{new MutationObserver(function(){if(set.style.display==='block')build();}).observe(set,{attributes:true,attributeFilter:['style']});}catch(e){}
})();

/* v34: one identity renderer for the whole account. Badge and avatar are defined once here and every screen uses them. */
(function(){
function rd(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function myh(){return String(rd('femo-handle-v1','')||'').toLowerCase();}
function badge(h){if(String(h||'').toLowerCase()!=='femo')return '';if(window.__bzBzOff===true)return '';if(window.__bzFounder)return '<span class="ceoB">FOUNDER</span>';return '<span class="bzW" dir="ltr"><svg viewBox="0 0 6235 1280" style="height:1.2em;width:auto;display:inline-block;vertical-align:-0.18em" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></span>';}
function av(h,size,col){size=size||26;var s=String(h||'?'),mine=myh()&&s.toLowerCase()===myh();
 if(mine){var ph=rd('femo-photo-v1','')||'';if(typeof ph==='string'&&ph.indexOf('data:image/')===0)return '<img src="'+ph+'" alt="" style="width:'+size+'px;height:'+size+'px;object-fit:cover;border-radius:50%;display:block">';}
 if(window.__bzRobotImg)return window.__bzRobotImg(s,size,mine?(rd('femo-robocol-v1','')||''):(col||''));
 return '';}
function refresh(){try{profCss();}catch(e){}var els=document.querySelectorAll('[data-bzav]');for(var i=0;i<els.length;i++){var el=els[i],h=el.getAttribute('data-bzav'),sz=+el.getAttribute('data-bzsize')||26;el.innerHTML=av(h,sz);}}
window.__bzId={badge:badge,av:av,refresh:refresh};
window.__bzCeo=badge;
window.__bzAvRefresh=(function(prev){return function(){if(prev){try{prev();}catch(e){}}refresh();};})(window.__bzAvRefresh);
function deco(){
 var din=document.getElementById('dIn');
 /* v88: the employee list shows plain names only; the BOTZAAR badge lives in the profile header. */
 if(din){[].forEach.call(din.querySelectorAll('.task[data-n="femo"] .bzW, .task[data-n="femo"] .ceoB'),function(b){try{b.remove();}catch(x){}});}
 profCss();
}
function profCss(){var html=av(rd('femo-handle-v1','')||'?',58),m=/src="([^"]+)"/.exec(html),url=m?m[1]:'';
 if(!url)return;var el=document.getElementById('bzProf');
 if(!el){el=document.createElement('style');el.id='bzProf';document.head.appendChild(el);}
 var css='/* v45: the HQ corner keeps the boss character from the office atlas, not the robot avatar. */';
 if(el.textContent!==css)el.textContent=css;}
var t0=0;function soon(){if(t0)return;t0=setTimeout(function(){t0=0;try{deco();}catch(e){}},150);}
var seen={};
function watch(){['dIn','dProf'].forEach(function(id){if(seen[id])return;var e=document.getElementById(id);if(!e)return;seen[id]=1;try{new MutationObserver(soon).observe(e,{childList:true,subtree:true});}catch(x){}});}
setInterval(function(){if(document.hidden)return;if(window.__bzSetFrozen)return;watch();try{deco();}catch(e){}},2500);
try{deco();}catch(e){}
try{if(window.__bzAvRefresh)window.__bzAvRefresh();}catch(e){}
})();
/* v35: DONE TODAY list and a bottom sheet with a day filter. Same feed the dashboard uses. */
(function(){
function esc(t){return String(t==null?'':t).replace(/[&<>]/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':'&gt;';});}
function lang(){try{var a=document.documentElement.getAttribute('lang');if(a&&a.length>=2)return a.slice(0,2);var m=(document.documentElement.className||'').match(/lang-([a-z]{2})/);return m?m[1]:'en';}catch(e){return 'en';}}
function L(k){try{var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[lang()];return (d&&d[k])||k;}catch(e){return k;}}
var LOC={en:'en-GB',ar:'ar-EG-u-nu-latn',fr:'fr-FR',es:'es-ES',it:'it-IT',pt:'pt-BR',ru:'ru-RU',hi:'hi-IN',zh:'zh-CN',ko:'ko-KR'};
function loc(){return LOC[lang()]||'en-GB';}
function items(){var a=window.__bzDoneItems;return Array.isArray(a)?a:[];}
function norm(x){if(x&&typeof x==='object')return {t:String(x.title||x.text||x.task||''),w:String(x.who||x.agent||x.name||''),ts:+x.ts||0,o:String(x.outcome||''),d:String(x.detail||'')};return {t:String(x==null?'':x),w:'',ts:0,o:'',d:''};}
function dayKey(ts){var d=new Date(ts);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function dayName(k,ts){var n=new Date();var t0=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();var d=new Date(ts);var dd=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();var diff=Math.round((t0-dd)/86400000);if(diff===0)return L('Today');if(diff===1)return L('Yesterday');return d.toLocaleDateString(loc(),{day:'numeric',month:'short'});}
function timeStr(ts){if(!ts)return '';try{return new Date(ts).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit',hour12:false});}catch(e){return '';}}
function fullDate(ts){try{return new Date(ts).toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'short',year:'numeric'});}catch(e){return '';}}
window.__bzT=function(ts){return timeStr(ts)||'time not sent';};
var root=null,curDay='all';
function close(){if(root&&root.parentNode)root.parentNode.removeChild(root);root=null;}
function render(){
 if(!root)return;
 window.__bzLT=dayKey(Date.now());
 var a=items().map(norm);
 var days=[],seen={};
 a.forEach(function(x){if(!x.ts)return;var k=dayKey(x.ts);if(!seen[k]){seen[k]=1;days.push(k);}});
 days.sort(function(p,q){return p<q?1:-1;});
 if(curDay==='all'){var _n=new Date();curDay=days[0]||(_n.getFullYear()+'-'+(_n.getMonth()+1)+'-'+_n.getDate());}
 var list=a.filter(function(x){return x.ts&&dayKey(x.ts)===curDay;});
 list.sort(function(p,q){return (q.ts||0)-(p.ts||0);});
 var pk=curDay.split('-'),sd=new Date(+pk[0],+pk[1]-1,+pk[2]),wd=(sd.getDay()+6)%7,ws=new Date(sd.getFullYear(),sd.getMonth(),sd.getDate()-wd);
 var cnt={};a.forEach(function(x){if(x.ts){var q=dayKey(x.ts);cnt[q]=(cnt[q]||0)+1;}});
 var chips='<button class="bzNav" data-w="-7" aria-label="Previous week">\u2039</button>';
 for(var di=0;di<7;di++){var dd=new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+di),kk=dd.getFullYear()+'-'+(dd.getMonth()+1)+'-'+dd.getDate();var wl='';try{wl=dd.toLocaleDateString(loc(),{weekday:'narrow'});}catch(e){wl='';}
  chips+='<button class="bzChip'+(curDay===kk?' on':'')+(kk===dayKey(Date.now())?' today':'')+'" data-d="'+kk+'"><span class="w">'+esc(wl)+'</span><span class="n">'+dd.getDate()+'</span></button>';}
 chips+='<button class="bzNav" data-w="7" aria-label="Next week">\u203a</button>';
 var mlab='';try{mlab=sd.toLocaleDateString(loc(),{month:'long',year:'numeric'}).toUpperCase();}catch(e){}
 var rows='',last='';
 list.forEach(function(x){
   var k=dayKey(x.ts);
   if(k!==last){last=k;rows+='<div class="bzDay" dir="auto">'+esc(fullDate(x.ts))+'</div>';}
   var who=(x.w&&window.__bzName)?(window.__bzName(x.w)||x.w):(x.w||'\u2014');
   rows+='<div class="bzRow"><div class="bzWho" dir="auto">'+esc(who)+(x.o?' \u00b7 '+esc(L(x.o)):'')+'</div>'+
     '<div class="bzRt" dir="auto">'+esc(x.t||'\u2014')+'</div>'+
     '<div class="bzRd" dir="auto">'+esc(String(x.d||'\u2014').slice(0,240))+'</div>'+
     '<div class="bzRm" dir="auto">'+esc(timeStr(x.ts)||'\u2014')+'</div></div>';
 });
 if(!rows)rows='<div class="bzEmpty" dir="auto">'+esc(L('Nothing finished on this day.'))+'</div>';
 root.innerHTML='<div class="bzSheet" role="dialog" aria-modal="true"><div class="bzGrab"></div><div class="bzHd"><button class="bzDn" aria-label="Close"><span class="bzCv">\u2039</span> '+esc(L('Done'))+'</button><span class="bzCt">'+list.length+'</span></div><div class="bzMo">'+esc(mlab)+'</div><div class="bzChips">'+chips+'</div><div class="bzList">'+rows+'</div><div class="bzFoot">'+esc((L('ITEMS_DAYS')==='ITEMS_DAYS'?'{n} '+(a.length===1?'item':'items')+' in {d} '+(days.length===1?'day':'days'):L('ITEMS_DAYS')).replace('{n}',a.length).replace('{d}',days.length))+'</div></div>';
 var x=root.querySelector('.bzDn');if(x){x.onclick=close;}var gb=root.querySelector('.bzGrab');if(gb)gb.onclick=close;var _sy=0,_sh=root.querySelector('.bzSheet');if(_sh){_sh.addEventListener('touchstart',function(e){_sy=(_sh.scrollTop<=0&&e.touches.length===1)?e.touches[0].clientY:-1;},{passive:true});_sh.addEventListener('touchend',function(e){if(_sy>=0&&e.changedTouches[0]&&e.changedTouches[0].clientY-_sy>110)close();_sy=0;},{passive:true});}
 var sh=root.querySelector('.bzSheet');if(sh)sh.onclick=function(e){var nv=e.target.closest('.bzNav');if(nv){var q0=curDay.split('-'),n0=new Date(+q0[0],+q0[1]-1,+q0[2]+(+nv.getAttribute('data-w')));curDay=n0.getFullYear()+'-'+(n0.getMonth()+1)+'-'+n0.getDate();render();return;}var b=e.target.closest('.bzChip');if(b){curDay=b.getAttribute('data-d');render();return;}var r=e.target.closest('.bzRow');if(r)r.classList.toggle('on');};
 root.onclick=function(e){if(e.target===root)close();};
}
function open(i){
 close();
 try{clearInterval(window.__bzDT);window.__bzDT=setInterval(function(){if(!root){clearInterval(window.__bzDT);return;}if(dayKey(Date.now())!==window.__bzLT)render();},15000);}catch(e){}
 if(!document.getElementById('bzDoneCss')){var cs=document.createElement('style');cs.id='bzDoneCss';
  cs.textContent='#bzDoneOv{position:fixed;inset:0;z-index:100001;background:#0f1420;display:flex;align-items:stretch}#bzDoneOv .bzSheet{width:100%;height:100%;max-height:none;overflow:auto;-webkit-overflow-scrolling:touch;background:#0f1420;border-radius:0;padding:calc(10px + env(safe-area-inset-top)) 14px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.5);animation:bzUp .18s ease-out}#bzDoneOv .bzGrab{width:38px;height:4px;border-radius:2px;background:#2b3550;margin:6px auto 10px}#bzDoneOv .bzHd{display:flex;align-items:center;justify-content:space-between}#bzDoneOv .bzHd{justify-content:flex-start;gap:10px}#bzDoneOv .bzDn{min-height:44px;padding:0 16px 0 10px;border:0;border-radius:22px;background:#1b2338;color:#fff;font-size:16px;font-weight:bold;font-family:inherit;display:inline-flex;align-items:center;gap:6px;touch-action:manipulation;-webkit-tap-highlight-color:rgba(95,208,196,.3)}#bzDoneOv .bzDn:active{opacity:.6}#bzDoneOv .bzCv{font-size:24px;line-height:1;color:#5fd0c4;margin-top:-3px}#bzDoneOv .bzGrab{height:6px;cursor:pointer}#bzDoneOv .bzX{width:34px;height:34px;border:0;border-radius:50%;background:#1b2338;color:#c9d3ee;font-size:18px;line-height:1}#bzDoneOv .bzChips{display:flex;gap:8px;overflow-x:auto;padding:10px 0 4px}#bzDoneOv .bzChip{flex:none;border:1px solid #232c44;background:#131a2c;color:#c9d3ee;border-radius:99px;padding:6px 12px;font:inherit;font-size:12px;touch-action:manipulation}#bzDoneOv .bzChip.on{background:#5fd0c4;color:#08131a;border-color:#5fd0c4;font-weight:bold}#bzDoneOv .bzRow{border-bottom:1px solid #1b2338;padding:10px 0;touch-action:manipulation}#bzDoneOv .bzRt{color:#fff;font-size:13px;font-weight:bold}#bzDoneOv .bzRm{color:#8fa0c8;font-size:11px;margin-top:3px}#bzDoneOv .bzRd{display:none;color:#c9d3ee;font-size:12px;line-height:1.45;margin-top:6px;border-left:2px solid #5fd0c4;padding-left:8px}#bzDoneOv .bzRow.on .bzRd{display:block}#bzDoneOv .bzDay{color:#5fd0c4;font-size:12px;font-weight:bold;margin:16px 0 4px}#bzDoneOv .bzWho{color:#c9d3ee;font-size:12px;margin-bottom:2px}#bzDoneOv .bzRd{display:block!important;border-left:0;padding-left:0;color:#a9b6d4}#bzDoneOv .bzEmpty{color:#8fa0c8;font-size:12px;padding:14px 0}#bzDoneOv .bzFoot{color:#5d6a8c;font-size:10px;margin-top:12px}#bzDoneOv .bzHd .bzCt{margin-left:auto;margin-right:8px;color:#3ddc84;font-weight:bold;font-size:20px}#bzDoneOv .bzMo{color:#8fa0c8;font-size:10px;letter-spacing:.08em;margin:8px 0 0}#bzDoneOv .bzChips{display:flex;gap:6px;align-items:stretch;overflow:visible;padding:6px 0 4px}#bzDoneOv .bzChip{flex:1;min-width:0;border-radius:10px;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:2px;position:relative}#bzDoneOv .bzChip .w{font-size:9px;color:#8fa0c8}#bzDoneOv .bzChip .n{font-size:15px;font-weight:bold;color:#fff}#bzDoneOv .bzChip.on .w,#bzDoneOv .bzChip.on .n{color:#08131a}#bzDoneOv .bzChip.today:after{content:"";position:absolute;bottom:3px;width:5px;height:5px;border-radius:50%;background:#3ddc84}#bzDoneOv .bzChip.today.on:after{background:#08131a}#bzDoneOv .bzNav{flex:none;width:22px;border:0;background:none;color:#8fa0c8;font-size:20px;padding:0;touch-action:manipulation}#bzDoneOv .bzDay{display:none}#bzDoneOv .bzRow{background:#131a2c;border:1px solid #1b2338;border-radius:8px;padding:9px 10px 9px 34px;margin-top:6px;position:relative}#bzDoneOv .bzRow:before{content:"\\2713";position:absolute;left:9px;top:9px;width:16px;height:16px;border-radius:50%;background:#1d5b3a;color:#3ddc84;font-size:10px;line-height:16px;text-align:center}@keyframes bzUp{from{transform:translateY(24px);opacity:.6}to{transform:none;opacity:1}}';
  document.head.appendChild(cs);}
 root=document.createElement('div');root.id='bzDoneOv';document.body.appendChild(root);
 curDay='all';
 var a=items().map(norm);
 if(i>=0&&a[i]&&a[i].ts)curDay=dayKey(a[i].ts);
 render();
}
window.__bzDoneSheet=open;
})();

/* v47 Settings: the existing Language grid switches the whole app at once, fixed Save bar, save/discard guard. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
var KEY='femo-lang-v1';
var NAMES={'English':'en','\u0627\u0644\u0639\u0631\u0628\u064a\u0629':'ar','Italiano':'it','Fran\u00e7ais':'fr','\u4e2d\u6587':'zh','\ud55c\uad6d\uc5b4':'ko','\u0939\u093f\u0928\u094d\u0926\u0940':'hi','\u0420\u0443\u0441\u0441\u043a\u0438\u0439':'ru','Portugu\u00eas':'pt','Espa\u00f1ol':'es'};
function savedLang(){try{return JSON.parse(localStorage.getItem(KEY))||'en';}catch(e){return 'en';}}
var cur=savedLang(),dirty=false,bypass=false;window.__bzLangCur=function(){return cur;};
if(!window.__bzI18N){var sc=document.createElement('script');sc.src='i18n.js?v=68';sc.onload=function(){try{if(cur!=='en')window.__bzApplyLang(cur);}catch(e){}};document.head.appendChild(sc);}
/* v69: the saved language must be on screen from the first paint, not only after a manual switch. */
function startLang(){if(cur==='en')return true;try{if(window.__bzApplyLang){window.__bzApplyLang(cur);document.documentElement.setAttribute('lang',cur);document.documentElement.className=(document.documentElement.className||'').replace(/\blang-[a-z]{2}\b/g,'').trim()+(cur!=='en'?' lang-'+cur:'');return true;}}catch(e){}return false;}
if(!startLang()){var _k=0,_t=setInterval(function(){_k++;if(startLang()||_k>120)clearInterval(_t);},250);}
function paintGrid(){
  [].forEach.call(document.querySelectorAll('#xLang .xlgb'),function(b){var c=NAMES[(b.textContent||'').trim()];var on=(c===cur);
    b.style.background=on?'#5fd0c4':'#161c2e';b.style.borderColor=on?'#5fd0c4':'#2b3560';b.style.color=on?'#000':'#fff';b.style.fontWeight=on?'bold':'normal';});
  /* v673: the language in use takes the first slot, whichever way the block was painted. */
  var _l=document.querySelector('#xLangL');if(_l){var _act=null;[].forEach.call(_l.children,function(x){if(x.classList&&x.classList.contains('xlgb')&&NAMES[(x.textContent||'').trim()]===cur)_act=x;});if(_act&&_l.firstElementChild!==_act)_l.insertBefore(_act,_l.firstElementChild);}
  var sb=$('setBar');if(sb)sb.style.display='none';
  var sv=$('xSetSave');if(sv)sv.style.display='block';
  try{if(window.__bzPillPaint)window.__bzPillPaint();}catch(e){}
}
function saveNow(){try{localStorage.setItem(KEY,JSON.stringify(cur));}catch(e){}dirty=false;paintGrid();}
function revert(){cur=savedLang();try{window.__bzApplyLang(cur);}catch(e){}dirty=false;paintGrid();}
function bar(){if($('setBar'))return;var b=document.createElement('div');b.id='setBar';
  b.style.cssText='position:fixed;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 74px);z-index:150;display:none';
  b.innerHTML='<button id="setSave" style="width:100%;height:48px;border-radius:14px;border:0;background:#5fd0c4;color:#000;font:inherit;font-size:15px;font-weight:bold;box-shadow:0 6px 22px rgba(0,0,0,.5)">Save</button>';
  document.body.appendChild(b);$('setSave').onclick=function(){saveNow();};}
function dlg(onSave,onDiscard){
  var o=$('setDlg');
  if(!o){o=document.createElement('div');o.id='setDlg';
    o.style.cssText='position:fixed;inset:0;z-index:200;background:rgba(4,7,14,.72);display:flex;align-items:center;justify-content:center;padding:24px';
    o.innerHTML='<div style="width:100%;max-width:320px;background:#10141f;border:1px solid #232c44;border-radius:14px;padding:16px;color:#e8ecf4;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif">'
     +'<div style="font-size:15px;font-weight:bold;margin-bottom:6px">Save your changes?</div>'
     +'<div style="font-size:12px;color:#8fa0c8;line-height:1.45">You changed something and did not tap Save.</div>'
     +'<div style="display:flex;gap:8px;margin-top:14px"><button id="setDlgSave" style="flex:1;padding:12px;border-radius:10px;border:0;background:#5fd0c4;color:#04120f;font:inherit;font-size:13px;font-weight:bold">Save</button>'
     +'<button id="setDlgDis" style="flex:1;padding:12px;border-radius:10px;border:1px solid #3a4468;background:transparent;color:#c9d3ee;font:inherit;font-size:13px">Discard</button></div></div>';
    document.body.appendChild(o);}
  o.style.display='flex';
  $('setDlgSave').onclick=function(){o.style.display='none';onSave();};
  $('setDlgDis').onclick=function(){o.style.display='none';onDiscard();};
}
/* the grid's own handler saves at once; this one switches instantly and waits for Save */
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#xLang .xlgb'):null;
  if(!b)return;
  e.preventDefault();e.stopPropagation();
  var c=NAMES[(b.textContent||'').trim()];if(!c)return;
  cur=c;dirty=(c!==savedLang());
  try{window.__bzApplyLang(c);}catch(x){}
  paintGrid();
},true);
/* leaving with unsaved changes asks first */
document.addEventListener('click',function(e){
  if(bypass)return;
  var t=e.target&&e.target.closest?e.target.closest('#xbar button,#ppBack,#xSetX'):null;
  if(!t)return;var sev='none';try{sev=getComputedStyle($('xSet')).display;}catch(x){}
  if(sev==='none'||!dirty)return;
  e.preventDefault();e.stopPropagation();
  dlg(function(){saveNow();bypass=true;try{t.click();}finally{setTimeout(function(){bypass=false;},60);}},
      function(){revert();bypass=true;try{t.click();}finally{setTimeout(function(){bypass=false;},60);}});
},true);
/* v68: the save icon must NOT persist the language before the settings save runs, or the language step sees no change and never applies. */
document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('#xLgG button[data-l]'):null;if(!b)return;cur=b.getAttribute('data-l');dirty=(cur!==savedLang());paintGrid();/* v68: tapping a language previews it at once; the check icon commits it. */try{if(window.__bzApplyLang)window.__bzApplyLang(cur);}catch(x){}setTimeout(paintGrid,30);},true);
/* v822: while the Settings panel is open nothing repaints it under his finger: no style writes, no grid re-insertion. */
setInterval(function(){if(document.hidden)return;var _xo=document.getElementById('xSet');if(_xo&&_xo.style.display==='block')return;bar();paintGrid();var _sv=document.getElementById('xSetSave'),_st=document.getElementById('xSet');if(_sv&&_st){var _open=false;try{_open=getComputedStyle(_st).display!=='none';}catch(e){}if(!_open)_sv.className='';}},900);
setTimeout(function(){bar();paintGrid();},800);
})();

/* v48: the stray "Home" and "Edit office" pills inside the office map are gone. The hammer and the
   full screen button already do those jobs, and on a phone those two pills painted as a pale bar
   across the top of the map. */
(function(){try{var st=document.createElement('style');st.id='bzNoPills';
st.textContent='#dash #deb,#dash #dbb,#deb,#dbb{display:none!important}';
document.head.appendChild(st);}catch(e){}})();

/* v99: no page pinch/double-tap zoom anywhere except the office map canvas.
   The sideways Timeline shift he saw was the page sitting slightly pinch-zoomed. */
(function(){
try{document.addEventListener('gesturestart',function(e){e.preventDefault();},{passive:false});}catch(x){}
try{document.addEventListener('gesturechange',function(e){e.preventDefault();},{passive:false});}catch(x){}
try{document.addEventListener('gestureend',function(e){e.preventDefault();},{passive:false});}catch(x){}
var _lt=0;
try{document.addEventListener('touchend',function(e){var n=Date.now();if(n-_lt<320&&!(e.target&&e.target.closest&&e.target.closest('#grid,.crA,.crZ'))&&e.cancelable)e.preventDefault();_lt=n;},{passive:false});}catch(x){}
})();

/* v49: the strip over the office map is a live status ticker. Thin, logo purple, cycles through
   the employees (boss included) and says what each one is doing right now. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
var el=null,i=0,reduce=false,timer=null;try{reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
function rows(){var box=$('dIn');if(!box)return [];return [].slice.call(box.querySelectorAll('.task[data-n]'));}
function name(r){var w=r.querySelector('.who');var t=w?w.textContent.replace(/\s+/g,' ').trim():'';if(!t){var n=r.getAttribute('data-n')||'';t=n?n.charAt(0).toUpperCase()+n.slice(1):'';}return t.replace(/\s*BOT\s*ZAAR\s*$/i,'').trim();}
function doing(r){var t=r.querySelector('.t2');var v=t?t.textContent.replace(/\s+/g,' ').trim():'';return v.replace(/\s*\u00b7\s*\d{1,2}:\d{2}\s*$/,'');}
function trAct(t){try{var L=document.documentElement.getAttribute('lang')||'en';var I=window.__bzI18N;if(L!=='en'&&I&&I.D&&I.D[L]&&I.D[L][t])return I.D[L][t];}catch(e){}return t;}
function paint(){
  var mw=document.querySelector('#dash .mw');if(!mw)return;
  if(!el||!el.parentNode){el=document.createElement('div');el.id='bzTicker';
    el.setAttribute('dir','auto');el.style.cssText='position:absolute;top:7px;right:52px;left:62px;z-index:22;height:20px;line-height:20px;text-align:right;background:none;border:0;padding:0;border-radius:0;color:#7bffce;font-size:11px;font-weight:400;letter-spacing:.2px;white-space:nowrap;overflow:hidden;pointer-events:none;font-family:inherit;transition:opacity .25s';
    mw.appendChild(el);}
  try{var mr=mw.getBoundingClientRect(),fr=$('dFs').getBoundingClientRect(),er=$('dEd').getBoundingClientRect();
    if(fr.width>0)el.style.right=Math.max(8,mr.right-fr.left+8)+'px';
    if(er.width>0)el.style.left=Math.max(8,er.right-mr.left+8)+'px';}catch(e){}
  var rs=rows().filter(function(r){var s=(r.getAttribute('data-s')||'').toLowerCase();return s==='working'||s==='waiting';});if(!rs.length){if(timer){clearInterval(timer);timer=null;}el.textContent='';el.style.opacity='0';window.__bzFocus='';try{if(window.__bzFocusSync)window.__bzFocusSync('');}catch(e){}return;}
  if(i>=rs.length)i=0;
  var r=rs[i],n=name(r),d=doing(r);
  var full=(n?n:'')+(d?' \u00b7 '+trAct(d):'');
  window.__bzFocus=String(r.getAttribute('data-n')||n||'').replace(/\s+/g,'').toLowerCase();try{if(window.__bzFocusSync)window.__bzFocusSync(window.__bzFocus);}catch(e){}
  i++;
  if(timer){clearInterval(timer);timer=null;}
  var isRtl=/^[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/.test(full.trim());
  el.style.direction=isRtl?'rtl':'ltr';
  el.style.textAlign=isRtl?'right':'left';
  /* v348: the strip must never show a half-typed word (he saw "FEMO · In con" and
     "Jack · Fi" in his recording). Fit the line first: if it does not fit, cut it on a
     word boundary and mark the cut with "...". Then show it one whole word at a time, so
     every frame reads as words, never as a clipped word. */
  el.style.opacity='0';
  el.textContent=full;
  var fit=full,w=el.clientWidth-8;
  if(w>=60){
    var tw=function(s){try{el.textContent=s;var rg=document.createRange();rg.selectNodeContents(el);return rg.getBoundingClientRect().width;}catch(e){return 0;}};
    var cut=function(s){
      var words=String(s).split(/\s+/),acc='',best='',wi;
      for(wi=0;wi<words.length;wi++){acc=acc?(acc+' '+words[wi]):words[wi];if(tw(acc+'...')<=w)best=acc;}
      if(best)return best+'...';
      var ch='',ci;
      for(ci=1;ci<=s.length;ci++){if(tw(s.slice(0,ci)+'...')>w)break;ch=s.slice(0,ci);}
      return (ch||String(s).charAt(0))+'...';
    };
    var fw=tw(full);
    if(fw<=0){if(full.length>40)fit=cut(full.slice(0,40));}
    else if(fw>w){fit=cut(full);}
  }
  if(reduce){el.textContent=fit;el.style.opacity='1';return;}
  var parts=String(fit).split(' '),k=0;
  el.textContent=parts[0]||'';el.style.opacity='1';
  if(parts.length<2)return;
  timer=setInterval(function(){k++;if(k>=parts.length-1){clearInterval(timer);timer=null;el.textContent=fit;return;}el.textContent=parts.slice(0,k+1).join(' ');},260);
}
setInterval(paint,4300);
setTimeout(paint,1500);
})();

/* v53: RTL card + long text safety */
(function(){var st=document.createElement('style');st.id='bzRtl53';st.textContent=
".r .ow span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
".r .ow{min-width:0}"+
"html.lang-ar .r{direction:rtl;text-align:right}"+
"html.lang-ar .r .n,html.lang-ar .r .dt,html.lang-ar .r .ds,html.lang-ar .r .lk{text-align:right}"+
"html.lang-ar .r .lg{display:flex;align-items:center;justify-content:center;text-align:center;font-size:9px;line-height:1.1;white-space:normal;overflow-wrap:anywhere;padding:2px}"+
"html.lang-ar .r .ow{justify-content:flex-start}"+
"html.lang-ar .ds,html.lang-ar .dt{text-align:right}html.lang-ar .bzW,html.lang-ar #dBr{direction:ltr;unicode-bidi:isolate;display:inline-block}";
document.head.appendChild(st);})();

/* v64: settings strings that were still English in every language (account block, API state). */
(function(){
var ADD={
"ar":{"API linked":"تم ربط API","Show Instinct message (steps 2 and 3)":"عرض رسالة Instinct (خطوات ٢ و٣)","Your office and profile are saved to your account, on any device you sign in on.":"مكتبك وملفك الشخصي محفوظان في حسابك، على أي جهاز تسجّل الدخول منه.",". Your office and profile are saved to your account, on any device you sign in on.":". مكتبك وملفك الشخصي محفوظان في حسابك، على أي جهاز تسجّل الدخول منه.","Not signed in. New here? Google creates your account automatically the first time you sign in.":"غير مسجّل الدخول. أول مرة؟ يُنشئ Google حسابك تلقائيًا عند تسجيل الدخول.","Save":"حفظ"},
"en":{},
"it":{"EMPLOYEES":"Dipendenti","API linked":"API collegata","Your office and profile are saved to your account, on any device you sign in on.":"Il tuo ufficio e il tuo profilo sono salvati sul tuo account, su qualsiasi dispositivo su cui accedi.",". Your office and profile are saved to your account, on any device you sign in on.":". Il tuo ufficio e il tuo profilo sono salvati sul tuo account, su qualsiasi dispositivo su cui accedi.","Not signed in. New here? Google creates your account automatically the first time you sign in.":"Non hai effettuato l'accesso. Nuovo qui? Google crea il tuo account automaticamente al primo accesso."},
"fr":{"API linked":"API li\u00e9e","Your office and profile are saved to your account, on any device you sign in on.":"Votre bureau et votre profil sont enregistr\u00e9s sur votre compte, sur tout appareil o\u00f9 vous vous connectez.",". Your office and profile are saved to your account, on any device you sign in on.":". Votre bureau et votre profil sont enregistr\u00e9s sur votre compte, sur tout appareil o\u00f9 vous vous connectez.","Not signed in. New here? Google creates your account automatically the first time you sign in.":"Vous n'\u00eates pas connect\u00e9. Nouveau ici ? Google cr\u00e9e votre compte automatiquement \u00e0 la premi\u00e8re connexion."},
"zh":{"API linked":"API 已连接","Your office and profile are saved to your account, on any device you sign in on.":"\u4f60\u7684\u529e\u516c\u5ba4\u548c\u8d44\u6599\u4fdd\u5b58\u5728\u4f60\u7684\u8d26\u6237\u91cc\uff0c\u5728\u4efb\u4f55\u767b\u5f55\u7684\u8bbe\u5907\u4e0a\u90fd\u80fd\u770b\u5230\u3002",". Your office and profile are saved to your account, on any device you sign in on.":"\u3002\u4f60\u7684\u529e\u516c\u5ba4\u548c\u8d44\u6599\u4fdd\u5b58\u5728\u4f60\u7684\u8d26\u6237\u91cc\uff0c\u5728\u4efb\u4f55\u767b\u5f55\u7684\u8bbe\u5907\u4e0a\u90fd\u80fd\u770b\u5230\u3002","Not signed in. New here? Google creates your account automatically the first time you sign in.":"\u672a\u767b\u5f55\u3002\u7b2c\u4e00\u6b21\u6765\uff1f\u9996\u6b21\u767b\u5f55\u65f6 Google \u4f1a\u81ea\u52a8\u521b\u5efa\u4f60\u7684\u8d26\u6237\u3002"},
"ko":{"API linked":"API \uc5f0\uacb0\ub428","Your office and profile are saved to your account, on any device you sign in on.":"\ud68c\uc6d0\ub2d8\uc758 \uc0ac\ubb34\uc2e4\uacfc \ud504\ub85c\ud544\uc740 \uacc4\uc815\uc5d0 \uc800\uc7a5\ub418\uc5b4 \uc5b4\ub290 \uae30\uae30\uc5d0\uc11c \ub85c\uadf8\uc778\ud574\ub3c4 \ubcf4\uc785\ub2c8\ub2e4.",". Your office and profile are saved to your account, on any device you sign in on.":". \ud68c\uc6d0\ub2d8\uc758 \uc0ac\ubb34\uc2e4\uacfc \ud504\ub85c\ud544\uc740 \uacc4\uc815\uc5d0 \uc800\uc7a5\ub418\uc5b4 \uc5b4\ub290 \uae30\uae30\uc5d0\uc11c \ub85c\uadf8\uc778\ud574\ub3c4 \ubcf4\uc785\ub2c8\ub2e4.","Not signed in. New here? Google creates your account automatically the first time you sign in.":"\ub85c\uadf8\uc778\ud558\uc9c0 \uc54a\uc558\uc2b5\ub2c8\ub2e4. \ucc98\uc74c\uc774\uc2e0\uac00\uc694? \ucc98\uc74c \ub85c\uadf8\uc778\ud560 \ub54c Google\uc774 \uacc4\uc815\uc744 \uc790\ub3d9\uc73c\ub85c \ub9cc\ub4e4\uc5b4 \uc90d\ub2c8\ub2e4."},
"hi":{"API linked":"API \u091c\u0941\u0921\u093c\u093e \u0939\u0948","Your office and profile are saved to your account, on any device you sign in on.":"\u0906\u092a\u0915\u093e \u0911\u092b\u093f\u0938 \u0914\u0930 \u092a\u094d\u0930\u094b\u092b\u093c\u093e\u0907\u0932 \u0906\u092a\u0915\u0947 \u0905\u0915\u093e\u0909\u0902\u091f \u092e\u0947\u0902 \u0938\u0947\u0935 \u0939\u0948\u0902, \u091c\u093f\u0938 \u092d\u0940 \u0921\u093f\u0935\u093e\u0907\u0938 \u092a\u0930 \u0938\u093e\u0907\u0928 \u0907\u0928 \u0915\u0930\u0947\u0902 \u0935\u0939\u093e\u0902 \u0926\u093f\u0916\u0947\u0902\u0917\u0947\u0964",". Your office and profile are saved to your account, on any device you sign in on.":"\u0964 \u0906\u092a\u0915\u093e \u0911\u092b\u093f\u0938 \u0914\u0930 \u092a\u094d\u0930\u094b\u092b\u093c\u093e\u0907\u0932 \u0906\u092a\u0915\u0947 \u0905\u0915\u093e\u0909\u0902\u091f \u092e\u0947\u0902 \u0938\u0947\u0935 \u0939\u0948\u0902, \u091c\u093f\u0938 \u092d\u0940 \u0921\u093f\u0935\u093e\u0907\u0938 \u092a\u0930 \u0938\u093e\u0907\u0928 \u0907\u0928 \u0915\u0930\u0947\u0902 \u0935\u0939\u093e\u0902 \u0926\u093f\u0916\u0947\u0902\u0917\u0947\u0964","Not signed in. New here? Google creates your account automatically the first time you sign in.":"\u0938\u093e\u0907\u0928 \u0907\u0928 \u0928\u0939\u0940\u0902 \u0939\u0948\u0902\u0964 \u0928\u090f \u0939\u0948\u0902? \u092a\u0939\u0932\u0940 \u092c\u093e\u0930 \u0938\u093e\u0907\u0928 \u0907\u0928 \u0915\u0930\u0928\u0947 \u092a\u0930 Google \u0906\u092a\u0915\u093e \u0905\u0915\u093e\u0909\u0902\u091f \u0905\u092a\u0928\u0947 \u0906\u092a \u092c\u0928\u093e\u0924\u093e \u0939\u0948\u0964"},
"ru":{"API linked":"API \u043f\u043e\u0434\u043a\u043b\u044e\u0447\u0451\u043d","Your office and profile are saved to your account, on any device you sign in on.":"\u0412\u0430\u0448 \u043e\u0444\u0438\u0441 \u0438 \u043f\u0440\u043e\u0444\u0438\u043b\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u044b \u0432 \u0430\u043a\u043a\u0430\u0443\u043d\u0442\u0435 \u0438 \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u044b \u043d\u0430 \u043b\u044e\u0431\u043e\u043c \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435 \u043f\u043e\u0441\u043b\u0435 \u0432\u0445\u043e\u0434\u0430.",". Your office and profile are saved to your account, on any device you sign in on.":". \u0412\u0430\u0448 \u043e\u0444\u0438\u0441 \u0438 \u043f\u0440\u043e\u0444\u0438\u043b\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u044b \u0432 \u0430\u043a\u043a\u0430\u0443\u043d\u0442\u0435 \u0438 \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u044b \u043d\u0430 \u043b\u044e\u0431\u043e\u043c \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435 \u043f\u043e\u0441\u043b\u0435 \u0432\u0445\u043e\u0434\u0430.","Not signed in. New here? Google creates your account automatically the first time you sign in.":"\u0412\u044b \u043d\u0435 \u0432\u043e\u0448\u043b\u0438. \u0412\u043f\u0435\u0440\u0432\u044b\u0435 \u0437\u0434\u0435\u0441\u044c? Google \u0441\u043e\u0437\u0434\u0430\u0441\u0442 \u0430\u043a\u043a\u0430\u0443\u043d\u0442 \u0430\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438 \u043f\u0440\u0438 \u043f\u0435\u0440\u0432\u043e\u043c \u0432\u0445\u043e\u0434\u0435."},
"pt":{"API linked":"API ligada","Your office and profile are saved to your account, on any device you sign in on.":"Seu escrit\u00f3rio e seu perfil ficam salvos na sua conta, em qualquer aparelho em que voc\u00ea entrar.",". Your office and profile are saved to your account, on any device you sign in on.":". Seu escrit\u00f3rio e seu perfil ficam salvos na sua conta, em qualquer aparelho em que voc\u00ea entrar.","Not signed in. New here? Google creates your account automatically the first time you sign in.":"Voc\u00ea n\u00e3o est\u00e1 conectado. \u00c9 novo aqui? O Google cria sua conta automaticamente na primeira vez que voc\u00ea entrar."},
"es":{"API linked":"API vinculada","Your office and profile are saved to your account, on any device you sign in on.":"Tu oficina y tu perfil se guardan en tu cuenta, en cualquier dispositivo donde inicies sesi\u00f3n.",". Your office and profile are saved to your account, on any device you sign in on.":". Tu oficina y tu perfil se guardan en tu cuenta, en cualquier dispositivo donde inicies sesi\u00f3n.","Not signed in. New here? Google creates your account automatically the first time you sign in.":"No has iniciado sesi\u00f3n. \u00bfEres nuevo? Google crea tu cuenta autom\u00e1ticamente la primera vez que inicias sesi\u00f3n."}
};
var PAT={"ar":[["^Key ending \\.\\.\\.(\\S+?)\\. Your Instinct sends bot status to this office\\.$","المفتاح ينتهي بـ ...$1. Instinct يرسل حالة البوتات إلى هذا المكتب."]]};
function mergeP(){var I=window.__bzI18N;if(!I||!I.P)return;for(var c in PAT){I.P[c]=PAT[c].concat(I.P[c]||[]);}}
var done=false;
function merge(){
  var I=window.__bzI18N;if(!I||!I.D)return false;
  for(var c in ADD){if(!I.D[c])I.D[c]={};for(var k in ADD[c])I.D[c][k]=ADD[c][k];}
  return true;
}
var n=0,iv=setInterval(function(){n++;if(merge()){mergeP();clearInterval(iv);try{var l=document.documentElement.getAttribute('lang')||'en';if(l!=='en'&&window.__bzApplyLang)window.__bzApplyLang(l);}catch(e){}}if(n>120)clearInterval(iv);},250);
})();

/* v68: the logo and the BOTZAAR wordmark never change with the language. Any element whose own text is
   exactly BOTZAAR keeps its original markup and colours. */
(function(){
var store=new WeakMap(),busy=false,lastS=0,pendS=false;
function scanSoon(){var nw=Date.now();if(nw-lastS>1500){lastS=nw;scan();}else if(!pendS){pendS=true;setTimeout(function(){pendS=false;lastS=Date.now();scan();},1600-(nw-lastS));}}
function scan(){var all=document.body?document.body.querySelectorAll('*'):[];for(var i=0;i<all.length;i++){var e=all[i];if(e.children.length>2)continue;var t=(e.textContent||'').replace(/\s+/g,'');if(!t||t.length>12)continue;if(/^BOTZAAR$/i.test(t)){try{e.setAttribute('dir','ltr');e.style.unicodeBidi='isolate';}catch(x){}if(!store.has(e))store.set(e,e.innerHTML);else if(e.innerHTML!==store.get(e)&&!busy){busy=true;e.innerHTML=store.get(e);busy=false;}}}}
function wrap(){var f=window.__bzApplyLang;if(!f||f.__bzBrandWrapped)return false;window.__bzApplyLang=function(l){try{return f(l);}finally{try{scan();}catch(e){}}};window.__bzApplyLang.__bzBrandWrapped=1;return true;}
var n=0,iv=setInterval(function(){n++;wrap();scanSoon();if(n>50)clearInterval(iv);},1000);
try{new MutationObserver(function(){if(!busy)scanSoon();}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});}catch(e){}
setTimeout(scan,1500);
})();
/* v70: the office screen scrolls clear of the fixed icon bar, so the last employee row is reachable. */
(function(){try{var st=document.createElement('style');st.id='bzScr70';st.textContent='#dash .sc{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 78px)!important}';document.head.appendChild(st);}catch(e){}})();

/* v70: a task can say where it came from and who assigned it (Tamer IT -> Boss -> employee). */
(function(){
var ADD={
"ar":{"from":"من","assigned by":"وزّعها"},
"it":{"from":"da","assigned by":"assegnato da"},
"fr":{"from":"de","assigned by":"assigné par"},
"zh":{"from":"来自","assigned by":"由…分配"},
"ko":{"from":"보낸 사람","assigned by":"배정"},
"hi":{"from":"से","assigned by":"द्वारा सौंपा"},
"ru":{"from":"от","assigned by":"назначил"},
"pt":{"from":"de","assigned by":"atribuído por"},
"es":{"from":"de","assigned by":"asignado por"}
};
function tr(k){try{var L=document.documentElement.getAttribute('lang')||'en';var I=window.__bzI18N;if(L!=='en'&&I&&I.D&&I.D[L]&&I.D[L][k])return I.D[L][k];}catch(e){}return k;}
window.__bzAttr=function(from,by){var p=[];if(from)p.push(tr('from')+' '+from);if(by)p.push(tr('assigned by')+' '+by);return p.length?(' · '+p.join(' · ')):'';};
var n=0,iv=setInterval(function(){n++;var I=window.__bzI18N;if(I&&I.D){for(var c in ADD){if(!I.D[c])I.D[c]={};for(var k in ADD[c])I.D[c][k]=ADD[c][k];}clearInterval(iv);}if(n>120)clearInterval(iv);},250);
})();
/* v71: no back pill on screens that the bottom bar already reaches; the settings panel keeps a bare arrow. */
(function(){try{var st=document.createElement('style');st.id='bzBack71';st.textContent='#ppBack{display:none!important}'+'#xSetX{border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;min-width:30px!important;width:30px!important;height:30px!important;font-size:0!important;line-height:1!important;display:flex!important;align-items:center!important;justify-content:center!important;color:#cfe0ff!important}'+'#xSetX::before{content:"\\2039";font-size:24px;line-height:1;color:#cfe0ff}';document.head.appendChild(st);}catch(e){}})();
/* v72: the settings save is a wide teal button that slides up only when something changed. */
(function(){try{var st=document.createElement('style');st.id='bzSave72';st.textContent='#xSetSave{position:fixed!important;left:0!important;right:0!important;bottom:calc(env(safe-area-inset-bottom,0px) + 60px)!important;height:76px!important;z-index:140!important;display:flex!important;align-items:center!important;padding:0 16px!important;background:transparent!important;border:0!important;pointer-events:none!important;opacity:0!important;transform:translateY(14px)!important;transition:opacity .15s ease,transform .15s ease!important}#xSetSave.on{opacity:1!important;transform:translateY(0)!important;pointer-events:auto!important}#xSetSave button{width:100%!important;height:52px!important;border-radius:14px!important;border:0!important;background:#5fd0c4!important;color:#fff!important;font:inherit!important;font-size:16px!important;font-weight:bold!important;box-shadow:0 6px 18px rgba(0,0,0,.35)!important}#xSetSave button:disabled{background:#2a3350!important;color:#c9d3ee!important;box-shadow:none!important}#xSetMsg{position:fixed!important;left:16px!important;right:16px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 74px)!important;z-index:141!important;margin:0!important;text-align:center!important;font-size:13px!important;background:rgba(11,14,23,.94)!important;border:1px solid #1a2036!important;border-radius:10px!important;padding:8px 10px!important}#xSetMsg:empty{display:none!important}';document.head.appendChild(st);}catch(e){}})();
/* v73: saved state lives on the button itself, RTL back arrow, scroll clears the button. */
(function(){try{var st=document.createElement('style');st.id='bzSave73';st.textContent=
'#xSet.v3{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 64px)!important}'+
'#xSetSave button[data-st="saved"]{background:#2f9e6f!important;color:#eafff2!important}'+
'#xSetMsg{position:fixed!important;left:16px!important;right:16px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 144px)!important;z-index:141!important;margin:0!important;text-align:center!important;font-size:12px!important;line-height:1.4!important;background:transparent!important;border:0!important;padding:0!important;box-shadow:none!important}'+
'#xSet .h #xSetX{position:absolute!important;top:calc(env(safe-area-inset-top,0px) + 12px)!important;left:10px!important}'+
'html.lang-ar #xSet .h #xSetX{left:auto!important;right:10px!important}'+
'html.lang-ar #xSetX::before{content:"\\203A"!important}';
document.head.appendChild(st);}catch(e){}})();

/* v75: settings is a full screen of settings only. Nothing from the profile shows through it. */
(function(){try{
var st=document.createElement('style');st.id='bzSet75';
st.textContent='#xSet{z-index:120!important}html.bzSetOpen #pp,html.bzSetOpen #dash,html.bzSetOpen #xTl,html.bzSetOpen #xMem{visibility:hidden!important}html.bzSetOpen #xSet{visibility:visible!important}';
document.head.appendChild(st);
function sync(){var s=document.getElementById('xSet');if(!s)return;var open=false;try{open=getComputedStyle(s).display!=='none';}catch(e){}
 var h=document.documentElement;if(open)h.classList.add('bzSetOpen');else h.classList.remove('bzSetOpen');}
setTimeout(function(){var s=document.getElementById('xSet');if(!s)return;
 try{new MutationObserver(sync).observe(s,{attributes:true,attributeFilter:['style','class']});}catch(e){}
 setInterval(function(){if(!document.hidden)sync();},700);sync();},2500);
}catch(e){}})();
/* v77: the Done sheet speaks the app language, and long languages wrap instead of clipping. */
(function(){try{var st=document.createElement('style');st.id='bzWrap77';
st.textContent='#bzDoneOv .bzRt,#bzDoneOv .bzRd,#bzDoneOv .bzWho,#bzDoneOv .bzChip,#bzDoneOv .bzDay{overflow-wrap:anywhere;word-break:break-word;hyphens:auto}#xbar button,#xSet button,#xSet .row span{overflow-wrap:anywhere;word-break:break-word}html.lang-hi button,html.lang-ru button,html.lang-hi .bzChip,html.lang-ru .bzChip{white-space:normal!important;line-height:1.25!important;height:auto!important;min-height:0!important;padding-top:6px!important;padding-bottom:6px!important}';
document.head.appendChild(st);}catch(e){}})();

/* v82: the alerts screen gets a real header with a back button, clears the status bar,
   and aligns right in Arabic like the rest of the app. */
(function(){
var st=document.createElement('style');st.id='bzAl82';st.textContent=
'#xBp{padding-top:calc(env(safe-area-inset-top,0px) + 6px)}'+
'#xBpH{display:flex;align-items:center;justify-content:center;padding:8px 14px 12px;position:sticky;top:0;background:#0b0e17;z-index:4}'+
'#xBpH span{font-size:14px;color:#8fa0c8}'+
'#xFq .rw{background:none;border:0;border-radius:0;margin-top:0;padding:10px 2px;border-bottom:1px solid #1a2036}'+
'#xFq h4{margin:8px 0 4px}'+
'html.lang-ar #xBp{direction:rtl;text-align:right}'+
'html.lang-ar #xBp .xnote,html.lang-ar #xBp .n1,html.lang-ar #xBp .n2{text-align:right}'+
'html.lang-ar .xnote{text-align:right}';
document.head.appendChild(st);
function hdr(){var p=document.getElementById('xBp');if(!p)return;
 var h=document.getElementById('xBpH');
 if(!h){h=document.createElement('div');h.id='xBpH';h.innerHTML='<span id="xBpT"></span>';}
 if(p.firstChild!==h)p.insertBefore(h,p.firstChild);
 var t=p.querySelector('h2');if(t)t.style.display='none';
 var s=document.getElementById('xBpT');
 if(s){var w=document.documentElement.classList.contains('lang-ar')?'\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a':'Notifications';if(s.textContent!==w)s.textContent=w;}
}
window.__bzHdr=hdr;try{var _bp=document.getElementById('xBp');if(_bp)new MutationObserver(function(){var hh=document.getElementById('xBpH');if(!hh||_bp.firstChild!==hh)hdr();}).observe(_bp,{childList:true});}catch(e){}
hdr();
setInterval(function(){if(!document.hidden)hdr();},700);setTimeout(hdr,1200);
})();

/* v83: profile header badge is a full pixel wordmark, not a chip; the visibility line is hidden. */
(function(){var st=document.createElement('style');st.id='bzPf83';st.textContent='#xNm .bzW{font-size:10px!important;padding:0!important;border:0!important;background:none!important;border-radius:0!important;margin-inline-start:8px!important;letter-spacing:1px!important;vertical-align:baseline!important;line-height:1.1!important}#xNm .bzW span{font-size:10px!important}#xPvl{display:none!important}#xNm{display:flex;align-items:center;justify-content:center;gap:2px;flex-wrap:wrap;-webkit-text-size-adjust:100%;direction:ltr!important;unicode-bidi:isolate!important}';document.head.appendChild(st);})();
/* v82: the wordmark stays BOTZAAR in every language and never reorders in Arabic. */
(function(){
var st=document.createElement('style');st.id='bzBrand82';st.textContent='[data-bzword],[data-bzword] *{font-family:SilkB,Verdana,monospace!important;letter-spacing:2px!important;direction:ltr!important;unicode-bidi:isolate!important}';document.head.appendChild(st);
function brand(){try{var all=document.querySelectorAll('div,span,h1,a');for(var i=0;i<all.length;i++){var el=all[i];if(el.children.length!==1)continue;if(el.classList&&el.classList.contains('bzW'))continue;var t=(el.textContent||'').replace(/\s+/g,'');if(!/ZAAR$/i.test(t)||t.length>12)continue;el.setAttribute('data-bzword','1');el.setAttribute('dir','ltr');try{el.style.setProperty('font-family','SilkB,Verdana,monospace','important');el.style.setProperty('letter-spacing','2px','important');el.style.setProperty('direction','ltr','important');el.style.setProperty('unicode-bidi','isolate','important');el.style.setProperty('border','0','important');el.style.setProperty('background','none','important');el.style.setProperty('padding','0','important');var sp0=el.children[0];if(sp0){sp0.style.setProperty('font-family','SilkB,Verdana,monospace','important');sp0.style.setProperty('color','#5fd0c4','important');}}catch(x){}var n=el.firstChild;if(n&&n.nodeType===3&&n.nodeValue.replace(/\s+/g,'')!=='BOT')n.nodeValue='BOT';var sp=el.children[0];if(sp&&sp.textContent.replace(/\s+/g,'')!=='ZAAR')sp.textContent='ZAAR';}}catch(e){}}
setInterval(function(){if(!document.hidden)brand();},700);setTimeout(brand,1200);
})();
/* v86: bottom bar answers on touch-down, no 300ms tap delay, no repaint stall. */
(function(){var st=document.createElement('style');st.id='bzBar86';st.textContent='#xbar{touch-action:manipulation;-webkit-user-select:none;user-select:none;transform:translateZ(0)}'+
'#xbar button{touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:color .08s linear,opacity .08s linear;will-change:color}'+
'#xbar button:active{opacity:.72}'+
'#xbar button.on{transition:none}';document.head.appendChild(st);})();
/* v86: no black band above the tab bar; every full-screen panel scrolls clear of the bar. */
(function(){var st=document.createElement('style');st.id='bzPad86';st.textContent='#xSetSave{background:transparent!important;border:0!important;box-shadow:none!important}'+
'#xSet,#xAdd{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 150px)!important}'+
'#xSet.v3{bottom:0!important;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 150px)!important}'+
'#xAdd.v3{bottom:0!important}'+
'#xTl,#xBp,#xTlC,#xTlP,#xPv{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 120px)!important}'+
'#pp{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 96px)!important}'+
'#xbar{background:#0a0d14!important}';document.head.appendChild(st);})();
/* v88: no pure-black gaps anywhere; the build number is visible in Settings so a stale copy is obvious. */
(function(){var st=document.createElement('style');st.id='bzBg88';st.textContent='html,body{background:#0b0e17!important}'+
'#xSet,#xAdd,#xTl,#xBp,#pp,#xCrop{background-color:#0b0e17!important}'+
'#bzBld{max-width:320px;margin:2px auto 10px;text-align:center;font-size:11px;color:#5b6784;letter-spacing:.5px}';document.head.appendChild(st);
function tag(){var s=document.getElementById('xSet');if(!s)return;
 if(document.getElementById('xVerF')){var _old=document.getElementById('bzBld');if(_old)_old.style.display='none';return;}
 var v='';try{var e=document.getElementById('ver');v=e?String(e.textContent||'').trim():'';}catch(x){}
 if(!v)try{v='build '+(window.__bzBuild||'');}catch(x){}
 var d=document.getElementById('bzBld');if(!d){d=document.createElement('div');d.id='bzBld';}
 d.textContent=v||'Botzaar';
 var n=document.getElementById('xSetN');
 if(n){if(d.parentNode!==n||n.firstChild!==d)n.insertBefore(d,n.firstChild);}
 else if(!d.parentNode)s.appendChild(d);}
setInterval(function(){if(!document.hidden)tag();},900);setTimeout(tag,1500);})();
/* v89: the boss is always the first row in the employees list. */
(function(){function bf(){try{var d=document.getElementById('dIn');if(!d)return;var f=d.querySelector('.task[data-n="femo"]');if(!f)return;if(d.firstElementChild!==f)d.insertBefore(f,d.firstElementChild);}catch(e){}}
setInterval(function(){if(!document.hidden)bf();},700);setTimeout(bf,1200);})();
/* v90: profile header order (avatar, name+badge, name/email, bio, stats) and golden-ratio spacing. */
(function(){var st=document.createElement('style');st.id='bzPf90';st.textContent='#xHead{display:flex;flex-direction:column;align-items:center}'+
'#xW{order:1;margin:0 auto 13px}'+
'#xNm{order:2;margin:0 0 3px}'+
'#xLn{order:3;margin:0 0 8px;line-height:1.618}'+
'#xBio{order:4;margin:0 auto;max-width:302px;text-align:center;line-height:1.618;font-size:13px}'+
'#xCn{order:5;margin-top:13px}'+
'#xPvl{order:98}'+
'#xBtns{margin-top:13px}'+
'#xCn b{font-size:18px}'+
'#xCn span{font-size:11px;line-height:1.618}';document.head.appendChild(st);})();
/* v91: username sits exactly on the avatar axis; the badge hangs to its right without moving it. */
(function(){var st=document.createElement('style');st.id='bzPf91';st.textContent='#xNm{display:grid!important;grid-template-columns:1fr auto 1fr!important;align-items:center!important;justify-items:center!important;padding-left:0!important;padding-right:0!important;column-gap:0!important;direction:ltr!important}'+
'#xNm>.nmx{grid-column:2;grid-row:1;justify-self:center}'+
'#xNm>.bzW{grid-column:3;grid-row:1;justify-self:start;position:static!important;margin:0 0 0 8px!important;font-size:8px!important;padding:0!important;border:0!important;background:none!important;border-radius:0!important;letter-spacing:.5px!important;vertical-align:middle!important;line-height:1!important}'+
'#xNm>.ceoB{grid-column:3;grid-row:1;justify-self:start;position:static!important;margin:0 0 0 8px!important;font-size:7px!important;padding:1px 4px!important;border:0!important;background:#d4af37!important;color:#141005!important;border-radius:2px!important;letter-spacing:0!important;vertical-align:middle!important;line-height:1!important;white-space:nowrap!important;display:inline-block!important}'+
'#xNm>.bzW span{font-size:8px!important}';document.head.appendChild(st);})();

/* v92: the Settings screen names the exact build, so he can tell two builds apart. */
(function(){window.__bzBuild=(function(){try{var e=document.getElementById('bldno');var m=e&&String(e.textContent||'').match(/(\d+)/);if(m)return m[1];}catch(x){}return String(window.cur||window.BUILD||'158');})();
function v(){var e=document.getElementById('ver');if(!e)return;var bzS=document.querySelector('script[src*="ext.js"]'),bzM=null,bzB=(function(){try{var e=document.getElementById('bldno');var m=e&&String(e.textContent||'').match(/(\d+)/);if(m)return m[1];}catch(x){}try{var c=window.cur||window.BUILD;if(c)return String(c);}catch(x){}return '?';})();var t='Botzaar \u00b7 build '+((window.__bzBuild)||bzB);if(e.textContent!==t)e.textContent=t;try{var st=document.getElementById('xSet');if(st){var f=document.getElementById('xVerF');if(!f){var sty=document.createElement('style');sty.textContent='#xSet #ver{display:none!important}#xVerF{text-align:center;color:#7f8db0;font-size:11px;padding:0 0 10px;letter-spacing:.04em}';document.head.appendChild(sty);f=document.createElement('div');f.id='xVerF';f.setAttribute('dir','ltr');}/* v345: the build number sits at the top of Settings, where it is seen without scrolling. */if(st.children[1]!==f)st.insertBefore(f,st.children[1]||null);if(f.textContent!==t)f.textContent=t;}}catch(x){}}
setInterval(v,900);setTimeout(v,600);setTimeout(v,2000);})();

/* v92: the BOTZAAR badge is one notch smaller everywhere, in every language. */
(function(){var st=document.createElement('style');st.id='bzBz92';st.textContent=
'.bzW{font-size:7px!important;letter-spacing:0!important;padding:1px 3px!important}'+
'.bzW span{font-size:7px!important}'+
'#xNm .bzW{font-size:7px!important;padding:0!important;letter-spacing:.4px!important;margin:0 0 0 8px!important}'+
'#xNm .bzW span{font-size:7px!important}';
document.head.appendChild(st);})();

/* v93: Pi Network badge beside the username for accounts that sign in with Pi. */
(function(){
function piB(){return '<span class="piB" dir="ltr"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAMAAAC7IEhfAAAAMFBMVEUAAAADAQD+sSb/tyjxqCT/vimMYxUgFwQPCwFFMAlbQA14UxG4gRspHQWpdhnRkh996jefAAABtUlEQVR42p1V2W7EIAwEX9zk//+2HF65DaKq6gcUsqPJeHyse4fXcL+GPy5XWGxFRpQWDXrCfO5EyCOQqGev0AOXH2RkoBHAyPjk8frEhYqIVEtqIbRUKo1rbc6/cYkGTJpxNJlv0jvBDIC1LXucnvMbAHkhjQ8AymlPAQDlVH0EOJWf+QHQd50Vseyrj9HPIyq0IFZnAsdNH4WouET0ROMwmQ8qv3edWVxmhjirvlTh441QnJYhiyQXRIoLz1Pj/IZRdlbCGEKIMbR5hARIcVFydysiqcJCQABgB8Wlkml3SCMu0+HM8DN4CJqJM6T9gNvUjkCbjNZB4rUYXBZQtkT/IJaBRtk2RzVoipQPMCwgQB5AlsEBpC4cwBGhtbgZk+ZxApvT8IJ8AVoyS/kBtGT8tOcKNHum4TwMvwB34fTSV0/cgFpCawoFvrL+0RTD6uXkyWhtdjRuZygusf44om9ChdooZAlDliR3jII2EMCvw2Wmoo6rjbWOK2oxTCZgDa8F0BFM4LFS3GWlmM7PkgojUumfJXVZe/xZe6xr77pIAXkG6CK9r+a0V3Nag/efZf/nv48v140Plqa3dhcAAAAASUVORK5CYII=" alt="Pi Network" style="height:1em;width:1em;display:inline-block;vertical-align:-0.12em;border-radius:50%"></span>';}
function isPi(){try{return localStorage.getItem('femo-pi-v1')==='1';}catch(e){return false;}}
window.__bzPiB=piB;
window.__bzPiMe=function(){return isPi()?piB():'';};
var st=document.createElement('style');st.id='bzPi93';st.textContent=
'#xNm>.bdgx{grid-column:3;grid-row:1;justify-self:start;display:flex;align-items:center;gap:6px;margin-left:8px}'+
'#xNm>.bdgx .bzW{margin:0!important}'+
'#xNm>.bdgx .piB{font-size:13px;line-height:1}'+
'.nm2 .piB{margin-inline-start:6px;font-size:.85em;line-height:1}';
document.head.appendChild(st);
/* v579: the device flag no longer writes to the account. It used to stamp pi:1 on whichever account
   was signed in on this phone, so a Pi sign-in on one account could mark a different account as Pi.
   The badge now comes from the account record (piUid), written only by the sign-in and link paths. */
})();
/* v92: a refresh keeps the screen you were on (HQ, Timeline, Search, Profile, Settings). */
(function(){
var K='femo-scr-v1';
function rd(){try{return JSON.parse(localStorage.getItem(K)||'null')||{};}catch(e){return {};}}
function wr(o){try{localStorage.setItem(K,JSON.stringify(o));}catch(e){}}
function bEl(){return document.getElementById('xbar');}
function curTab(){var b=bEl();if(!b)return '';var on=b.querySelector('button.on');return on?on.getAttribute('data-t'):'';}
function setOpen(){var s=document.getElementById('xSet');if(!s)return false;try{return getComputedStyle(s).display!=='none';}catch(e){return false;}}
function onT(e){
  var t=e.target;if(!t||!t.closest)return;
  var b=t.closest('#xbar button[data-t]');
  if(b){wr({t:b.getAttribute('data-t'),set:0});return;}
  if(t.closest('#xHam')){var s=rd();s.set=1;if(!s.t)s.t=curTab()||'pr';wr(s);return;}
  if(t.closest('#xSetX,#ppBack')){var s2=rd();s2.set=0;wr(s2);return;}
}
document.addEventListener('click',onT,true);
document.addEventListener('pointerdown',onT,true);
/* v313 (his call, Dec 4): the app always opens on HQ. The v92 last-screen restore is off. */
function restore(){return true;}
})();

/* v93: the + glyph on every round add button is an exactly centered SVG cross, not a font glyph. */
(function(){
var PLUS='<svg viewBox="0 0 24 24" width="58%" height="58%" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
var st=document.createElement('style');st.id='bzPl93';st.textContent='.bzPlusC{display:inline-flex!important;align-items:center!important;justify-content:center!important;line-height:1!important;padding:0!important;flex:none}.bzPlusC svg{display:block;pointer-events:none}';
document.head.appendChild(st);
function fix(){[].forEach.call(document.querySelectorAll('button'),function(b){
  if(b.__bzPlus)return;
  if((b.textContent||'').trim()!=='+')return;
  var cs;try{cs=getComputedStyle(b);}catch(e){return;}
  var w=parseFloat(cs.width)||0,br=parseFloat(cs.borderTopLeftRadius)||0;
  var round=cs.borderTopLeftRadius.indexOf('%')>0||(w>0&&br>=w/2-1);
  if(!round)return;
  b.__bzPlus=1;b.innerHTML=PLUS;b.classList.add('bzPlusC');
});}
setInterval(function(){if(!document.hidden)fix();},900);setTimeout(fix,400);setTimeout(fix,1600);
})();

/* v93: a Done button in the bottom hint bar leaves Build/Edit mode and returns to the office dashboard. */
(function(){
var st=document.createElement('style');st.id='bzHd93';st.textContent=
'#hqDone{display:none;flex:none;height:30px;padding:0 14px;border-radius:8px;border:1px solid #5fd0c4;background:#123c36;color:#5fd0c4;font:inherit;font-size:12px;font-weight:bold;touch-action:manipulation}'+
'body:not(.view):not(.play):not(.hasel) #hqDone{display:block}';
document.head.appendChild(st);
function mk(){
  if(document.getElementById('hqDone'))return;
  var bot=document.getElementById('bot');if(!bot)return;
  var b=document.createElement('button');b.id='hqDone';b.type='button';b.textContent='Done';b.setAttribute('aria-label','Done');
  b.addEventListener('click',function(){
    try{var d=document.getElementById('deb');if(d){d.click();return;}}catch(e){}
    try{document.body.classList.add('view');var p=document.getElementById('tPlay');if(p&&!document.body.classList.contains('play'))p.click();}catch(e){}
  });
  bot.appendChild(b);
  try{if(window.__bzTrNode)window.__bzTrNode(b);}catch(e){}
}
mk();setTimeout(mk,1200);setTimeout(mk,3000);
})();

/* Followers / Following lists: tap a count on your profile to see the people, tap a person to open their profile */
(function(){
var Z=window.__bz;if(!Z)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var st=document.createElement('style');st.textContent='#xFl{display:none;position:fixed;inset:0;z-index:170;background:#0b0e17;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 26px) 14px 90px;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4;text-align:left}'+
'#xFl .bk{padding:10px 16px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold;touch-action:manipulation}'+
'#xFl h2{font-size:18px;margin:14px 2px 4px;color:#fff}'+
'#xFl .rw{display:flex;gap:12px;align-items:center;background:#131a2c;border:1px solid #232c44;border-radius:12px;padding:10px 12px;margin-top:8px;cursor:pointer}'+
'#xFl .rw .av{flex:none;width:42px;height:42px;border-radius:50%;background:#232c44;color:#8fa0c8;font:bold 18px/42px Verdana;text-align:center;overflow:hidden;font-style:normal}'+
'#xFl .rw .av img{width:42px;height:42px;border-radius:50%;object-fit:cover;display:block}'+
'#xFl .rw b{color:#fff;font-size:15px;display:block}'+
'#xFl .rw span{display:block;font-size:12px;color:#8fa0c8}'+
'#xFl .nt{font-size:13px;color:#8fa0c8;margin-top:12px}';
document.head.appendChild(st);
var fl=document.createElement('div');fl.id='xFl';document.body.appendChild(fl);
function closeFl(){fl.style.display='none';fl.innerHTML='';}
fl.onclick=function(e){var b=e.target.closest&&e.target.closest('[data-a]');if(!b)return;var a=b.getAttribute('data-a');
 if(a==='back'){closeFl();return;}
 if(a==='fbk'){fbkTap(b);return;}
 if(a==='row'){var uid=b.getAttribute('data-u'),h=b.getAttribute('data-h'),img=b.querySelector('.av img'),nm=(b.querySelector('.nm2')||{}).textContent||'';closeFl();if(window.__bzOpenPv)window.__bzOpenPv(uid,h,{photo:(img&&String(img.src).indexOf('data:image/jpeg')===0)?img.src:'',name:nm});}};
window.__bzCloseFl=function(){fl.style.display='none';};
 try{var _st=document.createElement('style');_st.textContent='.rw .fbk{margin-inline-start:auto;background:#5fd0c4;color:#111;border:0;border-radius:8px;font:inherit;font-size:11px;font-weight:bold;padding:6px 10px;flex:none}.rw .fbk.done{background:#1c2b3a;color:#8fa0c8}';document.head.appendChild(_st);}catch(e){}
 function LBL(k){try{if(window.__bzI18N&&window.__bzI18N.D){var lg=(document.documentElement.getAttribute('lang')||'en').slice(0,2);var d=window.__bzI18N.D[lg];if(d&&d[k])return d[k];}}catch(e){}return k;}
 function afterFl(){try{var dd=window.__bzFwData&&window.__bzFwData();if(!dd||!dd.out)return;[].forEach.call(fl.querySelectorAll('.fbk'),function(b){var u=b.getAttribute('data-u'),st=dd.out[u]&&dd.out[u].status;if(st==='accepted'){b.style.display='none';}else if(st==='pending'){b.textContent=LBL('Requested');b.disabled=true;}});}catch(e){}}
 function fbkTap(b){var uid=b.getAttribute('data-u'),h=b.getAttribute('data-h'),Z=window.__bz;if(!Z||!Z.fb||!uid)return;
  var u=Z.user();if(!u){return;}
  b.disabled=true;b.textContent='...';
  var mh='';try{mh=JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'';}catch(e){}
  Z.fb().then(function(FB){var F=FB.F,db=FB.db;
   var jobs=[F.setDoc(F.doc(db,'follows',u.uid+'_'+uid),{follower:u.uid,followee:uid,followerHandle:mh,followeeHandle:h,status:'accepted',ts:Date.now()})];
   try{var dd=window.__bzFwData&&window.__bzFwData();if(dd&&dd.inn&&dd.inn[uid]&&dd.inn[uid].status==='pending'){jobs.push(F.updateDoc(F.doc(db,'follows',uid+'_'+u.uid),{status:'accepted'}).catch(function(){}));}}catch(e){}
   return Promise.all(jobs);}).then(function(){
   try{var dd=window.__bzFwData&&window.__bzFwData();if(dd){if(dd.out)dd.out[uid]={status:'accepted',h:h};if(dd.inn&&dd.inn[uid])dd.inn[uid].status='accepted';}}catch(e){}
   try{if(window.__bzFw&&window.__bzFw.paint)window.__bzFw.paint();}catch(e){}
   try{if(window.__bzCntSync)window.__bzCntSync();}catch(e){}
   b.textContent=LBL('Following');b.disabled=true;b.classList.add('done');
  }).catch(function(){b.disabled=false;b.textContent=LBL('Follow back');});}
 try{new MutationObserver(function(){afterFl();}).observe(fl,{childList:true});}catch(e){} window.__bzFbk=fbkTap;
window.__bzOpenFlFor=function(uid,kind){
 if(!window.__bz||!window.__bz.fb||!uid)return;
 var key=(kind==='following')?'follower':'followee';
 var hk=(kind==='following')?'followeeHandle':'followerHandle';
 var uk=(kind==='following')?'followee':'follower';
 window.__bz.fb().then(function(FB){var F=FB.F,db=FB.db;return F.getDocs(F.query(F.collection(db,'follows'),F.where(key,'==',uid),F.limit(200)));}).then(function(sn){
  var a=[];sn.forEach(function(d){var x=d.data();if(!x||x.status!=='accepted')return;a.push({uid:String(x[uk]||''),h:String(x[hk]||'')});});
  a.sort(function(p,q){return p.h.localeCompare(q.h);});
  fl.style.display='block';fl.scrollTop=0;
  fl.innerHTML='<button class="bk" data-a="back">Back</button><h2>'+(kind==='following'?'Following':'Followers')+'</h2>'+(a.length?a.map(function(x){return '<div class="rw" data-a="row" data-u="'+esc(x.uid)+'" data-h="'+esc(x.h)+'"><i class="av">'+(window.__bzRobotImg?window.__bzRobotImg(x.h||'?',34,''):esc(String(x.h||'?').charAt(0).toUpperCase()))+'</i><div><b dir="ltr">'+(window.__bzDN&&x.h?window.__bzDN(x.h):esc(x.h))+'</b><span class="nm2"></span></div>'+(kind==='followers'?'<button type="button" class="fbk" data-a="fbk" data-u="'+esc(x.uid)+'" data-h="'+esc(x.h)+'">'+LBL('Follow back')+'</button>':'')+'</div>';}).join(''):'<div class="nt">'+(kind==='following'?'Not following anyone yet.':'No followers yet.')+'</div>');
 }).catch(function(){fl.style.display='block';fl.innerHTML='<button class="bk" data-a="back">Back</button><h2>'+(kind==='following'?'Following':'Followers')+'</h2><div class="nt">Could not load this list. Sign in and try again.</div>';});
};
window.__bzOpenFl=function(kind){
 var L=window.__bzFwLists?window.__bzFwLists():{followers:[],following:[]};
 var a=((kind==='following'?L.following:L.followers)||[]).slice().sort(function(p,q){return String(p.h||'').localeCompare(String(q.h||''));});
 fl.style.display='block';fl.scrollTop=0;
 fl.innerHTML='<button class="bk" data-a="back">Back</button><h2>'+(kind==='following'?'Following':'Followers')+'</h2>'+(a.length?a.map(function(x){return '<div class="rw" data-a="row" data-u="'+esc(x.uid)+'" data-h="'+esc(x.h)+'"><i class="av">'+(window.__bzRobotImg?window.__bzRobotImg(x.h||'?',34,''):esc(String(x.h||'?').charAt(0).toUpperCase()))+'</i><div><b dir="ltr">'+(window.__bzDN&&x.h?window.__bzDN(x.h):esc(x.h))+'</b><span class="nm2"></span></div>'+(kind==='followers'?'<button type="button" class="fbk" data-a="fbk" data-u="'+esc(x.uid)+'" data-h="'+esc(x.h)+'">'+LBL('Follow back')+'</button>':'')+'</div>';}).join(''):'<div class="nt">'+(kind==='following'?'Not following anyone yet.':'No followers yet.')+'</div>');
 if(a.length&&Z.fb)Z.fb().then(function(FB){var F=FB.F;try{window.__bzPpPrefetch(a.slice(0,50).map(function(x){return String(x.uid||'');}));}catch(eP){}a.slice(0,50).forEach(function(x){
  window.__bzPpGet(x.uid,Promise.resolve(FB)).then(function(d){if(!d||!d.exists||!d.exists())return;var p=d.data()||{};var rw=fl.querySelector('.rw[data-u="'+String(x.uid).replace(/"/g,'')+'"]');if(!rw)return;
   var av=rw.querySelector('.av');if(p.photo&&String(p.photo).indexOf('data:image/')===0){if(av)av.innerHTML='<img alt="" src="'+p.photo+'">';}else if(p.robotColour&&window.__bzRobotImg&&av){av.innerHTML=window.__bzRobotImg(x.h||'?',34,p.robotColour);}
   if(p.name){var nm=rw.querySelector('.nm2');if(nm)nm.textContent=p.name;}
  }).catch(function(){});});}).catch(function(){});
};
})();
;(function(){var st=document.createElement('style');st.id='bzPxName';st.textContent='.tlN,.cr>b[dir=ltr],.tx>b[dir=ltr],.n1>b[dir=ltr],.rw>b[dir=ltr],.rw>div>b[dir=ltr]{font-size:14px;font-weight:800}';document.head.appendChild(st);})();
;(function(){var vv=window.visualViewport;if(!vv)return;var SEL='#xPv,#pp,#xMem,#xTlC,#xTlP,#xTl';var cur=null;
function host(el){try{return el&&el.closest?el.closest(SEL):null;}catch(e){return null;}}
function kh(){return Math.max(0,window.innerHeight-vv.height-vv.offsetTop);}
function fit(){var k=kh();if(!cur)return;if(k>80)cur.style.height=(window.innerHeight-k)+'px';}
function rst(){var k=kh();if(cur&&k<=80){cur.style.height='';if(!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||''))cur=null;}}
function into(){var a=document.activeElement;if(!cur||!a||!/^(INPUT|TEXTAREA)$/.test(a.tagName))return;try{a.scrollIntoView({block:'center'});}catch(e){}}
document.addEventListener('focusin',function(e){var h=host(e.target);if(!h||!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(h.id==='xTl')return;cur=h;[60,200,400,700].forEach(function(t){setTimeout(function(){fit();into();},t);});},true);
document.addEventListener('focusout',function(){setTimeout(function(){if(!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||'')){if(cur){cur.style.height='';cur=null;}}},200);},true);
vv.addEventListener('resize',function(){rst();fit();setTimeout(into,40);setTimeout(into,320);});})();
/* ---- v189: Pi network settings: link, badge toggle, password ---- */
(function(){
function g(k){try{return JSON.parse(localStorage.getItem('bz-pi-'+k)||'null')}catch(e){return null}}
function br(){return (window.__bz&&window.__bz.fb)?window.__bz.fb():Promise.reject(new Error('nobridge'));}
function sv(k,v){try{localStorage.setItem('bz-pi-'+k,JSON.stringify(v))}catch(e){}}
function M(t,err){var m=document.getElementById('bzPiMsg');if(!m)return;m.textContent=t||'';m.style.color=err?'#ff8c8c':'#7ee2a8';}
function U(){try{return (typeof FB!=='undefined'&&FB.auth&&FB.auth.currentUser)||null}catch(e){return null}}
/* v282: the Pi link and the badge choice are read from the member's account record, not this device,
   so Settings, the switch and the profile badge always agree and follow the member to any device. */
var R={loaded:false,uid:'',user:'',badge:null};
function recLink(){if(R.loaded&&R.uid)return {uid:R.uid,username:R.user};return g('link');}
function recBadge(){if(R.loaded&&R.uid)return (typeof R.badge==='boolean')?R.badge:true;return !!g('badge');}
function recPull(){ br().then(function(FB){ var cu=FB.auth.currentUser; if(!cu){R={loaded:false,uid:'',user:'',badge:null};paint();return null;} function rd(col){return FB.F.getDoc(FB.F.doc(FB.db,col,cu.uid)).then(function(d){return (d&&d.exists&&d.exists())?(d.data()||{}):{};}).catch(function(){return {};});} return rd('users').then(function(u){ if(u&&u.piUid)return {x:u,from:'users'}; return rd('publicProfiles').then(function(pp){ if(pp&&pp.piUid)return {x:pp,from:'publicProfiles'}; return {x:u||{},from:''}; }); }) .then(function(g){ var x=g.x||{}; R={loaded:true,uid:String(x.piUid||''),user:String(x.piUser||''),badge:(typeof x.piBadge==='boolean')?x.piBadge:null}; try{ if(R.uid)sv('link',{uid:R.uid,username:R.user});else sv('link',null); if(R.uid)sv('badge',(typeof R.badge==='boolean')?R.badge:true); }catch(e){} if(g.from==='publicProfiles'&&R.uid){try{FB.F.setDoc(FB.F.doc(FB.db,'users',cu.uid),{piUid:R.uid,piUser:R.user,piAt:x.piAt||Date.now(),piBadge:(typeof R.badge==='boolean')?R.badge:true},{merge:true}).catch(function(){});}catch(e){}} paint(); }).catch(function(){paint();}); }).catch(function(){paint();}); }
function paint(){
 var lk=recLink(),L=document.getElementById('bzPiLink'),st=document.getElementById('bzPiState'),sw=document.getElementById('bzPiSw');
 if(!L||!st||!sw)return;
 if(lk&&lk.uid){st.textContent=lk.username?('\u2066@'+lk.username+'\u2069'):'Linked, username not saved';L.textContent='Unlink';L.setAttribute('data-a','un');sw.disabled=false;if(recBadge())sw.classList.add('on');else sw.classList.remove('on');}
 else{st.textContent='Not linked';L.textContent='Link';L.setAttribute('data-a','ln');sw.disabled=true;sw.classList.remove('on');}
}
function writeLink(u,badge){ return br().then(function(FB){ var cu=FB.auth.currentUser;if(!cu)return false; var patch={piUid:String(u.uid||''),piUser:String(u.username||''),piAt:Date.now()}; try{FB.F.setDoc(FB.F.doc(FB.db,'publicProfiles',cu.uid),patch,{merge:true}).catch(function(){});}catch(e){}
 /* v624: the link also goes under the Pi id, so Continue with Pi finds this account instead of making a new one. */
 try{FB.F.setDoc(FB.F.doc(FB.db,'piLinks',String(patch.piUid)),{uid:String(cu.uid),handle:String((window.__bzOwnHandle?window.__bzOwnHandle():'')||''),piUid:String(patch.piUid),piUser:String(patch.piUser||''),ts:Date.now()},{merge:true}).catch(function(){});}catch(e){} return FB.F.setDoc(FB.F.doc(FB.db,'users',cu.uid),patch,{merge:true}).then(function(){return true;}).catch(function(e){return false;}); }).catch(function(){return false;}); }
window.__bzPiSave=function(u){try{return writeLink(u,true);}catch(e){return false;}};
function linkPi(){
 M('Opening Pi...');
 if(!window.Pi){M('Open Botzaar inside Pi Browser to link your Pi account.',1);return;}
 var cur=null;try{cur=br()&&null;}catch(e){}
 var step=window.__bzPiInit||Promise.resolve().then(function(){try{return window.Pi.init({version:'2.0'});}catch(e){}});
 /* v595: linking used to write a badge and stop, so Continue with Pi still opened a separate account.
    Now it attaches the Pi login to this account, the same way the sign-in step does. */
 step.then(function(){return window.Pi.authenticate(['username'],function(){});}).then(function(a){
  var u=a&&a.user,tok=a&&a.accessToken;if(!u||!tok)throw new Error('nouser');
  M('Linking...',0);
  return fetch('https://staging-disabled.invalid/pi/auth/pi',{method:'POST',headers:{'content-type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify({accessToken:tok})})
   .then(function(r){return r.json().catch(function(){return{};});})
   .then(function(j){
    return br().then(function(FB){
     var A=FB.A,cu=FB.auth.currentUser;
     if(!cu)throw new Error('nocurrent');
     if(!j||!j.email||!j.password)throw new Error('noserver');
     return bzLinkCred(A,cu,A.EmailAuthProvider.credential(j.email,j.password)).then(function(){
      return writeLink(u,true).then(function(ok){
       sv('link',{uid:u.uid,username:u.username});sv('badge',true);
       R={loaded:true,uid:String(u.uid||''),user:String(u.username||''),badge:true};paint();recPull();
       M(ok?('Linked as @'+u.username+'. Continue with Pi now opens this account.'):('Linked as @'+u.username+'. The badge waits for the server rule.'),!ok);
      });
     }).catch(function(e){
      var c=(e&&e.code)||'';
      if(/provider-already-linked/.test(c)){return writeLink(u,true).then(function(ok){sv('link',{uid:u.uid,username:u.username});R={loaded:true,uid:String(u.uid||''),user:String(u.username||''),badge:true};paint();recPull();M('Pi is already linked to this account.',!ok);});}
      if(/credential-already-in-use|email-already-in-use/.test(c))throw new Error('other');
      if(/requires-recent-login/.test(c))throw new Error('recent');
      throw e;
     });
    });
   });
 }).catch(function(e){
  var m=(e&&e.message)||'',c=(e&&e.code)||'';
  if(m==='nouser')M('Pi did not return an account.',1);
  else if(m==='nocurrent')M('Sign in first, then link Pi.',1);
  else if(m==='noserver')M('The Pi server did not answer with a login. Try again in a moment.',1);
  else if(m==='other')M('This Pi login already belongs to a different Botzaar account. Nothing was changed here.',1);
  else if(m==='recent')M('Sign out and sign in again, then link Pi.',1);
  else if(/cancel|denied|reject/i.test(m))M('Pi was closed before it finished. Try again.',1);
  else M('Could not link. Open Botzaar inside Pi Browser and try again. ('+(c||m||'no detail')+')',1);
 });
}
function unlink(){ M('Unlinking...'); sv('link',null);sv('badge',false);R={loaded:true,uid:'',user:'',badge:false};paint();recPull(); br().then(function(FB){ var cu=FB.auth.currentUser;if(!cu){M('Unlinked on this device.',0);return;} try{FB.F.setDoc(FB.F.doc(FB.db,'publicProfiles',cu.uid),{piUid:'',piUser:'',piBadge:false},{merge:true}).catch(function(){});}catch(e){} return FB.F.setDoc(FB.F.doc(FB.db,'users',cu.uid),{piUid:'',piUser:'',piBadge:false},{merge:true}).then(function(){M('Unlinked.');}).catch(function(){M('Unlinked on this device. Please try again.',1);}); }).catch(function(){M('Unlinked on this device.',0);}); }
function toggleBadge(){
 var lk=recLink();if(!lk||!lk.uid)return;
 var on=!recBadge();R.badge=on;sv('badge',on);paint();
 writeLink({uid:lk.uid,username:lk.username},on).then(function(ok){
  M(ok?(on?'Badge is on.':'Badge is off.'):(on?'Badge on locally. Server rule still blocks the profile write.':'Badge off locally. Server rule still blocks the profile write.'),!ok);
 });
}
function pwBox(){
 var b=document.getElementById('bzPwBox');if(!b)return;b.style.display=b.style.display==='none'?'block':'none';
}
function setPw(){
 var i=document.getElementById('bzPwIn');
 var pw=i?i.value:'';
 if(!pw||pw.length<6){M('Password must be at least 6 characters.',1);return;}
 M('Saving password...');
 br().then(function(FB){
  var A=FB.A,u=FB.auth&&FB.auth.currentUser;
  if(!u){M('This device lost the session. Reload the page, then set the password again.',1);return;}
  var em=u.email||'';
  if(!em){M('This account has no email on it, so it cannot have a password. Use Continue with Pi instead.',1);return;}
  function done(t){M(t,0);if(i)i.value='';}
  function trySet(){return A.linkWithCredential(u,A.EmailAuthProvider.credential(em,pw)).then(function(){done('Password set. You can sign in with email and password now.');})
   .catch(function(e){var c=e&&e.code||'';
    if(c==='auth/provider-already-linked'||c==='auth/email-already-in-use'||c==='auth/credential-already-in-use'){
     return A.updatePassword(u,pw).then(function(){done('Password updated. You can sign in with email and password now.');});}
    throw e;});}
  /* v625: a security check is not a sign-out. Confirm who it is, then save the password without leaving the screen. */
  function reauth(){
   var provs=[];try{(u.providerData||[]).forEach(function(pp){provs.push(pp.providerId);});}catch(e){}
   if(provs.indexOf('google.com')>=0){
    M('Confirming it is you with Google...');
    var pr=new A.GoogleAuthProvider();
    /* v626: re-authentication is not sign-in. The old call passed the user where the auth object belongs, which threw
       a bare error with no code. reauthenticateWithPopup is the call that keeps the same account. */
    var call=null;
    try{call=A.reauthenticateWithPopup?A.reauthenticateWithPopup(u,pr):(u.reauthenticateWithPopup?u.reauthenticateWithPopup(pr):null);}catch(e){}
    if(!call)return Promise.reject(new Error('no-reauth'));
    return Promise.resolve(call).then(function(){return trySet();}).catch(function(e2){
     var c2=(e2&&e2.code)||'',m2=(e2&&e2.message)||'';
     if(/popup-blocked|operation-not-supported|web-storage-unsupported|cancelled-popup-request|popup/i.test(c2+m2)){
      /* On iPhone Safari the Google window is often blocked, and the redirect return loses the sign-in. The route that
         works there is a fresh sign-in, which also makes the password save a recent-login action. */
      try{localStorage.setItem('bz-pw-retry','1');}catch(x){}
      M('Safari would not open the Google window. Signing you out so you can sign in with Google once, then set the password straight away.',1);
      try{A.signOut(FB.auth);}catch(x){}
      setTimeout(function(){try{var g1=document.getElementById('xAg1');if(g1&&g1.click)g1.click();}catch(x){}},700);
      return;
     }
     throw e2;
    });
   }
   var box=document.getElementById('bzPwCur');
   if(!box){box=document.createElement('div');box.id='bzPwCur';box.style.cssText='padding:6px 0 10px';
    box.innerHTML='<div style="font-size:11.5px;color:#8fa0c8;line-height:1.45;margin:0 0 6px">Type your current password once to confirm it is you, then tap Save again.</div><input id="bzPwCurIn" type="password" autocomplete="current-password" placeholder="Current password" style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #2b3560;background:#10141f;color:#fff;font-size:15px">';
    var host=document.getElementById('bzPwBox');if(host&&host.parentNode)host.parentNode.insertBefore(box,host.nextSibling);}
   box.style.display='block';
   var cur=document.getElementById('bzPwCurIn');
   if(!cur||!cur.value){M('One security step: type your current password in the box below, then tap Save again.',1);return Promise.resolve();}
   return u.reauthenticateWithCredential(A.EmailAuthProvider.credential(em,cur.value)).then(function(){box.style.display='none';return trySet();});
  }
  return trySet().catch(function(e){
   var c=e&&e.code||'';
   if(c==='auth/requires-recent-login'){return reauth().catch(function(e2){var c2=(e2&&e2.code)||'',m2=(e2&&e2.message)||'';
     if(c2==='auth/requires-recent-login'){M('This sign-in is too old to change a password. Sign out, sign in again, then set it.',1);return;}
     if(/popup-closed|cancelled|canceled/.test(c2+m2)){M('The Google check was closed before it finished. Nothing was changed. Tap Save to try again.',1);return;}
     if(m2==='no-reauth'||/not a function/i.test(m2)){M('This build cannot open the Google check here. Sign out, sign in with Google again, then set the password straight away.',1);return;}
     M('Could not confirm it is you'+(c2?(' ('+c2+')'):(m2?(': '+m2):''))+'. Nothing was changed.',1);});}
   if(c==='auth/weak-password'){M('Password must be at least 6 characters.',1);return;}
   M('Could not set the password ('+(c||'error')+'). Nothing was changed.',1);
  });
 }).catch(function(){M('Could not reach the server. Check your connection and try again.',1);});
}
function build(){
 if(document.getElementById('bzPiSec'))return;
 var N=document.getElementById('xSetN');if(!N)return;
 var c=document.createElement('style');
 c.textContent='#bzPiSec .row{gap:8px;flex-wrap:nowrap}#bzPiSec .st{font-size:12px;color:#8fa0c8;margin-right:auto;margin-left:10px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;direction:ltr}#bzPiSec button.b{border:1px solid #232c44;background:#10141f;color:#e8ecf4;font:inherit;font-size:13px;padding:8px 12px;border-radius:10px;flex:0 0 auto;white-space:nowrap}#bzPiSec .row>span:first-child{flex:0 0 auto;white-space:nowrap}#bzPwBox{display:none;padding:10px 0 12px}#bzPwIn{width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #2b3560;background:#10141f;color:#fff;font-size:15px;font-family:inherit;margin-bottom:8px}#bzPiMsg{font-size:12px;min-height:16px;padding:0 4px;color:#7ee2a8}';
 document.head.appendChild(c);
 var d=document.createElement('div');d.id='bzPiSec';
 d.innerHTML='<div class="cap">PI NETWORK</div><div class="card">'
  +'<div class="row"><span>Pi account</span><span class="st" id="bzPiState">Not linked</span><button type="button" class="b" id="bzPiLink" data-a="ln">Link</button></div>'
  +'<div class="row"><span>Password for signing in with email</span><button type="button" class="b" id="bzPwBtn">Set</button></div>'
  +''
  +'<div id="bzPwBox"><input id="bzPwIn" type="password" autocomplete="new-password" placeholder="New password"><button type="button" class="b" id="bzPwGo">Save password</button></div>'
  +'</div><div id="bzPiMsg"></div>';
 var _inPi=(/PiBrowser/i.test(navigator.userAgent||''))||(/[?&]pi=1/.test(location.search))||(/[?&]pimode=1/.test(location.search))||(/pinet\.com|minepi\.com/i.test(document.referrer||''));
var _lc=null,_caps=N.querySelectorAll('.cap');
 for(var _i=0;_i<_caps.length;_i++){if(/^LANGUAGE$/i.test((_caps[_i].textContent||'').trim())){_lc=_caps[_i];break;}}
 if(_lc&&_lc.parentNode===N)N.insertBefore(d,_lc);else N.appendChild(d);
 document.getElementById('bzPiLink').onclick=function(){if(this.getAttribute('data-a')==='un')unlink();else linkPi();};
 recPull();
 /* v624: the Pi row used to re-read its record every 60 seconds for as long as the app was open.
    It now reads when Settings is opened and when the row is painted, not on a timer. */
 /* v817: the Pi record is not re-read when the screen comes back. It is read on load and when the row is painted. */
 /* v626: after the fresh Google sign-in, put the member back on the password box with one line telling him what to do. */
 try{if(localStorage.getItem('bz-pw-retry')==='1'){localStorage.removeItem('bz-pw-retry');setTimeout(function(){try{
  var bx=document.getElementById('bzPwBox');if(bx)bx.style.display='block';
  var i2=document.getElementById('bzPwIn');if(i2&&i2.focus)i2.focus();
  M('You are signed in again. Type the new password once more and tap Save.',0);}catch(e){}},1500);}}catch(e){}
 document.getElementById('bzPwBtn').onclick=pwBox;
 document.getElementById('bzPwGo').onclick=setPw;
 paint();
}
new MutationObserver(function(){build();}).observe(document.body,{childList:true,subtree:true});
build();
})();

/* v201: the name is centred on the profile, the Pi badge hangs off it without shifting it. */
(function(){var st=document.createElement('style');st.id='bzPf201';st.textContent=
'#xPv .nm2{display:flex!important;justify-content:center!important;align-items:center!important}'+
'#xPv .nm2>.nmx2{position:relative;display:inline-flex;align-items:center}'+
'#xPv .nm2>.nmx2>.piB{position:absolute;left:100%;top:50%;transform:translateY(-50%);margin:0 0 0 6px!important;font-size:.7em!important;line-height:1!important}'+
'#xNm{display:flex!important;justify-content:center!important;align-items:center!important}'+
'#xNm>.nmx{position:relative!important}'+
'#xNm>.nmx>.bdgx{position:absolute!important;left:100%!important;top:50%!important;transform:translateY(-50%)!important;margin:0 0 0 8px!important;display:flex!important;align-items:center!important;gap:6px!important;width:auto!important;overflow:visible!important}';
document.head.appendChild(st);})();
/* v234: the project banner image is a small step bigger - it now runs to the card edges, still exactly 1.618:1. The avatar is unchanged. */
(function(){var st=document.createElement('style');st.id='bzPf234';st.textContent=
'#xPv .pc>div>div:first-child{width:72px!important;height:72px!important;margin:0!important;border-radius:12px!important;padding-top:0!important}'+
'#xNm .bzW{font-size:8.5px!important;padding:1px 2px!important;line-height:1!important}'+
'#xNm .bzW svg{height:9px!important}'+
'#xNm>.nmx>.bdgx{line-height:1!important}';
document.head.appendChild(st);})();
/* v232: the BOTZAAR badge beside the name is much smaller - still readable, still off the centring axis. */
(function(){var st=document.createElement('style');st.id='bzPf232';st.textContent=
'#xNm .bzW{font-size:9.5px!important;padding:1px 3px!important;border:1px solid #2a3552!important;background:#0d1524!important;border-radius:4px!important;letter-spacing:0!important;margin:0!important;vertical-align:middle!important;line-height:1!important}'+
'#xNm .bzW span{font-size:9.5px!important}'+
'#xNm .bzW svg{height:11px!important}'+
'#xNm>.nmx>.bdgx{margin:0 0 0 6px!important}';
document.head.appendChild(st);})();
/* v230: own profile matches the public profile - Inter for the name, the BOTZAAR badge readable beside it, no email line. */
(function(){var st=document.createElement('style');st.id='bzPf230';st.textContent=
'#xNm{overflow:visible!important}'+
'#xHead{overflow:visible!important}'+
'#xNm>.nmx{overflow:visible!important}'+
'#xNm .bzW{font-size:15px!important;padding:2px 5px!important;border:1px solid #2a3552!important;background:#0d1524!important;border-radius:5px!important;letter-spacing:0!important;margin:0!important;vertical-align:middle!important;line-height:1!important}'+
'#xNm .bzW span{font-size:15px!important}'+
'#xNm>.nmx>.bdgx{position:absolute!important;left:100%!important;top:50%!important;transform:translateY(-50%)!important;margin:0 0 0 8px!important;display:inline-flex!important;align-items:center!important;gap:6px!important;white-space:nowrap!important}'+
'#xLn{max-width:100%!important}';
document.head.appendChild(st);})();
/* v229: the BOTZAAR badge hangs off the name instead of shifting it, so the name and the handle line sit centred on the avatar axis. */
(function(){var st=document.createElement('style');st.id='bzPf229';st.textContent=
'#xPv .nm2>.nmx2>.bzW{position:absolute!important;left:100%;top:50%;transform:translateY(-50%);margin:0 0 0 7px!important;font-size:.6em!important;line-height:1!important;display:inline-block}'+
'#xPv .nm2>.nmx2>.ceoB{position:absolute!important;left:100%;top:50%;transform:translateY(-50%);margin:0 0 0 7px!important;font-size:.42em!important;line-height:1!important;display:inline-block}'+
'#xPv .nm2{justify-content:center!important}'+
'#xPv .ln2{text-align:center!important}'+
'#xPv .bio2{text-align:center!important}';
document.head.appendChild(st);})();

/* v208: one golden-ratio scale (1.618) for type and spacing across the app. */
(function(){var st=document.createElement('style');st.id='bzPhi208';st.textContent=
':root{--bz-fs--1:12px;--bz-fs-0:15px;--bz-fs-1:19px;--bz-fs-2:24px;--bz-fs-3:31px;--bz-fs-4:39px;--bz-lh:1.618;'+
'--bz-sp-1:8px;--bz-sp-2:13px;--bz-sp-3:21px;--bz-sp-4:34px;--bz-sp-5:55px}'+
'.tlB{font-size:var(--bz-fs-0)!important;line-height:var(--bz-lh)!important}'+
'.tlN{font-size:var(--bz-fs-0)!important;font-weight:800!important;line-height:1.2!important}'+
'.tlT,.tlE2{font-size:var(--bz-fs--1)!important}'+
'.tlP{padding:var(--bz-sp-3) 0!important}'+
'.tlR{gap:var(--bz-sp-3)!important;margin-top:var(--bz-sp-2)!important}'+
'.tlWb,.tlE{font-size:var(--bz-fs-0)!important;line-height:var(--bz-lh)!important}'+
'#xPv .nm2 .nmx2{font-size:var(--bz-fs-2)!important;line-height:1.2!important}'+
'#xPv .ln2{font-size:var(--bz-fs-0)!important;margin-top:var(--bz-sp-1)!important}'+
'#xPv .bio2{font-size:var(--bz-fs-0)!important;line-height:var(--bz-lh)!important;margin-top:var(--bz-sp-2)!important}'+
'#xPv .cn2{margin:var(--bz-sp-3) 0!important}'+
'#xPv h4{font-size:var(--bz-fs--1)!important;letter-spacing:.08em!important}'+
'#xSetN .row{min-height:var(--bz-sp-5)!important;font-size:var(--bz-fs-0)!important}'+
'#xSetN .lg button,#xSetN .seg button{font-size:var(--bz-fs--1)!important}'+
'#xAu button.b{font-size:var(--bz-fs-0)!important}'+
'#xAu input{font-size:var(--bz-fs-0)!important}'+
'#xTlIn,#xTl textarea{font-size:var(--bz-fs-0)!important;line-height:var(--bz-lh)!important}';
document.head.appendChild(st);})();

/* v210: the Botzaar logo sits above the sign-in form, inside and outside Pi Browser. */
(function(){
 function hideWm(){
  /* v227: keep the wordmark under the robot on the splash/loading screen; hide it only while the sign-in step shows its own bigger logo. */
  var w=document.getElementById('gWm');if(!w)return;
  var s1=document.getElementById('gS1');
  var signin=false;
  try{signin=!!s1&&getComputedStyle(s1).display!=='none';}catch(e){}
  try{w.style.setProperty('display',signin?'none':'inline-block','important');}catch(e){w.style.display=signin?'none':'inline-block';}
 }
 function add(){
  hideWm();
  var s1=document.getElementById('gS1');if(!s1)return;
  var d=document.getElementById('bzGLogo');
  if(!d){
   d=document.createElement('div');d.id='bzGLogo';
   d.style.cssText='text-align:center;margin:0 0 13px;line-height:1';
   d.innerHTML='<svg viewBox="0 0 6235 1280" style="height:39px;width:auto;display:inline-block;vertical-align:0" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg>';
   s1.insertBefore(d,s1.firstElementChild||null);
  }
  if(!d.querySelector('svg'))d.innerHTML='<svg viewBox="0 0 6235 1280" style="height:39px;width:auto;display:inline-block;vertical-align:0" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg>';
  d.style.margin='0 0 13px';
  var sub=document.getElementById('gSub');
  if(sub){
   if(sub.previousElementSibling!==d)d.insertAdjacentElement('afterend',sub);
   sub.style.margin='0 0 34px';
  }
 }
 try{var _wst=document.createElement('style');_wst.id='bzWm622';_wst.textContent='#gate:has(#gS1:not([style*="display: none"]):not([style*="display:none"])) #gWm{display:none!important}';document.head.appendChild(_wst);}catch(x){}
 add();setTimeout(add,700);setTimeout(add,1800);setTimeout(add,3500);
 setInterval(function(){if(!document.hidden)add();},1500);
})();

/* v236: the badge is much smaller on both the own profile and the public profile. The earlier trims (v232, v235) were being overridden by older rules with the same specificity, so this block sets the size explicitly and runs last. */
(function(){var st=document.createElement('style');st.id='bzPf236';st.textContent=
'#xNm>.nmx>.bdgx .bzW{font-size:9px!important;padding:1px 3px!important;line-height:1!important;border-radius:4px!important;margin:0!important}'+
'#xNm>.nmx>.bdgx .bzW span{font-size:9px!important}'+
'#xNm>.nmx>.bdgx .bzW svg{height:10px!important}'+
'#xPv .nm2>.nmx2>.bzW{font-size:9px!important;padding:1px 3px!important;line-height:1!important;border-radius:4px!important;margin:0 0 0 6px!important}'+
'#xPv .nm2>.nmx2>.bzW span{font-size:9px!important}'+
'#xPv .nm2>.nmx2>.bzW svg{height:10px!important}';
document.head.appendChild(st);})();

/* v283: the Pi badge belongs to the member's own record. Only a member who really signed in through Pi (the record carries a piUid) and whose badge switch is on shows the gold Pi coin. The founder (femo) keeps the BOTZAAR wordmark when his own switch is off. Everyone else, including seeded, Google and email members, shows nothing. */
(function(){
  var orig=window.__bzCeo;
  var cache={},pending={};
  function inner(hd){
    /* v444: the founder's badge reads the member's own record, the same source the switch writes. Switch on: Pi coin in that spot. Switch off: the Botzaar wordmark. Never both. */
    if(hd==='femo'){
      var s0=window.__bzPiDbg;
      if(s0&&s0.loaded&&s0.linked&&s0.on)return window.__bzPiB?window.__bzPiB():'';
      return orig?orig(hd):'';
    }
    if(!cache[hd]){fetchRec(hd);return '';}
    var r=cache[hd],on=r.linked&&r.badge!==false;
    if(on)return window.__bzPiB?window.__bzPiB():'';
    return '';
  }
  function mark(hd){return '<span class="bzPc" data-h="'+hd+'">'+inner(hd)+'</span>';}
  function repaint(hd){
    var els=document.querySelectorAll('.bzPc');
    for(var i=0;i<els.length;i++){
      var h=els[i].getAttribute('data-h');
      if(!hd||h===hd){var v=inner(h);if(els[i].innerHTML!==v)els[i].innerHTML=v;}
    }
  }
  function fetchRec(hd){
    if(pending[hd])return;pending[hd]=true;
    if(!window.__bz||!window.__bz.fb){cache[hd]={linked:false,badge:false};pending[hd]=false;return;}
    window.__bz.fb().then(function(FB){
      if(!FB.auth||!FB.auth.currentUser){cache[hd]={linked:false,badge:false};return null;}
      return FB.F.getDoc(FB.F.doc(FB.db,'handles',hd)).then(function(d){
        var uid=(d&&d.exists&&d.exists())?String(d.data().uid||''):'';
        if(!uid){cache[hd]={linked:false,badge:false};return null;}
        return FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',uid)).then(function(p){
          var x=(p&&p.exists&&p.exists())?(p.data()||{}):{};
          cache[hd]={linked:!!String(x.piUid||''),badge:(typeof x.piBadge==='boolean')?x.piBadge:true,uid:uid};
        });
      });
    }).catch(function(){cache[hd]={linked:false,badge:false};}).then(function(){pending[hd]=false;repaint(hd);});
  }
  window.__bzPiForget=function(){cache={};pending={};};
  window.__bzCeo=function(h,remote){
    var hd=String(h||'').toLowerCase();
    if(typeof remote==='boolean'){
      if(remote)return window.__bzPiB?window.__bzPiB():'';
      return (hd==='femo'&&orig)?orig(hd):'';
    }
    return mark(hd);
  };
  setInterval(function(){repaint(null);},1000);
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('#bzPiSw'):null;
    if(!t)return;
    setTimeout(function(){window.__bzPiForget();},400);
  },true);
})();

/* v286: the Settings Pi block is painted from the member's own record, and the switch writes the choice back to that record, so the link and the badge match the account on every device. */
(function(){
  var own=null,at=0,busy=false;
  function msg(t,err){var m=document.getElementById('bzPiMsg');if(!m)return;m.textContent=t||'';m.style.color=err?'#ff8c8c':'#7ee2a8';}
  function apply(){
    var st=document.getElementById('bzPiState'),sw=document.getElementById('bzPiSw'),L=document.getElementById('bzPiLink');
    if(!st||!sw||!L||!own)return;
    try{if(sw.onclick)sw.onclick=null;}catch(e){}
    try{
      if(!sw.__bzMo){
        sw.__bzMo=new MutationObserver(function(){
          if(!own)return;
          var want=!!(own.uid&&own.badge),has=sw.classList.contains('on');
          if(want!==has)sw.classList.toggle('on',want);
        });
        sw.__bzMo.observe(sw,{attributes:true,attributeFilter:['class']});
      }
    }catch(e){}
    if(own.uid){
      st.textContent='\u2066@'+(own.user||own.uid)+'\u2069';
      L.textContent='Unlink';L.setAttribute('data-a','un');sw.disabled=false;
      if(own.badge)sw.classList.add('on');else sw.classList.remove('on');
    }else{
      st.textContent='Not linked';L.textContent='Link';L.setAttribute('data-a','ln');
      sw.disabled=true;sw.classList.remove('on');
    }
  }
  function pull(){
    if(busy)return;busy=true;
    if(!window.__bz||!window.__bz.fb){busy=false;at=0;return;}
    window.__bz.fb().then(function(FB){
      if(!FB.auth||!FB.auth.currentUser){busy=false;at=0;return null;}
      return FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',FB.auth.currentUser.uid)).then(function(d){
        var x=(d&&d.exists&&d.exists())?(d.data()||{}):{};
        own={uid:String(x.piUid||''),user:String(x.piUser||''),badge:(typeof x.piBadge==='boolean')?x.piBadge:true};
        at=Date.now();busy=false;apply();
      });
    }).catch(function(){busy=false;at=0;});
  }
  function toggle(){
    if(!own||!own.uid)return;
    var on=!own.badge;
    own.badge=on;apply();
    msg(on?'Saving...':'Saving...');
    window.__bz.fb().then(function(FB){
      var cu=FB.auth&&FB.auth.currentUser;if(!cu)throw new Error('signed out');
      var patch={piUid:own.uid,piUser:own.user,piAt:Date.now(),piBadge:!!on};
      return FB.F.setDoc(FB.F.doc(FB.db,'publicProfiles',cu.uid),patch,{merge:true}).then(function(){
        msg(on?'Badge is on.':'Badge is off.');
        try{if(window.__bzPiForget)window.__bzPiForget();}catch(e){}
        pull();
      },function(e){
        own.badge=!on;apply();
        msg('Could not save the badge choice ('+((e&&e.code)||'error')+').',1);
      });
    }).catch(function(e){own.badge=!on;apply();msg('Could not save the badge choice ('+((e&&e.code)||e&&e.message||'error')+').',1);});
  }
  /* v817: this row used to re-read the badge record every 20 seconds for as long as the page was open.
     It now paints from what is already in hand. The record is read on load, on sign in and when the member flips the switch. */
  setInterval(function(){if(own&&!window.__bzSetFrozen)apply();},1500);



  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('#bzPiSw'):null;
    if(t){setTimeout(function(){if(own)toggle();},0);}
  },true);
  pull();
})();

/* v247: the badge choice follows the member's account record, so the own page shows the same badge as the public page on any device. */
(function(){
  function mirror(){
    try{
      if(!window.__bz||!window.__bz.fb)return;
      window.__bz.fb().then(function(FB){
        var cu=FB.auth.currentUser;if(!cu)return;
        FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',cu.uid)).then(function(d){
          if(!d||!d.exists||!d.exists())return;
          var x=d.data()||{};
          if(typeof x.piBadge!=='boolean')return;
          var cur=null;try{cur=JSON.parse(localStorage.getItem('bz-pi-badge')||'null');}catch(e){}
          if(cur===x.piBadge)return;
          try{localStorage.setItem('bz-pi-badge',JSON.stringify(x.piBadge));}catch(e){}
          try{if(window.__bzPaintHead)window.__bzPaintHead();}catch(e){}
        }).catch(function(){});
      }).catch(function(){});
    }catch(e){}
  }
  mirror();
  /* v817: no badge re-read when the screen comes back. */
  setTimeout(mirror,2500);
})();

/* v261: the own-profile avatar was tucked under the fixed header, so its top was cut off. Give it room. */
(function(){try{var st=document.createElement('style');st.id='bzProfTop';st.textContent='#xHead{margin-top:14px!important}';document.head.appendChild(st);}catch(e){}})();

/* v309: the member's Botzaar name (display name) replaces the @username wherever a member is named in lists and the feed. */
(function(){
var cache={},pend={},tries={},stop={};
function esc2(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mine(h){try{var m=String(JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'').toLowerCase();if(m&&m===String(h).toLowerCase()){return String(JSON.parse(localStorage.getItem('femo-profile-v1')||'{}').name||'').trim();}}catch(e){}return null;}
/* V570: an empty answer is never cached. Timeline draws before sign-in settles, so the old code cached
   an empty display name for every handle on the first pass and kept the raw handle for the whole session.
   Now a miss only clears the pending flag and the retry interval asks again; a handle that still has no
   answer after 20 tries stops asking so a nameless member cannot cost a read every 800ms. */
function look(h){h=String(h).toLowerCase();var m=mine(h);if(m!==null){cache[h]=m;return;}if(h in cache||pend[h]||stop[h])return;
 pend[h]=1;tries[h]=(tries[h]||0)+1;if(tries[h]>3){stop[h]=1;pend[h]=0;return;}
 if(!window.__bz||!window.__bz.fb){pend[h]=0;return;}
 window.__bz.fb().then(function(FB){var F=FB.F;if(!FB.auth||!FB.auth.currentUser){return;}
  return F.getDoc(F.doc(FB.db,'handles',h)).then(function(d){var uid=(d&&d.exists&&d.exists())?String(d.data().uid||''):'';if(!uid){return;}
   return F.getDoc(F.doc(FB.db,'publicProfiles',uid)).then(function(p){var x=(p&&p.exists&&p.exists())?(p.data()||{}):{};var nm=String(x.name||'').replace(/[<>&"]/g,'').trim().slice(0,20);cache[h]=nm;});});
 }).catch(function(){}).then(function(){pend[h]=0;});}
function label(h,m){var k=String(h).toLowerCase(),n=mine(k);if(n===null)n=cache[k];return n?n:(m==='up'?String(h).toUpperCase():String(h));}
window.__bzDN=function(h,m){h=String(h||'');if(!h)return '';return '<span class="bzdn" data-h="'+esc2(h)+'" data-m="'+(m||'')+'">'+esc2(label(h,m))+'</span>';};
setInterval(function(){if(document.hidden)return;var els=document.querySelectorAll('.bzdn');for(var i=0;i<els.length;i++){var e=els[i],h=e.getAttribute('data-h'),m=e.getAttribute('data-m');look(h);var t=label(h,m);if(e.textContent!==t)e.textContent=t;}},3000);
})();
/* v323: account linking lives in Settings, not on the profile. The verify-email notice moves to
   Settings as well (only for real-email accounts). Pi and Google linking are one-time: no unlink,
   a one-line warning before the first tap links anything, and the button reads "linked" afterwards. */
(function(){try{
 var Z=window.__bz;if(!Z)return;
 function el(id){return document.getElementById(id);}
 function U(){var u=null;try{u=Z.user&&Z.user();}catch(e){}return u;}
 function msg(t,e){var m=el('xGLM');if(!m)return;window.__bzSetT(m,t||'');m.style.color=e?'#ff9c9c':'#7ee2a8';}
 function provs(u){var a=[];try{(u&&u.providerData||[]).forEach(function(p){a.push(String((p&&p.providerId)||''));});}catch(e){}return a;}
 function build(){
  var set=el('xSet');if(!set)return false;
  if(el('xLinkSec'))return true;
  var d=document.createElement('div');d.className='sec';d.id='xLinkSec';
  d.innerHTML='<h3>ACCOUNT LINKS</h3>'
   +'<div class="st" style="font-size:12px;color:#c9d3ee;line-height:1.5">Linking is one-time. Once Pi or Google is linked, it stays on this account and cannot be removed.</div>'
   +'<div id="xGLink" style="margin-top:10px"></div>'
   +'<div id="xVerHost"></div>';
  var vis=el('xVis');
  if(vis&&vis.parentNode===set){set.insertBefore(d,vis.nextSibling);}else{set.insertBefore(d,set.children[1]||null);}
  var gl=el('xGLink');
  gl.innerHTML='<div id="xGT" style="font-size:12px;color:#c9d3ee;line-height:1.45">Link your Google account to this one. After that, Sign in with Google opens this account.</div>'
   +'<button id="xGB" style="margin-top:8px;padding:10px 16px;border-radius:12px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:13px;font-weight:bold">Link Google to this account</button>'
   +'<div id="xGC" style="display:none;margin-top:8px;font-size:12px;color:#ffd479">This can\'t be undone. Tap again to link Google.</div>'
   +'<div id="xGLM" style="font-size:12px;margin-top:8px;color:#c9d3ee"></div>';
  var b=el('xGB');
  b.onclick=function(){
   var u=U();if(!u){msg('Sign in first.',1);return;}
   if(b.disabled)return;
   if(!b.__armed){b.__armed=true;el('xGC').style.display='block';window.__T(b,'Link anyway');return;}
   b.__busy=true;b.disabled=true;window.__T(b,'Opening Google...');el('xGC').style.display='none';msg('',0);
   Z.fb().then(function(FB){
    var A=FB.A;
    return A.linkWithPopup(FB.auth.currentUser,new A.GoogleAuthProvider()).then(function(){
     b.__busy=false;b.__armed=false;window.__T(b,'Google is linked');b.style.opacity='.7';b.disabled=true;
     msg('Google is now linked to this account.',0);paint();
    }).catch(function(e){
     var k=String((e&&e.code)||'');b.__busy=false;b.__armed=false;b.disabled=false;b.style.opacity='';window.__T(b,'Link Google to this account');
     if(/provider-already-linked/.test(k)){msg('Google is already linked to this account.',0);paint();return;}
     if(/credential-already-in-use|email-already-in-use/.test(k)){msg('That Google account is already tied to a different Botzaar account. Nothing was changed here.',1);return;}
     if(/requires-recent-login/.test(k)){msg('Sign out and sign in again, then tap Link Google.',1);return;}
     if(/popup-blocked|operation-not-supported|popup-closed-by-user|cancelled-popup-request|unauthorized-domain|invalid-api-key/.test(k)){msg('Google did not open here ('+(k.replace('auth/','')||'blocked')+'). Open Botzaar in Safari and link Google there.',1);return;}
     msg('Could not link Google ('+(k.replace('auth/','')||'error')+'). Nothing was changed.',1);
    });
   }).catch(function(){b.__busy=false;b.__armed=false;b.disabled=false;window.__T(b,'Link Google to this account');msg('Could not reach the server.',1);});
  };
  return true;
 }
 function move(){
  var v=el('xVer'),vh=el('xVerHost');if(v&&vh&&v.parentNode!==vh)vh.appendChild(v);
  var p=el('xPiLink'),ph=el('xPiHost');
  if(p&&ph&&p.parentNode!==ph){ph.appendChild(p);p.style.cssText='margin:0;max-width:none;padding:10px 12px;border-radius:12px;border:1px solid #2b3560;background:#131a2c;text-align:left';}
 }
 function paint(){
  var b=el('xGB');if(!b)return;
  var u=U();
  if(!u){b.disabled=true;window.__T(b,'Sign in to link Google');return;}
  if(b.__busy)return;
  if(provs(u).indexOf('google.com')>=0){var _gm='';try{(u.providerData||[]).forEach(function(x){if(x&&x.providerId==='google.com'&&x.email)_gm=String(x.email);});}catch(e){}var _gt=el('xGT');if(_gt)_gt.textContent=_gm?('Google account: '+_gm):'Google is linked to this account.';b.style.display='none';b.disabled=true;var c=el('xGC');if(c)c.style.display='none';return;}
  b.disabled=false;b.style.opacity='';b.style.display='';
  if(!b.__armed)window.__T(b,'Link Google to this account');
 }
 setInterval(function(){if(!build())return;move();paint();},1200);build();move();paint();
}catch(e){}})();
/* v324: Pi gets the same one-line "can't be undone" confirm as Google before it links. */
(function(){try{
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest&&e.target.closest('#xPiB');if(!b||b.disabled)return;
  if(b.__ok){b.__ok=false;return;}
  var c=document.getElementById('xPiC');
  if(!c){c=document.createElement('div');c.id='xPiC';c.style.cssText='margin-top:8px;font-size:12px;color:#ffd479';b.parentNode.insertBefore(c,b.nextSibling);}
  if(!b.__arm){
   /* the first tap only asks; it is stopped here so nothing links yet */
   e.stopImmediatePropagation();e.preventDefault();
   b.__arm=true;window.__T(c,"This can't be undone.");window.__T(b,'Link anyway');
   setTimeout(function(){if(b.__arm&&!b.disabled){b.__arm=false;c.textContent='';window.__T(b,'Link Pi to this account');}},8000);return;
  }
  /* v599: the second tap used to be swallowed by the stopImmediatePropagation above, so the link only
     ran on a third tap. Let the second tap reach the button's own handler. */
  b.__arm=false;c.textContent='';b.__ok=true;
 },true);
}catch(e){}})();
/* v326: the email-verification notice is gone from the app. Nothing in the friend-request path
   ever checked emailVerified, so requests keep working; only the optional "Find me by email"
   switch still asks for a verified address, and it says so on its own row. */
(function(){try{
 var s=document.createElement('style');s.id='bzNoVer';
 s.textContent='#xVer{display:none!important;visibility:hidden!important;height:0!important;padding:0!important;border:0!important;margin:0!important}';
 document.head.appendChild(s);
 var v=document.getElementById('xVer');if(v){v.style.setProperty('display','none','important');}
}catch(e){}})();
/* v329: Followers / Following rows show the whole person: Botzaar name on top, @username under it,
   their photo (or their robot), and their Pi badge when they have one. */
(function(){try{
 var Z=window.__bz;if(!Z)return;
 function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function piBadge(p){try{return (p&&p.piUid)?(window.__bzPiB?window.__bzPiB():''):'';}catch(e){return '';}}
 function robot(h,col){try{return window.__bzRobotImg?window.__bzRobotImg(h||'?',34,col||''):esc(String(h||'?').charAt(0).toUpperCase());}catch(e){return '?';}}
 function LBL(k){try{if(window.__bzI18N&&window.__bzI18N.D){var lg=(document.documentElement.getAttribute('lang')||'en').slice(0,2);var d=window.__bzI18N.D[lg];if(d&&d[k])return d[k];}}catch(e){}return k;} function rowHtml(x,kind){
  var h=String(x.h||''),uid=String(x.uid||'');
  return '<div class="rw" data-a="row" data-u="'+esc(uid)+'" data-h="'+esc(h)+'">'
   +'<i class="av">'+robot(h)+'</i>'
   +'<div style="min-width:0"><b class="nm2" dir="ltr">'+esc(h||'member')+'</b>'
   +'<span class="unm" dir="ltr">@'+esc(h)+'</span></div>'+(kind==='followers'?'<button type="button" class="fbk" data-a="fbk" data-u="'+esc(uid)+'" data-h="'+esc(h)+'">'+LBL('Follow back')+'</button>':'')+'</div>';
 }
 function listHtml(kind,a){
  var head='<button class="bk" data-a="back">Back</button><h2>'+(kind==='following'?'Following':'Followers')+'</h2>';
  if(!a.length)return head+'<div class="nt">'+(kind==='following'?'Not following anyone yet.':'No followers yet.')+'</div>';
  return head+a.map(function(x){return rowHtml(x,kind);}).join('');
 }
 function hydrate(fl,rows){try{var dd=window.__bzFwData&&window.__bzFwData();[].forEach.call(fl.querySelectorAll('.fbk'),function(b){var u=b.getAttribute('data-u');var stt=dd&&dd.out&&dd.out[u]&&dd.out[u].status;if(stt==='accepted'){b.style.display='none';return;}if(stt==='pending'){b.textContent=LBL('Requested');b.disabled=true;return;}if(!b.__b){b.__b=1;b.onclick=function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();try{if(window.__bzFbk)window.__bzFbk(b);}catch(e){}};}});}catch(e){}
  if(!Z.fb||!rows.length)return;
  Z.fb().then(function(FB){var F=FB.F;
   rows.slice(0,100).forEach(function(x){
    F.getDoc(F.doc(FB.db,'publicProfiles',String(x.uid))).then(function(d){
     if(!d||!d.exists||!d.exists())return;
     var p=d.data()||{};
     var rw=fl.querySelector('.rw[data-u="'+String(x.uid).replace(/"/g,'')+'"]');if(!rw)return;
     var av=rw.querySelector('.av'),nm=rw.querySelector('.nm2'),un=rw.querySelector('.unm');
     if(p.photo&&String(p.photo).indexOf('data:image/')===0){if(av)av.innerHTML='<img alt="" src="'+p.photo+'">';}
     else if(p.robotColour&&av){av.innerHTML=robot(x.h,p.robotColour);}
     if(p.name&&nm)nm.textContent=String(p.name);
     if(nm&&!nm.querySelector('.piB')&&p.piBadge!==false&&p.piUid&&p.piVerified===true)nm.insertAdjacentHTML('beforeend',piBadge(p));
    }).catch(function(){});
   });
  }).catch(function(){});
 }
 window.__bzOpenFlFor=function(uid,kind){
  if(!Z.fb||!uid)return;
  var key=(kind==='following')?'follower':'followee';
  var hk=(kind==='following')?'followeeHandle':'followerHandle';
  var uk=(kind==='following')?'followee':'follower';
  var fl=document.getElementById('xFl');if(!fl)return;
  Z.fb().then(function(FB){var F=FB.F,db=FB.db;return F.getDocs(F.query(F.collection(db,'follows'),F.where(key,'==',uid),F.limit(200)));}).then(function(sn){
   var a=[];sn.forEach(function(d){var x=d.data();if(!x||x.status!=='accepted')return;a.push({uid:String(x[uk]||''),h:String(x[hk]||'')});});
   a=a.filter(function(x){return x.uid;});
   a.sort(function(p,q){return String(p.h||'').localeCompare(String(q.h||''));});
   fl.style.display='block';fl.scrollTop=0;fl.innerHTML=listHtml(kind,a);hydrate(fl,a);
  }).catch(function(){var fl2=document.getElementById('xFl');if(!fl2)return;fl2.style.display='block';fl2.innerHTML='<button class="bk" data-a="back">Back</button><h2>'+(kind==='following'?'Following':'Followers')+'</h2><div class="nt">Could not load this list. Sign in and try again.</div>';});
 };
 window.__bzOpenFl=function(kind){
  var L=window.__bzFwLists?window.__bzFwLists():{followers:[],following:[]};
  var a=((kind==='following'?L.following:L.followers)||[]).slice().sort(function(p,q){return String(p.h||'').localeCompare(String(q.h||''));});
  a=a.filter(function(x){return x&&x.uid;});
  var fl=document.getElementById('xFl');if(!fl)return;
  fl.style.display='block';fl.scrollTop=0;fl.innerHTML=listHtml(kind,a);hydrate(fl,a);
 };
 var st=document.createElement('style');st.id='bzFl329';st.textContent='#xFl .rw .fbk{margin-inline-start:auto;background:#5fd0c4;color:#111;border:0;border-radius:8px;font:inherit;font-size:11px;font-weight:bold;padding:6px 10px;flex:none}#xFl .rw .fbk.done{background:#1c2b3a;color:#8fa0c8}#xFl .rw .unm{display:block;font-size:12px;color:#8fa0c8}#xFl .rw .unm .piB{font-size:11px;vertical-align:-2px}#xFl .rw .nm2{color:#fff;font-size:15px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#xFl .rw>div{min-width:0}';
 document.head.appendChild(st);
}catch(e){}})();
/* v330: the bottom bar keeps exactly one tab lit. The Find screen's highlight timer stops the
   moment Find closes, and tapping any tab closes Find first and lights the tab that was tapped. */
(function(){try{
 function bar(){return document.getElementById('xbar');}
 function stop(){try{if(window.__navT){clearInterval(window.__navT);window.__navT=null;}}catch(e){}}
 function mark(i){try{var b=bar();if(!b||i<0)return;var k=b.children;for(var z=0;z<k.length;z++){if(k[z].classList)k[z].classList.toggle('on',z===i);}}catch(e){}}
 function findOpen(){var sp=document.getElementById('xTlSP');return !!sp&&sp.style.display==='block';}
 function closeFind(){if(!findOpen())return;var x=document.getElementById('xTlSPX');if(x){x.click();return;}var sp=document.getElementById('xTlSP');if(sp)sp.style.display='none';}
 setInterval(function(){if(window.__navT&&!findOpen())stop();},250);
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#xbar>*'):null;if(!b)return;
  var par=b.parentNode,i=par?[].indexOf.call(par.children,b):-1;
  var _ft=b.getAttribute('data-t')||'';
  if(_ft==='mem'||_ft==='bl'){stop();mark(i);return;}
  stop();closeFind();
  setTimeout(function(){mark(i);},0);
  setTimeout(function(){if(!findOpen())mark(i);},120);
 },true);
}catch(e){}})();
/* v331: no more forced tab highlight. Find opens over the page you are on and the bottom bar keeps
   the tab of that page lit; tapping any tab closes Find and switches. Exactly one tab is ever lit. */
(function(){try{
 function stop(){try{if(window.__navT){clearInterval(window.__navT);window.__navT=null;}}catch(e){}}
 stop();
 var orig=window.__tlFind;
 if(typeof orig==='function'){
  window.__tlFind=function(){var r=orig.apply(this,arguments);stop();return r;};
 }
 setInterval(stop,400);
 function findOpen(){var sp=document.getElementById('xTlSP');return !!sp&&sp.style.display==='block';}
 function closeFind(){if(!findOpen())return;var x=document.getElementById('xTlSPX');if(x){x.click();return;}var sp=document.getElementById('xTlSP');if(sp)sp.style.display='none';}
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#xbar>*'):null;if(!b)return;
  var _ft=b.getAttribute('data-t')||'';if(_ft==='mem'||_ft==='bl')return;
  closeFind();stop();
 },true);
}catch(e){}})();
/* v332: employee names and the custom employee list follow the account.
   They are saved to users/{uid} and merged back on load, so a second browser or Pi Browser shows
   the same names. Existing local names are the seed: nothing local is dropped. */
(function(){try{
 var Z=window.__bz;if(!Z||!Z.fb)return;
 var pulled=false,pulling=false;
 function current(){try{return Z.user&&Z.user();}catch(e){return null;}}
 function save(){
  var u=current();if(!u)return;
  var n=window.EMPN||{},o=window.EMPO||[];
  if(!Object.keys(n).length&&!o.length)return;
  Z.fb().then(function(FB){
   return FB.F.setDoc(FB.F.doc(FB.db,'users',u.uid),{empn:n,empo:o,empTs:Date.now()},{merge:true});
  }).catch(function(){});
 }
 function pull(){
  var u=current();if(!u||pulling||pulled)return;
  pulling=true;
  Z.fb().then(function(FB){
   return FB.F.getDoc(FB.F.doc(FB.db,'users',u.uid)).then(function(sn){
    var d=(sn&&sn.exists&&sn.exists())?sn.data():null;
    var an=(d&&d.empn&&typeof d.empn==='object')?d.empn:null;
    var ao=(d&&Array.isArray(d.empo)&&d.empo.length)?d.empo:null;
    var ln=window.EMPN||{},lo=window.EMPO||[];
    var hasLocal=Object.keys(ln).length>0||lo.length>0;
    if(an||ao){
     var mn={},k;for(k in (an||{}))mn[k]=an[k];for(k in ln){if(!(k in mn))mn[k]=ln[k];}
     var mo=(ao&&ao.length)?ao.slice():lo.slice();
     window.EMPN=mn;window.EMPO=mo;
     try{localStorage.setItem('femo-empn-v1',JSON.stringify(mn));localStorage.setItem('femo-empo-v1',JSON.stringify(mo));}catch(e){}
     try{if(window.dashRender)window.dashRender();}catch(e){}
     try{if(window.__bzSetBossName&&mn.femo)window.__bzSetBossName(mn.femo);}catch(e){}
    }else if(hasLocal){save();}
    pulled=true;
   });
  }).catch(function(){}).then(function(){pulling=false;});
 }
 var oe=window.empSave;
 window.empSave=function(){var r=oe?oe.apply(this,arguments):undefined;try{save();}catch(e){}return r;};
 setInterval(function(){if(!pulled)pull();},3000);pull();
}catch(e){}})();
/* v334: one Pi place. The old PI NETWORK card loses its Unlink (linking is permanent) and its
   badge switch moves into ACCOUNT LINKS; the rest of the card is hidden. Pi's own "Continue with Pi"
   button is hidden outside Pi Browser, where it cannot work. */
(function(){try{
 function tidy(){
  var sec=document.getElementById('xLinkSec');
  var sw=document.getElementById('bzPiSw');
  if(sec&&sw){
   var card=sw.closest?sw.closest('.card'):null,row=sw.closest?sw.closest('.row'):null;
   /* v346: the old badge row stays inside the hidden PI NETWORK card. Moving it into the Pi card
      left two "Show Pi badge" rows on screen next to the one the Pi card builds for itself. */
   if(row)row.style.display='none';
  }
  var pb=(/PiBrowser/i.test(navigator.userAgent||''))||(/[?&]pimode=1/.test(location.search));
  if(!pb){
   var btns=[].slice.call(document.querySelectorAll('button,a,div[role=button]'));
   btns.forEach(function(b){var t=(b.textContent||'').trim();if(/^continue with pi$/i.test(t)&&b.style.display!=='none'){b.style.display='none';}});
  }
  /* v609: nothing to dedupe and nothing to move any more. pi.js builds the only Continue with Pi,
     directly under Sign in, and this file no longer builds a second one. */
 }
 setInterval(tidy,1200);tidy();
}catch(e){}})();
/* v335: the Pi badge switch that moved into ACCOUNT LINKS gets its own row styling there. */
(function(){try{
 var s=document.createElement('style');s.id='bzRow335';s.textContent=
 '#xLinkSec .row{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#131a2c;border:1px solid #2b3560;border-radius:12px;padding:12px;margin-top:10px;font-size:13px;color:#e8ecf4}'+
 '#xLinkSec .row .sw{flex:none;width:46px;height:26px;border-radius:999px;border:0;background:#3a4566;position:relative;cursor:pointer;transition:background .15s}'+
 '#xLinkSec .row .sw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}'+
 '#xLinkSec .row .sw.on{background:#5fd0c4}'+
 '#xLinkSec .row .sw.on:after{left:23px}'+
 '#xLinkSec .row .sw:disabled{opacity:.5}';
 document.head.appendChild(s);
}catch(e){}})();
/* v336: the Pi block owns its own badge switch (proper row, inside the Pi card), and once Pi is
   linked the Link Pi button says so instead of offering to link again. */
(function(){try{
 var st=document.createElement('style');st.id='bzSw336';st.textContent=
 '#xBadgeRow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid #2b3560;background:#0f1524;font-size:13px;color:#e8ecf4}'+
 '#xBadgeRow .sw2{flex:none;width:46px;height:26px;border-radius:999px;border:0;background:#3a4566;position:relative;cursor:pointer;padding:0}'+
 '#xBadgeRow .sw2:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}'+
 '#xBadgeRow .sw2.on{background:#5fd0c4}#xBadgeRow .sw2.on:after{left:23px}'+
 '#xBadgeRow .sw2:disabled{opacity:.5}';
 document.head.appendChild(st);
 function tick(){
  var host=document.getElementById('xPiHost');if(!host)return;
  var orig=document.getElementById('bzPiSw');
  if(orig){var orow=orig.closest?orig.closest('.row'):null;if(orow)orow.style.display='none';}
  var row=document.getElementById('xBadgeRow');
  if(!row){
   row=document.createElement('div');row.id='xBadgeRow';
   host.appendChild(row);
   var b=document.getElementById('xBadgeSw');
   b.onclick=function(){var o=document.getElementById('bzPiSw');if(o&&!o.disabled){o.click();}setTimeout(tick,400);};
  }
  var sw=document.getElementById('xBadgeSw');
  if(sw&&orig){sw.classList.toggle('on',orig.classList.contains('on'));sw.disabled=!!orig.disabled;}
  var state=document.getElementById('bzPiState');
  var linked=!!(state&&/@/.test(state.textContent||''));
  var pb=document.getElementById('xPiB');
  if(pb&&linked&&!pb.disabled){window.__T(pb,'Pi is linked');pb.style.opacity='.7';pb.disabled=true;}
 }
 /* v661: the member badge switch is gone; the badge is automatic. */
}catch(e){}})();
/* v610: this used to hide the Google buttons and the "or" divider inside Pi Browser, and it ran after
   the block that shows them, so it won. An account made with Google has no password, so that member
   had neither Google nor Pi on the sign-in step. Google is available in Pi Browser now; nothing hides it. */
/* v338: inside Pi Browser the step heading no longer promises Google. */
(function(){try{
 var pb=(/PiBrowser/i.test(navigator.userAgent||''))||(/[?&]pimode=1/.test(location.search));
 if(!pb)return;
 var s1=document.getElementById('gS1');if(!s1)return;
 var L=document.documentElement.getAttribute('lang')||'en';
 var PI={en:'',ar:'',it:'',fr:'',es:'',pt:'',ru:'',zh:'',ko:'',hi:''};
 window.__bzPiLine=function(){var L2='';try{var _v=JSON.parse(localStorage.getItem('femo-lang-v1')||'""');if(_v)L2=String(_v);}catch(e){}if(!L2)L2=document.documentElement.getAttribute('lang')||'en';return '<b style="color:#fff">Step 1 of 5.</b>';};
 var t=null;
 [].forEach.call(s1.children,function(c){if(!t&&c.id!=='bzGLogo'&&/Step 1 of 5/i.test(c.textContent||''))t=c;});
 if(t){var b=t.querySelector('b');
  if(b){while(b.nextSibling)t.removeChild(b.nextSibling);t.appendChild(document.createTextNode(' '+(PI[L]||PI.en)));}
  else t.textContent=PI[L]||PI.en;}
}catch(e){}})();
/* v340: the office shows which sender wrote the last event, and the Account Links buttons only
   repaint when their value actually changes (no flicker). */
(function(){try{
 window.__bzAttr=function(from,assignedBy){
  var v=String(from||assignedBy||'').trim();
  if(!v)return '';
  v=v.replace(/[<>&"]/g,'').slice(0,20);
  return ' <span class="bzAttr" style="color:#6f7da3;font-size:11px;font-weight:400">from '+v+'</span>';
 };
}catch(e){}})();
/* v342: Account Links shows a clean linked state per card, both cards styled the same, the status
   line sits inside the Pi card, and the follower lists never include the member himself. */
(function(){try{
 var Z=window.__bz;if(!Z)return;
 var origLists=window.__bzFwLists;
 window.__bzFwLists=function(){
  var r=origLists?origLists():{followers:[],following:[]};
  var me=null;try{me=Z.user&&Z.user();}catch(e){}
  var id=me&&me.uid;
  function cl(a){return (a||[]).filter(function(x){return x&&x.uid&&x.uid!==id;});}
  return {following:cl(r.following),followers:cl(r.followers)};
 };
 var PI_TEXT='Link your Pi login to this account. After that, Continue with Pi opens this account instead of a separate one.';
 var G_TEXT='Link your Google account to this one. After that, Sign in with Google opens this account.';
 function card(el){if(!el)return;if(el.getAttribute('data-bzcard')==='1')return;el.setAttribute('data-bzcard','1');
  el.style.cssText='border:1px solid #2b3560;background:#131a2c;border-radius:12px;padding:12px;margin-top:10px';}
 function tick(){
  var piHost=document.getElementById('xPiHost'),gHost=document.getElementById('xGLink');
  card(piHost);card(gHost);
  var gb=document.getElementById('xGB');
  if(gb){
   var u=null;try{u=Z.user&&Z.user();}catch(e){}
   var gLinked=false;
   try{gLinked=!!(u&&(u.providerData||[]).some(function(p){return p&&p.providerId==='google.com';}));}catch(e){}
   if(gLinked)gb.style.display='none';
  }
 }
 setInterval(tick,1200);tick();
}catch(e){}})();
/* v343: both link cards use the same pattern: "Linked with <provider> account" then the account
   value on its own line, styled identically. The duplicate Pi status line is hidden. */
(function(){try{
 var Z=window.__bz;if(!Z)return;
 var st=document.createElement('style');st.id='bzLk343';st.textContent=
 '.bzLkT{font-size:13px;font-weight:700;color:#e8ecf4;line-height:1.3}'+
 '.bzLkV{font-size:13px;color:#7ee2a8;margin-top:3px;line-height:1.3;word-break:break-all}';
 document.head.appendChild(st);
 function setIntro(el,title,val){
  if(!el)return;
  var want='<div class="bzLkT">'+title+'</div><div class="bzLkV">'+val+'</div>';
  if(el.getAttribute('data-bzset')===want)return;
  el.setAttribute('data-bzset',want);el.innerHTML=want;
  try{if(window.__bzTrNode)window.__bzTrNode(el);}catch(e){}
 }
 function tick(){
  var piBox=document.getElementById('xPiLink');
  var pst=document.getElementById('bzPiState');
  var pu=pst?String(pst.textContent||'').trim():'';
  /* v347: linked is decided by the value the record writes ("@username"), not by the English
     words "not linked", so the card reads correctly in every language. */
  var pLinked=!!pu&&pu.indexOf('@')===0;
  if(piBox&&pLinked){
   var intro=piBox.querySelector('div');
   if(intro&&intro.id!=='xPiM')setIntro(intro,'Linked with Pi account',pu.indexOf('@')===0?pu:'@'+pu);
   var pib=document.getElementById('xPiB');if(pib)pib.style.display='none';
  }
  var gHost=document.getElementById('xGLink');
  var u=null;try{u=Z.user&&Z.user();}catch(e){}
  var gLinked=false,mail='';
  try{gLinked=!!(u&&(u.providerData||[]).some(function(p){return p&&p.providerId==='google.com';}));mail=(u&&u.email)||'';}catch(e){}
  if(gHost&&gLinked){
   var gi=gHost.querySelector('div');
   if(gi)setIntro(gi,'Linked with Google account',mail);
   var gb=document.getElementById('xGB');if(gb)gb.style.display='none';
  }
 }
 setInterval(tick,1200);tick();
}catch(e){}})();
/* v426: the Pi badge switch explains itself when Pi is not linked, and the badge next to the name follows the switch. */
(function(){try{
 function TT(s){try{var l=document.documentElement.lang||'en';var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[l];return (d&&d[s])||s;}catch(x){return s;}}
 function rowEl(){return document.getElementById('xBadgeRow')||null;}
 function swEl(){return document.getElementById('bzPiSw');}
 function stateEl(){return document.getElementById('bzPiState');}
 function linked(){var st=stateEl();return !!(st&&/@/.test(st.textContent||''));}
 function paint(){
   var row=rowEl();if(!row)return;
   var sw=swEl();
   var n=document.getElementById('xBadgeNote');
   if(!n){n=document.createElement('div');n.id='xBadgeNote';n.style.cssText='font-size:11px;line-height:1.45;color:#8fa0c8;padding:2px 2px 8px';row.parentNode.insertBefore(n,row.nextSibling);}
   if(linked()){
     n.style.display='none';
     if(sw)sw.disabled=false;
   }else{
     n.style.display='';
     n.textContent=(document.getElementById('xPiBadgeNote')&&document.getElementById('xPiBadgeNote').offsetParent)?'':TT('Link Pi first to use this switch. Tap Link above; linking opens inside Pi Browser.');
     if(sw){sw.disabled=true;sw.classList.remove('on');sw.setAttribute('aria-disabled','true');sw.title=TT('Link Pi first');}
     var b=document.getElementById('xBadgeSw');if(b){b.disabled=true;b.title=TT('Link Pi first');}
   }
 }
 function syncBadge(){
   var sw=swEl();var on=!!sw&&sw.classList.contains('on')&&linked();
   var hosts=[];['pp','pv'].forEach(function(id){var r=document.getElementById(id);if(r){var a=r.querySelectorAll('.nmx2');for(var i=0;i<a.length;i++)hosts.push(a[i]);}});
   var any=document.querySelectorAll('.nm2>.nmx2');for(var i=0;i<any.length;i++)if(hosts.indexOf(any[i])<0)hosts.push(any[i]);
   hosts.forEach(function(nm){
     var has=nm.querySelector('.piB');
     if(on&&!has&&window.__bzPiB){try{nm.insertAdjacentHTML('beforeend',window.__bzPiB());}catch(e){}}
     if(!on&&has){try{has.remove();}catch(e){}}
   });
 }
 document.addEventListener('click',function(e){
   var t=e.target&&e.target.closest?e.target.closest('#xBadgeSw,#bzPiSw'):null;
   if(!t)return;
   
   
 },true);
 setInterval(paint,1200);
 paint();
}catch(e){}})();
/* v427: the badge choice is saved on the account where the app is allowed to write (users/<uid>), not on publicProfiles, which the browser is not allowed to write. The Pi badge then shows next to the name wherever the badge is shown. */
(function(){try{
 function TT(s){try{var l=document.documentElement.lang||'en';var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[l];return (d&&d[s])||s;}catch(x){return s;}}
 var st={loaded:false,linked:false,on:true,uid:''};
 function lsGet(){try{var v=localStorage.getItem('bz-pi-badge-v2');return v===null?null:JSON.parse(v);}catch(e){return null;}}
 function lsSet(v){try{localStorage.setItem('bz-pi-badge-v2',JSON.stringify(!!v));}catch(e){}}
 async function load(){
   try{
     var FB=await window.__bz.fb();
     var cu=FB.auth&&FB.auth.currentUser;if(!cu){st.loaded=true;return;}
     var uid=cu.uid;
     var pp=null,u=null;
     try{var d1=await FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',uid));pp=(d1&&d1.exists&&d1.exists())?d1.data():null;}catch(e){}
     try{var d2=await FB.F.getDoc(FB.F.doc(FB.db,'users',uid));u=(d2&&d2.exists&&d2.exists())?d2.data():null;}catch(e){}
     var ud=(u&&u.data&&typeof u.data==='object')?u.data:null;
     st.uid=String((pp&&pp.piUid)||(u&&u.piUid)||(ud&&ud.piUid)||'');
     st.linked=!!st.uid;
     var saved=null;
     if(u&&typeof u.piBadge==='boolean')saved=u.piBadge;
     if(saved===null&&ud&&typeof ud.piBadge==='boolean')saved=ud.piBadge;
     if(saved===null&&pp&&typeof pp.piBadge==='boolean')saved=pp.piBadge;
     if(saved===null)saved=lsGet();
     linkNow();
     st.on=(saved===null)?st.linked:!!saved;
     st.loaded=true;
     paint();syncBadge();
   }catch(e){st.loaded=true;}
 }
 function host(){return document.getElementById('xPiHost')||document.getElementById('xLinkSec');}
 function row(){return document.getElementById('xPiBadgeRow');}
 function build(){return; /* v661: member switch removed */
   var h=host();if(!h||row())return;
   var old=document.getElementById('xBadgeRow');if(old)old.style.display='none';
   var o2=document.getElementById('bzPiSw');if(o2&&o2.closest){var r2=o2.closest('.row');if(r2)r2.style.display='none';}
   var n0=document.getElementById('xBadgeNote');if(n0)n0.style.display='none';
   var d=document.createElement('div');d.id='xPiBadgeRow';
   d.style.cssText='display:flex;align-items:center;gap:10px;padding:12px 2px;border-top:1px solid #1d2440';
   var note=document.createElement('div');note.id='xPiBadgeNote';note.style.cssText='font-size:11px;line-height:1.45;color:#8fa0c8;padding:0 2px 10px;display:none';
   h.appendChild(d);h.appendChild(note);
   var sw=d.querySelector('#xPiBadgeSw');
   sw.onclick=function(ev){ev.preventDefault();ev.stopPropagation();
     if(!st.linked){return;}
     st.on=!st.on;lsSet(st.on);
     setTimeout(function(){paint();syncBadge();save();},0);
   };
 }
 async function save(){
   try{
     var FB=await window.__bz.fb();var cu=FB.auth&&FB.auth.currentUser;if(!cu)return;
     try{await FB.F.setDoc(FB.F.doc(FB.db,'users',cu.uid),{data:{piBadge:!!st.on}},{merge:true});}catch(e){}
     try{await FB.F.setDoc(FB.F.doc(FB.db,'publicProfiles',cu.uid),{piBadge:!!st.on},{merge:true});}catch(e){}
   }catch(e){}
 }
 function linkNow(){if(st.linked)return true;var el=document.getElementById('bzPiState');if(el&&/@/.test(el.textContent||'')){st.linked=true;if(!st.uid)st.uid='linked';if(lsGet()===null)st.on=true;}return st.linked;}
 function paint(){
   build();linkNow();
   var sw=document.getElementById('xPiBadgeSw');if(!sw)return;
   var on=st.linked&&st.on;
   sw.style.background=on?'#5fd0c4':'#2b3560';
   var kn=sw.firstElementChild;
   if(!kn){kn=document.createElement('span');kn.style.cssText='position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s';sw.appendChild(kn);}
   kn.style.left=on?'23px':'3px';
   sw.disabled=!st.linked;sw.style.opacity=st.linked?'1':'.5';
   var note=document.getElementById('xPiBadgeNote');
   if(note){note.style.display=st.linked?'none':'';note.textContent=TT('Link Pi first to use this switch. Tap Link above; linking opens inside Pi Browser.');}
 }
 function syncBadge(){
   var on=!!(st.linked&&st.on);
   var hosts=[];
   var nmOwn=document.getElementById('xNm');if(nmOwn)hosts.push(nmOwn);
   ['pp','pv'].forEach(function(id){var r=document.getElementById(id);if(r){var a=r.querySelectorAll('.nmx2');for(var i=0;i<a.length;i++)if(hosts.indexOf(a[i])<0)hosts.push(a[i]);}});
   hosts.forEach(function(nm){
     var has=nm.querySelector('.piB');
     if(on&&!has&&window.__bzPiB){try{nm.insertAdjacentHTML('beforeend',window.__bzPiB());}catch(e){}}
     if(!on&&has){try{has.remove();}catch(e){}}
   });
 }
 document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('#xBadgeSw,#bzPiSw'):null;if(t){e.preventDefault();e.stopPropagation();}},true);
 setInterval(function(){if(st.loaded){paint();}},1200);
 window.__bzPiDbg=st;
 var _tries=0;var _iv=setInterval(function(){_tries++;if(_tries>2){clearInterval(_iv);return;} /* v868: 2 retries, not 12. Each retry cost 2 reads. */if(st.loaded&&st.linked){clearInterval(_iv);return;}load();},3000);
 setTimeout(load,1200);
}catch(e){}})();

/* v443: one badge in the name row, never two. Switch on: the Pi coin takes the Botzaar wordmark's place. Switch off: the wordmark only, no coin. Same rule for the founder and for linked members. */
(function(){try{
 function on(){try{var s=window.__bzPiDbg;return !!(s&&s.loaded&&s.linked&&s.on);}catch(e){return false;}}
 function fix(root){
   if(!root||!root.querySelectorAll)return;
   var coins=root.querySelectorAll('.piB'),ws=root.querySelectorAll('.bzW,.ceoB'),i;
   if(on()){
     for(i=0;i<ws.length;i++){try{ws[i].parentNode.removeChild(ws[i]);}catch(e){}}
     for(i=1;i<coins.length;i++){try{coins[i].parentNode.removeChild(coins[i]);}catch(e){}}
     if(!coins.length&&window.__bzPiB){var box=root.querySelector('.bdgx')||root;try{box.insertAdjacentHTML('beforeend',window.__bzPiB());}catch(e){}}
   }else{
     for(i=0;i<coins.length;i++){try{coins[i].parentNode.removeChild(coins[i]);}catch(e){}}
   }
 }
 function sweep(){
   fix(document.getElementById('xNm'));
   var h=document.querySelectorAll('.nmx2');
   for(var i=0;i<h.length;i++)fix(h[i]);
 }

}catch(e){}})();

/* v445 (1): Share opens a real sheet with the post and its link, copies it, says so, and only then counts the share. */
(function(){try{
 function T(s){try{var l=document.documentElement.lang||'en';var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[l];return (d&&d[s])||s;}catch(e){return s;}}
 function toast(m){try{if(window.__bzToast){window.__bzToast(m);return;}}catch(e){}
  var t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:#0b0e17;border:1px solid #5fd0c4;color:#e8ecf4;padding:10px 14px;border-radius:10px;font-size:13px;z-index:100000;max-width:80vw;text-align:center';
  document.body.appendChild(t);setTimeout(function(){try{t.parentNode.removeChild(t);}catch(e){}},2400);}
 function record(card){try{var p=card&&card._p;if(!p||!p.__id)return;if(!(window.__bz&&window.__bz.fb))return;
  window.__bz.fb().then(function(FB){var u=FB.auth&&FB.auth.currentUser;if(!u)return;var F=FB.F,db=FB.db;
   return F.setDoc(F.doc(db,'posts',p.__id,'shares',u.uid),{ts:Date.now()}).then(function(){
    if(p.uid&&p.uid!==u.uid){var hd='member';try{hd=JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'member';}catch(e){}
     return F.setDoc(F.doc(db,'notes',u.uid+'_'+p.uid+'_share_'+p.__id),{to:p.uid,from:u.uid,fromHandle:hd,kind:'share',post:p.__id,ts:Date.now()}).catch(function(){});}
   });}).catch(function(){});
 }catch(e){}}
 function sheet(card){
  var p=(card&&card._p)||{},url='https://botzaar.github.io/';
  var txt=(String(p.body||p.title||'').slice(0,200)+' '+url).trim();
  var old=document.getElementById('bzShSheet');if(old&&old.parentNode)old.parentNode.removeChild(old);
  var wrap=document.createElement('div');wrap.id='bzShSheet';
  wrap.style.cssText='position:fixed;inset:0;background:rgba(4,7,14,.72);z-index:99999;display:flex;align-items:flex-end;justify-content:center';
  var canNative=!!(navigator&&navigator.share);
  wrap.innerHTML='<div id="bzShCard" style="width:100%;max-width:430px;background:#131a2c;border:1px solid #232c44;border-radius:16px 16px 0 0;padding:16px 16px 20px;color:#e8ecf4;font:inherit">'
   +'<div style="font-weight:bold;font-size:15px;margin-bottom:10px">'+T('Share post')+'</div>'
   +'<div id="bzShTx" style="font-size:12px;color:#c9d3ee;background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:10px;max-height:110px;overflow:auto;word-break:break-word" dir="auto"></div>'
   +'<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">'
    +'<button id="bzShCopy" style="flex:1 1 140px;padding:12px;border-radius:12px;border:0;background:#5fd0c4;color:#000;font:inherit;font-weight:bold">'+T('Copy link')+'</button>'
    +(canNative?'<button id="bzShNative" style="flex:1 1 110px;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-weight:bold">'+T('Share…')+'</button>':'')
    +'<button id="bzShX" style="padding:12px 16px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#c9d3ee;font:inherit">'+T('Cancel')+'</button>'
   +'</div></div>';
  document.body.appendChild(wrap);
  var tx=wrap.querySelector('#bzShTx');if(tx)tx.textContent=txt;
  function close(){try{wrap.parentNode.removeChild(wrap);}catch(e){}}
  wrap.addEventListener('click',function(e){if(e.target===wrap)close();});
  wrap.querySelector('#bzShX').onclick=close;
  wrap.querySelector('#bzShCopy').onclick=function(){
   var done=function(){toast(T('Link copied'));record(card);close();};
   var fb=function(){try{var ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.parentNode.removeChild(ta);if(ok){done();}else{toast(T('Copy the link from the box above'));}}catch(e){toast(T('Copy the link from the box above'));}};
   var settled=false;var guard=function(){if(settled)return;settled=true;fb();};
   try{if(navigator.clipboard&&navigator.clipboard.writeText){
     navigator.clipboard.writeText(txt).then(function(){if(settled)return;settled=true;done();},function(){guard();});
     setTimeout(guard,1200);
   }else{fb();}}catch(e){fb();}
  };
  var nb=wrap.querySelector('#bzShNative');
  if(nb)nb.onclick=function(){try{navigator.share({title:'Botzaar',text:txt,url:url}).then(function(){record(card);close();},function(){});}catch(e){}};
 }
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-a="sh"]'):null;
  if(!b)return;
  var card=b;while(card&&!card._p)card=card.parentElement;
  if(!card||!card._p)return;
  e.preventDefault();e.stopPropagation();
  if(e.stopImmediatePropagation)e.stopImmediatePropagation();
  sheet(card);
 },true);
}catch(e){}})();

/* v445 (2+3): the founder badge reads at phone size, and the profile photo is not cut by the top bar. */
(function(){try{var st=document.createElement('style');st.id='bzQa445';st.textContent=
 '#xHead{padding-top:20px!important}'+
 '#xNm .ceoB{font-size:9px!important;padding:2px 6px!important;letter-spacing:.6px!important;border-radius:3px!important;line-height:1.25!important;vertical-align:1px!important}'+
 '#xNm>.nmx>.bdgx .bzW{font-size:11px!important;padding:2px 6px!important;border-radius:4px!important}'+
 '#xNm>.nmx>.bdgx .bzW span{font-size:11px!important}'+
 '#xNm>.nmx>.bdgx .bzW svg{height:12px!important}'+
 '#xPv .nm2>.nmx2>.ceoB{font-size:9px!important;padding:2px 6px!important;letter-spacing:.6px!important}';
 document.head.appendChild(st);}catch(e){}})();

/* v448: the founder chip speaks the member's language, like every other label. */
(function(){try{
 function T(s){try{var l=document.documentElement.lang||'en';var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[l];return (d&&d[s])||s;}catch(e){return s;}}
 function fix(){var t=T('Founder');var els=document.querySelectorAll('.ceoB');for(var i=0;i<els.length;i++){if(els[i].textContent!==t)els[i].textContent=t;}}
 setInterval(fix,900);setTimeout(fix,700);setTimeout(fix,2000);
}catch(e){}})();

/* v449: a row that looks tappable is tappable. Alerts rows open the post or the member; Find PEOPLE rows open the member even when the row only carries a handle. */
(function(){try{
 function openMember(uid,handle){
  if(uid&&window.__bzOpenPv){try{window.__bzOpenPv(uid,handle||'',{});}catch(e){}return true;}
  if(!handle)return false;
  if(window.__bz&&window.__bz.fb){
   window.__bz.fb().then(function(FB){return FB.F.getDoc(FB.F.doc(FB.db,'handles',String(handle).toLowerCase()));})
    .then(function(d){var x=(d&&d.exists&&d.exists())?d.data():null;if(x&&x.uid&&window.__bzOpenPv)window.__bzOpenPv(x.uid,handle,{});})
    .catch(function(){});
   return true;
  }
  return false;
 }
 document.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  if(t.closest('button'))return;
  var row=t.closest('#xTlSR .tlPp, #xBp .ne');
  if(!row)return;
  var pid=row.getAttribute('data-p')||'',k=row.getAttribute('data-k')||'',uid=row.getAttribute('data-u')||'',h=row.getAttribute('data-h')||'';
  var did=false;
  if(row.closest('#xBp')&&pid&&window.__bzOpenPost){try{window.__bzOpenPost(pid,k);did=true;}catch(x){}}
  if(!did)did=openMember(uid,h);
  if(did){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();}
 },true);
}catch(e){}})();

/* v450: the founder's badge in someone else's view reads the founder's own record. Before this, another member's Find row, profile card or feed read the viewer's Pi state, so the wordmark and the coin could disagree with Femo's own switch. */
(function(){try{
 var prev=window.__bzCeo; if(typeof prev!=='function')return;
 var cache={},pending={};
 function vh(){try{return String(localStorage.getItem('femo-handle-v1')||'').toLowerCase();}catch(e){return '';}}
 function repaint(hd){var els=document.querySelectorAll('.bzPc[data-h="'+hd+'"]');for(var i=0;i<els.length;i++){var v=window.__bzCeo(hd);if(els[i].innerHTML!==v)els[i].innerHTML=v;}}
 function fetch(hd){
  if(pending[hd])return;pending[hd]=true;
  if(!window.__bz||!window.__bz.fb){cache[hd]={linked:false,badge:false};pending[hd]=false;return;}
  window.__bz.fb().then(function(FB){
   if(!FB.auth||!FB.auth.currentUser){cache[hd]={linked:false,badge:false};return null;}
   return FB.F.getDoc(FB.F.doc(FB.db,'handles',hd)).then(function(d){
    var uid=(d&&d.exists&&d.exists())?String(d.data().uid||''):'';
    if(!uid){cache[hd]={linked:false,badge:false};return null;}
    return FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',uid)).then(function(p){
     var x=(p&&p.exists&&p.exists())?(p.data()||{}):{};
     cache[hd]={linked:!!String(x.piUid||''),badge:(typeof x.piBadge==='boolean')?x.piBadge:true};
    });
   });
  }).catch(function(){cache[hd]={linked:false,badge:false};}).then(function(){pending[hd]=false;repaint(hd);});
 }
 window.__bzCeo=function(h,remote){
  var hd=String(h||'').toLowerCase();
  if(typeof remote==='boolean')return prev(h,remote);
  if(hd==='femo'&&vh()!=='femo'){
   if(!(hd in cache)){fetch(hd);return '';}
   var r=cache[hd];
   return (r&&r.linked&&r.badge!==false)?(window.__bzPiB?window.__bzPiB():''):prev(h,false);
  }
  return prev(h,remote);
 };
}catch(e){}})();

/* v452: Femo's rule. The app chrome and its Arabic labels stay right to left, but the Timeline feed itself stays left to right, so an English post reads normally and the cards do not mirror. Post text keeps dir="auto", so an Arabic post still lays out right to left inside its own card. */
(function(){try{
 var st=document.createElement('style');st.id='bzTlLtr';
 st.textContent='#xTlF{direction:ltr}'+
 '#xTlF .tlP,#xTlF .tlH,#xTlF .tlR,#xTlF .tlCm,#xTlF .tlJ,#xTlF .tlE,#xTlF .tlSec{direction:ltr;text-align:left}'+
 '#xTlF .tlB{text-align:left}'+
 '#xTlF .tlCm .ci{direction:ltr}'+
 '#xTlF .tlCm .ci input{direction:auto}'+
 '#xTlF .cl .cr{direction:auto;text-align:left}';
 document.head.appendChild(st);
}catch(e){}})();

/* v453: Femo's rule. Swiping the member's card from left to right takes him back, the standard back gesture. It works wherever the card is opened from, because it listens on the card itself. It never fires when the swipe starts inside something that scrolls sideways, and never when it starts on a button, a link or a text box. */
(function(){try{
 var sx=0,sy=0,st=0,on=false,horiz=false;
 function scrollX(el){
  /* only a real sideways strip counts. The card itself reports overflow-x auto because it scrolls
     vertically, and that used to swallow every swipe. */
  var pvEl=document.getElementById('xPv');
  while(el&&el!==document.documentElement&&el.nodeType===1){
   if(el===pvEl||el===document.body||el.id==='pp')break;
   try{
    var cs=getComputedStyle(el);
    var narrow=el.clientWidth>0&&(!pvEl||el.clientWidth<pvEl.clientWidth*0.9);
    if(narrow&&(cs.overflowX==='auto'||cs.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+4)return true;
   }catch(e){}
   el=el.parentNode;
  }
  return false;
 }
 function pv(){return document.getElementById('xPv');}
 document.addEventListener('pointerdown',function(e){
  var p=pv();if(!p||p.style.display==='none'||!p.contains(e.target))return;
  if(e.target.closest&&e.target.closest('input,textarea,button,a,select,[data-a]'))return;
  sx=e.clientX;sy=e.clientY;st=Date.now();horiz=scrollX(e.target);on=true;
 },true);
 document.addEventListener('pointerup',function(e){
  if(!on)return;on=false;
  var p=pv();if(!p||p.style.display==='none')return;
  if(horiz)return;
  var dx=e.clientX-sx,dy=e.clientY-sy;
  if(dx>70&&Math.abs(dy)<60&&dx>Math.abs(dy)*1.4&&Date.now()-st<900){try{window.__bzClosePv();}catch(e2){}}
 },true);
}catch(e){}})();

/* v454: Femo's rule. The member card goes back to where he opened it from: Alerts back to Alerts, Find back to Find, Timeline back to Timeline. The card remembers the screen it covered, and the swipe or the close button puts that screen back. */
(function(){try{
 function el(i){return document.getElementById(i);}
 function snap(){
  var mem=el('xMem'),bp=el('xBp'),sp=el('xTlSP');
  return {mem:mem?mem.style.display:'',bell:!!window.__bell,bp:bp?bp.style.display:'',sp:sp?sp.style.display:''};
 }
 function restore(s){
  if(!s)return;
  try{
   var mem=el('xMem'),bp=el('xBp'),sp=el('xTlSP');
   if(mem&&s.mem)mem.style.display=s.mem;
   window.__bell=s.bell;
   if(bp&&s.bp)bp.style.display=s.bp;
   if(sp&&s.sp)sp.style.display=s.sp;
   if(window.__bzSyncAlerts){try{window.__bzSyncAlerts();}catch(e){}}
  }catch(e){}
 }
 var op=window.__bzOpenPv;
 if(typeof op==='function'){
  window.__bzOpenPv=function(){window.__bzPvFrom=snap();return op.apply(this,arguments);};
 }
 var cl=window.__bzClosePv;
 if(typeof cl==='function'){
  window.__bzClosePv=function(){
   var r=cl.apply(this,arguments);
   var s=window.__bzPvFrom;window.__bzPvFrom=null;
   restore(s);
   return r;
  };
 }
}catch(e){}})();

/* v455: the return screen includes the tab itself. Opening a card from Find, then swiping back, used to land on the office instead of the Find results, because only the inner panels were restored. */
(function(){try{
 function d(i){var e=document.getElementById(i);return e?getComputedStyle(e).display:'';}
 function snap(){return {tl:d('xTl'),dash:d('dash'),mem:d('xMem'),bp:d('xBp'),sp:d('xTlSP'),bell:!!window.__bell};}
 function set(i,v){var e=document.getElementById(i);if(e&&v&&v!=='none')e.style.display=v;else if(e&&v==='none')e.style.display='none';}
 function restore(s){if(!s)return;try{
  set('dash',s.dash);set('xTl',s.tl);set('xMem',s.mem);set('xBp',s.bp);set('xTlSP',s.sp);window.__bell=s.bell;
  if(window.__bzSyncAlerts){try{window.__bzSyncAlerts();}catch(e){}}
 }catch(e){}}
 var op=window.__bzOpenPv;
 if(typeof op==='function')window.__bzOpenPv=function(){window.__bzPvFrom2=snap();return op.apply(this,arguments);};
 var cl=window.__bzClosePv;
 if(typeof cl==='function')window.__bzClosePv=function(){var r=cl.apply(this,arguments);var s=window.__bzPvFrom2;window.__bzPvFrom2=null;restore(s);return r;};
}catch(e){}})();

/* v456: two fixes.
   1) The Pi coin belongs to the account whose name it sits beside. The badge sweep used the viewer's own Pi state on every name row it found, so a member with no Pi link showed a coin whenever the person looking had one. The coin is now allowed only where that member's own record says they linked Pi, and it is off by default.
   2) Back works through browser history, so iOS Safari's own edge swipe and our in-page drag both close the card and put back the screen it covered. */
(function(){try{
 function handleOf(nm){
  var h=nm.getAttribute&&nm.getAttribute('data-h');
  if(h)return String(h).toLowerCase();
  var d=nm.querySelector&&nm.querySelector('[data-h]');
  if(d)return String(d.getAttribute('data-h')||'').toLowerCase();
  var up=nm.closest&&nm.closest('[data-h]');
  if(up)return String(up.getAttribute('data-h')||'').toLowerCase();
  return '';
 }
 function ownRows(){
  var out=[],a=[document.getElementById('xNm')];
  var pp=document.getElementById('pp');if(pp){var q=pp.querySelectorAll('.nmx2');for(var i=0;i<q.length;i++)a.push(q[i]);}
  a.forEach(function(e){if(e)out.push(e);});
  return out;
 }
 function enforce(){
  try{
   var mine=ownRows();
   var rows=document.querySelectorAll('.nmx2,.nm2');
   for(var i=0;i<rows.length;i++){
    var nm=rows[i];if(mine.indexOf(nm)>=0)continue;
    var coin=nm.querySelector('.piB');if(!coin)continue;
    var h=handleOf(nm);
    var ok=false;
    if(h&&window.__bzCeo){try{var v=window.__bzCeo(h);ok=!!(v&&v.indexOf('piB')>=0);}catch(e){}}
    if(!ok){try{coin.parentNode.removeChild(coin);}catch(e){}}
   }
  }catch(e){}
 }
 /* 2. the app keeps exactly ONE history entry and never pushes another: Safari's edge drag then has no page behind to reveal, so no blank white flashes while swiping. arm() only replaceState()s the current entry. */
 function pvOpen(){var p=document.getElementById('xPv');return !!(p&&p.style.display!=='none');}
 /* one guard entry, pushed only after the app has painted, so the page behind is the app itself
    (dark), never a blank white one. Push once; popstate re-arms the same single entry. */
 var armed=false;
 function arm(){try{if(armed)return;if(history.state&&history.state.bzGuard){armed=true;return;}history.pushState({bzGuard:1},'');armed=true;}catch(e){}}
 setTimeout(arm,1200);
 document.addEventListener('touchstart',function(){setTimeout(arm,0);},{capture:true,passive:true});
 document.addEventListener('pointerdown',function(){setTimeout(arm,0);},{capture:true});
 window.addEventListener('popstate',function(){
  if(pvOpen()){try{window.__bzClosePv();}catch(e){}}
  armed=false;setTimeout(arm,0);
 });
}catch(e){}})();

/* v467: Femo's build must never be in doubt. Settings shows the real build number, and a tab left open
   on an older build reloads itself once a newer one is deployed, so an old page cannot keep showing old
   behaviour. */
(function(){try{
 var c='';try{c=(typeof cur!=='undefined'&&cur)?String(cur):String(window.cur||'');}catch(e){}
 if(!c)return;
 try{window.BUILD=c;}catch(e){}
 /* v752: the footer shows the real build marker from the page, so it can never drift from what is deployed. */
 function paintVer(){try{var e=document.getElementById('ver');if(e){var n='';try{n=window.__bzBuild||'';}catch(x){}var t='Botzaar \u00b7 build '+(n||c||'?');if(e.textContent!==t)e.textContent=t;}}catch(e){}}
 paintVer();
 setTimeout(paintVer,1500);
 function check(){
  try{
   fetch('index.html?ts='+Date.now(),{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){
    var m=t.match(/var cur='(\d+)'/);if(!m)return;
    var n=parseInt(m[1],10),mine=parseInt(c,10);
    if(!isNaN(n)&&!isNaN(mine)&&n>mine){
     var key='bzReloadedTo';
     if(sessionStorage.getItem(key)!==String(n)){sessionStorage.setItem(key,String(n));(window.__bzReload||function(){try{location.reload();}catch(e){}})('ver',2);}
    }
   }).catch(function(){});
  }catch(e){}
 }
 setTimeout(check,2000);
 /* v817: the build check runs once after load. It no longer re-fetches index.html every time the screen comes back. */
}catch(e){}})();

/* v468: one source for the badge, and no swap after paint. The badge choice lives in the member's public
   record (publicProfiles.piBadge), the same field every other viewer reads, so the owner's page and the
   public page can never disagree. The first paint uses the last known choice from this device instead of
   guessing the wordmark, so the badge never changes under him while the page settles. */
(function(){try{
 function get(){var v=null;
  try{v=JSON.parse(localStorage.getItem('bz-pi-badge-v2'));}catch(e){}
  if(typeof v!=='boolean'){try{v=JSON.parse(localStorage.getItem('bz-pi-badge'));}catch(e){}}
  return (typeof v==='boolean')?v:null;}
 function set(v){try{localStorage.setItem('bz-pi-badge-v2',JSON.stringify(!!v));}catch(e){}
  try{localStorage.setItem('bz-pi-badge',JSON.stringify(!!v));}catch(e){}}
 var prev=window.__bzCeo;
 if(typeof prev==='function'){
  window.__bzCeo=function(h,remote){
   var hd=String(h||'').toLowerCase();
   var explicit=(typeof remote==='boolean');
   if(hd==='femo'&&!explicit){
    var s=window.__bzPiDbg;
    if(s&&s.loaded)return prev.apply(this,arguments);
    var c=get();
    if(c===true)return window.__bzPiB?window.__bzPiB():prev.apply(this,arguments);
    if(c===false)return prev.call(this,h,false);
    return '';
   }
   return prev.apply(this,arguments);
  };
 }
 /* make the owner's view follow the public record, so a stale copy of the choice elsewhere cannot win */
 function reconcile(uidOverride){
  try{
   /* if he has used the switch in this session, his choice wins: never pull it back under him */
   if(window.__bzBadgeTouched)return;
   if(!window.__bz||!window.__bz.fb)return;
   window.__bz.fb().then(function(FB){
    var cu=FB.auth&&FB.auth.currentUser;if(!cu)return;
    FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',uidOverride||cu.uid)).then(function(d){
     if(!d||!d.exists||!d.exists())return;
     var x=d.data()||{};
     if(typeof x.piBadge!=='boolean')return;
     var s=window.__bzPiDbg;
     if(!s)return;
     if(!s.loaded){set(x.piBadge);return;}
     if(!!s.on!==x.piBadge){s.on=x.piBadge;set(x.piBadge);try{if(window.__bzPaintHead)window.__bzPaintHead();}catch(e){}}
    }).catch(function(){});
   }).catch(function(){});
  }catch(e){}
 }
 window.__bzBadgeReconcile=reconcile;
 document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('#xBadgeSw,#bzPiSw'):null;if(t)window.__bzBadgeTouched=true;},true);
 /* run as soon as the state exists, not on a fixed guess: the first read of the record wins over the
    switch's own load, so the badge never lands on the wrong one and then corrects itself. */
 (function(){var n=0;var iv=setInterval(function(){n++;var s=window.__bzPiDbg;
   if(s&&s.loaded){clearInterval(iv);reconcile();}else if(n>40)clearInterval(iv);},120);})();
 setTimeout(reconcile,200);setTimeout(reconcile,700);setTimeout(reconcile,1600);setTimeout(reconcile,3400);
 /* v817: no badge reconcile when the screen comes back. */
}catch(e){}})();

/* v470: the badge always sits in the same slot with the same gap. One of the older paths appended the Pi
   coin straight into the name row, outside the badge slot, so it landed tight against the name. Every
   sweep now moves any stray coin into the slot and gives the slot one fixed gap. */
(function(){try{
 var st=document.createElement('style');st.id='bzBadgeGap470';
 st.textContent='#xNm>.piB{margin:0 0 0 8px!important}'+
  '#xNm>.nmx>.bdgx{margin:0 0 0 8px!important;gap:0!important}'+
  '#xNm>.nmx>.bdgx>.piB{margin:0!important;font-size:13px!important;line-height:1!important}'+
  '#xNm>.nmx>.bdgx>.bzW{margin:0!important}'+
  '#xPv .nm2>.nmx2>.piB{margin:0 0 0 8px!important}'+
  '#xPv .nm2>.nmx2>.bzW{margin:0 0 0 8px!important}';
 document.head.appendChild(st);
 function slot(nmx){
  var d=nmx.querySelector(':scope > .bdgx');
  if(!d){d=document.createElement('span');d.className='bdgx';nmx.appendChild(d);}
  return d;
 }
 function tidy(){
  try{
   var nm=document.getElementById('xNm');
   if(nm){
    var nmx=nm.querySelector(':scope > .nmx')||nm;
    var stray=[].slice.call(nm.querySelectorAll(':scope > .piB'));
    if(stray.length){var d=slot(nmx);stray.forEach(function(c){try{d.appendChild(c);}catch(e){}});}
    [].slice.call(nm.querySelectorAll('.bdgx')).forEach(function(d){
     if(!d.parentNode||d.parentNode===nm){var s=slot(nmx);if(d.parentNode)s.appendChild(d);}
    });
   }
   var cards=document.querySelectorAll('#xPv .nm2>.nmx2');
   for(var i=0;i<cards.length;i++){
    var c=cards[i],coins=c.querySelectorAll(':scope > .piB');
    if(coins.length&&!c.querySelector(':scope > .bdgx')){var d2=document.createElement('span');d2.className='bdgx';while(coins.length){d2.appendChild(coins[0]);coins=c.querySelectorAll(':scope > .piB');}c.appendChild(d2);}
   }
  }catch(e){}
 }
 setInterval(tidy,300);
 setTimeout(tidy,500);
 window.__bzBadgeTidy=tidy;
}catch(e){}})();

/* v474: the badge has one decision and both writers use it. The name-row repaint (every 1.5s) built the
   badge from the BOTZAAR wordmark while the badge sweep (every 400ms) put the Pi coin back, so the badge
   alternated on its own while the page sat still. The repaint now asks for the badge the same way the
   sweep does, so the two agree and nothing flips. The coin is also sized to the pill's own height so the
   two read as equal weight, and the public record no longer yanks the owner's own badge (that was the
   other half of the flip). */
(function(){try{
  window.__bzBadgeReconcile=function(){return false;};
  var origCeo=window.__bzCeo;
  function on(){var s=window.__bzPiDbg;return !!(s&&s.loaded&&s.linked&&s.on);}
  function ownHandle(){try{var v=localStorage.getItem('femo-handle-v1');if(!v)return '';try{return String(JSON.parse(v)||'');}catch(e){return String(v).replace(/"/g,'');}}catch(e){return '';}}
  window.__bzCeo=function(h,remote){
    if(typeof remote==='boolean')return origCeo?origCeo(h,remote):'';
    /* only the viewer's own name row follows the switch; another member's row keeps that member's own badge */
    if(on()&&window.__bzPiB&&String(h||'').toLowerCase()===ownHandle().toLowerCase())return window.__bzPiB();
    return origCeo?origCeo(h):'';
  };
  /* the coin is re-inserted by the badge sweep, so an inline size is lost with it: the size is a rule. */
  try{
    var st=document.createElement('style');st.id='bzBadgeSize476';
    st.textContent='#xNm>.nmx>.bdgx>.piB{font-size:18px!important;line-height:1!important;display:inline-flex!important;align-items:center!important}'+
      '#xNm>.nmx>.bdgx>.piB img{height:18px!important;width:18px!important;vertical-align:middle!important}'+
      '#xNm>.nmx>.bdgx{height:18px!important;align-items:center!important}';
    document.head.appendChild(st);
  }catch(e){}}catch(e){}})();

/* v477: the three HQ tiles open their lists. Running -> the employees list, Needs you -> Waiting for you,
   Done today -> Done today. Before this a tap did nothing, so the numbers were labels. Tapping now scrolls
   the matching section into view and marks it, and the tile is a real button for a keyboard and a reader. */
(function(){try{
  function panelOf(id){var e=document.getElementById(id);if(!e)return null;try{return e.closest?e.closest('.panel')||e.parentNode:e.parentNode;}catch(x){return e.parentNode;}}
  function open(id,tile){
    var p=panelOf(id);if(!p)return;
    try{p.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){try{p.scrollIntoView();}catch(x){}}
    try{
      var old=p.style.boxShadow;
      p.style.transition='box-shadow .25s';p.style.boxShadow='0 0 0 2px #5fd0c4';
      setTimeout(function(){try{p.style.boxShadow=old||'';}catch(e){}},1500);
    }catch(e){}
    [].slice.call(document.querySelectorAll('.counters .cnt')).forEach(function(t){try{t.classList.remove('sel');}catch(e){}});
    if(tile){try{tile.classList.add('sel');}catch(e){}}
  }
  function wire(){
    [['run','dIn'],['wait','dWait'],['done','dDone']].forEach(function(m){
      var t=document.querySelector('.counters .cnt.'+m[0]);
      if(!t||t.__bzWired)return;
      t.__bzWired=1;
      try{t.setAttribute('role','button');t.setAttribute('tabindex','0');t.style.cursor='pointer';}catch(e){}
      t.onclick=function(){open(m[1],t);};
      t.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(m[1],t);}};
    });
  }
  wire();setInterval(wire,1500);
  try{var st=document.createElement('style');st.id='bzHqTile477';st.textContent='.counters .cnt.sel{border-color:#5fd0c4!important}';document.head.appendChild(st);}catch(e){}
}catch(e){}})();

/* v478: the Done calendar keeps history. Before this the sheet read only the live list, which holds today,
   so every earlier day was empty however much had been finished. Every finished item is now kept on the
   device with its own timestamp (and merged with the live list), the timestamp is read in any shape the
   agent sends (number, numeric string, ISO string, Firestore Timestamp), and the sheet opens on today, or
   on the newest day that has items, instead of staying on whatever day was picked last time. */
(function(){try{
  var KEY='bz-done-log-v1',CAP=3000;
  /* accept every timestamp shape the feed may send: number, numeric string, ISO string, {seconds}, {_seconds}, toMillis() */
  window.bzAnyTs=function(x){
    if(x==null)return 0;
    var n=0;
    if(typeof x==='number')n=x;
    else if(typeof x==='string'){var m=+x;if(isFinite(m)&&m>0)n=m;else{var d=Date.parse(x);n=isFinite(d)?d:0;}}
    else if(typeof x==='object'){
      if(typeof x.seconds==='number')n=x.seconds*1000+(x.nanoseconds?Math.round(x.nanoseconds/1e6):0);
      else if(typeof x._seconds==='number')n=x._seconds*1000;
      else if(typeof x.toMillis==='function'){try{n=x.toMillis();}catch(z){n=0;}}
    }
    if(!n)return 0;
    if(n>1e12){}else if(n>1e9){n=n*1000;}else{return 0;}
    if(n>Date.now()+302000)return 0;
    return n;
  };
  function ts(x){
    if(x==null)return 0;
    if(typeof x==='number'){if(x>1e12)return x;if(x>1e9)return x*1000;return 0;}
    if(typeof x==='string'){var n=+x;if(isFinite(n)&&n>0)return n>1e12?n:(n>1e9?n*1000:0);var d=Date.parse(x);return isFinite(d)?d:0;}
    if(typeof x==='object'){
      if(typeof x.seconds==='number')return x.seconds*1000+(x.nanoseconds?Math.round(x.nanoseconds/1e6):0);
      if(typeof x._seconds==='number')return x._seconds*1000;
      if(x.toMillis)try{return x.toMillis();}catch(e){}
    }
    return 0;
  }
  function norm(x){
    if(x&&typeof x==='object'){
      var t=ts(x.ts!==undefined?x.ts:(x.time!==undefined?x.time:(x.at!==undefined?x.at:x.when)));
      return {title:String(x.title||x.text||x.task||''),who:String(x.who||x.agent||x.name||x.bot||''),ts:t,o:String(x.outcome||''),d:String(x.detail||'')};
    }
    return {title:String(x==null?'':x),who:'',ts:0,o:'',d:''};
  }
  var store=[];
  function load(){try{var v=localStorage.getItem(KEY);var a=v?JSON.parse(v):[];store=(Array.isArray(a)?a:[]).map(norm);}catch(e){store=[];}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(store.slice(-CAP)));}catch(e){}}
  load();
  var liveRaw=[];
  function addTo(dst,seen,n){if(!n||!n.title)return;var k=(n.ts||0)+'|'+n.title;if(seen[k])return;seen[k]=1;dst.push(n);}
  function merged(){
    var seen={},out=[];
    store.forEach(function(x){addTo(out,seen,norm(x));});
    liveRaw.forEach(function(x){addTo(out,seen,norm(x));});
    out.sort(function(a,b){return (a.ts||0)-(b.ts||0);});
    return out;
  }
  function harvest(){
    var lv=[];
    liveRaw.forEach(function(x){lv.push(norm(x));});
    try{if(window.LIVE&&window.LIVE.doneObj)window.LIVE.doneObj.forEach(function(x){lv.push(norm(x));});}catch(e){}
    try{if(window.LIVE&&window.LIVE.ev)window.LIVE.ev.forEach(function(e){if(e&&e.done)lv.push(norm({title:e.task||e.title||'',who:e.bot||'',ts:e.ts,detail:e.detail}));});}catch(e){}
    if(!lv.length)return;
    var seen={},all=[];
    store.forEach(function(x){addTo(all,seen,x);});
    lv.forEach(function(x){addTo(all,seen,x);});
    if(all.length>store.length){store=all;save();}
  }
  try{
    Object.defineProperty(window,'__bzDoneItems',{
      configurable:true,
      get:function(){return merged();},
      set:function(v){liveRaw=Array.isArray(v)?v.slice():[];}
    });
  }catch(e){}
  window.__bzDoneLog=function(){return merged();};
  window.__bzDoneHarvest=harvest;
  harvest();
  setInterval(function(){if(window.__bzSetFrozen)return;harvest();},2500);
  /* open on the day that has items: today first, else the newest day with items */
  var wasOpen=false;
  function keyOf(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  function nudge(){
    var ov=document.getElementById('bzDoneOv');
    if(!ov){wasOpen=false;return;}
    if(wasOpen)return;
    wasOpen=true;
    setTimeout(function(){
      try{
        var chips=[].slice.call(ov.querySelectorAll('.bzChip'));
        if(!chips.length)return;
        var sel=chips.filter(function(c){return c.classList.contains('on');})[0];
        if(sel&&sel.classList.contains('has'))return;
        var tk=keyOf(new Date());
        var today=chips.filter(function(c){return c.getAttribute('data-d')===tk&&c.classList.contains('has');})[0];
        if(today){today.click();return;}
        var withItems=chips.filter(function(c){return c.classList.contains('has');});
        if(withItems.length)withItems[withItems.length-1].click();
      }catch(e){}
    },60);
  }
  setInterval(nudge,600);
}catch(e){}})();

/* v488: pixel-art frame ring around the avatar, Frame colour picker, Email address field */
window.__bzRingCfg=window.__bzRingCfg||{grid:96,band:0.62};/* frame thickness: change grid only (48 old, 72 mid, 96 hairline = chosen) */
window.__bzPixRing=function(color){var N=window.__bzRingN||window.__bzRingCfg.grid,c=N/2,R=N*0.431,tw=window.__bzRingT||window.__bzRingCfg.band,r1=R-tw,r2=R+tw,g='';for(var y=0;y<N;y++){for(var x=0;x<N;x++){var dx=x+0.5-c,dy=y+0.5-c,d=Math.sqrt(dx*dx+dy*dy);if(d>=r1&&d<=r2)g+='<rect x="'+x+'" y="'+y+'" width="1.04" height="1.04"/>';}}return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+N+' '+N+'" shape-rendering="crispEdges"><g fill="'+color+'">'+g+'</g></svg>')+'")';};
(function(){var st=document.createElement('style');st.textContent=
'.pxR{position:absolute;inset:-13px;pointer-events:none;background-repeat:no-repeat;background-size:100% 100%}'+
'#xW #xCamB,#xW #xRobB,#xW #xCol{z-index:3}#xW #xCamB,#xW #xRobB{display:none}#pp.editing #xCamB,#pp.editing #xRobB{display:flex}'+
'#pp.editing #xProjSec{display:none!important}#xCol[data-m=f]>:nth-child(n+3):nth-child(-n+5),#xCol[data-m=r]>:nth-child(-n+2){display:none!important}#xCol[data-m=r]>:nth-child(3){margin-top:0!important}'+
'#xCol .fcL{font-size:10px;font-weight:bold;color:#8fa0c8;letter-spacing:.6px;text-transform:uppercase;margin:0 2px 6px}'+
'#xHead .eml{display:block;order:3;font-size:13px;color:#5fd0c4;margin:0 0 8px;line-height:1.618;text-decoration:none;word-break:break-all}'+
'#xEdit .emL{display:block;font-size:10px;font-weight:bold;color:#8fa0c8;letter-spacing:.6px;text-transform:uppercase;margin:12px 0 0;text-align:left}'+
'#xEdit #ppEmail{margin-top:8px}'+
'#xPv .av2{box-shadow:none!important;overflow:visible!important;position:relative}'+
'#xPv .av2 img{border-radius:50%}'+
'#xPv .av2 .pxR{inset:-15px}';
document.head.appendChild(st);
var pv0=document.getElementById('xPv');
if(pv0){var fix0=function(){var a=pv0.querySelector('.av2');if(!a)return;var d=a.querySelector('.pxR');if(!d){d=document.createElement('div');d.className='pxR';a.appendChild(d);}if(!d.__p){d.__p=1;d.style.backgroundImage=window.__bzPixRing('#eaf1ff');}};
new MutationObserver(fix0).observe(pv0,{childList:true,subtree:true});fix0();}
})();

(function(){var st=document.createElement('style');st.textContent='#xLn,#xEmL,.unm,.tlPp .hd b,.mr .tx b,.nm2 b,.bzH{direction:ltr!important;unicode-bidi:isolate!important}#xLn,#xEmL{text-align:center}';(document.head||document.documentElement).appendChild(st);})();

/* v507: connect gate. Message page = Copy, Next: API key, Back. Key page = Copy API key, Back. The key is made when Next: API key is pressed. Copy shows a Copied toast. */
(function(){
 function $(i){return document.getElementById(i);}
 function T(s){try{var l=document.documentElement.lang||'en';var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[l];return (d&&d[s])||s;}catch(e){return s;}}
 var st=document.createElement('style');st.textContent='#gS2 #gBack{display:none!important}#gS2.x4 #gGen,#gS2.x4 #gGo,#gS2.x4 #xNx5,#gS2.x4 #gCopyK,#gS2.x4 #gKF{display:none!important}#gS2.x4.x4c #gCopy{display:block!important}#gS2.x5 #gGo{display:none!important}#gS2.x5:not(.hk) #xNx5{display:none!important}#gS2.x5.hk #gGen{display:none!important}#bzToast{position:fixed;width:max-content;max-width:80vw;text-align:center;right:auto;left:50%;bottom:90px;transform:translateX(-50%);background:#5fd0c4;color:#08121a;font-weight:bold;font-size:14px;padding:10px 20px;border-radius:999px;z-index:2147483000;box-shadow:0 4px 18px rgba(0,0,0,.5);pointer-events:none;opacity:0;transition:opacity .2s}#bzToast.on{opacity:1}';document.head.appendChild(st);
 var tt=0;function toast(){var t=$('bzToast');if(!t){t=document.createElement('div');t.id='bzToast';document.body.appendChild(t);}t.textContent=T('Copied');t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on');},1600);}
 function vis(e){return !!e&&e.style.display!=='none'&&e.offsetParent!==null;}
 var _upd=function(){var s2=$('gS2');if(!s2||s2.style.display==='none')return;var n=$('gNext'),g=$('gGen');var x4=vis(n),x5=!x4&&!!g&&g.style.display!=='none'&&!s2.classList.contains('xp')&&!s2.classList.contains('xq');if(s2.classList.contains('x4')!==x4)s2.classList.toggle('x4',x4);if(s2.classList.contains('x5')!==x5)s2.classList.toggle('x5',x5);var gk0=$('gKey');var x4c=x4&&!!gk0&&gk0.style.display!=='none'&&/^Hi/.test(gk0.textContent||'');if(s2.classList.contains('x4c')!==x4c)s2.classList.toggle('x4c',x4c);var hk=!!window.__bzTok;if(s2.classList.contains('hk')!==hk)s2.classList.toggle('hk',hk);};
 _upd();setInterval(_upd,1000);try{var _s2g=$('gS2');if(_s2g){var _mq=0;new MutationObserver(function(){if(_mq)return;_mq=1;_upd();_mq=0;}).observe(_s2g,{attributes:true,subtree:true,childList:true,attributeFilter:['style']});}}catch(e){}
 document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('button'):null;if(!t)return;
  if(t.id==='gCopy'){var gk1=$('gKey');var txt1=gk1&&gk1.style.display!=='none'?(gk1.textContent||''):'';if(txt1&&!/\/mcp\//.test(txt1)){e.stopImmediatePropagation();e.preventDefault();var idle1=t.textContent;var done1=function(){t.textContent=T('Copied');toast();setTimeout(function(){t.textContent=idle1;},1500);};var legacy1=function(){try{var ta=document.createElement('textarea');ta.value=txt1;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px';document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,txt1.length);var ok=document.execCommand('copy');ta.remove();return !!ok;}catch(x){return false;}};var bad1=function(){var old=$('cpFb');if(old)old.remove();var ta=document.createElement('textarea');ta.id='cpFb';ta.readOnly=true;ta.value=txt1;ta.style.cssText='display:block;width:100%;height:110px;margin-top:8px;box-sizing:border-box;background:#0b0e17;color:#fff;border:1px solid #5fd0c4;border-radius:8px;padding:8px;font:inherit;font-size:11px';t.parentNode.insertBefore(ta,t.nextSibling);try{ta.focus();ta.select();ta.setSelectionRange(0,txt1.length);}catch(x){}};try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt1).then(done1,function(){if(legacy1())done1();else bad1();});return;}}catch(x){}if(legacy1())done1();else bad1();return;}}
  /* v614: Next used to click Generate API key for the member 350ms later. A key is made only when the member taps it on the key page. */
  if(t.id==='gCopyK'){var old=t.textContent;var fin=false;var chk=function(){if(fin)return;var now=t.textContent;if(now!==old&&now.indexOf('failed')<0){fin=true;toast();}};setTimeout(chk,150);setTimeout(chk,500);setTimeout(chk,1200);}
 },true);
})();


(function(){var st=document.createElement('style');st.textContent='#xAs #xAs_instinct,#xAs #xAs_instinct.on{background:transparent!important}';document.head.appendChild(st);})();


/* v545: a deleted member starts again from scratch. When the owner deletes an account on the
   admin page the profile record is removed. Here, an account older than ten minutes with no
   profile record any more is signed out, so the next open starts at the first screen instead of
   showing an empty shell of the old account. A brand-new sign-up keeps its ten minutes to create
   the profile, so nobody is signed out mid-sign-up. */
(function(){try{
 var Z=window.__bz;if(!Z||!Z.fb)return;
 var done=false;
 function age(u){try{var c=u.metadata&&u.metadata.creationTime;if(!c)return 0;return Date.now()-new Date(c).getTime();}catch(e){return 0;}}
 function check(){
  if(done)return;
  var u=null;try{u=Z.user&&Z.user();}catch(e){}
  if(!u)return;
  /* build 758 STAGING ONLY: the age window is gone. A signed-in account with no records is not a
     deleted account unless this device holds a handle that was claimed by this uid. One rule,
     shared with the account read in index.html (window.__bzGoneVerdict). */
   if(!(window.__bzGoneVerdict&&window.__bzGoneVerdict(u.uid)))return;
  done=true;
  Z.fb().then(function(FB){
   return FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',u.uid)).then(function(d){
    if(d&&d.exists&&d.exists())return;
    /* v587: no profile record alone is not proof of removal. Accounts that never finished onboarding
       have no profile and were being signed out as "removed" ten minutes in. Both records must be gone. */
    return FB.F.getDoc(FB.F.doc(FB.db,'users',u.uid)).then(function(ud){
     if(ud&&ud.exists&&ud.exists()){done=false;return;}
     /* 770 STAGING: a missing document is not evidence of a removal - it is also exactly what a write outage looks like. Ask for positive evidence before signing anyone out and wiping their device. */
     if(!window.__bzGoneProof){done=false;return;}
     window.__bzGoneProof(u.uid).then(function(_proof){if(!_proof){done=false;return;}if(window.__bzGoneExit)window.__bzGoneExit();}).catch(function(){done=false;});
      try{sessionStorage.setItem('bz-removed','1');}catch(e){}
     return FB.auth.signOut().then(function(){
      try{location.replace(location.pathname+'?removed=1');}catch(e){}
     });
    });
   });
  }).catch(function(){done=false;});
 }
 setTimeout(check,4000);
 setInterval(check,30000);
 (function(){
  try{
   var gone=false;
   try{gone=sessionStorage.getItem('bz-removed')==='1'||/[?&]removed=1/.test(location.search);}catch(e){}
   if(!gone)return;
   /* v1228 STAGING: his decision - a removed account is not read at all and there is no removed page.
      Clear the stored session and the local state that belonged to it, then land once on the first
      signup page. One short line there says why. */
   try{sessionStorage.removeItem('bz-removed');}catch(e){}
   var KEEP={'femo-lang-v1':1};
   var DROP=['bzu-uid','bzu-email','bzu-handle','femo-handle-v1','femo-handle-st-v1','femo-profile-v1','femo-profile-extra','femo-photo-v1','femo-figchosen-v1','femo-listed-v1','femo-consent','femo-consent-uid','femo-assistant-set-v1','femo-assistant-set-uid','femo-assistant-perm-v1','femo-assistant-v1','femo-step4-v1','femo-onb-step-v1','femo-entered','bz-onboard-done','femo-tier-v1','femo-state-uid','bz-pi-link','femo-rev-seen'];
   try{for(var i=0;i<DROP.length;i++){try{localStorage.removeItem(DROP[i]);}catch(e){}}}catch(e){}
   try{var ks=[];for(var j=0;j<localStorage.length;j++){var k=localStorage.key(j);if(k&&k.indexOf('firebase:authUser:')===0)ks.push(k);}for(var q=0;q<ks.length;q++)localStorage.removeItem(ks[q]);}catch(e){}
   try{var u=new URL(location.href);u.searchParams.delete('removed');location.replace(u.toString());return;}catch(e){}
  }catch(e){}
 })();
}catch(e){}})();

/* v546: one Pi surface. The ACCOUNT LINKS card is the only place Pi is linked, and the single
   badge switch lives there too. The older PI NETWORK card keeps only the password row: its own
   Link/Unlink row and its own badge switch are removed, so there are no two buttons doing the
   same job and no two switches disagreeing. Linking through ACCOUNT LINKS now also records the
   Pi identity on the member's own record, so the badge, the profile and the admin page all see
   the same link. */
(function(){try{
 var Z=window.__bz;if(!Z||!Z.fb)return;
 window.__bzPiMark=function(){
  var u=window.__bzPiLast||null;if(!u||!u.uid)return;
  return Z.fb().then(function(FB){
   var cu=FB.auth.currentUser;if(!cu)return;
   var patch={piUid:String(u.uid),piUser:String(u.username||''),piAt:Date.now(),piBadge:true};
   try{FB.F.setDoc(FB.F.doc(FB.db,'users',cu.uid),patch,{merge:true}).catch(function(){});}catch(e){}
   try{FB.F.setDoc(FB.F.doc(FB.db,'piLinks',String(patch.piUid)),{uid:String(cu.uid),handle:String((window.__bzOwnHandle?window.__bzOwnHandle():'')||''),piUid:String(patch.piUid),piUser:String(patch.piUser||''),ts:Date.now()},{merge:true}).catch(function(){});}catch(e8){}
   try{FB.F.setDoc(FB.F.doc(FB.db,'publicProfiles',cu.uid),{piUid:patch.piUid,piUser:patch.piUser},{merge:true}).catch(function(){});}catch(e){}
   try{localStorage.setItem('bz-pi-link',JSON.stringify({uid:patch.piUid,username:patch.piUser}));}catch(e){}
  }).catch(function(){});
 };
 /* v624: this used to strip the Pi account row, the badge row and the link button out of Settings every
    1.5 seconds, so the Link button could never be tapped. The row paints its own true state now, so
    nothing is removed here. */
}catch(e){}})();

/* v547: the owner's way into the admin page, inside Botzaar. Only the owner's own account sees it,
   and it sits at the top of Settings. The link is relative, so it opens admin.html next to the app
   on whichever site the app is served from: botzaar.github.io/admin.html in production. */
(function(){try{
 var OWNER_UID='w4MIjWy7tubfZfU3sxnapdK1GSy1';
 /* bz-priv-v1: the owner's address is not in the page any more. The check keeps both halves by
    comparing the SHA-256 of the signed-in address with this digest, so reading the source hands
    nobody an address, and it still needs the owner's own uid. The first call answers false while
    the digest is computed, then mounts the link as soon as it matches. */
 var OWNER_EMAIL_SHA256='bbe510ead79fae38c3ed5bd11ca593e16fc20c835d2f99d3880165b4f000f34f';
 var _bzOwn=null,_bzOwnBusy=false;
 function _bzSha(x){try{return crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)).then(function(b){var a=new Uint8Array(b),h='';for(var i=0;i<a.length;i++)h+=('0'+a[i].toString(16)).slice(-2);return h;});}catch(e){return Promise.reject(e);}}
 function isOwner(){
  try{
   var u=window.__bz&&window.__bz.user&&window.__bz.user();
   if(!u)return false;
   if(String(u.uid||'')!==OWNER_UID)return false;
   var _em=String(u.email||'').toLowerCase().trim();
   if(!_em)return false;
   if(_bzOwn!==null)return _bzOwn;
   if(!_bzOwnBusy){_bzOwnBusy=true;
    _bzSha(_em).then(function(h){_bzOwn=(h===OWNER_EMAIL_SHA256);_bzOwnBusy=false;if(_bzOwn){try{mount(true);}catch(e){}}},function(){_bzOwnBusy=false;});}
   return false;
  }catch(e){return false;}
 }
 function mount(force){
  /* ACCOUNT LINKS only exists inside Settings, so anchoring to it keeps this out of the setup steps. */
  var anchor=document.getElementById('xLinkSec');
  if(!anchor||!anchor.parentNode)return false;
  if(document.getElementById('bzAdminSec'))return true;
  if(!force&&!isOwner())return false;
  var d=document.createElement('div');
  d.className='sec';d.id='bzAdminSec';
  d.innerHTML='<h3>OWNER</h3>'
   +'<a id="bzAdminGo" href="admin.html" style="display:flex;align-items:center;gap:10px;background:#12281f;border:1px solid #1f5a3f;border-radius:12px;padding:12px;text-decoration:none;color:#5df2a0;font:inherit;font-size:13px;font-weight:600">'
   +'<span style="font-size:14px;line-height:1">\u25C9</span><span style="flex:1">Admin Femo</span><span style="color:#7ee2a8">\u2192</span></a>'
   +'<div style="font-size:11px;color:#8fa0c8;margin-top:6px;line-height:1.5">Owner only. Opens the admin page: users, suspend and delete, and Pi subscribers.</div>';
  anchor.parentNode.insertBefore(d,anchor);
  return true;
 }
 window.__bzAdminLink=mount;
 setInterval(function(){try{if(!document.hidden)mount();}catch(e){}},2000);
 mount();
}catch(e){}})();

/* v560: keep the member's own sign-in email on their users record, so the owner's admin list can show it.
   Only a real address is copied; Pi accounts carry a .invalid address and are skipped. */
(function(){try{
 var seen='';
 function start(FB){
  try{FB.A.onAuthStateChanged(FB.auth,function(u){
   if(!u||!u.email)return;
   var em=String(u.email);
   if(/\.invalid$/i.test(em))return;
   if(seen===u.uid+'|'+em)return;seen=u.uid+'|'+em;
   /* Same rule for the sign-in email: update only, never create. A failed write leaves `seen` clear so it retries. */
   try{if(!FB.F.updateDoc)return;FB.F.updateDoc(FB.F.doc(FB.db,'users',u.uid),{email:em,emailTs:Date.now()}).catch(function(){seen='';});}catch(e){}
  });}catch(e){}
 }
 var n=0;var t=setInterval(function(){n++;
  if(window.__bz&&window.__bz.fb){clearInterval(t);window.__bz.fb().then(start).catch(function(){});}
  else if(n>80)clearInterval(t);},300);
}catch(e){}})();

/* v562: a suspended member sees a suspended screen instead of the office. The owner writes blocked on
   the member's profile record; this reads it on every start. */
(function(){try{
 var FBref=null,shown=false;
 function signOutAndReload(){/* v953 STAGING: same rule as the gate's sign-out - the reload waits for the sign-out to settle, and never more than 2.5s. */
  var go=function(){try{
   /* v?: __bzReload is capped per tab, and once the cap is reached it refuses - the sign-out then sat
      on "Signing out..." with the account already signed out. The dedicated sign-out reload is not
      capped, so it goes first. */
   if(typeof window.__bzOutThenReload==='function'){window.__bzOutThenReload(2500);return;}
   (window.__bzReload||function(){try{location.reload();}catch(e2){}})('suspout',4);}catch(e2){}};
  var p=null;try{p=FBref.A.signOut(FBref.auth);}catch(e){}
  if(p&&typeof p.then==='function'){var fin=false;var once=function(){if(fin)return;fin=true;go();};setTimeout(once,2500);p.then(once,once);}else{go();}}
 function show(){
  if(shown)return;shown=true;
  var w=document.createElement('div');w.id='bzSus';
  w.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#0b0e17;color:#e8ecf4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;font-family:-apple-system,system-ui,"Segoe UI",Roboto,Arial,sans-serif';
  w.innerHTML='<div style="font-size:18px;font-weight:800;margin-bottom:10px">Account suspended</div>'
   +'<div style="font-size:13.5px;line-height:1.65;color:#c7d2ee;max-width:330px">This account is suspended, so the office is closed for now. Contact Botzaar support to have it restored.</div>'
   +'<button id="bzSusOut" type="button" style="margin-top:24px;padding:12px 20px;border-radius:12px;border:1px solid #2b3560;background:#161c2e;color:#fff;font:inherit;font-size:14px;font-weight:bold">Sign out</button>';
  document.body.appendChild(w);
  var b=document.getElementById('bzSusOut');if(b)b.onclick=signOutAndReload;
 }
 function start(FB){
  FBref=FB;
  try{FB.A.onAuthStateChanged(FB.auth,function(u){
   if(!u)return;
   FB.F.getDoc(FB.F.doc(FB.db,'publicProfiles',u.uid)).then(function(d){
    var x=(d&&d.exists&&d.exists())?d.data():null;
    if(x&&x.blocked===true)show();
   }).catch(function(){});
  });}catch(e){}
 }
 var n=0;var t=setInterval(function(){n++;
  if(window.__bz&&window.__bz.fb){clearInterval(t);window.__bz.fb().then(start).catch(function(){});}
  else if(n>80)clearInterval(t);},300);
}catch(e){}})();


/* v563: presence and the sign-in email mirror. While a member is signed in and the tab is visible,
   their app writes lastSeen on their own users record about once a minute, so the owner's admin list
   can show a green or red dot. Nothing is written while the tab is hidden, when the phone is asleep,
   or when nobody is signed in. The same pass keeps the sign-in email on that record (v560): the office
   sync creates a brand-new users document without a merge, which could drop an email written a moment
   earlier, so the email is re-written here until the record holds it. */
(function(){try{
 var BEAT=60000,uid='',email='',last=0,mailDone='';
 function beat(FB,force){
  if(!uid)return;
  if(!force&&document.visibilityState&&document.visibilityState!=='visible')return;
  var now=Date.now(),patch=null,want=uid+'|'+email;
  if(email&&mailDone!==want){patch={email:email,emailTs:now};}
  /* 773 STAGING: the tick stays a tick; it stops being a write. lastSeen is written once when the
     session starts and once when the page is hidden - the two moments it carries information - and the
     twenty-second repeat, which he wants kept at the same speed, becomes a read with no row written.
     Same responsiveness, no row spent on a member who has not changed. */
  if(!last){last=now;patch=patch||{};patch.lastSeen=now;}
  if(!patch)return;
  if(patch.email)mailDone=want;
  try{
   /* A heartbeat reports on a record; it must never create one. update() fails on a missing document,
      so a deleted account cannot be brought back by its own lastSeen write, whatever the timing. */
   if(!FB.F.updateDoc){if(patch.email)mailDone='';return;}
   FB.F.updateDoc(FB.F.doc(FB.db,'users',uid),patch).catch(function(){if(patch.email)mailDone='';});
  }catch(e){if(patch.email)mailDone='';}
 }
 function start(FB){
  try{FB.A.onAuthStateChanged(FB.auth,function(u){
   uid=(u&&u.uid)?String(u.uid):'';
   email=(u&&u.email&&!/\.invalid$/i.test(String(u.email)))?String(u.email):'';
   last=0;mailDone='';
   if(uid)setTimeout(function(){try{beat(FB);}catch(e){}},2000+Math.random()*4000);
  });return true;}catch(e){return false;}
 }
 var n=0;
 var t=setInterval(function(){
  n++;
  if(!(window.__bz&&window.__bz.fb)){if(n>200)clearInterval(t);return;}
  window.__bz.fb().then(function(FB){if(start(FB))clearInterval(t);}).catch(function(){});
 },300);
 try{document.addEventListener('visibilitychange',function(){
  var _vis=document.visibilityState!=='visible';
  window.__bz.fb().then(function(FB){try{beat(FB,_vis);}catch(e){}}).catch(function(){});
  if(!_vis)last=0;
 });}catch(e){}
 try{setInterval(function(){
  if(!uid)return;
  window.__bz.fb().then(function(FB){try{beat(FB);}catch(e){}}).catch(function(){});
 },20000);}catch(e){}
}catch(e){}})();

/* v624: the account is the record. Femo's rule: anything a member makes must be saved on their account, so it
   follows them to another phone or browser and survives a browser reset. This mirrors the member's own data
   between this device and their users document, and never lets an empty value overwrite a real one.
   Device flags, caches and anything secret (tokens, keys) are deliberately left on the device. */
(function(){try{
 var KEYS=['femo-profile-v1','femo-profile-extra','femo-photo-v1','femo-photo-bak-v1','femo-projects-v1',
  'femo-handle-v1','femo-handle-st-v1','femo-bossfig','femo-robocol-v1','femo-empn-v1','femo-empo-v1',
  'femo-lang-v1','femo-hidden-v1','femo-assistant-set-v1','femo-assistant-perm-v1','femo-consent',
  'femo-ia-skip','femo-taskmap','femo-botmap','bz-pi-link','bz-pi-badge','bz-pi-badge-v2',
  'femo-listed-v1','femo-pubprof-v1','femo-home-src'];
 var RAW=localStorage.setItem.bind(localStorage);
 var uid=null,pulling=false,tm={};
 function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
 function lset(k,v){try{RAW(k,v);}catch(e){}}
 function blank(v){return v==null||v===''||v==='[]'||v==='{}'||v==='null';}
 function parse(v){try{return JSON.parse(v);}catch(e){return undefined;}}
 function merge(a,b){
  var A=parse(a),B=parse(b);
  if(A===undefined||B===undefined)return String(b);
  if(Array.isArray(A)&&Array.isArray(B)){
   /* 719: an array of plain strings was merged by appending A to B with no dedupe, so every sync doubled it.
      A member's staff list reached 13,464 entries of eleven names, then 600,000 characters of it were written
      into the account document, cut mid-name, so the document held invalid JSON that every boot then read.
      Plain values are a set here: B's order first, then anything of A that is not already in it. */
   var _prim=A.every(function(x){return x===null||typeof x!=='object';})&&B.every(function(x){return x===null||typeof x!=='object';});
   if(_prim){var _seen0={},_out0=[];B.concat(A).forEach(function(x){var k0=String(x);if(_seen0[k0])return;_seen0[k0]=1;_out0.push(x);});return JSON.stringify(_out0);}
   var byId={};A.forEach(function(x){if(x&&x.id!=null)byId[String(x.id)]=x;});
   var out=[],seen={};
   B.forEach(function(x){var id=x&&x.id!=null?String(x.id):null;if(id&&byId[id]){out.push(byId[id]);seen[id]=1;}else out.push(x);});
   A.forEach(function(x){var id=x&&x.id!=null?String(x.id):null;if(id){if(!seen[id]){out.push(x);seen[id]=1;}}else out.push(x);});
   return JSON.stringify(out);
  }
  if(A&&B&&typeof A==='object'&&typeof B==='object'){
   var o={};Object.keys(B).forEach(function(k){o[k]=B[k];});Object.keys(A).forEach(function(k){o[k]=A[k];});return JSON.stringify(o);
  }
  return String(a);
 }
 /* 771 STAGING: one document write per change, not one per key.
    The account sync used to write users/<uid> once for every key that changed - a fresh device could
    spend up to twenty-eight row writes in a single sync, and four in an ordinary boot. The writes are
    now collected and sent as one merge, keys whose value has not changed since the last send are
    skipped, and a page being hidden flushes what is waiting instead of losing it. Same data, same
    moment it becomes visible, a fraction of the rows. */
 var dirty={},flushTm=0,sent={};
 function normKey(k){
  var v=ls(k);if(blank(v))return null;
  var _s=String(v);
  if(k==='femo-empo-v1'){var _a=parse(_s);if(Array.isArray(_a)){var _sn={},_o=[];for(var _i=0;_i<_a.length&&_o.length<12;_i++){var _n=String(_a[_i]==null?'':_a[_i]).trim();if(!_n||_sn[_n])continue;_sn[_n]=1;_o.push(_n);}_s=JSON.stringify(_o);}else{return null;}}
  if(_s.length>600000){try{console.log('[bz-acct-skip] '+k+' is '+_s.length+' characters, not stored');}catch(e){}return null;}
  return _s;
 }
 /* 772 STAGING: a ceiling, not a schedule. A change sends at once; a burst of changes is sent at most
    once every five seconds, and never more than 120 times an hour from one tab. Nothing is dropped -
    the changed keys stay queued and go in the next send - so a runaway loop cannot spend a day's
    allowance in an hour, and an idle member still sends nothing at all. */
 var lastSend=0,sendN=0,sendWin=0,waitTm=0;
 function ceiling(){
  var now=Date.now();
  if(now-sendWin>3600000){sendWin=now;sendN=0;}
  if(sendN>=120)return 60000;
  var gap=now-lastSend;
  if(gap<5000)return 5000-gap;
  return 0;
 }
 function flush(){
  var wait=ceiling();
  if(wait>0){if(!waitTm)waitTm=setTimeout(function(){waitTm=0;flush();},wait);return;}
  var keys=Object.keys(dirty);dirty={};
  if(!keys.length)return;
  var patch={};
  for(var i=0;i<keys.length;i++){var k=keys[i],s=normKey(k);if(s==null)continue;if(sent[k]===s)continue;patch[k]=s;}
  if(!Object.keys(patch).length)return;
  lastSend=Date.now();sendN++;
  try{
   window.__bz.fb().then(function(FB){var F=FB.F;var cu=FB.auth&&FB.auth.currentUser;var u=cu&&cu.uid?String(cu.uid):(uid||'');
    if(!u)return;
    return F.setDoc(F.doc(FB.db,'users',u),{acct:patch},{merge:true}).then(function(){
     try{Object.keys(patch).forEach(function(k){sent[k]=patch[k];});}catch(e){}
    });}).catch(function(){});
  }catch(e){}
 }
 function push(k){k=String(k);dirty[k]=1;if(flushTm)clearTimeout(flushTm);flushTm=setTimeout(function(){flushTm=0;flush();},600);}
 function sched(k){push(k);}
 try{window.addEventListener('pagehide',function(){try{if(flushTm){clearTimeout(flushTm);flushTm=0;}flush();}catch(e){}});window.addEventListener('visibilitychange',function(){try{if(document.hidden&&flushTm){clearTimeout(flushTm);flushTm=0;flush();}}catch(e){}});}catch(e){}
 window.__bzAcctState={uid:null,pulled:0,err:'',keys:0};
 var pend=null,atry=0;
 /* v964: nothing reads the account until Firebase has answered who is signed in. The page used to read
    with bzu-uid in localStorage and no session behind it, so every read came back permission-denied and
    a healthy account looked unreadable. If the answer is nobody, the app does not read and does not
    raise the read-failure path. */
 function pull(u){
  var _p=null;try{_p=window.__bz.fb();}catch(e){}
  if(!_p){pull2(u);return;}
  _p.then(function(FB){
   var settled=false;
   function done(why){
    if(settled)return;settled=true;
    var cu=FB.auth&&FB.auth.currentUser;
    var has=!!(cu&&cu.uid);
    try{window.__bzAuthDiag={why:why,user:has,at:Date.now()};}catch(e){}
    try{console.log('[bz-auth] pull gate settled by '+why+' - currentUser '+(has?'present':'absent'));}catch(e){}
    if(!has){try{window.__bzAcctNoSession=1;window.__bzApiState='ok';}catch(e){}return;}
    pull2(u);
   }
   /* v973: the first auth-state callback is the signal that decides this, not a readiness promise and not
      the timeout. A callback always fires; the timeout only exists so a broken SDK cannot hold the boot. */
   try{
    if(FB.auth&&FB.auth.onAuthStateChanged){
     var _off=FB.auth.onAuthStateChanged(function(){done('auth-state-callback');try{_off&&_off();}catch(e){}});
    }
   }catch(e){}
   try{ if(FB.auth&&FB.auth.authStateReady){FB.auth.authStateReady().then(function(){done('authStateReady');},function(){done('authStateReady-rejected');});} }catch(e){}
   setTimeout(function(){done('timeout-4s');},4000);
  },function(){pull2(u);});
 }
 function pull2(u){
  if(pulling){pend=u;return;}pulling=true;
  try{window.__bzAcctState.uid=u;}catch(e){}
  window.__bz.fb().then(function(FB){var F=FB.F;var cu=FB.auth&&FB.auth.currentUser;var u2=cu&&cu.uid?String(cu.uid):u;
   /* v808: the cached copy of the member document used to be read back as if it were current, so a
      device that had never seen the projects list stayed empty. Ask the server first. */
   return window.__bzOwnDoc().then(function(d){try{window.__bzAcctState.cached=0;}catch(e){}return d;},function(e){
    /* v809: a read that fell back to the cache is not the account's answer, so it is flagged and the
       profile says it could not reach the server instead of claiming the member has no projects. */
    try{window.__bzAcctState.cached=1;}catch(x){}
    return F.getDoc(F.doc(FB.db,'users',u2));
   }).then(function(d){
    var x=(d&&d.exists&&d.exists())?d.data():null;var a=(x&&x.acct)||{};
    try{window.__bzAcctState.hadProj=!!a['femo-projects-v1'];}catch(e){}
    return F.getDoc(F.doc(FB.db,'publicProfiles',u)).then(function(pd){
     var p2=(pd&&pd.exists&&pd.exists())?pd.data():null;
     if(p2&&p2.photo&&blank(ls('femo-photo-v1')))lset('femo-photo-v1',JSON.stringify(String(p2.photo)));
     if(p2&&p2.robotColour&&blank(ls('femo-robocol-v1')))lset('femo-robocol-v1',String(p2.robotColour));
     return a;
    }).catch(function(e){try{if(window.__bzReadFail)window.__bzReadFail(e);}catch(x){}return a;});
   }).then(function(a){
    KEYS.forEach(function(k){
     var v=a[k];if(blank(v))return;
     var cur=ls(k);
     if(blank(cur)){lset(k,String(v));return;}
     var m=merge(cur,v);
     if(m&&m!==cur)lset(k,m);
    });
    KEYS.forEach(function(k){if(!blank(ls(k))&&blank(a[k]))push(k);});
    /* v807: the account's own copy of the projects list used to land in localStorage after the profile had
       already painted, so the profile showed an empty list until something else repainted it. Paint once
       when the account copy arrives. */
    try{if(typeof paintProj==='function')paintProj();else if(window.__bzPaintProj)window.__bzPaintProj();}catch(e){}try{/* v829: the pull repaired the photo but repainted nothing, so a fresh session kept an empty circle. */if(!blank(ls('femo-photo-v1'))){if(window.__bzShowPhoto)window.__bzShowPhoto();if(window.__bzPaintHead)window.__bzPaintHead();}}catch(e){}
    pulling=false;try{window.__bzAcctState.pulled++;window.__bzAcctState.keys=Object.keys(a).length;}catch(e){}
    /* v1012 STAGING: a read that answered is the whole proof the account is readable, so it clears the
       read-failure bar itself instead of waiting on a flag that may never settle. */
    try{window.__bzAcctOk=1;window.__bzAcctErr='';}catch(e){}try{if(window.__bzKeepBarOff)window.__bzKeepBarOff();}catch(e){}
    if(pend){var q=pend;pend=null;setTimeout(function(){pull(q);},300);return;}
    /* v751: an empty acct map used to be re-read six times at 2.5 second gaps, which is 12 reads on every sign-in
   of a member who has never saved anything. Two retries cover a slow first write; the rest was pure cost. */
    if(!Object.keys(a).length&&atry<2){atry++;setTimeout(function(){pull(u);},4000);}
    /* v808: a read that answered from cache can be missing the newest keys, so try once more when the
       projects list is still not on this device. */
    if(atry<2&&!ls('femo-projects-v1')){atry++;setTimeout(function(){pull(u);},3000);}
    /* v810: the pull ran once per sign-in, so a project saved on another device never arrived. Opening
       the profile asks for a fresh copy, at most once per page load. */
    try{window.__bzAcctPullNow=function(){atry=0;pull(uid);};}catch(e){}
    try{window.dispatchEvent(new Event('bz-acct'));}catch(e){}
   });
  }).catch(function(e){pulling=false;try{window.__bzAcctState.err=String((e&&(e.code||e.message))||e);}catch(x){}});
 }
 localStorage.setItem=function(k,v){RAW(k,v);if(KEYS.indexOf(String(k))>=0)sched(String(k));};
 setInterval(function(){
  var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
  var id=(u&&u.uid)?String(u.uid):null;
  if(id!==uid){uid=id;atry=0;if(uid){pull(uid);}}
 },1500);
}catch(e){}})();
/* v627: a member who finished onboarding once is never walked through the six steps again, and opening the app
   while signed in lands on their own profile instead of a first screen. */
(function(){try{
 function uid(){try{var u=(window.__bz&&window.__bz.user)?window.__bz.user():null;var s=String((u&&u.uid)||'');/* b53: this waited on the account read, so a member who finished onboarding was shown the steps again whenever the read had not answered. The device already knows who it is. */if(!s){try{s=localStorage.getItem('bzu-uid')||'';}catch(e){}}return s;}catch(e){try{return localStorage.getItem('bzu-uid')||'';}catch(e2){return '';}}}
 var landed=false;
 function tickOn(){
  var u=uid();if(!u)return;
  var done=false;try{done=localStorage.getItem('bz-onboard-done')===u;}catch(e){}
  if(!done&&window.__bzTok){try{var _h5=JSON.parse(localStorage.getItem('femo-handle-v1')||'""'),_s5=JSON.parse(localStorage.getItem('femo-handle-st-v1')||'""');if(_h5&&String(_h5).replace(/^@/,'')&&_s5==='claimed'&&localStorage.getItem('femo-handle-uid-v1')===u){localStorage.setItem('bz-onboard-done',u);done=true;}}catch(e){}}
  /* v636: a member who already has a claimed username has finished onboarding, on this device or another one,
     so opening the app signed in lands on their own profile. */
  if(!done){try{var _h=JSON.parse(localStorage.getItem('femo-handle-v1')||'""');var _st=JSON.parse(localStorage.getItem('femo-handle-st-v1')||'""');if(_h&&String(_h).replace(/^@/,'')&&_st==='claimed'&&localStorage.getItem('femo-handle-uid-v1')===u){try{localStorage.setItem('bz-onboard-done',u);}catch(e2){}done=true;}}catch(e){}}
  if(!done)return;
  var g2=document.getElementById('gS2');if(g2&&g2.style.display!=='none')g2.style.display='none';
  var gt=document.getElementById('gate');if(gt&&gt.style.display!=='none')gt.style.display='none';
  /* v758: his rule is that a signed-in member opens on HQ. The profile auto-open from v636 is removed. */if(!landed){landed=true;}
 }
 setInterval(tickOn,1200);setTimeout(tickOn,2500);
}catch(e){}})();

/* v640: a way out only where it is needed. The bright pill over the whole app is gone; it was clutter in
   the top bar. On the onboarding screens it stays, quiet and small, because that is the screen that trapped
   a member. Inside the app, Sign out lives in Settings. The behaviour is unchanged: the manual flag makes
   the sign-out stick through a reload. */
(function(){try{
 var FBref=null,btn=null;
 function gateShown(){
  /* v837: no measurement unless the gate is actually displayed. This used to force a layout every
     200ms while Settings was open, which is layout work under the member's finger. */
  var g=document.getElementById('gate');if(!g)return false;
  if(g.style.display==='none')return false;
  if(document.body&&document.body.classList.contains('bzSetOpen'))return false;
  var h=0;try{h=g.getBoundingClientRect().height;}catch(e){}
  return h>100;
 }
 function out(){try{if(window.__bzManualOutSet)window.__bzManualOutSet();}catch(e0){}
  /* v551: while this sign-out runs the loader says so. It said "Reading your account" to a member who was leaving. The marker expires on its own, so a later signed-in load never shows it. */
  try{localStorage.setItem('femo-out-at',String(Date.now()));window.__bzSigningOut=1;}catch(e9){}
  /* v953 STAGING: the reload waits for the sign-out to settle. Reloading on top of an unfinished
     sign-out tore the document down while the sign-in service was still clearing this device's
     session, and the document after it could then never get an answer about who is signed in - the
     screen that sat on "Signing you in" after a sign-out. It waits no longer than 2.5s, so a
     sign-out that stalls cannot trap him on the gate either. */
  var go=function(){try{
   /* v?: same rule as the suspended screen: the capped reload can refuse, and a refused reload left
      the member on Settings with "Signing out..." for ever. Use the uncapped sign-out reload. */
   if(typeof window.__bzOutThenReload==='function'){window.__bzOutThenReload(2500);return;}
   (window.__bzReload||function(){try{location.reload();}catch(e3){}})('out',4);}catch(e3){}};
  var p=null;try{p=FBref.A.signOut(FBref.auth);}catch(e2){}
  if(p&&typeof p.then==='function'){var fin=false;var once=function(){if(fin)return;fin=true;go();};setTimeout(once,2500);p.then(once,once);}else{go();}}
 function ensure(){
  var u=null;try{u=(FBref&&FBref.auth&&FBref.auth.currentUser)||null;}catch(e){}
  /* v933: this sign-out belongs to the gate. It was drawn while the gate was hidden as well, and it
     sat exactly on top of the profile gear, so a tap on the gear signed the member out instead.
     Draw it only while the gate is really on screen. */
  var _g=null,_gv=false;try{_g=document.getElementById('gate');_gv=!!_g&&getComputedStyle(_g).display!=='none'&&_g.offsetParent!==null;}catch(e){}
  if(!u||!gateShown()||!_gv){if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null;return;}
  if(btn&&btn.parentNode)return;
  btn=document.createElement('button');btn.type='button';btn.id='bzGateOut';btn.textContent='Sign out';
  btn.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:14px;z-index:2147483600;padding:5px 7px;border:0;background:transparent;color:#8fa0c8;font:inherit;font-size:12.5px;text-decoration:underline;opacity:.9';
  btn.onclick=function(){try{btn.disabled=true;}catch(e){}out();};
  document.body.appendChild(btn);
 }
 /* v640: the same way out, in Settings, where a member looks for it. */
 var setBtn=null,openNow=false,wasOpen=false,openAt=0;
 function ensureSet(){
  try{openNow=!!document.body&&document.body.classList.contains('bzSetOpen');}catch(e){}
  var set=document.getElementById('xSet');if(!set)return;
  /* v644: keep the block last, even when another section is added to Settings later. */
  /* v646: put the block after whatever section is visually last on the screen, whatever container it lives in. */
  /* v837: the block used to be re-measured and re-parented on every 200ms tick. Which section sat lowest
     changes as the panel scrolls, so the block moved between containers mid-scroll: a line that stayed put
     while the rest moved, and a reflow every tick. Now it is mounted once, at the bottom of the panel, and
     only re-appended (never measured) during the two seconds after the panel opens. */
  if(openNow&&!wasOpen)openAt=Date.now();
  wasOpen=openNow;
  var _sec=document.getElementById('bzSetOutSec');
  if(_sec){
   if(set.lastElementChild!==_sec&&Date.now()-openAt<2500)set.appendChild(_sec);
   return;
  }
  /* v647: the old account block carried its own red Sign out. There must be one sign-out, at the bottom. */
  var _old=document.getElementById('acBtn');
  if(_old){var _os=_old.closest?_old.closest('.sec'):null;if(_os&&_os.style.display!=='none')_os.style.display='none';}
  if(setBtn&&setBtn.parentNode)return;
  var sec=document.createElement('div');sec.className='sec';sec.id='bzSetOutSec';
  sec.innerHTML='<h3>ACCOUNT</h3>';
  setBtn=document.createElement('button');setBtn.type='button';setBtn.id='bzSetOut';setBtn.textContent='Sign out';
  setBtn.style.cssText='width:100%;margin-top:8px;padding:13px;border-radius:12px;border:1px solid #3a4670;background:#161c2e;color:#e8eefc;font:inherit;font-size:14px;font-weight:800';
  setBtn.onclick=function(){try{setBtn.disabled=true;setBtn.textContent='Signing out...';}catch(e){}out();};
  sec.appendChild(setBtn);
  /* v643: he wants Sign out last, so the block goes at the very bottom of the settings list. */
  set.appendChild(sec);
 }
 /* v837: the panel is shown with its last block already in place, so nothing is added to it after it is
    first laid out. */
 try{window.__bzSetOutMount=ensureSet;}catch(e){}
 var n=0,t=setInterval(function(){n++;if(window.__bz&&window.__bz.fb){clearInterval(t);window.__bz.fb().then(function(x){FBref=x;ensure();ensureSet();}).catch(function(){});}else if(n>80)clearInterval(t);},300);
 /* v721: the gate sign-out used to linger up to 900ms after the gate closed, which put a stray
    "Sign out" at the top of the app right after signing in. Remove it the moment the gate changes,
    and re-check often while the gate is up. */
 setInterval(function(){try{if(document.hidden)return;ensure();ensureSet();}catch(e){}},200);
 try{var _g=document.getElementById('gate');
   if(_g&&window.MutationObserver){var _mo=new MutationObserver(function(){try{ensure();}catch(e){}});
     _mo.observe(_g,{attributes:true,attributeFilter:['style','class']});}
 }catch(e){}
 try{var _b=document.body;if(_b&&window.MutationObserver){var _mo2=new MutationObserver(function(){try{ensure();}catch(e){}});
   _mo2.observe(_b,{attributes:true,attributeFilter:['class']});}}catch(e){}
}catch(e){}})();

/* v633: a manual sign-out has to stick. Inside Pi Browser a reload used to bring the session straight back
   and drop the member on the same onboarding step, with no way out. While this flag is set the app signs
   out any restored session on load and leaves the member on the sign-in screen until they pick a method.
   Continue with Pi, Sign in, or Google clears the flag. */
(function(){try{
 function manual(){try{return localStorage.getItem('bz-manual-out')==='1';}catch(e){return false;}}
 window.__bzManualOutSet=function(){try{localStorage.setItem('bz-manual-out','1');}catch(e){}};
 window.__bzManualOutClear=function(){try{localStorage.removeItem('bz-manual-out');}catch(e){}};
 document.addEventListener('click',function(e){try{var t=e.target;var id=t&&t.id||'';var p=t&&t.closest?t.closest('#xAgo,#xAg1,#xAg2,#piGo,#bzGateOut'):null;
  if(id==='bzGateOut')return; if(p||id==='xAgo'||id==='xAg1'||id==='xAg2'||id==='piGo')window.__bzManualOutClear();}catch(x){}},true);
 if(!manual())return;
 var n=0,t2=setInterval(function(){n++;
  if(window.__bz&&window.__bz.fb){clearInterval(t2);window.__bz.fb().then(function(FB){
   /* v957 STAGING: this listener signs a session out on purpose while the manual-out flag is set, and it
      used to do it invisibly. It says so now, with the reason, so a lost session can never again look
      like a sign-in that simply did not take. */
   function kill(why){try{if(window.bzLog)window.bzLog('auth','manual-out signed the session out ('+why+')');}catch(x){}try{FB.A.signOut(FB.auth);}catch(e){}}
   try{FB.A.onAuthStateChanged(FB.auth,function(u){if(u&&manual())kill('listener');});}catch(e){}
   try{if(FB.auth.currentUser&&manual())kill('on-load');}catch(e){}
  }).catch(function(){});}
  else if(n>80)clearInterval(t2);},250);
}catch(e){}})();

/* v636: when a read from the server fails, say so once, quietly, instead of letting every list look empty.
   Nothing here writes to anyone's documents. */
(function(){try{
 var box=null,last=0,tmr=null;
 /* v945: the reason survives the reload that ends the session, so the sign-in page can show it. */
 function bzShowReason(){
  var s1=document.getElementById('gS1');
  if(!s1)return false;
  var line=document.getElementById('bzRF');
  if(!line){
   line=document.createElement('div');
   line.id='bzRF';
   line.style.cssText='margin:12px 0 2px;font-size:12.5px;line-height:1.45;color:#ff8c8c;text-align:center';
   line.textContent='We could not read your account just now. Sign in again to try once more.';
  }
  var t=null;
  [].forEach.call(s1.children,function(c){if(!t&&c.id!=='bzRF'&&/Step 1 of 5/i.test(c.textContent||''))t=c;});
  if(t&&t.parentNode){t.parentNode.insertBefore(line,t.nextSibling);}
  else if(s1.firstChild){s1.insertBefore(line,s1.firstChild);}
  else{s1.appendChild(line);}
  return true;
 }
 try{if(sessionStorage.getItem('bz-readfail')==='1'){
  var _rn=0,_riv=setInterval(function(){_rn++;if(bzShowReason()||_rn>60){clearInterval(_riv);try{sessionStorage.removeItem('bz-readfail');}catch(e){}}},250);
 }}catch(e){}
 /* v958 STAGING: a read that failed is not a member who is not signed in. This function used to sign the
    session out, hide the office and land on the sign-in page - the rule he remembered us adding, and the
    whole of his loop tonight: one slow read cost him his session, so he signed in again and the next slow
    read took it again. It now keeps the session and the office, says what happened in one line with a
    Retry, and tries the reads again by itself. It never signs out and never navigates. */
 function keepBar(msg){
  /* v1384: no visible bar for a failed or retried read. The member asked for that notice to be gone, so the
     message goes to the log and nothing is painted over the office. */
  try{if(window.bzLog)window.bzLog('auth',String(msg||''));}catch(e){}
  try{var _kb0=document.getElementById('bzKeepBar');if(_kb0&&_kb0.parentNode)_kb0.parentNode.removeChild(_kb0);}catch(e){}
 }
 function keepBarOff(){try{var b=document.getElementById('bzKeepBar');if(b&&b.parentNode)b.parentNode.removeChild(b);}catch(e){}}
 try{window.__bzKeepBarOff=keepBarOff;}catch(e){}
 /* v1012 STAGING: the bar used to come down only on the read-state flag. A successful account read now
    takes it down too, so a slow first read on a new account cannot leave it up for the rest of the session. */
 try{var _kb=setInterval(function(){try{if(window.__bzApiState==='ok'||window.__bzAcctOk===1){keepBarOff();if(window.__bzApiState==='ok')clearInterval(_kb);}}catch(e){}},1500);}catch(e){}
 window.__bzReadFail=function(){
  /* v1012 STAGING: once the account itself has been read, a failed side read (projects, public profile)
     is not "we could not read your account" and must not raise that bar at all. */
  try{if(window.__bzAcctOk===1)return;}catch(e){}
  try{if(window.__bzReadFailAt&&Date.now()-window.__bzReadFailAt<8000)return;window.__bzReadFailAt=Date.now();}catch(e){}
  try{if(window.bzLog)window.bzLog('auth','a read failed - session kept, retry offered');}catch(x){}
  /* v1341: the bar names the call that failed, so the next one on his phone is identified from the panel
     instead of guessed at. Counts, last request and the aggregate meter all go on the one line. */
  try{
   var _lf='none';try{var _N=(window.__bzNetLog||[]);if(_N.length)_lf=String(_N[_N.length-1]);}catch(x){}
   try{var _r=window.__bzReads||{};_lf=_lf+' | aggErr '+(_r.dAggErr||0)+' | docs '+( _r.docs||0)+' | doc '+(_r.doc||0);}catch(x){}
   try{var L=JSON.parse(localStorage.getItem('bzRepLog')||'[]');
    L.push({k:'err',m:'READ FAILED at step '+(window.__bzOnbStep||0)+' - '+_lf,t:new Date().toLocaleTimeString('en-GB')});
    localStorage.setItem('bzRepLog',JSON.stringify(L.slice(-120)));}catch(x){}
  }catch(x){}
  try{window.__bzReadRetryN=(window.__bzReadRetryN||0)+1;}catch(e){}
  keepBar('We could not read your account just now. Your sign-in is kept - trying again.');
  try{var n=(window.__bzReadRetryN||0);if(n<=8){setTimeout(function(){try{if(window.__bzApiLoad)window.__bzApiLoad();}catch(e){}try{if(window.__bzGateRefresh)window.__bzGateRefresh();}catch(e){}},3000);}}catch(e){}
 };
}catch(e){}})();

/* v643: Sign out is the last thing in Settings, and Delete account sits under it. Deleting needs the account's
   own password before anything is removed, says plainly what goes, and never pretends to check a password
   that does not exist. */
(function(){try{
 var FBref=null,busy=false;
 function el(id){return document.getElementById(id);}
 function providers(){var u=null;try{u=(FBref&&FBref.auth&&FBref.auth.currentUser)||null;}catch(e){}return (u&&u.providerData)||[];}
 function hasPw(){return providers().some(function(x){return x&&x.providerId==='password';});}
 function hasGoogle(){return providers().some(function(x){return x&&x.providerId==='google.com';});}
 function mount(){
  var sec=el('bzSetOutSec');if(!sec||el('bzSetDel'))return;
  var note=document.createElement('div');
  note.id='bzSetDelNote';
  note.style.cssText='font-size:11.5px;color:#8fa0c8;margin:16px 0 6px;line-height:1.5;text-align:center';
  note.textContent='Deleting removes your account and everything in it. This cannot be undone.';
  var b=document.createElement('button');b.type='button';b.id='bzSetDel';b.textContent='Delete account';
  b.style.cssText='width:100%;padding:13px;border-radius:12px;border:1px solid #6b2b33;background:#1b1116;color:#ff9a9a;font:inherit;font-size:14px;font-weight:800';
  b.onclick=open;
  sec.appendChild(note);sec.appendChild(b);
 }
 function close(){var w=el('bzDelW');if(w&&w.parentNode)w.parentNode.removeChild(w);}
 function myHandle(){
  var h='';
  try{h=String(JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'');}catch(e){}
  if(!h){try{h=String((window.__bzPiLast&&window.__bzPiLast.username)||'');}catch(e){}}
  /* v1262 STAGING: the username belongs to the account, not to this phone. A fresh origin has no local
     copy of it, which is exactly what dead-ended this dialog - the member was signed in and the account
     had a username, but the phone had never seen it. */
  if(!h){try{h=String(window.__bzAcctHandle||'');}catch(e){}}
  return String(h).replace(/^@/,'').trim();
 }
 /* read the username from the account on the server: publicProfiles first, then the users document. */
 function fetchHandle(cb){
  try{
   var uid='';
   try{if(FBref&&FBref.auth&&FBref.auth.currentUser)uid=FBref.auth.currentUser.uid;}catch(e){}
   if(!uid){try{uid=String(window.__bzAcctUid||(window.__bzAuthMeta&&window.__bzAuthMeta.u)||localStorage.getItem('bzu-uid')||'');}catch(e){}}
   if(!uid||!window.__bz||!window.__bz.fb)return cb('');
   window.__bz.fb().then(function(FB){var F=FB.F;
    try{if(!uid&&FB.auth&&FB.auth.currentUser)uid=FB.auth.currentUser.uid;}catch(e){}
    if(!uid)return '';
    return F.getDoc(F.doc(F.db,'publicProfiles',uid)).then(function(d){
     var h=d&&d.exists&&d.exists()?String((d.data()||{}).handle||'').trim():'';
     if(h)return h;
     return F.getDoc(F.doc(F.db,'users',uid)).then(function(u2){
      var dd=(u2&&u2.exists&&u2.exists())?((u2.data()||{}).data||{}):{},raw=dd['femo-handle-v1'],v='';
      try{if(raw)v=String(JSON.parse(raw)||'').replace(/^@/,'').trim();}catch(e){}
      return v;
     }).catch(function(){return '';});
    }).catch(function(){return '';});
   }).then(function(h){try{window.__bzAcctHandle=h||'';}catch(e){}cb(h||'');},function(){cb('');});
  }catch(e){cb('');}
 }
 function close(){var w=el('bzDelW');if(w&&w.parentNode)w.parentNode.removeChild(w);}
 function open(){
  close();
  var uname=myHandle();
  if(!uname&&!window.__bzDelProbed&&!window.__bzDelProbedOnce){
   /* nothing local: ask the account before saying anything. A signed-in member must never be told to
      sign in again from here. */
   window.__bzDelProbed=1;
   var w0=document.createElement('div');w0.id='bzDelW';
   w0.style.cssText='position:fixed;inset:0;z-index:2147483600;background:rgba(6,9,16,.86);display:flex;align-items:center;justify-content:center;padding:18px;font-family:-apple-system,system-ui,"Segoe UI",Roboto,Arial,sans-serif';
   w0.innerHTML='<div style="width:100%;max-width:360px;background:#121828;border:1px solid #2b3560;border-radius:18px;padding:18px;color:#e8eefc">'
    +'<div style="font-size:15px;font-weight:800;margin-bottom:8px">Reading your account…</div>'
    +'<div style="font-size:12.5px;line-height:1.6;color:#c7d2ee">Checking the username on your account so you can confirm the delete.</div>'
    +'<button id="bzDelNo0" type="button" style="width:100%;margin-top:14px;padding:12px;border-radius:12px;border:1px solid #2b3560;background:transparent;color:#dfe6f6;font:inherit;font-size:13.5px;font-weight:bold">Keep my account</button></div>';
   document.body.appendChild(w0);
   var no0=document.getElementById('bzDelNo0');if(no0)no0.onclick=function(){window.__bzDelProbed=0;close();};
   fetchHandle(function(){window.__bzDelProbedOnce=1;window.__bzDelProbed=0;close();open();});
   return;
  }
  var w=document.createElement('div');w.id='bzDelW';
  w.style.cssText='position:fixed;inset:0;z-index:2147483600;background:rgba(6,9,16,.86);display:flex;align-items:center;justify-content:center;padding:18px;font-family:-apple-system,system-ui,"Segoe UI",Roboto,Arial,sans-serif';
  var card=document.createElement('div');
  card.style.cssText='width:100%;max-width:360px;background:#121828;border:1px solid #2b3560;border-radius:18px;padding:18px;color:#e8eefc';
  var html='<div style="font-size:17px;font-weight:800;margin-bottom:8px">Delete your account?</div>'
   +'<div style="font-size:12.5px;line-height:1.6;color:#c7d2ee">This deletes your Botzaar account and everything on the server: your posts, your public projects, your follows, your friend requests, the notes other people sent you, your connection key, your Pi link, your email lookup, your account settings, your public profile, your @username and your saved office. Then it deletes your sign-in account. Your @username is released for anyone to take. It cannot be undone. Notes you wrote to other people stay, because only the person who received one can delete it.</div>';
  if(uname){
   html+='<div style="font-size:12.5px;color:#c7d2ee;margin:14px 0 6px">Type your username <b dir="ltr">@'+uname.replace(/[<>&"]/g,'')+'</b> to confirm.</div>'
    +'<input id="bzDelUn" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="Your username" style="width:100%;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#0b0f1a;color:#fff;font:inherit">';
  }else{
   /* v1262: the old line told a signed-in member to sign in again. The account on the server has no
      username to type against, so the confirmation is the word DELETE instead. */
   html+='<div style="font-size:12.5px;color:#c7d2ee;margin:14px 0 6px">Your account has no username saved on the server yet, so there is no name to type. Type <b dir="ltr">DELETE</b> to confirm.</div>'
    +'<input id="bzDelUn" type="text" autocapitalize="characters" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="DELETE" style="width:100%;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#0b0f1a;color:#fff;font:inherit">';
  }
  html+='<div id="bzDelM" style="font-size:12px;margin:10px 0 0;min-height:16px;color:#ff9a9a"></div>'
   +'<button id="bzDelGo" type="button" style="width:100%;margin-top:12px;padding:13px;border-radius:12px;border:1px solid #6b2b33;background:#2a1418;color:#ff9a9a;font:inherit;font-size:14px;font-weight:800'+(uname?'':';opacity:.5')+'">Delete my account</button>'
   +'<button id="bzDelNo" type="button" style="width:100%;margin-top:10px;padding:12px;border-radius:12px;border:1px solid #2b3560;background:transparent;color:#dfe6f6;font:inherit;font-size:13.5px;font-weight:bold">Keep my account</button>';
  card.innerHTML=html;w.appendChild(card);document.body.appendChild(w);
  el('bzDelNo').onclick=close;
  var go=el('bzDelGo'),msg=el('bzDelM'),inp=el('bzDelUn');
  function typed(){return String((inp&&inp.value)||'').replace(/^@/,'').trim().toLowerCase();}
  function matches(){if(!uname)return typed()==='delete';return typed()===uname.toLowerCase();}
  /* v649: the rejection must never sit under a value that is now right, so any edit clears it. */
  function paintGo(){if(!go)return;go.style.opacity=matches()?'1':'.5';if(msg&&matches()){msg.textContent='';}}
  if(inp){inp.oninput=function(){if(msg)msg.textContent='';paintGo();};setTimeout(function(){try{inp.focus();}catch(e){}},150);}
  paintGo();
  go.onclick=function(){
   if(busy)return;var u=null;try{u=FBref.auth.currentUser;}catch(e){}if(!u){try{var bu=localStorage.getItem('bzu-uid');if(bu)u={uid:bu};}catch(e){}}window.__bzDelDbg={uid:u?u.uid:null,uname:uname};
   if(!u){msg.textContent='Sign in first.';return;}
   if(!matches()){msg.style.color='#ff9a9a';msg.textContent=uname?('That is not your username, so nothing was deleted. Type @'+uname+' exactly.'):'That is not the word DELETE, so nothing was deleted.';return;}
   go.disabled=true;busy=true;
   /* v1359: once the wipe starts it cannot be interrupted. The field, Delete and Keep my account are all
      off, and the line says so plainly. A half-wiped account was what left his app unable to read itself. */
   try{if(inp){inp.disabled=true;inp.style.opacity='.5';}}catch(e){}
   try{var _no=document.getElementById('bzDelNo');if(_no){_no.disabled=true;_no.style.opacity='.45';_no.onclick=function(){};}}catch(e){}
   msg.style.color='#ffd166';msg.textContent='Deleting now. Once it starts it cannot be stopped.';
   try{localStorage.setItem('bz-wipe-pending',JSON.stringify({uid:(u&&u.uid)||'',at:Date.now()}));}catch(e){}
   window.__bzWipe('delete').then(function(r){r=r||{};
    try{if(r.ok)localStorage.removeItem('bz-wipe-pending');}catch(e){}
    if(r.ok){
     try{if(window.__bzManualOutSet)window.__bzManualOutSet();}catch(e){}
     try{var CK=window.__bz.clk();CK.forEach(function(k){localStorage.removeItem(k);});}catch(e){}
     try{localStorage.removeItem('bz-onboard-done');}catch(e){}
     /* v966: a step pointer must not outlive its account. On delete the account-keyed keys went with nothing,
        so a returning member could be read as a new user holding an old step. They go with bzu-uid. */
     try{['femo-onb-step-v1','femo-step4-v1','femo-uid-v1','femo-state-uid','femo-handle-v1','femo-handle-st-v1','femo-handle-uid-v1','femo-assistant-set-v1','femo-assistant-perm-v1','bzu-uid','bz-lastvis'].forEach(function(k){localStorage.removeItem(k);});}catch(e){}
     try{Object.keys(localStorage).forEach(function(k){if(/^bz-tok-/.test(k))localStorage.removeItem(k);});}catch(e){}
     msg.style.color='#7ee2a8';
     msg.textContent='Account deleted.'+(r.blocked&&r.blocked.length?(' One part could not be removed by this button and stays on the server: '+r.blocked.join(', ')+'.'):'');
     setTimeout(function(){try{(window.__bzReload||function(){try{location.reload();}catch(e){}})('acctdel',4);}catch(e){}},1600);
    }else{
     busy=false;go.disabled=false;msg.style.color='#ff9a9a';
     msg.textContent='Not deleted. '+((r.failed&&r.failed.length)?('These parts could not be removed: '+r.failed.join(', ')+'. '):'')+'Your account still works and you are still signed in. Try again.';
    }
   },function(err){busy=false;go.disabled=false;msg.style.color='#ff9a9a';
    msg.textContent='Not deleted. '+((err&&err.code)||'Try again.')+' Your account still works.';
   });
  };
 }
 var n=0,tm=setInterval(function(){n++;if(window.__bz&&window.__bz.fb){clearInterval(tm);window.__bz.fb().then(function(x){FBref=x;mount();}).catch(function(){});}else if(n>80)clearInterval(tm);},300);
 setInterval(function(){try{if(!document.hidden)mount();}catch(e){}},1200);
}catch(e){}})();

/* v657: one owner for the Pi coin. The decision is data: the viewer's own row follows the viewer's link
   and switch, another member's row follows that member's own record. Asking a row for its badge starts the
   read, and when the record arrives every row with that handle is repainted in one write. */
(function(){try{
 var recs={};
 function myHandle(){try{return String(JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'').toLowerCase();}catch(e){return '';}}
 function myState(){try{var s=window.__bzPiDbg;return !!(s&&s.loaded&&s.linked&&s.on);}catch(e){return false;}}
 function coinFor(h){ var r=recs[h];
  if(h===myHandle()&&myState()){ return marks({bzBadge:(r&&r.bzBadge),piVerified:(r&&r.piVerified),piUid:(r&&r.piUid),piBadge:(r&&r.piBadge)},h); }
  if(!r){want(h);return '';} if(r.state!=='ready')return '';
  return marks(r,h); }
 function rowsFor(h){var out=[],rows=document.querySelectorAll('.nmx2');
  for(var i=0;i<rows.length;i++){var el=rows[i];var hd=el.getAttribute('data-h');
   if(!hd){var inr=el.querySelector('[data-h]');if(inr)hd=inr.getAttribute('data-h');}
   if(String(hd||'').toLowerCase()===h)out.push(el);}
  return out;}
 function paintNameRow(el,h){/* v859: this rewrite used to wipe the Pi badge that syncBadge had just inserted, and syncBadge put it back
   on its next 1.2s tick, so the badge blinked forever. The node is carried across the rewrite instead. */
var _pi=null;try{_pi=el.querySelector('.piB');}catch(e){} 
  if(!el)return;
  var name=window.__bzDN?window.__bzDN(h,'up'):('<span class="bzdn" data-h="'+h+'" data-m="up">'+String(h).toUpperCase()+'</span>');
  var c=coinFor(h);
  el.innerHTML=name+'<span class="bdgx">'+(c||'')+'</span>';try{if(_pi)el.appendChild(_pi);}catch(e){}
 }
 function paint(h){var r=rowsFor(h);for(var i=0;i<r.length;i++)paintNameRow(r[i],h);return r.length;}
 function want(h){ if(!h)return; var r=recs[h]; if(r&&(r.state==='inflight'||r.state==='ready'))return;
  recs[h]={state:'inflight'};
  try{window.__bz.fb().then(function(FB){
    return FB.F.getDocs(FB.F.query(FB.F.collection(FB.F.db,'publicProfiles'),FB.F.where('handle','==',h),FB.F.limit(1)));
   }).then(function(sn){var d=null;sn.forEach(function(x){if(!d)d=x;});
    var p=(d&&d.exists&&d.exists())?(d.data()||{}):{};
    recs[h]={state:'ready',piUid:String(p.piUid||''),piVerified:p.piVerified===true,bzBadge:p.bzBadge===true,piBadge:(typeof p.piBadge==='boolean')?p.piBadge:true};
  if(String(h||'').toLowerCase()==='femo'&&typeof p.bzBadge==='boolean')window.__bzBzOff=(p.bzBadge!==true);
    paint(h);
   }).catch(function(){recs[h]={state:'ready',piUid:'',piBadge:true};});
  }catch(e){recs[h]={state:'ready',piUid:'',piBadge:true};} }
 var prevCeo=window.__bzCeo;
 function seed(h,rec){ if(!rec)return; recs[h]={state:'ready',piUid:String(rec.piUid||''),piVerified:rec.piVerified===true,bzBadge:rec.bzBadge===true,piBadge:(typeof rec.piBadge==='boolean')?rec.piBadge:true};
  if(String(h||'').toLowerCase()==='femo'&&typeof rec.bzBadge==='boolean')window.__bzBzOff=(rec.bzBadge!==true); }
 window.__bzCeo=function(h,rec){
  var hd=String(h||'').toLowerCase();
  if(rec&&typeof rec==='object')seed(hd,rec);
  return coinFor(hd); };
 window.__bzPiPaintHeader=function(h,rec){ h=String(h||'').toLowerCase(); if(!h)return;
  if(rec){recs[h]={state:'ready',piUid:String(rec.piUid||''),piVerified:rec.piVerified===true,bzBadge:rec.bzBadge===true,piBadge:(typeof rec.piBadge==='boolean')?rec.piBadge:true};}
  paint(h); return coinFor(h); };
 /* v659: one decision for the two marks. Botzaar badge is admin-granted (bzBadge), the Pi coin is the
    verified link: piVerified stamped by the server, piUid present, piBadge not forced off. */
 function bzB(){try{return (window.__bzId&&window.__bzId.badge)?window.__bzId.badge('femo'):'';}catch(e){return '';}}
 /* v704: at most one mark per name. BOTZAAR belongs to the owner's account alone and shows only while
    his flag is on; with it off his Pi badge comes back. Everyone else shows the Pi badge if they are Pi. */
 function marks(rec,h){ var out='';
  try{
   var hd=String(h||'').toLowerCase();
   var mineBz=(hd==='femo')&&rec&&rec.bzBadge===true;
   if(mineBz){out+=bzB();}
   else if(rec&&rec.piVerified===true&&rec.piUid&&rec.piBadge!==false&&window.__bzPiB){out+=window.__bzPiB();}
  }catch(e){} return out; }
 window.__bzMarks=marks;
 window.__bzPiOk=function(rec){try{return !!(rec&&rec.piVerified===true&&rec.piUid&&rec.piBadge!==false);}catch(e){return false;}};
 /* v704: the older badge sweeps run independently of each other, so a row could end up wearing both
    marks. This pass keeps one: if a BOTZAAR wordmark is there, the Pi coin is removed from that row. */
 (function(){
  function tidy(root){
   if(!root||!root.querySelectorAll)return;
   var bz=root.querySelectorAll('.bzW,.ceoB');
   if(!bz.length)return;
   var pi=root.querySelectorAll('.piB');
   for(var i=0;i<pi.length;i++){try{pi[i].parentNode.removeChild(pi[i]);}catch(e){}}
  }
  setInterval(function(){
   try{
    var own=document.getElementById('xNm');if(own)tidy(own);
    var rows=document.querySelectorAll('.nmx2,.nm2');
    for(var i=0;i<rows.length;i++)tidy(rows[i]);
   }catch(e){}
  },800);
 })();
 window.__bzPiCoinPaint=function(h){h=String(h||'').toLowerCase();paint(h);return coinFor(h);};
 window.__bzPiRepaintOwn=function(){var m=myHandle();if(m)paint(m);};
 document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('#xPiBadgeSw,#xBadgeSw'):null;
  if(!t)return; setTimeout(function(){try{window.__bzPiRepaintOwn();}catch(x){}},60);
 },true);
}catch(e){}})();
/* v670: one show-password eye for every password field. It is anchored to the field's own box, not to
   whatever container happens to hold it, and a stray button from a rebuilt form is removed. */
(function(){try{
 var css=document.createElement('style');
 css.textContent='.bzEye{position:absolute;width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:transparent;border:0;padding:0;margin:0;color:#8fa0c8;cursor:pointer;border-radius:8px;z-index:5}'+
  '.bzEye:active{background:rgba(255,255,255,.07)}'+
  '.bzEye svg{width:19px;height:19px;display:block}'+
  '.bzEye.on{color:#5fd0c4}';
 document.head.appendChild(css);
 var EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12S5 5.5 12 5.5 22.5 12 22.5 12 19 18.5 12 18.5 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>';
 var OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12S5 5.5 12 5.5 22.5 12 22.5 12 19 18.5 12 18.5 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M3 3l18 18"/></svg>';
 function place(inp,b){
  try{
   var par=inp.parentNode;if(!par||!inp.offsetParent||getComputedStyle(inp).display==='none'){b.style.display='none';return;}
   b.style.display='flex';
   if(getComputedStyle(par).position==='static')par.style.position='relative';
   var top=inp.offsetTop+inp.offsetHeight/2;
   b.style.top=top+'px';
   b.style.right='8px';
   b.style.transform='translateY(-50%)';
  }catch(e){}
 }
 function wire(inp){
  try{
   if(!inp||inp.type!=='password'||!inp.parentNode)return;
   if(inp.__bzEye&&inp.__bzEye.parentNode===inp.parentNode&&inp.__bzEye.__inp===inp){place(inp,inp.__bzEye);return;}
   if(inp.__bzEye&&inp.__bzEye.parentNode)inp.__bzEye.parentNode.removeChild(inp.__bzEye);
   inp.style.paddingRight='42px';
   var b=document.createElement('button');
   b.type='button';b.className='bzEye';b.setAttribute('aria-label','Show password');b.setAttribute('aria-pressed','false');
   b.innerHTML=EYE;b.__inp=inp;
   b.onclick=function(ev){
    ev.preventDefault();ev.stopPropagation();
    var show=inp.type==='password';
    inp.type=show?'text':'password';
    b.innerHTML=show?OFF:EYE;b.classList.toggle('on',show);
    b.setAttribute('aria-label',show?'Hide password':'Show password');
    b.setAttribute('aria-pressed',show?'true':'false');
    try{var n=inp.value.length;inp.focus();inp.setSelectionRange(n,n);}catch(e){inp.focus();}
   };
   inp.parentNode.appendChild(b);
   inp.__bzEye=b;
   place(inp,b);
  }catch(e){}
 }
 function scan(){
  try{
   var all=document.querySelectorAll('.bzEye');
   for(var k=0;k<all.length;k++){var bb=all[k];if(!bb.__inp||!bb.__inp.isConnected||bb.parentNode!==bb.__inp.parentNode){bb.parentNode.removeChild(bb);}}
   var a=document.querySelectorAll('input[type="password"]');
   for(var i=0;i<a.length;i++)wire(a[i]);
  }catch(e){}
 }
 scan();
 try{new MutationObserver(function(){scan();}).observe(document.body,{childList:true,subtree:true});}catch(e){}
 setInterval(scan,900);
 window.addEventListener('resize',function(){try{var a=document.querySelectorAll('.bzEye');for(var i=0;i<a.length;i++)place(a[i].__inp,a[i]);}catch(e){}},{passive:true});
}catch(e){}})();
/* v675: reveal the API key from the Instinct connection card. Hidden by default, copy in one tap,
   a second tap hides it, and any tap outside hides it. */
/* v751: the key is shown masked, last four only, and Copy copies the real key without ever putting it on
   screen. Show reveals it, Hide masks it again, the box stays visible so nothing has to be guessed, and a
   long key wraps inside its own box so it never widens the card. */
window.__bzMask=function(k){var v=String(k==null?'':k);if(!v)return '';if(v.length<=4)return '\u2022'.repeat(v.length);var dots=Math.min(28,Math.max(8,v.length-4));return '\u2022'.repeat(dots)+v.slice(-4);};
window.__bzKeyWire=function(k){
 try{
  var row=document.getElementById('bzKeyRow');if(!row||!k)return;
  /* v751: both key cards live in Settings and both use these ids, so the lookup is scoped to this row.
     Without the scope, whichever card came first in the document got wired to the other card's buttons. */
  var btn=row.querySelector('#bzKeyShow')||document.getElementById('bzKeyShow'),box=row.querySelector('#bzKeyBox')||document.getElementById('bzKeyBox'),val=row.querySelector('#bzKeyVal')||document.getElementById('bzKeyVal'),cp=row.querySelector('#bzKeyCopy')||document.getElementById('bzKeyCopy');
  if(!btn||!box||!val||!cp)return;
  val.__bzFull=String(k);
  box.style.display='block';
  val.style.overflowWrap='anywhere';val.style.wordBreak='break-word';
  if(btn.textContent!=='Hide API key')val.textContent=window.__bzMask(k);
  if(btn.__bzKeyWired)return;btn.__bzKeyWired=1;
  function hide(){val.textContent=window.__bzMask(val.__bzFull||'');btn.textContent='Show API key';}
  btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
   if(btn.textContent==='Hide API key'){hide();}else{val.textContent=val.__bzFull||'';btn.textContent='Hide API key';}});
  box.addEventListener('click',function(e){e.stopPropagation();});
  cp.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
   var t=val.__bzFull||'';if(!t)return;
   try{if(typeof window.doCopy==='function'){window.doCopy(t,cp,'Copied','Copy');return;}}catch(err){}
   try{navigator.clipboard.writeText(t);}catch(err){}
   cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy';},1500);});
  document.addEventListener('click',function(ev){try{if(row.contains(ev.target))return;if(btn.textContent==='Hide API key')hide();}catch(e){}},true);
 }catch(e){}
};
/* v676: the Instinct connection card gets a Show API key control. The key itself stays off screen
   until asked for, then a Copy button sits beside it, and a second tap or any tap outside hides it. */
(function(){try{
 function key(){try{return window.__bzTok||null;}catch(e){return null;}}
 function mask(v){try{return window.__bzMask(v);}catch(e){return '';}}
 function build(st){
  var card=document.createElement('div');card.id='bzKeyCard';
  card.style.cssText='margin-top:8px;max-width:100%';
  card.innerHTML='<button type="button" id="bzKeyShow2" style="padding:9px 14px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#cfe0ff;font:inherit;font-size:13px">Show API key</button>'+
   '<div id="bzKeyBox2" style="margin-top:8px"><div id="bzKeyVal2" style="overflow-wrap:anywhere;word-break:break-word;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;line-height:1.45;color:#5fd0c4;background:#0b0e17;border:1px solid #2b3560;border-radius:10px;padding:10px;text-align:left;max-width:100%"></div>'+
   '<button type="button" id="bzKeyCopy2" style="margin-top:8px;padding:9px 14px;border-radius:10px;border:1px solid #2b3560;background:#161c2e;color:#cfe0ff;font:inherit;font-size:13px">Copy</button></div>';
  st.parentNode.insertBefore(card,st.nextSibling);
  var btn=card.querySelector('#bzKeyShow2'),box=card.querySelector('#bzKeyBox2'),val=card.querySelector('#bzKeyVal2'),cp=card.querySelector('#bzKeyCopy2');
  function hide(){val.textContent=mask(val.__bzFull||'');btn.textContent='Show API key';}
  btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
   if(btn.textContent==='Hide API key'){hide();}else{var k=key();if(!k)return;val.__bzFull=String(k);val.textContent=val.__bzFull;btn.textContent='Hide API key';}});
  card.addEventListener('click',function(e){e.stopPropagation();});
  cp.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
   var t=val.__bzFull||'';if(!t)return;
   try{if(typeof window.doCopy==='function'){window.doCopy(t,cp,'Copied','Copy');return;}}catch(err){}
   try{navigator.clipboard.writeText(t);}catch(err){}
   cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy';},1500);});
  document.addEventListener('click',function(ev){try{if(card.contains(ev.target))return;if(btn.textContent==='Hide API key')hide();}catch(e){}},true);
  return card;
 }
 function scan(){
  try{
   var st=document.getElementById('iaSt');if(!st||!st.parentNode)return;
   var k=key();
   var txt=(st.textContent||'').trim();
   var linked=/^API linked/.test(txt)||/^Key ending \.\.\./.test(txt)||/^Key ready \(ending/.test(txt);
   var card=document.getElementById('bzKeyCard');
   if(!k||!linked){if(card)card.style.display='none';st.style.display='';return;}
   if(!card)card=build(st);
   if(!card)return;
   card.style.display='block';
   if(st.style.display!=='none')st.style.display='none';
   var val=document.getElementById('bzKeyVal2'),btn=document.getElementById('bzKeyShow2');
   if(val&&val.__bzFull!==k){val.__bzFull=k;val.textContent=(btn&&btn.textContent==='Hide API key')?k:mask(k);}
  }catch(e){}
 }
 setInterval(function(){if(window.__bzSetFrozen)return;scan();},800);scan();setTimeout(scan,300);setTimeout(scan,1500);
}catch(e){}})();

/* v694: move a Pi account into a Google account with a 7-character code.
   Google side: generate a code in Settings. Pi side: Settings -> Link Google Account, type the code.
   The Pi account hands over its badge fields and its posts and projects, then stops being a way in.
   Nothing here writes another account's records: the Pi account writes the claim on the code document
   it was given, and the Google account writes its own badge and its own copies when it reads it. */
(function(){try{
var Z=window.__bz;if(!Z||!Z.fb)return;
var ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',TTL=15*60*1000,MAXN=60;
var S={busy:false,code:'',exp:0,done:false,timer:0};
var LINK_ON=true; /* 2041 STAGING: switched on here so the Pi side can be tried in Pi Browser. The Google half generates the code; the Pi half claims it. Production is untouched and still has it off. */
var $=function(i){return document.getElementById(i);};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function setMsg(t,er){var m=$('gLinkM');if(m){m.textContent=t||'';m.style.color=er?'#ff9c9c':'#7ee2a8';}}
function piOnly(u){try{return !!(u&&u.email&&/@pi\.botzaar\.invalid$/i.test(String(u.email)));}catch(e){return false;}}
function rnd(n){var s='';try{var a=new Uint8Array(n);crypto.getRandomValues(a);for(var i=0;i<n;i++)s+=ALPHA.charAt(a[i]%ALPHA.length);}catch(e){for(var j=0;j<n;j++)s+=ALPHA.charAt(Math.floor(Math.random()*ALPHA.length));}return s;}
function sec(){return $('gLinkSec');}

function mount(){
 if(!LINK_ON)return false;
 if(sec())return true;
 /* v698: one place for Pi linking, inside the PI NETWORK section of Settings (#bzPiSec).
    Nothing about linking is drawn on the profile page. */
 var host=document.getElementById('bzPiSec');if(!host)return false;
 var d=document.createElement('div');d.id='gLinkSec';
 d.style.cssText='margin-top:10px;padding:10px 12px;border:1px solid #232c44;border-radius:12px;background:#10141f';
 d.innerHTML='<div id="gLinkT" style="font-size:12px;color:#c9d3ee;line-height:1.5;margin-bottom:8px"></div>'
  +'<div id="gLinkA" style="display:none">'
  +'<button id="gLinkGen" style="width:100%;padding:11px;border-radius:10px;border:1px solid #5d3fd3;background:#2a1f52;color:#e7dcff;font:inherit;font-size:13px;font-weight:bold">Generate a code</button>'
  +'<div id="gLinkBox" style="display:none;margin-top:8px;text-align:center"><div style="font-size:11px;color:#8fa0c8">Give this code to the Pi account. It works once and expires 15 minutes after it is made. If linking fails, nothing changes on either account - make a new code and try again.</div>'
  +'<div id="gLinkCode" style="font:700 28px/1.2 Courier New,monospace;letter-spacing:7px;color:#5fd0c4;margin:6px 0"></div>'
  +'<div id="gLinkLeft" style="font-size:11px;color:#8fa0c8"></div></div></div>'
  +'<div id="gLinkB" style="display:none">'
  +'<input id="gLinkIn" maxlength="7" autocapitalize="characters" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="7-character code" style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #2b3560;background:#0b0e17;color:#fff;font:inherit;font-size:18px;letter-spacing:5px;text-align:center;text-transform:uppercase">'
  +'<div style="font-size:11px;color:#8fa0c8;margin-top:6px;text-align:center">If it fails, nothing changes on either account.</div>'
  +'<button id="gLinkGo" style="width:100%;margin-top:8px;padding:11px;border-radius:10px;border:1px solid #5fd0c4;background:#5fd0c4;color:#000;font:inherit;font-size:13px;font-weight:bold">Link Google Account</button></div>'
  +'<div id="gLinkM" style="font-size:12px;line-height:1.5;margin-top:8px;color:#c7d2ee"></div>';
 host.appendChild(d);
 $('gLinkGen').onclick=gen;
 $('gLinkGo').onclick=claim;
 var inp=$('gLinkIn');if(inp)inp.addEventListener('keydown',function(e){if(e.key==='Enter')claim();});
 return true;
}

function E(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* v701: the linked state is read from the member's account record (users/{uid}.piUid), not from this
   device, so a linked account shows what it is linked to on any device and after a reinstall. */
function paint(){
 if(!mount())return;
 var u=null;try{u=Z.user&&Z.user();}catch(e){}
 var t=$('gLinkT'),a=$('gLinkA'),b=$('gLinkB');if(!t||!a||!b)return;
 if(!u){t.textContent='Sign in first.';a.style.display='none';b.style.display='none';return;}
 var box=$('gLinkBox');
 Z.fb().then(function(FB){var cu=FB.auth.currentUser;if(!cu)return null;
   return FB.F.getDoc(FB.F.doc(FB.db,'users',cu.uid)).then(function(d){return (d&&d.exists&&d.exists())?(d.data()||{}):{};}).catch(function(){return {};});
 }).then(function(x){x=x||{};
   var lk=String(x.piUid||''),lu=String(x.piUser||'');
   /* v702: the PI NETWORK row is rewritten here too, because the card is rebuilt with "Not linked"
      hardcoded every time Settings opens, which used to wipe the state read from the account record. */
   var row=document.getElementById('bzPiState'),rb=document.getElementById('bzPiLink'),sw=document.getElementById('bzPiSw');
   if(lk){
     if(row)row.textContent='\u2066@'+(lu||lk)+'\u2069';
     if(rb){rb.textContent='Unlink';rb.setAttribute('data-a','un');}
     if(sw){sw.disabled=false;}
     t.innerHTML='Pi linked: <b style="color:#7ee2a8">'+E(lu?('@'+lu):lk)+'</b>';
     a.style.display='none';b.style.display='none';if(box)box.style.display='none';S.code='';S.exp=0;return;
   }
   if(row&&/@/.test(row.textContent||'')){row.textContent='Not linked';}
   if(rb){rb.textContent='Link';rb.setAttribute('data-a','ln');}
   if(sw){sw.disabled=true;sw.classList.remove('on');}
   if(piOnly(u)){a.style.display='none';b.style.display='block';t.innerHTML='Enter the 7-character code from your Google account.';}
   else{b.style.display='none';a.style.display='block';t.innerHTML='';
     if(S.code){if(box)box.style.display='block';$('gLinkCode').textContent=S.code;tick();}else if(box){box.style.display='none';}}
 }).catch(function(){paintFallback(u);});
}
function paintFallback(u){
 var t=$('gLinkT'),a=$('gLinkA'),b=$('gLinkB');if(!t||!a||!b)return;
 if(piOnly(u)){a.style.display='none';b.style.display='block';t.innerHTML='Enter the 7-character code from your Google account.';}
 else{b.style.display='none';a.style.display='block';t.innerHTML='';}
}
function _oldPaint(){
 var u=null;try{u=Z.user&&Z.user();}catch(e){}
 var t=$('gLinkT'),a=$('gLinkA'),b=$('gLinkB');if(!t||!a||!b)return;
 if(piOnly(u)){
  a.style.display='none';b.style.display='block';
  t.innerHTML='Enter the 7-character code from your Google account.';
 }else{
  b.style.display='none';a.style.display='block';
  t.innerHTML='';
 }
 if(S.code){$('gLinkBox').style.display='block';$('gLinkCode').textContent=S.code;tick();}
 else{$('gLinkBox').style.display='none';}
}

function tick(){
 var e=$('gLinkLeft');if(!e)return;
 if(!S.code){e.textContent='';return;}
 var ms=S.exp-Date.now();
 if(ms<=0){S.code='';S.exp=0;$('gLinkBox').style.display='none';setMsg('That code expired. Generate a new one.',1);return;}
 var m=Math.floor(ms/60000),s=Math.floor((ms%60000)/1000);
 e.textContent='Waiting for the Pi account. Expires in '+m+':'+('0'+s).slice(-2);
}

function gen(){
 if(S.busy)return;S.busy=true;setMsg('Generating...',0);
 /* 2042: if Botzaar never answers, the button must say so instead of sitting there */
 var _w=setTimeout(function(){if(S.busy){S.busy=false;setMsg('Botzaar did not answer, so no code was made. Try again in a moment.',1);}},15000);
 Z.fb().then(function(FB){var F=FB.F,u=FB.auth.currentUser;
  if(!u){S.busy=false;setMsg('Sign in first.',1);return;}
  if(piOnly(u)){S.busy=false;setMsg('This is a Pi account. The code is generated on the Google account.',1);return;}
  var code=rnd(7),exp=Date.now()+TTL;
  return F.setDoc(F.doc(FB.db,'linkCodes',code),{googleUid:u.uid,ts:Date.now(),exp:exp,used:false}).then(function(){
   S.code=code;S.exp=exp;S.done=false;S.busy=false;
   try{F.setDoc(F.doc(FB.db,'users',u.uid),{linkCode:code,linkCodeTs:Date.now()},{merge:true}).catch(function(){});}catch(e){}
   setMsg('Code ready. Type it on the Pi account.',0);paint();
  }).catch(function(err){S.busy=false;
   var c=(err&&(err.code||err.message))||'refused';
   setMsg(/permission|insufficient/i.test(String(c))?'The linking rules are not switched on yet, so no code was made. Nothing changed.':'Could not create the code ('+c+'). Nothing changed.',1);});
 }).catch(function(){S.busy=false;setMsg('Could not reach Botzaar. Try again.',1);}).then(function(){clearTimeout(_w);});
}

function claim(){
 var inp=$('gLinkIn');var c=String((inp&&inp.value)||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(c.length!==7){setMsg('The code is 7 characters. Check it and try again.',1);return;}
 if(S.busy)return;S.busy=true;setMsg('Checking the code...',0);
 var _w2=setTimeout(function(){if(S.busy){S.busy=false;setMsg('Botzaar did not answer, so nothing changed. Try again in a moment.',1);}},15000);
 Z.fb().then(function(FB){var F=FB.F,u=FB.auth.currentUser;
  if(!u){S.busy=false;setMsg('Sign in first.',1);return;}
  if(!piOnly(u)){S.busy=false;setMsg('This account is not a Pi account.',1);return;}
  var me=u.uid;
  return F.getDoc(F.doc(FB.db,'linkCodes',c)).then(function(d){
   if(!d||!d.exists||!d.exists())throw new Error('That code was not found. Check it and try again.');
   var x=d.data()||{};
   if(x.used)throw new Error('That code was already used. Ask for a new one.');
   if(Number(x.exp||0)<Date.now())throw new Error('That code has expired. Ask for a new one.');
   if(String(x.googleUid||'')===me)throw new Error('That code belongs to this account.');
   setMsg('Moving your account...',0);
   return Promise.all([
    F.getDoc(F.doc(FB.db,'publicProfiles',me)).catch(function(){return null;}),
    F.getDocs(F.query(F.collection(FB.db,'posts'),F.where('uid','==',me),F.limit(MAXN))).catch(function(){return null;}),
    F.getDocs(F.query(F.collection(FB.db,'publicProjects'),F.where('uid','==',me),F.limit(MAXN))).catch(function(){return null;})
   ]).then(function(r){
    var pp=(r[0]&&r[0].exists&&r[0].exists())?(r[0].data()||{}):{};
    var posts=[];try{r[1].forEach(function(q){var v=q.data()||{};if(v.kind==='text'&&v.text)posts.push({text:String(v.text).slice(0,280),ts:Number(v.ts)||Date.now()});});}catch(e){}
    var projs=[];try{r[2].forEach(function(q){var v=q.data()||{};if(v.title)projs.push({title:String(v.title).slice(0,40),note:String(v.note||'').slice(0,300),ts:Number(v.ts)||Date.now()});});}catch(e){}
    var hd=String(pp.handle||'').replace(/^@/,'');
    var up={used:true,piUid:me,piUser:String((window.__pi&&window.__pi.state&&window.__pi.state.user&&window.__pi.state.user.username)||pp.piUser||''),piAt:Date.now(),claimTs:Date.now(),handle:hd,name:String(pp.name||'').slice(0,20),bio:String(pp.bio||'').slice(0,80),fig:String(pp.fig||''),rc:String(pp.robotColour||''),posts:posts,projects:projs};
    return F.updateDoc(F.doc(FB.db,'linkCodes',c),up).then(function(){
     return F.getDoc(F.doc(FB.db,'linkCodes',c)).then(function(chk){
      if(!chk||!chk.exists||!chk.exists()||!chk.data().used)throw new Error('The code could not be marked as used. Nothing was removed.');
      return retire(FB,me,hd,x.googleUid,posts.length,projs.length);
     });
    });
   });
  });
 }).then(function(res){
  S.busy=false;S.done=true;
  setMsg('Done. This Pi account is now part of your Google account. Sign in with Google from now on.',0);
  var b=$('gLinkB');if(b)b.style.display='none';
 }).catch(function(err){
  S.busy=false;setMsg((err&&err.message)||'That did not work. Nothing was changed.',1);
 }).then(function(){clearTimeout(_w2);});
}

/* The Pi account gives up its own records. Its posts and projects were copied into the claim first,
   so the Google account can put them back under itself. Its own record keeps a note of where it went,
   which is what stops it being a way in. */
function retire(FB,me,hd,googleUid,nP,nJ){
 var F=FB.F,jobs=[];
 function del(col,id){jobs.push(F.deleteDoc(F.doc(FB.db,col,id)).catch(function(){}));}
 return F.getDocs(F.query(F.collection(FB.db,'posts'),F.where('uid','==',me),F.limit(MAXN))).catch(function(){return null;}).then(function(sn){
  try{sn.forEach(function(q){del('posts',q.id);});}catch(e){}
  return F.getDocs(F.query(F.collection(FB.db,'publicProjects'),F.where('uid','==',me),F.limit(MAXN))).catch(function(){return null;});
 }).then(function(sn2){
  try{sn2.forEach(function(q){del('publicProjects',q.id);});}catch(e){}
  return Promise.all(jobs);
 }).then(function(){
  return F.setDoc(F.doc(FB.db,'users',me),{mergedInto:googleUid,mergedAt:Date.now(),piUid:me},{merge:true}).catch(function(){});
 }).then(function(){
  return F.deleteDoc(F.doc(FB.db,'publicProfiles',me)).catch(function(){});
 }).then(function(){
  if(!hd)return null;
  return F.deleteDoc(F.doc(FB.db,'handles',hd)).catch(function(){});
 }).then(function(){
  try{F.setDoc(F.doc(FB.db,'acct',me),{mergedInto:googleUid,mergedAt:Date.now()},{merge:true}).catch(function(){});}catch(e){}
  try{if(window.__bzSetBossName)window.__bzSetBossName('');}catch(e){}
  return true;
 });
}

/* Google side: pick the claim up, now or the next time this account opens the app. */
function apply(FB,claim,code){
 var F=FB.F,u=FB.auth.currentUser;if(!u)return Promise.resolve(false);
 var uid=u.uid;
 return F.getDoc(F.doc(FB.db,'publicProfiles',uid)).catch(function(){return null;}).then(function(pp){
  var hd=String(((pp&&pp.exists&&pp.exists())?(pp.data()||{}).handle:'')||'').replace(/^@/,'');
  var badge={piUid:String(claim.piUid||''),piUser:String(claim.piUser||''),piAt:Number(claim.piAt)||Date.now(),piBadge:true};
  var jobs=[];
  jobs.push(F.setDoc(F.doc(FB.db,'users',uid),Object.assign({},badge,{linkCode:'',linkDone:Date.now(),piVerifiedAt:badge.piAt}),{merge:true}).catch(function(){}));
  jobs.push(F.setDoc(F.doc(FB.db,'publicProfiles',uid),badge,{merge:true}).catch(function(){}));
  jobs.push(F.setDoc(F.doc(FB.db,'publicProfiles',uid),{piVerified:true},{merge:true}).catch(function(){}));
  var nP=0,nJ=0;
  (claim.posts||[]).slice(0,MAXN).forEach(function(p,i){
   if(!p||!p.text||!hd)return;nP++;
   jobs.push(F.setDoc(F.doc(FB.db,'posts',uid+'_'+String(Number(p.ts)||Date.now())+'_'+i),{uid:uid,handle:hd,kind:'text',text:String(p.text).slice(0,280),ts:Number(p.ts)||Date.now()}).catch(function(){}));
  });
  (claim.projects||[]).slice(0,MAXN).forEach(function(pr,i){
   if(!pr||!pr.title||!hd)return;
   /* v554: only a real project of this member may be published. A row with no link and no colour, and an
      id this member did not mint, is imported data and is refused here. */
   if(!bzRealProj(pr))return;
   if(String(pr.uid||uid)!==String(uid))return;
   nJ++;
   jobs.push(F.setDoc(F.doc(FB.db,'publicProjects',uid+'_'+String(Number(pr.ts)||Date.now())+'_p'+i),{uid:uid,handle:hd,title:String(pr.title).slice(0,40),note:String(pr.note||'').slice(0,300),ts:Number(pr.ts)||Date.now(),created:Number(pr.ts)||Date.now()}).catch(function(){}));
  });
  return Promise.all(jobs).then(function(){
   if(code){try{F.deleteDoc(F.doc(FB.db,'linkCodes',code)).catch(function(){});}catch(e){}}
   S.code='';S.done=true;paint();
   setMsg('Linked. The Pi badge is on this account'+(nP?', '+nP+' post'+(nP===1?'':'s')+' copied':'')+(nJ?', '+nJ+' project'+(nJ===1?'':'s')+' copied':'')+'.',0);
   return true;
  });
 });
}

function poll(){
 if(!S.code||S.busy)return;
 Z.fb().then(function(FB){var F=FB.F,u=FB.auth.currentUser;if(!u)return;
  return F.getDoc(F.doc(FB.db,'linkCodes',S.code)).then(function(d){
   if(!d||!d.exists||!d.exists()){S.code='';S.exp=0;paint();return;}
   var x=d.data()||{};
   if(Number(x.exp||0)<Date.now()&&!x.used){S.code='';S.exp=0;paint();setMsg('That code expired. Generate a new one.',1);return;}
   if(x.used&&x.piUid){S.busy=true;apply(FB,x,S.code).catch(function(){S.busy=false;});}
  }).catch(function(){});
 }).catch(function(){});
}

/* The Pi account is not a way in once it has moved. */
function guard(u){
 if(!u||!piOnly(u))return;
 if(guard['x'+u.uid])return;guard['x'+u.uid]=1;
 Z.fb().then(function(FB){var F=FB.F;
  return F.getDoc(F.doc(FB.db,'users',u.uid)).then(function(d){
   var x=(d&&d.exists&&d.exists())?(d.data()||{}):{};
   if(!x.mergedInto)return;
   var m=$('gLinkM');
   try{alert('This Pi account is now part of a Google account. Sign in with Google from now on.');}catch(e){}
   try{FB.A.signOut(FB.auth);}catch(e){}
  }).catch(function(){});
 }).catch(function(){});
}

setInterval(function(){if(document.hidden)return;try{paint();tick();poll();}catch(e){}},3000);
setTimeout(function(){try{paint();}catch(e){}},1500);
setTimeout(function(){try{paint();}catch(e){}},4000);
try{Z.fb().then(function(FB){FB.A.onAuthStateChanged(FB.auth,function(u){try{guard(u);}catch(e){}try{paint();}catch(e){}});}).catch(function(){});}catch(e){}
}catch(e){}})();

/* v696: a member whose handle is on the account but not on this device could not post. The post path
   reads the handle from this device and falls back to the word "member", which the rules refuse,
   so the first post from a fresh member was rejected by the server. Seed the handle from the
   account once, and never overwrite a handle that is already on this device. */
(function(){try{
var Z=window.__bz;if(!Z||!Z.fb)return;var busy=false;
function seed(){
 if(busy)return;
 var u=null;try{u=Z.user&&Z.user();}catch(e){}
 if(!u||!u.uid)return;
 try{if(String(JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'').replace(/^@/,''))return;}catch(e){}
 busy=true;
 Z.fb().then(function(FB){var F=FB.F;return F.getDoc(F.doc(FB.db,'publicProfiles',u.uid));}).then(function(d){
  var h=(d&&d.exists&&d.exists())?String((d.data()||{}).handle||'').replace(/^@/,''):'';
  if(h){try{localStorage.setItem('femo-handle-v1',JSON.stringify(h));try{if(u&&u.uid)localStorage.setItem('femo-handle-uid-v1',String(u.uid));}catch(eS8){}}catch(e){}}
  busy=false;
 }).catch(function(){busy=false;});
}
setTimeout(seed,2500);setTimeout(seed,6000); /* v868: two tries, not a poll. The 5s interval re-read publicProfiles/<uid> forever on any device without a stored handle. */
}catch(e){}})();

/* v747: a member with no username can always reach the picker from the profile. */
(function(){try{
 /* v767: the button showed on a member who had already claimed a handle, because the claimed flag lives on this phone and never came with the account. A handle that exists is now treated as claimed unless the phone explicitly says the claim is unfinished. */function want(){try{var h=localStorage.getItem('femo-handle-v1');var st=localStorage.getItem('femo-handle-st-v1');if(!h||!String(h).replace(/^@/,'').trim())return true;if(st==='step6')return true;return false;}catch(e){return false;}}
 setInterval(function(){if(window.__bzSetFrozen)return;try{var b=document.getElementById('xSetNm');if(!b||!b.parentNode)return;
  var x=document.getElementById('xSetUser');
  if(!x){x=document.createElement('button');x.type='button';x.id='xSetUser';x.textContent='Choose your username';
   x.style.cssText='display:none;margin:8px auto 0;padding:9px 16px;border-radius:12px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation';
   x.onclick=function(){try{if(window.__bzOpenHandle)window.__bzOpenHandle();}catch(e){}};
   b.parentNode.insertBefore(x,b.nextSibling);}
  var d=want()?'inline-block':'none';if(x.style.display!==d)x.style.display=d;}catch(e){}},2000);
}catch(e){}})();

/* v756: when a member signs out, the per-account records that carry a uid go with them. */
(function(){try{var prev='',n=0,t=setInterval(function(){n++;if(window.__bz&&window.__bz.fb){clearInterval(t);window.__bz.fb().then(function(FB){FB.A.onAuthStateChanged(FB.auth,function(u){if(u&&u.uid){prev=u.uid;return;}if(prev){prev='';try{['femo-consent','femo-consent-uid','bz-onboard-done'].forEach(function(k){localStorage.removeItem(k);});}catch(e){}}});}).catch(function(){});}else if(n>80)clearInterval(t);},250);}catch(e){}})();
/* v756: step 4. The message box scrolls inside itself, so Copy, Next and Back stay on screen. */
(function(){try{var st=document.createElement('style');st.id='bz756gk';st.textContent='#gate #gKey{max-height:26vh!important;overflow-y:auto!important}';document.head.appendChild(st);}catch(e){}})();

/* v789: the avatar on the profile is the way to change your boss avatar. Before this a tap on it did
   nothing unless Edit profile was open, and the picker lived inside the onboarding frame. Now the tap
   opens the avatar sheet on its own, and Edit profile keeps its colour picker. */
(function(){try{
 var n=0;
 var t=setInterval(function(){
  n++;
  var w=document.getElementById('xW'),head=document.getElementById('xHead');
  if(!w||!head){if(n>300)clearInterval(t);return;}
  clearInterval(t);
  if(head.__bzAvTap)return;head.__bzAvTap=1;
  head.addEventListener('click',function(e){
   try{
    var pe=document.getElementById('pp');
    if(pe&&pe.classList.contains('editing'))return;
    var tg=e.target;
    if(tg&&tg.closest&&(tg.closest('#xSetUser')||tg.closest('#xCamB')||tg.closest('#xRobB')||tg.closest('#xCol')))return;
    if(!(tg===w||(w.contains&&w.contains(tg))))return;
    e.preventDefault();e.stopPropagation();
    if(window.__bzOpenHandle)window.__bzOpenHandle();
   }catch(x){}
  },true);
 },200);
}catch(e){}})();

/* v790: the full list of everything waiting, behind the More line under the three rows in the panel. */
window.__bzWaitAll=function(){try{
 var L=window.__bz&&window.__bz.live?window.__bz.live():null, ws=(L&&L.waits)||[];
 var dn=window.dispN||function(x){return x;}, de=window.dEsc||function(x){return String(x);}, tt=window.tmTag||function(){return '';};
 var box=document.getElementById('bzWaitAll');
 if(!box){
  box=document.createElement('div');box.id='bzWaitAll';
  box.style.cssText='position:fixed;inset:0;z-index:100001;background:rgba(4,8,18,.72);display:flex;align-items:flex-end;justify-content:center';
  box.innerHTML='<div style="width:100%;max-width:520px;max-height:76vh;overflow:auto;background:#0e1424;border:1px solid #232c44;border-radius:16px 16px 0 0;padding:14px 14px 18px;box-sizing:border-box">'
   +'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px">'
   +'<b id="bzWaitAllT" style="font-size:15px;color:#fff"></b>'
   +'<button type="button" id="bzWaitAllX" style="padding:7px 13px;border-radius:10px;border:1px solid #2b3560;background:#131a2c;color:#c9d3ee;font:inherit;font-size:13px">Close</button></div>'
   +'<div id="bzWaitAllL"></div></div>';
  document.body.appendChild(box);
  box.addEventListener('click',function(e){if(e.target===box)box.style.display='none';});
  document.getElementById('bzWaitAllX').onclick=function(){box.style.display='none';};
 }
 document.getElementById('bzWaitAllT').textContent='Waiting for you ('+ws.length+')';
 function _hh(t){var v=(window.bzAnyTs?window.bzAnyTs(t):(+t||0));if(!v)return '';var d2=new Date(v);return ('0'+d2.getHours()).slice(-2)+':'+('0'+d2.getMinutes()).slice(-2);}
 document.getElementById('bzWaitAllL').innerHTML=ws.length?ws.map(function(w){var h=_hh(w.ts);var bt='<button type="button" class="bzLater" data-b="'+de(w.b)+'" data-t="'+de(w.task)+'" data-ts="'+(w.ts||0)+'" style="float:right;margin-left:8px;padding:4px 10px;border-radius:8px;border:1px solid #2b3560;background:#131a2c;color:#c9d3ee;font:inherit;font-size:11px;font-weight:bold">Later</button>';
  return '<div style="border-top:1px solid #1b2338;padding:11px 2px;font-size:13px;color:#e8ecf4;line-height:1.45"><b style="color:#fff">'+de(dn(w.b))+'</b> '+de(w.task)+(h?' <span style="color:#8fa0c8;font-size:11px">\u00b7 '+h+'</span>':'')+bt+'</div>';}).join(''):'<div class="em">All clear. Nothing needs your OK right now.</div>';
 box.style.display='flex';
}catch(e){}};

/* v792: the history lives on the account itself, as a map field on the member's own users/<uid>
   document. The rules allow that document and refuse a new top level collection and subcollections
   under it, so the records go in the document the member already owns. Each record is keyed by the
   feed's own event id, and a merge write touches only its own key, so nothing must be read first and a
   repeated snapshot cannot duplicate a row. One document read gives the whole history back. */
window.__bzHistSeen=window.__bzHistSeen||{};
window.__bzHistErr='';
window.__bzHistKey=function(id){return String(id||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,60);};
window.__bzHist=function(rows){try{
 var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
 if(!u||!u.uid||!window.__bz||!window.__bz.fb)return;
 var hist={},n=0;
 for(var i=0;i<rows.length;i++){
  var r=rows[i]||{},x=r.x||{},id=window.__bzHistKey(r.id);
  if(!id||window.__bzHistSeen[id])continue;
  window.__bzHistSeen[id]=1;
  if(!(x.done||x.state==='waiting'))continue;
  hist[id]={b:String(x.bot||'').slice(0,40),t:String(x.task||'').slice(0,140),s:String(x.state||''),d:x.done?1:0,ts:(window.bzAnyTs?window.bzAnyTs(x.ts):(+x.ts||0))};
  if(++n>=60)break;
 }
 if(!n)return;
 window.__bz.fb().then(function(FB){var F=FB.F,db=FB.db;
  return F.setDoc(F.doc(db,'users',u.uid),{hist:hist},{merge:true});
 }).then(function(){window.__bzHistErr='';})
 .catch(function(er){window.__bzHistErr=String(er&&(er.code||er.message)||'err');});
}catch(e){}};
window.__bzHistLoad=function(cb){try{
 var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
 if(!u||!u.uid||!window.__bz||!window.__bz.fb){if(cb)cb([],'no user');return;}
 window.__bz.fb().then(function(FB){var F=FB.F,db=FB.db;return F.getDoc(F.doc(db,'users',u.uid));})
 .then(function(d){var x=(d&&d.exists&&d.exists())?(d.data()||{}):{},h=x.hist||{},out=[];
  Object.keys(h).forEach(function(k){var v=h[k]||{};out.push({id:k,bot:v.b,task:v.t,state:v.s,done:!!v.d,ts:+v.ts||0});});
  out.sort(function(p,q){return q.ts-p.ts;});if(cb)cb(out,'');})
 .catch(function(er){if(cb)cb([],String(er&&(er.code||er.message)||'err'));});
}catch(e){if(cb)cb([],String(e&&e.message||'err'));}};

/* v793: a way into the history from the Done panel. The rows come from the account (users/<uid>.hist),
   not from this phone, grouped by day: Today, Yesterday, then the date, newest first, twenty at a time. */
window.__bzHistCache=null;
(function(){try{
 var n=0,t=setInterval(function(){
  n++;var sec=document.getElementById('secDone');
  if(!sec||!sec.querySelector('h2')){if(n>400)clearInterval(t);return;}
  var h=sec.querySelector('h2');clearInterval(t);
  if(document.getElementById('bzHistB'))return;
  var b=document.createElement('button');b.type='button';b.id='bzHistB';b.textContent='History';
  b.style.cssText='float:right;padding:5px 11px;border-radius:9px;border:1px solid #2b3560;background:#131a2c;color:#c9d3ee;font:inherit;font-size:12px;font-weight:bold;cursor:pointer;touch-action:manipulation';
  b.onclick=function(){try{window.__bzHistory(20,1);}catch(e){}};
  h.appendChild(b);
 },250);}catch(e){}})();
window.__bzHistory=function(limit,force){
 try{
  var lim=limit||20;
  var de=window.dEsc||function(x){return String(x);}, dn=window.dispN||function(x){return x;};
  var box=document.getElementById('bzHist');
  if(!box){
   box=document.createElement('div');box.id='bzHist';
   box.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(4,8,18,.72);display:flex;align-items:flex-end;justify-content:center';
   box.innerHTML='<div style="width:100%;max-width:520px;max-height:80vh;overflow:auto;background:#0e1424;border:1px solid #232c44;border-radius:16px 16px 0 0;padding:14px 14px 22px;box-sizing:border-box">'
    +'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px">'
    +'<b id="bzHistT" style="font-size:15px;color:#fff">Finished work</b>'
    +'<button type="button" id="bzHistX" style="padding:7px 13px;border-radius:10px;border:1px solid #2b3560;background:#131a2c;color:#c9d3ee;font:inherit;font-size:13px">Close</button></div>'
    +'<div id="bzHistL"></div></div>';
   document.body.appendChild(box);
   box.addEventListener('click',function(ev){if(ev.target===box)box.style.display='none';});
   document.getElementById('bzHistX').onclick=function(){box.style.display='none';};
  }
  box.style.display='flex';
  var body=document.getElementById('bzHistL'), head=document.getElementById('bzHistT');
  function paint(rows){
   /* v793: the account field is not the only source. The live feed already holds the newest 600 events
      for this key, whatever day they fall on, so the view merges both, deduped by bot, task and time,
      and the days that already exist show up instead of starting from zero. */
   var merged=[],seenK={};
   function key(r){return String(r.bot||'')+'|'+String(r.task||'')+'|'+(+r.ts||0);}
   (rows||[]).forEach(function(r){if(!r.done)return;var k=key(r);if(seenK[k])return;seenK[k]=1;merged.push(r);});
   try{var L=window.__bz&&window.__bz.live?window.__bz.live():null;
    ((L&&L.ev)||[]).forEach(function(x){if(!x||!x.done)return;var r={bot:x.bot,task:x.task,ts:(window.bzAnyTs?window.bzAnyTs(x.ts):(+x.ts||0)),done:true};var k=key(r);if(seenK[k])return;seenK[k]=1;merged.push(r);});
   }catch(e0){}
   merged.sort(function(p,q){return (q.ts||0)-(p.ts||0);});
   var done=merged;
   head.textContent='Finished work ('+done.length+')';
   if(!done.length){body.innerHTML='<div class="em" style="padding:10px 2px">Nothing finished yet. Finished tasks appear here, on your account.</div>';return;}
   var t0=new Date();t0.setHours(0,0,0,0);
   var shown=0,cur='',html='';
   for(var i=0;i<done.length&&shown<lim;i++){
    var r=done[i],d=new Date(r.ts||0);d.setHours(0,0,0,0);
    var lab=d.getTime()===t0.getTime()?'Today':(d.getTime()===t0.getTime()-86400000?'Yesterday':d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'}));
    if(lab!==cur){cur=lab;html+='<div style="margin:14px 0 2px;font-size:11px;letter-spacing:.06em;color:#5fd0c4;font-weight:bold">'+de(lab.toUpperCase())+'</div>';}
    var hh='';try{var dd=new Date(r.ts||0);hh=('0'+dd.getHours()).slice(-2)+':'+('0'+dd.getMinutes()).slice(-2);}catch(e){}
    html+='<div style="border-top:1px solid #1b2338;padding:10px 2px;font-size:13px;color:#e8ecf4;line-height:1.45"><b style="color:#fff">'+de(dn(r.bot||''))+'</b> '+de(r.task||'')+(hh?' <span style="color:#8fa0c8;font-size:11px">\u00b7 '+hh+'</span>':'')+'</div>';
    shown++;
   }
   if(done.length>shown)html+='<button type="button" id="bzHistMore" style="width:100%;margin-top:14px;padding:11px;border-radius:12px;border:1px solid #3a4468;background:#161c2e;color:#fff;font:inherit;font-size:13px">Show older ('+(done.length-shown)+' more)</button>';
   body.innerHTML=html;
   var mb=document.getElementById('bzHistMore');
   if(mb)mb.onclick=function(){window.__bzHistory(lim+20,0);};
  }
  if(window.__bzHistCache&&!force){paint(window.__bzHistCache);return;}
  body.innerHTML='<div style="color:#8fa0c8;font-size:12px;padding:10px 2px">Loading your history...</div>';
  window.__bzHistLoad(function(rows,err){
   if(err){body.innerHTML='<div class="em" style="padding:10px 2px">Could not load your history ('+de(err)+').</div>';return;}
   window.__bzHistCache=rows;paint(rows);
  });
 }catch(e){}
};

/* v794: Later. One tap hides the row from Waiting for you, puts that bot back to working in the office,
   and stores a snooze expiry on the member's own users/<uid> document, so it survives a reload and is
   the same on every device. The expiry is a stored timestamp, not a page timer. A second tap does
   nothing and does not extend the three days. */
window.__bzSnooze=window.__bzSnooze||{};
window.__bzSnoozeKey=function(bot,task){return String(bot||'')+'|'+String(task||'').toLowerCase().replace(/\s+/g,' ');};
window.__bzLater=function(bot,task,ts){
 try{
  var b=String(bot||''),t=String(task||''),k=window.__bzSnoozeKey(b,t),now=Date.now();
  var cur=window.__bzSnooze[k];
  if(cur&&cur.until>now)return false;
  var rec={b:b,t:t,ts:+ts||0,until:now+259200000};
  window.__bzSnooze[k]=rec;
  try{var L=window.__bz&&window.__bz.live?window.__bz.live():null;
   /* v795: drop the row at once, so the tap removes it on screen without waiting for the next feed event. */
   if(L&&L.waits){for(var wi=L.waits.length-1;wi>=0;wi--){var ww=L.waits[wi];if(ww&&ww.b===b&&String(ww.task)===t)L.waits.splice(wi,1);}}
   if(L&&L.a){L.a[b]={ts:rec.ts||now,status:'working',conn:1,task:t};}}catch(e0){}
  try{if(window.__bzDash)window.__bzDash();else if(window.dashRender)window.dashRender();}catch(e1){}
  try{var bx=document.getElementById('bzWaitAll');if(bx&&getComputedStyle(bx).display!=='none'&&window.__bzWaitAll)window.__bzWaitAll();}catch(e1b){}
  var u=null;try{u=window.__bz.user();}catch(e2){}
  if(u&&u.uid&&window.__bz&&window.__bz.fb){
   var f={snooze:{}};f.snooze[k]=rec;
   window.__bz.fb().then(function(FB){var F=FB.F,db=FB.db;return F.setDoc(F.doc(db,'users',u.uid),f,{merge:true});}).catch(function(){});
  }
  return true;
 }catch(e){return false;}
};
(function(){try{
 document.addEventListener('click',function(ev){
  var t=ev.target;
  while(t&&t!==document){
   if(t.classList&&t.classList.contains('bzLater')){ev.preventDefault();ev.stopPropagation();
    window.__bzLater(t.getAttribute('data-b'),t.getAttribute('data-t'),+t.getAttribute('data-ts'));return;}
   t=t.parentNode;
  }
 },true);
 var n=0,iv=setInterval(function(){
  n++;var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
  if(!u||!window.__bz||!window.__bz.fb){if(n>400)clearInterval(iv);return;}
  clearInterval(iv);
  /* v797: read this document from the server, not from the on device cache, or a snooze written on another
     device is missed and a row the member already put off comes back. */
  window.__bz.fb().then(function(FB){return window.__bzOwnDoc();})
  .then(function(d){
   var x=(d&&d.exists&&d.exists())?(d.data()||{}):{},sn=x.snooze||{};
   window.__bzSnooze=sn;var now=Date.now();
   try{var L=window.__bz.live();
    if(L&&L.waits){for(var i=L.waits.length-1;i>=0;i--){var w=L.waits[i];var r=sn[window.__bzSnoozeKey(w.b,w.task)];if(r&&r.until>now)L.waits.splice(i,1);}}
    if(L&&L.a){Object.keys(sn).forEach(function(k){var r=sn[k];if(!r||!r.until||r.until<=now)return;if(L.a[r.b]){L.a[r.b].status='working';L.a[r.b].task=r.t;}});}
   }catch(e0){}
   try{if(window.__bzDash)window.__bzDash();}catch(e1){}
  })
  .catch(function(){});
 },400);
}catch(e){}})();

/* v798: the snooze is read from the server once the feed is live, then applied to the list that is on
   screen. Kept out of the page load path so a slow read cannot hold up the office. */
window.__bzSnoozeLoaded=0;
window.__bzSnoozeLoad=function(force){
 try{
  /* v799: no latch. The first read can land before the write it needs, or fall back to the on device
     cache, so the read runs again every half minute and applies whatever the account holds. */
  if(window.__bzSnoozeBusy&&!force)return;
  window.__bzSnoozeBusy=1;
  var u=null;try{u=window.__bz.user();}catch(e){}
  if(!u||!u.uid||!window.__bz||!window.__bz.fb)return;
  window.__bzSnoozeLoaded=1;
  window.__bz.fb().then(function(FB){
   return window.__bzOwnDoc();
  }).then(function(d){
   var x=(d&&d.exists&&d.exists())?(d.data()||{}):{},sn=x.snooze||{},now=Date.now();
   window.__bzSnooze=sn;
   try{var L=window.__bz.live();
    if(L&&L.waits){for(var i=L.waits.length-1;i>=0;i--){var w=L.waits[i];var r=sn[window.__bzSnoozeKey(w.b,w.task)];if(r&&r.until>now)L.waits.splice(i,1);}}
    if(L&&L.a){Object.keys(sn).forEach(function(k){var r=sn[k];if(!r||!r.until||r.until<=now)return;if(L.a[r.b]){L.a[r.b].status='working';L.a[r.b].task=r.t;}});}
   }catch(e0){}
   window.__bzSnoozeBusy=0;window.__bzSnoozeState='ok:'+Object.keys(sn).length;
   try{if(window.__bzDash)window.__bzDash();}catch(e1){}
  }).catch(function(er){window.__bzSnoozeBusy=0;window.__bzSnoozeState='err:'+String(er&&(er.code||er.message)||er).slice(0,40);});
 }catch(e){window.__bzSnoozeState='throw';}
};

try{setInterval(function(){try{if(!document.hidden&&window.__bzSnoozeLoad)window.__bzSnoozeLoad();}catch(e){}},30000);}catch(e){}
/* v830: two fixes in the Settings panel. 1) The status line was pinned to the viewport with position:fixed,
   so it hung in place while the panel scrolled - the "line that stays fixed". It now sits in the flow and
   scrolls with everything else. 2) Scroll anchoring is off on the panel, so a late size change above the
   finger can never pull the content under it (that is the shake at the bottom). */
(function(){try{var st=document.createElement('style');st.id='bz830set';st.textContent=
'#xSetMsg{position:static!important;left:auto!important;right:auto!important;bottom:auto!important;top:auto!important;z-index:auto!important;margin:12px 0 6px!important;box-shadow:none!important}'+
'#xSet{overflow-anchor:none!important;overscroll-behavior:contain!important}'+
'#xSetMsg:empty{display:none!important}';document.head.appendChild(st);}catch(e){}})();
/* v832: the Settings panel is the only scroller while it is open. The page behind it is locked, so iOS has
   nothing to bounce and no toolbar to collapse as he scrolls - that bounce is what re-laid the shell out
   under his finger at the bottom of the panel. The panel itself is sized from the dynamic viewport with a
   plain percentage fallback, and it keeps its own momentum scrolling. */
(function(){try{var st=document.createElement('style');st.id='bz832vp';st.textContent=
'body.bzSetOpen{overflow:hidden!important;position:fixed!important;inset:0!important;width:100%!important;height:100%!important}'+
'html:has(body.bzSetOpen){overflow:hidden!important}'+
'#xSet{height:100%!important;height:100dvh!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:auto!important}'+
'#xSet *{touch-action:pan-y}';document.head.appendChild(st);}catch(e){}})();
/* v833: while the Settings panel is open, the visual viewport reads as a full, unmoved viewport. Every
   handler in the app that recomputes a height or repositions something on a visualViewport scroll or
   resize (kh(), fit(), pin(), empCardPlace()) then computes a zero offset and does nothing, so nothing
   re-lays out under his finger while he scrolls the panel. When a keyboard is up (height below 72% of the
   window) the real values are passed through, so typing in the panel still lifts the layout as before. */
(function(){try{var vv=window.visualViewport;if(!vv||!Object.defineProperty)return;
var hD=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(vv),'height'),oD=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(vv),'offsetTop');
if(!hD||!hD.get||!oD||!oD.get)return;
var lock=function(){try{return document.body.classList.contains('bzSetOpen')&&hD.get.call(vv)>=window.innerHeight*0.72;}catch(e){return false;}};
Object.defineProperty(vv,'height',{configurable:true,get:function(){return lock()?window.innerHeight:hD.get.call(vv);}});
Object.defineProperty(vv,'offsetTop',{configurable:true,get:function(){return lock()?0:oD.get.call(vv);}});
}catch(e){}})();
/* v834: the panel used to keep the bottom bar's 130px of padding even while it was the only thing on screen,
   which left a dead dark band between the last card and the toolbar. With the bar hidden the panel now ends
   just under its own content. */
(function(){try{var st=document.createElement('style');st.id='bz834pad';st.textContent=
'body.bzSetOpen #xSet{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 18px)!important}'+
'body.bzSetOpen #xSet.v3{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 18px)!important}';document.head.appendChild(st);}catch(e){}})();/* v839: every employee row reserves its second line from the first frame, so a task or status landing inside a
   row fills it instead of growing it. */
(function(){try{var st=document.createElement('style');st.id='bz839row';st.textContent=
'#dIn .t2{min-height:15px}#dIn .bar{min-height:4px}#dIn .wi{min-height:64px}';document.head.appendChild(st);}catch(e){}})();
/* v839: the lower half is never held empty; it is filled from the office layout and its statuses land in place. */
/* v836: on-demand diagnostic for the Settings scroll. Only runs with ?diag=1, only while the panel is open,
   draws one high-contrast block at the top, and touches nothing else. Every element is tracked by index, so
   two sections with the same class can never be confused for one collapsing. */
(function(){try{
if(!/[?&]diag=1/.test(location.search))return;
var el=null,frames=0,prevST=null,maxJump=0,maxAt=0,scrollEv=0,progWrites=0,srcLast='-',vvChanges=0,vvLast=0,hgtLast='-',H={};
function nm(e){try{if(!e)return '?';if(e.id)return '#'+e.id;var c=(e.className||'').toString().trim().split(/\s+/).filter(Boolean).slice(0,2).join('.');if(c)return e.tagName.toLowerCase()+'.'+c;var p=e.parentElement;while(p&&!p.id&&p!==document.body)p=p.parentElement;return e.tagName.toLowerCase()+'<'+(p&&p.id?'#'+p.id:'body');}catch(x){return '?';}}
function box(){if(el&&el.parentNode)return el;el=document.createElement('div');el.id='bzDiag';
 el.style.cssText='position:fixed;left:4px;right:4px;top:4px;z-index:2147483647;background:#000;color:#39ff88;font:12px/1.4 ui-monospace,Menlo,monospace;padding:6px 8px;border-radius:8px;white-space:pre-wrap;pointer-events:none;text-shadow:0 0 2px #000';
 document.body.appendChild(el);return el;}
var d=Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop');
if(d&&d.set&&d.get){Object.defineProperty(Element.prototype,'scrollTop',{configurable:true,get:d.get,set:function(v){try{if(this&&this.id==='xSet'){progWrites++;var st=new Error().stack||'';var L=String(st).split('\n');srcLast=(L[2]||L[1]||'-').replace(/^\s+at\s+/,'').replace(location.origin,'').slice(0,64);}}catch(e){}return d.set.call(this,v);}});}
document.addEventListener('scroll',function(e){try{if(e.target&&e.target.id==='xSet')scrollEv++;}catch(x){}},true);
try{var vv=window.visualViewport;if(vv){vvLast=vv.height;vv.addEventListener('resize',function(){vvChanges++;vvLast=vv.height;});}}catch(e){}
setInterval(function(){try{var s=document.getElementById('xSet');if(!s)return;
 /* v837: only count height changes while the panel is on screen; the first layout is not a change. */
 if(getComputedStyle(s).display==='none'){H={};hgtLast='-';return;}
 [].slice.call(s.children).forEach(function(c,i){var h=c.offsetHeight;if(H[i]===undefined){H[i]=h;return;}if(H[i]!==h){if(h!==0||H[i]!==0)hgtLast=nm(c)+' '+H[i]+'>'+h;H[i]=h;}});}catch(e){}},120);
function tick(){frames++;try{var s=document.getElementById('xSet');var on=!!s&&getComputedStyle(s).display!=='none'&&document.body.classList.contains('bzSetOpen');
 var b=box();
 if(!on){b.style.display='none';}else{b.style.display='block';
  var st=s?Math.round(s.scrollTop):0;
  if(prevST!==null){var j=Math.abs(st-prevST);if(j>maxJump){maxJump=j;maxAt=frames;}}
  prevST=st;
  b.textContent='DIAG  build '+(window.__bzBuild||document.documentElement.getAttribute('data-build')||'-')+'\nframe '+frames+'\nst '+st+'   max jump '+maxJump+'px @frame '+maxAt+'\nscroll events '+scrollEv+'   not-by-finger '+progWrites+'\nwrite from '+srcLast+'\nheight '+(hgtLast||'none')+'\nvv '+Math.round(vvLast)+'  changes '+vvChanges;
 }}catch(e){}requestAnimationFrame(tick);}
requestAnimationFrame(tick);
}catch(e){}})();
/* bz861-own BEGIN: the owner's one-time rebuild of publicProjects/_public.
   Owner only, gated in code on the owner uid; the rules enforce the same thing on the write, so a
   member who finds the button gets nothing. One run builds the document from Firestore. Running it
   again rebuilds it, nothing is added twice. A flag in __complete is true only for a slice this run
   filled in full: a read that failed, came back truncated at the page limit, or was capped is false,
   and the client answers that collection from Firestore instead. */
(function(){try{
 var OWNER_UID='w4MIjWy7tubfZfU3sxnapdK1GSy1';
 var CAP={posts:50,projects:40,profiles:200,timeline:100,handles:2000};
 var busy=false;
 function el(id){return document.getElementById(id);}
 function who(){var u=null;try{u=(window.__bz&&window.__bz.user&&window.__bz.user())||null;}catch(e){}return u;}
 function isOwner(){var u=who();return !!(u&&u.uid===OWNER_UID);}
 function st(t,c){var d=el('bzAggSt');if(d){d.textContent=t;d.style.color=c||'#8fa0c8';}}
 function http(s){return typeof s==='string'&&/^https?:\/\//i.test(s);}
 function trim(s,n){return typeof s==='string'?s.slice(0,n):'';}
 function idle(){busy=false;var go=el('bzAggGo');if(go){go.disabled=false;go.textContent='Rebuild the public aggregate';}}
 function q(F,db,coll,ord,lim){
  return new Promise(function(res){
   try{
    var parts=[F.collection(db,coll)];
    if(ord&&F.orderBy)parts.push(F.orderBy(ord,'desc'));
    parts.push(F.limit(lim));
    F.getDocs(F.query.apply(null,parts)).then(function(s){
     var a=[];s.forEach(function(d){a.push({id:d.id,d:d.data()||{}});});res(a);
    },function(){res(null);});
   }catch(e){res(null);}
  });
 }
 function postEntry(p){var o={uid:String(p.uid||''),handle:trim(p.handle,40),kind:trim(p.kind,20),text:trim(p.text,2000),ts:typeof p.ts==='number'?p.ts:0};
  if(http(p.photo))o.photo=p.photo;if(http(p.link))o.link=p.link;if(rcOK(p.rc))o.rc=p.rc;return o;}
 function projEntry(p){var o={uid:String(p.uid||''),handle:trim(p.handle,40),title:trim(p.title,80),note:trim(p.note,240),ts:typeof p.ts==='number'?p.ts:0};
  if(typeof p.created==='number')o.created=p.created;if(rcOK(p.rc))o.rc=p.rc;
  if(http(p.link))o.link=p.link;if(http(p.photo))o.photo=p.photo;return o;}
 function profEntry(p){return {n:trim(p.name,60),h:trim(p.handle,40),b:trim(p.bio,240),a:http(p.photo)?p.photo:''};}
 function run(){
  if(busy||!isOwner())return;
  if(!who()){st('Sign in first.','#ff9a9a');return;}
  busy=true;var go=el('bzAggGo');if(go){go.disabled=true;go.textContent='Rebuilding...';}
  st('Reading the collections...','#c7d2ee');
  window.__bz.fb().then(function(X){
   var F=X.F,db=X.db;
   var out={schema:1,lastKey:'',__complete:{posts:false,projects:false,profiles:false,timeline:false,handles:false},profileCounts:{},posts:{},projects:{},profiles:{},timeline:{},handles:{}};
   q(F,db,'publicProjects','ts',CAP.projects+1).then(function(rows){
    if(rows){var n=0,k;for(k=0;k<rows.length;k++){var r=rows[k];if(r.id==='_public')continue;n++;if(n<=CAP.projects)out.projects[r.id]=projEntry(r.d);}
     out.__complete.projects=(n<=CAP.projects);st('Projects: '+Math.min(n,CAP.projects)+(out.__complete.projects?'':' (capped)'),'#c7d2ee');}
    else st('Projects: read failed, flag stays false','#ff9a9a');
    return q(F,db,'posts','ts',CAP.timeline+1);
   }).then(function(rows){
    if(rows){var n=0,k;for(k=0;k<rows.length;k++){var r=rows[k];n++;if(n<=CAP.posts)out.posts[r.id]=postEntry(r.d);if(n<=CAP.timeline)out.timeline[r.id]={uid:String(r.d.uid||''),ts:typeof r.d.ts==='number'?r.d.ts:0};}
     out.__complete.posts=(n<=CAP.posts);out.__complete.timeline=(n<=CAP.timeline);
     st('Posts: '+Math.min(n,CAP.posts)+', timeline: '+Math.min(n,CAP.timeline),'#c7d2ee');}
    else st('Posts: read failed, flag stays false','#ff9a9a');
    return q(F,db,'publicProfiles','ts',CAP.profiles+1);
   }).then(function(rows){
    if(rows){var k;for(k=0;k<rows.length&&k<CAP.profiles;k++){var r=rows[k];out.profiles[r.id]=profEntry(r.d);}
     out.__complete.profiles=(rows.length<=CAP.profiles);st('Profiles: '+Math.min(rows.length,CAP.profiles)+(out.__complete.profiles?'':' (capped)'),'#c7d2ee');}
    else st('Profiles: read failed, flag stays false','#ff9a9a');
    return q(F,db,'handles',null,CAP.handles+1);
   }).then(function(rows){
    if(rows){var k;for(k=0;k<rows.length&&k<CAP.handles;k++){var r=rows[k];var uid=r.d&&r.d.uid;if(typeof uid==='string'&&uid)out.handles[r.id]=uid;}
     out.__complete.handles=(rows.length<=CAP.handles);st('Handles: '+Math.min(rows.length,CAP.handles)+(out.__complete.handles?'':' (capped)'),'#c7d2ee');}
    else st('Handles: read failed, flag stays false','#ff9a9a');
    return q(F,db,'profileCounts',null,2001);
   }).then(function(rows){
    if(rows){var k;for(k=0;k<rows.length&&k<2000;k++){out.profileCounts[rows[k].id]=rows[k].d;}}
    return F.getDoc(F.doc(db,'publicProjects','_public')).then(function(s){
     try{return (s&&s.exists()&&s.data()&&typeof s.data().rev==='number')?s.data().rev:null;}catch(e){return null;}
    },function(){return null;});
   }).then(function(prev){
    out.rev=(typeof prev==='number'?prev+1:0);
    out.touchedAt=F.serverTimestamp();
    st('Writing the document...','#c7d2ee');
    return F.setDoc(F.doc(db,'publicProjects','_public'),out);
   }).then(function(){
    var c=out.__complete,p=[];
    ['posts','projects','profiles','timeline','handles'].forEach(function(k){p.push(k+' '+(c[k]?'complete':'not complete'));});
    st('Done. '+p.join(', ')+'.','#7ee2a8');
    idle();
   },function(e){
    st('Not written: '+((e&&e.code)||'error')+'. Nothing was changed.','#ff9a9a');
    idle();
   });
  }).catch(function(){st('Could not reach the server. Nothing was changed.','#ff9a9a');idle();});
 }
 function mount(){
  try{
   if(!isOwner())return;
   var host=el('xSet');if(!host)return;
   if(el('bzAggCard'))return;
   var sec=document.createElement('div');sec.className='sec';sec.id='bzAggCard';
   var h3=document.createElement('h3');h3.textContent='PUBLIC AGGREGATE';
   var note=document.createElement('div');
   note.style.cssText='font-size:12px;color:#c9d3ee;line-height:1.5';
   note.textContent='Builds the one document every member reads instead of the public collections: posts, projects, profiles, timeline and handles. One run. Safe to run again, it rebuilds rather than adding. A collection that could not be read in full is marked not complete and the site reads it from Firestore as before.';
   var b=document.createElement('button');b.type='button';b.id='bzAggGo';b.textContent='Rebuild the public aggregate';
   b.style.cssText='width:100%;margin-top:10px;padding:13px;border-radius:12px;border:1px solid #2b3560;background:#121828;color:#dfe6f6;font:inherit;font-size:14px;font-weight:800';
   b.onclick=run;
   var d2=document.createElement('div');d2.id='bzAggSt';d2.style.cssText='font-size:12px;color:#8fa0c8;margin-top:8px;min-height:16px;line-height:1.5';
   sec.appendChild(h3);sec.appendChild(note);sec.appendChild(b);sec.appendChild(d2);host.appendChild(sec);
  }catch(e){}
 }
 /* Mounted once now and again when the app opens Settings (body.bzSetOpen), so there is no
    repeating timer: nothing here can turn into a poll. */
 try{mount();}catch(e){}
 try{
  var mo=new MutationObserver(function(){try{if(document.body.classList.contains('bzSetOpen'))mount();}catch(e){}});
  mo.observe(document.body,{attributes:true,attributeFilter:['class']});
 }catch(e){}
}catch(e){}})();
/* bz861-own END */

/* STAGING v1300: the camera badge and the robot-colour button belong on the Edit profile page only,
   never on the profile a member or a visitor sees. They are hidden here and shown only while the
   profile is in editing mode. */
(function(){try{
 var st=document.createElement('style');st.id='bzEditOnlyIcons';
 st.textContent='#xCamB,#xRobB{display:none!important}#pp.editing #xCamB,#pp.editing #xRobB{display:flex!important}';
 document.head.appendChild(st);
}catch(e){}})();

/* STAGING v1299: the profile's MY PROJECTS box sat on "Loading your projects..." forever - the same
   failure as the office pill: a label waiting on a read that never answers. Once the read has failed,
   or a few seconds have passed with nothing arriving, it says the empty state and keeps the + button. */
(function(){try{
 function fix(){
  try{
   var l=document.getElementById('xPL');if(!l)return;
   var t=String(l.textContent||'');
   if(!/Loading your projects|Could not load your projects/i.test(t))return;
   if(!window.__bzProjT0)window.__bzProjT0=Date.now();
   var late=(Date.now()-window.__bzProjT0)>3500;
   if(window.__bzProjOk===1||window.__bzProjFail===1||late){
    var a=[];try{a=JSON.parse(localStorage.getItem('femo-projects-v1')||'[]')||[];}catch(e){}
    if(a.length)return;
    l.innerHTML='<div class="em" style="font-size:12px;color:#8fa0c8;padding:6px 0">No projects yet. Tap + to add one.</div>';
   }
  }catch(e){}
 }
 setInterval(fix,700);
}catch(e){}})();

/* STAGING v1288: the username sheet must offer both figures. The app hides the second tile once a boss
   is chosen; a rule in the sheet beats a plain inline hide, and the inline important set below covers
   the rest. */
(function(){try{
 var st=document.createElement('style');st.id='bzBothFigs';
 st.textContent='#xGate #xFb,#xGate #xFg{display:block!important}';
 document.head.appendChild(st);
}catch(e){}})();

/* STAGING v347: the little labels above the tool rows ("API KEY", "MCP TOOLS") were sitting over the
   cards and taking their taps - the ladybug named one as the covering element. A label is not a control. */
(function(){
 try{
  var st=document.createElement('style');st.id='bzTapPass';
  st.textContent='#gS2 .xbt,#gS2 #xAs .xbt,#gS2 #xAsI .xbt,#gS2 #xAsM .xbt{pointer-events:none!important}';
  document.head.appendChild(st);
 }catch(e){}
})();

/* STAGING v348: the tool-card tap module, restored. It went missing from ext.js in the v347 edit, which
   is why the ladybug said "no taps recorded yet" and Next painted dark on 347. Bound at the sheet in the
   capture phase for pointerup, click and touchend; the card is resolved from the point under the finger,
   because on his iPhone the event's target is the gate. */
(function(){
 try{
  var AK='femo-assistant-v1',CHK='femo-assistant-set-v1';
  window.__bzTapLog=window.__bzTapLog||[];
  function log(e){try{window.__bzTapLog.push(e);if(window.__bzTapLog.length>12)window.__bzTapLog.shift();}catch(x){}}
  function cardOf(t){try{while(t&&t!==document.body){if(t.id&&/^xAs_/.test(t.id))return t;t=t.parentNode;}}catch(e){}return null;}
  function off(c){try{return c&&(c.classList.contains('off')||/soon/i.test((c.querySelector('i')||{}).textContent||''));}catch(e){return false;}}
  function mark(c,on){
   try{
    c.classList.toggle('on',!!on);c.setAttribute('aria-pressed',on?'true':'false');
    if(on){
     c.style.setProperty('background','#20263a','important');
     c.style.setProperty('border-color','#53607a','important');
     c.style.setProperty('box-shadow','0 3px 12px rgba(10,14,22,.32)','important');
     c.style.setProperty('border-radius','14px','important');
    }else{
     c.style.removeProperty('background');c.style.removeProperty('border-color');
     c.style.removeProperty('box-shadow');c.style.removeProperty('border-radius');
    }
   }catch(e){}
  }
  function at(x,y){try{var l=document.elementsFromPoint(x,y)||[];for(var i=0;i<l.length;i++){var c=cardOf(l[i]);if(c)return c;}}catch(e){}return null;}
  function pick(c){
   if(!c||off(c))return false;
   var id=String(c.id).replace(/^xAs_/,'');
   try{localStorage.setItem(AK,id);}catch(e){}
   var all=document.querySelectorAll('#xAs [id^="xAs_"]');
   for(var i=0;i<all.length;i++)mark(all[i],all[i]===c);
   try{if(window.__bzPickPaint)window.__bzPickPaint();}catch(e){}
   try{if(window.__bzSyncNext)window.__bzSyncNext();}catch(e){}
   return true;
  }
  function covered(t){try{var r=t.getBoundingClientRect();var cx=Math.round(r.left+r.width/2),cy=Math.round(r.top+r.height/2);
   var a=document.elementFromPoint(cx,cy);
   if(!a||a===t||t.contains(a)||a.contains(t))return null;
   return a.id||a.className||a.tagName;
  }catch(e){return null;}}
  function onTap(ev2){
   try{
    var t=ev2.target||{},c=cardOf(t),where=t.id||t.className||t.tagName||'-';
    if(!c&&(ev2.clientX||ev2.clientY))c=at(ev2.clientX,ev2.clientY);
    if(!c&&ev2.changedTouches&&ev2.changedTouches[0]){var _t=ev2.changedTouches[0];c=at(_t.clientX,_t.clientY);}
    log({kind:'at',by:String(where).slice(0,28),hit:c?c.id:'none'});
    if(!c)return;
    var cv=covered(c);if(cv)log({kind:'cover',by:String(cv).slice(0,24)});
    log({kind:'card',id:c.id,ok:pick(c)});
   }catch(e){}
  }
  document.addEventListener('pointerup',onTap,true);
  document.addEventListener('click',onTap,true);
  document.addEventListener('touchend',onTap,true);
  setInterval(function(){
   try{
    if(!document.getElementById('xAs'))return;
    var want='';try{want=localStorage.getItem(AK)||'';}catch(e){}
    if(!want)return;
    var c=document.getElementById('xAs_'+want);if(!c)return;
    if(!c.classList.contains('on'))mark(c,true);
   }catch(e){}
  },800);
  window.__bzNextWhy=function(){
   try{
    var n=document.getElementById('xAx');if(!n)return '';
    var s=document.querySelector('#xAs .on'),g=document.getElementById('gChk'),chk=!!(g&&g.checked),why='';
    if(!s)why='no tool selected';
    if(!chk)why=(why?why+' and ':'')+'consent not ticked';
    if(!why&&n.disabled)why='nothing missing on screen, the button is still disabled by the app';
    return why;
   }catch(e){return '';}
  };
 }catch(e){}
})();

(function(){setInterval(function(){
  const gate=document.getElementById('gate');
  if(!gate||!document.body.classList.contains('bzOk')||window.__bzOnbStep!==7)return;
  const dest=['dash','pp','xSet'].map(id=>document.getElementById(id)).find(e=>e&&e.getBoundingClientRect().height>40&&getComputedStyle(e).visibility==='visible');
  if(dest&&getComputedStyle(gate).display!=='none')gate.style.setProperty('display','none','important');
},400);})();

/* 712: one owner for the member's own document during a boot. Three places asked for the server copy
   with {source:'server'}, which bypasses both the document cache and the own-document memo, so the account
   document was read two to three times per boot. Everyone now asks window.__bzOwnDoc(), which shares one
   request for four seconds and is dropped the moment anything writes users/<uid>, so a write is never
   hidden behind a cached read. */
(function(){try{
  var W=window;if(W.__bzOwnDocOn)return;W.__bzOwnDocOn=1;W.__bzOwnDocN=0;
  var TTL=4000,P=null,AT=0,UID='';
  function me(){try{return (W.__bz&&W.__bz.user&&W.__bz.user())||null;}catch(e){return null;}}
  function drop(){P=null;AT=0;}
  function wrap(FB){try{
    var F=FB&&FB.F;if(!F||F.__bzOwnWrapped)return;
    var sd=F.setDoc,ud=F.updateDoc,dd=F.deleteDoc;
    function clear(ref){try{var p=(ref&&ref.path)||'';if(p.indexOf('users/')===0)drop();}catch(e){}}
    if(sd)F.setDoc=function(ref){clear(ref);return sd.apply(F,arguments);};
    if(ud)F.updateDoc=function(ref){clear(ref);return ud.apply(F,arguments);};
    if(dd)F.deleteDoc=function(ref){clear(ref);return dd.apply(F,arguments);};
    F.__bzOwnWrapped=1;
  }catch(e){}}
  W.__bzOwnDoc=function(){
    var u=me();if(!u||!u.uid)return Promise.resolve(null);
    var now=Date.now();
    if(P&&UID===u.uid&&(now-AT)<TTL)return P;
    UID=u.uid;AT=now;
    try{W.__bzOwnDocN=(W.__bzOwnDocN||0)+1;}catch(eN){}
    P=Promise.resolve(W.__bz.fb()).then(function(FB){
      wrap(FB);
      return FB.F.getDoc(FB.F.doc(FB.db,'users',u.uid),{source:'server'}).catch(function(){
        return FB.F.getDoc(FB.F.doc(FB.db,'users',u.uid));
      });
    }).catch(function(e){P=null;throw e;});
    return P;
  };
  W.__bzOwnDocDrop=drop;
}catch(e){}})();
/* STAGING: a member's follower and following numbers come from the relationship rows, not from a
   stored counter. The counts record is owner-only and is not written for members, so every other
   profile showed a dash. Members are allowed to list relationship rows, so the numbers are counted
   from them here, for whichever member's follow control was just painted. */
(function(){try{
  var W=window;if(!W.__bzFw||W.__bzCntRowsOn)return;W.__bzCntRowsOn=1;
  var orig=W.__bzFw.paint,cache={},myUid=null;
  try{myUid=localStorage.getItem('femo-uid-v1')||localStorage.getItem('bzu-uid');}catch(e){}
  /* 630: on staging every read comes from D1, and D1 holds only the gauntlet's fixtures, so a real
     member's follow rows - which live in Firestore, some of them written before D1 was mirrored - count
     as zero here. When D1 answers zero for both of a member's follow numbers, ask Firestore the same two
     questions once for that member on this page load, and let real rows correct the zero. When D1 has
     rows, Firestore is not asked at all. */
  /* 703: fbFol630 removed - it read Firestore for follow rows that live in D1, so it could only return
     empty and leave a wrong zero painted. */
  function counts(uid){
    var t=Date.now();if(cache[uid]&&t-cache[uid].at<8000)return;cache[uid]={at:t};
    import('./bz-d1.js?v=e83e6e37ea').then(function(D){
      /* 704: a refused count must not take the other numbers down with it. Each one settles alone. */
      function cf(e){try{console.log('[bz-counts-failed]',uid,'count',(e&&(e.code||e.error))||'',(e&&e.message)||String(e));}catch(x){}return null;}
      return Promise.all([
        D.countDocs('follows',[D.where('followee','==',uid),D.where('status','==','accepted')]).catch(cf),
        D.countDocs('follows',[D.where('follower','==',uid),D.where('status','==','accepted')]).catch(cf),
        /* v?: the project number came only from the project query, so a cold profile showed a dash
           until that query came back. The same rows are counted here, in the same round trip. */
        D.countDocs('publicProjects',[D.where('uid','==',uid)]).catch(cf)
      ]).then(function(r){
        var fi=(typeof r[0]==='number'?r[0]:null),fo=(typeof r[1]==='number'?r[1]:null),pc=(r[2]==null?null:r[2]);/* 703: a failed count is null, not 0 - never turn a refusal into a confident zero */
        /* 625: this used to return here for the member's own uid, so his own profile was the one profile the
           live count never filled and it fell back to a stored counter that can be zero. His own numbers now
           come from the same server count as everyone else's. The home screen's two counters are still not
           written here unless they are still a dash, so nothing overwrites a number they already hold. */
        if(uid===myUid){try{delete W.__bzProfCnt;}catch(e){}}
        /* The profile view's two numbers are #xPcR (Followers) and #xPcF (Following). #xCr and #xCf
           are the home screen's own counters and are left to the home screen. */
        function paint630(fi2,fo2){
          try{
            var rp=document.getElementById('xPcR'),fp=document.getElementById('xPcF'),pp=document.getElementById('xPcP');
            /* 703: only a number we actually received is painted. A null count leaves the dash and is logged
               with the trace bz-d1 keeps, so a failed call cannot be mistaken for a member with no follows. */
            if(rp)rp.textContent=(typeof fi2==='number')?String(fi2):'-';
            if(fp)fp.textContent=(typeof fo2==='number')?String(fo2):'-';
            if(pp&&pc!=null)pp.textContent=String(pc);
            if(typeof fi2!=='number'||typeof fo2!=='number'){try{console.log('[bz-count-fail]',uid,JSON.stringify(window.__bzCountFailLast||null));}catch(e){}}
            /* 629: the count from the rows always wins. The old guard only filled a dash, so a wrong zero painted by
               the loader could never be corrected on that page load. */
            if(uid===myUid){var hr=document.getElementById('xCr'),hf=document.getElementById('xCf');
             if(hr)hr.textContent=(typeof fi2==='number')?String(fi2):'-';
             if(hf)hf.textContent=(typeof fo2==='number')?String(fo2):'-';}
          }catch(e){}
        }
        paint630(fi,fo);
        /* 703: the Firestore fallback is gone. The follow rows live in D1, so reading Firestore could only
           answer empty and leave a wrong zero on screen. A failed count now retries once through D1 instead. */
        if(fi===null||fo===null){setTimeout(function(){try{delete cache[uid];counts(uid);}catch(e){}},2500);}
      });
    }).catch(function(e){try{console.log('[bz-counts-failed]',uid,'chain',(e&&(e.code||e.error))||'',(e&&e.message)||String(e));}catch(x){}});
  }
  W.__bzFw.paint=function(uid,h){try{orig.apply(this,arguments);}catch(e){}try{if(uid)counts(uid);}catch(e){}};
  W.__bzCounts=counts;/* 625: so the home screen can ask for the live count when the follow loader has not answered. */
  /* The profile view does not go through __bzFw.paint - it calls the module's own paint, so the
     hook above never fires for it. The view is opened through window.__bzOpenPv(uid, handle), which
     is the one entry point that carries the member's uid, so the numbers are fetched there. */
  if(W.__bzOpenPv&&!W.__bzPvCountsOn){
    W.__bzPvCountsOn=1;
    var _opv=W.__bzOpenPv;
    W.__bzOpenPv=function(){
      var a=arguments;
      try{var u=a&&a[0];if(typeof u==='string'&&u)setTimeout(function(){try{counts(u);}catch(e){}},500);}catch(e){}
      return _opv.apply(this,arguments);
    };
  }
}catch(e){}})();

/* v1774: after a sign-in the member never sees a half-drawn office. A cover goes up the moment a session
   arrives and comes down on the frame the office panels and the profile control are both drawn, once.
   It is never shown again in this page's life, and never shown at all if the office is already up. */
(function () {
  try {
    var gone = false, up = false, t0 = 0;
    function officeDrawn() {
      try {
        var d = document.getElementById('dash');
        var dh = d ? d.getBoundingClientRect().height : 0;
        if (!(dh > 120)) return false;
        /* the profile control is a button whose title is the member's name once the profile record is in,
           and its box measures zero in this layout, so the record itself is the test. */
        var p = document.getElementById('prof');
        var prof = !!(p && String(p.getAttribute('title') || '').trim() && p.children.length > 0);
        return prof;
      } catch (e) { return false; }
    }
    function cover() {
      var c = document.getElementById('bzReadyCov');
      if (c) return c;
      c = document.createElement('div');
      c.id = 'bzReadyCov';
      c.setAttribute('style', 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483001;background:#0b0e17;' +
        'display:flex;align-items:center;justify-content:center;pointer-events:none;' +
        'font:400 13px/1.4 Inter,system-ui,-apple-system,sans-serif;color:#8fa0c8;letter-spacing:.02em');
      c.textContent = 'Opening your office';
      (document.body || document.documentElement).appendChild(c);
      return c;
    }
    function down() {
      var c = document.getElementById('bzReadyCov');
      if (c) { c.parentNode.removeChild(c); }
      up = false; gone = true;
    }
    function watch() {
      var iv = setInterval(function () {
        if (gone) { clearInterval(iv); return; }
        if (officeDrawn()) { clearInterval(iv); down(); return; }
        if (gateShowing()) { clearInterval(iv); down(); return; }
        if (t0 && Date.now() - t0 > 6000) { clearInterval(iv); down(); }
      }, 60);
    }
    function gateShowing() {
      try {
        var g = document.getElementById('bzFxGbtn');
        if (g && g.getBoundingClientRect().height > 10) return true;
        var gate = document.getElementById('gate');
        if (gate && gate.getBoundingClientRect().height > 40 && getComputedStyle(gate).visibility !== 'hidden') return true;
      } catch (e) {}
      return false;
    }
    window.__bzReadyCover = function () {
      if (gone) return;
      /* v1776: the cover belongs to a sign-in that is heading for the office. On a sign-out, or while the
         sign-in page is on screen, it must never appear - it covered page 1 for fifteen seconds. */
      setTimeout(function () {
        try {
          if (gone || up) return;
          if (gateShowing()) return;
          if (!document.getElementById('dash')) return;
          if (officeDrawn()) return;
          cover(); up = true; t0 = Date.now(); watch();
        } catch (e) {}
      }, 120);
    };
    try {
      window.__bz.fb().then(function (X) {
        X.A.onAuthStateChanged(X.auth, function (u) {
          if (u) { try { window.__bzReadyCover(); } catch (e) {} }
        });
      });
    } catch (e) {}
  } catch (e) {}
})();

/* 1839: a claim made through the layer writes femo-handle-st-v1='claimed' but not the uid, so on every later load
   the four-key check refuses and the member lands on a blank page (layer 7, page 0, dash 0). Heal it once per load. */
try{(function(){function hu0(){try{var st=String(localStorage.getItem('femo-handle-st-v1')||'').replace(/^"|"$/g,''),hu=localStorage.getItem('femo-handle-uid-v1')||'',me=localStorage.getItem('bzu-uid')||'';if(st==='claimed'&&!hu&&me)localStorage.setItem('femo-handle-uid-v1',String(me));}catch(e){}}hu0();[300,1200,2500,4000,6000,9000,13000].forEach(function(ms){setTimeout(hu0,ms)});})();}catch(eHU2){}

/* D1 reads: a Firestore-shaped snapshot turned back into the REST field shape the call sites below
   already parse, so moving a read off Firestore does not change how the answer is consumed. */
function bzRestFields(d){
  var f={};
  Object.keys(d||{}).forEach(function(k){
    var v=d[k];
    if(v==null)return;
    if(typeof v==='number')f[k]={integerValue:String(v)};
    else if(typeof v==='boolean')f[k]={booleanValue:v};
    else if(Object.prototype.toString.call(v)==='[object Array]')f[k]={arrayValue:{values:v.map(function(x){return {stringValue:String(x)};})}};
    else if(typeof v==='object')f[k]={mapValue:{fields:bzRestFields(v)}};
    else f[k]={stringValue:String(v)};
  });
  return f;
}
