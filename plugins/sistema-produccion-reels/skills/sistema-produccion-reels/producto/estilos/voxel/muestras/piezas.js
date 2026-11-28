// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. Cada pieza usa solo el kit
// (motor/src/). Si añades una pieza al kit, añádele aquí su muestra.
import { Obra } from '/motor/src/bloques.js';
import { colina, isla, lejos, arbol } from '/motor/src/mundo.js';
import { persona, casa, interior, pantalla, cartel, etiqueta, martillo, boton3d, teclado } from '/motor/src/figuras.js';
import { agua, vitrina, cristalPlano } from '/motor/src/volumen.js';
import { esfera, cilindro, piramide, disco, flecha, camino, caja } from '/motor/src/formas.js';
import { rotulo, Marcador } from '/motor/src/texto.js';
import { Polvo, Humo, Chispas, Salpicadura, Escarcha, halo, encendido } from '/motor/src/efectos.js';
import { cam, place, vuelta, sacudida, ponCam, distanciaAncho, encuadra } from '/motor/src/camara.js';
import { TIPOS, PALETA, encender } from '/motor/src/materiales.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
// en: el segundo interno que se enseña (la hoja saca el fotograma del medio de cada plano)
const pieza = (nombre, texto, build) => P.push({ nombre, texto, build });
const tt = (lt, en) => en + (lt - 0.5) * 0.15;

