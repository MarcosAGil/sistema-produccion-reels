// Las muestras del estilo jugada: una pieza del motor (motor/src/cartoon.js) por plano, un segundo cada una. Las dibuja
// muestras.mjs en muestras.jpg. Si añades una pieza al motor, añade aquí su muestra.
const C = window.Cartoon, P = C.pose;
const cam = (x, y, z = 1, r = 0) => C.cam(x, y, z, r);

// un reparto de prueba: colores lisos, sin escudos, sin marcas
const ROJO = { skin: '#e9b48e', shirt: '#d8342c', shorts: '#f4f4f0', socks: '#2f55b8', boots: '#1a1a1a', sleeves: 'short', hair: 'mop', hairColor: '#2a1d14', mustache: '#2a1d14', h: 330, trim: '#f4f4f0' };
const BLANCO = { skin: '#f0c4a2', shirt: '#f6f6f1', shorts: '#1d1d22', socks: '#f6f6f1', boots: '#1a1a1a', sleeves: 'short', hair: 'short', hairColor: '#8a5a30', h: 335, trim: '#1d1d22' };
const PORTERO = { skin: '#f0c4a2', shirt: '#41464f', shorts: '#1d1d22', socks: '#41464f', boots: '#1a1a1a', sleeves: 'long', gloves: '#ece6d6', trim: '#7a8088', hair: 'short', hairColor: '#5a3a22', h: 360, build: 1.05 };
const AMARILLO = { skin: '#8a5a3c', shirt: '#f2c230', shorts: '#2f55b8', socks: '#f6f6f1', boots: '#1a1a1a', sleeves: 'short', hair: 'afro', hairColor: '#1a1410', h: 340, trim: '#2f8a4a' };
const BASKET = { skin: '#6e4630', shirt: '#7a3fb0', shorts: '#7a3fb0', socks: '#f6f6f1', boots: '#f6f6f1', sleeves: 'none', hair: 'buzz', hairColor: '#1a1410', h: 380, build: 1.05, trim: '#f2c230' };
const TENIS = { skin: '#f0c4a2', shirt: '#f6f6f1', skirt: '#f6f6f1', socks: '#f6f6f1', boots: '#f6f6f1', sleeves: 'none', hair: 'ponytail', hairColor: '#c98a3a', headband: '#d8342c', h: 320 };
const BOXEO = { skin: '#c68a5e', shirt: null, shorts: '#d8342c', socks: '#1a1a1a', boots: '#1a1a1a', sleeves: 'none', boxing: '#d8342c', hair: 'bald', h: 340, build: 1.2 };
const AFICION = ['#d8342c', '#f6f6f1', '#2f55b8', '#e9c94a', '#3c3c46', '#f0a8a0', '#7a5a3a'];
const cesped = (y) => [C.sky(y), C.clouds(0), C.pitch(y)];

