// Efectos: el aire que corre, astillas y polvo, una onda en el suelo, flechas de fuerza, rótulos con cifras y estelas.
// Todos se mueven con una función de t (el tiempo desde que empiezan): nada se guarda de un fotograma al siguiente.
import * as THREE from 'three';
import { rng, canvas, tex, glowTexture } from './textures.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Líneas de aire alrededor de algo que cae o corre: n trazos finos y blancos que pasan a lo largo de dir.
// set(t, vel, op): vel en m/s (cuanto más rápido, más largos), op de 0 a 1. Se pegan a un objeto con obj.add(l).
// Si la velocidad cambia, usa pasa(recorrido, vel, op) con los metros recorridos hasta ese segundo: con set(t, vel) las
// líneas saltan de sitio en cuanto cambia vel.
export function lineasAire({ n = 26, radio = 0.05, largo = 0.4, dir = [0, 1, 0], seed = 7, color = 0xffffff } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const d = new THREE.Vector3(...dir).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const L = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    const a = r() * Math.PI * 2, rr = radio * (0.6 + r() * 0.9);
    L.push({ m, x: Math.cos(a) * rr, z: Math.sin(a) * rr, fase: r(), grosor: 0.6 + r() * 0.8 });
    g.add(m);
  }
  g.quaternion.copy(q);
  g.pasa = (recorrido, vel = 1, op = 1) => {
    for (const l of L) {
      const len = largo * clamp(vel / 10, 0.15, 2.5) * (0.5 + l.grosor * 0.5);
      const y = ((((l.fase + recorrido / (largo * 4)) % 1) + 1) % 1) * largo * 3 - largo * 1.5;
      l.m.position.set(l.x, y, l.z); l.m.scale.set(radio * 0.012 * l.grosor, len, radio * 0.012 * l.grosor);
      l.m.material.opacity = op * 0.55 * Math.sin(clamp((y + largo * 1.5) / (largo * 3)) * Math.PI);
    }
  };
  g.set = (t, vel = 1, op = 1) => g.pasa(t * vel, vel, op);
  g.set(0, 0, 0);
  return g;
}

// Astillas o trocitos (de acera, de madera, de cristal): mallas pequeñas que salen disparadas y caen con gravedad.
// update(t): t desde el golpe. suelo: la altura a la que se paran.
export function astillas({ n = 40, color = 0xbdb8ad, tam = 0.006, velocidad = 1.6, abre = 1, dir = [0, 1, 0], gravedad = -9.8, suelo = 0, seed = 11, material = null } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const m0 = material || new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const d = new THREE.Vector3(...dir).normalize();
  const P = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.TetrahedronGeometry(tam * (0.4 + r() * 1.2), 0), m0);
    m.castShadow = true;
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(abre).add(d).normalize().multiplyScalar(velocidad * (0.3 + r() * 0.9));
    P.push({ m, v, giro: new THREE.Vector3(r() * 20 - 10, r() * 20 - 10, r() * 20 - 10) });
    g.add(m);
  }
  g.update = (t) => {
    for (const p of P) {
      const tt = Math.max(0, t);
      let y = p.v.y * tt + 0.5 * gravedad * tt * tt;
      const yAbs = g.position.y + y;
      if (yAbs < suelo) y = suelo - g.position.y;
      p.m.position.set(p.v.x * tt, y, p.v.z * tt);
      const k = yAbs < suelo ? 0.4 : tt;
      p.m.rotation.set(p.giro.x * k, p.giro.y * k, p.giro.z * k);
      p.m.visible = t >= 0;
    }
  };
  g.update(-1);
  return g;
}

// Una nube de polvo que se abre y se desvanece (sprites suaves). update(t): t desde que empieza.
let _polvoTex;
export function polvo({ n = 14, color = 0xd8d2c4, radio = 0.25, dura = 1.2, seed = 13 } = {}) {
  _polvoTex = _polvoTex || glowTexture('rgba(255,255,255,0.9)');
  const r = rng(seed), g = new THREE.Group(), S = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _polvoTex, color, transparent: true, depthWrite: false, opacity: 0 }));
    const a = r() * Math.PI * 2;
    S.push({ s, dx: Math.cos(a), dz: Math.sin(a), up: 0.2 + r() * 0.6, k: 0.6 + r() * 0.8 });
    g.add(s);
  }
  g.update = (t) => {
    for (const p of S) {
      const u = clamp(t / dura), e = 1 - (1 - u) ** 3;
      p.s.position.set(p.dx * radio * e * p.k, p.up * radio * e, p.dz * radio * e * p.k);
      p.s.scale.setScalar(radio * (0.3 + e * 0.9) * p.k);
      p.s.material.opacity = t < 0 ? 0 : 0.55 * (1 - u) * Math.min(1, t * 12);
    }
  };
  g.update(-1);
  return g;
}

