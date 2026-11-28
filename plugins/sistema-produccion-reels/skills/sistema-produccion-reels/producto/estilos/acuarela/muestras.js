// La hoja de muestras de la acuarela: cada pieza del kit (motor/src) pintada con su nombre. La hace muestras.mjs.
// Cada celda es un trozo de mundo de 900 × 1000 px pintado en su propio lienzo y reducido a 360 × 400.
import * as K from './motor/src/kit.js';
const { F, LOOK } = K, P = LOOK.pig;
window.ERRORES = [];
window.addEventListener('error', (e) => window.ERRORES.push(String(e.message)));

const COLS = 6, CW = 360, CH = 400, PIE = 44, CAB = 70;
const piezas = [
  ['papel', (g) => {}],
  ['lavado · horizonte', (g) => { K.horizonte(g, { y: 640, cieloY: 120, sueloY: 980, x0: -20, x1: 920 }); }],
  ['mancha: agua, pigmento (u)', (g) => { [0.25, 0.55, 1].forEach((u, i) => K.mancha(g, F.circulo(160 + i * 290, 500, 125), { color: P.azul, u, semilla: 3 + i })); K.nota(g, 'u 0,25 · 0,55 · 1', 450, 760, { alinea: 'center', tam: 56 }); }],
  ['manchas que se cruzan', (g) => { K.mancha(g, F.circulo(360, 420, 220), { color: P.ocre, semilla: 1 }); K.mancha(g, F.circulo(560, 440, 220), { color: P.azul, semilla: 2 }); K.mancha(g, F.circulo(460, 640, 220), { color: P.rosa, semilla: 3 }); }],
  ['mancha con luz · creciente', (g) => { K.mancha(g, F.circulo(450, 480, 280), { color: P.bermellon, luz: [330, 360, 260], semilla: 5 }); K.mancha(g, F.creciente(450, 480, 280, 0.8, 0.45), { color: K.carga(P.bermellon, 0.3), alfa: 0.45, semilla: 6 }); K.sombra(g, 470, 790, 520); }],
  ['trazo: perfiles', (g) => { ['pincel', 'punta', 'igual', 'hoja', 'tronco'].forEach((p, i) => { K.trazo(g, [[120, 200 + i * 160], [450, 170 + i * 160], [780, 210 + i * 160]], { color: [P.anil, P.siena, P.verde, P.salvia, P.piel3][i], ancho: 54, perfil: p, semilla: 10 + i }); K.medida(g, p, 120, 150 + i * 160 + 0, { tam: 34, halo: false }); }); }],
  ['trazo: cerdas, pincel seco, u', (g) => { K.trazo(g, [[100, 330], [450, 260], [800, 360]], { color: P.lila, ancho: 120, seco: 1, cerdas: 9, semilla: 21 }); K.trazo(g, [[100, 680], [450, 600], [800, 700]], { color: P.turquesa, ancho: 120, u: 0.6, semilla: 22 }); K.nota(g, 'u = 0,6', 640, 820, { tam: 56 }); }],
  ['florece · pigmentoEntra', (g) => { [[200, 280, 0.3], [600, 280, 0.6], [400, 700, 1]].forEach(([x, y, u], i) => K.florece(g, x, y, i < 2 ? 190 : 300, { color: [P.turquesa, P.siena, P.azul][i], alfa: 0.3, u, semilla: 50 + i })); K.pigmentoEntra(g, 400, 700, 150, { color: P.anil, t: 3, t0: 0, n: 5, alfa: 0.2 }); }],
  ['lapiz · pluma · salpica', (g) => { K.lapiz(g, F.elipse(300, 380, 210, 150), { cerrado: true }); K.pluma(g, [[560, 250], [700, 420], [820, 300]], { punto: true }); K.salpica(g, 450, 740, 160, { color: P.anil, n: 16, tam: 12 }); }],
  ['la paleta (LOOK.pig)', (g) => { const ks = Object.keys(P); ks.forEach((k, i) => { const x = 70 + (i % 4) * 205, y = 110 + Math.floor(i / 4) * 175; K.mancha(g, F.rect(x, y, 150, 90, 20), { color: P[k], semilla: 30 + i, tiembla: 3 }); K.medida(g, k, x, y + 136, { tam: 30, halo: false }); }); }],
  ['titulo · nota · medida', (g) => { K.medida(g, '05 / 12 · marzo', 80, 230); K.titulo(g, 'El título', 80, 400, { tam: 120 }); K.nota(g, 'una nota escrita al lado', 80, 540, { tam: 66 }); K.nota(g, 'ÁÉÍÓÚ ñ ¿? 0123 % €', 80, 680, { tam: 66, color: LOOK.tinta }); K.medida(g, 'medida 1.250 mm', 80, 820); }],
  ['etiqueta (nota + guía)', (g) => { K.mancha(g, F.elipse(560, 600, 220, 160), { color: P.salvia, semilla: 41, luz: [480, 520, 200] }); K.etiqueta(g, 'lo que nombra', 80, 260, [560, 520]); K.etiqueta(g, 'otra cosa', 820, 920, [700, 700], { alinea: 'right', u: 0.6 }); }],
  ['cifra', (g) => { K.medida(g, 'al año', 450, 330, { alinea: 'center' }); K.cifra(g, 2900, 450, 600, { unidad: 'mm', antes: '≈ ' }); }],
  ['persona: quieto, saluda, señala', (g) => { K.persona(g, 170, 900, 640, { semilla: 1 }); K.persona(g, 450, 900, 640, { pose: K.POSES.saluda, ropa: P.bermellon, pantalon: P.pizarra, peinado: 'largo', pelo: P.pelo2, animo: 'feliz', piel: P.piel2, semilla: 2 }); K.persona(g, 730, 900, 640, { pose: K.POSES.señala, ropa: P.salvia, peinado: 'moño', piel: P.piel3, semilla: 3 }); }],
  ['persona: anda, piensa, arriba', (g) => { K.persona(g, 170, 900, 640, { pose: K.POSES.anda(1.2), ropa: P.ocre, peinado: 'rizos', semilla: 4 }); K.persona(g, 450, 900, 640, { pose: K.POSES.piensa, ropa: P.lila, animo: 'duda', peinado: 'corto', pelo: P.gris, semilla: 5 }); K.persona(g, 730, 900, 640, { pose: K.POSES.brazosArriba, ropa: P.turquesa, animo: 'sorpresa', peinado: 'ninguno', piel: P.piel2, semilla: 6 }); }],
  ['cara (ánimos)', (g) => { ['normal', 'feliz', 'sorpresa', 'duda', 'triste'].forEach((a, i) => { const x = 170 + (i % 3) * 280, y = 300 + Math.floor(i / 3) * 380; K.mancha(g, F.circulo(x, y, 110), { color: P.piel, luz: [x - 40, y - 40, 100], semilla: 50 + i }); K.cara(g, x, y, 110, { animo: a }); K.medida(g, a, x, y + 190, { alinea: 'center', tam: 32, halo: false }); }); }],
  ['persona a medio pintar (u)', (g) => { [0.3, 0.6, 1].forEach((u, i) => K.persona(g, 170 + i * 280, 900, 620, { u, ropa: P.azul, semilla: 9 })); }],
  ['caja · documento', (g) => { K.caja(g, 300, 760, 340); K.documento(g, 700, 800, 420, { marca: 3 }); }],
  ['movil (con pantalla)', (g) => { K.movil(g, 450, 900, 760, { pantalla: (g, x, y, w, h, u) => { K.medida(g, '12:30', x + w / 2, y + 110, { alinea: 'center', u, tam: 44 }); K.mancha(g, F.rect(x + 30, y + 170, w - 60, 200, 16), { color: P.salvia, u, semilla: 61 }); K.nota(g, 'un mensaje', x + 40, y + 460, { tam: 52, u }); K.mancha(g, F.rect(x + 30, y + h - 140, w - 60, 90, 40), { color: LOOK.acento, u, alfa: 0.5, semilla: 62 }); } }); }],
  ['ventana (programa o web)', (g) => { K.ventana(g, 60, 180, 780, 640, { titulo: 'pedidos', lineas: ['3 nuevos', 0.7, '2 enviados', 0.5], boton: 'ver' }); }],
  ['ventana (terminal, oscura)', (g) => { K.ventana(g, 60, 220, 780, 560, { oscura: true, titulo: 'terminal', lineas: ['$ instalar', 'listo'] }); }],
  ['moneda · taza', (g) => { K.moneda(g, 260, 500, 170); K.taza(g, 650, 760, 380); }],
  ['bombilla', (g) => { K.bombilla(g, 450, 880, 620); }],
  ['casa · arbol', (g) => { K.casa(g, 290, 860, 360); K.arbol(g, 680, 880, 620); }],
  ['flecha · rodea · marca', (g) => { K.flecha(g, [[100, 300], [400, 180], [780, 300]]); K.titulo(g, 'esto', 300, 600, { alinea: 'center', tam: 100 }); K.rodea(g, 300, 570, 170, 95); K.marca(g, 600, 560, 150, 'si'); K.marca(g, 780, 560, 130, 'no'); K.flecha(g, [[120, 850], [780, 850]], { color: LOOK.acento }); }],
  ['sello', (g) => { K.documento(g, 450, 900, 640, { lineas: 7 }); K.sello(g, 'hecho', 520, 560, 170); }],
  ['barras', (g) => { K.barras(g, 120, 800, 680, 520, [3, 5, 8], { etiquetas: ['ene', 'feb', 'mar'], textos: ['3', '5', '8'], destaca: 2, colores: P.pizarra }); }],
  ['tarta', (g) => { K.tarta(g, 450, 500, 300, [0.25, 0.45, 0.3], { destaca: 0, textos: ['25 %', '45 %', '30 %'] }); }],
  ['pasos (proceso)', (g) => { K.pasos(g, [[180, 360], [450, 600], [720, 360]], { textos: ['pedir', 'enviar', 'recibir'], activo: 1 }); }],
  ['escala (medida)', (g) => { K.escala(g, 100, 560, 700, { titulo: 'lluvia al año', marcas: ['0', '1.000', '2.000', '3.000'], valor: 0.7 }); }],
  ['bandas (la paleta como dato)', (g) => { K.bandas(g, 80, 300, 740, 300, [P.ocre, P.salvia, P.turquesa, P.azul, P.anil], { textos: ['seco', '', '', '', 'húmedo'] }); }],
  ['niebla (la goma)', (g) => { K.arbol(g, 450, 880, 640, { semilla: 4 }); K.niebla(g, 0.5); }],
  ['algo nuevo: lápiz, agua, sombra, detalle', (g) => {
    // una botella hecha con formas base (GUIA.md, apartado 5), en cuatro momentos de su u
    [0.22, 0.45, 0.72, 1].forEach((u, i) => {
      const x = 120 + i * 220, y = 860, cuerpo = F.poligono([[x - 70, y - 380], [x + 70, y - 380], [x + 75, y], [x - 75, y]]), cuello = F.rect(x - 28, y - 520, 56, 160, 10);
      K.pinta(g, [
        { tipo: 'lapiz', pts: [[x - 28, y - 520], [x - 28, y - 380], [x - 70, y - 380], [x - 75, y], [x + 75, y], [x + 70, y - 380], [x + 28, y - 380], [x + 28, y - 520]] },
        { tipo: 'mancha', pts: cuerpo, color: P.verde, alfa: 0.5, luz: [x - 40, y - 300, 130] },
        { tipo: 'mancha', pts: cuello, color: P.verde, alfa: 0.5 },
        { tipo: 'mancha', pts: F.poligono([[x + 20, y - 380], [x + 70, y - 380], [x + 75, y], [x + 25, y]]), color: K.carga(P.verde, 0.3), alfa: 0.4 },
        { tipo: 'mancha', pts: F.rect(x - 60, y - 260, 120, 130, 8), color: P.ocre, alfa: 0.55 },
        { tipo: 'trazo', pts: [[x - 40, y - 200], [x + 40, y - 200]], color: LOOK.acento, ancho: 14, perfil: 'igual' },
      ], u, { semilla: 70 });
    });
  }],
];

