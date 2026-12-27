#!/usr/bin/env python3
"""End-to-end flows through the real UI in headless Chromium (short timeouts, one fresh profile per flow)."""
import sys, time
from playwright.sync_api import sync_playwright
URL = "file:///home/claude/proj/www/index.html"; t0 = time.time(); fails = []; errs = []
def log(*a): print(round(time.time() - t0, 1), *a, flush=True)
def ok(c, m):
    if not c: fails.append(m); log('  FAIL', m)
    else: log('  ok  ', m)
def page(b, setup=None, vp=(360, 640)):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=1); pg = ctx.new_page(); pg.set_default_timeout(5000)
    pg.on("pageerror", lambda e: errs.append("PAGEERR " + str(e))); pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" else None)
    pg.goto(URL); pg.wait_for_timeout(300)
    if setup: pg.evaluate(setup); pg.reload(); pg.wait_for_timeout(300)
    return pg
def settle(pg, n=10):
    for _ in range(n):
        did = False
        if pg.query_selector('[data-act="hint.ok"]'): pg.click('[data-act="hint.ok"]'); pg.wait_for_timeout(250); did = True
        if pg.query_selector('#dice-ov'):
            pg.wait_for_timeout(1100)
            b = pg.query_selector('#dice-b [data-act="story.fate"]') or pg.query_selector('#dice-b button')
            if b: b.click(); pg.wait_for_timeout(300)
            did = True
        if pg.query_selector('.modal'):
            pg.locator('[data-act="modal.b"]').last.click(); pg.wait_for_timeout(300); did = True
        if pg.query_selector('.actcard'): pg.wait_for_timeout(2300); did = True
        if not did: break
def skip(pg): pg.evaluate("(function(){var n=document.getElementById('narr');if(n)n.click()})()"); pg.wait_for_timeout(450)
def pick_first(pg):
    skip(pg); settle(pg)
    cs = pg.evaluate("Array.from(document.querySelectorAll('#choices .choice:not(.locked)')).map(function(c){return c.getAttribute('data-arg')})")
    if not cs: return False
    pg.click('#choices .choice[data-arg="%s"]' % cs[0]); pg.wait_for_timeout(450); settle(pg); return True
