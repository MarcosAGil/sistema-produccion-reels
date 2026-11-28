// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. Una pieza nueva en el kit, una
// muestra nueva aquí. Los ejemplos mezclan temas a propósito: el kit no es de ninguno.
import * as K from '/motor/src/kit.js';

const L = K.LOOK;
const SH = [];
const pieza = (nombre, texto, fn) => { const start = SH.length; SH.push({ nombre, texto, start, end: start + 1, dibuja: (g, lt, T, t) => fn(g, t, lt) }); };
const rotulo = (g, s, x, y, tam = 34) => { g.save(); g.font = `700 ${tam}px Lora`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = L.tinta; g.fillText(s, x, y); g.restore(); };
const sala = (g, yh = 1380, motivo = 'rombos') => { K.pared(g, -200, yh, { color: L.g2, motivo }); K.suelo(g, yh, { motivo: 'tablas', color: L.g4 }); };

pieza('persona', 'persona(g, x, y, alto, { cabeza, brazos, piernas, animo })', (g, t) => {
  sala(g, 1420);
  K.sombraSuelo(g, 330, 1500, 260); K.sombraSuelo(g, 760, 1500, 260);
  K.persona(g, 320, 1500, 760, { cabeza: 'gorra', brazos: ['saluda', 'cadera'], animo: 'contento', piernas: 'anda', ropa: L.g5 });
  K.persona(g, 770, 1500, 740, { cabeza: 'mono', brazos: ['abajo', 'abre'], manos: [null, 'pulgar'], animo: 'risa', dir: -1, ropa: L.g6, mira: [-0.6, 0] });
});
pieza('cabezas y ropa', "cabeza: 'gorra', 'sombrero', 'mono', 'rizo', 'calva'", (g, t) => {
  K.fondo(g, L.g3);
  [['sombrero', 'risa', L.g6, ['arriba', 'arriba']], ['rizo', 'duda', L.g4, ['piensa', 'abajo']], ['calva', 'pena', L.g5, ['abajo', 'abajo']], ['mono', 'contento', L.g2, ['ofrece', 'cadera']]].forEach(([c, a, ropa, br], i) => {
    const x = 280 + (i % 2) * 520, y = 1060 + Math.floor(i / 2) * 640;
    K.persona(g, x, y, 520, { cabeza: c, animo: a, ropa, brazos: br, fase: i * 0.25, semilla: i });
    rotulo(g, c, x, y + 50);
  });
});
pieza('caras', "cara(g, x, y, h, { animo, mira }): contento, risa, sorpresa...", (g) => {
  K.fondo(g, L.g4);
  K.animos.forEach((a, i) => {
    const x = 200 + (i % 3) * 340, y = 560 + Math.floor(i / 3) * 420;
    K.tinta(g, K.F.elipse(x, y, 140, 160), { relleno: L.blanco, banda: 0.1 });
    K.cara(g, x, y - 20, 56, { animo: a, mira: [0.3 * ((i % 3) - 1), 0], parpadea: false, semilla: i });
    K.cartel(g, a, x, y + 205, 1, { tam: 30 });
  });
});
pieza('guantes', "guante(g, x, y, ang, s, pose): abierta, puño, señala, pulgar, sujeta", (g) => {
  K.fondo(g, L.g3);
  ['abierta', 'puño', 'señala', 'pulgar', 'sujeta'].forEach((p, i) => {
    const x = 270 + (i % 2) * 520, y = 600 + Math.floor(i / 2) * 420;
    K.manguera(g, [x - 230, y + 120], [x - 70, y], 0.25, { ancho: 30 });
    K.guante(g, x - 70, y, -0.5 + (p === 'pulgar' ? 0.4 : 0), 70, p);
    rotulo(g, p, x + 40, y + 160, 40);
  });
});
pieza('manguera', 'brazo(), pierna(), pasos(t, modo): anda, corre, salta', (g, t) => {
  sala(g, 1300, 'rayas');
  ['anda', 'corre', 'salta'].forEach((m, i) => {
    const x = 220 + i * 320, y = 1420, s = m === 'salta' ? 90 * K.bote(t) : 0;
    K.sombraSuelo(g, x, y, 200, s);
    K.cobra(g, x, y, { ancho: 200, alto: 250, piernas: m, salto: s, inclina: m === 'corre' ? 0.15 : 0, animo: m === 'corre' ? 'sorpresa' : 'contento', brazos: [[-90, m === 'salta' ? -140 : 60], [90, m === 'salta' ? -140 : -40]],
      cuerpo: (g, x, b, w, h) => K.tinta(g, K.F.elipse(x, b - h / 2, w / 2, h / 2), { relleno: L.blanco }) });
    if (m === 'corre') K.velocidad(g, x - 120, 1160, 0, 160, 3);
    rotulo(g, m, x, 1560, 44);
  });
  K.brazo(g, [140, 640], [940, 760], { ancho: 34, mano: 60, curva: 0.3, pose: 'señala' });
  rotulo(g, 'un brazo llega a cualquier sitio', 540, 900, 38);
});
pieza('cobra: cualquier cosa con vida', 'cobra(g, x, y, { cuerpo, ancho, alto, brazos, piernas, animo })', (g, t) => {
  sala(g, 1360);
  K.sombraSuelo(g, 290, 1440, 300); K.sombraSuelo(g, 790, 1440, 260);
  K.cobra(g, 290, 1440, { ancho: 300, alto: 440, animo: 'risa', brazos: [[-110, -150], [120, 80]], manos: ['abierta', 'pulgar'],
    cuerpo: (g, x, b, w, h) => K.cilindro(g, x, b, w / 2, h, { color: L.g1 }), delante: (g, x, b, w, h) => K.humo(g, x, b - h - 30, t - 0.6, { n: 5, dura: 2 }) });
  K.cobra(g, 790, 1440, { ancho: 240, alto: 470, animo: 'sorpresa', fase: 0.5, brazos: [[-100, -60], [100, -160]], manos: ['señala', 'abierta'], cara: { y: 1440 - 150 - 270, h: 44 },
    cuerpo: (g, x, b, w, h) => K.pantalla(g, x, b, w, h, { tipo: 'movil', dentro: (g, pw, ph) => { K.cifra(g, '12:30', pw / 2, ph * 0.72, 1, { tam: 56, bota: 0 }); } }) });
  K.bombilla(g, 560, 700, 80, 1);
  K.cara(g, 560, 690, 26, { animo: 'contento', nariz: false });
});
pieza('volúmenes: caja y cilindro', 'caja(g, x, y, w, h, d, { frente, abre }), cilindro(g, x, y, r, h)', (g, t) => {
  sala(g, 1300, 'ladrillo');
  K.caja(g, 300, 1480, 380, 300, 140, { color: L.g2, abre: 0.5 + 0.5 * Math.sin(t * 3), frente: (g, x, y, w, h) => { K.raya(g, [[x + w / 2, y], [x + w / 2, y + h]], { suave: false, grosor: 26, color: L.g4 }); } });
  K.caja(g, 300, 1100, 260, 240, 100, { color: L.g5, lado: -1, frente: (g, x, y, w, h) => K.cartel(g, 'frente', x + w / 2, y + h / 2, 1, { tam: 30, claro: true }) });
  K.cilindro(g, 780, 1480, 140, 420, { color: L.g1 });
  K.cilindro(g, 780, 960, 90, 200, { color: L.g4, boca: null });
});
pieza('pantallas', "pantalla(g, x, y, w, h, { tipo: 'movil' | 'tele' | 'monitor', dentro })", (g) => {
  sala(g, 1460, 'tablas');
  K.pantalla(g, 340, 1500, 520, 520, { tipo: 'tele', dentro: (g, w, h) => { K.barras(g, [3, 5, 8], 70, h - 50, w - 140, h - 120, { marcada: 2 }); } });
  K.pantalla(g, 810, 1500, 300, 560, { tipo: 'movil', dentro: (g, w, h) => {
    K.tinta(g, K.F.rect(20, 30, w - 40, 90, 14), { relleno: L.tinta, banda: false });
    [0, 1, 2].forEach((i) => K.tinta(g, K.F.rect(24, 170 + i * 100, w - 48, 70, 14), { relleno: i === 1 ? L.blanco : L.g2, banda: 0.15 }));
  } });
  K.pantalla(g, 540, 900, 560, 360, { tipo: 'monitor', dentro: (g, w, h) => { g.font = '700 40px Lora'; g.fillStyle = L.tinta; ['> HOLA', '> TODO BIEN', '> _'].forEach((s, i) => g.fillText(s, 30, 70 + i * 60)); } });
});
pieza('moneda, reloj, bombilla', 'moneda(g, x, y, r, { gira, signo }), relojEsfera(), bombilla()', (g, t) => {
  K.fondo(g, L.g4);
  K.moneda(g, 300, 760, 170, { gira: t * 0.4 });
  K.moneda(g, 780, 700, 120, { signo: '%' });
  K.relojEsfera(g, 300, 1290, 190, 3 + t * 2, { campanas: true });
  K.bombilla(g, 790, 1230, 130, 0.5 + 0.5 * Math.sin(t * 4));
});
pieza('pared y suelo', "pared(g, y0, y1, { motivo }), suelo(g, yh, { motivo })", (g) => {
  ['rombos', 'rayas', 'ladrillo', 'tablas'].forEach((m, i) => {
    g.save(); g.beginPath(); g.rect(i * 270, 0, 270, 1920); g.clip();
    K.pared(g, -200, 1200, { motivo: m, color: [L.g2, L.g3, L.g4, L.g2][i], semilla: i + 1 });
    K.suelo(g, 1200, { motivo: i % 2 ? 'tablas' : 'damero' });
    g.restore();
    K.cartel(g, m, i * 270 + 135, 800, 1, { tam: 30 });
  });
});
pieza('exterior', 'exterior(g, yh, { nubes, colinas, sol })', (g, t) => {
  K.exterior(g, 1300, { sol: true, nubes: 3 });
  K.persona(g, 380, 1560, 600, { cabeza: 'sombrero', piernas: 'anda', brazos: ['abajo', 'saluda'], animo: 'risa', ropa: L.g5 });
});
pieza('telón y foco', 'telon(g, abre), foco(g, x, y, w)', (g, t) => {
  sala(g, 1400, 'liso');
  K.foco(g, 540, 1480, 600);
  K.persona(g, 540, 1480, 760, { cabeza: 'rizo', brazos: ['abre', 'abre'], animo: 'risa', respira: 0.12 });
  K.telon(g, 0.55);
});
pieza('cartel', "cartel(g, lineas, x, y, p, { tam, claro })", (g) => {
  K.fondo(g, L.g3);
  K.cartel(g, [{ texto: 'Primero', tam: 80 }, { texto: 'se calienta el agua', tam: 44 }], 540, 720);
  K.cartel(g, 'lo que la voz marca', 540, 1100, 1, { tam: 50, claro: true });
  K.cartel(g, 'fin', 540, 1400, 1, { tam: 90 });
});
pieza('cifras', 'cifra(g, str, x, y, p), contador(), barras()', (g, t) => {
  K.fondo(g, L.g4);
  K.cifra(g, '3,5 M', 540, 680, 1, { tam: 210 });
  K.contador(g, 0, 1250, 540, 920, 1, { tam: 120, sufijo: ' €' });
  K.barras(g, [20, 35, 60, 90], 150, 1520, 780, 420, { etiquetas: ['ene', 'feb', 'mar', 'abr'], marcada: 3, cara: 3 });
});
pieza('etiqueta y flecha', 'etiqueta(g, str, x, y, ax, ay, p), flecha(g, pts, u)', (g) => {
  sala(g, 1420);
  K.caja(g, 360, 1500, 360, 300, 120, { color: L.g1 });
  K.etiqueta(g, 'esto pesa 2 kg', 640, 760, 420, 1210, 1);
  K.flecha(g, [[880, 1460], [920, 1250], [700, 1150], [560, 1220]], 1);
});
pieza('bocadillos', 'bocadillo(g, x, y, w, h, cx, cy, p, { texto, piensa })', (g) => {
  sala(g, 1400, 'rayas');
  K.persona(g, 300, 1500, 700, { cabeza: 'gorra', animo: 'contento', brazos: ['abajo', 'ofrece'], ropa: L.g5 });
  K.persona(g, 790, 1500, 680, { cabeza: 'mono', animo: 'duda', brazos: ['piensa', 'abajo'], dir: -1, ropa: L.g6 });
  K.bocadillo(g, 330, 640, 420, 220, 300, 860, 1, { texto: '¿Y ahora?' });
  K.bocadillo(g, 780, 700, 340, 240, 800, 900, 1, { piensa: true, dentro: (g, x, y) => K.bombilla(g, x, y - 20, 50, 1) });
});
pieza('signos', 'golpe, velocidad, humo, notas, destello, sudor', (g, t) => {
  K.fondo(g, L.g3);
  K.golpe(g, 300, 650, 150, t - 0.15);
  K.velocidad(g, 640, 620, Math.PI, 200, 4); K.tinta(g, K.F.circulo(590, 620, 40), { relleno: L.blanco });
  K.humo(g, 300, 1200, t - 0.7, { n: 8, dura: 1.6 });
  K.notas(g, 720, 1250, { n: 3 });
  K.destello(g, 260, 1550, 70); K.destello(g, 420, 1480, 40, 0.5);
  K.tinta(g, K.F.elipse(760, 1560, 120, 140), { relleno: L.blanco }); K.cara(g, 760, 1540, 46, { animo: 'miedo', parpadea: false }); K.sudor(g, 880, 1420);
});
pieza('iris (tr: iris)', "{ tr: 'iris', iris: [x, y] } en el plano", (g, t) => {
  sala(g, 1380);
  K.persona(g, 540, 1460, 760, { cabeza: 'sombrero', brazos: ['saluda', 'cadera'], animo: 'risa' });
  K.iris(g, 560, 760, 0.3);
});

export const SHOTS = SH;
export const DURATION = SH.length;
