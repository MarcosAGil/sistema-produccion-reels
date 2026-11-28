// figuras.js: las personas del teatro. Una persona es una marioneta articulada de perfil: cabeza un 20 % más grande de
// lo natural con un tocado que se reconoce, cuello con remache, cuerpo calado como encaje, brazos de dos piezas con
// remache en hombro y codo, piernas que giran en la cadera y varillas a la vista. No cambia de cara: la actitud la dan
// la cabeza (arriba: decisión; abajo: pena), la inclinación del cuerpo y el gesto de los brazos. Siempre tiembla un
// poco (la sostiene una mano).
//
// También la mano grande (mano()), que entra por un borde para tocar, señalar o coger algo.
import { LOOK, P, lerp, limita, TAU } from './base.js';
import { enCapa, silueta, calar, agujero, corte, remache, varilla, tinte } from './materiales.js';
import { temblor } from './tiempo.js';

// los gestos: [hombro, codo] de los dos brazos. Hombro: 0 cuelga, positivo hacia delante (1,57 horizontal, 3,14 arriba).
// Codo: lo que dobla el antebrazo hacia delante.
export const GESTOS = {
  quieto: { delante: [0.22, 0.28], detras: [-0.16, 0.22] },
  senala: { delante: [1.52, 0.02], detras: [-0.14, 0.24] },
  saluda: { delante: [2.55, 0.45], detras: [-0.12, 0.2] },
  sostiene: { delante: [0.45, 1.15], detras: [0.3, 1.25] },
  ofrece: { delante: [1.05, 0.45], detras: [-0.1, 0.25] },
  piensa: { delante: [0.55, 2.35], detras: [0.1, 1.4] },
  arriba: { delante: [2.85, 0.12], detras: [2.65, 0.2] },
  encoge: { delante: [0.55, 1.75], detras: [0.35, 1.85] },
  empuja: { delante: [1.35, 0.25], detras: [1.15, 0.35] },
};
export const TOCADOS = ['pelo', 'mono', 'sombrero', 'gorra', 'calva', 'trenza'];

const CABEZA = [[-88, -902], [-70, -968], [-10, -1000], [62, -985], [104, -942], [112, -912], [150, -872], [116, -858], [124, -842], [110, -832], [121, -821], [104, -793], [62, -776], [-28, -772], [-72, -808], [-92, -852]];

/** Una persona de perfil con los pies en (x, y) y alto px (de los pies a la coronilla; el tocado sobresale).
 *  o: { t (para el temblor y lo que se columpia), mira (1 a la derecha, -1 a la izquierda), gesto (de GESTOS), brazos
 *  ({ delante: [hombro, codo], detras: [...] }, manda sobre gesto), paso (0 a 1: la fase al andar; con zancada(t);
 *  null: quieta), cabeza (inclinación de la cabeza en radianes: + mira arriba), inclina (el cuerpo, + hacia delante),
 *  tocado (de TOCADOS), ropa ('abrigo', 'falda', 'tunica'), tinte (null, 'pecho', 'tocado', 'falda': esa pieza en
 *  piel teñida), color (el del tinte), fuerza (del temblor: 1 normal, 2-3 con tensión), semilla, varillas (true) }
 *  Devuelve dónde quedan la mano de delante, la de detrás y la cabeza, para poner algo en la mano: { mano, manoAtras,
 *  cabeza, pecho } en las coordenadas de quien llama. */
export function persona(g, x, y, alto, o = {}) {
  return enCapa(g, (g) => dibujaPersona(g, x, y, alto, o));
}

