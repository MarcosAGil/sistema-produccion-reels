// Las formas base de caramelo: todo es blando, redondo y con brillo. No hay aristas: una caja es una almohada, un
// cilindro es una pastilla, un cable es un churro. Con estas piezas se construye cualquier cosa (objetos.js es el
// modelo de cómo).
//
// Regla de todas: el origen está en la BASE de la pieza (y = 0 es donde toca el suelo), para que se apoye sola y se
// aplaste contra el suelo con aplastar() o gelatina(). Medidas en unidades del mundo: una persona del kit mide 2.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const conBase = (geo, y) => { geo.translate(0, y, 0); return geo; };
const malla = (geo, material, pos) => { const m = new THREE.Mesh(geo, material); if (pos) m.position.set(...pos); return m; };

// esfera (la bola, la cabeza, el botón). achatar: 1 redonda, 0,6 un caramelo de botón
export function esfera(r, material, { pos = null, achatar = 1, seg = 48 } = {}) {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.6));
  g.scale(1, achatar, 1); conBase(g, r * achatar);
  return malla(g, material, pos);
}
// cápsula (la pastilla, un brazo, una pierna, el cuerpo de una persona): radio y largo de la parte recta
export function capsula(r, largo, material, { pos = null, seg = 40 } = {}) {
  return malla(conBase(new THREE.CapsuleGeometry(r, largo, 12, seg), r + largo / 2), material, pos);
}
// caja blanda (una almohada, un mueble, un paquete, un edificio): esquinas de radio r
export function cajaBlanda(w, h, d, r, material, { pos = null, seg = 6 } = {}) {
  r = Math.min(r, w / 2, h / 2, d / 2) * 0.999;
  return malla(conBase(new RoundedBoxGeometry(w, h, d, seg, r), h / 2), material, pos);
}
// pastilla (un cilindro de bordes redondos): una moneda, un botón, una peana, un plato, una rueda tumbada
export function pastilla(r, h, material, { borde = null, pos = null, seg = 64 } = {}) {
  const b = Math.min(borde ?? h * 0.45, h / 2, r * 0.9), pts = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * (i / 10); pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, b + Math.sin(a) * b)); }
  for (let i = 0; i <= 10; i++) { const a = (Math.PI / 2) * (i / 10); pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); }
  pts.push(new THREE.Vector2(0, h));
  return malla(new THREE.LatheGeometry(pts, seg), material, pos);
}
// torno: un perfil [[radio, alto], ...] que gira (botellas, vasos, macetas, lámparas, una peonza). Los puntos se
// suavizan solos: no salen aristas.
export function torno(perfil, material, { pos = null, seg = 64, suave = 80 } = {}) {
  const c = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
  return malla(new THREE.LatheGeometry(c.getSpacedPoints(suave), seg), material, pos);
}
// dona (un aro, un flotador, un anillo de progreso, una rueda): tumbada en el suelo
export function dona(R, r, material, { pos = null, arco = Math.PI * 2 } = {}) {
  const g = new THREE.TorusGeometry(R, r, 32, 96, arco); g.rotateX(-Math.PI / 2); conBase(g, r);
  return malla(g, material, pos);
}
// gota (agua, una lágrima, una chincheta de mapa al revés)
export function gota(r, material, { pos = null, punta = 1.6 } = {}) {
  // media esfera abajo y una punta que se cierra sin arista; punta: el alto total en radios por encima del centro
  const pts = [], H = r * (1 + punta);
  for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * (i / 20); pts.push(new THREE.Vector2(Math.cos(a) * r, r + Math.sin(a) * r)); }
  for (let i = 1; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector2(r * Math.pow(Math.cos(u * Math.PI / 2), 1.3), r + (H - r) * u)); }
  pts[pts.length - 1].x = 0;
  const g = new THREE.LatheGeometry(pts, 48);
  return malla(g, material, pos);
}
// churro: un tubo blando por unos puntos [[x, y, z], ...] con las puntas redondas (un cable, un asa, un brazo que se
// dobla, una flecha, un camino)
export function churro(puntos, r, material, { pos = null, cerrado = false, seg = 120 } = {}) {
  const curva = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), cerrado, 'centripetal');
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, seg, r, 24, cerrado), material));
  if (!cerrado) for (const u of [0, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), material); b.position.copy(curva.getPoint(u)); g.add(b); }
  g.userData.curva = curva;
  if (pos) g.position.set(...pos);
  return g;
}

