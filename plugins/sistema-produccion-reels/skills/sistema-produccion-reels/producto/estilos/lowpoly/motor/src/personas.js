// personas.js: personas y animales de pocos polígonos. Cajas y troncos de 4 lados con articulaciones, la cara pintada
// en una textura de 16 × 16 (ojos de 2 píxeles, boca de una raya) y el pelo hecho de cajas. Miden 1,7 m, están de pie en
// el origen y miran a +z: su izquierda es +x.
import * as THREE from 'three';
import { caja, tronco, cilindro, cono, bola, cajaCaras, grupo, pon, sombra, m } from './figuras.js';
import { tex, px, col } from './texturas.js';
import { mate, PALETA } from './materiales.js';
import { lerp } from './anim.js';

// --- la cara: 16 × 16, una por gesto y por color de piel (se guardan)
const CARAS = {};
export const GESTOS = ['neutra', 'sonrie', 'habla', 'sorpresa', 'triste', 'enfado', 'duerme', 'guino'];
function caraTex(piel, pelo, gesto, flequillo) {
  const k = `${piel}-${pelo}-${gesto}-${flequillo}`;
  if (CARAS[k]) return CARAS[k];
  return (CARAS[k] = tex(16, 16, (g) => {
    px(g, 0, 0, col(piel), 16, 16);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x * 7 + y * 13) % 11 === 0) px(g, x, y, col(piel, 0.96));
    if (flequillo) { px(g, 0, 0, col(pelo), 16, 3); px(g, 0, 3, col(pelo), 3, 2); px(g, 13, 3, col(pelo), 3, 2); px(g, 6, 3, col(pelo), 5, 1); }
    const O = col(0x1a1210), B = col(0xffffff), C = col(pelo, 0.8);
    const ojo = (x, alto = 3) => { px(g, x, 7 - (alto - 3), O, 2, alto); px(g, x, 7 - (alto - 3), B, 1, 1); };
    // cejas
    if (gesto === 'enfado') { px(g, 3, 5, C, 2, 1); px(g, 5, 6, C, 1, 1); px(g, 11, 5, C, 2, 1); px(g, 10, 6, C, 1, 1); }
    else if (gesto === 'triste') { px(g, 3, 6, C, 1, 1); px(g, 4, 5, C, 2, 1); px(g, 10, 5, C, 2, 1); px(g, 12, 6, C, 1, 1); }
    else if (gesto === 'sorpresa') { px(g, 3, 3, C, 3, 1); px(g, 10, 3, C, 3, 1); }
    else { px(g, 3, 5, C, 3, 1); px(g, 10, 5, C, 3, 1); }
    // ojos
    if (gesto === 'duerme') { px(g, 3, 8, O, 3, 1); px(g, 10, 8, O, 3, 1); }
    else if (gesto === 'guino') { ojo(4); px(g, 10, 8, O, 3, 1); }
    else if (gesto === 'sorpresa') { ojo(4, 4); ojo(10, 4); }
    else { ojo(4); ojo(10); }
    px(g, 7, 10, col(piel, 0.82), 2, 1);                      // la nariz, una sombra
    const R = col(0x5a1a16), L = col(0xd8584a);
    if (gesto === 'sonrie' || gesto === 'guino') { px(g, 5, 12, R, 1, 1); px(g, 6, 13, R, 4, 1); px(g, 10, 12, R, 1, 1); px(g, 3, 11, col(0xf08a8a), 2, 1); px(g, 11, 11, col(0xf08a8a), 2, 1); }
    else if (gesto === 'habla') { px(g, 6, 12, R, 4, 2); px(g, 7, 13, L, 2, 1); }
    else if (gesto === 'sorpresa') { px(g, 7, 12, R, 2, 3); }
    else if (gesto === 'triste') { px(g, 6, 12, R, 4, 1); px(g, 5, 13, R, 1, 1); px(g, 10, 13, R, 1, 1); }
    else if (gesto === 'enfado') { px(g, 5, 13, R, 6, 1); px(g, 6, 12, R, 4, 1); }
    else px(g, 6, 13, R, 4, 1);
  }, 41));
}

