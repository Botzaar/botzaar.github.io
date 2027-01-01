/* bz-avatar-mine: his photo stays on his own older posts, comments and the HQ corner after a handle change.
   The avatar resolver decides "is this mine?" by comparing the handle being drawn with the handle stored on the
   device. A handle he has changed away from no longer matches, so those avatars stop using his photo and fall
   back to the published copy (or the robot). This keeps the handles this device has used for the account and
   answers the resolver's question from that list instead of from one handle. */
(function(){
  var LIST='femo-handles-v1';
  function raw(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function unq(v){
    if(v===null||v===undefined)return '';
    var s=String(v);
    try{var j=JSON.parse(s);if(typeof j==='string')return j;}catch(e){}
    return s.replace(/^"|"$/g,'');
  }
  function cur(){return unq(raw('femo-handle-v1')).toLowerCase();}
  function uid(){return unq(raw('femo-uid-v1'));}
  function list(){
    var a=[];
    try{var j=JSON.parse(raw(LIST)||'[]');if(Array.isArray(j))a=j.map(function(x){return String(x).toLowerCase();});}catch(e){}
    return a;
  }
  function remember(){
    var h=cur(); if(!h)return;
    var a=list();
    if(a.indexOf(h)<0){a.push(h);try{localStorage.setItem(LIST,JSON.stringify(a.slice(-12)));}catch(e){}}
  }
  /* the resolver asks this for every avatar it draws */
  window.__bzMyHandle=function(k){
    var h=String(k||'').toLowerCase();
    if(!h)return false;
    remember();
    if(h===cur())return true;
    return list().indexOf(h)>=0;
  };
  remember();
  /* a photo set or replaced after the avatars were painted shows up at once */
  var last='';
  setInterval(function(){
    try{
      var p=unq(raw('femo-photo-v1'));
      remember();
      if(p!==last){last=p;if(window.__bzAvRefresh)window.__bzAvRefresh();}
    }catch(e){}
  },1500);
})();
