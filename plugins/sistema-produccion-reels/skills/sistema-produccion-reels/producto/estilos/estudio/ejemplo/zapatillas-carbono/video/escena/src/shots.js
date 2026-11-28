// Las zapatillas prohibidas: los planos (mira plan.md). Cada uno toma sus segundos de la voz (v.t, /escena/voz.js).
import * as THREE from 'three';
import { clamp, easeIn, easeInOut, easeOut, lerp, pulse, range, smooth } from './anim.js';
import { backOut, kf } from './anim.js';
import { camara, empujon, enfoque, pon, rutaOrbita } from './camaras.js';
import { acento, barra, cifra, columna, cota, etiqueta, proyecta, rotulo, sello } from './etiquetas.js';
import { onda, polvo, brillo, flecha } from './efectos.js';
import { corte, pedestal } from './cortes.js';
import { mat } from './materiales.js';
import { placa, silueta, tubo } from './formas.js';
import { zapatilla, SUELO, ALTO } from './zapatilla.js';
import { estudio, ROJO } from './mundo.js';
import { v } from '/escena/voz.js';   // la voz: la sirve la carpeta (motor/lib/escena.mjs)

export const CAPTIONS = [];   // los subtítulos los pone la carpeta (estilos/despiece/subtitulos.mjs)
export const FADES = [];
const f = (n) => v.frase(n);
const inicio = (n) => f(n).inicio - 0.05;       // un plano empieza un poco antes de su primera palabra

// ============ PLANO 1 (hook): «¿Por qué hay zapatillas prohibidas en las maratones?» ============
// Desde el fotograma 0, la cámara pasa rápido junto a una fila de zapatillas normales en sus peanas y frena en la
// última, la de color; en «prohibidas», el sello. Luego las otras se hunden en el suelo y la cámara acaba donde empieza
// el plano 2 (la misma zapatilla, en el mismo sitio, sin corte).
export const CAM0 = { ang: 0.92, elev: 0.15, dist: 8.9, mira: [0.1, 0.5, 0] };   // donde frena en «prohibidas» (y el último fotograma: el bucle)
export const CAM1_FIN = { ang: 0.98, elev: 0.22, dist: 8.4, mira: [0.05, 0.45, 0] };
const FIN = inicio(2), T1 = v.t('prohibidas');
function pasillo({ makeStage }) {
  const scene = estudio(makeStage, { tam: 4 });
  const la = zapatilla(); scene.add(la.grupo);
  // las otras: tres zapatillas de siempre (gris, negra, blanca), repetidas en fila hacia +x
  const tipos = [zapatilla({ color: 0x8d949e, espuma: 0xd9d6cf }), zapatilla({ color: 0x2d3138, espuma: 0x9ea3ab, cordones: 0x8a9099 }), zapatilla({ color: 0xe6e3dc, espuma: 0xc9c5bc })];
  const fila = [];
  for (let i = 0; i < 5; i++) {
    const g = tipos[i % 3].grupo.clone(), p = pedestal(1.75, 0.3, 0x1b1f26);
    g.position.y = 0.3; g.rotation.y = 0.18 * ((i % 2) * 2 - 1); p.add(g);
    p.position.x = 3.6 * (i + 1); scene.add(p); fila.push(p);
  }
  const c = camara(30);
  return {
    scene, camera: c,
    update(t) {
      // las de la fila se hunden en el suelo cuando ya se ha dicho «prohibidas»
      const hunde = easeIn(range(t, T1 + 0.35, FIN - 0.25));
      fila.forEach((p, i) => { p.position.y = -1.6 * hunde * (1 + 0.08 * i); p.visible = hunde < 0.999; });
      const cc = rutaOrbita(t, [
        [0, { ang: 1.36, elev: 0.1, dist: 7.0, mira: [14.5, 0.55, 0] }],
        // la cámara frena antes de llegar (con solo dos claves, la curva se pasa de largo y la zapatilla se sale)
        [T1 - 0.6, { ang: 1.0, elev: 0.14, dist: 8.6, mira: [1.3, 0.5, 0] }],
        [T1 - 0.15, CAM0],
        [T1 + 0.6, { ang: 0.93, elev: 0.16, dist: 8.85, mira: [0.08, 0.49, 0] }],
        [FIN, CAM1_FIN],
      ]);
      pon(c, cc);
      const llega = smooth(range(t, 0, T1));
      return {
        dof: { ...enfoque(cc, [0, 0.5, 0], 0.001), aperture: 0.003 * (1 - llega) + 0.001 },
        dibuja: (g) => sello(g, { x: 540, y: 430, texto: 'PROHIBIDA', u: range(t, T1 - 0.06, T1 + 2), color: ROJO, giro: -0.09, tam: 104, alfa: 1 - range(t, FIN - 0.55, FIN - 0.25) }),
      };
    },
  };
}

