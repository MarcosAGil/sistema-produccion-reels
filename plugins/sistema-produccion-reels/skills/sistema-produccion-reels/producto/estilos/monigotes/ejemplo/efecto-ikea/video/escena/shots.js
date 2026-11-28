// Los planos de «El efecto IKEA». Todos los tiempos salen de la voz: palabra('torcido'), frase(3).inicio, ...
// (mira estilos/monigotes/GUIA.md). t es el segundo de la voz; lt, el segundo dentro del plano.

// ---------- el reparto y lo que se repite ----------
const YO = { ...REPARTO.tu };                         // quien monta (y quien se lleva la estantería)
const MONTA = { ...REPARTO.amiga };                   // la estudiante que monta la caja
const NOMONTA = { ...REPARTO.vecino };                // al que se la dan montada
const EXPERTO = { ...REPARTO.experto };
const OTRO = { ...REPARTO.gente };                    // quien puja por lo que no ha hecho
const AMIGO = { ...REPARTO.amigo };
const CAJA = '#3d4a66';                               // la caja de IKEA del estudio era negra: aquí, azul muy oscuro
const T = (p, n, f) => palabra(p, n, f), TF = (p, n, f) => finPalabra(p, n, f);
const antes = .08;                                    // la imagen llega un poco antes que la palabra que la trae

// la caja que se monta: m de 0 a 1. Hasta .7 suben las paredes (abierta); de .85 a 1, la tapa vuela a su sitio.
function cajaMontaje(ctx, x, y, w, h, m, tapaX, tapaY) {
  const sube = easeOut(clamp(m / .7)), hh = h * (.12 + .88 * sube);
  const tapa = tramo(m, .85, 1, easeIn);
  drawCaja(ctx, x, y, w, hh, { col: CAJA, abierta: tapa < 1 ? 1 - tapa * .4 : 0, cinta: false, fondo: .3 });
  if (tapa < 1) { // la tapa, en la mesa y luego volando
    const tx = lerp(tapaX, x, tapa), ty = lerp(tapaY, y - hh - 6, tapa) - Math.sin(tapa * Math.PI) * 120;
    ctx.save(); ctx.translate(tx, ty); ctx.rotate((1 - tapa) * -.12);
    rrect(ctx, -w * .55, -h * .1, w * 1.1, h * .1, 6); fillStroke(ctx, mix(CAJA, '#ffffff', .2), Math.max(3, w * .02)); ctx.restore();
  }
}
// una pila de monedas que crece entre t0 y t1 hasta n
const pila = (ctx, x, y, r, n, t, t0, t1) => drawPilaMonedas(ctx, x, y, r, n, n * tramo(t, t0, t1, easeOut));

const SHOTS = [];

