// Las cifras hechas objeto: en la maqueta un número se construye, no se escribe. Columnas que crecen, cubos que se
// cuentan, pilas que suben, un queso al que le falta un trozo. Todo blanco y lo que la voz nombra, en acento; el número
// escrito va encima, en la capa 2D (cifra() de texto.js), pegado a su pieza con P(x, y, z).
//
//   barras(valores, { destaca })    columnas sobre el suelo; b.crecer(u) las levanta; b.cima(k) -> [x, y, z] de la k
//   cubos(n, { columnas, destaca }) n cubitos en cuadrícula (100 = 10 x 10): c.aparecer(t, t0, ritmo), c.pintar(k, color)
//   pila(n, { forma })              monedas o cajas apiladas: p.subir(k) enseña las k primeras
//   quesito(partes, { destaca })    un queso de partes (fracciones que suman 1): q.sacar(u) separa la destacada
//   moneda({ color, radio })        UNA moneda que se reconoce: canto acanalado, anillo en un tono y centro en otro, y el
//                                   € en relieve. m.deCanto(k): de plana (0) a de pie sobre su canto (1); gírala con rotation.y
//   monedas(n, { porTorre, columnas, destaca })   muchas monedas (dibujadas de una vez, aguantan cientos) que caen a
//                                   torres; porTorre: 1 = repartidas en cuadrícula. m.caer(t, t0, t1), m.cima(k) de la torre k
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, COLOR } from './materiales.js';
import { back, clamp, easeOut, azar } from './anim.js';

export function barras(valores, { ancho = 0.42, hueco = 0.2, altoMax = 2, destaca = -1, fondo, color = 'blanco', acento = 'acento' } = {}) {
  const g = new THREE.Group(), max = Math.max(...valores), n = valores.length, f = fondo ?? ancho;
  const paso = ancho + hueco, cols = [];
  valores.forEach((v, k) => {
    const geo = new RoundedBoxGeometry(ancho, 1, f, 3, Math.min(ancho, f) * 0.08); geo.translate(0, 0.5, 0);
    const m = new THREE.Mesh(geo, mat(k === destaca ? acento : color)); m.castShadow = m.receiveShadow = true;
    m.position.x = (k - (n - 1) / 2) * paso; g.add(m); cols.push({ m, alto: (v / max) * altoMax });
  });
  // una base fina debajo de todas, como el eje de una gráfica
  const base = new THREE.Mesh(new RoundedBoxGeometry(n * paso + hueco, 0.03, f + 0.2, 2, 0.01), mat('hueso')); base.position.y = 0.015; base.receiveShadow = true; g.add(base);
  g.crecer = (u, { escalon = 0.12 } = {}) => cols.forEach((c, k) => { const e = easeOut(clamp(u * (1 + escalon * n) - k * escalon)); c.m.scale.y = Math.max(0.001, c.alto * e); c.m.visible = e > 0.001; });
  g.cima = (k) => [cols[k].m.position.x * g.scale.x + g.position.x, cols[k].m.scale.y * g.scale.y + g.position.y + 0.03, g.position.z];
  g.columnas = cols;
  g.crecer(1);
  return g;
}

export function cubos(n, { columnas = 10, lado = 0.16, hueco = 0.03, destaca = [], color = 'blanco', acento = 'acento' } = {}) {
  const g = new THREE.Group(), filas = Math.ceil(n / columnas), paso = lado + hueco;
  const geo = new RoundedBoxGeometry(lado, lado, lado, 2, lado * 0.12); geo.translate(0, lado / 2, 0);
  const lista = [];
  for (let k = 0; k < n; k++) {
    const m = new THREE.Mesh(geo, mat(destaca.includes(k) ? acento : color)); m.castShadow = m.receiveShadow = true;
    m.position.set((k % columnas - (columnas - 1) / 2) * paso, 0, (Math.floor(k / columnas) - (filas - 1) / 2) * paso);
    g.add(m); lista.push(m);
  }
  g.lista = lista;
  // van cayendo de uno en uno (ritmo: segundos entre uno y el siguiente)
  g.aparecer = (t, t0 = 0, ritmo = 0.02) => lista.forEach((m, k) => {
    const u = clamp((t - t0 - k * ritmo) / 0.3); m.visible = u > 0;
    m.position.y = (1 - easeOut(u)) * lado * 4; m.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * u));
  });
  g.pintar = (k, c) => { lista[k].material = mat(c); };
  return g;
}

