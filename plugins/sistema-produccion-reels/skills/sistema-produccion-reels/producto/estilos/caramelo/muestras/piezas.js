// Las muestras de la hoja de piezas del look «caramelo» (muestras.mjs): un plano de un segundo por pieza, con el mismo
// contrato que src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código; en: el momento que se
// fotografía. Si añades una pieza al kit, añade aquí su muestra.
import * as THREE from 'three';
import { caida, aplastar, muelle, saltos, rodar, colaLarga, range } from '/motor/src/anim.js';
import { camara, enfoque, orbita, pon } from '/motor/src/camara.js';
import { C, mat } from '/motor/src/materiales.js';
import { esfera, capsula, cajaBlanda, pastilla, dona, gota, churro, torno, placaBlanda, silueta, hacerGelatina, gelatina } from '/motor/src/formas.js';
import { campo } from '/motor/src/campo.js';
import { palabra, letras, icono, cifraViva } from '/motor/src/hinchado.js';
import { persona, POSES, PIELES, andar } from '/motor/src/figuras.js';
import { movil, monitor, taza, casa, planta, arbol, moneda, caja, sillon, bombilla, tecla, teclado, mesa, estanteria } from '/motor/src/objetos.js';
import { pantallaViva, ui } from '/motor/src/interfaz.js';
import { flecha, columnas, anillo, camino, separar, peana } from '/motor/src/diagramas.js';
import { estallido, onda, burbujas } from '/motor/src/efectos.js';
import { etiqueta, rotulo, globo, numero } from '/motor/src/rotulos.js';
import { contacto, sombras } from '/motor/src/escenario.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
const pieza = (nombre, texto, build, en = 0.5) => P.push({ nombre, texto, build, en });
const vista = (scene, o, foco, { apertura = 0.0025, dibuja = null, mueve = null } = {}) => {
  const c = camara(o.fov || 26);
  return { scene, camera: c, update(t) { if (mueve) mueve(t); const cc = orbita(o); pon(c, cc); return { dof: enfoque(cc, foco, apertura), dibuja: dibuja && ((g, cam) => dibuja(g, cam, t)) }; } };
};

