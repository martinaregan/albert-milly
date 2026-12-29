"""Smoke tests for the Albert & Milly app.

Run from the repo root:
    node tools/build.js --dev        # makes dev.html (and index.html)
    pip install playwright && playwright install chromium
    python tests/smoke.py

Uses made-up sample data (tests/sample-data.json), never the real data,
and blocks api.github.com so nothing is ever synced.
"""
import asyncio, json, os, sys, tempfile, datetime
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.load(open(os.path.join(ROOT, "tests", "sample-data.json")))
TABS = ["today", "weight", "health", "calendar", "fights", "stock", "money", "info", "settings"]
fails = []

def check(ok, msg):
    print(("  ok   " if ok else "  FAIL ") + msg)
    if not ok:
        fails.append(msg)

def test_page():
    # dev.html with a test hook exposing the app's internals
    s = open(os.path.join(ROOT, "dev.html")).read()
    i = s.rindex("})();")
    s = s[:i] + "window.T={get S(){return S},ui:ui,render:render};\n" + s[i:]
    path = os.path.join(ROOT, "_test.html")
    open(path, "w").write(s)
    return path

async def open_app(browser, url, **ctx):
    ctx = await browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, timezone_id="Europe/Amsterdam", **ctx)
    page = await ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    await page.clock.install(time=datetime.datetime(2026, 11, 16, 9, 30))
    await page.route("**/api.github.com/**", lambda r: r.abort())
    await page.goto(url)
    await page.evaluate("""d=>{localStorage.setItem('am-tracker-cache',JSON.stringify({S:d,BASE:d,SHA:'x',dirty:false}));
        localStorage.setItem('am-tracker-gh',JSON.stringify({owner:'x',repo:'y',token:'t',who:'Tester'}));localStorage.setItem('am-tracker-seenv','9999')}""", DATA)
    await page.reload()
    await page.clock.run_for(800)
    return page, errors

