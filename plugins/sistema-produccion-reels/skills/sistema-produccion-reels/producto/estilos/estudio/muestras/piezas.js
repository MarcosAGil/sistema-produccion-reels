// Las muestras de la hoja de piezas del look «estudio» (muestras.mjs): un plano de un segundo por pieza, con el mismo
// contrato que src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código; en: el momento que se
// fotografía. Si añades una pieza al kit, añade aquí su muestra.
import * as THREE from 'three';
import { range, smooth } from '/motor/src/anim.js';
import { camara, enfoque, macro, orbita, pon } from '/motor/src/camaras.js';
import { mat } from '/motor/src/materiales.js';
import { placa, silueta, torno, loft, tubo, espiral } from '/motor/src/formas.js';
import { movil, pila, portatil, caja, monedas, moneda, taza, mesa, silla } from '/motor/src/objetos.js';
import { maniqui, POSES, andar } from '/motor/src/figuras.js';
import { pantallaViva, ui } from '/motor/src/interfaz.js';
import { columnas, rejilla, anillo } from '/motor/src/datos.js';
import { camino, recorrer, estaciones } from '/motor/src/procesos.js';
import { acento, aro, barra, cifra, columna, cota, etiqueta, ficha, rotulo, sello, titular } from '/motor/src/etiquetas.js';
import { corte, fila, pedestal } from '/motor/src/cortes.js';
import { brillo, flecha, onda, polvo } from '/motor/src/efectos.js';
import { sombras } from '/motor/src/estudio.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
const pieza = (nombre, texto, build, en = 0.5) => P.push({ nombre, texto, build, en });
const fija = (c, o) => { const cc = orbita(o); pon(c, cc); return cc; };
const escena = (makeStage, paleta = 'grafito', o = {}) => { const s = makeStage({ paleta, ...o }); acento(s.userData.paleta.acento); return s; };
const quieto = (scene, c, o, foco, apertura = 0.0008, dibuja = null) => ({ scene, camera: c, update() { const cc = fija(c, o); return { dof: enfoque(cc, foco, apertura), dibuja: dibuja && ((g, cam) => dibuja(g, cam)) }; } });

// ---------------------------------------------------------------- el estudio: cinco paletas, cinco cosas distintas
pieza('estudio grafito', "makeStage({ paleta: 'grafito' })", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.4; scene.add(z.grupo);
  return quieto(scene, camara(30), { ang: 0.3, elev: 0.5, dist: 5.4, mira: [0, 0.1, 0] }, [0, 0, 0]);
});
pieza('estudio noche', "makeStage({ paleta: 'noche' })", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 3 });
  const pv = pantallaViva(1024, 700, (g, t, w, h) => { ui.fondo(g, w, h); ui.barra(g, w, { titulo: 'panel' }); ui.grafica(g, [0.3, 0.45, 0.4, 0.62, 0.7, 0.92], 1, { x: 70, y: 150, w: 880, h: 470, resalta: 5 }); });
  const p = portatil({ pantalla: pv.textura }); p.grupo.rotation.y = -0.35; scene.add(p.grupo);
  return quieto(scene, camara(30), { ang: 0.35, elev: 0.3, dist: 12.5, mira: [0, 0.9, -0.3] }, [0, 0.9, 0]);
});
pieza('estudio brasa', "makeStage({ paleta: 'brasa' })", ({ makeStage }) => {
  const scene = escena(makeStage, 'brasa', { tam: 1.2 });
  const tz = taza(); tz.rotation.y = 0.6; scene.add(tz);
  return quieto(scene, camara(30), { ang: 0.2, elev: 0.28, dist: 4.4, mira: [0.05, 0.42, 0] }, [0, 0.4, 0]);
});
pieza('estudio musgo', "makeStage({ paleta: 'musgo' })", ({ makeStage }) => {
  const scene = escena(makeStage, 'musgo', { tam: 3 });
  const c = columnas([0.35, 0.6, 1], { resalta: 2, acento: 0x9be15d }); c.grupo.rotation.y = -0.3; scene.add(c.grupo);
  return quieto(scene, camara(30), { ang: 0.4, elev: 0.25, dist: 12.5, mira: [0, 1.5, 0] }, [0, 1.5, 0]);
});
pieza('estudio hueso', "makeStage({ paleta: 'hueso' })", ({ makeStage }) => {
  const scene = escena(makeStage, 'hueso', { tam: 18 });
  const p = maniqui({ color: 0xcfc6ba }); p.pon(POSES.pensar); p.grupo.rotation.y = -0.3; scene.add(p.grupo);
  return quieto(scene, camara(30), { ang: 0.3, elev: 0.12, dist: 48, mira: [0, 9.5, 0] }, [0, 9, 0]);
});