function dibujaPersona(g, x, y, alto, o) {
  const t = o.t ?? 0, s = alto / 1000, mira = o.mira ?? 1, sem = o.semilla ?? 1;
  const ges = { ...(GESTOS[o.gesto] || GESTOS.quieto), ...(o.brazos || {}) };
  const tr = temblor(t, sem, o.fuerza ?? 1), anda = o.paso != null;
  const fase = anda ? Math.sin(TAU * o.paso) : 0;
  const bote = anda ? -14 * Math.abs(Math.cos(TAU * o.paso)) : 0;
  const rot = tr.r + (o.inclina ?? 0) + (anda ? 0.04 : 0);
  const ropa = o.ropa || 'abrigo', tocado = o.tocado || 'pelo';
  // de local a quien llama (para devolver las manos)
  const fuera = (lx, ly) => {
    const yy = ly + 470, c = Math.cos(rot), si = Math.sin(rot), rx = lx * c - yy * si, ry = lx * si + yy * c - 470;
    return [x + tr.x + s * mira * rx, y + tr.y + s * (ry + bote)];
  };
  g.save();
  g.translate(x + tr.x, y + tr.y); g.scale(s * mira, s); g.translate(0, bote);
  g.translate(0, -470); g.rotate(rot); g.translate(0, 470);

  // brazos: dónde quedan el codo y la mano
  const brazo = (a1, a2, hx = 0, hy = -742) => {
    const L1 = 225, L2 = 200, ex = hx + L1 * Math.sin(a1), ey = hy + L1 * Math.cos(a1);
    return { h: [hx, hy], e: [ex, ey], m: [ex + L2 * Math.sin(a1 + a2), ey + L2 * Math.cos(a1 + a2)], a1, a2 };
  };
  const ola = o.gesto === 'saluda' ? 0.32 * Math.sin(t * 9) : 0;
  const balanceo = anda ? 0.42 * fase : 0;
  const bd = brazo(ges.delante[0] - balanceo, ges.delante[1] + ola, 6), bt = brazo(ges.detras[0] + balanceo, ges.detras[1], -10);
  const pintaBrazo = (b, calado) => {
    const pieza1 = P.banda([b.h, b.e], 74, 60), pieza2 = P.banda([b.e, b.m], 56, 44);
    silueta(g, pieza1); silueta(g, pieza2);
    // la mano: un mitón con el pulgar
    const [mx, my] = b.m, ang = b.a1 + b.a2;
    const mano = P.elipse(mx + 14 * Math.sin(ang), my + 14 * Math.cos(ang), 34, 42, -ang);
    silueta(g, mano);
    silueta(g, P.elipse(mx + 30 * Math.cos(ang), my - 30 * Math.sin(ang) + 6, 12, 22, -ang + 0.6));
    if (calado) {
      calar(g, pieza1, 'rendijas', [Math.min(b.h[0], b.e[0]) - 40, Math.min(b.h[1], b.e[1]) - 40, Math.abs(b.e[0] - b.h[0]) + 80, Math.abs(b.e[1] - b.h[1]) + 80], { paso: 30, margen: 13, giro: -b.a1, semilla: 3 });
      corte(g, pieza1, 3); corte(g, pieza2, 3);
    }
    remache(g, b.h[0], b.h[1], 10); remache(g, b.e[0], b.e[1], 8);
  };

  // pierna: gira en la cadera
  const pierna = (ang, adelante) => {
    g.save(); g.translate(adelante ? 14 : -14, -470); g.rotate(-ang);
    silueta(g, P.poligono([[-44, -10], [44, -10], [32, 425], [-28, 425]]));
    silueta(g, P.curva([[-32, 412], [34, 410], [96, 440], [104, 462], [-36, 470]], true));
    if (adelante) corte(g, P.poligono([[-44, -10], [44, -10], [32, 425], [-28, 425]]), 3);
    g.restore();
  };

  // detrás: brazo y pierna de atrás
  pintaBrazo(bt, false);
  pierna(anda ? -0.36 * fase : -0.06, false);
  pierna(anda ? 0.36 * fase : 0.07, true);
  remache(g, 14, -470, 9);

  // el cuerpo
  const pecho = P.curva([[-96, -775], [82, -778], [104, -640], [100, -455], [-112, -452], [-108, -640]], true);
  const caja = [-120, -790, 240, 350];
  if (ropa === 'abrigo') {
    const faldon = P.poligono([[-112, -470], [104, -470], [126, -370], [-130, -366]]);
    silueta(g, pecho); silueta(g, faldon);
    calar(g, pecho, 'rombos', caja, { paso: 44, margen: 15, semilla: sem });
    calar(g, faldon, 'rayas', [-140, -480, 280, 120], { paso: 26, margen: 12, semilla: sem + 1 });
  } else {
    const largo = ropa === 'tunica' ? -40 : -170;
    const falda = P.curva([[-108, -472], [100, -472], [150, (largo - 472) / 2], [196, largo], [-200, largo], [-152, (largo - 472) / 2]], true);
    silueta(g, pecho); silueta(g, falda);
    calar(g, pecho, 'rombos', caja, { paso: 44, margen: 15, semilla: sem });
    if (o.tinte === 'falda') {
      const dentro = P.curva([[-88, -440], [80, -440], [126, (largo - 440) / 2], [160, largo + 30], [-164, largo + 30], [-124, (largo - 440) / 2]], true);
      tinte(g, dentro, o.color || LOOK.acento, { caja: [-170, -450, 340, -largo - 400] });
      calar(g, dentro, 'medialunas', [-180, -460, 360, 460 + Math.abs(largo)], { paso: 46, margen: 4, semilla: sem, hueco: 0.25 });
    } else calar(g, falda, 'medialunas', [-210, -480, 420, 480 + Math.abs(largo)], { paso: 48, margen: 15, semilla: sem });
    corte(g, P.poligono([[-112, -470], [104, -470]], false), 4);
  }
  if (o.tinte === 'pecho') {
    const panel = P.curva([[-40, -742], [66, -744], [78, -620], [60, -500], [-30, -498], [-52, -620]], true);
    tinte(g, panel, o.color || LOOK.acento, { caja: [-60, -750, 140, 260] });
    calar(g, panel, 'monedas', [-60, -750, 140, 260], { paso: 42, margen: 4, hueco: 0.35 });
  }
  // el cinturón y el cuello de la camisa
  silueta(g, P.rect(-112, -486, 216, 26, 6));
  agujero(g, P.rect(-30, -480, 26, 14, 3));

  // cuello y cabeza (gira en el remache del cuello)
  g.save();
  g.translate(10, -776); g.rotate(-(o.cabeza ?? 0)); g.translate(-10, 776);
  silueta(g, P.rect(-28, -810, 66, 60, 10));
  const cab = P.curva(CABEZA, true);
  silueta(g, cab);
  pintaTocado(g, tocado, o, t, sem);
  // la cara: ojo, ceja y oreja calados
  agujero(g, P.almendra(80, -905, 38, 10, 0.06));
  agujero(g, P.almendra(76, -934, 44, 5, -0.12));
  remache(g, -8, -880, 17);
  agujero(g, P.almendra(108, -836, 18, 3, 0));
  g.restore();
  // el cuello del abrigo (pieza encima: cubre la unión)
  const cuello = P.curva([[-62, -790], [56, -792], [44, -742], [8, -728], [-40, -742]], true);
  silueta(g, cuello); corte(g, cuello, 3);
  remache(g, 4, -770, 9);

  // delante: el brazo, calado, separado del cuerpo por un corte de luz
  pintaBrazo(bd, true);

  // varillas: a la mano de delante y a la espalda
  if (o.varillas !== false) {
    varilla(g, bd.m[0], bd.m[1], { dx: 40 / s, largo: 1500 / s });
    varilla(g, -60, -640, { dx: -30 / s, largo: 1500 / s });
  }
  g.restore();
  return { mano: fuera(...bd.m), manoAtras: fuera(...bt.m), cabeza: fuera(30, -890), pecho: fuera(0, -640) };
}

