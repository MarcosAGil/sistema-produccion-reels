// Los planos de «Por qué a este penalti lo llamamos a lo Panenka» (el ejemplo de deporte del look Cómic: sus piezas de fútbol, en src/deportes.js). Lo que se ve, frase a
// frase, en plan.md. Los segundos salen de la voz (T, abajo): si cambia la voz, los planos la siguen solos.
import { v } from '/escena/voz.js';

const C = window.Cartoon, P = C.pose;
export const DURATION = v.duracion;

// las palabras que mueven algo (sonidos.js usa las mismas)
export const T = {
  penalti: v.t('penalti'), panenka: v.t('panenka'), porque: v.t('porque'), flojito: v.t('flojito'), centro: v.t('centro'),
  antonin: v.t('antonin'), checo: v.t('checoslovaquia'), eurocopa: v.t('eurocopa'), anio: v.t('1976'),
  y: v.frase(3).inicio, llego: v.t('llego'), balon: v.t('balon'), portero: v.t('portero'), tirado: v.t('tirado'),
};
// el instante congelado del hook y la repetición (segundos del vídeo)
export const CONGELA = 1.0;            // el balón se clava en la red y todo se para
export const REBOBINA = [T.porque + 0.15, T.porque + 0.6];
export const VUELO = [T.porque + 0.75, T.centro + 0.1]; // la repetición, a cámara lenta: del pie a la red

// ---------------------------------------------------------------- el reparto (caricaturas, sin escudos ni marcas)
// Checoslovaquia: camiseta roja, pantalón blanco, medias azules; el portero alemán, de gris oscuro (su color no está
// comprobado: neutro). Panenka: melena oscura y bigote. Nadie lleva dorsal.
export const PANENKA = { skin: '#e9b896', shirt: '#d8342c', shorts: '#f4f4f0', socks: '#2f55b8', boots: '#1a1a1a', sleeves: 'short',
  hair: 'mop', hairColor: '#3a2618', mustache: '#3a2618', h: 340, build: 1.0, trim: '#f4f4f0', seed: 4, face: { brows: 0.14, nose: 0.15 } };
export const MAIER = { skin: '#f0c4a2', shirt: '#41464f', shorts: '#1d1d22', socks: '#41464f', boots: '#1a1a1a', sleeves: 'long',
  gloves: '#ece6d6', trim: '#7a8088', hair: 'short', hairColor: '#5a3a22', h: 360, build: 1.05 };
const CHECO = (hair, hairColor, skin, o = {}) => Object.assign({ skin, shirt: '#d8342c', shorts: '#f4f4f0', socks: '#2f55b8', boots: '#1a1a1a',
  sleeves: 'short', hair, hairColor, h: 335, build: 1.04, trim: '#f4f4f0' }, o);
const COMP1 = CHECO('short', '#2a1d14', '#efc3a0'), COMP2 = CHECO('side', '#8a5a30', '#f0c8a8', { h: 345 });
export const AFICION = ['#d8342c', '#f6f6f1', '#2f55b8', '#d8342c', '#f6f6f1', '#e9c94a', '#3c3c46', '#f0a8a0', '#7a5a3a'];

// ---------------------------------------------------------------- utilidades
const cl = C.clamp, lerp = C.lerp, sm = C.sm, eo = C.ease.out, ei = C.ease.in;
const tramo = (t, a, b) => cl((t - a) / (b - a));
const cam = (x, y, z, r = 0) => C.cam(x, y, z, r);
const mezclaCam = (a, b, k) => C.lerpCam(a, b, k);