// ---------------------------------------------------------------- el estudio
pieza('estudio', 'makeStage({ tam })', ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const b = esfera(0.6, mat.cromo()); s.add(sombras(b)); s.add(contacto(0.7));
  return vista(s, { ang: 0.2, elev: 0.18, dist: 12, mira: [0, 1.2, 0] }, [0, 0.6, 0]);
});
pieza('campo de cápsulas', "campo({ forma: 'capsula' })", ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const f = campo({ ancho: 12, fondo: 8, delante: 4 }); s.add(f.grupo);
  return vista(s, { ang: -0.35, elev: 0.42, dist: 6.5, mira: [0, 0.2, 0] }, [0, 0.3, 0], { mueve: (t) => f.update(t + 0.3, { golpes: [{ x: 0, z: 0, t0: 0 }] }) });
});
pieza('campo de bolas', "campo({ forma: 'bola' })", ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const f = campo({ forma: 'bola', colores: C.melocoton, ancho: 12, fondo: 8, delante: 4, paso: 0.3 }); s.add(f.grupo);
  return vista(s, { ang: 0.2, elev: 0.35, dist: 7, mira: [0, 0.2, 0] }, [0, 0.3, 0], { mueve: (t) => f.update(t, { hundir: [{ x: 0, z: 0.5, r: 1.0, prof: 0.14 }] }) });
});
// ---------------------------------------------------------------- materiales
const fila = (s, mats, r = 0.42) => mats.forEach((m, i) => { const b = esfera(r, m, { pos: [(i % 3 - 1) * 1.05, 0, Math.floor(i / 3) * -1.1] }); s.add(sombras(b)); });
pieza('suelo de baldosas', "campo({ forma: 'losa', onda: { alto: 0 } })", ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const f = campo({ forma: 'losa', colores: [C.lila, C.nube], ancho: 12, fondo: 8, delante: 4, paso: 0.62, onda: { alto: 0 } }); s.add(f.grupo);
  const b = sombras(cajaBlanda(0.9, 0.9, 0.9, 0.22, mat.gominola(C.chicle))); s.add(b);
  return vista(s, { ang: 0.35, elev: 0.5, dist: 7.5, mira: [0, 0.3, 0] }, [0, 0.4, 0], { mueve: (t) => { f.update(t + 0.25, { golpes: [{ x: 0, z: 0, t0: 0, fuerza: 0.18 }] }); b.position.y = f.alto; } });
});
pieza('gominola · plástico · satinado', 'mat.gominola / plastico / satinado', ({ makeStage }) => {
  const s = makeStage({ tam: 1.5 }); fila(s, [mat.gominola(C.chicle), mat.plastico(C.crema), mat.satinado(C.lila), mat.gominola(C.melocoton), mat.plastico(C.menta), mat.satinado(C.cielo)]);
  return vista(s, { ang: 0, elev: 0.35, dist: 10.5, mira: [0, 0.4, -0.5] }, [0, 0.4, 0]);
});
pieza('cromo · perla · vidrio · metal', 'mat.cromo / perla / vidrio / metal', ({ makeStage }) => {
  const s = makeStage({ tam: 1.5 }); fila(s, [mat.cromo(), mat.perla(), mat.vidrio(), mat.metal(), mat.vidrio(C.chicle, 0.15), mat.tinta()]);
  return vista(s, { ang: 0, elev: 0.35, dist: 10.5, mira: [0, 0.4, -0.5] }, [0, 0.4, 0]);
});
pieza('hielo · líquido en vidrio', 'mat.hielo / liquido dentro de mat.vidrio', ({ makeStage }) => {
  const s = makeStage({ tam: 1.6 });
  const R = 0.62, H = 1.5;
  const vaso = torno([[0, 0], [R * 0.92, 0], [R, 0.1], [R * 1.05, H], [R * 0.94, H - 0.01], [R * 0.88, 0.16], [0, 0.14]], mat.vidrio(0xf6f2ff, 0.06));
  const agua = pastilla(R * 0.86, 0.9, mat.liquido(C.cielo), { borde: 0.04, pos: [0, 0.15, 0] });
  const hi = cajaBlanda(0.5, 0.5, 0.5, 0.12, mat.hielo()); hi.position.set(0.05, 0.78, 0.02); hi.rotation.set(0.2, 0.5, 0.1);
  s.add(sombras(vaso), sombras(agua), sombras(hi), contacto(0.8));
  const h2 = cajaBlanda(0.45, 0.45, 0.45, 0.11, mat.hielo()); h2.position.set(1.0, 0, 0.5); h2.rotation.y = 0.4; s.add(sombras(h2));
  return vista(s, { ang: 0.15, elev: 0.2, dist: 7.5, mira: [0.3, 0.8, 0] }, [0.2, 0.8, 0]);
});
// ---------------------------------------------------------------- formas
pieza('formas blandas', 'esfera capsula cajaBlanda pastilla dona gota', ({ makeStage }) => {
  const s = makeStage({ tam: 1.6 });
  const fs = [esfera(0.38, mat.gominola(C.chicle)), capsula(0.26, 0.5, mat.plastico(C.lila)), cajaBlanda(0.8, 0.7, 0.8, 0.2, mat.satinado(C.melocoton)),
    pastilla(0.45, 0.3, mat.plastico(C.menta)), dona(0.36, 0.15, mat.gominola(C.mantequilla)), gota(0.3, mat.vidrio(C.cielo, 0.2))];
  fs.forEach((f, i) => { f.position.set((i % 3 - 1) * 1.15, 0, Math.floor(i / 3) * -1.3); s.add(sombras(f)); });
  return vista(s, { ang: 0.1, elev: 0.38, dist: 11, mira: [0, 0.4, -0.6] }, [0, 0.4, -0.4]);
});
pieza('churro · torno · placa', 'churro / torno / placaBlanda', ({ makeStage }) => {
  const s = makeStage({ tam: 1.6 });
  s.add(sombras(churro([[-1.4, 0.15, 0.3], [-1, 1.1, 0], [-0.4, 0.3, 0.2], [0, 1, -0.2]], 0.12, mat.gominola(C.fresa))));
  const t = torno([[0, 0], [0.3, 0.02], [0.42, 0.4], [0.22, 0.9], [0.26, 1.2], [0, 1.22]], mat.plastico(C.cielo)); t.position.set(0.6, 0, -0.2); s.add(sombras(t));
  const pl = placaBlanda(silueta([[0, 0.5], [0.45, 0.2], [0.3, -0.4], [-0.3, -0.4], [-0.45, 0.2]]), 0.16, mat.satinado(C.mantequilla)); pl.position.set(-0.3, 0, 0.9); s.add(sombras(pl));
  return vista(s, { ang: 0.15, elev: 0.4, dist: 8, mira: [-0.2, 0.5, 0] }, [-0.2, 0.5, 0]);
});
pieza('gelatina (aplastar)', 'hacerGelatina(m, alto, { abomba })', ({ makeStage }) => {
  const s = makeStage({ tam: 1.6 }); const g = [];
  [-0.45, -0.1, 0.3].forEach((sq, i) => { const b = hacerGelatina(capsula(0.32, 0.5, mat.gominola([C.chicle, C.melocoton, C.lila][i])), 1.14, { abomba: i === 1 ? 0.2 : 0.55 }); b.position.x = (i - 1) * 1.1; gelatina(b, sq, i === 2 ? [0.25, 0] : [0, 0]); s.add(sombras(b)); s.add(contacto(0.5).translateX((i - 1) * 1.1)); });
  return vista(s, { ang: 0, elev: 0.15, dist: 11, mira: [0, 0.6, 0] }, [0, 0.6, 0]);
});
// ---------------------------------------------------------------- lo hinchado
pieza('palabra hinchada', "palabra('dulce')", ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const p = palabra('dulce', { alto: 1 }); s.add(p); s.add(contacto(1.6, 0.3));
  return vista(s, { ang: -0.25, elev: 0.14, dist: 14, mira: [0, 0.6, 0] }, [0, 0.6, 0]);
});
pieza('cifra que cae', "letras('42 %') + caida", ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const L = letras('42 %', { alto: 1.2 }); L.letras.forEach((l) => hacerGelatina(l, 1.2)); s.add(L.grupo);
  return vista(s, { ang: 0.2, elev: 0.15, dist: 15, mira: [0, 0.7, 0] }, [0, 0.7, 0], { mueve: (t) => L.letras.forEach((l, i) => { const k = caida(t, 0.3 + i * 0.1, { alto: 3 }); l.position.y = k.y; gelatina(l, k.s); }) });
}, 0.52);
pieza('iconos hinchados', "icono('corazon' | 'estrella' | ...)", ({ makeStage }) => {
  const s = makeStage({ tam: 1.8 });
  [['corazon', C.chicle], ['estrella', C.mantequilla], ['check', C.menta], ['rayo', C.melocoton], ['nube', C.cielo], ['chincheta', C.fresa], ['play', C.lila], ['mas', C.lavanda]].forEach(([n, col], i) => {
    const ic = icono(n, { alto: 0.75, color: col }); ic.position.set((i % 3 - 1) * 1.05, 0, -Math.floor(i / 3) * 1.6 + (i % 2) * 0.15); ic.rotation.y = 0.15; s.add(ic);
  });
  return vista(s, { ang: 0, elev: 0.42, dist: 11.5, mira: [0, 0.4, -1.4] }, [0, 0.5, -0.5]);
});
// ---------------------------------------------------------------- personas
pieza('persona', 'persona({ ropa, pelo, peinado })', ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const p = persona(); p.pose(POSES.saluda(0.3)); s.add(p.grupo); s.add(contacto(0.6));
  return vista(s, { ang: 0.25, elev: 0.1, dist: 8.5, mira: [0, 1.15, 0] }, [0, 1.2, 0]);
});
pieza('personas distintas', 'PIELES, peinados, POSES', ({ makeStage }) => {
  const s = makeStage({ tam: 2.5 });
  const gente = [
    [{ piel: PIELES[3], ropa: C.chicle, pantalon: C.cielo, peinado: 'rizos', pelo: C.noche }, POSES.celebra(0.2)],
    [{ piel: PIELES[1], ropa: C.mantequilla, pantalon: C.lavanda, peinado: 'coleta', pelo: C.melocoton }, POSES.piensa(0)],
    [{ piel: PIELES[0], ropa: C.cielo, pantalon: C.ciruela, peinado: 'calvo' }, POSES.señala(0, 0)],
  ];
  gente.forEach(([o, po], i) => { const p = persona(o); p.pose(po); p.cara({ sonrisa: i === 1 ? 0.2 : 1, oh: i === 2 }); p.grupo.position.set((i - 1) * 1.25, 0, i === 1 ? -0.6 : 0); p.grupo.rotation.y = (1 - i) * 0.3; s.add(p.grupo); });
  return vista(s, { ang: 0, elev: 0.1, dist: 11, mira: [0, 1.15, 0] }, [0, 1.1, 0]);
});
pieza('andar · sentado · móvil', 'andar(t), POSES.sentado, POSES.movil', ({ makeStage }) => {
  const s = makeStage({ tam: 2.5 });
  const a = persona({ ropa: C.melocoton, peinado: 'mono' }); a.grupo.position.set(-1.3, 0, 0.3); a.grupo.rotation.y = 0.8; s.add(a.grupo);
  const so = sillon(); so.position.set(0.9, 0, -0.5); so.rotation.y = -0.3; s.add(so);
  const b = persona({ ropa: C.menta, piel: PIELES[2] }); b.pose(POSES.movil()); b.agarra(movil({ alto: 0.42 })).position.set(0, -0.1, 0.05); b.grupo.position.set(0.95, 0.04, -0.35); b.grupo.rotation.y = -0.3; b.pose(POSES.sentado()); b.pose({ ...POSES.sentado(), bD: [-0.9, -0.25, 0.25], cD: 1.55, cabeza: [0.3, 0, 0] }); s.add(b.grupo);
  return vista(s, { ang: 0.1, elev: 0.15, dist: 11, mira: [0, 1, 0] }, [0, 1, 0], { mueve: (t) => a.pose(andar(t)) });
}, 0.3);
// ---------------------------------------------------------------- objetos (modelos de cómo se construye)
pieza('móvil con interfaz', 'movil({ pantalla }), ui.mensaje', ({ makeStage }) => {
  const s = makeStage({ tam: 1.4 });
  const pv = pantallaViva(540, 1080, (g, t, w, h) => { ui.fondo(g, w, h); ui.barra(g, w, 'Chat'); ui.mensaje(g, '¿Llegas?', 40, 200, 420); ui.mensaje(g, '¡En 5 min!', 40, 330, 460, { mio: true }); ui.tarjeta(g, 40, 480, 460, 260); ui.grafica(g, [0.4, 0.7, 0.5, 0.9], 80, 510, 380, 200, { resalta: 3 }); ui.boton(g, 'Vale', 120, 850, 300, 100); });
  const m = movil({ pantalla: pv.textura }); m.rotation.y = -0.35; s.add(m);
  return vista(s, { ang: 0.1, elev: 0.12, dist: 4.6, mira: [0, 0.66, 0] }, [0, 0.68, 0.1]);
});
pieza('pantalla con código', 'monitor({ pantalla }), ui.codigo', ({ makeStage }) => {
  const s = makeStage({ tam: 2.2 });
  const pv = pantallaViva(1024, 640, (g, t, w, h) => { ui.fondo(g, w, h, '#3b2442', '#2a1830'); ui.codigo(g, ['$ instala todo', 'listo en 3 s'], 70, 150, { tam: 76, u: 0.85, t: 0, color: '#fbf6f8' }); ui.progreso(g, 70, 470, 880, 0.7, { alto: 44, fondo: '#4e3456' }); ui.hecho(g, 900, 150, 50); });
  const m = monitor({ pantalla: pv.textura }); m.rotation.y = 0.25; s.add(m);
  return vista(s, { ang: -0.1, elev: 0.12, dist: 9, mira: [0, 1.25, 0] }, [0, 1.3, 0]);
});
pieza('cosas de casa', 'taza casa planta bombilla', ({ makeStage }) => {
  const s = makeStage({ tam: 2 });
  const t = taza(); t.position.set(-0.9, 0, 0.8); t.rotation.y = 0.8; s.add(t);
  const c = casa(); c.position.set(0.7, 0, -0.6); c.rotation.y = -0.4; s.add(c);
  const p = planta(); p.position.set(-1, 0, -0.6); s.add(p);
  const b = bombilla({ alto: 0.8 }); b.position.set(0.9, 0, 0.9); s.add(b);
  return vista(s, { ang: 0.1, elev: 0.38, dist: 9, mira: [0, 0.6, 0] }, [0, 0.6, 0.2]);
});
pieza('moneda · caja · árbol', 'moneda caja arbol', ({ makeStage }) => {
  const s = makeStage({ tam: 2 });
  for (let i = 0; i < 6; i++) { const m = moneda({ tumbada: true, r: 0.38 }); m.position.set(-0.9 + Math.sin(i) * 0.03, i * 0.092, 0.6); s.add(m); }
  const m2 = moneda({ r: 0.42 }); m2.position.set(-0.2, 0, 1); m2.rotation.y = 0.4; s.add(m2);
  const cj = caja(); cj.position.set(0.9, 0, 0.3); cj.rotation.y = 0.5; s.add(cj);
  const a = arbol({ alto: 2 }); a.position.set(-0.2, 0, -1.3); s.add(a);
  return vista(s, { ang: 0.1, elev: 0.3, dist: 9, mira: [0, 0.7, 0] }, [0, 0.6, 0.5]);
});
pieza('moneda con cara · cifra viva', "moneda({ cara: '1 €' }), cifraViva().set(n)", ({ makeStage }) => {
  const s = makeStage({ tam: 2 });
  const m = moneda({ r: 0.95, cara: '1 €', grueso: 0.26 }); m.position.set(0, 0, -0.6); m.rotation.y = 0.15; s.add(m);
  const k = cifraViva({ alto: 0.75, formato: (n) => `${n} €` }); k.set(365); k.grupo.position.set(0, 0, 1.2); s.add(k.grupo);
  s.add(contacto(0.9).translateZ(-0.6));
  return vista(s, { ang: 0.05, elev: 0.3, dist: 14, mira: [0, 0.8, 0.3] }, [0, 0.8, 0.4]);
});
pieza('agua que se congela', 'mat.hielo({ helada }) de 0 a 1', ({ makeStage }) => {
  const s = makeStage({ tam: 2 });
  [0, 0.45, 1].forEach((h, i) => { const b = cajaBlanda(0.8, 0.8, 0.8, 0.11, mat.hielo(0xd6eaff, { helada: h })); b.position.set((i - 1) * 1.05, 0, 0); b.rotation.y = 0.5; s.add(sombras(b)); });
  return vista(s, { ang: 0.1, elev: 0.4, dist: 13, mira: [0, 0.45, 0] }, [0, 0.4, 0]);
});
pieza('tecla · teclado', "tecla({ simbolo: 'intro' }).pulsa(s), teclado()", ({ makeStage }) => {
  const s = makeStage({ tam: 2 });
  const kb = teclado({ columnas: 6, filas: 3 }); kb.position.set(0, 0, -0.9); kb.rotation.y = -0.1; s.add(kb);
  const k1 = tecla({ simbolo: 'intro', ancho: 1.3 }); k1.position.set(-0.55, 0, 0.6); s.add(k1);
  const k2 = tecla({ simbolo: 'borrar', ancho: 1.0, color: C.lila }); k2.position.set(0.85, 0, 0.5); k2.rotation.y = -0.2; s.add(k2);
  return vista(s, { ang: 0.1, elev: 0.95, dist: 8.5, mira: [0.1, 0.3, 0] }, [0, 0.3, 0.4], { mueve: (t) => k1.pulsa(muelle(t, 0.2, { fuerza: 0.18 })) });
}, 0.3);
pieza('mesa · estantería', 'mesa(), estanteria().torcer(u)', ({ makeStage }) => {
  const s = makeStage({ tam: 2.2 });
  const m = mesa(); m.position.set(-1.0, 0, 0.5); m.rotation.y = 0.3; s.add(m);
  const tz = taza({ alto: 0.4 }); tz.position.set(-0.9, m.alto, 0.5); s.add(tz);
  const e = estanteria(); e.position.set(0.9, 0, -0.3); s.add(e);
  return vista(s, { ang: 0.1, elev: 0.15, dist: 13, mira: [0, 1.1, 0] }, [0.3, 1, 0], { mueve: (t) => e.torcer(colaLarga(range(t, 0, 0.6))) });
}, 0.7);
pieza('brinco · rodar', 'saltos(t, puntos, tiempos), moneda().gira(rodar())', ({ makeStage }) => {
  const s = makeStage({ tam: 2.2 });
  const P = [[-1.6, 0.22, 0.6], [-0.3, 0.22, -0.2], [1.0, 0.22, 0.4]];
  P.forEach((q) => { const pe = pastilla(0.5, 0.22, mat.gominola(C.lila, 0.7)); pe.position.set(q[0], 0, q[2]); s.add(sombras(pe)); });
  const c = caja({ lado: 0.5 }); s.add(c);
  const mo = moneda({ r: 0.4 }); s.add(mo);
  return vista(s, { ang: 0, elev: 0.35, dist: 9.5, mira: [0, 0.6, 0] }, [0, 0.5, 0], {
    mueve: (t) => { const k = saltos(t, P, [0, 0.45, 0.9], { alto: 0.9 }); c.position.set(...k.pos); aplastar(c, k.s);
      const x = -1.2 + 2.2 * colaLarga(range(t, 0, 1)); mo.position.set(x, 0, 1.3); mo.gira(-rodar(x + 1.2, mo.radio)); },
  });
}, 0.62);
// ---------------------------------------------------------------- explicar
pieza('flecha', 'flecha({ desde, hasta, alto }).set(u)', ({ makeStage }) => {
  const s = makeStage({ tam: 2 });
  const a = caja({ lado: 0.8 }); a.position.set(-1.3, 0, 0); s.add(a); const b = casa({ alto: 1.2 }); b.position.set(1.3, 0, 0); s.add(b);
  const f = flecha({ desde: [-1.0, 0.9, 0], hasta: [1.0, 1.0, 0], alto: 1.1 }); s.add(f);
  return vista(s, { ang: 0, elev: 0.2, dist: 10, mira: [0, 0.9, 0] }, [0, 0.9, 0], { mueve: (t) => f.set(t / 0.7) });
}, 0.5);
pieza('columnas', 'columnas([...]).set(t, t0)', ({ makeStage }) => {
  const s = makeStage({ tam: 2.4 }); const c = columnas([0.35, 0.55, 0.8, 1], { resalta: 3 }); s.add(c);
  return vista(s, { ang: 0.3, elev: 0.18, dist: 10, mira: [0, 1.1, 0] }, [0, 1.1, 0], { mueve: (t) => c.set(t, 0, 0.12), dibuja: (g, cam, t) => etiqueta(g, cam, { ancla: c.puntas()[3], x: 760, y: 420, texto: '+40 %', u: (t - 0.55) / 0.3 }) });
}, 0.95);
pieza('anillo de progreso', 'anillo().set(u)', ({ makeStage }) => {
  const s = makeStage({ tam: 1.6 }); const a = anillo({ R: 0.9 }); a.set(0.72); s.add(a);
  const p = palabra('72', { alto: 0.55 }); p.position.y = a.position.y - 0.28; s.add(p);
  return vista(s, { ang: 0, elev: 0.1, dist: 8, mira: [0, 1.0, 0] }, [0, 1, 0]);
});
pieza('camino de pasos', 'camino([[x, z], ...]).set(t)', ({ makeStage }) => {
  const s = makeStage({ tam: 2.2 }); const k = camino([[-1.6, 1], [-0.5, -0.2], [0.6, 0.6], [1.5, -0.6]]); s.add(k);
  const c = caja({ lado: 0.5 }); s.add(c);
  return vista(s, { ang: 0, elev: 0.6, dist: 9, mira: [0, 0, 0.1] }, [0, 0, 0], {
    mueve: (t) => { k.set(t, 0, 0.1, 2); const p = k.posicion(0.62); c.position.set(p[0], p[1] + 0.12, p[2]); },
    dibuja: (g, cam, t) => k.peanas.forEach((pe, i) => numero(g, cam, { ancla: [pe.position.x, 0.75, pe.position.z], n: i + 1, u: (t - i * 0.1) / 0.3 })),
  });
}, 0.8);
pieza('despiece', 'separar(grupo, u)', ({ makeStage }) => {
  const s = makeStage({ tam: 1.8 }); const g = new THREE.Group();
  [[C.lila, 0.12], [C.noche, 0.06], [C.menta, 0.1], [C.melocoton, 0.08], [C.crema, 0.12]].forEach(([col, h], i) => { const p = cajaBlanda(1.0, h, 1.8, 0.05 + h * 0.3, i === 1 ? mat.tinta() : mat.plastico(col)); p.position.y = i * 0.14; g.add(p); });
  g.rotation.set(0.1, -0.6, 0); s.add(sombras(g)); separar(g, 1, { paso: 0.45 });
  return vista(s, { ang: 0.2, elev: 0.3, dist: 8, mira: [0, 1, 0] }, [0, 1, 0]);
});
pieza('estallido · onda', 'estallido().update(t), onda()', ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const e = estallido({ centro: [0, 0.6, 0] }); s.add(e); const o = onda({ hasta: 2.6 }); s.add(o);
  const b = icono('estrella', { alto: 0.9, color: C.mantequilla }); s.add(b);
  return vista(s, { ang: 0, elev: 0.25, dist: 9, mira: [0, 0.8, 0] }, [0, 0.7, 0], { mueve: (t) => { e.update(t, 0.1); o.update(t, 0.1); aplastar(b, muelle(t, 0.1, { fuerza: 0.3 })); } });
}, 0.42);
pieza('burbujas', 'burbujas({ centro, alto })', ({ makeStage }) => {
  const s = makeStage({ tam: 1.6 }); const v = torno([[0, 0], [0.5, 0], [0.55, 0.9], [0.5, 1.1], [0, 1.0]], mat.vidrio(C.cielo, 0.12)); s.add(v);
  const b = burbujas({ centro: [0, 0.2, 0], radio: 0.32, alto: 2.4, n: 16 }); s.add(b);
  return vista(s, { ang: 0, elev: 0.15, dist: 7, mira: [0, 1.1, 0] }, [0, 1, 0], { mueve: (t) => b.update(t + 2) });
});
// ---------------------------------------------------------------- encima (2D)
pieza('rótulo y etiqueta', 'rotulo() / etiqueta()', ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const t = taza({ alto: 0.9 }); t.rotation.y = 0.6; s.add(t); s.add(contacto(0.8));
  return vista(s, { ang: 0.1, elev: 0.25, dist: 7, mira: [0, 0.55, 0] }, [0, 0.5, 0], { dibuja: (g, cam) => { rotulo(g, { arriba: 'cada mañana', abajo: 'una taza más', y: 360 }); etiqueta(g, cam, { ancla: [0.25, 0.85, 0.2], x: 760, y: 1020, texto: '250 ml', nota: 'de café' }); } });
});
pieza('globo y número', 'globo() / numero()', ({ makeStage }) => {
  const s = makeStage({ tam: 2 }); const p = persona({ ropa: C.lila, peinado: 'coleta', pelo: C.ciruela }); p.pose(POSES.saluda(0.4)); s.add(p.grupo); s.add(contacto(0.6));
  return vista(s, { ang: 0.2, elev: 0.1, dist: 8.5, mira: [0, 1.25, 0] }, [0, 1.2, 0], { dibuja: (g, cam) => { globo(g, cam, { hacia: [0.1, 2.05, 0], x: 640, y: 380, texto: '¡Hola! ¿Qué tal?' }); numero(g, cam, { x: 220, y: 600, n: 1 }); numero(g, cam, { x: 220, y: 720, n: 2, color: '#C6B9F3' }); } });
});

export const SHOTS = P.map((p, i) => ({ start: i, end: i + 1, build: p.build, nombre: p.nombre, texto: p.texto, en: p.en }));
export const DURATION = P.length;