function pintaTocado(g, tocado, o, t, sem) {
  const teñido = o.tinte === 'tocado', col = o.color || LOOK.acento;
  if (tocado === 'pelo' || tocado === 'mono' || tocado === 'trenza') {
    const pelo = P.curva([[-104, -850], [-100, -960], [-40, -1022], [40, -1024], [104, -982], [100, -948], [42, -972], [-12, -962], [-48, -930], [-58, -858]], true);
    silueta(g, pelo);
    calar(g, pelo, 'rendijas', [-110, -1030, 220, 190], { paso: 24, margen: 9, giro: -0.6, semilla: sem + 4 });
    if (tocado === 'mono') {
      const m = P.circulo(-78, -1000, 50);
      silueta(g, m); calar(g, m, 'nubes', [-130, -1050, 104, 100], { paso: 40, margen: 10 });
      // la horquilla, que se columpia
      g.save(); g.translate(-78, -1000); g.rotate(0.4 + 0.15 * Math.sin(t * 2.3 + sem));
      silueta(g, P.rect(-4, -90, 8, 90, 4)); silueta(g, P.circulo(0, -92, 12)); g.restore();
    }
    if (tocado === 'trenza') {
      const a = 0.12 * Math.sin(t * 1.9 + sem);
      g.save(); g.translate(-92, -880); g.rotate(a);
      for (let i = 0; i < 5; i++) silueta(g, P.elipse(-6 + i * 2, 30 + i * 46, 22 - i * 1.5, 30, 0.3 * (i % 2 ? 1 : -1)));
      silueta(g, P.poligono([[-24, 250], [14, 250], [0, 300]]));
      g.restore();
    }
  } else if (tocado === 'sombrero') {
    const copa = P.rect(-82, -1118, 172, 136, 14), ala = P.elipse(6, -982, 178, 20);
    silueta(g, copa); silueta(g, ala);
    const cinta = P.rect(-80, -1020, 168, 30, 4);
    if (teñido) tinte(g, cinta, col, { caja: [-80, -1020, 168, 30] }); else calar(g, copa, 'cuadros', [-82, -1118, 172, 100], { paso: 34, margen: 12 });
    corte(g, P.poligono([[-170, -982], [182, -982]], false), 3);
  } else if (tocado === 'gorra') {
    const cup = P.curva([[-96, -900], [-90, -990], [-20, -1030], [60, -1018], [100, -960], [104, -930]], true);
    silueta(g, cup); silueta(g, P.curva([[60, -945], [150, -944], [196, -928], [100, -918]], true));
    if (teñido) tinte(g, P.curva([[-70, -950], [-60, -995], [-10, -1012], [50, -1000], [70, -960]], true), col, { caja: [-70, -1012, 140, 62] });
    else calar(g, cup, 'medialunas', [-100, -1030, 200, 120], { paso: 30, margen: 11 });
    silueta(g, P.circulo(0, -1032, 12));
  }
  // calva: nada
}

