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
var S={user:null,token:null,active:false,expires:0,busy:false,msg:'',ready:false,statusKnown:false,unreach:false};
/* v565: the choice. A member either pays 1 Pi for 30 days or takes 3 days free first. The trial is
   recorded on the member's own users record (trialStart, trialEnd, trialUsed) and the app trusts it. */
/* v579: the trial shape is two constants. To go back to the 3-day choice card, set TRIAL_DAYS=3 and TRIAL_ONLY=false. */
var TRIAL_DAYS=2,TRIAL_ONLY=true;
/* v580: the subscription lives on the HQ page, not in a full-screen wall. HQPAY=true means the office
   opens for everyone and the subscribe card sits inside HQ. Set HQPAY=false to bring the old wall back. */
var HQPAY=true;
var TRIAL_MS=TRIAL_DAYS*24*60*60*1000;
var TD=TRIAL_DAYS+' day'+(TRIAL_DAYS===1?'':'s');
var T={end:0,used:false,known:false};
var SETTLED=false;/* v872: once the card has settled in this page load, a later status retry must not un-settle it. */
var PAID=0,TT=0;
var LINKED=false;
/* v579: nothing that depends on the account paints until the account is known. FBU is the Firebase
   sign-in (false = signed out, true = signed in, null = not known yet, guessed from the stored session);
   FORCE ends the wait after 10 seconds so a stuck read can never leave the loader up. */
var FBU=(function(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('firebase:authUser:')===0)return null;}}catch(e){return null;}return false;})();
var FORCE=false;setTimeout(function(){FORCE=true;try{paint();}catch(e){}},10000);
function resolved(){if(FORCE)return true;if(SETTLED)return true;if(!T.known)return false;if(!PI)return true;return !!S.authDone&&(!S.token||!!S.statusDone);}
var $=function(i){return document.getElementById(i);};
/* v589: the card speaks the UI language. */
function tr(s){try{var lg=(document.documentElement.getAttribute('lang')||'en').slice(0,2);var d=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D[lg];if(d&&d[s])return d[s];}catch(e){}return s;}
try{var _ar=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D.ar;
if(_ar){
 _ar['Subscription']='\u0627\u0644\u0627\u0634\u062a\u0631\u0627\u0643';
 _ar['Not subscribed yet. 1 Pi for 30 days. Your profile and timeline stay free.']='\u0644\u0633\u0647 \u0645\u0634\u062a\u0631\u0643\u0634. 1 \u0628\u0627\u064a \u0644\u0645\u062f\u0629 30 \u064a\u0648\u0645. \u0627\u0644\u0628\u0631\u0648\u0641\u0627\u064a\u0644 \u0648\u0627\u0644\u062a\u0627\u064a\u0645 \u0644\u0627\u064a\u0646 \u0645\u062c\u0627\u0646\u064a\u064a\u0646.';
 _ar['Subscribe with Pi. Paying happens inside Pi Browser.']='\u0627\u0634\u062a\u0631\u0643 \u0628\u0627\u0644\u0628\u0627\u064a. \u0627\u0644\u062f\u0641\u0639 \u0628\u064a\u062a\u0645 \u062c\u0648\u0647 Pi Browser.';
 _ar['Subscribe to open the live office and connect your agent. 1 Pi for 30 days.']='\u0627\u0634\u062a\u0631\u0643 \u0639\u0634\u0627\u0646 \u062a\u0641\u062a\u062d \u0627\u0644\u0645\u0643\u062a\u0628 \u0648\u062a\u0648\u0635\u0644 \u0627\u0644\u0648\u0643\u064a\u0644 \u0628\u062a\u0627\u0639\u0643. 1 \u0628\u0627\u064a \u0644\u0645\u062f\u0629 30 \u064a\u0648\u0645.';
 _ar['Subscribe, 1 Pi / 30 days']='\u0627\u0634\u062a\u0631\u0643\u060c 1 \u0628\u0627\u064a / 30 \u064a\u0648\u0645';
 _ar['Active until']='\u0634\u063a\u0627\u0644 \u0644\u062d\u062f';
 _ar['Active.']='\u0634\u063a\u0627\u0644.';
 _ar['Active until the trial ends']='\u0634\u063a\u0627\u0644 \u0644\u062d\u062f \u0622\u062e\u0631 \u0627\u0644\u062a\u062c\u0631\u0628\u0629';
}}catch(e){}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function dstr(ms){ms=Number(ms)||0;if(ms<=0)return '';var d=new Date(ms);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}

