"""Open every English page in a real browser, use every control, and report what a reader could see that should not be there.

Usage (after `node build.mjs`; needs Python Playwright and Chrome or Chromium):
    python3 scripts/sweep_en.py                     all English pages, about five minutes
    python3 scripts/sweep_en.py /en/tools/          only pages whose path matches this regular expression
    python3 scripts/sweep_en.py --phone             the same on a 390 px screen
    python3 scripts/sweep_en.py --chromium /usr/bin/google-chrome
It serves the built site itself. Reported, page by page:
  THAI    a Thai letter in the page, its attributes, on a canvas, in copied text, a file name or a dialog, even for a moment,
          while buttons, sliders, lists, check boxes and text fields (also with nonsense in them) are used
  STYLE   a British spelling or "50 %" in what a calculator or a lab writes (README "Style of the English pages")
  LABEL   in an SVG drawing: two labels that cover each other, or a label that runs out of the picture
  WIDE    a page wider than the screen
  ERROR   a JavaScript error
Exit code 1 if anything is reported. scripts/test-en.mjs checks the HTML; this script checks what the widgets write afterwards.
"""
import argparse
import asyncio
import functools
import http.server
import pathlib
import re
import shutil
import threading
import time

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://modsengineeringmath.com"

# Runs before the page's own scripts: watches the page, canvases, the clipboard and dialogs for Thai letters.
WATCH = r'''(()=>{const T=/[\u0E01-\u0E3A\u0E40-\u0E7F]/;const F=window.__thai={},ST=window.__style={};const BR=/\b(?:(?:colour|behaviour|neighbour|favour|vapour|labour)\w*|centre[sd]?|(?:kilo|centi|milli)?metres?|litres?|fibres?|aluminium|sulph\w*|grey|catalogues?|analogues?|programmes?|(?:model|cancel|label|travel|signal|level)l(?:ed|ing)|(?:organ|recogn|optim|minim|maxim|normal|linear|magnet|energ|synchron|stabil|summar|visual|general|special|standard|character|util|initial|discret|parametr|real|emphas)is(?:e|es|ed|ing|ation)|(?:un)?earth(?:ed|ing)|towards|whilst|maths|straight away)\b|\d %(?![A-Z])/i,OKS=/ageing mechanisms|Stabilisation of the Leaning|Modelling Switching|Rigorise It|Grounding \(Earthing\)/i;const add=(k,v,w)=>{if(typeof v!=='string')return;const t=T.test(v);if(!t&&(!BR.test(v)||OKS.test(v)))return;const s=k+' | '+v.trim().replace(/\s+/g,' ').slice(0,140),G=t?F:ST;if(!G[s])G[s]=w||window.__step||'load'};window.__add=add;
const skip=e=>e&&e.closest&&e.closest('.lang-sw,.nav-lang,script,style,template');
const where=e=>{let p=e&&e.closest?e.closest('[class]'):null;return (window.__step||'load')+' @ '+(p?p.tagName.toLowerCase()+'.'+String(p.getAttribute('class')).split(' ').slice(0,2).join('.'):'')};
const A=['title','aria-label','placeholder','alt','value','data-tip','aria-valuetext','content','label'];
const look=n=>{if(n.nodeType===3){if(!skip(n.parentElement))add('text',n.nodeValue,where(n.parentElement));return}if(n.nodeType!==1||skip(n))return;for(const a of A){const v=n.getAttribute(a);if(v)add(a,v,where(n))}for(const c of n.childNodes)look(c)};
window.__look=()=>look(document.body);
new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')look(m.target);else if(m.type==='attributes'){if(!skip(m.target))add(m.attributeName,m.target.getAttribute(m.attributeName),where(m.target))}else m.addedNodes.forEach(look)}}).observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:A});
for(const C of [window.CanvasRenderingContext2D,window.OffscreenCanvasRenderingContext2D])if(C)for(const f of ['fillText','strokeText']){const o=C.prototype[f];C.prototype[f]=function(t){add('canvas',String(t));return o.apply(this,arguments)}}
for(const f of ['alert','confirm','prompt'])window[f]=t=>{add(f,String(t));return f==='prompt'?null:true};
window.print=()=>{};
try{Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{add('clipboard',String(t));return Promise.resolve()},write:()=>Promise.resolve()}})}catch(e){}
const B=window.Blob;window.Blob=function(p,o){try{(p||[]).forEach(x=>typeof x==='string'&&add('file content',x.slice(0,200000).match(/[^\n]*[\u0E01-\u0E3A\u0E40-\u0E7F][^\n]*/)?.[0]||''))}catch(e){}return new B(p,o)};window.Blob.prototype=B.prototype;
const ck=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download){add('download name',this.download);return}return ck.apply(this,arguments)};
const xs=XMLSerializer.prototype.serializeToString;XMLSerializer.prototype.serializeToString=function(n){const r=xs.call(this,n);add('exported drawing',(r.match(/>[^<]*[\u0E01-\u0E3A\u0E40-\u0E7F][^<]*</)||[''])[0]);return r};
const isrc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get(){return isrc.get.call(this)},set(v){try{if(/^data:image\/svg/.test(v)){const t=/;base64,/.test(v)?new TextDecoder().decode(Uint8Array.from(atob(v.split(',')[1]),c=>c.charCodeAt(0))):decodeURIComponent(v);add('exported image',(t.match(/>[^<]*[\u0E01-\u0E3A\u0E40-\u0E7F][^<]*</)||[''])[0])}}catch(e){}isrc.set.call(this,v)}});
window.open=u=>{add('open',decodeURIComponent(String(u)));return null};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a){if(a.download)add('download name',a.download);if(!a.getAttribute('href').startsWith('#'))e.preventDefault()}},true);
document.addEventListener('submit',e=>e.preventDefault());
})()'''

