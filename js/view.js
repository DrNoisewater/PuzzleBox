// Everything that is drawn: table, frame, pieces, drawer lining, light and snap effects.
import * as THREE from 'three';
import { buildGeometry, THICK } from './cut.js';

const FOV = 24, LAYERS = { table: 0, tray: 1, held: 2 };

const POSE = /* glsl */`
attribute vec2 aUv; attribute vec4 aInfo;
uniform sampler2D tP; uniform sampler2D tQ; uniform vec4 uMask; uniform float uRest; uniform float uDrop; uniform float uSolid;
vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
varying vec2 vImg; varying vec3 vInfo; varying vec4 vFx; varying vec3 vTx; varying vec3 vTy; varying vec2 vLoc;
void pose(out vec3 p, out vec3 n){
  int id=int(aInfo.x+.5);
  vec4 a=texelFetch(tP,ivec2(0,id),0), b=texelFetch(tP,ivec2(1,id),0);
  vFx=texelFetch(tP,ivec2(2,id),0);
  float on=b.w>3.5?uRest:uMask[int(b.w+.5)];
  float c=cos(a.w), s=sin(a.w), cx=cos(b.x), sx=sin(b.x), cy=cos(b.y), sy=sin(b.y);
  mat3 Z=mat3(c,s,0.,-s,c,0.,0.,0.,1.);
  mat3 T=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);
  mat3 M=T*Z;
  vec4 q=vec4(0.,0.,0.,1.); if(uSolid>.5) q=texelFetch(tQ,ivec2(0,id),0);   // pieces of a building can face any way
  p=M*qrot(q,position*b.z)+a.xyz;
  n=M*qrot(q,normal);
  // A held piece casts its shadow exactly where it will land, a little wider all round, as if lit from straight above.
  if(uDrop>.5 && b.w>1.5) p.xy+=vFx.zw-(p.z-.08)*vec2(9./21.,-12./21.)+n.xy*.15;
  p*=on;
  vImg=aUv; vInfo=aInfo.yzw; vLoc=position.xy;
  vTx=normalize((modelViewMatrix*vec4(M*qrot(q,vec3(1.,0.,0.)),0.)).xyz);
  vTy=normalize((modelViewMatrix*vec4(M*qrot(q,vec3(0.,1.,0.)),0.)).xyz);
}`;

const FRAG = /* glsl */`
uniform sampler2D tImg; uniform sampler2D tDep; uniform vec2 uTexel; uniform vec2 uSize; uniform float uPaint; uniform float uPar; uniform float uSeam; uniform float uSolid; uniform float uNight;
vec3 mtl;
varying vec2 vImg; varying vec3 vInfo; varying vec4 vFx; varying vec3 vTx; varying vec3 vTy; varying vec2 vLoc;
vec2 gUv; vec2 gDx; vec2 gDy;
float hsh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 img(vec2 u){return textureGrad(tImg,u,gDx,gDy).rgb;}
float hgt(vec2 u){return dot(sqrt(img(u)),vec3(.32,.52,.16));}
vec2 dive(vec2 uv, vec3 V){
  if(uPar<.001) return uv;
  uv=.5+(uv-.5)*(1.-.075*uPar);
  vec3 Tz=normalize(cross(vTx,vTy));
  vec3 t=vec3(dot(V,vTx),dot(V,vTy),dot(V,Tz));
  float D=.17*min(uSize.x,uSize.y)*uPar;
  vec2 st=-t.xy/max(t.z,.35)*D/uSize;
  float z=0., dz=1./26., pd=0., pz=0.;
  for(int i=0;i<26;i++){
    float d=1.-texture2D(tDep,uv+st*(z-.42)).r;
    if(z>=d){ float a=z-d,b=pd-pz; z=mix(z,pz,a/max(a+b,1e-4)); break; }
    pd=d; pz=z; z+=dz;
  }
  return uv+st*(z-.42);
}`;

