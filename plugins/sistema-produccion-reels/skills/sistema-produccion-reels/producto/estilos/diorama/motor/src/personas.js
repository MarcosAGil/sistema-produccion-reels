// Las personas del diorama: figuras de maqueta a tamaño real (1,72 m), de proporciones normales, con ropa de tela,
// piel y pelo mates y sin cara dibujada más allá de los ojos: se leen por la postura, la ropa y lo que hacen, como
// las figuras de una maqueta. Una persona mira a +z, tiene los pies en y = 0 y se mueve con poses que salen de t.
//
//   const p = persona({ ropa: 0x2f6fd6, pantalon: 0x2a2f3a, piel: 1, pelo: 0x2b1d14 }); scene.add(p.root);
//   p.pose(anda(t));  p.pose(mezcla(depie(t), senala('d'), k));  camina(p, puntos, u)
// Poses: depie, anda, sentado, senala, celebra, lleva, explica, arrodillado, agachado, manos (montar, atornillar),
// teclea (de pie), encoge (hombros), sorpresa, fastidio. Entre dos, mezcla(a, b, k).
import * as THREE from 'three';
import { mat } from './materiales.js';
import { cajaR, esfera, cil, sombras, en } from './formas.js';
import { lerp, clamp } from './anim.js';

export const PIELES = [0xf1c7a5, 0xd9a47c, 0xb57a52, 0x8a5536, 0x5e3a25];
export const PELOS = [0x2b1d14, 0x5a3a22, 0x9c6b3c, 0xd8b27a, 0x8e8e8e, 0x111111];

const capsula = (r, l, m) => sombras(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m));
const piv = (padre, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; };

// un volumen de revolución (tronco, cadera): perfil [[radio, y], ...], aplastado en z (fondo/ancho)
const torno = (perfil, aplasta, m) => { const g = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 28); const me = sombras(new THREE.Mesh(g, m)); me.scale.z = aplasta; return me; };
const oscuro = (c, k = 0.72) => new THREE.Color(c).multiplyScalar(k).getHex();