// ============ PLANO 2: «Por fuera parecen normales, pero dentro esconden esto. Una placa de fibra de carbono, metida
// entre dos capas de espuma.» Sigue donde acaba el hook (la misma cámara): la zapatilla gira despacio; en «esto» se abre
// en sus capas; en «placa» las demás se vuelven fantasma y la placa se queda sola con su etiqueta; en «dos», las dos
// espumas vuelven y en «metida» se acercan a la placa por arriba y por abajo.
function capas({ makeStage }) {
  const scene = estudio(makeStage);
  const z = zapatilla(); scene.add(z.grupo);
  const luz = brillo(0xffb08a); scene.add(luz);
  const c = camara(30);
  const T0 = inicio(2), Testo = f(2).t('esto') - T0, Tplaca = f(3).t('placa') - T0, Tdos = f(3).t('dos') - T0, Tmet = f(3).t('metida') - T0;
  const Tfin = inicio(4) - T0;
  return {
    scene, camera: c,
    update(t) {
      // se abre en «esto» (de arriba abajo), y en «metida» las espumas abrazan la placa
      z.abrir(range(t, Testo - 0.12, Testo + 0.85), { escalon: 0.07, orden: 'inverso' });
      const junta = easeInOut(range(t, Tmet - 0.1, Tmet + 0.6));
      if (junta > 0) { z.mover('espuma1', 1 - 0.5 * junta); z.mover('espuma2', 1 - 0.55 * junta); }
      z.grupo.rotation.y = -0.28 * smooth(range(t, 0, Testo)) + 0.1 * smooth(range(t, Testo, Tfin));
      const solo = smooth(range(t, Tplaca - 0.15, Tplaca + 0.3)), vuelven = smooth(range(t, Tdos - 0.1, Tdos + 0.35));
      z.resaltar({ placa: 1, espuma1: vuelven, espuma2: vuelven }, solo);
      const P = z.punto('placa', [0.2, 0.25, 0]);
      luz.pon(P, 2.4, 0.35 * pulse(t, Testo + 0.55, 0.3) + 0.28 * pulse(t, Tplaca + 0.25, 0.35));
      const cc = rutaOrbita(t, [
        [0, CAM1_FIN],
        [Testo - 0.15, { ang: 0.72, elev: 0.28, dist: 7.0, mira: [0, 0.5, 0] }],
        [Testo + 1.0, { ang: 0.55, elev: 0.33, dist: 9.6, mira: [0.05, 1.08, 0] }],
        [Tplaca + 0.6, { ang: 0.42, elev: 0.3, dist: 8.0, mira: [0.15, 0.95, 0] }],
        [Tfin, { ang: 0.36, elev: 0.28, dist: 7.6, mira: [0.15, 0.9, 0] }],
      ]);
      pon(c, cc);
      const pl = z.anclas;
      return {
        dof: enfoque(cc, [0, 0.9, 0], 0.0008), bloom: 0.25,
        dibuja: (g, cam) => {
          const lista = [{ ancla: z.punto(...pl.placa), titulo: 'Placa de carbono', nota: 'de punta a talón', u: range(t, Tplaca, Tplaca + 0.7) }];
          if (t > Tdos - 0.05) {
            lista.push({ ancla: z.punto(...pl.espuma2), titulo: 'Espuma', u: range(t, Tdos, Tdos + 0.6) });
            lista.push({ ancla: z.punto(...pl.espuma1), titulo: 'Espuma', u: range(t, Tdos + 0.12, Tdos + 0.72) });
          }
          columna(g, cam, lista.map((e) => ({ ...e, ancho: 400 })), { x: 640, arriba: 520, abajo: 1180, hueco: 165 });
        },
      };
    },
  };
}


