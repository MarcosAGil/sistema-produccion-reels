// El suelo del look: una peana de cubos sobre el fondo de estudio, con su sombra de contacto. Nada de paisaje: ni
// horizonte, ni cielo, ni campo. Lo que se pone encima son piezas de maqueta (árboles de copa redonda, matas).
//
//   const I = isla(scene, { radio: 7 })               la peana: cara de arriba en y = 0, costados rectos, base metida
//   const C = colina(scene, { alto: 3, meseta })       una peana escalonada (gradas): C.altura(i, j) la altura en (i, j)
//   arbol(obra, x, z, base, alto)                     un árbol de maqueta (tronco y copa redonda; también crece)
//   mata(obra, x, z, base)                             una mata de cuatro o cinco cubos
//   lejos(scene)                                       unas pocas piezas pequeñas al fondo, fuera de foco de color
//   sueloSombra(scene, y, tam)                         el suelo invisible que recoge la sombra, y la mancha de contacto
import * as THREE from 'three';
import { materialTonos, tonoDe, CUBO } from './materiales.js';
import { texSombra } from './texturas.js';
import { Obra } from './bloques.js';
import { esfera } from './formas.js';
import { azar } from './anim.js';

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), e4 = new THREE.Euler();

// cubos quietos de un tipo (para el suelo: muchos y sin animación). lista: [[x, y, z, escala?, giroY?], ...]
// (y es el CENTRO del cubo). Cada cubo lleva su tono.
export function quietos(scene, tipo, lista, { sombra = true, recibe = true } = {}) {
  const im = new THREE.InstancedMesh(CUBO, materialTonos(tipo), Math.max(1, lista.length));
  lista.forEach(([x, y, z, s = 1, ry = 0], i) => {
    q4.setFromEuler(e4.set(0, ry, 0)); im.setMatrixAt(i, m4.compose(v4.set(x, y, z), q4, s4.set(s, s, s)));
    im.setColorAt(i, tonoDe(tipo, x, y, z));
  });
  if (!lista.length) im.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0));
  im.castShadow = sombra; im.receiveShadow = recibe; scene.add(im); return im;
}

