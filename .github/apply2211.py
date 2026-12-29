#!/usr/bin/env python3
# Build the 2211 patch: loader + status strings into FX_DICT, FX_DICT merged into the shared table,
# and an event-driven loader-text translator that covers added, replaced and rewritten nodes.
import subprocess
import sys

SRC = sys.argv[1] if len(sys.argv) > 1 else 'https://botzaar.github.io/staging/bz-steps-v2.js'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/layer-2211.js'

BASE_MD5 = '4be898fbebac304b9312afebbfaabb0e'
BASE = 'staging/bz-steps-v2.js'
_raw = open(BASE, 'rb').read()
_md5 = __import__('hashlib').md5(_raw).hexdigest()
if _md5 != BASE_MD5:
    sys.exit('base bz-steps-v2.js is %s, expected %s' % (_md5, BASE_MD5))
layer = _raw.decode('utf-8')
print('source bytes', len(_raw), _md5)

NEW_ENTRIES = [
    ("Loading your account…", "جارٍ تحميل حسابك…"),
    ("Loading your office…", "جارٍ تحميل مكتبك…"),
    ("Loading the timeline…", "جارٍ تحميل الخط الزمني…"),
    ("Loading your alerts…", "جارٍ تحميل تنبيهاتك…"),
    ("Loading your profile…", "جارٍ تحميل ملفك الشخصي…"),
    ("Loading the map…", "جارٍ تحميل الخريطة…"),
    ("Loading the office…", "جارٍ تحميل المكتب…"),
    ("Opening your profile…", "جارٍ فتح ملفك الشخصي…"),
    ("Checking your sign-in…", "جارٍ التحقق من تسجيل دخولك…"),
    ("Reading your account…", "جارٍ قراءة حسابك…"),
    ("Signing you out…", "جارٍ تسجيل خروجك…"),
    ("Still opening your office.", "ما زلنا نفتح مكتبك."),
    ("Still waiting for your account…", "ما زلنا في انتظار حسابك…"),
    ("Copied", "تم النسخ"),
    ("New key made", "تم إنشاء مفتاح جديد"),
    ("Making your key...", "جارٍ إنشاء مفتاحك…"),
    ("Try again", "حاول مرة أخرى"),
    ("Trying again", "جارٍ المحاولة مرة أخرى"),
    ("Still needed: ", "ما زال مطلوبًا:"),
    ("Unavailable", "غير متاح"),
    ("Coming soon. Choose another tool to carry on.", "قريبًا. اختر أداة أخرى للمتابعة."),
    ("Email and password are both needed.", "البريد الإلكتروني وكلمة المرور مطلوبان."),
]

anchor_open = 'FX_DICT={"Opening your office…"'
assert layer.count(anchor_open) == 1
for k, v in NEW_ENTRIES:
    assert ('"%s":{' % k) not in layer, ('already a dictionary key', k)

insert = ''.join('"%s":{ar:"%s"},' % (k, v) for k, v in NEW_ENTRIES)
patched = layer.replace(anchor_open, 'FX_DICT={' + insert + '"Opening your office…"')

anchor_words = 'D["Opening your office…"]="جارٍ فتح مكتبك…"'
assert patched.count(anchor_words) == 1
merge = (';try{for(var _k in FX_DICT){try{var _e=FX_DICT[_k];if(!_e||!_e.ar)continue;'
         'if(void 0===D[_k])D[_k]=_e.ar;var _s=_k.replace(/[… .\\s]+$/,"");'
         'if(_s&&_s!==_k){if(void 0===D[_s])D[_s]=_e.ar.replace(/[…\\s]+$/,"");'
         'var _d=_s+"...";if(void 0===D[_d])D[_d]=_e.ar.replace(/[…\\s]+$/,"")+"..."}}catch(_x){}}}catch(_y){}')
patched = patched.replace(anchor_words, anchor_words + merge)

TAIL = (
    ';function bzLdTrNode(root){try{'
    'if(!root)return;'
    'var D2=window.__bzI18N&&window.__bzI18N.D&&window.__bzI18N.D.ar;if(!D2)return;'
    'if("1"!==document.documentElement.getAttribute("data-bzhqrtl"))return;'
    'var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,v,t,a;'
    'while(n=w.nextNode()){v=n.nodeValue;t=v.replace(/^\\s+|\\s+$/g,"");if(!t||t.length>60)continue;'
    'a=D2[t];if(a&&v.indexOf(a)<0)n.nodeValue=v.replace(t,a);}'
    '}catch(e){}}\n'
    ';function bzLdTr(){try{'
    'var rs=document.querySelectorAll("[id^=bzLd], .ms, .ldT");'
    'for(var i=0;i<rs.length;i++)bzLdTrNode(rs[i]);'
    '}catch(e){}}\n'
    ';try{if(!window.__bzLdTr){window.__bzLdTr=setInterval(bzLdTr,200);'
    'new MutationObserver(function(recs){try{for(var i=0;i<recs.length;i++){var r=recs[i];'
    'if(r.type==="characterData"){bzLdTrNode(r.target&&r.target.parentNode);continue}'
    'for(var j=0;j<r.addedNodes.length;j++){var nd=r.addedNodes[j];'
    'if(nd&&1===nd.nodeType)bzLdTrNode(nd);else if(nd&&3===nd.nodeType)bzLdTrNode(nd.parentNode)}}}catch(e){}})'
    '.observe(document.documentElement,{childList:true,subtree:true,characterData:true})}}catch(e){}\n'
)
patched = patched + TAIL

OUT = BASE
open(OUT, 'w', encoding='utf-8', newline='').write(patched)
r = subprocess.run(['node', '--check', OUT], capture_output=True, text=True)
if r.returncode != 0:
    sys.exit('node --check failed: ' + (r.stderr or '')[:400])
_out = open(OUT, 'rb').read()
print('patched bytes', len(_out), __import__('hashlib').md5(_out).hexdigest(), 'delta', len(_out) - len(_raw))