// persona({ piel, pelo, peinado, ropa, pantalon, zapatos, manga, alto, falda, gafas })
//   piel, pelo: colores (PALETA.piel[0..4], PALETA.pelo[0..5]); peinado: 'corto' | 'largo' | 'calvo' | 'coleta' |
//   'gorra' | 'mono'; ropa, pantalon, zapatos: colores; manga: 'corta' | 'larga'; alto: escala (1 = 1,7 m);
//   falda: true; gafas: true; gorra: color de la gorra
// Devuelve un Group con: .j (las articulaciones), .pose(p), .cara(gesto), .manoD / .manoI (para pegar cosas en la mano)
export function persona(o = {}) {
  const piel = o.piel ?? PALETA.piel[1], pelo = o.pelo ?? PALETA.pelo[0], ropa = o.ropa ?? PALETA.rojo;
  const pantalon = o.pantalon ?? 0x34466e, zapatos = o.zapatos ?? 0x2b2b2b, peinado = o.peinado ?? 'corto';
  const root = new THREE.Group(); root.scale.setScalar(o.alto ?? 1);
  root.add(sombra(0.32));
  const J = {};
  const cad = J.caderas = grupo(root, [0, 0.96, 0]);
  pon(caja(0.32, 0.16, 0.2, pantalon), cad, [0, -0.12, 0]);
  for (const [s, L] of [[1, 'I'], [-1, 'D']]) {
    const c = J['cadera' + L] = grupo(cad, [s * 0.09, -0.06, 0]);
    pon(tronco(0.15, 0.12, 0.42, pantalon, { fondo: 1.05 }), c, [0, -0.42, 0]);
    const r = J['rodilla' + L] = grupo(c, [0, -0.42, 0]);
    pon(tronco(0.12, 0.1, 0.4, o.falda ? piel : pantalon), r, [0, -0.4, 0]);
    pon(caja(0.12, 0.08, 0.24, zapatos), r, [0, -0.48, 0.04]);
  }
  if (o.falda) pon(tronco(0.36, 0.48, 0.34, pantalon, { fondo: 0.75 }), cad, [0, -0.42, 0]);
  const torso = J.torso = grupo(cad, [0, 0, 0]);
  pon(tronco(0.42, 0.32, 0.52, ropa, { fondo: 0.6, ao: 0.25 }), torso, [0, 0, 0]);
  pon(cilindro(0.055, 0.09, piel, { lados: 6 }), torso, [0, 0.5, 0]);
  const cab = J.cabeza = grupo(torso, [0, 0.58, 0]);
  const calvo = peinado === 'calvo';
  const caraMat = mate(0xffffff, { map: caraTex(piel, pelo, 'neutra', !calvo && peinado !== 'gorra') });
  pon(cajaCaras(0.26, 0.28, 0.26, [piel, piel, calvo ? piel : pelo, piel, caraMat, calvo ? piel : pelo], { ao: 0.15 }), cab, [0, 0, 0]);
  pon(caja(0.04, 0.07, 0.05, piel), cab, [0.14, 0.1, 0]); pon(caja(0.04, 0.07, 0.05, piel), cab, [-0.14, 0.1, 0]);   // orejas
  if (!calvo) {
    if (peinado === 'gorra') {
      pon(caja(0.29, 0.09, 0.29, o.gorra ?? PALETA.azul), cab, [0, 0.22, 0]); pon(caja(0.24, 0.025, 0.14, o.gorra ?? PALETA.azul), cab, [0, 0.23, 0.18]);
      pon(caja(0.28, 0.1, 0.05, pelo), cab, [0, 0.12, -0.125]);
    } else {
      pon(caja(0.29, 0.08, 0.29, pelo), cab, [0, 0.25, 0]);
      pon(caja(0.29, peinado === 'largo' ? 0.42 : 0.2, 0.06, pelo), cab, [0, peinado === 'largo' ? -0.1 : 0.08, -0.12]);
      if (peinado === 'largo') for (const s of [1, -1]) pon(caja(0.05, 0.3, 0.16, pelo), cab, [s * 0.145, -0.02, -0.04]);
      if (peinado === 'coleta') pon(tronco(0.08, 0.05, 0.22, pelo), cab, [0, -0.1, -0.17], [0.3, 0, 0]);
      if (peinado === 'mono') pon(bola(0.08, pelo), cab, [0, 0.3, -0.04]);
    }
  }
  if (o.gafas) { const gm = o.gafas === true ? 0x1a1210 : o.gafas; pon(caja(0.27, 0.02, 0.02, gm), cab, [0, 0.165, 0.135]); for (const s of [1, -1]) pon(caja(0.08, 0.06, 0.015, gm), cab, [s * 0.06, 0.135, 0.136]); }
  for (const [s, L] of [[1, 'I'], [-1, 'D']]) {
    const h = J['hombro' + L] = grupo(torso, [s * 0.25, 0.47, 0]);
    pon(caja(0.11, 0.3, 0.12, ropa), h, [0, -0.3, 0]);
    const c = J['codo' + L] = grupo(h, [0, -0.3, 0]);
    pon(caja(0.09, 0.26, 0.1, o.manga === 'larga' ? ropa : piel), c, [0, -0.26, 0]);
    const mn = J['mano' + L] = grupo(c, [0, -0.28, 0]);
    pon(caja(0.1, 0.1, 0.09, piel), mn, [0, -0.06, 0]);
  }
  root.j = J; root.manoD = J.manoD; root.manoI = J.manoI;
  let gestoActual = 'neutra';
  root.cara = (gesto) => { if (gesto !== gestoActual) { gestoActual = gesto; caraMat.map = caraTex(piel, pelo, gesto, !calvo && peinado !== 'gorra'); caraMat.needsUpdate = true; } return root; };
  root.pose = (p = {}) => {
    const r3 = (j, v) => J[j].rotation.set(...(v || [0, 0, 0]));
    r3('torso', p.torso); r3('cabeza', p.cabeza);
    for (const L of ['I', 'D']) {
      r3('hombro' + L, p['hombro' + L]); r3('cadera' + L, p['cadera' + L]);
      J['codo' + L].rotation.set(p['codo' + L] || 0, 0, 0); J['rodilla' + L].rotation.set(p['rodilla' + L] || 0, 0, 0);
      J['mano' + L].rotation.set(...(p['mano' + L] || [0, 0, 0]));
    }
    cad.position.y = 0.96 + (p.alto || 0);
    return root;
  };
  root.pose(depie(0));
  return root;
}

