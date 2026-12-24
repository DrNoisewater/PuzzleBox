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
    if g.evaluate('snug.game.open') < 0: g.evaluate("document.querySelectorAll('.tab')[0].click()"); g.wait_for_timeout(700)
    s = g.evaluate("(()=>{const q=snug.game;for(const i of q.drawers[0].list){const w=q.where(i);if(w.y>q.T.y+40&&w.y<q.T.y+q.T.h-60){q.rt[i]=0;return [w.x,w.y,i]}}})()"); f.drag((s[0], s[1]), (120, 560), out=-60, lift=False); t = g.evaluate("(i=>{const q=snug.game,[a,b]=q.v.project(q.hold.ax,q.hold.ay,0);return [a,b+q.hold.raise]})(%d)" % s[2])
    for k in range(1, 9): f.send('touchMove', [(120 + (t[0] - 120) * k / 8, 560 + (t[1] - 560) * k / 8)]); g.wait_for_timeout(40)
    g.wait_for_timeout(400); f.send('touchEnd', []); g.wait_for_timeout(1500); r = g.evaluate(info); ok(r['placed'] == 1, 'a piece dropped on its spot did not snap in'); ok(r['open'] == -1, 'the drawer opened by itself after a piece'); ok(r['pts'] > 0, 'no points for a piece')
    g.evaluate("document.getElementById('undo').click()"); g.wait_for_timeout(500); ok(g.evaluate(info)['placed'] == 0, 'undo did not take the piece back')
    g.evaluate(STEP); g.evaluate("G.sort('edges'); step(1)"); ok(sum(1 for n in g.evaluate(info)['drawer'] if n) > 2, 'sorting did not fill the drawers'); g.evaluate("document.getElementById('hint').click(); step(1)"); ok(g.evaluate(info)['hints'] == 1, 'no hint'); shot(g, 'jigsaw'); g.evaluate("for(let i=0;i<G.n;i++) place(i); step(8)"); g.wait_for_timeout(500); r = g.evaluate(info); ok(r['done'] and g.evaluate("!document.getElementById('win').hidden"), 'finishing did not work'); clean(g); shot(g, 'jigsaw-done'); b.close()
def buildings(p):
    for id in [k for k in re_ids() if k != 'secret3']:
        b, g = start(p); play(g, building(g, id), wait=1500); g.evaluate("G.shut(true); step(1); for(let i=0;i<G.n-1;i++) put(i); step(3)"); r = g.evaluate(info); ok(r['placed'] == g.evaluate('G.n') - 1, f'{id}: only {r["placed"]} pieces went in'); g.evaluate("put(G.n-1); step(13)"); g.wait_for_timeout(400); r = g.evaluate(info); ok(r['done'] and g.evaluate("G.v.night>.9&&!document.getElementById('win').hidden&&(!G.cut.model.spread||G.v.wideE===0)"), f'{id}: the ending did not play'); clean(g); shot(g, 'built-' + id); b.close()
    montage(['built-' + k for k in re_ids() if k != 'secret3'], 'buildings', 640)
def resting(p):
    """In 3D, a piece dropped off the building or in the wrong place waits on the screen."""
    b, g = start(p); play(g, building(g, 'lighthouse'), wait=2200, freeze=False); f = Finger(g); st = "(()=>{const q=snug.game;return [q.placed(),q.bench.size,q.drawers[0].list.length]})()"; n = g.evaluate('snug.game.n')
    if g.evaluate('snug.game.open') < 0: g.evaluate("document.querySelectorAll('.tab')[0].click()"); g.wait_for_timeout(700)
    s = g.evaluate("(()=>{const q=snug.game;const i=q.drawers[0].list.find(i=>{const w=q.where(i);return w.y>q.T.y+40&&w.y<q.T.y+q.T.h-60}),w=q.where(i);return [w.x,w.y,i]})()"); f.drag((s[0], s[1]), (70, 660), out=-60); g.wait_for_timeout(700); ok(g.evaluate(st) == [0, 1, n - 1], 'the piece did not stay where it was put')
    v = g.evaluate("(()=>{snug.game.persist();return JSON.stringify(snug.game.save)})()"); g.evaluate("document.getElementById('back').click()"); g.wait_for_timeout(400); g.evaluate('s=>snug.play(JSON.parse(s))', v); g.wait_for_timeout(1500); ok(g.evaluate(st) == [0, 1, n - 1], 'the resting piece was lost after reopening')
    t = g.evaluate("(i=>{const q=snug.game,[x,y]=q.restAt(i),N=q.cut.pieces[i].N,v=q.v;q.shut(true);q.goal=null;v.c.yaw=Math.atan2(N[0],N[2]);v.aim();v.dirty=true;const h=q.homeOf(i).project(v.cam);return [x,y,(h.x+1)/2*v.w,(1-h.y)/2*v.H+Math.min(60,Math.max(34,28+v.c.ppu*.3))]})(%d)" % s[2]); g.wait_for_timeout(500); f.drag((t[0], t[1]), (t[2], t[3]), hold=500); g.wait_for_timeout(600); ok(g.evaluate(st) == [1, 0, n - 1], 'picking the piece up again and placing it did not work'); clean(g); b.close()
def switching(p):
    b, g = start(p); play(g, painting(key='p1'), wait=1500, freeze=False); g.evaluate("(()=>{const q=snug.game;q.persist()})()"); play(g, building(g, 'lighthouse', key='p2'), wait=2000, freeze=False); g.evaluate('snug.game.persist()'); clean(g)
    for id, solid in (('p1', False), ('p2', True), ('p1', False)): g.evaluate("i=>{document.getElementById('more').click();document.querySelector(`#jump [data-j=\"${i}\"]`).click()}", id); g.wait_for_timeout(2200); ok(g.evaluate('[!!snug.game.solid,snug.game.running,snug.game.save.id]') == [solid, True, id], f'switching to {id} did not work')
    clean(g); b.close()
def layouts(p):
    N = []
    for n, k in (('phone', dict(w=390, h=780, dpr=2)), ('sideways', dict(w=844, h=390, dpr=2)), ('computer', dict(w=1440, h=860, dpr=1, touch=False))):
        for s in ('painting', 'building'): b, g = start(p, **k); play(g, painting('harvesters') if s == 'painting' else building(g, 'st-basils', 1), wait=1500); g.evaluate("for(let i=0;i<G.n;i+=2) (G.solid?put:place)(i); step(6)"); N.append(shot(g, f'{n}-{s}') and f'{n}-{s}'); clean(g); b.close()
    montage(N, 'layouts', 560)
def re_ids(): import building as B; return B.ids()
ALL = [cuts, solids, home, secrets, jigsaw, resting, switching, buildings, layouts]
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
