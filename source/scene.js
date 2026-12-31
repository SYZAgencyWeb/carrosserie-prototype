// Scène 3D : la voiture sous les néons, la réparation au défilement et le choix de teinte.
// Pour reconstruire 3d/scene.js après une modification, voir LISEZMOI.md.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Positions de la caméra. s = repère dans la page (data-scene), dx/dy = décalage de la voiture à l'écran.
const PLANS = [
  { s: 0, pos: V(4.5, 0.96, 6.15), vise: V(0, 0.5, 0.2), fov: 31, dx: 0.2, dy: 0.05, mdx: 0, mdy: 0.13, recul: 1.75 },
  { s: 1, pos: V(5.6, 0.62, 1.6), vise: V(0, 0.55, 0.2), fov: 30, dx: 0, dy: 0.12, mdx: 0, mdy: 0.2, recul: 1.7 },
  { s: 2, pos: V(4.0, 1.0, 1.75), vise: V(1.0, 0.56, 0.3), fov: 29, dx: 0.2, dy: 0, mdx: 0, mdy: -0.17, recul: 1.35 },
  { s: 3, pos: V(3.7, 0.8, -0.35), vise: V(1.0, 0.56, 0.25), fov: 29, dx: 0.2, dy: 0, mdx: 0, mdy: -0.17, recul: 1.35 },
  { s: 4, pos: V(4.5, 0.95, 0.9), vise: V(1.0, 0.56, 0.25), fov: 31, dx: 0.2, dy: 0, mdx: 0, mdy: -0.17, recul: 1.35 },
  { s: 5, pos: V(4.7, 1.0, 2.5), vise: V(1.0, 0.56, 0.3), fov: 32, dx: 0.2, dy: 0, mdx: 0, mdy: -0.17, recul: 1.4 },
  { s: 6, pos: V(5.0, 1.15, -4.2), vise: V(0, 0.5, 0.2), fov: 33, dx: 0.17, dy: 0, mdx: 0, mdy: -0.17, recul: 1.6 }
];

// État de la peinture selon le repère s
function etatPour(s) {
  return {
    bosse: doux(1.35, 1.8, s) * (1 - doux(2.3, 2.85, s)),
    raye: doux(1.35, 1.8, s),
    nu: doux(2.5, 3.0, s),
    appret: doux(3.3, 3.95, s),
    peint: doux(4.25, 4.95, s),
    vernis: doux(5.25, 5.95, s)
  };
}

const uni = {
  uBosse: { value: 0 }, uRaye: { value: 0 }, uNu: { value: 0 }, uAppret: { value: 0 },
  uPeint: { value: 0 }, uVernis: { value: 0 }, uEchelle: { value: 1 }, CENTRE: { value: V(1.05, 0.6, 0.3) }
};

const COMMUN = /* glsl */`
uniform float uBosse,uRaye,uNu,uAppret,uPeint,uVernis,uEchelle;
varying vec3 vP;
uniform vec3 CENTRE;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cote(vec3 p){return smoothstep(.55,.75,p.x);}
float g2(vec2 q,vec2 r){q/=r;return exp(-dot(q,q));}
// profondeur de la tôle enfoncée, en mètres
float creux(vec3 p){vec2 q=p.zy-CENTRE.zy;
 q+=(vec2(n3(p*7.),n3(p*7.+9.))-.5)*.07;
 float f=.072*g2(q,vec2(.3,.16))+.034*g2(q-vec2(-.27,-.06),vec2(.12,.1))+.03*g2(q-vec2(.3,.07),vec2(.13,.07));
 f+=.016*g2(q-vec2(0.,.03),vec2(.42,.02));
 f-=.014*g2(q-vec2(.02,.2),vec2(.36,.035));
 return f*cote(p)*uBosse;}
`;

