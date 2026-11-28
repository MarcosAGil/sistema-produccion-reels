// piezas.js: una muestra de cada pieza del kit, un segundo cada una (la usa muestras.mjs para hacer muestras.jpg).
// No es un vídeo ni un ejemplo de composición: cada tarjeta enseña UNA pieza grande y cómo se llama.
// Si añades una pieza al kit, añádele aquí su tarjeta.
import * as K from '/motor/src/kit.js';

const { TI, P } = K;
const fondoPapel = (g) => K.hoja(g);
const fondoCielo = (g, o = {}) => { K.cielo(g, { hasta: 1500, ...o }); K.suelo(g, 1500, TI.medio, { a: TI.cerca }); };

const piezas = [
  // ---------- la imprenta ----------
  ['tinta', 'opaca, registro movido, canto', 'verbena', (g) => {
    K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro);
    K.tinta(g, P.circulo(420, 820, 300), TI.lejos);
    K.tinta(g, P.rred(380, 900, 460, 460, 10), TI.acento);
    K.tinta(g, P.poli([[200, 1500], [560, 760], [900, 1500]]), TI.cerca);
    K.cala(g, P.circulo(560, 1180, 70));
  }],
  ['pasada', 'la rasqueta imprime (lineal)', 'noche', (g, lt) => {
    K.cielo(g, { hasta: 1500, estrellas: 60 });
    K.pasada(g, 0.55, [60, 500, 1020, 1500], () => { K.tinta(g, P.rect(60, 500, 960, 1000), TI.acento); K.letras(g, 'TINTA', 540, 1000, { tam: 260, color: TI.cerca }); }, { color: TI.acento });
  }],
  ['fuente partida', 'varias tintas en un cordón', 'alba', (g) => {
    K.hoja(g);
    K.pasada(g, 0.5, [-100, 300, 1180, 1700], () => { K.bandas(g, [-100, 300, 1180, 1700], TI.claro, TI.cielo, { n: 6 }); }, { colores: [TI.claro, TI.cielo, TI.lejos, TI.acento], dir: 'derecha' });
  }],
  ['bandas', 'en vez de degradados', 'puerto', (g) => {
    K.bandas(g, [-100, 0, 1180, 1000], TI.claro, TI.cielo, { n: 7 });
    K.bandas(g, [-100, 1000, 1180, 1920], TI.medio, TI.cerca, { n: 5, desde: 0.1, hasta: 0.7 });
  }],
  ['registro', 'registro(6) suelto, (1) encaja', 'invierno', (g) => {
    K.registro(5);
    K.cielo(g, { hasta: 1300 }); K.sierra(g, 1250, TI.lejos, { alto: 420, luz: TI.claro, nieve: true, semilla: 2 }); K.suelo(g, 1300, TI.medio, { a: TI.cerca });
    K.sol(g, 760, 640, 120);
    K.registro(1);
  }],
  ['bastidor', 'la pantalla se levanta', 'bosque', (g) => {
    K.mesa(g, TI.lejos);
    K.tinta(g, P.rect(180, 560, 720, 900), TI.papel);
    K.tinta(g, P.circulo(540, 1010, 220), TI.acento);
    K.bastidor(g, [120, 480, 960, 1560], 0.45, P.circulo(540, 1010, 220));
  }],
  ['paletas', 'siete, de 4 a 6 tintas', 'noche', (g) => {
    K.hoja(g, '#ede2c6');
    Object.keys(K.PALETAS).forEach((n, i) => {
      const pal = K.PALETAS[n], y = 330 + i * 165;
      ['claro', 'cielo', 'lejos', 'medio', 'cerca', 'acento'].forEach((k, j) => { K.usa(n); K.tinta(g, P.rect(120 + j * 140, y, 130, 120), pal[k]); });
      K.usa('noche'); K.letras(g, n.toUpperCase(), 120, y - 22, { tam: 44, letra: 'rotulo', alinea: 'left', color: '#0e1427', canto: false });
    });
  }],
  // ---------- fondos ----------
  ['cielo', 'bandas y estrellas de papel', 'noche', (g, lt, T, t) => { K.cielo(g, { hasta: 1600, estrellas: 160, t }); }],
  ['sol', 'disco y anillos de papel', 'desierto', (g) => { K.cielo(g, { hasta: 1500 }); K.sol(g, 540, 900, 230); K.colinas(g, 1350, TI.lejos); K.suelo(g, 1500, TI.medio, { a: TI.cerca }); }],
  ['rayos', 'cuñas de cartel', 'verbena', (g, lt) => { K.rayos(g, 540, 1000, TI.claro, TI.cielo, { n: 18, giro: lt * 0.2 }); K.sol(g, 540, 1000, 200, { anillos: 1 }); }],
  ['sierra', 'cara de luz dentada, nieve', 'invierno', (g) => { K.cielo(g, { hasta: 1400 }); K.sierra(g, 1150, TI.lejos, { alto: 520, luz: TI.claro, nieve: true, semilla: 5 }); K.sierra(g, 1400, TI.medio, { alto: 300, luz: TI.lejos, semilla: 8 }); K.suelo(g, 1500, TI.medio, { a: TI.cerca }); }],
  ['colinas', 'lejos claro, cerca oscuro', 'bosque', (g) => { K.cielo(g, { hasta: 1300 }); K.colinas(g, 1000, TI.cielo, { semilla: 1 }); K.colinas(g, 1200, TI.lejos, { semilla: 2 }); K.colinas(g, 1450, TI.medio, { semilla: 3, alto: 180 }); K.colinas(g, 1700, TI.cerca, { semilla: 4, alto: 200 }); }],
  ['ciudad', 'bloques y ventanas', 'noche', (g) => { K.cielo(g, { hasta: 1400, estrellas: 80 }); K.ciudad(g, 1100, TI.lejos, { alto: 500, semilla: 1 }); K.ciudad(g, 1450, TI.cerca, { alto: 420, ventanas: 0.25, semilla: 2 }); }],
  ['agua', 'plana, con brillos que corren', 'puerto', (g, lt, T, t) => { K.cielo(g, { hasta: 1100 }); K.sol(g, 700, 800, 130); K.agua(g, 1050, TI.medio, { t }); }],
  ['suelo y camino', 'el papel es lo más claro', 'noche', (g) => { K.cielo(g, { hasta: 1000, estrellas: 60 }); K.suelo(g, 1000, TI.lejos, { a: TI.cerca }); K.camino(g, 540, 1000, 1920, 160, 900); }],
  ['pared y ventanal', 'interior, lo de fuera dentro', 'alba', (g) => { K.pared(g, -200, 1350, TI.claro, { juntas: 'rayas', zocalo: 160 }); K.ventanal(g, 260, 520, 560, 640, (g) => { K.cielo(g, { hasta: 1200 }); K.sol(g, 640, 740, 80); K.colinas(g, 1060, TI.lejos); }); K.suelo(g, 1350, TI.lejos, { tablas: 8, a: TI.medio }); }],
  ['mesa', 'vista desde arriba (cenital)', 'desierto', (g) => { K.mesa(g, TI.cielo); K.placa(g, 540, 1300, 560, 700, { color: TI.papel }); K.taza(g, 820, 820, 180, { color: TI.medio }); }],
  // ---------- formas y objetos ----------
  ['caja', 'tapa clara, lado oscuro', 'puerto', (g) => { fondoCielo(g); K.sombra(g, 560, 1500, 700, { sobre: TI.medio }); K.caja(g, 520, 1500, 600, 520, { color: TI.lejos, cinta: TI.acento, prof: 160 }); }],
  ['cilindro', 'bandas de luz y sombra', 'bosque', (g) => { fondoCielo(g); K.cilindro(g, 380, 1500, 280, 640, { color: TI.acento }); K.cilindro(g, 720, 1500, 220, 420, { color: TI.lejos }); }],
  ['bola', 'media luna de sombra', 'verbena', (g) => { fondoCielo(g); K.sombra(g, 540, 1500, 500); K.bola(g, 540, 1180, 300, { color: TI.lejos }); }],
  ['placa', 'cartel, tarjeta, puerta', 'invierno', (g) => { fondoCielo(g); K.placa(g, 540, 1300, 640, 760, { color: TI.papel }); K.titular(g, 'abierto', 540, 900, { tam: 140, color: TI.medio }); }],
  ['pino y árbol', 'siluetas con su luz', 'bosque', (g) => { fondoCielo(g, { hasta: 1500 }); K.pino(g, 330, 1500, 820, TI.medio, { luz: TI.lejos }); K.arbol(g, 760, 1500, 700, TI.cerca, { luz: TI.medio }); }],
  ['casa', 'fachada y ventanas', 'alba', (g) => { fondoCielo(g); K.casa(g, 540, 1500, 600, 520, { color: TI.lejos, luz: true }); }],
  ['taza y planta', 'objetos de casa', 'puerto', (g, lt, T, t) => { K.pared(g, -200, 1250, TI.claro, { zocalo: 0 }); K.tinta(g, P.rect(-200, 1250, 1480, 900), TI.lejos); K.taza(g, 340, 1250, 300, { color: TI.acento, humo: t }); K.planta(g, 740, 1250, 520, { color: TI.medio, maceta: TI.cerca, t }); }],
  ['moneda', 'gira de canto a frente', 'verbena', (g, lt) => { K.rayos(g, 540, 1000, TI.claro, TI.cielo); K.moneda(g, 540, 1000, 280, { giro: 0.1 }); }],
  ['lámpara', 'el haz es papel', 'noche', (g) => { K.pared(g, -400, 2000, TI.cielo, { juntas: 'rayas' }); K.lampara(g, 540, 640, 260, { haz: 1000 }); K.persona(g, 540, 1600, 620, { ropa: TI.medio, piel: TI.claro }); }],
  ['nube', 'plana, base recta', 'puerto', (g) => { K.cielo(g, { hasta: 1900 }); K.nube(g, 420, 900, 360); K.nube(g, 760, 1300, 260, TI.claro); }],
  // ---------- personas ----------
  ['persona', 'silueta en bandas', 'alba', (g) => { fondoCielo(g); K.persona(g, 540, 1520, 1000, { ropa: TI.medio, brazos: [0.15, 2.4], estilo: 'largo' }); }],
  ['persona anda', 'anda: lt * 9', 'puerto', (g, lt) => { fondoCielo(g); K.persona(g, 540, 1520, 1000, { ropa: TI.acento, anda: lt * 9 + 1, estilo: 'gorra', pantalon: TI.medio }); }],
  ['gente', 'pelos, ropas, tamaños', 'desierto', (g) => { fondoCielo(g); K.persona(g, 270, 1500, 760, { ropa: TI.lejos, estilo: 'mono', piel: TI.claro }); K.persona(g, 540, 1500, 880, { ropa: TI.acento, estilo: 'corto', brazos: [0.2, 1.5] }); K.persona(g, 800, 1500, 560, { ropa: TI.medio, estilo: 'largo', piel: TI.cielo, mira: -1 }); }],
  ['busto', 'primer plano, media cara', 'verbena', (g, lt, T, t) => { K.rayos(g, 540, 900, TI.claro, TI.cielo); K.busto(g, 540, 1620, 230, { ropa: TI.medio, piel: TI.claro, habla: t, estilo: 'corto' }); }],
  ['mano', 'señala, abierta, pulsa', 'bosque', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.cielo); K.mano(g, 280, 1650, 300, -1.2, { ropa: TI.medio }); K.mano(g, 800, 1700, 300, -1.9, { gesto: 'abierta', ropa: TI.acento }); K.mano(g, 560, 350, 300, Math.PI / 2, { gesto: 'pulsa', ropa: TI.cerca }); }],
  // ---------- pantallas ----------
  ['móvil', 'con lo de dentro', 'noche', (g) => { fondoCielo(g, { estrellas: 60 }); K.movil(g, 540, 1050, 900, { contenido: (g, c) => { K.filas(g, [c[0], c[1] + 60, c[2], c[1] + 500], 1, { n: 5, destaca: 2 }); K.boton(g, 540, c[3] - 120, 300, 90, 'pagar'); } }); }],
  ['portátil', 'pantalla grande', 'invierno', (g) => { K.pared(g, -200, 1300, TI.claro, {}); K.tinta(g, P.rect(-200, 1300, 1480, 800), TI.lejos); K.portatil(g, 540, 1300, 760, { contenido: (g, c) => K.barras(g, c[0] + 60, c[3] - 40, c[2] - c[0] - 120, 260, [0.4, 0.7, 0.5, 1], { destaca: 3 }) }); }],
  ['ventana', 'app o web', 'puerto', (g) => { K.bandas(g, [-100, -100, 1180, 2020], TI.claro, TI.cielo); K.ventana(g, 110, 600, 860, 760, { contenido: (g, c) => { K.filas(g, [c[0], c[1], c[2], c[1] + 400], 1, { n: 4 }); K.icono(g, 'si', c[2] - 110, c[3] - 110, 70); } }); }],
  ['botón y cursor', 'pulsado: 0 a 1', 'alba', (g, lt) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.boton(g, 540, 960, 620, 180, 'comprar', { pulsado: 0.6 }); K.cursor(g, 660, 1010, 200); }],
  ['barra', 'avanza a saltos', 'bosque', (g, lt) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.barra(g, 140, 920, 800, 110, 0.7); K.etiqueta(g, 'cargando', 540, 1120, { sobre: TI.claro }); }],
  ['iconos', 'signo de papel calado', 'verbena', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); ['si', 'no', 'mas', 'play', 'alerta', 'estrella', 'corazon', 'reloj', 'casa', 'rayo'].forEach((n, i) => K.icono(g, n, 250 + (i % 3) * 290, 600 + Math.floor(i / 3) * 290, 110, { color: i % 2 ? TI.lejos : TI.acento })); }],
  ['código', 'mono, letra a letra', 'noche', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.cerca); K.codigo(g, ['$ npm run build', '> compilando...', 'ok listo en 2,1 s'], 110, 860, 1, { tam: 50 }); }],
  // ---------- rótulos, cifras y signos ----------
  ['titular', 'Anton, impreso en el cielo', 'desierto', (g) => { K.cielo(g, { hasta: 1500 }); K.sol(g, 540, 1150, 220); K.titular(g, 'mañana', 540, 650, { tam: 230, sobre: TI.cielo }); K.suelo(g, 1500, TI.medio, { a: TI.cerca }); }],
  ['etiqueta', 'rótulo espaciado, 44 px o más', 'puerto', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.etiqueta(g, 'paso uno', 540, 760, { tam: 60 }); K.etiqueta(g, 'nuevo', 540, 1000, { tam: 60, fondo: TI.cerca }); K.etiqueta(g, 'hoy', 540, 1240, { tam: 60, fondo: TI.acento }); }],
  ['cifra', 'enorme, cuenta con u', 'noche', (g) => { K.cielo(g, { hasta: 1900, estrellas: 80 }); K.cifra(g, 1250, 540, 960, { tam: 330, despues: '€' }); K.etiqueta(g, 'al año', 540, 1230, { tam: 56, sobre: TI.cielo, color: TI.papel }); }],
  ['ficha', 'panel oscuro, perforado', 'alba', (g) => { K.cielo(g, { hasta: 1600 }); K.ficha(g, 200, 520, 680, [{ etiqueta: 'día', valor: '30' }, { etiqueta: 'desde casa', valor: '12 km', grande: true }, { etiqueta: 'tiempo', valor: '40 min' }]); }],
  ['banda', 'la de información, abajo', 'invierno', (g) => { K.cielo(g, { hasta: 1100 }); K.sierra(g, 1000, TI.lejos, { alto: 400, luz: TI.claro, nieve: true }); K.suelo(g, 1100, TI.medio); K.banda(g, 1020, [{ etiqueta: 'alto', valor: '2.400' }, { etiqueta: 'horas', valor: '5' }, { etiqueta: 'nivel', valor: 'medio' }]); }],
  ['flecha', 'de bloque, crece', 'verbena', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.flecha(g, 160, 1400, 860, 700, { grosor: 70 }); K.flecha(g, 160, 760, 560, 760, { grosor: 40, color: TI.cerca }); }],
  ['ruta', 'trazos que se estampan', 'bosque', (g) => { K.mesa(g, TI.claro); K.ruta(g, [[180, 1500], [320, 1100], [700, 1180], [560, 800], [880, 560]], { grosor: 18, u: 1 }); }],
  ['proceso', 'pasos numerados', 'puerto', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.proceso(g, [[240, 700], [760, 980], [300, 1300]], { nombres: ['pide', 'llega', 'abre'], r: 90 }); }],
  ['barras', 'crecen con una pasada', 'desierto', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.barras(g, 150, 1350, 780, 700, [3, 5, 4, 8], { destaca: 3, etiquetas: ['ene', 'feb', 'mar', 'abr'] }); }],
  ['quesito', 'la parte en acento', 'noche', (g) => { K.cielo(g, { hasta: 1900, estrellas: 60 }); K.quesito(g, 540, 1000, 320, 0.68, { texto: '68 %' }); }],
  ['sello', 'cae de golpe (prensa)', 'alba', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.placa(g, 540, 1400, 640, 760, { color: TI.papel }); K.sello(g, 'pagado', 600, 1040, 210, { color: TI.acento }); }],
  ['foco', 'anillos alrededor de algo', 'invierno', (g) => { K.cielo(g, { hasta: 1900 }); K.foco(g, 540, 1000, 200, { n: 3, color: TI.papel }); K.icono(g, 'estrella', 540, 1000, 170); }],
  ['subraya', 'una regla de acento', 'verbena', (g) => { K.tinta(g, P.rect(-100, -100, 1300, 2200), TI.claro); K.titular(g, 'lo que importa', 540, 900, { tam: 130, color: TI.cerca }); K.subraya(g, 150, 930, 1010); }],
];

export const SHOTS = piezas.map(([nombre, texto, paleta, dibuja], i) => ({
  nombre, texto, paleta, start: i, end: i + 1, tr: 'corte', camara: K.quieta(540, 960, 1), dibuja,
}));
export const DURATION = SHOTS.length;
