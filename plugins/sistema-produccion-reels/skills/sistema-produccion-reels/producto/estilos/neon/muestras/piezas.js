// piezas.js: la hoja de muestras del look neón. Un plano de un segundo por pieza del kit, con su nombre. Lo usa
// muestras.mjs (sirve este archivo en lugar de motor/src/shots.js). Si añades una pieza al kit, añádele aquí su muestra.
// Las muestras se ven con la luz del look (halo, pared iluminada, reflejo y lluvia), como en un vídeo.
import * as K from '/motor/src/kit.js';

const G = K.GAS, S = [];
const pieza = (nombre, texto, dibuja) => S.push({ nombre, texto, dibuja });
const tt = (lt) => 3 + lt;
const sitio = (g, o = {}) => K.calle(g, 0, { suelo: 1560, ventana: null, cable: false, bajante: null, lluvia: 0.35, ...o });

// ---- fondos
pieza('calle', 'pared, ventana, bajante, suelo, lluvia', (g, lt) => {
  K.calle(g, tt(lt), { suelo: 1380, ventana: [620, 360, 300, 380], luzVentana: G.ambar, bajante: 120 });
  K.rotulo(g, 'BAR', 420, 980, { tam: 170, color: G.rojo });
});
for (const tipo of ['azulejo', 'persiana', 'revoque']) pieza(tipo, `pared(g, { tipo: '${tipo}' })`, (g, lt) => {
  K.calle(g, tt(lt), { tipo, suelo: 1500, cable: false, bajante: null });
  K.tubo(g, K.T.circulo(540, 930, 260), { color: tipo === 'azulejo' ? G.cian : tipo === 'persiana' ? G.violeta : G.ambar });
});
pieza('tablero', 'el letrero sobre su tablero', (g) => {
  sitio(g);
  K.tablero(g, 110, 640, 860, 560, { color: G.rosa });
  K.rotulo(g, 'ABIERTO', 540, 920, { tam: 140, color: G.rosa });
});

// ---- el material
pieza('tubo', 'encendido, apagado, roto', (g) => {
  sitio(g);
  K.tubo(g, K.T.onda(140, 700, 940, 50, 2), { color: G.rosa });
  K.tubo(g, K.T.onda(140, 960, 940, 50, 2), { color: G.cian, encendido: 0 });
  K.tubo(g, K.T.onda(140, 1220, 940, 50, 2), { color: G.ambar, hueco: [0.46, 0.53] });
});
pieza('colores', 'GAS: un color por cosa', (g) => {
  sitio(g, { tipo: 'liso' });
  Object.entries(G).forEach(([n, c], i) => { const y = 600 + i * 105; K.tubo(g, K.T.linea(150, y, 520, y), { color: c }); K.rotulo(g, n, 580, y, { tam: 46, color: c, alinea: 'left', grosor: 6 }); });
});
pieza('corre', 'la luz recorre el tubo', (g, lt) => {
  sitio(g);
  K.tubo(g, K.T.espiral(540, 960, 40, 330, 2.6), { color: G.violeta, corre: 0.62 });
});
pieza('persigue', 'luz a saltos: dirección', (g, lt) => {
  sitio(g);
  K.flecha(g, [[150, 1250], [150, 800], [880, 800]], { color: G.ambar, persigue: true, t: tt(lt), punta: 70 });
  K.tubo(g, K.T.rect(250, 900, 600, 280, 30), { color: G.rosa, persigue: { vel: 8, n: 4 }, t: tt(lt) });
});
pieza('arranque', 'el destello al encenderse', (g, lt) => {
  sitio(g);
  [0, 0.06, 0.15, 0.3].forEach((d, i) => K.tubo(g, K.T.circulo(300 + (i % 2) * 480, 760 + Math.floor(i / 2) * 480, 170), { color: G.rojo, encendido: K.arranque(0, -d) }));
});
pieza('muere', 'fogonazo, pálido, a tramos', (g) => {
  sitio(g);
  const a = K.muere(1, 0.97), b = K.muere(1, 0.5);
  K.tubo(g, K.T.rect(170, 620, 740, 300, 40), { color: G.cian, encendido: a.luz, destello: a.blanco });
  K.tubo(g, K.T.rect(170, 1050, 740, 300, 40), { color: G.cian, encendido: b.luz, palido: b.palido, corre: b.quedan });
});

// ---- letras y cifras
pieza('rotulo', 'mayúsculas de tubo', (g) => {
  sitio(g);
  K.rotulo(g, 'ABCDEFGHIJ\nKLMNÑOPQR\nSTUVWXYZ', 540, 920, { tam: 92, color: G.blanco });
});
pieza('signos', 'cifras, acentos y signos', (g) => {
  sitio(g);
  K.rotulo(g, '0123456789\n€%+-=/?!¿¡\nÁÉÍÓÚ ÜÇ', 540, 920, { tam: 92, color: G.cian });
});
pieza('cifra', 'cuenta: los dígitos cambian', (g) => {
  sitio(g, { tipo: 'azulejo' });
  K.cifra(g, 1250, 540, 870, { desde: 0, p: 0.8, despues: '€', tam: 230 });
  K.rotulo(g, 'AL AÑO', 540, 1160, { tam: 90, color: G.rosa });
});
pieza('pintado', 'letra pintada (no luce)', (g) => {
  sitio(g, { tipo: 'persiana' });
  K.tablero(g, 240, 760, 600, 300, { fondo: '#24211c' });
  K.pintado(g, 'Abierto de 9 a 21', 540, 910, { tam: 56 });
  K.tubo(g, K.T.circulo(540, 620, 90), { color: G.verde });
});