// --- las posturas: objetos para persona.pose(). Ángulos en radianes. Codo y rodilla, un número (doblar).
//   hombro: [adelante(-)/atrás(+), girar, abrir: I + / D -]; cadera: [adelante(-)/atrás(+), 0, 0]; codo: doblar (-);
//   rodilla: doblar (+); torso y cabeza: [asentir, girar, ladear]; alto: subir o bajar todo el cuerpo (m)
export const ANDA = 1.3;   // metros por segundo al andar (ritmo 1). Mueve a la persona eso mismo para que no patine.
export const depie = (t = 0) => ({ torso: [0.02 * Math.sin(t * 1.7), 0, 0], cabeza: [0.03 * Math.sin(t * 0.9), 0.1 * Math.sin(t * 0.37), 0], hombroI: [0.04 * Math.sin(t * 1.7), 0, 0.12], hombroD: [0.04 * Math.sin(t * 1.7), 0, -0.12], codoI: -0.18, codoD: -0.18 });
export function andar(t, ritmo = 1) {
  const f = t * ritmo * Math.PI * 2 * 0.85, s = Math.sin(f);
  return { torso: [0.06, 0.08 * s, 0], cabeza: [-0.04, -0.06 * s, 0], caderaI: [-0.5 * s, 0, 0], caderaD: [0.5 * s, 0, 0],
    rodillaI: Math.max(0, 0.9 * Math.sin(f - 1.2)) + 0.08, rodillaD: Math.max(0, -0.9 * Math.sin(f - 1.2)) + 0.08,
    hombroI: [0.45 * s, 0, 0.08], hombroD: [-0.45 * s, 0, -0.08], codoI: -0.35, codoD: -0.35, alto: -0.03 * Math.abs(Math.cos(f)) };
}
export function correr(t, ritmo = 1) {
  const f = t * ritmo * Math.PI * 2 * 1.4, s = Math.sin(f);
  return { torso: [0.25, 0.12 * s, 0], cabeza: [-0.2, -0.08 * s, 0], caderaI: [-0.9 * s - 0.2, 0, 0], caderaD: [0.9 * s - 0.2, 0, 0],
    rodillaI: 0.5 + Math.max(0, 1.2 * Math.sin(f - 1.0)), rodillaD: 0.5 + Math.max(0, -1.2 * Math.sin(f - 1.0)),
    hombroI: [0.8 * s, 0, 0.1], hombroD: [-0.8 * s, 0, -0.1], codoI: -1.4, codoD: -1.4, alto: -0.06 + 0.06 * Math.abs(Math.cos(f)) };
}
export const saludar = (t = 0) => ({ ...depie(t), hombroD: [-0.15, 0, -2.55 + 0.22 * Math.sin(t * 9)], codoD: -0.35, cabeza: [0, 0, 0.12] });
export const senalar = (alto = 0) => ({ ...depie(0), hombroD: [-1.45 - alto, 0, -0.08], codoD: 0, torso: [0, -0.15, 0], cabeza: [0, -0.2, 0], manoD: [0, 0, 0] });
export const sentado = (t = 0) => ({ ...depie(t), caderaI: [-1.5, 0, 0.06], caderaD: [-1.5, 0, -0.06], rodillaI: 1.5, rodillaD: 1.5, alto: -0.48, hombroI: [-0.35, 0, 0.1], hombroD: [-0.35, 0, -0.1], codoI: -0.7, codoD: -0.7 });
export const celebrar = (t = 0) => ({ torso: [-0.08, 0, 0], cabeza: [-0.2, 0, 0], hombroI: [0, 0, 2.7 + 0.15 * Math.sin(t * 12)], hombroD: [0, 0, -2.7 - 0.15 * Math.sin(t * 12)], codoI: -0.3, codoD: -0.3, alto: 0.14 * Math.abs(Math.sin(t * 6)), rodillaI: 0.2, rodillaD: 0.2, caderaI: [-0.1, 0, 0], caderaD: [-0.1, 0, 0] });
export const pensar = (t = 0) => ({ ...depie(t), hombroD: [-0.55, 0, 0.35], codoD: -2.35, hombroI: [-0.55, 0, -0.25], codoI: -1.3, cabeza: [0.08, 0.15, 0.14 + 0.03 * Math.sin(t * 1.3)] });
export const teclear = (t = 0) => ({ torso: [0.12, 0, 0], cabeza: [0.15, 0, 0], hombroI: [-0.55 + 0.04 * Math.sin(t * 17), 0, 0.12], hombroD: [-0.55 + 0.04 * Math.sin(t * 19 + 1), 0, -0.12], codoI: -1.0, codoD: -1.0, manoI: [0.4, 0, 0], manoD: [0.4, 0, 0] });
export const cargar = (t = 0) => ({ ...depie(t), hombroI: [-0.75, 0, 0.12], hombroD: [-0.75, 0, -0.12], codoI: -0.85, codoD: -0.85, torso: [-0.06, 0, 0] });
export const encogerse = (t = 0) => ({ ...depie(t), hombroI: [-0.2, 0, 0.45], hombroD: [-0.2, 0, -0.45], codoI: -1.5, codoD: -1.5, cabeza: [0, 0, 0.22], torso: [0, 0, 0] });
export const triste = (t = 0) => ({ torso: [0.22, 0, 0], cabeza: [0.45, 0, 0], hombroI: [0.1, 0, 0.05], hombroD: [0.1, 0, -0.05], codoI: -0.05, codoD: -0.05 });
// Con una herramienta en la mano derecha (pon(herramienta(), p.manoD, [0, -0.07, 0])). ritmo: golpes o vueltas por
// segundo. golpe(t) en martillar devuelve 1 en el instante del golpe (para sacude(), una onda o polvo).
const _fase = (t, ritmo) => ((t * ritmo) % 1 + 1) % 1;
export function martillar(t = 0, ritmo = 2.2) {
  const f = _fase(t, ritmo), k = f < 0.72 ? Math.sin((f / 0.72) * Math.PI / 2) : Math.cos(((f - 0.72) / 0.28) * Math.PI / 2);   // sube despacio, baja de golpe
  return { ...depie(t), torso: [0.18, -0.25, 0], cabeza: [0.32, -0.2, 0], hombroI: [-0.55, 0, 0.18], codoI: -1.1,
    hombroD: [-0.75 - 1.35 * k, 0, -0.12], codoD: -0.75 - 0.6 * k, manoD: [1.6 - 1.25 * k, 0, 0] };
}
martillar.golpe = (t, ritmo = 2.2) => { const f = _fase(t, ritmo); return f > 0.97 || f < 0.04 ? 1 : 0; };
export function atornillar(t = 0, ritmo = 1.6) {
  const f = _fase(t, ritmo);
  return { ...depie(t), torso: [0.15, -0.2, 0], cabeza: [0.3, -0.15, 0], hombroI: [-0.7, 0, 0.2], codoI: -0.9,
    hombroD: [-0.95, 0, -0.1], codoD: -0.65, manoD: [1.55, 0, Math.sin(f * Math.PI * 2) * 0.9] };
}
export function remover(t = 0, ritmo = 1.2) {
  const a = t * ritmo * Math.PI * 2;
  return { ...depie(t), torso: [0.22, 0, 0], cabeza: [0.35, 0, 0], hombroI: [-0.35, 0, 0.25], codoI: -0.6,
    hombroD: [-0.65 + 0.12 * Math.sin(a), 0, -0.12 + 0.1 * Math.cos(a)], codoD: -1.0, manoD: [3.0, 0, 0] };
}
// ensenar(t): levanta lo que lleva en la mano derecha a la altura de la cara, hacia la cámara (un producto, una
// moneda, un móvil, un papel). Lo que lleva, en p.manoD.
export const ensenar = (t = 0) => ({ ...depie(t), hombroD: [-0.95, 0, -0.25], codoD: -1.25, manoD: [0.2, 0, 0], cabeza: [0.05, -0.1, 0] });
// mezcla(a, b, k): de una postura a otra (k de 0 a 1)
export function mezclaPose(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key] ?? (Array.isArray(b[key]) ? [0, 0, 0] : 0), y = b[key] ?? (Array.isArray(a[key]) ? [0, 0, 0] : 0);
    out[key] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], k)) : lerp(x, y, k);
  }
  return out;
}

