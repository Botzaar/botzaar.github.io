/* bz-langboot: a language change that needs the engine's reload comes back to Settings, fast.
   bz-langfix leaves a short-lived mark before that reload. With the mark fresh the boot cover is not raised
   (see the guard in the boot-cover script), so the staged "reading your account / loading the office /
   loading your profile" sequence does not run. This script spends the mark once, waits for the office to be
   usable, and puts the Settings sheet back where he left it. No mark, no behaviour change. */
(function(){
  var BACK='bz-lang-back-v1';
  var rec=null;
  try{rec=JSON.parse(localStorage.getItem(BACK)||'null');}catch(e){}
  try{localStorage.removeItem(BACK);}catch(e){}
  if(!rec||!rec.at||(Date.now()-rec.at)>60000)return;
  var want=Math.max(0,Math.round(rec.scroll||0));
  var t0=Date.now(), done=false;
  function vis(el){try{return !!el&&getComputedStyle(el).display!=='none'&&el.getBoundingClientRect().height>0;}catch(e){return false;}}
  function loaderUp(){
    try{
      var ids=['bzLd','bzLd2','bzLdOv','bzPpNow'];
      for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&getComputedStyle(e).display!=='none')return true;}
    }catch(e){}
    return false;
  }
  function tabs(){return document.querySelectorAll('#xbar button');}
  function step(){
    if(done)return;
    var set=document.getElementById('xSet');
    if(set&&vis(set)){ if(want&&set.scrollTop!==want){set.scrollTop=want;} done=true; return; }
    if(Date.now()-t0>25000){done=true;return;}
    if(!loaderUp()&&document.getElementById('xbar')&&document.getElementById('xHam')){
      var tb=tabs();
      var prof=tb&&tb.length?tb[tb.length-1]:null;
      if(prof&&!document.getElementById('xHam').offsetParent)prof.click();
      setTimeout(function(){
        var ham=document.getElementById('xHam'),sx=document.getElementById('xSet');
        if(ham&&!(sx&&sx.offsetParent))ham.click();
        setTimeout(function(){
          var s2=document.getElementById('xSet');
          if(s2&&vis(s2)){if(want)s2.scrollTop=want;done=true;}
        },700);
      },500);
      return;
    }
    setTimeout(step,250);
  }
  setTimeout(step,400);
})();