function peinture(mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + COMMUN)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vP=(modelMatrix*vec4(position,1.)).xyz; vP.y=abs(vP.y);
        transformed-=normalize(objectNormal)*creux(vP)/uEchelle;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + COMMUN + `
        float kRug,kVern,kMetal,kPail;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        kRug=roughness;kVern=1.;kMetal=metalness;kPail=1.;
        {vec3 base=diffuseColor.rgb;vec2 q=vP.zy-CENTRE.zy;float c=cote(vP);
        float br=n3(vP*9.)*.6+n3(vP*23.)*.4;
        float r=length(q*vec2(1.,1.35))+(br-.5)*.06+(n3(vP*3.1)-.5)*.26;
        if(c>0.&&uVernis<1.&&uRaye>0.){
          // rayures du choc
          float zone=g2(q,vec2(.42,.17));
          float tr=n3(vec3(q.x*2.2+q.y*3.,q.y*150.,1.))*.65+n3(vec3(q.x*7.,q.y*330.,4.))*.35;
          float ray=smoothstep(.73-.33*zone,.8-.3*zone,tr)*smoothstep(.12,.5,zone)*c*uRaye;
          float prof=smoothstep(.55,.95,zone)*smoothstep(.5,.7,br+.12)*c*uRaye;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.45),ray);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.2,.21),prof*.75);
          float s0=max(ray,prof);kRug=mix(kRug,.62,s0);kVern=1.-s0;kPail=1.-s0;
          // ponçage : auréoles des couches, puis tôle et mastic
          float R=.62*uNu, e=R-r;
          float p1=smoothstep(0.,.02,e)*c, p2=smoothstep(.07,.1,e)*c, p3=smoothstep(.15,.17,e)*c, p4=smoothstep(.36,.42,e+(br-.5)*.1)*c;
          float strie=n3(vec3(vP.z*60.+vP.y*220.,vP.y*60.-vP.z*190.,2.));
          diffuseColor.rgb=mix(diffuseColor.rgb,base*.55+.05,p1);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.51,.53),p2);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.52,.55)*(.8+.35*strie),p3);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.47,.33)*(.9+.15*strie),p4);
          kRug=mix(kRug,.55,p1);kRug=mix(kRug,.38+.15*strie,p3);kRug=mix(kRug,.8,p4);
          kMetal=mix(kMetal,0.,p1);kMetal=mix(kMetal,.85,p3);kMetal=mix(kMetal,0.,p4);
          kVern*=1.-p1;kPail*=1.-p1;
          // apprêt gris mat
          float a=smoothstep(0.,.14,1.42*uAppret-r)*c;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.37,.385),a);
          kRug=mix(kRug,.72,a);kMetal=mix(kMetal,0.,a);kVern*=1.-a;kPail*=1.-a;
          // teinte puis vernis : balayage de l'avant vers l'arrière
          float fin=1.75-vP.z+(br-.5)*.22;
          float t=smoothstep(0.,.3,3.6*uPeint-fin);
          diffuseColor.rgb=mix(diffuseColor.rgb,base,t);kMetal=mix(kMetal,metalness,t);
          kRug=mix(kRug,.5,t);kPail=mix(kPail,.6,t);
          float v=smoothstep(0.,.1,3.6*uVernis-fin);
          kVern=mix(kVern,1.,v);kRug=mix(kRug,roughness,v);kPail=mix(kPail,1.,v);
        }}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kRug;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kMetal;')
      .replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
        if(uBosse>.001&&cote(vP)>0.){float d=.006;float f0=creux(vP);
          vec3 g=vec3(0.,creux(vP+vec3(0,d,0))-f0,creux(vP+vec3(0,0,d))-f0)/d;
          vec3 gv=mat3(viewMatrix)*g;
          vec3 nn=normalize(normal+(gv-dot(gv,normal)*normal));normal=nn;clearcoatNormal=nn;}
        {float net=1.-smoothstep(.0012,.006,length(fwidth(vP)));
          vec3 cel=floor(vP*520.);normal=normalize(normal+(vec3(h3(cel),h3(cel+7.),h3(cel+13.))-.5)*.13*net*kPail);}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        material.clearcoat*=kVern;`);
  };
  return mat;
}

