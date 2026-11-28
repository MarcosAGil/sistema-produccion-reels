// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código.
import * as THREE from 'three';
import { PALETA, brillo, mate, frio } from '/motor/src/materiales.js';
import { caja, tronco, cilindro, cono, bola, prisma, pon, grupo, sombra, cajaCaras, deforma } from '/motor/src/figuras.js';
import { textura, TEXTURAS, viva, px, col } from '/motor/src/texturas.js';
import { persona, animal, depie, andar, correr, saludar, senalar, sentado, celebrar, pensar, teclear, cargar, encogerse, triste, martillar, atornillar, remover, ensenar, GESTOS } from '/motor/src/personas.js';
import { mesa, silla, cajaCarton, movil, portatil, monitor, moneda, billete, casa, arbol, farola, coche, planta, lampara, taza, libro, bombilla, puerta, teclado, tecla, herramienta, recipiente } from '/motor/src/objetos.js';
import { suelo, habitacion, calle, campo, peana, horizonte } from '/motor/src/escenarios.js';
import { particulas, flecha3d, camino, columnas, onda, destello, letrero, humo } from '/motor/src/efectos.js';
import { letras, TINTA, ICONOS, ZONA, consola } from '/motor/src/texto.js';
import { cam, place, deriva, orbita, encuadra } from '/motor/src/camara.js';
import { aparece, tramo, pasa } from '/motor/src/anim.js';
import { luzPunto } from '/motor/src/luz.js';

export const CAPTIONS = [];
export const FADES = [[25.0, 25.5, 25.5, 26.0, '#000000']];
const P = [];
const pieza = (nombre, texto, build) => P.push({ nombre, texto, build });
const vista = (c, pos, mira, r = {}) => { place(c, pos, mira); return r; };