// persona({ alto, ropa, pantalon, zapatos, piel (0-4 o un color), pelo, peinado: 'corto' | 'largo' | 'recogido' | 'calvo',
//   falda, manga: 'larga' | 'corta', suela })
// Figura de maqueta cuidada: tronco con hombros y cintura, cuello de la prenda, cinturón, manos con pulgar, zapatos con
// suela, cara con cejas, nariz, orejas y boca (sin expresión exagerada: se lee por la postura).
export function persona({ alto = 1.72, ropa = 0x2f6fd6, pantalon = 0x2a2f3a, zapatos = 0x1e1f22, piel = 1, pelo = 0x2b1d14, peinado = 'corto', falda = false, manga = 'larga', suela = 0xe9e6df } = {}) {
  const root = new THREE.Group(), k = alto / 1.72;
  const cuerpo = new THREE.Group(); cuerpo.scale.setScalar(k); root.add(cuerpo);
  const cPiel = typeof piel === 'number' && piel < 10 ? PIELES[piel] : piel;
  const mP = mat.piel(cPiel), mR = mat.ropa(ropa), mPa = mat.ropa(pantalon), mZ = mat.plastico(zapatos, 0.45), mPe = mat.mate(pelo, 0.7);
  const mBorde = mat.ropa(oscuro(ropa, 0.8)), mCin = mat.plastico(0x2a2420, 0.5), mSu = mat.plastico(suela, 0.6);
  const j = {};
  // la cadera (todo cuelga de ella)
  j.cadera = piv(cuerpo, 0, 0.93, 0);
  j.cadera.add(en(torno([[0.0, -0.12], [0.12, -0.11], [0.165, -0.04], [0.17, 0.06], [0.155, 0.12], [0.0, 0.12]], 0.64, falda ? mR : mPa), 0, 0, 0));
  j.cadera.add(en(torno([[0.158, 0.095], [0.162, 0.1], [0.162, 0.135], [0.158, 0.14]], 0.66, mCin), 0, 0, 0));
  // el tronco: hombros redondos, pecho y cintura; el cuello de la prenda; el cuello y la cabeza
  j.torso = piv(j.cadera, 0, 0.08, 0);
  j.torso.add(torno([[0.0, 0.02], [0.148, 0.02], [0.155, 0.1], [0.172, 0.26], [0.185, 0.4], [0.175, 0.46], [0.13, 0.5], [0.06, 0.525], [0.0, 0.53]], 0.62, mR));
  const ce = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 8, 24), mBorde); ce.rotation.x = Math.PI / 2; ce.scale.y = 0.8; ce.position.y = 0.515; sombras(ce); j.torso.add(ce);
  const cu = cil(0.047, 0.052, 0.1, mP, 14); cu.position.y = 0.54; j.torso.add(cu);
  j.cabeza = piv(j.torso, 0, 0.575, 0);
  const ca = esfera(0.103, mP, 32); ca.scale.set(0.9, 1.04, 0.98); ca.position.y = 0.115; j.cabeza.add(ca);
  const me = esfera(0.075, mP, 20); me.scale.set(0.95, 0.85, 1); me.position.set(0, 0.06, 0.02); j.cabeza.add(me);   // mandíbula
  for (const sx of [-1, 1]) {
    const o = esfera(0.022, mP, 10); o.scale.set(0.45, 1, 0.8); o.position.set(sx * 0.092, 0.11, 0.0); j.cabeza.add(o);   // orejas
    const pu = esfera(0.0105, mat.mate(0x1a1410, 0.3), 10); pu.scale.set(1, 1.15, 0.7); pu.position.set(sx * 0.035, 0.13, 0.091); pu.castShadow = false; j.cabeza.add(pu);
    const cj = cajaR(0.032, 0.008, 0.01, 0.003, mPe); cj.position.set(sx * 0.036, 0.158, 0.091); cj.rotation.z = -sx * 0.12; cj.castShadow = false; j.cabeza.add(cj);
  }
  const nariz = esfera(0.016, mP, 10); nariz.scale.set(0.8, 1.15, 1); nariz.position.set(0, 0.105, 0.1); j.cabeza.add(nariz);
  const boca = cajaR(0.034, 0.006, 0.006, 0.002, mat.mate(oscuro(cPiel, 0.62), 0.6)); boca.position.set(0, 0.072, 0.092); boca.castShadow = false; j.cabeza.add(boca);
  if (peinado !== 'calvo') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.113, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), mPe);
    cap.scale.set(0.96, 1.02, 1.03); cap.position.set(0, 0.122, -0.01); cap.rotation.x = -0.42; sombras(cap); j.cabeza.add(cap);
    const flequillo = esfera(0.07, mPe, 16); flequillo.scale.set(1.35, 0.42, 0.7); flequillo.position.set(0.012, 0.19, 0.055); flequillo.rotation.z = 0.15; j.cabeza.add(flequillo);
    const nuca = esfera(0.095, mPe, 18); nuca.scale.set(0.95, 0.75, 0.7); nuca.position.set(0, 0.085, -0.05); j.cabeza.add(nuca);
    if (peinado === 'largo') {
      const melena = torno([[0.0, -0.17], [0.075, -0.17], [0.105, -0.05], [0.112, 0.05], [0.0, 0.06]], 0.75, mPe); melena.position.set(0, 0.1, -0.03); j.cabeza.add(melena);
      for (const sx of [-1, 1]) { const m = cajaR(0.03, 0.2, 0.09, 0.014, mPe); m.position.set(sx * 0.098, 0.04, 0.0); j.cabeza.add(m); }
    } else if (peinado === 'recogido') {
      const mono = esfera(0.05, mPe, 16); mono.position.set(0, 0.17, -0.1); j.cabeza.add(mono);
    }
  }
  // los brazos (i: izquierdo, en +x; d: derecho, en -x)
  for (const [lado, sx] of [['i', 1], ['d', -1]]) {
    const h = piv(j.torso, sx * 0.19, 0.45, 0);
    const hom = esfera(0.054, mR, 16); hom.scale.set(1, 0.9, 0.95); h.add(hom);
    const b = capsula(0.051, 0.22, mR); b.position.y = -0.14; h.add(b);
    const c = piv(h, 0, -0.29, 0);
    const a = capsula(0.043, 0.2, manga === 'larga' ? mR : mP); a.position.y = -0.12; c.add(a);
    if (manga === 'larga') { const pu = cil(0.047, 0.047, 0.03, mBorde, 14); pu.position.y = -0.225; c.add(pu); }
    const mano = new THREE.Group(); mano.position.y = -0.275; c.add(mano);
    const pal = esfera(0.042, mP, 14); pal.scale.set(0.72, 1.12, 0.48); pal.position.y = -0.01; mano.add(pal);
    const pul = capsula(0.013, 0.03, mP); pul.position.set(-sx * 0.0, -0.0, 0.03); pul.rotation.x = 0.5; pul.position.x = sx * -0.018; mano.add(pul);
    j['hombro' + lado] = h; j['codo' + lado] = c; j['mano' + lado] = pal;
    // las piernas
    const p = piv(j.cadera, sx * 0.092, -0.02, 0);
    const mu = capsula(0.076, 0.3, falda ? mP : mPa); mu.position.y = -0.21; p.add(mu);
    if (falda) { const f = cil(0.17, 0.25, 0.42, mR, 28); f.position.set(-sx * 0.092, -0.15, 0); p.parent.add(f); }
    const r = piv(p, 0, -0.44, 0);
    const pi = capsula(0.058, 0.33, falda ? mP : mPa); pi.position.y = -0.2; r.add(pi);
    const z = cajaR(0.105, 0.075, 0.26, 0.036, mZ); z.position.set(0, -0.425, 0.05); r.add(z);
    const su = cajaR(0.11, 0.022, 0.265, 0.01, mSu); su.position.set(0, -0.462, 0.05); r.add(su);
    j['pierna' + lado] = p; j['rodilla' + lado] = r;
  }
  sombras(root);
  // una pose: { baja, giro, inclina, ladea, giroTorso, hombros (0-1: los sube), cabeza: [arriba, gira, ladea],
  //   brazoi: [adelante, abre], codoi, brazod, codod, munecai, munecad, piernai: adelante, rodillai, piernad, rodillad,
  //   abrepiernas } (en radianes; lo que falta, en reposo)
  const pose = (P) => {
    j.cadera.position.y = 0.93 - (P.baja || 0);
    j.cadera.rotation.set(0, P.giro || 0, 0);
    j.torso.rotation.set(P.inclina || 0, P.giroTorso || 0, P.ladea || 0);
    const c = P.cabeza || [0, 0, 0]; j.cabeza.rotation.set(-c[0], c[1], c[2] || 0);
    for (const [l, sx] of [['i', 1], ['d', -1]]) {
      const b = P['brazo' + l] || [0, 0.08];
      j['hombro' + l].position.y = 0.45 + (P.hombros || 0) * 0.045;
      j['hombro' + l].rotation.set(-b[0], 0, sx * b[1], 'XZY');
      j['codo' + l].rotation.set(-(P['codo' + l] || 0.08), 0, 0);
      j['mano' + l].parent.rotation.set(0, P['muneca' + l] || 0, 0);
      j['pierna' + l].rotation.set(-(P['pierna' + l] || 0), 0, sx * (0.02 + (P.abrepiernas || 0)));
      j['rodilla' + l].rotation.set(P['rodilla' + l] || 0, 0, 0);
    }
  };
  pose(depie(0));
  // dónde está una mano en el mundo (para que coja algo o para que salga una flecha de ella)
  const mano = (lado = 'd') => { root.updateMatrixWorld(true); return j['mano' + lado].getWorldPosition(new THREE.Vector3()); };
  return { root, j, pose, mano, alto };
}