pieza('el estudio', "makeStage({ fondo }), isla(), casa()", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }); isla(scene, { radio: 9, matas: 6, arboles: [[-6, -3, 3], [6, -4, 2]], despejar: (x, z) => Math.abs(x) < 5 && Math.abs(z) < 4 });
  const ob = new Obra(scene); casa(ob, { T0: -9, T1: -8 }); ob.listo();
  const c = cam(40);
  return { scene, camera: c, update() { const k = encuadra([ob, [-7, 0, -6], [7, 0, 6]], { fov: 40, az: -24, el: 26, cerca: 0.85 }); place(c, k.pos, k.mira); return { sombraEn: [0, 2, 0] }; } };
});
pieza('la peana', "isla({ radio, fondo, forma, suelo, costado })", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'menta' }); isla(scene, { radio: 6, forma: 'cuadrada', suelo: 'hueso', costado: 'salvia', matas: 3, arboles: [[-3, -2, 3]] });
  const c = cam(40);
  return { scene, camera: c, update() { place(c, [12, 9, 18], [0, -0.6, 0]); return { sombraEn: [0, 0, 0] }; } };
});
pieza('la peana escalonada', "colina({ alto, meseta, paso })", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'mostaza' }); colina(scene, { alto: 3, meseta: [-4, 4, -3, 3], suelo: 'crema', costado: 'arena', matas: 6, arboles: [[-7, 4, 2]] });
  const c = cam(40);
  return { scene, camera: c, update() { place(c, [14, 15, 26], [0, 1, 0]); return { sombraEn: [0, 2, 0] }; } };
});
pieza('la paleta', 'PALETA: crema, coral, petroleo, mostaza...', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }), ob = new Obra(scene);
  Object.keys(PALETA).forEach((t, i) => ob.pon(t, (i % 4) * 1.6 - 2.4, 9 - Math.floor(i / 4) * 1.6, 0));
  ob.listo(); const c = cam(36);
  return { scene, camera: c, update() { place(c, [4, 6.5, 20], [0, 5.4, 0]); return { sombraEn: [0, 4, 0] }; } };
});
pieza('los materiales', 'material(tipo), tres tonos por tipo', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'lila' }), ob = new Obra(scene);
  TIPOS.filter((t) => t !== 'agua').forEach((t, i) => ob.anade(caja(0, 0, 0, 1, 1, 0).map(([x, y, z]) => [x * 0.5 + (i % 4) * 2.4 - 3.6, y * 0.5 + 8.5 - Math.floor(i / 4) * 2.1, z]), t, { s: 0.5 }));
  ob.listo(); const c = cam(36);
  return { scene, camera: c, update() { place(c, [2.5, 6, 19], [-0.5, 4.6, 0]); return { sombraEn: [0, 4, 0] }; } };
});
pieza('bloque a bloque', 'new Obra(), obra.programa(lista, T0, T1, orden)', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'coral' }); isla(scene, { radio: 7, suelo: 'hueso', costado: 'melocoton' });
  const ob = new Obra(scene); casa(ob, { T0: 0.1, T1: 2.7, pared: 'hueso', tejado: 'petroleo', esquina: 'melocoton' }); ob.listo();
  const c = cam(42);
  return { scene, camera: c, update(lt) { const t = tt(lt, 1.85); ob.mueve(t); ponCam(c, vuelta(t, { centro: [0, 1, 0], dist: [30, 24] })); return { sombraEn: [0, 2, 0] }; } };
});
pieza('la casa encendida', 'fondo noche, interior(), Humo, encendido()', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'noche', sol: [-26, 26, 30] }); isla(scene, { radio: 7, suelo: 'grafito', costado: 'noche' });
  const ob = new Obra(scene), k = casa(ob, { T0: -5, T1: -2.5 }); ob.listo();
  const dentro = interior(scene, ob, k.hueco), humo = new Humo(scene), luces = [halo(scene, [-2, 2.5, 2.7], 2.3), halo(scene, [2, 2.5, 2.7], 2.3)];
  const c = cam(42);
  return { scene, camera: c, update(lt) {
    const t = tt(lt, 1.4), l = encendido(t, 0); encender('cristal', l); dentro.enciende(l); luces.forEach((h) => { h.material.opacity = l * 0.6; });
    humo.mueve(t, 0, [k.chimenea[0], k.chimenea[1], 0]); ponCam(c, vuelta(3.8, { centro: [0, 0, 0], az: [-20, 14], dist: [28, 22] }));
    return { sombraEn: [0, 2, 0] };
  } };
});
pieza('el golpe', 'obra.golpe(b, T), Polvo, sacudida()', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }); isla(scene, { radio: 5 });
  const ob = new Obra(scene); ob.anade(caja(-1, 0, -1, 1, 2, 1), 'coral', { T0: -3, T1: -2 });
  ob.golpe(ob.pon('mostaza', 0, 3, 0), 0); ob.listo(); const polvo = new Polvo(scene, { tam: 1.4 });
  const c = cam(40);
  return { scene, camera: c, update(lt) { const t = tt(lt, 0.1); ob.mueve(t); polvo.mueve(t, 0, [0, 3, 0]); ponCam(c, { pos: [7, 7, 13], mira: [0, 2.6, 0] }, sacudida(t, 0)); return { sombraEn: [0, 2, 0] }; } };
});
pieza('las formas base', 'esfera, cilindro, piramide, disco, linea', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'menta' }); isla(scene, { radio: 9, suelo: 'hueso', costado: 'salvia' });
  const ob = new Obra(scene);
  ob.anade(esfera(2.6, [-4, 2.6, -1]), 'petroleo'); ob.anade(cilindro(1.6, 5, [3.5, 0, -2]), 'coral');
  ob.anade(piramide(5, [-2, 0, 4]), 'mostaza'); ob.anade(disco(2.2, [4, 2.8, 3.5]), 'lila');
  ob.listo(); const c = cam(40);
  return { scene, camera: c, update() { place(c, [3, 14, 31], [0, 1.6, 0.5]); return { sombraEn: [0, 2, 0] }; } };
});
pieza('figuritas', "persona({ ropa, pantalon, peinado, gafas })", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }); isla(scene, { radio: 4 });
  const a = persona({ ropa: 'coral', peinado: 'corto' }), b = persona({ ropa: 'mostaza', pantalon: 'salvia', piel: '#9a6446', pelo: '#2a1c16', peinado: 'largo', cara: 'contenta' }), d = persona({ ropa: 'petroleo', pantalon: 'arena', piel: '#f2cfb0', pelo: '#c9a36a', gafas: true, peinado: 'gorra', gorra: 'coral' });
  a.raiz.position.set(-1.5, 0, 0); b.raiz.position.set(0, 0, 0.6); d.raiz.position.set(1.5, 0, 0);
  a.raiz.rotation.y = 0.35; d.raiz.rotation.y = -0.4; scene.add(a.raiz, b.raiz, d.raiz);
  const c = cam(34);
  return { scene, camera: c, update(lt) { const t = tt(lt, 0.6); a.saluda(t); b.anda(t); d.senala('izquierda'); place(c, [1.4, 2.9, 9.5], [0, 1.0, 0]); return { sombraEn: [0, 1, 0] }; } };
});
pieza('caras y gestos', "persona().cara('contenta' | 'sorpresa' | 'seria')", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'menta' }), G = ['normal', 'contenta', 'sorpresa', 'seria'], ps = [];
  G.forEach((g, i) => { const p = persona({ ropa: ['coral', 'mostaza', 'lila', 'petroleo'][i], cara: g, peinado: ['corto', 'largo', 'calvo', 'gorra'][i], piel: ['#e9b993', '#c68a62', '#f2cfb0', '#8d5a3b'][i] }); p.raiz.position.set((i % 2) * 0.9 - 0.45, i < 2 ? 0.75 : 0, i < 2 ? -0.6 : 0); scene.add(p.raiz); ps.push(p); });
  const c = cam(30);
  return { scene, camera: c, update() { ps.forEach((p) => p.pose()); place(c, [0.4, 2.2, 6.4], [0, 1.75, 0]); return { sombraEn: [0, 2, 0] }; } };
});
pieza('cifra de cubos', "rotulo(obra, '37 %', { tipo, T0, T1 })", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'coral' }); isla(scene, { radio: 9, suelo: 'hueso', costado: 'melocoton' });
  const ob = new Obra(scene); rotulo(ob, '37%', { tipo: 'petroleo', borde: 'mostaza', T0: 0, T1: 1.6 }); ob.listo();
  const c = cam(40), d = distanciaAncho(17, 40, 0.86);
  return { scene, camera: c, update(lt) { ob.mueve(tt(lt, 1.5)); place(c, [3, 7, d], [0, 3.6, 0]); return { sombraEn: [0, 3, 0] }; } };
});
pieza('marcador que corre', "new Marcador(scene).pon('1.250 €', t, tCambio)", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'mostaza' }); isla(scene, { radio: 9, suelo: 'crema', costado: 'arena' });
  const m = new Marcador(scene, { largo: 7, tipo: 'coral', origen: [0, 0, 0], escala: 0.45 });
  const c = cam(40);
  return { scene, camera: c, update() { m.pon('1.250 €', 0.07, 0, '1.240 €'); place(c, [1.5, 5, distanciaAncho(m.ancho, 40, 0.86)], [0, 1.8, 0]); return { sombraEn: [0, 2, 0] }; } };
});
pieza('rótulos y cartel', "etiqueta(texto, { fondo }), cartel(texto)", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }); isla(scene, { radio: 5 });
  const k = cartel('Aquí', { ancho: 3, alto: 1.5, fondo: 'petroleo' }); k.raiz.position.set(-1.2, 0, 0); k.raiz.rotation.y = 0.25; scene.add(k.raiz);
  const e1 = etiqueta('Más rápido', { alto: 0.7 }); e1.sprite.position.set(0.6, 3.9, 0); scene.add(e1.sprite);
  const e2 = etiqueta('−40 %', { alto: 0.8, fondo: 'coral' }); e2.sprite.position.set(1.6, 2.4, 0.6); scene.add(e2.sprite);
  const c = cam(38);
  return { scene, camera: c, update() { place(c, [0.6, 3.6, 15], [0.2, 2.4, 0]); return { sombraEn: [0, 1, 0] }; } };
});
pieza('pantallas', 'pantalla({ ancho, alto, pie }).dibuja(ui)', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'lila' }); isla(scene, { radio: 6 });
  const mon = pantalla({ ancho: 4, alto: 2.5, pie: 'monitor' }), mov = pantalla({ ancho: 1.25, alto: 2.25, pie: 'no', marco: 'hueso' });
  mon.raiz.position.set(-0.6, mon.sobreSuelo, 0); mov.raiz.position.set(2.6, mov.sobreSuelo + 0.01, 0.8); mov.raiz.rotation.y = -0.35; scene.add(mon.raiz, mov.raiz);
  mon.dibuja((g, w, h, ui) => { ui.fondo('#1d3440'); ui.texto('Estado', 4, 4, 1.1, '#faf5ea'); ui.texto('Carga', 4, 15, 0.9, '#8fc3d6'); ui.barra(4, 25, w - 8, 5, 0.68, 'menta'); ui.texto('68 %', 4, 32, 0.9, 'mostaza'); });
  mov.dibuja((g, w, h, ui) => { ui.fondo('#faf5ea'); ui.redondo(2, 3, w - 4, 4, 2, 'petroleo'); ui.boton(2, 11, w - 4, 8, 'salvia', 'Sí'); ui.boton(2, 22, w - 4, 8, 'coral', 'No'); });
  const c = cam(38);
  return { scene, camera: c, update() { place(c, [1.2, 3.6, 15.5], [0.3, 2.2, 0]); return { sombraEn: [0, 1, 0] }; } };
});
pieza('flechas y caminos', 'flecha({ largo, plano }), camino(puntos)', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'menta' }); isla(scene, { radio: 9, suelo: 'hueso', costado: 'salvia' });
  const ob = new Obra(scene);
  ob.anade(camino([[-6, 0, 5], [-2, 0, 5], [-2, 0, 0], [4, 0, 0], [4, 0, -5]]), 'petroleo', { T0: 0, T1: 1.4, orden: 'lista' });
  const fl = new Obra(scene, { origen: [-4, 4, -2] }); fl.anade(flecha({ largo: 10, punta: 4, grueso: 1 }), 'coral', { T0: 0, T1: 0.9, orden: 'x' });
  ob.listo(); fl.listo(); const c = cam(42);
  return { scene, camera: c, update(lt) { const t = tt(lt, 1.15); ob.mueve(t); fl.mueve(t); place(c, [3, 15, 30], [-0.5, 1.5, 0]); return { sombraEn: [0, 1, 0] }; } };
});
pieza('dibujo de frente', "obra.frente(filas, leyenda, { fondo })", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'coral' }); isla(scene, { radio: 7, suelo: 'hueso', costado: 'melocoton' });
  const ob = new Obra(scene);
  ob.frente(['.rr...rr.', 'rbrr.rrrr', 'rbrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'], { r: 'terracota', b: 'hueso' }, { fondo: 2, y0: 1, T0: 0, T1: 1 });
  ob.anade(caja(-1, 0, -1, 1, 0, 0), 'petroleo');
  ob.listo(); const c = cam(40);
  return { scene, camera: c, update() { ob.mueve(2); place(c, [6, 6.5, 24], [0, 4.4, 0]); return { sombraEn: [0, 3, 0] }; } };
});
pieza('chispas y halo', 'Chispas, halo(), encender(tipo, k)', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'petroleo' }); isla(scene, { radio: 5, suelo: 'celeste', costado: 'petroleo' });
  const ob = new Obra(scene); ob.anade(caja(-1, 0, -1, 1, 1, 1), 'oro'); ob.pon('luz', 0, 2, 0); ob.listo();
  const ch = new Chispas(scene), h = halo(scene, [0, 2.6, 0], 7);
  const c = cam(40);
  return { scene, camera: c, update(lt) { encender('oro', 0.6); const t = tt(lt, 0.45); ch.mueve(t, 0, [0, 2.6, 0]); h.material.opacity = 0.6; place(c, [4, 5, 13], [0, 3.2, 0]); return { sombraEn: [0, 1, 0] }; } };
});
pieza('el árbol que crece', 'arbol(obra, x, z, base, alto, { T0, T1 })', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'menta' }); isla(scene, { radio: 5, suelo: 'hueso', costado: 'salvia', despejar: (x, z) => Math.hypot(x, z) < 3 });
  const ob = new Obra(scene); arbol(ob, 0, 0, 0, 4, { T0: 0, T1: 1.6, copa: 2.4 }); ob.listo();
  const c = cam(40);
  return { scene, camera: c, update(lt) { ob.mueve(tt(lt, 1.25)); place(c, [6, 6, 18], [0, 3.6, 0]); return { sombraEn: [0, 2, 0] }; } };
});
pieza('fondos oscuros', "makeStage({ fondo: 'petroleo' | 'noche' }), bloque 'luz'", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'petroleo', sol: [20, 34, 30] }); isla(scene, { radio: 7, suelo: 'crema', costado: 'arena', matas: 4, despejar: (x, z) => Math.abs(x) < 5 && Math.abs(z) < 4 });
  const ob = new Obra(scene), k = casa(ob, { T0: -5, T1: -2.5, pared: 'hueso', tejado: 'mostaza' }); ob.pon('luz', 0, 0, 3); ob.listo();
  const dentro = interior(scene, ob, k.hueco), luces = [halo(scene, [-2, 2.5, 2.7], 2.6), halo(scene, [2, 2.5, 2.7], 2.6)];
  const c = cam(42);
  return { scene, camera: c, update() { encender('cristal', 1); dentro.enciende(1); luces.forEach((h) => { h.material.opacity = 0.6; }); ponCam(c, vuelta(3.8, { centro: [0, 0, 0], az: [-20, 20], dist: [28, 22] })); return { sombraEn: [0, 2, 0] }; } };
});
pieza('agua y vitrina', 'agua(an, al, fo).nivel(h), vitrina(), Salpicadura', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }); isla(scene, { radio: 7, suelo: 'hueso' });
  const base = new Obra(scene); base.anade(caja(-4, 0, -2, 4, 0, 2), 'petroleo'); base.listo();
  const v = vitrina(8, 4, 4); v.raiz.position.set(0, 1, 0); scene.add(v.raiz);
  const a = agua(7.96, 4, 3.96); a.raiz.position.set(0, 1, 0); scene.add(a.raiz);
  const hi = new Obra(scene); hi.anade(caja(-1, 0, -1, 1, 2, 1), 'hielo'); hi.listo();
  const sp = new Salpicadura(scene);
  const c = cam(40);
  return { scene, camera: c, update(lt) {
    const t = tt(lt, 0.25); a.nivel(3.2 + 0.2 * Math.min(1, t * 3)); hi.grupo.position.y = 1 + 3.4 - 2.6; hi.grupo.rotation.y = 0.4; sp.mueve(t, 0, [0, 4.4, 0]);
    const k = encuadra([base, v.raiz], { fov: 40, az: -18, el: 22 }); place(c, k.pos, k.mira); return { sombraEn: [0, 2, 0] };
  } };
});
pieza('cristal de una pieza', 'cristalPlano(an, al, { marco })', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'lila' }); isla(scene, { radio: 7 });
  const ob = new Obra(scene); ob.anade(caja(-5, 0, 0, 5, 5, 0).filter(([x, y]) => Math.abs(x) === 5 || y === 0 || y === 5), 'petroleo'); ob.listo();
  const v = cristalPlano(9, 4); v.position.set(0, 3, 0); scene.add(v);
  const p = persona({ ropa: 'coral' }); p.raiz.position.set(1.5, 0, -2.5); p.raiz.rotation.y = 0.3; scene.add(p.raiz);
  const c = cam(40);
  return { scene, camera: c, update(lt) { p.saluda(lt); const k = encuadra([ob], { fov: 40, az: -14, el: 10 }); place(c, k.pos, k.mira); return { sombraEn: [0, 2, 0] }; } };
});
pieza('herramientas y poses', 'martillo(), p.trabaja(t), p.encoge(), p.lleva()', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'mostaza' }); isla(scene, { radio: 4, suelo: 'crema', costado: 'arena' });
  const a = persona({ ropa: 'petroleo', pantalon: 'arena' }); a.mano('derecha').add(martillo());
  const b = persona({ ropa: 'coral', peinado: 'largo', pelo: '#2a1c16', cara: 'contenta' });
  const d = persona({ ropa: 'lila', peinado: 'gorra', gorra: 'petroleo' });
  const caj = new Obra(scene, { escala: 0.6 }); caj.pon('roble', 0, -0.5, 0); caj.listo(); scene.remove(caj.grupo); d.delante(caj.grupo);
  a.raiz.position.set(-1.6, 0, 0); b.raiz.position.set(0, 0, 0.6); d.raiz.position.set(1.6, 0, 0);
  a.raiz.rotation.y = 0.5; d.raiz.rotation.y = -0.4; scene.add(a.raiz, b.raiz, d.raiz);
  const c = cam(34);
  return { scene, camera: c, update(lt) { a.trabaja(0.15 + lt * 0.1); b.encoge(); d.lleva(); place(c, [1.2, 2.9, 9.5], [0, 1.1, 0]); return { sombraEn: [0, 1, 0] }; } };
});
pieza('teclado y botón', 'teclado({ cols, filas }).pulsa(t, lista), boton3d()', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'menta' }); isla(scene, { radio: 7, suelo: 'hueso', costado: 'salvia' });
  const te = teclado({ cols: 9, filas: 3, especiales: { '1,8': { color: 'coral' }, '2,2': { ancho: 5 }, '2,3': { no: true }, '2,4': { no: true }, '2,5': { no: true }, '2,6': { no: true } } });
  te.raiz.position.set(-0.8, 0, 1.5); scene.add(te.raiz);
  const bo = boton3d({ color: 'mostaza', ancho: 2, fondo: 2, alto: 0.6 }); bo.raiz.position.set(3.6, 0, -1.2); scene.add(bo.raiz);
  const c = cam(36);
  return { scene, camera: c, update(lt) { const t = tt(lt, 0); te.pulsa(t, [[0, 1, 8], [-0.2, 0, 3]]); bo.pulsa(t, 0); const k = encuadra([te.raiz, bo.raiz], { fov: 36, az: -15, el: 38 }); place(c, k.pos, k.mira); return { sombraEn: [0, 1, 0] }; } };
});
pieza('girar sobre una esquina', 'obra.pivota([rx, ry, rz], punto)', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }); isla(scene, { radio: 6 });
  const forma = () => caja(-2, 0, 0, 2, 6, 0).filter(([x, y]) => Math.abs(x) === 2 || y % 3 === 0);
  const fant = new Obra(scene); fant.anade(forma(), 'roble'); fant.listo();
  fant.grupo.children.forEach((m) => { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.25; m.castShadow = false; });
  const ob = new Obra(scene); ob.anade(forma(), 'roble'); ob.listo();
  ob.pivota([0, 0, -0.22], [2.5, 0, 0]);
  const pivote = new Obra(scene, { origen: [2.5, 0, 0.8], escala: 0.4 }); pivote.pon('coral', 0, 0, 0); pivote.listo();
  const c = cam(40);
  return { scene, camera: c, update() { const k = encuadra([fant, ob], { fov: 40, az: -8, el: 10 }); place(c, k.pos, k.mira); return { sombraEn: [0, 3, 0] }; } };
});
pieza('encuadrar un conjunto', 'encuadra([obra, persona.raiz], { fov, az, el })', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'coral' }); isla(scene, { radio: 9, suelo: 'hueso', costado: 'melocoton', despejar: () => true });
  const ob = new Obra(scene); casa(ob, { T0: -9, T1: -8, tejado: 'petroleo' }); ob.listo();
  const p = persona({ ropa: 'mostaza' }); p.raiz.position.set(6, 0, 2); scene.add(p.raiz);
  const fl = new Obra(scene, { origen: [4.5, 3.5, 2] }); fl.anade(flecha({ largo: 4, punta: 2 }), 'petroleo'); fl.grupo.rotation.z = Math.PI; fl.listo();
  const c = cam(40);
  return { scene, camera: c, update(lt) { p.saluda(lt); const k = encuadra([ob, p.raiz, fl], { fov: 40, az: -22, el: 16 }); place(c, k.pos, k.mira); return { sombraEn: [2, 2, 0] }; } };
});
pieza('párrafo en pantalla', "ui.letra('mono'), ui.parrafo(texto, x, y, ancho, k)", ({ makeStage }) => {
  const scene = makeStage({ fondo: 'petroleo' }); isla(scene, { radio: 5, suelo: 'crema', costado: 'arena' });
  const mon = pantalla({ ancho: 5, alto: 3.5, pie: 'monitor', marco: 'hueso' }); mon.raiz.position.set(0, mon.sobreSuelo, 0); scene.add(mon.raiz);
  mon.dibuja((g, w, h, ui) => { ui.fondo('#16262f'); ui.letra('mono'); ui.parrafo('> ordena las piezas por color', 5, 8, w - 10, 1.3, 'menta'); });
  const c = cam(38);
  return { scene, camera: c, update() { const k = encuadra(mon.raiz, { fov: 38, az: -6, el: 8 }); place(c, k.pos, k.mira); return { sombraEn: [0, 1, 0] }; } };
});
pieza('vaho frío', 'Escarcha (y Humo para el vapor)', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'menta' }); isla(scene, { radio: 5, suelo: 'nieve', costado: 'celeste' });
  const ob = new Obra(scene); ob.anade(caja(-1, 0, -1, 1, 2, 1), 'hielo'); ob.listo();
  const es = new Escarcha(scene, { an: 3, fo: 3 });
  const c = cam(36);
  return { scene, camera: c, update(lt) { es.mueve(1.2 + lt * 0.2, 0, [0, 3, 0]); place(c, [5, 6, 11], [0, 2.6, 0]); return { sombraEn: [0, 1, 0] }; } };
});
pieza('al fondo', 'lejos(scene)', ({ makeStage }) => {
  const scene = makeStage({ fondo: 'crema' }); isla(scene, { radio: 6, matas: 3 }); lejos(scene, { desde: 12, hasta: 24, y: -2 });
  const c = cam(40);
  return { scene, camera: c, update() { place(c, [0, 10, 22], [0, 1, -6]); return { sombraEn: [0, 1, 0] }; } };
});

export const SHOTS = P.map((p, i) => ({ start: i, end: i + 1, build: p.build, nombre: p.nombre, texto: p.texto }));
export const DURATION = SHOTS.length;
