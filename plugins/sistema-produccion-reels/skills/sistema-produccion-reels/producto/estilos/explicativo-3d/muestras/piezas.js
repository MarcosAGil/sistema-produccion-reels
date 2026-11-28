// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código.
import * as THREE from 'three';
import { makeHuman } from '/motor/src/personas.js';
import { cam, place } from '/motor/src/anim.js';
import { DEPIE, depie, andar, correr, mirarArriba, senalar, encogerse, sorpresa, sentado, agacharse, golpeCabeza, saludar, mano, CUERPO, mezclaPoses, arrodillarse, alSuelo, dosManos } from '/motor/src/poses.js';
import { suelo, calle, rascacielos, edificio, ciudad, farola, arbol, banco, habitacion, mesa, fondoColor } from '/motor/src/escenarios.js';
import { moneda, boli, hoja, tabla, vaso, botella, movil, pelota, libro, cajaCarton, manzana, regla, coche, taza, silla, planta, bombilla } from '/motor/src/objetos.js';
import { lineasAire, astillas, polvo, ondaSuelo, flechaFuerza, rotulo, estela, destello, glowSprite, chispas, ondaImpacto, trazo, superficieAgua } from '/motor/src/efectos.js';
import { enFila, distanciaPara } from '/motor/src/camara.js';
import { mat } from '/motor/src/materiales.js';
import { caja, cajaRedonda, cilindro, esfera, capsula, cono, aro, torno, extruir, tubo, cartel, grupo, apoyar, deformar, monton } from '/motor/src/formas.js';
import { letras3d, tarjeta, etiqueta } from '/motor/src/texto.js';
import { monitor, portatil, telefono, ventana, teclado, raton } from '/motor/src/pantallas.js';
import { flechaCurva, camino, peana, barras, quesito, engranaje } from '/motor/src/diagramas.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
const pieza = (nombre, texto, build) => P.push({ nombre, texto, build });
const vista = (c, pos, mira, r = {}) => { place(c, pos, mira); return { dof: { focus: 3, aperture: 0 }, ...r }; };

