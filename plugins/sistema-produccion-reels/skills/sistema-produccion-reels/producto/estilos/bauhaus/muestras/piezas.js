// piezas.js: una muestra por pieza del kit, para muestras.jpg (la hace ../muestras.mjs). Cada muestra es un plano de
// un segundo; se fotografía en su medio segundo. Si añades una pieza al kit, añádele aquí su muestra.
import * as K from '/motor/src/kit.js';

const M = K.M, X = K.X, Y = K.Y;
const FIN = 9;   // un segundo «después» para ver las piezas ya montadas
const fondo = (g, z = 1) => K.conCamara(g, K.cam(540, 960, z), (g) => K.rejilla(g, FIN));
const muestra = [];
const pon = (nombre, texto, fn, z = 1) => muestra.push({ nombre, texto, fn, z });

pon('rejilla y marcas', 'módulo 120, escenario 8 × 8', (g, t) => { K.rejilla(g, 0.36, { t0: 0 }); K.marcas(g, { t, izq: 'rótulo pequeño', der: '03 / 12' }); });
pon('tintas', 'papel, rojo, amarillo, azul, negro', (g) => {
  ['rojo', 'amarillo', 'azul', 'negro'].forEach((n, i) => { K.bloque(g, (i % 2) * 4, 4 + Math.floor(i / 2) * 4, 4, 4, n); K.rotulo(g, n, X((i % 2) * 4) + 30, Y(8 + Math.floor(i / 2) * 4) - 30, { tinta: n === 'amarillo' ? 'negro' : 'papel', barra: null }); });
});
pon('formas base', 'P.circulo, cuarto, medio, rect...', (g) => {
  const c = (i) => [X((i % 3) * 3 + 0.2), Y(4 + Math.floor(i / 3) * 2.7)];
  const f = [
    (x, y) => K.forma(g, K.P.circulo(x + M, y + M, M), 'rojo'),
    (x, y) => K.forma(g, K.P.cuarto(x, y, 2 * M, 0), 'azul'),
    (x, y) => K.forma(g, K.P.medio(x + M, y + M * 0.5, M, 0), 'amarillo'),
    (x, y) => K.forma(g, K.P.rect(x, y, 2 * M, 2 * M), 'negro'),
    (x, y) => K.forma(g, K.P.triangulo(x, y, 2 * M, 2 * M), 'amarillo'),
    (x, y) => K.forma(g, K.P.esquina(x, y, 2 * M, 1), 'rojo'),
    (x, y) => K.forma(g, K.P.anillo(x + M, y + M, M * 0.55, M), 'azul'),
    (x, y) => K.forma(g, K.P.sector(x + M, y + M, M, 0, 4.2), 'rojo'),
    (x, y) => K.forma(g, K.P.barra(x, y + 2 * M, x + 2 * M, y, 40), 'negro'),
  ];
  f.forEach((fn, i) => fn(...c(i)));
});
pon('campo', 'celdas que giran a golpes', (g, t) => K.campo(g, t, { semilla: 5, hueco: 0.12 }));
pon('aparece', 'crece, voltea, gira, cae, abre', (g) => {
  const u = 0.55;
  K.aparece(g, u, 'crece', X(0), Y(4), (g) => K.bloque(g, 0, 4, 3, 3, 'azul'));
  K.aparece(g, u, 'voltea', X(4), Y(7), (g) => K.forma(g, K.P.triangulo(X(4), Y(4), 3 * M, 3 * M), 'amarillo'));
  K.aparece(g, u, 'gira', X(0), Y(11), (g) => K.forma(g, K.P.cuarto(X(0), Y(11), 3 * M, 3), 'rojo'));
  K.aparece(g, u, 'cae', X(5.5), Y(9.5), (g) => K.forma(g, K.P.circulo(X(5.5), Y(9.5), 1.4 * M), 'rojo'), 1);
  K.aparece(g, 1, 'abre', X(4), Y(12), (g) => K.forma(g, K.P.rect(X(3.6), Y(8), 0.6 * M, 4 * M), 'negro'), 0, [X(3.6), Y(8), 0.6 * M, 4 * M]);
});
pon('persona', 'de pie, andando, vestido, sentada', (g, t) => {
  K.persona(g, X(1.3), Y(8), 400, { tronco: 'rojo' });
  K.persona(g, X(3.6), Y(8), 400, { tronco: 'azul', paso: 0.9 });
  K.persona(g, X(6.2), Y(8), 400, { tronco: 'amarillo', forma: 'vestido', brazos: [0.2, 2.6] });
  K.silla(g, X(2.4), Y(11.8), 190, { mira: 1 });
  K.persona(g, X(2.2), Y(11.8), 400, { tronco: 'negro', cabeza: 'rojo', sentada: true, brazos: [0.3, 1.2] });
  K.persona(g, X(6), Y(11.8), 400, { tronco: 'rojo', forma: 'ancho', brazos: [3.0, 0.4], lleva: (g, x, y) => K.caja(g, x, y + 80, 90) });
});
pon('cara', 'cara(): sonríe, mira, parpadea', (g, t) => { K.cara(g, X(4), Y(8), 300, { t, mira: [0.6, 0] }); });
pon('mano', 'mano(): abierta y señalando', (g) => { K.mano(g, X(2), Y(10.5), 220, 0); K.mano(g, X(6), Y(10.5), 220, 0.5, { senala: true, tinta: 'azul' }); });
pon('casa', 'casa(): cuerpo, tejado, puerta', (g) => K.casa(g, X(4), Y(11), 440, { luz: 0 }));
pon('caja', 'caja(): tres caras, tres tintas', (g) => K.caja(g, X(3.6), Y(10.8), 440));
pon('pantalla móvil', "pantalla({ tipo: 'movil' })", (g) => K.pantalla(g, X(4), Y(8), 400, 760, { contenido: 'lista' }));
pon('pantalla monitor', "pantalla({ tipo: 'monitor' })", (g) => K.pantalla(g, X(4), Y(7.4), 880, 580, { tipo: 'monitor', contenido: 'grafica' }));
pon('ventana y puntero', "tipo 'ventana', puntero()", (g, t) => { K.pantalla(g, X(4), Y(8), 820, 640, { tipo: 'ventana', contenido: 'texto', t: 0.1, u: 0.75 }); K.puntero(g, X(5.6), Y(9.4), 90, 0.5); });
pon('moneda', 'moneda(): disco, aro, signo', (g) => { K.moneda(g, X(2.6), Y(8), 220); K.moneda(g, X(6), Y(9.5), 150, { canto: 0.3 }); });
pon('reloj', 'reloj(): el tiempo que pasa', (g) => K.reloj(g, X(4), Y(8), 330, { avance: 0.33, horas: 4 }));
pon('engranaje', 'engranaje(): dos que engranan', (g) => { K.engranaje(g, X(2.8), Y(7), 230, 0.2); K.engranaje(g, X(5.6), Y(9.8), 160, -0.2 * 8 / 6, { tinta: 'rojo', dientes: 6 }); });
pon('gota', 'gota(): círculo + triángulo', (g) => { K.gota(g, X(4), Y(9), 260); });
pon('bombilla', 'bombilla(): encendida', (g) => K.bombilla(g, X(4), Y(7.6), 240, { encendida: 1 }));
pon('vehículo', 'vehiculo(): caja, cabina, ruedas', (g) => K.vehiculo(g, X(4), Y(10), 760, { giro: 0.4 }));
pon('documento', 'documento(): esquina, renglones', (g) => K.documento(g, X(4), Y(8), 560, 720, { sello: 'amarillo' }));
pon('mesa y silla', 'mesa(), silla()', (g) => { K.mesa(g, X(4.6), Y(11), 640, 320); K.silla(g, X(1.4), Y(11), 260, { mira: 1 }); K.pantalla(g, X(4.8), Y(8.6), 300, 190, { tipo: 'monitor', contenido: 'lista' }); });
pon('titular', 'titular(): letra a letra, de su ranura', (g, t) => { K.titular(g, 'forma', X(0), Y(7), { tam: 220 }); K.titular(g, 'color', X(0), Y(9.2), { tam: 220, tinta: 'rojo' }); K.titular(g, 'función', X(8), Y(11.8), { tam: 200, tinta: 'azul', alinea: 'right' }); });
pon('rótulo y etiqueta', 'rotulo(), etiqueta()', (g) => { K.forma(g, K.P.circulo(X(2.5), Y(9), 1.6 * M), 'azul'); K.etiqueta(g, X(2.5), Y(9), X(4.5), Y(6), { texto: 'una etiqueta' }); K.rotulo(g, 'rótulo pequeño', X(0), Y(12) - 40); });
pon('cifra', 'cifra(): cuenta, con bloque', (g, t) => { K.cifra(g, X(0) + 40, Y(9), { valor: 1250, despues: ' €', tam: 230, bloque: 'amarillo' }); K.cifra(g, X(0) + 40, Y(11.6), { valor: 38, despues: '%', tam: 200, tinta: 'rojo' }); });
pon('flecha', 'flecha(): en ángulo recto', (g) => { K.flecha(g, [[X(0.5), Y(5)], [X(5), Y(5)], [X(5), Y(8)], [X(7.5), Y(8)]], {}); K.flecha(g, [[X(7), Y(11.5)], [X(1), Y(11.5)]], { tinta: 'rojo', u: 0.7 }); });
pon('proceso', 'proceso(): la ficha que salta', (g, t) => { K.proceso(g, ['uno', 'dos', 'tres'], X(1), Y(8.5), { sep: 3 * M, r: 0.85 * M, t: FIN, salta: FIN - 0.75 }); });
pon('barras', 'barras(): la altura es la cantidad', (g) => { K.barras(g, [3, 5, 4, 8, 6], X(1.5), Y(11), { marca: 3, nombres: ['a', 'b', 'c', 'd', 'e'] }); });
pon('porción', 'porcion(): la parte de un todo', (g) => { K.porcion(g, X(4), Y(8), 330, 0.3); });
pon('comparar', 'comparar(): el área es la cantidad', (g) => { K.comparar(g, 4, 1, X(4), Y(10.5), { lado: 3.8 * M }); });
pon('unidades', 'unidades(): 1 de cada 4', (g) => { K.unidades(g, 32, 8, X(0), Y(6), { marcadas: 8 }); });
pon('tacha y vale', 'tacha(), vale()', (g) => { K.documento(g, X(2), Y(8), 300, 400); K.tacha(g, X(2), Y(8), 300); K.vale(g, X(6), Y(8), 150); });
pon('cascada', "tr: 'cascada' (la transición)", (g) => { K.forma(g, K.P.circulo(X(4), Y(8), 3 * M), 'rojo'); K.cortina(g, 0.62, 'azul'); });

export const SHOTS = muestra.map((m, i) => ({
  nombre: m.nombre, texto: m.texto, start: i, end: i + 1,
  dibuja: (g, lt) => { fondo(g); K.conCamara(g, K.cam(540, 960, 1), (g) => m.fn(g, FIN + lt)); },
}));
export const DURATION = SHOTS.length;
