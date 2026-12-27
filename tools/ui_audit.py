#!/usr/bin/env python3
"""Layout audit in headless Chromium: horizontal overflow, touch targets < 44px, elements off-screen, console errors. Usage: ui_audit.py W H [shots_prefix]"""
import sys, time
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); prefix = sys.argv[3] if len(sys.argv) > 3 else None
MEASURE = """(function(){
 var vw=window.innerWidth,out={ox:document.documentElement.scrollWidth>vw+1,small:[],off:[]};
 function inScroller(el){for(var p=el.parentElement;p;p=p.parentElement){var cs=getComputedStyle(p);if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&p.scrollWidth>p.clientWidth)return true;}return false}
 document.querySelectorAll('#screen [data-act],#nav [data-act],#layer-modal [data-act],#layer-sheet [data-act],#layer-hint [data-act]').forEach(function(el){
   var r=el.getBoundingClientRect();if(!r.width||!r.height)return;
   if(r.width<43||r.height<43)out.small.push((el.getAttribute('data-act')+':'+el.getAttribute('data-arg'))+' '+Math.round(r.width)+'x'+Math.round(r.height));
 });
 document.querySelectorAll('#screen *,#layer-modal *,#layer-sheet *').forEach(function(el){var r=el.getBoundingClientRect();if(!r.width||!r.height)return;if((r.right>vw+1||r.left<-1)&&!inScroller(el)&&getComputedStyle(el).position!=='fixed')out.off.push((el.className||el.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});
 out.off=out.off.slice(0,6);out.small=Array.from(new Set(out.small)).slice(0,8);return out})()"""
t0 = time.time(); errs = []; report = {}
def log(*a): print(round(time.time() - t0, 1), *a, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=2); pg.set_default_timeout(4000)
    pg.on("pageerror", lambda e: errs.append("PAGEERR " + str(e))); pg.on("console", lambda m: errs.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
    pg.goto("file:///home/claude/proj/www/index.html"); pg.wait_for_timeout(300)
    pg.evaluate("""(function(){var S=AK.S;S.seen.intro=1;S.seen.ver=AK.cfg.VERSION;S.prog.coins=520;S.prog.gems=24;S.prog.level=7;S.prog.xp=120;S.prog.tp=3;S.profile.name='نویسنده';
      ['a1_lamp','a1_simin','a1_child','a2_wreck','a2_herald','a3_statues','a4_deck','x_dog'].forEach(function(c){S.cards[c]=1});['ember_rules','whisperers','herald','wick'].forEach(function(c){S.codex[c]=1});
      S.stats.scenes=320;S.stats.passes=64;S.stats.runs=4;S.stats.endings={dawn:1,ash2:2,lone:1};S.stats.bestScore=640;S.stats.dispatches=3;S.stats.maxStreak=4;S.own.boosts.oil=2;S.own.boosts.luck=1;AK.store.flush();})()""")
    if len(sys.argv) > 4:
        pg.evaluate("(function(q){q.split(';').forEach(function(kv){var p=kv.split('=');var v=p[1];AK.S.settings[p[0]]=isNaN(+v)?v:+v});AK.store.flush()})('%s')" % sys.argv[4])
    pg.reload(); pg.wait_for_timeout(300); pg.click('[data-act="boot.go"]'); pg.wait_for_timeout(700)
    def check(name, shot=True):
        pg.wait_for_timeout(350); r = pg.evaluate(MEASURE); report[name] = r
        flag = '' if (not r['ox'] and not r['off'] and not r['small']) else ' <<<'
        log('%-22s ox=%s small=%s off=%s%s' % (name, r['ox'], r['small'][:4], r['off'][:3], flag))
        if prefix and shot: pg.screenshot(path='%s_%s.png' % (prefix, name))
    def go(n): pg.evaluate("AK.ui.go('%s',{},{reset:true})" % n)
    check('home')
    for n in ['setup', 'hall', 'market', 'quests', 'me', 'talents', 'settings']:
        go(n); check(n)
    go('hall')
    for tb in ['endings', 'bearers', 'codex', 'badges']:
        pg.click('[data-act="hall.tab"][data-arg="%s"]' % tb); check('hall_' + tb)
    pg.click('[data-act="hall.tab"][data-arg="cards"]'); pg.click('[data-act="hall.card"][data-arg="a1_lamp"]'); check('modal_card'); pg.click('[data-act="modal.b"]')
    go('market')
    for tb in ['travelers', 'flames', 'themes', 'boosts']:
        pg.click('[data-act="market.tab"][data-arg="%s"]' % tb); check('market_' + tb)
    pg.evaluate("AK.game.startRun({})"); pg.wait_for_timeout(900); pg.evaluate("document.getElementById('narr').click()"); pg.wait_for_timeout(600)
    while pg.query_selector('[data-act="hint.ok"]'): pg.click('[data-act="hint.ok"]'); pg.wait_for_timeout(300)
    check('story')
    pg.click('[data-act="story.pause"]'); check('story_pause'); pg.click('[data-act="story.settings"]'); check('story_settings'); pg.locator('[data-act="sheet.close"]').last.click(); pg.locator('[data-act="sheet.close"]').last.click()
    pg.click('[data-act="story.bag"]'); check('story_bag'); pg.locator('[data-act="sheet.close"]').last.click()
    pg.click('[data-act="story.party"]'); check('story_party'); pg.locator('[data-act="sheet.close"]').last.click()
    pg.evaluate("(function(){var r=AK.game.get();AK.engine.apply(r,'p+simin p+bahram p+nasim p+zoghal i+oil i+rope i+letter i+bread i+portrait fl-48');AK.engine.enter(r,'a1_hound');AK.ui.go('story',{},{replace:true,noAnim:true})})()"); pg.wait_for_timeout(700)
    pg.evaluate("document.getElementById('narr').click()"); pg.wait_for_timeout(500)
    while pg.query_selector('[data-act="hint.ok"]'): pg.click('[data-act="hint.ok"]'); pg.wait_for_timeout(300)
    check('story_boss'); pg.click('#choices .choice.check'); pg.wait_for_timeout(1900); check('story_dice')
    print('ERRORS:', errs[:6]); b.close()
