#!/usr/bin/env python3
"""Plays the real game in a browser and stops at the first thing that is wrong.   python3 dev/tests/game.py [name ...]"""
import hashlib, json, os, sys, time, traceback
from kit import *

def ok(x, t):
    if not x: raise AssertionError(t)
def clean(g): ok(not g.errors, 'errors on the page: ' + ' | '.join(g.errors)[:400])
info = "(()=>{const q=snug.game;return {placed:q.placed(),open:q.open,pts:q.save.pts||0,hints:q.save.hints||0,drawer:q.drawers.map(d=>d.list.length),done:!!q.save.done}})()"

def cuts(p):
    """Saved games only hold a seed, so the same seed has to give the same pieces for ever."""
    b, g = start(p); r = g.evaluate("""async()=>{const {makeCut}=await import('/js/cut.js'); return [[8,6,1.26,1],[12,9,1.33,998877],[4,3,.8,77],[27,18,1.5,12345]].map(a=>JSON.stringify(makeCut(...a).pieces.map(q=>[q.x,q.y,q.out])))}"""); h = hashlib.sha256(''.join(r).encode()).hexdigest()[:16]; f = os.path.dirname(os.path.abspath(__file__)) + '/cuts.txt'
    if not os.path.exists(f): write(f, h)
    ok(read(f) == h, 'the way puzzles are cut has changed, so saved games would break'); b.close()
def solids(p):
    """The same promise for buildings: once one is live, its pieces have to stay as they are."""
    b, g = start(p); now = g.evaluate("""async()=>{const {buildSolid}=await import('/js/solid.js'),{ALL}=await import('/js/buildings/index.js'),o={};for(const m of ALL)o[m.id]=m.sizes.map(n=>JSON.stringify(buildSolid(m,n,9).pieces.map(q=>[q.part,+q.u0.toFixed(3),+q.v0.toFixed(3)])));return o}"""); b.close()
    now = {k: [f'{v.count("],[") + 1}:{hashlib.sha256(v.encode()).hexdigest()[:12]}' for v in L] for k, L in now.items()}; f = os.path.dirname(os.path.abspath(__file__)) + '/solids.json'; old = json.loads(read(f)) if os.path.exists(f) else {}
    bad = [k for k in old if old[k] != now.get(k)]; ok(not bad, f'the pieces of {", ".join(bad)} have changed, so saved games of it would break. If it has never been live, take it out of dev/tests/solids.json and run this again')
    if now != old: write(f, json.dumps(now, indent=1) + '\n')
def home(p):
    b, g = start(p); n = g.evaluate("[document.querySelectorAll('#sets .pic').length,document.querySelectorAll('#builds .bd').length]"); ok(n[0] == len(PICS), f'the home page shows {n[0]} of {len(PICS)} paintings'); ok(n[1] >= 2, 'no buildings on the home page'); clean(g); shot(g, 'home'); b.close()
def secrets(p):
    """Adding puzzles must never move a secret piece someone already found."""
    b, g = start(p); r = g.evaluate("""async()=>{const {piecesFound}=await import('/js/points.js'),{rng}=await import('/js/cut.js'),fx=Array.from({length:42},(_,i)=>'k'+i),got=[]; let last=[],bad=0; for(const k of ['k3','new1','k9','new2','new3','k40','k0','new4',...fx,'new5','new6']){got.push(k); const s=piecesFound([...new Set(got)],fx,42,99,rng); if(last.some(i=>!s.includes(i))||new Set(s).size!==s.length)bad++; last=s;} return [bad,last.length]}"""); ok(r == [0, 42], f'found pieces moved or went missing: {r}'); clean(g); b.close()
