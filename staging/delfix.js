/* bz-delfix v8: delete that can finish and can be reached. (1) Always ask for the password and sign in again before the wipe. (2) If the wipe does not settle, look at what actually happened instead of trusting the timer. (3) A member who never finished signup has no Settings screen, so a Delete this account link sits on the signup gate, confirmed against the account email. */
(function(){try{
if(window.__bzDelFixDone)return;
function el(i){return document.getElementById(i);}
function shut(id){try{var w=el(id);if(w&&w.parentNode)w.parentNode.removeChild(w);}catch(e){}}
function sheet(html,id){
 var old=document.getElementById(id);if(old&&old.parentNode)old.parentNode.removeChild(old);
 var w=document.createElement('div');w.id=id;
 w.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(6,9,16,.9);display:flex;align-items:center;justify-content:center;padding:18px;font-family:-apple-system,system-ui,"Segoe UI",Roboto,Arial,sans-serif';
 w.innerHTML='<div style="width:100%;max-width:340px;background:#121828;border:1px solid #2b3560;border-radius:18px;padding:18px;color:#e8eefc">'+html+'</div>';
 document.body.appendChild(w);return w;
}
function authOf(X){try{return (X.auth&&X.auth.currentUser)||(X.A.auth&&X.A.auth.currentUser)||null;}catch(e){return null;}}
function askPw(X,cb){
 var cu=authOf(X);var email=cu?String(cu.email||''):String(window.__bzGateEmail||'');
 sheet('<div style="font-size:16px;font-weight:800;margin-bottom:8px">Confirm it is you</div>'
  +'<div style="font-size:12.5px;line-height:1.6;color:#c7d2ee">Type your password one more time. Deleting an account needs a fresh sign-in.</div>'
  +'<input id="bzReE" type="email" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Your email" value="'+email.replace(/"/g,'')+'" style="width:100%;margin-top:12px;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#0b0f1a;color:#fff;font:inherit">'
  +'<input id="bzReP" type="password" autocomplete="current-password" placeholder="Password" style="width:100%;margin-top:12px;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#0b0f1a;color:#fff;font:inherit">'
  +'<div id="bzReM" style="font-size:12px;margin:8px 0 0;min-height:16px;color:#ff9a9a"></div>'
  +'<button id="bzReGo" type="button" style="width:100%;margin-top:10px;padding:13px;border-radius:12px;border:1px solid #6b2b33;background:#2a1418;color:#ff9a9a;font:inherit;font-size:14px;font-weight:800">Confirm and delete</button>'
  +'<button id="bzReNo" type="button" style="width:100%;margin-top:10px;padding:12px;border-radius:12px;border:1px solid #2b3560;background:transparent;color:#dfe6f6;font:inherit;font-size:13.5px;font-weight:bold">Keep my account</button>','bzReW');
 var p=el('bzReP'),g=el('bzReGo'),n=el('bzReNo'),m=el('bzReM');
 n.onclick=function(){shut('bzReW');cb(null);};
 g.onclick=function(){var pi=document.getElementById('bzReP'),ei=document.getElementById('bzReE');var v=(pi?pi.value:'');var em=(ei?ei.value:'').trim();if(!em){m.textContent='Type your email.';return;}if(!v){m.textContent='Type your password.';return;}g.disabled=true;m.style.color='#c7d2ee';m.textContent='Checking...';
  X.A.signInWithEmailAndPassword(X.auth||X.A.auth,em,v).then(function(){shut('bzReW');cb(true);},function(e){m.style.color='#ff9a9a';m.textContent='That password was not accepted, so nothing was deleted.';g.disabled=false;});};
 setTimeout(function(){try{p.focus();}catch(e){}},150);
}
function probeGone(X,cb){
 var cu=authOf(X);if(!cu){cb(true);return;}
 try{if(cu.reload){cu.reload().then(function(){cb(false);},function(e){var c=String((e&&e.code)||'');cb(/user-not-found|user-token-expired|invalid-user-token/.test(c));});}else cb(false);}catch(e){cb(false);}
}
function install(){
 var W=window.__bzWipe; if(!W)return false; if(W.__bzD)return true;
 window.__bzDelFixDone=1;
 window.__bzWipe=function(mode){
  if(mode!=='delete')return W.apply(this,arguments);
  var self=this,args=arguments;
  return new Promise(function(res){
   var done=false;function fin(x){if(done)return;done=true;res(x);}
   window.__bz.fb().then(function(X){
    var cu=authOf(X);
    var hasPw=false;try{hasPw=!cu||(cu.providerData||[]).some(function(q){return q&&q.providerId==='password';});}catch(e){hasPw=!cu;}
    if(!hasPw){W.apply(self,args).then(fin,fin);return;}
    askPw(X,function(ok){
     if(ok!==true){fin({ok:false,failed:['cancelled'],blocked:[],count:0,cancelled:true});return;}
     W.apply(self,args).then(fin,function(e){fin({ok:false,failed:[String((e&&e.code)||e)],blocked:[],count:0});});
     setTimeout(function(){if(done)return;probeGone(X,function(gone){if(done)return;if(gone)fin({ok:true,failed:[],blocked:[],count:0,late:true});});},12000);
    });
   },function(){W.apply(self,args).then(fin,fin);});
  });
 };
 W.__bzD=1;
 gateLink();
 return true;
}
function gateLink(){
 try{
  if(el('bzDelGate'))return;
  var g=el('gate');if(!g)return;
  var a=document.createElement('button');a.type='button';a.id='bzDelGate';
  a.textContent='Delete this account';
  a.style.cssText='display:block;margin:14px auto 0;background:none;border:0;color:#8fa0c8;font:inherit;font-size:12px;text-decoration:underline;padding:8px';
  a.onclick=function(){
   window.__bz.fb().then(function(X){
    var cu=authOf(X);
    var email=cu?String(cu.email||''):'';
    sheet('<div style="font-size:16px;font-weight:800;margin-bottom:8px">Delete this account?</div>'
     +'<div style="font-size:12.5px;line-height:1.6;color:#c7d2ee">This deletes your Botzaar account, everything on the server, and your sign-in account. It cannot be undone.</div>'
     +'<div style="font-size:12.5px;color:#c7d2ee;margin:14px 0 6px">'+((email)?('Type your email <b dir="ltr">'+email.replace(/[<>&"]/g,'')+'</b> to confirm.'):'Type the email you signed up with to confirm.')+'</div>'
     +'<input id="bzGtE" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Your email" style="width:100%;padding:12px;border-radius:12px;border:1px solid #2b3560;background:#0b0f1a;color:#fff;font:inherit">'
     +'<div id="bzGtM" style="font-size:12px;margin:8px 0 0;min-height:16px;color:#ff9a9a"></div>'
     +'<button id="bzGtGo" type="button" style="width:100%;margin-top:10px;padding:13px;border-radius:12px;border:1px solid #6b2b33;background:#2a1418;color:#ff9a9a;font:inherit;font-size:14px;font-weight:800">Delete my account</button>'
     +'<button id="bzGtNo" type="button" style="width:100%;margin-top:10px;padding:12px;border-radius:12px;border:1px solid #2b3560;background:transparent;color:#dfe6f6;font:inherit;font-size:13.5px;font-weight:bold">Keep my account</button>','bzGtW');
    el('bzGtNo').onclick=function(){shut('bzGtW');};
    el('bzGtGo').onclick=function(){
     var v=String(el('bzGtE').value||'').trim().toLowerCase();
     if(email ? v!==email.toLowerCase() : !/@/.test(v)){el('bzGtM').textContent=email?'That is not your email, so nothing was deleted.':'Type the email you signed up with.';return;}
     window.__bzGateEmail=v;
     el('bzGtGo').disabled=true;el('bzGtM').style.color='#c7d2ee';el('bzGtM').textContent='Deleting...';
     window.__bzWipe('delete').then(function(r){
      if(r&&r.ok){shut('bzGtW');try{localStorage.clear();}catch(e){}setTimeout(function(){location.reload();},600);return;}
      el('bzGtM').style.color='#ff9a9a';
      el('bzGtM').textContent='Not deleted. '+((r&&r.failed&&r.failed.length)?('Could not remove: '+r.failed.join(', ')+'.'):'Try again.');
      el('bzGtGo').disabled=false;
     });
    };
   });
  };
  g.appendChild(a);
 }catch(e){}
}
if(!install()){
 var n=0,iv=setInterval(function(){n++;if(install()||n>300)clearInterval(iv);},100);
 document.addEventListener('DOMContentLoaded',function(){install();});
}
setInterval(function(){try{install();}catch(e){}},1500);
}catch(e){}})();