/* ---- styles ---- */
var st=document.createElement('style');
st.textContent='.pi-lock .pi-g{display:none!important}'+
'.pi-hq .pi-g{display:none!important}'+
'.pi-hq .sc>*:not(.top):not(#piClosed):not(#piUnreach):not(#piHq){display:none!important}'+
'#piClosed{background:#000;border:1px solid #2b3560;border-radius:16px;margin:12px 0 0;height:330px;display:flex;align-items:center;justify-content:center;color:#5fd0c4;font:700 34px/1 "Courier New",Courier,monospace;letter-spacing:9px;text-shadow:3px 0 0 #2b3560,-3px 0 0 #2b3560,0 3px 0 #2b3560,0 -3px 0 #2b3560}'+
'.pi-hq #iaGen,.pi-hq #iaCopy{pointer-events:none;opacity:.35}'+
'#piLoad{display:none;color:#8fa0c8;font-size:13px;text-align:center}.pi-load #piBlock{display:flex}.pi-load #piWall{display:none}.pi-load #piLoad{display:block}'+
'.pi-lock #iaGen,.pi-lock #iaCopy{pointer-events:none;opacity:.35}'+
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
blk.appendChild(w);var ld=document.createElement('div');ld.id='piLoad';ld.textContent='Loading...';blk.appendChild(ld);
d.__piTagged=1;var ia=$('iaSt');if(ia&&ia.parentNode){var n2=document.createElement('div');n2.id='piN2';n2.textContent='Connecting your agent is part of the Botzaar subscription (1 Pi for 30 days). Subscribe from the HQ screen.';ia.parentNode.insertBefore(n2,ia);}
/* profile section */
if(!PI)return;
var acc=$('acSt');var sec=acc&&acc.closest('.sec');
var ps=document.createElement('div');ps.className='sec';ps.id='piSec';
ps.innerHTML='<h3>PI NETWORK <em style="background:#5d3fd322;color:#b9a6ff;border-color:#5d3fd3">PI</em></h3><div class="acct"><div id="piSt"></div><button class="piBtn" id="piBtn"></button><div id="piNote">The live office and agent connection are part of the Botzaar subscription (1 Pi for 30 days).</div></div>';
/* v693: no Pi block inside Settings any more. The card is kept alive but out of the way, because the
   subscription state still paints into it; it is not shown to the member. */
ps.style.display='none';document.body.appendChild(ps);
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
 function locked(){try{return document.body.classList.contains('pi-lock')||document.body.classList.contains('pi-load');}catch(e){return false;}}
 function inside(t){try{return !!(t&&t.closest&&(t.closest('#piBlock')||t.closest('#piUnreach')));}catch(e){return false;}}
/* v612: the retry that sits where CLOSED was is a real button, so the lock must let its tap through. */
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
return call('/status','GET').then(function(j){S.active=!!(j&&j.active&&j.expires>Date.now());S.expires=j&&j.expires||0;S.statusKnown=true;S.statusDone=true;S.unreach=false;paint();}).catch(function(e){
/* v610: a check that did not get through says nothing about whether this member paid. Keep the office
   closed, but show a distinct unreachable state with a retry instead of the paid-lock panel, and never
touch the plan record on the device because a check failed. */
S.statusKnown=false;S.statusDone=true;S.unreach=(e&&e.message!=='no-backend');if(!S.unreach)S.msg='Could not check your subscription. Try again.';else S.msg='';paint();});
}
function retryStatus(){S.unreach=false;if(!SETTLED)S.statusDone=false;S.msg='';paint();try{refresh();}catch(e){}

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
if(!window.Pi)throw new Error('nopi');
var cfg={version:'2.0'};if(TESTNET)cfg.sandbox=true;var ini;try{ini=Promise.resolve(window.Pi.init(cfg));}catch(e){ini=Promise.resolve();}
return ini.catch(function(){}).then(function(){return window.Pi.authenticate(['username','payments'],onIncomplete);});
}).then(function(a){
S.user=a&&a.user||null;S.token=a&&a.accessToken||null;S.busy=false;S.authDone=true;try{if(window.__bzPiSave&&S.user)window.__bzPiSave(S.user);}catch(e){}paint();return refresh();
}).catch(function(e){S.busy=false;S.authDone=true;S.msg=(e&&e.message==='sdk')?'Could not load Pi. Open Botzaar inside Pi Browser.':'Pi sign-in was not completed. Tap to try again.';paint();});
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
if(TRIAL_ONLY&&!T.used&&!S.active&&!trialOn()){trialTap();return;}
if(!S.active&&!trialOn())pay();
}

