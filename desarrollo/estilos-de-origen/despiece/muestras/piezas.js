// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código; en: el momento que se fotografía.
import * as THREE from 'three';
import { range, smooth } from '/motor/src/anim.js';
import { camara, enfoque, macro, orbita, pon } from '/motor/src/camaras.js';
import { mat } from '/motor/src/materiales.js';
import { placa, rectRedondo, silueta, torno, loft, tubo, espiral } from '/motor/src/formas.js';
import { movil, pila, zapatilla, ALTO } from '/motor/src/productos.js';
import { acento, aro, barra, cifra, columna, cota, etiqueta, rotulo, sello } from '/motor/src/etiquetas.js';
import { corte, fila, pedestal } from '/motor/src/cortes.js';
import { brillo, flecha, onda, polvo } from '/motor/src/efectos.js';
import * as tx from '/motor/src/texturas.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
const pieza = (nombre, texto, build, en = 0.5) => P.push({ nombre, texto, build, en });
const fija = (c, o) => { const cc = orbita(o); pon(c, cc); return cc; };
const escena = (makeStage, paleta = 'grafito', o = {}) => { const s = makeStage({ paleta, ...o }); acento(s.userData.paleta.acento); return s; };

// ---------------------------------------------------------------- el estudio
for (const pal of ['grafito', 'noche', 'brasa', 'musgo', 'hueso']) {
  pieza(`estudio ${pal}`, `makeStage({ paleta: '${pal}' })`, ({ makeStage }) => {
    const scene = escena(makeStage, pal, { tam: 1.6 });
    const z = movil(); z.grupo.rotation.y = -0.4; scene.add(z.grupo);
    const c = camara(30);
    return { scene, camera: c, update() { const cc = fija(c, { ang: 0.3, elev: 0.5, dist: 5.4, mira: [0, 0.1, 0] }); return { dof: enfoque(cc, [0, 0, 0], 0.0008) }; } };
  });
}

// ---------------------------------------------------------------- las formas
pieza('placa', "placa({ w, l, r }, grosor, mat) · silueta()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 2 });
  const a = placa({ w: 1.2, l: 0.8, r: 0.18 }, 0.12, mat.aluminio()); a.position.set(-0.7, 0, 0.3);
  const b = placa(silueta([[-0.6, 0], [-0.3, 0.35], [0.4, 0.3], [0.65, 0], [0.35, -0.32], [-0.3, -0.3]]), 0.08, mat.carbono([3, 2]), { bisel: 0.01 }); b.position.set(0.6, 0, -0.2);
  const d = placa({ w: 0.8, l: 0.8, r: 0.4 }, 0.3, mat.espuma(0xf3f1ea, [1, 1])); d.position.set(0.2, 0, 0.9);
  for (const m of [a, b, d]) { m.castShadow = true; scene.add(m); }
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: 0.2, elev: 0.7, dist: 8.5, mira: [0, 0, 0.2] }); return { dof: enfoque(cc, [0, 0, 0], 0.0006) }; } };
});
pieza('torno', 'torno([[radio, alto], ...], mat)', ({ makeStage }) => {
  const scene = escena(makeStage, 'hueso', { tam: 2 });
  const bot = torno([[0, 0], [0.32, 0], [0.34, 0.05], [0.34, 0.9], [0.18, 1.2], [0.13, 1.35], [0.13, 1.5], [0, 1.5]], mat.vidrio(0xcfe6d8, 0.35));
  const lata = torno([[0, 0], [0.26, 0], [0.3, 0.06], [0.3, 0.9], [0.24, 0.98], [0, 0.98]], mat.aluminio(0xd94a3c)); lata.position.set(0.85, 0, 0.2);
  const taza = torno([[0, 0], [0.3, 0], [0.38, 0.55], [0.35, 0.55], [0.27, 0.04], [0, 0.04]], mat.ceramica()); taza.position.set(-0.85, 0, 0.2);
  for (const m of [bot, lata, taza]) { m.castShadow = true; scene.add(m); }
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: 0.2, elev: 0.25, dist: 9, mira: [0, 0.55, 0] }); return { dof: enfoque(cc, [0, 0.5, 0], 0.0006) }; } };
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
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: 0.15, elev: 0.5, dist: 11.5, mira: [0.25, 0.25, 0] }); return { dof: enfoque(cc, [0, 0.2, 0], 0.0006) }; } };
});

