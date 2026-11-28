// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. Todas con el tiempo ya asentado.
import * as K from '/motor/src/kit.js';

const L = [];
const pieza = (nombre, texto, mundo, encima, iso = { ox: 540, oy: 1000, u: 1.25 }) =>
  L.push({ nombre, texto, dibuja: (lt) => { const t = lt + 4; K.cuadro(K.cam(), () => { K.ponIso(iso); if (mundo) mundo(t); }, () => { if (encima) encima(t); }); } });
const rot = (txt, x, y) => K.nota(txt, x, y, 0, null, { tam: 40 });

pieza('ejes y pluma', 'ponIso, iso · foco() · tenue()', () => {
  K.ponIso({ ox: 540, oy: 760, u: 1.2 });
  K.flecha([0, 0, 0], [1, 0, 0], [0, 0, 1], 170, { ancho: 26 }); K.flecha([0, 0, 0], [0, 1, 0], [0, 0, 1], 170, { ancho: 26 });
  K.flecha([0, 0, 0], [0, 0, 1], [0, 1, 0], 150, { ancho: 26 });
  K.ponIso({ ox: 540, oy: 1330, u: 1.0 });
  K.tenue(() => K.caja(-330, 40, 0, 110, 110, 110, { r: 14 }));
  K.caja(-60, -60, 0, 110, 110, 110, { r: 14 });
  K.foco(() => K.caja(210, -180, 0, 110, 110, 110, { r: 14 }));
}, () => { rot('x', 790, 870); rot('y', 290, 870); rot('z', 600, 540); rot('tenue', 210, 1480); rot('normal', 540, 1480); rot('foco', 860, 1480); });

pieza('sólidos', 'caja, losa, cilindro, esfera, cono, capsula', () => {
  K.caja(-280, -240, 0, 140, 110, 90, { r: 4 });
  K.caja(-80, -330, 0, 150, 120, 26, { r: 30 });
  K.cilindro(130, -170, 0, 50, 110);
  K.cilindro(-300, 60, 40, 40, 150, { eje: 'x' });
  K.esfera([0, 30, 70], 70);
  K.cono(180, 140, 0, 60, 150);
  K.capsula([-130, 260, 20], [30, 330, 60], 22);
});

pieza('extruir', 'extruir(contorno, o, a, b, n, h)', () => {
  K.extruir([[0, 0], [160, 0], [160, 60], [60, 60], [60, 180], [0, 180]], [-300, -260, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], 70);
  const est = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * K.TAU - Math.PI / 2, r = i % 2 ? 45 : 110; est.push([Math.cos(a) * r, Math.sin(a) * r]); }
  K.extruir(est, [120, -120, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], 40);
  K.extruir([[0, 0], [200, 0], [200, 50], [100, 150], [0, 50]], [-160, 180, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], 60);
}, () => { rot('una L', 300, 690); rot('estrella', 830, 760); rot('de pie', 420, 1500); });

pieza('peana y rejilla', 'peana(), rejilla(nx, ny, fn), onda()', (t) => {
  const z = K.peana(-240, -200, 0, 480, 400);
  K.rejilla(7, 5, (i, j) => { const s = K.muelle(t, K.onda(3.2, i, j, 0.05)); K.caja(-190 + i * 58, -150 + j * 58, z, 44, 44, 6 + 40 * s, { r: 6, seg: 3 }); });
});

pieza('caras', 'carasCaja, caraRect, repite, textoCara, punto, luz', () => {
  K.caja(-200, -160, 0, 360, 260, 200, { r: 16 });
  const F = K.carasCaja(-200, -160, 0, 360, 260, 200);
  K.repite(F.izquierda, 40, 40, 6, 3, 30, 12, 44, 26);
  K.textoCara(F.izquierda, 'texto en la cara', 40, 170, 26);
  K.punto(F.derecha, 40, 40, 9); K.luz(F.derecha, 70, 40, 9, true); K.luz(F.derecha, 100, 40, 9, false);
  K.caraBoton(F.derecha, 40, 90, 150, 40, 8); K.caraRect(F.arriba, 30, 30, 300, 200, 18);
  K.repite(F.arriba, 60, 70, 8, 1, 10, 120, 30, 0, { r: 5 });
});