// ---------- las poses (todas salen de t; mézclalas con mezcla) ----------
export function depie(t = 0) {
  const r = Math.sin(t * 1.6) * 0.012;
  return { inclina: r, cabeza: [Math.sin(t * 0.7) * 0.04, Math.sin(t * 0.43) * 0.12], brazoi: [0.04 + r, 0.09], brazod: [0.04 - r, 0.09], codoi: 0.14, codod: 0.14 };
}
// andar: vel en pasos por segundo (1,8 es andar normal, a unos 5 km/h; 2,6 es deprisa)
export function anda(t, vel = 1.8) {
  const f = t * vel * Math.PI, s = Math.sin(f), c = Math.cos(f);
  return { baja: 0.015 - Math.abs(c) * 0.02, inclina: 0.05, cabeza: [0, 0],
    piernai: s * 0.42, rodillai: Math.max(0, -c) * 0.75 + 0.05, piernad: -s * 0.42, rodillad: Math.max(0, c) * 0.75 + 0.05,
    brazoi: [-s * 0.38, 0.08], codoi: 0.25 + Math.max(0, -s) * 0.3, brazod: [s * 0.38, 0.08], codod: 0.25 + Math.max(0, s) * 0.3, giroTorso: s * 0.08 };
}
// sentado en algo de «asiento» metros (0,45 una silla, 0,4 un sofá), con las manos delante (mesa, teclado, volante)
export function sentado(t = 0, asiento = 0.45) {
  return { baja: 0.93 - asiento - 0.06, inclina: 0.08, cabeza: [-0.15 + Math.sin(t * 0.6) * 0.03, 0], piernai: 1.5, rodillai: 1.45, piernad: 1.5, rodillad: 1.45,
    brazoi: [0.55, 0.1], codoi: 1.0 + Math.sin(t * 9) * 0.04, brazod: [0.55, 0.1], codod: 1.0 + Math.cos(t * 8) * 0.04 };
}
// señala con un brazo ('i' o 'd') hacia delante; arriba: cuánto sube (0 horizontal, 0,5 hacia arriba)
export function senala(lado = 'd', arriba = 0.1) {
  const p = depie(0); p['brazo' + lado] = [1.45 + arriba, 0.15]; p['codo' + lado] = 0.05; p.cabeza = [arriba * 0.4, 0]; return p;
}
// los dos brazos arriba (¡bien!, celebrar). Suben por delante, no por los lados: mezclada con otra pose no pasa
// por una cruz de brazos en T.
export function celebra(t = 0) {
  const o = Math.sin(t * 7) * 0.1;
  return { inclina: -0.06, cabeza: [0.25, 0], brazoi: [2.75 + o, 0.32], codoi: 0.3, brazod: [2.75 - o, 0.32], codod: 0.3, baja: Math.abs(Math.sin(t * 7)) * 0.03 };
}
// lleva algo delante con las dos manos (una caja, una bandeja)
export function lleva(t = 0) {
  return { ...anda(t, 1.6), brazoi: [0.85, 0.12], codoi: 0.75, brazod: [0.85, 0.12], codod: 0.75 };
}
// explica: una mano que acompaña lo que dice
export function explica(t = 0) {
  const p = depie(t); p.brazod = [0.7 + Math.sin(t * 3.1) * 0.15, 0.25]; p.codod = 1.1 + Math.sin(t * 2.3) * 0.2; p.cabeza = [0.05, Math.sin(t * 1.3) * 0.15]; return p;
}
// ---------- trabajar, agacharse, reaccionar ----------
// de rodillas (una rodilla en el suelo): montar algo en el suelo, mirar de cerca, atar, plantar
export function arrodillado(t = 0) {
  return { baja: 0.44, inclina: 0.22, cabeza: [-0.35 + Math.sin(t * 0.9) * 0.04, 0], piernai: 1.45, rodillai: 1.5, piernad: -0.05, rodillad: 1.55,
    brazoi: [0.95, 0.12], codoi: 0.9 + Math.sin(t * 6) * 0.08, brazod: [0.9, 0.1], codod: 1.0 + Math.cos(t * 5.3) * 0.1 };
}
// en cuclillas: mirar algo en el suelo, recoger, revisar debajo
export function agachado(t = 0) {
  return { baja: 0.5, inclina: 0.5, cabeza: [-0.15, 0], piernai: 1.95, rodillai: 2.35, piernad: 1.95, rodillad: 2.35, abrepiernas: 0.12,
    brazoi: [0.75, 0.2], codoi: 0.5 + Math.sin(t * 2) * 0.05, brazod: [0.8, 0.18], codod: 0.55 };
}
// trabajar con las manos delante, a la altura de la cintura (montar, atornillar, cocinar, reparar); gira: la muñeca
// que atornilla (la derecha), de 0 a 1
export function manos(t = 0, gira = 1) {
  const p = depie(t);
  return { ...p, inclina: 0.2, cabeza: [-0.4, Math.sin(t * 0.8) * 0.06], brazoi: [0.75, 0.22], codoi: 1.35, brazod: [0.8, 0.12], codod: 1.25 + Math.sin(t * 9) * 0.05 * gira,
    munecad: Math.sin(t * 8) * 0.9 * gira };
}
// de pie, tecleando en algo a la altura de la cintura o del pecho (un mostrador, un cajero, un portátil en alto)
export function teclea(t = 0) {
  const p = depie(t);
  return { ...p, inclina: 0.12, cabeza: [-0.28, 0], brazoi: [0.55, 0.16], codoi: 1.2 + Math.sin(t * 11) * 0.06, brazod: [0.55, 0.16], codod: 1.2 + Math.cos(t * 10) * 0.06 };
}
// encogerse de hombros (no sé, qué le vamos a hacer, no parece nada): hombros arriba, palmas hacia fuera
export function encoge(t = 0) {
  return { hombros: 1, ladea: 0.04, cabeza: [0.05, 0, 0.18], brazoi: [0.25, 0.55], codoi: 1.5, brazod: [0.25, 0.55], codod: 1.5, munecai: 0.8, munecad: -0.8,
    inclina: -0.03 + Math.sin(t * 2) * 0.01 };
}
// sorpresa (¡anda!): un paso atrás, manos delante abiertas, cabeza hacia atrás
export function sorpresa(t = 0) {
  return { inclina: -0.12, cabeza: [0.22, 0], brazoi: [1.05, 0.5], codoi: 1.1, brazod: [1.05, 0.5], codod: 1.1, hombros: 0.6, piernad: -0.15, rodillad: 0.1 };
}
// fastidio (vaya, ha salido mal): las manos a la cabeza, mirando lo que ha pasado
export function fastidio(t = 0) {
  return { inclina: 0.06, cabeza: [-0.12, 0, Math.sin(t * 1.5) * 0.08], brazoi: [2.35, 1.0], codoi: 2.5, brazod: [2.35, 1.0], codod: 2.5, hombros: 0.4 };
}

