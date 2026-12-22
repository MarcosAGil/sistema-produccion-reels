// Una frase en el terminal: el mismo escritorio de noche de principio a fin.
// 1) El cuarto: ventana con la ciudad, flexo, el monitor con el terminal donde se escribe «ordena la carpeta», el
//    teclado delante y la tecla INTRO que se pulsa con un golpe en «intro».
// 2) El monitor de cerca: dentro de la misma ventana del terminal, una carpeta con archivos revueltos que vuelan solos
//    a sus subcarpetas (FOTOS, DOCS, MÚSICA) mientras la barra de progreso se llena; en «resto», hecho.
import * as K from './kit/index.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;
const hex = K.hex, WHITE = K.C.blanco;
const T_ESCRIBES = v.t('escribes'), T_FRASE = v.t('frase'), T_TERMINAL = v.t('terminal'), T_PULSAS = v.t('pulsas'), T_INTRO = v.t('intro');
const CORTE = v.frase(2).corte, f2 = v.frase(2), T_PROGRAMA = f2.t('programa'), T_HACE = f2.t('hace'), T_RESTO = f2.t('resto');
const ORDEN = 'ordena la carpeta';
const VERDE = '#7ee88a', CIAN = '#4ce8d8';

// el cuarto de noche: pared, ventana con la ciudad, flexo, la mesa y lo que hay encima
function cuarto(p, lt, cam) {
  K.pared(p, 150, { y0: -40, color: ['#141222', '#1b1830', '#221e3a'], zocalo: '#0e0c18', x0: -40, x1: 260,
    ventana: { x: 116, y: 16, w: 52, h: 54, cielo: 'noche', luz: '#4ce8d8', paisaje: (q, x, y, w, h) => { K.ciudad(q, y + h + 4, lt, { capa: 0, semilla: 3, alto: 0.6 }); K.ciudad(q, y + h + 10, lt, { capa: 1, semilla: 5, alto: 0.5 }); } } });
  K.suelo(p, 150, 'moqueta', { x0: -40, x1: 260, fuga: 90 });
}

// un archivo (pieza nueva hecha con rectángulos): hoja con esquina doblada y la banda de su tipo
function archivo(q, x, y, tipo) {
  const C = { foto: ['#3f8cff', '#7ee88a'], doc: ['#e4dcc8', '#8a8ca0'], musica: ['#f07aa8', '#9a48ec'] }[tipo];
  K.pieza(q, [x - 1, y - 1, x + 13, y + 17], (r) => {
    r.place(0, 0);
    r.rect(x, y, 12, 16, hex('#f4f0e6')); r.rect(x, y, 12, 1, WHITE); r.rect(x + 8, y, 4, 4, hex('#c8c8d8'));
    r.rect(x + 2, y + 5, 8, 6, hex(C[0]));
    if (tipo === 'foto') { r.tri(x + 2, y + 11, x + 5, y + 7, x + 8, y + 11, hex(C[1])); r.px(x + 8, y + 6, hex('#ffe066')); }
    else if (tipo === 'musica') { r.rect(x + 6, y + 6, 1, 4, hex('#17121f')); r.rect(x + 4, y + 9, 2, 2, hex('#17121f')); r.rect(x + 7, y + 6, 2, 1, hex('#17121f')); }
    else { for (let k = 0; k < 3; k++) r.rect(x + 3, y + 6 + k * 2, 6 - (k % 2) * 2, 1, hex(C[1])); }
    r.rect(x + 2, y + 13, 7, 1, hex('#c8c8d8'));
  });
}
// una carpeta (pieza nueva): pestaña, cuerpo amarillo y su etiqueta pequeña
function carpeta(q, x, y, nombre, lleno, brillo) {
  const O = K.RAMPA.oro;
  K.pieza(q, [x, y - 4, x + 40, y + 28], (r) => {
    r.place(0, 0);
    r.rect(x, y - 4, 16, 5, O[2]); r.rect(x, y - 4, 16, 1, O[4]);
    r.rect(x, y, 40, 28, O[2]); r.rect(x, y, 40, 1, O[4]); r.rect(x, y + 27, 40, 1, O[1]);
    for (let k = 0; k < Math.min(3, lleno); k++) r.rect(x + 4 + k * 3, y - 3 + k * 2, 14, 6, hex(k % 2 ? '#e4dcc8' : '#f4f0e6'));
    r.rect(x, y + 8, 40, 20, O[3]); r.rect(x, y + 8, 40, 1, O[4]); r.rect(x, y + 8, 1, 20, O[4]);
  });
  q.place(0, 0);
  K.linea(q, nombre, x + 20, y + 15, { font: 'pequena', color: '#4a2c08', alinea: 'centro' });
  if (brillo > 0) q.glow(x + 20, y + 12, 24, O[3], 0.45 * brillo);
}

