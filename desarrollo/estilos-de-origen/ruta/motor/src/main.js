// El render del estilo ruta: el cielo, la luz del sol con sus sombras, el desenfoque de maqueta (tilt-shift), los
// brillos, el color y window.renderAt(t), lo que usa la carpeta para dibujar cada fotograma. Encima del 3D, la capa 2D
// (#ui) para tarjetas, etiquetas y cifras (ui.js). No hace falta tocarlo para hacer un vídeo: los planos van en shots.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SHOTS, CAPTIONS, DURATION, FADES } from './shots.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping;   // los blancos se quedan blancos
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);
const ui = document.getElementById('ui').getContext('2d');

// ---------- el cielo: un degradado de día (o de tarde) que se funde con la niebla del horizonte ----------
const CIELOS = {
  dia: { top: 0x5aa7ee, mid: 0x9ccbf3, horizonte: 0xe9eef2, suelo: 0xe6e8ea },
  tarde: { top: 0x6a8fd8, mid: 0xf2b88a, horizonte: 0xfbe3c8, suelo: 0xefe2d4 },
  mar: { top: 0x5aa7ee, mid: 0x9ccbf3, horizonte: 0xd8ecf8, suelo: 0x9fd0f2 },
};
function cieloMaterial(c) {
  return new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(c.top) }, mid: { value: new THREE.Color(c.mid) }, horizon: { value: new THREE.Color(c.horizonte) }, floorC: { value: new THREE.Color(c.suelo) } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = (modelMatrix*vec4(position,1.)).xyz - cameraPosition; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 top, mid, horizon, floorC; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float y = d.y;
        vec3 c = y > 0.0 ? mix(mix(horizon, mid, smoothstep(0.0,0.18,y)), top, smoothstep(0.15,0.85,y)) : mix(horizon, floorC, smoothstep(0.0,-0.1,y));
        gl_FragColor = vec4(c,1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, toneMapped: false,
  });
}

// El escenario de un plano: cielo, niebla, luz de cielo, sol con sombras. foco(x, z, radio) mueve la sombra con lo que
// se mira (llámalo en update con el centro de lo que se ve; radio, la mitad de lo que cabe en pantalla).
//   cielo: 'dia' | 'tarde' | 'mar'; niebla: [desde, hasta] en unidades del mundo; sol: [x, y, z] (dirección)
export function escenario({ cielo = 'dia', niebla = [60, 190], sol = [-0.55, 1, 0.42], fuerza = 3.1, sombra = 2048 } = {}) {
  const c = CIELOS[cielo] || CIELOS.dia;
  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), cieloMaterial(c));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky); scene.userData.sky = sky;
  scene.fog = new THREE.Fog(c.horizonte, niebla[0], niebla[1]);
  scene.userData.niebla = niebla; // se aleja con la altura de la cámara (desde arriba, la ciudad no se pierde en la niebla)
  scene.add(new THREE.HemisphereLight(0xd6e6fb, 0xede6da, 1.2));
  const s = new THREE.DirectionalLight(0xfff5e6, fuerza);
  s.castShadow = true; s.shadow.mapSize.set(sombra, sombra);
  s.shadow.bias = -0.0005; s.shadow.normalBias = 0.03; s.shadow.radius = 3;
  scene.add(s, s.target);
  const dir = new THREE.Vector3(...sol).normalize();
  scene.userData.foco = (x, z, r = 20) => {
    s.position.set(x + dir.x * 120, dir.y * 120, z + dir.z * 120); s.target.position.set(x, 0, z);
    const sc = s.shadow.camera; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
  };
  scene.userData.foco(0, 0, 20);
  scene.userData.sol = s;
  return scene;
}

// ---------- después: brillos, desenfoque de maqueta, color ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
const nada = new THREE.Scene(), nadaCam = new THREE.PerspectiveCamera();
const renderPass = new RenderPass(nada, nadaCam);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.45, 1.05);
// tilt-shift: nítido en una franja horizontal (centro, de 0 abajo a 1 arriba) y borroso arriba y abajo, como una maqueta
const tilt = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uCentro: { value: 0.45 }, uAncho: { value: 0.22 }, uFuerza: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uCentro, uAncho, uFuerza; uniform vec2 uRes; varying vec2 vUv;
    void main(){
      float b = uFuerza * smoothstep(0.0, 1.0, max(0.0, abs(vUv.y - uCentro) - uAncho) / 0.35);
      if (b < 0.05) { gl_FragColor = texture2D(tDiffuse, vUv); return; }
      vec4 acc = vec4(0.0); float tot = 0.0;
      for (int i = 0; i < 24; i++) {
        float a = float(i) * 2.39996; float r = sqrt(float(i) + 0.5) / sqrt(24.0);
        vec2 o = vec2(cos(a), sin(a)) * r * b / uRes;
        acc += texture2D(tDiffuse, vUv + o); tot += 1.0;
      }
      gl_FragColor = acc / tot; }`,
});
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.16 }, uSat: { value: 1.06 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig, uSat; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.13) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.299,0.587,0.114)); c.rgb = mix(vec3(l), c.rgb, uSat);
      vec2 q = vUv - 0.5; q.x *= 0.5625;
      c.rgb *= 1.0 - uVig * smoothstep(0.2, 0.65, length(q));
      c.rgb += (h(vUv*1920.0) - 0.5) * 0.012;
      gl_FragColor = c; }`,
});
composer.addPass(renderPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(tilt);
composer.addPass(grade);

// ---------- el montaje ----------
const fadeEl = document.getElementById('fade');
const hud = document.getElementById('hud');
const built = new Map();
function getShot(i) {
  if (!built.has(i)) built.set(i, SHOTS[i].build({ escenario, W, H }));
  return built.get(i);
}
const _v = new THREE.Vector3();
function proyector(cam) {
  return (x, y, z) => { _v.set(x, y, z).project(cam); return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H, visible: _v.z < 1 && _v.z > -1 }; };
}