// ---------- 1 · ¿Por qué quieres más el mueble que has montado tú, aunque esté torcido? ----------
// Hook B (el elegido): empieza pegado a la llave allen, que aprieta un tornillo de la estantería; la cámara se aleja y
// descubre que la estás montando tú, feliz, y que está torcida (en «torcido» se tuerce más). El A, en aperturas/01-abrazo.js.
SHOTS.push({ nombre: 'tornillo', start: 0, end: frase(2).inicio - antes, tr: 'whip', draw(ctx, lt, t) {
  const tM = palabra('montado'), tT = palabra('torcido');
  const tor = .05 + .09 * backOut(tramo(t, tT - .08, tT + .16, x => x));
  const sx = 720 - 220 + 17 + Math.tan(tor) * 400, sy = 1240; // el tornillo, en el lateral izquierdo
  const cam = conGolpes(camara(t, [[0, { x: sx + 40, y: sy - 30, z: 3.1 }], [palabra('mueble'), { x: sx + 10, y: sy - 60, z: 2.5 }], [tM + .2, { x: 520, y: 1060, z: 1.2, ease: easeOut }], [tT + .4, { x: 540, y: 960, z: 1.0 }]], 2), t, [[tT, 16, .25]]);
  applyCam(ctx, cam, .9); salon(ctx, t);
  applyCam(ctx, cam, 1);
  drawEstanteria(ctx, 720, 1640, 440, 980, { col: '#f6efe2', torcido: tor, tiembla: t > tT ? Math.max(0, 1 - (t - tT) / .3) : 0, t });
  // la cabeza del tornillo, de frente, con su hueco hexagonal
  circle(ctx, sx, sy, 15); fillStroke(ctx, '#c3cad4', 4);
  path(ctx, [0, 1, 2, 3, 4, 5].map(i => [sx + Math.cos(i * TAU / 6) * 7, sy + Math.sin(i * TAU / 6) * 7])); ctx.fillStyle = '#5d6670'; ctx.fill();
  tembleque(ctx, 720 + Math.tan(tor) * 980, 760, 300, tramo(t, tT, tT + .06) * (1 - tramo(t, tT + .2, tT + .32)), t);
  // la llave gira a golpes alrededor del tornillo (la punta corta, metida en él) mientras dices «montado»
  const tS = tM + .1, aprieta = t < tS, ks = .62, giro = -.35 + Math.sin(Math.min(t, tS) * 8) * .55; // tS: suelta la llave
  const u = tramo(t, tS, tS + .25), cae = tramo(t, tS, tS + .3, easeIn);
  const asa = [sx + ((-10 - 46) * Math.cos(giro) - (-70 - 46) * Math.sin(giro)) * ks, sy + ((-10 - 46) * Math.sin(giro) + (-70 - 46) * Math.cos(giro)) * ks];
  const yo = { x: 250, y: 1700, s: 880 };
  const apretando = { arms: { L: [.5, -.3], R: hacia(yo, asa[0], asa[1], -1) } };
  const p = persona(ctx, YO, { ...yo, lean: .06, pose: aprieta ? apretando : mezclaPose(apretando, POSES.celebra, u),
    cara: aprieta ? 'concentrado' : 'enamorado', t });
  if (aprieta) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(giro); drawLlaveAllen(ctx, -46 * ks, -46 * ks, ks, 0); ctx.restore(); }
  else if (cae < 1) { ctx.save(); ctx.translate(lerp(sx, sx + 20, cae), lerp(sy, 1630, cae)); ctx.rotate(giro + (1.57 - giro) * cae); drawLlaveAllen(ctx, -46 * ks, -46 * ks, ks, 0); ctx.restore(); }
  else drawLlaveAllen(ctx, sx + 20, 1630, .62, 1.57);
  if (!aprieta) corazones(ctx, cabeza(p)[0], cabeza(p)[1] - 120, t, tM + .1, 4, 46);
  if (t > tT) sweat(ctx, cabeza(p)[0] + 150, cabeza(p)[1] - 60, 1.2, 1 - tramo(t, tT + .7, tT + 1));
} });

// ---------- 2 · Se llama efecto IKEA, y lo han medido. ----------
// El laboratorio: «efecto IKEA» se escribe en la pizarra y, en «medido», la aguja del medidor salta a lo alto.
SHOTS.push({ nombre: 'pizarra', start: frase(2).inicio - antes, end: frase(3).inicio - antes, tr: 'whip', draw(ctx, lt, t) {
  const tI = T('ikea'), tM = T('medido');
  const cam = camara(t, [[frase(2).inicio, { x: 560, y: 820, z: 1.12 }], [tM, { x: 540, y: 900, z: 1.02 }], [tM + .8, { x: 520, y: 910, z: 1.06 }]]);
  applyCam(ctx, cam, .92);
  const esc = tramo(t, tI - .25, tI + .35, x => x);
  laboratorio(ctx, t, { pizarra: (c, x, y, w, h) => {
    c.save(); c.beginPath(); c.rect(x, y, w * (.08 + .84 * esc), h); c.clip();
    text(c, 'efecto IKEA', x + w / 2, y + h * .42, 118, '#f4f1ea', null, 0, 'Poppins', 700);
    c.restore();
    if (t > tM) { c.save(); c.globalAlpha = tramo(t, tM, tM + .25); line(c, x + w * .18, y + h * .66, x + w * .82, y + h * .64, 10, '#ffd23a'); c.restore(); }
  } });
  applyCam(ctx, cam, 1);
  const ex = persona(ctx, REPARTO.experta, { x: 810, y: 1560, s: 760, flip: -1, pose: t < tM ? POSES.senalaArriba : mezclaPose(POSES.senalaArriba, POSES.senala, tramo(t, tM - .2, tM)), cara: t < tM ? 'listo' : 'feliz' });
  drawMesa(ctx, 330, 1640, 480, 500);
  const v = .12 + .76 * backOut(tramo(t, tM - .05, tM + .45, x => x));
  drawMedidor(ctx, 330, 1130, 175, v);
  if (t > tM) emanata(ctx, 330, 1070, 230, tramo(t, tM, tM + .2) * (1 - tramo(t, tM + .9, tM + 1.2)));
  signo(ctx, cabeza(ex)[0] - 20, cabeza(ex)[1] - 230, t, tM, tM + 1.4, '!', 120);
} });

