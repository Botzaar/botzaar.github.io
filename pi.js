/* Botzaar x Pi Network. Runs only inside Pi Browser (or with ?pi=1 for testing). */
(function(){
var UA=navigator.userAgent||'';
var TESTNET=/[?&]pinet=test\b/.test(location.search)||(function(){try{var ao='';try{ao=location.ancestorOrigins&&location.ancestorOrigins[0]||'';}catch(e2){}function hn(u){if(!u)return '';try{return new URL(u).hostname;}catch(e3){return '';}}return hn(ao)==='sandbox.minepi.com'||hn(document.referrer)==='sandbox.minepi.com';}catch(e){return false;}})();
var isPi=/PiBrowser/i.test(UA)||/[?&]pi=1\b/.test(location.search)||/[?&]pimode=1\b/.test(location.search)||TESTNET;
/* V571: the trial and its lock run in every browser. Only the Pi sign-in and the Pi payment are
   limited to Pi Browser, so a member cannot get an expired trial back by opening Safari. */
var PI=!!isPi;
var API=(window.BZ_PI_API||'https://botzaar-pi.femotest1.workers.dev').replace(/\/+$/,'');
var PLAN={amount:1,memo:'Botzaar subscription, 30 days',days:30};
var S={user:null,token:null,active:false,expires:0,busy:false,msg:'',ready:false,statusKnown:false};
/* v565: the choice. A member either pays 1 Pi for 30 days or takes 3 days free first. The trial is
   recorded on the member's own users record (trialStart, trialEnd, trialUsed) and the app trusts it. */
var TRIAL_MS=3*24*60*60*1000;
var T={end:0,used:false,known:false};
var PAID=0,TT=0;
var $=function(i){return document.getElementById(i);};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function dstr(ms){var d=new Date(ms);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}

/* ---- styles ---- */
var st=document.createElement('style');
st.textContent='.pi-lock .pi-g{display:none!important}'+
'.pi-lock #iaGen,.pi-lock #gGen,.pi-lock #iaCopy{pointer-events:none;opacity:.35}'+
'#piBlock{position:fixed;inset:0;z-index:2147482500;background:#0b0e17;display:none;align-items:center;justify-content:center;padding:22px;overflow:auto}.pi-lock #piBlock{display:flex}#piBlock #piWall{margin:0;max-width:430px;width:100%}'+
'#piWall{display:none;margin:13px 0;background:#131a2c;border:1px solid #5d3fd3;border-radius:14px;padding:16px;text-align:center;color:#e8ecf4;font-family:inherit}'+
'.pi-lock #piWall{display:block}'+
'#piWall b{display:block;font-size:15px;margin-bottom:6px}#piWall p{font-size:12px;color:#c7d2ee;line-height:1.5;margin:0 0 12px}'+
'.piBtn{background:#5d3fd3!important;color:#fff!important;border:0!important;border-radius:10px;padding:12px 16px;font:inherit;font-weight:bold;font-size:14px;width:100%;box-sizing:border-box}'+
'.piBtn[disabled]{opacity:.45}#piN2{display:none;font-size:11px;color:#ffd166;line-height:1.45;margin:6px 0}.pi-lock #piN2{display:block}'+
'#piSec .acct{display:block}#piSt{font-size:12px;color:#c7d2ee;line-height:1.5;margin-bottom:8px}#piSt.er{color:#ff8a8a}'+
'#piNote{display:none;font-size:11px;color:#ffd166;line-height:1.45;margin:6px 0}.pi-lock #piNote{display:block}'+
'#piWall .piBtn2{background:#1b2340!important;color:#dfe6f6!important;border:1px solid #3a4670!important;border-radius:10px;padding:12px 16px;font:inherit;font-weight:bold;font-size:14px;width:100%;box-sizing:border-box;margin-top:8px}'+
'#piWall .piBtn2[disabled]{opacity:.45}'+
'#piTl{display:none;font-size:11.5px;color:#9fe8c4;line-height:1.45;margin:8px 0 0}#piTl.on{display:block}';
document.head.appendChild(st);

/* ---- tag the paid parts of the HQ ---- */
function tag(){
var d=$('dash');if(!d||d.__piTagged)return;
var list=[d.querySelector('.counters'),d.querySelector('.mw'),$('dChips')];
['dIn','dWait','dDone'].forEach(function(i){var e=$(i);if(e){var s=e.closest('section');if(s)list.push(s);}});
list.forEach(function(e){if(e)e.classList.add('pi-g');});
var w=document.createElement('div');w.id='piWall';
/* V574: the lock is a full-screen layer. Painting a card inside the office left the report chip,
   the chat icon and the done-today chip live underneath it, so an expired member could still work. */
var blk=document.getElementById('piBlock');
if(!blk){blk=document.createElement('div');blk.id='piBlock';document.body.appendChild(blk);}
blk.appendChild(w);
d.__piTagged=1;var ia=$('iaSt');if(ia&&ia.parentNode){var n2=document.createElement('div');n2.id='piN2';n2.textContent='Connecting your agent is part of the Botzaar subscription (1 Pi for 30 days). Subscribe in the Pi Network section below.';ia.parentNode.insertBefore(n2,ia);}
/* profile section */
if(!PI)return;
var acc=$('acSt');var sec=acc&&acc.closest('.sec');
var ps=document.createElement('div');ps.className='sec';ps.id='piSec';
ps.innerHTML='<h3>PI NETWORK <em style="background:#5d3fd322;color:#b9a6ff;border-color:#5d3fd3">PI</em></h3><div class="acct"><div id="piSt"></div><button class="piBtn" id="piBtn"></button><div id="piNote">The live office and agent connection are part of the Botzaar subscription (1 Pi for 30 days).</div></div>';
if(sec&&sec.parentNode)sec.parentNode.insertBefore(ps,sec.nextSibling);
w.onclick=function(e){var id=e.target&&e.target.id;if(id==='piWallBtn')act();else if(id==='piWallTrial')trialTap();};
ps.addEventListener('click',function(e){if(e.target&&e.target.id==='piBtn')act();});
}

/* ---- backend ---- */
function call(path,method,body){
if(!API)return Promise.reject(new Error('no-backend'));
return fetch(API+path,{method:method,headers:{'Content-Type':'application/json','Authorization':'Bearer '+(S.token||''),'X-Pi-Env':TESTNET?'test':'main'},body:body?JSON.stringify(body):undefined}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok)throw new Error(j&&j.error||('http '+r.status));return j;});});
}
function lockGuard(){
 if(window.__bzLockGuard)return;window.__bzLockGuard=true;
 function locked(){try{return document.body.classList.contains('pi-lock');}catch(e){return false;}}
 function inside(t){try{return !!(t&&t.closest&&t.closest('#piBlock'));}catch(e){return false;}}
 function swallow(e){
  if(!locked()||inside(e.target))return;
  try{e.stopPropagation();}catch(x){}try{e.stopImmediatePropagation();}catch(x){}try{e.preventDefault();}catch(x){}
 }
 ['pointerdown','mousedown','touchstart','click','submit','keydown'].forEach(function(n){try{document.addEventListener(n,swallow,true);}catch(e){}});
}
function tlog(o){try{window.__bzTrialLog=window.__bzTrialLog||[];if(window.__bzTrialLog.length<40)window.__bzTrialLog.push(o);}catch(e){}}
function trialOn(){return T.end>Date.now();}
/* V571: at start-up the Firestore cache answers before the first connection exists, and an empty cache
   reports "no such document" instead of an error, which made an expired trial read as never used.
   The trial is read from the server, with the cache as a fallback. */
