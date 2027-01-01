/* bz-langfix: the LANGUAGE block switches in place instead of reloading the app.
   The engine (i18n.js) reloads the whole page whenever the language really changes: it raises the
   full-screen loader, calls location.reload(), and the member waits out a cold boot - "Reading your
   account", "Loading the office", "Loading your profile" - and comes back out of Settings. He reported
   it as the language block freezing.
   The same engine already translates in place when the language it is handed matches the one saved: it
   walks the page, no loader and no reload. So the choice is written to the store first and the same
   language is handed on. The walk happens in place, the sheet stays open where it was, and the app's own
   Settings draft, tick and Save state are untouched. */
(function(){
  try{
    var KEY='femo-lang-v1', KEY2='bz2lang';
    var prev=window.__bzApplyLang;
    if(typeof prev!=='function'||prev.__bzNoReload)return;
    function setStore(code){
      var c=String(code||'').slice(0,2);
      if(!c)return;
      try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}
      try{localStorage.setItem(KEY2,c);}catch(e){}
    }
    function stored(){
      try{var v=JSON.parse(localStorage.getItem(KEY)||'"en"');if(typeof v==='string'&&v)return v.slice(0,2);}catch(e){}
      try{var b=localStorage.getItem(KEY2);if(b)return String(b).slice(0,2);}catch(e){}
      return 'en';
    }
    var BACK='bz-lang-back-v1';
    function mark(code){
      /* the engine is about to reload. Leave the sheet and its place behind, short-lived, so the boot can come
         back to Settings instead of running the whole office and profile build in front of him. */
      try{
        var s=document.getElementById('xSet');
        localStorage.setItem(BACK,JSON.stringify({at:Date.now(),lang:String(code||'').slice(0,2),scroll:s?Math.round(s.scrollTop||0):0}));
      }catch(e){}
    }
    var wrapped=function(code){
      /* in place only when the page was built in English: the walk records the English it replaced, so it
         can put English back. A page already built in another language has no way back through the walk, so
         that switch keeps the engine's own reload - no half-translated screen either way. */
      if(stored()!=='en'){mark(code);return prev.apply(this,arguments);}
      try{setStore(code);}catch(e){}
      return prev.apply(this,arguments);
    };
    wrapped.__bzNoReload=1;
    window.__bzApplyLang=wrapped;
  }catch(e){}
})();
