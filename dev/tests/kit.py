"""Helpers for the game tests: open the game, start a puzzle, move the clock, and use real touches."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from serve import *
from playwright.sync_api import sync_playwright
PICS = {q['id']: q for q in json.loads(read(ART + 'pictures.json'))}
STEP = """
window.G=snug.game; G.noAdapt=true; if(!G.__f) G.__f=G.frame.bind(G); window.FF=G.__f; G.frame=()=>{}; window.T0=performance.now(); G.last=T0;
window.step=(s,fps=30)=>{const n=Math.max(1,Math.round(s*fps)),d=Object.getPrototypeOf(snug.view).draw,v=snug.view;for(let i=0;i<n;i++){T0+=1000/fps; v.draw=i<n-1?()=>{}:d; FF(T0);} v.draw=d; d.call(v);};
window.place=(i,dx=.05)=>{ const g=G; if(g.g[i])return; const L=g.drawers[g.dr[i]].list; L.splice(L.indexOf(i),1); g.dr[i]=-1; g.rt[i]=0; const p=g.cut.pieces[i]; const H=g.solo(i,p.x+dx,p.y+.04,0); g.trySnap(H,[]); g.layout(); g.changed(); };
window.put=i=>{ if(G.g[i])return; if(G.bench.has(i))G.bench.delete(i); else {const L=G.drawers[G.dr[i]].list; L.splice(L.indexOf(i),1);} G.dr[i]=-1; const P=G.cut.pieces[i]; G.hold={i,p:{x:0,y:0,touch:true},k:0,at:0,raise:0,from:null,pos:G.homeOf(i),q:P.quat.clone(),sc:1,G:{m:[i]},hit:{i:P.part,part:G.cut.parts[P.part],u:P.u0,v:P.v0}}; const o=snug.ui.tabHit,t=G.overTray; snug.ui.tabHit=()=>-1; G.overTray=()=>false; G.release(); snug.ui.tabHit=o; G.overTray=t; G.layout(); }; 0"""
def start(p, **k):
    b, g = open_page(p, **k); g.wait_for_function("window.snugReady&&document.getElementById('load').classList.contains('off')", timeout=90000); g.evaluate("for(const k of ['pull','turn','snap','pick','zoom','spin','tower','again']){snug.store.prefs.tips[k]=1;snug.store.prefs.tips['3'+k]=1}"); return b, g
def play(g, save, wait=900, freeze=True):
    g.evaluate('s=>snug.play(s)', save); g.wait_for_function('k=>snug.game.running&&snug.game.save&&snug.game.save.id===k', arg=save['id'], timeout=60000); g.wait_for_timeout(wait)
    if freeze: g.evaluate(STEP); g.evaluate('step(1)')
def painting(id='starry-night', c=8, r=6, level='classic', **k): q = PICS[id]; return dict(v=1, id=k.pop('key', 't1'), pic=dict(kind='art', id=id), cols=c, rows=r, aspect=q['w'] / q['h'], seed=5, level=level, size=48, guide=None, t=0, hints=0, placed=0, at=1, **k)
def building(g, id, step=0, level='classic', key='b1'): n = g.evaluate('([a,b])=>snug.piecesIn(a,b)', [id, step]); return dict(v=1, id=key, kind='build', pic=dict(kind='build', id=id), step=step, cols=1, rows=n, aspect=1, seed=9, level=level, size=f'{id}-{step}', guide=None, t=0, hints=0, placed=0, at=1)
def still(g):                                            # wait until the drawer has stopped sliding, however slow this computer is
    g.evaluate("""async()=>{const q=snug.game,snap=()=>JSON.stringify([q.open,q.drawers.flatMap(d=>d.list.slice(0,6)).map(i=>{const w=q.where(i);return [Math.round(w.x),Math.round(w.y)]})]);let a=snap(),same=0;for(let k=0;k<200&&same<3;k++){for(let f=0;f<3;f++)await new Promise(requestAnimationFrame);await new Promise(r=>setTimeout(r,80));const b=snap();same=b===a?same+1:0;a=b}}""")
def until(g, js, want, t=12):                            # wait for something to become true, and give back what it is in the end
    import time; end = time.time() + t; v = None
    while time.time() < end:
        v = g.evaluate(js)
        if v == want: break
        g.wait_for_timeout(120)
    return v
class Finger:
    def __init__(s, g): s.g = g; s.c = g.context.new_cdp_session(g); s.o = g.evaluate("(()=>{const r=document.getElementById('stage').getBoundingClientRect();return [r.x,r.y]})()")
    def send(s, t, pts): s.c.send('Input.dispatchTouchEvent', dict(type=t, touchPoints=[dict(x=x + s.o[0], y=y + s.o[1], id=i) for i, (x, y) in enumerate(pts)]))
    def drag(s, a, b, n=10, hold=300, lift=True, out=0):     # out: first pull this far sideways, the way a thumb takes a piece from a drawer
        s.send('touchStart', [a]); s.g.wait_for_timeout(50)
        if out:
            for k in range(1, 6): s.send('touchMove', [(a[0] + out * k / 5, a[1])]); s.g.wait_for_timeout(30)
            a = (a[0] + out, a[1])
        for k in range(1, n + 1): s.send('touchMove', [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)]); s.g.wait_for_timeout(35)
        s.g.wait_for_timeout(hold)
        if lift: s.send('touchEnd', [])
    def tap(s, a): s.send('touchStart', [a]); s.send('touchEnd', [])
def shot(g, n): f = OUT + n + '.png'; g.screenshot(path=f); return f
def montage(names, out, h=780):
    from PIL import Image
    L = [Image.open(OUT + n + '.png').convert('RGB') for n in names]; L = [i.resize((round(i.width * h / i.height), h)) for i in L]; o = Image.new('RGB', (sum(i.width + 8 for i in L), h)); x = 0
    for i in L: o.paste(i, (x, 0)); x += i.width + 8
    o.save(OUT + out + '.jpg', quality=88); print('See', OUT + out + '.jpg')
