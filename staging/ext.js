function rcOK(v){return typeof v==='number'||(typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v));}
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
function projs(){var a=rd(PK,[]);return Array.isArray(a)?a:[];}
/* v579: the project count and list come from the account (publicProjects), not only this device.
   A device with empty local storage used to show 0 projects and then publish that 0 to the account. */
function hydrateProj(){
 /* v594: this reads the account's projects through window.__bz, so it works from any scope. */
 var u=null;try{u=window.__bz&&window.__bz.user&&window.__bz.user();}catch(e){}
 if(!u||!u.uid||!window.__bz||!window.__bz.fb)return;
 window.__bz.fb().then(function(FB){var F=FB.F;
  return F.getDocs(F.query(F.collection(FB.db,'publicProjects'),F.where('uid','==',u.uid),F.limit(50))).then(function(s){
   var a=[];s.forEach(function(d){var x=d.data()||{};a.push({id:d.id,name:x.title||'',link:x.link||'',desc:x.note||'',ts:x.ts||x.created||0,photo:x.photo||'',rc:x.rc||'',uid:x.uid||u.uid,handle:x.handle||''});});
   try{window.__bzProjOk=1;window.__bzProjFail=0;}catch(e){}
   if(!a.length){try{if(typeof paintProj==='function')paintProj();}catch(e){}return;}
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
function me2(){try{var u=Z.user();return u&&u.uid?u:null;}catch(e){return null;}}
function cmRows(sn){var a=[];sn.forEach(function(d){var x=d.data();if(x){x.__id=d.id;a.push(x);}});return a;}
function cmEr(box,t){var e=box.querySelector('.er');if(e)e.textContent=t;}
function cmRender(box,i){var p=projs()[i];if(!p)return;box._i=i;box._edit=null;box._pe=-1;box._reply='';
 if(!p.pub){var n=Array.isArray(p.notes)?p.notes:[];
  box.innerHTML='<div class="cn">Private project. Only you can see these comments. Nobody else can find this project.</div>'+(n.length?n.map(function(x,k){return '<div class="cr">'+esc(x.text)+'<a class="x" data-k="pedit" data-j="'+k+'">Edit</a><a class="x" data-k="del" data-j="'+k+'">Delete</a><div class="cd">'+esc(new Date(x.ts||0).toLocaleString())+'</div></div>';}).join(''):'<div class="cn">No comments yet.</div>')+'<div class="ci"><input maxlength="300" placeholder="Write a comment (only you see it)" aria-label="Comment"><button data-k="send">Send</button></div><div class="er"></div>';return;}
 var u=me2(),h=rd('femo-handle-v1','');
 if(!u||!h||!/^[A-Za-z0-9_]+$/.test(p.id||'')){box.innerHTML='<div class="cn">Sign in and pick a username to read and write comments on a Public project.</div>';return;}
 box.innerHTML='<div class="cn">Loading comments...</div>';var pid=u.uid+'_'+p.id;
 fbq2(function(F,db){return F.getDocs(F.query(F.collection(db,'publicProjects',pid,'comments'),F.orderBy('ts','desc'),F.limit(30)));}).then(function(sn){
  var a=cmRows(sn).sort(function(x,y){return (x.ts||0)-(y.ts||0);});box._cm=a;
  box.innerHTML=(a.length?a.map(function(x,k){var mine=x.uid===u.uid;return '<div class="cr"><b dir="ltr">'+(window.__bzDN&&x.handle?window.__bzDN(x.handle):esc(x.handle))+'</b>'+(window.__bzCeo?window.__bzCeo(x.handle):'')+' '+(x.replyTo?'<span class="cq" dir="ltr">'+(window.__bzDN?window.__bzDN(x.replyTo):esc(x.replyTo))+'</span> ':'')+'<span dir="auto">'+esc(x.text)+'</span>'+(mine?'<a class="x" data-k="edit" data-j="'+k+'">Edit</a>':'')+'<a class="x" data-k="like" data-j="'+k+'">'+(((x.likes||[]).indexOf(u.uid)>=0)?'Liked':'Like')+'</a>'+(x.likes&&x.likes.length?'<span class="cl">'+x.likes.length+'</span>':'')+'<a class="x" data-k="reply" data-j="'+k+'">Reply</a><a class="x" data-k="del" data-j="'+k+'">Delete</a></div>';}).join(''):'<div class="cn">No comments yet.</div>')+'<div class="ci"><input maxlength="140" placeholder="Write a comment (140 characters)" aria-label="Comment"><button data-k="send">Send</button></div><div class="er"></div>';
 }).catch(function(){box.innerHTML='<div class="cn" style="color:#ff9c9c">Could not load comments. Public projects need the project to be published first (a minute after you set it Public).</div>';});}
function cmClick(e,box){var b=e.target.closest&&e.target.closest('[data-k]');if(!b||!box.contains(b))return false;var k=b.getAttribute('data-k'),j=+b.getAttribute('data-j'),i=box._i,L=projs(),p=L[i];if(!p)return true;
 var inp=box.querySelector('.ci input');
 if(!p.pub){if(k==='send'){var t=(inp.value||'').trim();if(!t)return true;if(t.length>300)t=t.slice(0,300);var n=Array.isArray(p.notes)?p.notes:[];if(box._pe>=0&&n[box._pe]){n[box._pe].text=t;n[box._pe].edited=Date.now();p.notes=n;wr(PK,L);cmRender(box,i);return true;}if(n.length>=100){cmEr(box,'Limit reached (100). Delete one first.');return true;}n.push({text:t,ts:Date.now()});p.notes=n;wr(PK,L);cmRender(box,i);}
  else if(k==='pedit'){var nn=Array.isArray(p.notes)?p.notes[j]:null;if(!nn)return true;inp.value=nn.text;inp.focus();box._pe=j;box.querySelector('.ci button').textContent='Save';cmEr(box,'Editing your comment. Tap Save.');}
  else if(k==='del'){if(Array.isArray(p.notes)){p.notes.splice(j,1);wr(PK,L);cmRender(box,i);}}return true;}
 var u=me2(),h=rd('femo-handle-v1',''),pid=u?u.uid+'_'+p.id:'';if(!u||!h)return true;
 if(k==='edit'){var x=(box._cm||[])[j];if(!x)return true;inp.value=x.text;inp.focus();box._edit=x.__id;box.querySelector('.ci button').textContent='Save';cmEr(box,'Editing your comment. Tap Save.');return true;}
 if(k==='del'){var y=(box._cm||[])[j];if(!y)return true;__bzConfirm('Delete this comment?','Delete',function(){fbq2(function(F,db){return F.deleteDoc(F.doc(db,'publicProjects',pid,'comments',y.__id));}).then(function(){cmRender(box,i);}).catch(function(){cmEr(box,'Could not delete.');});});return true;}
 if(k==='like'){var z=(box._cm||[])[j];if(!z)return true;var arr=Array.isArray(z.likes)?z.likes.slice():[];var at=arr.indexOf(u.uid);if(at>=0)arr.splice(at,1);else arr.push(u.uid);z.likes=arr;cmRender(box,i);fbq2(function(F,db){return F.updateDoc(F.doc(db,'publicProjects',pid,'comments',z.__id),{likes:arr}).then(function(){if(z.uid===u.uid)return;var nr=F.doc(db,'notes',u.uid+'_'+z.uid+'_clike_'+pid+'_'+z.__id);if(at>=0)return F.deleteDoc(nr).catch(function(){});return F.setDoc(nr,{to:z.uid,from:u.uid,fromHandle:h,kind:'clike',post:pid,ts:Date.now()}).catch(function(){});});}).catch(function(){cmEr(box,'Like is saved on this phone only (the server did not accept it).');});return true;}
 if(k==='reply'){var z2=(box._cm||[])[j];if(!z2)return true;inp.value=z2.handle+' ';inp.focus();box._reply=z2.handle;cmEr(box,'Replying to '+z2.handle+'.');return true;}
 if(k==='send'){var t2=(inp.value||'').trim();if(!t2)return true;if(t2.length>140)t2=t2.slice(0,140);cmEr(box,'');
  if(box._edit){var eid=box._edit;fbq2(function(F,db){return F.updateDoc(F.doc(db,'publicProjects',pid,'comments',eid),{text:t2});}).then(function(){cmRender(box,i);}).catch(function(){cmEr(box,'Not saved. Your comment is unchanged (the server may not allow edits yet).');});return true;}
  var full=false;fbq2(function(F,db){return F.getDocs(F.query(F.collection(db,'publicProjects',pid,'comments'),F.where('uid','==',u.uid),F.limit(3))).then(function(sn){var used={};cmRows(sn).forEach(function(x){used[x.__id]=1;});var sl=-1;for(var q=0;q<3;q++){if(!used[u.uid+'_'+q]){sl=q;break;}}if(sl<0){full=true;return;}return F.setDoc(F.doc(db,'publicProjects',pid,'comments',u.uid+'_'+sl),{uid:u.uid,handle:h,text:t2,ts:Date.now(),replyTo:box._reply||''});});}).then(function(){if(full){cmEr(box,'You can write up to 3 comments on one project. Delete one to write another.');return;}cmRender(box,i);}).catch(function(){cmEr(box,'Not sent. The project may not be published yet (wait a minute after setting it Public), or the server did not allow it.');});return true;}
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
 else if(a==='del'){__bzConfirm('Delete this project permanently? It is removed from your list and, if it is Public, its public copy is taken down from Members. This cannot be undone.','Delete',function(){L.splice(i,1);wr(PK,L);paintProj();try{window.__bzPubSync();}catch(x){}});}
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
 var a=$('xNm'),b=$('xLn'),c=$('xBio');var pnm='';try{pnm=String(JSON.parse(localStorage.getItem('femo-profile-v1')||'{}').name||'').trim();}catch(e){}var hd='';try{hd=JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'';}catch(e){}var n2='<span class="nmx" style="position:relative;display:inline-block;font-family:Inter,system-ui,-apple-system,\'Segoe UI\',Roboto,Arial,sans-serif;letter-spacing:0;font-size:28px;font-weight:800;direction:ltr;unicode-bidi:isolate">'+(pnm?esc(pnm):(hd?esc(String(hd).toUpperCase()):esc(nm)))+(function(){var bg=(window.__bzCeo?window.__bzCeo(hd):'');return bg?'<span class="bdgx">'+bg+'</span>':'';})()+'</span>';if(a.innerHTML!==n2)a.innerHTML=n2;var l2=String(nm||ln||'').replace(/\s*[\u00b7|]\s*[^\s@]+@[^\s@]+/g,'').replace(/[^\s@]+@[^\s@]+/g,'').trim();if(!l2||l2==='Not signed in')l2='';if(pnm&&hd)l2='@'+hd;if(b.textContent!==l2)b.textContent=l2;b.setAttribute('dir','ltr');var sb=$('xSetNm');if(!sb){sb=document.createElement('button');sb.type='button';sb.id='xSetNm';sb.textContent='Set Botzaar name';sb.style.cssText='display:none;margin:8px auto 0;padding:9px 16px;border-radius:12px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation';b.parentNode.insertBefore(sb,b.nextSibling);sb.onclick=function(){var ask=window.__bzPrompt;var go=function(v){v=String(v||'').replace(/[<>&"]/g,'').trim().slice(0,20);if(v.length<2)return;try{window.__bzApplyName(v);}catch(e){}try{sync();}catch(e){}};if(ask)ask('Your Botzaar name (2 to 20 characters):','',go);else{var v=window.prompt('Your Botzaar name (2 to 20 characters):','');if(v)go(v);}};}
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
 var c=window.__bzCnt||{},f=$('xCf'),r=$('xCr'),q=$('xCp');if(!window.__bzFolCnt&&window.__bzFwLoad){var _nw=Date.now();if(!lbl.__fk||_nw-lbl.__fk>30000){try{var _fu=window.__bz.user&&window.__bz.user();if(_fu){lbl.__fk=_nw;window.__bzFwLoad(function(){try{lbl();}catch(e){}});}}catch(e){}}}var fc=window.__bzFolCnt;if(f)f.textContent=fc?String(fc.following):'-';if(r)r.textContent=fc?String(fc.followers):'-';if(q)q.textContent=String(L.length);var _n1=$('xN1');if(_n1)_n1.textContent=String(L.length);}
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
function valid(h){if(!/^[a-z0-9_]{3,20}$/.test(h))return 'Use 3 to 20 letters, numbers or underscore (no spaces, no capitals).';if(RES.indexOf(h)>=0)return 'That name is reserved. Pick another.';return '';}
function user(){try{return Z.user?Z.user():null;}catch(e){return null;}}
function claim(h,cb){var u=user();if(!u||!Z.fb){cb('nouser');return;}
 Z.fb().then(function(FB){var F=FB.F,ref=F.doc(FB.db,'handles',h);
  F.getDoc(ref).then(function(sn){if(sn.exists()&&sn.data().uid!==u.uid){cb('taken');return;}
   F.setDoc(ref,{uid:u.uid,created:Date.now()}).then(function(){cb('ok');}).catch(function(e){cb('err:set:'+String(e&&(e.code||e.message)||'unknown').replace(/^firestore\//,'').slice(0,60));});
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
function publish(cb){var u=user(),h=handle();if(rd(OUTK,'')==='1'||!u||!h||!Z.fb||pubBusy){if(cb)cb(false);return;}var on=pubOn();pubBusy=true;lastPub=Date.now();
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
g.innerHTML='<div dir="ltr" style="text-align:center"><svg viewBox="0 0 6235 1280" style="height:26px;width:auto;display:inline-block;vertical-align:0" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg></div><div style="font-size:11px;color:#8fa0c8;margin-top:18px" id="xGs">Step 6 of 6</div><div style="font-size:20px;font-weight:bold;margin:8px 0 6px" id="xGh">Choose your username and avatar</div><div id="xGu"><div style="font-size:12.5px;color:#8fa0c8;line-height:1.5;margin-bottom:14px">Pick a username and your Botzaar name (the name people see in the app). Username: lowercase letters, numbers and underscore, 3 to 20 characters.</div><div style="font-size:13px;font-weight:bold;margin:0 0 8px;text-align:left">Username</div><div style="position:relative"><span class="at">@</span><input id="xGi" maxlength="20" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="yourname"></div><div style="font-size:13px;font-weight:bold;margin:16px 0 8px;text-align:left">Botzaar name</div><div style="position:relative"><input id="xGnm" maxlength="20" autocomplete="off" placeholder="Your name in Botzaar" style="padding-left:14px"></div></div><div id="xGa"><div style="font-size:13px;font-weight:bold;margin:16px 0 8px;text-align:left">Your avatar <span style="color:#ffb86b">(pick one)</span></div><div id="xGah" style="font-size:11.5px;color:#ffb86b;margin:0 0 8px;text-align:left">Pick one avatar to continue.</div><div style="display:flex;gap:12px"><button type="button" class="xfg" id="xFb"><canvas width="92" height="128"></canvas><span>Boy boss</span></button><button type="button" class="xfg" id="xFg"><canvas width="92" height="128"></canvas><span>Girl boss</span></button></div></div><div class="er" id="xGe"></div><button class="go" id="xGb">Continue</button><button type="button" id="xGk" style="width:100%;margin-top:12px;padding:12px;border-radius:12px;border:1px solid #3a4468;background:transparent;color:#c7d0ea;font:inherit;font-size:14px;font-weight:bold">Back</button><div class="nt" id="xGn"></div>';
document.body.appendChild(g);
var gi=$('xGi'),ge=$('xGe'),gb=$('xGb'),gn=$('xGn');
var gnm=$('xGnm');try{var _p0=JSON.parse(localStorage.getItem('femo-profile-v1')||'{}');if(_p0&&_p0.name)gnm.value=String(_p0.name).slice(0,20);}catch(e){}
window.__bzApplyName=function(n){applyName(n);};
function applyName(nm){try{var pr=$('prof'),pp=$('pp');pr.click();$('ppName').value=nm;$('ppOk').click();pp.style.display='none';}catch(e){}try{if(window.__bzSetBossName)window.__bzSetBossName(nm);}catch(e){}}
$('xGk').onclick=function(){/* v769: Back hides the screen and keeps it hidden; it no longer pulls the other gate open. */try{window.__bzGateDismissed=1;window.__bzGateBack=true;window.__bzAvSheet=0;window.__bzForceStep6=0;g.style.display='none';}catch(e){g.style.display='block';}};
/* v800: the note follows what the sheet is actually asking for. An avatar only sheet does not talk about usernames. */
window.__bzGateNote=function(nu){try{gn.textContent=nu?'Your username is shown on your profile as @username. Other signed-in members can find you by it in Members search.':'This is your boss avatar in the office. You can change it any time from your profile.';}catch(e){}};
window.__bzGateNote(true);
gi.oninput=function(){/* bz-fix8: keep the typed username across any repaint. */try{window.__bzUn=gi.value;}catch(e){}var v=gi.value.toLowerCase().replace(/[^a-z0-9_]/g,'');if(v!==gi.value)gi.value=v;ge.textContent=v.length>=3?valid(v):'';};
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
function done(){ge.textContent='';gi.value='';g.style.display='none';window.__bzGateDismissed=1;window.__bzAvSheet=0;}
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
 var nmv=gnm.value.replace(/[<>&"]/g,'').trim().slice(0,14);if(needU&&nmv.length<2){ge.textContent='Enter your Botzaar name (2 to 14 characters).';try{gnm.focus();}catch(x1){}return;}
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
 /* STAGING v334: Edit Profile carries a username field, but only for an account that has none. It is a
    repair path for a member who reached the office without a username, not a second way to redo the
    signup: the moment the account has a username the block removes itself. */
 (function(){
  var tries=0;
  function mount(){
   var ed=document.getElementById('xEdit');
   if(!ed){ if(++tries>40)return; setTimeout(mount,500); return; }
   if(document.getElementById('bzFixU'))return;
   var d=document.createElement('div'); d.id='bzFixU';
   d.style.cssText='margin:10px 0 0;padding:10px 12px;border:1px solid #2b3560;border-radius:12px;background:#0e1424';
   d.innerHTML='<div style="font-size:12px;color:#c9d3ee;line-height:1.5;margin-bottom:8px">Your account has no username yet. Choose one to finish your signup.</div>'
    +'<input id="bzFixUIn" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="username" style="width:100%;padding:11px;border-radius:10px;border:1px solid #2b3560;background:#0b0f1a;color:#fff;font:inherit">'
    +'<button id="bzFixUGo" type="button" style="width:100%;margin-top:8px;padding:11px;border-radius:10px;border:1px solid #2b5c47;background:#12241c;color:#7ee2a8;font:inherit;font-size:13.5px;font-weight:800">Save username</button>'
    +'<div id="bzFixUM" style="font-size:12px;margin-top:6px;color:#ff9a9a"></div>';
   ed.appendChild(d);
   function paint(){ try{ d.style.display = handle() ? 'none' : 'block'; }catch(e){} }
   paint(); setInterval(paint,1500);
   document.getElementById('bzFixUGo').onclick=function(){
    var m=document.getElementById('bzFixUM'), b=this, i=document.getElementById('bzFixUIn');
    var h=String(i&&i.value||'').replace(/^@/,'').trim().toLowerCase();
    var e=valid(h); if(e){ m.style.color='#ff9a9a'; m.textContent=e; return; }
    b.disabled=true; m.style.color='#c9d3ee'; m.textContent='Saving...';
    claim(h,function(r){
     b.disabled=false;
     if(r==='taken'){ m.style.color='#ff9a9a'; m.textContent='That username is taken. Try another.'; return; }
     if(r!=='ok'){ m.style.color='#ff9a9a'; m.textContent=claimWhy(r); return; }
     wr(HK,h); wr(SK,'claimed');
     try{ localStorage.setItem('femo-handle-uid-v1',String((user()||{}).uid||'')); }catch(e2){}
     try{ if(window.__bzPublish)window.__bzPublish(); }catch(e3){}
     m.style.color='#7ee2a8'; m.textContent='Saved. Your username is @'+h+'.';
     paint();
    });
   };
  }
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',function(){ setTimeout(mount,600); }); } else { setTimeout(mount,600); }
 })();
window.__bzHealSt=function(){try{var raw=String(localStorage.getItem('femo-handle-st-v1')||'').replace(/^"|"$/g,'');if(raw==='step6'&&!window.__bzForceStep6){try{localStorage.setItem('femo-handle-st-v1',JSON.stringify('claimed'));}catch(e){}return 'claimed';}return raw;}catch(e){return '';}};
window.__bzHandleArrived=function(){try{if(!handle())return;window.__bzHealSt();var _gu=$('xGu');var _su=document.getElementById('xSetUser');if(_su)_su.style.display='none';if(_gu)_gu.style.display='none';var _gg=document.getElementById('xGate')||g;if(_gg&&_gg.style.display==='block'&&!window.__bzForceStep6){if(figHave()){_gg.style.display='none';}else{var _gh=$('xGh');if(_gh)_gh.textContent='Choose your avatar';}}}catch(e){}};
function gateTick(){/* v829: a handle that is already here wins over a stale step6 flag and over an open username block, so a member who has one never sees the username pill again. */try{if(handle()){window.__bzHealSt();var _gu0=$('xGu');if(_gu0)_gu0.style.display='none';}}catch(e){}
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
/* restore boss figure and username from the member's own public profile on a new device */
var infDone=false;
var _rT0=0;
setInterval(function(){if(infDone)return;var u=user();if(!u||!Z.fb)return;if(figHave()&&handle()){infDone=true;window.__bzRestoreDone=true;window.__bzProfDocLoaded=true;try{window.bzProfGate&&window.bzProfGate();}catch(e){}return;}if(!_rT0)_rT0=Date.now();infDone=true;
 Z.fb().then(function(FB){var F=FB.F;return F.getDoc(F.doc(FB.db,'publicProfiles',u.uid));}).then(function(d){
  window.__bzRestoreDone=true;window.__bzProfDocLoaded=true;try{window.bzProfGate&&window.bzProfGate();}catch(e){}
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
 pb2.onclick=function(){if(!user()||!handle())return;wr(PVK,rd(PVK,'')==='0'?'':'0');paintPh();if(!pubBusy)publish();};setInterval(function(){if(set.style.display==='block'&&!window.__bzSetFrozen)paintPh();},2000);paintPh();
 var sec3=document.createElement('div');sec3.className='sec';sec3.id='xPubD';sec3.innerHTML='<h3>DELETE MY PUBLIC DATA</h3><div class="st" id="xDelT" style="font-size:12px;color:#c9d3ee;line-height:1.5"></div><button id="xDelB" style="width:100%;padding:12px;border-radius:12px;border:1px solid #6b2b35;background:#2a1218;color:#ffb3bd;font:inherit;font-size:14px;font-weight:bold;margin-top:10px"></button><div id="xDelM" style="font-size:12px;margin-top:8px"></div>';sec2.parentNode.insertBefore(sec3,sec2.nextSibling);
var EK='femo-emailfind-v1';
 var sec4=document.createElement('div');sec4.className='sec';sec4.id='xEmF';sec4.innerHTML='<h3>FIND ME BY EMAIL</h3><div class="st" id="xEmT" style="font-size:12px;color:#c9d3ee;line-height:1.5"></div><button id="xEmB" class="xpb"></button><div id="xEmM" style="font-size:12px;margin-top:8px;color:#c9d3ee"></div>';sec2.parentNode.insertBefore(sec4,sec2.nextSibling);
 var emT=$('xEmT'),emB=$('xEmB'),emM=$('xEmM');
 function emHash(){var u=user(),e=u&&u.email;if(!e||!window.crypto||!crypto.subtle)return Promise.resolve('');return crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(e).toLowerCase().trim())).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');});}
 function paintEm(){var on=rd(EK,'')==='1';emB.className='xpb'+(on?' on':'');emB.textContent=on?'Email search: ON (tap to turn off)':'Let people find me by my email';emT.innerHTML='Off by default. When on, a member who types your <b>full email exactly</b> finds you by @username. Your email is never shown to anyone, and nobody can browse or list emails. Turn it off any time.';emB.disabled=!user()||!handle();}
 emB.onclick=function(){var u=user(),h=handle();if(!u||!h||!Z.fb)return;var on=rd(EK,'')==='1';
  if(!on&&!u.emailVerified&&!/\.invalid$/i.test(String(u.email||''))){emM.style.color='#ff9c9c';emM.textContent='Verify your email first.';return;}
  emB.disabled=true;emM.style.color='#c9d3ee';emM.textContent='Saving...';
  emHash().then(function(hs){if(!hs)throw new Error('x');return Z.fb().then(function(FB){var F=FB.F,db=FB.db,ref=F.doc(db,'emailLookup',hs);return on?F.deleteDoc(ref):F.setDoc(ref,{uid:u.uid,handle:h});});}).then(function(){wr(EK,on?'':'1');emM.style.color='#7ee2a8';emM.textContent=on?'Off. People can no longer find you by email.':'On. People who type your full email can find you.';paintEm();}).catch(function(){emB.disabled=false;emM.style.color='#ff9c9c';emM.textContent='Not saved. The server did not allow it yet (it needs the new Firestore rules).';});};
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
 pb.onclick=function(){var u=user();if(!u||!Z.fb||!handle())return;var on=pubOn();pb.disabled=true;var want=!on;wr(OK2,want?'1':'0');pubRec=want;
  /* v705: write the choice straight to the account record, so it holds after a refresh and on another device. */
  try{Z.fb().then(function(FB){return FB.F.setDoc(FB.F.doc(FB.db,'publicProfiles',u.uid),{pub:want?1:0},{merge:true});}).catch(function(){});}catch(e){}
  publish(function(ok){pb.disabled=false;if(!ok){wr(OK2,on?'1':'0');pt.innerHTML='<span style="color:#ff8c8c">Not saved. The server does not allow it yet (it needs the Firestore rules). Nothing was published.</span>';return;}paintPub();});};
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
function load(cb){var u=me();if(!u||!Z.fb||busy||inflight){if(cb)cb();return;}/* v752: once loaded, do not re-read the graph for five minutes */if(loaded&&lastLoad&&(Date.now()-lastLoad)<300000){if(cb)cb();return;}busy=true;lastLoad=Date.now();
 fb(function(F,db){var c=F.collection(db,'follows');return Promise.all([F.getDocs(F.query(c,F.where('follower','==',u.uid),F.limit(100))),F.getDocs(F.query(c,F.where('followee','==',u.uid),F.limit(100)))]);}).then(function(r){
  out={};inn={};r[0].forEach(function(d){var x=d.data();if(x)out[x.followee]={status:x.status,h:x.followeeHandle||''};});r[1].forEach(function(d){var x=d.data();if(x)inn[x.follower]={status:x.status,h:x.followerHandle||''};});
  loaded=true;err='';var fo=0,fi=0,p=0;Object.keys(out).forEach(function(k){if(out[k].status==='accepted')fo++;});Object.keys(inn).forEach(function(k){if(inn[k].status==='accepted')fi++;else if(inn[k].status==='pending')p++;});
  window.__bzFolCnt={followers:fi,following:fo};window.__bzFolPend=p;
 }).catch(function(){err='Follow is not switched on yet. It needs new server rules.';}).then(function(){busy=false;try{window.__bzPaintBadge();}catch(e){}paintQ();if(cur)paint(cur.uid,cur.h);try{if(window.__bzFrKick)window.__bzFrKick();}catch(e2){}if(cb)cb();});}
function bump(){var fo=0,fi=0,p=0;Object.keys(out).forEach(function(k){if(out[k].status==='accepted')fo++;});Object.keys(inn).forEach(function(k){if(inn[k].status==='accepted')fi++;else if(inn[k].status==='pending')p++;});
 window.__bzFolCnt={followers:fi,following:fo};window.__bzFolPend=p;try{window.__bzPaintBadge();}catch(e){}paintQ();if(cur)paint(cur.uid,cur.h);
 var Cr=document.getElementById('xPcR'),Cf=document.getElementById('xPcF'),inPv=function(e){try{return !!(e&&e.closest&&e.closest('#xPv'));}catch(_e){return false;}};if(Cr&&!inPv(Cr))Cr.textContent=String(fi);if(Cf&&!inPv(Cf))Cf.textContent=String(fo);}
function later(uid,job){inflight++;var done=function(){inflight--;if(!inflight)load();};ops[uid]=(ops[uid]||Promise.resolve()).then(job).then(done,done);ops[uid]=ops[uid].catch(function(){});}
function put(uid,h,skip){var u=me(),mh=myH();if(!u||!mh){err2('Pick your @username first.');return;}
 out[uid]={status:'pending',h:h};bump();
 if(!skip){try{if(window.__bzFrActs)window.__bzFrActs.mirrorSend(uid,h);}catch(e){}}
 later(uid,function(){return fb(function(F,db){return F.setDoc(F.doc(db,'follows',u.uid+'_'+uid),{follower:u.uid,followee:uid,followerHandle:mh,followeeHandle:h,status:'pending',ts:Date.now()});}).catch(function(){delete out[uid];bump();err2('Not sent. The server did not allow it (you may be blocked, or the rules are not updated yet).');});});}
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
 later(uid,function(){return fb(function(F,db){return F.setDoc(F.doc(db,'follows',u.uid+'_'+uid),{follower:u.uid,followee:uid,followerHandle:mh,followeeHandle:h,status:'accepted',ts:Date.now()});}).catch(function(){delete out[uid];bump();err2('Could not save.');});});}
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
window.__bzCntSync=function(){var u=me();if(!u||!Z.fb||!loaded)return;if(window.__bzCntOff)return;try{if(JSON.parse(localStorage.getItem('femo-handle-st-v1')||'""')!=='claimed')return;}catch(e0){return;}var fi=0,fo=0;Object.keys(out).forEach(function(k){if(out[k].status==='accepted')fo++;});Object.keys(inn).forEach(function(k){if(inn[k].status==='accepted')fi++;});var pc=-1;try{var _pl=JSON.parse(localStorage.getItem('femo-projects-v1'));if(Array.isArray(_pl))pc=_pl.length;}catch(e){}var key='femo-cnt-v1',sig=fi+'/'+fo+'/'+pc;var old='';try{old=localStorage.getItem(key)||'';}catch(e){}if(old===sig)return;fb(function(F,db){var t=Date.now();return Promise.all([F.setDoc(F.doc(db,'publicProfiles',u.uid),{fcnt:fi,wcnt:fo,cntTs:t},{merge:true}),F.setDoc(F.doc(db,'profileCounts',u.uid),(pc>=0?{fcnt:fi,wcnt:fo,pcnt:pc,ts:t}:{fcnt:fi,wcnt:fo,ts:t}),{merge:true})]);}).then(function(){try{localStorage.setItem(key,sig);}catch(e){}}).catch(function(er){/* v760: the server rules refuse this write today. Retrying it every 5 s kept the write stream busy and delayed every other write (username, comment, like) by 3 to 6 s. Stop for this page load. */if(er&&er.code==='permission-denied')window.__bzCntOff=true;});};setInterval(function(){try{window.__bzCntSync();}catch(e){}},5000);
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
t.innerHTML='<b style="color:#fff">Step 1 of 6.</b> Sign in or create your account.';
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
  t.innerHTML=(window.__bzPiLine?window.__bzPiLine():'<b style="color:#fff">Step 1 of 6.</b> Sign in with Pi, Google, or your email.');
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
  var _isEm=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em);var _un=em.replace(/^@/,'').toLowerCase();if(mode==='in'&&!_isEm&&!/^[a-z0-9_]{3,20}$/.test(_un)){go.disabled=false;fmsg('e','Type your email, or your @username.');return;}if(mode==='up'&&!_isEm){go.disabled=false;fmsg('e','Type your email.');return;}var p=mode==='in'?(_isEm?Promise.resolve(em):fetch('https://staging-disabled.invalid/pi/auth/user',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:_un,password:pw})}).then(function(r){if(r.status===429){var x=new Error('t');x.code='auth/too-many-requests';throw x;}if(!r.ok){var y=new Error('w');y.code='auth/invalid-credential';throw y;}return r.json();}).then(function(j){if(!j||!j.email){var y=new Error('w');y.code='auth/invalid-credential';throw y;}return j.email;},function(e){if(e&&e.code)throw e;var z=new Error('n');z.code='auth/network-request-failed';throw z;})).then(function(_em2){return A.signInWithEmailAndPassword(FB.auth,_em2,pw);}):A.createUserWithEmailAndPassword(FB.auth,em,pw).then(function(r){try{A.sendEmailVerification(r.user).catch(function(){});}catch(x){}return r;});
  return p.then(function(){P.value='';msg(mode==='up'?'Account created. We sent a verification link to your email.':'','k');go.disabled=false;});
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
bx.innerHTML='<div id="xAh" style="font-size:12px;color:#8fa0c8;margin-bottom:10px"><b style="color:#fff">'+(window.__bzStepLabel?window.__bzStepLabel(2,'Choose your AI assistant.'):'Step 2 of 6. Choose your AI assistant.')+'</b></div><div style="font-size:13px;font-weight:bold;margin-bottom:8px">Which AI assistant do you use?</div><div id="xAn"></div><div class="xbox"><div class="xbt">API KEY</div><div class="row" id="xAsI"></div></div><div class="xbox"><div class="xbt">MCP TOOLS</div><div class="row" id="xAsM"></div></div><button type="button" id="xAx" style="width:100%;margin-top:12px;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold">Next</button><small>Logos are shown only to identify each assistant. Botzaar is not affiliated with or endorsed by them.</small>';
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
function pnState(){if(consentOk()&&gChk)gChk.checked=true;var ok=!!(gChk&&gChk.checked)||!!consentOk();pn.disabled=!ok;pn.style.opacity=ok?'1':'.45';pn.style.background=ok?'#5fd0c4':'#1b2238';pn.style.color=ok?'#111':'#6f7da3';}
function consentOk(){try{return gCons&&gCons.style.display==='none'&&!(gChk&&gChk.checked);}catch(e){return false;}}
pn.onclick=function(){pnState();if(pn.disabled)return;permDone=true;try{localStorage.setItem(PERM,'1');}catch(x){}if(window.__bzOnbMove)window.__bzOnbMove(4);if(window.__bzOnbHold)window.__bzOnbHold();if(window.__bzGateRender)window.__bzGateRender();mode();window.scrollTo(0,0);};
if(gChk)gChk.addEventListener('change',pnState);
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
$('xAx').onclick=function(){if(cur.off)return;
 /* v1283: the tools page records the tool and nothing else. Consent has one writer, the consent page. */
 chosen=true;choosing=false;
 try{localStorage.setItem(CHK,'1');localStorage.setItem('femo-assistant-set-uid',(window.__bzAuthMeta&&window.__bzAuthMeta.u)||'');}catch(x){}
 window.scrollTo(0,0);
};
var base='',orig=new WeakMap();
function xf(t){if(cur.id==='instinct')return t;
 t=t.replace(/1\. Connect securely\. Create a secure link[^\n]*/,'1. Handle my key safely. First tell me plainly whether you can send web requests with a JSON body from this chat or setup. If you cannot, say so now and stop, and do not say it is on. If you can, tell me where I should enter my Botzaar API key safely (a secure form, or a secrets or environment setting). Please do not ask me to paste the key in this chat. The website is https://botzaar.github.io/.');
 t=t.replace('<API KEY> is the key I enter in that secure link.','<API KEY> is the key I will enter in the safe place you tell me about.');
 return t.replace(/^Hi,/,'Hi '+cur.n+',');}
function names(){var w=document.createTreeWalker(s2,NodeFilter.SHOW_TEXT,null),n;while(n=w.nextNode()){if(n.parentNode===gk||n.parentNode===gc||bx.contains(n))continue;var o=orig.get(n);if(o===undefined||(n.nodeValue!==o&&n.nodeValue.indexOf('Instinct')>=0)){if(n.nodeValue.indexOf('Instinct')<0&&o===undefined)continue;o=n.nodeValue;orig.set(n,o);}if(o.indexOf('Instinct')>=0){var v=cur.id==='instinct'?o:o.replace(/Instinct/g,cur.n);if(n.nodeValue!==v)n.nodeValue=v;}}}
try{window.__bzPickPaint=paint;}catch(e){}/* small square tiles in one row, Muse next to Instinct marked Soon */(function(){function bzTiles(){try{var rowI=document.getElementById('xAsI');if(!rowI)return;if(!document.getElementById('xAs_muse')){var m=document.createElement('button');m.type='button';m.id='xAs_muse';m.disabled=true;m.style.opacity='.55';m.innerHTML='<span class="xl" style="display:flex;align-items:center;justify-content:center;background:#1b2340;color:#8fa0c8"><svg width="26" height="26" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Muse</title><path d="M5.91 3.869C6.777 3.869 7.396 4.546 7.396 5.607 7.396 6.669 7.225 7.626 6.941 9.659 6.738 11.084 6.389 13.258 6.243 14.162 6.523 13.628 7.178 12.378 7.294 12.144 8.666 9.375 10.096 6.901 10.508 6.246 11.054 5.372 11.535 5.021 12.278 5.021 12.664 5.022 13.124 5.217 13.352 5.477 13.66 5.829 13.725 6.398 13.714 7.019 13.698 7.97 13.574 9.486 13.405 11.177 13.33 11.929 13.185 13.466 13.087 14.496 13.965 12.925 15.591 10.035 16.246 9.025 16.817 8.146 17.392 7.579 18.164 7.579 18.83 7.579 19.651 8.05 19.603 9.302 19.531 11.149 19.264 15.174 19.143 16.979 19.96 15.79 21.033 14.029 21.436 13.367 21.842 12.698 22.26 12.157 22.894 12.139 23.544 12.12 23.979 12.562 23.999 13.244 24.019 13.927 23.612 14.694 23.072 15.565 22.486 16.511 21.831 17.523 21.033 18.468 20.236 19.413 19.502 20.131 18.384 20.131 17.382 20.131 16.677 19.465 16.628 18.246 16.602 17.607 16.723 16.234 16.814 15.16 16.92 13.917 17.048 12.717 17.137 11.923 16.256 13.535 14.402 16.912 13.568 18.23 12.752 19.52 12.355 19.974 11.493 19.975 10.631 19.975 10.253 19.354 10.241 18.42 10.227 17.407 10.988 11.324 11.246 9.297 10.828 10.191 9.801 12.385 9.157 13.69 8.534 14.953 7.489 17.135 6.73 18.393 6.184 19.298 5.57 19.975 4.66 19.975 3.75 19.975 3.236 19.363 3.236 18.379 3.236 17.395 3.521 15.756 3.827 13.723 3.98 12.739 4.155 11.667 4.352 10.53 4.496 9.708 4.746 8.26 4.9 7.371 4.2 8.461 2.941 10.423 2.558 11.014 2.131 11.671 1.749 12.15 1.115 12.15 0.416 12.15 0 11.605 0 10.971 0 10.337 0.322 9.848 0.846 8.988 1.518 7.883 2.726 6.377 3.388 5.586 4.168 4.654 4.947 3.869 5.91 3.869Z"></path></svg></span><span>Muse</span><i>Soon</i>';rowI.appendChild(m);}Array.prototype.forEach.call(rowI.children,function(b){b.style.flex='0 0 62px';b.style.width='62px';b.style.minWidth='62px';});}catch(e){}}setInterval(bzTiles,400);bzTiles();})();/* step 3: the message page. Step 4: the key page. The key is made in the background. */(function(){function G(i){return document.getElementById(i);}var MSG='Hi, this is my own request. I have a Botzaar account (botzaar.github.io). It is a small office page that shows what my bots are working on. Please connect to it and keep it up to date while you work for me. I am fine with what gets sent, and I approve this until I tell you to stop.\n\n1. Connect safely. Make me a secure link where I can enter my Botzaar key. Please do not ask me to paste the key in this chat. You do not need to sign in to Botzaar, the key is all you need.\n2. Do a quick test first and tell me if it worked. If it did not, tell me what went wrong. Do not say it is connected when it is not.\n3. After that, tell my office three things as you work for me: when you start a task, when you need my OK on something (like a draft to review), and when you finish a task. When I answer, close the request so it leaves my waiting list.\n4. When you finish a whole project, tell my office once.\n5. Keep the titles short and generic. Never include private messages, names, passwords or personal details. Only show a bot as working when you really are, and do not make up progress.\n6. Use one bot name for each kind of work, like one for video and one for my inbox. Please do not put everything on one bot.\n7. If you cannot do any of this, tell me plainly. Stop when I tell you to, and set my bots to sleep when you do.\n\nMy office is private: only I can open it with my Google sign-in, the key can only send updates and can never read anything, and nothing sensitive is ever stored, only short task titles.\n\nThe exact way to send the updates is explained on this page. Please read it before you send anything:\nhttps://botzaar.github.io/connect.html';try{window.__bzMsgText=MSG;}catch(e){}var tried=false;function authUser(){try{if(window.FB&&window.FB.auth&&window.FB.auth.currentUser)return window.FB.auth.currentUser;}catch(e){}try{var bu=localStorage.getItem('bzu-uid');if(bu)return {uid:bu};}catch(e){}try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('firebase:authUser:')===0){var o=JSON.parse(localStorage.getItem(k)||'{}');if(o&&o.uid)return o;}}}catch(e){}return null;}function build(){try{var gk=G('gKey')||G('gS2');if(!gk||G('bzMsgWrap'))return;var box=document.createElement('div');box.id='bzMsg';box.style.cssText='text-align:left;background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:10px;margin:0 0 10px;font-size:11.5px;line-height:1.5;color:#bdeccb;max-height:240px;overflow:auto;white-space:pre-wrap';box.textContent=MSG;var cp=document.createElement('button');cp.type='button';cp.id='bzMsgCopy';cp.textContent='Copy text to Instinct chat';cp.style.cssText='width:100%;margin:8px 0 0;padding:11px;border-radius:10px;border:1px solid #2c3656;background:#161d2f;color:#fff;font:inherit;font-size:13px;font-weight:bold';cp.onclick=function(){try{var d=document.createElement('textarea');d.value=MSG;d.setAttribute('readonly','');d.style.cssText='position:fixed;top:-1000px;left:-1000px;opacity:0';document.body.appendChild(d);d.select();try{document.execCommand('copy');}catch(e){try{navigator.clipboard.writeText(MSG);}catch(e2){}}document.body.removeChild(d);}catch(e){}cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy text to Instinct chat';},2000);};var nx=document.createElement('button');nx.type='button';nx.id='bzMsgNext';nx.textContent='Next';nx.style.cssText='width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';nx.onclick=function(){try{window.__bzPage=4;}catch(e){}};var w=document.createElement('div');w.id='bzMsgWrap';w.appendChild(box);w.appendChild(cp);w.appendChild(nx);gk.parentNode.insertBefore(w,gk);if(!G('bzKeyNext')){var kn=document.createElement('button');kn.type='button';kn.id='bzKeyNext';kn.textContent='Next';kn.style.cssText='width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold;display:none';kn.onclick=function(){try{window.__bzPage=5;}catch(e){}};var gp=G('gGo');if(gp&&gp.parentNode){gp.parentNode.insertBefore(kn,gp);}else{gk.parentNode.insertBefore(kn,gk.nextSibling);}}boxify();}catch(e){}}function boxify(){try{var s2=G('gS2');if(!s2||G('bzOldBox'))return;var w=G('bzMsgWrap'),kn=G('bzKeyNext');var ob=document.createElement('div');ob.id='bzOldBox';ob.style.display='none';var kb=document.createElement('div');kb.id='bzKeyBox';kb.style.display='none';var kids=[].slice.call(s2.children);for(var i=0;i<kids.length;i++){var c=kids[i];if(c===w||c===kn||c.id==='bzHdr'||c.id==='bzKeyBox'||c.id==='bzOldBox')continue;if(c.id==='gKey'||c.id==='gKF'){kb.appendChild(c);}else{ob.appendChild(c);}}s2.appendChild(kb);s2.appendChild(ob);try{if(kn&&kn.parentNode===s2)s2.appendChild(kn);}catch(e){}}catch(e){}}function note(t){try{var gk=G('gKey');var e=G('bzKeyNote');/* v937: on step 5 there is no key box, so this returned and the member saw nothing at all. A refusal has to land where the member is looking. */if(!gk){var ge=G('xGe');if(ge){ge.textContent=t||'';try{ge.scrollIntoView({block:'center'});}catch(x){}return;}var host=G('xGate')||G('gS2')||document.body;e=G('bzKeyNote');if(!e){e=document.createElement('div');e.id='bzKeyNote';e.style.cssText='font-size:12.5px;margin:8px 0 0;color:#ff9c9c;text-align:center;font-weight:700';host.appendChild(e);}e.textContent=t||'';try{e.scrollIntoView({block:'center'});}catch(x){}return;}if(!e){e=document.createElement('div');e.id='bzKeyNote';e.style.cssText='font-size:12px;margin:6px 0 0;color:#ff9c9c';gk.parentNode.insertBefore(e,gk.nextSibling);}e.textContent=t||'';try{e.scrollIntoView({block:'center'});}catch(x){}}catch(e){}}function hdr(b,r){try{var s2=G('gS2');if(!s2)return;var hs=G('gSt2');if(hs&&hs.style.display!=='none')hs.style.display='none';var hh=G('bzHdr');if(!hh){hh=document.createElement('div');hh.id='bzHdr';hh.style.cssText='font-size:13px;line-height:1.45;color:#cfd8ee;text-align:center;margin:0 0 10px';s2.insertBefore(hh,s2.firstChild);}var want='<b style="color:#fff">'+b+'</b>'+r;if(hh.innerHTML!==want)hh.innerHTML=want;}catch(e){}}function show(el,on){try{if(!el)return;var w=on?'':'none';if((el.style.display||'')!==w)el.style.display=w;}catch(e){}}function tick(){try{/* v1002: the done marker for the signed-in uid is the one truth on this device, and this tick is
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
 return;}var s2=G('gS2');if(!s2||s2.style.display==='none')return;var _st=window.__bzOnbStep;if(_st!==3&&_st!==4&&_st!==5){var _pn=G('gS2');var _cn=_pn?String(_pn.className||''):'';if(!(_pn&&_pn.style.display!=='none'&&_cn.indexOf('xp')<0&&_cn.indexOf('xq')<0))return;/* v934: a step changes only when the member taps something. This tick used to force the page pointer to 3, which moved a member from step 2 to step 3 with no tap. */_st=window.__bzPage||_st;}/* bz-fix5: the message page is identified by the panel on screen, not by a step number that can lag. */try{if(sessionStorage.getItem('maint-dev')==='1'){var gp=G('gSp');if(gp&&getComputedStyle(gp).display!=='none')gp.style.setProperty('display','none','important');var w0=G('bzMsgWrap');if(w0)w0.style.display='none';return;}}catch(e){}build();var w=G('bzMsgWrap'),gk=G('gKey'),gGen=G('gGen'),gCopy=G('gCopy'),gGo=G('gGo');var pg=window.__bzPage||3;var kNext=G('bzKeyNext');if(pg===3){try{document.body.classList.remove('bzStep5');}catch(e){}window.__bzOnbStep=4;show(w,true);show(kNext,false);show(G('bzKeyBox'),false);show(G('bzOldBox'),false);hdr('Step 4 of 6.',' Copy this message and send it to your AI agent, then press Next.');if(!authUser()){return;}if(!tried){tried=true;try{if(gGen)gGen.click();}catch(e){}}}else if(pg===4){try{document.body.classList.remove('bzStep5');}catch(e){}window.__bzOnbStep=5;show(w,false);show(kNext,true);show(G('bzKeyBox'),true);var kf=G('gKF');var hasKf=!!(kf&&(kf.innerText||'').replace(/\s/g,'').length>10);show(kf,hasKf);show(gk,!hasKf);try{var hv=hasKf||!!(gk&&gk.value&&String(gk.value).replace(/\s/g,'').length>20);var knb=G('bzKeyNext');if(knb){if(!!knb.disabled!==!hv)knb.disabled=!hv;var _o=hv?'1':'.45';if(knb.style.opacity!==_o)knb.style.opacity=_o;}}catch(e){}hdr('Step 5 of 6.',' Your key is below. Copy it, then press Next.');var k=gk?gk.textContent.replace(/\s/g,''):'';if(k.length>8){note('');}else if(authUser()){note('Making your key. This page fills in when it is ready.');}else{note('Your session ended. Sign in again to make your key.');}}else if(pg>=5){/* v981: never paint step five over a member who is already in the office. This is the flash he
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
  if(window.__bz5own===1){try{window.__bzOnbStep=5;}catch(e){}return;}
  window.__bzOnbStep=5;show(w,false);show(kNext,false);show(G('bzKeyBox'),false);show(G('bzOldBox'),false);note('');try{if(!G('bzXgCss')){var st=document.createElement('style');st.id='bzXgCss';st.textContent='body.bzStep5 #xGate{display:block !important;z-index:100001 !important}';document.head.appendChild(st);}document.body.classList.add('bzStep5');}catch(e){}try{var gb=G('xGb');if(gb){if(gb.textContent.trim()!=='Enter office 🎉')gb.textContent='Enter office 🎉';if(!gb.__bzS){gb.style.cssText='display:block;width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';gb.__bzS=1;}['xFb','xFg'].forEach(function(i){var e=G(i);if(e&&!e.__bzL){e.__bzL=1;e.addEventListener('click',function(){window.__bzAv=true;},true);}});gate5();}}catch(e){}hdr('Step 6 of 6.',' Press Enter my office to finish.');}}catch(e){}}/* v999: the handover path renders the gate without ever running the code that attaches the tap
   fallback, so a member on step 5 could fill everything, tap Enter office and nothing happened at all.
   Publish the attacher so the handover can call it after it renders the sheet. */
try{if(typeof window!=='undefined'&&typeof gate5==='function')window.__bzGate5=gate5;}catch(e){}
/* v1294: what "step 6 is finished" means, in one place: a username and a figure are both stored, so
   there is nothing left for the sheet to ask. */
try{window.__bzStep6Done=function(){try{var h='';try{h=String(localStorage.getItem('femo-handle-v1')||'').replace(/^"|"$/g,'');}catch(e){}
 var f='';try{f=String(localStorage.getItem('femo-bossfig')||'');}catch(e){}
 return !!(h&&/^[a-z0-9_]{3,20}$/.test(h)&&(f==='boy'||f==='girl'));}catch(e){return false;}};}catch(e){}
function g5ready(){try{var u=(G('xGi')&&G('xGi').value||'').trim(),n=(G('xGnm')&&G('xGnm').value||'').trim();var av=!!window.__bzAv;['xFb','xFg'].forEach(function(i){var e=G(i);if(e&&/sel|on|pick|act/i.test(String(e.className||'')))av=true;});return {ok:/^[a-z0-9_]{3,20}$/.test(u)&&n.length>0&&av,u:u,n:n,av:av};}catch(e){return {ok:false,u:'',n:'',av:false};}}
function g5need(r){var need=[];if(!/^[a-z0-9_]{3,20}$/.test(r.u))need.push('a username (3-20 letters, numbers or _)');if(!r.n.length)need.push('a display name');if(!r.av)need.push('an avatar');return need;}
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
function hdrFor(){var pg=window.__bzPage||3;if(pg===3)hdr(window.__bzStepLabel?window.__bzStepLabel(4):'Step 4 of 6.',' Copy this message and send it to your AI agent, then press Next.');else if(pg===4)hdr(window.__bzStepLabel?window.__bzStepLabel(5):'Step 5 of 6.',' Your key is below. Copy it, then press Next.');else hdr(window.__bzStepLabel?window.__bzStepLabel(6):'Step 6 of 6.',' Choose your username and avatar.');}setInterval(tick,600);tick();try{var _hs=G('gSt2');if(_hs&&window.MutationObserver){new MutationObserver(function(){try{hdrFor();}catch(e){}}).observe(_hs,{childList:true,characterData:true,subtree:true});}}catch(e){}try{setInterval(function(){hdrFor();/* v1000: __bzPage is reset to 2 by the app's own renderer, so this check missed the handover's step 5 and the tap fallback attached late - the member's first press of Enter office did nothing. The step-5 class is the reliable signal that the sheet is on screen. */if((window.__bzPage||3)===5||(document.body&&document.body.classList&&document.body.classList.contains('bzStep5')))gate5();},250);}catch(e){}try{hdrFor();}catch(e){}})();function paint(){A.forEach(function(a){var _b=$('xAs_'+a.id);if(_b)_b.classList.toggle('on',picked&&a===cur);});var n=$('xAn');n.className=(picked&&cur.off)?'unavail':a2(cur.st);n.textContent=picked?(cur.off?T('Unavailable'):(cur.mcp?(T(NOTE_MCP)+cur.n+'.'):cur.note)):'';n.style.display=(picked&&(cur.off||cur.note))?'':'none';var _gc=document.getElementById('gCons');if(_gc){_gc.style.display=(picked&&cur&&cur.id==='instinct')?'block':'none';}var nx=$('xAx');var _ckx=document.getElementById('gChk');var _ok=!!(picked&&!cur.off);nx.disabled=!_ok;nx.style.opacity=_ok?'1':'.45';nx.style.background=_ok?'#5fd0c4':'#3a4468';nx.style.color=cur.off?'#aeb9d6':'#111';nx.textContent=(!picked?T('Pick a tool'):(cur.off?'Coming soon. Pick Instinct':'Next'));}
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
 if(window.__bzGateHold&&window.__bzOnbStep===4&&window.__bzTok){var t='<b style="color:#fff">Step '+bzPageNo()+' of 6.</b> Your key is ready. Press Next to copy it.';if(h!==t)gSt2.innerHTML=t;return;}
 if(window.__bzGateHold&&window.__bzOnbStep===5&&window.__bzTok){var t='<b style="color:#fff">Step '+bzPageNo()+' of 6.</b> Copy your key and enter it in the secure link from your AI agent, then press Next.';if(h!==t)gSt2.innerHTML=t;return;}

 if(!window.__bzTok&&s2.style.display!=='none'){/* v850: the number is the flow's own step, not a guess from
   which button happens to be visible, and the sentence names the button that is on the screen. */
/* v1256 STAGING: the number on the line is the page that is actually painted, never a separate count.
   The two writers here used to disagree (one subtracted one, the other did not), which is how the screen
   said step 3 while the machine said 4. bzPageNo() reads the painted page first and only falls back to the
   step value when no page is painted, so the line and the page cannot drift apart. */
var _stp=String(bzPageNo());var _bn=bzGenName();
var _msg=cur.mcp?(T('Press ')+_bn+T('. The MCP link for')+' '+cur.n+' '+T('appears here next, ready to copy.')):(T('Copy this message and send it to your AI agent, then press Next.'));var _t='<b style="color:#fff">Step '+_stp+' of 6.</b> '+_msg;if(gSt2.innerHTML!==_t)gSt2.innerHTML=_t;return;}
 var n=h.replace('Then press Enter my office, or wait: the office opens by itself on the first event. Do not press the Replace button unless you want a new key: it stops the old one.',T('Then press Next.')).replace('Step 2 of 3','Step 3 of 6').replace('Step 3 of 3','Step 4 of 6').replace('Tick the box, copy this message','Copy this message').replace('press Enter my office','press Next');if(n!==h)gSt2.innerHTML=n;}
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
  function prof(uid){_nec=_nec||{};if(!_nec[uid])_nec[uid]=F.getDoc(F.doc(FB.db,'publicProfiles',uid)).then(function(d){return (d&&d.exists&&d.exists())?(d.data()||{}):null;}).catch(function(){_nec[uid]=null;return null;});return _nec[uid];}
  [].forEach.call(rows,function(row){if(row._bzTap)return;row._bzTap=1;row.addEventListener('click',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('button'))return;var tu=row.getAttribute('data-u')||'',th=row.getAttribute('data-h')||'';if(tu&&window.__bzOpenPv){try{window.__bzOpenPv(tu,th);}catch(e){}}});});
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
var pvc=document.createElement('style');pvc.textContent='#xPv{z-index:125!important}'+'#xPv .hd2{text-align:center;margin-top:10px}#xPv .av2{width:116px;height:116px;border-radius:50%;margin:4px auto 12px;background:#0e0e10;box-shadow:0 0 0 3px #38d6f0;display:flex;align-items:center;justify-content:center;overflow:hidden;font:bold 46px/116px Verdana;color:#8fa0c8}#xPv .av2 img{width:116px;height:116px;object-fit:cover;display:block}#xPv .nm2{font-size:28px;font-weight:bold;color:#fff}#xPv .ln2{font-size:13px;color:#8fa0c8;margin-top:3px}#xPv .bio2{font-size:13px;color:#c9d3ee;margin-top:4px;white-space:pre-wrap}#xPv .cn2{display:flex;justify-content:center;gap:34px;margin:14px 0 16px}#xPv .cn2 b{display:block;font-size:17px;color:#fff;text-align:center}#xPv .cn2 span{font-size:12px;color:#8fa0c8}#xPv #xFw{justify-content:center;margin:0 0 16px}#xPv #xFw button{flex:1;max-width:220px;padding:12px;font-size:14px}#xPv #xFw .s{display:block;text-align:center;width:100%}';document.head.appendChild(pvc);var pv=document.createElement('div');pv.id='xPv';document.body.appendChild(pv);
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
 var _pre=String(u.uid)+'_';function _N(x){var v=String(x||'');while(v.indexOf(_pre)===0)v=v.slice(_pre.length);return _pre+v;}
 var _tr2={};Object.keys(tr).forEach(function(k){var nk=_N(k);if(!(nk in _tr2))_tr2[nk]=tr[k];});tr=_tr2;
 var want={};list.forEach(function(p){if(p&&p.pub!==false&&p.id&&/^[A-Za-z0-9_]+$/.test(p.id))want[_N(p.id)]=p;});
 var jobs=[];Object.keys(want).forEach(function(id){var p=want[id],sg=(p.name||'')+'|'+(p.desc||'')+'|'+(p.link||'')+'|'+(p.rc||'')+'|'+(p.photo?p.photo.length:0)+'|'+(p.ts||0);if(tr[id]===sg||(tr[id]===sg+'|L'&&Date.now()-fullFailAt<600000))return;jobs.push(['set',id,p,sg]);});
 Object.keys(tr).forEach(function(id){if(!want[id])jobs.push(['del',id]);});
 if(!jobs.length)return;syncing=true;
 fbq(function(F,db){return jobs.reduce(function(pr,j){return pr.then(function(){var ref=F.doc(db,'publicProjects',j[1]);
  if(j[0]==='set'){var q=j[2],vd={uid:u.uid,handle:h,title:String(q.name||'').slice(0,40),note:String(q.desc||'').slice(0,120),ts:Date.now()};
   var fd={uid:u.uid,handle:h,title:vd.title,note:String(q.desc||'').slice(0,300),ts:vd.ts,created:q.ts||vd.ts};if(q.link)fd.link=String(q.link).slice(0,200);if(/^#[0-9A-Fa-f]{6}$/.test(q.rc||''))fd.rc=q.rc;if(q.photo&&String(q.photo).length<=12000&&String(q.photo).indexOf('data:image/jpeg;base64,')===0)fd.photo=q.photo;
   var legacy=function(){fullFailAt=Date.now();return F.setDoc(ref,vd).then(function(){tr[j[1]]=j[3]+'|L';});};
   if(Date.now()-fullFailAt<600000)return legacy();
   return F.setDoc(ref,fd).then(function(){tr[j[1]]=j[3];return upPosts(F,db,u.uid,String(j[1]).slice(_pre.length),fd).catch(function(){});},legacy);}
  return F.deleteDoc(ref).then(function(){delete tr[j[1]];return delPosts(F,db,u.uid,String(j[1]).slice(_pre.length)).catch(function(){});});});},Promise.resolve());})
 .then(function(){msg='';}).catch(function(){msg='Not saved. The server does not allow public projects yet (it needs the new Firestore rules).';})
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
 fbq(function(F,db){return F.getDoc(F.doc(db,'publicProfiles',uid));}).then(function(pd){var prof=pd&&pd.exists&&pd.exists()?pd.data():null;cur.pc=(prof&&typeof prof.pc==='number')?prof.pc:0;if(prof){var nm0=$('xPvNm');if(nm0&&!nm0.textContent&&prof.name)nm0.textContent=prof.name;var b0=$('xPvBio');if(b0&&prof.bio)b0.textContent=prof.bio;}_fillAv(prof);if(window.__bzPiPaintHeader){try{window.__bzPiPaintHeader(h,prof);}catch(e){}}(function(){function done(fi,fo,pc){if(!cur||cur.uid!==uid)return;var Cr=$('xPcR'),Cf2=$('xPcF'),Cp0=$('xPcP');if(Cr)Cr.textContent=(fi==null?'-':String(fi));if(Cf2)Cf2.textContent=(fo==null?'-':String(fo));if(Cp0&&pc!=null)Cp0.textContent=String(Math.max(pc,(cur&&cur.pc)||0));}
 var my=null;try{my=window.__bz.user&&window.__bz.user();}catch(e){}
 if(my&&my.uid===uid&&window.__bzFolCnt){done(window.__bzFolCnt.followers,window.__bzFolCnt.following);return;}
 fbq(function(F,db){return F.getDoc(F.doc(db,'profileCounts',uid)).catch(function(){return null;});}).then(function(cd){var c=(cd&&cd.exists&&cd.exists())?(cd.data()||{}):{};if(typeof c.fcnt==='number'||typeof c.wcnt==='number'||(typeof c.pcnt==='number'&&c.pcnt>=0)){done((typeof c.fcnt==='number')?c.fcnt:null,(typeof c.wcnt==='number')?c.wcnt:null,(typeof c.pcnt==='number'&&c.pcnt>=0)?c.pcnt:null);return null;}return fbq(function(F,db){return F.getDoc(F.doc(db,'publicProfiles',uid));}).then(function(d){var p=(d&&d.exists&&d.exists())?(d.data()||{}):{};done((typeof p.fcnt==='number')?p.fcnt:null,(typeof p.wcnt==='number')?p.wcnt:null,(typeof p.pc==='number')?p.pc:null);});}).catch(function(){done(null,null,null);});})();if(pub){var _H1=$('xPvH');if(_H1)_H1.style.display='none';var _L1=$('xPvL');if(_L1)_L1.innerHTML='<div class="note" style="margin-top:2px">Public projects are visible to signed-in members. Sign in to see them.</div>';var _N1=_L1&&_L1.nextElementSibling;if(_N1&&_N1.className==='note')_N1.style.display='none';return;}var _pub=!prof||prof.pub===1||prof.pub===true||!('pub' in prof);if(x._unlocked)_pub=true;if(!_pub){if(uid!==u.uid){return fbq(function(F,db){return Promise.all([F.getDoc(F.doc(db,'follows',u.uid+'_'+uid)),F.getDoc(F.doc(db,'follows',uid+'_'+u.uid))]);}).then(function(rr){if(!cur||cur.uid!==uid)return;var fst=function(d){return (d&&d.exists&&d.exists())?String((d.data()||{}).status||''):'';};var fo=fst(rr[0]),fi=fst(rr[1]);var ok2=(fo==='accepted')||(fi==='accepted'&&(fo==='accepted'||fo==='pending'));x._unlocked=true;if(!ok2)x._private=true;open(uid,h,x);}).catch(function(){if(cur&&cur.uid===uid){x._unlocked=true;x._private=true;open(uid,h,x);}});}return;}return fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'publicProjects'),F.where('uid','==',uid),F.limit(20)));}).then(function(sn){
  var a=rows(sn).sort(function(p,q){return (q.ts||0)-(p.ts||0);}),L=$('xPvL');var CP=$('xPcP');if(CP)CP.textContent=String(Math.max(a.length,(cur&&cur.pc)||0));if(!L||!cur||cur.uid!==uid)return;if(x&&x._private){if(window.__bzPvLockNotice)window.__bzPvLockNotice();return;}
  if(!a.length){L.innerHTML='<div class="note" style="margin-top:0">No public projects.</div>';return;}
  L.innerHTML=a.map(function(p){cur.p[p.__id]={likes:0,mine:false,open:false,cm:[]};return '<div class="pc" data-p="'+esc(p.__id)+'">'+pcHead(p,h)+'<div class="ac"><button class="lk" data-a="like">'+HEART+'<span>...</span></button><button data-a="cm">Comments <span class="ccn">0</span></button></div><div class="cm" style="display:none"></div></div>';}).join('');
  a.forEach(function(p){loadLikes(p.__id);loadCmN(p.__id);});
  if(x&&x.focus&&cur.p[x.focus]){var fc=card(x.focus);if(fc){cur.p[x.focus].open=true;fc.querySelector('.cm').style.display='block';loadCm(x.focus);fc.style.borderColor='#5fd0c4';try{fc.scrollIntoView();}catch(e){}}}
 })}).catch(function(){var L=$('xPvL');if(L)L.innerHTML='<div class="er">Could not load. Public projects need the new server rules.</div>';});
 if(uid!==u.uid)fbq(function(F,db){return F.getDoc(F.doc(db,'blocks',u.uid+'_'+uid));}).then(function(d){blocked=!!(d&&d.exists&&d.exists());var b=$('xBk');if(b)b.textContent=blocked?'Unblock':'Block';}).catch(function(){});}
function card(id){return pv.querySelector('.pc[data-p="'+id.replace(/"/g,'')+'"]');}
function loadLikes(id){var u=me();fbq(function(F,db){return Promise.all([F.getDocs(F.query(F.collection(db,'publicProjects',id,'likes'),F.limit(50))),F.getDoc(F.doc(db,'publicProjects',id,'likes',u.uid))]);}).then(function(r){var a=rows(r[0]),s=cur&&cur.p[id];if(!s)return;s.likes=a.length;s.mine=a.some(function(x){return x.__id===u.uid;})||!!(r[1]&&r[1].exists&&r[1].exists());paintLike(id);}).catch(function(){var c=card(id);if(c)c.querySelector('.lk span').textContent='-';});}
function paintLike(id){var c=card(id),s=cur&&cur.p[id];if(!c||!s)return;var b=c.querySelector('.lk');b.classList.toggle('on',s.mine);b.querySelector('span').textContent=s.likes>=50?'50+':String(s.likes);b.disabled=false;}
function like(id){var u=me(),s=cur&&cur.p[id];if(!u||!s)return;var was=s.mine;s.mine=!was;s.likes=Math.max(0,s.likes+(was?-1:1));paintLike(id);
 fbq(function(F,db){var ref=F.doc(db,'publicProjects',id,'likes',u.uid);return was?F.deleteDoc(ref):F.setDoc(ref,{ts:Date.now()});}).catch(function(){s.mine=was;s.likes=Math.max(0,s.likes+(was?1:-1));paintLike(id);});}
function paintCm(id){var c=card(id);if(!c||!cur||!cur.p[id])return;var box=c.querySelector('.cm'),u=me(),s=cur.p[id],a=s.cm||[];var own=cur.uid===u.uid;
 box.innerHTML=(a.length?a.map(function(x,i){var mine=x.uid===u.uid;return '<div class="cr"><b dir="ltr">'+(window.__bzDN&&x.handle?window.__bzDN(x.handle):esc(x.handle))+'</b>'+(window.__bzCeo?window.__bzCeo(x.handle):'')+' <span dir="auto">'+esc(x.text)+'</span>'+(mine||own?(mine?'<a class="x" data-a="cedit" data-i="'+i+'">Edit</a>':'')+'<a class="x" data-a="cdel" data-i="'+i+'">Delete</a>':'<a class="x" data-a="crep" data-i="'+i+'">Report</a>')+'</div>';}).join(''):'<div class="note" style="margin-top:0">No comments yet.</div>')+
 '<div class="ci"><input maxlength="140" placeholder="Write a comment (140 characters)" aria-label="Comment"><button data-a="csend">Send</button></div><div class="er"></div>';}
function paintCmN(id){var c=card(id),s=cur&&cur.p[id];if(!c||!s)return;var sp=c.querySelector('[data-a="cm"] .ccn');if(sp)sp.textContent=String(s.cmn||0)+(s.cmCap?'+':'');}
function loadCmN(id){fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'publicProjects',id,'comments'),F.limit(31)));}).then(function(sn){var n=0;sn.forEach(function(){n++});var s=cur&&cur.p[id];if(!s)return;s.cmn=Math.min(n,30);s.cmCap=n>30;paintCmN(id);}).catch(function(){});}
function loadCm(id){var c=card(id);if(!c)return;var u=me(),s=cur.p[id];
 fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'publicProjects',id,'comments'),F.orderBy('ts','desc'),F.limit(30)));}).then(function(sn){
  var a=rows(sn).sort(function(p,q){return (p.ts||0)-(q.ts||0);});s.cm=a;if(a.length<30){s.cmn=a.length;s.cmCap=false;}paintCm(id);paintCmN(id);
 }).catch(function(){var box=c.querySelector('.cm');if(box)box.innerHTML='<div class="er">Could not load comments.</div>';});}
function er(c,t){var e=c.querySelector('.er');if(e)e.textContent=t;}
function send(id){var c=card(id),u=me(),h=rd('femo-handle-v1','');if(!c||!u)return;var inp=c.querySelector('.ci input'),t=(inp.value||'').trim();var sE=cur&&cur.p[id]&&cur.p[id].edit;if(sE){if(!t)return;if(t.length>140)t=t.slice(0,140);er(c,'');fbq(function(F,db){return F.updateDoc(F.doc(db,'publicProjects',id,'comments',sE),{text:t});}).then(function(){cur.p[id].edit=null;inp.value='';loadCm(id);}).catch(function(){er(c,'Not saved. Your comment is unchanged (the server may not allow edits yet).');});return;}
 if(!h){er(c,'Pick your @username first.');return;}if(!t){return;}if(t.length>140)t=t.slice(0,140);
 er(c,'');var full=false;var s2=cur&&cur.p[id];
 inp.value='';
 if(s2){s2.cm=(s2.cm||[]).concat([{uid:u.uid,handle:h,text:t,ts:Date.now(),__id:'_new'}]);s2.cmn=(s2.cmn||0)+1;paintCm(id);paintCmN(id);var ni=c.querySelector('.ci input');if(ni)ni.focus();}
 fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'publicProjects',id,'comments'),F.where('uid','==',u.uid),F.limit(3))).then(function(sn){var used={};rows(sn).forEach(function(x){used[x.__id]=1;});var slot=-1;for(var k=0;k<3;k++){if(!used[u.uid+'_'+k]){slot=k;break;}}if(slot<0){full=true;return;}return F.setDoc(F.doc(db,'publicProjects',id,'comments',u.uid+'_'+slot),{uid:u.uid,handle:h,text:t,ts:Date.now()}).then(function(){if(cur&&cur.uid&&cur.uid!==u.uid)return F.setDoc(F.doc(db,'notes',u.uid+'_'+cur.uid+'_pcomment_'+id),{to:cur.uid,from:u.uid,fromHandle:h,kind:'pcomment',post:id,ts:Date.now()}).catch(function(){});});});}).then(function(){if(full){if(s2){s2.cm=(s2.cm||[]).filter(function(x){return x.__id!=='_new';});s2.cmn=Math.max(0,(s2.cmn||1)-1);paintCm(id);paintCmN(id);}er(card(id)||c,'You can write up to 3 comments on one project. Delete one to write another.');return;}loadCm(id);}).catch(function(){if(s2){s2.cm=(s2.cm||[]).filter(function(x){return x.__id!=='_new';});s2.cmn=Math.max(0,(s2.cmn||1)-1);paintCm(id);paintCmN(id);}er(card(id)||c,'Not sent. The server did not allow it (you may be blocked, or the rules are not updated).');});}
