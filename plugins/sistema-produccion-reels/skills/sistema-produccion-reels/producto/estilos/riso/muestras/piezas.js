// piezas.js: la hoja de muestras del look riso. Un plano de un segundo por pieza del kit, con su nombre. Lo usa
// muestras.mjs (sirve este archivo en lugar de motor/src/shots.js). Si añades una pieza al motor, añádele aquí su muestra.
import { TONO, TRAMA, hoja, finHoja, impreso, oscurece, girado, estira, recorta, suelta, rect } from '../motor/src/imprenta.js';
import { campo, cielo, franjas, rayos, suelo, pared, horizonte, ventanal, resplandor, marcas, confeti } from '../motor/src/fondos.js';
import { sombra, bola, bloque, cilindro, placa, planta, taza, mesa, casa, moneda, nube, sol, arbol, humo, cristal, vaso, engranaje, hucha, herramienta } from '../motor/src/figuras.js';
import { persona, cabeza, busto, mano, bicho } from '../motor/src/personas.js';
import { movil, portatil, ventana, filas, boton, cursor, burbuja, icono, carga, codigo, terminal, tecla, teclado } from '../motor/src/pantallas.js';
import { etiqueta, tarjeta, titular, cifra, sello, flecha, proceso, barras, quesito, subraya, encima, lupa } from '../motor/src/rotulos.js';
import { quieta } from '../motor/src/camara.js';

const P = [];
// una muestra: fondo (un tono de campo o una función que imprime el suyo) y las cosas en una capa de mundo
const pieza = (nombre, texto, fondo, cosas, despues) => P.push({ nombre, texto, fondo, cosas, despues });
const lamina = (fondo, cosas, despues, lt) => {
  hoja();
  if (typeof fondo === 'function') fondo(lt); else campo(fondo);
  impreso(TRAMA.mundo, { shapes: true }, () => cosas(lt));
  finHoja();
  if (despues) despues(lt);
};