// animal({ tipo: 'perro' | 'gato' | 'vaca', color, color2, alto }): cuatro patas, como el perro de la fuente.
// Mira a +z. Devuelve un Group con .pose('pie' | 'sentado'), .andar(t) y .j (cabeza, cola, patas).
export function animal(o = {}) {
  const tipo = o.tipo ?? 'perro', c1 = o.color ?? (tipo === 'gato' ? 0x8a8580 : tipo === 'vaca' ? 0xf0eadb : 0xf7dcaa), c2 = o.color2 ?? (tipo === 'vaca' ? 0x2b2b2b : 0xe39f55);
  const L = tipo === 'vaca' ? 1.9 : tipo === 'gato' ? 0.75 : 1;
  const root = new THREE.Group(); root.scale.setScalar((o.alto ?? 1) * L);
  root.add(sombra(0.45, { escala: [0.8, 1.2] }));
  const J = { patas: [] };
  const cuerpo = J.cuerpo = grupo(root, [0, 0.42, 0]);
  pon(tronco(0.3, 0.34, 0.62, c1, { fondo: 1.05 }), cuerpo, [0, 0, -0.31], [Math.PI / 2, 0, 0]);
  if (tipo === 'vaca') { pon(caja(0.2, 0.01, 0.2, c2), cuerpo, [0.08, 0.17, 0.05]); pon(caja(0.31, 0.15, 0.18, c2), cuerpo, [0, -0.02, -0.15]); }
  else pon(caja(0.24, 0.02, 0.5, c2), cuerpo, [0, 0.16, 0]);
  for (const [x, z] of [[0.1, 0.22], [-0.1, 0.22], [0.1, -0.22], [-0.1, -0.22]]) {
    const p = grupo(cuerpo, [x, -0.04, z]); J.patas.push(p);
    pon(tronco(0.09, 0.07, 0.36, c1), p, [0, -0.36, 0]); pon(caja(0.09, 0.04, 0.11, tipo === 'vaca' ? 0x2b2b2b : c1), p, [0, -0.4, 0.02]);
  }
  const cab = J.cabeza = grupo(cuerpo, [0, 0.14, 0.32]);
  pon(caja(0.26, 0.22, 0.24, c1), cab, [0, 0, 0]);
  pon(caja(0.14, 0.1, 0.14, tipo === 'vaca' ? 0xf4b8c8 : 0xfff8ee), cab, [0, 0.01, 0.16]);
  pon(caja(0.06, 0.04, 0.03, 0x18110e), cab, [0, 0.08, 0.23]);
  for (const s of [1, -1]) {
    pon(caja(0.035, 0.035, 0.02, 0x18110e), cab, [s * 0.065, 0.13, 0.121]);
    if (tipo === 'vaca') { pon(caja(0.1, 0.04, 0.06, c1), cab, [s * 0.17, 0.15, 0]); pon(cono(0.025, 0.08, 0xe9dcc0, { lados: 4 }), cab, [s * 0.09, 0.22, -0.02]); }
    else pon(cono(0.06, tipo === 'gato' ? 0.11 : 0.13, c2, { lados: 4 }), cab, [s * 0.08, 0.2, -0.02], [0, Math.PI / 4, s * -0.15]);
  }
  const cola = J.cola = grupo(cuerpo, [0, 0.1, -0.33]);
  pon(tronco(0.05, 0.07, tipo === 'gato' ? 0.36 : 0.22, c2), cola, [0, 0, 0], [-0.5, 0, 0]);
  root.j = J;
  root.pose = (p = 'pie', t = 0) => {
    J.cola.rotation.set(0, 0, 0.25 * Math.sin(t * (tipo === 'perro' ? 14 : 3)));
    J.cabeza.rotation.set(0.04 * Math.sin(t * 1.3), 0.15 * Math.sin(t * 0.5), 0);
    if (p === 'sentado') { cuerpo.rotation.x = -0.55; cuerpo.position.set(0, 0.42, -0.12); J.patas[2].rotation.x = -1.0; J.patas[3].rotation.x = -1.0; J.patas[0].rotation.x = 0.55; J.patas[1].rotation.x = 0.55; J.cabeza.rotation.x += 0.5; }
    else { cuerpo.rotation.x = 0; cuerpo.position.set(0, 0.42, 0); J.patas.forEach((x) => (x.rotation.x = 0)); }
    return root;
  };
  root.andar = (t, ritmo = 1) => {
    root.pose('pie', t); const f = t * ritmo * Math.PI * 2 * 1.6;
    J.patas.forEach((x, i) => (x.rotation.x = 0.45 * Math.sin(f + (i === 0 || i === 3 ? 0 : Math.PI))));
    cuerpo.position.y = 0.42 + 0.015 * Math.abs(Math.cos(f)); return root;
  };
  root.pose('pie');
  return root;
}