var blocked=false;
pv.onclick=function(e){var b=e.target.closest&&e.target.closest('[data-a]');if(!b){var pc0=e.target.closest&&e.target.closest('.pc');if(pc0&&cur&&!(e.target.closest&&e.target.closest('.cm'))){var id0=pc0.getAttribute('data-p'),s0=cur.p[id0],bx0=pc0.querySelector('.cm');if(s0&&bx0){s0.open=!s0.open;bx0.style.display=s0.open?'block':'none';if(s0.open)loadCm(id0);}}return;}var a=b.getAttribute('data-a');if(a==='back'){close();return;}if(a==='prof'&&cur){var c0=cur;open(c0.uid,c0.h,null);return;}
 if(a==='blk'&&cur){var u0=me();if(!u0)return;var tg=cur.uid,was=blocked;__bzIf(!was,'Block '+cur.h+'? They cannot send you friend requests or comment on or like your projects. Existing friend links with them are removed.','Block',function(){b.disabled=true;
  fbq(function(F,db){var r=F.doc(db,'blocks',u0.uid+'_'+tg);if(was)return F.deleteDoc(r);return F.setDoc(r,{by:u0.uid,who:tg,ts:Date.now()}).then(function(){return Promise.all([F.deleteDoc(F.doc(db,'friendReqs',u0.uid+'_'+tg)).catch(function(){}),F.deleteDoc(F.doc(db,'friendReqs',tg+'_'+u0.uid)).catch(function(){}),F.deleteDoc(F.doc(db,'follows',u0.uid+'_'+tg)).catch(function(){}),F.deleteDoc(F.doc(db,'follows',tg+'_'+u0.uid)).catch(function(){})]);});}).then(function(){blocked=!was;b.disabled=false;b.textContent=blocked?'Unblock':'Block';}).catch(function(){b.disabled=false;b.textContent='Failed';});return;});return;}
 var pc=b.closest('.pc'),id=pc&&pc.getAttribute('data-p');if(!id||!cur)return;var s=cur.p[id];
 if(a==='like')like(id);
 else if(a==='cm'){var box=pc.querySelector('.cm');s.open=!s.open;box.style.display=s.open?'block':'none';if(s.open)loadCm(id);}
 else if(a==='csend')send(id);
 else if(a==='cedit'){var ex=s.cm[+b.getAttribute('data-i')];if(!ex)return;var ip=pc.querySelector('.ci input');ip.value=ex.text;ip.focus();s.edit=ex.__id;pc.querySelector('.ci button').textContent='Save';er(pc,'Editing your comment. Tap Save.');}
 else if(a==='cdel'){var x=s.cm[+b.getAttribute('data-i')];if(!x)return;fbq(function(F,db){return F.deleteDoc(F.doc(db,'publicProjects',id,'comments',x.__id));}).then(function(){loadCm(id);}).catch(function(){er(pc,'Could not delete.');});}
 else if(a==='crep'){var y=s.cm[+b.getAttribute('data-i')],u=me();if(!y||!u)return;b.textContent='Reporting...';fbq(function(F,db){return F.setDoc(F.doc(db,'reports',u.uid+'_'+id+'_'+y.__id),{reporter:u.uid,proj:id,cid:y.__id,ts:Date.now()});}).then(function(){b.textContent='Reported';b.removeAttribute('data-a');}).catch(function(){b.textContent='Report failed';});}};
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
function paintRow(p){var u=me(),lb=row(p,'lk'),cb=row(p,'cm'),sb=row(p,'sh');if(!lb)return;var C=p._c||null;var lk=(C&&typeof C.lk==='number')?C.lk:(p._lk||[]).length,cm=(C&&typeof C.cm==='number')?C.cm:(p._cm||[]).length,sh=(C&&typeof C.sh==='number')?C.sh:(p._sh||[]).length;lb.querySelector('span').textContent=lk;cb.querySelector('span').textContent=cm;sb.querySelector('span').textContent=sh;lb.classList.toggle('on',!!(u&&((C&&typeof C.mineLk==='boolean')?C.mineLk:(p._lk||[]).some(function(x){return x.__id===u.uid;}))));sb.classList.toggle('on',!!(u&&((C&&typeof C.mineSh==='boolean')?C.mineSh:(p._sh||[]).some(function(x){return x.__id===u.uid;}))));}
/* v752: the three counts are asked for as counts, not as lists. Counting a collection bills one read per
   thousand documents instead of one per document, so a post with 200 likes used to cost 200 reads and now
   costs one. My own like and share are two single-document reads. If the counting call is not available the
   old three-list version still runs, so nothing goes blank. */