// ---------- 3 · Unos estudiantes montaron una caja de IKEA, y a otros se la dieron montada. ----------
// Dos mesas en el mismo laboratorio: a la izquierda, ella monta su caja; en «otros» la cámara pasa a la derecha, donde
// el experto le da a otro la caja ya montada. La gente, detrás de las mesas.
SHOTS.push({ nombre: 'dos-mesas', start: frase(3).inicio - antes, end: frase(4).inicio - antes, tr: 'whip', draw(ctx, lt, t) {
  const t0 = frase(3).inicio, tO = T('otros'), tD = T('dieron'), tF = frase(3).fin;
  const cam = camara(t, [[t0, { x: 330, y: 1000, z: 1.14 }], [tO - .15, { x: 350, y: 990, z: 1.1 }], [tO + .45, { x: 1060, y: 1000, z: 1.1 }, easeOut], [tF + .3, { x: 1070, y: 990, z: 1.15 }]]);
  applyCam(ctx, cam, .9); laboratorio(ctx, t, { pizarra: (c, x, y, w, h) => drawInstrucciones(c, x + w * .5, y + h * .5, 260, -.06, 3) });
  applyCam(ctx, cam, 1);
  // la mesa de la izquierda: ella monta
  const ella = { x: 250, y: 1530, s: 820 };
  const m = tramo(t, t0 + .1, tO - .1, x => x) * .7 + .3 * tramo(t, tO, tF);
  const giro = Math.sin(t * 9) * .5;
  persona(ctx, MONTA, { ...ella, pose: { arms: { L: hacia(ella, 360, 1110, 1), R: hacia(ella, 470 + giro * 16, 1050, -1) } },
    prop: enMano('R', 820, c => drawLlaveAllen(c, 0, 0, .7, 1.2 + giro)), cara: 'concentrado' });
  drawMesa(ctx, 330, 1760, 620, 560);
  drawInstrucciones(ctx, 120, 1150, 140, -.2, 2);
  cajaMontaje(ctx, 450, 1200, 240, 180, m, 620, 1190);
  // la mesa de la derecha: se la dan montada
  const no = { x: 910, y: 1530, s: 800 }, ex = { x: 1290, y: 1530, s: 820, flip: -1 };
  const da = tramo(t, tD - .3, tD + .35, easeOut);
  const bx = lerp(1200, 1110, da), by = lerp(1110, 1200, da) - Math.sin(da * Math.PI) * 40;
  persona(ctx, NOMONTA, { ...no, pose: da < .9 ? POSES.quieto : { arms: { L: [.4, -.2], R: hacia(no, bx - 110, by - 70, 1) } }, cara: t < tD ? 'normal' : 'aburrido' });
  persona(ctx, EXPERTO, { ...ex, pose: { arms: { L: [.3, -.1], R: hacia(ex, bx + 70, by - 110, 1) } }, cara: 'feliz' });
  drawMesa(ctx, 1080, 1760, 620, 560);
  drawCaja(ctx, bx, by, 240, 180, { col: CAJA, cinta: false, fondo: .3 });
} });