export const SHOTS = [
  {
    nombre: 'escritorio', start: 0, end: CORTE, tr: 'glitch', trDura: 0.4,
    dibuja(p, lt, T, t, f) {
      const g = K.golpe(lt, T_INTRO);
      if (g.blanco) f.blanco = true;
      const tt = g.t, [dx, dy] = K.deriva(lt);
      K.camara(p, dx, dy, g.dx, g.dy);
      cuarto(p, lt);
      // el flexo, a la izquierda, con su cono de luz cálida sobre la mesa
      K.tubo(p, 16, 150, 26, 96, 3, 'metal'); K.tubo(p, 26, 96, 44, 104, 3, 'metal');
      K.pieza(p, [38, 98, 54, 112], (q) => { q.place(0, 0); q.poly([[40, 100], [50, 102], [54, 110], [38, 108]], K.RAMPA.rojo[2]); q.rect(40, 100, 8, 1, K.RAMPA.rojo[4]); });
      K.foco(p, 46, 110, 172, 22, '#ffd27a', 0.16);
      // la mesa ocupa el ancho; el monitor grande encima, con el terminal
      const y = K.mesa(p, 90, 214, 190, 50, { rampa: 'madera', fondo: 10 });
      const escritas = Math.floor(K.tramo(tt, T_FRASE - 0.1, T_TERMINAL + 0.4) * ORDEN.length);
      K.monitor(p, 92, y - 2, 132, (q, x0, y0, w, h) => {
        q.place(0, 0);
        for (let k = 0; k < 3; k++) q.rect(x0 + 3 + k * 4, y0 + 3, 2, 2, hex(['#ff5a50', '#ffe066', '#7ee88a'][k]));
        q.rect(x0, y0 + 7, w, 1, hex('#1f3a4a'));
        K.linea(q, '~/descargas', x0 + 4, y0 + 10, { font: 'pequena', color: '#58b4ec' });
        K.parrafo(q, '> ' + ORDEN, x0 + 4, y0 + 20, { escala: 2, max: w - 8, color: VERDE, cuantas: 2 + escritas, cursor: tt < T_INTRO, t: lt, interlinea: 11 });
        if (tt > T_INTRO) K.linea(q, 'ejecutando...', x0 + 4, y0 + h - 12, { color: CIAN });
      }, { brillo: VERDE, k: 1.2 });
      // delante: el teclado con la tecla INTRO y la taza
      K.teclado(p, 70, y + 22, 96, { pulsada: 'intro', u: K.tramo(tt, T_PULSAS, T_INTRO) * (tt < T_INTRO + 0.25 ? 1 : 0) });
      K.tecla(p, 140, y + 24, 30, 18, tt > T_INTRO - 0.08 && tt < T_INTRO + 0.25 ? 1 : 0, { letra: 'INTRO', rampa: 'blanco', luz: '#7ee88a' });
      K.cilindro(p, 22, y + 16, 7, 12, { rampa: 'rojo' });
      p.place(0, 0);
      for (let k = 0; k < 3; k++) for (let s = 0; s < 10; s++) { const yy = y + 2 - s - ((K.npaso(lt, 8) + k * 3) % 4); p.px(18 + k * 3 + Math.round(Math.sin(s * 0.7 + K.npaso(lt, 6) * 0.6 + k) * 1.5), yy, hex('#8a8ca0')); }
      K.fx(p, 'chispas', tt - T_INTRO, 140, y + 10, { seed: 2, palette: K.paleta(K.RAMPA.verde) });
      K.penumbra(p, 212, { fuerza: 0.65 });
      K.fija(p, g.dx, g.dy);
      if (tt > T_INTRO - 0.1) K.cursor(p, 146, y + 4 - (tt < T_INTRO ? 4 : 0), { mano: true, escala: 2, pulsa: K.tramo(tt, T_INTRO, T_INTRO + 0.4) });
    },
  },
  {
    nombre: 'la carpeta', start: CORTE, end: DURATION, tr: 'corte',
    dibuja(p, lt, T, t, f) {
      const L = (x) => x - CORTE;
      const g = K.golpe(lt, L(T_RESTO));
      if (g.blanco) f.blanco = true;
      const tt = g.t;
      K.camara(p, 0, 0, g.dx, g.dy);
      cuarto(p, lt);
      // de cerca: el monitor llena la pantalla y debajo asoman el teclado y la mesa
      const y = K.mesa(p, 90, 262, 220, 40, { fondo: 10 });
      const avance = K.tramo(tt, L(T_PROGRAMA) - 0.1, L(T_RESTO) + 0.1);
      const tipos = ['foto', 'doc', 'musica'], N = 9;
      K.pantalla(p, 8, 44, 164, 150, (q, x0, y0, w, h) => {
        q.place(0, 0);
        for (let k = 0; k < 3; k++) q.rect(x0 + 3 + k * 4, y0 + 3, 2, 2, hex(['#ff5a50', '#ffe066', '#7ee88a'][k]));
        K.linea(q, '> ordena la carpeta', x0 + 18, y0 + 2, { font: 'pequena', color: VERDE });
        q.rect(x0, y0 + 9, w, 1, hex('#1f3a4a'));
        // las tres subcarpetas, arriba
        const dest = tipos.map((tp, i) => [x0 + 8 + i * 52, y0 + 18]);
        const llenas = [0, 0, 0];
        // los archivos revueltos abajo, que vuelan uno a uno a su carpeta
        for (let i = 0; i < N; i++) {
          const tp = tipos[i % 3], d = i % 3, sx = x0 + 8 + (i % 5) * 30 + Math.floor(K.px.rand(i, 3) * 10), sy = y0 + 64 + Math.floor(i / 5) * 26 + Math.floor(K.px.rand(i, 4) * 12);
          const u = K.tramo(avance, i / N, i / N + 0.18), [tx, ty] = [dest[d][0] + 14, dest[d][1] + 2];
          if (u >= 1) { llenas[d]++; continue; }
          const x = Math.round(sx + (tx - sx) * u * u), yy = Math.round(sy + (ty - sy) * u) - Math.round(Math.sin(u * Math.PI) * 14);
          archivo(q, x, yy + (u === 0 ? K.npaso(lt + i, 4) % 2 : 0), tp);
        }
        tipos.forEach((tp, i) => carpeta(q, dest[i][0], dest[i][1], ['FOTOS', 'DOCS', 'MÚSICA'][i], llenas[i], llenas[i] > 0 ? 1 - K.tramo((avance * N) % 3, 0, 1) : 0));
        // la barra de progreso, abajo de la misma ventana
        K.barra(q, x0 + 8, y0 + h - 14, w - 16, 7, avance, { rampa: 'verde' });
        K.linea(q, Math.round(avance * 100) + ' %', x0 + w / 2, y0 + h - 24, { font: 'pequena', color: VERDE, alinea: 'centro' });
        if (tt > L(T_RESTO)) K.linea(q, 'hecho', x0 + 8, y0 + h - 24, { font: 'pequena', color: '#ffe066' });
      }, { brillo: VERDE, borde: 4, marco: 'negro' });
      K.teclado(p, 76, y + 26, 120, {});
      K.fx(p, 'recoge', tt - L(T_RESTO), 90, 120, { seed: 3 });
      K.penumbra(p, 212, { fuerza: 0.65 });
      K.fija(p, g.dx, g.dy);
    },
  },
];