// ---------------------------------------------------------------- materiales y texturas
pieza('materiales', 'mat.aluminio, oro, cobre, plastico, goma, vidrio...', ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 2.4 });
  const ms = [mat.aluminio(), mat.titanio(), mat.oro(), mat.cobre(), mat.acero(), mat.plastico(0xd9483b, 0.6), mat.goma(), mat.ceramica(), mat.vidrio(), mat.tela(0x3a7bd5), mat.papel(), mat.luz(0xffb08a, 2)];
  ms.forEach((m, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 48, 24), m); b.position.set(((i % 3) - 1) * 0.6, 0.22, Math.floor(i / 3) * 0.6 - 0.9); b.castShadow = true; scene.add(b); });
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: 0, elev: 0.75, dist: 6.4, mira: [0, 0, -0.1] }); return { dof: enfoque(cc, [0, 0, 0], 0.0005) }; } };
});
pieza('texturas', 'carbono, tejido, espuma, suela, circuito', ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 2.4 });
  const ms = [mat.carbono([2, 2]), mat.tejido(0xd4ff3a, [3, 3], 32), mat.espuma(0xf3f1ea, [1, 1]), mat.suela(0x1d1f22, [2, 2]), mat.circuito(), mat.aluminio()];
  ms.forEach((m, i) => { const p = placa({ w: 0.8, l: 0.8, r: 0.06 }, 0.06, m); p.position.set(((i % 2) - 0.5) * 0.95, 0, Math.floor(i / 2) * 0.95 - 0.95); p.castShadow = true; scene.add(p); });
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: 0, elev: 1.0, dist: 6.0, mira: [0, 0, 0] }); return { dof: enfoque(cc, [0, 0, 0], 0.0004) }; } };
});