// ---------- 4 · Al pujar por ella, los que la habían montado ofrecieron un 60 % más. ----------
// La subasta: la caja en la mesa, ella y él pujan con su paleta; su pila crece hasta 13 monedas y la de él hasta 8
// (0,78 $ y 0,48 $ del estudio: un 62,5 % más). En «más» sale «+60 %».
SHOTS.push({ nombre: 'subasta', start: frase(4).inicio - antes, end: frase(5).inicio - antes, tr: 'whip', draw(ctx, lt, t) {
  const t0 = frase(4).inicio, tP = T('pujar'), tO = T('ofrecieron'), tMas = T('60 %'), tF = frase(4).fin; // «60 %»: lo fuerte del plano
  const cam = conGolpes(camara(t, [[t0, { x: 540, y: 880, z: 1.14 }], [tO, { x: 540, y: 960, z: 1.0 }], [tF + .3, { x: 500, y: 960, z: 1.05 }]]), t, [[tMas, 14, .3]]);
  applyCam(ctx, cam, .85); escenario(ctx, t, { focos: [[540, 1], [250, tramo(t, tO, tO + .3)], [830, tramo(t, tO, tO + .3) * .6]] });
  applyCam(ctx, cam, 1);
  const sube = tramo(t, tP - .1, tP + .25);
  const ella = { x: 250, y: 1480, s: 740 }, el = { x: 830, y: 1480, s: 740, flip: -1 };
  persona(ctx, MONTA, { ...ella, pose: mezclaPose(POSES.quieto, POSES.puja, sube), prop: enMano('R', 740, c => drawPaleta(c, 0, 0, 150, '13', -.2 + Math.sin((t - T('montado', 1, 4)) * 22) * .25 * (t > T('montado', 1, 4) ? Math.max(0, 1 - (t - T('montado', 1, 4)) / .6) : 0))), cara: t < tMas ? 'feliz' : 'orgulloso' });
  persona(ctx, NOMONTA, { ...el, pose: mezclaPose(POSES.quieto, POSES.puja, sube * .75), prop: enMano('R', 740, c => drawPaleta(c, 0, 0, 140, '8', -.1)), cara: 'aburrido' });
  drawMesa(ctx, 540, 1780, 980, 540, '#7a4bc4');
  drawCaja(ctx, 540, 1240, 130, 100, { col: CAJA, cinta: false, fondo: .3 });
  drawEtiqueta(ctx, 590, 1150, 60, '?', Math.sin(t * 3) * .1);
  pila(ctx, 395, 1240, 58, 13, t, tO, T('60 %'));
  pila(ctx, 685, 1240, 58, 8, t, tO, T('60 %') - .2);
  const t60 = T('60 %'); if (t > t60) { rotulo(ctx, '+60 %', 420, 560, t, t60, 100, '#ffd23a'); flecha(ctx, 420, 650, 400, 960, tramo(t, t60 + .1, t60 + .35), '#e0392f', .2, 14); }
} });

// ---------- 5 · Con grullas de papel, quien dobló la suya pagaba casi lo mismo que otros por la de un experto. ----------
// a) Doblas una grulla de papel: la hoja se dobla en tus manos hasta que es una grulla.
SHOTS.push({ nombre: 'dobla', start: frase(5).inicio - antes, end: T('pagaba') - antes, tr: 'whip', draw(ctx, lt, t) {
  const t0 = frase(5).inicio, tP = T('pagaba');
  const cam = camara(t, [[t0, { x: 540, y: 990, z: 1.08 }], [tP, { x: 540, y: 1010, z: 1.18 }]]);
  applyCam(ctx, cam, .9); cocina(ctx, t, { pared: PARED.amarillo });
  applyCam(ctx, cam, 1);
  const tH = T('doblo') + .35; // la grulla, hecha justo después de «dobló»
  const pl = tramo(t, t0 + .15, tH, x => x);
  const yo = { x: 540, y: 1660, s: 1000 };
  persona(ctx, YO, { ...yo, pose: { arms: { L: hacia(yo, 410, 1240, 1), R: hacia(yo, 670, 1240, -1) } }, cara: pl < 1 ? 'concentrado' : 'orgulloso' });
  drawMesa(ctx, 540, 1900, 1000, 600);
  drawGrulla(ctx, 540, 1250, 210, '#e0392f', pl, pl >= 1 ? Math.sin(t * 8) * .4 : 0);
  if (pl >= 1) emanata(ctx, 540, 1200, 230, 1 - tramo(t, tH + .3, tH + .45));
  drawGrulla(ctx, 170, 1270, 60, '#2fb3b0', 0); drawGrulla(ctx, 900, 1262, 60, '#f2b52a', .5);
} });
// b) Lo que pagaba: tu grulla roja y la blanca del experto (con su medalla) en la balanza: 7 y 8 monedas (0,23 $ y
// 0,27 $), casi igualadas.
SHOTS.push({ nombre: 'balanza', start: T('pagaba') - antes, end: frase(6).inicio - antes, tr: 'whip', draw(ctx, lt, t) {
  const tP = T('pagaba'), tM = T('mismo'), tE = T('experto'), tF = frase(5).fin;
  const cam = camara(t, [[tP, { x: 540, y: 1090, z: 1.08 }], [tE, { x: 540, y: 1080, z: 1.0 }], [tF + .3, { x: 540, y: 1080, z: 1.02 }]]);
  applyCam(ctx, cam, .9); escenario(ctx, t, { telon: '#2f63c9', focos: [[300, 1], [780, tramo(t, tM - .2, tM + .1)]] });
  applyCam(ctx, cam, 1);
  const izq = tramo(t, tP, tM, easeOut), der = tramo(t, tM - .1, tE + .1, easeOut);
  const incl = -.55 * izq + .6 * der + (t > tE ? Math.sin((t - tE) * 9) * .05 * Math.max(0, 1 - (t - tE) * 1.5) : 0);
  drawBalanza(ctx, 540, 1420, 340, incl,
    (c, x, y) => { drawPilaMonedas(c, x, y + 6, 50, 7, 7 * izq); drawGrulla(c, x, y - 7 * 15.8 - 40, 82, '#e0392f', 1, Math.sin(t * 6) * .3); },
    (c, x, y) => { if (der <= 0) return; drawPilaMonedas(c, x, y + 6, 50, 8, 8 * der); c.save(); c.globalAlpha *= clamp(der * 3);
      const gy = y - 8 * 15.8 - 40; drawGrulla(c, x, gy, 82, '#f4f1ea', 1, Math.sin(t * 6 + 1) * .3); star5(c, x + 85, gy - 55, 28, .2, '#ffd23a'); c.restore(); });
  if (t > tE) emanata(ctx, 540, 960, 400, .8 * (1 - tramo(t, tE + .8, tE + 1.1)));
} });

