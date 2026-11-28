// Las muestras de la hoja de ingredientes (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. Cada muestra monta su propio
// bloque con las piezas del kit (motor/src/). Si añades una pieza al kit, añádele aquí su muestra.
import * as THREE from 'three';
import { cam, ponCam, vista, distBloque, encuadre } from '/motor/src/camara.js';
import { CAPAS, mat, crearMateriales } from '/motor/src/materiales.js';
import { diorama } from '/motor/src/bloque.js';
import { jardin, calle, mar, monte } from '/motor/src/escenarios.js';
import { arbol, arbusto, monton, terrones, rocas, pino } from '/motor/src/naturaleza.js';
import { luzInterior } from '/motor/src/luz.js';
import { casa, habitacion, pared } from '/motor/src/edificios.js';
import { agua, chorro } from '/motor/src/agua.js';
import { mesa, silla, sofa, lampara, planta, caja_carton, coche, farola, pantalla, moneda, pila, billete, estanteria, hielo, consola } from '/motor/src/objetos.js';
import { cajaR, cil, esfera, toro, tubo, grupo, en } from '/motor/src/formas.js';
import { cortar } from '/motor/src/corte.js';
import { persona, alguien, depie, anda, sentado, senala, celebra, lleva, explica, camina, arrodillado, agachado, manos, teclea, encoge, sorpresa, fastidio } from '/motor/src/personas.js';
import { cartel, etiqueta, cifra } from '/motor/src/texto.js';
import { flecha, flujo, recorrido, anillo, senal, vector, AZUL, ROJO, VERDE } from '/motor/src/flechas.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
// montar(scene) → { update(t, c)?, mira, ang, elev, dist, sombraEn, fov }
const pieza = (nombre, texto, montar, cielo = 'dia') => P.push({ nombre, texto, build: ({ makeStage }) => {
  const scene = makeStage({ cielo, sombra: 12 });
  const o = montar(scene);
  const c = cam(o.fov ?? 32);
  return { scene, camera: c, update(lt, t) {
    const tt = (o.t ?? 0.6) + lt * 0.3;
    if (o.cam) ponCam(c, o.cam, tt);
    else { const ang = o.ang ?? 34, dist = o.dist ?? distBloque(o.ver[0], o.ver[1], { ang, fov: o.fov ?? 32, llena: o.llena ?? 0.86 });
      ponCam(c, vista(o.mira, { ang, elev: o.elev ?? 28, dist }), tt); }
    c.updateMatrixWorld(true);
    if (o.update) o.update(tt, c);                  // después de la cámara: .mira(c) necesita su sitio
    const mi = o.mira || o.cam.mira; return { sombraEn: o.sombraEn ?? [mi[0], 0, mi[2]] };
  } };
}, cielo });