// cuatro figuras grandes, cada una en su sitio de la pantalla (su propio origen)
const enSitio = (i, fn) => { K.ponIso({ ox: 280 + (i % 2) * 520, oy: 900 + Math.floor(i / 2) * 640, u: 2.1 }); fn(); };
pieza('personas', "persona(x, y, z, { pose, rumbo })", (t) => {
  enSitio(0, () => K.persona(0, 0, 0, { pose: 'quieta', rumbo: 70, t }));
  enSitio(1, () => K.persona(0, 0, 0, { pose: 'anda', rumbo: 20, t, fase: 0.22 }));
  enSitio(2, () => K.persona(0, 0, 0, { pose: 'señala', rumbo: 110, t, mira: [-60, 160, 160] }));
  enSitio(3, () => K.persona(0, 0, 0, { pose: 'saluda', rumbo: 60, t, foco: true }));
}, () => { rot('quieta', 280, 1000); rot('anda', 800, 1000); rot('señala', 280, 1640); rot('saluda', 800, 1640); });

pieza('personas que hacen', "poses: sentada, lleva, movil, brazos", (t) => {
  enSitio(0, () => { K.silla(-23, -23, 0, {}); K.persona(0, 0, 0, { pose: 'sentada', rumbo: 0, t, asiento: 0.27 }); });
  enSitio(1, () => {
    const P = K.persona(0, 0, 0, { pose: 'lleva', rumbo: 70, t, fase: 0 });
    const c = K.vsc(K.vadd(P.manos[0], P.manos[1]), 0.5);
    K.cajaCarton(c[0] - 22, c[1] - 26, c[2] - 26, 44, 52, 40, { etiqueta: false });
  });
  enSitio(2, () => K.persona(0, 0, 0, { pose: 'movil', rumbo: 60, t }));
  enSitio(3, () => K.persona(0, 0, 0, { pose: 'brazos', rumbo: 80, t }));
}, () => { rot('sentada', 280, 1000); rot('lleva', 800, 1000); rot('móvil', 280, 1640); rot('brazos', 800, 1640); });

pieza('mesa y silla', 'mesa(), silla()', (t) => {
  K.silla(-160, -210, 0, { mira: 'y' });
  const M = K.mesa(-200, -120, 0, 260, 150, 75);
  K.taza(-120, -60, M.arriba, 18, 30, { t });
  K.portatil(-20, -100, M.arriba, { ancho: 150, fondo: 100, tapa: 100 });
  K.persona(160, 90, 0, { pose: 'quieta', rumbo: 200, t });
});

pieza('caja de cartón', 'cajaCarton(x, y, z, w, d, h, { abre })', () => {
  K.cajaCarton(-300, -250, 0, 220, 160, 150);
  K.cajaCarton(20, 20, 0, 220, 160, 150, { abre: 1 });
});

pieza('móvil y pantalla', 'movil({ de, contenido }), pantalla()', (t) => {
  K.pantalla(-330, -200, 0, {
    contenido: (fp, w, h) => { const V = K.ventana(fp, 10, 10, w - 20, h - 20, {}); K.pastillas(V.dentro, 18, 22, [150, 110, 190, 90], t, null); K.grafica(V.dentro, w - 130, 20, 90, 70, [0.2, 0.5, 0.35, 0.8, 0.9], 1); },
  });
  K.movil(140, 40, 0, {
    contenido: (fp, w, h) => { K.aviso(fp, 10, 30, w - 20, 36, t, null, {}); K.pastillas(fp, 14, 82, [40, 30, 44], t, null, { alto: 7, paso: 13 }); K.boton(fp, 12, h - 46, w - 24, 26, '', { foco: true }); },
  });
  K.movil(-140, 140, 0, { de: 'suelo', contenido: (fp, w, h) => { K.cursor(fp, 18, 40, t, { fijo: true }); K.pastillas(fp, 14, 70, [44, 30], t, null, { alto: 7, paso: 13 }); } });
});

pieza('portátil', 'portatil({ abre, teclas, contenido })', (t) => {
  const z = K.peana(-230, -200, 0, 460, 400);
  K.portatil(-170, -150, z, {
    t, contenido: (fp, w, h) => {
      K.lineaEscrita(fp, '$ algo', 16, 40, 22, t, null, { color: K.PAL.textoSuave });
      K.lineaEscrita(fp, '> otra línea', 16, 72, 22, t, null);
      K.pastillas(fp, 16, 92, [170, 120, 200], t, null);
      K.cursor(fp, 16, 150, t, { fijo: true });
    },
  });
  K.planta(170, -130, z, 1, { t }); K.taza(-140, 130, z, 30, 52, { t });
});