// ---------- 6 · Y quien no la había doblado ofrecía por esa grulla casi cinco veces menos. ----------
// La misma grulla en la mesa: tú, con tu pila de 14 monedas; llega otro, la mira aburrido y pone 3 (0,23 $ y 0,05 $).
SHOTS.push({ nombre: 'sin-doblar', start: frase(6).inicio - antes, end: frase(7).inicio - antes, tr: 'whip', draw(ctx, lt, t) {
  const t0 = frase(6).inicio, tN = T('doblado'), tO = T('ofrecia'), tC = T('cinco'), tMe = T('menos', 1, 6), tF = frase(6).fin;
  const cam = camara(t, [[t0, { x: 540, y: 960, z: 1.05 }], [tC - .2, { x: 560, y: 990, z: 1.08 }], [tMe + .1, { x: 720, y: 1100, z: 1.4 }, easeOut], [tF + .4, { x: 720, y: 1105, z: 1.44 }]]);
  applyCam(ctx, cam, .9); salon(ctx, t, { pared: PARED.lila, sofa: '#f08a3a', alfombra: '#2fb3b0' });
  applyCam(ctx, cam, 1);
  const yo = { x: 250, y: 1500, s: 680 };
  const entra = tramo(t, t0 + .1, tN, easeOut);
  const otro = { x: lerp(1250, 890, entra), y: 1500, s: 680, flip: -1 };
  persona(ctx, YO, { ...yo, pose: t < tMe ? POSES.brazosEnJarras : POSES.encoge, cara: t < tC ? 'orgulloso' : t < tMe ? 'sorpresa' : 'agobiado' });
  persona(ctx, OTRO, { ...otro, pose: entra < 1 ? POSES.anda(t) : t < tO ? POSES.quieto : POSES.encoge, cara: 'aburrido' });
  drawMesa(ctx, 540, 1760, 880, 520, '#e8c04a');
  drawGrulla(ctx, 560, 1150, 105, '#e0392f', 1, Math.sin(t * 5) * .25);
  pila(ctx, 400, 1240, 52, 14, t, t0, tN);
  pila(ctx, 740, 1240, 52, 3, t, tO, tC);
  signo(ctx, cabeza(yo)[0] + 30, cabeza(yo)[1] - 210, t, tC, tF + .3, '!', 110);
} });

