#!/usr/bin/env python3
# 2207: fxs() keeps an inline font-family across its own cssText write, so the gate ticker
# and the Arabic layer stop overwriting each other on #bzFxGbtn. One line, nothing else.
import hashlib, sys

OLD = 'function fxs(node,css){if(node)try{if(node.__fxCss===css&&node.style.cssText===node.__fxNorm)return;node.style.cssText=css,node.__fxCss=css,node.__fxNorm=node.style.cssText}catch(e){}}'
NEW = 'function fxs(node,css){if(node)try{if(node.__fxCss===css&&node.style.cssText===node.__fxNorm)return;var _ff=node.style.getPropertyValue("font-family"),_fp=node.style.getPropertyPriority("font-family");node.style.cssText=css,node.__fxCss=css,_ff&&node.style.setProperty("font-family",_ff,_fp||"important"),node.__fxNorm=node.style.cssText}catch(e){}}'

def md5(p):
    return hashlib.md5(open(p, 'rb').read()).hexdigest()

js = 'staging/bz-steps-v2.js'
s = open(js, encoding='utf-8').read()
n = s.count(OLD)
if n != 1:
    sys.exit('old fxs text occurs %d times, expected 1' % n)
t = s.replace(OLD, NEW)
open(js, 'w', encoding='utf-8', newline='').write(t)

html = 'staging/index.html'
h = open(html, encoding='utf-8').read()
c = h.count('bz-steps-v2.js?v=2202')
if c != 1:
    sys.exit('bz-steps-v2.js?v=2202 occurs %d times, expected 1' % c)
h2 = h.replace('bz-steps-v2.js?v=2202', 'bz-steps-v2.js?v=2207')
if h2.count('bz-steps-v2.js?v=2207') != 1:
    sys.exit('hook bump did not land once')
open(html, 'w', encoding='utf-8', newline='').write(h2)

open('staging/build.json', 'w', encoding='utf-8', newline='').write('{"build":"2207"}')
print('bz-steps-v2.js', len(t.encode()), md5(js))
print('index.html', len(h2.encode()), md5(html))
print('build.json', len(open('staging/build.json','rb').read()), md5('staging/build.json'))
