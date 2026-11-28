// piezas.js: una muestra por pieza del kit, para muestras.jpg (la hace ../muestras.mjs). Cada muestra es un plano de
// un segundo; se fotografía en su medio segundo. Los textos de las muestras son de ejemplo y de temas distintos a
// propósito: ninguno es del kit. Si añades una pieza al kit, añádele aquí su muestra.
import * as K from '/motor/src/kit.js';

const C = K.col, W = K.cols;
const muestra = [];
const pon = (nombre, texto, fn, senal = 'rojo') => muestra.push({ nombre, texto, fn, senal });
let actual = 0;   // el número de la muestra que se dibuja (lo pone SHOTS): así las marcas cuadran aunque se añadan piezas
const base = (g, n, t) => { K.papel(g); K.rejilla(g); K.marcas(g, { t, izq: String(actual).padStart(2, '0') + ' / ' + String(muestra.length).padStart(2, '0') }); };

pon('papel y rejilla', 'papel liso, 6 columnas, marcas', (g, t) => { K.papel(g); K.rejilla(g, { base: true }); K.marcas(g, { t, izq: '01 / ' + muestra.length, pie: 'columna 136 · calle 24 · base 24' }); K.marca(g, 'col 1', C(0), 1000, { color: 'tinta' }); K.marca(g, 'col 6', C(5), 1000, { color: 'tinta' }); });
pon('paleta', 'papel, tinta, grises y 4 señales', (g, t) => {
  base(g, 2, t);
  [['tinta', '#111111'], ['gris3', '#77736B'], ['gris2', '#C8C4BA'], ['gris1', '#E2DFD7']].forEach(([n, h], i) => { K.bloque(g, C(0), 620 + i * 100, W(3), 80, { color: n }); K.marca(g, `${n} ${h}`, C(3) + 24, 670 + i * 100, { color: 'tinta' }); });
  Object.entries(K.SENALES).forEach(([n, h], i) => { K.bloque(g, C(0) + i * 240, 1060, 216, 216, { color: h }); K.marca(g, n, C(0) + i * 240, 1316, { color: 'tinta' }); });
  K.nota(g, 'una sola señal por vídeo', C(0), 1400, { ancho: W(3) });
});
pon('palabra', 'palabra({ ancho }): la letra es la imagen', (g, t) => { base(g, 3, t); K.palabra(g, 'Precio', C(0), 1040, { ancho: W(6) }); K.bloque(g, C(0), 1080, W(2), 40, { color: 'senal' }); K.nota(g, 'ajustada a las 6 columnas', C(0), 1220, { ancho: W(3) }); });
pon('entra y sale', 'u: sube de su base; cascada', (g, t) => { base(g, 4, t); K.palabra(g, 'Llega', C(0), 820, { ancho: W(5), u: 0.55 }); K.palabra(g, 'Letra', C(0), 1180, { ancho: W(5), u: 0.7, cascada: 0.18 }); K.marca(g, 'u 0.55', C(5), 820, { color: 'senal' }); K.marca(g, 'cascada', C(5), 1180, { color: 'senal' }); });
pon('pila', 'pila(): líneas al mismo ancho', (g, t) => { base(g, 5, t); K.pila(g, ['menos', 'pasos', 'más ventas'], C(0), 600, W(6), { colores: ['tinta', 'tinta', 'senal'] }); });
pon('titular y nota', 'titular(), nota(), marca()', (g, t) => { base(g, 6, t); K.titular(g, 'Una frase en rótulo, alineada a la izquierda.', C(0), 760, { tam: 84, max: W(6), marca: 'rótulo' }); K.nota(g, 'Nota pequeña con su filete', C(0), 1120, { ancho: W(3) }); K.marca(g, 'fig. 06 · 1:1', C(4), 1120, { color: 'tinta' }); });
pon('cifra', 'cifra(): escalones, unidad a 0,62, altoMax', (g, t) => { base(g, 7, t); K.cifra(g, C(0), 1120, { hasta: 38, despues: '%', ancho: W(5), altoMax: 480, k: 1 }); K.cifra(g, C(0), 1360, { desde: 1, hasta: 365, antes: '€', tam: 160, k: 0.04 }); K.marca(g, 'contando: «1» a la izquierda', C(3), 1300, { color: 'tinta' }); K.nota(g, 'de los pedidos llegan tarde', C(3), 1380, { ancho: W(3), color: 'tinta' }); }, 'naranja');
pon('llenado', 'llenado(): de contorno a lleno, barrido', (g, t) => { base(g, 0, t); K.llenado(g, 'Carga', C(0), 900, { ancho: W(6), k: 0.55 }); K.llenado(g, 'Vacía', C(0), 1300, { ancho: W(4), k: 0.4, desde: 'izq', linea: false }); K.marca(g, 'k 0.55 · desde abajo', C(0), 960, { color: 'tinta' }); });
pon('espaciado', 'palabra({ espaciado, max }): se abre', (g, t) => { base(g, 0, t); K.palabra(g, 'Junto', C(0), 860, { ancho: W(4) }); K.palabra(g, 'Junto', C(0), 1180, { tam: K.mide(g, 'Junto', { ancho: W(4) }).tam, espaciado: 0.34, max: W(6) }); K.filete(g, C(6), 600, C(6), 1300, { color: 'senal', grosor: 4 }); K.marca(g, 'max: no pasa de aquí', C(3), 1260, { color: 'tinta' }); });
pon('partida', 'partida(): la palabra se rompe', (g, t) => { base(g, 8, t); K.partida(g, 'Rotura', C(0) + 60, 1060, { ancho: W(5), abre: 120, u: 0.75 }); });
pon('dentro de letra', 'dentroDeLetra(): la letra es ventana', (g, t) => {
  base(g, 9, t);
  K.dentroDeLetra(g, 'Casa', C(0), 1200, { ancho: W(6) }, (g) => { K.bloque(g, 0, 0, 1080, 1920, { color: 'senal' }); for (let i = 0; i < 14; i++) K.bloque(g, 0, 640 + i * 44, 1080, 14, { color: 'tinta' }); K.persona(g, 700, 1200, 520, { color: 'papel', pose: 'anda', fase: 0.2 }); });
});
pon('dintel', 'dintel(): la palabra sostiene', (g, t) => { base(g, 10, t); K.suelo(g, C(0), C(6), 1300); K.dintel(g, 'Equipo', C(0), 1300, W(6), 420); K.persona(g, 540, 1300, 360, { color: 'senal' }); });
pon('dintel torcido', 'dintel({ altos, cascada }): se monta', (g, t) => { base(g, 0, t); K.suelo(g, C(0), C(6), 1000); K.dintel(g, 'Monta', C(0), 1000, W(3), 200, { uPalabra: 0.6, cascada: 0.25 }); K.marca(g, 'cascada', C(4), 980, { color: 'tinta' }); K.suelo(g, C(0), C(6), 1380); K.dintel(g, 'Torcido', C(0), 1380, W(4), 240, { altos: [240, 170] }); K.marca(g, 'altos [240, 170]', C(4) + 30, 1360, { color: 'tinta' }); });
pon('columna y cuelga', 'columna(), cuelga()', (g, t) => { base(g, 11, t); K.suelo(g, C(0), C(6), 1380); K.columna(g, 'Soporte', C(0), 1380, 820); K.cuelga(g, 'Deuda', C(2) + 40, 1100, 560, { ancho: W(4) - 40 }); });
pon('fluido y sumergida', 'fluido(), sumergida(), rayado()', (g, t) => { base(g, 0, t); K.fluido(g, -40, 1120, 1000, 1500, { t }); K.sumergida(g, 'Flota', C(0), 1100, 1000, { ancho: W(5) }); K.marca(g, 'nivel', C(5), 980, { color: 'tinta' }); K.marco(g, C(4), 600, 200, 200, { relleno: 'hoja' }); K.rayado(g, C(4) + 6, 606, 188, 188, { tipo: 'solido' }); K.marca(g, 'rayado sólido', C(4), 840, { color: 'tinta' }); });
pon('muro y calada', 'muro(): segunda voz; calada()', (g, t) => { K.papel(g); K.muro(g, 'ruido', { t, tam: 170, filas: 6, y0: 540 }); K.calada(g, 'Señal', C(1), 1060, { tam: 300, fondo: 'senal' }); });
pon('formas', 'bloque, filete, barra, círculo', (g, t) => { base(g, 13, t); K.bloque(g, C(0), 620, W(3), W(3), { color: 'tinta' }); K.circulo(g, C(4) + 68, 760, 150, { color: 'senal' }); K.filete(g, C(0), 1080, C(6), 1080); K.barra(g, C(0), 1200, C(4), 1200); K.circulo(g, C(5) + 68, 1260, 80, { aro: 18 }); K.triangulo(g, [[C(0), 1400], [C(2), 1400], [C(0), 1280]], { color: 'gris2' }); });
pon('flecha', 'flecha(): tramos rectos, punta maciza', (g, t) => { base(g, 14, t); K.flecha(g, [[C(0), 700], [C(4), 700], [C(4), 1000], [C(1), 1000], [C(1), 1300]], { u: 1 }); K.flecha(g, [[C(2), 1320], [C(5), 1320]], { color: 'senal', grosor: 30 }); });
pon('cuchilla y tacha', 'cuchilla(): se borra; tacha()', (g, t) => { base(g, 15, t); K.cuchilla(g, 0.62, 860, (g) => K.palabra(g, 'Gasto', C(0), 940, { ancho: W(5) })); K.palabra(g, 'Extra', C(0), 1340, { ancho: W(4) }); K.tacha(g, C(0) - 20, 1340, C(4) + 20, 1120); });
pon('barras', 'barras(): pocas, anchas, con masa', (g, t) => { base(g, 16, t); K.barras(g, [{ valor: 12, nombre: 'ene' }, { valor: 18, nombre: 'feb' }, { valor: 31, nombre: 'mar', marca: true }], C(0), 1320, W(6), 620); });
pon('porción y unidades', 'porcion(), unidades()', (g, t) => { base(g, 17, t); K.porcion(g, C(0), 800, W(6), { parte: 0.27, nombre: 'parte', resto: 'el resto', tamCifra: 200 }); K.unidades(g, C(0), 1060, { filas: 3, columnas: 10, marcados: 4, lado: 72 }); }, 'verde');
pon('unidades llenas', 'unidades({ total, llenas, ancho })', (g, t) => { base(g, 0, t); const r = K.unidades(g, C(0), 600, { filas: 16, columnas: 24, total: 365, llenas: 250, marcados: 1, ancho: W(6) }); K.cifra(g, C(0), r.y1 + 260, { hasta: 250, k: 1, tam: 220, despues: 'de 365', unidad: 0.3, colorUnidad: 'gris3' }); }, 'verde');
pon('comparar', 'comparar(): antes | después', (g, t) => { base(g, 18, t); K.comparar(g, { valor: 9, despues: 'h', nombre: 'antes' }, { valor: 2, despues: 'h', nombre: 'después', marca: true }, { y: 1100, tam: 380 }); });
pon('proceso', 'proceso(): pasos numerados', (g, t) => { base(g, 19, t); K.proceso(g, ['Pedir', 'Preparar', 'Entregar'], { activo: 1, y: 600, paso: 270 }); }, 'naranja');
pon('regla', 'regla(): tiempo, cabezal lineal', (g, t) => { base(g, 20, t); K.palabra(g, '14:30', C(0), 940, { ancho: W(5) }); K.regla(g, C(0), C(6), 1200, { marcas: ['9:00', '12:00', '15:00', '18:00'], k: 0.6 + 0.05 * t, lectura: 'ahora' }); });
pon('lista', 'lista(): ficha, horario, menú', (g, t) => { base(g, 21, t); K.lista(g, [{ texto: 'Revisar', valor: 3 }, { texto: 'Aprobar', valor: 1, marca: true }, { texto: 'Repetir', valor: 0, tachada: true }, { texto: 'Enviar', valor: 2 }], C(0), 640, { alto: 150 }); });
pon('vale y cruz', 'vale(), cruz()', (g, t) => { base(g, 22, t); K.vale(g, C(1) + 40, 860, 300, { color: 'tinta' }); K.cruz(g, C(4) + 40, 860, 240); K.palabra(g, 'Sí', C(0), 1300, { tam: 300 }); K.palabra(g, 'No', C(3) + 24, 1300, { tam: 300, color: 'senal' }); });
pon('persona', 'persona({ pose }): quieta, anda, señala', (g, t) => { base(g, 23, t); K.suelo(g, C(0), C(6), 1300, { grosor: 6 }); K.persona(g, C(0) + 100, 1300, 520, {}); K.persona(g, C(3) - 30, 1300, 520, { pose: 'anda', fase: 0.25, color: 'senal' }); K.persona(g, C(5) - 10, 1300, 520, { pose: 'senala', mira: -1 }); });
pon('persona: paso', 'persona({ de, paso }): sin salto', (g, t) => { base(g, 0, t); K.suelo(g, C(0), C(6), 1300, { grosor: 6 }); [0, 0.35, 0.7, 1].forEach((p, i) => K.persona(g, C(0) + 90 + i * 240, 1300, 440, { de: 'quieta', pose: 'arriba', paso: p, color: i === 3 ? 'senal' : 'tinta' })); K.marca(g, 'paso 0 · 0.35 · 0.7 · 1', C(0), 1360, { color: 'tinta' }); });
pon('persona sentada', "pose 'sentada', 'arriba'; mesa, silla", (g, t) => { base(g, 24, t); K.suelo(g, C(0), C(6), 1300, { grosor: 6 }); K.silla(g, C(1), 1300, 150, { alto: 480 * 0.29 }); K.persona(g, C(1), 1300, 480, { pose: 'sentada' }); K.mesa(g, C(2) + 80, 1300, 300, { alto: 300 }); K.persona(g, C(4) + 120, 1300, 520, { pose: 'arriba', color: 'senal' }); });
pon('pantalla móvil', "pantalla({ tipo: 'movil' }), lista", (g, t) => { base(g, 25, t); K.pantalla(g, 540, 980, 440, 860, { contenido: 'lista', lineas: ['Inicio', 'Pedidos', 'Pagos', 'Ajustes'], marca: 1 }); }, 'azul');
pon('monitor y puntero', "tipo 'monitor', puntero()", (g, t) => { base(g, 26, t); K.pantalla(g, 540, 880, 880, 560, { tipo: 'monitor', contenido: 'barras' }); K.puntero(g, 700, 960, { tam: 90 }); }, 'azul');
pon('ventana y código', "tipo 'ventana', contenido 'codigo'", (g, t) => { base(g, 27, t); K.pantalla(g, 540, 960, 900, 620, { tipo: 'ventana', contenido: 'codigo', lineas: ['$ comprimir fotos', '  hecho en 0,8 s', '> _'], marca: 1 }); }, 'azul');
pon('consola', 'consola(): orden grande, respuesta', (g, t) => { base(g, 0, t); K.consola(g, C(0), 620, W(6), 700, { titulo: 'terminal', t: 0.1, lineas: [{ texto: 'comprime fotos', tipo: 'orden' }, { texto: '48 fotos · 0,8 s', tipo: 'salida' }, { texto: 'hecho', tipo: 'salida', marca: true }, { texto: 'sal', tipo: 'orden', k: 0.66 }] }); }, 'azul');
pon('campo y tecla', 'campo(), tecla({ pulsa }), progreso()', (g, t) => { base(g, 0, t); K.campo(g, C(0), 640, W(6), 200, { etiqueta: 'buscar', texto: 'zapatillas', k: 0.7, activo: true, t: 0.1 }); K.tecla(g, C(0), 960, W(3), 200, 'Intro', {}); K.tecla(g, C(3) + 24, 960, W(3), 200, 'Intro', { pulsa: 1, color: 'senal' }); K.progreso(g, C(0), 1340, W(6), 36, { k: 0.64, cifra: 'grande', tam: 130, nota: 'subiendo' }); }, 'azul');
pon('renglones', 'renglones(): la salida que corre', (g, t) => { base(g, 0, t); K.palabra(g, 'Salida', C(0), 840, { ancho: W(4) }); K.renglones(g, C(0), 900, W(6), 420, { n: 11.4 + t, lineas: ['leído pedidos.csv', 'filas: 2.418', 'duplicados: 37', 'limpio en 0,4 s', 'guardado'], marca: 11 }); }, 'azul');
pon('caja y casa', 'caja(), casa()', (g, t) => { base(g, 28, t); K.suelo(g, C(0), C(6), 1300, { grosor: 6 }); K.caja(g, C(1) + 60, 1300, 340, { etiqueta: 'A-12' }); K.casa(g, C(4) + 60, 1300, 380, { color: 'senal' }); });
pon('documento', 'documento(): renglones, sello', (g, t) => { base(g, 29, t); K.documento(g, 540, 980, 560, 760, { titulo: 'Factura', marca: 3, sello: 1 }); });
pon('moneda y reloj', 'moneda(), reloj()', (g, t) => { base(g, 30, t); K.moneda(g, C(1) + 60, 820, 170); K.reloj(g, C(4) + 20, 1150, 220, { avance: 0.3, horas: 4 }); });
pon('vehículo', 'vehiculo(): caja, cabina, ruedas', (g, t) => { base(g, 31, t); K.suelo(g, C(0), C(6), 1100, { grosor: 6 }); K.vehiculo(g, 540, 1100, 820, { giro: t, color: 'senal' }); K.flecha(g, [[C(3), 1240], [C(6), 1240]], { grosor: 12, punta: 30 }); });
pon('bombilla', 'bombilla(): apagada y encendida', (g, t) => { base(g, 32, t); K.bombilla(g, C(1) + 60, 900, 130, {}); K.bombilla(g, C(4) + 60, 900, 130, { encendida: 1 }); K.palabra(g, 'Idea', C(0), 1380, { ancho: W(4) }); }, 'naranja');
pon('cámara', 'saltos(): un golpe por palabra', (g, t) => { const c = K.cam(540, 1100, 1.6); K.papel(g); K.conCamara(g, c, (g) => { K.rejilla(g); K.palabra(g, 'Zoom', C(0), 1200, { ancho: W(6) }); K.bloque(g, C(0), 1240, W(1), 30, { color: 'senal' }); }); K.marcas(g, { t, izq: 'cámara', der: 'z 1.60' }); });
pon('subtítulos', 'subtitulos.mjs: tira, filete, calada', (g, t) => {
  base(g, 34, t);
  K.bloque(g, C(0), 338, W(6), 4);
  K.palabra(g, 'y pesa', C(0), 438, { letra: 'rotulo', tam: 72 }); const w = K.mide(g, 'y pesa ', { letra: 'rotulo', tam: 72 }).w;
  K.calada(g, 'menos', C(0) + w + 10, 438, { letra: 'rotulo', tam: 72, pad: 10 });
  K.palabra(g, 'Menos', C(0), 1100, { ancho: W(6) });
  K.nota(g, 'grupos de sentido, sin contador', C(0), 1240, { ancho: W(3) });
});

export const DURATION = muestra.length;
export const SHOTS = muestra.map((m, i) => ({ nombre: m.nombre, texto: m.texto, start: i, end: i + 1, dibuja: (g, lt, T, t) => { actual = i + 1; K.ponSenal(m.senal); m.fn(g, lt + 0.5); } }));