/* V575: a snapshot taken while a local write is still in flight is not an answer. The email mirror
   writes {email,emailTs} into a users record this client has not loaded yet, so for a moment the read
   returns a document that exists and holds nothing but those two fields, and the trial read as unused.
   The read waits for a settled snapshot instead of trusting a pending one. */
function ssettled(d){try{var m=(d&&d.metadata)||{};return !m.hasPendingWrites;}catch(e){return true;}}
function sread(F,ref){
 function once(){
  if(F&&F.getDocFromServer)return F.getDocFromServer(ref).then(function(d){return {d:d,server:true};},function(){return F.getDoc(ref).then(function(d){return {d:d,server:false};},function(){return {d:null,server:false};});});
  return F.getDoc(ref).then(function(d){return {d:d,server:false};},function(){return {d:null,server:false};});
 }
 function again(n){
  return once().then(function(r){
   if(n>0&&r&&r.d&&!ssettled(r.d))return new Promise(function(res){setTimeout(res,600);}).then(function(){return again(n-1);});
   return r;
  });
 }
 return again(8);
}
var TRKEY='bz-trial-v1';
function trRead(){try{var o=JSON.parse(localStorage.getItem(TRKEY)||'null');return (o&&o.u)?o:null;}catch(e){return null;}}
function trWrite(uid,end,used){try{localStorage.setItem(TRKEY,JSON.stringify({u:String(uid||''),e:Number(end||0),k:!!used}));}catch(e){}}
function dleft(){var ms=T.end-Date.now();if(ms<=0)return '0';var h=Math.ceil(ms/3600000);if(h>=24)return Math.ceil(h/24)+' day'+(Math.ceil(h/24)===1?'':'s');return h+' hour'+(h===1?'':'s');}
function armExpiry(){
try{if(!trialOn())return;var ms=T.end-Date.now();setTimeout(function(){try{paint();}catch(e){}},ms+1500);}catch(e){}
}
function loadTrial(who){
if(!window.__bz||!window.__bz.fb)return Promise.resolve();
return window.__bz.fb().then(function(FB){
 var u=who||FB.auth.currentUser;var uid=u&&u.uid?String(u.uid):'';
 tlog({s:'start',who:!!who,uid:uid,cur:(FB.auth.currentUser&&FB.auth.currentUser.uid)||null,t:Date.now()});
 if(!uid)return null;
 var lo=trRead();
 if(lo&&lo.u===uid){T.end=Number(lo.e||0);T.used=!!lo.k;T.known=true;paint();armExpiry();}
 return sread(FB.F,FB.F.doc(FB.db,'users',uid)).then(function(r){
  var d=r&&r.d,ex=false,keys=null;
  try{ex=!!(d&&(typeof d.exists==='function'?d.exists():d.exists));keys=(ex&&d.data)?Object.keys(d.data()||{}):null;}catch(e){}
  tlog({s:'users',uid:uid,path:(d&&d.ref&&d.ref.path)||'',ex:ex,server:!!(r&&r.server),pend:!!(d&&d.metadata&&d.metadata.hasPendingWrites),keys:keys,t:Date.now()});
  var x=(d&&d.exists&&d.exists())?d.data():null;
  /* A miss that did not come from the server is not an answer: at start-up the client has not
     connected yet and an empty cache reports no document. Ask again shortly, a few times only. */
  if(!x&&!(r&&r.server)){TT=TT+1;if(TT<=5){setTimeout(function(){try{loadTrial(who);}catch(e){}},1500);}return;}
  TT=0;
  var de=Number((x&&x.trialEnd)||0),du=!!(x&&x.trialUsed);
  if(de>T.end)T.end=de;
  T.used=du||T.used;T.known=true;
  if(T.used||T.end)trWrite(uid,T.end,T.used);
  sread(FB.F,FB.F.doc(FB.db,'subs',uid)).then(function(sr){
   var sd=sr&&sr.d;
   var sx=(sd&&sd.exists&&sd.exists())?(sd.data()||{}):{};
   PAID=Number(sx.expires||0);
  }).catch(function(){}).then(function(){paint();armExpiry();});
 }).catch(function(){});
}).catch(function(){});
}
function startTrial(){
if(T.used&&!trialOn())return Promise.resolve(false);
var now=Date.now(),rec={trialStart:now,trialEnd:now+TRIAL_MS,trialUsed:true};
T.end=rec.trialEnd;T.used=true;T.known=true;
try{window.__bz.fb().then(function(FB){var u=FB.auth.currentUser;if(u)trWrite(u.uid,rec.trialEnd,true);}).catch(function(){});}catch(e){}
paint();armExpiry();
if(!window.__bz||!window.__bz.fb)return Promise.resolve(true);
function save(tries){
 return window.__bz.fb().then(function(FB){
  var u=FB.auth.currentUser;if(!u)return true;
  return FB.F.setDoc(FB.F.doc(FB.db,'users',u.uid),rec,{merge:true}).then(function(){return true;}).catch(function(){
   if(tries>0)return new Promise(function(res){setTimeout(function(){res(save(tries-1));},4000);});
   S.msg='The free days are open on this phone. They could not be saved to your account yet, so they save when the connection is back.';
   paint();return false;
  });
 }).catch(function(){return false;});
}
save(2);
return Promise.resolve(true);
}
function trialTap(){
if(!S.token){auth();return;}
if(S.busy)return;
S.busy=true;S.msg='';paint();
startTrial().then(function(){S.busy=false;paint();}).catch(function(){S.busy=false;paint();});
}
function refresh(){
if(!S.token)return Promise.resolve();
return call('/status','GET').then(function(j){S.active=!!(j&&j.active&&j.expires>Date.now());S.expires=j&&j.expires||0;S.statusKnown=true;paint();}).catch(function(e){S.statusKnown=false;if(e.message!=='no-backend')S.msg='Could not check your subscription. Try again.';paint();});
}