// ---------- 7 · Pero hay truco: quien paró a dos pasos de acabar la caja pujó menos de la mitad. ----------
// a) El truco: ella monta, el experto la para con la tapa aún sin poner (faltan los dos últimos pasos).
SHOTS.push({ nombre: 'truco', start: frase(7).inicio - antes, end: T('pujo') - antes, tr: 'whip', draw(ctx, lt, t) {
  const t0 = frase(7).inicio, tT = T('truco'), tP = T('paro'), tA = T('acabar');
  const cam = camara(t, [[t0, { x: 580, y: 940, z: 1.0 }], [tP, { x: 520, y: 990, z: 1.1 }], [tA + .4, { x: 480, y: 1010, z: 1.18 }]]);
  applyCam(ctx, cam, .9); laboratorio(ctx, t, { pizarra: (c, x, y, w, h) => { text(c, 'faltan 2 pasos', x + w / 2, y + h * .45, 86, '#f4f1ea', null, 0, 'Poppins', 700); } });
  applyCam(ctx, cam, 1);
  const ella = { x: 250, y: 1530, s: 800 }, ex = { x: 880, y: 1530, s: 800, flip: -1 };
  const para = tramo(t, tP - .2, tP + .1);
  const giro = para < 1 ? Math.sin(t * 9) * .5 : 0;
  persona(ctx, MONTA, { ...ella, pose: para < 1 ? { arms: { L: hacia(ella, 450, 1120, 1), R: hacia(ella, 560 + giro * 16, 1060, -1) } } : POSES.manosArriba,
    prop: para < 1 ? enMano('R', 800, c => drawLlaveAllen(c, 0, 0, .7, 1.2 + giro)) : undefined, cara: para < 1 ? 'concentrado' : 'sorpresa' });
  persona(ctx, EXPERTO, { ...ex, pose: mezclaPose(POSES.quieto, POSES.senala, para), cara: t < tT ? 'normal' : 'listo' });
  drawMesa(ctx, 470, 1760, 680, 560);
  const m = Math.min(.8, .62 + tramo(t, t0, tP, x => x) * .18);
  cajaMontaje(ctx, 560, 1200, 230, 175, m, 740, 1190);
  drawInstrucciones(ctx, 330, 1170, 130, -.15, 3);
  if (t > tP) drawLlaveAllen(ctx, 420, 1215, .7, .3);
  signo(ctx, cabeza(ex)[0] - 10, cabeza(ex)[1] - 230, t, tT - .05, tP + .2, '!', 110);
} });
// b) Lo que pujó: su pila, 6 monedas, al lado de la de los que la acabaron, 15 (0,59 $ y 1,46 $); la raya de la mitad.
SHOTS.push({ nombre: 'mitad', start: T('pujo') - antes, end: frase(8).inicio - antes, tr: 'whip', draw(ctx, lt, t) {
  const tP = T('pujo'), tMi = T('mitad'), tF = frase(7).fin;
  const cam = camara(t, [[tP, { x: 540, y: 960, z: 1.0 }], [tMi, { x: 510, y: 1040, z: 1.12 }, easeOut], [tF + .4, { x: 510, y: 1045, z: 1.14 }]]);
  applyCam(ctx, cam, .9); fondoRayos(ctx, t, '#2fb3b0', '#27a09d', 540, 900);
  applyCam(ctx, cam, 1);
  const ella = { x: 230, y: 1450, s: 700 };
  persona(ctx, MONTA, { ...ella, pose: t < tMi ? POSES.ofrece : POSES.encoge, cara: t < tMi ? 'dudoso' : 'triste' });
  drawMesa(ctx, 600, 1760, 820, 520, '#b47a43');
  const r = 62, paso = r * .3 * 1.05, base = 1240;
  ctx.save(); ctx.globalAlpha = .5; drawPilaMonedas(ctx, 780, base, r, 15, 15 * tramo(t, tP - .1, tP + .3, easeOut), '#c9c2b0'); ctx.restore();
  drawCaja(ctx, 780, base - 15 * paso - 22, 150, 110, { col: CAJA, cinta: false, fondo: .3 });
  pila(ctx, 480, base, r, 6, t, tP + .1, tMi - .1);
  if (t > tMi - .15) { // la raya de la mitad (7,5 monedas)
    const y = base - 7.5 * paso - 9, k = tramo(t, tMi - .15, tMi + .2);
    ctx.save(); ctx.setLineDash([26, 18]); line(ctx, 390, y, 390 + 480 * k, y, 10, '#e0392f'); ctx.restore();
  }
  if (t > tMi) sweat(ctx, cabeza(ella)[0] + 140, cabeza(ella)[1] - 40, 1.1, 1);
} });

