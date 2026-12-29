#!/usr/bin/env python3
# 2208: the step-4 "No key yet." box reads Arabic. Three entries added to the layer's shared table
# (bz-steps-v2.js) and the frozen English literal in the page-4 markup replaced by a lookup (bz-five.js).
# index.html hooks 2207 -> 2208 and 2202 -> 2208 so the two changed files actually load.
import hashlib, sys

OLD_WORDS = 'D["Headquarter (HQ)"]="المقر الرئيسي",D.Headquarter="المقر",D["Waiting for Instinct"]="بانتظار المساعد"'
NEW_WORDS = 'D["Headquarter (HQ)"]="المقر الرئيسي",D.Headquarter="المقر",D["Waiting for Instinct"]="بانتظار المساعد",D["No key yet."]="لا يوجد مفتاح بعد.",D["No key yet"]="لا يوجد مفتاح بعد",D["Opening your office…"]="جارٍ فتح مكتبك…"'
ESC_ANCHOR = '  function esc(t) {\n    return String(t).replace(/[&<>"]/g, function (c) {\n      return ({ \'&\': \'&amp;\', \'<\': \'&lt;\', \'>\': \'&gt;\', \'"\': \'&quot;\' })[c];\n    });\n  }\n'
NOKEY = "  function bzNoKey() {\n    try {\n      var ar = (window.__bz2135lang ? window.__bz2135lang() : localStorage.getItem('bz2lang')) === 'ar';\n      var D = window.__bzI18N && window.__bzI18N.D && window.__bzI18N.D.ar;\n      var v = ar && D && (D['No key yet.'] || D['No key yet']);\n      return v || 'No key yet.';\n    } catch (e) { return 'No key yet.'; }\n  }\n"
OLD_MARK = "(have ? esc(KEY) : 'No key yet.')"
NEW_MARK = '(have ? esc(KEY) : bzNoKey())'


def md5(p):
    return hashlib.md5(open(p, 'rb').read()).hexdigest()


def one(text, needle, label):
    n = text.count(needle)
    if n != 1:
        sys.exit('%s occurs %d times, expected 1' % (label, n))
    return text


steps = open('staging/bz-steps-v2.js', encoding='utf-8').read()
steps = one(steps, OLD_WORDS, 'the words() line').replace(OLD_WORDS, NEW_WORDS)
open('staging/bz-steps-v2.js', 'w', encoding='utf-8', newline='').write(steps)

five = open('staging/bz-five.js', encoding='utf-8').read()
five = one(five, ESC_ANCHOR, 'the esc() helper').replace(ESC_ANCHOR, ESC_ANCHOR + '\n' + NOKEY)
five = one(five, OLD_MARK, 'the page-4 key literal').replace(OLD_MARK, NEW_MARK)
open('staging/bz-five.js', 'w', encoding='utf-8', newline='').write(five)

html = open('staging/index.html', encoding='utf-8').read()
html = one(html, 'bz-steps-v2.js?v=2207', 'bz-steps-v2 hook 2207').replace('bz-steps-v2.js?v=2207', 'bz-steps-v2.js?v=2208')
html = one(html, 'bz-five.js?v=2202', 'bz-five hook 2202').replace('bz-five.js?v=2202', 'bz-five.js?v=2208')
open('staging/index.html', 'w', encoding='utf-8', newline='').write(html)

open('staging/build.json', 'w', encoding='utf-8', newline='').write('{"build":"2208"}')
for p in ('staging/bz-steps-v2.js', 'staging/bz-five.js', 'staging/index.html', 'staging/build.json'):
    print(p, len(open(p, 'rb').read()), md5(p))