// ---------------------------------------------------------------- ayudas de este vídeo
// solo la suela (sin empeine ni plantilla); otra: la de otra zapatilla de maratón (espuma gris, sin placa)
function suela({ otra = false } = {}) {
  const z = zapatilla(otra ? { espuma: 0xb9bec7 } : {});
  for (const n of ['empeine', 'plantilla'].concat(otra ? ['placa'] : [])) z.porNombre[n].g.visible = false;
  return z;
}
// gira un grupo un ángulo a alrededor del eje z por un punto del suelo [px, py] (la suela que rueda sobre la puntera)
function rueda(gr, a, [px, py]) {
  const c = Math.cos(a), s = Math.sin(a);
  gr.rotation.z = a; gr.position.x = px - (px * c - py * s); gr.position.y = py - (px * s + py * c);
}
// lo más bajo de la suela girada a, para apoyarla en el suelo (el contorno de abajo, de talón a puntera)
const BAJO = Array.from({ length: 24 }, (_, i) => { const x = -1.42 + (2.85 * i) / 23; return [x, SUELO(x)]; });
const apoyo = (a) => -Math.min(...BAJO.map(([x, y]) => x * Math.sin(a) + y * Math.cos(a)));
// una equis roja dibujada (lo que no es)
function equis(g, [x, y], u, r = 90) {
  if (u <= 0) return;
  g.save(); g.strokeStyle = ROJO; g.lineWidth = 14; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14;
  const a = easeOut(range(u, 0, 0.5)), b = easeOut(range(u, 0.35, 0.85));
  g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); g.stroke();
  if (b > 0) { g.beginPath(); g.moveTo(x + r, y - r); g.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); g.stroke(); }
  g.restore();
}