function arretesHex(rayon, nx, nz) {
  const vus = new Set(), a = [];
  for (let i = -nx; i <= nx; i++) for (let j = -nz; j <= nz; j++) {
    const cx = i * rayon * Math.sqrt(3) + (j & 1 ? rayon * Math.sqrt(3) / 2 : 0), cz = j * rayon * 1.5;
    for (let k = 0; k < 6; k++) {
      const p = n => [cx + rayon * Math.sin(n * Math.PI / 3), cz + rayon * Math.cos(n * Math.PI / 3)];
      const [x1, z1] = p(k), [x2, z2] = p(k + 1);
      const cle = [Math.round((x1 + x2) * 50), Math.round((z1 + z2) * 50)].join();
      if (vus.has(cle)) continue; vus.add(cle);
      a.push({ x: (x1 + x2) / 2, z: (z1 + z2) / 2, r: Math.atan2(x2 - x1, z2 - z1) });
    }
  }
  return a;
}
function neons(aretes, long, ep, mat) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(ep, ep * 0.6, long), mat, aretes.length), o = new THREE.Object3D();
  aretes.forEach((e, i) => { o.position.set(e.x, 0, e.z); o.rotation.y = e.r; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(1, 1, 1)); });
  m.frustumCulled = false; return m;
}

function studio(rendu) {
  // Décor invisible qui se reflète dans la carrosserie
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(0.018, 0.018, 0.021);
  const b = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide });
  const hex = neons(arretesHex(0.95, 3, 4), 0.86, 0.085, b('#f4f7ff', 17)); hex.position.y = 2.7; sc.add(hex);
  const plan = (w, h, x, y, z, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.lookAt(0, 0.5, 0); sc.add(p); };
  plan(9, 0.28, 7, 1.5, 0, b('#eef3ff', 5)); plan(9, 0.28, -7, 1.5, 0, b('#eef3ff', 5));
  plan(9, 1.6, 8, 3.1, 0, b('#c9d4ea', 0.5)); plan(9, 1.6, -8, 3.1, 0, b('#c9d4ea', 0.5));
  plan(5, 0.5, 0, 1.9, 9, b('#ffffff', 3)); plan(5, 0.5, 0, 1.9, -9, b('#ffffff', 3));
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), b('#2a2b31', 0.3)); sol.rotation.x = -Math.PI / 2; sol.position.y = -0.4; sc.add(sol);
  const cible = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType });
  const cam = new THREE.CubeCamera(0.1, 60, cible); cam.position.set(0, 0.75, 0.2); cam.update(rendu, sc);
  const pm = new THREE.PMREMGenerator(rendu), env = pm.fromCubemap(cible.texture).texture;
  pm.dispose(); cible.dispose(); return env;
}

