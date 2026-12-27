#!/usr/bin/env python3
"""Look at the puzzle boxes. The pictures show the solutions, so they are for whoever is building the box, not for players.

  python3 dev/box.py look ID           every side, then each step of the way in
  python3 dev/box.py cover ID|all      the picture for the home page (uses `cover` in the box's file)
  python3 dev/box.py shot ID JS ...    any views you like: 'set({lid:1}); see(yaw, pitch, roll, zoom, panx, pany)'
  python3 dev/box.py phone ID          how it looks on a phone, with the buttons
  node dev/boxes.mjs [ID] [--path]     can it be opened, and can anyone get stuck?
"""
import argparse, sys
from serve import *
from playwright.sync_api import sync_playwright
from PIL import Image
HOLD = """
window.B=snug.boxes.game; B.frame=()=>{}; window.V=snug.boxes.view; window.quat=(y,p,r)=>{const Q=B.q.constructor,A=(x,yy,z,a)=>new Q(x*Math.sin(a/2),yy*Math.sin(a/2),z*Math.sin(a/2),Math.cos(a/2)); return A(1,0,0,p||0).multiply(A(0,0,1,r||0)).multiply(A(0,1,0,y||0));};
window.see=(y,p,r,z,ox,oy)=>{B.q=quat(y,p,r); B.lift=p||r?.4:0; B.lean=[0,0]; V.zoom=z||1; V.ox=ox||0; V.oy=oy||0; V.aim(); B.turnIt(); B.poseAll(true); if(B.done){B.glare=1; V.heart.intensity=10;} V.draw();};
window.set=S=>{Object.assign(B.S,S); for(const id in B.sim){const p=B.box.parts[id]; if(p.ball)[B.sim[id].x,B.sim[id].y]=p.ball.xy(B.S[id]); else B.sim[id].x=B.S[id];} B.done=B.box.open(B.S); B.show(); B.poseAll(true); if(B.box.live)for(let i=0;i<40;i++)B.box.live(B.S,.05,V,B);}; 0"""
def load(p, id, w, h, dpr=1, touch=False):
    b, g = open_page(p, w=w, h=h, dpr=dpr, touch=touch); g.wait_for_function("window.snugReady&&document.getElementById('load').classList.contains('off')", timeout=90000); g.evaluate("for(const k of ['turn','slide','feel','knock','shake','tilt','twist','press','use','spin','hint','zoom'])snug.store.prefs.tips['x'+k]=1"); g.evaluate('id=>snug.boxes.open(id,true)', id); 
    try: g.wait_for_function('snug.boxes.game&&snug.boxes.game.running', timeout=15000)
    except Exception: print('It did not load:', *g.errors, sep='\n'); b.close(); sys.exit(1)
    g.wait_for_timeout(700); return b, g
def hide(g): g.add_style_tag(content='#bx>*:not(#bxS){display:none!important}')
def look(id):
    with sync_playwright() as p:
        b, g = load(p, id, 480, 420); hide(g); g.evaluate(HOLD); g.evaluate("V.pad=[14,14]; V.aim(); 0"); F = []
        def snap(js): g.evaluate(js); g.wait_for_timeout(60); F.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        for a in ('see(-.6)', 'see(.6)', 'see(-1.5)', 'see(1.5)', 'see(3.4)', 'see(-.5,1.1)', 'see(-.5,-2.2)', 'see(-.4,0,0,2)'): snap(a)
        L = g.evaluate("(()=>{const w=B.w,L=w.solve(); let S={...B.S}; return (L||[]).filter(a=>a.do!='roll'||1).map(a=>{S=w.after(S,a); return [a,{...S}]})})()"); keep = [x for i, x in enumerate(L) if x[0]['do'] != 'roll' or i + 1 == len(L) or L[i + 1][0]['do'] != 'roll']; print(len(L), 'moves')
        for a, S in keep[-16:] if len(keep) > 16 else keep:
            y = g.evaluate("a=>{const f=a.id&&B.box.parts[a.id].face; return f&&Math.hypot(f[0],f[2])>.3?-Math.atan2(f[0],f[2])+.45:-.5}", a); T = {'down': (0, 0), 'up': (3.14, 0), 'left': (0, 1.57), 'right': (0, -1.57), 'back': (-1.57, 0), 'front': (1.57, 0)}[S['$']]; g.evaluate('S=>set(S)', S); snap(f'see({y},{T[0]},{T[1]})')
        if L: snap('see(-.35,.35)'); snap('see(-.3,.6,0,1.9)')
        c = 5; r = -(-len(F) // c); o = Image.new('RGB', (c * 480, r * 420))
        for i, f in enumerate(F): o.paste(f, (i % c * 480, i // c * 420))
        o.save(OUT + 'box-' + id + '.jpg', quality=88); print('See', OUT + 'box-' + id + '.jpg'); print('\n'.join(e for e in g.errors if '404' not in e)); b.close()
def shot(id, L):
    with sync_playwright() as p:
        b, g = load(p, id, 900, 800); hide(g); g.evaluate(HOLD); g.evaluate("V.pad=[14,14]; V.aim(); 0"); F = []
        for js in L: g.evaluate(js + ';0'); g.wait_for_timeout(60); F.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        c = min(3, len(F)); o = Image.new('RGB', (c * 900, -(-len(F) // c) * 800)); [o.paste(f, (i % c * 900, i // c * 800)) for i, f in enumerate(F)]; o.save(OUT + 'box-shot.jpg', quality=88); print('See', OUT + 'box-shot.jpg'); print('\n'.join(e for e in g.errors if '404' not in e)); b.close()
def cover(id):
    with sync_playwright() as p:
        b, g = load(p, id, 880, 1000); hide(g); g.evaluate(HOLD); c = g.evaluate("B.box.cover"); g.evaluate("c=>{V.setMat(c.back||'#6b3b50'); V.pad=[70,150]; if(c.S)set(c.S); B.done=false; see(c.yaw,c.pitch||0,0,c.zoom||1.02,0,c.oy??30); 0}", c); g.wait_for_timeout(200); g.screenshot(path=ROOT + f'/art/box-{id}.jpg', type='jpeg', quality=88); print('Made', f'art/box-{id}.jpg'); b.close()
def phone(id):
    with sync_playwright() as p: b, g = load(p, id, 390, 780, 2, True); g.wait_for_timeout(1500); g.screenshot(path=OUT + 'box-phone.png'); print('See', OUT + 'box-phone.png', g.errors); b.close()
if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('do', choices=['look', 'cover', 'phone', 'shot']); p.add_argument('id'); p.add_argument('js', nargs='*'); a = p.parse_args(); import re
    if a.do == 'shot': shot(a.id, a.js); sys.exit()
    for i in (re.findall(r"from './([\w-]+)\.js'", read(ROOT + '/js/boxes/index.js')) if a.id == 'all' else [a.id]):
        if i != 'secret-finds': dict(look=look, cover=cover, phone=phone)[a.do](i)
