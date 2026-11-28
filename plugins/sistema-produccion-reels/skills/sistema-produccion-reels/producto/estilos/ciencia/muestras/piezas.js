// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. Una pieza nueva en el kit, una
// muestra nueva aquí. Los ejemplos mezclan temas a propósito: el kit no es de ninguno.
import * as F from '/motor/src/piezas.js';

const C = F.PAL;
const L = [];
const pieza = (nombre, texto, dibuja) => L.push({ nombre, texto, dibuja });
const quieta = (mundo, encima, fondo) => (lt) => F.cuadro(F.cam(540, 960, 1), () => mundo(lt + 2), () => (encima ? encima(lt + 2) : []), fondo);

pieza('título', 'titulo(lineas, x, y, t, { dice })', quieta(() => [F.colinas(1300, { colores: ['#8fe0a8', '#46c47f', '#23a165'] })],
  (t) => [F.titulo([{ texto: 'Tu frase uno', tam: 72 }, { texto: 'PALABRA', tam: 140, color: C.amarillo }, { texto: 'dicha palabra a palabra', tam: 62, dice: [2.3, 2.5, 3.2, 9] }], 540, 560, t)], F.FONDOS.cielo));
pieza('rellenos', 'mancha, circulo, caja, vidrio, volumen', quieta(() => [
  F.mancha(F.P.curva([[180, 520], [420, 470], [460, 700], [300, 800], [140, 700]]), C.coral, { k: 30, h: 10 }),
  F.circulo(760, 620, 150, C.verde), F.caja(140, 960, 330, 260, 50, C.violeta),
  F.vidrio(F.P.rrect(620, 930, 300, 330, 40), { reflejo: [[660, 980], [660, 1200]] }),
  F.volumen(300, 1420, 480, 200, 140, C.ambar, { r: 14 }),
  F.texto('mancha', 300, 860, { tam: 36, borde: C.marino }), F.texto('vidrio', 770, 1310, { tam: 36, borde: C.marino }), F.texto('volumen', 540, 1700, { tam: 36, borde: C.marino }),
], null, F.FONDOS.turquesa));
pieza('caras', 'cara(x, y, s, { animo, mira })', quieta(() => F.ANIMOS.slice(0, 9).map((a, i) => [F.circulo(240 + (i % 3) * 300, 620 + Math.floor(i / 3) * 360, 120, C.ambar), F.cara(240 + (i % 3) * 300, 630 + Math.floor(i / 3) * 360, 1.6, { animo: a }),
  F.texto(a, 240 + (i % 3) * 300, 790 + Math.floor(i / 3) * 360, { tam: 34, peso: 800 })]), null, F.FONDOS.violeta));
pieza('con cara', 'conCara(d, color, cx, cy, s)', quieta((t) => [F.foco(540, 980, 400, '#fff', 0.14),
  F.conCara(F.P.estrella(330, 760, 190, 5, 0.52), C.amarillo, 330, 790, 1.3, { animo: 'chula', k: 30 }),
  F.conCara(F.P.corazon(760, 820, 160), C.rosa, 760, 800, 1.3, { animo: 'contenta', k: 30 }),
  F.conCara(F.P.rrect(330, 1120, 400, 330, 70), C.cielo, 530, 1290, 2, { animo: 'guiño', k: 40 })], null, F.FONDOS.magenta));
pieza('persona', 'persona(x, y, s, { peinado, brazos, piernas })', quieta(() => [F.suelo(1500, '#ffd9a8'),
  F.persona(330, 1520, 1.75, { peinado: 'melena', animo: 'contenta', brazos: [[30, 20], [150, 40]], camiseta: C.verde }),
  F.persona(780, 1520, 1.75, { peinado: 'corto', gafas: true, barba: true, animo: 'sonrie', camiseta: C.coral, piel: C.piel2, brazos: [[20, 90], [10, 10]], piernas: [8, -8] })], null, F.FONDOS.casa));