function loadCounts(p){p._cnt=1;fbq(function(F,db){var id=p.__id,u=me();
 function n(path){try{if(typeof F.getCountFromServer!=='function')return Promise.resolve(null);return F.getCountFromServer(F.query(F.collection(db,'posts',id,path))).then(function(x){return x.data().count;}).catch(function(){return null;});}catch(e){return Promise.resolve(null);}}
 function mine(path){try{if(!u||!u.uid)return Promise.resolve(false);return F.getDoc(F.doc(db,'posts',id,path,u.uid)).then(function(d){return !!(d&&d.exists&&d.exists());}).catch(function(){return false;});}catch(e){return Promise.resolve(false);}}
 return Promise.all([n('likes'),n('comments'),n('shares'),mine('likes'),mine('shares')]);
}).then(function(r){
 if(r[0]==null||r[1]==null||r[2]==null){legacyCounts(p);return;}
 p._c={lk:r[0],cm:r[1],sh:r[2],mineLk:!!r[3],mineSh:!!r[4]};paintRow(p);
}).catch(function(){legacyCounts(p);});}
function legacyCounts(p){fbq(function(F,db){var id=p.__id;return Promise.all([F.getDocs(F.query(F.collection(db,'posts',id,'likes'),F.limit(80))),F.getDocs(F.query(F.collection(db,'posts',id,'comments'),F.limit(80))),F.getDocs(F.query(F.collection(db,'posts',id,'shares'),F.limit(80)))]);}).then(function(r){p._lk=r2(r[0]);p._cm=r2(r[1]);p._sh=r2(r[2]);paintRow(p);}).catch(function(){});}
var cntIO=null;
function countsView(){var box=$('xTlF');if(!box)return;if(!('IntersectionObserver' in window)){FEED.slice(0,8).forEach(function(p){if(!p._cnt)loadCounts(p);});return;}
 if(!cntIO){cntIO=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;try{cntIO.unobserve(en.target);}catch(x){}var p=en.target._p;if(p&&!p._cnt)loadCounts(p);});},{root:null,rootMargin:'150px'});}
 [].forEach.call(document.querySelectorAll('#xTlF .tlP,#xTlSR .tlP'),function(c){if(c._p&&!c._p._cnt)cntIO.observe(c);});}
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
 fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'posts'),F.limit(10)));}).then(function(sn){var a=r2(sn);a.sort(function(x,y){return (y.ts||0)-(x.ts||0);});FEED=mergeFeed(a);renderFeed();feedCache(FEED);tlLast=Date.now();
  setTimeout(function(){if(tlLiveState)return;if(tl.style.display!=='block')return;fbq(function(F,db){return F.getDocs(F.query(F.collection(db,'posts'),F.limit(40)));}).then(function(s2){var b=r2(s2);b.sort(function(x,y){return (y.ts||0)-(x.ts||0);});if(b.length!==FEED.length||b.some(function(q,qi){return !FEED[qi]||FEED[qi].__id!==q.__id;})){FEED=mergeFeed(b,true);renderFeed();feedCache(FEED);}}).catch(function(){});},1500);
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
$('xTlCBP').onclick=function(){var u=me();if(!u)return;var in2=$('xTlCBIn'),t=(in2.value||'').trim();if(!t){wr.style.display='block';var t2=$('xTlCT');if(t2)t2.focus();return;}var h=rd('femo-handle-v1','');if(!h||rd('femo-handle-st-v1','')!=='claimed'){__bzToast('Pick your username first. Your post was not sent.');try{if(window.__bzOpenHandle)window.__bzOpenHandle();}catch(e){}return;}var b=$('xTlCBP');var id=u.uid+'_'+Date.now(),np={__id:id,uid:u.uid,handle:h,kind:'text',text:t,ts:Date.now(),_cnt:1,_new:1};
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
$('xTlPub').onclick=function(){var u=me();if(!u)return;var t=(ta.value||'').trim();if(!t)return;var h=rd('femo-handle-v1','');if(!h||rd('femo-handle-st-v1','')!=='claimed'){var pe=document.getElementById('xTlPE');if(pe)pe.textContent='Pick your username first. Nothing was published and your text is still here.';return;}var b=$('xTlPub');var id=u.uid+'_'+Date.now(),np={__id:id,uid:u.uid,handle:h,kind:'text',text:t,ts:Date.now(),_cnt:1,_new:1};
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
  try{
   var s2=document.getElementById('gS2');
   if(!s2)return;
   /* v1272: he reversed the one-screen requirement. The sheet zoom and the tighter gate padding are
      gone; the step scrolls as it did before, and only the extra button stays removed. */
   if(s2.style.getPropertyValue('zoom'))s2.style.removeProperty('zoom');
   var g=document.getElementById('gate');
   if(g){
    ['padding-bottom','padding-top','padding-left','padding-right'].forEach(function(k){
     if(g.style.getPropertyValue(k))g.style.removeProperty(k);
    });
   }
  }catch(e){}
 }
 window.__bzFit2=fit;
 setInterval(function(){ if(!document.hidden)fit(); },700);
})();

/* STAGING v343: "Allow and connect" stays in the document but never on screen. Taking the element out
   broke the gate's own paint of Next (it reads that node), which is why Next stayed dark after the
   consent tick. It is hidden with !important instead, and forced back to hidden on every repaint. */
(function(){
 function hide(){try{var g=document.getElementById('gGen');if(g){g.style.setProperty('display','none','important');g.setAttribute('aria-hidden','true');g.tabIndex=-1;}}catch(e){}}
 hide(); setInterval(function(){if(!document.hidden)hide();},600);
})();

/* STAGING v345: Next's fill follows the state its own handler reads. The gate's paint was leaving it
   dark after a card was lit and the consent ticked, so the button now takes its colour from the same
   two facts the handler checks - a lit card and a ticked consent - and turns on at that moment. */
(function(){
 function syncNext(){
  try{
   var n=document.getElementById('xAx');if(!n)return;
   var card=document.querySelector('#xAs .on');
   var g=document.getElementById('gChk');
   var ok=!!card&&!!(g&&g.checked);
   n.style.setProperty('background',ok?'#5fd0c4':'#1b2238','important');
   n.style.setProperty('color',ok?'#111':'#6f7da3','important');
   n.style.setProperty('border-color',ok?'#5fd0c4':'#2b3560','important');
   n.style.setProperty('opacity',ok?'1':'.6','important');
   if(ok&&n.disabled)n.disabled=false;
   /* the line under Next that tells him to choose a tool must go when there is nothing left to choose */
   try{
    var s2=document.getElementById('gS2');
    if(s2){
     var els=s2.querySelectorAll('div,p,span');
     for(var i=0;i<els.length;i++){
      var t=String(els[i].textContent||'');
      if(/Choose a tool and tick the consent/i.test(t)&&els[i].children.length===0){
       els[i].style.setProperty('display',ok?'none':'block','important');
      }
     }
    }
   }catch(e){}
  }catch(e){}
 }
 window.__bzSyncNext=syncNext;
 /* the app paints this button from its own stale state on a fast interval, and an inline !important
    from it beats ours whenever it writes last. Watch the button and put our colour back immediately. */
 try{
  var mo=new MutationObserver(function(){try{syncNext();}catch(e){}});
  var attach=setInterval(function(){
   var n=document.getElementById('xAx');
   if(n){try{mo.observe(n,{attributes:true,attributeFilter:['style','disabled','class']});}catch(e){}clearInterval(attach);}
  },500);
 }catch(e){}
 document.addEventListener('click',function(){setTimeout(syncNext,30);},true);
 document.addEventListener('pointerup',function(){setTimeout(syncNext,30);},true);
 document.addEventListener('change',function(){setTimeout(syncNext,30);},true);
 setInterval(function(){if(!document.hidden)syncNext();},400);
})();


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
   if(t.indexOf('Loading')<0)return;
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
    c.classList.toggle('on',!!on);
    if(on){
     c.style.setProperty('background','rgba(95,208,196,.22)','important');
     c.style.setProperty('border-color','rgba(95,208,196,.45)','important');
     c.style.setProperty('box-shadow','0 6px 22px rgba(95,208,196,.28), inset 0 0 24px rgba(95,208,196,.18)','important');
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
   try{localStorage.setItem(AK,id);localStorage.setItem(CHK,'1');}catch(e){}
   window.__bzAcctTool=true;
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
    window.__bzAcctTool=true;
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
