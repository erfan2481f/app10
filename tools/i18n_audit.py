#!/usr/bin/env python3
"""i18n audit: every literal t('key') exists in fa and en; dynamic key families are complete; no empty or accidentally untranslated strings."""
import re, glob, sys
from playwright.sync_api import sync_playwright
src = ''.join(open(f, encoding='utf-8').read() for f in glob.glob('www/js/**/*.js', recursive=True))
used = set(re.findall(r"\bt\('([A-Za-z0-9_.+-]+)'", src)) | set(re.findall(r"AK\.t\('([A-Za-z0-9_.+-]+)'", src))
dyn = {
 'stat.%s': ['heart','mind','tongue','hands'], 'tag.%s': ['creature','fear','terrain','gear','nav','lore','guild','cold','sick','lock'], 'mode.%s': ['dispatch','endless'],
 'diff.%s': ['0','1','2'], 'diff.%s.d': ['0','1','2'], 'tone.%s': ['good','bitter','dark','ash'], 'cur.%s': ['c','g'], 'ev.%s': ['weekend','yalda','fire','nowruz'], 'ev.%s.d': ['weekend','yalda','fire','nowruz'],
 'tal.%s': ['flame','bond','road'], 'intro.%s': ['1','2','3'], 'new.%s': ['1','2','3','4','5'], 'set.type.%s': ['0','1','2','3'], 'part.%s': ['hope','diff','tal','cap'],
 'nav.%s': ['journey','hall','market','quests','me'], 'hall.%s': ['cards','endings','bearers','codex','badges']
}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--allow-file-access-from-files"]); pg = b.new_page(); pg.goto("file:///home/claude/proj/www/index.html"); pg.wait_for_timeout(400)
    D = pg.evaluate("AK.i18n.dict"); b.close()
fa, en = D['fa'], D['en']; problems = 0
def bad(m):
    global problems; problems += 1; print('  PROBLEM', m)
for k in sorted(set(fa) | set(en)):
    if k not in fa or not fa[k]: bad('missing/empty fa: ' + k)
    if k not in en or not en[k]: bad('missing/empty en: ' + k)
    if k in fa and k in en and fa[k] == en[k] and not re.match(r'^(lang\.|app\.name|set\.sfx|ok$|story\.step|dice\.sum)', k) and re.search(r'[A-Za-z]{4}', fa[k]) is None and re.search(r'[\u0600-\u06FF]', fa[k]):
        bad('en same as fa (untranslated?): ' + k)
for k in sorted(used):
    if '+' in k or k.endswith('.'): continue
    if k not in fa: bad('used key not defined: ' + k)
for fmt, vals in dyn.items():
    for v in vals:
        k = fmt % v
        if k not in fa or k not in en: bad('dynamic key missing: ' + k)
for k in fa:
    if k in en and sorted(re.findall(r'\{(\w+)\}', fa[k])) != sorted(re.findall(r'\{(\w+)\}', en[k])): bad('placeholder mismatch: ' + k)
print('keys', len(fa), '/', len(en), 'literal keys used', len(used)); print('I18N AUDIT FAILED' if problems else 'I18N AUDIT OK'); sys.exit(1 if problems else 0)
