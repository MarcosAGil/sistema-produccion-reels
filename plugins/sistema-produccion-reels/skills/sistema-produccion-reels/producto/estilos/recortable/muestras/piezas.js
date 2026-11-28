// piezas.js: la hoja de muestras de recortable (la dibuja estilos/recortable/muestras.mjs). Cada pieza del kit es un
// «plano» de un segundo con su nombre; si añades una pieza al motor, añádele aquí su muestra.
// No es un vídeo ni un tema: cada muestra enseña una pieza sola, grande, en su pared.
import * as K from '/motor/src/kit.js';

const P = K.PAL, piezas = [];
// pieza(nombre, texto, dibuja(t0) , tm): t0 es el segundo en que empieza su plano (para aparece/avance); tm, cuándo se fotografía
const pieza = (nombre, texto, dibuja, o = {}) => piezas.push({ nombre, texto, dibuja, ...o });
const fondo = (color, pat) => { K.ponCamara(K.cam()); K.pared(color, pat); };
const titulo = (s) => K.etiqueta(s, 540, 330, 58, { rot: -0.03, clave: 'tit' + s });

pieza('formas base', 'rect, elipse, capsula, poligono + recorta', () => {
  fondo(P.crema, K.patron.cuadricula('rgba(90,130,190,0.22)', 60));
  K.recorta(K.rect(110, 560, 380, 300, 24), P.turquesa, { clave: 'f1' });
  K.recorta(K.elipse(780, 700, 190, 150), P.rosa, { clave: 'f2', cera: '#e58aa9' });
  K.recorta(K.capsula(150, 1180, 480, 980, 120), P.mostaza, { clave: 'f3', pat: K.patron.rayas('rgba(255,255,255,0.3)', 12, 34, 0.6) });
  K.recorta(K.poligono(790, 1100, 190, 5, -Math.PI / 2, 90), P.morado, { clave: 'f4' });
  K.recorta(K.poligono(560, 1400, 130, 6), P.verde, { clave: 'f5', pat: K.patron.lunares('rgba(255,255,255,0.3)', 6, 30) });
  titulo('formas base');
});
pieza('estampados', 'patron.rayas, lunares, vichy, lineas, cuadricula, veta, ondas', () => {
  fondo(P.papel);
  const pats = [[P.azul, K.patron.rayas('rgba(255,255,255,0.3)', 14, 36, 0.5)], [P.rosa, K.patron.lunares('rgba(255,255,255,0.45)', 9, 46)], [P.rojo, K.patron.vichy('rgba(255,255,255,0.35)', 22)], [P.papel, K.patron.lineas('rgba(90,130,190,0.4)', 40)], [P.menta, K.patron.cuadricula('rgba(40,90,80,0.25)', 44)], [P.madera, K.patron.veta('rgba(120,60,20,0.25)')], [P.turquesa, K.patron.ondas('rgba(255,255,255,0.35)', 40, 8)], [P.mostaza, [K.patron.rayas('rgba(255,255,255,0.2)', 30, 80), K.patron.lunares('rgba(150,90,20,0.25)', 6, 80)]]];
  pats.forEach(([c, p], i) => K.recorta(K.rect(90 + (i % 2) * 470, 470 + Math.floor(i / 2) * 290, 430, 250, 6), c, { clave: 'pt' + i, pat: p }));
  titulo('estampados');
});
pieza('paleta', 'PAL: crema, tinta y colores vivos; naranja solo el protagonista', () => {
  fondo(P.crema);
  const cs = ['tinta', 'marino', 'turquesa', 'menta', 'cielo', 'azul', 'morado', 'rosa', 'rojo', 'mostaza', 'amarillo', 'verde', 'madera', 'ladrillo', 'carbon', 'naranja'];
  cs.forEach((n, i) => { const x = 110 + (i % 4) * 225, y = 500 + Math.floor(i / 4) * 230; K.recorta(K.rect(x, y, 180, 150, 4), P[n], { clave: 'pal' + n }); K.escribe(n, x + 90, y + 196, 34, P.tinta, { alinea: 'centro' }); });
  K.subraya(560, 760, 1420, { color: P.naranja });
  titulo('paleta');
});
pieza('pared y suelo', 'pared(color, pat) + suelo(y, color, pat) + luz', () => {
  K.ponCamara(K.cam());
  K.pared(P.marino, [K.patron.rayas('rgba(255,255,255,0.045)', 30, 76), K.patron.lunares('rgba(255,225,170,0.10)', 4, 76)]);
  K.luz(300, 700, 600, 'rgba(255,224,140,0.35)');
  K.suelo(1150, P.madera, K.patron.veta('rgba(120,60,20,0.2)'));
  K.suelo(1500, P.rojo, K.patron.vichy('rgba(255,255,255,0.3)', 26), { clave: 'mantel', ondula: 10 });
  titulo('pared y suelo');
});
pieza('caras', 'cara(x, y, s, animo): sonrie, feliz, asombro, triste, atento, enfado, duda, dormido', () => {
  fondo(P.amarillo, K.patron.lunares('rgba(255,255,255,0.3)', 6, 60));
  K.ANIMOS.forEach((a, i) => { const x = 280 + (i % 2) * 520, y = 560 + Math.floor(i / 2) * 270; K.recorta(K.elipse(x, y, 110, 100), [P.rosa, P.menta, P.cielo, P.papel][i % 4], { clave: 'cb' + i }); K.cara(x, y, 1.6, a, { parpadea: false }); K.escribe(a, x, y + 160, 38, P.tinta, { alinea: 'centro' }); });
});
pieza('persona', 'persona(x, y, alto, { peinado, ropa, pose, animo })', (t0) => {
  fondo(P.cielo, K.patron.degradado('#b9d4e4', '#eaf3f8'));
  K.suelo(1300, P.verde, K.patron.rayas('rgba(255,255,255,0.12)', 4, 20, 0.3), { ondula: 20 });
  K.persona(250, 1340, 620, { peinado: 'largo', pelo: '#6b3a22', camiseta: P.rosa, pat: K.patron.lunares('rgba(255,255,255,0.4)', 6, 30), pantalon: P.marino, pose: K.POSES.saluda, animo: 'feliz', clave: 'p1' });
  K.persona(560, 1340, 680, { peinado: 'corto', camiseta: P.mostaza, pat: K.patron.rayas('rgba(255,255,255,0.3)', 10, 30), pantalon: P.tweed, piel: P.piel2, pose: K.POSES.senala, gafas: true, clave: 'p2' });
  K.persona(860, 1340, 600, { peinado: 'mono', pelo: '#2b211d', vestido: true, camiseta: P.turquesa, pat: K.patron.vichy('rgba(255,255,255,0.25)', 12), piel: P.piel3, pose: K.POSES.jarras, animo: 'duda', clave: 'p3' });
});
pieza('poses', 'POSES: quieto, saluda, senala, senalaArriba, brazosArriba, piensa, lleva, jarras, anda', () => {
  fondo(P.rosaC, K.patron.rayas('rgba(255,255,255,0.35)', 40, 110));
  K.suelo(1350, P.madera, K.patron.veta('rgba(120,60,20,0.2)'));
  K.persona(230, 1380, 560, { peinado: 'rizado', pelo: '#3a2418', camiseta: P.verde, pose: K.POSES.brazosArriba, animo: 'feliz', piel: P.piel2, clave: 'q1' });
  K.persona(540, 1380, 560, { peinado: 'flequillo', pelo: '#c8823a', camiseta: P.azul, pose: K.POSES.piensa, animo: 'duda', clave: 'q2' });
  K.persona(850, 1380, 560, { peinado: 'calvo', barba: true, pelo: '#5a4a40', camiseta: P.morado, pose: K.POSES.lleva, animo: 'atento', piel: P.piel3, clave: 'q3', lleva: (x, y) => K.caja(x, y + 70, 190, { clave: 'qcaja', etiqueta: false }) });
});
pieza('busto y mano', 'busto(x, y, s) para primeros planos; mano(x, y, s, angulo, { dedo })', () => {
  fondo(P.morado, K.patron.lunares('rgba(255,255,255,0.12)', 6, 54));
  K.busto(540, 1180, 2.2, { peinado: 'largo', pelo: '#2b211d', camiseta: P.amarillo, pat: K.patron.rayas('rgba(255,255,255,0.3)', 14, 40), animo: 'asombro', clave: 'bu' });
  K.mano(860, 700, 1.2, -2.5, { manga: P.tweed, dedo: true, clave: 'ma' });
});
pieza('chispa', 'chispa(x, y, r, { rayos, animo }): el protagonista, el único naranja', (t0) => {
  fondo(P.noche, (bb) => { const R = K.azar('st'); for (let i = 0; i < 60; i++) K.destello(R.r(bb.x0, bb.x1), R.r(bb.y0, bb.y1), R.r(4, 10), '#fff3c4'); });
  K.chispa(540, 900, 300, { rayos: 11, animo: 'feliz', clave: 'ch1' });
  K.chispa(240, 1400, 110, { rayos: 5, animo: 'sonrie', clave: 'ch2' });
  K.chispa(840, 1420, 110, { rayos: 7, animo: 'asombro', clave: 'ch3' });
});
pieza('vida de fondo', 'cable con pájaros, gato, banderines, polilla, humo, destellos', () => {
  fondo(P.mostaza, K.patron.lunares('rgba(255,255,255,0.25)', 5, 50));
  K.banderines(-20, 420, 1100, 440);
  K.cable(-30, 720, 1100, 760, 4);
  K.suelo(1250, P.madera, K.patron.veta('rgba(120,60,20,0.2)'));
  K.gato(330, 1210, 1.6);
  K.taza(760, 1110, 1.3, P.papel, { pat: K.patron.rayas(P.rojo, 8, 30), fondo: P.mostaza });
  K.polilla(700, 950, 'pm');
  K.brillos(330, 1150, 200, 4, 'gb');
});
pieza('lo que cae', "cae('nieve' | 'confeti' | 'hojas' | 'estrellas')", () => {
  fondo(P.cielo, K.patron.degradado('#b9d4e4', '#eaf3f8'));
  K.suelo(1350, P.nieve, K.patron.rayas('rgba(150,185,210,0.12)', 3, 22, 0.2), { ondula: 30 });
  K.arbol(780, 1380, 1.3, { desnudo: true });
  K.cae('nieve', 120, { caja: [-20, 0, 560, 1500] });
  K.cae('confeti', 60, { caja: [560, 0, 1100, 1500] });
});
pieza('dentro de casa', 'taza, planta, libros, reloj, lámpara, mesa', () => {
  fondo(P.turquesa, [K.patron.rayas('rgba(255,255,255,0.12)', 40, 100), K.patron.lunares('rgba(255,255,255,0.15)', 5, 100)]);
  K.reloj(250, 560, 120, 10, 10, 'r1');
  K.lampara(700, 1020, 1.2, { clave: 'l1' });
  K.mesa(540, 1100, 900);
  K.libros(250, 1076, 1.2, 'lb');
  K.taza(500, 980, 1.1, P.rosa, { pat: K.patron.lunares('rgba(255,255,255,0.4)', 6, 26), fondo: P.turquesa });
  K.planta(860, 1010, 1.0, P.mostaza, 'pl2');
  K.suelo(1400, P.maderaC, K.patron.veta('rgba(120,60,20,0.2)'));
});
pieza('fuera', 'casa, árbol, nube, sol', () => {
  fondo(P.cielo, K.patron.degradado('#a8cde4', '#e6f2f8'));
  K.sol(820, 520, 110, { cara: { animo: 'feliz' } });
  K.nube(260, 560, 1.2, { clave: 'n1' });
  K.suelo(1260, P.verde, K.patron.rayas('rgba(255,255,255,0.12)', 4, 20, 0.3), { ondula: 30 });
  K.arbol(170, 1300, 1.2, { frutas: P.rojo });
  K.casa(620, 1300, 480, 520, { cartel: 'abierto', clave: 'c1' });
});
pieza('ventana', 'ventana(x, y, w, h, fuera): un sitio dentro de otro', () => {
  fondo(P.rosa, K.patron.vichy('rgba(255,255,255,0.2)', 30));
  K.ventana(540, 820, 620, 720, (bb) => { K.pared(P.noche); K.recorta(K.elipse(760, 640, 70, 70), '#f6ecc8', { clave: 'luna' }); K.casa(420, bb.y1 + 30, 260, 380, { plano: true, color: '#0d1230', cristal: P.amarillo, puerta: false, clave: 'cv' }); }, { clave: 'v1' });
  K.suelo(1300, P.madera, K.patron.veta('rgba(120,60,20,0.2)'));
  K.gato(540, 1260, 1.3, P.carbon, 'gv');
});
pieza('cosas', 'moneda, caja (paquete), coche', () => {
  fondo(P.menta, K.patron.rayas('rgba(255,255,255,0.25)', 30, 80));
  K.moneda(260, 600, 130, {});
  K.moneda(560, 560, 110, { gira: Math.cos(K.E.TT * 4), clave: 'mg' });
  K.caja(820, 760, 260, { cara: { animo: 'feliz' }, clave: 'cj' });
  K.suelo(1280, P.carbon, K.patron.lineas('rgba(255,255,255,0.25)', 1000, 60, 6), { rasgado: 1 });
  K.coche(560, 1270, 1.5, { furgoneta: true, color: P.amarillo, anda: true });
});
pieza('pantallas', "pantalla(x, y, w, h, { tipo, dentro }) + ui.cabecera, tarjeta, boton, fila, aviso, cursor", (t0) => {
  fondo(P.morado, K.patron.lunares('rgba(255,255,255,0.12)', 6, 54));
  K.pantalla(390, 960, 500, 960, { dentro: (bb) => { const y = K.ui.cabecera(bb, 'pedidos', P.turquesa); for (let i = 0; i < 3; i++) K.ui.tarjeta(bb.x0 + 24, y + 30 + i * 170, bb.x1 - bb.x0 - 48, 140, [P.rosa, P.mostaza, P.menta][i], { clave: 'tj' + i }); K.ui.boton('pagar', (bb.x0 + bb.x1) / 2, bb.y1 - 90, 300, 100, P.verde); }, clave: 'pm' });
  K.ui.cursor(560, 1290, 1.3);
  K.pantalla(850, 620, 330, 230, { tipo: 'monitor', dentro: (bb) => { K.recorta(K.rect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0, 0), P.noche, { clave: 'mon', sombra: false }); K.barras(bb.x0 + 30, bb.y1 - 20, bb.x1 - bb.x0 - 60, 140, [3, 5, 8], {}); }, clave: 'mo' });
});
pieza('lupa', 'lupa(x, y, r, dentro): mirar lo pequeño o lo de dentro', () => {
  fondo(P.verde, K.patron.rayas('rgba(255,255,255,0.12)', 6, 30, 0.4));
  K.lupa(520, 860, 300, () => { K.pared(P.cielo, K.patron.cuadricula('rgba(40,60,120,0.2)', 50)); for (let i = 0; i < 7; i++) K.recorta(K.elipse(380 + (i % 3) * 140, 760 + Math.floor(i / 3) * 120, 50, 50), [P.rosa, P.amarillo, P.turquesa][i % 3], { clave: 'lb' + i }); K.cara(520, 880, 1.4, 'asombro'); }, { clave: 'lu' });
});
pieza('etiquetas', 'etiqueta, nota, bocadillo, subraya', (t0) => {
  fondo(P.marino, K.patron.rayas('rgba(255,255,255,0.05)', 30, 76));
  K.etiqueta('una etiqueta\nen dos líneas', 540, 520, 64, { clave: 'e1' });
  K.nota('nota\nadhesiva', 280, 900, 300, { rot: -0.06 });
  K.nota('otra', 800, 860, 240, { fondo: P.rosa, rot: 0.08 });
  K.busto(260, 1480, 1.2, { camiseta: P.verde, clave: 'bb', animo: 'feliz', peinado: 'flequillo', pelo: '#c8823a' });
  K.bocadillo('¡hola!', 680, 1170, 380, 1300, { tam: 70 });
});
pieza('letras recortadas', 'recortadas(texto, x, y, tam, { colores, fichas, t0 }): títulos', (t0) => {
  fondo(P.rosa, K.patron.lunares('rgba(255,255,255,0.3)', 6, 46));
  K.recortadas('TÍTULO', 540, 720, 190, { colores: [P.amarillo, P.turquesa, P.papel, P.morado, P.azul, P.verde], clave: 'rt1' });
  K.recortadas('en fichas', 540, 1060, 120, { fichas: true, colores: [P.papel, P.crema], clave: 'rt2' });
  K.recortadas('saltan de una en una', 540, 1300, 64, { colores: [P.marino], t0: t0, paso: 0.03, clave: 'rt3' });
}, { tm: 0.9 });
pieza('cifra', 'cifra(valor, x, y, tam, { t0, d, antes, despues }) cuenta hasta su valor', (t0) => {
  fondo(P.turquesa, K.patron.cuadricula('rgba(255,255,255,0.12)', 60));
  K.cifra(1250, 540, 860, 230, { despues: ' €', colores: [P.amarillo], clave: 'c1' });
  K.cifra(37, 540, 1220, 200, { t0, d: 0.6, despues: ' %', colores: [P.papel, P.rosa], clave: 'c2' });
}, { tm: 0.8 });
pieza('flechas e hilos', 'flecha(x1, y1, x2, y2, { comba, frac }), hilo(puntos), chincheta', (t0) => {
  fondo(P.crema, K.patron.cuadricula('rgba(90,130,190,0.22)', 60));
  K.nota('antes', 250, 560, 240, { fondo: P.menta });
  K.nota('después', 820, 1260, 260, { fondo: P.amarillo });
  K.flecha(330, 720, 760, 1100, { comba: -180, clave: 'fa' });
  K.flecha(150, 1450, 600, 1450, { color: P.azul, grosor: 28, frac: K.avance(t0, 0.6), clave: 'fb' });
  K.hilo([[700, 450], [880, 620], [960, 800]], { clave: 'h1' });
}, { tm: 0.8 });
pieza('barras', 'barras(x, y, w, h, valores, { nombres, cifras, t0 })', (t0) => {
  fondo(P.cielo, K.patron.cuadricula('rgba(40,60,120,0.12)', 60));
  K.barras(140, 1300, 800, 700, [12, 30, 48, 75], { nombres: ['uno', 'dos', 'tres', 'cuatro'], cifras: true, t0, unidad: '' });
}, { tm: 0.95 });
pieza('tarta', 'tarta(x, y, r, partes, { sale })', () => {
  fondo(P.amarillo, K.patron.rayas('rgba(255,255,255,0.25)', 30, 80, 0.4));
  K.tarta(540, 920, 330, [45, 30, 25], { sale: 0 });
  K.etiqueta('la parte\nque importa', 300, 1420, 56, { rot: 0.03 });
});
pieza('pasos', 'pasos(puntos, { nombres, tiempos }): un proceso', (t0) => {
  fondo(P.menta, K.patron.rayas('rgba(255,255,255,0.25)', 26, 70));
  K.pasos([[250, 540], [800, 760], [290, 1020], [780, 1260]], { r: 90, tamNombre: 52, nombres: ['pide', 'prepara', 'envía', 'llega'], tiempos: [t0, t0 + 0.15, t0 + 0.3, t0 + 0.45] });
}, { tm: 0.95 });
pieza('insignia y marcas', "insignia(texto, x, y, r), marca('si' | 'no', x, y, r)", () => {
  fondo(P.papel, K.patron.lineas('rgba(90,130,190,0.35)', 60));
  K.insignia('¡nuevo!', 540, 640, 200, {});
  K.marca('si', 300, 1150, 140);
  K.marca('no', 780, 1150, 140);
});
pieza('ventana rasgada', 'ventanaRasgada(puntos, clave, dentro): otro sitio dentro de este', () => {
  fondo(P.mostaza, K.patron.lunares('rgba(255,255,255,0.25)', 5, 50));
  K.ventanaRasgada(K.elipse(540, 900, 360, 420, 0, 44), 'vr', () => { K.pared(P.noche); K.cae('estrellas', 50, { caja: [100, 400, 980, 1400] }); K.chispa(540, 950, 180, { rayos: 9, animo: 'feliz', clave: 'vrc' }); });
});
// las transiciones: un plano de antes (con tr) y el de después, fotografiado a mitad de la transición
const antes = (color, pat) => () => { fondo(color, pat); K.recortadas('A', 540, 1050, 520, { colores: [P.papel], clave: 'trA' + color }); };
const despues = (color, pat) => () => { fondo(color, pat); K.recortadas('B', 540, 1050, 520, { colores: [P.amarillo], clave: 'trB' + color }); };
pieza('', '', antes(P.azul, K.patron.rayas('rgba(255,255,255,0.12)', 20, 60)), { tr: 'rasgado', oculta: true });
pieza('transición rasgado', "tr: 'rasgado': la hoja se rompe", despues(P.rosa, K.patron.lunares('rgba(255,255,255,0.3)', 6, 46)), { tm: 0.25 });
pieza('', '', antes(P.verde), { tr: 'ventana', foco: [540, 900], oculta: true });
pieza('transición ventana', "tr: 'ventana': se abre un agujero", despues(P.morado, K.patron.lunares('rgba(255,255,255,0.15)', 6, 46)), { tm: 0.35 });
pieza('', '', antes(P.mostaza), { tr: 'deslizar', oculta: true });
pieza('transición deslizar', "tr: 'deslizar': entra una hoja", despues(P.turquesa), { tm: 0.2 });

export const SHOTS = piezas.map((p, i) => ({
  nombre: p.nombre, texto: p.texto, tr: p.tr, foco: p.foco, tm: p.tm ?? 0.5, oculta: !!p.oculta,
  start: i, end: i + 1, dibuja: (lt, T, t) => p.dibuja(t - lt),
}));
export const DURATION = SHOTS.length;