// ---------------------------------------------------------------- por capas
pieza('despiece + columna', "despiece() · z.abrir(u) · columna(g, cam, lista)", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.3; z.abrir(1); scene.add(z.grupo);
  const c = camara(30);
  const nombres = { cristal: 'Cristal', pantalla: 'Pantalla', marco: 'Marco', placa: 'Placa base', bateria: 'Batería', trasera: 'Trasera' };
  return { scene, camera: c, update() {
    const cc = fija(c, { ang: -0.05, elev: 0.5, dist: 5.6, mira: [0.1, 0.5, 0] });
    return { dof: enfoque(cc, [0, 0.4, 0], 0.0008), dibuja: (g, cam) => columna(g, cam, Object.entries(z.anclas).map(([k, [p, q]]) => ({ ancla: z.punto(p, q), titulo: nombres[k] })), { x: 690, arriba: 380, abajo: 1180, hueco: 110 }) };
  } };
});
pieza('resaltar', "z.resaltar(['bateria'], k) · z.fantasma()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.5; z.abrir(1); z.resaltar(['dentro'], 0.9); scene.add(z.grupo);
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: -0.05, elev: 0.55, dist: 5.6, mira: [0.1, 0.45, 0] }); return { dof: enfoque(cc, [0, 0.3, 0], 0.0008) }; } };
});
pieza('montar (encaja)', 'z.abrir(1 - u, { encaja: true }) · onda()', ({ makeStage }) => {
  const scene = escena(makeStage, 'brasa', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.3; scene.add(z.grupo);
  const o = onda(0xffd2b0, 1.6); scene.add(o);
  const c = camara(30);
  return { scene, camera: c, update(t) {
    z.abrir(1 - t, { encaja: true, escalon: 0.12 }); o.pon([0, 0, 0], range(t, 0.55, 1.0));
    const cc = fija(c, { ang: 0.2, elev: 0.45, dist: 5.4, mira: [0, 0.35, 0] }); return { dof: enfoque(cc, [0, 0.3, 0], 0.0008) };
  } };
}, 0.62);
pieza('zapatilla', 'productos.js: zapatilla() abierta', ({ makeStage }) => {
  const scene = escena(makeStage, { centro: 0x1d2c47, borde: 0x04060b, suelo: 0x0e1420, contra: 0x8fc8ff, acento: '#F08A5D' }, { tam: 2.8 });
  const z = zapatilla(); z.abrir(1, { orden: 'inverso' }); scene.add(z.grupo);
  const c = camara(30);
  return { scene, camera: c, update() {
    const cc = fija(c, { ang: 0.55, elev: 0.33, dist: 9.6, mira: [0.05, 1.08, 0] });
    return { dof: enfoque(cc, [0, 0.9, 0], 0.0008), dibuja: (g, cam) => columna(g, cam, [['empeine', 'Empeine'], ['espuma2', 'Espuma'], ['placa', 'Placa de carbono'], ['espuma1', 'Espuma'], ['goma', 'Suela']].map(([k, n]) => ({ ancla: z.punto(...z.anclas[k]), titulo: n, ancho: 400 })), { x: 640, arriba: 420, abajo: 1180, hueco: 120 }) };
  } };
});

// ---------------------------------------------------------------- cortes y comparaciones
pieza('corte', "corte(objeto, { quita, colores }) · c.pon(d)", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 1 });
  const z = pila({ alto: 0.9, radio: 0.16 }); z.grupo.rotation.z = Math.PI / 2; z.grupo.position.set(0.45, 0.16, 0); scene.add(z.grupo);
  const cor = corte(z.grupo, { quita: [0, 0, 1] }); cor.pon(0);
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: 0.3, elev: 0.3, dist: 3.0, mira: [0, 0.1, 0] }); return { dof: enfoque(cc, [0, 0.15, 0], 0.0008) }; } };
});
pieza('corte de la zapatilla', 'corte(z.grupo, { colores: { empeine: null } })', ({ makeStage }) => {
  const scene = escena(makeStage, { centro: 0x1d2c47, borde: 0x04060b, suelo: 0x0e1420, contra: 0x8fc8ff, acento: '#F08A5D' }, { tam: 2.8 });
  const z = zapatilla(); scene.add(z.grupo);
  const cor = corte(z.grupo, { quita: [0, 0, 1], colores: { empeine: null } }); cor.pon(0);
  const c = camara(30);
  return { scene, camera: c, update() {
    const cc = fija(c, { ang: 0.0, elev: 0.06, dist: 7.5, mira: [-0.6, 0.35, 0] });
    return { dof: enfoque(cc, [-1, 0.3, 0], 0.0006), dibuja: (g, cam) => cota(g, cam, { a: [-1.25, 0, 0], b: [-1.25, ALTO.esp2(-1.25), 0], texto: '40 mm', separa: 70 }) };
  } };
});
pieza('fila + pedestal', 'fila([a, b, c]) · pedestal(radio, alto)', ({ makeStage }) => {
  const scene = escena(makeStage, 'hueso', { tam: 3 });
  const ps = [0, 1, 2].map(() => pedestal(0.55, 0.22, 0xd9d4cb));
  const m = movil(); m.grupo.scale.setScalar(0.5); m.grupo.rotation.y = 0.6; m.grupo.position.y = 0.22; ps[0].add(m.grupo);
  const b = pila({ alto: 0.5, radio: 0.09 }); b.grupo.position.y = 0.22; ps[1].add(b.grupo);
  const lata = torno([[0, 0], [0.18, 0], [0.2, 0.04], [0.2, 0.55], [0.16, 0.6], [0, 0.6]], mat.aluminio(0x3a7bd5)); lata.position.y = 0.22; lata.castShadow = true; ps[2].add(lata);
  fila(ps, { hueco: 0.25 }); ps.forEach((p) => scene.add(p));
  const c = camara(30);
  return { scene, camera: c, update() { const cc = fija(c, { ang: 0.05, elev: 0.35, dist: 14, mira: [0, 0.2, 0] }); return { dof: enfoque(cc, [0, 0.4, 0], 0.0006) }; } };
});