async def main():
    url = "file://" + test_page()
    async with async_playwright() as p:
        browser = await p.chromium.launch(**({"executable_path": os.environ["CHROME"], "args": ["--no-sandbox"]} if os.environ.get("CHROME") else {}))
        for scheme in ["light", "dark"]:
            print(f"{scheme} mode")
            page, errors = await open_app(browser, url, color_scheme=scheme)
            for tab in TABS:
                same = await page.evaluate("""tab=>{T.ui.tab=tab;T.ui.modal=null;T.render();T.render();
                    var n=h=>h.replace(/ src="[^"]*"/g,'');var a=n(document.getElementById('root').innerHTML);
                    T.ui.lastTab=null;T.render();return a===n(document.getElementById('root').innerHTML)}""", tab)
                check(same, f"{tab}: renders, and a partial update matches a full rebuild")
            check(not errors, f"no page errors ({errors[:1]})")
            await page.context.close()

        print("actions")
        page, errors = await open_app(browser, url)
        await page.evaluate("T.ui.tab='today';T.render()")
        btn = await page.query_selector("[data-a=usual][data-v='both|dry']")
        check(btn is not None, "headline offers 'Log both' for breakfast")
        if btn:
            await btn.click(); await page.clock.run_for(300)
            n = await page.evaluate("Object.keys(T.S.cats.albert.days['2026-11-16'].f).length")
            check(n == 1, "one tap logs breakfast")
            await page.click("#toast button"); await page.clock.run_for(300)
            n = await page.evaluate("var d=T.S.cats.albert.days['2026-11-16'];d?Object.keys(d.f).length:0")
            check(n == 0, "undo removes it again")
        alt = await page.query_selector("[data-a=bopen][data-v=dry]")
        check(alt is not None, "headline offers 'Change' next to 'Log both'")
        if alt:
            await alt.click(); await page.clock.run_for(300)
            usual = await page.evaluate("T.S.cats.albert.dryAllowance")
            check(await page.input_value("#ba-albert") == str(usual), "amounts sheet starts from the usual")
            await page.click("[data-a=bstep][data-v='albert|-1']"); await page.clock.run_for(200)
            await page.click("[data-a=bstep][data-v='albert|-1']"); await page.clock.run_for(200)
            check(await page.input_value("#ba-albert") == str(usual - 10), "minus takes 5 g off each tap")
            await page.fill("#ba-milly", "33"); await page.clock.run_for(100)
            await page.click("[data-a=blog]"); await page.clock.run_for(300)
            got = await page.evaluate("""['albert','milly'].map(k=>{var c=T.S.cats[k],d=c.days['2026-11-16'],
                f=c.foods.filter(x=>x.main&&x.kind==='dry')[0];return [d.f[f.id],d.meals.length,d.meals[0].a]})""")
            check(got == [[usual - 10, 1, usual - 10], [33, 1, 33]], f"changed amounts are logged for both, once each ({got})")
            check(await page.query_selector("[data-a=bopen][data-v=dry]") is None, "breakfast is done afterwards")
            await page.click("#toast button"); await page.clock.run_for(300)
            n = await page.evaluate("""['albert','milly'].filter(k=>{var d=T.S.cats[k].days['2026-11-16'];
                return d&&(Object.keys(d.f).length||(d.meals||[]).length)}).length""")
            check(n == 0, "undo removes both again")
        await page.click("[data-a=usual][data-v='both|dry']"); await page.clock.run_for(300)
        by = await page.evaluate("(document.querySelector('.hlby')||{}).textContent||''")
        check("Tester" in by, f"headline shows who fed them ({by!r})")
        await page.click("#toast button"); await page.clock.run_for(300)
        await page.evaluate("""T.S.msgs=[{id:'n1',from:'Tester',to:['Tester'],text:'Test note',at:0,created:Date.now(),done:false}];
            T.ui.tab='today';T.render()""")
        await page.clock.run_for(200)
        check(await page.query_selector(".swr[data-del=noteDel]") is not None, "notes can be swiped")
        await page.evaluate("""()=>{var r=document.querySelector('.swr[data-del=noteDel]'),b=r.getBoundingClientRect(),x=b.left+b.width*.7,y=b.top+b.height/2;
          function ev(t,x2){var tt=new Touch({identifier:1,target:r,clientX:x2,clientY:y});r.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[tt],changedTouches:[tt],bubbles:true,cancelable:true}))}
          ev('touchstart',x);for(var i=1;i<=10;i++)ev('touchmove',x-i*15);ev('touchend',x-150)}""")
        await page.clock.run_for(500)
        check(await page.evaluate("T.S.msgs.length") == 0, "swipe left deletes a note")
        await page.click("#toast button"); await page.clock.run_for(300)
        check(await page.evaluate("T.S.msgs.length") == 1, "undo brings the note back")
        await page.evaluate("T.S.msgs=[];T.render()")
        await page.click(".fab"); await page.clock.run_for(200)
        check(await page.query_selector(".qsheet") is not None, "quick log opens")
        await page.click(".qsheet [data-a=close]"); await page.clock.run_for(200)
        await page.click("[data-a=srch]"); await page.clock.run_for(200)
        await page.type("#qsrch", "cough"); await page.clock.run_for(200)
        check(await page.evaluate("document.querySelectorAll('.sres').length") >= 2, "search finds the cough entries")
        await page.evaluate("T.ui.modal=null;T.ui.tab='health';T.render()"); await page.clock.run_for(200)
        await page.click("[data-a=vrep]"); await page.clock.run_for(200)
        txt = await page.evaluate("document.querySelector('.vrep').innerText")
        check("Ask about the cough" in txt and "breathing" in txt.lower(), "vet summary includes questions and breathing")
        await page.evaluate("T.ui.modal=null;T.ui.tab='today';T.ui.day='2026-11-15';T.ui.open={tmeals:true};T.render()")
        before = await page.evaluate("T.S.cats.albert.days['2026-11-15'].meals.length")
        await page.evaluate("""()=>{var r=document.querySelector('.swr[data-del=mdel]'),b=r.getBoundingClientRect(),x=b.left+b.width*.7,y=b.top+b.height/2;
          function ev(t,x2){var tt=new Touch({identifier:1,target:r,clientX:x2,clientY:y});r.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:[tt],changedTouches:[tt],bubbles:true,cancelable:true}))}
          ev('touchstart',x);for(var i=1;i<=10;i++)ev('touchmove',x-i*15);ev('touchend',x-150)}""")
        await page.clock.run_for(500)
        after = await page.evaluate("T.S.cats.albert.days['2026-11-15'].meals.length")
        check(after == before - 1, "swipe left deletes a meal")
        await page.evaluate("T.ui.modal=null;T.ui.tab='fights';T.render()"); await page.clock.run_for(200)
        await page.click("[data-a=fnew]"); await page.clock.run_for(300)
        for _ in range(4):  # the wizard asks other things first: step on until "How bad was it?"
            if await page.query_selector("[data-a=fc][data-k=sev]"): break
            await page.evaluate("T.ui.f.step++;T.render()"); await page.clock.run_for(200)
        rb = await page.query_selector("[data-a=fc][data-k=sev][data-v='Run & bite']")
        check(rb is not None, "fight form offers Run & bite")
        await page.evaluate("T.ui.modal=null;T.render()")
        check(not errors, f"no page errors during actions ({errors[:1]})")
        await page.context.close()

        print("shortcut links")
        for key, sel, what in [("fight", ".modal", "the fight form"), ("poo&cat=milly", ".modal", "the poo form"), ("quick", ".qsheet", "the quick log")]:
            page, errors = await open_app(browser, url)
            await page.goto(url + "?log=" + key); await page.clock.run_for(1500)
            check(await page.query_selector(sel) is not None, f"?log={key} opens {what}")
            check("log=" not in await page.evaluate("location.search"), f"?log={key} is cleared from the address")
            if "cat=" in key:
                check(await page.evaluate("T.ui.cat") == "milly", "&cat=milly picks Milly")
            check(not errors, f"no page errors for ?log={key} ({errors[:1]})")
            await page.context.close()
        page, errors = await open_app(browser, url)
        await page.goto(url + "?log=dinner"); await page.clock.run_for(1500)
        n = await page.evaluate("var d=T.S.cats.albert.days['2026-11-16'];d&&d.f?Object.keys(d.f).length:0")
        check(n == 1, "?log=dinner logs dinner in one go")
        await page.evaluate("T.ui.modal=null;T.ui.tab='settings';T.ui.sset='phone';T.render()"); await page.clock.run_for(200)
        check(await page.evaluate("document.querySelectorAll('[data-a=dlcopy]').length") >= 8, "Settings lists the shortcut links")
        check(not errors, f"no page errors for ?log=dinner ({errors[:1]})")
        await page.context.close()

        print("built app (index.html)")
        page, errors = await open_app(browser, "file://" + os.path.join(ROOT, "index.html"))
        for tab in ["weight", "health", "calendar", "stock", "money", "info", "today"]:
            await page.evaluate(f"document.querySelector('nav [data-v={tab}]').click()"); await page.clock.run_for(250)
        check(not errors, f"minified build runs every tab without errors ({errors[:1]})")
        check(await page.evaluate("!document.querySelector('nav [data-v=fights]')"), "Friendship is not in the bottom bar")
        await page.evaluate("document.querySelector('nav [data-v=health]').click()"); await page.clock.run_for(250)
        check(await page.evaluate("!!document.querySelector('.fmini [data-a=fnew]')"), "Health has the Friendship card with Log a fight")
        check(await page.evaluate("!!document.querySelector('[data-a=trnew][data-v=Nails]')"), "Health has a Nails tile")
        await page.evaluate("document.querySelector('nav [data-v=money]').click()"); await page.clock.run_for(250)
        check(await page.evaluate("!!document.querySelector('.rcpt') && !document.querySelector('[data-a=fwho]')"), "Costs shows one receipt, no per-cat switch")
        await page.context.close()

        print("food list, issues, costs after insurance")
        page, errors = await open_app(browser, url)
        await page.evaluate("T.ui.tab='stock';T.render()"); await page.clock.run_for(200)
        check(await page.evaluate("document.querySelectorAll('details.catcard').length===2 && !document.querySelector('details.catcard[open]')"), "each cat's food starts closed")
        await page.evaluate("T.ui.open={'fl-albert':true,'fl-milly':true};T.render()"); await page.clock.run_for(200)
        check(await page.evaluate("!document.querySelector('[data-a=restock]') && !document.querySelector('.dpill.bad')"), "Food list has no restock buttons")
        await page.evaluate("""()=>{var a=T.S.cats.albert,f=a.foods.filter(x=>x.kind==='wet')[0],g=a.foods.filter(x=>x.kind==='dry')[0];a.wetAllowance=1;a.dryAllowance=13;T.S.stock={};
            T.S.stock[f.id]={qty:33,on:'2026-11-16'};T.S.stock[g.id]={qty:1300,on:'2026-09-01'};T.S.bought=[{id:'w1',t:'24 cans',d:'2026-11-15',st:'Ordered',food:f.id,qty:24}];T.render()}""")
        home = await page.evaluate("(document.querySelector('[data-home=albert]')||{}).textContent||''")
        check("33 " in home and "12 Jan" in home and "1.3 kg" not in home, f"At home shows what's left and until when, without old counts ({home})")
        await page.evaluate("()=>{T.S.stock={};T.S.bought=[];T.render()}")
        await page.fill("#fl-albert-vetFood", "Hill's z/d wet"); await page.fill("#fl-albert-link", "www.zooplus.nl/shop/zd")
        await page.press("#fl-albert-link", "Enter"); await page.clock.run_for(200)
        vf = await page.evaluate("T.S.cats.albert.vetFood")
        check(len(vf) == 1 and vf[0]["link"] == "https://www.zooplus.nl/shop/zd", "Enter adds a vet food with its link")
        await page.fill("#fl-milly-dislikes", "Pâté"); await page.click("[data-a=fadd][data-k=milly][data-l=dislikes]"); await page.clock.run_for(200)
        check(await page.evaluate("T.S.cats.milly.dislikes[0].t") == "Pâté", "a dislike is added")
        n0 = await page.evaluate("(T.S.shop||[]).length")
        await page.click("[data-a=fsoon][data-k=albert]"); await page.clock.run_for(200)
        check(await page.evaluate("(T.S.shop||[]).length") == n0 + 1 and await page.query_selector("[data-a=fsoon][data-k=albert]") is None, "Get soon puts it on Need to buy once")
        await page.evaluate("""()=>{T.S.bought=[1,2,3,4,5].map(i=>({id:'b'+i,t:'Order '+i,d:'2026-11-0'+i,shop:'zooplus',st:'Collected',again:i==5?'2026-12-20':''}));T.render()}""")
        rows = await page.evaluate("[...document.querySelectorAll('[data-a=boughtdel]')].map(b=>b.dataset.v)")
        check(rows == ["b5", "b4", "b3", "b2", "b1"], "Bought online lists orders newest first")
        check(await page.evaluate("!document.querySelector('details[data-open=orders]').open"), "Orders starts closed")
        await page.evaluate("T.ui.open.orders=true;T.ui.open['bought-old']=true;T.render()"); await page.clock.run_for(200)
        await page.click("[data-a=boughtdel][data-v=b5]"); await page.clock.run_for(200)
        check(await page.evaluate("T.S.bought.length") == 4, "an order can be removed")
        await page.click("[data-a=fdel][data-k=milly][data-l=dislikes]"); await page.clock.run_for(200)
        check(await page.evaluate("T.S.cats.milly.dislikes.length") == 0, "✕ removes it")
        await page.evaluate("""()=>{var m=T.S.cats.milly;m.issues=[{id:'i1',t:'Colitis',from:'2026-11-14',to:''}];
            m.health.push({id:'h9',t:'Other',d:'2026-11-15',m:'08:04',n:'No pee overnight. Logged from chat.',att:[],iss:'i1'});
            T.S.litter.push({id:'l9',who:m.name,type:'Poo',d:'2026-11-14',m:'19:28',cons:'',extra:['Straining'],n:'',att:[],iss:'i1'});
            T.ui.open=T.ui.open||{};T.ui.open['iss-i1']=true;T.ui.tab='health';T.render()}""")
        await page.clock.run_for(200)
        rows = await page.evaluate("[...document.querySelectorAll('.iss .issr')].map(r=>r.textContent)")
        check(len(rows) == 2 and "Straining" in rows[0] and "No pee overnight" in rows[1] and "Logged from chat" not in rows[1], "issue timeline lists tagged entries in order")
        await page.click("[data-a=issupd]"); await page.fill("#iuN", "Ate well"); await page.click("[data-a=iusave]"); await page.clock.run_for(200)
        check(await page.evaluate("document.querySelectorAll('.iss .issr').length") == 3, "Add an update goes on the timeline")
        await page.click("[data-a=issdone]"); await page.clock.run_for(200)
        check(await page.evaluate("T.S.cats.milly.issues[0].to") == "2026-11-16", "Better now moves it to Past issues")
        check(await page.evaluate("(()=>{var d=[...document.querySelectorAll('#pg > *')].filter(e=>e.tagName!=='INPUT');return d[d.length-1].dataset.open==='isspast' && !d[d.length-1].open && !document.querySelector('.card.issc')})()"), "Past issues is a closed drop-down at the bottom")
        await page.evaluate("""()=>{T.S.costs=[{id:'c1',d:'2026-11-10',who:'milly',cat:'Vet',amount:208.3,reimb:116.62,desc:'Emergency'}];T.ui.tab='money';T.ui.fmonth='2026-11';T.render()}""")
        await page.clock.run_for(200)
        txt = await page.evaluate("document.querySelector('.rcpt').textContent")
        check("€91.68" in txt.replace("\u00a0", "") or "91,68" in txt, "a cost shows what was paid after insurance")
        check(not errors, f"no page errors ({errors[:1]})")
        await browser.close()
    os.remove(os.path.join(ROOT, "_test.html"))
    print(f"\n{'ALL PASSED' if not fails else str(len(fails)) + ' FAILED'}")
    sys.exit(1 if fails else 0)

asyncio.run(main())