// ============ PLANO 3: «La espuma se aplasta al pisar y devuelve casi el doble de energía que la de otras zapatillas
// de maratón. Y la placa no hace de muelle: es una palanca rígida bajo el pie.»
// Un sitio nuevo (de lado, en el banco): en «pisar» baja la flecha del peso y la suela se aplasta; en «devuelve» la
// suela se estira y sube la flecha de la energía; arriba, dos barras: lo que devuelve la espuma de otras zapatillas de
// maratón y la de esta, casi el doble en «doble». En «Y» las barras se van y la cámara baja de lado; en «placa» todo lo
// demás se vuelve fantasma; en «muelle» aparece un muelle que bota y en «es» se tacha; en «palanca» la zapatilla rueda
// sobre la puntera, de una pieza, con la placa rígida.
const PISO = ['goma', 'espuma1', 'placa', 'espuma2', 'plantilla'];
function aplastar(z, k) {
  for (const n of PISO) z.porNombre[n].g.scale.y = k;
  z.porNombre.empeine.g.position.y = -(1 - k) * 0.4;
}
function banco({ makeStage }) {
  const scene = estudio(makeStage);
  const z = zapatilla(); scene.add(z.grupo);
  const peso = flecha(0xe9ecef, 0.05), energia = flecha(0xf08a5d, 0.05); scene.add(peso, energia);
  const muelle = new THREE.Group(), pts = [];
  for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2 * 6; pts.push([Math.cos(a) * 0.17, 0.02 + (i / 160) * 0.55, Math.sin(a) * 0.17]); }
  muelle.add(tubo(pts, 0.024, mat.acero(), { lados: 10, segmentos: 400 })); muelle.position.set(-0.35, 0.36, 0.0); scene.add(muelle);
  const luz = brillo(0xffb08a); scene.add(luz);
  const c = camara(30);
  const T0 = inicio(4), r = (n, p, k) => f(n).t(p, k) - T0;
  const Tap = r(4, 'aplasta'), Tpis = r(4, 'pisar'), Tdev = r(4, 'devuelve'), Tdob = r(4, 'doble'), Tot = r(4, 'otras');
  const Ty = f(5).inicio - T0, Tpla = r(5, 'placa'), Tmue = r(5, 'muelle'), Tes = r(5, 'es'), Tpal = r(5, 'palanca'), Trig = r(5, 'rigida');
  const Tfin = inicio(6) - T0;
  return {
    scene, camera: c,
    update(t) {
      const aplasta = smooth(range(t, Tpis - 0.1, Tpis + 0.25)) * (1 - easeOut(range(t, Tdev - 0.05, Tdev + 0.2)));
      const rebote = t > Tdev ? 0.05 * Math.exp(-(t - Tdev) * 6) * Math.sin((t - Tdev) * 26) : 0;
      // «otras zapatillas de maratón»: pisa dos veces más, para que la frase no se quede quieta
      const ciclo = range(t, Tot - 0.1, Ty - 0.25), pisa = ciclo > 0 && ciclo < 1 ? Math.max(0, Math.sin(ciclo * Math.PI * 4)) ** 2 : 0;
      aplastar(z, 1 - 0.24 * aplasta - 0.15 * pisa + rebote);
      const va = smooth(range(t, Ty - 0.15, Ty + 0.45));
      peso.pon([-0.2, 2.1, 0], [-0.2, 1.15, 0], range(t, Tap - 0.1, Tpis + 0.1), 1 - range(t, Tdev - 0.1, Tdev + 0.1));
      energia.pon([0.2, 1.05, 0], [0.2, 1.95, 0], range(t, Tdev, Tdev + 0.6), 1 - va);
      // «placa»: sale de la suela y lo demás se vuelve fantasma; «muelle»: debajo bota un muelle; «palanca»: la placa
      // vuelve a su sitio y la zapatilla rueda sobre la puntera
      const sale = easeInOut(range(t, Tpla - 0.1, Tpla + 0.5)) * (1 - easeInOut(range(t, Tpal - 0.35, Tpal + 0.1)));
      z.mover('placa', sale, (u) => u);
      z.resaltar(['placa'], 0.85 * smooth(range(t, Tpla - 0.1, Tpla + 0.3)) * (1 - 0.8 * smooth(range(t, Tpal + 0.4, Tpal + 0.9))));
      const m = easeOut(range(t, Tmue - 0.15, Tmue + 0.2)) * (1 - easeIn(range(t, Tpal - 0.45, Tpal - 0.15)));
      muelle.visible = m > 0.01; muelle.scale.set(m * 1.3, m * 1.3 * (1 + 0.25 * Math.sin((t - Tmue) * 12) * Math.exp(-(t - Tmue) * 1.4)), m * 1.3);
      const a = -0.17 * easeInOut(range(t, Tpal - 0.05, Tpal + 0.5));
      rueda(z.grupo, a, [0.62, 0]);
      luz.pon(z.punto('placa', [-0.2, ALTO.esp1(-0.2), 0]), 1.3, 0.22 * pulse(t, Tpal + 0.35, 0.35));
      const cc = rutaOrbita(t, [
        [0, { ang: 0.55, elev: 0.2, dist: 11.5, mira: [0, 0.95, 0] }],
        [Tdob + 0.3, { ang: 0.48, elev: 0.18, dist: 11.0, mira: [0, 0.95, 0] }],
        [Ty + 0.9, { ang: 0.32, elev: 0.3, dist: 9.6, mira: [0.05, 0.75, 0] }],
        [Tpal, { ang: 0.26, elev: 0.26, dist: 9.4, mira: [0.05, 0.7, 0] }],
        [Tfin, { ang: 0.12, elev: 0.1, dist: 10.0, mira: [0.1, 0.72, 0] }],
      ]);
      pon(c, cc);
      return {
        dof: enfoque(cc, [0, 0.4, 0], 0.0006),
        dibuja: (g, cam) => {
          const ra = 1 - va;
          if (ra > 0) {
            g.save(); g.globalAlpha = ra;
            barra(g, { x: 150, y: 400, ancho: 780, valor: 0.5, u: range(t, Tdev, Tdev + 0.6), texto: 'Otras de maratón', color: '#8e959f' });
            barra(g, { x: 150, y: 530, ancho: 780, valor: 0.5 + 0.43 * smooth(range(t, Tdob - 0.1, Tdob + 0.5)), u: range(t, Tdev, Tdev + 0.6), texto: 'Esta', nota: 'energía que devuelve' });
            g.restore();
            sello(g, { x: 790, y: 640, texto: 'CASI ×2', u: range(t, Tdob, Tdob + 1.5), color: acento(), giro: -0.06, tam: 64, alfa: ra });
          }
          const M = proyecta(cam, [-0.35, 0.75, 0]);
          if (M) equis(g, M, range(t, Tes - 0.1, Tes + 0.35) * (1 - range(t, Tpal - 0.3, Tpal)), 100);
          etiqueta(g, cam, { ancla: z.punto('placa', [0.4, ALTO.esp1(0.4) + 0.018, 0.2]), x: 520, y: 500, titulo: 'Placa de carbono', u: range(t, Tpla, Tpla + 0.6) * (1 - range(t, Tpal - 0.4, Tpal - 0.15)), ancho: 420 });
          etiqueta(g, cam, { ancla: z.punto('placa', [-0.6, ALTO.esp1(-0.6) + 0.018, 0.2]), x: 470, y: 620, titulo: 'Palanca rígida', nota: 'no rebota: empuja', u: range(t, Trig - 0.1, Trig + 0.6), ancho: 420 });
        },
      };
    },
  };
}

