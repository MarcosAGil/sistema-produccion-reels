// El estudio de caramelo: un ciclorama de verdad (el suelo se curva y sube en pared, sin una esquina), rosa lila que
// brilla un poco por sí mismo (nunca se va a gris), una caja de luz grande y blanda arriba a la izquierda que da la
// sombra suave, un contraluz rosa por detrás que dibuja el borde de lo blando, un relleno lila frío y la bruma pastel
// al fondo. Lo que brilla refleja un cielo pastel con cajas de luz, una tira rosa y una bandera ciruela (sin lo
// oscuro, el cromo sería un gris plano).
import * as THREE from 'three';
import { C } from './materiales.js';

// ---------------------------------------------------------------- el entorno que se refleja
let ENV = null;
export function entorno(renderer) {
  if (ENV) return ENV;
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene();
  // el cielo del estudio: abajo un pastel apagado, arriba muy claro (una caja de luz enorme)
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { abajo: { value: new THREE.Color(0x8f7590) }, medio: { value: new THREE.Color(0xe9d6e6) }, arriba: { value: new THREE.Color(0xfff7fb) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 abajo, medio, arriba; varying vec3 vP;
      void main(){ float y = normalize(vP).y;
        vec3 c = y < 0.0 ? mix(medio, abajo, smoothstep(0.0, -0.5, y)) : mix(medio, arriba * 1.35, smoothstep(0.0, 0.75, y));
        gl_FragColor = vec4(c, 1.0); }`,
  })));
  const panel = (geo, pos, color, k) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); return m;
  };
  panel(new THREE.CircleGeometry(5, 8), [-8, 10, 6], 0xffffff, 6);      // la caja de luz principal (octógono)
  panel(new THREE.CircleGeometry(3.0, 8), [9, 7, 8], 0xf2ecff, 1.6);        // el relleno
  panel(new THREE.PlaneGeometry(0.9, 12), [11, 2, -4], 0xff6fae, 2.6);      // la tira rosa del contraluz
  panel(new THREE.PlaneGeometry(18, 10), [-2, 4, 14], 0x2a1830, 1.0);        // la bandera ciruela (lo oscuro del cromo)
  panel(new THREE.PlaneGeometry(30, 3), [0, -2.5, -14], 0xfff2f8, 1.2);     // la línea clara del horizonte
  ENV = pm.fromScene(s, 0.02).texture;
  return ENV;
}

// ---------------------------------------------------------------- el ciclorama
// El degradado del fondo, de delante (el suelo bajo la cámara) a lo alto de la pared.
function degradado() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 512, 0, 0);
  const css = (n) => '#' + n.toString(16).padStart(6, '0');
  // el suelo de delante algo más hondo, una franja clara donde el suelo se curva (el horizonte del estudio) y la
  // pared que sube a lila
  l.addColorStop(0, '#e6cbdb'); l.addColorStop(0.4, css(C.suelo)); l.addColorStop(0.5, '#fbf1f6'); l.addColorStop(0.58, css(C.fondo));
  l.addColorStop(0.75, '#e2cfe8'); l.addColorStop(1, '#cdb7e0');
  g.fillStyle = l; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// fondo: d (dónde empieza la curva, detrás de lo que se enseña), rc (radio de la curva), ancho y alto. v de la uv va
// de delante (0) a lo alto (1), para el degradado.
function ciclorama(s, material) {
  const prof = [], d = s * 2.4, rc = s * 3.2;
  for (let i = 0; i <= 20; i++) prof.push([0, s * 22 - (s * 22 + d) * (i / 20)]);          // [y, z] del suelo hacia el fondo
  for (let i = 1; i <= 24; i++) { const a = (Math.PI / 2) * (i / 24); prof.push([rc * (1 - Math.cos(a)), -d - rc * Math.sin(a)]); }
  for (let i = 1; i <= 10; i++) prof.push([rc + (s * 24) * (i / 10), -d - rc]);
  let L = 0; const acum = [0];
  for (let i = 1; i < prof.length; i++) { L += Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]); acum.push(L); }
  const nx = 40, W = s * 30, pos = [], uv = [], idx = [];
  for (let i = 0; i <= nx; i++) {
    const x = -W + (2 * W * i) / nx;
    prof.forEach(([y, z], j) => { pos.push(x, y, z); uv.push(i / nx, acum[j] / L); });
  }
  const n = prof.length;
  for (let i = 0; i < nx; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j, b = (i + 1) * n + j;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

// ---------------------------------------------------------------- la sombra de contacto (lo que pega una cosa al suelo)
let MANCHA = null;
function manchaTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Una mancha ciruela muy suave bajo algo apoyado (radio en unidades). Sin ella, lo blando parece pegado encima de la foto.
// Devuelve el Mesh: muévelo con la cosa (x, z) y escálalo si la cosa sube (más alto = más grande y más clara: m.set(alto)).
export function contacto(radio = 1, fuerza = 0.42) {
  MANCHA = MANCHA || manchaTex();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radio * 2, radio * 2), new THREE.MeshBasicMaterial({ map: MANCHA, color: C.ciruela, transparent: true, opacity: fuerza, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.renderOrder = -2;
  m.set = (alto = 0) => { const k = 1 + alto * 0.35 / radio; m.scale.set(k, k, 1); m.material.opacity = fuerza / (k * k); return m; };
  return m;
}

// ---------------------------------------------------------------- makeStage
// El estudio de un plano. tam: lo que mide lo que se enseña (en unidades; una persona del kit mide 2, un móvil 1,3).
//   luz       la intensidad de la caja de luz principal (1,5); contra: la del contraluz rosa (1,1)
//   relleno   el color del relleno (lila frío por defecto): otro pastel (C.melocoton, C.menta) cambia el ánimo de un plano
//             sin cambiar de estudio; sirve para que un corte se note desde el primer fotograma
//   fondo     { pared, alto, suelo } para cambiar el pastel (otro tono de la familia: melocotón, menta, cielo)
//   bruma     true: lo lejano se funde con el pastel
//   sombra    lo que mide de lado la zona con sombra (12 × tam)
export function makeStage({ renderer, tam = 2, luz = 1.5, contra = 1.1, fondo = null, bruma = true, sombra = null, relleno = null } = {}) {
  const s = tam;
  const scene = new THREE.Scene();
  scene.environment = entorno(renderer);
  scene.environmentIntensity = 0.75;
  const F = { ...{ pared: C.fondo, alto: C.fondoAlto, suelo: C.suelo }, ...(fondo || {}) };
  scene.background = new THREE.Color(F.alto);
  if (bruma) scene.fog = new THREE.Fog(new THREE.Color(C.bruma).lerp(new THREE.Color(F.pared), 0.4), s * 12, s * 40);

  const tex = degradado();
  const cm = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.88, metalness: 0, color: fondo ? new THREE.Color(F.pared).lerp(new THREE.Color(0xffffff), 0.25).multiplyScalar(0.86) : new THREE.Color(0.86, 0.85, 0.87) });
  if (fondo) cm.emissive = new THREE.Color(F.pared).lerp(new THREE.Color(0xffffff), 0.3);   // otro pastel: se tiñe el estudio entero
  cm.envMapIntensity = 0.25;
  const cyc = ciclorama(s, cm);
  cyc.receiveShadow = true; scene.add(cyc); scene.userData.ciclorama = cyc;

  scene.add(new THREE.HemisphereLight(0xfff2f8, 0xc9b3cf, 0.4));
  const key = new THREE.DirectionalLight(new THREE.Color(1.0, 0.95, 0.92), luz);
  key.position.set(-6 * s / 2, 9 * s / 2, 4 * s / 2); key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  // sombra: el lado del cuadrado que cubre la sombra (por defecto 12 × tam: un campo entero; si ves una raya recta
  // donde cambia el tono del suelo, es el borde de la sombra: súbelo)
  const c = key.shadow.camera, e = (sombra ?? s * 12) / 2; c.left = c.bottom = -e; c.right = c.top = e; c.near = 0.1; c.far = s * 40;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02 * s / 2; key.shadow.radius = 9; key.shadow.blurSamples = 16;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(new THREE.Color(1.0, 0.78, 0.88), contra); rim.position.set(3 * s, 3 * s, -6 * s); scene.add(rim);
  const fill = new THREE.DirectionalLight(relleno != null ? new THREE.Color(relleno) : new THREE.Color(0.86, 0.86, 1.0), relleno != null ? 0.45 : 0.3); fill.position.set(6 * s, 2.5 * s, 7 * s); scene.add(fill);
  scene.userData.key = key; scene.userData.rim = rim; scene.userData.fill = fill; scene.userData.tam = s;
  return scene;
}

// que todo lo que hay en un grupo dé (y reciba) sombra
export function sombras(o, recibe = true) {
  o.traverse((c) => { if (c.isMesh && !c.userData.sinSombra) { c.castShadow = true; c.receiveShadow = recibe; } });
  return o;
}
