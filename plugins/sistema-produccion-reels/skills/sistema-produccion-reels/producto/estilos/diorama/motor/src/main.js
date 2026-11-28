// El motor del look diorama: three.js con luz de verdad. El cielo y el sol están en luz.js; aquí, el render, el post
// (oclusión ambiental GTAO en las esquinas, un brillo muy suave, ACES, grano fino y viñeta) y la línea de tiempo.
// Los planos son los SHOTS de shots.js (el contrato de la carpeta: renderAt, SHOT_SPANS, ready). No se toca por vídeo.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SHOTS, DURATION, FADES } from './shots.js';
import { U } from './materiales.js';
import { crearEscenario } from './luz.js';

const qs = new URLSearchParams(location.search);
export const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;              // para cortar objetos (corte.js)
document.getElementById('stage').prepend(renderer.domElement);
const makeStage = crearEscenario(renderer);

// ---------- el post ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const vacia = new THREE.Scene(), camVacia = new THREE.PerspectiveCamera();
const renderPass = new RenderPass(vacia, camVacia);
const gtao = new GTAOPass(vacia, camVacia, W / 2, H / 2);
gtao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.6, thickness: 1.2, scale: 1.15, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
gtao.blendIntensity = 0.9;
// lo que no hace sombra de contacto (el cielo, las hojas con transparencia, el agua) no entra en la oclusión
const ovis = gtao.overrideVisibility.bind(gtao);
gtao.overrideVisibility = function () { ovis(); this.scene.traverse((o) => { if (o.userData.sinAO) o.visible = false; }); };
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.12, 0.5, 2.2);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.22 } },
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
  if (r.sombraEn && sc.userData.key) { const k = sc.userData.key; k.target.position.set(...r.sombraEn); k.position.copy(k.target.position).addScaledVector(U.uSol.value, 70); }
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

// las letras del texto en el mundo (texto.js) se cargan antes del primer fotograma
window.ready = Promise.all([document.fonts.load('800 100px Rotulo'), document.fonts.load('700 100px Texto'), document.fonts.load('500 100px Mono')]).then(() => document.fonts.ready).then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  let t0 = performance.now();
  const loop = () => { window.renderAt(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
