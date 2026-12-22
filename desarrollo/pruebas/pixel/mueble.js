// Montar un mueble: un solo sitio (un salón de día con su ventana). Frase 1: alguien atornilla, la estantería se
// levanta en «mueble» y le encanta en «gusta». Frase 2: la cámara va hacia la estantería, que en «torcido» se tuerce
// con un golpe y la persona sigue feliz.
import * as K from './kit/index.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;
const hex = K.hex, WHITE = K.C.blanco;
const T_MONTAS = v.t('montas'), T_MUEBLE = v.t('mueble'), T_GUSTA = v.t('gusta'), T_MAS = v.t('mas');
const f2 = v.frase(2), T_AUNQUE = f2.t('aunque'), T_TORCIDO = f2.t('torcido');
const PINO = ['#4a2c14', '#8e5c2c', '#c48a4a', '#e0aa66', '#f6d09a'];
const LIBROS = ['rojo', 'azul', 'verde', 'oro', 'morado', 'cian'];

// el polvo que suelta al torcerse: motas claras sueltas que caen y flotan (no una nube), deterministas
function polvo(p, x, y, t) {
  if (t < 0 || t > 1.6) return;
  p.place(0, 0);
  for (let i = 0; i < 22; i++) {
    const r = (n) => K.px.rand(i, n), a = -Math.PI * (0.1 + r(1) * 0.8), vel = 18 + r(2) * 26;
    const px = Math.round(x + (r(3) - 0.5) * 50 + Math.cos(a) * vel * t * 0.6), py = Math.round(y - r(4) * 40 + 10 * t * t - Math.sin(-a) * 6 * t);
    if (t > 0.6 + r(5) && K.npaso(t + i, 8) % 2) continue; // se apagan parpadeando
    p.px(px, py, r(6) > 0.5 ? hex('#f4f0e6') : hex('#d8c8a8'));
    if (r(7) > 0.8) p.glow(px, py, 3, hex('#ffe6a8'), 0.25);
  }
}

// un destornillador en la mano (pieza pequeña nueva): mango rojo y punta de metal
function destornillador(p, x, y, ang) {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  K.pieza(p, [x - 14, y - 14, x + 14, y + 14], (q) => {
    q.place(0, 0);
    K.tubo(q, x - dx * 3, y - dy * 3, x + dx * 4, y + dy * 4, 4, 'rojo');
    q.line(x + dx * 4, y + dy * 4, x + dx * 11, y + dy * 11, K.RAMPA.metal[3]);
  });
}