pieza('ropa de hoy', "makeHuman('calle'|'sudadera'|'traje'|'bata'|'chaleco'|'delantal')", ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 3, suelo: suelo('acera', 30) });
  const tipos = [['calle', { gorra: 0x2f6fd6 }], ['sudadera', { peinado: 'largo', barba: false, piel: 0xb57a58, pelo: 0x2a1a12 }], ['traje', { peinado: 'rapado', barba: false, gafas: true }], ['bata', { peinado: 'calvo', piel: 0xf0c2a2, pelo: 0x8a8580, gafas: true }], ['chaleco', { piel: 0x8a5a3c, pelo: 0x1a1a1a, barba: false }], ['delantal', { peinado: 'largo', barba: false, pelo: 0xb5762e, piel: 0xf2c6a8 }]];
  const hs = tipos.map(([o, op], i) => { const h = makeHuman(o, op); const r = i < 3 ? 0 : 1; h.root.position.set((i % 3 - 1) * 0.62 + r * 0.3, 0, -r * 0.9); h.root.rotation.y = -(i % 3 - 1) * 0.15; scene.add(h.root); return h; });
  const c = cam(30);
  return { scene, camera: c, update(t) {
    hs.forEach((h, i) => { h.setPose(depie(t + i)); h.setCara({ sonrisa: [0.7, 0.9, 0, 0.5, 0.6, 0.8][i] }); });
    return vista(c, [0.15, 1.35, 6.2], [0.15, 1.0, -0.4]);
  } };
});
pieza('caras', 'setCara({abre, cejas, ceno, ojos, sonrisa})', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 2, cielo: 'estudio' });
  const caras = [{ sonrisa: 1 }, { abre: 0.8, cejas: 1, ojos: 1.4 }, { abre: 0.5, ceno: -1, cejas: 0.4, ojos: 0.7 }, { ceno: 1, cejas: -0.6, ojos: 0.8 }, { ojos: 0.05, sonrisa: 0.5 }, { mirada: [1, 0.6], cejas: 0.5 }];
  const ops = [{}, { peinado: 'largo', barba: false, piel: 0xc98b66 }, { peinado: 'rapado' }, { pelo: 0x1a1a1a, piel: 0x8a5a3c, barba: false }, { peinado: 'calvo', pelo: 0x777777 }, { peinado: 'largo', barba: false, pelo: 0xb5762e, piel: 0xf2c6a8 }];
  caras.forEach((cf, i) => { const h = makeHuman('calle', { ropa: [0xd9483b, 0x3a7bd5, 0xf2b84b, 0x2f8f6b, 0x7b4fc9, 0xe56b9a][i], ...ops[i] }); const r = Math.floor(i / 2); h.root.position.set((i % 2 - 0.5) * 0.28, -r * 0.3, r * 0.2); scene.add(h.root); h.setPose({}); h.setCara(cf); });
  const c = cam(30);
  return { scene, camera: c, update() { return vista(c, [0, 1.36, 2.75], [0, 1.36, 0]); } };
});
pieza('gestos', 'poses.js: senalar, encogerse, sorpresa', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 3 });
  const hs = [0, 1, 2].map((i) => { const h = makeHuman(['sudadera', 'calle', 'traje'][i], [{}, { ropa: 0xf2b84b, peinado: 'largo', barba: false }, { barba: false }][i]); h.root.position.set((i - 1) * 0.75, 0, 0); scene.add(h.root); return h; });
  const c = cam(32);
  return { scene, camera: c, update() {
    hs[0].setPose(senalar('r', 0.5)); hs[0].setMano('r', 'señala'); hs[0].setCara({ sonrisa: 0.6, cejas: 0.4 });
    hs[1].setPose(encogerse()); hs[1].setMano('l', 'abierta'); hs[1].setMano('r', 'abierta'); hs[1].setCara({ ceno: -0.8, cejas: 0.6, abre: 0.15 });
    hs[2].setPose(sorpresa()); hs[2].setMano('l', 'abierta'); hs[2].setMano('r', 'abierta'); hs[2].setCara({ abre: 0.9, cejas: 1, ojos: 1.4 });
    return vista(c, [0, 1.2, 5.2], [0, 1.0, 0]);
  } };
});
pieza('andar, mirar arriba', 'andar(fase), correr, mirarArriba, mano()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 3, suelo: suelo('acera', 30) });
  const hs = [0, 1, 2].map((i) => { const h = makeHuman(['calle', 'sudadera', 'bata'][i], [{ ropa: 0x2f6fd6 }, { ropa: 0xd9483b }, {}][i]); h.root.position.set((i - 1) * 0.8, 0, 0); h.root.rotation.y = i < 2 ? 0.9 : 0; scene.add(h.root); return h; });
  const c = cam(32);
  return { scene, camera: c, update(t) {
    hs[0].setPose(andar(0.15 + t * 0.4));
    hs[1].setPose(correr(0.1 + t * 0.6)); hs[1].setCara({ abre: 0.3 });
    hs[2].setPose(mirarArriba(0.9)); hs[2].setCara({ abre: 0.4, cejas: 1, ojos: 1.3 }); mano(hs[2], 'r', CUERPO.frente.map((x, i) => x + [-0.06, 0.06, 0.08][i]), [-0.5, 1.6, 0.4]); hs[2].setMano('r', 'abierta');
    return vista(c, [0, 1.25, 5.4], [0, 1.0, 0]);
  } };
});
pieza('calle', "calle(), farola(), arbol(), banco(), edificio()", ({ makeStage }) => {
  const C = calle();
  const scene = makeStage({ shadowSize: 8, suelo: C, niebla: 0.5, sunDir: [-4, 7, 5] });
  for (let i = 0; i < 6; i++) { const e = edificio({ ancho: 13, alto: 18 + (i * 7) % 15, piedra: ['#d8c7a9', '#c9b5a0', '#e0d6c4'][i % 3], seed: 61 + i % 3 }); e.position.set(-30 + i * 13.5, 0, -C.zAcera - 8); scene.add(e); }
  for (let i = 0; i < 6; i++) { const e = edificio({ ancho: 13, alto: 20 + (i * 5) % 12, seed: 64 + i % 2 }); e.position.set(-30 + i * 13.5, 0, C.zAcera + 8); scene.add(e); }
  for (const x of [-6, 6]) { const f = farola(); f.position.set(x, 0.15, -C.zAcera + 1.1); f.rotation.y = Math.PI / 2; scene.add(f); }
  const a = arbol({ seed: 4 }); a.position.set(-2.5, 0.15, -C.zAcera); scene.add(a);
  const b = banco(); b.position.set(2.2, 0.15, -C.zAcera - 0.6); scene.add(b);
  const h = makeHuman('calle'); h.root.position.set(0.4, 0.15, -C.zAcera + 0.2); h.root.rotation.y = 1.3; scene.add(h.root);
  const c = cam(40);
  return { scene, camera: c, update(t) { h.setPose(andar(t * 0.4)); return vista(c, [1, 1.7, 5.5], [0, 1.6, -C.zAcera], { sombraEn: [0, 0, -C.zAcera] }); } };
});
pieza('rascacielos', 'rascacielos(), ciudad(), niebla', ({ makeStage }) => {
  const C = calle({ ancho: 10, acera: 5 });
  const scene = makeStage({ shadowSize: 30, suelo: C, niebla: 0.35, cielo: 'despejado', sunDir: [-30, 60, 40] });
  const r = rascacielos(); r.position.set(0, 0, -C.zAcera - 35); scene.add(r);
  scene.add(ciudad({ n: 70, r0: 70, r1: 260, centro: [0, -40], hueco: [0, 30, 40], seed: 9 }));
  const h = makeHuman('sudadera'); h.root.position.set(0.3, 0.15, -C.zAcera + 1); scene.add(h.root);
  const c = cam(55);
  return { scene, camera: c, update() { h.setPose(mirarArriba(1)); h.setCara({ abre: 0.4, cejas: 1 }); return vista(c, [1.2, 0.6, -C.zAcera + 4.5], [0, 60, -C.zAcera - 35], { sombraEn: [0, 0, -C.zAcera] }); } };
});
pieza('habitación y mesa', 'habitacion(), mesa(), vaso, botella, libro, movil, manzana', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 2, suelo: habitacion(), cielo: 'interior', sunDir: [2, 5, 3], sun: 2.6 });
  const m = mesa(); m.position.set(0, 0, -1.6); scene.add(m);
  const y = m.alto;
  const cosas = [[vaso(), -0.42, 0.05], [botella(), -0.25, -0.1], [libro(), 0.0, 0.05], [manzana(), 0.2, 0.1], [movil(), 0.4, -0.05]];
  for (const [o, x, z] of cosas) { o.position.set(x, y, -1.6 + z); scene.add(o); }
  cosas[4][0].rotation.x = -0.25; cosas[4][0].position.y = y + 0.075; cosas[4][0].pantalla.emissiveIntensity = 1;
  cosas[2][0].abre(0.3); cosas[2][0].rotation.y = 0.3;
  const c = cam(34);
  return { scene, camera: c, update() { return vista(c, [0.1, 1.2, -0.25], [0, 0.8, -1.65], { dof: { focus: 1.4, aperture: 0.004, maxblur: 0.008 } }); } };
});
pieza('moneda cayendo', 'moneda(), lineasAire()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1, cielo: 'despejado' });
  const g = new THREE.Group(); g.position.set(0, 1.5, 0); scene.add(g);
  const m = moneda(); m.scale.setScalar(1); m.rotation.set(0.9, 0, 0.4); g.add(m);
  const l = lineasAire({ radio: 0.03, largo: 0.12, n: 30 }); g.add(l);
  const c = cam(30);
  return { scene, camera: c, update(t) { l.set(t, 8, 1); m.rotation.set(0.9 + t * 3, t, 0.4); return vista(c, [0.05, 1.53, 0.11], [0, 1.5, 0], { dof: { focus: 0.11, aperture: 0.03, maxblur: 0.015 }, bloom: 0.5 }); } };
});
pieza('boli de punta', 'boli(), estela()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1, cielo: 'despejado' });
  const b = boli(); b.position.set(0, 1.4, 0); b.rotation.z = 0.05; scene.add(b);
  const e = estela(b, 5); scene.add(e);
  const l = lineasAire({ radio: 0.025, largo: 0.25, n: 24 }); l.position.set(0, 1.47, 0); scene.add(l);
  const c = cam(30);
  return { scene, camera: c, update(t) {
    e.set([0, 1, 2, 3, 4].map((i) => ({ pos: new THREE.Vector3(0, 1.4 + (5 - i) * 0.045, 0) })), 1); l.set(t, 30, 1);
    return vista(c, [0.18, 1.5, 0.32], [0, 1.47, 0], { dof: { focus: 0.37, aperture: 0.02, maxblur: 0.012 } });
  } };
});
pieza('hoja, tabla, pelotas, caja', 'hoja(), tabla(), pelota(), cajaCarton()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, suelo: suelo('parquet', 10), cielo: 'interior' });
  const caja = cajaCarton(); caja.position.set(-0.15, 0, -0.1); caja.rotation.y = 0.4; scene.add(caja);
  const t = tabla(); t.position.set(0.32, 0.125, -0.25); t.rotation.y = -0.3; scene.add(t);
  const p1 = pelota({ tipo: 'futbol' }); p1.position.set(0.3, 0, 0.15); scene.add(p1);
  const p2 = pelota({ tipo: 'tenis' }); p2.position.set(0.05, 0, 0.22); scene.add(p2);
  const h = hoja(); h.position.set(-0.15, 0.31, -0.08); h.rotation.y = 0.8; scene.add(h);
  const c = cam(34);
  return { scene, camera: c, update() { return vista(c, [0.15, 0.75, 1.25], [0.05, 0.15, 0]); } };
});
pieza('golpe en la acera', 'astillas(), polvo(), ondaSuelo(), destello()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1, suelo: suelo('acera', 10) });
  const a = astillas({ n: 50, velocidad: 1.2, tam: 0.008 }); scene.add(a);
  const p = polvo({ radio: 0.18 }); scene.add(p);
  const o = ondaSuelo({ radio: 0.35 }); o.position.y = 0.003; scene.add(o);
  const d = destello({ tam: 0.25 }); d.position.y = 0.02; scene.add(d);
  const b = boli(); b.position.set(0, -0.01, 0); b.rotation.z = 0.08; scene.add(b);
  const c = cam(34);
  return { scene, camera: c, update(t) { const it = 0.12 + t * 0.1; a.update(it); p.update(it); o.update(it); d.update(it * 0.4); return vista(c, [0.25, 0.3, 0.5], [0, 0.06, 0], { bloom: 0.6 }); } };
});
pieza('fuerzas y cifras', 'flechaFuerza(), rotulo()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1, cielo: 'despejado' });
  const m = moneda(); m.scale.setScalar(6); m.position.set(0, 1.5, 0); m.rotation.x = 0.4; scene.add(m);
  const up = flechaFuerza({ color: 0x3aa0ff, grosor: 0.008 }); up.position.set(0, 1.53, 0); up.set(0.16); scene.add(up);
  const dn = flechaFuerza({ color: 0xff3b30, grosor: 0.008 }); dn.position.set(0, 1.47, 0); dn.rotation.z = Math.PI; dn.set(0.16); scene.add(dn);
  const r = rotulo({ alto: 0.05 }); r.position.set(0, 1.3, 0); r.set('40 km/h'); scene.add(r);
  const c = cam(30);
  return { scene, camera: c, update() { return vista(c, [0.3, 1.58, 0.75], [0, 1.47, 0]); } };
});
pieza('comparar tamaños', 'enFila(), regla(), distanciaPara()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 2.5, suelo: suelo('hormigon', 20) });
  const h = makeHuman('calle', { ropa: 0x2f8f6b }); const r = regla({ alto: 2, paso: 0.1 }); const cj = cajaCarton(); const pl = pelota();
  for (const o of [r, h.root, cj, pl]) scene.add(o);
  enFila([{ obj: r, ancho: 0.05 }, { obj: h.root, ancho: 0.5 }, { obj: cj, ancho: 0.4 }, { obj: pl, ancho: 0.22 }], 0.1);
  const t2 = rotulo({ alto: 0.12 }); t2.position.set(r.position.x, 2.15, 0); t2.set('2 m'); scene.add(t2);
  const c = cam(34);
  return { scene, camera: c, update(t) { h.setPose(depie(t)); h.setCara({ sonrisa: 0.5 }); return vista(c, [0, 1.1, distanciaPara(2.3, 34, 0.68)], [0, 1.05, 0]); } };
});
pieza('atardecer', "makeStage({ cielo: 'atardecer' })", ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 3, cielo: 'atardecer', suelo: suelo('cesped', 40), sunDir: [-6, 2.5, -3], sun: 2.6, niebla: 0.4 });
  const a1 = arbol({ seed: 2, alto: 4 }); a1.position.set(-1.6, 0, -3); scene.add(a1);
  const b = banco(); b.position.set(0.2, 0, -0.5); b.rotation.y = 0.2; scene.add(b);
  const h = makeHuman('sudadera', { ropa: 0x7b4fc9 }); h.root.position.set(0.2, 0.47, -0.32); h.root.rotation.y = 0.2; scene.add(h.root);
  const c = cam(36);
  return { scene, camera: c, update(t) { h.setPose(sentado()); h.setCara({ sonrisa: 0.6 }); return vista(c, [1.2, 1.1, 3.2], [0, 0.8, -0.5]); } };
});
pieza('noche', "makeStage({ cielo: 'noche' }), farola", ({ makeStage }) => {
  const C = calle();
  const scene = makeStage({ shadowSize: 6, cielo: 'noche', suelo: C, sun: 0.5, niebla: 0.5 });
  const f = farola(); f.position.set(-0.8, 0.15, -C.zAcera + 1); scene.add(f); f.luz.emissiveIntensity = 3;
  const l = new THREE.SpotLight(0xffc77a, 40, 9, 0.8, 0.6); l.position.set(0.02, 4.3, -C.zAcera + 1); l.target.position.set(0.2, 0, -C.zAcera + 1); l.castShadow = true; scene.add(l, l.target);
  const g = glowSprite(0xffc77a, 1.2); g.position.set(0.02, 4.28, -C.zAcera + 1); scene.add(g);
  const h = makeHuman('traje', { barba: false }); h.root.position.set(0.3, 0.15, -C.zAcera + 1.2); scene.add(h.root);
  const c = cam(36);
  return { scene, camera: c, update(t) { h.setPose(saludar(t)); h.setMano('r', 'abierta'); h.setCara({ sonrisa: 0.8 }); return vista(c, [0.6, 1.6, 2.5], [0, 2, -C.zAcera + 1], { bloom: 0.8, sombraEn: [0, 0, -C.zAcera] }); } };
});
pieza('coches', 'coche(), coche({ taxi: true }), calle()', ({ makeStage }) => {
  const C = calle();
  const scene = makeStage({ shadowSize: 8, suelo: C });
  const a = coche({ taxi: true }); a.position.set(-1.2, 0, 1.8); scene.add(a);
  const b = coche({ color: 0x2f6fd6 }); b.position.set(2.6, 0, -1.8); b.rotation.y = Math.PI; scene.add(b);
  const c = cam(34);
  return { scene, camera: c, update(t) { for (const k of [a, b]) for (const w of k.ruedas) w.rotation.z = -t * 6; a.position.x = -1.2 + t * 0.8; return vista(c, [6, 6, 24], [0.4, 0.6, 0]); } };
});

