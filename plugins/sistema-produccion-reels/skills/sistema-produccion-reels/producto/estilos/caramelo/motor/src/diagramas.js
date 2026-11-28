// Lo que explica, en blando: flechas de churro, columnas de gominola que crecen con muelle, un anillo de progreso, un
// camino de pasos (peanas) por el que algo avanza y el despiece (separar las capas de algo para verlo por dentro).
// Todo se mueve con u de 0 a 1 o con t: se llama a .set(...) en cada fotograma.
import * as THREE from 'three';
import { C, mat } from './materiales.js';
import { pastilla, cajaBlanda, torno } from './formas.js';
import { clamp, colaLarga, muelle, easeOut } from './anim.js';
import { sombras } from './escenario.js';

// ---------------------------------------------------------------- flecha
// Una flecha de churro de 'desde' a 'hasta' (puntos del mundo) que hace un arco de 'alto'. set(u) la dibuja hasta u.
// La punta es un cono de gominola de punta redonda. Para un proceso: varias flechas, una tras otra.
export function flecha({ desde = [-1, 0.5, 0], hasta = [1, 0.5, 0], alto = 0.8, r = 0.07, color = C.chicle, material = null } = {}) {
  const a = new THREE.Vector3(...desde), b = new THREE.Vector3(...hasta), m = a.clone().lerp(b, 0.5); m.y += alto;
  const curva = new THREE.QuadraticBezierCurve3(a, m, b);
  const M = material || mat.gominola(color, 0.8);
  const n = 140, geo = new THREE.TubeGeometry(curva, n, r, 20, false);
  const tubo = new THREE.Mesh(geo, M);
  const cola = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M); cola.position.copy(a);
  const L = r * 4.4, punta = torno([[0, 0], [r * 2.4, 0.0001], [r * 2.6, L * 0.12], [r * 0.5, L * 0.9], [0, L]], M, { seg: 32 });
  const g = new THREE.Group(); g.add(tubo, cola, punta);
  const porCara = geo.index.count / n, eje = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  g.set = (u) => {
    u = clamp(u); g.visible = u > 0.001;
    const k = Math.max(0, u - 0.02);
    geo.setDrawRange(0, Math.floor(n * k) * porCara);
    const p = curva.getPoint(k), tg = curva.getTangent(k);
    punta.position.copy(p); q.setFromUnitVectors(eje, tg); punta.quaternion.copy(q);
    const s = Math.min(1, u * 6); punta.scale.setScalar(s);
    return g;
  };
  g.curva = curva;
  return sombras(g.set(1));
}

// ---------------------------------------------------------------- columnas
// Columnas de gominola en fila (una gráfica de barras de verdad): valores de 0 a 1, alto máximo, ancho de cada una.
// set(t, t0, paso): cada una brota en t0 + i·paso con un muelle (se pasa, se aplasta y se queda). resalta: el índice
// que va en el color vivo (el resto, pastel). Devuelve también dónde está la punta de cada una (para su rótulo).
export function columnas(valores, { alto = 2.2, ancho = 0.55, hueco = 0.25, resalta = -1, colores = [C.lila, C.melocoton, C.menta, C.cielo, C.mantequilla], vivo = C.chicle } = {}) {
  const g = new THREE.Group(), cols = [], n = valores.length, total = n * ancho + (n - 1) * hueco;
  valores.forEach((v, i) => {
    const h = Math.max(ancho, alto * v), m = i === resalta ? mat.gominola(vivo) : mat.gominola(colores[i % colores.length], 0.7);
    const c = cajaBlanda(ancho, h, ancho, ancho * 0.42, m); c.position.x = -total / 2 + ancho / 2 + i * (ancho + hueco);
    g.add(c); cols.push({ malla: c, h });
  });
  g.set = (t, t0 = 0, paso = 0.18) => {
    cols.forEach((c, i) => {
      const ti = t0 + i * paso, u = clamp((t - ti) / 0.4);
      const sy = u <= 0 ? 0.0001 : u < 1 ? easeOut(u) * 1.08 : 1 + muelle(t, ti + 0.4, { fuerza: 0.08, frec: 3, amort: 5 });
      c.malla.scale.set(1 + (1 - Math.min(1, sy)) * 0.15, Math.max(0.0001, sy), 1 + (1 - Math.min(1, sy)) * 0.15);
    });
    return g;
  };
  g.puntas = () => cols.map((c) => { const p = new THREE.Vector3(c.malla.position.x, c.h * c.malla.scale.y, 0); return g.localToWorld(p).toArray(); });
  g.ancho = total;
  return sombras(g.set(99));
}

