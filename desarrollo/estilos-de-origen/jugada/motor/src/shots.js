// El montaje: los planos del vídeo. Cada plano es { nombre, start, end, dibuja(lt, T, t), tr } (mira main.js):
// dibuja devuelve el SVG de ese fotograma con las piezas de cartoon.js (const C = window.Cartoon). Todo sale del
// tiempo: nada se guarda de un fotograma al siguiente.
//
// Estos tres planos son de partida (9 s sin voz, para ver las piezas): el remate congelado sobre el fondo de rayos, la
// jugada desde arriba con su trayectoria y su flecha, y la celebración con la grada. Se reescriben para cada vídeo con
// los segundos de su voz (mira estilos/jugada/GUIA.md):
//   import { v } from '/escena/voz.js';
//   export const DURATION = v.duracion;
//   { nombre: 'remate', start: 0, end: v.t('porque'), dibuja: remate, tr: 'barrido' }
const C = window.Cartoon, P = C.pose;

export const DURATION = 9;

// el reparto: cada uno con los colores de su equipo, sin escudos, sin marcas
const ROJO = { skin: '#e9b48e', shirt: '#d8342c', shorts: '#f4f4f0', socks: '#2f55b8', boots: '#1a1a1a', sleeves: 'short',
  hair: 'mop', hairColor: '#2a1d14', h: 330, build: 1.05, trim: '#f4f4f0', mustache: '#2a1d14', number: '9', numberColor: '#f4f4f0' };
const BLANCO = { skin: '#f0c4a2', shirt: '#f6f6f1', shorts: '#1d1d22', socks: '#f6f6f1', boots: '#1a1a1a', sleeves: 'short',
  hair: 'short', hairColor: '#8a5a30', h: 335, build: 1.0, trim: '#1d1d22' };
const AFICION = ['#d8342c', '#f6f6f1', '#2f55b8', '#e9c94a', '#3c3c46', '#f0a8a0', '#7a5a3a'];
const suave = (lt, T, a, b) => C.lerp(a, b, C.ease.inout(lt / T));

// 1 · el remate congelado: el balón sale del empeine, la imagen se para y aparecen los rayos
function remate(lt, T) {
  const k = C.clamp(lt / 1.1), quieto = lt > 1.1;
  const cam = C.cam(560, 1180 - 60 * C.ease.inout(lt / T), C.lerp(1.15, 1.75, C.ease.inout(lt / T)), quieto ? -3 : 0);
  return C.frame(cam, () => {
    const out = {};
    const pose = C.mixPose(P.run(0.25, { eyes: 'angry', mouth: 'grit' }), P.stand({ lean: -14, arms: [[70, 40], [-60, -20]], legs: [[-6, 0], [-70, -95]], eyes: 'angry', mouth: 'grit', look: [0.8, 0.3] }), C.sm(k * 1.4));
    const jug = C.person(ROJO, pose, 500, 1420, 1, 1, 0, out);
    const bx = C.lerp(560, 780, C.ease.out((lt - 0.7) / 1.6)), by = C.lerp(1400, 1150, C.ease.out((lt - 0.7) / 1.6));
    const fondo = quieto
      ? [C.el('rect', { x: -800, y: -400, width: 2600, height: 2800, fill: '#ffcf3a' }), C.burst(bx, by, 1600, ['#ffd84f', '#ffb12a'], 24, 6 * lt), C.speedLines(bx, by, 520, 160, 24, 4, '#fff6d0', 7)]
      : [C.sky(1150), C.clouds(-20 * lt), C.stadium(1150, { height: 520, rows: 14, size: 16, colors: AFICION, x0: -1200, x1: 2300, bob: lt, noSky: true }), C.pitch(1150)];
    return [fondo, C.shadow(500, 1422, 70), jug, C.star(bx - 20, by + 10, quieto ? 54 : 0.01, '#fff', 9), C.ball(bx, by, 30, 400 * lt)];
  });
}

// 2 · la jugada desde arriba: los jugadores como fichas, la trayectoria del balón y la flecha que se dibuja
function jugada(lt, T) {
  const cam = C.cam(540, suave(lt, T, 760, 700), suave(lt, T, 1.0, 1.15), suave(lt, T, -4, 2));
  return C.frame(cam, () => {
    const tray = [[420, 1020], [520, 820], [600, 560], [560, 330]];
    const corre = C.ease.inout((lt - 0.2) / 1.6);
    return [C.topPitch(540, 160, 13),
      C.token(420, 1020, ROJO), C.token(C.lerp(700, 610, corre), C.lerp(780, 560, corre), ROJO), C.token(470, 640, BLANCO), C.token(700, 520, BLANCO),
      C.token(540, 205, { shirt: '#3c3c46', hairColor: '#2a1d14' }),
      C.dashed(tray, C.ease.inout((lt - 0.4) / 1.4), '#fff', 7),
      C.arrow([[300, 1180], [330, 1100], [400, 1040]], C.ease.out((lt - 1.6) / 0.6), '#ff7a1a', 16),
      C.ring(560, 330, 60, C.ease.out((lt - 1.9) / 0.5), '#ff7a1a', 12),
      C.ball(C.lerp(420, 560, corre), C.lerp(1000, 330, corre), 16, 300 * lt)];
  }, null, '#4a9a36');
}

// 3 · la celebración: brazos arriba delante de la grada que salta, con flashes
function grada(lt, T) {
  const cam = C.cam(540, suave(lt, T, 1180, 1120), suave(lt, T, 1.05, 1.3));
  return C.frame(cam, () => [
    C.sky(900), C.stadium(1260, { height: 900, rows: 24, size: 19, colors: AFICION, x0: -900, x1: 2000, bob: lt, arms: 0.35, noSky: true }),
    C.flashes(lt, 0, 500, 1080, 1100, 7, 2.5),
    C.pitch(1260),
    C.shadow(540, 1572, 80, 40),
    C.person(ROJO, P.armsUp({ lift: 40 * Math.abs(Math.sin(lt * 4)) }), 540, 1570, 1.2),
  ]);
}

export const SHOTS = [
  { nombre: 'remate', start: 0, end: 3, dibuja: remate, tr: 'barrido' },
  { nombre: 'jugada', start: 3, end: 6, dibuja: jugada, tr: 'destello' },
  { nombre: 'grada', start: 6, end: DURATION + 1, dibuja: grada },
];