pieza('cosas de casa', 'taza(), silla(), planta(), bombilla()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, suelo: suelo('parquet', 10), cielo: 'interior', sunDir: [2, 5, 3] });
  const m = mesa({ ancho: 0.9, fondo: 0.6 }); m.position.set(0.15, 0, -0.2); scene.add(m);
  const s = silla({ color: 0xd9483b }); s.position.set(-0.5, 0, 0.05); s.rotation.y = 0.7; scene.add(s);
  const p = planta(); p.position.set(0.35, m.alto, -0.3); scene.add(p);
  const ta = taza(); ta.position.set(0.0, m.alto, 0.0); ta.rotation.y = -0.6; scene.add(ta);
  const b = bombilla(); b.position.set(-0.12, m.alto, -0.15); b.enciende(1); scene.add(b);
  const c = cam(34);
  return { scene, camera: c, update() { return vista(c, [0.1, 1.3, 2.6], [0.0, 0.62, -0.15], { bloom: 0.6 }); } };
});
pieza('formas base', 'cajaRedonda, cilindro, esfera, capsula, cono, aro, torno, extruir, tubo', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, cielo: 'estudio', suelo: fondoColor({ color: 0xbfd6f6 }) });
  const C = [0xd9483b, 0x2f6fd6, 0xf2b84b, 0x2f8f6b, 0x7b4fc9, 0xe56b9a, 0xf4f1ea, 0xff8a3d, 0x3fb8c9];
  const fs = [
    cajaRedonda(0.2, 0.2, 0.2, 0.04, mat.plastico(C[0])), cilindro(0.09, 0.2, mat.plastico(C[1])), esfera(0.1, mat.plastico(C[2])),
    capsula(0.06, 0.12, mat.plastico(C[3])), cono(0.1, 0.2, mat.plastico(C[4])), aro(0.08, 0.025, mat.plastico(C[5]), null, [Math.PI / 2, 0, 0]),
    torno([[0, 0], [0.07, 0], [0.09, 0.08], [0.05, 0.16], [0.06, 0.2], [0, 0.2]], mat.ceramica(C[6])),
    extruir([[0, 0.1], [0.03, 0.03], [0.1, 0.03], [0.045, -0.015], [0.065, -0.09], [0, -0.045], [-0.065, -0.09], [-0.045, -0.015], [-0.1, 0.03], [-0.03, 0.03]], 0.04, mat.plastico(C[7]), null, null, 0.006),
    tubo([[-0.1, 0, 0], [-0.03, 0.15, 0.05], [0.04, 0.02, 0], [0.1, 0.17, 0]], 0.018, mat.plastico(C[8])),
  ];
  fs.forEach((f, i) => { const g = apoyar(grupo(f)); g.position.set((i % 3 - 1) * 0.32, 0, (Math.floor(i / 3) - 1) * 0.32); scene.add(g); });
  const c = cam(34);
  return { scene, camera: c, update() { return vista(c, [0, 2.3, 2.2], [0, 0.0, -0.1]); } };
});
pieza('fondo de color', "fondoColor({ color }), makeStage({ cielo: 'estudio' })", ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 2, cielo: 'estudio', suelo: fondoColor({ color: 0xffb547 }), sunDir: [-2, 5, 4] });
  const h = makeHuman('traje', { barba: false, gafas: true }); h.root.position.set(-0.3, 0, 0); h.root.rotation.y = 1.1; scene.add(h.root);
  const b = bombilla(); b.scale.setScalar(4); b.position.set(0.45, 0, 0.1); b.enciende(1); scene.add(b);
  const c = cam(34);
  return { scene, camera: c, update(t) { h.setPose(senalar('r', 0.3)); h.setMano('r', 'señala'); h.setCara({ sonrisa: 0.8, cejas: 0.6 }); return vista(c, [0.2, 1.2, 4.2], [0.1, 0.9, 0], { bloom: 0.6 }); } };
});
pieza('monitor y portátil', 'monitor(), portatil(), ui.dibuja(u => ...)', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, suelo: habitacion({ pared: 0xdfe8f5 }), cielo: 'interior', sunDir: [2, 5, 3] });
  const m = mesa({ ancho: 1.3, fondo: 0.7 }); m.position.set(0, 0, -1.2); scene.add(m);
  const mo = monitor(); mo.position.set(-0.22, m.alto, -1.4); mo.rotation.y = 0.2; scene.add(mo);
  const pt = portatil(); pt.position.set(0.32, m.alto, -1.1); pt.rotation.y = -0.45; scene.add(pt);
  const c = cam(34);
  return { scene, camera: c, update(t) {
    mo.ui.dibuja((u) => { u.fondo(); u.barra('Panel', '#2f6fd6'); u.grafica([0.35, 0.5, 0.42, 0.7, 0.9], 60 * u.E, 170 * u.E, 380 * u.E, 200 * u.E, '#2f6fd6', 1); u.fila(0, 'Ventas', '+12%', '#2f8f6b', { y0: 160, alto: 110 }); });
    pt.ui.dibuja((u) => { u.fondo('#ffffff'); u.barra('Mensajes', '#7b4fc9', 100); u.fila(0, 'Ana', '9:40', '#e56b9a', { y0: 120, alto: 105 }); u.fila(1, 'Equipo', '9:12', '#2f8f6b', { y0: 120, alto: 105 }); u.boton(u.W * 0.75, u.H - 80 * u.E, 'Enviar', '#7b4fc9', true, 240, 80); u.cursor(u.W * 0.78, u.H - 70 * u.E, true); });
    return vista(c, [0.06, 1.45, 1.7], [0.04, 0.95, -1.25], { dof: { focus: 3, aperture: 0.003, maxblur: 0.006 } });
  } };
});
pieza('teléfono y ventana', 'telefono(), ventana(): una app que flota', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, cielo: 'estudio', suelo: fondoColor({ color: 0x7fb2ff }) });
  const v = ventana({ ancho: 0.5, proporcion: 1.3 }); v.position.set(-0.08, 0.75, -0.2); v.rotation.y = 0.25; scene.add(v);
  const te = telefono(); te.scale.setScalar(3); te.position.set(0.3, 0.42, 0.25); te.rotation.y = -0.35; scene.add(te);
  const c = cam(34);
  return { scene, camera: c, update(t) {
    v.ui.dibuja((u) => { u.fondo('#ffffff'); u.barra('Tareas', '#2f8f6b'); u.fila(0, 'Pedido', 'hecho', '#2f8f6b'); u.fila(1, 'Factura', '2/3', '#f2b84b'); u.progreso(50 * u.E, 470 * u.E, u.W - 100 * u.E, 0.66); u.boton(u.W / 2, u.H - 120 * u.E, 'Seguir', '#2f8f6b'); });
    te.ui.dibuja((u) => { u.fondo('#f4f6fb'); u.aviso('Te llega ahora', 1, '#d9483b'); u.texto('12:30', u.W / 2, u.H * 0.42, { tam: 110, alinea: 'center' }); u.cursor(u.W / 2, u.H * 0.75, true, true); });
    return vista(c, [0.2, 0.85, 2.7], [0.08, 0.66, 0], { bloom: 0.45 });
  } };
});
pieza('letras 3D', "letras3d({ texto: '300 €' })", ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, cielo: 'despejado', suelo: suelo('hormigon', 20) });
  const a = letras3d({ texto: '300 €', alto: 0.32, color: 0xffc83d }); a.position.set(0, 0.16, 0); a.rotation.y = -0.35; scene.add(a);
  const b = letras3d({ texto: 'x10', alto: 0.2, color: 0xd9483b }); b.position.set(0.12, 0.62, -0.3); b.rotation.y = -0.2; scene.add(b);
  const c = cam(34);
  return { scene, camera: c, update() { return vista(c, [0.5, 0.75, 2.9], [0.05, 0.4, 0]); } };
});
pieza('tarjetas y etiquetas', "tarjeta({ titulo, linea }), etiqueta()", ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, cielo: 'dia', suelo: suelo('hormigon', 20) });
  const t1 = tarjeta({ titulo: '2 horas', linea: 'lo que tarda', acento: '#2f6fd6' }); t1.position.set(-0.05, 1.0, 0); t1.rotation.y = 0.2; scene.add(t1);
  const t2 = tarjeta({ titulo: 'PASO 1', color: 0x2f8f6b, tinta: '#ffffff', ancho: 0.4, alto: 0.16 }); t2.position.set(0.12, 0.65, 0.2); t2.rotation.y = -0.2; scene.add(t2);
  const cj = cajaCarton(); cj.position.set(-0.1, 0, 0); scene.add(cj);
  const e = etiqueta({ alto: 0.06 }); scene.add(e);
  const c = cam(34);
  return { scene, camera: c, update() { e.set([0.08, 0.2, 0.15], [0.35, 0.38, 0.25], '40 cm'); return vista(c, [0.25, 0.9, 3.1], [0.05, 0.6, 0]); } };
});
pieza('flechas y camino', 'flechaCurva({ desde, hasta }), camino({ puntos }), peana()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 3, cielo: 'dia', suelo: suelo('cesped', 30) });
  const P = [[-0.3, 0, 0.6], [0.35, 0, -0.5], [-0.25, 0, -1.6]];
  const ps = [peana({ borde: 0x2f6fd6 }), peana({ borde: 0xf2b84b }), peana({ borde: 0x2f8f6b })];
  ps.forEach((p, i) => { p.position.set(...P[i]); scene.add(p); });
  const cosas = [cajaCarton({ W: 0.2, D: 0.16, H: 0.16 }), taza({ color: 0x2f6fd6 }), planta()];
  cosas.forEach((o, i) => { o.position.set(P[i][0], ps[i].alto, P[i][2]); scene.add(o); });
  const f1 = flechaCurva({ desde: [-0.2, 0.3, 0.4], hasta: [0.25, 0.25, -0.3], alto: 0.35, color: 0x2f6fd6 }); scene.add(f1);
  const f2 = flechaCurva({ desde: [0.3, 0.3, -0.7], hasta: [-0.15, 0.3, -1.4], alto: 0.35, color: 0xf2b84b }); scene.add(f2);
  const cm = camino({ puntos: [[0.6, 0.01, 1.0], [0.75, 0.01, 0.2], [0.85, 0.01, -0.7], [0.4, 0.01, -1.9]], color: 0xffffff }); scene.add(cm);
  const c = cam(34);
  return { scene, camera: c, update(t) { f2.set(0.6 + t * 0.4); cm.set(0.8); return vista(c, [0.15, 1.9, 3.6], [0.05, 0.1, -0.5], { sombraEn: [0, 0, -0.5] }); } };
});
pieza('barras y quesito', 'barras({ valores }), quesito({ partes })', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, cielo: 'estudio', suelo: fondoColor({ color: 0xf4efe6 }) });
  const b = barras({ valores: [0.3, 0.5, 0.65, 1], alto: 0.55, colores: [0x9cc0f2, 0x9cc0f2, 0x9cc0f2, 0x2f6fd6] }); b.position.set(-0.12, 0, -0.25); scene.add(b);
  const r = rotulo({ alto: 0.05 }); r.set('+35 %'); r.position.copy(b.cimas[3]).add(new THREE.Vector3(-0.12, 0.07, -0.25)); scene.add(r);
  const q = quesito({ partes: [0.25, 0.45, 0.3], radio: 0.17 }); q.position.set(0.18, 0, 0.3); q.set(1, 0.8); scene.add(q);
  const c = cam(34);
  return { scene, camera: c, update() { return vista(c, [0.05, 0.9, 2.6], [0.02, 0.28, 0]); } };
});
pieza('engranajes y peana', 'engranaje({ dientes, radio }), peana()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, cielo: 'estudio', suelo: fondoColor({ color: 0x3a4a6b }), sunDir: [-2, 5, 4] });
  const a = engranaje({ dientes: 14, radio: 0.16 }); a.position.set(-0.12, 0.5, 0); scene.add(a);
  const b = engranaje({ dientes: 9, radio: 0.1, color: 0xd9483b }); b.position.set(-0.12 + 0.16 + 0.1 + 0.032, 0.5, 0); scene.add(b);
  const p = peana({ radio: 0.2, borde: 0xf2b84b }); p.position.set(0.0, 0, 0.1); scene.add(p);
  const c = cam(34);
  return { scene, camera: c, update(t) { a.rotation.z = t; b.rotation.z = -t * 14 / 9 + 0.17; return vista(c, [0.05, 0.75, 2.4], [0.05, 0.38, 0]); } };
});
pieza('chispas, brillo y onda', 'chispas(), brillo(), ondaImpacto(malla), trazo()', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 1.5, cielo: 'noche', suelo: suelo('hormigon', 20), sun: 0.8 });
  const pared = cajaRedonda(0.8, 0.8, 0.06, 0.02, mat.metalRayado()); pared.position.set(0, 0.6, 0); scene.add(pared);
  const on = ondaImpacto(pared);
  const ch = chispas(140, { speed: 0.9, spread: 1.4, gravity: -2, life: 0.9, size: 0.012, dir: new THREE.Vector3(0, 0.3, 1) }); ch.position.set(0.05, 0.65, 0.04); scene.add(ch);
  const br = glowSprite(0xffb060, 0.25); br.position.set(0.05, 0.65, 0.05); scene.add(br);
  const tr = trazo(0xfff2dd); scene.add(tr);
  const c = cam(34);
  return { scene, camera: c, update(t) {
    const u = on.material.uniforms; u.uCenter.value.set(0.05, 0.05, 0.03); u.uAmp.value = 1; u.uRadius.value = 0.35; u.uRings.value = 90; u.uTime.value = t; u.uSpot.value = 0.04;
    ch.update(0.18 + t * 0.2); tr.set(new THREE.Vector3(-0.9, 0.9, 0.6), new THREE.Vector3(0.05, 0.65, 0.05), 0.004, 0.8);
    return vista(c, [0.35, 0.75, 1.5], [0.03, 0.62, 0], { bloom: 0.8 });
  } };
});