def jigsaw(p):
    b, g = start(p); play(g, painting(), wait=2500, freeze=False); f = Finger(g)
    if g.evaluate('snug.game.open') < 0: g.evaluate("document.querySelectorAll('.tab')[0].click()")
    still(g)
    s = g.evaluate("(()=>{const q=snug.game;for(const i of q.drawers[0].list){const w=q.where(i);if(w.y>q.T.y+40&&w.y<q.T.y+q.T.h-60){q.rt[i]=0;return [w.x,w.y,i]}}})()"); f.drag((s[0], s[1]), (120, 560), out=-60, lift=False); t = g.evaluate("(i=>{const q=snug.game,[a,b]=q.v.project(q.hold.ax,q.hold.ay,0);return [a,b+q.hold.raise]})(%d)" % s[2])
    for k in range(1, 9): f.send('touchMove', [(120 + (t[0] - 120) * k / 8, 560 + (t[1] - 560) * k / 8)]); g.wait_for_timeout(40)
    g.wait_for_timeout(400); f.send('touchEnd', []); until(g, 'snug.game.placed()', 1); g.wait_for_timeout(1200); r = g.evaluate(info); ok(r['placed'] == 1, 'a piece dropped on its spot did not snap in'); ok(r['open'] == -1, 'the drawer opened by itself after a piece'); ok(r['pts'] > 0, 'no points for a piece')
    g.evaluate("document.getElementById('undo').click()"); ok(until(g, 'snug.game.placed()', 0) == 0, 'undo did not take the piece back')
    g.evaluate(STEP); g.evaluate("G.sort('edges'); step(1)"); ok(sum(1 for n in g.evaluate(info)['drawer'] if n) > 2, 'sorting did not fill the drawers'); g.evaluate("document.getElementById('hint').click(); step(1)"); ok(g.evaluate(info)['hints'] == 1, 'no hint'); shot(g, 'jigsaw'); g.evaluate("for(let i=0;i<G.n;i++) place(i); step(8)"); g.wait_for_timeout(500); r = g.evaluate(info); ok(r['done'] and g.evaluate("!document.getElementById('win').hidden"), 'finishing did not work'); clean(g); shot(g, 'jigsaw-done'); b.close()
def buildings(p):
    for id in [k for k in re_ids() if k != 'secret3']:
        b, g = start(p); play(g, building(g, id), wait=1500); g.evaluate("G.shut(true); step(1); for(let i=0;i<G.n-1;i++) put(i); step(3)"); r = g.evaluate(info); ok(r['placed'] == g.evaluate('G.n') - 1, f'{id}: only {r["placed"]} pieces went in'); g.evaluate("put(G.n-1); step(13)"); g.wait_for_timeout(400); r = g.evaluate(info); ok(r['done'] and g.evaluate("G.v.night>.9&&!document.getElementById('win').hidden&&(!G.cut.model.spread||G.v.wideE===0)"), f'{id}: the ending did not play'); clean(g); shot(g, 'built-' + id); b.close()
    montage(['built-' + k for k in re_ids() if k != 'secret3'], 'buildings', 640)
DRIVE = """
window.B=snug.boxes.game; if(!B.__f){B.__f=B.frame.bind(B); B.frame=()=>{};} B.v.draw=()=>{B.v.dirty=false;}; window.BT=B.last=performance.now(); window.bstep=s=>{for(let i=0;i<s*30;i++){BT+=1000/30; B.__f(BT);}};
window.bdo=async a=>{ const S=B.S,p=B.box.parts[a.id],Q=B.q.constructor,V=B.v.cam.position.constructor,want=B.w.key(B.w.after(S,a)),D={down:[0,-1,0],up:[0,1,0],left:[-1,0,0],right:[1,0,0],back:[0,0,-1],front:[0,0,1]};
  if(a.do=='move'||a.do=='dial'){const s=a.s||Math.sign(a.to-S[a.id]); if(a.do=='move'&&!B.w.can(a.id,s)) return 'it will not move'; S[a.id]=a.to; B.onNotch(a.id,s); bstep(.8);} else if(a.do=='press'){B.press(a.id); bstep(.8);} else if(a.do=='take'){B.take(a.id); bstep(.2);} else if(a.do=='use'){B.use(a.id,{id:p.fits}); bstep(.3);}
  else if(a.do=='tip'){B.want=new Q().setFromUnitVectors(new V(...D[a.to]),new V(0,-1,0)); B.held=false; bstep(3.5);} else if(a.do=='spin'){B.setDown(); bstep(1.5); B.spin=19; bstep(3);} else if(a.do=='shake'){B.shake(); await new Promise(r=>setTimeout(r,1100)); bstep(1.5);}
  else if(a.do=='roll'){[B.sim[a.id].x,B.sim[a.id].y]=p.ball.xy(a.to); S[a.id]=a.to; B.changed({do:'rolled',id:a.id,to:a.to}); bstep(.1);} const got=B.w.key(S); return a.do=='roll'||B.done||got==want?'':`wanted ${want}, got ${got}`; }; 0"""