/* ---- Pi SDK ---- */
function loadSdk(){
return new Promise(function(res,rej){
if(window.Pi)return res();
var s=document.createElement('script');s.src='https://sdk.minepi.com/pi-sdk.js';s.onload=function(){res();};s.onerror=function(){rej(new Error('sdk'));};document.head.appendChild(s);
});
}
function onIncomplete(p){
/* a payment from an earlier session was left open: let the server finish it */
try{if(p&&p.identifier)call('/payments/incomplete','POST',{paymentId:p.identifier,txid:p.transaction&&p.transaction.txid||null}).then(refresh).catch(function(){});}catch(e){}
}
function auth(){
if(!PI)return Promise.resolve();
S.busy=true;S.msg='';paint();
return loadSdk().then(function(){
var cfg={version:'2.0'};if(TESTNET)cfg.sandbox=true;var ini;try{ini=Promise.resolve(window.Pi.init(cfg));}catch(e){ini=Promise.resolve();}
return ini.catch(function(){}).then(function(){return window.Pi.authenticate(['username','payments'],onIncomplete);});
}).then(function(a){
S.user=a&&a.user||null;S.token=a&&a.accessToken||null;S.busy=false;paint();return refresh();
}).catch(function(e){S.busy=false;S.msg=(e&&e.message==='sdk')?'Could not load Pi. Open Botzaar inside Pi Browser.':'Pi sign-in was not completed. Tap to try again.';paint();});
}
function mirror(txid){
  if(!window.__bz||!window.__bz.fb)return;
  window.__bz.fb().then(function(FB){
    var u=FB.auth.currentUser;if(!u)return;
    var rec={piUid:String((S.user&&S.user.uid)||''),piUser:String((S.user&&S.user.username)||''),uid:u.uid,handle:'',amount:PLAN.amount,plan:'pro30',paidAt:Date.now(),expires:S.expires||0,txid:txid||'',env:TESTNET?'test':'main'};
    try{rec.handle=String(JSON.parse(localStorage.getItem('femo-handle-v1')||'""')||'');}catch(e){}
    FB.F.setDoc(FB.F.doc(FB.db,'subs',u.uid),rec,{merge:true}).catch(function(){});
    FB.F.setDoc(FB.F.doc(FB.db,'users',u.uid),{piSub:rec},{merge:true}).catch(function(){});
  }).catch(function(){});
}
function pay(){
if(!PI||S.busy)return;S.busy=true;S.msg='';paint();
var done=function(m){S.busy=false;if(m)S.msg=m;paint();};
try{
window.Pi.createPayment({amount:PLAN.amount,memo:PLAN.memo,metadata:{plan:'pro30'}},{
onReadyForServerApproval:function(id){call('/payments/approve','POST',{paymentId:id}).catch(function(){done('Payment could not start. Nothing was charged.');});},
onReadyForServerCompletion:function(id,txid){call('/payments/complete','POST',{paymentId:id,txid:txid}).then(function(){return refresh();}).then(function(){mirror(txid);done(S.active?'':'Payment received. It can take a minute to show up.');}).catch(function(){done('Payment went through but could not be confirmed yet. Reopen Botzaar in a minute.');});},
onCancel:function(){done('Payment cancelled. Nothing was charged.');},
onError:function(e){done('Payment failed: '+((e&&e.message)||'error')+'. Nothing was charged.');}
});
}catch(e){done('Payment could not open.');}
}
function act(){
if(!S.token){auth();return;}
if(!API){return;}
if(!S.active&&!trialOn())pay();
}