// ruido de valor con semilla (sin estado)
export function hash2(i, j, s) { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
export function ruido(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// ---------- la sombra en el suelo del estudio ----------
// Un plano invisible que solo recoge la sombra de la luz principal, más una mancha suave justo debajo (la oclusión de
// contacto: lo que hace que la peana se apoye y no flote). y: la altura del suelo; tam: el lado de la mancha.
export function sueloSombra(scene, y = 0, tam = 20, [cx, cz] = [0, 0]) {
  const k = scene.userData.C?.sombra ?? 0.22;
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ opacity: k, color: 0x2a1c14 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(cx, y, cz); suelo.receiveShadow = true; scene.add(suelo);
  const mancha = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial({ map: texSombra(), transparent: true, depthWrite: false, opacity: Math.min(1, k * 3.2), toneMapped: false }));
  mancha.rotation.x = -Math.PI / 2; mancha.position.set(cx, y + 0.01, cz); mancha.renderOrder = -1; scene.add(mancha);
  return { suelo, mancha };
}

// ---------- un árbol de maqueta: tronco de 'alto' y una copa redonda de cubos ----------
// Devuelve { tronco, hojas } (listas de bloques de la obra). Con T0 crece: primero el tronco, luego la copa.
export function arbol(obra, x, z, base, alto = 4, { semilla = 5, T0 = null, T1 = null, hojas = 'hojas', tronco = 'tronco', copa = 1.9 } = {}) {
  const tl = [], hl = [];
  for (let k = 0; k < alto; k++) tl.push(obra.pon(tronco, x, base + k, z));
  const r = azar(semilla), cy = Math.round(base + alto + copa * 0.55);
  for (const [a, y, b] of esfera(copa, [x, cy, z])) {
    if (y < base + alto - 1) continue;
    if (Math.hypot(a - x, y - cy, b - z) > copa - 0.3 && r() < 0.22) continue; // la copa no es una bola perfecta
    hl.push(obra.pon(hojas, a, y, b));
  }
  if (T0 != null) { const m = T0 + (T1 - T0) * 0.35; obra.programa(tl, T0, m, 'y'); obra.programa(hl, m, T1, 'centro'); }
  return { tronco: tl, hojas: hl };
}
// una mata: cuatro o cinco cubos pequeños apiñados (escala 0,6)
export function mata(obra, x, z, base = 0, { tipo = 'hojas', semilla = 3 } = {}) {
  const r = azar(semilla), s = 0.6, L = [];
  for (const [a, b] of [[0, 0], [0.6, 0], [0, 0.6], [0.6, 0.6]]) if (r() < 0.85 || (a === 0 && b === 0)) L.push(obra.pon(tipo, x + a, base, z + b, { s }));
  L.push(obra.pon(tipo, x + 0.3, base + s, z + 0.3, { s }));
  return L;
}

// ---------- la peana: una losa de cubos con costados rectos y la base un poco metida ----------
//   radio: lo que mide (en bloques); forma: 'redonda' (esquinas muy redondeadas) o 'cuadrada' (esquinas en escalón)
//   suelo: el tipo de la cara de arriba; costado: el de las capas de debajo; fondo: capas de debajo (2 o 3)
//   despejar(x, z): true donde no va ni árbol ni mata; arboles: [[x, z, alto], ...]; matas: cuántas
// La cara de arriba está en y = 0 (lo que se construye encima empieza en y = 0). Devuelve { radio, dentro(x, z), base }.
export function isla(scene, { radio = 7, fondo = 2, semilla = 8, suelo = 'suelo', costado = 'peana', forma = 'redonda', ancho = null, hondo = null,
  despejar = null, arboles = [], matas = 0, sombra = true } = {}) {
  const rx = ancho ?? radio, rz = hondo ?? radio, p = forma === 'cuadrada' ? 6 : 2.8;
  const dist = (i, j) => Math.pow(Math.abs(i / (rx + 0.5)) ** p + Math.abs(j / (rz + 0.5)) ** p, 1 / p) * Math.max(rx, rz) + (ruido(i * 0.4, j * 0.4, semilla) - 0.5) * 0.7;
  const dentro = (x, z) => dist(Math.round(x), Math.round(z)) <= Math.max(rx, rz);
  const arriba = [], lados = [], base = [], n = Math.ceil(Math.max(rx, rz) + 1);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const d = dist(i, j); if (d > Math.max(rx, rz)) continue;
    arriba.push([i, -0.5, j]);
    for (let k = 1; k <= fondo; k++) {
      if (k === fondo && d > Math.max(rx, rz) - 1) continue;          // la base, un bloque metida: la peana se despega
      (k === fondo ? base : lados).push([i, -0.5 - k, j]);
    }
  }
  quietos(scene, suelo, arriba); quietos(scene, costado, lados); quietos(scene, costado, base);
  if (sombra) sueloSombra(scene, -fondo, (Math.max(rx, rz) * 2 + 2) * 1.5);
  const libre = (x, z) => !(despejar && despejar(x, z)) && dist(Math.round(x), Math.round(z)) < Math.max(rx, rz) - 1.2;
  if (arboles.length || matas) {
    const ob = new Obra(scene, { semilla }), r = azar(semilla + 3);
    for (const [x, z, a] of arboles) arbol(ob, x, z, 0, a, { semilla: semilla + x });
    for (let k = 0, intentos = 0; k < matas && intentos < 200; intentos++) {
      const x = Math.round((r() - 0.5) * 2 * rx), z = Math.round((r() - 0.5) * 2 * rz);
      if (!libre(x, z) || arboles.some(([a, b]) => Math.hypot(x - a, z - b) < 2.5)) continue;
      mata(ob, x - 0.3, z - 0.3, 0, { semilla: k + semilla, tipo: k % 3 === 2 ? 'menta' : 'hojas' }); k++;
    }
    ob.listo();
  }
  return { radio, dentro, base: -fondo };
}