/* ---- paint ---- */
function paint(){
try{document.documentElement.classList.remove('pi-pre');}catch(e0){}
tag();
/* In Pi Browser an unsubscribed member is locked out as before. Everywhere else only a trial that has
   ended locks the office, so a paying member reading in Safari is never shut out on an unverifiable state. */
var paid=trialOn()||PAID>Date.now();
var res=resolved(),out=(FBU===false);if(res)SETTLED=true;
var lock=(HQPAY||!PI)?false:(res&&!out&&!(S.active||paid));
document.body.classList.toggle('pi-lock',lock);
/* v584: the office itself stays shut until the member has paid, and the subscribe card on HQ is the
   only thing to tap. No trial, no free entry. */
/* v620: the closed office and the subscription are for Pi Browser only. Everywhere else the office is open, with no card and no payment. */
var hqLock=PI&&HQPAY&&res&&!out&&!(S.active||paid);
/* v610: a check that did not get through is its own state, not a paid lock. */
var unk=PI&&!!S.unreach&&!!S.token&&!S.active&&!paid;
document.body.classList.toggle('pi-unk',unk);
document.body.classList.toggle('pi-hq',hqLock);
document.body.classList.toggle('pi-load',!HQPAY&&!res&&!out);
/* V575: the lock has to block the office, not paint over it. A report that was open is closed, and a
   tap anywhere outside the block never reaches the office underneath. */
if(lock){try{var rpE=document.getElementById('rp');if(rpE&&rpE.style.display==='block'){var rpX=document.getElementById('rpX');if(rpX&&rpX.onclick)rpX.onclick();else rpE.style.display='none';}}catch(e){}}
lockGuard();
var wall=$('piWall'),b=$('piBtn'),t=$('piSt');if(!wall)return;
var label,line,dis=false;
if(!PI&&!T.used){label='Start free, '+TD;line='Take '+TD+' free. Paying with Pi happens inside Pi Browser.';}
else if(!PI&&T.used&&!trialOn()){label='Subscribe in Pi Browser';line='Your free trial has ended. Open Botzaar in Pi Browser to subscribe for 1 Pi for 30 days.';}
else if(S.busy){label='Please wait...';dis=true;line='Working...';}
else if(!S.token){label='Sign in with Pi';line='Sign in with Pi to use your Botzaar subscription.';}
else if(S.active){label='Subscription active';dis=true;line=((S.user&&S.user.username)?('Signed in as <b>@'+esc(S.user.username)+'</b>.'):'Signed in with Pi.')+' Subscription active until <b>'+dstr(S.expires)+'</b>.';}
else if(trialOn()){label='Subscribe, 1 Pi / month';line=((S.user&&S.user.username)?('Signed in as <b>@'+esc(S.user.username)+'</b>.'):'Signed in with Pi.')+' Free trial: <b>'+dleft()+'</b> left. Subscribe any time to keep the office open when it ends.';}
else if(!API){label='Subscribe, 1 Pi / month';dis=true;line=((S.user&&S.user.username)?('Signed in as <b>@'+esc(S.user.username)+'</b>.'):'Signed in with Pi.')+' Subscriptions open very soon.';}
else{label=T.used?'Subscribe, 1 Pi / month':(TRIAL_ONLY?'Start '+TD+' free':'Choose: 1 Pi or '+TD+' free');line=((S.user&&S.user.username)?('Signed in as <b>@'+esc(S.user.username)+'</b>. '):'Signed in with Pi. ')+(T.used?'Your free trial has ended.':'Not subscribed yet.');}
if(t){t.className=S.msg?'er':'';t.innerHTML=S.msg?esc(S.msg):line;}
if(b){b.textContent=label;b.disabled=dis;}
var inner,pd=(dis||!PI)?' disabled':'';
if(PI&&!S.token){
 inner='<b>Open your live office</b><p>'+(TRIAL_ONLY?'Sign in with Pi to start '+TD+' free. After that it is 1 Pi for 30 days.':'Sign in with Pi to take '+TD+' free or subscribe for 1 Pi for 30 days.')+' Your profile and timeline stay free.</p><button class="piBtn" id="piWallBtn"'+(dis?' disabled':'')+'>'+esc(label)+'</button>';
}else if(T.used){
 inner='<b>Your free trial has ended</b><p>Subscribe for 1 Pi and the live office and your agent connection stay open for 30 days. Your profile, projects and timeline stay free.</p><button class="piBtn" id="piWallBtn"'+pd+'>'+esc(label)+'</button>';
}else{
 if(TRIAL_ONLY){inner='<b>Start your free '+TD+'</b><p>Open your live office free for '+TD+'. When it ends, 1 Pi keeps it open for 30 days. Your profile and timeline stay free either way.</p>'
  +'<button class="piBtn" id="piWallTrial"'+(dis?' disabled':'')+'>Start '+TD+' free</button>';}
 else{inner='<b>Choose how to start</b><p>Take '+TD+' free first, or subscribe now for 1 Pi for 30 days. Your profile and timeline stay free either way.</p>'
  +'<button class="piBtn" id="piWallBtn"'+pd+'>1 Pi &middot; 30 days</button>'
  +'<button class="piBtn2" id="piWallTrial"'+(dis?' disabled':'')+'>'+TD+' free</button>';}
}
if(unk)inner='<b>We could not reach Botzaar</b><p>Your subscription was not checked just now, so the office stays closed. Nothing on this phone was changed: your plan is kept, and this is only a check that did not get through.</p><button class="piBtn" id="piRetry">Try again</button>';
if(!PI)inner+='<p style="margin:10px 0 0;font-size:11px;color:#ffd166;line-height:1.45">Paying with Pi happens inside Pi Browser. Open Botzaar there to subscribe.</p>';
wall.innerHTML=inner+(S.msg?'<p style="margin:10px 0 0;color:#ff8a8a">'+esc(S.msg)+'</p>':'');
try{var _rt=document.getElementById('piRetry');if(_rt)_rt.onclick=retryStatus;}catch(e){}
try{hqMount();}catch(e){}
}