export class View {
  constructor(canvas, mats, share) {                    // mats: {felt, wood} images; share: a renderer another view already made
    this.canvas = canvas;
    const r = this.r = share || new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    r.setClearColor(0x2a1420, 1);
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.cam = new THREE.PerspectiveCamera(FOV, 1, .5, 400);
    this.trayCam = new THREE.PerspectiveCamera(20, 1, .5, 200);
    this.c = { x: 0, y: 0, ppu: 40, pitch: .1, yaw: 0, ox: 0, oy: 0 };  // ox, oy: where the middle of the table sits on screen, in pixels from the centre
    this.tray = null;                                   // {x,y,w,h,clipX,clipW,unit,scroll}
    this.U = {
      tP: { value: null }, uMask: { value: new THREE.Vector4(1, 0, 0, 0) }, uRest: { value: 0 }, tImg: { value: null }, tDep: { value: null },
      uTexel: { value: new THREE.Vector2(1 / 2048, 1 / 2048) }, uSize: { value: new THREE.Vector2(1, 1) }, uPaint: { value: 1 }, uPar: { value: 0 }, uSeam: { value: 1 }, uDrop: { value: 0 }, tQ: { value: null }, uSolid: { value: 0 }, uNight: { value: 0 }
    };
    this.SU = { tP: this.U.tP, uMask: { value: new THREE.Vector4(1, 0, 1, 0) }, uRest: { value: 0 }, uDrop: { value: 1 }, tQ: this.U.tQ, uSolid: this.U.uSolid };
    this.mats();
    this.scene = new THREE.Scene(); this.trayScene = new THREE.Scene();
    this.scene.environment = this.trayScene.environment = this.studio();
    this.light = this.addLight(this.scene, 2048); this.trayLight = this.addLight(this.trayScene, 1024);
    this.env = new THREE.Group(); this.scene.add(this.env);
    const tex = im => { const t = new THREE.Texture(im); t.needsUpdate = true; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
    this.felt = tex(mats.felt); this.wood = tex(mats.wood);
    this.table = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), this.feltMat(.13)); this.table.receiveShadow = true; this.env.add(this.table);
    this.trayFloor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: tex(mats.felt), color: 0xe9dccd, roughness: 1, envMapIntensity: .9 }));
    this.trayFloor.material.map.repeat.set(105, 105); this.trayFloor.receiveShadow = true; this.trayScene.add(this.trayFloor);
    this.effects();
    this.dirty = true;
  }

  studio() {                                            // a soft room with a big window: gives bevels their shine
    const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
    const add = (c, i, px, py, pz, sx, sy, sz) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); s.add(m); };
    add(0xfff9f4, .37, 0, 0, 0, 40, 40, 40);
    add(0xfffaf4, 6.0, -9, 9, 12, 9, 7, .2); add(0xdfeaff, 2.2, 12, -4, 9, .2, 12, 7); add(0xffe2c4, 1.6, 2, -13, 7, 14, .2, 5);
    const p = new THREE.PMREMGenerator(this.r), t = p.fromScene(s, .035).texture; p.dispose(); return t;
  }
  addLight(scene, size) {
    const l = new THREE.DirectionalLight(0xfff9f1, 1.98); l.castShadow = true; l.shadow.mapSize.set(size, size);
    l.shadow.bias = -.0006; l.shadow.normalBias = .018; l.shadow.radius = 3; scene.add(l, l.target); return l;
  }
  feltMat(rep) {
    const m = new THREE.MeshStandardMaterial({ map: this.felt, color: 0x5b3350, roughness: 1, envMapIntensity: .75 });
    m.onBeforeCompile = s => {
      s.uniforms.uPool = this.pool = { value: new THREE.Vector3(0, 0, 12) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvW=position.xy; vMapUv=position.xy*' + rep.toFixed(3) + ';');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; uniform vec3 uPool;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n float q=length(vW-uPool.xy)/uPool.z; diffuseColor.rgb*=mix(.34,1.12,exp(-q*q*.9));');
    };
    return m;
  }
  mats() {
    const patchV = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + POSE)
        .replace('#include <beginnormal_vertex>', 'vec3 pP; vec3 objectNormal; pose(pP,objectNormal);')
        .replace('#include <begin_vertex>', 'vec3 transformed=pP;');
    };
    const m = this.mat = new THREE.MeshStandardMaterial({ roughness: .46, metalness: 0, envMapIntensity: 1, shadowSide: THREE.DoubleSide });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.U); patchV(s);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG)
        .replace('#include <map_fragment>', /* glsl */`
          gDx=dFdx(vImg); gDy=dFdy(vImg);
          gUv=vInfo.x<.5 ? dive(vImg,normalize(vViewPosition)) : vImg;
          vec3 art=img(clamp(gUv,.001,.999)); mtl=uSolid>.5?texture2D(tDep,vImg).rgb*(1.-vInfo.x):vec3(0.);
          float fib=hsh(floor(vec2(vInfo.z*900.,vViewPosition.z*60.)));
          vec3 card=vec3(.50,.43,.36)*(.82+.3*fib);
          diffuseColor.rgb=mix(art,card,vInfo.x);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness+uPar*.12,.96,vInfo.x);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mtl.r*.92; roughnessFactor=mix(roughnessFactor,.27,mtl.r);')
        .replace('#include <normal_fragment_maps>', /* glsl */`
          if(uSolid>.5 && vInfo.x<.5){                         // relief from the painted surface, on any curve; none where it is CARVED (blue)
            float h0=hgt(vImg), hx=hgt(vImg+gDx)-h0, hy=hgt(vImg+gDy)-h0; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1);
            vec3 g=sign(dt)*(hx*r1+hy*r2)*uPaint*(1.-mtl.b); normal=normalize(abs(dt)*normal-g);
          } else
          if(vInfo.x<.5 && uPaint>.001){
            vec2 e=max(uTexel*1.1,(abs(gDx)+abs(gDy))*.55);
            float hx=hgt(gUv+vec2(e.x,0.))-hgt(gUv-vec2(e.x,0.)), hy=hgt(gUv+vec2(0.,e.y))-hgt(gUv-vec2(0.,e.y));
            normal=normalize(normal-(vTx*hx+vTy*hy)*uPaint);
          }`)
        .replace('#include <emissivemap_fragment>', /* glsl */`
          { float rim=clamp(vInfo.y,0.,1.)*(vInfo.x<.5?1.:.35);
            if(vFx.x>=0.){                                     // light running round the seam
              float p=vFx.x, s=p*1.25, a=fract(s-vInfo.z), b=fract(s-vInfo.z+.5), k=1.-smoothstep(.6,1.,p);
              float run=exp(-a*10.)+exp(-b*10.), r2=rim*rim;
              totalEmissiveRadiance+=vec3(1.,.70,.30)*(run*(1.9*r2+.55*rim)+r2*r2*.30)*k;
              totalEmissiveRadiance+=vec3(1.,.93,.75)*run*r2*r2*1.3*k;
              totalEmissiveRadiance+=(diffuseColor.rgb*.55+vec3(.06,.05,.03))*exp(-p*8.)*(1.-vInfo.x);
            }
            totalEmissiveRadiance+=vec3(1.,.60,.22)*mtl.g*uNight*1.55;
            totalEmissiveRadiance+=vec3(1.,.72,.30)*vFx.y*(pow(rim,1.2)*1.5+.05);
          }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor*=mix(.16,1.15,clamp(vInfo.y,0.,1.))*(1.-.6*vInfo.x);')