# Uses every control inside <main> for at most `budget` milliseconds.
DRIVE = r'''async(budget)=>{const t0=performance.now(),left=()=>budget-(performance.now()-t0);const M=document.querySelector('main');const wait=ms=>new Promise(r=>setTimeout(r,ms));
const vis=e=>e.isConnected&&e.getClientRects().length>0;const stats={buttons:0,selects:0,ranges:0,inputs:0,hovers:0,labs:0};
// scroll through once so lazy labs start
for(let y=0;y<document.body.scrollHeight;y+=900){scrollTo(0,y);await wait(25)}
M.querySelectorAll('details').forEach(d=>d.open=true);
const fire=(e,...t)=>t.forEach(x=>e.dispatchEvent(new Event(x,{bubbles:true})));
//H
const hoverAll=async()=>{window.__step='hover';
for(const g of [...M.querySelectorAll('svg,canvas')]){if(!vis(g)||left()<0)continue;const r0=g.getBoundingClientRect();if(r0.width<90||r0.height<50)continue;g.scrollIntoView({block:'center'});const r=g.getBoundingClientRect();
 for(const [fx,fy] of [[.12,.5],[.3,.3],[.5,.5],[.7,.65],[.9,.4]]){const x=r.left+r.width*fx,y=r.top+r.height*fy,t=document.elementFromPoint(x,y)||g;const o={bubbles:true,clientX:x,clientY:y,pointerId:1,buttons:0};for(const k of ['pointerover','pointerenter','pointermove'])t.dispatchEvent(new PointerEvent(k,o));for(const k of ['mouseover','mouseenter','mousemove'])t.dispatchEvent(new MouseEvent(k,o))}
 const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)||g,q=(k,x,b)=>t.dispatchEvent(new PointerEvent(k,{bubbles:true,clientX:x,clientY:r.top+r.height/2,pointerId:1,buttons:b}));try{q('pointerdown',r.left+r.width/2,1);q('pointermove',r.left+r.width*.6,1);q('pointerup',r.left+r.width*.6,0)}catch(e){}
 stats.hovers++;if(stats.hovers%4===0)await wait(8)}
};
await hoverAll();
window.__step='select';
for(const s of [...M.querySelectorAll('select')]){if(!vis(s)||left()<0)continue;const n=Math.min(s.options.length,40),v0=s.selectedIndex;for(let j=0;j<n;j++){if(!s.isConnected||left()<0)break;s.selectedIndex=j;fire(s,'input','change');if(j%4===3)await wait(5)}if(s.isConnected){s.selectedIndex=v0;fire(s,'input','change')}stats.selects++}
window.__step='slider';
for(const r of [...M.querySelectorAll('input[type=range]')]){if(!vis(r)||left()<0)continue;const a=+r.min||0,b=+(r.max||100),v=r.value;for(const f of [0,.27,.5,.81,1]){if(!r.isConnected)break;r.value=a+(b-a)*f;fire(r,'input','change')}if(r.isConnected){r.value=v;fire(r,'input','change')}stats.ranges++;if(stats.ranges%6===0)await wait(8)}
window.__step='checkbox';
for(const c of [...M.querySelectorAll('input[type=checkbox],input[type=radio]')]){if(!vis(c)||left()<0)continue;c.click();stats.inputs++;await wait(3)}
// buttons, two rounds (new buttons appear after the first), skipping those already pressed
const done=new WeakSet();
for(let round=0;round<3;round++){window.__step='button r'+round;for(const b of [...M.querySelectorAll('button,[role=button],[role=tab],summary,[data-pc-set],[data-plant-preset],.chip')]){if(done.has(b)||!vis(b)||left()<0)continue;if(b.closest('.series-nav'))continue;done.add(b);try{b.click()}catch(e){}stats.buttons++;if(stats.buttons%5===0)await wait(12);if(stats.buttons>700)break}await wait(150)}
await hoverAll();
window.__step='typed input';
const ins=()=>[...M.querySelectorAll('input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]),textarea')].filter(vis);
for(const v of ['((s+1','abc$$','0','-5','1e99','','x^2','2','t','7.5']){for(const e of ins().slice(0,40)){if(left()<0)break;if(e.type==='number'&&(v===''||isNaN(+v)))if(v!=='')continue;const old=e.value;e.value=v;fire(e,'input','change');e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));e.value=old;stats.inputs++}await wait(60);
 for(const b of [...M.querySelectorAll('button')].filter(b=>vis(b)&&/calc|solve|run|go|check|plot|find|start|reset/i.test(b.textContent)&&!/step by step|start over/i.test(b.textContent)).slice(0,14)){try{b.click()}catch(e){}}await wait(40)}
window.__step='end';window.__look();stats.ms=Math.round(performance.now()-t0);stats.timeup=left()<0;return stats}'''