/* ---- the subscription card on the HQ page ---- */
function hqMount(){
if(!HQPAY)return;
if(!PI){['piHq','piClosed','piUnreach'].forEach(function(i){var e=document.getElementById(i);if(e)e.style.display='none';});return;}
var d=document.getElementById('dash');if(!d)return;
var sc=d.querySelector('.sc')||d;
var box=document.getElementById('piHq');
if(!box){
 box=document.createElement('div');box.id='piHq';
 box.style.cssText='margin:10px 0 96px;padding:12px 14px;border-radius:14px;border:1px solid #2b3560;background:#131a2c;color:#dfe6f6;text-align:center';
 sc.appendChild(box);
}
/* v585: unpaid members see a solid CLOSED panel where HQ would be. */
var cl=document.getElementById('piClosed');
var un=document.getElementById('piUnreach');
if(document.body.classList.contains('pi-unk')){
 /* v610: unreachable is not closed for non-payment. Say what happened, keep the plan, offer a retry. */
 if(!un){
  un=document.createElement('div');un.id='piUnreach';
  un.style.cssText='margin:12px 0 0;padding:16px;border-radius:14px;border:1px solid #ffd166;background:#141a29;color:#e8ecf4;text-align:center;font-size:13px;line-height:1.5';
  un.innerHTML='<b style="display:block;font-size:14px;margin-bottom:6px;color:#ffd166">We could not reach Botzaar</b>Your subscription was not checked just now, so the office stays closed. Nothing was changed and your plan is kept.<br><button id="piRetry2" style="margin-top:10px;padding:10px 18px;border-radius:10px;border:0;background:#5fd0c4;color:#08110f;font:inherit;font-weight:bold">Try again</button>';
  sc.insertBefore(un,box);
 }
 un.style.display='block';if(cl)cl.style.display='none';
 var _rb=document.getElementById('piRetry2');
 if(_rb&&!_rb.__bz){_rb.__bz=1;_rb.onclick=retryStatus;}
}else{
 if(un)un.style.display='none';
 if(document.body.classList.contains('pi-hq')){
  if(!cl){cl=document.createElement('div');cl.id='piClosed';cl.textContent='CLOSED';sc.insertBefore(cl,box);}
  cl.style.display='flex';
 }else if(cl){cl.style.display='none';}
}
/* v691: the card must never print a date it does not have. Paid expiry first, then the trial,
   then the subscribe lines. A zero or missing date is never formatted. */
var subEnd=(S.active&&Number(S.expires)>Date.now())?Number(S.expires):((Number(PAID)||0)>Date.now()?Number(PAID):0);
var trialEnd=(T.end>Date.now())?T.end:0;
var line,btn='';
if(subEnd>0){
 line=tr('Active until')+' <b>'+dstr(subEnd)+'</b>.';
}else if(trialEnd>0){
 line=tr('Active until the trial ends')+' <b>'+dstr(trialEnd)+'</b>.';
}else if(!PI){
 line='Subscribe with Pi. Paying happens inside Pi Browser.';
 btn='<button class="piBtn" id="piHqBtn" style="margin-top:9px;padding:11px 18px;border-radius:11px;border:1px solid #3a4670;background:#1b2340;color:#8fa0c8;font:inherit;font-size:13px;font-weight:bold" disabled>'+tr('Subscribe, 1 Pi / 30 days')+'</button>';
}else if(!S.token){
 line='Subscribe to open the live office and connect your agent. 1 Pi for 30 days.';
 btn='<button class="piBtn" id="piHqBtn" style="margin-top:9px;padding:11px 18px;border-radius:11px;border:1px solid #5fd0c4;background:#5fd0c4;color:#000;font:inherit;font-size:13px;font-weight:bold">'+tr('Subscribe, 1 Pi / 30 days')+'</button>';
}else{
 line='Not subscribed yet. 1 Pi for 30 days. Your profile and timeline stay free.';
 btn='<button class="piBtn" id="piHqBtn" style="margin-top:9px;padding:11px 18px;border-radius:11px;border:1px solid #5fd0c4;background:#5fd0c4;color:#000;font:inherit;font-size:13px;font-weight:bold">'+tr('Subscribe, 1 Pi / 30 days')+'</button>';
}
box.innerHTML='<b style="display:block;font-size:13px;margin-bottom:3px">Subscription</b><div style="font-size:12px;color:#c7d2ee;line-height:1.5">'+line+'</div>'+btn+(S.msg?'<div style="font-size:12px;color:#ff8a8a;margin-top:8px">'+esc(S.msg)+'</div>':'');
var b=document.getElementById('piHqBtn');
if(b&&!b.disabled)b.onclick=function(){b.disabled=true;subAct();};
}
function subAct(){
if(!PI){S.msg='Open Botzaar inside Pi Browser to subscribe.';paint();return;}
if(!S.token){auth();return;}
pay();
}