// Una onda que se abre en el suelo (o en cualquier plano) desde un golpe. update(t). color rojo: la fuerza.
export function ondaSuelo({ radio = 0.6, color = 0xff3b30, dura = 0.8 } = {}) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2;
  m.update = (t) => {
    const u = clamp(t / dura), e = 1 - (1 - u) ** 2;
    m.scale.setScalar(0.001 + radio * e); m.material.opacity = t < 0 ? 0 : 0.9 * (1 - u);
  };
  m.update(-1);
  return m;
}

// Una flecha gorda en 3D que señala una fuerza o un sentido (la del aire que frena, la del peso que tira).
// Apunta a +y; se gira con quaternion. set(largo, op).
export function flechaFuerza({ color = 0xff3b30, grosor = 0.02 } = {}) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.35, transparent: true });
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(grosor, grosor, 1, 16), m);
  const punta = new THREE.Mesh(new THREE.ConeGeometry(grosor * 2.6, grosor * 6, 20), m);
  g.add(palo, punta);
  g.set = (largo = 0.3, op = 1) => {
    const lp = Math.max(0.001, largo - grosor * 6);
    palo.scale.y = lp; palo.position.y = lp / 2; punta.position.y = lp + grosor * 3;
    m.opacity = op; g.visible = op > 0.01;
  };
  g.set(0.3, 1);
  return g;
}

// Un rótulo en el mundo: una cifra o una palabra corta en una pastilla, siempre de cara a la cámara.
// set(texto, op). alto: alto del rótulo en metros. Usa la fuente de los subtítulos (Montserrat Bold).
export function rotulo({ alto = 0.1, color = '#ffffff', fondo = 'rgba(16,20,30,0.78)', borde = null } = {}) {
  const [c, x] = canvas(1024, 256);
  const t = tex(c, { srgb: true });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false }));
  s.renderOrder = 20;
  let ultimo = null;
  s.set = (texto, op = 1) => {
    s.material.opacity = op; s.visible = op > 0.01;
    if (texto === ultimo) return;
    ultimo = texto;
    x.clearRect(0, 0, 1024, 256);
    x.font = '700 150px Cap, sans-serif';
    const w = Math.min(1000, x.measureText(texto).width + 110);
    x.fillStyle = fondo; x.beginPath(); x.roundRect((1024 - w) / 2, 28, w, 200, 100); x.fill();
    if (borde) { x.strokeStyle = borde; x.lineWidth = 10; x.stroke(); }
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 512, 136);
    t.needsUpdate = true;
  };
  s.scale.set(alto * 4, alto, 1);
  // pegado a la pantalla: x, y de -1 a 1 (como en la imagen: 0, 0 es el centro; y = -0.55, los subtítulos), a 1 m de la
  // cámara (o a 'dist', la distancia del foco, para que el desenfoque no lo emborrone); altoPantalla, la parte del alto
  // de la pantalla que ocupa. Llamar en cada update, después de place().
  const _v = new THREE.Vector3();
  s.pantalla = (c, x, y, altoPantalla = 0.07, dist = 1) => {
    c.updateMatrixWorld(true); c.updateProjectionMatrix();
    _v.set(x, y, 0.5).unproject(c).sub(c.position).normalize();
    s.position.copy(c.position).addScaledVector(_v, dist);
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(c.fov) / 2) * altoPantalla * dist;
    s.scale.set(h * 4, h, 1);
  };
  s.set('', 0);
  return s;
}

// Una estela de copias que se quedan atrás (como en una foto de exposición larga): crea n copias de obj (clone) y
// set(posiciones, op) las pone donde estuvo (de más vieja a más nueva), cada vez más transparentes.
export function estela(obj, n = 6) {
  const g = new THREE.Group(), C = [];
  for (let i = 0; i < n; i++) {
    const c = obj.clone(true);
    c.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.castShadow = false; } });
    C.push(c); g.add(c);
  }
  g.set = (estados, op = 1) => {
    C.forEach((c, i) => {
      const e = estados[i];
      c.visible = !!e && op > 0.01;
      if (!e) return;
      c.position.copy(e.pos); if (e.quat) c.quaternion.copy(e.quat);
      const a = op * 0.45 * ((i + 1) / (n + 1));
      c.traverse((o) => { if (o.isMesh) o.material.opacity = a; });
    });
  };
  return g;
}

// Un destello: un brillo que se enciende y se apaga en el golpe. update(t) con t desde el golpe.
export function destello({ color = 0xfff1d0, tam = 0.2, dura = 0.25 } = {}) {
  _polvoTex = _polvoTex || glowTexture('rgba(255,255,255,0.9)');
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
  s.update = (t) => { const u = t < 0 ? 1 : clamp(t / dura); s.material.opacity = t < 0 ? 0 : (1 - u) ** 2; s.scale.setScalar(tam * (0.4 + u)); };
  s.update(-1);
  return s;
}