const piezas = [
  ['reparto', 'person: equipaciones lisas, por colores', () => C.frame(cam(540, 1060, 1), () => [cesped(760),
    C.shadow(230, 1302, 60), C.person(ROJO, P.stand({ mouth: 'smile' }), 230, 1300, 1.05),
    C.shadow(540, 1302, 60), C.person(PORTERO, P.stand({ arms: [[40, 50], [-40, -50]], eyes: 'angry', mouth: 'grit' }), 540, 1300, 1.0),
    C.shadow(850, 1302, 60), C.person(BLANCO, P.stand({ mouth: 'flat', look: [-0.6, 0] }), 850, 1300, 1.05),
    C.shadow(380, 1702, 60), C.person(AMARILLO, P.stand({ mouth: 'grin' }), 380, 1700, 1.05),
    C.shadow(720, 1702, 60), C.person(ROJO, P.stand({}), 720, 1700, 1.05, 1, 0, null) ])],
  ['poses', 'pose: run, jump, keeperReach, protest', () => C.frame(cam(540, 1060, 1), () => [cesped(760),
    C.shadow(260, 1302, 60), C.person(ROJO, P.run(0.25), 260, 1300, 1.0),
    C.shadow(800, 1302, 60, 120), C.person(BLANCO, P.jump({ lift: 120 }), 800, 1300, 1.0),
    C.shadow(300, 1702, 80, 60), C.person(PORTERO, P.keeperReach({ lift: 60 }), 300, 1700, 1.0, 1, -40),
    C.shadow(800, 1702, 60), C.person(BLANCO, P.protest(), 800, 1700, 1.0)])],
  ['celebra', 'pose: armsUp, sit, de espaldas', () => C.frame(cam(540, 1060, 1), () => [cesped(760),
    C.shadow(270, 1302, 60), C.person(ROJO, P.armsUp(), 270, 1300, 1.05),
    C.shadow(800, 1302, 60), C.person(AMARILLO, P.armsUp({ mouth: 'shout', eyes: 'open' }), 800, 1300, 1.05),
    C.shadow(300, 1702, 60), C.person(BLANCO, P.sit({ eyes: 'squint', mouth: 'frown' }), 300, 1700, 1.0),
    C.shadow(780, 1702, 60), C.person({ ...ROJO, number: '10', numberColor: '#f4f4f0' }, P.stand({ facing: 'back', arms: [[150, 165], [-20, -10]] }), 780, 1700, 1.05)])],
  ['caras', 'eyes y mouth: lo que siente, exagerado', () => {
    const caras = [['open', 'smile'], ['wide', 'o'], ['angry', 'grit'], ['closed', 'shout'], ['squint', 'frown'], ['closed', 'grin']];
    return C.frame(cam(540, 960, 1), () => [C.el('rect', { x: -500, y: -500, width: 2200, height: 3000, fill: '#ffcf3a' }), C.burst(540, 960, 1600, ['#ffd84f', '#ffb12a'], 22, 0),
      caras.map(([e, m], i) => C.person(i % 2 ? PORTERO : ROJO, P.stand({ eyes: e, mouth: m }), 290 + (i % 2) * 500, 1000 + Math.floor(i / 2) * 600, 2.6))]);
  }],
  ['balones', 'ball (fútbol, baloncesto, tenis) y boot', () => C.frame(cam(540, 960, 1), () => [cesped(700),
    C.ball(300, 900, 130, 20), C.ball(760, 900, 130, 10, 'basketball'), C.ball(540, 1200, 70, 0, 'tennis'),
    C.boot(330, 1560, 2.2, -8, { color: '#1a1a1a', sock: '#2f55b8' }), C.boot(760, 1560, 2.2, 8, { color: '#f6f6f1', sole: '#d8342c', sock: '#f6f6f1', flip: true })])],
  ['porteria', 'goal, pitch, stadium, line', () => C.frame(cam(540, 1120, 1.15), () => [C.sky(900), C.clouds(0),
    C.stadium(900, { height: 520, rows: 14, size: 16, colors: AFICION, x0: -900, x1: 2000, noSky: true }), C.pitch(900, { first: 20, grow: 1.24 }),
    C.goal(540, 1080, 900, 300), C.line(-900, 1240, 2000, 1240, 7),
    C.shadow(560, 1080, 120), C.person(PORTERO, P.stand({ arms: [[45, 60], [-45, -60]], eyes: 'angry', mouth: 'grit' }), 540, 1080, 0.85),
    C.ball(560, 1600, 26)])],
  ['grada', 'stadium (arms, bob) y flashes', () => C.frame(cam(540, 1000, 1.1), () => [C.sky(1000),
    C.stadium(1300, { height: 1100, rows: 26, size: 20, colors: AFICION, x0: -900, x1: 2000, bob: 0.3, arms: 0.4, noSky: true }),
    C.flashes(0.3, 0, 400, 1080, 1200, 8, 2.5), C.pitch(1300)])],
  ['congelado', 'burst, speedLines, star, glow, ring', () => C.frame(cam(540, 960, 1), () => [C.el('rect', { x: -500, y: -500, width: 2200, height: 3000, fill: '#ffcf3a' }),
    C.burst(600, 800, 2400, ['#ffd84f', '#ffb12a'], 26, 0), C.speedLines(600, 800, 520, 200, 26, 4, '#fff6d0', 8),
    C.shadow(330, 1452, 70), C.person(ROJO, P.stand({ lean: -10, arms: [[70, 40], [-60, -20]], legs: [[-6, 0], [-70, -95]], eyes: 'wide', mouth: 'smile', look: [0.8, -0.6] }), 330, 1450, 1.2),
    C.glow(600, 800, 150, '#fff6c0', 0.5), C.star(600, 800, 140, '#fff', 10), C.ball(600, 800, 95, 20), C.ring(600, 800, 125, 1, '#ff7a1a', 12)])],
  ['trayectoria', 'arrow, dashed, ring sobre el campo', () => C.frame(cam(540, 1060, 1.1), () => [C.sky(820), C.stadium(820, { height: 420, rows: 12, size: 15, colors: AFICION, x0: -900, x1: 2000, noSky: true }),
    C.pitch(820, { first: 22, grow: 1.26 }), C.goal(540, 1000, 820, 270),
    C.dashed([[560, 1600], [555, 1300], [548, 1050], [545, 900]], 1, '#fff', 7),
    C.arrow([[560, 760], [700, 740], [860, 800]], 1, '#ff7a1a', 16), C.ring(545, 900, 40, 1, '#ff7a1a', 9), C.ball(545, 900, 18, 0)])],
  ['pizarra', 'topPitch, token, dashed, arrow', () => C.frame(cam(540, 760, 1.05), () => {
    const tray = [[420, 1020], [520, 820], [600, 560], [560, 330]];
    return [C.topPitch(540, 160, 13), C.token(420, 1020, ROJO), C.token(610, 560, ROJO), C.token(470, 640, BLANCO), C.token(700, 520, BLANCO),
      C.token(540, 205, PORTERO), C.dashed(tray, 1, '#fff', 7), C.arrow([[300, 1180], [330, 1100], [400, 1040]], 1, '#ff7a1a', 16),
      C.ring(560, 330, 60, 1, '#ff7a1a', 12), C.ball(560, 330, 16, 0)];
  }, null, '#4a9a36')],
  ['repeticion', 'replay: la repetición de la tele', () => C.frame(cam(560, 1100, 1.3), () => [C.sky(900), C.stadium(900, { height: 520, rows: 14, size: 16, colors: AFICION, x0: -900, x1: 2000, noSky: true }),
    C.pitch(900, { first: 20, grow: 1.24 }), C.goal(540, 1080, 900, 300),
    C.shadow(360, 1080, 120, 90), C.person(PORTERO, P.keeperReach({ lift: 90 }), 380, 1080, 0.85, 1, -60),
    C.shadow(430, 1500, 70), C.person(ROJO, P.run(0.3, { facing: 'back' }), 430, 1500, 1.15), C.ball(560, 1250, 22, 0)],
  () => [C.replay(1, 0.4)])],
  ['cielo', 'sky, clouds, sun, rays', () => C.frame(cam(540, 960, 1), () => [C.sky(1300), C.sun(800, 380, 110), C.rays(800, 380, 1400, 7, 70, '#fff6c8', 0.35, 0), C.clouds(0), C.pitch(1300)])],
  ['baloncesto', 'arena, court, hoop', () => C.frame(cam(540, 1000, 1), () => [C.arena(1100), C.court(1100), C.hoop(540, 700, 1100, 1.1),
    C.shadow(420, 1502, 70), C.person(BASKET, P.jump({ lift: 0, arms: [[160, 175], [-30, -50]] }), 420, 1500, 1.05), C.ball(560, 820, 40, 0, 'basketball')])],
  ['tenis', 'tennisCourt, tennisNet', () => C.frame(cam(540, 1000, 1), () => [C.sky(800), C.tennisCourt(800, { surface: 'clay' }), C.tennisNet(540, 1080, 1200),
    C.shadow(700, 1602, 60), C.person(TENIS, P.stand({ arms: [[150, 170], [-60, -20]], legs: [[16, 6], [-14, -6]], look: [0.4, -1], eyes: 'angry', mouth: 'grit' }), 700, 1600, 1.15), C.ball(820, 900, 26, 0, 'tennis')])],
  ['boxeo', 'boxingRing, boxingRingFront', () => C.frame(cam(540, 1060, 1), () => [C.arena(900, { height: 500 }), C.boxingRing(540, 1300, 1000),
    C.shadow(400, 1252, 60), C.person(BOXEO, P.stand({ arms: [[60, 140], [-60, -140]], eyes: 'angry', mouth: 'grit' }), 400, 1250, 1.0),
    C.shadow(690, 1252, 60), C.person({ ...BOXEO, skin: '#f0c4a2', shorts: '#2f55b8', boxing: '#2f55b8', hair: 'short', hairColor: '#2a1d14' }, P.stand({ arms: [[60, 140], [-60, -140]], eyes: 'angry', mouth: 'grit' }), 690, 1250, 1.0, -1),
    C.boxingRingFront(540, 1300, 1000)])],
  ['atletismo', 'track, finishLine', () => C.frame(cam(540, 1000, 1), () => [C.sky(900), C.stadium(900, { height: 420, rows: 12, size: 15, colors: AFICION, x0: -900, x1: 2000, noSky: true }), C.track(1000), C.finishLine(760, 1000, 1900),
    C.shadow(480, 1402, 60), C.person(AMARILLO, P.run(0.15, { mouth: 'shout', eyes: 'closed' }), 480, 1400, 1.1)])],
  ['desde-arriba', 'topCourt, topTennis, topTrack', () => C.frame(cam(540, 960, 1), () => [C.el('rect', { x: -500, y: -500, width: 2200, height: 3000, fill: '#3a3f4a' }),
    C.topCourt(280, 120, 20), C.topTennis(800, 120, 24, { surface: 'grass' }), C.topTrack(540, 1400, 3.4)])],
  ['tele', 'tv, room, pressTable', () => C.frame(cam(540, 960, 1), () => [C.room(1350),
    C.tv(540, 1000, 700, C.view(cam(540, 1100, 1.2), () => [C.sky(900), C.stadium(900, { height: 520, rows: 14, size: 16, colors: AFICION, x0: -900, x1: 2000, noSky: true }), C.pitch(900), C.goal(540, 1080, 900, 300), C.ball(545, 1000, 30)], 518, 389)),
    C.pressTable(540, 1600, 900, 5, 540, 1400)])],
];

export const SHOTS = piezas.map(([nombre, texto, dibuja], i) => ({ nombre, texto, start: i, end: i + 1, dibuja: () => dibuja(), tr: 'corte' }));
export const DURATION = piezas.length;