export const SHOTS = [
  {
    nombre: 'salon', start: 0, end: DURATION, tr: 'corte',
    dibuja(p, lt, T, t, f) {
      const gs = K.golpes(lt, [T_MUEBLE, T_TORCIDO + 0.1]);
      if (gs.blanco) f.blanco = true;
      const tt = gs.t;
      // la cámara: de la persona a la estantería en la frase 2
      const cx = K.ir(tt, T_AUNQUE, T_AUNQUE + 0.9, -6, 14);
      K.camara(p, cx, 0, gs.dx, gs.dy);
      // el salón: pared cálida con una ventana de día que mete luz, cuadro, lámpara y suelo de madera
      K.pared(p, 192, { color: ['#3a2a3c', '#4a3448', '#5a3e52'], zocalo: '#2a1a24', ventana: { x: 14, y: 70, w: 40, h: 46, cielo: 'dia', luz: '#ffe6a8', nubes: true }, x0: -60, x1: 260 });
      K.suelo(p, 192, 'madera', { x0: -60, x1: 260, fuga: 96 });
      // la alfombra en perspectiva y la caja de herramientas abierta delante (por debajo del suelo, en penumbra)
      p.place(0, 0);
      K.losa(p, [[20, 200], [150, 200], [176, 236], [-6, 236]], { rampa: ['#2a0e18', '#4a1424', '#6a1e2e', '#8a2a3a', '#a8404a'] });
      for (let y = 204; y < 236; y += 6) p.rect(10 - (y - 200) * 0.4, y, 150 + (y - 200) * 0.8, 1, hex('#8a2a3a'));
      K.caja(p, 150, 232, 30, 12, 8, { rampa: 'rojo', detalle: (q, x0, y0, w, h) => { q.rect(x0 + 2, y0 + 4, w - 4, 1, K.RAMPA.rojo[1]); } });
      K.tubo(p, 136, 222, 150, 214, 2, 'metal'); K.tubo(p, 152, 220, 160, 210, 3, 'oro');
      // la estantería: tablas tiradas en el suelo hasta «mueble»; después, de pie (y torcida al final)
      const ex = 122, ey = 192;
      if (tt < T_MUEBLE) {
        for (let k = 0; k < 4; k++) K.caja(p, ex - 4 + (k % 2) * 6, ey - k * 5, 60 - k * 6, 5, 8, { rampa: PINO });
        K.fx(p, 'chispas', (tt - T_MONTAS) % 0.45, ex - 22, ey - 18, { seed: 1 + Math.floor((tt - T_MONTAS) / 0.45), palette: K.paleta(K.RAMPA.oro) });
      } else {
        // al torcerse: se va de lado (sesgo) y se balancea (ángulo que se amortigua), pero queda en pie
        const d = tt - T_TORCIDO - 0.1, sesgo = d > 0 ? K.ir(tt, T_TORCIDO + 0.1, T_TORCIDO + 0.25, 0, 13, (u) => u) : 0;
        const ang = d > 0 ? Math.round(Math.sin(d * 14) * Math.exp(-d * 3.2) * 6) / 60 : 0;
        const sube = K.ir(tt, T_MUEBLE, T_MUEBLE + 0.25, 30, 112);
        K.estanteria(p, ex, ey, 64, sube, { rampa: PINO, baldas: 4, semilla: 5, sesgo, angulo: ang, pivote: [ex - 32, ey] });
      }
      K.charco(p, ex, ey + 2, 46, '#ffe6a8', 0.3);
      K.fx(p, 'puf', tt - T_MUEBLE, ex, ey - 50, { seed: 4, vel: 1.8 });
      polvo(p, ex + 6, ey - 20, tt - T_TORCIDO - 0.1);
      // la persona: atornilla agachada (pose «lleva» que se alterna), celebra en «gusta» y mira contenta su obra
      const pose = tt < T_MUEBLE ? (K.npaso(tt, 6) % 2 ? 'lleva' : 'senala') : tt < T_GUSTA ? 'quieto' : tt < T_AUNQUE ? 'celebra' : tt < T_TORCIDO ? 'senala' : 'celebra';
      const yo = K.persona(p, 50, 192, { piel: 'piel2', pelo: 'pelo3', peinado: 'coleta', ropa: 'verde', pantalon: 'vaquero', zapatos: 'rojo', alto: 96, pose, cara: tt < T_GUSTA ? 'normal' : 'feliz', t: lt, luz: { color: '#ffe6a8', lado: [-1, -1] } });
      if (tt < T_MUEBLE) destornillador(p, yo.mano[0], yo.mano[1], -0.4 + (K.npaso(tt, 6) % 2) * 0.5);
      // le gusta: corazones que suben de la cabeza
      if (tt > T_GUSTA) K.fx(p, 'enamorado', tt - T_GUSTA, yo.cabeza[0], Math.max(yo.cabeza[1] + 4, 84), { seed: 3 });
      K.penumbra(p, 212, { fuerza: 0.6, color: '#1a0e18' });
      K.fija(p, gs.dx, gs.dy);
      // los rótulos: «¡MÁS!» en «más»; «TORCIDO» cae en su palabra
      if (tt > T_MAS - 0.05 && tt < T_AUNQUE - 0.15) K.rotulo(p, '¡MÁS!', 90, 56, { escala: 4, rampa: 'rosa', salto: K.tramo(tt, T_MAS - 0.05, T_MAS + 0.3), brillo: K.tramo(tt, T_MAS + 0.3, T_MAS + 0.8) });
      if (tt > T_TORCIDO) K.rotulo(p, 'TORCIDO', 90, 58, { escala: 3, rampa: 'naranja', salto: K.tramo(tt, T_TORCIDO, T_TORCIDO + 0.3) });
    },
  },
];