/* ---- Continue with Pi on the first screen ---- */
/* v616: the Worker call has its own abort, so a server that never answers cannot hold the button. */
try{window.__bzPiAuth=auth;}catch(ePi){}
/* v944: the blueprint landing can call the whole Pi sign-in, not just the Pi authenticate step. */
try{window.__bzPiLogin=piLogin;}catch(ePl){}
  function piAuthCall(){
var ctl=null;try{ctl=new AbortController();}catch(e){}
var t=setTimeout(function(){try{if(ctl)ctl.abort();}catch(e){}},12000);
return fetch(API+'/auth/pi',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(S.token||''),'X-Pi-Env':TESTNET?'test':'main'},body:'{}',signal:ctl?ctl.signal:undefined})
 .then(function(r){clearTimeout(t);return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,status:r.status,j:j};});},
       function(){clearTimeout(t);throw new Error('unreachable');});
}
function piLogin(set){
/* v624: before anything else, find out whether this Pi account is already linked to a Botzaar account.
   The link is stored under the Pi id, so Continue with Pi can find the account it belongs to instead of
   minting an empty one with a pi-...@pi.botzaar.invalid address. */
window.__bzPiLink=null;
try{localStorage.removeItem('bz-manual-out');}catch(e0){}
var _look=window.__bz.fb?window.__bz.fb().then(function(FB){var F=FB.F;var pid=String((S.user&&S.user.uid)||'');if(!pid)return null;
 return F.getDoc(F.doc(FB.db,'piLinks',pid)).then(function(d){if(d&&d.exists&&d.exists())window.__bzPiLink=d.data();return null;}).catch(function(){return null;});
}).catch(function(){return null;}):Promise.resolve(null);

if(!PI){set('This browser has no Pi. Open Botzaar inside Pi Browser to use Continue with Pi, or sign in above.',1,'Continue with Pi');return Promise.resolve();}
var _pd=false,_dead=false;
set('Signing in with Pi...',false,'Signing in with Pi...');
var _pt=setTimeout(function(){
 if(_pd)return;_pd=true;_dead=true;
 set('Pi did not answer. Close Botzaar, open it again inside Pi Browser, and tap Continue with Pi once.',1,'Try again');
 var _b=document.getElementById('piGo');if(_b)_b.disabled=false;
},12000);
function _fin(){_pd=true;_dead=true;try{clearTimeout(_pt);}catch(e){}}
/* v633: the link read used to run before the Pi identity was known, so on a fresh load it looked up an
   empty id and found nothing. It runs again here, after auth(), with the real Pi id. */
function _readLink(){return window.__bz.fb?window.__bz.fb().then(function(FB){var pid=String((S.user&&S.user.uid)||'');if(!pid)return null;
 return FB.F.getDoc(FB.F.doc(FB.db,'piLinks',pid)).then(function(d){if(d&&d.exists&&d.exists())window.__bzPiLink=d.data();return null;}).catch(function(){return null;});}).catch(function(){return null;}):Promise.resolve(null);}
var go=_look.then(function(){return S.token?Promise.resolve():auth();}).then(_readLink);
return go.then(function(){
if(_dead)throw new Error('stale');
if(!S.token)throw new Error('noauth');
return piAuthCall();
}).then(function(r){
if(_dead)throw new Error('stale');
var j=(r&&r.j)||{};
if(r&&r.ok===false)throw new Error('refused:'+String((j&&j.error)||('http '+r.status)));
return j;
}).then(function(j){
if(!j)throw new Error('pi');
return window.__bz.fb().then(function(FB){var A=FB.A;
var _lk0=window.__bzPiLink;
/* v633: the server also sends a custom token for the Pi identity. signInWithCustomToken creates that
   identity when it no longer exists, so a member who had just linked Pi was handed a brand new account.
   When a link record exists, the credential path runs instead and lands in the linked account. */
if(j.customToken&&!(_lk0&&_lk0.uid))return A.signInWithCustomToken(FB.auth,j.customToken);
if(!j.email||!j.password){if(_lk0&&_lk0.uid)throw new Error('nolink');throw new Error('pi');}
/* v579: if a real account is already signed in on this device, attach the Pi login to it instead of
   switching the member into a separate Pi-only account. Same rule and copy as Settings. */
var cur=A.auth&&A.auth.currentUser;
var real=!!(cur&&cur.email&&!/\.invalid$/i.test(String(cur.email)));
/* v609: this page loads the modular Firebase build, where the user object has no linkWithCredential;
   the helper on window does it. Without this the link silently fell through to signing the member
   into the Pi-only account instead of attaching Pi to the account already open. */
if(real&&A.EmailAuthProvider&&(window.__bzLinkCred||cur.linkWithCredential)){
 var _lk=window.__bzLinkCred?window.__bzLinkCred(cur,A.EmailAuthProvider.credential(j.email,j.password)):cur.linkWithCredential(A.EmailAuthProvider.credential(j.email,j.password));
 return _lk.then(function(){LINKED=true;}).catch(function(e){
  var c=e&&e.code||'';
  if(/provider-already-linked/.test(c)){LINKED=true;return;}
  if(/credential-already-in-use|email-already-in-use/.test(c)){LINKED=true;return;}
  if(/requires-recent-login/.test(c)){S.msg='Sign out and sign in again, then tap Pi to link it.';throw new Error('recent');}
  S.msg='Could not link Pi to this account. Nothing was changed.';throw new Error('link');
 });
}
/* v624: a Pi account that is already linked belongs to an existing account. Do not mint a second one. */
var _lk=window.__bzPiLink;
/* v630: a linked Pi id is an entrance, not an error: the Pi login is a credential on that account,
   so signing in with it lands the member in the account it is linked to. */
/* v631: no question, ever. Linked: enter that account. Signed in: attach, and the session is never replaced.
   Signed out and not linked: Continue with Pi is the signup, the account is created from the Pi login. */
if(cur&&real){
 return A.linkWithCredential(cur,A.EmailAuthProvider.credential(j.email,j.password)).then(function(){LINKED=true;})
  .catch(function(e){var c=e&&e.code||'';
   if(/provider-already-linked/.test(c)){LINKED=true;return;}
   if(/credential-already-in-use|email-already-in-use/.test(c)){LINKED=true;return;}
   if(/requires-recent-login/.test(c)){S.msg='Sign out and sign in again, then tap Continue with Pi once.';throw new Error('recent');}
   S.msg='Could not attach Pi to this account. Nothing was changed.';throw new Error('link');});
}
function _mintNew(){
 /* v631: no account yet, so Continue with Pi is the signup. */
 return A.createUserWithEmailAndPassword(FB.auth,j.email,j.password).catch(function(e9){
  var c9=e9&&e9.code||'';
  if(/email-already-in-use/.test(c9)){S.msg='This Pi account already has a Botzaar account. Sign in with your email and password, then tap Link Pi in Settings.';throw new Error('nolink');}
  throw e9;});
}
function _linkedLine(){return 'This Pi account is linked to @'+String(_lk0.handle||_lk0.uid)+'. Sign in with your email and password, then tap Link Pi in Settings.';}
return A.signInWithEmailAndPassword(FB.auth,j.email,j.password).catch(function(e){
 var c=e&&e.code||'';
 var _bad=/invalid-credential|user-not-found|wrong-password|invalid-login-credentials/.test(c);
 if(_lk0&&_lk0.uid){
  if(!_bad)throw e;
  /* v633: the Pi id points at an account. Never mint while that account still exists; if the record is
     stale and the account is gone, treat the Pi id as unlinked instead of trusting the dead record. */
  return window.__bz.fb().then(function(FB2){var F2=FB2.F;
   return F2.getDoc(F2.doc(FB2.db,'publicProfiles',String(_lk0.uid))).then(function(d2){
    if(d2&&d2.exists&&d2.exists()){S.msg=_linkedLine();throw new Error('nolink');}
    return _mintNew();},function(){S.msg=_linkedLine();throw new Error('nolink');});
  }).catch(function(err){if(err&&err.message==='nolink')throw err;throw new Error('nolink');});
 }
 if(_bad)return _mintNew();
 throw e;});});
}).then(function(){try{localStorage.setItem('femo-pi-v1','1');}catch(e2){}
 /* v623: a Pi sign-in must not skip the consent step. The stored consent is dropped and the gate goes
    to step 3, so a member who signs in with Pi still sees what the connection sends and allows it. */
 try{if(window.__bzGoStep3&&document.getElementById('gS2'))window.__bzGoStep3();}catch(e4){}
 try{return window.__bz.fb().then(function(FB){var F=FB.F,u=FB.auth.currentUser;if(!u)return;
  var pu=String((S.user&&S.user.uid)||''),pn=String((S.user&&S.user.username)||'');
  /* v624: the Pi marker also goes on the member's own record, which is always writable, so the admin
     list can name a Pi member even before they pick a username. */
  try{F.setDoc(F.doc(FB.db,'users',u.uid),{piUid:pu,piUser:pn,piAt:Date.now()},{merge:true}).catch(function(){});}catch(e8){}
  return F.getDoc(F.doc(FB.db,'users',u.uid)).catch(function(){return null;}).then(function(dr){var rc=(dr&&dr.exists&&dr.exists())?(dr.data()||{}):{};var pl={piUid:pu,piUser:pn};/* v871: mirror what the member record already says; never stamp a badge the record does not carry. */if(typeof rc.piBadge==='boolean')pl.piBadge=rc.piBadge;if(typeof rc.piAt==='number'&&rc.piAt>0)pl.piAt=rc.piAt;return F.setDoc(F.doc(FB.db,'publicProfiles',u.uid),pl,{merge:true});}).catch(function(e9){/* v871: 'pi' is not in the rules' allowed key list, so this write was refused and the refusal was swallowed; the public copy stayed stale. Only allowed keys now, and a refusal is reported. */window.__bzPiPubErr=(e9&&e9.code)||String(e9);try{if(window.__bzToast)window.__bzToast('Your Pi link is saved on your account, but your public profile did not update. Try again later.');}catch(x1){}try{console.warn('[bz pi public]',e9&&e9.code);}catch(x2){}});});}catch(e3){}
 /* v624: record the link under the Pi id, so Continue with Pi finds this account next time instead of making a new one. */
 try{window.__bz.fb().then(function(FB){var F=FB.F,u2=FB.auth.currentUser;var pid=String((S.user&&S.user.uid)||'');if(!pid||!u2)return;
  var hd='';try{hd=String(JSON.parse(localStorage.getItem('femo-handle-v1')||'""')).replace(/^@/,'');}catch(e6){}
  return F.setDoc(F.doc(FB.db,'piLinks',pid),{uid:String(u2.uid),handle:hd,piUid:pid,piUser:String((S.user&&S.user.username)||''),ts:Date.now()},{merge:true});}).catch(function(){});}catch(e7){}
}).then(function(){_fin();set('',false,'Continue with Pi');}).catch(function(e){
 var m=String((e&&e.message)||'');
 if(m==='stale')return;
 _fin();
 var t='Pi sign-in did not complete. Tap Continue with Pi to try again.';
 if(m==='sdk')t='Pi did not load. Open Botzaar inside Pi Browser and try again.';
 else if(m==='nopi')t='This browser has no Pi. Open Botzaar inside Pi Browser to sign in.';
 else if(m==='noauth')t='Pi sign-in was not completed. Tap Continue with Pi to try again.';
 else if(m==='notoken')t='Pi did not return a login token. Tap Continue with Pi to try again.';
 else if(m==='unreachable')t="Could not reach Botzaar's server. Check your connection and tap Continue with Pi again.";
 else if(/^refused/.test(m))t="Botzaar's server refused the Pi sign-in ("+m.slice(8)+"). It is not switched on yet, so nothing was changed.";
 else if(m==='nolink'){set(S.msg||'Could not sign in with this Pi account. Tap Continue with Pi once more.',0,'Try again');return;}
else if(m==='nologin'||m==='pi')t='The server answered but sent no login. Pi sign-in is not switched on yet.';
 else if(S.msg)t=S.msg;
 set(t,1,'Try again');
});
}
function mountGate(){
/* v621: inside Pi Browser the button sits under the email form (no Google there). Outside Pi Browser the sign-in is unchanged and has no Pi button. */
if(!window.__bzPiOnly)return;
/* v616: the email field and the Sign in button are gone from this step, so the button is anchored on
   the step itself and the one line of text under it. */
var box=$('xAu');if(!box||box.__pi)return;
var m=$('xAm');
box.__pi=1;

var b=document.createElement('button');b.className='piBtn';b.id='piGo';b.type='button';b.textContent='Continue with Pi';b.style.cssText='margin:6px 0 8px';
b.onclick=function(){
 if(b.disabled)return;
 b.disabled=true;
 piLogin(function(t,er,label){
  if(m){m.textContent=t;m.style.color=er?'#ff8a8a':'#c7d2ee';}
  if(label)b.textContent=label;
  if(t==='' || er)b.disabled=false;
 }).then(function(){b.disabled=false;}).catch(function(){b.disabled=false;});
};
/* v677: the Pi button is the first thing on the step, above the Google option. */
 if(box.firstChild)box.insertBefore(b,box.firstChild);else box.appendChild(b);
}
setInterval(mountGate,1200);
/* v622: do not wait for the timer, so the Pi button is not seen arriving late. */
mountGate();setTimeout(mountGate,60);setTimeout(mountGate,250);

window.__pi={state:S,trial:T,auth:auth,pay:pay,refresh:refresh,paint:paint,paid:function(){return PAID;},isPi:PI};
function watchAuth(){
if(!window.__bz||!window.__bz.fb)return;
window.__bz.fb().then(function(FB){
 try{FB.A.onAuthStateChanged(FB.auth,function(u){
  if(u){FBU=true;loadTrial(u);paint();}else{FBU=false;T.end=0;T.used=false;T.known=false;paint();}
 });}catch(e){}
}).catch(function(){});
}
function start(){tag();paint();if(PI)auth();try{loadTrial();}catch(e){}try{watchAuth();}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else setTimeout(start,300);
})();
