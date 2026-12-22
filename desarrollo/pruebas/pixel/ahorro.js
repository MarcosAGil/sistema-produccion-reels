// Un euro al día: el mismo rincón de una casa al atardecer, de principio a fin.
// 1) Una mano mete una moneda en un tarro de cristal vacío desde el primer segundo: cae, rebota, destella y el
//    contador marca «1 €»; en «nada», el tarro sigue casi vacío.
// 2) Pasa el año: el calendario de la pared pasa sus hojas, caen monedas sin parar, las pilas crecen dentro del
//    tarro y el contador sube de 1 a 365 € con un golpe en «cinco».
import * as K from './kit/index.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;
const hex = K.hex, WHITE = K.C.blanco;
const T_EURO = v.t('euro'), T_NADA = v.t('nada'), CORTE = v.frase(2).corte;
const f2 = v.frase(2), T_ANO = f2.t('año'), T_TRES = f2.t('trescientos'), T_CINCO = f2.t('cinco');
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

// el rincón: pared cálida con ventana al campo al atardecer (nubes que pasan dentro del cristal), una balda y el suelo
function rincon(p, lt, cam, balda) {
  K.pared(p, 236, { y0: -60, color: ['#3a2236', '#47293f', '#55314a'], zocalo: '#24121f', x0: -60, x1: 260,
    ventana: { x: 102, y: 54, w: 58, h: 52, cielo: 'atardecer', luz: '#ffae35', nubes: true,
      paisaje: (q, x, y, w, h) => { K.colinas(q, y + h + 2, { alto: 18, semilla: 4, rampa: ['#2b1252', '#432468', '#6b2c6e'] }); } } });
  K.suelo(p, 236, 'madera', { x0: -60, x1: 260, fuga: 90 });
  // la balda de madera de la pared
  K.caja(p, 76, balda + 6, 150, 6, 10, { rampa: 'madera' });
  p.place(0, 0);
  for (const bx of [16, 136]) { p.rect(bx, balda + 6, 3, 9, K.RAMPA.madera[1]); p.rect(bx, balda + 6, 1, 9, K.RAMPA.madera[3]); }
}

// la mano que suelta la moneda: un brazo que entra por la derecha (tubo de manga y piel)
function mano(p, x, y, abierta) {
  K.pieza(p, [x - 8, y - 8, 200, y + 10], (q) => {
    q.place(0, 0);
    K.tubo(q, 196, y - 18, x + 8, y - 2, 10, 'azul');
    K.tubo(q, x + 8, y - 2, x + 1, y, 7, 'piel2');
    K.bola(q, x, y, 5, 4, 'piel2');
    if (abierta) { K.tubo(q, x - 2, y + 1, x - 6, y + 5, 3, 'piel2'); K.tubo(q, x + 1, y + 2, x - 2, y + 7, 3, 'piel2'); }
    else K.tubo(q, x - 2, y + 2, x + 2, y + 4, 3, 'piel2');
  });
}

