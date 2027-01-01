/* bz-authretry: the endless splash gets a way out.
   When the sign-in answer never comes back (the auth host unreachable, a captive portal, a blocked domain),
   the boot sits on "Still waiting for your account" for as long as the page is open: no tab bar, no button,
   nothing to tap. This watches the boot and, if the office is not up after a few seconds, puts one honest
   screen in front of it: what is wrong, Try again, and the sign-in page. It never fires on a healthy load,
   and it removes itself the moment the office paints. */
(function(){
  var CEIL=8000, T0=Date.now(), done=false;
  function lang(){try{return String(document.documentElement.getAttribute('lang')||'en').slice(0,2);}catch(e){return 'en';}}
  function splashUp(){
    try{
      var ids=['bzPpNow','bzLd','bzLd2'];
      for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&getComputedStyle(e).display!=='none')return true;}
    }catch(e){}
    return false;
  }
  /* healthy means the member can actually use the page: the tab bar is drawn AND the splash is down.
     __bzOfficeReady alone is not enough - it can be set while the splash still covers the screen. */
  function officeUp(){
    try{
      return document.querySelectorAll('#xbar button').length>0 && !splashUp();
    }catch(e){return false;}
  }
  function hideSplash(){
    ['bzPpNow','bzLd','bzLd2','bzLdOv','bzLdOvMs'].forEach(function(id){
      try{var e=document.getElementById(id);if(e)e.style.setProperty('display','none','important');}catch(x){}
    });
  }
  function text(){
    if(lang()==='ar')return {
      head:'تعذّر الوصول إلى الخادم لإكمال تسجيل الدخول.',
      again:'إعادة المحاولة',
      other:'صفحة تسجيل الدخول'
    };
    return {head:'We could not reach the server to finish signing you in.',again:'Try again',other:'Sign in page'};
  }
  function show(){
    if(done||document.getElementById('bzAuthRetry'))return;
    if(officeUp()){done=true;return;}
    var T=text();
    var d=document.createElement('div');
    d.id='bzAuthRetry';
    d.setAttribute('dir',lang()==='ar'?'rtl':'ltr');
    d.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483600;background:#0b0e17;'+
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:28px;'+
      'text-align:center;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4';
    d.innerHTML='<div style="font-size:15px;line-height:1.55;max-width:300px">'+T.head+'</div>'+
      '<button id="bzAuthAgain" type="button" style="min-width:180px;height:44px;border-radius:12px;border:0;background:#5fd0c4;color:#04121a;font-size:15px;font-weight:700">'+T.again+'</button>'+
      '<button id="bzAuthOther" type="button" style="min-width:180px;height:44px;border-radius:12px;border:1px solid #2b3560;background:transparent;color:#e8ecf4;font-size:14px">'+T.other+'</button>';
    hideSplash();
    document.body.appendChild(d);
    var a=document.getElementById('bzAuthAgain');
    if(a)a.onclick=function(){try{location.reload();}catch(e){}};
    var o=document.getElementById('bzAuthOther');
    if(o)o.onclick=function(){
      try{ if(window.__bzOutThenReload){window.__bzOutThenReload(300);return;} }catch(e){}
      try{localStorage.setItem('femo-out-at',String(Date.now()));}catch(e){}
      try{location.reload();}catch(e){}
    };
  }
  var iv=setInterval(function(){
    if(done){clearInterval(iv);return;}
    if(officeUp()){done=true;clearInterval(iv);var d=document.getElementById('bzAuthRetry');if(d)d.remove();return;}
    if(Date.now()-T0>=CEIL){clearInterval(iv);show();}
  },400);
  /* the office can land late, under the screen: the moment it is usable the screen goes, without a tap */
  setInterval(function(){
    if(!document.getElementById('bzAuthRetry'))return;
    if(officeUp()){var d=document.getElementById('bzAuthRetry');if(d)d.remove();done=true;}
  },1000);
})();
