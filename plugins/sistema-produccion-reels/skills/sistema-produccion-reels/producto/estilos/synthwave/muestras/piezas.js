// piezas.js: la hoja de muestras del look synthwave. Un plano de un segundo por pieza del kit, con su nombre. Lo usa
// muestras.mjs (sirve este archivo en lugar de motor/src/shots.js). Si añades una pieza al motor, añádele aquí su muestra.
// Las muestras se ven con el acabado de cinta, como en un vídeo (lo pone main.js).
import * as K from '/motor/src/kit.js';

const L = K.LOOK, S = [];
const pieza = (nombre, texto, dibuja, extra = {}) => S.push({ nombre, texto, dibuja, osd: false, ...extra });
const tt = (lt) => 2 + lt;   // un segundo de vídeo cualquiera, para que corra la rejilla

// ---- los sitios (fondos)
pieza('horizonte', 'el sitio del look (con palmeras)', (g, lt) => K.horizonte(g, tt(lt), { yH: 1100, palmeras: true, sol: { x: 540, y: 930, r: 320 } }));
pieza('horizonte bajo', 'sin montañas, sol pequeño', (g, lt) => K.horizonte(g, tt(lt), { yH: 1300, montanas: false, sol: { x: 760, y: 1180, r: 170 }, vx: 760 }));
pieza('sala', 'un cuarto de neón', (g, lt) => K.sala(g, tt(lt), { vel: 0.5 }));
pieza('tunel', 'marcos que vienen', (g, lt) => K.tunel(g, tt(lt), { y: 900 }));
pieza('tunel redondo', 'forma: circulo', (g, lt) => K.tunel(g, tt(lt), { y: 960, forma: 'circulo', vel: 0.8 }));
pieza('noche', 'cielo solo, para una idea', (g, lt) => { K.noche(g, tt(lt)); K.sol(g, tt(lt), 540, 1500, 380, {}); });

// ---- materiales
pieza('neon', 'tubos: encendido y apagado', (g, lt) => {
  K.noche(g, tt(lt), { bruma: 0.3 });
  K.neon(g, K.P.curva([[150, 700], [400, 580], [650, 820], [930, 650]]), { color: L.magenta });
  K.neon(g, K.P.rect(170, 900, 330, 330, 40), { color: L.cian });
  K.neon(g, K.P.circulo(760, 1065, 165), { color: L.amarillo });
  K.neon(g, K.P.curva([[150, 1380], [540, 1320], [930, 1400]]), { color: L.magenta, encendido: 0 });
});
pieza('silueta', 'algo nuevo con formas base', (g, lt) => {
  K.sala(g, tt(lt));
  // una taza: cuerpo (rect), asa (cápsula), plato (elipse) y el vapor (neón suelto): UNA silueta
  const partes = [K.P.rect(330, 820, 340, 380, 60), K.P.elipse(500, 1225, 300, 46)];
  const asa = K.P.arco(690, 990, 85, -Math.PI / 2, Math.PI / 2);
  K.neon(g, asa, { color: L.magenta, grosor: 34 });
  K.silueta(g, partes, { color: L.magenta, y0: 820, y1: 1270, detalles: [K.P.poligono([[380, 900], [620, 900]], false)] });
  for (let i = 0; i < 3; i++) K.neon(g, K.P.curva([[420 + i * 80, 780], [400 + i * 80 + K.flota(lt, 14, 0.8, i), 690], [440 + i * 80, 610]]), { color: L.cian, grosor: 4 });
});
pieza('cromo y cristal', 'los dos cuerpos del look', (g, lt) => {
  K.noche(g, tt(lt));
  K.silueta(g, [K.P.circulo(540, 760, 210)], { material: 'cromo', color: L.magenta, y0: 550, y1: 970 });
  K.silueta(g, [K.P.rect(330, 1080, 420, 300, 40)], { material: 'cristal', color: L.cian, y0: 1080, y1: 1380 });
  K.reflejo(g, K.P.rect(330, 1080, 420, 300, 40), 330, 1080, 750, 1380, 0.3 + 0.4 * lt);
});
pieza('luz y destello', 'puntos de luz, estrella de brillo', (g, lt) => {
  K.noche(g, tt(lt));
  K.luz(g, 300, 800, 120, L.magenta); K.luz(g, 760, 950, 90, L.cian); K.luz(g, 450, 1200, 70, L.amarillo);
  K.destello(g, 640, 700, 260, 1, lt * 0.5);
});