/* ---- paint ---- */
function paint(){
tag();
/* In Pi Browser an unsubscribed member is locked out as before. Everywhere else only a trial that has
   ended locks the office, so a paying member reading in Safari is never shut out on an unverifiable state. */
var paid=trialOn()||PAID>Date.now();
var lock=PI?!(S.active||paid):!!(T.used&&!paid);
document.body.classList.toggle('pi-lock',lock);
/* V575: the lock has to block the office, not paint over it. A report that was open is closed, and a
   tap anywhere outside the block never reaches the office underneath. */
if(lock){try{var rpE=document.getElementById('rp');if(rpE&&rpE.style.display==='block'){var rpX=document.getElementById('rpX');if(rpX&&rpX.onclick)rpX.onclick();else rpE.style.display='none';}}catch(e){}}
lockGuard();
var wall=$('piWall'),b=$('piBtn'),t=$('piSt');if(!wall)return;
var label,line,dis=false;
if(!PI&&!T.used){label='Start free, 3 days';line='Take 3 days free. Paying with Pi happens inside Pi Browser.';}
else if(!PI&&T.used&&!trialOn()){label='Subscribe in Pi Browser';line='Your free trial has ended. Open Botzaar in Pi Browser to subscribe for 1 Pi for 30 days.';}
else if(S.busy){label='Please wait...';dis=true;line='Working...';}
else if(!S.token){label='Sign in with Pi';line='Sign in with Pi to use your Botzaar subscription.';}
else if(S.active){label='Subscription active';dis=true;line='Signed in as <b>@'+esc(S.user&&S.user.username||'pioneer')+'</b>. Subscription active until <b>'+dstr(S.expires)+'</b>.';}
else if(trialOn()){label='Subscribe, 1 Pi / month';line='Signed in as <b>@'+esc(S.user&&S.user.username||'pioneer')+'</b>. Free trial: <b>'+dleft()+'</b> left. Subscribe any time to keep the office open when it ends.';}
else if(!API){label='Subscribe, 1 Pi / month';dis=true;line='Signed in as <b>@'+esc(S.user&&S.user.username||'pioneer')+'</b>. Subscriptions open very soon.';}
else{label=T.used?'Subscribe, 1 Pi / month':'Choose: 1 Pi or 3 days free';line='Signed in as <b>@'+esc(S.user&&S.user.username||'pioneer')+'</b>. '+(T.used?'Your free trial has ended.':'Not subscribed yet.');}
if(t){t.className=S.msg?'er':'';t.innerHTML=S.msg?esc(S.msg):line;}
if(b){b.textContent=label;b.disabled=dis;}
var inner,pd=(dis||!PI)?' disabled':'';
if(PI&&!S.token){
 inner='<b>Open your live office</b><p>Sign in with Pi to take 3 days free or subscribe for 1 Pi for 30 days. Your profile and timeline stay free.</p><button class="piBtn" id="piWallBtn"'+(dis?' disabled':'')+'>'+esc(label)+'</button>';
}else if(T.used){
 inner='<b>Your free trial has ended</b><p>Subscribe for 1 Pi and the live office and your agent connection stay open for 30 days. Your profile, projects and timeline stay free.</p><button class="piBtn" id="piWallBtn"'+pd+'>'+esc(label)+'</button>';
}else{
 inner='<b>Choose how to start</b><p>Take 3 days free first, or subscribe now for 1 Pi for 30 days. Your profile and timeline stay free either way.</p>'
  +'<button class="piBtn" id="piWallBtn"'+pd+'>1 Pi &middot; 30 days</button>'
  +'<button class="piBtn2" id="piWallTrial"'+(dis?' disabled':'')+'>3 days free</button>';
}
if(!PI)inner+='<p style="margin:10px 0 0;font-size:11px;color:#ffd166;line-height:1.45">Paying with Pi happens inside Pi Browser. Open Botzaar there to subscribe.</p>';
wall.innerHTML=inner+(S.msg?'<p style="margin:10px 0 0;color:#ff8a8a">'+esc(S.msg)+'</p>':'');
}