window.DURATION = DURATION;
window.SHOTS = SHOTS; window.FADES = FADES; window.SHOT_SPANS = SHOTS.map((s) => [s.start, s.end]);
const SIN_SUBS = new URLSearchParams(location.search).has('sinsubs'); // con el método de la carpeta, los subtítulos los pone ella
window.renderAt = (t) => {
  let idx = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const def = SHOTS[idx], shot = getShot(idx), lt = t - def.start;
  const r = shot.update(lt, t) || {};
  const cam = shot.camera;
  cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  shot.scene.userData.sky.position.copy(cam.position);
  const nb = shot.scene.userData.niebla, fog = shot.scene.fog;
  if (nb && fog) { const y = Math.max(0, cam.position.y); fog.near = nb[0] + y * 1.1; fog.far = nb[1] + y * 1.6; }
  renderPass.scene = shot.scene; renderPass.camera = cam;
  const tl = r.tilt || { centro: 0.45, ancho: 0.24, fuerza: 0 };
  tilt.uniforms.uCentro.value = tl.centro ?? 0.45; tilt.uniforms.uAncho.value = tl.ancho ?? 0.24; tilt.uniforms.uFuerza.value = tl.fuerza ?? 0;
  bloom.strength = r.bloom ?? 0.25;
  renderer.toneMappingExposure = r.exposure ?? 1.0;
  grade.uniforms.uTime.value = t;
  composer.render();
  // la capa 2D del plano
  ui.setTransform(1, 0, 0, 1, 0, 0); ui.clearRect(0, 0, W, H);
  if (shot.dibujaUI) { ui.save(); shot.dibujaUI(ui, lt, t, proyector(cam)); ui.restore(); }
  if (!SIN_SUBS) {
    const c = CAPTIONS.filter((c2) => t >= c2[0]).pop();
    if (c && (c[2] == null || t < c[2])) { ui.font = '700 64px Inter'; ui.textAlign = 'center'; ui.fillStyle = '#16181b'; ui.fillText(c[1], W / 2, 420); }
  }
  // fundidos: [empieza, lleno, sigue lleno, acaba, color] (por defecto, azul noche; '#ffffff' para entrar en las nubes)
  let f = 0, color = '#0d1a2b';
  for (const [a, b, c2, d, col] of FADES) if (t >= a && t < d) { const v = t < b ? (t - a) / (b - a) : t < c2 ? 1 : (d - t) / (d - c2); if (v > f) { f = v; color = col || '#0d1a2b'; } }
  fadeEl.style.opacity = f; fadeEl.style.background = color;
  hud.textContent = `t=${t.toFixed(2)} plano ${idx}`;
  return idx;
};

// vista previa: ?t=12.3 para un fotograma; si no, se reproduce (clic para el audio, si lo hay)
const qs = new URLSearchParams(location.search);
const letra = [['Inter', 'inter-500-normal', 500], ['Inter', 'inter-600-normal', 600], ['Inter', 'inter-700-normal', 700], ['InterTight', 'inter-tight-latin-800-normal', 800]];
window.ready = Promise.all(letra.map(([f, a, w]) => new FontFace(f, `url(./fonts/${a}.woff2)`, { weight: String(w) }).load().then((ff) => document.fonts.add(ff))))
  .then(() => document.fonts.ready).then(() => true);
if (qs.has('t')) window.ready.then(() => window.renderAt(parseFloat(qs.get('t'))));
else if (!qs.has('render')) {
  const audio = new Audio('./audio.m4a');
  let t0 = null;
  document.body.addEventListener('click', () => { audio.currentTime = 0; audio.play().catch(() => {}); t0 = performance.now(); });
  const loop = () => { const t = t0 ? ((performance.now() - t0) / 1000) % DURATION : 0; window.renderAt(t); requestAnimationFrame(loop); };
  window.ready.then(loop);
}
