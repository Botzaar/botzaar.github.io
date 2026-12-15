/* bz-fix25: one screen per step. Step 3 is the message only, step 4 is the key only, step 5 is the
   username and avatar. The app's own key page never appears on step 3. */
(function(){try{
 function g(i){return document.getElementById(i);}
 function css(){
  try{
   if(g('bzFix25Css'))return;
   var s=document.createElement('style');s.id='bzFix25Css';
   s.textContent=
    'body.bzS3 #gNext,body.bzS3 #gGen,body.bzS3 #xNx5,body.bzS3 #gCopyK,body.bzS3 #gKF,body.bzS3 #gKey,body.bzS3 #bzKeyBox{display:none!important}'+
    'body.bzS4 #bzMsgWrap,body.bzS4 #gCopy,body.bzS4 #gNext,body.bzS4 #gGen,body.bzS4 #xNx5{display:none!important}'+
    'body.bzS3 #bzMsgWrap{display:block!important}'+
    'body.bzS4 #bzKeyBox,body.bzS4 #gKF,body.bzS4 #gCopyK{display:block!important}'+
    'body.bzS4 #gKey{display:none!important}';
   document.head.appendChild(s);
  }catch(e){}
 }
 function page(){
  var p=parseInt(window.__bzPage,10);
  if(p===3||p===4||p===5)return p;
  var gt=g('xGate');
  if(gt&&gt.getBoundingClientRect().height>0)return 5;
  return 3;
 }
 function mark(){
  var p=page();
  var b=document.body;
  ['bzS3','bzS4','bzS5'].forEach(function(c){if(c==='bzS'+p){if(!b.classList.contains(c))b.classList.add(c);}else if(b.classList.contains(c))b.classList.remove(c);});
 }
 function nextBtns(){
  try{
   var w=g('bzMsgWrap');
   if(w&&!g('bzMsgNext25')){
    var n=document.createElement('button');n.type='button';n.id='bzMsgNext25';n.textContent='Next';
    n.style.cssText='width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
    n.onclick=function(){window.__bzPage=4;mark();};
    w.appendChild(n);
   }
   var kb=g('bzKeyBox');
   if(kb&&!g('bzKeyNext25')){
    var k=document.createElement('button');k.type='button';k.id='bzKeyNext25';k.textContent='Next';
    k.style.cssText='width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
    k.onclick=function(){window.__bzPage=5;mark();};
    kb.appendChild(k);
   }
  }catch(e){}
 }
 function tick(){css();mark();nextBtns();}
 tick();var n=0,iv=setInterval(function(){n++;tick();if(n>9000)clearInterval(iv);},200);
 document.addEventListener('click',function(){setTimeout(tick,80);},true);
 window.__bzFix25=tick;
}catch(e){}})();
