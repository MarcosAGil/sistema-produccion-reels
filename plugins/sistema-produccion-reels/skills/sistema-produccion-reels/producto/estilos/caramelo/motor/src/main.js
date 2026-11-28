// El render de caramelo: three.js con el estudio pastel de escenario.js, sombras blandas, poca profundidad de campo,
// un brillo suave en lo que deslumbra y el acabado del look (curva suave, un 8 % más de color, viñeta ciruela y grano
// fino que cambia en cada fotograma). Encima, un lienzo 2D (#over) para los rótulos de cada plano (rotulos.js).
// Lo usa la carpeta con window.renderAt(t) (un fotograma suelto, desde t).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeStage as estudio } from './escenario.js';
import { SHOTS, CAPTIONS, DURATION, FADES } from './shots.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping;   // la curva neutra de los render de producto: no lava los pastel
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;      // sombras blandas, de caja de luz grande
document.getElementById('stage').prepend(renderer.domElement);
const over = document.getElementById('over'), g2 = over.getContext('2d');

const makeStage = (o = {}) => estudio({ renderer, ...o });

// ---------- el acabado ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const dummyScene = new THREE.Scene(), dummyCam = new THREE.PerspectiveCamera();
const renderPass = new RenderPass(dummyScene, dummyCam);
// la oclusión: lo que se toca se oscurece un poco en el contacto (entre cápsulas, bajo una letra). Es lo que hace
// que parezca un render y no un juego
const gtao = new GTAOPass(dummyScene, dummyCam, W / 2, H / 2);
gtao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 16 });
gtao.blendIntensity = 0.85;
const bokeh = new BokehPass(dummyScene, dummyCam, { focus: 8, aperture: 0.002, maxblur: 0.012 });
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.2, 0.55, 1.02);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.26 }, uSat: { value: 1.08 }, uGrano: { value: 0.03 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig, uSat, uGrano; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.13) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      // una S suave: sombras un poco más hondas, medios y brillos donde están
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), 0.35);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114)); c.rgb = mix(vec3(l), c.rgb, uSat);
      // la viñeta ciruela (multiplica: los bordes se van a malva, no a gris)
      vec2 q = vUv - 0.5; q.x *= 0.5625;
      float v = smoothstep(0.24, 0.68, length(q * vec2(1.0, 0.92)));
      c.rgb *= mix(vec3(1.0), vec3(0.83, 0.74, 0.86), v * uVig / 0.2);
      // grano fino (superpuesto: aclara las luces y oscurece las sombras por igual)
      c.rgb += (h(vUv * 1920.0) - 0.5) * uGrano;
      gl_FragColor = c; }`,
});
// la oclusión y el desenfoque vuelven a pintar la escena con un material suyo (sin transparencias): lo que no escribe
// profundidad (sombras de contacto, velos) se esconde en esas pasadas; si no, salen como rectángulos claros
const sinProfundidad = (pase) => {
  const pinta = pase.render.bind(pase);
  pase.render = (...a) => {
    const ocultos = [];
    pase.scene.traverse((o) => { if (o.visible && o.isMesh && (o.material.depthWrite === false || o.userData.sinProfundidad)) { o.visible = false; ocultos.push(o); } });
    pinta(...a);
    for (const o of ocultos) o.visible = true;
  };
};
sinProfundidad(gtao); sinProfundidad(bokeh);
composer.addPass(renderPass);
composer.addPass(gtao);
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
const SIN_SUBS = new URLSearchParams(location.search).has('sinsubs');   // con el método de la carpeta, los subtítulos los pone ella
window.renderAt = (t) => {
  let idx = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const def = SHOTS[idx];
  const shot = getShot(idx);
  const lt = t - def.start;
  const r = shot.update(lt, t) || {};
  const cam = shot.camera;
  cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  renderPass.scene = bokeh.scene = gtao.scene = shot.scene;
  renderPass.camera = bokeh.camera = gtao.camera = cam;
  gtao.blendIntensity = r.oclusion ?? 0.85;
  const dof = r.dof || { focus: 8, aperture: 0, maxblur: 0 };
  bokeh.enabled = dof.aperture > 0;
  bokeh.uniforms.focus.value = dof.focus;
  bokeh.uniforms.aperture.value = dof.aperture;
  bokeh.uniforms.maxblur.value = dof.maxblur ?? 0.012;
  bokeh.uniforms.nearClip.value = cam.near; bokeh.uniforms.farClip.value = cam.far;
  bloom.strength = r.bloom ?? 0.2;
  renderer.toneMappingExposure = r.exposure ?? 1.0;
  grade.uniforms.uTime.value = Math.round(t * 30) / 30;
  grade.uniforms.uVig.value = r.vineta ?? 0.26;
  composer.render();
  // encima: los rótulos del plano (en píxeles de 1080 × 1920)
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, W, H);
  if (r.dibuja) { g2.save(); r.dibuja(g2, cam); g2.restore(); }
  const c = CAPTIONS.filter((c) => t >= c[0]).pop();
  if (!SIN_SUBS && c && (c[2] == null || t < c[2])) {
    g2.font = '900 72px Nunito'; g2.textAlign = 'center'; g2.fillStyle = '#4a2e4e'; g2.fillText(c[1], W / 2, 1330);
  }
  let f = 0;
  for (const [a, b, c2, d] of FADES) if (t >= a && t < d) f = Math.max(f, t < b ? (t - a) / (b - a) : t < c2 ? 1 : (d - t) / (d - c2));
  fadeEl.style.opacity = f;
  if (!SIN_SUBS) hud.textContent = `t=${t.toFixed(2)} plano ${idx + 1}`;
  return idx;
};

// vista previa: ?t=12.3 para un fotograma; si no, se reproduce (clic para el sonido de audio.m4a, si lo hay)
const qs = new URLSearchParams(location.search);
window.ready = document.fonts.ready
  .then(() => Promise.all(['700 30px Nunito', '800 30px Nunito', '900 30px Nunito', '600 30px Inter', '700 30px Inter'].map((f) => document.fonts.load(f))))
  .then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const audio = new Audio('./audio.m4a');
  let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play().catch(() => {}); t0 = performance.now(); });
  const loop = () => { const t = t0 ? ((performance.now() - t0) / 1000) % DURATION : 0; window.renderAt(t); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