// ---- sólidos de alambre
const vis = (o) => K.vista({ x: 540, y: 1030, escala: 140, giroY: 0.6, giroX: 0.42, ...o });
pieza('caja', 'nevera, caja, edificio', (g, lt) => { K.sala(g, tt(lt)); K.caja(g, vis({ giroY: 0.5 + lt }), { an: 2.4, al: 3.2, fo: 2 }, { color: L.cian }); });
pieza('caja de cromo', 'material: cromo', (g, lt) => { K.horizonte(g, tt(lt), { yH: 1250, montanas: false }); K.caja(g, vis({ giroY: 0.7 + lt }), { an: 2.6, al: 2.6, fo: 2.6 }, { material: 'cromo', color: L.magenta }); });
pieza('cilindro', 'lata, vaso, depósito', (g, lt) => { K.sala(g, tt(lt)); K.cilindro(g, vis({ y: 1260 }), { r: 1.3, al: 3.4, y: 0 }, { color: L.magenta, anillos: 3 }); });
pieza('esfera', 'planeta, bola, idea', (g, lt) => { K.noche(g, tt(lt)); K.esfera(g, vis({ y: 960 }), { r: 2.4 }, { giro: lt * 0.8 }); });
pieza('prisma', 'tejado, rampa, flecha gorda', (g, lt) => { K.sala(g, tt(lt)); K.prisma(g, vis({ y: 1180, escala: 190, giroY: -0.5 + lt * 0.6, giroX: 0.5 }), [[-2, -0.6], [0.6, -0.6], [0.6, -1.4], [2.2, 0], [0.6, 1.4], [0.6, 0.6], [-2, 0.6]], 0, 1, { color: L.amarillo, pliegue: 10 }); });
pieza('alambre', 'material: neon (solo aristas)', (g, lt) => { K.horizonte(g, tt(lt), { yH: 1350, sol: { x: 540, y: 1200, r: 220 } }); K.caja(g, vis({ y: 960, giroY: lt }), { an: 3, al: 3, fo: 3 }, { material: 'neon', color: L.cian, detras: 0.6 }); });
pieza('moneda', 'modelo: cilindro de cromo', (g, lt) => { K.noche(g, tt(lt)); K.moneda(g, vis({ y: 960 }), { r: 2.5, grueso: 0.5 }, { giro: Math.sin(lt * 2) * 0.6 }); });
pieza('casa', 'modelo: caja + prisma', (g, lt) => { K.horizonte(g, tt(lt), { yH: 1250, montanas: false, sol: { x: 820, y: 1100, r: 170 } }); K.casa(g, vis({ y: 1260, giroY: 0.5 + lt * 0.3 }), { an: 3.2, al: 2.2, fo: 2.6 }); });

// ---- personas
pieza('persona', 'de pie, saluda, celebra', (g, lt) => {
  K.sala(g, tt(lt));
  K.persona(g, 220, 1330, 560, { pose: 'de_pie', pelo: 'largo' });
  K.persona(g, 540, 1330, 620, { pose: 'saluda', color: L.cian });
  K.persona(g, 860, 1330, 560, { pose: 'celebra', pelo: 'cola', color: L.amarillo });
});
pieza('persona 2', 'señala, piensa, sostiene', (g, lt) => {
  K.horizonte(g, tt(lt), { yH: 1000, montanas: false, sol: { x: 540, y: 850, r: 220 } });
  K.persona(g, 200, 1380, 560, { pose: 'senala', pelo: 'nada' });
  K.persona(g, 540, 1380, 600, { pose: 'piensa', pelo: 'cola', color: L.cian });
  const p = K.persona(g, 870, 1380, 560, { pose: 'sostiene', material: 'cromo', color: L.magenta });
  K.caja(g, K.vista({ x: (p.manoD[0] + p.manoI[0]) / 2, y: p.manoD[1] - 40, escala: 60, giroY: 0.6 + lt }), { an: 1.4, al: 1.4, fo: 1.4 }, { color: L.amarillo, grosor: 4 });
});
pieza('persona anda', 'anda: t, sentada', (g, lt) => {
  K.sala(g, tt(lt), { vel: 0.6 });
  K.persona(g, 330, 1330, 640, { anda: lt, color: L.magenta });
  K.persona(g, 760, 1330, 640, { pose: 'sentada', color: L.cian, pelo: 'largo' });
});