pieza('el bloque cortado', "diorama({ superficie: 'cesped' })", (s) => {
  const J = jardin({ ancho: 10, fondo: 7 }); s.add(J.grupo);
  return { mira: [0, -0.5, -3.5], ver: [10, 7] };
});
pieza('los perfiles de capas', 'CAPAS.suelo, calle, playa, monte', (s) => {
  const perf = [['suelo', 'cesped'], ['calle', 'asfalto'], ['playa', 'arena'], ['monte', 'tierra']];
  perf.forEach(([c, sup], i) => { const B = diorama({ ancho: 2.2, fondo: 2.2, alto: 4, capas: CAPAS[c], superficie: sup, hierba: 0, piedras: c !== 'calle', seed: i }); B.grupo.position.x = -3.75 + i * 2.5; s.add(B.grupo); });
  return { mira: [0, -2, -1.1], ang: 16, elev: 14, ver: [10, 2.2] };
});
pieza('una calle', "calle({ cebra }), coche(), farola()", (s) => {
  const C = calle({ ancho: 14, fondo: 8, cebra: 3 }); s.add(C.grupo);
  const a = coche({ color: 0xd9483b }); a.rotation.y = Math.PI / 2; a.position.set(-2.5, 0, -2.2); s.add(a);
  const b = coche({ color: 0x2f6fd6 }); b.rotation.y = -Math.PI / 2; b.position.set(4, 0, -4.3); s.add(b);
  for (let i = 0; i < 3; i++) { const p = alguien(i + 3); p.root.position.set(-4 + i * 3.2, 0.15, -6.6 + (i % 2) * 0.6); p.root.rotation.y = i % 2 ? 1.6 : -1.5; p.pose(anda(i * 0.4)); s.add(p.root); }
  return { mira: [0.3, -0.4, -4], ver: [14, 8] };
});
pieza('una habitación en corte', "habitacion({ suelo, pintura, ventana })", (s) => {
  const H = habitacion({ ancho: 5, fondo: 4, pintura: 0xe8dfd0 }); s.add(H.grupo);
  const m = mesa({ ancho: 1.3 }); m.position.set(0.9, 0, -2.4); s.add(m);
  const si = silla({ color: 0x2f8f6b }); si.position.set(0.9, 0, -1.7); si.rotation.y = Math.PI; s.add(si);
  const p = persona({ ropa: 0xf2b84b, pantalon: 0x394a63, piel: 2, pelo: 0x111111, peinado: 'largo' }); p.root.position.set(0.9, 0, -1.68); p.root.rotation.y = Math.PI; p.pose(sentado(0.5)); s.add(p.root);
  const po = pantalla({ tipo: 'portatil' }); po.position.set(0.9, 0.75, -2.55); s.add(po);
  const so = sofa({ ancho: 1.9, color: 0x6c7a89 }); so.position.set(-1.25, 0, -3.15); s.add(so);
  const l = lampara(); l.position.set(-2.1, 0, -1.2); s.add(l);
  const pl = planta(); pl.position.set(2.1, 0, -3.3); s.add(pl);
  return { mira: [0, 0.7, -2], ang: 30, elev: 30, ver: [5, 4], update: (t) => po.set(t) };
});
pieza('un trozo de mar', "mar({ hondo, playa }), agua()", (s) => {
  const Mr = mar({ ancho: 12, fondo: 10, hondo: 3 }); s.add(Mr.grupo);
  const p = alguien(5, { manga: 'corta' }); p.root.position.set(-1, Mr.relieve(-1, -8.5), -8.5); p.pose(depie(0)); s.add(p.root);
  return { mira: [0, -1.2, -5], ver: [12, 10] };
});
pieza('un monte', "monte({ cumbre }), 'ladera', pino()", (s) => {
  const Mo = monte({ ancho: 12, fondo: 10, cumbre: 8 }); s.add(Mo.grupo);
  return { mira: [0, 1.8, -5], elev: 22, ver: [12, 10] };
});
pieza('un hueco que se cava', "diorama({ hueco }).set(k), terrones()", (s) => {
  const H = { x0: -1.6, x1: 1.6, z0: -4, hondo: 1.6, hondoAtras: 1.2 };
  const B = diorama({ ancho: 10, fondo: 7, alto: 3, hueco: H }); s.add(B.grupo); B.set(0.6);
  const mo = monton({ x: 3.2, z: -3, radio: 1.1, alto: 0.7 }); mo.set(0.6); s.add(mo.mesh);
  const te = terrones({ n: 40 }); s.add(te.mesh);
  return { mira: [0.3, -0.6, -3], ang: 26, ver: [10, 7], t: 0.4, update: (t) => te.set(t, -1, 3,
    (r) => new THREE.Vector3(-1.2 + r() * 2.4, B.fondoHueco(-2) + 0.1, -0.6 - r() * 3), (r) => new THREE.Vector3(3.2 + (r() - 0.5) * 1.2, 0.4, -3 + (r() - 0.5) * 0.8)) };
});
pieza('agua en un hueco', "agua({ tipo: 'piscina' }), chorro()", (s) => {
  const H = { x0: -1.6, x1: 1.6, z0: -4, hondo: 1.6, hondoAtras: 1.2 };
  const B = diorama({ ancho: 10, fondo: 7, alto: 3, hueco: H }); s.add(B.grupo);
  const A = agua({ x0: H.x0, x1: H.x1, z0: H.z0, z1: 0, suelo: (x, z) => B.fondoHueco(z), tipo: 'piscina', caras: ['delante'] }); s.add(A.grupo);
  const ch = chorro(); s.add(ch.grupo);
  const des = new THREE.Vector3(-2.3, 0.35, -2.5), dir = new THREE.Vector3(1, 0.3, 0).normalize(), cae = new THREE.Vector3(-0.8, -0.35, -2.5);
  return { mira: [0, -0.7, -3], ang: 24, ver: [10, 7], update: (t) => { A.set(-0.35, { x: cae.x, z: cae.z, fuerza: 1 }); ch.set(t, des, dir, cae, 1); } };
});
pieza('una casa', "casa({ ancho, plantas }), arbol(), valla()", (s) => {
  const B = diorama({ ancho: 14, fondo: 11, alto: 2.4 }); s.add(B.grupo);
  s.add(casa({ x: 0, z: -3.2, ancho: 8, fondo: 6, plantas: 2 }));
  s.add(arbol({ x: -5.3, z: -2.2, alto: 4.4, copa: 1.3, seed: 4, hojasN: 1600 }), arbusto({ x: 4.8, z: -1.6, r: 0.6, seed: 9 }));
  return { mira: [0, 1.4, -5.5], elev: 24, ver: [14, 11] };
});
pieza('personas y poses', 'persona(), alguien(), depie, anda, senala, celebra, lleva', (s) => {
  const B = diorama({ ancho: 7, fondo: 3, alto: 1.2, superficie: 'baldosas', capas: CAPAS.calle, piedras: false }); s.add(B.grupo);
  const poses = [depie(0.3), anda(0.35), senala('d', 0.2), celebra(0.2), lleva(0.5)];
  poses.forEach((ps, i) => { const p = alguien(i * 7 + 1); p.root.position.set(-2.6 + i * 1.3, 0, -1.4); p.root.rotation.y = 0.25; p.pose(ps); s.add(p.root);
    if (i === 4) { const cj = caja_carton({ ancho: 0.4, alto: 0.3, fondo: 0.3 }); cj.position.set(-2.6 + i * 1.3 + 0.1, 0.92, -1.0); cj.rotation.y = 0.25; s.add(cj); } });
  return { mira: [0, 0.6, -1.4], ang: 12, elev: 14, ver: [7, 3], llena: 0.92 };
});
pieza('poses de trabajo', 'arrodillado, agachado, manos, teclea, encoge, sorpresa, fastidio', (s) => {
  const B = diorama({ ancho: 6.6, fondo: 3, alto: 0.32, capas: CAPAS.forjado, superficie: 'tarima', piedras: false }); s.add(B.grupo);
  const poses = [arrodillado(0.3), agachado(0.2), manos(0.4), teclea(0.3), encoge(0.2), sorpresa(0.2), fastidio(0.3)];
  poses.forEach((ps, i) => { const p = alguien(i * 5 + 2); p.root.position.set(-2.7 + i * 0.9, 0, -1.3 - (i % 2) * 0.5); p.root.rotation.y = 0.2; p.pose(ps); s.add(p.root); });
  return { cam: encuadre([[-3.1, 0, -2], [3.1, 1.9, -1]], { ang: 12, elev: 12, zona: { x0: 60, x1: 1020, y0: 700, y1: 1250 } }) };
});
pieza('dinero', "moneda({ valor }), pila({ n }), billete({ valor })", (s) => {
  const B = diorama({ ancho: 6, fondo: 4, alto: 1.6, superficie: 'baldosas', capas: CAPAS.calle, piedras: false }); s.add(B.grupo);
  const m = moneda({ radio: 0.55, valor: '1' }); m.rotation.x = Math.PI / 2 - 0.15; m.position.set(-1.6, 0.56, -1.8); s.add(m);
  const pl = pila({ n: 14, radio: 0.42, color: 'oro', seed: 3 }); pl.position.set(0.1, 0, -2.2); s.add(pl);
  const pl2 = pila({ n: 7, radio: 0.42, color: 'plata', seed: 5 }); pl2.position.set(1.0, 0, -1.4); s.add(pl2);
  const b = billete({ ancho: 1.5, valor: '20', color: '#4f86c6' }); b.position.set(1.4, 0.03, -2.9); b.rotation.y = 0.3; s.add(b);
  const p = alguien(8); p.root.position.set(2.3, 0, -2.0); p.root.rotation.y = -0.7; p.pose(senala('d', 0.0)); s.add(p.root);
  return { cam: encuadre(B, { ang: 22, elev: 24, encima: 1.8 }) };
});
pieza('una estantería que se monta', "estanteria({ baldas }).set(k), .tuerce(k)", (s) => {
  const H = habitacion({ ancho: 4.4, fondo: 3, pintura: 0xd8e2cf, ventana: false }); s.add(H.grupo);
  const e1 = estanteria({ baldas: 4 }); e1.position.set(-1.1, 0, -2.55); e1.set(1); s.add(e1);
  const e2 = estanteria({ baldas: 4, madera: 'oscura' }); e2.position.set(0.9, 0, -2.55); e2.set(0.55); s.add(e2);
  const p = alguien(14); p.root.position.set(0.7, 0, -1.2); p.root.rotation.y = 2.8; p.pose(arrodillado(0.2)); s.add(p.root);
  return { cam: encuadre(H.suelo, { ang: 24, elev: 22, encima: 2.7 }) };
});
pieza('hielo y líquidos', "hielo(), mat.liquido, agua({ claridad })", (s) => {
  const Hh = { x0: -2.2, x1: 2.2, z0: -3.2, hondo: 2.2, hondoAtras: 1.8 };
  const B = diorama({ ancho: 7, fondo: 5, alto: 2.8, superficie: 'nieve', capas: CAPAS.suelo, hueco: Hh }); s.add(B.grupo);
  const A = agua({ x0: Hh.x0, x1: Hh.x1, z0: Hh.z0, z1: 0, suelo: (x, z) => B.fondoHueco(z), tipo: 'piscina', caras: ['delante'], claridad: 0.85 }); A.set(-0.2); s.add(A.grupo);
  const h = hielo({ lado: 1.2 }); h.position.set(-0.5, -0.2 - 1.2 * 0.4, -1.1); h.rotation.y = 0.4; s.add(h);
  const v = grupo(en(cil(0.32, 0.28, 0.9, mat.cristal(), 32), 0, 0.45, 0), en(cil(0.3, 0.26, 0.6, mat.liquido(0xf2a23a, 0.7), 32), 0, 0.32, 0)); v.position.set(2.8, 0, -3.8); s.add(v);
  for (const [x, z, a] of [[-2.8, -4.2, 1.9], [-3.1, -3.4, 1.4]]) s.add(pino({ x, z, alto: a, seed: x * 7, nieve: 0.8 }));
  return { cam: encuadre([[-3.5, -2.8, 0], [3.5, 0.8, 0], [-3.5, 1.9, -5], [3.5, 0.9, -5]], { ang: 16, elev: 18 }), update: (t) => A.set(-0.2) };
});
pieza('un sótano con luz', "hueco: { paredes, losa }, luzInterior()", (s) => {
  const Hh = { x0: -3, x1: 2.6, z0: -4.4, hondo: 2.6, paredes: 'hormigon', losa: 0.3 };
  const B = diorama({ ancho: 8, fondo: 6, alto: 3.2, superficie: 'cesped', capas: CAPAS.suelo, hueco: Hh }); s.add(B.grupo);
  const L = luzInterior({ en: [-0.2, -0.33, -2.2], fuerza: 14 }); s.add(L);
  const p = alguien(6); p.root.position.set(-1.2, -2.6, -2.2); p.root.rotation.y = 0.5; p.pose(manos(0.3)); s.add(p.root);
  for (let i = 0; i < 3; i++) { const c = caja_carton({ ancho: 0.6, alto: 0.45, fondo: 0.5 }); c.position.set(1.4, -2.6 + i * 0.45, -3.6); c.rotation.y = i * 0.2; s.add(c); }
  s.add(arbol({ x: 2.6, z: -5, alto: 3.4, copa: 1.0, seed: 6, hojasN: 1100 }));
  return { cam: encuadre(B, { ang: 22, elev: 18, encima: 3 }) };
});
pieza('fuerzas', "vector({ en, dir, largo, texto })", (s) => {
  const B = diorama({ ancho: 6, fondo: 4, alto: 1.4, superficie: 'hormigon', capas: CAPAS.calle, piedras: false }); s.add(B.grupo);
  const cj = caja_carton({ ancho: 1, alto: 0.8, fondo: 0.8 }); cj.position.set(0, 0, -2); s.add(cj);
  const p1 = vector({ en: [0, 2.3, -1.6], dir: [0, -1, 0], largo: 1.4, color: ROJO, texto: 'peso' }); s.add(p1);
  const p2 = vector({ en: [0.9, 0.4, -1.55], dir: [1, 0, 0], largo: 1.6, color: AZUL, texto: 'empuja' }); s.add(p2);
  const p = alguien(12); p.root.position.set(-1.0, 0, -2.0); p.root.rotation.y = 1.4; p.pose(manos(0.3, 0)); s.add(p.root);
  return { cam: encuadre(B, { ang: 18, elev: 18, encima: 2.4 }), update: (t, c) => { p1.mira(c); p2.mira(c); } };
});
pieza('un terminal en grande', "pantalla({ tipo: 'valla', dibuja: consola })", (s) => {
  const B = diorama({ ancho: 8, fondo: 5, alto: 1.8, superficie: 'hormigon', capas: CAPAS.calle, piedras: false }); s.add(B.grupo);
  const pv = pantalla({ tipo: 'valla', dibuja: (x, W, H, t) => consola(x, W, H, t, { lineas: [['instalando...', '#9aa0a8'], ['listo', '#2fae66']], escribe: ['> hola mundo', 0, 0.5], tam: 9 }) });
  pv.position.set(0, 0, -3.2); s.add(pv);
  const p = alguien(3); p.root.position.set(2.6, 0, -1.8); p.root.rotation.y = -0.9; p.pose(senala('d', 0.3)); s.add(p.root);
  return { cam: encuadre(B, { ang: 16, elev: 18, encima: 3.8 }), update: (t) => pv.set(t) };
});
pieza('objetos de casa', 'mesa, silla, sofa, lampara, planta, caja_carton', (s) => {
  const B = diorama({ ancho: 6, fondo: 3.4, alto: 0.32, capas: CAPAS.forjado, superficie: 'tarima', piedras: false }); s.add(B.grupo);
  const xs = [[sofa({ color: 0xd9483b }), -1.9, -1.9], [mesa(), 0.3, -1.6], [silla({ color: 0x2f6fd6 }), 0.3, -0.9, Math.PI], [lampara(), 1.6, -2.4], [planta(), 2.4, -1.1], [caja_carton(), -0.7, -0.6, 0.3]];
  for (const [o, x, z, r = 0] of xs) { o.position.set(x, 0, z); o.rotation.y = r; s.add(o); }
  return { mira: [0, 0.4, -1.7], ang: 22, elev: 26, ver: [6, 3.4] };
});
pieza('pantallas', "pantalla({ tipo: 'movil' | 'portatil' | 'monitor' | 'tele', dibuja })", (s) => {
  const B = diorama({ ancho: 3, fondo: 1.4, alto: 0.32, capas: CAPAS.forjado, superficie: 'tarima', piedras: false }); s.add(B.grupo);
  const m = mesa({ ancho: 2.4, fondo: 0.9 }); m.position.set(0, 0, -0.7); s.add(m);
  const ps = [['tele', -0.7], ['monitor', 0.55], ['portatil', 0.0], ['movil', 0.95]].map(([tp, x]) => { const p = pantalla({ tipo: tp }); p.position.set(x, 0.75, tp === 'portatil' ? -0.5 : -0.85); if (tp === 'movil') { p.rotation.x = -0.15; p.position.z = -0.45; } s.add(p); return p; });
  return { mira: [0.1, 1.0, -0.7], ang: 14, elev: 14, ver: [2.6, 1], llena: 0.95, update: (t) => ps.forEach((p) => p.set(t)) };
});
pieza('cortar un objeto', "cortar(objeto, { punto, normal, relleno })", (s) => {
  const B = diorama({ ancho: 6, fondo: 4, alto: 1, capas: CAPAS.forjado, superficie: 'hormigon', piedras: false }); s.add(B.grupo);
  // una máquina cualquiera hecha con formas base: carcasa, un depósito con agua, un motor y un tubo
  const maq = grupo(
    en(cajaR(2.2, 1.6, 1.4, 0.12, mat.plastico(0xe9e4da, 0.4)), 0, 0.8, 0),
    en(cil(0.42, 0.42, 1.2, mat.metal(0xb9bec4, 0.3)), -0.5, 0.75, 0),
    en(cil(0.36, 0.36, 0.8, mat.plastico(0x2f86ff, 0.2)), -0.5, 0.62, 0),
    en(cajaR(0.6, 0.5, 0.6, 0.06, mat.metal(0x3a3e44, 0.4)), 0.55, 0.45, 0),
    en(toro(0.18, 0.05, mat.metal(0xc9a14a, 0.3)), 0.55, 0.95, 0),
  );
  maq.position.set(0, 0, -2); s.add(maq);
  cortar(maq, { punto: [0, 0, -2], normal: [0, 0, 1], relleno: 0xf2e6cf });
  return { mira: [0, 0.5, -2], ang: 22, elev: 22, ver: [6, 4] };
});
pieza('un cartel', "cartel({ ancho, alto, color }).set(texto, linea)", (s) => {
  const J = jardin({ ancho: 7, fondo: 5, arboles: false }); s.add(J.grupo);
  const ca = cartel({ ancho: 2.4, alto: 1.2, altura: 1.6, color: 0xffffff, acento: 0xd9483b }); ca.position.set(0, 0, -2.4); ca.set('300 €', 'al mes', 1); s.add(ca);
  return { mira: [0, 0.6, -2.5], ang: 20, elev: 18, ver: [7, 5] };
});
pieza('etiquetas', "etiqueta({ en, alto }).set(texto)", (s) => {
  const J = jardin({ ancho: 8, fondo: 6, arboles: false }); s.add(J.grupo);
  const a = arbol({ x: -2, z: -3.5, alto: 3.6, copa: 1.1, seed: 2, hojasN: 1200 }); s.add(a);
  const p = alguien(3); p.root.position.set(1.6, 0, -2.6); p.pose(depie(0)); s.add(p.root);
  const e1 = etiqueta({ en: [-2, 3.7, -3.5], alto: 0.5, tam: 0.55 }); e1.set('8 m', 1); s.add(e1);
  const e2 = etiqueta({ en: [1.6, 1.85, -2.6], alto: 0.6, tam: 0.55, color: 0xffffff, tinta: '#16181d' }); e2.set('TÚ', 1); s.add(e2);
  return { mira: [0, 1.0, -3], ang: 26, elev: 18, ver: [8, 6], update: (t, c) => { e1.mira(c); e2.mira(c); } };
});
pieza('una cifra de bulto', "cifra({ texto, alto, color }).set(texto, k)", (s) => {
  const B = diorama({ ancho: 7, fondo: 4, alto: 2, superficie: 'baldosas', capas: CAPAS.calle, piedras: false }); s.add(B.grupo);
  const ci = cifra({ texto: '40 %', alto: 1.3, color: 0xffc83d }); ci.position.set(0, 0, -1.6); s.add(ci);
  const p = alguien(11); p.root.position.set(2.5, 0, -1.2); p.root.rotation.y = -0.6; p.pose(senala('d', 0.3)); s.add(p.root);
  return { mira: [0, 0.5, -2], ang: 18, elev: 16, ver: [7, 4] };
});
pieza('flechas y flujo', "flecha({ desde, hasta }), flujo(lista)", (s) => {
  const B = diorama({ ancho: 8, fondo: 5, alto: 3 }); s.add(B.grupo);
  const c1 = caja_carton({ ancho: 0.8, alto: 0.6, fondo: 0.6 }); c1.position.set(-2.5, 0, -2.5); s.add(c1);
  const c2 = caja_carton({ ancho: 0.8, alto: 0.6, fondo: 0.6 }); c2.position.set(2.5, 0, -2.5); s.add(c2);
  const f = flecha({ desde: [-2.2, 0.8, -2.5], hasta: [2.2, 0.8, -2.5], arco: 1.4 }); f.set(1); s.add(f);
  const fl = flujo([{ x: -2, y: -1.2, ang: 0 }, { x: -0.6, y: -1.2, ang: 0 }, { x: 0.8, y: -1.2, ang: 0 }, { x: 0, y: -2.1, ang: -Math.PI / 2 }], { tam: 0.6 }); s.add(fl);
  return { mira: [0, -0.4, -2.5], ang: 20, elev: 20, ver: [8, 5], update: (t) => fl.set(t, 1) };
});
pieza('recorrido, anillo y señal', "recorrido({ puntos }), anillo(), senal()", (s) => {
  const C = calle({ ancho: 12, fondo: 8, farolas: false }); s.add(C.grupo);
  const r = recorrido({ puntos: [[-5, 0.03, -1.2], [-1, 0.03, -1.6], [1.5, 0.03, -3.2], [4, 0.03, -4.6]], bolas: 3 }); s.add(r);
  const a = anillo({ en: [4, 0.03, -4.6], radio: 0.9 }); s.add(a);
  const sg = senal({ en: [4, 0.3, -4.6], tam: 0.7 }); s.add(sg);
  return { mira: [0, -0.3, -4], ang: 28, ver: [12, 8], update: (t) => { r.set(t, 1, 1); a.set(t, 1); sg.set(t, 1); } };
});
pieza('el sol de la tarde', "makeStage({ cielo: 'tarde' })", (s) => {
  const J = jardin({ ancho: 10, fondo: 7 }); s.add(J.grupo);
  const p = alguien(4); p.root.position.set(1, 0, -3); p.pose(depie(0)); s.add(p.root);
  return { mira: [0, -0.5, -3.5], ang: 40, ver: [10, 7] };
}, 'tarde');
pieza('un día nublado', "makeStage({ cielo: 'nublado' })", (s) => {
  const C = calle({ ancho: 12, fondo: 7 }); s.add(C.grupo);
  return { mira: [0, -0.4, -3.5], ang: 30, ver: [12, 7] };
}, 'nublado');

export const SHOTS = P.map((p, i) => ({ start: i, end: i + 1, build: p.build, nombre: p.nombre, texto: p.texto }));
export const DURATION = SHOTS.length;