# Labels of SVG drawings that collide or leave the drawing (first view of the page).
LABELS = r'''()=>{const res=[];let ns=0,nt=0;const svgs=[...document.querySelectorAll('main svg')].filter(s=>{const r=s.getBoundingClientRect();return r.width>=120&&r.height>=60});
svgs.forEach((s,si)=>{ns++;const R=s.getBoundingClientRect();const T=[...s.querySelectorAll('text')].filter(t=>{const c=getComputedStyle(t);return t.textContent.trim()&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05&&+c.fillOpacity>.05}).map(t=>{const r=t.getBoundingClientRect();return{r,s:t.textContent.trim().slice(0,40),rot:/rotate/.test((t.getAttribute('transform')||'')+(t.parentElement.getAttribute('transform')||''))}}).filter(t=>t.r.width>1&&t.r.height>1);nt+=T.length;const hits=[];
for(let i=0;i<T.length;i++){const a=T[i];const ox=Math.max(R.left-a.r.left,a.r.right-R.right,0),clip=getComputedStyle(s).overflow!=='visible';if(clip&&ox>3)hits.push('cut '+Math.round(ox)+'px: '+a.s);
for(let j=i+1;j<T.length;j++){const b=T[j];if(a.s===b.s)continue;const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(w>2&&h>0){const k=w*h/Math.min(a.r.width*a.r.height,b.r.width*b.r.height);if(k>.22&&h>.35*Math.min(a.r.height,b.r.height))hits.push(Math.round(k*100)+'%: "'+a.s+'" × "'+b.s+'"')}}}
if(hits.length)res.push({si,w:Math.round(R.width),hits:hits.slice(0,6),n:hits.length,near:(s.closest('figure,section,[class*=lab]')?.querySelector('figcaption,h2,h3')?.textContent||'').trim().slice(0,60)})});
return {ns,nt,res,wide:document.documentElement.scrollWidth-innerWidth}}'''


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def sweep(base, pages, args):
    size = (390, 844) if args.phone else (1200, 900)
    queue, found, totals = asyncio.Queue(), {}, {}
    for page in pages:
        queue.put_nowait(page)
    launch = {"args": ["--no-sandbox", "--disable-dev-shm-usage", "--mute-audio"]}
    chrome = args.chromium or shutil.which("google-chrome") or shutil.which("chromium")
    if chrome:
        launch["executable_path"] = chrome

    async def local_only(route):
        url = route.request.url
        await (route.continue_() if url.startswith(base) or url[:5] in ("data:", "blob:") else route.abort())

    async with async_playwright() as pw:
        async def worker():
            browser, n = await pw.chromium.launch(**launch), 0
            while not queue.empty():
                path, n, notes, errors = queue.get_nowait(), n + 1, [], []
                if n % 12 == 0:  # a fresh browser now and then keeps memory low
                    await browser.close()
                    browser = await pw.chromium.launch(**launch)
                context = await browser.new_context(viewport={"width": size[0], "height": size[1]}, is_mobile=args.phone, has_touch=args.phone, locale="en-US", accept_downloads=False)
                await context.route("**/*", local_only)
                await context.add_init_script(WATCH)
                page = await context.new_page()
                page.on("pageerror", lambda e: errors.append(str(e)[:160]))
                try:
                    await page.goto(base + path, wait_until="load", timeout=60000)
                    await page.wait_for_timeout(900)
                    await page.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=900){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,20))}}")
                    await page.wait_for_timeout(400)
                    first = await page.evaluate(LABELS)
                    notes += [f"LABEL  drawing {x['si'] + 1} ({x['near'] or 'no title'}): {'; '.join(x['hits'][:3])}" for x in first["res"]]
                    if first["wide"] > 1:
                        notes.append(f"WIDE   {first['wide']} px wider than the screen")
                    used = await asyncio.wait_for(page.evaluate(DRIVE, args.budget * 1000), args.budget + 50)
                    for k, v in used.items():
                        totals[k] = totals.get(k, 0) + (v if isinstance(v, (int, float)) else 0)
                    await page.wait_for_timeout(300)
                    notes += [f"THAI   {text}   [{where}]" for text, where in list((await page.evaluate("window.__thai")).items())[:12]]
                    notes += [f"STYLE  {text}   [{where}]" for text, where in list((await page.evaluate("window.__style")).items())[:8]]
                except Exception as e:  # a page that hangs or crashes is a finding too
                    notes.append("ERROR  the page did not finish: " + str(e).splitlines()[0][:160])
                notes += ["ERROR  " + e for e in sorted(set(errors))[:4]]
                found[path] = notes
                for note in notes:
                    print(path, "\n    " + note, flush=True)
                try:
                    await asyncio.wait_for(context.close(), 15)
                except Exception:
                    browser = await pw.chromium.launch(**launch)
        await asyncio.gather(*[worker() for _ in range(args.workers)])
    return found, totals


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("pages", nargs="?", default="", help="Regular expression for the paths to open")
    parser.add_argument("--phone", action="store_true", help="390 px screen with touch")
    parser.add_argument("--budget", type=int, default=20, help="Seconds of clicking per page")
    parser.add_argument("--workers", type=int, default=2)
    parser.add_argument("--chromium", help="Path to Chrome or Chromium")
    args = parser.parse_args()

    urls = re.findall(r"<loc>([^<]+)</loc>", (ROOT / "sitemap.xml").read_text(encoding="utf-8"))
    pages = [u.replace(SITE, "") for u in urls]
    pages = [p for p in pages if re.match(r"/(en|learn/en)(/|$)", p) and re.search(args.pages, p)]
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    start = time.time()
    found, totals = asyncio.run(sweep(f"http://127.0.0.1:{server.server_port}", pages, args))
    server.shutdown()
    bad = sum(len(v) for v in found.values())
    print(f"{len(found)} pages in {time.time() - start:.0f} s · used {totals.get('buttons', 0)} buttons, {totals.get('selects', 0)} lists, "
          f"{totals.get('ranges', 0)} sliders, {totals.get('inputs', 0)} fields, {totals.get('hovers', 0)} drawings · {bad} findings")
    raise SystemExit(1 if bad else 0)


if __name__ == "__main__":
    main()