// ---- fondos
pieza('campo', 'un tono liso a sangre', () => campo(TONO.melocoton, { luz: () => resplandor(540, 900, 520, { amarillo: 0.7 }) }), () => marcas({ texto: 'PASADA 1 DE 3' }));
pieza('cielo', 'degradado de dos tonos', () => cielo(TONO.turquesa, { rosa: 0.3, amarillo: 0.8 }, { y0: 300, y1: 1300 }), (lt) => { sol(700, 760, 150, lt); nube(330, 620, 150); suelo(1300, TONO.coral, { juntas: 'tablas' }); });
pieza('franjas', 'cartel con ritmo', () => franjas(TONO.limon, TONO.chicle, { ancho: 90 }), () => bola(540, 960, 230, TONO.azul));
pieza('rayos', 'detrás de lo importante', () => rayos(540, 930, TONO.amarillo, TONO.naranja, { n: 18 }), () => moneda(540, 930, 220));
pieza('suelo', 'baldosa, tablas o nada', TONO.cielo, () => { suelo(1080, TONO.menta, { juntas: 'baldosa' }); sombra(540, 1090, 400); bloque(540, 1090, 300, 300, 120, TONO.amarillo); });
pieza('horizonte', 'ciudad, colinas, árboles', () => cielo(TONO.turquesa, { rosa: 0.3, amarillo: 0.85 }, { y0: 300, y1: 1200, luz: () => sol(700, 640, 120, 0) }), () => { horizonte(1100, 'ciudad', { alto: 420, tono: TONO.lila, clave: 'a', motas: false }); horizonte(1200, 'ciudad', { alto: 280, tono: TONO.marino, clave: 'b' }); suelo(1200, TONO.naranja, { juntas: 'ladrillo' }); });
pieza('pared y ventanal', 'interior con fondo', TONO.melocoton, () => { pared(0, 1250, TONO.lila, { juntas: 'rayas', paso: 120 }); ventanal(260, 520, 560, 520, { fuera: (x, y, w, h) => { horizonte(y + h, 'colinas', { alto: 200, tono: TONO.verde }); sol(x + w * 0.7, y + h * 0.35, 70, 0); } }); suelo(1250, TONO.oxido, { juntas: 'tablas', tonoJunta: oscurece(TONO.oxido, 0.3) }); });
pieza('confeti', 'celebración', TONO.lila, (lt) => { confeti(lt, 60); titular('¡SÍ!', 540, 1060, 360, { tonos: TONO.amarillo, eco: TONO.rosa }); });
// ---- formas base y modelos
pieza('bola', 'fruta, pelota, planeta', TONO.melocoton, () => { sombra(540, 1250, 420); bola(540, 980, 230, TONO.naranja); bola(300, 1150, 110, TONO.verde); bola(790, 1170, 90, TONO.azul); });
pieza('bloque', 'caja, edificio, mueble', TONO.cielo, () => { sombra(470, 1250, 560); bloque(450, 1250, 380, 480, 180, TONO.coral, { frente: (x0, y0, w, h) => placa(x0 + w * 0.25, y0 + h * 0.3, w * 0.5, h * 0.25, TONO.amarillo) }); });
pieza('cilindro', 'vaso, lata, bote', TONO.limon, () => { sombra(400, 1240, 300); cilindro(400, 1240, 240, 480, TONO.turquesa, { boca: TONO.marino }); cilindro(720, 1240, 170, 300, TONO.rosa); });
pieza('placa', 'panel, señal, tabla', TONO.menta, () => { placa(200, 650, 680, 560, TONO.amarillo, { borde: TONO.oscuro }); filas(270, 760, 520, 5, { tonos: [TONO.oscuro, TONO.gris] }); });
pieza('bloque cristal', 'caras a elegir, se ve detrás', TONO.coral, () => { bola(560, 960, 150, TONO.amarillo); bloque(540, 1180, 420, 420, 180, { turquesa: 0.15 }, { cristal: true }); bloque(820, 1400, 160, 160, 80, TONO.verde, { caras: { tapa: TONO.limon, lado: TONO.oscuro }, brillo: false, contorno: TONO.oscuro }); });
pieza('vaso', 'cristal, líquido, algo dentro', TONO.limon, () => { mesa(540, 1500, 900, 230, TONO.oxido); vaso(540, 1280, 440, 620, { nivel: 0.6, dentro: (sup) => bloque(520, sup + 90, 180, 170, 70, { turquesa: 0.12 }, { cristal: true, clave: 'hielo' }) }); });
pieza('girado', 'se tuerce, cae, engorda', TONO.cielo, (lt) => { suelo(1300, TONO.menta, { juntas: 'baldosa' }); girado(400, 1300, -0.2, () => bloque(400, 1300, 260, 600, 90, TONO.naranja)); estira(780, 1300, 1.3, 0.75, () => bola(780, 1150, 150, TONO.rosa)); });
pieza('engranaje', 'proceso, máquina', TONO.lila, (lt) => { engranaje(430, 900, 250, { giro: lt * 1.5, dientes: 12 }); engranaje(760, 1200, 170, { giro: -lt * 1.5 * 12 / 8 + 0.2, dientes: 8, tono: TONO.turquesa }); });
pieza('hucha', 'ahorro, dinero', TONO.menta, () => { suelo(1300, TONO.melocoton, { juntas: 'tablas' }); hucha(540, 1300, 680, { cara: 'feliz' }); moneda(560, 700, 80); });
pieza('herramienta', 'martillo, destornillador, llave', TONO.amarillo, () => { herramienta(300, 1200, 500, 'martillo', -0.3); herramienta(600, 1200, 420, 'destornillador', 0.2); herramienta(850, 1150, 300, 'llave', 0.1); });
pieza('planta', 'cosa viva de casa', TONO.melocoton, (lt) => { sombra(540, 1250, 360); planta(540, 1250, 420, lt); });
pieza('taza', 'objeto de casa', TONO.cielo, (lt) => { mesa(540, 1350, 760, 260); taza(540, 1080, 260, TONO.rosa, lt); });
pieza('mesa', 'mueble base', TONO.lila, () => { suelo(1300, TONO.oxido, { juntas: 'tablas' }); mesa(540, 1300, 800, 380, TONO.amarillo); planta(330, 920, 200); });
pieza('casa', 'edificio con tejado', TONO.cielo, () => { suelo(1220, TONO.verde, { juntas: 'ninguna' }); casa(480, 1220, 440, TONO.melocoton, { luz: true }); arbol(860, 1220, 330); });
pieza('moneda', 'dinero, premio', TONO.turquesa, () => { moneda(540, 900, 200); moneda(300, 1150, 120, '€', { giro: 0.4 }); moneda(780, 1180, 110, '$'); });
pieza('sol y nube', 'cielo, luz, idea', () => cielo(TONO.cielo, TONO.limon, { y0: 300, y1: 1400 }), (lt) => { sol(540, 850, 210, lt); nube(330, 1150, 170); nube(800, 1250, 130); });
pieza('árbol', 'paisaje', TONO.limon, (lt) => { suelo(1260, TONO.menta, { juntas: 'ninguna' }); arbol(400, 1260, 520, lt); arbol(780, 1260, 340, lt); });
pieza('humo', 'vapor, olor, calor', TONO.melocoton, (lt) => { cilindro(540, 1260, 260, 260, TONO.gris); humo(540, 990, 300, lt); });
// ---- personas
pieza('persona', 'quieta, señala', TONO.melocoton, () => { suelo(1380, TONO.menta, { juntas: 'ninguna' }); persona(540, 1380, 900, { ropa: TONO.turquesa, peinado: 'corto', pelo: TONO.oscuro, brazos: [0.2, 1.5], cara: 'feliz' }); });
pieza('gente', 'peinados y caras', TONO.cielo, () => {
  suelo(1380, TONO.amarillo, { juntas: 'ninguna' });
  persona(240, 1380, 620, { clave: 'a', ropa: TONO.rosa, pantalon: TONO.oscuro, peinado: 'largo', pelo: TONO.oxido, cara: 'sorpresa', brazos: [2.6, 2.6] });
  persona(540, 1380, 700, { clave: 'b', ropa: TONO.amarillo, peinado: 'rizos', pelo: TONO.oscuro, piel: TONO.pielOscura, cara: 'piensa', brazos: [0.2, 2.2] });
  persona(840, 1380, 640, { clave: 'c', ropa: TONO.verde, peinado: 'calvo', cara: 'triste', pantalon: TONO.coral });
});
pieza('persona anda', 'anda: lt', TONO.lila, (lt) => { suelo(1380, TONO.melocoton, { juntas: 'baldosa' }); persona(540, 1380, 860, { ropa: TONO.coral, peinado: 'mono', pelo: TONO.marino, anda: lt + 0.2, mira: [1, 0] }); });
pieza('cabeza', 'primer plano', TONO.amarillo, () => cabeza(540, 930, 330, { peinado: 'corto', pelo: TONO.oxido, cara: 'sorpresa', mira: [-0.5, -0.3] }));
pieza('busto', 'primer plano con hombros', TONO.coral, () => busto(540, 820, 280, { ropa: TONO.verde, peinado: 'rizos', pelo: TONO.oscuro, piel: TONO.pielOscura, cara: 'feliz', cuello: 'camisa', inclina: 0.06 }));
pieza('mano', 'señala, abierta, puño', TONO.menta, () => { mano(400, 1050, 420, -0.15, { gesto: 'senala' }); mano(790, 1200, 260, 0.3, { gesto: 'abierta', manga: TONO.rosa, piel: TONO.pielOscura }); });
pieza('bicho', 'una idea, un dato que siente', TONO.limon, () => { sombra(540, 1320, 300); bicho(540, 1100, 190, { cara: 'feliz', brazos: [0.4, 2.6], mira: [0.4, -0.6] }); bicho(860, 1260, 80, { tono: TONO.coral, cara: 'sorpresa', brote: false }); });
// ---- pantallas e interfaz
pieza('móvil', 'pantalla con interfaz', TONO.chicle, () => movil(540, 960, 900, { pantalla: (x, y, w, h) => { burbuja(x + w * 0.42, y + 140, w * 0.72, 90, 'hola', { lado: -1 }); burbuja(x + w * 0.58, y + 300, w * 0.72, 90, '¿vamos?', { lado: 1 }); boton(x + w / 2, y + h - 90, w * 0.7, 90, 'enviar', { tono: TONO.verde }); } }));
pieza('portátil', 'pantalla grande', TONO.melocoton, () => { mesa(540, 1450, 900, 250, TONO.oxido); portatil(540, 1190, 640, { pantalla: (x, y, w, h) => { filas(x + 30, y + 40, w - 60, 4, { tonos: [TONO.turquesa, TONO.gris] }); carga(x + 30, y + h - 70, w - 60, 34, 0.7); } }); });
pieza('ventana', 'app, web, programa', TONO.cielo, () => { const [x, y, w] = ventana(110, 620, 860, 640, { titulo: 'app' }); filas(x, y, w, 5, { tonos: [TONO.oscuro, TONO.gris, TONO.gris] }); icono(x + w - 80, y + 380, 70, 'check', TONO.verde); });
pieza('botón y cursor', 'pulsa, clic', TONO.lila, () => { boton(540, 960, 520, 160, 'comprar', { tono: TONO.amarillo, letras: TONO.oscuro, pulsa: 0.5 }); cursor(640, 1000, 130, { clic: 0.4 }); });
pieza('burbuja', 'mensajes', TONO.menta, () => { burbuja(430, 760, 600, 140, 'te llamo luego', { lado: -1 }); burbuja(640, 1000, 560, 140, 'vale, aquí', { lado: 1 }); burbuja(430, 1240, 300, 140, 'ok', { lado: -1, tono: TONO.amarillo }); });
pieza('iconos', 'check, cruz, corazón...', TONO.melocoton, () => { const t = ['check', 'cruz', 'corazon', 'estrella', 'mas', 'alerta', 'campana', 'lupa', 'carpeta']; const c = [TONO.verde, TONO.coral, TONO.chicle, TONO.turquesa, TONO.azul, TONO.naranja, TONO.amarillo, TONO.marino, TONO.oxido]; t.forEach((n, i) => icono(240 + (i % 3) * 300, 700 + Math.floor(i / 3) * 280, 110, n, c[i])); });
pieza('carga', 'progreso', TONO.cielo, () => { carga(160, 820, 760, 80, 0.35, TONO.rosa); carga(160, 980, 760, 80, 0.75, TONO.verde); carga(160, 1140, 760, 80, 1, TONO.turquesa); });
pieza('terminal', 'prompt, orden y cursor', TONO.cielo, () => terminal(80, 600, 920, 620, { titulo: 'terminal', lineas: ['ordena mis fotos', 'leyendo 1.204 fotos', 'carpetas: 3', 'hecho'], u: 1, respuesta: 0.8 }));
pieza('teclado', 'teclas, intro en L', TONO.melocoton, () => { teclado(540, 1250, 920, { pulsa: 'intro', hunde: 0.8 }); tecla(300, 620, 180, { letra: 'a' }); tecla(720, 560, 180, { forma: 'intro', letra: 'intro', tono: TONO.coral }); });
pieza('código', 'terminal', TONO.oscuro, () => { placa(90, 640, 900, 600, TONO.marino); codigo(140, 740, ['$ npm run lista', 'hecho en 2 s', '> 3 avisos', '$ _'], { tam: 46 }); });
// ---- rótulos, cifras y signos
pieza('etiqueta', 'la tira de la fuente', TONO.cielo, () => { etiqueta('mañana', 540, 860, 110); etiqueta('nuevo', 420, 1120, 80, { fondo: TONO.menta, sombra: TONO.amarillo, rot: 0.05 }); });
pieza('tarjeta', 'papel con borde', TONO.rosa, () => { tarjeta('esto es así', 540, 900, 80); tarjeta('paso a paso', 540, 1120, 64, { borde: TONO.oscuro, letras: TONO.coral }); });
pieza('titular', 'cartel con eco', TONO.limon, () => { titular('MENOS', 540, 900, 260); titular('ES MÁS', 540, 1160, 230, { tonos: TONO.rosa, eco: TONO.turquesa }); });
pieza('cifra', 'cuenta: u de 0 a 1', TONO.menta, () => { cifra(1250, 540, 1000, 330, { despues: ' €' }); titular('al año', 540, 1180, 110, { letra: 'Nunito', tonos: TONO.oscuro, eco: null }); });
pieza('sello', 'cae con s', TONO.melocoton, () => { placa(170, 660, 740, 560, {}, { borde: TONO.turquesa }); filas(240, 760, 600, 6, { tonos: [TONO.gris] }); sello(700, 1060, 170, 'HECHO'); });
pieza('flecha', 'se escribe con frac', TONO.cielo, () => { flecha([[200, 1300], [380, 900], [700, 1100], [860, 700]], TONO.oscuro, { w: 22 }); flecha([[180, 700], [520, 640]], TONO.rosa, { w: 16 }); });
pieza('proceso', 'pasos con flechas', TONO.limon, () => proceso([{ x: 260, y: 700, texto: 'pide' }, { x: 760, y: 900, texto: 'llega' }, { x: 300, y: 1180, texto: 'usa' }], { r: 90 }));
pieza('barras', 'crecen con u', TONO.lila, () => barras(170, 1300, 740, 600, [3, 5, 8, 13], { etiquetas: ['3', '5', '8', '13'], nombres: ['lun', 'mar', 'mié', 'jue'] }));
pieza('quesito', 'una parte del todo', TONO.menta, () => { quesito(540, 960, 300, 0.68, { tono: TONO.coral }); titular('68 %', 540, 1000, 150, { letra: 'Nunito', tonos: TONO.oscuro, eco: TONO.amarillo }); });
pieza('subraya', 'rotulador sobreimpreso', TONO.cielo, () => { titular('lo que importa', 540, 980, 120, { letra: 'Nunito', tonos: TONO.oscuro, eco: null }); subraya(170, 1010, 740, { tono: TONO.amarillo }); });
pieza('lupa', 'amplía, se ven los puntos', TONO.melocoton, () => { bola(420, 1000, 200, TONO.azul); bola(640, 1120, 120, TONO.verde); }, () => lupa(560, 880, 220, () => { bola(420, 1000, 200, TONO.azul); }, { mira: [470, 920], zoom: 2 }));
pieza('encima', 'rótulo en su hojita', TONO.turquesa, () => { suelo(1200, TONO.amarillo); bloque(540, 1200, 400, 300, 120, TONO.rosa); }, () => encima([300, 760, 780, 960], () => etiqueta('encima', 540, 860, 96)));

export const SHOTS = P.map((p, i) => ({
  nombre: p.nombre, texto: p.texto, start: i, end: i + 1, tr: 'cut', camara: quieta(540, 960, 1),
  dibuja: (lt) => lamina(p.fondo, p.cosas, p.despues, lt),
}));
void oscurece;