// placa blanda: un contorno con grosor y el canto muy redondo (una pantalla, una tarjeta, una galleta, una señal).
// forma: una THREE.Shape (silueta()) o { w, l, r }. Queda tumbada; de pie: .rotation.x = Math.PI / 2 o usa enPie().
export function placaBlanda(forma, grosor, material, { pos = null, curvas = 32 } = {}) {
  const s = forma instanceof THREE.Shape ? forma : rectRedondo(forma.w, forma.l, forma.r ?? Math.min(forma.w, forma.l) * 0.2);
  const b = grosor * 0.48;
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, grosor - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 8, curveSegments: curvas });
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
  return malla(g, material, pos);
}
// pone de pie una placa (su cara de arriba mira a la cámara) con la base en el suelo
export function enPie(placa, alto) {
  const g = new THREE.Group(); placa.rotation.x = Math.PI / 2; placa.position.y = alto / 2; g.add(placa); return g;
}
export function rectRedondo(w, l, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -l / 2;
  r = Math.min(r, w / 2 - 1e-4, l / 2 - 1e-4);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + l - r); s.absarc(x + w - r, y + l - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + l); s.absarc(x + r, y + l - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
// una silueta cerrada y suave por unos puntos [[x, y], ...] (para placaBlanda: una hoja, una nube, una pieza de puzle)
export function silueta(puntos, n = 160) {
  const c = new THREE.SplineCurve(puntos.map(([x, y]) => new THREE.Vector2(x, y)).concat([new THREE.Vector2(...puntos[0])]));
  return new THREE.Shape(c.getSpacedPoints(n));
}

// ---------------------------------------------------------------- juntar y colocar
export function grupo(...hijos) { const g = new THREE.Group(); for (const h of hijos.flat()) if (h) g.add(h); return g; }
// baja (o sube) un grupo para que lo más bajo toque y = 0, sin moverlo en x ni z
export function apoyar(obj) {
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj);
  const g = new THREE.Group(); obj.position.y -= b.min.y; g.add(obj); return g;
}
// lo que mide un objeto ya hecho: { w, h, d, centro }
export function medidas(obj) {
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  return { w: s.x, h: s.y, d: s.z, centro: [c.x, c.y, c.z], arriba: b.max.y };
}

// ---------------------------------------------------------------- gelatina (adaptado de mg-styles-15, MIT)
// Deforma una pieza como una gominola: aplastar (s < 0) la ensancha por el medio como un barril; estirar (s > 0) la
// adelgaza; doblar [x, z] inclina la punta hacia un lado (lo que se balancea). Se hace en la GPU, sin rehacer la
// forma. Úsalo en piezas sueltas (una letra hinchada, una gota, un botón); para un grupo entero, aplastar() de anim.js.
//   const g = hacerGelatina(malla, alto);    una vez, al construir (alto: lo que mide la pieza)
//   hacerGelatina(malla, alto, { abomba })   abomba: cuánto se ensancha por el medio al aplastar (0,55 por defecto;
//                                            0,15 a 0,25 en piezas ANCHAS y bajas, como una tecla o un cojín: si no,
//                                            se salen por los lados; 0 = solo se aplasta, sin barril)
//   gelatina(malla, s, [dx, dz]);           en cada fotograma (s del muelle, de caida o de lo que quieras)
export function hacerGelatina(mesh, alto, { abomba = 0.55 } = {}) {
  const meshes = []; mesh.traverse((c) => { if (c.isMesh) meshes.push(c); });
  for (const m of meshes) {
    const antes = m.material.onBeforeCompile, claveAntes = m.material.customProgramCacheKey?.() ?? '';
    m.material = m.material.clone();
    // clone() no copia lo que haga el shader del material (el hielo, por ejemplo): se encadena
    const previo = typeof antes === 'function' && antes !== THREE.Material.prototype.onBeforeCompile ? antes : null;
    const u = { gS: { value: 0 }, gB: { value: new THREE.Vector2() }, gH: { value: alto }, gA: { value: abomba } };
    m.userData.gel = u;
    m.material.onBeforeCompile = (sh, r) => {
      if (previo) previo(sh, r);
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'uniform float gS; uniform vec2 gB; uniform float gH; uniform float gA;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float hn = clamp(transformed.y / gH, 0.0, 1.25);
        float kxy = inversesqrt(max(1.0 + gS, 0.3));
        float bul = 1.0 + 4.0 * hn * (1.0 - hn) * (-gA * gS);
        transformed.x = transformed.x * kxy * bul + gB.x * hn * hn;
        transformed.z = transformed.z * kxy * bul + gB.y * hn * hn;
        transformed.y *= 1.0 + gS;`);
    };
    m.material.customProgramCacheKey = () => 'gelatina' + (previo ? '+' + claveAntes : '');   // abomba es un uniform: el mismo programa vale
  }
  return mesh;
}
export function gelatina(mesh, s = 0, doblar = [0, 0]) {
  mesh.traverse((c) => { if (c.userData.gel) { c.userData.gel.gS.value = s; c.userData.gel.gB.value.set(doblar[0], doblar[1]); } });
  return mesh;
}