// un diorama pequeño para enseñar cada luz
function diorama(mundo, luz, o = {}) {
  const scene = mundo({ luz, niebla: [8, 26] });
  scene.add(suelo(o.suelo ?? 'hierba', 40));
  pon(casa({ luz: luz === 'noche' || luz === 'neon' }), scene, [-0.6, 0, -2.6], [0, 0.3, 0]);
  pon(arbol({ tipo: 'pino', alto: 3 }), scene, [2.0, 0, -1.8]); pon(arbol({ tipo: 'redondo', alto: 2.4 }), scene, [-2.7, 0, -0.6]);
  const p = pon(persona({ ropa: PALETA.amarillo, pantalon: 0x2f3a5a }), scene, [0.7, 0, 0.6], [0, -0.3, 0]);
  if (luz === 'noche' || luz === 'neon') pon(farola({ encendida: true }), scene, [1.6, 0, -0.2], [0, Math.PI, 0]);
  return { scene, p };
}
for (const [luz, nota] of [['tarde', 'la de la fuente: cálida'], ['dia', 'exteriores, lo normal'], ['noche', 'luces encendidas'], ['neon', 'pantallas, software']]) {
  pieza(`luz ${luz}`, `mundo({ luz: '${luz}' }): ${nota}`, ({ mundo }) => {
    const { scene, p } = diorama(mundo, luz), c = cam(52);
    return { scene, camera: c, update(t) { p.pose(depie(t)).cara('sonrie'); return vista(c, [1.6, 1.7, 4.6], [0, 1.0, -0.8]); } };
  });
}
pieza('formas base', 'caja tronco cilindro cono bola prisma', ({ mundo }) => {
  const scene = mundo({ luz: 'estudio' }); scene.add(suelo('damero', 40, { paso: 1.2 }));
  const cs = [PALETA.rojo, PALETA.amarillo, PALETA.azul, PALETA.verde, PALETA.naranja, PALETA.morado];
  const fs = [caja(0.5, 0.5, 0.5, cs[0]), tronco(0.3, 0.55, 0.6, cs[1]), cilindro(0.26, 0.6, cs[2]), cono(0.3, 0.7, cs[3]), bola(0.3, cs[4]), prisma(0.6, 0.45, 0.5, cs[5])];
  fs.forEach((f, i) => { pon(f, scene, [((i % 3) - 1) * 0.85, 0, Math.floor(i / 3) * 0.9 - 0.45]); scene.add(pon(sombra(0.35), null, [((i % 3) - 1) * 0.85, 0, Math.floor(i / 3) * 0.9 - 0.45])); });
  const c = cam(45);
  return { scene, camera: c, update(t) { fs.forEach((f, i) => (f.rotation.y = t * 0.6 + i)); return vista(c, [0, 2.3, 3.2], [0, 0.2, 0]); } };
});
pieza('texturas', `textura(): ${TEXTURAS.length} de 16 a 32 px`, ({ mundo }) => {
  const scene = mundo({ luz: 'estudio' });
  TEXTURAS.forEach((n, i) => pon(caja(0.42, 0.42, 0.42, mate(0xffffff, { map: textura(n) }), { ao: 0.15 }), scene, [((i % 4) - 1.5) * 0.5, -Math.floor(i / 4) * 0.5 + 1.0, 0], [0.25, -0.5, 0]));
  const c = cam(45);
  return { scene, camera: c, update() { return vista(c, [0, 0.4, 3.3], [0, 0.2, 0], { afin: 0.2 }); } };
});
pieza('personas', "persona({ piel, pelo, peinado, ropa, falda, gafas })", ({ mundo }) => {
  const scene = mundo({ luz: 'dia' }); scene.add(suelo('hormigon', 40));
  const ps = [
    persona({ ropa: PALETA.rojo, peinado: 'corto' }),
    persona({ ropa: PALETA.turquesa, peinado: 'largo', pelo: PALETA.pelo[2], piel: PALETA.piel[0], falda: true, pantalon: 0x3b3b6e }),
    persona({ ropa: 0xf0eadb, manga: 'larga', peinado: 'calvo', piel: PALETA.piel[3], gafas: true, pantalon: 0x2b2b2b }),
    persona({ ropa: PALETA.amarillo, peinado: 'gorra', gorra: PALETA.azul, piel: PALETA.piel[4] }),
    persona({ ropa: PALETA.morado, peinado: 'coleta', pelo: PALETA.pelo[3], piel: PALETA.piel[1], alto: 0.92 }),
  ];
  ps.forEach((p, i) => pon(p, scene, [(i - 2) * 0.62, 0, -Math.abs(i - 2) * 0.25], [0, -(i - 2) * 0.18, 0]));
  const c = cam(50);
  return { scene, camera: c, update(t) { ps.forEach((p, i) => p.pose(depie(t + i)).cara(['sonrie', 'neutra', 'habla', 'guino', 'sonrie'][i])); return vista(c, [0, 1.25, 3.9], [0, 0.95, 0]); } };
});
pieza('caras', `.cara(): ${GESTOS.join(' ')}`, ({ mundo }) => {
  const scene = mundo({ luz: 'estudio' });
  const ps = GESTOS.map((g, i) => { const p = persona({ ropa: [PALETA.rojo, PALETA.azul, PALETA.amarillo, PALETA.verde][i % 4], piel: PALETA.piel[i % 5], pelo: PALETA.pelo[i % 6], peinado: ['corto', 'largo', 'calvo', 'mono'][i % 4] }); pon(p, scene, [((i % 2) - 0.5) * 0.42, -Math.floor(i / 2) * 0.42, 0]); p.cara(g); return p; });
  const c = cam(40);
  return { scene, camera: c, update() { ps.forEach((p) => p.pose({})); return vista(c, [0, 1.07, 2.25], [0, 1.07, 0]); } };
});
pieza('posturas', 'andar saludar senalar sentado celebrar pensar', ({ mundo }) => {
  const scene = mundo({ luz: 'dia' }); scene.add(suelo('baldosa', 40));
  const cs = [PALETA.rojo, PALETA.azul, PALETA.verde, PALETA.naranja, PALETA.morado, PALETA.turquesa];
  const ps = cs.map((r, i) => pon(persona({ ropa: r, piel: PALETA.piel[i % 5], peinado: ['corto', 'largo', 'gorra', 'calvo', 'coleta', 'mono'][i] }), scene, [((i % 3) - 1) * 0.9, 0, -Math.floor(i / 3) * 1.6]));
  const s = pon(silla({ color: PALETA.amarillo }), scene, [0.9, 0, -1.6 - 0.05]);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    const poses = [andar(t), saludar(t), senalar(0.2), sentado(t), celebrar(t), pensar(t)];
    ps.forEach((p, i) => p.pose(poses[(i + 3) % 6]).cara(['sonrie', 'habla', 'neutra', 'sonrie', 'sonrie', 'neutra'][i]));
    return vista(c, [0.2, 1.9, 4.2], [0, 0.8, -0.9]);
  } };
});
pieza('más posturas', 'teclear cargar encogerse triste correr', ({ mundo }) => {
  const scene = mundo({ luz: 'tarde' }); scene.add(suelo('hormigon', 40));
  const m = pon(mesa(), scene, [-0.9, 0, -0.35]); pon(portatil({ abre: 1.75, pantalla: 0x5ab4ff }), scene, [-0.9, m.alto, -0.4]);
  const a = pon(persona({ ropa: PALETA.azul }), scene, [-0.9, 0, 0.25], [0, Math.PI, 0]);
  const b = pon(persona({ ropa: PALETA.naranja, peinado: 'gorra', gorra: PALETA.rojo }), scene, [0.35, 0, 0.1]);
  const bx = pon(cajaCarton(), b.manoD, [0.16, -0.12, 0.08]);
  const cc = pon(persona({ ropa: PALETA.verde, peinado: 'largo', pelo: PALETA.pelo[1] }), scene, [1.2, 0, -0.6]);
  const d = pon(persona({ ropa: 0x6a6a7a, peinado: 'calvo' }), scene, [-0.2, 0, -1.6]);
  const e = pon(persona({ ropa: PALETA.rojo, peinado: 'coleta', pelo: PALETA.pelo[3] }), scene, [1.0, 0, -2.4], [0, -1.2, 0]);
  const c = cam(52);
  return { scene, camera: c, update(t) {
    a.pose(teclear(t)); b.pose(cargar(t)).cara('habla'); cc.pose(encogerse(t)).cara('triste'); d.pose(triste(t)).cara('triste'); e.pose(correr(t)).cara('sonrie');
    bx.rotation.set(0.9, 0, 0);
    return vista(c, [0.9, 1.9, 3.6], [0, 0.7, -0.6]);
  } };
});
pieza('animales', "animal({ tipo: 'perro' | 'gato' | 'vaca' })", ({ mundo }) => {
  const scene = mundo({ luz: 'tarde' }); scene.add(suelo('hierba', 40));
  const an = [animal({ tipo: 'perro' }), animal({ tipo: 'gato' }), animal({ tipo: 'vaca' })];
  pon(an[0], scene, [-0.8, 0, 0.6], [0, 0.6, 0]); pon(an[1], scene, [0.5, 0, 0.9], [0, -0.5, 0]); pon(an[2], scene, [0.3, 0, -1.6], [0, -1.1, 0]);
  const c = cam(50);
  return { scene, camera: c, update(t) { an[0].pose('sentado', t); an[1].andar(t); an[2].pose('pie', t); return vista(c, [0.3, 1.3, 3.6], [0, 0.5, -0.2]); } };
});
pieza('casa por dentro', "habitacion() mesa silla lampara planta taza libro", ({ mundo }) => {
  const scene = mundo({ luz: 'interior' });
  scene.add(habitacion({ ancho: 6, fondo: 5 }));
  const m = pon(mesa(), scene, [0, 0, -0.8]); pon(silla(), scene, [-0.3, 0, -0.2], [0, Math.PI, 0]);
  pon(lampara({ encendida: true }), scene, [0.4, m.alto, -1.0]); pon(taza({ color: PALETA.rojo }), scene, [-0.2, m.alto, -0.7]);
  pon(libro({ color: PALETA.azul }), scene, [0.05, m.alto, -0.65], [0, 0.4, 0]);
  pon(planta(), scene, [-2.2, 0, -2.0]); pon(puerta({ abre: 0.3 }), scene, [2.95, 0, -0.8], [0, -Math.PI / 2, 0]);
  const p = pon(persona({ ropa: PALETA.verde, peinado: 'mono', pelo: PALETA.pelo[2] }), scene, [1.2, 0, -0.3], [0, -0.6, 0]);
  const c = cam(56);
  return { scene, camera: c, update(t) { p.pose(saludar(t)).cara('sonrie'); return vista(c, [0.6, 1.7, 3.0], [0, 1.0, -1.0]); } };
});
// una pantalla viva: ventana con barra, líneas de texto y una gráfica (sirve de modelo para cualquier interfaz)
function ui(tipo) {
  return viva(48, 64, (g, w, h, t) => {
    px(g, 0, 0, col(tipo === 'chat' ? 0xf1ece0 : 0x1b2a6b), w, h);
    px(g, 0, 0, col(0x2b2b2b), w, 6); px(g, 2, 2, col(0xd7473a), 2, 2); px(g, 6, 2, col(0xfff21a), 2, 2); px(g, 10, 2, col(0x7cae4a), 2, 2);
    if (tipo === 'chat') {
      for (let i = 0; i < 4; i++) { const yo = i % 2, y = 9 + i * 13; if (t * 3 < i) break; px(g, yo ? 14 : 3, y, col(yo ? 0x7cae4a : 0xffffff), 30, 9); letras(g, ['HOLA', 'SI!', 'VALE', 'OK'][i], (yo ? 14 : 3) + 2, y + 1, 1, col(0x1c1410)); }
    } else if (tipo === 'grafica') {
      for (let i = 0; i < 5; i++) { const hh = Math.round([12, 20, 16, 30, 40][i] * Math.min(1, t)); px(g, 4 + i * 8, 58 - hh, col([0xd7473a, 0xfff21a, 0x3b6fb6, 0x7cae4a, 0xee8f5c][i]), 6, hh); }
      px(g, 2, 58, col(0xffffff), 44, 1);
    } else {
      const n = Math.floor(t * 18);
      for (let i = 0; i < 8; i++) { const lw = [30, 22, 36, 14, 28, 40, 18, 26][i]; px(g, 3, 9 + i * 6, col(i % 3 === 0 ? 0x7cf05a : 0xd8e0ff), Math.min(lw, Math.max(0, n - i * 4) * 3), 3); }
    }
  });
}
pieza('pantallas', 'movil portatil monitor + viva(): interfaz', ({ mundo }) => {
  const scene = mundo({ luz: 'neon' }); scene.add(suelo('damero', 40, { paso: 1.2, color: 0x8a7aa8 }));
  const pa = [ui('chat'), ui('grafica'), ui('codigo')];
  const m = pon(mesa({ ancho: 1.6, color: 0x9a9aa8 }), scene, [0, 0, 0]);
  const mo = pon(monitor({ pantalla: pa[2].tex, ancho: 0.62 }), scene, [-0.32, m.alto, -0.12], [0, 0.2, 0]);
  const pt = pon(portatil({ pantalla: pa[1].tex, abre: 1.8 }), scene, [0.42, m.alto, 0.0], [0, -0.35, 0]);
  const mv = pon(movil({ pantalla: pa[0].tex }), scene, [0.05, m.alto + 0.01, 0.2], [-0.2, 0, 0]); mv.scale.setScalar(2.2);
  scene.add(pon(luzPunto(0x6ae4ff, 3, 4), null, [0, 1.5, 1]));
  const c = cam(44);
  return { scene, camera: c, update(t) { pa.forEach((x) => x.pinta(t % 1.5 + 0.6)); return vista(c, [0.15, 1.35, 1.75], [0, m.alto + 0.18, 0]); } };
});
pieza('dinero', "moneda({ marca: '€' }) billete columnas", ({ mundo }) => {
  const scene = mundo({ luz: 'estudio' }); const b = peana(); scene.add(b);
  for (let i = 0; i < 9; i++) pon(moneda(), scene, [-0.22, b.alto + i * 0.026, 0.1], [0, i, 0], 8);
  for (let i = 0; i < 5; i++) pon(moneda(), scene, [-0.02, b.alto + i * 0.026, 0.3], [0, i, 0], 8);
  for (let i = 0; i < 4; i++) pon(billete({ valor: [5, 10, 20, 50][i], color: [0x9a8a7a, 0xd7473a, 0x3b6fb6, 0xee8f5c][i] }), scene, [0.22, b.alto + i * 0.008, 0.05], [0, 0.3 * i, 0], 3);
  const c = cam(40);
  return { scene, camera: c, update(t) { return vista(c, [0.2, 1.15, 1.55], [0, b.alto + 0.08, 0.1]); } };
});
pieza('calle', "calle({ luz }) coche furgoneta farola", ({ mundo }) => {
  const scene = mundo({ luz: 'noche', niebla: [6, 30] }); scene.add(calle({ luz: true }));
  const co = pon(coche({ color: PALETA.rojo }), scene, [-1.4, 0, 0]); pon(coche({ tipo: 'furgoneta', color: PALETA.hueso }), scene, [1.4, 0, -6], [0, Math.PI, 0]);
  const c = cam(55);
  return { scene, camera: c, update(t) { co.position.z = -2 + t * 3; co.ruedas.forEach((r) => (r.rotation.x = t * 9)); return vista(c, [3.2, 1.6, 6], [0, 0.8, -2]); } };
});
pieza('campo con nieve', "campo({ nieve }) + luz 'niebla' + particulas", ({ mundo }) => {
  const scene = mundo({ luz: 'niebla' }); scene.add(campo({ nieve: true }));
  const pa = pon(particulas({ tipo: 'nieve', n: 140, caja: [-4, 4, 0, 4, -4, 2] }), scene);
  const an = pon(animal({ tipo: 'perro' }), scene, [0, 0, 0.5], [0, 0.4, 0]);
  const c = cam(52);
  return { scene, camera: c, update(t) { an.pose('sentado', t); pa.update(t, c); return vista(c, [0.8, 1.2, 3.2], [0, 0.6, -0.5]); } };
});
pieza('objetos', 'cajaCarton puerta bombilla arbol casa', ({ mundo }) => {
  const scene = mundo({ luz: 'dia' }); scene.add(suelo('tierra', 40));
  pon(casa({ color: 0xbfd8e0, tejado: PALETA.morado }), scene, [-1.6, 0, -4.5], [0, 0.4, 0]);
  const cx = pon(cajaCarton({ texto: 'FRÁGIL', ancho: 0.5, alto: 0.36 }), scene, [-0.5, 0, 0.4], [0, 0.3, 0]);
  pon(cajaCarton({ ancho: 0.35, alto: 0.25 }), scene, [-0.85, 0, 0.9]);
  pon(puerta({ abre: 0.5, color: PALETA.rojo }), scene, [1.1, 0, -1.2], [0, -0.3, 0]);
  pon(bombilla({ encendida: true }), scene, [0.3, 0, 0.9], [0, 0, 0], 3);
  pon(arbol({ tipo: 'redondo', alto: 2.6 }), scene, [2.2, 0, -3]); pon(arbol({ alto: 3.2 }), scene, [-3.2, 0, -2]);
  const c = cam(52);
  return { scene, camera: c, update(t) { cx.abre(0.5 + 0.5 * Math.sin(t * 2)); return vista(c, [0.4, 1.6, 3.4], [0, 0.6, -0.4]); } };
});
pieza('HUD: diálogo', "hud.dialogo(texto, x, y, ancho, k, { nombre })", ({ mundo }) => {
  const { scene, p } = diorama(mundo, 'dia'), c = cam(52);
  return { scene, camera: c, update(t, _, hud) {
    p.pose(saludar(t)).cara('habla');
    hud.dialogo('¿Sabes cuánto tarda en llegar? Menos de lo que crees.', 24, 140, 312, Math.min(1, 0.4 + t), { nombre: 'ANA', t });
    return vista(c, [1.6, 1.7, 4.6], [0, 1.0, -0.8]);
  } };
});
pieza('HUD: cifra', "hud.cifra(valor, x, y, { tam, sufijo, ventana })", ({ mundo }) => {
  const scene = mundo({ luz: 'estudio' }); const b = peana(); scene.add(b);
  for (let i = 0; i < 12; i++) pon(moneda(), scene, [0, b.alto + i * 0.0032, 0], [0, i, 0], 6);
  const c = cam(45);
  return { scene, camera: c, update(t, _, hud) {
    hud.cifra(Math.round(240 * Math.min(1, t * 1.6)), 180, 120, { tam: 9, sufijo: ' €', ventana: 'negro' });
    hud.texto('al mes', 180, 200, { tam: 3, alinear: 'centro', color: TINTA.crema });
    return vista(c, [0, 1.0, 1.6], [0, b.alto + 0.12, 0]);
  } };
});
pieza('HUD: etiquetas y flechas', "hud.etiqueta(texto, punto) hud.flecha()", ({ mundo }) => {
  const scene = mundo({ luz: 'tarde' }); scene.add(suelo('parquet', 30, { paso: 1.2 }));
  const mv = pon(movil({ pantalla: 0x5ab4ff }), scene, [-0.3, 0, 0], [-0.1, 0.4, 0], 4);
  const cx = pon(cajaCarton(), scene, [0.6, 0, -0.2], [0, -0.4, 0]);
  const c = cam(50);
  return { scene, camera: c, update(t, _, hud) {
    vista(c, [0.2, 1.2, 2.3], [0.1, 0.35, 0]);
    hud.etiqueta('PANTALLA', [-0.3, 0.45, 0.05], { dx: -30, dy: -70, k: 1, t });
    hud.etiqueta('CAJA', [0.6, 0.3, -0.2], { dx: 30, dy: -60, k: 1, t, estilo: 'azul' });
    hud.flecha(110, 400, 230, 400, { k: tramo(t, 0, 0.6) });
    return {};
  } };
});
pieza('HUD: iconos y barra', `hud.icono() ${Object.keys(ICONOS).length} iconos, hud.barra()`, ({ mundo }) => {
  const scene = mundo({ luz: 'neon' }); scene.add(suelo('damero', 40, { paso: 1.2, color: 0x8a7aa8 }));
  const c = cam(50);
  return { scene, camera: c, update(t, _, hud) {
    vista(c, [0, 1.6, 3], [0, 0.4, -2]);
    hud.ventana(24, 110, 312, 150, { estilo: 'azul' });
    const cols_ = ['#7cf05a', '#ff5a44', '#ff6a8a', '#fff21a', '#ffd23f', '#d8e0ff', '#ffa040', '#fff21a', '#5ab4ff', '#fff21a', '#f7ecd0', '#ff8ac8'];
    Object.keys(ICONOS).forEach((n, i) => hud.icono(n, 54 + (i % 6) * 50, 150 + Math.floor(i / 6) * 50, { tam: 3, centro: true, color: cols_[i] }));
    hud.texto('CARGA', 28, 290, { tam: 2 }); hud.barra(28, 310, 300, 16, (t * 0.8) % 1, { color: '#7cf05a' });
    hud.texto('RIESGO', 28, 340, { tam: 2 }); hud.barra(28, 360, 300, 16, 0.3, { color: '#ff5a44', segmentos: 6 });
    return {};
  } };
});
pieza('ventanas y textos', "hud.ventana({ estilo }) hud.texto({ tam })", ({ mundo }) => {
  const scene = mundo({ luz: 'interior' }); scene.add(habitacion({ ventana: true }));
  const c = cam(52);
  return { scene, camera: c, update(t, _, hud) {
    vista(c, [0, 1.5, 2.2], [0, 1.4, -2]);
    ['azul', 'crema', 'negro', 'rojo', 'verde'].forEach((e, i) => { const E = hud.ventana(24, 110 + i * 56, 312, 46, { estilo: e }); hud.texto(e.toUpperCase() + ' AÑO 2025', 38, 125 + i * 56, { tam: 2, color: E.tinta, borde: e === 'crema' ? null : TINTA.negro }); });
    hud.texto('TAMAÑO 4', 180, 400, { tam: 4, alinear: 'centro', color: TINTA.amarillo });
    return {};
  } };
});
pieza('procesos', "camino(puntos) flecha3d() letrero()", ({ mundo }) => {
  const scene = mundo({ luz: 'dia' }); scene.add(suelo('hierba', 40));
  const pts = [[-1.8, 0.6], [-0.4, 0.6], [-0.4, -1.4], [1.4, -1.4]];
  const ca = pon(camino(pts, { paso: 0.22 }), scene);
  pon(cajaCarton(), scene, [-1.8, 0, 0.6]); pon(casa({ ancho: 1.4, fondo: 1.2, alto: 1.1 }), scene, [1.9, 0, -1.8], [0, -0.5, 0]);
  const fl = pon(flecha3d({ largo: 1.0, color: PALETA.rojo }), scene, [-0.9, 0.9, 0.6]);
  pon(letrero('PASO 2', { alto: 0.28, poste: true, tam: 2 }), scene, [-0.9, 0, -1.6], [0, 0.4, 0]);
  const c = cam(52);
  return { scene, camera: c, update(t) { ca.set(Math.min(1, 0.3 + t), t); fl.set(Math.min(1, t * 1.5)); return vista(c, [0.4, 3.4, 3.6], [0, 0, -0.6]); } };
});
pieza('columnas', "columnas(valores) + hud.cifra en .cima(i)", ({ mundo }) => {
  const scene = mundo({ luz: 'estudio' }); scene.add(suelo('damero', 40, { paso: 1.2 }));
  const vals = [12, 30, 21, 48]; const co = pon(columnas(vals, { alto: 1.5 }), scene);
  const c = cam(50);
  return { scene, camera: c, update(t, _, hud) {
    vista(c, [0.5, 1.4, 3.2], [0, 0.7, 0]); co.set(Math.min(1, t * 1.4));
    vals.forEach((v, i) => { const p = hud.proyecta(co.cima(i)); hud.cifra(v, p.x, p.y - 30, { tam: 3 }); });
    return {};
  } };
});
pieza('partículas', "particulas({ tipo: 'chispas' | 'confeti' | 'petalos' ... })", ({ mundo }) => {
  const scene = mundo({ luz: 'tarde' }); scene.add(suelo('madera', 30));
  const ps = [pon(particulas({ tipo: 'confeti', n: 90, caja: [-2, 2, 0, 3, -2, 0.5] }), scene), pon(particulas({ tipo: 'chispas', n: 40, caja: [-0.2, 0.2, 0.2, 1.6, -0.2, 0.2] }), scene, [0.9, 0, 0]), pon(particulas({ tipo: 'petalos', n: 40, caja: [-2, 0, 0, 3, -1, 1] }), scene)];
  const p = pon(persona({ ropa: PALETA.azul }), scene, [-0.4, 0, 0]);
  const c = cam(52);
  return { scene, camera: c, update(t) { p.pose(celebrar(t)).cara('sonrie'); ps.forEach((x) => x.update(t, c)); return vista(c, [0.3, 1.4, 3.2], [0.1, 1.0, 0]); } };
});
pieza('efectos', "aparece() onda({ dura }) destello({ pareja }) humo()", ({ mundo }) => {
  const scene = mundo({ luz: 'dia' }); scene.add(suelo('hormigon', 30));
  const cx = pon(cajaCarton({ ancho: 0.5, alto: 0.4, fondo: 0.4 }), scene, [-0.5, 0, 0]);
  const on = pon(onda({ radio: 1.4, color: PALETA.amarillo, dura: 0.6 }), scene, [-0.5, 0, 0]);
  const de = pon(destello({ tam: 0.16, pareja: true }), scene, [-0.32, 0.5, 0.25]);
  const hu = pon(humo(), scene, [0.8, 0, -0.6]);
  const c = cam(52);
  return { scene, camera: c, update(t) { const s = aparece(t, 0.1, 0.4); cx.scale.setScalar(Math.max(0.001, s)); on.update(t, 0.15); de.update(t, 0.2, c); hu.update(t); return vista(c, [0.2, 1.3, 2.8], [0, 0.4, 0]); } };
});
pieza('herramientas', "herramienta({ tipo }) martillar atornillar remover", ({ mundo }) => {
  const scene = mundo({ luz: 'tarde' }); scene.add(suelo('parquet', 30, { paso: 1.2 }));
  const a = pon(persona({ ropa: PALETA.verde, peinado: 'gorra', gorra: PALETA.rojo }), scene, [-0.8, 0, 0], [0, 1.0, 0]);
  const b = pon(persona({ ropa: PALETA.azul, peinado: 'largo', pelo: PALETA.pelo[1] }), scene, [0.1, 0, -0.6], [0, 0.6, 0]);
  const cc = pon(persona({ ropa: PALETA.naranja, peinado: 'calvo', piel: PALETA.piel[3] }), scene, [0.85, 0, 0.1], [0, -0.5, 0]);
  pon(herramienta({ tipo: 'martillo' }), a.manoD, [0, -0.07, 0]); pon(herramienta({ tipo: 'destornillador', color: PALETA.amarillo }), b.manoD, [0, -0.07, 0]); pon(herramienta({ tipo: 'cuchara' }), cc.manoD, [0, -0.07, 0]);
  const m = pon(mesa({ ancho: 0.7, fondo: 0.5, alto: 0.6 }), scene, [0.95, 0, 0.55]);
  pon(recipiente({ forma: 'vaso', ancho: 0.28, alto: 0.22, color: 0xee8f5c, nivel: 0.7 }), scene, [0.95, m.alto, 0.55]);
  pon(herramienta({ tipo: 'llave' }), scene, [-0.2, 0.01, 0.75], [0, 0.6, Math.PI / 2], 1);
  pon(herramienta({ tipo: 'brocha', color: PALETA.azul }), scene, [0.3, 0.01, 0.95], [0, -0.5, Math.PI / 2], 1);
  const c = cam(50);
  return { scene, camera: c, update(t) { a.pose(martillar(t)).cara('enfado'); b.pose(atornillar(t)).cara('neutra'); cc.pose(remover(t)).cara('sonrie'); return vista(c, [0.1, 1.7, 4.4], [0.05, 0.8, 0]); } };
});
pieza('cristal, líquido y frío', "recipiente({ forma, nivel }) vidrio() liquido() frio()", ({ mundo }) => {
  const scene = mundo({ luz: 'interior', cielo: false }); scene.add(suelo('baldosa', 20, { paso: 1.2 }));
  const m = pon(mesa({ ancho: 1.5, fondo: 0.8 }), scene, [0, 0, 0]);
  const ac = pon(recipiente({ ancho: 0.7, alto: 0.5, fondo: 0.45, nivel: 0.7 }), scene, [-0.25, m.alto, -0.05]);
  const hi = pon(caja(0.16, 0.16, 0.16, frio()), scene, [-0.25, 0, -0.05]);
  pon(recipiente({ forma: 'vaso', nivel: 0.8 }), scene, [0.35, m.alto, 0.15], [0, 0, 0], 1.6);
  pon(recipiente({ forma: 'vaso', nivel: 0.6, color: 0x5a3418, opacidad: 0.92 }), scene, [0.55, m.alto, -0.1], [0, 0, 0], 1.6);
  const c = cam(46), E = encuadra({ min: [-0.65, m.alto, -0.3], max: [0.7, m.alto + 0.5, 0.3] }, { fov: 46, desde: [0.2, 0.35, 1] });
  return { scene, camera: c, update(t) { ac.nivel(0.55 + 0.2 * Math.min(1, t)); hi.position.y = m.alto + ac.cima() - 0.13 + 0.01 * Math.sin(t * 4); hi.rotation.y = t; return vista(c, E.pos, E.mira); } };
});
pieza('teclado, tecla y consola', "teclado() tecla('INTRO') consola({ lineas })", ({ mundo }) => {
  const scene = mundo({ luz: 'noche', cielo: false, niebla: [3, 9] }); scene.add(suelo('parquet', 12, { paso: 1.2 }));
  const m = pon(mesa({ ancho: 1.3, fondo: 0.8 }), scene, [0, 0, 0]);
  const pc = consola({ lineas: [{ texto: '> HAZ EL INFORME', t0: 0, t1: 0.6 }, { texto: 'LEYENDO 12 ARCHIVOS', t0: 0.65, color: '#7cf05a' }, { texto: 'LISTO', t0: 0.85, color: '#fff21a' }] });
  pon(monitor({ ancho: 0.62, pantalla: pc.tex }), scene, [0, m.alto, -0.2]);
  pon(teclado(), scene, [-0.1, m.alto, 0.12]);
  const te = pon(tecla('INTRO'), scene, [0.32, m.alto, 0.14], [0, -0.2, 0]);
  scene.add(pon(luzPunto(0x6ae4ff, 2.2, 3), null, [0, m.alto + 0.4, 0.3]));
  const c = cam(48), E = encuadra({ min: [-0.35, m.alto, -0.25], max: [0.45, m.alto + 0.55, 0.25] }, { fov: 48, desde: [0.1, 0.45, 1] });
  return { scene, camera: c, update(t) { pc.pinta(t); te.pulsa(t > 0.6 && t < 0.75 ? 1 : 0); return vista(c, E.pos, E.mira); } };
});
pieza('deformar', "deforma(obj, { cizalla, aplasta })", ({ mundo }) => {
  const scene = mundo({ luz: 'estudio' }); scene.add(suelo('damero', 40, { paso: 1.2 }));
  const torre = () => { const g = new THREE.Group(); [PALETA.rojo, PALETA.amarillo, PALETA.azul].forEach((c, i) => pon(caja(0.36, 0.3, 0.36, c), g, [0, i * 0.3, 0])); g.add(sombra(0.3)); return g; };
  const ts = [-0.75, 0, 0.75].map((x) => pon(torre(), scene, [x, 0, 0]));
  const c = cam(48);
  return { scene, camera: c, update(t) { deforma(ts[1], { cizalla: [0.28 * Math.min(1, t * 2), 0] }); deforma(ts[2], { aplasta: 0.35 * Math.abs(Math.sin(t * 5)) }); return vista(c, [0, 1.4, 3.8], [0, 0.35, 0]); } };
});
pieza('zonas del cuadro', "encuadra(cosas): la cosa en la zona buena, por encima del subtítulo", ({ mundo }) => {
  const scene = mundo({ luz: 'tarde' }); scene.add(suelo('hormigon', 30));
  const p = pon(persona({ ropa: PALETA.rojo }), scene, [-0.25, 0, 0.1], [0, 0.3, 0]);
  const cx = pon(cajaCarton({ ancho: 0.5, alto: 0.45, fondo: 0.4, texto: 'CAJA' }), scene, [0.35, 0, -0.55], [0, -0.3, 0]);
  const E = encuadra([p, cx]);
  const c = cam(52);
  return { scene, camera: c, update(t, _, hud) {
    p.pose(saludar(t)).cara('sonrie'); place(c, E.pos, E.mira);
    const g = hud.g, raya = (x, y, w, h, col_) => { g.fillStyle = col_; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); };
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, 360, 90); g.fillRect(0, 480, 360, 160); g.fillRect(316, 350, 44, 130);
    raya(ZONA.x0, ZONA.y0, ZONA.x1 - ZONA.x0, ZONA.y1 - ZONA.y0, '#7cf05a');
    g.fillStyle = 'rgba(255,242,26,0.35)'; g.fillRect(0, 415, 360, 30);
    hud.texto('ZONA BUENA', ZONA.x0 + 4, ZONA.y0 + 4, { tam: 2, color: TINTA.verde });
    hud.texto('SUBTÍTULO', 180, 423, { tam: 2, alinear: 'centro', color: TINTA.amarillo });
    hud.texto('TAPA INSTAGRAM', 180, 60, { tam: 2, alinear: 'centro', color: TINTA.crema });
    hud.texto('TAPA INSTAGRAM', 180, 540, { tam: 2, alinear: 'centro', color: TINTA.crema });
    return {};
  } };
});
pieza('más consola', "return { temblor: 0.3, niveles: 12, afin: 1 }", ({ mundo }) => {
  const { scene, p } = diorama(mundo, 'tarde', { suelo: 'baldosa' }), c = cam(52);
  return { scene, camera: c, update(t) { p.pose(andar(t)); return { ...vista(c, [1.6, 1.7, 4.6], [0, 1.0, -0.8]), temblor: 0.3, niveles: 12, afin: 1 }; } };
});
pieza('fundido con trama', "FADES: [a, b, c, d, color]", ({ mundo }) => {
  const { scene, p } = diorama(mundo, 'dia'), c = cam(52);
  return { scene, camera: c, update(t) { p.pose(depie(t)); return vista(c, [1.6, 1.7, 4.6], [0, 1.0, -0.8]); } };
});

export const SHOTS = P.map((x, i) => ({ start: i, end: i + 1, build: x.build, nombre: x.nombre, texto: x.texto }));
FADES[0] = [SHOTS.length - 1, SHOTS.length - 0.6, SHOTS.length - 0.6, SHOTS.length, '#000000'];
export const DURATION = SHOTS.length;