pieza('busto', 'busto(x, y, s, { mano })', quieta((t) => [F.foco(540, 980, 430, '#fff', 0.2),
  F.busto(540, 900, 2.5, { peinado: 'coleta', pelo: C.pelo2, animo: 'o', mira: [0.7, -0.3], camiseta: C.morado, mano: { x: 150, y: 60, dibuja: () => F.movil(0, -70, 200, { fondo: C.cielo }) } })], null, F.FONDOS.calido));
pieza('rótulos', 'rotulo(str, x, y, ax, ay) · pastilla · cartel', quieta((t) => [F.casa(620, 1450, 1.6, { luz: 0.6 })],
  () => [F.rotulo('el tejado', 270, 700, 560, 880, { fondo: C.coral, tam: 52 }), F.rotulo('dos\nventanas', 260, 1160, 440, 1180, { fondo: C.azul, tam: 50 }),
    F.cartel('cartel', 760, 560, { tam: 70 })], F.FONDOS.cielo));
pieza('cifras', 'contador, barras, anillo', quieta((t) => [], (t) => [F.contador(8357000, 540, 420, { tam: 100, borde: C.amarillo }),
  F.barras([{ valor: 30, etiqueta: 'ene' }, { valor: 55, etiqueta: 'feb' }, { valor: 80, etiqueta: 'mar' }, { valor: 120, etiqueta: 'abr' }], 140, 1100, 520, 480, { cara: 3, unidad: '' }),
  F.anillo(820, 1450, 150, 0.68, { sub: 'lleno', color: C.lima })], F.FONDOS.violeta));
pieza('iconos', 'iconos(n, x, y, cols, paso, dibuja, { marcados })', quieta(() => [], () => [
  F.iconos(10, 220, 760, 5, 160, (x, y, m) => F.circulo(x, y, 58, m ? C.coral : '#ffffff', { opacidad: m ? 1 : 0.55 }) + (m ? F.cara(x, y + 4, 0.7, { animo: 'susto', base: C.coral }) : ''), { marcados: 3 }),
  F.cartel('3 de cada 10', 540, 1200, { tam: 80, tal: true })], F.FONDOS.noche));
pieza('flecha, cota, lupa', 'flecha(pts), cota(), lupa(cx, cy, r, dentro)', quieta((t) => [F.planta(330, 1480, 520, { t }),
  F.flecha([[140, 640], [200, 820], [260, 980]], { w: 28 }), F.cota(620, 1480, 620, 960, '52 cm', { lx: 0 }),
  F.lupa(760, 720, 200, () => [F.circulo(-40, 30, 90, C.verde), F.puntos(14, [-200, -200, 400, 400], t, { color: C.lima, r: [8, 16] })], { desde: [380, 1060], fondo: C.bosque })], null, F.FONDOS.turquesa));
pieza('marcas', 'marca(tipo, x, y, r), chispas()', quieta(() => ['si', 'no', 'alerta', 'mas', 'rayo', 'corazon', 'estrella', 'reloj', 'euro', 'pregunta', 'menos'].map((m, i) => [F.marca(m, 220 + (i % 3) * 320, 560 + Math.floor(i / 3) * 300, 100),
  F.texto(m, 220 + (i % 3) * 320, 700 + Math.floor(i / 3) * 300, { tam: 32, peso: 800 })]).concat([F.chispas(860, 1460, 0.45, { r: 150 })]), null, F.FONDOS.violeta));
pieza('móvil', 'movil(x, y, h, { pantalla })', quieta((t) => [F.brillo(540, 960, 600, '#fff', 0.25),
  F.movil(540, 980, 1100, { inclina: -6, fondo: '#f4f2ff', pantalla: (w, h) => [F.el('rect', { x: 0, y: 0, width: w, height: 150, fill: C.morado }),
    F.lineas(50, 220, w - 100, 4, {}), F.boton('Aceptar', w / 2, h - 200, { tam: 44, fondo: C.verde }), F.aviso('Aviso', w / 2, 650, { ancho: w - 60, icono: 'si' })] })], null, F.FONDOS.turquesa));