pieza('interfaz', 'ventana, pastillas, boton, casilla, barraProgreso, grafica, aviso', (t) => {
  K.panelY(-260, -40, 0, 520, 600, 14, { r: 20 });
  const fp = K.caraDe([-260, -26, 600], [1, 0, 0], [0, 0, -1]);
  const V = K.ventana(fp, 20, 20, 480, 560, { titulo: 'ventana' });
  K.aviso(V.dentro, 20, 20, 440, 60, t, null, {});
  K.casilla(V.dentro, 20, 110, 30, t, null); K.caraRect(V.dentro, 66, 120, 200, 10, 5);
  K.casilla(V.dentro, 20, 156, 30, t, 99); K.caraRect(V.dentro, 66, 166, 160, 10, 5);
  K.barraProgreso(V.dentro, 20, 216, 440, 26, 0.64);
  K.grafica(V.dentro, 20, 270, 440, 140, [0.1, 0.3, 0.25, 0.5, 0.45, 0.8, 0.95], 1);
  K.boton(V.dentro, 260, 440, 200, 54, 'botón', { foco: true, tam: 22 });
  K.pastillas(V.dentro, 20, 450, [180, 130], t, null);
});

pieza('monedas y barras', 'monedas(x, y, z, n), barras(x, y, z, valores)', (t) => {
  K.ponIso({ ox: 360, oy: 980, u: 1.1 });
  K.monedas(-60, -140, 0, 3); K.monedas(40, -120, 0, 6); K.monedas(-10, -10, 0, 9);
  K.ponIso({ ox: 470, oy: 1350, u: 1.0 });
  K.barras(-120, 0, 0, [30, 55, 42, 90], { t, altoMax: 300, foco: 3 });
});

pieza('casa y árbol', 'casa(), arbol()', (t) => {
  K.caja(-330, -280, 0, 660, 560, 8, { r: 30 });
  K.arbol(-220, -180, 8, 1.2, { t });
  K.casa(-120, -100, 8, 200, 160, 120);
  K.arbol(200, 160, 8, 1, { t });
  K.persona(-140, 170, 8, { pose: 'anda', rumbo: 30, t, fase: 0.6, alto: 120 });
});

pieza('planta, taza, puerta', 'planta(), taza(), puerta({ abre })', (t) => {
  K.caja(-340, -320, 0, 20, 640, 330); K.caja(-320, -340, 0, 640, 20, 330);
  K.puerta(-140, -320, 0, { abre: 0.7 });
  K.planta(-240, 120, 0, 1.6, { t });
  K.taza(150, 60, 0, 40, 70, { t });
});

pieza('engranajes', 'engranaje(x, y, z, r, { giro, de })', (t) => {
  K.engranaje(-120, 0, 120, 140, { giro: 10, dientes: 12, grosor: 22 });
  K.foco(() => K.engranaje(140, 60, -60, 90, { giro: 3, dientes: 8, grosor: 22 }));
  K.engranaje(60, -60, 260, 60, { de: 'suelo', dientes: 7, grosor: 16 });
});

pieza('flechas', 'flecha(o, dir, normal, largo), flechaGiro(c, r, a0, a1)', () => {
  K.flecha([-320, -100, 0], [1, 0, 0], [0, 0, 1], 260, { foco: true });
  K.flecha([-120, 150, 0], [0, -1, 0], [0, 0, 1], 220, {});
  K.flecha([120, 0, 40], [0, 0, 1], [0, 1, 0], 220, { foco: true });
  K.flechaGiro([60, -300, 0], 100, 20, 290, { foco: true });
});

pieza('guía y viajero', 'guia(P, { progreso }), recorrido(P, k), viajero(p)', (t) => {
  const P = [[-300, -260, 0], [-300, 60, 0], [40, 60, 0], [40, 280, 0]];
  K.caja(-340, -300, 0, 80, 80, 60, { r: 8 }); K.caja(0, 240, 0, 80, 80, 60, { r: 8 });
  K.guia([[-300, -220, 0], [-300, 60, 0], [40, 60, 0], [40, 240, 0]]);
  K.viajero(K.recorrido(P, 0.55), { halo: 0.4 });
  K.cajaCarton(160, -200, 0, 90, 70, 60);
});