// ---------------------------------------------------------------- el penalti, visto desde detrás del que tira
export const GOL = { x: 540, y: 1080, w: 900, h: 300 };
export const PUNTO = [560, 1600];
// el balón a lo largo del picado: u = 0 en el punto de penalti, 1 en la línea de gol, 1,12 al fondo de la red
export function balonEn(u) {
  const uu = Math.min(u, 1);
  const gx = lerp(PUNTO[0], GOL.x, uu), gy = lerp(PUNTO[1], GOL.y, uu);
  let h = 900 * uu * (1 - uu) + 150 * uu;
  let y = gy - h, x = gx;
  if (u > 1) { const d = (u - 1) / 0.12; y = gy - 150 - 30 * d + 40 * d * d; x = gx; }   // entra y la red lo frena
  return { x, y, r: lerp(28, 15, uu) - (u > 1 ? 1.5 * (u - 1) / 0.12 : 0), sombra: [gx, gy], h };
}
// el portero: d = 0 de pie en el centro, 1 volando a su izquierda (la derecha de la pantalla), 1,5 tumbado en el suelo
export function portero(d, o = {}) {
  const vuela = cl(d), cae = cl(d - 1, 0, 0.5) * 2;
  const x = lerp(lerp(GOL.x, GOL.x + 40, eo(vuela)), GOL.x + 60, cae);
  const lift = 95 * Math.sin(Math.PI * Math.min(1, vuela * 0.95)) * (1 - cae);
  const rot = lerp(0, 76, sm(vuela)) + 12 * cae;
  const pose = C.mixPose(P.stand({ arms: [[35, 45], [-35, -45]], legs: [[12, 4], [-12, -4]], eyes: 'open', mouth: 'flat' }),
    P.keeperReach({ arms: [[150, 168], [-140, -160]], legs: [[20, 30], [-8, 10]], eyes: 'wide', mouth: 'grit', look: [0.6, -0.4], head: -6 }), sm(vuela * 1.3));
  if (o.mira) Object.assign(pose, o.mira);
  return { cuerpo: C.person(MAIER, Object.assign(pose, { lift }), x, GOL.y - 4, 1, 1, rot), sombra: C.shadow(x + 150 * sm(vuela), GOL.y + 4, 120, lift) };
}
// Panenka de espaldas en el punto de penalti: k = 0 llega corriendo, 1 el toque (pica el balón), 2 se queda mirando
export function tirador(k) {
  const llega = P.run(0.1 + 0.4 * cl(k), { facing: 'back' });
  const toque = P.stand({ facing: 'back', lean: -6, arms: [[60, 35], [-50, -25]], legs: [[14, 8], [-26, -50]], lift: 0 });
  const mira = P.stand({ facing: 'back', lean: 0, arms: [[20, 15], [-20, -15]], legs: [[6, 2], [-10, -4]] });
  const pose = k < 1 ? C.mixPose(llega, toque, sm(k)) : C.mixPose(toque, mira, sm(k - 1));
  const x = lerp(360, 400, cl(k));
  return [C.shadow(x, 1712, 90), C.person(PANENKA, pose, x, 1710, 1.25)];
}
// el escenario del penalti (sin jugadores): grada, campo, punto, portería; enRed = el balón dentro de la portería
export function campoPenalti(o = {}) {
  return [
    C.sky(800), C.clouds(o.nubes || 0),
    C.stadium(800, { height: 500, rows: 14, size: 17, colors: AFICION, x0: -900, x1: 2000, seed: 5, bob: o.bob, arms: o.brazos || 0, noSky: true }),
    C.pitch(800, { first: 22, grow: 1.26 }),
    C.line(-900, GOL.y, 2000, GOL.y, 7),
    C.line(GOL.x - 1100, GOL.y + 190, GOL.x + 1100, GOL.y + 190, 9),          // el área pequeña
    C.el('ellipse', { cx: PUNTO[0], cy: PUNTO[1] + 6, rx: 16, ry: 6, fill: '#f4f6ee' }),   // el punto de penalti
    o.enRed ? C.ball(o.enRed.x, o.enRed.y, o.enRed.r, o.giro || 0) : '',
    C.goal(GOL.x, GOL.y, GOL.w, GOL.h),
  ];
}
// la escena entera del penalti en un momento: u el balón, d el portero, k el que tira
export function penalti({ u, d, k, bob = 0, giro = 0, nubes = 0, estela = 0 }) {
  const b = balonEn(u), dentro = u > 1.0;
  const por = portero(d);
  const traza = [];
  if (estela > 0) { for (let i = 0; i <= 24; i++) { const q = balonEn(Math.min(u, 1.0) * i / 24); traza.push([q.x, q.y]); } }
  return {
    items: [campoPenalti({ bob, nubes, enRed: dentro ? b : null, giro }), por.sombra,
      C.el('ellipse', { cx: b.sombra[0], cy: b.sombra[1] + 4, rx: b.r * 1.1, ry: b.r * 0.3, fill: '#1a3a10', opacity: 0.3 * (1 - cl(b.h / 500)) }),
      por.cuerpo, tirador(k), estela > 0 ? C.dashed(traza, estela, '#ffffff', 7, 20) : '',
      dentro ? '' : C.ball(b.x, b.y, b.r, giro)],
    b,
  };
}