export function pila(n, { forma = 'moneda', tam = 0.3, color = 'hueso', acento = null } = {}) {
  const g = new THREE.Group(), lista = [];
  const alto = forma === 'moneda' ? tam * 0.12 : tam * 0.7;
  let geo;
  if (forma === 'moneda') {
    const r = tam / 2, perfil = [[0, 0], [r * 0.97, 0], [r, alto * 0.15], [r, alto * 0.85], [r * 0.97, alto], [r * 0.82, alto], [r * 0.8, alto * 0.9], [0, alto * 0.9]];
    geo = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 48);
  } else { geo = new RoundedBoxGeometry(tam, alto, tam * 0.8, 2, tam * 0.04); geo.translate(0, alto / 2, 0); }
  for (let k = 0; k < n; k++) {
    const m = new THREE.Mesh(geo, mat(acento && k === n - 1 ? acento : color)); m.castShadow = m.receiveShadow = true;
    m.position.y = k * alto * 1.02; m.rotation.y = (k * 0.37) % 1 * 0.3; g.add(m); lista.push(m);
  }
  g.lista = lista;
  g.subir = (k) => lista.forEach((m, i) => { const u = clamp(k - i); m.visible = u > 0; m.position.y = i * alto * 1.02 + (1 - back(u, 1.6)) * alto * 3; });
  g.altoDe = (k) => k * alto * 1.02;
  return g;
}

export function quesito(partes, { radio = 0.9, alto = 0.28, destaca = 0, color = 'blanco', acento = 'acento' } = {}) {
  const g = new THREE.Group(), trozos = [];
  let a0 = 0;
  partes.forEach((p, k) => {
    const a = p * Math.PI * 2;
    const geo = new THREE.CylinderGeometry(radio, radio, alto, Math.max(8, Math.round(64 * p)), 1, false, a0, a); geo.translate(0, alto / 2, 0);
    // las dos caras del corte
    const clave = k === destaca ? acento : (k % 2 ? 'hueso' : color);
    const m = new THREE.Mesh(geo, mat(clave)); m.castShadow = m.receiveShadow = true;
    const tapa = (ang) => { const pg = new THREE.PlaneGeometry(radio, alto); pg.translate(radio / 2, alto / 2, 0); const t = new THREE.Mesh(pg, mat(clave, { doble: true })); t.rotation.y = ang - Math.PI / 2; t.castShadow = true; return t; };
    const tr = new THREE.Group(); tr.add(m, tapa(a0), tapa(a0 + a));
    tr.userData.medio = a0 + a / 2; g.add(tr); trozos.push(tr);
    a0 += a;
  });
  g.trozos = trozos;
  g.sacar = (u, { k = destaca, lejos = 0.35, sube = 0.12 } = {}) => {
    trozos.forEach((t) => t.position.set(0, 0, 0));
    const t = trozos[k], e = easeOut(u), m = t.userData.medio;
    t.position.set(Math.sin(m) * lejos * e, sube * Math.sin(Math.PI * Math.min(1, u)) * 0 + sube * e, Math.cos(m) * lejos * e);
  };
  void COLOR;
  return g;
}