export const SHOTS = [
  {
    nombre: 'primera moneda', start: 0, end: CORTE, tr: 'iris', trDura: 0.45,
    dibuja(p, lt, T, t, f) {
      const T_CAE = 0.75; // la moneda toca el fondo del tarro en «euro» (la frase empieza a la vez)
      const g = K.golpe(lt, T_CAE);
      if (g.blanco) f.blanco = true;
      const tt = g.t, [dx, dy] = K.deriva(lt, 1);
      K.camara(p, dx, dy, g.dx, g.dy);
      const balda = 170;
      rincon(p, lt, 0, balda);
      K.planta(p, 30, balda, 34, lt);
      K.reloj(p, 36, 82, 12, 7 + lt * 0.5);
      // el tarro vacío y la moneda que cae dentro con su rebote
      const tx = 86, suelta = 0.15;
      const yMano = 66;
      const caida = K.tramo(tt, suelta, T_CAE), yMon = tt < suelta ? yMano + 6 : Math.round(yMano + 6 + (balda - 6 - yMano - 6) * caida * caida);
      const bote = K.salto(tt, T_CAE, 0.3, 7) + K.salto(tt, T_CAE + 0.3, 0.16, 2);
      const enTarro = tt >= T_CAE;
      K.vidrio(p, tx, balda, 46, 62, { dentro: (q, x0, y0, x1, y1) => {
        if (enTarro) K.moneda(q, tx - 2, y1 - 5 - bote, 6, lt, { gira: false });
      } });
      if (!enTarro) K.moneda(p, tx - 2, yMon, 6, lt);
      mano(p, tx + 6, yMano, tt > suelta);
      K.fx(p, 'chispas', tt - T_CAE, tx - 2, balda - 8, { seed: 4, palette: K.paleta(K.RAMPA.oro) });
      K.fx(p, 'recoge', tt - T_CAE - 0.05, tx - 2, balda - 12, { seed: 2 });
      K.charco(p, tx, balda + 7, 40, '#ffae35', 0.3);
      // «nada»: un parpadeo de interrogación encima del tarro casi vacío
      if (tt > T_NADA - 0.1) K.bocadillo(p, tx + 26, balda - 86, tx + 10, balda - 66, { u: K.tramo(tt, T_NADA - 0.1, T_NADA + 0.2), signo: '?' });
      K.penumbra(p, 214, { fuerza: 0.6, color: '#1a0e18' });
      K.fija(p, g.dx, g.dy);
      if (tt > T_CAE - 0.02) K.cifra(p, 1, 90, 54, { escala: 4, despues: ' €', rampa: 'oro', salto: K.tramo(tt, T_CAE, T_CAE + 0.3), brillo: K.tramo(tt, T_CAE + 0.3, T_CAE + 0.9) });
    },
  },
  {
    nombre: 'un año', start: CORTE, end: DURATION, tr: 'corte',
    dibuja(p, lt, T, t, f) {
      const L = (x) => x - CORTE;
      const g = K.golpe(lt, L(T_CINCO));
      if (g.blanco) f.blanco = true;
      const tt = g.t, [dx, dy] = K.deriva(lt, 1, 2);
      K.camara(p, 20 + dx, 24 + dy, g.dx, g.dy);
      const balda = 196;
      rincon(p, lt, 20, balda);
      // el calendario de la pared: pasa los meses mientras la voz cuenta
      const u = K.tramo(tt, L(T_ANO), L(T_CINCO));
      const mes = Math.min(11, Math.floor(u * 12)), cal = [26, 122];
      K.pieza(p, [cal[0], cal[1], cal[0] + 34, cal[1] + 40], (q) => {
        q.place(0, 0);
        q.rect(cal[0], cal[1], 34, 40, hex('#f4f0e6')); q.rect(cal[0], cal[1], 34, 10, K.RAMPA.rojo[2]); q.rect(cal[0], cal[1], 34, 1, K.RAMPA.rojo[4]);
        K.linea(q, MESES[mes], cal[0] + 17, cal[1] + 2, { font: 'pequena', color: '#ffffff', alinea: 'centro' });
        for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) q.rect(cal[0] + 3 + i * 5, cal[1] + 14 + j * 6, 3, 3, (j * 6 + i) < ((u * 12) % 1) * 24 ? K.RAMPA.rojo[3] : hex('#b8ad96'));
      });
      // la hoja que se va: cae girando cada vez que cambia el mes
      const fase = (u * 12) % 1;
      if (u > 0 && u < 1 && fase < 0.5) K.pieza(p, [cal[0] - 20, cal[1] - 10, cal[0] + 60, cal[1] + 70], (q) => { q.place(0, 0); q.rect(cal[0] + Math.round(fase * 30), cal[1] + Math.round(fase * 60), 24, 18, hex('#e4dcc8')); q.rect(cal[0] + Math.round(fase * 30), cal[1] + Math.round(fase * 60), 24, 5, K.RAMPA.rojo[2]); }, { angulo: fase * 2.4, pivote: [cal[0] + 17, cal[1] + 20] });
      // el tarro grande y las pilas de monedas que crecen
      const tx = 106, n = Math.round(K.tramo(tt, L(T_ANO) - 0.1, L(T_CINCO) + 0.1) * 150);
      K.vidrio(p, tx, balda, 64, 84, { dentro: (q, x0, y0, x1, y1) => {
        const pilas = 5;
        for (let k = 0; k < pilas; k++) {
          const nk = Math.max(0, Math.min(34 - Math.abs(k - 2) * 3, Math.floor((n + (pilas - 1 - ((k * 2) % pilas))) / pilas) * (k === 2 ? 1.15 : 1)));
          if (nk > 0) K.monedas(q, x0 + 7 + k * 11, y1 - 1, Math.round(nk), 6, { semilla: k + 1 });
        }
      } });
      if (u > 0 && tt < L(T_CINCO) + 0.4) K.fx(p, 'lluvia-de-monedas', (lt - L(T_ANO)) % 1.2, tx - 4, balda - 104, { seed: 3 + Math.floor((lt - L(T_ANO)) / 1.2) });
      K.charco(p, tx, balda + 7, 50, '#ffe066', 0.25 + 0.15 * u);
      K.fx(p, 'confeti', tt - L(T_CINCO), tx, balda - 110, { seed: 6 });
      K.penumbra(p, 214, { fuerza: 0.6, color: '#1a0e18' });
      K.fija(p, g.dx, g.dy);
      K.cifra(p, 365, 90, 50, { escala: 4, despues: ' €', rampa: 'oro', desde: 1, u: K.tramo(tt, L(T_TRES) - 0.2, L(T_CINCO)), brillo: K.tramo(tt, L(T_CINCO), L(T_CINCO) + 0.6) });
    },
  },
];