// ---- pantallas e interfaz
pieza('ventana', 'ventana y texto que se escribe', (g, lt) => {
  K.tunel(g, tt(lt), { vel: 0.5 });
  K.ventana(g, 110, 640, 860, 640, { titulo: 'SISTEMA.EXE', contenido: (g, a) => K.escribe(g, ['> hola', '> cargando datos', '> listo'], a.x, a.y + 30, 1 + lt, 0, { colorPrimero: L.magenta }) });
});
pieza('barra y boton', 'progreso y botón pulsado', (g, lt) => {
  K.sala(g, tt(lt));
  K.barra(g, 140, 820, 800, 0.35 + 0.4 * lt, { texto: `${Math.round((0.35 + 0.4 * lt) * 100)} %` });
  K.boton(g, 'Aceptar', 540, 1100, { pulso: 0 });
  K.boton(g, 'Enviar', 540, 1290, { pulso: 1, color: L.cian });
});

// ---- rótulos
pieza('titular', 'cromo, cae y lo barre el brillo', (g, lt) => { K.horizonte(g, tt(lt), { yH: 1200 }); K.titular(g, 'NOCHE', 540, 820, { tam: 230, brillo: 0.3 + lt * 0.5 }); });
pieza('cifra', 'cuenta(): 1.250 €', (g, lt) => { K.noche(g, tt(lt)); K.cifra(g, K.cuenta(lt, 0, 0.6, 0, 1250, { despues: '€' }), 540, 960, { tam: 250, max: 900 }); K.etiqueta(g, 'al mes', 540, 1200, {}); });
pieza('letrero', 'cursiva de tubo, se enciende', (g, lt) => { K.horizonte(g, tt(lt), { yH: 1250, montanas: false }); K.letrero(g, 'mañana', 540, 860, { tam: 230, u: 0.4 + lt }); });
pieza('etiqueta', 'pastilla con letra de máquina', (g, lt) => {
  K.sala(g, tt(lt));
  K.etiqueta(g, 'paso 1', 540, 760, { color: L.magenta }); K.etiqueta(g, '08:30', 540, 960, {}); K.etiqueta(g, 'nuevo', 540, 1160, { color: L.amarillo, p: 0.4 + lt });
});
pieza('flecha y nodos', 'proceso: 1 → 2 → 3', (g, lt) => {
  K.tunel(g, tt(lt), { vel: 0.4 });
  K.flecha(g, [[260, 760], [540, 700], [800, 860]], { u: 1, viaje: lt * 2 });
  K.flecha(g, [[800, 960], [560, 1120], [300, 1240]], { u: 0.6 + lt * 0.4, color: L.magenta });
  K.nodo(g, 220, 760, 80, { texto: '1' }); K.nodo(g, 840, 900, 80, { texto: '2', activo: 1, color: L.cian }); K.nodo(g, 260, 1300, 80, { texto: '3', forma: 'cuadro', color: L.amarillo });
});
pieza('barras', 'barras 3D que crecen', (g, lt) => {
  K.sala(g, tt(lt));
  const pu = K.barras(g, K.vista({ x: 540, y: 1280, escala: 120, giroY: 0.35, giroX: 0.3 }), [1.6, 2.8, 2.2, 4.4], { u: 0.5 + lt * 0.5, resalta: 3 });
  K.etiqueta(g, '+60 %', pu[3][0] - 40, pu[3][1] - 90, { color: L.amarillo });
});

// ---- la cinta
pieza('cinta', 'el letrero de la cinta (OSD)', (g, lt) => K.horizonte(g, tt(lt), { yH: 1100 }), { osd: { texto: 'PLAY ▶  SP 0:00:07' } });
pieza('transicion', "tr: 'cinta' (a mitad)", (g, lt, T, t) => {
  const antes = document.createElement('canvas'); antes.width = 1080; antes.height = 1920;
  const a = antes.getContext('2d'); K.sala(a, tt(lt)); K.titular(a, 'ANTES', 540, 900, { tam: 200 });
  K.horizonte(g, tt(lt), { yH: 1150 }); K.titular(g, 'DESPUÉS', 540, 760, { tam: 180 });
  K.barridoCinta(g, antes, 0.55, t);
});

let t0 = 0;
export const SHOTS = S.map((s) => ({ ...s, start: (t0 += 1) - 1, end: t0 }));
export const DURATION = t0;