pieza('portátil e interfaz', 'portatil, ventana, cursor, progreso', quieta((t) => [F.mesa(540, 1350, 860),
  F.portatil(540, 1310, 760, { fondo: '#e9e6ff', pantalla: (w, h) => [F.ventana(40, 40, w - 80, h - 80, { titulo: 'ventana', color: C.azul,
    dentro: (vw, vh) => [F.lineas(40, 40, vw - 80, 3, {}), F.progreso(40, vh - 90, vw - 200, 0.7, { color: C.verde, fondo: '#e4e0f7' }), F.interruptor(vw - 90, vh - 66, 90, 1)] })] }),
  F.cursor(720, 1060, { clic: 0.4 })], null, F.FONDOS.noche));
pieza('objetos de casa', 'mesa, moneda, monedas, bombilla, planta', quieta((t) => [F.suelo(1500, '#ffcf9e'),
  F.bombilla(300, 900, 460, { luz: 1, t, cara: true }), F.moneda(800, 700, 150, { cara: true, animo: 'chula' }),
  F.monedas(780, 1480, 110, 7), F.planta(300, 1500, 420, { t })], null, F.FONDOS.casa));
pieza('casa y paisaje', 'casa(), sol(), nube(), colinas(), arbol()', quieta((t) => [F.sol(840, 520, 90, { t, cara: true }), F.nube(300, 620, 0.6, { t, cara: true }),
  F.colinas(1250, { arboles: true }), F.casa(560, 1460, 1.3, { cara: true }), F.arbol(180, 1560, 2.2)], null, F.FONDOS.cielo));
pieza('gota y luz', 'gota(x, y, r, { color }), brillo(), rayos()', quieta((t) => [F.rayos(540, 960, 200, 620, 14, '#ffffff', t * 10, 0.18), F.brillo(540, 960, 420, '#fff2b0', 0.5),
  F.gota(540, 1020, 200, { cara: true, animo: 'sonrie', color: C.ambar })], null, F.FONDOS.atardecer));
pieza('procesos', 'paso, enlace, camino, engranaje', quieta((t) => [
  F.camino([[120, 1560], [380, 1450], [600, 1600], [960, 1460]], { t, recorrido: 0.55 }),
  F.paso(260, 620, 130, { numero: 1, color: C.azul, hecho: 1, etiqueta: 'pide', dentro: () => F.marca('mas', 0, 0, 60, { suelto: true, color: '#fff' }) }),
  F.enlace(260, 620, 130, 800, 820, 130),
  F.paso(800, 820, 130, { numero: 2, color: C.coral, etiqueta: 'prepara', dentro: () => F.engranaje(0, 0, 80, 9, t * 40, { color: '#fff' }) }),
  F.enlace(800, 820, 130, 380, 1180, 130, { curva: -0.3 }),
  F.paso(380, 1180, 130, { numero: 3, color: C.verde, etiqueta: 'llega', dentro: () => F.marca('si', 0, 0, 70, { suelto: true, color: '#fff' }) })], null, F.FONDOS.violeta));
pieza('medir', 'balanza(), cubo(), regla(), cronometro()', quieta(() => [F.balanza(480, 1000, 10, (px, py) => F.moneda(px, py - 60, 55), (px, py) => F.monedas(px, py, 60, 4)),
  F.cubo(720, 1350, 160, { rejilla: 3, rp: 1 }), F.regla(140, 1560, 800, 10), F.cronometro(860, 470, 100, 12)], null, F.FONDOS.noche));
pieza('suelos', "suelo(y, color, { textura: 'tablas' | 'veta' | 'baldosas' | 'cesped' })", quieta((t) => [
  F.suelo(420, '#d98a4e', { textura: 'tablas' }), F.suelo(800, '#e0a066', { textura: 'veta', sombra: 0.3 }),
  F.suelo(1180, '#9fc4ff', { textura: 'baldosas' }), F.suelo(1560, '#5cc46f', { textura: 'cesped' }),
  ['tablas', 'veta', 'baldosas', 'cesped'].map((n, i) => F.texto(n, 540, 600 + i * 380, { tam: 50, borde: C.marino }))], null, F.FONDOS.casa));
