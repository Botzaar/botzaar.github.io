/* Botzaar x Pi Network. Runs only inside Pi Browser (or with ?pi=1 for testing). */
(function(){
var UA=navigator.userAgent||'';
var TESTNET=/[?&]pinet=test\b/.test(location.search)||(function(){try{var ao='';try{ao=location.ancestorOrigins&&location.ancestorOrigins[0]||'';}catch(e2){}function hn(u){if(!u)return '';try{return new URL(u).hostname;}catch(e3){return '';}}return hn(ao)==='sandbox.minepi.com'||hn(document.referrer)==='sandbox.minepi.com';}catch(e){return false;}})();
var isPi=/PiBrowser/i.test(UA)||/[?&]pi=1\b/.test(location.search)||/[?&]pimode=1\b/.test(location.search)||TESTNET;
if(!isPi)return;
var API=(window.BZ_PI_API||'https://botzaar-pi.femotest1.workers.dev').replace(/\/+$/,'');
var PLAN={amount:1,memo:'Botzaar subscription, 30 days',days:30};
var S={user:null,token:null,active:false,expires:0,busy:false,msg:'',ready:false,statusKnown:false};
var $=function(i){return document.getElementById(i);};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function dstr(ms){var d=new Date(ms);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}

/* ---- styles ---- */
var st=document.createElement('style');
st.textContent='.pi-lock .pi-g{display:none!important}'+
'.pi-lock #iaGen,.pi-lock #gGen,.pi-lock #iaCopy{pointer-events:none;opacity:.35}'+
'#piWall{display:none;margin:13px 0;background:#131a2c;border:1px solid #5d3fd3;border-radius:14px;padding:16px;text-align:center;color:#e8ecf4;font-family:inherit}'+
'.pi-lock #piWall{display:block}'+
'#piWall b{display:block;font-size:15px;margin-bottom:6px}#piWall p{font-size:12px;color:#c7d2ee;line-height:1.5;margin:0 0 12px}'+
'.piBtn{background:#5d3fd3!important;color:#fff!important;border:0!important;border-radius:10px;padding:12px 16px;font:inherit;font-weight:bold;font-size:14px;width:100%;box-sizing:border-box}'+
'.piBtn[disabled]{opacity:.45}#piN2{display:none;font-size:11px;color:#ffd166;line-height:1.45;margin:6px 0}.pi-lock #piN2{display:block}'+
'#piSec .acct{display:block}#piSt{font-size:12px;color:#c7d2ee;line-height:1.5;margin-bottom:8px}#piSt.er{color:#ff8a8a}'+
'#piNote{display:none;font-size:11px;color:#ffd166;line-height:1.45;margin:6px 0}.pi-lock #piNote{display:block}';
document.head.appendChild(st);

/* ---- tag the paid parts of the HQ ---- */
function tag(){
var d=$('dash');if(!d||d.__piTagged)return;
var list=[d.querySelector('.counters'),d.querySelector('.mw'),$('dChips')];
['dIn','dWait','dDone'].forEach(function(i){var e=$(i);if(e){var s=e.closest('section');if(s)list.push(s);}});
list.forEach(function(e){if(e)e.classList.add('pi-g');});
var w=document.createElement('div');w.id='piWall';
var anchor=d.querySelector('.counters');
if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(w,anchor);else d.appendChild(w);
d.__piTagged=1;var ia=$('iaSt');if(ia&&ia.parentNode){var n2=document.createElement('div');n2.id='piN2';n2.textContent='Connecting your agent is part of the Botzaar subscription (1 Pi for 30 days). Subscribe in the Pi Network section below.';ia.parentNode.insertBefore(n2,ia);}
/* profile section */
var acc=$('acSt');var sec=acc&&acc.closest('.sec');
var ps=document.createElement('div');ps.className='sec';ps.id='piSec';
ps.innerHTML='<h3>PI NETWORK <em style="background:#5d3fd322;color:#b9a6ff;border-color:#5d3fd3">PI</em></h3><div class="acct"><div id="piSt"></div><button class="piBtn" id="piBtn"></button><div id="piNote">The live office and agent connection are part of the Botzaar subscription (1 Pi for 30 days).</div></div>';
if(sec&&sec.parentNode)sec.parentNode.insertBefore(ps,sec.nextSibling);
w.onclick=function(e){if(e.target&&e.target.id==='piWallBtn')act();};
ps.addEventListener('click',function(e){if(e.target&&e.target.id==='piBtn')act();});
}

/* ---- backend ---- */
function call(path,method,body){
if(!API)return Promise.reject(new Error('no-backend'));
return fetch(API+path,{method:method,headers:{'Content-Type':'application/json','Authorization':'Bearer '+(S.token||''),'X-Pi-Env':TESTNET?'test':'main'},body:body?JSON.stringify(body):undefined}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok)throw new Error(j&&j.error||('http '+r.status));return j;});});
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
if(S.busy)return;S.busy=true;S.msg='';paint();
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
if(!S.active)pay();
}

/* ---- paint ---- */
function paint(){
tag();
var lock=!S.active;
document.body.classList.toggle('pi-lock',lock);
var wall=$('piWall'),b=$('piBtn'),t=$('piSt');if(!wall||!b||!t)return;
var label,line,dis=false;
if(S.busy){label='Please wait...';dis=true;line='Working...';}
else if(!S.token){label='Sign in with Pi';line='Sign in with Pi to use your Botzaar subscription.';}
else if(S.active){label='Subscription active';dis=true;line='Signed in as <b>@'+esc(S.user&&S.user.username||'pioneer')+'</b>. Subscription active until <b>'+dstr(S.expires)+'</b>.';}
else if(!API){label='Subscribe, 1 Pi / month';dis=true;line='Signed in as <b>@'+esc(S.user&&S.user.username||'pioneer')+'</b>. Subscriptions open very soon.';}
else{label='Subscribe, 1 Pi / month';line='Signed in as <b>@'+esc(S.user&&S.user.username||'pioneer')+'</b>. Not subscribed yet.';}
t.className=S.msg?'er':'';t.innerHTML=S.msg?esc(S.msg):line;
b.textContent=label;b.disabled=dis;
wall.innerHTML='<b>Subscribe to open your live office</b><p>The live office and connecting your agent are part of the Botzaar subscription: 1 Pi for 30 days. Your profile and timeline stay free.</p><button class="piBtn" id="piWallBtn"'+(dis?' disabled':'')+'>'+esc(label)+'</button>'+(S.msg?'<p style="margin:10px 0 0;color:#ff8a8a">'+esc(S.msg)+'</p>':'');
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

window.__pi={state:S,auth:auth,pay:pay,refresh:refresh,paint:paint};
function start(){tag();paint();auth();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else setTimeout(start,300);
})();