// ---------- 8 · Así que ese mueble no vale más por bueno: vale más porque lo has acabado tú. ----------
// Tu salón otra vez: la estantería sigue torcida y se le cae un libro («no vale más por bueno»); aprietas el último
// tornillo y, en «acabado», presumes de ella con confeti.
SHOTS.push({ nombre: 'remate', start: frase(8).inicio - antes, end: frase(9).inicio - antes, tr: 'iris', iris: [430, 900], irisIn: [560, 980], draw(ctx, lt, t) {
  const t0 = frase(8).inicio, tB = T('bueno'), tV = T('vale', 2, 8), tA = T('acabado'), tF = frase(8).fin;
  const cam = conGolpes(camara(t, [[t0, { x: 560, y: 980, z: 1.0 }], [tB + .2, { x: 600, y: 1000, z: 1.06 }], [tV, { x: 700, y: 960, z: 1.22 }], [tA + .3, { x: 600, y: 960, z: 1.04 }, easeOut], [tF + .4, { x: 560, y: 950, z: 1.0 }]]), t, [[tA, 14, .3]]);
  applyCam(ctx, cam, .9); salon(ctx, t);
  applyCam(ctx, cam, 1);
  const cae = tramo(t, tB - .1, tB + .35, easeIn);
  drawEstanteria(ctx, 720, 1640, 440, 980, { col: '#f6efe2', torcido: .14, tiembla: t < tA ? .4 : Math.max(0, .4 - (t - tA) * 2), t });
  if (t > tB - .1) drawLibro(ctx, 660 + cae * 60, lerp(1080, 1650, cae), 50, 150, '#e0392f', cae * 1.4);
  const yo = { x: 400, y: 1640, s: 860 };
  const aprieta = t > tV - .2 && t < tA;
  const giro = aprieta ? Math.sin(t * 10) * .5 : 0;
  persona(ctx, YO, { ...yo, pose: t < tV - .2 ? POSES.encoge : aprieta ? { arms: { L: [.4, -.2], R: hacia(yo, 640 + giro * 20, 1240, -1) } } : POSES.presume,
    prop: aprieta ? enMano('R', 860, c => drawLlaveAllen(c, 0, 0, .7, 1.2 + giro)) : undefined,
    cara: t < tB + .3 ? 'dudoso' : aprieta ? 'concentrado' : 'orgulloso' });
  signo(ctx, cabeza(yo)[0] + 20, cabeza(yo)[1] - 220, t, T('mueble', 1, 8), tB + .3, '?', 110);
  if (t > tA) { emanata(ctx, 720, 1150, 470, 1 - tramo(t, tA + 1, tA + 1.4)); corazones(ctx, cabeza(yo)[0], cabeza(yo)[1] - 130, t, tA + .1, 4, 46); confeti(ctx, t, tA); }
} });

// ---------- 9 · Envíaselo a ese amigo que aún presume de la estantería que montó él. ----------
// El salón de tu amigo: presume, muy orgulloso, de una estantería aún más torcida, con los libros cayéndose.
SHOTS.push({ nombre: 'amigo', start: frase(9).inicio - antes, end: frase(9).fin + 1.0, tr: 'cut', draw(ctx, lt, t) {
  const t0 = frase(9).inicio, tP = T('presume'), tE = T('estanteria'), tM = T('monto');
  const cam = camara(t, [[t0, { x: 420, y: 960, z: 1.18 }], [tE, { x: 560, y: 980, z: 1.0 }, easeOut], [tM + 1, { x: 560, y: 990, z: .96 }]]);
  applyCam(ctx, cam, .9); salon(ctx, t, { pared: PARED.cielo, sofa: '#e0392f', alfombra: '#f2b52a' });
  applyCam(ctx, cam, 1);
  const tor = .2 + .04 * backOut(tramo(t, tE - .05, tE + .3, x => x));
  drawEstanteria(ctx, 760, 1640, 420, 960, { col: '#e8c04a', torcido: tor, tiembla: .35, t });
  tembleque(ctx, 760 + Math.tan(tor) * 960, 760, 280, tramo(t, tE, tE + .15), t);
  const am = { x: 360, y: 1720, s: 900 };
  persona(ctx, AMIGO, { ...am, pose: t < tP ? POSES.saluda(t) : POSES.presume, cara: t < tP ? 'feliz' : 'orgulloso' });
  if (t > tP) emanata(ctx, cabeza(am)[0], cabeza(am)[1], 260, .7 * (1 - tramo(t, tP + .8, tP + 1.1)));
} });