pieza('pared, ventana, mueble', 'pared, ventanal, cuadroPared, mueble, silla, tabla', quieta((t) => [
  F.pared(1380, { textura: 'rayas' }), F.ventanal(110, 560, 300, 360, { t, cortina: C.coral }), F.cuadroPared(500, 600, 200, 150, { rot: -3 }),
  F.suelo(1380, '#c97a48', { textura: 'tablas', reflejo: 640 }),
  F.mueble(720, 1400, 400, 700, { baldas: 3, puertas: 2, cara: true, animo: 'sonrie' }), F.silla(250, 1420, 1.1),
  F.tabla(300, 1540, 420, 40, -4), F.tabla(330, 1495, 380, 40, 3)], null, F.FONDOS.casa));
pieza('líquido', 'liquido(y, t, { color, x0, x1, fondo }) · ..., { delante: true }', quieta((t) => {
  const vaso = F.P.trapecio(540, 620, 1500, 620, 500);
  return [F.mesa(540, 1500, 900), F.liquido(860, t, { color: C.cielo, x0: 245, x1: 835, fondo: 1490 }),
    F.en(540, 880 + F.flota(t, 8, 0.6), 1, 6, F.circulo(0, 0, 120, '#c8efff', { cara: true }) + F.cara(0, -50, 1.1, { animo: 'contenta', base: '#c8efff' })),
    F.liquido(864, t, { color: C.cielo, x0: 245, x1: 835, fondo: 1490, delante: true }),
    F.vidrio(vaso, { reflejo: [[290, 700], [320, 1400]] })];
}, null, F.FONDOS.turquesa));
pieza('mano', "mano(x, y, s, { gesto, desde, manga })", quieta(() => [
  F.mano(300, 640, 1, { gesto: 'señala', desde: 60, manga: C.coral }), F.mano(780, 760, 1, { gesto: 'abierta', desde: 90, manga: C.verde, piel: C.piel2 }),
  F.mano(330, 1250, 1, { gesto: 'pulsa', desde: 0, manga: C.morado, piel: C.piel3 }), F.mano(780, 1300, 1, { gesto: 'puño', desde: 120, manga: C.cielo }),
  F.marca('si', 300, 600, 30, { p: 0 })], null, F.FONDOS.violeta));
pieza('persona que señala', "persona(x, y, s, { apunta: [x, y] }) · cara({ disco })", quieta((t) => [F.suelo(1500, '#e9a46a', { textura: 'tablas' }),
  F.persona(300, 1500, 1.6, { apunta: [720, 900 + 120 * Math.sin(t * 2)], animo: 'contenta', mira: [1, -0.4], camiseta: C.verde, mangas: 'cortas', peinado: 'moño', piel: C.piel2 }),
  F.marca('estrella', 720, 900 + 120 * Math.sin(t * 2), 60),
  F.engranaje(780, 1300, 170, 11, t * 30, { color: C.ambar }), F.cara(780, 1300, 0.95, { animo: 'chula', disco: '#fff1c2' })], null, F.FONDOS.casa));
pieza('teclado y consola', "consola(x, y, w, h, lineas) · teclado(x, y, w, { destaca: 'intro' }) · tecla", quieta((t) => [
  F.consola(90, 470, 900, 500, [{ texto: 'ordena las fotos' }, { texto: 'fotos en sus carpetas', color: C.lima }, { texto: 'hecho', color: '#c4b5ff' }], { t, titulo: 'consola' }),
  F.teclado(540, 1250, 920, { destaca: 'intro', pulsa: 0.5 }),
  (() => { const k = F.teclasDe(540, 1250, 920).find((q) => q.nombre === 'intro'); return F.mano(k.x, k.y - 10, 0.7, { gesto: 'pulsa', desde: 70, manga: C.coral }); })()], null, F.FONDOS.noche));