/* ---- Continue with Pi on the first screen ---- */
function piLogin(set){
set('Signing in with Pi...');
var _pd=false;
var _pt=setTimeout(function(){if(_pd)return;_pd=true;set('Pi sign-in is taking too long. Tap to try again, or sign in with your email below.',1);var _b=document.getElementById('piGo');if(_b)_b.disabled=false;},20000);
var go=S.token?Promise.resolve():auth();
return go.then(function(){
if(!S.token)throw new Error('pi');
return call('/auth/pi','POST',{});
}).then(function(j){
if(!j)throw new Error('pi');
return window.__bz.fb().then(function(FB){var A=FB.A;
if(j.customToken)return A.signInWithCustomToken(FB.auth,j.customToken);
if(!j.email||!j.password)throw new Error('pi');
return A.signInWithEmailAndPassword(FB.auth,j.email,j.password).catch(function(e){
var c=e&&e.code||'';
if(/invalid-credential|user-not-found|wrong-password/.test(c))return A.createUserWithEmailAndPassword(FB.auth,j.email,j.password);
throw e;});});
}).then(function(){try{localStorage.setItem('femo-pi-v1','1');}catch(e2){}
 try{return window.__bz.fb().then(function(FB){var F=FB.F,u=FB.auth.currentUser;if(!u)return;
  return F.setDoc(F.doc(FB.db,'publicProfiles',u.uid),{pi:1},{merge:true}).catch(function(){});});}catch(e3){}
}).then(function(){_pd=true;clearTimeout(_pt);set('');}).catch(function(){_pd=true;clearTimeout(_pt);set('Pi sign-in did not work. Tap to try again, or use email below.',1);});
}
function mountGate(){
if(!PI)return;
var e=$('xAe');if(!e||e.__pi||!e.parentNode)return;
var go=$('xAgo');if(!go)return;
e.__pi=1;
var c=e.parentNode;
var b=document.createElement('button');b.className='piBtn';b.id='piGo';b.type='button';b.textContent='Continue with Pi';b.style.cssText='margin:10px 0 6px';
var m=document.createElement('div');m.id='piGm';m.style.cssText='font-size:12px;color:#c7d2ee;line-height:1.45;margin:0 0 10px;min-height:2px';
b.onclick=function(){if(b.disabled)return;b.disabled=true;piLogin(function(t,er){m.textContent=t;m.style.color=er?'#ff8a8a':'#c7d2ee';if(t==='' || er)b.disabled=false;}).then(function(){b.disabled=false;});};
if(go.nextSibling){c.insertBefore(m,go.nextSibling);c.insertBefore(b,m);}else{c.appendChild(b);c.appendChild(m);}
/* keep the Google buttons on the sign-in screen: members whose account was made with Google need them */
}
setInterval(mountGate,1200);

window.__pi={state:S,trial:T,auth:auth,pay:pay,refresh:refresh,paint:paint,paid:function(){return PAID;},isPi:PI};
function watchAuth(){
if(!window.__bz||!window.__bz.fb)return;
window.__bz.fb().then(function(FB){
 try{FB.A.onAuthStateChanged(FB.auth,function(u){
  if(u){loadTrial(u);}else{T.end=0;T.used=false;T.known=false;paint();}
 });}catch(e){}
}).catch(function(){});
}
function start(){tag();paint();if(PI)auth();try{loadTrial();}catch(e){}try{watchAuth();}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else setTimeout(start,300);
})();