pieza('cota y bulto', "cota(p, q, aparte, texto), bulto(str, o, tam, { plano })", () => {
  K.caja(-280, -280, 0, 200, 140, 120, { r: 10 });
  K.cota([-280, -140, 0], [-80, -140, 0], [0, 50, 0], '200 cm');
  K.bulto('42', [-20, -40, 0], 220, { plano: 'suelo', alto: 26, foco: true });
  K.bulto('ABC', [-260, 200, 0], 110, { plano: 'frente', alto: 18 });
});

pieza('recipientes', 'recipiente(x, y, z, w, d, h, { nivel, cristal, redondo, dentro })', () => {
  K.ponIso({ ox: 640, oy: 760, u: 1.15 });
  // una cubeta de cristal con un cubo que flota (lo de bajo el agua, sumergido) y una bandeja opaca con agua
  K.recipiente(-100, -100, 0, 200, 200, 220, {
    cristal: true, nivel: 140,
    dentro: (R) => {
      R.sumergido(() => K.caja(40, 80, R.nivel - 50, 70, 70, 50, { r: 8 }));
      K.foco(() => K.caja(40, 80, R.nivel, 70, 70, 16, { r: 8 }));
    },
  });
  K.ponIso({ ox: 210, oy: 560, u: 0.95 });
  K.recipiente(-100, -80, 0, 200, 140, 40, { nivel: 22 });
  K.ponIso({ ox: 540, oy: 1420, u: 1.15 });
  K.recipiente(-300, -60, 0, 120, 120, 150, { redondo: true, cristal: true, nivel: 90 });
  K.recipiente(-60, -60, 0, 130, 130, 120, { redondo: true });
  K.recipiente(140, -120, 0, 170, 130, 80, { r: 4 });
}, () => { rot('de cristal', 640, 960); rot('bandeja', 210, 730); rot('vaso', 260, 1690); rot('cubo', 540, 1690); rot('caja', 860, 1690); });

pieza('huecos en una cara', 'hueco(cara, x, y, w, h, prof, { nivel, r, dentro })', (t) => {
  // una placa con alvéolos (una cubitera, un cajón de herramientas): el hueco tiene paredes y fondo
  K.caja(-280, -200, 0, 560, 400, 70, { r: 24 });
  const F = K.carasCaja(-280, -200, 0, 560, 400, 70);
  K.rejilla(4, 3, (i, j) => K.hueco(F.arriba, 40 + i * 125, 40 + j * 110, 100, 86, 50, { r: 10, nivel: i === 3 ? 30 : 0 }));
  K.hueco(F.izquierda, 200, 18, 180, 36, 30, { r: 8 });
}, () => { rot('alvéolos con y sin agua', 540, 560); rot('ranura en el frente', 300, 1420); });

pieza('grupo y alfa', 'grupo({ centro, giro, eje, escala }, fn) · alfa(k, fn)', (t) => {
  K.ponIso({ ox: 330, oy: 900, u: 1.3 });
  // un mueble entero ladeado 10 grados: todo lo de dentro gira con él y sigue tapando bien
  const mueble = () => { K.panelX(0, 0, 0, 60, 220, 8); K.caja(8, 0, 0, 110, 60, 8); K.caja(8, 0, 105, 110, 60, 8); K.caja(8, 0, 212, 110, 60, 8); K.caja(26, 10, 113, 16, 40, 60, { r: 2 }); K.caja(44, 10, 113, 14, 40, 52, { r: 2 }); K.panelX(118, 0, 0, 60, 220, 8); };
  K.tenue(mueble, 0.7);
  K.grupo({ centro: [126, 30, 0], giro: -10, eje: [0, 1, 0] }, () => K.foco(mueble));
  K.cotaAngulo([126, 30, 0], 240, 90, 100, '10°', { e1: [1, 0, 0], e2: [0, 0, 1], aparte: 40 });
  K.ponIso({ ox: 760, oy: 1380, u: 1.3 });
  K.alfa(0.35, () => K.cajaCarton(-60, -60, 0, 120, 90, 80));
  K.ponIso({ ox: 330, oy: 1430, u: 1.3 });
  K.aparece(4.5, 4.38, [0, 0, 0], () => K.cilindro(0, 0, 0, 50, 90));
}, () => { rot('grupo girado + cotaAngulo', 540, 440); rot('aparece()', 330, 1600); rot('alfa(0,35)', 760, 1600); });

