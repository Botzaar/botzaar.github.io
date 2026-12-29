#!/usr/bin/env python3
# 2209: in the Arabic sheet, the step-3 message box keeps its 252px cap so Copy and Next stay on screen.
# One rule inserted after the #bzFxPn #p3m rule. index.html and bz-five.js untouched.
import hashlib, sys

ANCHOR = '#bzFxPn #p3m{height:auto!important}'
ADD = 'html[data-bzhqrtl] #bz5 .msg{height:auto!important;max-height:252px!important;overflow-y:auto!important;overflow-x:hidden!important}'

js = 'staging/bz-steps-v2.js'
s = open(js, encoding='utf-8').read()
n = s.count(ANCHOR)
if n != 1:
    sys.exit('anchor occurs %d times, expected 1' % n)
if 'html[data-bzhqrtl] #bz5 .msg{height:auto' in s:
    sys.exit('the rule is already present')
open(js, 'w', encoding='utf-8', newline='').write(s.replace(ANCHOR, ANCHOR + ADD))
open('staging/build.json', 'w', encoding='utf-8', newline='').write('{"build":"2209"}')
for p in (js, 'staging/index.html', 'staging/bz-five.js', 'staging/build.json'):
    b = open(p, 'rb').read()
    print(p, len(b), hashlib.md5(b).hexdigest())