// ============ PLANO 4: «En un laboratorio, dieciocho corredores gastaron con ellas de media un 4% menos de energía.»
// Un sitio nuevo: dieciocho zapatillas, en dos filas de nueve, que salen una a una mientras se dice «dieciocho
// corredores». En «media» se oscurecen y en «4%» entra la cifra.
function laboratorio({ makeStage }) {
  const scene = estudio(makeStage, { tam: 7, foco: 1.1 });
  scene.userData.key.shadow.normalBias = 0.08; scene.userData.key.shadow.radius = 3;
  const base = zapatilla(), todas = [];
  for (let i = 0; i < 18; i++) {
    const g = i ? base.grupo.clone() : base.grupo; g.userData.p = [i % 2 ? 1.55 : -1.55, 0, -5.4 + Math.floor(i / 2) * 1.35];
    scene.add(g); todas.push(g);
  }
  const c = camara(30);
  const T0 = inicio(6), r = (p) => f(6).t(p) - T0;
  const Tcor = f(6).finDe('corredores') - T0, Tmed = r('media'), Tcua = r('4%'), Tfin = inicio(7) - T0;
  return {
    scene, camera: c,
    update(t) {
      todas.forEach((g, i) => {
        // la primera ya está en el corte (un plano vacío al cortar no se lee); las demás salen hasta «corredores»
        const k = backOut(range(t, -0.3 + (i / 17) * (Tcor - 0.05), 0.05 + (i / 17) * (Tcor - 0.05)), 1.8);
        g.position.set(...g.userData.p); g.scale.setScalar(Math.max(0.0001, k)); g.visible = k > 0.001;
      });
      const cc = rutaOrbita(t, [[0, { ang: 0.0, elev: 1.2, dist: 28, mira: [0, 0, -2.0] }], [Tfin, { ang: 0.06, elev: 1.25, dist: 26, mira: [0, 0, -2.0] }]]);
      pon(c, cc);
      const osc = smooth(range(t, Tmed - 0.2, Tmed + 0.4));
      return {
        exposure: 1 - 0.55 * osc, vineta: 0.32 + 0.3 * osc,
        dof: { ...enfoque(cc, [0, 0, 0.2], 0.0006), aperture: 0.0006 + 0.004 * osc },
        dibuja: (g) => {
          if (osc > 0) { const r = g.createRadialGradient(540, 860, 40, 540, 860, 620); r.addColorStop(0, `rgba(5,7,12,${0.75 * osc})`); r.addColorStop(1, 'rgba(5,7,12,0)'); g.fillStyle = r; g.fillRect(0, 0, 1080, 1920); }
          rotulo(g, { x: 540, y: 330, texto: 'Laboratorio', sub: '18 corredores', u: range(t, 0.2, 1.0), alinear: 'center' });
          cifra(g, { x: 540, y: 900, valor: 4, desde: 0, u: range(t, Tcua - 0.25, Tcua + 0.9), formato: (v) => '−' + Math.round(v) + '%', tam: 230 });
          rotulo(g, { x: 540, y: 990, texto: 'de energía', sub: 'de media', u: range(t, Tcua + 0.1, Tcua + 0.8), alinear: 'center' });
        },
      };
    },
  };
}