pieza('suelos', 'suelo(x, y, z, w, d, { baldosa, tablas, paredes })', (t) => {
  K.ponIso({ ox: 540, oy: 820, u: 0.95 });
  const z = K.suelo(-260, -220, 0, 520, 440, { baldosa: 65, paredes: 150 });
  K.persona(80, 40, z, { pose: 'quieta', rumbo: 70, t });
  K.ponIso({ ox: 540, oy: 1380, u: 0.95 });
  const z2 = K.suelo(-260, -160, 0, 520, 320, { tablas: true, baldosa: 46 });
  K.mesa(-120, -80, z2, 240, 130, 75);
}, () => { rot('rincón con baldosas', 540, 560); rot('tarima', 540, 1610); });

pieza('línea que se escribe', 'lineaEscrita(...) → { hecho, ancho, fin } · { cursor: true }', (t) => {
  K.panelY(-280, -40, 0, 560, 300, 14, { r: 20 });
  const fp = K.caraDe([-280, -26, 300], [1, 0, 0], [0, 0, -1]);
  const V = K.ventana(fp, 20, 20, 520, 260, {});
  K.lineaEscrita(V.dentro, '$ hecho', 20, 60, 34, t, null, { color: K.PAL.textoSuave });
  K.lineaEscrita(V.dentro, '$ escribiendo', 20, 120, 34, t, t - 0.7, { cps: 12, cursor: true });
});

pieza('textos', 'marca, titulo, cifra, etiqueta, nota', null, () => {
  K.marca('01', 'la marca', 0, null);
  K.titulo([{ texto: 'Un título fino', tam: 72 }, { texto: 'en dos líneas', tam: 72, color: 'acento' }], 540, 600, 0, null);
  K.cifra(1250, 540, 1010, 0, null, { tam: 190, despues: '€' });
  K.etiqueta('una etiqueta', [540, 1250], 140, 1120, 0, null, { pantalla: true });
  K.nota('una nota en mono', 540, 1340, 0, null, {});
});

pieza('acentos', "ponAcento(ACENTOS.cobalto | naranja | verde...)", () => {
  const n = Object.keys(K.ACENTOS);
  n.forEach((k, i) => {
    const antes = K.PAL.acento;
    K.ponAcento(K.ACENTOS[k]);
    K.ponIso({ ox: 290 + (i % 2) * 500, oy: 720 + Math.floor(i / 2) * 380, u: 0.9 });
    K.foco(() => K.caja(-60, -60, 0, 120, 120, 90, { r: 14 }));
    K.flecha([-150, 90, 0], [1, 0, 0], [0, 0, 1], 160, { foco: true, ancho: 22 });
    K.ponAcento(antes);
  });
}, () => { const n = Object.keys(K.ACENTOS); n.forEach((k, i) => K.nota(k, 290 + (i % 2) * 500, 870 + Math.floor(i / 2) * 380, 0, null, { tam: 40 })); });

// ------------------------------------------------------------------ 1.2.0: bases y formas de mover
pieza('bases', "base('peana' | 'habitacion' | 'mesa' | 'suelo' | 'sombra', ...)", () => {
  K.ponIso({ ox: 290, oy: 760, u: 0.62 }); K.base('peana', -170, -150, 0, 340, 300);
  K.ponIso({ ox: 790, oy: 760, u: 0.62 }); K.base('habitacion', -170, -150, 0, 340, 300, { alto: 200, ventana: [140, 60, 120, 90] });
  K.ponIso({ ox: 290, oy: 1290, u: 0.62 }); K.base('mesa', -170, -120, 0, 340, 240, { h: 75 });
  K.ponIso({ ox: 790, oy: 1290, u: 0.62 }); K.base('sombra', -80, -80, 0, 160, 160); K.caja(-80, -80, 0, 160, 160, 120, { r: 16 });
}, () => { K.nota('peana', 290, 960, 0, null, { tam: 40 }); K.nota('habitación en L', 790, 960, 0, null, { tam: 40 }); K.nota('mesa', 290, 1490, 0, null, { tam: 40 }); K.nota('sin base: sombra', 790, 1490, 0, null, { tam: 40 }); });