// mezcla dos poses (k de 0 a 1)
export function mezcla(a, b, k) {
  const o = {}, claves = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const c of claves) {
    const x = a[c] ?? (Array.isArray(b[c]) ? (c === 'cabeza' ? [0, 0, 0] : [0, 0.08]) : 0), y = b[c] ?? (Array.isArray(a[c]) ? (c === 'cabeza' ? [0, 0, 0] : [0, 0.08]) : 0);
    o[c] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i] ?? 0, k)) : lerp(x, y, k);
  }
  return o;
}
// pone a la persona en un camino ([[x, z], ...]) en el punto u (0 a 1), mirando hacia donde va; y(x, z): el suelo
export function camina(p, puntos, u, y = () => 0) {
  const c = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const q = c.getPointAt(clamp(u)), d = c.getTangentAt(clamp(u));
  p.root.position.set(q.x, y(q.x, q.z), q.z);
  p.root.rotation.y = Math.atan2(d.x, d.z);
  return c.getLength();
}
// una persona al azar (ropa, piel, pelo) con semilla: para gente de fondo que no se repite
export function alguien(seed = 1, op = {}) {
  const r = (n) => { const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  const ropas = [0xd9483b, 0x2f6fd6, 0x2f8f6b, 0xf2b84b, 0xe9e4da, 0x4a4f5a, 0x7b4fc9, 0xe56b9a];
  const pants = [0x2a2f3a, 0x394a63, 0x5c4a3a, 0x1e1f22, 0x8a8478];
  return persona({ ropa: ropas[Math.floor(r(1) * ropas.length)], pantalon: pants[Math.floor(r(2) * pants.length)], piel: Math.floor(r(3) * 5),
    pelo: PELOS[Math.floor(r(4) * PELOS.length)], peinado: r(5) < 0.32 ? 'largo' : r(5) < 0.45 ? 'recogido' : r(5) < 0.92 ? 'corto' : 'calvo', alto: 1.6 + r(6) * 0.25, ...op });
}
