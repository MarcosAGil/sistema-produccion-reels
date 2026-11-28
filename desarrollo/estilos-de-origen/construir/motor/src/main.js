// El motor del estilo construir: three.js con luz de verdad. Un cielo con nubes que también ilumina (entorno con
// PMREMGenerator), un sol con sombras suaves, niebla de aire, oclusión ambiental (GTAO) en las esquinas, ACES y un
// grano fino. Los planos son los SHOTS de shots.js (el contrato de la carpeta: renderAt, SHOT_SPANS, ready).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SHOTS, DURATION, FADES } from './shots.js';
import { U } from './materiales.js';

const qs = new URLSearchParams(location.search);
export const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);

// ---------- el cielo: degradado, el brillo del sol y nubes ----------
export const CIELO = { cenit: '#4f86c6', medio: '#8db6dc', horizonte: '#dfe9ee', suelo: '#6f7d5a', sol: '#fff1d8' };
function materialCielo({ nubes = true } = {}) {
  const c = (h) => new THREE.Color(h);
  return new THREE.ShaderMaterial({
    uniforms: { cenit: { value: c(CIELO.cenit) }, medio: { value: c(CIELO.medio) }, horizonte: { value: c(CIELO.horizonte) },
      suelo: { value: c(CIELO.suelo) }, colSol: { value: c(CIELO.sol) }, uSol: U.uSol, uNubes: { value: nubes ? 1 : 0 }, uLuz: { value: 1 } },
    vertexShader: `varying vec3 vD; void main(){ vD = (modelMatrix*vec4(position,1.)).xyz - cameraPosition; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 cenit, medio, horizonte, suelo, colSol, uSol; uniform float uNubes, uLuz; varying vec3 vD;
      float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
      float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++){ s += vn(p)*a; p = p*2.02 + 3.7; a *= .5; } return s; }
      void main(){
        vec3 d = normalize(vD); float y = d.y;
        vec3 col = y > 0. ? mix(mix(horizonte, medio, smoothstep(0.0, 0.18, y)), cenit, smoothstep(0.15, 0.85, y)) : mix(horizonte, suelo, smoothstep(0., -0.1, y));
        vec3 s = normalize(uSol); float cs = max(dot(d, s), 0.);
        col += colSol * (pow(cs, 600.) * 6. + pow(cs, 24.) * 0.25 + pow(cs, 4.) * 0.06);
        if (uNubes > 0. && y > 0.0) {
          vec2 p = d.xz / (y + 0.12) * 1.6;
          float n = fb(p + vec2(3.1, 1.7)); float n2 = fb(p*2.3 - 5.);
          float nube = smoothstep(0.5, 0.78, n) * smoothstep(0.0, 0.12, y);
          vec3 cn = mix(vec3(0.82, 0.85, 0.9), vec3(1.0, 0.99, 0.97), smoothstep(0.4, 0.8, n2) + cs*0.3);
          col = mix(col, cn, nube * 0.85);
        }
        gl_FragColor = vec4(col * uLuz, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
}

// el entorno que ilumina (el cielo sin nubes y un suelo verde), una vez
const pmrem = new THREE.PMREMGenerator(renderer);
let envTex = null;
function entorno() {
  if (envTex) return envTex;
  const es = new THREE.Scene();
  const m = materialCielo({ nubes: false }); m.toneMapped = false;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), m));
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(48, 48), new THREE.MeshBasicMaterial({ color: 0x4d5a36 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -2; es.add(suelo);
  envTex = pmrem.fromScene(es, 0.02, 0.1, 200).texture;
  return envTex;
}

// Un escenario: el cielo, el sol con sombras suaves, el entorno y la niebla del aire.
//   sol: [x, y, z] de dónde viene la luz; sombra: metros que cubre la sombra alrededor de sombraEn
export function makeStage({ sol = [-0.45, 0.8, 0.55], fuerza = 3.1, sombra = 16, niebla = 0.0055, entornoLuz = 0.75 } = {}) {
  const scene = new THREE.Scene();
  scene.environment = entorno();
  scene.environmentIntensity = entornoLuz;
  U.uSol.value.set(...sol).normalize();
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(600, 64, 32), materialCielo());
  cielo.frustumCulled = false; cielo.renderOrder = -10; cielo.userData.sinAO = true;
  scene.add(cielo); scene.userData.cielo = cielo;
  scene.fog = new THREE.FogExp2(new THREE.Color(CIELO.horizonte).multiplyScalar(0.92), niebla);
  const key = new THREE.DirectionalLight(0xfff0dc, fuerza);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  const c = key.shadow.camera; c.left = c.bottom = -sombra; c.right = c.top = sombra; c.near = 1; c.far = 120;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  scene.add(key, key.target);
  const relleno = new THREE.HemisphereLight(0xcfe3ff, 0x5c5236, 0.35); scene.add(relleno);
  scene.userData.key = key; scene.userData.relleno = relleno;
  scene.userData.ponSol = (dir, centro = [0, 0, -3]) => {
    U.uSol.value.set(...dir).normalize();
    key.target.position.set(...centro);
    key.position.copy(key.target.position).addScaledVector(U.uSol.value, 60);
  };
  scene.userData.ponSol(sol);
  return scene;
}

// ---------- el post: oclusión ambiental, un brillo muy suave y el grano ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const vacia = new THREE.Scene(), camVacia = new THREE.PerspectiveCamera();
const renderPass = new RenderPass(vacia, camVacia);
const gtao = new GTAOPass(vacia, camVacia, W / 2, H / 2);
gtao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.6, thickness: 1.2, scale: 1.15, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
gtao.blendIntensity = 0.9;
// lo que no hace sombra de contacto (el cielo, las hojas con transparencia) no entra en la oclusión
const ovis = gtao.overrideVisibility.bind(gtao);
gtao.overrideVisibility = function () { ovis(); this.scene.traverse((o) => { if (o.userData.sinAO) o.visible = false; }); };
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.12, 0.5, 2.2);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.2 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.13) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 q = vUv - 0.5; q.x *= 0.5625;
      c.rgb *= 1.0 - uVig * smoothstep(0.2, 0.7, length(q));
      c.rgb = mix(c.rgb, c.rgb*c.rgb*(3.0-2.0*c.rgb), 0.18);
      c.rgb += (h(vUv*1920.0) - 0.5) * 0.014;
      gl_FragColor = c; }`,
});
composer.addPass(renderPass);
composer.addPass(gtao);
// un píxel imposible (NaN o infinito) no puede contagiar el brillo
composer.addPass(new ShaderPass({
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); if (any(isnan(c)) || any(isinf(c))) c = vec4(0.,0.,0.,1.); gl_FragColor = min(c, vec4(40.)); }`,
}));
composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(grade);
window.__post = { composer, gtao, bloom, grade, renderer, U };

// ---------- la línea de tiempo ----------
const fadeEl = document.getElementById('fade');
const hud = document.getElementById('hud');
const built = new Map();
function getShot(i) {
  if (!built.has(i)) built.set(i, SHOTS[i].build({ makeStage, renderer, W, H }));
  return built.get(i);
}
window.DURATION = DURATION;
window.SHOTS = SHOTS; window.FADES = FADES; window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
window.renderAt = (t) => {
  let idx = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const shot = getShot(idx), lt = t - SHOTS[idx].start;
  U.uT.value = t;
  const r = shot.update(lt, t) || {};
  const cam = shot.camera;
  cam.aspect = W / H; cam.updateProjectionMatrix();
  const sc = shot.scene;
  if (sc.userData.cielo) sc.userData.cielo.position.copy(cam.position);
  if (r.sombraEn && sc.userData.key) { const k = sc.userData.key; k.target.position.set(...r.sombraEn); k.position.copy(k.target.position).addScaledVector(U.uSol.value, 60); }
  renderPass.scene = gtao.scene = sc;
  renderPass.camera = gtao.camera = cam;
  gtao.enabled = (r.ao ?? 1) > 0;
  gtao.blendIntensity = 0.9 * (r.ao ?? 1);
  bloom.strength = r.bloom ?? 0.12;
  renderer.toneMappingExposure = r.exposure ?? 1.0;
  grade.uniforms.uTime.value = t;
  composer.render();
  let f = 0;
  for (const [a, b, c2, d] of FADES) if (t >= a && t < d) f = Math.max(f, t < b ? (t - a) / (b - a) : t < c2 ? 1 : (d - t) / (d - c2));
  fadeEl.style.opacity = f;
  hud.textContent = `t=${t.toFixed(2)} plano ${idx}`;
  return idx;
};

window.ready = document.fonts.ready.then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  let t0 = performance.now();
  const loop = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