// ---------------------------------------------------------------- las formas, los materiales y las texturas
pieza('placa', "placa({ w, l, r }, grosor, mat) · silueta()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 2 });
  const a = placa({ w: 1.2, l: 0.8, r: 0.18 }, 0.12, mat.aluminio()); a.position.set(-0.7, 0, 0.3);
  const b = placa(silueta([[-0.6, 0], [-0.3, 0.35], [0.4, 0.3], [0.65, 0], [0.35, -0.32], [-0.3, -0.3]]), 0.08, mat.carbono([3, 2]), { bisel: 0.01 }); b.position.set(0.6, 0, -0.2);
  const d = placa({ w: 0.8, l: 0.8, r: 0.4 }, 0.3, mat.espuma(0xf3f1ea, [1, 1])); d.position.set(0.2, 0, 0.9);
  for (const m of [a, b, d]) { m.castShadow = true; scene.add(m); }
  return quieto(scene, camara(30), { ang: 0.2, elev: 0.7, dist: 8.5, mira: [0, 0, 0.2] }, [0, 0, 0], 0.0006);
});
pieza('torno', 'torno([[radio, alto], ...], mat)', ({ makeStage }) => {
  const scene = escena(makeStage, 'hueso', { tam: 2 });
  const bot = torno([[0, 0], [0.32, 0], [0.34, 0.05], [0.34, 0.9], [0.18, 1.2], [0.13, 1.35], [0.13, 1.5], [0, 1.5]], mat.vidrio(0xcfe6d8, 0.35));
  const lata = torno([[0, 0], [0.26, 0], [0.3, 0.06], [0.3, 0.9], [0.24, 0.98], [0, 0.98]], mat.pintura(0xd94a3c)); lata.position.set(0.85, 0, 0.2);
  const vaso = torno([[0, 0], [0.3, 0], [0.38, 0.55], [0.35, 0.55], [0.27, 0.04], [0, 0.04]], mat.ceramica()); vaso.position.set(-0.85, 0, 0.2);
  for (const m of [bot, lata, vaso]) { m.castShadow = true; scene.add(m); }
  return quieto(scene, camara(30), { ang: 0.2, elev: 0.25, dist: 9, mira: [0, 0.55, 0] }, [0, 0.5, 0], 0.0006);
});
pieza('loft · tubo · espiral', 'loft(secciones) · tubo(puntos, r) · espiral()', ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 2 });
  const secs = [];
  for (let j = 0; j <= 12; j++) { const y = j * 0.07, r = 0.35 * Math.sin(0.15 + (j / 12) * 2.8); const pts = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push([Math.cos(a) * r * 1.4, Math.sin(a) * r, y]); } secs.push({ puntos: pts }); }
  const piedra = loft(secs, mat.plastico(0x3b6fd6, 0.6)); piedra.position.set(-0.7, 0, 0);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([0.2 + u * 1.2, 0.05 + 0.5 * Math.sin(u * Math.PI), 0.4 * Math.cos(u * 5)]); }
  const cable = tubo(pts, 0.035, mat.goma(0xf08a5d));
  const esp = espiral({ vueltas: 5, r0: 0.05, r1: 0.3, alto: 0.25 }, mat.cobre()); esp.desenrollar(0.3); esp.position.set(0.3, 0, -0.7);
  for (const m of [piedra, cable, esp]) { m.castShadow = true; scene.add(m); }
  return quieto(scene, camara(30), { ang: 0.15, elev: 0.5, dist: 11.5, mira: [0.25, 0.25, 0] }, [0, 0.2, 0], 0.0006);
});
pieza('materiales', 'mat.aluminio, oro, cobre, mate, pintura, madera...', ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 2.4 });
  const ms = [mat.aluminio(), mat.oro(), mat.cobre(), mat.pintura(0xd9483b), mat.mate(0x3b6fd6), mat.mate(0xe9e4dc), mat.goma(), mat.ceramica(), mat.vidrio(), mat.madera(), mat.carton(), mat.luz(0xffb08a, 2)];
  ms.forEach((m, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 48, 24), m); b.position.set(((i % 3) - 1) * 0.6, 0.22, Math.floor(i / 3) * 0.6 - 0.9); b.castShadow = true; scene.add(b); });
  return quieto(scene, camara(30), { ang: 0, elev: 0.75, dist: 6.4, mira: [0, 0, -0.1] }, [0, 0, 0], 0.0005);
});
pieza('texturas', 'carbono, tejido, espuma, veta, carton, circuito', ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 2.4 });
  const ms = [mat.carbono([2, 2]), mat.tejido(0xd4ff3a, [3, 3], 32), mat.espuma(0xf3f1ea, [1, 1]), mat.madera(0xb07a4f), mat.carton(), mat.circuito()];
  ms.forEach((m, i) => { const p = placa({ w: 0.8, l: 0.8, r: 0.06 }, 0.06, m); p.position.set(((i % 2) - 0.5) * 0.95, 0, Math.floor(i / 2) * 0.95 - 0.95); p.castShadow = true; scene.add(p); });
  return quieto(scene, camara(30), { ang: 0, elev: 1.0, dist: 6.0, mira: [0, 0, 0] }, [0, 0, 0], 0.0004);
});