def finished(g, id):
    """The finish screen has five seconds to come up. If it doesn't, say which box it was and what the page was doing."""
    a = time.time()
    try: g.wait_for_function("!document.getElementById('bxW').hidden", timeout=5000)
    except Exception as e:
        was = time.time() - a; now = g.evaluate("[B.done,B.running,B.reduced,document.hidden,document.getElementById('bxW').hidden]"); frame = g.evaluate("new Promise(r=>{const a=performance.now();requestAnimationFrame(()=>r(Math.round(performance.now()-a)));setTimeout(()=>r('none in 20 s'),20000)})")
        raise AssertionError(f'{id}: no finish screen after {was:.1f} s. done, running, calm, page hidden, screen hidden: {now}. The next frame took: {frame} ms. {str(e)[:80]}. Errors: {g.errors}')
def boxes(p):
    """Open every puzzle box the way the solver would, with the real physics, leaving and coming back halfway. BOX=marble does just one."""
    b, g = start(p); ids = g.evaluate("[...document.querySelectorAll('#boxes [data-x]')].map(q=>q.dataset.x)"); ok(len(ids) >= 5, 'puzzle boxes are missing from the home page')
    if os.environ.get('BOX'): ids = os.environ['BOX'].split(',')
    leave = lambda: g.evaluate("document.getElementById('bxB').click()")
    def enter(id, fresh): g.evaluate('([i,f])=>void snug.boxes.open(i,f)', [id, fresh]); g.wait_for_function("i=>snug.boxes.game&&snug.boxes.game.running&&snug.boxes.game.box.id===i", arg=id, timeout=30000); g.evaluate(DRIVE); g.evaluate('bstep(1)')
    def follow(id, L):
        for a in L: r = g.evaluate('a=>bdo(a)', a); ok(not r, f'{id}: {a["do"]} {a.get("id", "")}: {r}')
    for id in ids:
        enter(id, True); L = g.evaluate('B.w.solve()'); ok(L, f'{id}: no way in'); follow(id, L[:len(L) // 2])
        held = "(()=>JSON.stringify([B.got.size,...B.w.ids.filter(i=>!B.box.parts[i].loose&&!B.box.parts[i].ball).map(i=>B.S[i])]))()"; was = g.evaluate(held); leave(); enter(id, False); ok(g.evaluate(held) == was, f'{id}: leaving and coming back changed it')
        L = g.evaluate('B.w.solve()'); ok(L, f'{id}: no way in after coming back'); follow(id, L); r = g.evaluate("[!!B.save.done,B.got.size,B.box.marks.length,B.save.pts]"); ok(r[0] and r[1] == r[2] and r[3] > 0, f'{id}: opening it did not finish it: {r}'); g.evaluate('bstep(2)'); finished(g, id); clean(g); leave()
    b.close()
def resting(p):
    """In 3D, a piece dropped off the building or in the wrong place waits on the screen."""
    b, g = start(p); play(g, building(g, 'lighthouse'), wait=2200, freeze=False); f = Finger(g); st = "(()=>{const q=snug.game;return [q.placed(),q.bench.size,q.drawers[0].list.length]})()"; n = g.evaluate('snug.game.n')
    if g.evaluate('snug.game.open') < 0: g.evaluate("document.querySelectorAll('.tab')[0].click()")
    still(g)
    s = g.evaluate("(()=>{const q=snug.game;const i=q.drawers[0].list.find(i=>{const w=q.where(i);return w.y>q.T.y+40&&w.y<q.T.y+q.T.h-60}),w=q.where(i);return [w.x,w.y,i]})()"); f.drag((s[0], s[1]), (70, 660), out=-60); ok(until(g, st, [0, 1, n - 1]) == [0, 1, n - 1], 'the piece did not stay where it was put')
    v = g.evaluate("(()=>{snug.game.persist();return JSON.stringify(snug.game.save)})()"); g.evaluate("document.getElementById('back').click()"); g.wait_for_timeout(400); g.evaluate('s=>snug.play(JSON.parse(s))', v); ok(until(g, st, [0, 1, n - 1]) == [0, 1, n - 1], 'the resting piece was lost after reopening')
    g.wait_for_timeout(1500); still(g); t = g.evaluate("(i=>{const q=snug.game,[x,y]=q.restAt(i),N=q.cut.pieces[i].N,v=q.v;q.shut(true);q.goal=null;v.c.yaw=Math.atan2(N[0],N[2]);v.aim();v.dirty=true;const h=q.homeOf(i).project(v.cam);return [x,y,(h.x+1)/2*v.w,(1-h.y)/2*v.H+Math.min(60,Math.max(34,28+v.c.ppu*.3))]})(%d)" % s[2]); g.wait_for_timeout(500); f.drag((t[0], t[1]), (t[2], t[3]), hold=500); ok(until(g, st, [1, 0, n - 1]) == [1, 0, n - 1], 'picking the piece up again and placing it did not work'); clean(g); b.close()
def switching(p):
    b, g = start(p); play(g, painting(key='p1'), wait=1500, freeze=False); g.evaluate("(()=>{const q=snug.game;q.persist()})()"); play(g, building(g, 'lighthouse', key='p2'), wait=2000, freeze=False); g.evaluate('snug.game.persist()'); clean(g)
    for id, solid in (('p1', False), ('p2', True), ('p1', False)): g.evaluate("i=>{document.getElementById('more').click();document.querySelector(`#jump [data-j=\"${i}\"]`).click()}", id); ok(until(g, '[!!snug.game.solid,snug.game.running,snug.game.save.id]', [solid, True, id]) == [solid, True, id], f'switching to {id} did not work')
    clean(g); b.close()
def layouts(p):
    N = []
    for n, k in (('phone', dict(w=390, h=780, dpr=2)), ('sideways', dict(w=844, h=390, dpr=2)), ('computer', dict(w=1440, h=860, dpr=1, touch=False))):
        for s in ('painting', 'building'): b, g = start(p, **k); play(g, painting('harvesters') if s == 'painting' else building(g, 'st-basils', 1), wait=1500); g.evaluate("for(let i=0;i<G.n;i+=2) (G.solid?put:place)(i); step(6)"); N.append(shot(g, f'{n}-{s}') and f'{n}-{s}'); clean(g); b.close()
    montage(N, 'layouts', 560)
def re_ids(): import building as B; return B.ids()
ALL = [cuts, solids, home, secrets, jigsaw, resting, switching, boxes, buildings, layouts]
def run(names=()):
    bad = 0
    with sync_playwright() as p:
        for t in ALL:
            if names and t.__name__ not in names: continue
            a = time.time()
            try: t(p); print(f'  ok    {t.__name__} ({time.time() - a:.0f} s)')
            except Exception as e: bad += 1; print(f'  WRONG {t.__name__}: {str(e)[:500]}'); isinstance(e, AssertionError) or traceback.print_exc(limit=2)
    return not bad
if __name__ == '__main__': sys.exit(0 if run(sys.argv[1:]) else 1)