// ---------------------------------------------------------------- lo que se escribe encima
pieza('etiqueta + cota', 'etiqueta(g, cam, {...}) · cota(g, cam, { a, b, texto })', ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = 0.2; scene.add(z.grupo);
  const c = camara(30);
  return { scene, camera: c, update() {
    const cc = fija(c, { ang: 0.1, elev: 0.9, dist: 4.6, mira: [0, 0, 0] });
    return { dof: enfoque(cc, [0, 0, 0], 0.0006), dibuja: (g, cam) => {
      cota(g, cam, { a: z.punto('cristal', [-0.36, 0.08, 0.76]), b: z.punto('cristal', [-0.36, 0.08, -0.76]), texto: '15 cm', separa: 70 });
      etiqueta(g, cam, { ancla: z.punto('cristal', [0.1, 0.08, -0.4]), x: 640, y: 520, n: '01', titulo: 'Pantalla', nota: 'una nota corta' });
    } };
  } };
});
pieza('cifra + barra', "cifra(g, { valor, formato }) · barra(g, { valor })", ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 1.6 });
  const c = camara(30);
  return { scene, camera: c, update() {
    fija(c, { ang: 0, elev: 0.2, dist: 6, mira: [0, 0.5, 0] });
    return { dibuja: (g) => {
      cifra(g, { x: 540, y: 640, valor: 4, formato: (v) => '−' + Math.round(v) + '%', tam: 220, unidad: 'energía' });
      barra(g, { x: 150, y: 860, ancho: 780, valor: 0.5, texto: 'Otra', color: '#8e959f' });
      barra(g, { x: 150, y: 990, ancho: 780, valor: 0.93, texto: 'Esta', nota: 'lo que devuelve' });
    } };
  } };
});
pieza('sello + rótulo + aro', "sello(g, { texto }) · rotulo() · aro()", ({ makeStage }) => {
  const scene = escena(makeStage, 'grafito', { tam: 1.6 });
  const z = movil(); z.grupo.rotation.y = -0.2; scene.add(z.grupo);
  const c = camara(30);
  return { scene, camera: c, update() {
    const cc = fija(c, { ang: 0.1, elev: 0.8, dist: 4.8, mira: [0, 0, 0] });
    return { dof: enfoque(cc, [0, 0, 0], 0.0006), dibuja: (g, cam) => {
      rotulo(g, { x: 540, y: 330, texto: 'Viena · 2019', sub: 'un rótulo de máquina', alinear: 'center' });
      sello(g, { x: 540, y: 1150, texto: 'PROHIBIDA', tam: 96, giro: -0.08 });
      aro(g, cam, { ancla: z.punto('cristal', [0.2, 0.08, -0.55]), u: 0.3, radio: 70 });
    } };
  } };
});

// ---------------------------------------------------------------- efectos y cámaras
pieza('efectos', 'flecha() · onda() · polvo() · brillo()', ({ makeStage }) => {
  const scene = escena(makeStage, 'noche', { tam: 2 });
  const z = zapatilla(); z.grupo.scale.setScalar(0.6); scene.add(z.grupo);
  const f1 = flecha(0xf08a5d, 0.04), f2 = flecha(0xe9ecef, 0.04), o = onda(0xbfe0ff, 1.8), p = polvo(60, { tam: 0.05, vel: 1.4 }), b = brillo(0xffb08a);
  scene.add(f1, f2, o, p, b);
  const c = camara(30);
  return { scene, camera: c, update() {
    f1.pon([0.3, 0.6, 0], [0.3, 1.6, 0], 1); f2.pon([-0.4, 1.7, 0], [-0.4, 0.75, 0], 1); o.pon([0, 0, 0], 0.45); p.pon([0, 0.02, 0.3], 0.35); b.pon([0, 0.25, 0.25], 1.4, 0.6);
    const cc = fija(c, { ang: 0.45, elev: 0.25, dist: 6.2, mira: [0, 0.75, 0] }); return { dof: enfoque(cc, [0, 0.5, 0], 0.0008) };
  } };
});
pieza('macro', 'macro(punto, { dist }) · enfoque()', ({ makeStage }) => {
  const scene = escena(makeStage, { centro: 0x1d2c47, borde: 0x04060b, suelo: 0x0e1420, contra: 0x8fc8ff, acento: '#F08A5D' }, { tam: 2.8 });
  const z = zapatilla(); scene.add(z.grupo);
  const c = camara(24);
  return { scene, camera: c, update() { const m = macro([0.1, 0.62, 0.05], { ang: 0.9, elev: 0.45, dist: 1.6 }); pon(c, m); return { dof: m.dof }; } };
});

export const SHOTS = P.map((p, i) => ({ start: i, end: i + 1, build: p.build, nombre: p.nombre, texto: p.texto, en: p.en }));
export const DURATION = P.length;