pieza('agua, hielo y cristal', 'vaso(), mat.cristal, mat.agua, mat.hielo, superficieAgua(), astillas({ forma: "gota" })', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 0.4, cielo: 'estudio', suelo: fondoColor({ color: 0xbfd6f6 }), sunDir: [-2, 5, 4], escala: 'mesa' });
  const v = vaso({ lleno: 0.7 }); v.position.set(-0.06, 0, 0); scene.add(v);
  const cu = cajaRedonda(0.026, 0.026, 0.026, 0.005, mat.hielo()); cu.position.set(-0.06, v.boca + 0.004, 0); cu.rotation.set(0.2, 0.5, 0.1); cu.renderOrder = 3; scene.add(cu);
  const br = glowSprite(0xffffff, 0.02); br.position.set(-0.068, v.boca + 0.015, 0.012); scene.add(br);
  const pe = grupo(...[[0.14, 0.09, 0.004, [0.05, 0.045, 0.04]], [0.14, 0.09, 0.004, [0.05, 0.045, -0.04]], [0.004, 0.09, 0.08, [0.12, 0.045, 0]], [0.004, 0.09, 0.08, [-0.02, 0.045, 0]]].map(([a, b, c2, p]) => caja(a, b, c2, mat.cristal(), p)));
  pe.add(caja(0.144, 0.004, 0.084, mat.plastico(0x2f6fd6, 0.3), [0.05, 0.002, 0])); pe.position.set(0.06, 0, -0.09); scene.add(pe);
  const sup = superficieAgua({ forma: 'caja', ancho: 0.136, fondo: 0.076, alto: 0.0015 }); sup.position.set(0.11, 0.06, -0.09); scene.add(sup);
  const vol = caja(0.136, 0.058, 0.076, mat.agua(), [0.11, 0.031, -0.09]); vol.renderOrder = 0; scene.add(vol);
  const go = astillas({ n: 24, forma: 'gota', tam: 0.003, velocidad: 0.6, abre: 0.6, material: mat.agua(), suelo: 0.06 }); go.position.set(0.11, 0.062, -0.09); scene.add(go);
  const c = cam(34);
  return { scene, camera: c, update(t) { sup.set(t, { golpe: { x: 0, z: 0, t0: 0.2 } }); go.update(0.12 + t * 0.15); return vista(c, [0.035, 0.25, 0.86], [0.035, 0.05, -0.05], { dof: { focus: 0.88, aperture: 0.005, maxblur: 0.006 } }); } };
});
pieza('deformar y montón', 'deformar(obj).set({ cizalla, aplasta }), monton(pieza, n)', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 0.8, cielo: 'estudio', suelo: fondoColor({ color: 0xf4efe6 }), sunDir: [-2, 5, 4] });
  const est = apoyar(grupo(...[0, 1, 2, 3].map((i) => cajaRedonda(0.36, 0.025, 0.2, 0.006, mat.plastico(0xf2b84b, 0.4), [0, 0.02 + i * 0.16, 0])),
    ...[-1, 1].map((x) => cajaRedonda(0.025, 0.52, 0.2, 0.006, mat.plastico(0xf2b84b, 0.4), [x * 0.18, 0.26, 0]))));
  const d = deformar(est); d.position.set(-0.2, 0, 0); d.set({ cizalla: [0.18, 0] }); scene.add(d);
  const m = monton(moneda({ radio: 0.03, canto: 0.006, metal: 'laton' }), 180); m.position.set(0.22, 0, 0.05); scene.add(m);
  for (let i = 0; i < 180; i++) { const pila = i % 9, n = Math.floor(i / 9); m.pon(i, [((pila % 3) - 1) * 0.066, 0.003 + n * 0.006, (Math.floor(pila / 3) - 1) * 0.066], [0, i * 0.7, 0], 1); }
  m.listo();
  const c = cam(34);
  return { scene, camera: c, update(t) { d.set({ cizalla: [0.12 + 0.06 * t, 0] }); return vista(c, [0.05, 0.55, 1.6], [0.02, 0.22, 0]); } };
});
pieza('teclado y ratón', 'teclado().pulsa(tecla, k), raton().clic(k)', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 0.6, suelo: habitacion({ pared: 0xdfe8f5 }), cielo: 'interior', sunDir: [2, 5, 3] });
  const me = mesa({ ancho: 1.2, fondo: 0.7 }); me.position.set(0, 0, -1.2); scene.add(me);
  const mo = monitor(); mo.position.set(0, me.alto, -1.42); scene.add(mo);
  const te = teclado(); te.position.set(-0.04, me.alto, -1.06); scene.add(te);
  const ra = raton(); ra.position.set(0.3, me.alto, -1.04); ra.rotation.y = -0.15; scene.add(ra);
  const c = cam(34);
  return { scene, camera: c, update(t) {
    te.pulsa('intro', 1); ra.clic(1);
    mo.ui.dibuja((u) => { u.fondo('#16181d'); u.texto('$ hecho', 60 * u.E, 140 * u.E, { tam: 70, color: '#2f8f6b' }); });
    return vista(c, [0.12, 1.2, -0.05], [0.0, 0.92, -1.25], { dof: { focus: 1.2, aperture: 0.004, maxblur: 0.006 } });
  } };
});
pieza('arrodillarse y coger', 'arrodillarse(), agacharse(), alSuelo(h), dosManos(h, punto)', ({ makeStage }) => {
  const scene = makeStage({ shadowSize: 2.5, suelo: suelo('hormigon', 20) });
  const hs = [0, 1, 2].map((i) => { const h = makeHuman(['calle', 'sudadera', 'chaleco'][i], [{ ropa: 0x2f6fd6 }, { ropa: 0xd9483b, peinado: 'largo', barba: false }, { barba: false, piel: 0x8a5a3c, pelo: 0x1a1a1a }][i]); h.root.position.set((i - 1) * 0.62, 0, -Math.abs(i - 1) * 0.3); h.root.rotation.y = [0.5, 0, -0.4][i]; scene.add(h.root); return h; });
  const cj = cajaCarton({ W: 0.34, D: 0.26, H: 0.24 }); scene.add(cj);
  const c = cam(34);
  return { scene, camera: c, update(t) {
    hs[0].setPose(arrodillarse(1)); alSuelo(hs[0]); hs[0].setCara({ sonrisa: 0.5 });
    hs[1].setPose(agacharse(1)); alSuelo(hs[1]); hs[1].setCara({ cejas: 0.5 });
    hs[2].setPose(depie(t)); dosManos(hs[2], [0, 1.0, 0.32], 0.36); hs[2].setMano('l', 'abierta'); hs[2].setMano('r', 'abierta'); hs[2].setCara({ sonrisa: 0.7 });
    cj.position.copy(hs[2].root.localToWorld(new THREE.Vector3(0, 0.86, 0.32))); cj.rotation.y = hs[2].root.rotation.y;
    return vista(c, [0, 1.15, 5.4], [0, 0.8, 0]);
  } };
});

let t0 = 0;
export const SHOTS = P.map((p) => ({ start: t0, end: (t0 += 1), build: p.build, nombre: p.nombre, texto: p.texto }));
export const DURATION = t0;