// ---------------------------------------------------------------- personas
pieza('maniquí: posturas', "maniqui() · p.pon(POSES.senalar)", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 20 });
  const ps = ['pie', 'senalar', 'celebrar'].map((n, i) => { const p = maniqui({ color: i === 1 ? 0xf08a5d : 0xe2d6c6 }); p.pon(POSES[n]); p.grupo.position.x = (i - 1) * 5.6; p.grupo.rotation.y = (1 - i) * 0.25; scene.add(p.grupo); return p; });
  return quieto(scene, camara(30), { ang: 0.12, elev: 0.1, dist: 74, mira: [0, 9, 0] }, [0, 9, 0], 0.0004);
});
pieza('maniquí: andar, dudar', "andar(fase) · POSES.dudar · cansado", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 20 });
  const a = maniqui(); a.pon(andar(0.2)); a.grupo.position.x = -5.5; a.grupo.rotation.y = 1.1; scene.add(a.grupo);
  const b = maniqui(); b.pon(POSES.dudar); b.grupo.position.set(0.5, 0, -1); scene.add(b.grupo);
  const c2 = maniqui(); c2.pon(POSES.cansado); c2.grupo.position.set(6, 0, 0); c2.grupo.rotation.y = -0.4; scene.add(c2.grupo);
  return quieto(scene, camara(30), { ang: 0.15, elev: 0.1, dist: 66, mira: [0, 9, 0] }, [0, 9, 0], 0.0004);
});
pieza('maniquí en casa', "POSES.teclear · mesa() · silla() · portatil()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 16 });
  const m = mesa(); m.position.z = 5.2; scene.add(m);
  const s = silla(); scene.add(s);
  const pv = pantallaViva(1024, 700, (g, t, w, h) => { ui.fondo(g, w, h); ui.terminal(g, [{ texto: '$ npm run informe', vel: 0 }, { texto: 'listo en 2 s', vel: 0 }], 0, { tam: 52, y: 160 }); });
  const pt = portatil({ pantalla: pv.textura }); pt.grupo.position.set(0, 7.5, 3.7); pt.grupo.rotation.y = Math.PI; scene.add(pt.grupo);
  const p = maniqui({ color: 0xf08a5d }); p.pon(POSES.teclear); p.grupo.position.z = 0.3; scene.add(p.grupo);
  return quieto(scene, camara(30), { ang: 2.45, elev: 0.32, dist: 40, mira: [0, 8.5, 3] }, [0, 8.5, 3], 0.0004);
});