// ---------------------------------------------------------------- 01 · desde dentro de la red (el hook elegido)
// «¿Por qué a este penalti lo llamamos "a lo Panenka"?»: desde el fotograma 0, a través de la red, el portero (de
// espaldas) se tira a su izquierda y el balón viene picado, flojito, por el centro, directo a la cámara; crece y se
// clava en la red delante de nosotros, que se hunde. Ahí se congela: un círculo de rayos se abre desde el balón, con
// Panenka al fondo, a su lado, que se queda mirando; en «Panenka» lo rodea el círculo naranja. Barrido a la repetición.
const TIRA_X = 420;                    // Panenka, al fondo, un poco a la izquierda: el balón no lo tapa
function balonRed(u) {
  const x = lerp(TIRA_X + 22, 610, u), y = lerp(1135, 760, u) - 380 * Math.sin(Math.PI * Math.min(1, u * 0.95)) * (1 - u * 0.6);
  return { x, y, r: lerp(9, 100, Math.pow(u, 2.4)) };
}
// la red de la portería por delante de la cámara: hilos que se hunden alrededor del balón cuando entra
function malla(b, hunde) {
  const L = [], paso = 64;
  const empuja = (x, y) => {
    if (hunde <= 0) return [x, y];
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy), R = 400;
    if (d > R) return [x, y];
    const k = hunde * Math.pow(1 - d / R, 2) * 0.35;
    return [x - dx * k, y - dy * k];
  };
  for (let x = -40; x <= 1120; x += paso) { const p = []; for (let y = -40; y <= 1960; y += 40) p.push(empuja(x, y)); L.push(p); }
  for (let y = -40; y <= 1960; y += paso) { const p = []; for (let x = -40; x <= 1120; x += 40) p.push(empuja(x, y)); L.push(p); }
  return L.map((p) => C.el('path', { d: 'M' + p.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L'), fill: 'none', stroke: '#f4f4f0', 'stroke-width': 3.2, opacity: 0.75 })).join('');
}
function escenaRed(t, u, d, k) {
  const b = balonRed(u);
  const tira = C.mixPose(P.run(0.35, { eyes: 'open', mouth: 'flat' }), P.stand({ arms: [[55, 30], [-50, -25]], legs: [[10, 4], [-30, -55]], eyes: 'wide', mouth: 'smile', look: [0.5, -0.6] }), sm(k));
  const vuela = cl(d);
  const pose = C.mixPose(P.stand({ facing: 'back', arms: [[35, 45], [-35, -45]] }), P.keeperReach({ facing: 'back', arms: [[150, 168], [-140, -160]], legs: [[20, 30], [-8, 10]] }), sm(vuela * 1.3));
  pose.lift = 110 * Math.sin(Math.PI * Math.min(1, vuela * 0.95));
  return {
    b,
    fondo: [C.sky(900), C.clouds(0),
      C.stadium(900, { height: 520, rows: 14, size: 16, colors: AFICION, x0: -900, x1: 2000, seed: 12, bob: Math.min(t, CONGELA), noSky: true }),
      C.pitch(900, { first: 20, grow: 1.24 }),
      C.line(-900, 1240, 2000, 1240, 7)],
    tirador: [C.shadow(TIRA_X, 1152, 40), C.person(PANENKA, tira, TIRA_X, 1150, 0.62)],
    portero: [C.shadow(lerp(540, 360, eo(vuela)), 1562, 110, pose.lift), C.person(MAIER, pose, lerp(540, 500, eo(vuela)), 1560, 1.12, 1, lerp(0, -74, sm(vuela)))],
    marco: [C.el('rect', { x: -40, y: 300, width: 1160, height: 34, fill: '#fbfbf8', stroke: C.INK, 'stroke-width': 6 }),
      C.el('rect', { x: 40, y: 300, width: 34, height: 1500, fill: '#fbfbf8', stroke: C.INK, 'stroke-width': 6 }),
      C.el('rect', { x: 1006, y: 300, width: 34, height: 1500, fill: '#fbfbf8', stroke: C.INK, 'stroke-width': 6 })],
  };
}
export function red(lt, T_, t) {
  const sube = Math.min(t, CONGELA);
  const u = 0.1 + 0.36 * C.ease.in(sube / CONGELA) + 0.54 * eo(sube / CONGELA);
  const d = 0.2 + 0.75 * eo(sube / CONGELA), k = sm(sube / 0.4);
  const S = escenaRed(t, u, d, k), b = S.b;
  const hunde = eo(tramo(t, CONGELA - 0.05, CONGELA + 0.25));
  // la cámara: se acerca deprisa mientras viene el balón; congelado, sigue acercándose despacio a Panenka y al balón
  const c = t < CONGELA ? cam(540, lerp(1060, 990, eo(t)), lerp(1.08, 1.2, eo(t)))
    : C.lerpCam(cam(540, 990, 1.2), cam(520, 930, 1.48, 3), sm(tramo(t, CONGELA, T.porque)));
  const abre = eo(tramo(t, CONGELA, CONGELA + 0.4));
  const aro = sm(tramo(t, T.panenka - 0.05, T.panenka + 0.35));
  const choque = t > CONGELA - 0.05 ? C.star(b.x, b.y, b.r * 1.5 * (1 - 0.3 * hunde), '#fff', 10) : '';
  const rayos = abre > 0.001
    ? `<clipPath id="congela-red"><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${(1900 * abre).toFixed(1)}"/></clipPath>`
      + C.g([C.el('rect', { x: -1000, y: -400, width: 3000, height: 3000, fill: '#ffcf3a' }), C.burst(b.x, b.y, 2400, ['#ffd84f', '#ffb12a'], 26, 4 * t),
        C.speedLines(b.x, b.y, 520, 200, 26, 4, '#fff6d0', 8), S.tirador, S.portero], { 'clip-path': 'url(#congela-red)' })
    : '';
  return C.frame(c, () => [S.fondo, S.tirador, S.portero, rayos, S.marco, malla(b, hunde), choque,
    C.glow(b.x, b.y, b.r * 1.3, '#fff6c0', 0.5 * abre), C.ball(b.x, b.y, b.r, 320 * sube),
    aro > 0 ? C.ring(b.x, b.y, b.r + 26, aro, '#ff7a1a', 12) : '']);
}

// ---------------------------------------------------------------- 02 · la repetición
// «Porque así, flojito y por el centro,»: entra con un barrido, ya desde detrás de Panenka y con las bandas de la tele:
// el balón está en la red y el portero en el suelo; todo rebobina deprisa hasta el punto de penalti y, a cámara lenta,
// el portero se tira a la derecha (la flecha naranja lo sigue) y el balón sube flojito por el centro, con su
// trayectoria, hasta la red; en «centro», el círculo en el balón dentro de la red.
export function repeticion(lt, T_, t) {
  const rb = sm(tramo(t, REBOBINA[0], REBOBINA[1]));     // 0 en la red .. 1 al principio
  const vu = tramo(t, VUELO[0], VUELO[1]);
  let u, d, k;
  if (t < VUELO[0]) { u = lerp(1.12, 0, rb); d = lerp(1.5, 0, rb); k = lerp(2, 0.7, rb); }
  else { u = 1.12 * sm(vu); d = Math.min(1.5, 1.45 * eo(tramo(t, VUELO[0], VUELO[0] + 1.0))); k = 0.7 + 0.3 * cl(vu * 6) + 0.6 * sm(tramo(vu, 0.15, 0.6)); }
  const giro = t < VUELO[0] ? 400 * (1 - rb) : 300 * vu;
  const S = penalti({ u, d, k, bob: t * 0.3, giro, estela: t < VUELO[0] ? 0 : Math.min(1, sm(vu) / 0.9) });
  const b = S.b;
  const ancho = cam(600, 1150, 1.2, 0), fin = cam(570, 1010, 1.7, 0);
  const c = t < VUELO[0] ? C.lerpCam(cam(620, 1110, 1.3, 0), ancho, sm(tramo(t, T.porque, VUELO[0]))) : mezclaCam(ancho, fin, sm(tramo(t, VUELO[0], T.antonin - 0.35)));
  const flecha = eo(tramo(t, VUELO[0] + 0.2, VUELO[0] + 0.9));
  const aro = sm(tramo(t, T.centro - 0.05, T.centro + 0.35));
  const banda = 1;                                       // la repetición dura hasta el corte
  return C.frame(c, () => [S.items,
    flecha > 0 && t >= VUELO[0] ? C.arrow([[GOL.x + 70, GOL.y - 250], [GOL.x + 230, GOL.y - 235], [GOL.x + 390, GOL.y - 175]], flecha, '#ff7a1a', 16) : '',
    aro > 0 ? C.ring(b.x, b.y, b.r + 24, aro, '#ff7a1a', 9) : ''],
  () => [C.replay(banda, t)]);
}

// ---------------------------------------------------------------- 03 · la celebración
// «Antonín Panenka le dio a Checoslovaquia la Eurocopa de 1976.»: Panenka, de frente, corre hacia la cámara con los
// brazos abiertos delante de la grada; en «Checoslovaquia» le saltan encima dos compañeros; en «Eurocopa» la cámara se
// aleja, la grada salta y cae confeti rojo, blanco y azul; en «1976», los flashes.
export function celebracion(lt, T_, t0) {
  // al final se hace la foto: el tiempo se frena hasta pararse 0,25 s antes del corte (confeti y saltos quietos)
  const fa = T.y - 0.7, fb = T.y - 0.25;
  const t = t0 < fa ? t0 : t0 < fb ? fa + (t0 - fa) - (t0 - fa) ** 2 / (2 * (fb - fa)) : fa + (fb - fa) / 2;
  const llega = eo(tramo(t, T.antonin, T.checo + 0.2));
  const salta = eo(tramo(t, T.checo - 0.1, T.checo + 0.55));
  const lejos = sm(tramo(t, T.eurocopa - 0.2, T.y - 0.4));
  const c = mezclaCam(mezclaCam(cam(540, 1140, 1.75), cam(540, 1120, 1.55), llega), cam(540, 1050, 1.15), lejos);
  const fiesta = t - T.eurocopa;
  return C.frame(c, () => {
    const bote = (f, a) => -Math.abs(Math.sin((t - T.checo) * Math.PI * f)) * a;
    const pz = C.lerp(0.92, 1.25, llega), px = 540;
    const yPies = 1290;
    const corre = P.run((t * 2.2) % 1, { lean: 0, arms: [[110, 130], [-110, -130]], eyes: 'closed', mouth: 'shout', head: -4 });
    const grita = P.armsUp({ eyes: 'closed', mouth: 'shout', lift: t > T.checo ? -bote(2.2, 30) : 0 });
    const pose = llega < 1 ? corre : C.mixPose(corre, grita, sm(tramo(t, T.checo + 0.2, T.checo + 0.5)));
    const comp = (sp, x0, x1, f) => {
      const x = lerp(x0, x1, salta);
      const p = salta < 1 ? P.jump({ arms: [[150, 165], [-150, -165]], legs: [[40, -30], [-40, 30]], eyes: 'closed', mouth: 'grin', lift: 120 * Math.sin(Math.PI * salta) }) : P.armsUp({ eyes: 'closed', mouth: 'grin', lift: -bote(f, 26) });
      return [C.shadow(x, yPies + 2, 70), C.person(sp, p, x, yPies, 1.1)];
    };
    const confeti = [];
    if (fiesta > 0) {
      const r = C.rng(21);
      for (let i = 0; i < 110; i++) {
        const x0 = -200 + r() * 1480, v0 = 160 + r() * 140, ph = r() * 6.28, col = ['#d8342c', '#f6f6f1', '#2f55b8'][i % 3];
        const y = -100 - r() * 900 + fiesta * v0 * 2.2, x = x0 + 30 * Math.sin(fiesta * 3 + ph);
        if (y < 1700) confeti.push(C.el('rect', { x, y, width: 36, height: 18, rx: 4, fill: col, stroke: C.INK, 'stroke-width': 2.5, transform: `rotate(${((fiesta * 220 + ph * 57) % 360).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})` }));
      }
    }
    return [C.sky(1000), C.clouds(-15 * t),
      C.stadium(1000, { height: 760, rows: 20, size: 19, colors: AFICION, x0: -900, x1: 2000, seed: 9, bob: t, arms: lerp(0.15, 0.45, lejos), noSky: true }),
      C.flashes(t - T.anio + 0.2, -200, 420, 1280, 950, t > T.anio - 0.2 ? 8 : 0, 2.6),
      C.pitch(1000, { first: 24, grow: 1.28 }),
      salta > 0 ? comp(COMP1, -250, 300, 2.0) : '', salta > 0 ? comp(COMP2, 1330, 790, 2.4) : '',
      C.shadow(px, yPies + 2, 80 * pz),
      C.person(PANENKA, pose, px, yPies, pz),
      confeti];
  });
}

// ---------------------------------------------------------------- 04 · el portero, ya en el suelo
// «Y cuando llegó el balón, el portero ya se había tirado.»: de cerca, el portero tumbado junto al palo derecho; el
// balón baja flojito por el centro y entra en la red en «balón»; él gira la cabeza y se queda con la boca abierta; la
// cámara se acerca a su cara y se queda.
export function suelo(lt, T_, t) {
  const cae = tramo(t, T.y - 0.05, T.balon + 0.05);
  const u = lerp(0.62, 1.12, sm(cae));
  const b0 = balonEn(u), b = { ...b0, r: b0.r * 1.8 };    // de cerca, el balón algo más grande para que se lea
  const gira = sm(tramo(t, T.balon - 0.1, T.portero));
  const boca = t > T.tirado - 0.05 ? 'o' : gira > 0.5 ? 'flat' : 'grit';
  const por = portero(1.5, { mira: { arms: [[150, 168], [-30, -60]], head: lerp(-40, -78, gira), look: [lerp(0.6, -1, gira), lerp(-0.4, -0.6, gira)], eyes: gira > 0.3 ? 'wide' : 'squint', mouth: boca } });
  const c = mezclaCam(cam(640, 990, 1.65), cam(820, 960, 2.5, 3), sm(tramo(t, T.portero - 0.2, T.tirado + 0.4)));
  const aro = sm(tramo(t, T.balon - 0.05, T.balon + 0.3)) * (1 - sm(tramo(t, T.portero, T.portero + 0.3)));
  const choque = tramo(t, T.balon - 0.1, T.balon + 0.4);
  return C.frame(c, () => [campoPenalti({ bob: t, enRed: u > 1 ? b : null, giro: 300 * cae }),
    por.sombra, por.cuerpo,
    u > 1 && choque < 1 ? C.speedLines(b.x, b.y, 90 + 60 * choque, 40, 12, 3, '#ffffff', 4) : '',
    u <= 1 ? C.ball(b.x, b.y, b.r, 300 * cae) : '',
    aro > 0 && u > 1 ? C.ring(b.x, b.y, b.r + 16, aro, '#ff7a1a', 7) : '',
    t > T.tirado - 0.05 ? sorpresa(GOL.x + 290, GOL.y - 110, t - T.tirado) : '']);
}
// las rayitas de sorpresa junto a la cabeza
function sorpresa(x, y, dt) {
  const k = eo(cl(dt / 0.25));
  let s = '';
  for (let i = 0; i < 4; i++) {
    const a = (-150 + i * 30) * Math.PI / 180, r0 = 60 + 12 * k, r1 = r0 + 34 * k;
    s += C.el('line', { x1: x + Math.cos(a) * r0, y1: y + Math.sin(a) * r0, x2: x + Math.cos(a) * r1, y2: y + Math.sin(a) * r1, stroke: C.INK, 'stroke-width': 7, 'stroke-linecap': 'round' });
  }
  return s;
}

export const SHOTS = [
  { nombre: 'red', start: 0, end: T.porque, dibuja: red, tr: 'barrido' },
  { nombre: 'repeticion', start: T.porque, end: T.antonin, dibuja: repeticion },
  { nombre: 'celebracion', start: T.antonin, end: T.y, dibuja: celebracion },
  { nombre: 'portero', start: T.y, end: DURATION + 1, dibuja: suelo },
];