// ---- personas
const poses = [['de pie', 'persona'], ['saluda', ''], ['celebra', ''], ['senala', ''], ['anda1', 'anda (cambia de pose)'], ['sostiene', ''], ['piensa', ''], ['jarras', ''], ['agachada', '']];
poses.forEach(([p, txt], i) => pieza(i ? `pose ${p}` : 'persona', txt || `persona(g, x, y, alto, '${p}')`, (g) => {
  sitio(g);
  K.persona(g, 540, 1500, 900, p, { color: [G.cian, G.rosa, G.ambar, G.violeta][i % 4], pelo: ['corto', 'largo', 'mono', null][i % 4], gesto: p === 'piensa' ? 'serio' : p === 'celebra' ? 'sorpresa' : 'sonrie' });
  if (p === 'sostiene') K.caja(g, 540, 1000, 220, { color: G.ambar });
}));
pieza('dos personas', 'cada una con su color', (g) => {
  sitio(g);
  K.persona(g, 330, 1500, 760, 'senala', { color: G.cian, pelo: 'corto' });
  K.persona(g, 770, 1500, 700, 'jarras', { color: G.rosa, pelo: 'largo', gesto: 'serio' });
});

// ---- cosas
pieza('contorno', 'formas base: un tubo', (g) => {
  sitio(g);
  // una zapatilla: dos cápsulas y una caja; el cordón, tubos finos sueltos
  const f = [{ b: [220, 980, 620, 170, 60] }, { s: [300, 930, 520, 900, 110] }, { c: [770, 1050, 90] }];
  K.silueta(g, f, { color: G.rosa, suave: 30 });
  for (let i = 0; i < 3; i++) K.tubo(g, K.T.linea(380 + i * 60, 880 + i * 10, 430 + i * 60, 930 + i * 10), { color: G.blanco, grosor: 8 });
});
pieza('casa', 'caja + polígono', (g) => { sitio(g); K.casa(g, 540, 980, 640); });
pieza('taza', 'caja + aro; vapor', (g, lt) => { sitio(g, { tipo: 'azulejo' }); K.taza(g, 540, 1000, 560, { t: tt(lt) }); });
pieza('caja', 'tres cuartos, de tubos', (g) => { sitio(g, { tipo: 'persiana' }); K.caja(g, 540, 980, 600); });
pieza('moneda', 'círculos + signo', (g) => { sitio(g); K.moneda(g, 540, 960, 520); });
pieza('corazon', 'dos círculos + triángulo', (g) => { sitio(g, { tipo: 'revoque' }); K.corazon(g, 540, 960, 580); });
pieza('bombilla', 'círculo + caja; filamento', (g) => { sitio(g); K.bombilla(g, 540, 960, 620); });
pieza('reloj', 'agujas que saltan', (g) => { sitio(g, { tipo: 'azulejo' }); K.reloj(g, 540, 960, 560, { hora: 10.25 }); });

// ---- interfaz, procesos y datos
pieza('movil', 'pantalla alta + líneas', (g, lt) => {
  sitio(g);
  const d = K.pantalla(g, 330, 560, 420, 820);
  K.lineas(g, d.x + 20, d.y + 60, d.an - 40, 7, { color: G.blanco });
  K.boton(g, d.x + 30, d.y + d.al - 140, d.an - 60, 100, 'PAGAR', { pulsado: true });
});
pieza('monitor', 'pantalla ancha + cursor', (g, lt) => {
  sitio(g);
  const d = K.pantalla(g, 120, 640, 840, 520, { color: G.blanco });
  K.rotulo(g, '> HOLA', d.x + 30, d.y + 60, { tam: 64, color: G.verde, alinea: 'left' });
  K.lineas(g, d.x + 30, d.y + 170, d.an - 60, 4, { color: G.cian, semilla: 8, alto: 60 });
  K.cursor(g, d.x + 330, d.y + 60, 70, 0.1, { color: G.verde });
});
pieza('barra', 'progreso por niveles', (g) => {
  sitio(g);
  K.barra(g, 140, 880, 800, 0.7, { n: 10, al: 110 });
  K.rotulo(g, '70%', 540, 1140, { tam: 120, color: G.verde });
});
pieza('grafica', 'columnas de niveles', (g) => {
  sitio(g, { tipo: 'azulejo' });
  K.grafica(g, 140, 640, 800, 640, [0.3, 0.5, 0.45, 0.9], { color: G.cian, resalta: 3, etiquetas: ['ENE', 'FEB', 'MAR', 'ABR'] });
});
pieza('proceso', 'nodos + flechas que corren', (g, lt) => {
  sitio(g);
  K.nodo(g, 260, 720, 120, '1', { color: G.cian });
  K.flecha(g, [[390, 720], [690, 720]], { color: G.ambar, persigue: true, t: tt(lt) });
  K.nodo(g, 820, 720, 120, '2', { color: G.rosa });
  K.flecha(g, [[820, 860], [820, 1060], [400, 1060], [400, 1180]], { color: G.ambar, persigue: true, t: tt(lt) });
  K.nodo(g, 400, 1320, 120, '3', { color: G.verde });
});
pieza('marca y foco', 'sí / no; luz suelta', (g) => {
  sitio(g);
  K.marca(g, 330, 960, 300, 'si'); K.marca(g, 760, 960, 260, 'no');
  K.foco(g, 540, 600, 300, G.ambar, 0.7);
});

let t0 = 0;
export const SHOTS = S.map((s) => { const r = { ...s, start: t0, end: t0 + 1 }; t0 += 1; return r; });
export const DURATION = t0;