// ---------------------------------------------------------------- objetos de todos los días y pantallas
pieza('objetos', 'caja() · monedas(n) · taza() · moneda()', ({ makeStage }) => {
  const scene = escena(makeStage, 'brasa', { tam: 5 });
  const cj = caja({ rotulo: 'FRÁGIL' }); cj.abrir(0.8); cj.grupo.rotation.y = 0.35; cj.grupo.position.set(-0.8, 0, -1); scene.add(cj.grupo);
  const mn = monedas(14); mn.grupo.scale.setScalar(3); mn.grupo.position.set(2.1, 0, 0.9); scene.add(mn.grupo);
  const suelta = moneda(); suelta.scale.setScalar(3); suelta.rotation.set(1.2, 0, 0.3); suelta.position.set(1.0, 0.36, 1.9); scene.add(suelta);
  const tz = taza(); tz.scale.setScalar(1.6); tz.position.set(-0.9, 0, 2.1); tz.rotation.y = 2.4; scene.add(tz);
  return quieto(scene, camara(30), { ang: 0.25, elev: 0.42, dist: 21, mira: [0.3, 1.2, 0.4] }, [0, 1, 0.5], 0.0006);
});
pieza('pantalla viva: terminal', "pantallaViva(w, h, dibuja) · ui.terminal()", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 3 });
  const L = [{ texto: '$ git push', t: 0, vel: 20 }, { texto: 'subiendo 12 archivos', t: 0.4, vel: 60 }, { texto: '$ desplegar', t: 0.6, vel: 20 }, { texto: 'listo', t: 0.9, vel: 60, color: '#3ecf8e' }];
  const pv = pantallaViva(1024, 700, (g, t, w, h) => { ui.fondo(g, w, h); ui.barra(g, w, { titulo: 'terminal' }); ui.terminal(g, L, t, { tam: 50, y: 170 }); });
  const p = portatil({ pantalla: pv.textura }); p.grupo.rotation.y = 0.25; scene.add(p.grupo);
  const c = camara(30);
  return { scene, camera: c, update(t) { pv.pon(t + 1); const cc = fija(c, { ang: -0.2, elev: 0.22, dist: 9.5, mira: [0, 1.0, -0.5] }); return { dof: enfoque(cc, [0, 1, -0.6], 0.0008) }; } };
});
pieza('pantalla viva: móvil', "ui.aviso() · ui.boton() · ui.puntero()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.8 });
  const pv = pantallaViva(720, 1500, (g, t, w, h) => {
    ui.fondo(g, w, h); ui.texto(g, 'Tu pedido', 60, 330, { tam: 72 });
    ui.tarjeta(g, 50, 400, w - 100, 200, { titulo: 'llega', texto: 'hoy, 18:30', color: '#F08A5D' });
    ui.boton(g, 60, 1220, w - 120, 120, 'Seguir', { pulsado: 0.4 }); ui.puntero(g, 470, 1290, { dedo: true, pulsa: 0.4 });
    ui.aviso(g, w, { titulo: 'En camino', texto: 'a 3 paradas de ti', u: 1, y: 80 });
  });
  const tel = new THREE.Group();
  tel.add(placa({ w: 0.74, l: 1.52, r: 0.12 }, 0.08, mat.titanio(0x3b4250), { bisel: 0.01 }));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.42), mat.pantalla(pv.textura)); sc.rotation.x = -Math.PI / 2; sc.position.y = 0.081; tel.add(sc);
  tel.rotation.x = 1.25; tel.position.set(0, 0.78, 0); tel.rotation.y = -0.15; scene.add(sombras(tel));
  return quieto(scene, camara(30), { ang: 0.15, elev: 0.12, dist: 4.4, mira: [0, 0.78, 0] }, [0, 0.8, 0], 0.0005);
});