// ---------- la peana escalonada: una meseta plana y gradas de un bloque alrededor ----------
//   alto: bloques de la meseta (donde se construye); meseta: [x0, x1, z0, z1] plana y despejada
//   gradas: cuántos escalones bajan (y lo ancho de cada uno: paso); suelo y costado: como en isla
//   C.altura(i, j): la altura de la cara de arriba en (i, j) (0 fuera de la peana)
export function colina(scene, { alto = 3, meseta = [-8, 8, -5, 5], paso = 2, suelo = 'suelo', costado = 'peana', arboles = [], matas = 0, semilla = 3,
  despejar = null, sombra = true } = {}) {
  const [x0, x1, z0, z1] = meseta, R = 1.6;
  const fuera = (i, j) => { // lo que sale de la meseta (con las esquinas redondeadas)
    const dx = Math.max(x0 - i, 0, i - x1), dz = Math.max(z0 - j, 0, j - z1);
    return Math.hypot(dx, dz) + (ruido(i * 0.3, j * 0.3, semilla) - 0.5) * 0.4;
  };
  const altura = (i, j) => { const d = fuera(i, j); if (d <= R * 0.3) return alto; const k = Math.ceil((d - R * 0.3) / paso); return Math.max(0, alto - k); };
  const arriba = [], lados = [], n = alto * paso + 2;
  for (let i = x0 - n; i <= x1 + n; i++) for (let j = z0 - n; j <= z1 + n; j++) {
    const h = altura(i, j); if (h < 1) continue;
    arriba.push([i, h - 0.5, j]);
    const mn = Math.min(altura(i + 1, j), altura(i - 1, j), altura(i, j + 1), altura(i, j - 1));
    for (let k = h - 1; k >= 1; k--) if (mn < k) lados.push([i, k - 0.5, j]);
  }
  quietos(scene, suelo, arriba); quietos(scene, costado, lados);
  if (sombra) sueloSombra(scene, 0, (Math.max(x1 - x0, z1 - z0) + 2 * n) * 1.4, [(x0 + x1) / 2, (z0 + z1) / 2]);
  if (arboles.length || matas) {
    const ob = new Obra(scene, { semilla: semilla + 9 }), r = azar(semilla);
    for (const [x, z, a] of arboles) arbol(ob, x, z, altura(x, z), a, { semilla: semilla + x });
    for (let k = 0, intentos = 0; k < matas && intentos < 300; intentos++) {
      const x = Math.round(x0 - n + r() * (x1 - x0 + 2 * n)), z = Math.round(z0 - n + r() * (z1 - z0 + 2 * n)), h = altura(x, z);
      if (!h || (despejar && despejar(x, z)) || (h === alto && !despejar)) continue;
      mata(ob, x - 0.3, z - 0.3, h, { semilla: k }); k++;
    }
    ob.listo();
  }
  return { altura, alto };
}

// ---------- al fondo: unas pocas piezas sueltas, pequeñas y claras (dan hondura sin hacer paisaje) ----------
export function lejos(scene, { semilla = 9, piezas = 9, desde = 22, hasta = 40, y = 0, tipos = ['peana', 'hojasLejos', 'suelo'] } = {}) {
  const r = azar(semilla), ob = new Obra(scene, { sombras: false, semilla });
  for (let k = 0; k < piezas; k++) {
    const a = Math.PI + (r() - 0.5) * 2.4, d = desde + r() * (hasta - desde), x = Math.round(Math.sin(a) * d), z = Math.round(Math.cos(a) * d);
    if (k % 3 === 1) arbol(ob, x, z, y, 2 + Math.floor(r() * 2), { semilla: k, hojas: 'hojasLejos', copa: 1.5 });
    else { const h = 1 + Math.floor(r() * 3), t = tipos[k % tipos.length]; for (let j = 0; j < h; j++) ob.pon(t, x, y + j, z); }
  }
  ob.listo();
}
// el suelo del estudio sin peana (solo su sombra)
export function pradera(scene, y = 0) { return sueloSombra(scene, y, 40); }
// El look no tiene cielo: nubes() no pone nada (se deja para que un plano antiguo no se rompa).
export function nubes() { return { mueve() {} }; }