pieza('carpetas y fotos', "carpeta(x, y, w, { parte, abre }) · foto(x, y, w, h) · vuela()", quieta((t) => {
  const k = (t * 0.6) % 1, [x, y, r, s2] = F.vuela([300, 700, -20, 1], [700, 1150, 0, 0.6], k, { arco: 200 });
  return [F.foto(260, 640, 300, 230, { rot: -6 }), F.foto(330, 900, 300, 230, { variante: 2, rot: 5 }),
    F.carpeta(700, 1200, 420, { parte: 'atras', abre: 1 }), F.en(x, y, s2, r, F.foto(0, 0, 300, 230, { variante: 1 })),
    F.carpeta(700, 1200, 420, { parte: 'delante', abre: 1, nombre: 'viajes', cara: true, animo: 'o' })];
}, null, F.FONDOS.turquesa));
pieza('cambios', "fantasma(d) · transforma(a, b, k, { centro }) · moneda({ tumbada })", quieta((t) => {
  const d0 = F.P.rrect(140, 520, 260, 260, 50), d1 = F.P.rrect(105, 485, 330, 330, 60);
  return [F.mancha(d1, C.cielo, { k: 40, h: 14 }), F.fantasma(d0, { t, color: C.amarillo }), F.texto('fantasma', 270, 900, { tam: 44, borde: C.marino }),
    F.transforma(F.gota(780, 700, 110, { color: C.azul }), F.mancha(F.P.estrella(780, 640, 150, 6, 0.6), '#c8efff', { k: 30, h: 10 }), 0.6, { centro: [780, 640] }),
    F.texto('transforma', 780, 900, { tam: 44, borde: C.marino }),
    [0, 0.35, 0.7, 1].map((k, i) => F.moneda(180 + i * 240, 1250, 100, { tumbada: k })), F.texto('moneda tumbada 0 a 1', 540, 1450, { tam: 44, borde: C.marino })];
}, null, F.FONDOS.violeta));
pieza('medidas en pantalla', 'las zonas y el tamaño de verdad de las piezas', (lt) => F.cuadro(F.cam(540, 960, 1), () => [
  F.suelo(1300, '#e9a46a', { textura: 'veta' }),
  F.el('rect', { x: 0, y: 0, width: 1080, height: 270, fill: '#000', opacity: 0.35 }), F.el('rect', { x: 0, y: 1440, width: 1080, height: 480, fill: '#000', opacity: 0.35 }),
  F.el('rect', { x: 950, y: 1050, width: 130, height: 390, fill: '#000', opacity: 0.35 }),
  F.el('rect', { x: 0, y: 270, width: 1080, height: 350, fill: C.amarillo, opacity: 0.18 }), F.el('rect', { x: 0, y: 1318, width: 1080, height: 96, fill: C.coral, opacity: 0.35 }),
  F.el('rect', { x: 297, y: 640, width: 486, height: 670, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '20 14' }),
  F.persona(170, 1300, 1.5, { animo: 'sonrie', camiseta: C.cielo }), F.circulo(540, 990, 240, C.rosa, { opacidad: 0.85 }),
  F.moneda(870, 1180, 70), F.moneda(870, 900, 120),
  F.texto('título: y 270 a 620', 540, 330, { tam: 44, borde: C.marino }), F.texto('cosa principal: y 640 a 1310', 540, 690, { tam: 44, borde: C.marino }),
  F.texto('486 = 45 % del ancho', 540, 1240, { tam: 44, borde: C.marino }), F.texto('subtítulo 1318 a 1414', 540, 1366, { tam: 44, borde: C.marino }),
  F.texto('persona 1,5', 170, 560, { tam: 44, borde: C.marino }), F.texto('r 240', 540, 990, { tam: 52, borde: C.marino }),
  F.texto('r 120', 870, 760, { tam: 44, borde: C.marino }), F.texto('r 70', 870, 1080, { tam: 44, borde: C.marino }),
  F.texto('lo tapa Instagram', 540, 1560, { tam: 44, borde: C.marino })], () => [], F.FONDOS.cielo));
pieza('fondos', 'FONDOS.cielo, noche, violeta, magenta...', (lt) => {
  const n = Object.keys(F.FONDOS), h = 1920 / n.length;
  return n.map((k, i) => {
    const [defs, url] = F.degradado(F.FONDOS[k], false);
    return defs + F.el('rect', { x: 0, y: i * h, width: 1080, height: h, fill: url }) + F.texto(k, 540, i * h + h / 2, { tam: 64, borde: C.marino });
  }).join('');
});

export const SHOTS = L.map((p, i) => ({ nombre: p.nombre, texto: p.texto, start: i, end: i + 1, dibuja: p.dibuja }));
export const DURATION = SHOTS.length;
