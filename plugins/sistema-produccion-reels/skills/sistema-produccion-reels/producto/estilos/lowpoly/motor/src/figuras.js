// figuras.js: las formas base. Todo en el look se construye con estas siete: caja, tronco, cilindro, cono, bola,
// prisma y plano, siempre con pocas caras (4 a 8 lados). Cada una:
//   - tiene el origen en su base (y = 0 es donde se apoya), salvo plano(), que está centrado;
//   - acepta un color (0xd7473a) o un material de materiales.js (mate, brillo, con textura...);
//   - lleva pintada su sombra de abajo en los vértices (o.ao, 0,35 por defecto; 0 la quita).
// Medidas en metros: una persona mide 1,7.
import * as THREE from 'three';
import { mate, brillo, oscurece } from './materiales.js';

const CACHE = new Map();
// un color o un material → un material (los colores se comparten: dos cajas rojas usan el mismo)
export const m = (c) => (typeof c === 'number' || typeof c === 'string' ? (CACHE.get(c) || CACHE.set(c, mate(c)).get(c)) : c);

const malla = (geo, c, o = {}) => {
  if (o.ao !== 0) oscurece(geo, o.ao ?? 0.35);
  const me = new THREE.Mesh(geo, m(c));
  if (o.pos) me.position.set(...o.pos);
  if (o.rot) me.rotation.set(...o.rot);
  return me;
};
const segs = (x) => Math.max(1, Math.min(8, Math.round(x / 0.8)));  // caras partidas para que la textura no se doble tanto

// caja(ancho, alto, fondo, color): x, y, z. Si lleva textura, o.rep = [rx, ry] la repite en sus caras.
export function caja(w, h, d, c, o = {}) {
  const g = new THREE.BoxGeometry(w, h, d, segs(w), segs(h), segs(d)); g.translate(0, h / 2, 0);
  if (o.rep) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * o.rep[0], a.getY(i) * o.rep[1]); }
  return malla(g, c, o);
}
// tronco(ancho arriba, ancho abajo, alto, color, { lados: 4, fondo: 1 }): la pieza de las personas y los animales.
// Con 4 lados es una caja que se estrecha (girada 45° para que mire de frente); fondo < 1 la aplana.
export function tronco(arriba, abajo, h, c, o = {}) {
  const l = o.lados ?? 4, k = l === 4 ? Math.SQRT1_2 : 0.5;
  const g = new THREE.CylinderGeometry(arriba * k, abajo * k, h, l, 1); if (l === 4) g.rotateY(Math.PI / 4);
  g.scale(1, 1, o.fondo ?? 1); g.translate(0, h / 2, 0);
  return malla(g, c, o);
}
// cilindro(radio, alto, color, { lados: 8, r2 }): latas, ruedas (gíralo), troncos de árbol, columnas, monedas
export function cilindro(r, h, c, o = {}) {
  const g = new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.lados ?? 8, 1); g.translate(0, h / 2, 0);
  return malla(g, c, o);
}
// cono(radio, alto, color, { lados: 6 }): copas de pino, tejados redondos, puntas de flecha, orejas
export function cono(r, h, c, o = {}) {
  const g = new THREE.ConeGeometry(r, h, o.lados ?? 6, 1); g.translate(0, h / 2, 0);
  return malla(g, c, o);
}
// bola(radio, color, { detalle: 0 }): con detalle 0 es un icosaedro de 20 caras (cabezas redondas, copas, rocas)
export function bola(r, c, o = {}) {
  const g = new THREE.IcosahedronGeometry(r, o.detalle ?? 0); g.translate(0, r, 0);
  return malla(g, c, { ao: 0.25, ...o });
}
// prisma(ancho, alto, fondo, color): un tejado a dos aguas (la arista arriba, a lo largo de x)
export function prisma(w, h, d, c, o = {}) {
  const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-w / 2, 0, 0);
  return malla(g, c, { ao: 0, ...o });
}
// plano(ancho, alto, color, { seg, rep }): una cara sola que mira a +z, centrada (carteles, ventanas, pantallas, suelos)
export function plano(w, h, c, o = {}) {
  const g = new THREE.PlaneGeometry(w, h, o.seg ?? segs(w), o.seg ?? segs(h));
  if (o.rep) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * o.rep[0], a.getY(i) * o.rep[1]); }
  return malla(g, c, { ao: 0, ...o });
}
// La sombra de juguete: un disco oscuro de 8 lados en el suelo, debajo de lo que se apoya (no hay sombras calculadas)
const MSOMBRA = brillo(0x000000, { transparent: true, opacity: 0.34, depthWrite: false });
export function sombra(r = 0.4, o = {}) {
  const me = new THREE.Mesh(new THREE.CircleGeometry(r, 8), o.opacidad != null ? brillo(0x000000, { transparent: true, opacity: o.opacidad, depthWrite: false }) : MSOMBRA);
  me.rotation.x = -Math.PI / 2; me.position.y = 0.006; me.renderOrder = -1;
  if (o.escala) me.scale.set(o.escala[0], o.escala[1], 1);
  return me;
}

// Para montar cosas: pon(hijo, padre, [x, y, z], [rx, ry, rz]) lo añade y lo coloca; grupo(padre?) crea uno vacío.
export function pon(hijo, padre, pos = [0, 0, 0], rot = [0, 0, 0], esc) {
  hijo.position.set(...pos); hijo.rotation.set(...rot);
  if (esc != null) Array.isArray(esc) ? hijo.scale.set(...esc) : hijo.scale.setScalar(esc);
  if (padre) padre.add(hijo);
  return hijo;
}
export const grupo = (padre, pos, rot) => pon(new THREE.Group(), padre, pos, rot);
// Una caja con un material distinto en cada cara: [derecha, izquierda, arriba, abajo, delante, detrás] (+x, -x, +y, -y, +z, -z)
export function cajaCaras(w, h, d, caras, o = {}) {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
  if (o.ao !== 0) oscurece(g, o.ao ?? 0.3);
  return new THREE.Mesh(g, caras.map(m));
}

// deforma(obj, { cizalla: [x, z], aplasta, escala }): tuerce o aplasta un objeto o un grupo entero sin tocar sus piezas.
// Llámala en cada fotograma, después de moverlo (usa su posición, giro y escala y les suma la deformación).
//   cizalla: [x, z] = cuánto se corre la parte de arriba por cada metro de alto (0,15 = torcido; 0,4 = a punto de caer).
//            La base (y = 0) no se mueve: pon el origen del grupo donde se apoya.
//   aplasta: estirar y aplastar con el mismo volumen (0,3 = aplastado al caer; -0,25 = estirado al saltar).
//   escala:  [x, y, z] además de todo lo anterior.
// deforma(obj, null) la quita. Sirve para «torcido», «chafado», un golpe, algo que bota o que se hincha.
const _M = new THREE.Matrix4();
export function deforma(obj, o) {
  if (!o) { obj.matrixAutoUpdate = true; return obj; }
  const [cx, cz] = o.cizalla ?? [0, 0], a = Math.max(-0.8, Math.min(0.8, o.aplasta ?? 0));
  const sy = 1 - a, sh = 1 / Math.sqrt(sy), [ex, ey, ez] = o.escala ?? [1, 1, 1];
  obj.matrixAutoUpdate = false; obj.updateMatrix();
  _M.set(sh * ex, cx * sy * ey, 0, 0, 0, sy * ey, 0, 0, 0, cz * sy * ey, sh * ez, 0, 0, 0, 0, 1);
  obj.matrix.multiply(_M); obj.matrixWorldNeedsUpdate = true;
  return obj;
}