SEEN = "(function(){var S=AK.S;S.seen.intro=1;S.seen.ver=AK.cfg.VERSION;AK.store.flush()})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"])
    log('FLOW A: first run, intro, play, reload, continue')
    pg = page(b); pg.click('[data-act="boot.go"]'); pg.wait_for_timeout(500)
    ok(pg.evaluate("AK.ui.current()") == 'intro', 'fresh install starts with the intro')
    pg.click('[data-act="intro.skip"]'); pg.wait_for_timeout(1500); ok(pg.evaluate("AK.ui.current()") == 'story' and pg.evaluate("!!AK.S.run"), 'intro leads to the first journey')
    for _ in range(9): pick_first(pg)
    sc = pg.evaluate("AK.S.run.sc"); ok(pg.evaluate("AK.S.run.turn") >= 5, 'journey advanced to ' + sc)
    pg.evaluate("AK.store.flush()"); pg.reload(); pg.wait_for_timeout(500); pg.click('[data-act="boot.go"]'); pg.wait_for_timeout(900)
    ok(pg.evaluate("AK.ui.current()") == 'home', 'returning player lands on home'); ok(pg.query_selector('[data-act="home.continue"]') is not None, 'Continue is offered')
    pg.click('[data-act="home.continue"]'); pg.wait_for_timeout(900); ok(pg.evaluate("AK.ui.current()") == 'story' and pg.evaluate("AK.S.run.sc") == sc, 'resume returns to the same scene')
    pg.context.close()
    log('FLOW B: an ending, rewards, back home')
    pg = page(b, SEEN); pg.click('[data-act="boot.go"]'); pg.wait_for_timeout(600)
    pg.evaluate("AK.game.startRun({})"); pg.wait_for_timeout(800)
    pg.evaluate("(function(){var r=AK.game.get();AK.engine.apply(r,'p+nasim p+simin f+truth');AK.engine.enter(r,'a5_choice');AK.ui.go('story',{},{replace:true,noAnim:true})})()"); pg.wait_for_timeout(700)
    for _ in range(4):
        skip(pg); settle(pg)
        if pg.query_selector('[data-act="story.finish"]'): break
        pick_first(pg)
    ok(pg.query_selector('[data-act="story.finish"]') is not None, 'ending scene offers the finish button'); pg.click('[data-act="story.finish"]'); pg.wait_for_timeout(1000)
    ok(pg.evaluate("AK.ui.current()") == 'ending', 'ending screen shown'); ok(pg.evaluate("Object.keys(AK.S.stats.endings).length") == 1, 'ending recorded'); ok(pg.evaluate("AK.S.prog.coins") > 0, 'coins granted')
    ok(pg.evaluate("AK.S.run") is None, 'journey slot cleared'); pg.click('[data-act="end.home"]'); pg.wait_for_timeout(700); ok(pg.evaluate("AK.ui.current()") == 'home', 'back at home')
    pg.context.close()
    log('FLOW C: daily dispatch from start to finish')
    pg = page(b, SEEN); pg.click('[data-act="boot.go"]'); pg.wait_for_timeout(600); pg.click('[data-act="home.dispatch"]'); pg.wait_for_timeout(900)
    ok(pg.evaluate("AK.ui.current()") == 'story' and pg.evaluate("AK.game.slot") == 'dispatch', 'dispatch opens in the story screen')
    for _ in range(40):
        skip(pg); settle(pg)
        if pg.query_selector('[data-act="story.finish"]'): break
        pick_first(pg)
    ok(pg.query_selector('[data-act="story.finish"]') is not None, 'dispatch reaches its end'); pg.click('[data-act="story.finish"]'); pg.wait_for_timeout(900)
    ok(pg.evaluate("AK.ui.current()") == 'ending' and pg.evaluate("AK.S.disp.done"), 'dispatch result screen + marked done today'); pg.click('[data-act="end.home"]'); pg.wait_for_timeout(600)
    pg.click('[data-act="home.dispatch"]'); pg.wait_for_timeout(500); ok(pg.query_selector('.modal') is not None, 'second tap shows the result, not a replay')
    pg.context.close()
    log('FLOW D: endless road extends and can be abandoned')
    pg = page(b, SEEN); pg.click('[data-act="boot.go"]'); pg.wait_for_timeout(600); pg.click('[data-act="home.endless"]'); pg.wait_for_timeout(900)
    for _ in range(16):
        if not pick_first(pg): break
    n = pg.evaluate("AK.game.get() ? AK.game.get().gen.n : 0"); ok(n >= 10, 'endless generated more steps: ' + str(n))
    pg.click('[data-act="story.pause"]'); pg.wait_for_timeout(500); pg.locator('[data-act="story.abandon"]').click(); pg.wait_for_timeout(400); pg.locator('[data-act="modal.b"]').last.click(); pg.wait_for_timeout(700)
    ok(pg.evaluate("AK.ui.current()") == 'home' and not pg.evaluate("!!AK.S.endl"), 'abandon returns home'); pg.context.close()
    log('FLOW E: calendar, hearth, quests, shop, language, export/import')
    pg = page(b, SEEN); pg.click('[data-act="boot.go"]'); pg.wait_for_timeout(700)
    pg.evaluate("AK.S.hearth.last = Date.now() - 6*3600e3"); pg.evaluate("AK.ui.refresh()"); pg.wait_for_timeout(400)
    pg.click('[data-act="home.claim"]'); pg.wait_for_timeout(500); settle(pg); ok(pg.evaluate("AK.S.prog.coins") >= 25 and pg.evaluate("AK.S.cal.streak") == 1, 'daily reward claimed')
    c0 = pg.evaluate("AK.S.prog.coins"); pg.click('[data-act="home.hearth"]'); pg.wait_for_timeout(400); ok(pg.evaluate("AK.S.prog.coins") - c0 >= 25, 'hearth collected')
    pg.evaluate("AK.ui.go('quests',{},{reset:true})"); pg.wait_for_timeout(500); pg.evaluate("(function(){var q=AK.S.quests.daily[0];AK.quests.note(q.k,999);AK.ui.refresh()})()"); pg.wait_for_timeout(400)
    pg.click('[data-act="quests.claim"]'); pg.wait_for_timeout(400); ok(pg.evaluate("AK.S.quests.daily[0].claimed"), 'quest claimed')
    pg.evaluate("AK.S.prog.coins=500;AK.ui.go('market',{},{reset:true})"); pg.wait_for_timeout(500); pg.click('[data-act="market.tab"][data-arg="flames"]'); pg.wait_for_timeout(400)
    pg.locator('[data-act="market.buy"][data-arg="flame:spirit"]').click(); pg.wait_for_timeout(500); ok(pg.evaluate("AK.S.own.flames.spirit") == 1 and pg.evaluate("AK.S.settings.flame") == 'spirit', 'bought and equipped a flame')
    pg.evaluate("AK.ui.go('settings',{},{reset:true})"); pg.wait_for_timeout(500); pg.click('[data-act="set.pick"][data-arg="lang:1"]'); pg.wait_for_timeout(500)
    ok(pg.evaluate("document.documentElement.dir") == 'ltr' and pg.evaluate("AK.S.settings.lang") == 'en', 'switching to English flips direction'); pg.click('[data-act="set.pick"][data-arg="lang:0"]'); pg.wait_for_timeout(400)
    pg.click('[data-act="set.export"]'); pg.wait_for_timeout(500); code = pg.evaluate("document.getElementById('exp-code').value"); ok(code.startswith('AKH1.'), 'export code produced'); pg.locator('[data-act="modal.b"]').first.click(); pg.wait_for_timeout(300)
    pg.evaluate("AK.S.prog.coins=7"); pg.click('[data-act="set.import"]'); pg.wait_for_timeout(500); pg.fill('#imp-code', code); pg.locator('[data-act="modal.b"]').last.click(); pg.wait_for_timeout(800)
    ok(pg.evaluate("AK.S.prog.coins") > 7, 'import restores the saved state'); pg.context.close()
    log('FLOW F: corrupted save recovers'); pg = page(b, SEEN)
    pg.evaluate("localStorage.setItem('akhgar.save.v1','{broken')"); pg.reload(); pg.wait_for_timeout(500); ok(pg.evaluate("AK.ui.current()") == 'boot', 'a corrupt save does not crash the boot'); pg.context.close()
    b.close()
print('JS errors:', errs[:5]); print('E2E FAILED: ' + '; '.join(fails) if fails or errs else 'E2E OK'); sys.exit(1 if fails or errs else 0)
