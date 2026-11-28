// El render del despiece: three.js con el estudio de estudio.js, un poco de brillo en lo que se enciende, desenfoque
// cuando un plano lo pide, viñeta y grano; encima, un lienzo 2D (#over) para las etiquetas, las cotas y las cifras,
// dibujado por cada plano. Lo usa la carpeta con window.renderAt(t) (un fotograma suelto, desde t).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeStage as estudio } from './estudio.js';
import { SIN_PROFUNDIDAD } from './cortes.js';
import { SHOTS, CAPTIONS, DURATION, FADES } from './shots.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap; // sombras blandas, sin dientes
renderer.localClippingEnabled = true;          // los cortes (cortes.js)
document.getElementById('stage').prepend(renderer.domElement);
const over = document.getElementById('over'), g2 = over.getContext('2d');

const makeStage = (o = {}) => estudio({ renderer, ...o });

// ---------- el acabado ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, stencilBuffer: true });   // stencil: las tapas de los cortes
const composer = new EffectComposer(renderer, rt);
const dummyScene = new THREE.Scene(), dummyCam = new THREE.PerspectiveCamera();
const renderPass = new RenderPass(dummyScene, dummyCam);
const bokeh = new BokehPass(dummyScene, dummyCam, { focus: 8, aperture: 0.001, maxblur: 0.008 });
// el desenfoque vuelve a pintar la escena para saber la profundidad: sin las tapas de los cortes (sin su stencil serían
// un cuadrado entero)
const pintaBokeh = bokeh.render.bind(bokeh);
bokeh.render = (...a) => { for (const o of SIN_PROFUNDIDAD) o.visible = false; pintaBokeh(...a); for (const o of SIN_PROFUNDIDAD) o.visible = true; };
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.25, 0.5, 0.85);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.32 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.13) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 q = vUv - 0.5; q.x *= 0.5625;
      c.rgb *= 1.0 - uVig * smoothstep(0.2, 0.68, length(q));
      c.rgb += (h(vUv*1920.0) - 0.5) * 0.022;
      gl_FragColor = c; }`,
});
composer.addPass(renderPass);
composer.addPass(bokeh);
composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(grade);

// ---------- el montaje ----------
const fadeEl = document.getElementById('fade');
const hud = document.getElementById('hud');
const built = new Map();
function getShot(i) {
  if (!built.has(i)) built.set(i, SHOTS[i].build({ makeStage, renderer, W, H }));
  return built.get(i);
}

window.DURATION = DURATION;
window.SHOTS = SHOTS; window.FADES = FADES; window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
const SIN_SUBS = new URLSearchParams(location.search).has('sinsubs'); // con el método de la carpeta, los subtítulos los pone ella
const _dir = new THREE.Vector3();
window.renderAt = (t) => {
  let idx = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const def = SHOTS[idx];
  const shot = getShot(idx);
  const lt = t - def.start;
  const r = shot.update(lt, t) || {};
  const cam = shot.camera;
  cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const fondo = shot.scene.userData.fondo;
  if (fondo) { fondo.position.copy(cam.position); cam.getWorldDirection(_dir); fondo.material.uniforms.dir.value.copy(_dir); }
  renderPass.scene = bokeh.scene = shot.scene;
  renderPass.camera = bokeh.camera = cam;
  const dof = r.dof || { focus: 8, aperture: 0, maxblur: 0 };
  bokeh.enabled = dof.aperture > 0;
  bokeh.uniforms.focus.value = dof.focus;
  bokeh.uniforms.aperture.value = dof.aperture;
  bokeh.uniforms.maxblur.value = dof.maxblur ?? 0.008;
  bokeh.uniforms.nearClip.value = cam.near; bokeh.uniforms.farClip.value = cam.far;
  bloom.strength = r.bloom ?? 0.22;
  renderer.toneMappingExposure = r.exposure ?? 1.0;
  grade.uniforms.uTime.value = t;
  grade.uniforms.uVig.value = r.vineta ?? 0.32;
  composer.render();
  // encima: etiquetas, cotas y cifras del plano (en píxeles de 1080 × 1920)
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, W, H);
  if (r.dibuja) { g2.save(); r.dibuja(g2, cam); g2.restore(); }
  // los subtítulos propios del motor (solo en la vista previa; en la carpeta, ?sinsubs y CAPTIONS vacío)
  const c = CAPTIONS.filter((c) => t >= c[0]).pop();
  if (!SIN_SUBS && c && (c[2] == null || t < c[2])) {
    g2.font = "800 64px InterTight"; g2.textAlign = 'center'; g2.fillStyle = '#fff'; g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 16;
    g2.fillText(c[1], W / 2, 1330); g2.shadowBlur = 0;
  }
  let f = 0;
  for (const [a, b, c2, d] of FADES) if (t >= a && t < d) f = Math.max(f, t < b ? (t - a) / (b - a) : t < c2 ? 1 : (d - t) / (d - c2));
  fadeEl.style.opacity = f;
  if (!SIN_SUBS) hud.textContent = `t=${t.toFixed(2)} plano ${idx + 1}`;   // solo en la vista previa: en la carpeta saldría en el vídeo
  return idx;
};

// vista previa: ?t=12.3 para un fotograma; si no, se reproduce (clic para el sonido de audio.m4a, si lo hay)
const qs = new URLSearchParams(location.search);
window.ready = document.fonts.ready
  .then(() => Promise.all(['500 30px Inter', '600 30px Inter', '700 30px Inter', '700 30px InterTight', '800 30px InterTight', '500 30px Mono'].map((f) => document.fonts.load(f))))
  .then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const audio = new Audio('./audio.m4a');
  let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play().catch(() => {}); t0 = performance.now(); });
  const loop = () => { const t = t0 ? ((performance.now() - t0) / 1000) % DURATION : 0; window.renderAt(t); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