// ---------------- monedas ----------------
// las piezas de una moneda plana (radio r, grueso h), con su base en y = 0: el cuerpo con el canto acanalado, el aro
// en relieve de cada cara, el centro (de otro tono) y el €. Se comparten entre todas las monedas del mismo tamaño.
const GEOS = new Map();
function piezasMoneda(r, h) {
  const key = r + '|' + h; if (GEOS.has(key)) return GEOS.get(key);
  // el cuerpo: un cilindro con el borde acanalado (60 estrías)
  const cuerpo = new THREE.CylinderGeometry(r, r, h * 0.8, 240, 1);
  const pos = cuerpo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), d = Math.hypot(x, z); if (d < r * 0.99) continue;
    const a = Math.atan2(z, x), f = 1 - 0.035 * (0.5 + 0.5 * Math.cos(a * 60));
    pos.setX(i, x * f); pos.setZ(i, z * f);
  }
  cuerpo.computeVertexNormals(); cuerpo.translate(0, h / 2, 0);
  // el aro de las dos caras: un perfil girado que sobresale un poco
  const e = h * 0.12, aroP = (y0, s) => [[r * 0.74, y0], [r * 0.76, y0 + s * e], [r * 0.93, y0 + s * e], [r * 0.965, y0]];
  const arr = new THREE.LatheGeometry(aroP(h * 0.9, 1).map(([x, y]) => new THREE.Vector2(x, y)), 64);
  const abj = new THREE.LatheGeometry(aroP(h * 0.1, -1).reverse().map(([x, y]) => new THREE.Vector2(x, y)), 64);
  const aro = mergeSencillo([arr, abj]);
  // el centro: un disco un poco más bajo que el aro, del otro tono
  const centro = new THREE.CylinderGeometry(r * 0.745, r * 0.745, h * 0.86, 64); centro.translate(0, h / 2, 0);
  // el €: una C abierta a la derecha y dos barras, extruidas y tumbadas sobre la cara de arriba
  const ro = r * 0.44, ri = ro * 0.7, a0 = 0.75, a1 = Math.PI * 2 - 0.75;
  const c = new THREE.Shape(); c.absarc(0, 0, ro, a0, a1, false); c.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri); c.absarc(0, 0, ri, a1, a0, true); c.closePath();
  const barra = (y) => { const b = new THREE.Shape(); const bw = ro * 1.45, bh = ro * 0.15; b.moveTo(-ro * 1.12, y - bh / 2); b.lineTo(-ro * 1.12 + bw, y - bh / 2); b.lineTo(-ro * 1.12 + bw, y + bh / 2); b.lineTo(-ro * 1.12, y + bh / 2); b.closePath(); return b; };
  const euro = new THREE.ExtrudeGeometry([c, barra(ro * 0.2), barra(-ro * 0.2)], { depth: e * 0.9, bevelEnabled: true, bevelThickness: e * 0.3, bevelSize: r * 0.012, bevelSegments: 2, curveSegments: 24 });
  euro.rotateX(-Math.PI / 2); euro.translate(0, h * 0.93, 0);
  const o = { cuerpo, aro, centro, euro, alto: h + e }; GEOS.set(key, o); return o;
}
// junta geometrías del mismo tipo (posiciones y normales) en una
function mergeSencillo(lista) {
  const ps = [], ns = [];
  for (const g0 of lista) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); ps.push(...g.attributes.position.array); ns.push(...g.attributes.normal.array); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); return m;
}
// los dos tonos de una moneda según su color: [aro y cuerpo, centro]
const TONOS = { blanco: ['blanco', 'hueso'], hueso: ['hueso', 'blanco'], acento: ['acento', 'acentoClaro'], acentoClaro: ['acentoClaro', 'blanco'], gris: ['gris', 'blanco'], contra: ['contra', 'blanco'], bien: ['bien', 'blanco'] };

export function moneda({ radio = 0.12, grueso, color = 'acento', brillo = 0 } = {}) {
  const h = grueso ?? radio * 0.2, P = piezasMoneda(radio, h), [a, b] = TONOS[color] || TONOS.blanco;
  const ma = mat(a, { brillo }), mb = mat(b, { brillo: brillo * 0.5 });
  const cuerpo = new THREE.Group();
  for (const [geo, m] of [[P.cuerpo, ma], [P.aro, ma], [P.centro, mb], [P.euro, ma]]) { const x = new THREE.Mesh(geo, m); x.castShadow = x.receiveShadow = true; x.position.y = -h / 2; cuerpo.add(x); }
  const g = new THREE.Group(); g.add(cuerpo); cuerpo.position.y = h / 2;
  g.deCanto = (k) => { const e = clamp(k); cuerpo.rotation.x = Math.PI / 2 * e; cuerpo.position.y = h / 2 + (radio - h / 2) * e; };
  g.userData.radio = radio; g.userData.alto = P.alto;
  return g;
}