export async function demarrer({ toile, couleur = '#0a3cff', donnees, petit = false, calme = false, figer = false }) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: figer });
  rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1;
  const scene = new THREE.Scene(), FOND = new THREE.Color('#19191d');
  scene.background = FOND; scene.fog = new THREE.Fog(FOND, 9, 20);
  scene.environment = studio(rendu);
  const cam = new THREE.PerspectiveCamera(31, 1, 0.1, 60);

  // matières
  const M = (c, metalness, roughness, plus = {}) => new THREE.MeshStandardMaterial({ color: c, metalness, roughness, vertexColors: true, ...plus });
  const teinte = new THREE.Color(couleur);
  const p1 = peinture(new THREE.MeshPhysicalMaterial({ color: teinte, metalness: 0.62, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.025, vertexColors: true }));
  const p2 = new THREE.MeshPhysicalMaterial({ color: '#0b0b0d', metalness: 0.3, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.08, vertexColors: true });
  const verre = new THREE.MeshPhysicalMaterial({ color: '#08090b', metalness: 0, roughness: 0.03, transparent: true, opacity: 0.72, envMapIntensity: 1.2, depthWrite: false });
  const interieur = new THREE.MeshStandardMaterial({ color: teinte, roughness: 0.7, metalness: 0, vertexColors: true });
  const lum = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) });
  const phares = lum('#ffffff', 2.2), feux = lum('#ff1a12', 1.6);
  const MAT = {
    'Paint 1 Carmine': p1, 'Paint 2 Carmine': p2, Glass: verre, Noir: M('#101012', 0.2, 0.6), Mechanical: M('#1a1a1d', 0.5, 0.6),
    'Interior 1': M('#161618', 0, 0.8), 'Interior 3 Carmine': interieur, 'Panel Sides': M('#1c1c1f', 0.3, 0.6), Dashboard: M('#0c0c0e', 0, 0.4),
    Hardware: M('#8f9299', 1, 0.3), License: M('#101012', 0, 0.6), Signallight: lum('#7a2a00', 0.6), Brakelight: feux, Headlight: phares,
    Mirror: M('#c8ccd4', 1, 0.05), Rim1: M('#4a4c52', 0.9, 0.3, { envMapIntensity: 2 }), Rim2: M('#d5d8de', 1, 0.22, { envMapIntensity: 1.8 }), Brake: interieur, Disc: M('#8a8d93', 1, 0.35),
    Tireside: M('#1b1b1e', 0, 0.75, { envMapIntensity: 1.8 }), Tiretread: M('#19191b', 0, 0.9, { envMapIntensity: 1.8 })
  };

  const oct = Uint8Array.from(atob(donnees), c => c.charCodeAt(0));
  const gltf = await new GLTFLoader().parseAsync(oct.buffer, '');
  const auto = gltf.scene; auto.updateMatrixWorld(true);
  auto.traverse(o => {
    if (!o.isMesh) return; const n = o.material.name;
    o.material = MAT[n] || MAT.Noir; o.frustumCulled = false;
    if (n === 'Glass') o.renderOrder = 5;
    if (n === 'Paint 1 Carmine') uni.uEchelle.value = o.getWorldScale(V(0, 0, 0)).x;
  });
  scene.add(auto);

  // plafond de néons
  const aretes = arretesHex(0.95, 3, 4), matNeon = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: true });
  const plafond = neons(aretes, 0.88, 0.05, matNeon); plafond.position.y = 2.75; scene.add(plafond);

  // sol mouillé : reflet = voiture retournée sous un plancher translucide
  if (!petit) {
    const g = new THREE.Group(); g.scale.y = -1; g.add(auto.clone()); scene.add(g);
    const pl = neons(aretes, 0.88, 0.05, matNeon); pl.position.y = -2.75; scene.add(pl); plafond.userData.double = pl;
  }
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({
    transparent: true, uniforms: { c: { value: FOND }, base: { value: petit ? 1 : 0.8 } },
    vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 c;uniform float base;
      void main(){vec2 q=abs(p.xz-vec2(0.,.24))-vec2(.82,1.75);float d=length(max(q,0.))+min(max(q.x,q.y),0.);
      float o=1.-smoothstep(-.35,.6,d);float l=exp(-dot(p.xz,p.xz)*.045);
      vec3 k=mix(c,vec3(.035,.035,.041),l)*(1.-.93*o);
      gl_FragColor=vec4(k,mix(base,1.,max(o*.8,smoothstep(3.,9.,length(p.xz)))));
      #include <colorspace_fragment>
      }` }));
  sol.rotation.x = -Math.PI / 2; sol.renderOrder = 1; sol.position.y = 0.001; scene.add(sol);

  // brume du pistolet
  const NB = petit ? 160 : 380, bp = new Float32Array(NB * 3), bg = [];
  for (let i = 0; i < NB; i++) bg.push([Math.random(), Math.random(), Math.random(), Math.random()]);
  const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const rond = document.createElement('canvas'); rond.width = rond.height = 64;
  { const x = rond.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); }
  const bMat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(rond), color: teinte, size: 0.13, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const brume = new THREE.Points(bGeo, bMat); brume.frustumCulled = false; brume.renderOrder = 6; scene.add(brume);
  function majBrume(e, t) {
    const actif = (x) => borne(Math.sin(Math.PI * x) * 1.6);
    const a = actif(e.appret) * (e.peint ? 0 : 1), b = actif(e.peint), v = Math.max(a, b);
    brume.visible = v > 0.01; if (!brume.visible) return;
    bMat.opacity = v * 0.16; if (b > a) bMat.color.copy(teinte).lerp(new THREE.Color('#fff'), 0.15); else bMat.color.set('#9a9ca3');
    const zf = b > a ? 1.75 - 3.6 * e.peint : 1.1 - 1.7 * e.appret;
    bg.forEach((r, i) => { const w = (r[3] + t * 0.55) % 1; bp[i * 3] = 1.9 - w * 0.75; bp[i * 3 + 1] = 0.62 + (r[0] - 0.5) * (0.12 + w * 0.8); bp[i * 3 + 2] = zf + (r[1] - 0.5) * (0.12 + w * 0.7); });
    bGeo.attributes.position.needsUpdate = true;
  }

  // caméra
  let L = 1, H = 1, tour = 0, tourVise = 0;
  const pos = V(0, 0, 0), vise = V(0, 0, 0);
  function cadrer(s, angle = 0) {
    let i = 0; while (i < PLANS.length - 2 && s > PLANS[i + 1].s) i++;
    const a = PLANS[i], b = PLANS[i + 1], t = doux(0, 1, borne((s - a.s) / (b.s - a.s))), m = (k) => a[k] + (b[k] - a[k]) * t;
    // chemin en arc autour de la voiture, pour ne jamais la traverser
    vise.lerpVectors(a.vise, b.vise, t);
    const A = a.pos.clone().sub(a.vise), B = b.pos.clone().sub(b.vise), ra = Math.hypot(A.x, A.z), rb = Math.hypot(B.x, B.z);
    const ta = Math.atan2(A.x, A.z), tb = Math.atan2(B.x, B.z), ang = ta + (tb - ta) * t + angle, ry = ra + (rb - ra) * t;
    pos.set(Math.sin(ang) * ry, A.y + (B.y - A.y) * t, Math.cos(ang) * ry);
    const etroit = L / H < 1.05; pos.multiplyScalar(etroit ? m('recul') : Math.max(1, 1.5 / (L / H))).add(vise);
    if (etroit) pos.y = Math.max(pos.y * 0.85, 0.5);
    cam.position.copy(pos); cam.fov = m('fov'); cam.aspect = L / H; cam.lookAt(vise);
    matNeon.color.setScalar(etroit ? 0.13 : 1);
    const dx = m(etroit ? 'mdx' : 'dx'), dy = m(etroit ? 'mdy' : 'dy');
    cam.setViewOffset(L, H, -dx * L, -dy * H, L, H);
  }
  function appliquer(e) {
    uni.uBosse.value = e.bosse; uni.uRaye.value = e.raye; uni.uNu.value = e.nu;
    uni.uAppret.value = e.appret; uni.uPeint.value = e.peint; uni.uVernis.value = e.vernis;
  }
  function taille() {
    L = toile.clientWidth || 1; H = toile.clientHeight || 1;
    rendu.setPixelRatio(Math.min(devicePixelRatio || 1, petit ? 1.6 : 1.75)); rendu.setSize(L, H, false); sale = true;
  }

  // repères de la page
  const reperes = [...document.querySelectorAll('[data-scene]')];
  function repere() {
    const c = innerHeight / 2; let av = null, ap = null;
    for (const el of reperes) { const r = el.getBoundingClientRect(), y = r.top + r.height / 2, s = +el.dataset.scene; if (y <= c) av = { y, s }; else { ap = { y, s }; break; } }
    if (!av) return ap ? ap.s : 0; if (!ap) return av.s;
    return av.s + (ap.s - av.s) * (c - av.y) / (ap.y - av.y);
  }

  let sale = true, visible = true, sLisse = repere(), t0 = performance.now(), prec = t0, allume = calme || figer ? 1 : 0, vivant = !figer;
  const blanc = new THREE.Color();
  function allumer(k) {
    // les néons s'allument l'un après l'autre à l'arrivée
    for (const m of [plafond, plafond.userData.double]) if (m) {
      aretes.forEach((e, i) => { const ret = ((i * 37) % 100) / 100 * 0.6, x = borne((k - ret) / 0.4), clign = x > 0 && x < 0.55 ? (Math.sin(x * 60) > 0 ? 0.9 : 0.1) : x; m.setColorAt(i, blanc.setScalar(0.04 + 0.96 * clign)); });
      m.instanceColor.needsUpdate = true;
    }
    scene.environmentIntensity = 0.02 + 0.5 * doux(0.15, 1, k);
  }
  function boucle(t) {
    if (!vivant) return; requestAnimationFrame(boucle);
    const reel = (t - prec) / 1000, dt = Math.min(0.05, reel); prec = t; if (!visible) return;
    const s = repere(), k = 1 - Math.exp(-dt * (calme ? 40 : 7));
    if (Math.abs(s - sLisse) > 0.0004) { sLisse += (s - sLisse) * k; sale = true; }
    if (Math.abs(tourVise - tour) > 0.0005) { tour += (tourVise - tour) * k; sale = true; }
    if (allume < 1) { allume = Math.min(1, allume + Math.min(0.25, reel) / 1.4); allumer(allume); sale = true; }
    const accueil = 1 - doux(0.05, 0.9, sLisse), respire = calme ? 0 : Math.sin((t - t0) / 4200) * 0.1 * accueil;
    if (accueil > 0 && !calme) sale = true;
    const e = etatPour(sLisse); if (e.appret % 1 || e.peint % 1) sale = true;
    if (!sale) return; sale = false;
    appliquer(e); majBrume(e, t / 1000); cadrer(sLisse, respire + tour * accueil); rendu.render(scene, cam);
  }
  new IntersectionObserver(x => { visible = x[0].isIntersecting; sale = true; }).observe(toile);
  new ResizeObserver(taille).observe(toile); taille(); allumer(allume);
  if (vivant) { cadrer(sLisse); appliquer(etatPour(sLisse)); await rendu.compileAsync(scene, cam); requestAnimationFrame(boucle); }

  return {
    teinter(c) { teinte.set(c); p1.color.set(c); interieur.color.set(c); sale = true; },
    tourner(d) { tourVise += d; },
    // sert à fabriquer les images fixes du site
    photo({ centre = [1.05, 0.6, 0.3], w, h, pos: P, vise: C, fov = 30, etat = {}, qualite = 0.84, dx = 0, dy = 0, neon = true }) {
      vivant = false; rendu.setPixelRatio(1); rendu.setSize(w, h, false);
      appliquer({ bosse: 0, raye: 0, nu: 0, appret: 0, peint: 0, vernis: 0, ...etat }); majBrume({ appret: 0, peint: 0 }, 0);
      uni.CENTRE.value.set(...centre); plafond.visible = neon; matNeon.color.setScalar(1); cam.clearViewOffset(); cam.position.set(...P); cam.fov = fov; cam.aspect = w / h; cam.lookAt(...C);
      if (dx || dy) cam.setViewOffset(w, h, -dx * w, -dy * h, w, h); cam.updateProjectionMatrix();
      rendu.render(scene, cam); return toile.toDataURL('image/webp', qualite);
    },
    plan(s, w, h, q) { L = w; H = h; vivant = false; rendu.setPixelRatio(1); rendu.setSize(w, h, false); cadrer(s); const e = etatPour(s); appliquer(e); majBrume(e, 0.3); rendu.render(scene, cam); return toile.toDataURL('image/webp', q || 0.84); }
  };
}