/** Una mano grande que entra por un borde (de la muñeca para arriba), para tocar, señalar o coger algo.
 *  (x, y) es la punta del dedo (o el centro de la palma en 'abierta' y 'coge'); giro: hacia dónde apunta (0: arriba;
 *  1,57: a la derecha; -1,57: a la izquierda); tam: el largo de la mano en px (la manga sale por detrás hasta fuera).
 *  o: { forma ('senala', 'abierta', 'coge'), t, semilla, tinte (la manga teñida) } */
export function mano(g, x, y, tam = 300, o = {}) {
  return enCapa(g, (g) => {
    const s = tam / 300, forma = o.forma || 'senala', tr = temblor(o.t ?? 0, o.semilla ?? 9, 1);
    g.save(); g.translate(x + tr.x, y + tr.y); g.rotate((o.giro ?? 0) + tr.r); g.scale(s, s);
    if (forma === 'senala') g.translate(38, 0); else g.translate(0, -205);
    // local: la punta del dedo en (0, 0); la muñeca en (0, 300); la mano apunta a -y
    const palma = P.rect(-70, 120, 140, 170, 48);
    const manga = P.poligono([[-86, 280], [86, 280], [110, 1400], [-110, 1400]]);
    silueta(g, manga);
    if (o.tinte) tinte(g, P.poligono([[-62, 330], [62, 330], [80, 1400], [-80, 1400]]), o.color || LOOK.acento, { caja: [-80, 330, 160, 400] });
    calar(g, manga, 'rayas', [-120, 290, 240, 700], { paso: 30, margen: 16, giro: 0 });
    silueta(g, P.rect(-96, 262, 192, 40, 8));
    silueta(g, palma);
    const dedo = (dx, largo, ang = 0) => { g.save(); g.translate(dx, 140); g.rotate(ang); silueta(g, P.rect(-19, -largo, 38, largo + 20, 19)); g.restore(); };
    if (forma === 'senala') {
      dedo(-38, 140);
      for (const [dx, l] of [[-2, 42], [30, 38], [56, 32]]) silueta(g, P.circulo(dx, 140 - l * 0.2, 22));
      silueta(g, P.rect(56, 170, 70, 36, 18));
    } else if (forma === 'abierta') {
      dedo(-50, 118, -0.12); dedo(-14, 134, -0.03); dedo(22, 128, 0.04); dedo(54, 104, 0.14);
      g.save(); g.translate(70, 240); g.rotate(0.9); silueta(g, P.rect(-18, -100, 36, 110, 18)); g.restore();
    } else {
      dedo(-40, 90, -0.4); dedo(-8, 96, -0.15); dedo(24, 90, 0.1); dedo(52, 76, 0.3);
      g.save(); g.translate(64, 220); g.rotate(-0.5); silueta(g, P.rect(-18, -90, 36, 100, 18)); g.restore();
    }
    corte(g, palma, 3);
    remache(g, 0, 286, 10);
    agujero(g, P.almendra(-38 + 0, 60, 18, 4, Math.PI / 2));
    g.restore();
  });
}