// ============ PLANO 5: «Con un prototipo así, Kipchoge bajó por primera vez de las dos horas en una maratón.»
// Un sitio nuevo (la carretera): la zapatilla corre en su sitio, talón, puntera y vuelo, mientras las rayas de la
// carretera pasan; arriba, el reloj corre hasta 1:59:40 en «horas».
function carretera({ makeStage }) {
  const scene = estudio(makeStage, { tam: 3.4 });
  const z = zapatilla(); scene.add(z.grupo);
  const rayas = [];
  const rm = new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.6, emissive: 0x30343a });
  for (const zz of [1.15, -1.15]) for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.006, 0.07), rm); m.position.set(0, 0.003, zz); m.userData.x0 = -15 + i * 3; m.receiveShadow = true; scene.add(m); rayas.push(m); }
  const o = onda(0xbfe0ff, 1.8); scene.add(o);
  const c = camara(30);
  const T0 = inicio(7), r = (p, k) => f(7).t(p, k) - T0;
  const Tpro = r('prototipo'), Tbaj = r('bajo'), Thor = r('horas'), Tfin = inicio(8) - T0;
  const P = 0.78;
  return {
    scene, camera: c,
    update(t) {
      // antes del corte se para (con la zapatilla en el suelo), para que el corte no la pille a medias
      const A = Tfin - 0.7, L = 0.55, x = range(t, A, A + L), tw = t < A ? t : A + L * (x - (x ** 3 - x ** 4 / 2));
      for (const m of rayas) m.position.x = ((m.userData.x0 - tw * 7.5) % 30 + 30) % 30 - 15;
      // la zancada: en el suelo rueda de talón (a > 0) a puntera (a < 0); en el aire, sube y vuelve
      const ph = ((tw / P) % 1 + 1) % 1, pisa = ph < 0.42;
      const a = pisa ? lerp(0.1, -0.3, smooth(ph / 0.42)) : lerp(-0.3, 0.1, smooth((ph - 0.42) / 0.58));
      const alto = pisa ? 0 : 0.55 * Math.sin(Math.PI * (ph - 0.42) / 0.58);
      z.grupo.rotation.z = a; z.grupo.position.y = apoyo(a) + alto;
      o.pon([-1.3, 0, 0], Math.max(range(ph, 0, 0.5), x));
      const cc = rutaOrbita(t, [[0, { ang: 0.32, elev: 0.1, dist: 11.2, mira: [0, 0.75, 0] }], [Tfin, { ang: 0.14, elev: 0.08, dist: 10.4, mira: [0, 0.7, 0] }]]);
      pon(c, cc);
      return {
        dof: enfoque(cc, [0, 0.4, 0], 0.001),
        dibuja: (g) => {
          rotulo(g, { x: 540, y: 330, texto: 'Viena · 12 oct 2019', sub: 'prototipo · marca no homologable', u: range(t, Tpro - 0.2, Tpro + 0.6), alinear: 'center' });
          const reloj = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60; return `${h}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; };
          cifra(g, { x: 540, y: 500, valor: 7180, desde: 7020, u: range(t, Tbaj - 0.1, Thor + 0.5), formato: reloj, tam: 160 });
        },
      };
    },
  };
}

// ============ PLANO 6: «Por eso hoy la suela no puede pasar de 40 milímetros, ni llevar más de una placa. No las
// prohíben por el carbono: lo que tiene límite es cuánto te levantan del suelo.»
// Un sitio nuevo (la sección): la zapatilla cortada a lo largo. En «40» la cota del talón; en «placa», una segunda
// placa intenta entrar y rebota («MÁX. 1»); en «carbono» brilla la placa; en «límite», la raya roja a 40 mm; en
// «levantan» la suela crece y la pasa.
function seccion({ makeStage }) {
  const scene = estudio(makeStage);
  const z = zapatilla(); scene.add(z.grupo);
  const cor = corte(z.grupo, { quita: [0, 0, 1], colores: { empeine: null } }); cor.pon(0);
  const otraPlaca = placa(silueta([[-1.1, 0], [-0.9, 0.3], [0.4, 0.38], [1.2, 0.2], [1.25, -0.2], [0.4, -0.38], [-0.9, -0.3]]), 0.02, mat.carbono([6, 2]), { bisel: 0.004 });
  otraPlaca.castShadow = true; scene.add(otraPlaca);
  const luz = brillo(0xffb08a); scene.add(luz);
  const c = camara(30);
  const T0 = inicio(8), r = (n, p, k) => f(n).t(p, k) - T0;
  const T40 = r(8, '40'), Tpla = r(8, 'placa'), Tcar = r(9, 'carbono'), Tlim = r(9, 'limite'), Tlev = r(9, 'levantan'), Tsue = r(9, 'suelo');
  const Tfin = inicio(10) - T0, XT = -1.25, H = ALTO.esp2(XT);
  return {
    scene, camera: c,
    update(t) {
      // la suela crece en «levantan» (todo lo de abajo del empeine, desde el suelo)
      const crece = 1 + 0.38 * easeInOut(range(t, Tlev - 0.05, Tlev + 0.55));
      z.grupo.scale.y = crece;
      // la segunda placa: baja hacia la suela y rebota fuera
      const u = range(t, Tpla - 0.45, Tpla + 0.9);
      const baja = easeIn(range(u, 0, 0.35)), fuera = easeOut(range(u, 0.35, 1));
      otraPlaca.visible = u > 0 && u < 1;
      otraPlaca.position.set(lerp(-0.4, -0.1, baja) - 2.4 * fuera, lerp(2.2, H + 0.5, baja) + 1.2 * fuera * (1 - fuera) * 2, 0.2);
      otraPlaca.rotation.set(0.1, 0, lerp(-0.25, 0, baja) + 1.2 * fuera);
      luz.pon(z.punto('placa', [-0.2, ALTO.esp1(-0.2), 0]), 3.2, 0.5 * pulse(t, Tcar + 0.2, 0.35));
      const cc = rutaOrbita(t, [
        [0, { ang: 0.02, elev: 0.08, dist: 12.0, mira: [0.1, 0.75, 0] }],
        [T40 - 0.1, { ang: 0.03, elev: 0.07, dist: 9.6, mira: [-0.3, 0.7, 0] }],
        [T40 + 0.7, { ang: 0.0, elev: 0.04, dist: 5.4, mira: [-1.2, 0.45, 0] }],
        [Tpla + 0.1, { ang: 0.0, elev: 0.08, dist: 7.4, mira: [-0.7, 0.75, 0] }],
        [Tlim + 0.2, { ang: 0.02, elev: 0.06, dist: 7.2, mira: [-0.8, 0.65, 0] }],
        [Tfin, { ang: 0.04, elev: 0.08, dist: 8.0, mira: [-0.6, 0.75, 0] }],
      ]);
      pon(c, cc);
      return {
        dof: enfoque(cc, [-0.6, 0.3, 0], 0.0006),
        dibuja: (g, cam) => {
          const sale = 1 - range(t, Tcar - 0.4, Tcar - 0.1);
          cota(g, cam, { a: [XT, 0, 0], b: [XT, H * crece, 0], texto: '40 mm', u: range(t, T40 - 0.05, T40 + 0.8) * sale, separa: 70, lado: 1 });
          sello(g, { x: 700, y: 520, texto: 'MÁX. 1', u: range(t, Tpla + 0.1, Tpla + 2), color: ROJO, giro: 0.06, tam: 80, alfa: sale });
          // la raya del límite: a 40 mm del suelo, en el talón (se pone roja de verdad cuando la suela la pasa)
          const k = easeOut(range(t, Tlim - 0.1, Tlim + 0.5));
          if (k > 0) {
            const A = proyecta(cam, [-1.75, H, 0]), B = proyecta(cam, [lerp(-1.75, 0.9, k), H, 0]);
            if (A && B) {
              g.save(); g.strokeStyle = ROJO; g.lineWidth = 5; g.setLineDash([22, 14]); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10;
              g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); g.setLineDash([]);
              g.font = '500 30px Mono'; g.fillStyle = ROJO; g.textAlign = 'right'; g.fillText('LÍMITE · 40 MM', B[0] - 8, B[1] - 18);
              g.restore();
            }
          }
          sello(g, { x: 540, y: 430, texto: 'PROHIBIDA', u: range(t, Tsue - 0.1, Tsue + 2), color: ROJO, giro: -0.08, tam: 100 });
        },
      };
    },
  };
}

// ============ PLANO 7: «Envíaselo a ese amigo que se ha comprado unas de carbono para correr los domingos.»
// Un sitio nuevo: la zapatilla entera, quieta en el suelo, gira despacio; acaba donde frena la cámara del hook (el bucle).
function cierre({ makeStage }) {
  const scene = estudio(makeStage);
  const z = zapatilla(); scene.add(z.grupo);
  const c = camara(30);
  const T0 = inicio(10), Tfin = DURACION - T0;
  return {
    scene, camera: c,
    update(t) {
      z.grupo.rotation.y = -0.5 + 0.5 * smooth(range(t, 0, Tfin));
      const cc = rutaOrbita(t, [[0, { ang: 0.3, elev: 0.28, dist: 10.5, mira: [0, 0.55, 0] }], [Tfin, CAM0]]);
      pon(c, cc);
      return { dof: enfoque(cc, [0, 0.4, 0], 0.001) };
    },
  };
}

const DURACION = v.duracion + 0.6;
export const SHOTS = [
  { start: 0.0, end: inicio(2), build: pasillo },
  { start: inicio(2), end: inicio(4), build: capas },
  { start: inicio(4), end: inicio(6), build: banco },
  { start: inicio(6), end: inicio(7), build: laboratorio },
  { start: inicio(7), end: inicio(8), build: carretera },
  { start: inicio(8), end: inicio(10), build: seccion },
  { start: inicio(10), end: DURACION, build: cierre },
];
export const DURATION = DURACION;