const filas = Math.ceil(piezas.length / COLS), hoja = document.getElementById('hoja');
hoja.width = COLS * CW; hoja.height = CAB + filas * (CH + PIE);
const h = hoja.getContext('2d');
const letras = [
  new FontFace('Lora', 'url(./motor/fonts/Lora-Variable.ttf)', { weight: '400 700' }),
  new FontFace('Instrument Serif', 'url(./motor/fonts/InstrumentSerif-Italic.ttf)', { style: 'italic', weight: '400' }),
  new FontFace('JetBrains Mono', 'url(./motor/fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
].map((f) => f.load().then((x) => document.fonts.add(x)));
await Promise.all(letras);
h.fillStyle = '#2b231f'; h.fillRect(0, 0, hoja.width, hoja.height);
h.fillStyle = '#f3ead9'; h.font = 'italic 40px "Instrument Serif"'; h.fillText('acuarela: las piezas del kit (motor/src)', 20, 48);
const celda = document.createElement('canvas'); celda.width = 900; celda.height = 1000;
const g = celda.getContext('2d');
piezas.forEach(([nombre, fn], i) => {
  const cx = (i % COLS) * CW, cy = CAB + Math.floor(i / COLS) * (CH + PIE);
  try { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; K.papel(g); g.save(); fn(g); g.restore(); }
  catch (e) { window.ERRORES.push(nombre + ': ' + e.message); }
  h.drawImage(celda, cx + 2, cy + 2, CW - 4, CH - 4);
  h.fillStyle = '#f3ead9'; h.font = '500 17px "JetBrains Mono"'; h.fillText(nombre, cx + 10, cy + CH + 28);
});
window.LISTO = true;
