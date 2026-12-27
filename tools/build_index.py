#!/usr/bin/env python3
"""Regenerates the <script> block of www/index.html from tools/script-order.json and refuses to forget a file."""
import os, re, sys, json
ROOT = os.path.join(os.path.dirname(__file__), '..', 'www')
ORDER = json.load(open(os.path.join(os.path.dirname(__file__), 'script-order.json')))
present = set()
for d in ('core', 'game'):
    for f in os.listdir(os.path.join(ROOT, 'js', d)):
        if f.endswith('.js'): present.add(d + '/' + f[:-3])
missing = sorted(present - set(ORDER)); ghost = [o for o in ORDER if o not in present]
if missing or ghost: print('NOT IN ORDER:', missing, 'MISSING FILES:', ghost); sys.exit(1)
p = os.path.join(ROOT, 'index.html'); s = open(p, encoding='utf-8').read()
tags = '\n'.join('<script src="js/%s.js"></script>' % o for o in ORDER)
s2 = re.sub(r'(<script src="js/core/errors\.js"></script>)(.*?)(</body>)', lambda m: tags + '\n' + m.group(3), s, flags=re.S)
open(p, 'w', encoding='utf-8').write(s2); print('index.html scripts:', len(ORDER))