// ---------------------------------------------------------------- por capas: abrir, resaltar, montar, cortar
const NOM = { cristal: 'Cristal', pantalla: 'Pantalla', marco: 'Marco', placa: 'Placa base', bateria: 'Batería', trasera: 'Trasera' };
pieza('despiece + columna', "despiece() · z.abrir(u) · columna(g, cam, lista)", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.3; z.abrir(1); scene.add(z.grupo);
  return quieto(scene, camara(30), { ang: -0.05, elev: 0.5, dist: 5.6, mira: [0.1, 0.5, 0] }, [0, 0.4, 0], 0.0008,
    (g, cam) => columna(g, cam, Object.entries(z.anclas).map(([k, [p, q]]) => ({ ancla: z.punto(p, q), titulo: NOM[k] })), { x: 690, arriba: 380, abajo: 1180, hueco: 110 }));
});
pieza('resaltar', "z.resaltar(['dentro'], k) · z.fantasma()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.5; z.abrir(1); z.resaltar(['dentro'], 0.9); scene.add(z.grupo);
  return quieto(scene, camara(30), { ang: -0.05, elev: 0.55, dist: 5.6, mira: [0.1, 0.45, 0] }, [0, 0.3, 0]);
});
pieza('montar (encaja)', 'z.montar(u, { encaja: true }) · onda()', ({ makeStage }) => {
  const scene = escena(makeStage, 'brasa', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.3; scene.add(z.grupo);
  const o = onda(0xffd2b0, 1.6); scene.add(o);
  const c = camara(30);
  return { scene, camera: c, update(t) {
    z.abrir(1 - t, { encaja: true, escalon: 0.12 }); o.pon([0, 0, 0], range(t, 0.55, 1.0));
    const cc = fija(c, { ang: 0.2, elev: 0.45, dist: 5.4, mira: [0, 0.35, 0] }); return { dof: enfoque(cc, [0, 0.3, 0], 0.0008) };
  } };
}, 0.62);
pieza('corte', "corte(objeto, { quita, colores }) · c.pon(d)", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 1 });
  const z = pila({ alto: 0.9, radio: 0.16 }); z.grupo.rotation.z = Math.PI / 2; z.grupo.position.set(0.45, 0.16, 0); scene.add(z.grupo);
  const cor = corte(z.grupo, { quita: [0, 0, 1] }); cor.pon(0);
  return quieto(scene, camara(30), { ang: 0.3, elev: 0.3, dist: 3.0, mira: [0, 0.1, 0] }, [0, 0.15, 0]);
});
pieza('fila + pedestal', 'fila([a, b, c]) · pedestal(radio, alto)', ({ makeStage }) => {
  const scene = escena(makeStage, 'hueso', { tam: 3 });
  const ps = [0, 1, 2].map(() => pedestal(0.55, 0.22, 0xd9d4cb));
  const m = movil(); m.grupo.scale.setScalar(0.5); m.grupo.rotation.y = 0.6; m.grupo.position.y = 0.22; ps[0].add(m.grupo);
  const tz = taza(); tz.scale.setScalar(0.8); tz.position.y = 0.22; tz.rotation.y = 2.2; ps[1].add(tz);
  const lata = torno([[0, 0], [0.18, 0], [0.2, 0.04], [0.2, 0.55], [0.16, 0.6], [0, 0.6]], mat.pintura(0x3a7bd5)); lata.position.y = 0.22; lata.castShadow = true; ps[2].add(lata);
  fila(ps, { hueco: 0.25 }); ps.forEach((p) => scene.add(p));
  return quieto(scene, camara(30), { ang: 0.05, elev: 0.35, dist: 14, mira: [0, 0.2, 0] }, [0, 0.4, 0], 0.0006);
});