pieza('se monta y se despieza', 'porCapas(t, t0, i) · despiece(t, tAbre, tCierra) · encaja()', () => {
  [0.25, 0.6, 2].forEach((tt, k) => {
    K.ponIso({ ox: 200 + k * 340, oy: 860, u: 0.85 });
    K.sombra(-70, -70, 0, 140, 140);
    for (let i = 0; i < 4; i++) { const dz = K.porCapas(tt, 0, i, 0.18, 150); if (isFinite(dz)) K.caja(-70, -70, i * 34 + dz, 140, 140, 30, { r: 10 }); }
  });
  K.ponIso({ ox: 540, oy: 1420, u: 0.95 });
  const d = 1; K.sombra(-70, -70, 0, 140, 140);
  for (let i = 0; i < 4; i++) { const pinta = () => K.caja(-70, -70, i * 34 + i * 45 * d, 140, 140, 30, { r: 10 }); if (i === 2) K.foco(pinta); else pinta(); }
}, () => { K.nota('se monta por capas', 540, 1000, 0, null, { tam: 40 }); K.nota('se despieza', 540, 1520, 0, null, { tam: 40 }); });

pieza('se traza y encaja', 'trazaCaja(x, y, z, w, d, h, k) · trazaLinea(P, k) · encaja(t, t0)', () => {
  [0.35, 0.75].forEach((k, i) => { K.ponIso({ ox: 290 + i * 500, oy: 860, u: 1.0 }); K.trazaCaja(-70, -70, 0, 140, 140, 110, k); });
  K.ponIso({ ox: 540, oy: 1400, u: 1.0 }); K.sombra(-70, -70, 0, 140, 140); K.caja(-70, -70, 0, 140, 140, 110, { r: 14, tapa: K.PAL.suelo });
  K.trazaLinea([[-200, 120, 0], [120, 120, 0]], 0.7);
}, () => { K.nota('k 0,35', 290, 1000, 0, null, { tam: 40 }); K.nota('k 0,75', 790, 1000, 0, null, { tam: 40 }); K.nota('encaja', 540, 1530, 0, null, { tam: 40 }); });

pieza('el acento recorre', 'recorreAcento(P, k) · latido(t, t0)', () => {
  K.ponIso({ ox: 540, oy: 1000, u: 1.1 });
  const P = [[-260, -200, 0], [40, -200, 0], [40, 100, 0], [260, 100, 0]];
  [[-300, -240], [0, -240], [0, 60], [220, 60]].forEach(([x, y], i) => { if (i % 3) return; K.sombra(x, y, 0, 80, 80); K.caja(x, y, 0, 80, 80, 60, { r: 10 }); });
  K.guia(P, { color: K.PAL.interior });
  K.recorreAcento(P, 0.62);
});

pieza('cámara por encuadres', "encuadres(t, [[t, x, y, z], ...]) · fijo(px, py, z)", (t) => {
  K.ponIso({ ox: 540, oy: 1060, u: 1.2 });
  K.base('suelo', -220, -200, 0, 440, 400, { baldosa: 55 });
  K.caja(-120, -100, 10, 150, 130, 120, { r: 14 }); K.foco(() => K.caja(80, 40, 10, 90, 90, 70, { r: 12 }));
}, () => {
  const g = K.X(); K.hair(K.PAL.interior); K.punteado(14); g.strokeRect(70, 520, 940, 920); g.stroke(); K.sinPunteado();
  K.hair(K.PAL.acento); g.strokeRect(540 - 940 / 2 / 1.3 + 160, 540, 940 / 1.3, 920 / 1.3);
  K.nota('encuadre 1 (z 1,0)', 300, 1490, 0, null, { tam: 36 }); K.nota('encuadre 2 (z 1,3)', 760, 1490, 0, null, { tam: 36, color: 'acento' });
});

export const SHOTS = L.map((p, i) => ({ nombre: p.nombre, texto: p.texto, start: i, end: i + 1, dibuja: p.dibuja }));
export const DURATION = SHOTS.length;
