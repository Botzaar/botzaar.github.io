/* bz-fix21: the step 3 message is built even when the consent box and the key field are both out of
   sight - the returning member's path, where step 2 is skipped and the key only shows on step 4. */
(function(){try{
 function g(i){return document.getElementById(i);}
 function vis(e){try{return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0;}catch(x){return false;}}
 function onStep3(){
  try{
   var s2=g('gS2');
   if(!s2||getComputedStyle(s2).display==='none')return false;
   if(g('bzMsgWrap'))return false;
   return true;
  }catch(e){return false;}
 }
 var nudges=0;
 function nudge(){
  try{
   if(!onStep3())return;
   var gk=g('gKey');
   if(!gk)return;
   if(vis(gk))return;
   nudges++;
   if(nudges>12)return;
   var old=gk.getAttribute('style')||'';
   gk.setAttribute('style','position:absolute;left:-9999px;top:0;display:block;visibility:visible');
   setTimeout(function(){try{gk.setAttribute('style',old);}catch(e){}},900);
  }catch(e){}
 }
 function build(){
  try{
   if(g('bzMsgWrap'))return;
   var s2=g('gS2');
   if(!s2||getComputedStyle(s2).display==='none')return;
   var t=window.__bzMsgText;
   if(!t)return;
   var box=document.createElement('div');
   box.id='bzMsg';
   box.style.cssText='text-align:left;background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:10px;margin:0 0 10px;font-size:11.5px;line-height:1.5;color:#bdeccb;max-height:240px;overflow:auto;white-space:pre-wrap';
   box.textContent=t;
   var cp=document.createElement('button');
   cp.type='button';cp.id='bzMsgCopy';cp.textContent='Copy message for my Instinct';
   cp.style.cssText='width:100%;margin:8px 0 0;padding:11px;border-radius:10px;border:1px solid #2c3656;background:#161d2f;color:#fff;font:inherit;font-size:13px;font-weight:bold';
   cp.onclick=function(){try{var d=document.createElement('textarea');d.value=t;d.setAttribute('readonly','');d.style.cssText='position:fixed;top:-1000px;left:-1000px;opacity:0';document.body.appendChild(d);d.select();try{document.execCommand('copy');}catch(e){try{navigator.clipboard.writeText(t);}catch(e2){}}document.body.removeChild(d);}catch(e){}cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy message for my Instinct';},2000);};
   var nx=document.createElement('button');
   nx.type='button';nx.id='bzMsgNext';nx.textContent='Next';
   nx.style.cssText='width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
   nx.onclick=function(){try{window.__bzPage=4;}catch(e){}try{var n=g('gGo');if(n)n.click();}catch(e){}};
   var w=document.createElement('div');
   w.id='bzMsgWrap';
   w.appendChild(box);w.appendChild(cp);w.appendChild(nx);
   var gk=g('gKey');
   if(gk&&gk.parentNode)gk.parentNode.insertBefore(w,gk);else s2.insertBefore(w,s2.firstChild);
  }catch(e){}
 }
 function loadText(){
  try{
   if(window.__bzMsgText)return;
   fetch('/ext.js?t='+Date.now()).then(function(r){return r.text();}).then(function(s){
    var m=s.match(/var MSG='((?:[^'\\\\]|\\\\.)*)'/);
    if(!m)return;
    var t=m[1].replace(/\\\\n/g,'\n').replace(/\\\\'/g,"'").replace(/\\\\\\\\/g,'\\');
    window.__bzMsgText=t;
    build();
   }).catch(function(){});
  }catch(e){}
 }
 loadText();
 var n=0,iv=setInterval(function(){
  n++;
  nudge();
  if(n===3||n===6||n===12){loadText();build();}
  if(n>120)clearInterval(iv);
 },400);
 document.addEventListener('click',function(){setTimeout(function(){nudge();build();},120);},true);
 window.__bzFix21=function(){nudge();build();};
}catch(e){}})();