export function monedas(n, { porTorre = 10, columnas = 6, radio = 0.12, grueso, paso, destaca = [], color = 'blanco', acento = 'acento', semilla = 4 } = {}) {
  const h = grueso ?? radio * 0.2, P = piezasMoneda(radio, h), torres = Math.ceil(n / porTorre), filas = Math.ceil(torres / columnas);
  const pp = paso ?? radio * (porTorre > 1 ? 2.6 : 2.25), dy = P.alto * 1.02;
  const base = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, metalness: 0 });
  const g = new THREE.Group(), partes = [];
  const [ca, cb] = (TONOS[color] || TONOS.blanco).map((c) => new THREE.Color(COLOR[c])), [aa, ab] = (TONOS[acento] || TONOS.acento).map((c) => new THREE.Color(COLOR[c]));
  for (const [geo, tono] of [[P.cuerpo, 0], [P.aro, 0], [P.centro, 1], [P.euro, 0]]) {
    const m = new THREE.InstancedMesh(geo, base, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;   // las cajas de instancias se calculan una vez: sin esto, desaparecen
    for (let i = 0; i < n; i++) m.setColorAt(i, destaca.includes(i) ? (tono ? ab : aa) : (tono ? cb : ca));
    g.add(m); partes.push(m);
  }
  const r = azar(semilla), sitio = [];
  for (let i = 0; i < n; i++) {
    const tz = i % torres, nivel = Math.floor(i / torres);       // se reparten: cada moneda nueva, a la torre siguiente
    const c = tz % columnas, f = Math.floor(tz / columnas);
    sitio.push({ x: (c - (columnas - 1) / 2) * pp, z: (f - (filas - 1) / 2) * pp, y: nivel * dy, giro: r() * 6.28, lado: r() - 0.5, tz });
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3(), cero = new THREE.Vector3(0, 0, 0);
  const poner = (i, x, y, z, rx, ry, rz, s) => {
    E.set(rx, ry, rz); Q.setFromEuler(E); S.setScalar(s);
    // gira alrededor del centro de la moneda (no de su base)
    V.set(0, -h / 2, 0).applyQuaternion(Q).multiplyScalar(s); M.compose(cero.set(x + V.x, y + h / 2 + V.y, z + V.z), Q, S);
    for (const m of partes) m.setMatrixAt(i, M);
  };
  // caen de una en una entre t0 y t1, desde 'altura', a su sitio (torres que crecen a la vez); 'hasta': cuántas caen
  g.caer = (t, t0, t1, { altura = 0.9, dura = 0.28, hasta = n } = {}) => {
    for (let i = 0; i < n; i++) {
      const s = sitio[i], ti = t0 + (t1 - t0) * (i / Math.max(1, hasta - 1));
      const u = i < hasta ? clamp((t - ti) / dura) : 0;
      if (u <= 0) { poner(i, 0, -50, 0, 0, 0, 0, 0.0001); continue; }
      const k = easeOut(u), c = 1 - k;
      poner(i, s.x, s.y + c * altura, s.z, c * 1.4 * s.lado, s.giro, c * 0.9, 1);
    }
    for (const m of partes) m.instanceMatrix.needsUpdate = true;
  };
  g.cima = (k) => { const lv = Math.floor((n - 1 - k) / torres) + 1, s = sitio[k]; return [s.x + g.position.x, lv * dy + g.position.y, s.z + g.position.z]; };
  g.sitio = sitio; g.torres = torres;
  g.medidas = { ancho: (Math.min(columnas, torres) - 1) * pp + radio * 2, fondo: (filas - 1) * pp + radio * 2, alto: Math.ceil(n / torres) * dy };
  g.caer(1e9, 0, 0);
  return g;
}

