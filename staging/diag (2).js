(function(){/* 2091 STAGING DIAGNOSTIC - ?diag=1 only. Nothing here runs for a normal visitor.
   What it records, on the member's own phone, with no console:
   the tap on Enter office, the moment the office is visibly painted, and what was on top of the screen
   at the centre at about 1s, 3s and 5s after the tap. It survives a reload: the tap time and the samples
   are kept in sessionStorage, so a document that reloaded still shows how long the tap took to reach a
   page that was on screen. */
try{
 if(!/[?&]diag=1(?:&|$)/.test(location.search))return;
 var K='bzDiagRun',S=null;
 try{S=JSON.parse(sessionStorage.getItem(K)||'null');}catch(e0){}
 function $(id){return document.getElementById(id);}
 function clsOf(e){var c=String((e&&e.className)||'');if(!c)return '';return '.'+c.trim().split(/\s+/).slice(0,2).join('.');}
 function tagOf(e){return e?(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+clsOf(e)):'none';}
 function shown(e){try{var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return false;var r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight;}catch(x){return false;}}
 function dashBox(){try{var d=$('dash');if(!d)return null;var c=getComputedStyle(d),r=d.getBoundingClientRect();return {display:c.display,vis:c.visibility,h:Math.round(r.height)};}catch(x){return null;}}
 function officeUp(){try{var b=dashBox();if(!b)return false;if(b.display==='none'||b.vis==='hidden'||b.h<=40)return false;if(!document.querySelectorAll('#dIn .task[data-n]').length)return false;return String($('dash').innerText||'').replace(/\s+/g,' ').trim().length>80;}catch(x){return false;}}
 function centre(){try{var e=document.elementFromPoint(Math.round(innerWidth/2),Math.round(innerHeight/2));if(!e)return 'none';var c=getComputedStyle(e);return tagOf(e)+'  pos '+c.position+'  z '+(c.zIndex||'auto')+'  bg '+c.backgroundColor;}catch(x){return 'err';}}
 function stack(){try{var out=[],all=document.querySelectorAll('body *');for(var i=0;i<all.length;i++){var e=all[i];var c=getComputedStyle(e);if(c.position!=='fixed'&&c.position!=='absolute')continue;if(!shown(e))continue;var z=parseInt(c.zIndex,10);if(!isFinite(z))z=0;if(z<1)continue;out.push({z:z,t:tagOf(e),p:c.position,bg:c.backgroundColor});}out.sort(function(a,b){return b.z-a.z;});var seen={},res=[];for(var j=0;j<out.length&&res.length<4;j++){if(seen[out[j].t])continue;seen[out[j].t]=1;res.push(out[j]);}return res;}catch(x){return [];}}
 var p=document.createElement('div');
 p.id='bzDiagPanel';
 p.style.cssText='position:fixed;left:6px;right:6px;top:6px;z-index:2147483647;background:rgba(4,7,13,.97);border:2px solid #5fd0c4;border-radius:12px;padding:6px 9px;font:11px/1.45 ui-monospace,Menlo,monospace;color:#e8eefc;overflow:auto;box-shadow:0 6px 24px rgba(0,0,0,.65)';
 p.innerHTML='<div id="bzDiagBig" style="font:700 16px/1.35 ui-monospace,Menlo,monospace;color:#5fd0c4;margin:0 0 5px">DIAG: waiting for Enter office</div><div id="bzDiagBody" style="white-space:pre-wrap;word-break:break-word"></div>';
 function mount(){try{if(!p.parentNode)(document.body||document.documentElement).appendChild(p);}catch(e){}}
 function render(){
  var big=$('bzDiagBig'),body=$('bzDiagBody');if(!big||!body)return;
  var s=S||{},L=[],b=dashBox();
  try{if(s.tapAt){p.style.maxHeight='47vh';p.style.padding='9px 10px';big.style.fontSize='16px';}else{p.style.maxHeight='46px';p.style.padding='5px 9px';big.style.fontSize='12.5px';}}catch(eS){}
  if(s.tapAt){
   var visS=s.visibleAt?((s.visibleAt-s.tapAt)/1000).toFixed(1):null;
   var relS=s.reloadAt?((s.reloadAt-s.tapAt)/1000).toFixed(1):null;
   if(visS){big.textContent='TAP \u2192 OFFICE VISIBLE: '+visS+' s';big.style.color='#3ddc84';}
   else if(relS){big.textContent='TAP \u2192 PAGE RELOADED: '+relS+' s';big.style.color='#ffd166';}
   else {big.textContent='TAP \u2192 OFFICE VISIBLE: not yet ('+((Date.now()-s.tapAt)/1000).toFixed(1)+' s)';big.style.color='#ff9c9c';}
   L.push('tap '+new Date(s.tapAt).toLocaleTimeString('en-GB')+'   build '+(s.build||window.__bzBuildNum||'?'));
   (s.samples||[]).forEach(function(x){L.push('at '+x.at+'s  centre: '+x.centre);});
   if(s.stack&&s.stack.length){L.push('--- top layers on screen ---');s.stack.forEach(function(x){L.push('z '+x.z+'  '+x.t+'  '+x.p+'  '+x.bg);});}
   if(b&&b.display!=='none'&&b.vis==='hidden')L.push('office in the page but HIDDEN (visibility:hidden), height '+b.h+'px');
   if(s.note)L.push(s.note);
  }else{
   big.textContent='DIAG ready \u00b7 tap Enter office';
   L.push('build '+(window.__bzBuildNum||'?')+'  '+innerWidth+'x'+innerHeight+'  office visible now: '+(officeUp()?'yes':'no')+'  tap and the timing appears here');
  }
  body.textContent=L.join('\n');
 }
 function save(){try{sessionStorage.setItem(K,JSON.stringify(S));}catch(e){}}
 function sample(){
  if(!S||!S.tapAt||S.done)return;
  var dt=(Date.now()-S.tapAt)/1000,marks=[1,3,5];
  for(var i=0;i<marks.length;i++){
   if(dt<marks[i])continue;
   var have=false,ss=S.samples||[];
   for(var j=0;j<ss.length;j++)if(ss[j].at===marks[i])have=true;
   if(have)continue;
   S.samples=ss;S.samples.push({at:marks[i],centre:centre()});S.stack=stack();save();render();
  }
  if(!S.visibleAt&&officeUp()){S.visibleAt=Date.now();S.done=1;save();render();}
  if(dt>25&&!S.visibleAt){S.done=1;S.note='no visible office within 25 s';save();render();}
 }
 if(S&&S.tapAt&&!S.reloadAt&&performance.timeOrigin>S.tapAt){S.reloadAt=Math.round(performance.timeOrigin);save();}
 if(!S)S={build:(window.__bzBuildNum||''),samples:[],stack:[]};
 mount();render();
 setInterval(function(){mount();render();},400);
 setInterval(sample,100);
 document.addEventListener('click',function(ev){
  try{
   var t=ev.target,b=t&&t.closest?t.closest('button,a,div'):null;
   if(!b)return;
   var txt=String(b.innerText||'').replace(/\s+/g,' ').trim();
   var isEnter=(b.id==='xGb')||(/^Enter office/i.test(txt)&&!!(b.closest&&b.closest('#fxNext,#bzFxFoot,#xGate,#bz5')));
   if(!isEnter)return;
   S={tapAt:Date.now(),build:(window.__bzBuildNum||''),samples:[],stack:[],note:''};
   save();render();
  }catch(e){}
 },true);
}catch(e){}
})();