// ---------------------------------------------------------------- anillo de progreso
// Un aro tumbado (o de pie con .rotation.x = Math.PI / 2) que se llena de gominola: set(u) con u de 0 a 1.
export function anillo({ R = 1, r = 0.16, color = C.chicle, fondo = C.lila } = {}) {
  const g = new THREE.Group();
  const pista = new THREE.Mesh(new THREE.TorusGeometry(R, r * 0.62, 24, 120), mat.plastico(fondo)); g.add(pista);
  const M = mat.gominola(color), pasos = 120, cache = new Map();
  const lleno = new THREE.Mesh(new THREE.TorusGeometry(R, r, 28, 8, 0.01), M); g.add(lleno);
  const cabo = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), M), cabo0 = cabo.clone(); g.add(cabo, cabo0);
  cabo0.position.set(R, 0, 0);
  g.set = (u) => {
    u = clamp(u); const k = Math.max(1, Math.round(u * pasos));
    if (!cache.has(k)) cache.set(k, new THREE.TorusGeometry(R, r, 28, Math.max(4, k), (k / pasos) * Math.PI * 2 * 0.999));
    lleno.geometry = cache.get(k); lleno.visible = cabo.visible = cabo0.visible = u > 0.004;
    const a = (k / pasos) * Math.PI * 2; cabo.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    return g;
  };
  // empieza arriba y va en el sentido de las agujas del reloj, mirando a la cámara
  g.rotation.z = Math.PI / 2; g.scale.x = -1;
  const e = new THREE.Group(); e.add(g); e.set = (u) => { g.set(u); return e; }; e.position.y = R + r;
  return sombras(e.set(1));
}

// ---------------------------------------------------------------- camino de pasos
// Un camino de peanas (pastillas) por unos puntos del suelo [[x, z], ...]: un proceso de varios pasos. Cada peana
// brota cuando le toca (set(t, t0, paso)); posicion(u) da el punto del camino (u de 0 a 1) para llevar algo encima
// (con colaLarga entre parada y parada: pasa(t, ...)). colores: uno por paso; el paso activo se resalta con vivo.
export function camino(puntos, { radio = 0.55, alto = 0.22, colores = [C.lila, C.melocoton, C.menta, C.cielo], vivo = C.chicle, punteado = true } = {}) {
  const g = new THREE.Group(), peanas = [];
  puntos.forEach(([x, z], i) => { const p = pastilla(radio, alto, mat.gominola(colores[i % colores.length], 0.7)); p.position.set(x, 0, z); g.add(p); peanas.push(p); });
  const curva = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, alto + 0.02, z)), false, 'centripetal');
  const bolas = [];
  if (punteado) {
    const L = curva.getLength(), n = Math.floor(L / 0.28), M = mat.plastico(C.nube);
    for (let i = 1; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), M); const p = curva.getPointAt(i / n); b.position.set(p.x, 0.06, p.z); g.add(b); bolas.push({ b, u: i / n }); }
  }
  g.set = (t, t0 = 0, paso = 0.25, activo = -1) => {
    peanas.forEach((p, i) => {
      const ti = t0 + i * paso, u = clamp((t - ti) / 0.35);
      const s = u <= 0 ? 0.0001 : u < 1 ? easeOut(u) * 1.06 : 1 + muelle(t, ti + 0.35, { fuerza: 0.05 });
      p.scale.set(s, i === activo ? 1.35 : Math.max(0.0001, Math.min(1.2, s)), s);
      p.material.emissiveIntensity = i === activo ? 1.8 : 1;
    });
    const fin = t0 + (puntos.length - 1) * paso;
    for (const { b, u } of bolas) b.scale.setScalar(clamp((t - t0 - u * (fin - t0)) / 0.2) || 0.0001);
    return g;
  };
  g.posicion = (u) => curva.getPointAt(clamp(u)).toArray();
  g.peanas = peanas;
  return sombras(g.set(99));
}

// ---------------------------------------------------------------- despiece
// Separa las piezas de un grupo para ver lo de dentro: cada hijo se va 'paso' unidades por su eje (por defecto, hacia
// arriba en orden) con la cola larga, y vuelve si u baja. Guarda solo la posición inicial (en el primer uso).
export function separar(grupo, u, { eje = [0, 1, 0], paso = 0.5, retraso = 0.12 } = {}) {
  const n = grupo.children.length;
  grupo.children.forEach((c, i) => {
    if (!c.userData.base) c.userData.base = c.position.toArray();
    const k = colaLarga(clamp((u * (1 + retraso * n) - i * retraso)));
    c.position.set(c.userData.base[0] + eje[0] * paso * i * k, c.userData.base[1] + eje[1] * paso * i * k, c.userData.base[2] + eje[2] * paso * i * k);
  });
  return grupo;
}

// ---------------------------------------------------------------- peana
// Una peana de pastilla (pone algo en alto y en su sitio, lejos de los subtítulos). Devuelve el grupo y su alto.
export function peana({ radio = 1, alto = 0.5, color = C.nube } = {}) {
  const p = pastilla(radio, alto, mat.plastico(color), { borde: alto * 0.35 });
  const g = new THREE.Group(); g.add(p); g.userData.alto = alto; g.alto = alto;
  return sombras(g);
}