// ---------------------------------------------------------------- cifras y procesos
pieza('columnas + cifra', "columnas(valores, { resalta }) · cifra(g, {...})", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 3 });
  const c = columnas([0.3, 0.5, 0.42, 1], { resalta: 3 }); c.grupo.rotation.y = -0.25; scene.add(c.grupo);
  return quieto(scene, camara(30), { ang: 0.3, elev: 0.22, dist: 16, mira: [0, 1.6, 0] }, [0, 1.5, 0], 0.0006,
    (g, cam) => { cifra(g, { x: 540, y: 520, valor: 3, formato: (v) => '×' + Math.round(v), tam: 170, unidad: 'más' }); etiqueta(g, cam, { ancla: c.cima(3), x: 760, y: 700, titulo: 'Este año', lado: 'der' }); });
});
pieza('rejilla (37 de 100)', "rejilla(10, 10, { cuantos: 37 }) · r.pon(u)", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 3 });
  const r = rejilla(10, 10, { cuantos: 37, acento: 0x5db8f0 }); r.grupo.rotation.y = -0.2; scene.add(r.grupo);
  return quieto(scene, camara(30), { ang: 0.25, elev: 0.12, dist: 13.5, mira: [0, 1.45, 0] }, [0, 1.4, 0], 0.0006,
    (g) => cifra(g, { x: 540, y: 470, valor: 37, formato: (v) => Math.round(v) + '%', tam: 170 }));
});
pieza('anillo', "anillo({ radio }) · a.pon(fraccion)", ({ makeStage }) => {
  const scene = escena(makeStage, 'brasa', { tam: 3 });
  const a = anillo({ radio: 1.4, color: 0xff7a45 }); a.grupo.position.y = 1.7; a.pon(0.72); scene.add(a.grupo);
  return quieto(scene, camara(30), { ang: 0.2, elev: 0.08, dist: 12.5, mira: [0, 1.7, 0] }, [0, 1.7, 0], 0.0006,
    (g, cam) => cifra(g, { x: 540, y: 870, valor: 72, formato: (v) => Math.round(v) + '%', tam: 150 }));
});
pieza('camino + recorrer', "camino(puntos) · recorrer(obj, k.curva, u) · estaciones()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 8 });
  const e = estaciones(3, { hueco: 4.2, radio: 1.3 }); e.grupo.rotation.y = -0.45; scene.add(e.grupo); e.grupo.updateMatrixWorld(true);
  const pts = e.sitios.map((s) => e.grupo.localToWorld(s.clone()).toArray());
  const k = camino([[pts[0][0], 0.32, pts[0][2] + 1.8], [pts[1][0], 0.32, pts[1][2] + 1.8], [pts[2][0], 0.32, pts[2][2] + 1.8]]); k.pon(0.75); scene.add(k.grupo);
  const cj = caja({ w: 1.2, l: 0.9, h: 0.8 }); scene.add(cj.grupo); recorrer(cj.grupo, k.curva, 0.6, { alto: 0 });
  const p = maniqui({ alto: 3.2, color: 0xe2d6c6 }); p.pon(POSES.saludar); p.grupo.position.copy(new THREE.Vector3(...pts[2])); p.grupo.position.y = 0.25; p.grupo.rotation.y = -0.6; scene.add(p.grupo);
  const tz = taza(); tz.scale.setScalar(1.5); tz.position.set(pts[0][0], 0.25, pts[0][2]); scene.add(tz);
  return quieto(scene, camara(30), { ang: 0.3, elev: 0.5, dist: 27, mira: [0.8, 1, 0.8] }, [0, 1, 0.8], 0.0005,
    (g, cam) => ['01', '02', '03'].forEach((n, i) => etiqueta(g, cam, { ancla: [pts[i][0], 0.3, pts[i][2] - 1.2], x: [260, 560, 860][i] - 60, y: [600, 520, 440][i], n, titulo: ['Sale', 'Viaja', 'Llega'][i], fondo: true, ancho: 200 })));
});

