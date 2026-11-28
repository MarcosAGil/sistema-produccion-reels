// piezas.js: un plano de un segundo por cada pieza del kit, para la hoja de muestras (estilos/sombras/muestras.mjs).
// Si añades una pieza al kit, añádele aquí su muestra. Lo animado se dibuja ya terminado.
import * as K from '/motor/src/kit.js';

const L = K.LOOK, P = [];
const pieza = (nombre, texto, dibuja) => P.push({ nombre, texto, start: P.length, end: P.length + 1, dibuja });
const delante = (g, fn) => K.capa(g, { prof: 0 }, fn);

pieza('pantalla', 'pantalla(luz 1 / 0,45 noche) + foco + capas', (g, lt, T, t) => {
  K.pantalla(g, t, { y: 760 });
  K.capa(g, { prof: 1 }, (k) => K.horizonte(k, 1060, { tipo: 'montes', alto: 420 }));
  K.capa(g, { prof: 0.6 }, (k) => K.horizonte(k, 1200, { tipo: 'tejados', alto: 300 }));
  K.capa(g, { prof: 0.3 }, (k) => K.horizonte(k, 1320, { tipo: 'arboles', alto: 240 }));
  delante(g, (k) => K.suelo(k, 1400, { tipo: 'hierba' }));
  K.rotulo(g, 'prof 1 · 0,6 · 0,3 · 0', 540, 600, { tam: 50 });
});
pieza('calados', 'calar(): los nueve patrones', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => K.PATRONES.forEach((p, i) => {
    const x = 90 + (i % 3) * 310, y = 360 + Math.floor(i / 3) * 400, c = K.P.rect(x, y, 280, 280, 18);
    K.silueta(k, c); K.calar(k, c, p, [x, y, 280, 280], { paso: 52, margen: 14 });
  }));
  K.PATRONES.forEach((p, i) => K.rotulo(g, p, 230 + (i % 3) * 310, 690 + Math.floor(i / 3) * 400, { tam: 40 }));
});
pieza('materiales', 'silueta, tinte, remache, varilla, corte', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    const a = K.P.rect(140, 560, 360, 520, 30); K.silueta(k, a); K.calar(k, a, 'rombos', [140, 560, 360, 520], { paso: 60 });
    const b = K.P.rect(580, 560, 360, 520, 30); K.silueta(k, b); K.tinte(k, K.P.rect(620, 600, 280, 440, 18), L.acento, { caja: [620, 600, 280, 440] });
    K.calar(k, K.P.rect(620, 600, 280, 440, 18), 'medialunas', [620, 600, 280, 440], { paso: 60, margen: 4, hueco: 0.3 });
    K.remache(k, 320, 1180, 22); K.varilla(k, 320, 1180, { dx: 80 });
    const c = K.P.circulo(760, 1250, 120); K.silueta(k, c); K.corte(k, K.P.circulo(760, 1250, 80), 5); K.varilla(k, 760, 1370, { dx: -40 });
  });
});
pieza('persona', 'persona(): gestos quieto, senala, sostiene', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.suelo(k, 1400, { tipo: 'tablas' });
    K.persona(k, 230, 1400, 620, { t, gesto: 'quieto', tocado: 'pelo' });
    K.persona(k, 560, 1400, 620, { t, gesto: 'senala', tocado: 'sombrero', tinte: 'tocado', semilla: 2 });
    K.persona(k, 880, 1400, 620, { t, gesto: 'sostiene', tocado: 'mono', ropa: 'falda', semilla: 3, mira: -1 });
  });
});
pieza('gestos', 'saluda, piensa, arriba, encoge, empuja, anda', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.persona(k, 190, 900, 430, { t, gesto: 'saluda', tocado: 'gorra', cabeza: 0.15 });
    K.persona(k, 540, 900, 430, { t, gesto: 'piensa', tocado: 'trenza', ropa: 'falda', semilla: 4, cabeza: -0.1 });
    K.persona(k, 880, 900, 430, { t, gesto: 'arriba', tocado: 'calva', semilla: 5, cabeza: 0.25 });
    K.persona(k, 190, 1420, 430, { t, gesto: 'encoge', tocado: 'pelo', semilla: 6 });
    K.persona(k, 540, 1420, 430, { t, gesto: 'empuja', tocado: 'gorra', inclina: 0.2, semilla: 7 });
    K.persona(k, 880, 1420, 430, { t, paso: K.zancada(t + 0.15), tocado: 'sombrero', ropa: 'tunica', tinte: 'falda', semilla: 8 });
  });
});
pieza('mano', 'mano(): senala, abierta, coge', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.mano(k, 250, 700, 300, { t, forma: 'senala', giro: 0.2 });
    K.mano(k, 560, 1000, 300, { t, forma: 'abierta', giro: -0.1 });
    K.mano(k, 860, 1250, 300, { t, forma: 'coge', giro: -0.5, tinte: true });
  });
});
pieza('caja', 'caja(): paquete, cajones, puerta, tapa abierta', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.caja(k, 280, 860, 330, 300, { cinta: true, tinte: true });
    K.caja(k, 780, 860, 300, 420, { cajones: 3, patas: true, tapa: 'no' });
    K.caja(k, 280, 1420, 280, 420, { puerta: true, tapa: 'no', tinte: true });
    K.caja(k, 780, 1420, 340, 280, { tapa: 'abierta', t, golpe: t - 0.3 });
  });
});
pieza('recipiente', 'recipiente(): vaso, botella, taza, tarro', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.recipiente(k, 270, 880, 360, { forma: 'vaso', nivel: 0.6, t, dentro: (k, c) => { for (let i = 0; i < 3; i++) { const cu = K.P.rect(c[0] + 40 + i * 70, c[1] + 120 + (i % 2) * 40, 80, 80, 10); K.silueta(k, cu); K.agujero(k, K.P.rect(c[0] + 56 + i * 70, c[1] + 136 + (i % 2) * 40, 22, 22, 4)); } } });
    K.recipiente(k, 780, 880, 400, { forma: 'botella', nivel: 0.55, liquido: L.acento, t });
    K.recipiente(k, 270, 1420, 300, { forma: 'taza' });
    K.recipiente(k, 780, 1420, 340, { forma: 'tarro', nivel: 0.4, t, dentro: (k, c) => { for (let i = 0; i < 4; i++) K.moneda(k, c[0] + 70 + (i % 2) * 120, c[1] + c[3] - 70 - Math.floor(i / 2) * 40, 52); } });
  });
});
pieza('moneda-engranaje-reloj', 'moneda, engranaje, reloj', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.moneda(k, 260, 600, 130, { signo: '€' });
    K.moneda(k, 560, 600, 110, { giro: 0.15 });
    K.moneda(k, 840, 600, 110, { tinte: true, signo: '%' });
    K.engranaje(k, 330, 1000, 190, { giro: t * 0.6 }); K.engranaje(k, 610, 1150, 120, { dientes: 9, giro: -t * 0.95 + 0.2, tinte: true });
    K.reloj(k, 780, 1330, 150, { hora: 4.3 });
  });
});
pieza('casa-arbol', 'casa, arbol (copa, pino)', (g, lt, T, t) => {
  K.pantalla(g, t, { y: 700 });
  K.capa(g, { prof: 0.7 }, (k) => K.horizonte(k, 1250, { tipo: 'colinas' }));
  delante(g, (k) => {
    K.suelo(k, 1380, { tipo: 'hierba' });
    K.casa(k, 470, 1385, 430, 560, { t, tinte: true, pisos: 2 });
    K.arbol(k, 150, 1385, 560, { t });
    K.arbol(k, 870, 1385, 620, { t, tipo: 'pino' });
  });
});
pieza('mesa', 'mesa + objetos encima', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.suelo(k, 1300, { tipo: 'baldosas' });
    K.mesa(k, 540, 1300, 760, 380);
    K.recipiente(k, 340, 920, 180, { forma: 'taza' });
    K.llama(k, 560, 920, 170, { t });
    K.caja(k, 760, 920, 180, 120, { tapa: 'cerrada' });
  });
});
pieza('movil', 'movil(): filas, marca, boton', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.movil(k, 540, 960, 900, { filas: 4, marca: 2, boton: 'Enviar', tinte: true });
    K.mano(k, 760, 1180, 300, { t, forma: 'senala', giro: -0.6 });
  });
});
pieza('interfaz', 'interfaz(): lineas, cursor, barra, pie', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.interfaz(k, 540, 760, 880, 520, { lineas: ['$ npm run build', 'compilando...', 'listo en 2,4 s'], cursor: true, t, barra: 0.7, tinte: true });
    K.interfaz(k, 540, 1230, 640, 320, { filas: 4, pie: true });
  });
});
pieza('llama-nube', 'llama, nube con lluvia', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.nube(k, 540, 640, 640, { t, lluvia: true });
    K.llama(k, 540, 1400, 420, { t });
  });
});
pieza('suelo', 'suelo(): hierba, baldosas, tierra, agua, tablas', (g, lt, T, t) => {
  K.pantalla(g, t);
  ['hierba', 'baldosas', 'tierra', 'agua', 'tablas'].forEach((tipo, i) => {
    delante(g, (k) => { k.save(); k.beginPath(); k.rect(0, 380 + i * 220, 1080, 200); k.clip(); K.suelo(k, 420 + i * 220, { tipo, alto: 150, t }); k.restore(); });
    K.rotulo(g, tipo, 900, 400 + i * 220, { tam: 40 });
  });
});
pieza('horizonte', 'horizonte(): colinas, montes, tejados, arboles', (g, lt, T, t) => {
  K.pantalla(g, t);
  ['colinas', 'montes', 'tejados', 'arboles'].forEach((tipo, i) => {
    K.capa(g, { prof: 0.2 + i * 0.12 }, (k) => { k.save(); k.beginPath(); k.rect(0, 340 + i * 280, 1080, 270); k.clip(); K.horizonte(k, 600 + i * 280, { tipo, alto: 230 }); k.restore(); });
    K.rotulo(g, tipo, 880, 380 + i * 280, { tam: 40 });
  });
});
pieza('marco', 'marco(): el teatro, con publico', (g, lt, T, t) => {
  K.pantalla(g, t, { y: 900 });
  K.capa(g, { prof: 0.8 }, (k) => K.horizonte(k, 1250, { tipo: 'montes' }));
  delante(g, (k) => { K.suelo(k, 1330, { tipo: 'tierra' }); K.persona(k, 540, 1335, 700, { t, gesto: 'saluda', tocado: 'sombrero' }); });
  K.marco(g, t, { publico: true });
});
pieza('cartel-etiqueta', 'cartel, etiqueta (colgada), rotulo', (g, lt, T, t) => {
  K.pantalla(g, t);
  K.cartel(g, 'Un cartel', 540, 620, { tam: 72, sello: true });
  K.cartel(g, 'colgado de hilos', 540, 900, { tam: 54, cuelga: true, t });
  delante(g, (k) => K.caja(k, 360, 1400, 300, 260, { cinta: true }));
  K.etiqueta(g, 'una etiqueta', 740, 1100, [440, 1260], { t });
  K.rotulo(g, 'un rótulo de piel', 540, 760, { tam: 56 });
});
pieza('cifra', 'cifra(): placa, tinte, sin placa', (g, lt, T, t) => {
  K.pantalla(g, t);
  K.cifra(g, 1250, 540, 620, { despues: ' €', tam: 190 });
  K.cifra(g, 37, 540, 960, { despues: '%', tam: 220, tinte: true });
  K.cifra(g, 3.5, 540, 1290, { decimales: 1, despues: ' h', tam: 200, placa: false });
});
pieza('flecha-camino', 'flecha (recta, combada, teñida), camino', (g, lt, T, t) => {
  K.pantalla(g, t);
  delante(g, (k) => {
    K.flecha(k, [140, 560], [900, 560]);
    K.flecha(k, [160, 1000], [880, 860], { curva: -160, tinte: true });
    K.camino(k, [[140, 1180], [420, 1320], [700, 1180], [930, 1330]], { tinte: true });
  });
});
pieza('barras', 'barras(): p, marca, nombres', (g, lt, T, t) => {
  K.pantalla(g, t);
  K.barras(g, 140, 1250, 800, 640, [3, 5, 8, 4], { marca: 2, nombres: ['ene', 'feb', 'mar', 'abr'] });
});
pieza('pegar-despegar', 'capa({ despega }): pega() y despega()', (g, lt, T, t) => {
  K.pantalla(g, t);
  [0, 0.35, 0.7].forEach((d, i) => K.capa(g, { prof: 0, despega: d, centro: [200 + i * 340, 960] }, (k) => K.moneda(k, 200 + i * 340, 960, 120, { signo: '€' })));
  K.rotulo(g, 'despega 0 · 0,35 · 0,7', 540, 660, { tam: 46 });
});
pieza('noche-apagon', 'pantalla({ luz: 0,45 }) + foco', (g, lt, T, t) => {
  K.pantalla(g, t, { luz: 0.45, y: 900 });
  K.capa(g, { prof: 0.7 }, (k) => K.horizonte(k, 1250, { tipo: 'tejados' }));
  delante(g, (k) => { K.suelo(k, 1360, { tipo: 'baldosas' }); K.casa(k, 540, 1365, 420, 520, { t, tinte: true }); });
  K.foco(g, 540, 1080, 420, 0.8);
});

export const SHOTS = P;
export const DURATION = P.length;