;
    };
    const d = this.dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    d.onBeforeCompile = s => { Object.assign(s.uniforms, this.SU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + POSE).replace('#include <begin_vertex>', 'vec3 transformed; vec3 nn; pose(transformed,nn);'); };
  }

  // art: {image, depth, paint}
  setPuzzle(cut, art) {
    this.clearPuzzle();
    this.cut = cut; this.h = THICK;
    const g = this.geo = buildGeometry(cut);
    this.data = new Float32Array(cut.n * 12);
    const t = this.U.tP.value = new THREE.DataTexture(this.data, 3, cut.n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true;
    const mk = scene => { const m = new THREE.Mesh(g, this.mat); m.customDepthMaterial = this.dep; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    this.pm = mk(this.scene); this.tm = mk(this.trayScene);
    const I = this.imgTex = new THREE.Texture(art.image); I.colorSpace = THREE.SRGBColorSpace; I.anisotropy = this.r.capabilities.getMaxAnisotropy(); I.needsUpdate = true;
    const D = this.depTex = new THREE.Texture(art.depth); D.generateMipmaps = false; D.minFilter = THREE.LinearFilter; D.needsUpdate = true;
    this.U.tImg.value = I; this.U.tDep.value = D; this.U.uTexel.value.set(1 / art.image.width, 1 / art.image.height);
    this.U.uSize.value.set(cut.BW, cut.BH); this.U.uPaint.value = art.paint; this.U.uPar.value = 0;
    this.board(cut, I); this.dirty = true;
  }
  clearPuzzle() {
    if (!this.cut) return;
    this.scene.remove(this.pm); this.trayScene.remove(this.tm); this.geo.dispose(); this.U.tP.value.dispose(); this.imgTex.dispose(); this.depTex.dispose();
    this.env.remove(this.bed, this.frame); this.bed.geometry.dispose(); this.bed.material.dispose(); this.frame.geometry.dispose(); this.frame.material.dispose(); this.hint(null); this.cut = null;
  }
  board(cut, I) {
    const { BW, BH } = cut, fw = this.fw = Math.max(.42, Math.max(BW, BH) * .05), H = this.fh = THICK * 1.25 + fw * .12;
    const m = new THREE.MeshStandardMaterial({ map: I, roughness: 1, envMapIntensity: .8 });
    m.onBeforeCompile = s => {
      s.uniforms.uGuide = this.guide; s.uniforms.uBed = this.bedCol; s.uniforms.uDim = { value: 1 };
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGuide; uniform vec3 uBed;')
        .replace('#include <map_fragment>', 'vec3 im=texture2D(map,vMapUv).rgb; float gl=dot(im,vec3(.3,.6,.1)); diffuseColor.rgb=mix(uBed,mix(vec3(gl),im,.7+.3*uGuide),uGuide);');
    };
    this.bed = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), m); this.bed.position.z = .004; this.bed.receiveShadow = true;
    const prof = [[0, 0], [.02, H * .78], [.10, H * .96], [.22, H], [.55, H * .9], [.7, H * 1.0], [.88, H * .96], [.98, H * .7], [1, 0]].map(p => [p[0] * fw, p[1]]);
    const P = [], T = [], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], L = 2.2 + fw * 3;
    for (let s = 0; s < 4; s++) {
      const a = C[s], b = C[(s + 1) % 4], hz = s % 2 === 0;
      for (let i = 0; i < prof.length - 1; i++) {
        const [o0, z0] = prof[i], [o1, z1] = prof[i + 1];
        const at = (c, o, z) => [c[0] * (BW / 2 + .012 + o), c[1] * (BH / 2 + .012 + o), z];
        const q = [at(a, o0, z0), at(b, o0, z0), at(b, o1, z1), at(a, o1, z1)];
        const t = (p, k) => [(hz ? p[0] : p[1]) / (L * 3.2) + s * .27, (i + k) / prof.length * .42 + s * .19];
        const ord = [0, 2, 1, 0, 3, 2];
        for (const n of ord) { P.push(...q[n]); T.push(...t(q[n], n > 1 ? 1 : 0)); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.computeVertexNormals();
    this.frame = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.wood, color: 0xffffff, roughness: .42, envMapIntensity: 1.1 })); this.frame.castShadow = this.frame.receiveShadow = true;
    this.env.add(this.bed, this.frame);
  }
  gild(level) {                                          // the finished frame shows how it was done: walnut, silver or gold
    const m = this.frame.material, G = { classic: [0xc9ccd3, 0xffffff], expert: [0xe9b64c, 0xfff0c8] }[level]; if (!G) return;
    m.map = null; m.color.setHex(G[0]); m.metalness = .85; m.roughness = .34; m.envMapIntensity = 1.15; m.needsUpdate = true; this.dirty = true;
  }
  guide = { value: .22 }; bedCol = { value: new THREE.Color(0x2c1826) };
  setMat(hex) { const c = new THREE.Color(hex); this.table.material.color.copy(c); this.bedCol.value.copy(c).multiplyScalar(.34); this.dirty = true; }

  effects() {
    const N = this.dn = 260, g = new THREE.BufferGeometry(); this.dust = { p: new Float32Array(N * 3), v: new Float32Array(N * 3), a: new Float32Array(N * 2), i: 0, live: 0 };
    g.setAttribute('position', new THREE.BufferAttribute(this.dust.p, 3)); g.setAttribute('aA', new THREE.BufferAttribute(this.dust.a, 2)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.dustU = { uPx: { value: 1 } };
    const sm = (v, f, u) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
    this.dustM = new THREE.Points(g, sm('attribute vec2 aA; varying float vA; uniform float uPx; void main(){vA=aA.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=aA.x>0.?max(2.,aA.y*uPx*(.4+.6*aA.x)):0.;}',
      'varying float vA; void main(){float d=length(gl_PointCoord-.5)*2.; float k=pow(max(0.,1.-d),1.8)+.6*smoothstep(.35,.0,d); gl_FragColor=vec4(vec3(1.,.82,.5)*k*min(1.,vA*2.),1.);}', this.dustU));
    this.dustM.frustumCulled = false; this.dustM.visible = false; this.scene.add(this.dustM);
    this.halos = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sm('varying vec2 v; void main(){v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec2 v; uniform float uT; void main(){float r=length(v), w=mix(.16,.05,uT), c=mix(.25,.9,1.-pow(1.-uT,3.)); float ring=exp(-pow((r-c)/w,2.)); float core=exp(-r*r*6.)*(1.-uT); float k=(ring*.5+core*.42)*pow(1.-uT,1.6); gl_FragColor=vec4(vec3(1.,.80,.48)*k,1.);}', { uT: { value: 1 } })); m.visible = false; m.renderOrder = 5; this.scene.add(m); return m; });
    this.hi = 0;
  }
  burst(x, y, z, size, n = 22) {
    const h = this.halos[this.hi++ % 4]; h.visible = true; h.position.set(x, y, z + .05); h.scale.setScalar(size * 3.4); h.material.uniforms.uT.value = 0;
    const D = this.dust;
    for (let k = 0; k < n; k++) {
      const i = D.i++ % this.dn, a = Math.random() * 6.283, s = .8 + Math.random() * 2.6, r = size * (.42 + Math.random() * .12);
      D.p.set([x + Math.cos(a) * r, y + Math.sin(a) * r, z], i * 3); D.v.set([Math.cos(a) * s * size, Math.sin(a) * s * size, 1.5 + Math.random() * 3], i * 3); D.a.set([1, .045 + Math.random() * .085], i * 2);
    }
    D.live = 1.4; this.dustM.visible = true; this.dirty = true;
  }
  stepFx(dt) {
    let on = false;
    for (const h of this.halos) if (h.visible) { const u = h.material.uniforms.uT; u.value += dt * 1.7; if (u.value >= 1) h.visible = false; on = true; }
    const D = this.dust;
    if (D.live > 0) {
      D.live -= dt; on = true; const f = Math.exp(-dt * 2.6);
      for (let i = 0; i < this.dn; i++) if (D.a[i * 2] > 0) {
        D.a[i * 2] = Math.max(0, D.a[i * 2] - dt * (.8 + (i % 5) * .12)); const j = i * 3;
        D.v[j] *= f; D.v[j + 1] *= f; D.v[j + 2] = D.v[j + 2] * f - dt * 3.2; D.p[j] += D.v[j] * dt; D.p[j + 1] += D.v[j + 1] * dt; D.p[j + 2] = Math.max(.02, D.p[j + 2] + D.v[j + 2] * dt);
      }
      this.dustM.geometry.attributes.position.needsUpdate = this.dustM.geometry.attributes.aA.needsUpdate = true;
      if (D.live <= 0) { this.dustM.visible = false; D.a.fill(0); }
    }
    if (this.hintM) { this.hintT += dt; this.hintM.material.opacity = .45 + .4 * Math.sin(this.hintT * 5); on = true; if (this.hintEnd && this.hintT > this.hintEnd) this.hint(null); }
    if (on) this.dirty = true;
    return on;
  }
  hint(ids, keep) {                                      // glowing outline of one empty slot, or of several
    if (this.hintM) { this.scene.remove(this.hintM); this.hintM.geometry.dispose(); this.hintM = null; this.dirty = true; }
    if (ids == null) return; if (!Array.isArray(ids)) ids = [ids];
    const V = [], I = [];
    for (const i of ids) {
      const p = this.cut.pieces[i], o = p.out, n = o.length, s = V.length / 3;
      o.forEach((q, k) => { const a = o[(k + n - 1) % n], b = o[(k + 1) % n]; let x = b[1] - a[1], y = a[0] - b[0]; const l = Math.hypot(x, y) || 1; x /= l; y /= l; V.push(p.x + q[0], p.y + q[1], .03, p.x + q[0] - x * .07, p.y + q[1] - y * .07, .03); const j = (k + 1) % n; I.push(s + k * 2, s + j * 2, s + j * 2 + 1, s + k * 2, s + j * 2 + 1, s + k * 2 + 1); });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I);
    this.hintM = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffc25e, transparent: true, side: THREE.DoubleSide, depthTest: false })); this.hintT = 0; this.hintEnd = keep || 0; this.scene.add(this.hintM); this.dirty = true;
  }

  // ---- camera -------------------------------------------------------------
  size(w, h) {
    this.w = w; this.H = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.aim(); this.dirty = true;
  }
  aim() {
    const c = this.c, d = this.dist = this.H / (2 * Math.tan(FOV * Math.PI / 360) * c.ppu);
    this.cam.aspect = this.w / this.H; this.cam.near = Math.max(.3, d * .2); this.cam.far = d * 3 + 60; this.cam.setViewOffset(this.w, this.H, -c.ox, -c.oy, this.w, this.H);
    this.cam.up.set(0, 1, 0);
    this.cam.position.set(c.x + d * Math.sin(c.yaw) * Math.cos(c.pitch), c.y - d * Math.sin(c.pitch), d * Math.cos(c.yaw) * Math.cos(c.pitch)); this.cam.lookAt(c.x, c.y, 0); this.cam.updateMatrixWorld();
    // the shadow map covers just what is in view, so shadows stay sharp when zoomed in
    const R = Math.hypot(this.w, this.H) / c.ppu * .56 + 2; this.fitLight(this.light, c.x - c.ox / c.ppu, c.y + c.oy / c.ppu, Math.min(R, 60));
    this.dustU.uPx.value = c.ppu * this.dpr;
  }
  fitLight(l, x, y, R) {
    const s = l.shadow.camera, t = 2 * R / l.shadow.mapSize.x; x = Math.round(x / t) * t; y = Math.round(y / t) * t;
    l.target.position.set(x, y, 0); l.position.set(x - 9, y + 12, 21); l.target.updateMatrixWorld();
    if (s.right !== R) { s.left = s.bottom = -R; s.right = s.top = R; s.near = 1; s.far = 60; s.updateProjectionMatrix(); }
    l.shadow.normalBias = .008 + t * .8; l.shadow.radius = Math.min(4, Math.max(1.2, .055 / t));
  }
  ray(sx, sy, z) {
    const v = (this._v ||= new THREE.Vector3()).set(sx / this.w * 2 - 1, 1 - sy / this.H * 2, .5).unproject(this.cam), p = this.cam.position;
    const k = (z - p.z) / (v.z - p.z); return [p.x + (v.x - p.x) * k, p.y + (v.y - p.y) * k];
  }
  project(x, y, z) { const v = (this._w ||= new THREE.Vector3()).set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.H]; }

  setTray(t) {                                          // screen rectangle of the drawer, in CSS pixels; null hides it
    this.tray = t; if (!t) return;
    const D = 30, c = this.trayCam, hu = t.h / t.unit; c.fov = 2 * Math.atan(hu / 2 / D) * 180 / Math.PI; c.aspect = t.w / t.h; c.near = 5; c.far = 60; c.updateProjectionMatrix();
    t.cx = t.w / t.unit / 2; t.cy = -t.scroll / t.unit - hu / 2; c.position.set(t.cx, t.cy, D); c.lookAt(t.cx, t.cy, 0); c.updateMatrixWorld();
    this.fitLight(this.trayLight, t.cx, t.cy, Math.hypot(t.w, t.h) / t.unit * .56 + 1);
  }

  draw() {
    const r = this.r, m = this.U.uMask.value, s = this.SU.uMask.value;
    if (this.U.tP.value) this.U.tP.value.needsUpdate = true;
    if (this.pool) this.pool.value.set(this.c.x * .6, this.c.y * .6, Math.max(this.w, this.H) / this.c.ppu * .62);
    r.setClearColor(this.bg ?? 0x2a1420, 1); r.setScissorTest(false); r.setViewport(0, 0, this.w, this.H); r.clear();
    this.env.visible = true; if (this.pm) this.pm.visible = true;
    m.set(1, 0, 0, 0); s.set(1, 0, 1, 0); r.shadowMap.needsUpdate = true;
    r.render(this.scene, this.cam);
    const t = this.tray;
    if (t && t.clipW > 0 && this.tm) {
      r.setScissorTest(true); r.setViewport(t.x, this.H - t.y - t.h, t.w, t.h); r.setScissor(t.clipX, this.H - t.y - t.h, t.clipW, t.h); r.clear(true, true, false);
      m.set(0, 1, 0, 0); s.set(0, 1, 0, 0); r.shadowMap.needsUpdate = true; r.render(this.trayScene, this.trayCam); r.setScissorTest(false); r.setViewport(0, 0, this.w, this.H);
    }
    if (this.holding || this.resting) {
      r.clearDepth(); this.env.visible = false; const vis = [this.dustM.visible, this.hintM]; this.dustM.visible = false; const hv = this.halos.map(h => h.visible); this.halos.forEach(h => h.visible = false); if (this.hintM) this.hintM.visible = false;
      m.set(0, 0, 1, 0); this.U.uRest.value = 1; r.shadowMap.needsUpdate = false; r.render(this.scene, this.cam); this.U.uRest.value = 0;
      this.env.visible = true; this.dustM.visible = vis[0]; this.halos.forEach((h, i) => h.visible = hv[i]); if (this.hintM) this.hintM.visible = true;
    }
    this.dirty = false;
  }
}
export { LAYERS };