// ---------------------------------------------------------------- lo que se escribe encima
pieza('etiqueta + cota', 'etiqueta(g, cam, {...}) · cota(g, cam, { a, b, texto })', ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = 0.2; scene.add(z.grupo);
  return quieto(scene, camara(30), { ang: 0.1, elev: 0.9, dist: 4.6, mira: [0, 0, 0] }, [0, 0, 0], 0.0006, (g, cam) => {
    cota(g, cam, { a: z.punto('cristal', [-0.36, 0.08, 0.76]), b: z.punto('cristal', [-0.36, 0.08, -0.76]), texto: '15 cm', separa: 70 });
    etiqueta(g, cam, { ancla: z.punto('cristal', [0.1, 0.08, -0.4]), x: 640, y: 520, n: '01', titulo: 'Pantalla', nota: 'una nota corta' });
  });
});
pieza('titular + ficha + barra', "titular(g, { texto, clave }) · ficha() · barra()", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 1.2 });
  const tz = taza(); tz.rotation.y = 0.5; scene.add(tz);
  return quieto(scene, camara(30), { ang: 0.2, elev: 0.25, dist: 5.2, mira: [0, 0.2, 0] }, [0, 0.4, 0], 0.0006, (g) => {
    titular(g, { texto: 'Lo que nadie mira', clave: 'nadie', y: 380, tam: 92 });
    ficha(g, { x: 80, y: 1000, ancho: 430, titulo: 'antes', valor: '12 min', nota: 'cada mañana', color: '#8e959f' });
    ficha(g, { x: 560, y: 1000, ancho: 430, titulo: 'ahora', valor: '3 min', nota: 'con el cambio' });
    barra(g, { x: 120, y: 1220 - 40, ancho: 840, valor: 0.25, alto: 18 });
  });
});
pieza('sello + rótulo + aro', "sello(g, { texto }) · rotulo() · aro()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.2; scene.add(z.grupo);
  return quieto(scene, camara(30), { ang: 0.1, elev: 0.8, dist: 4.8, mira: [0, 0, 0] }, [0, 0, 0], 0.0006, (g, cam) => {
    rotulo(g, { x: 540, y: 330, texto: 'Paso 2 · revisión', sub: 'un rótulo de máquina', alinear: 'center' });
    sello(g, { x: 540, y: 1150, texto: 'NO', tam: 110, giro: -0.08 });
    aro(g, cam, { ancla: z.punto('cristal', [0.2, 0.08, -0.55]), u: 0.3, radio: 70 });
  });
});

// ---------------------------------------------------------------- efectos y cámaras
pieza('efectos', 'flecha() · onda() · polvo() · brillo()', ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 3 });
  const cj = caja(); cj.grupo.scale.setScalar(0.4); cj.grupo.rotation.y = 0.5; scene.add(cj.grupo);
  const f1 = flecha(0xf08a5d, 0.04), f2 = flecha(0xe9ecef, 0.04), o = onda(0xbfe0ff, 1.8), p = polvo(60, { tam: 0.05, vel: 1.4 }), b = brillo(0xffb08a);
  scene.add(f1, f2, o, p, b);
  const c = camara(30);
  return { scene, camera: c, update() {
    f1.pon([0.9, 0.3, 0], [0.9, 1.6, 0], 1); f2.pon([-0.9, 1.9, 0], [-0.9, 1.1, 0], 1); o.pon([0, 0, 0], 0.45); p.pon([0, 0.02, 0.5], 0.35); b.pon([0, 1.1, 0.25], 1.4, 0.5);
    const cc = fija(c, { ang: 0.45, elev: 0.25, dist: 7.5, mira: [0, 0.9, 0] }); return { dof: enfoque(cc, [0, 0.5, 0], 0.0008) };
  } };
});
pieza('macro', 'macro(punto, { dist }) · enfoque()', ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.abrir(1); z.resaltar(['dentro'], 1); scene.add(z.grupo);
  const c = camara(24);
  return { scene, camera: c, update() { const m = macro(z.punto('dentro', [0.11, 0.05, -0.47]).toArray(), { ang: 0.7, elev: 0.55, dist: 1.0 }); pon(c, m); return { dof: m.dof }; } };
});

export const SHOTS = P.map((p, i) => ({ start: i, end: i + 1, build: p.build, nombre: p.nombre, texto: p.texto, en: p.en }));
export const DURATION = P.length;
