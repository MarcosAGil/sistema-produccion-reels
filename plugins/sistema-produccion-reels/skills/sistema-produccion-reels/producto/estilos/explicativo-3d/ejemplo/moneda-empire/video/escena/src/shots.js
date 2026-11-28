// La moneda del Empire State: los planos (SHOTS) de la escena three.js. Las piezas son las del motor del estilo
// (estilos/explicativo-3d/GUIA.md). Los segundos salen de voz/tiempos.json; cada plano dice de qué palabra a qué palabra.
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { cam, place, pasa, lerp, clamp, range, smooth, easeInOut, easeOut, easeIn, V, shake } from './anim.js';
import { andar, depie, mirarArriba, mezclaPoses, golpeCabeza, mano, CUERPO, sorpresa, DEPIE, ZANCADA } from './poses.js';
import { calle, rascacielos, edificio, ciudad, farola, arbol, banco } from './escenarios.js';
import { moneda, boli, hoja, coche } from './objetos.js';
import { lineasAire, rotulo, flechaFuerza, astillas, polvo, ondaSuelo, destello, estela } from './efectos.js';
import { camaraLenta, impacto, mezclaCam, rutaCam } from './camara.js';
import { arrow, glowSprite } from './props.js';
import { CIELOS } from './cielos.js';
import { v as voz } from '/escena/voz.js'; // la voz del proyecto (voz/tiempos.json): si cambia, los planos la siguen

// el silencio entre la frase n-1 y la n: ahí van los cortes
const entre = (n) => (voz.frase(n - 1).fin + voz.frase(n).inicio) / 2;

export const DURATION = voz.duracion;
export const CAPTIONS = []; // los pone la carpeta
// el fundido a negro en «Pero hay aire»: [empieza a oscurecer, negro, sigue negro, vuelve]
export const FADES = [[voz.frase(4).inicio - 0.22, voz.frase(4).inicio, voz.frase(4).inicio + 0.06, voz.frase(4).inicio + 0.32]];

// ---------- el mundo: la calle, el rascacielos de 380 m con la fachada recta y la ciudad ----------
export const ALTO = 380;            // el piso 102 del Empire State (esbnyc.com)
export const Z_FACHADA = -10.3;     // la fachada del rascacielos, justo detrás de la acera
export const Z_PASO = -8.45;        // por donde anda la persona (la acera de enfrente va de z -10 a -5)
const ACERA = 0.15;          // la altura de la acera
export const X_GOLPE = 0;           // donde cae la moneda
export const Z_CAE = -8.38;         // la moneda cae por aquí: sobre la frente de la persona
const CABEZA = ACERA + 1.83; // lo más alto de su cabeza
export const Z_BORDE = Z_FACHADA + 0.4; // el filo de la cornisa de arriba (sobresale 40 cm; su techo está a ALTO)

export function mundo(makeStage, { sombra = 4, sol = [-40, 70, 60] } = {}) {
  const C = calle({ ancho: 10, acera: 5, largo: 600 });
  const scene = makeStage({ shadowSize: sombra, suelo: C, cielo: 'despejado', sunDir: sol, sun: 2.5 });
  scene.fog = new THREE.Fog(CIELOS.despejado.horizon, 300, 2400);
  const torre = rascacielos({ frente: true });
  torre.position.z = Z_FACHADA - torre.frente; scene.add(torre);
  // una fila de edificios a cada lado de la torre y otra enfrente, y la ciudad más allá
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const e = edificio({ ancho: 22, fondo: 30, alto: 30 + ((i * 37 + (s > 0 ? 11 : 0)) % 90), piedra: ['#d8c7a9', '#c9b5a0', '#e0d6c4', '#bfb1a0'][(i + (s > 0 ? 1 : 0)) % 4], seed: 61 + (i % 3) });
    e.position.set(s * (42 + i * 23), 0, Z_FACHADA - 15); scene.add(e);
  }
  for (let i = 0; i < 16; i++) {
    const e = edificio({ ancho: 22, fondo: 26, alto: 25 + ((i * 53) % 110), piedra: ['#cfc6b4', '#d9cbb3', '#b9afa2'][i % 3], seed: 64 + (i % 2) });
    e.position.set(-180 + i * 24, 0, 22); scene.add(e);
  }
  scene.add(ciudad({ n: 260, r0: 120, r1: 1600, centro: [0, -40], alto: [30, 220], seed: 9 }));
  for (const x of [-14, 14]) { const f = farola(); f.position.set(x, ACERA, -5.7); f.rotation.y = Math.PI / 2; scene.add(f); }
  // coches y taxis por la calle, cada uno a su velocidad (se mueven con el tiempo del vídeo: ponCoches)
  const coches = [];
  for (let i = 0; i < 9; i++) {
    const k = coche({ taxi: i % 3 !== 1, color: [0x2f6fd6, 0xd9483b, 0x2a2d33][i % 3] });
    const carril = i % 2 ? -2.3 : 2.3;
    k.rotation.y = carril > 0 ? 0 : Math.PI; k.position.z = carril;
    k.userData = { x0: -150 + ((i * 71) % 300), v: (carril > 0 ? 1 : -1) * (7 + (i % 4) * 1.5) };
    scene.add(k); coches.push(k);
  }
  scene.userData.coches = coches;
  const persona = makeHuman('calle', { ropa: 0xe0463a, pantalon: 0x34557f });
  persona.root.position.set(0, ACERA, Z_PASO); persona.root.rotation.y = Math.PI / 2; scene.add(persona.root);
  return { scene, torre, persona };
}
// los coches en el segundo t del vídeo (lento: la cámara lenta del plano, de 0 a 1)
export function ponCoches(scene, t) {
  for (const k of scene.userData.coches) {
    const x = ((k.userData.x0 + k.userData.v * t + 150) % 300 + 300) % 300 - 150;
    k.position.x = x; for (const w of k.ruedas) w.rotation.z = -(k.userData.v * t) / 0.33 * Math.sign(k.userData.v);
  }
}
// la cámara para escenas tan grandes: ve de cerca (2 cm) y lejos (2 km)
export function camGrande(fov) { const c = cam(fov); c.near = 0.01; c.far = 2500; return c; }
// la persona anda por la acera hacia +x; fase en pasos
export function poneAndando(p, x, fase, extra = null) {
  p.root.position.x = x;
  p.setPose(extra ? mezclaPoses(andar(fase), [extra, 1]) : andar(fase));
}
// el cielo, de azul a casi negro (sin aire) con k de 0 a 1
function cieloSinAire(scene, k) {
  const u = scene.userData.sky.material.uniforms, C = CIELOS.despejado;
  const negro = { top: 0x020308, mid: 0x050914, horizon: 0x0c1324, floorC: 0x10141c };
  for (const n of ['top', 'mid', 'horizon', 'floorC']) u[n].value.set(C[n]).lerp(new THREE.Color(negro[n]), k);
  scene.fog.color.set(C.horizon).lerp(new THREE.Color(negro.horizon), k);
  // sin aire tampoco hay neblina: la calle se ve nítida 380 m más abajo (y no un pozo negro)
  scene.fog.near = lerp(300, 3000, k); scene.fog.far = lerp(2400, 6000, k);
  scene.userData.hemi.intensity = lerp(0.75, 0.25, k);
}

// ============ 01 · el despegue (hook): de la acera a lo alto en 1,5 s; la moneda cae de la cornisa y la cámara con ella ============
// La cámara sale disparada de la acera a lo alto de la fachada; arriba, la moneda rueda por la cornisa y cae, y la
// cámara cae con ella hasta encima de su cabeza (donde empieza el plano 02).
export const T1 = voz.frase(2).inicio; // «Mucha gente cree...»
export const xPersona1 = (t) => X_GOLPE - 0.06 - 1.35 * Math.max(0, T1 - t) - 0.12 * Math.max(0, t - T1);
const DEJA = voz.frase(1).t('Empire'); // la moneda deja la cornisa en «Empire»
const yMoneda = (t, Y0) => (t < DEJA ? Y0 : pasa(t, [[DEJA, Y0], [2.2, Y0 - 0.5], [2.6, 335], [3.4, 150], [3.95, 20], [T1, 3.55]]));

function despegue({ makeStage }) {
  const { scene, persona } = mundo(makeStage);
  const m = moneda(); scene.add(m);
  const brillo = glowSprite(0xffd2a0, 0.02); scene.add(brillo);
  const aire = lineasAire({ radio: 0.03, largo: 0.18, n: 26, seed: 3 }); scene.add(aire);
  const c = camGrande(34);
  const Y0 = ALTO + 0.0095; // de canto en la cornisa
  return {
    scene, camera: c,
    update(t) {
      ponCoches(scene, t);
      // la moneda: quieta en el borde de la cornisa, rueda hasta el filo (1,6-2,0) y cae
      const rueda = smooth(range(t, 1.6, DEJA));
      const y = yMoneda(t, Y0), vel = Math.abs(yMoneda(t + 0.01, Y0) - y) / 0.01;
      m.position.set(X_GOLPE, y, t < DEJA ? lerp(Z_FACHADA + 0.12, Z_BORDE, rueda) : lerp(Z_BORDE, Z_CAE, smooth(range(Y0 - y, 0, 40))));
      if (t < DEJA) m.rotation.set(Math.PI / 2 - 0.15, 0, -rueda * 6); else m.rotation.set(0.6 + t * 7.5, t * 2.1, 0.35 + t * 3.3);
      aire.position.copy(m.position); aire.pasa((Y0 - y) * 0.25, Math.min(40, vel * 0.25), clamp(range(t, 2.3, 2.6) - range(t, 3.6, T1)));
      poneAndando(persona, xPersona1(t), t * 0.75);
      persona.setCara({ sonrisa: 0.4 });
      const P = m.position;
      // la cámara: de la acera (a la altura de los ojos, mirando arriba) a la cima en 1,5 s, cada vez más deprisa
      // empieza detrás de él, a ras de acera, y sube pegada a la fachada: las ventanas pasan cada vez más deprisa
      const h = pasa(t, [[0, 1.1], [0.3, 2.2], [0.75, 40], [1.15, 250], [1.5, ALTO + 1.2]]);
      const x = lerp(xPersona1(0) - 1.6, X_GOLPE + 1.2, smooth(range(t, 0.1, 0.9)));
      const sube = { pos: [x, h, Z_FACHADA + lerp(5, 6, smooth(range(t, 0.15, 1.1)))], mira: [x + lerp(3, 0.6, smooth(range(t, 0, 0.5))), h + pasa(t, [[0, 0.6], [0.45, 9], [0.95, 9], [1.5, 0.3]]), Z_FACHADA + lerp(0, 0.12, range(t, 1.0, 1.5))] };
      c.fov = lerp(58, 34, smooth(range(t, 0.2, 1.4)));
      // arriba: la moneda en la cornisa, de cerca
      const borde = { pos: [X_GOLPE + 0.07, Y0 + 0.06, Z_FACHADA + 0.12 + 0.14], mira: [X_GOLPE, Y0 - 0.005, Z_FACHADA + 0.12] };
      // cae con ella, pegada, y acaba encima, mirando abajo a su cabeza (donde empieza el plano 02)
      const cae = { pos: [P.x + 0.03, P.y + 0.08, P.z + 0.075], mira: [P.x - 0.005, P.y - 0.075, P.z - 0.045] };
      let v = mezclaCam(sube, borde, range(t, 1.25, 1.6));
      if (t >= 1.6) v = { pos: [borde.pos[0], borde.pos[1], lerp(borde.pos[2], P.z + 0.14, rueda)], mira: [P.x, P.y - 0.01, P.z] };
      v = mezclaCam(v, cae, range(t, DEJA, 2.2));
      v = mezclaCam(v, camGiro(P, 0.48), range(t, 3.55, T1));
      const s = shake(t, (0.6 + 1.5 * (1 - range(t, 0.2, 1.5)) * range(t, 0, 0.2)) * (1 - range(t, 3.6, T1)), 1);
      place(c, [v.pos[0] + s[0], v.pos[1] + s[1], v.pos[2] + s[2]], v.mira);
      const foco = c.position.distanceTo(P);
      brillo.position.copy(P); brillo.scale.setScalar(Math.max(0.02, 0.014 * foco)); brillo.material.opacity = (0.25 + 0.55 * range(foco, 1, 6)) * (1 - range(t, 3.7, 4.1));
      const cerca = range(t, 1.3, 1.6);
      return { dof: { focus: cerca > 0 ? foco : 9, aperture: lerp(0.0015, 0.04, cerca) * (1 - 0.8 * range(t, 3.6, T1)), maxblur: 0.016 }, bloom: 0.45, sombraEn: [persona.root.position.x, 0, Z_PASO] };
    },
  };
}

// la cámara del giro: 25 cm por encima de la moneda, mirando abajo a unos 80°; la moneda arriba del encuadre y su cabeza abajo
export const camGiro = (P, ang) => ({ pos: [P.x + 0.08 * Math.sin(ang), P.y + 0.25, P.z + 0.08 * Math.cos(ang)], mira: [P.x - 0.1 * Math.sin(ang), P.y - 0.73, P.z - 0.1 * Math.cos(ang)] });

// ============ 02 · bala parada: la moneda casi quieta sobre su cabeza; «380 metros»: la cámara sube a la cima ============
// Cámara lenta: la moneda baja 0,4 m en 2,2 s mientras la cámara gira; en «380» (6,68) sube 380 m.
const T2 = voz.frase(3).inicio; // «Sin aire...»
const yMoneda2 = (t) => 3.55 - 0.25 * smooth(range(t, T1, T1 + 2.4)) - 0.04 * range(t, T1 + 2.4, T2);
function parada({ makeStage }) {
  const { scene, persona } = mundo(makeStage);
  const m = moneda(); scene.add(m);
  const aire = lineasAire({ radio: 0.03, largo: 0.18, n: 26, seed: 3 }); scene.add(aire);
  // la regla amarilla que mide la caída: crece de la acera a lo alto con la cámara
  const regla = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), new THREE.MeshBasicMaterial({ color: 0xffd23a, toneMapped: false, transparent: true }));
  scene.add(regla);
  const marcas = [];
  for (let h = 50; h < ALTO; h += 50) { const mk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.18), regla.material); mk.position.set(X_GOLPE, h, Z_FACHADA + 0.25); scene.add(mk); marcas.push(mk); }
  const r380 = rotulo({ color: '#ffd23a' }); scene.add(r380);
  const c = camGrande(34);
  return {
    scene, camera: c,
    update(t) {
      const tt = t + T1;
      ponCoches(scene, T1 + (tt - T1) * 0.08);
      const y = yMoneda2(tt);
      m.position.set(X_GOLPE, y, Z_CAE);
      // el giro sigue el del plano 01, casi parado
      m.rotation.set(0.6 + T1 * 7.5 + (tt - T1) * 0.35, T1 * 2.1 + (tt - T1) * 0.1, 0.35 + T1 * 3.3 + (tt - T1) * 0.15);
      aire.position.copy(m.position); aire.set(tt, 0.4, 0);
      // él sigue andando, a cámara lenta, sin enterarse
      poneAndando(persona, xPersona1(T1) - 0.03 * (tt - T1), T1 * 0.75 + (tt - T1) * 0.07);
      persona.setCara({ sonrisa: 0.4 });
      // la cámara gira alrededor de la moneda y su cabeza (4,32-6,5) y sube por la fachada (6,55-8,15)
      const P = m.position;
      const g = camGiro(P, lerp(0.48, -1.7, easeInOut(range(tt, T1, 6.5))));
      const giraPos = g.pos, giraMira = g.mira;
      const k = range(tt, 6.55, 8.15);
      const sube = easeInOut(k);
      const hCam = lerp(giraPos[1], ALTO + 5, sube);
      const arriba = { pos: [X_GOLPE + 3.5, ALTO + 6, Z_FACHADA + 9], mira: [X_GOLPE, ALTO - 30, Z_FACHADA + 1] };
      let pos, mira;
      if (k <= 0) { pos = giraPos; mira = giraMira; }
      else {
        // de la acera a la cima, a 9 m de la fachada, mirando la regla que crece
        const subiendo = { pos: [lerp(giraPos[0], X_GOLPE + 7, smooth(range(k, 0, 0.3))), hCam, lerp(giraPos[2], Z_FACHADA + 16, smooth(range(k, 0, 0.3)))], mira: [X_GOLPE, hCam - lerp(0, 5, smooth(range(k, 0, 0.3))), Z_FACHADA] };
        // al arrancar, la mirada pasa poco a poco de la moneda a la regla (si salta, mira su pelo de cerca)
        const v = mezclaCam(mezclaCam({ pos: subiendo.pos, mira: giraMira }, subiendo, smooth(range(k, 0, 0.2))), arriba, range(tt, 7.7, 8.6));
        pos = v.pos; mira = v.mira;
      }
      place(c, pos, mira);
      // la regla crece con la cámara y se queda entera arriba
      const hR = k <= 0 ? 0 : Math.min(ALTO, hCam + 6);
      regla.visible = hR > 0.5; regla.scale.y = Math.max(0.001, hR); regla.position.set(X_GOLPE, hR / 2, Z_FACHADA + 0.25);
      for (const mk of marcas) mk.visible = mk.position.y < hR;
      const vete = 1 - smooth(range(tt, 8.8, 9.08));
      regla.material.opacity = vete; regla.visible = regla.visible && vete > 0.01;
      r380.set('380 m', smooth(range(tt, 6.6, 6.85)) * vete);
      r380.pantalla(c, 0, 0.3, 0.075, 40);
      const lento = 1 - range(tt, 6.4, 6.6);
      return { dof: { focus: c.position.distanceTo(P), aperture: 0.006 * lento, maxblur: 0.012 }, bloom: 0.45, sombraEn: [persona.root.position.x, 0, Z_PASO] };
    },
  };
}

// ============ 03 · sin aire: el cielo se apaga, otra moneda cae del borde y la cámara cae con ella ============
// Sin aire, una moneda que cae 380 m llega a v = √(2·9,81·380) ≈ 86 m/s ≈ 311 km/h (idea.md). La caída va 6 veces
// más deprisa que de verdad y, al final, a cámara lenta hasta pararse a un palmo de su cabeza.
const T3 = voz.frase(4).inicio, SUELTA = voz.frase(3).t('llegaria') - T2; // «Pero hay aire»; la moneda cae en «llegaría»
const G = 9.81, Y0 = ALTO + 0.001;
// los últimos metros, aún más despacio: que se vea llegar su cabeza
const tFisica3 = (tl) => 6 * camaraLenta(Math.max(0, tl - SUELTA), [[1.48, 2.65, 0.045], [2.65, 9, 0.008]], 0.15);
// y en los últimos 60 cm frena poco a poco (no en seco) hasta quedarse a un palmo de su cabeza
const yCaida3 = (ts) => { const d = Y0 - 0.5 * G * ts * ts - CABEZA - 0.12, D = 0.6; return CABEZA + 0.12 + (d >= D ? d : d <= -D ? 0 : (d + D) * (d + D) / (4 * D)); };
function sinAire({ makeStage }) {
  const { scene, persona } = mundo(makeStage);
  const m = moneda(); scene.add(m);
  const vel = rotulo({ color: '#ffffff', fondo: 'rgba(200,30,40,0.85)' }); scene.add(vel);
  const c = camGrande(34);
  const tsFin = Math.sqrt(2 * (Y0 - CABEZA - 0.12) / G);
  return {
    scene, camera: c,
    update(tl) {
      const t = tl + T2;
      ponCoches(scene, T1 + (T2 - T1) * 0.08 + tFisica3(tl) / 6); // siguen donde los deja el plano 02
      cieloSinAire(scene, smooth(range(t, 9.25, 9.9)));
      const ts = tFisica3(tl);
      const y = yCaida3(ts), v = Math.min(ts, tsFin) * G; // m/s
      const rodando = smooth(range(tl, SUELTA - 0.35, SUELTA));
      // la moneda espera en el borde de la cornisa, rueda y cae
      m.position.set(X_GOLPE, ts > 0 ? y : Y0, ts > 0 ? lerp(Z_BORDE, Z_CAE, smooth(range(Y0 - y, 0, 40))) : lerp(Z_FACHADA + 0.2, Z_BORDE, rodando));
      m.rotation.set(ts > 0 ? 0.8 + ts * 4 : rodando * 0.8, 0.3, ts * 1.5);
      // él, abajo, anda a la misma cámara lenta y acaba debajo
      poneAndando(persona, X_GOLPE - 0.06 - 1.35 * (tsFin - Math.min(ts, tsFin)) / 6, (ts / 6) * 0.75 + 3);
      persona.setCara({ sonrisa: 0.4 });
      // la cámara: arriba mirando abajo (sigue del plano 02), cae con la moneda y, al final, la ve de lado
      const P = m.position;
      const arriba = { pos: [X_GOLPE + 3.5, ALTO + 6, Z_FACHADA + 9], mira: [X_GOLPE, ALTO - 30, Z_FACHADA + 1] };
      const fuera = { pos: [X_GOLPE + 3.5, ALTO + 6, Z_FACHADA + 9], mira: [X_GOLPE + 30, ALTO - 75, Z_FACHADA + 260] };
      const cae = { pos: [P.x + 0.03, P.y + 0.09, P.z + 0.08], mira: [P.x - 0.005, P.y - 0.08, P.z - 0.05] };
      const lado = { pos: [P.x + 0.2, P.y + 0.08, P.z + 0.3], mira: [P.x - 0.03, P.y - 0.12, P.z - 0.05] };
      let w = mezclaCam(arriba, fuera, range(tl, 0.05, 0.62));
      w = mezclaCam(w, cae, range(tl, SUELTA - 0.05, SUELTA + 0.6));
      w = mezclaCam(w, lado, range(ts, 8.45, 8.74));
      const s = shake(t, 0.5 + 1.2 * range(ts, 2, 8.3) * (1 - range(ts, 8.3, 8.5)), 2);
      place(c, [w.pos[0] + s[0], w.pos[1] + s[1], w.pos[2] + s[2]], w.mira);
      vel.set(`${Math.round(v * 3.6)} km/h`, smooth(range(tl, SUELTA + 0.1, SUELTA + 0.3)) * (1 - smooth(range(t, 13.0, 13.12))));
      vel.pantalla(c, 0, 0.32, 0.07, Math.max(0.5, c.position.distanceTo(P)));
      return { dof: { focus: c.position.distanceTo(P), aperture: lerp(0.03, 0.006, range(ts, 8.3, 8.7)) * range(tl, SUELTA, SUELTA + 0.5), maxblur: 0.014 }, bloom: 0.45, sombraEn: [P.x, 0, Z_PASO] };
    },
  };
}

// ============ 04 · el aire (frases 4 y 5): la moneda, enorme, en el cielo; plana, ligera, y el aire la frena ============
// La moneda de un centavo pesa 2,5 g y tiene 1,52 mm de canto (US Mint, idea.md).
const T4 = voz.frase(6).inicio - 0.02; // «A los 15 metros...»
function aire({ makeStage }) {
  const { scene } = mundo(makeStage);
  const m = moneda(); scene.add(m);
  const lineas = lineasAire({ radio: 0.035, largo: 0.12, n: 30, seed: 5 }); scene.add(lineas);
  const peso = flechaFuerza({ color: 0xff3b30, grosor: 0.0016 }); scene.add(peso);
  const empuje = flechaFuerza({ color: 0x2f8cff, grosor: 0.0016 }); scene.add(empuje);
  const r = rotulo({ color: '#ffffff' }); scene.add(r);
  const c = camGrande(34);
  return {
    scene, camera: c,
    update(lt) {
      const t = lt + T3;
      // cae despacio: la cámara va con ella (las ventanas y la ciudad suben detrás)
      const P = new THREE.Vector3(X_GOLPE, 230 - 2.2 * lt, Z_CAE);
      const llega = smooth(range(t, 13.85, 14.25));          // «aire»: llega el aire y la tambalea
      const frena = smooth(range(t, 16.95, 17.6));           // «frena»: se calma
      const w = 0.05 + 0.3 * llega * (1 - 0.6 * frena);
      m.position.copy(P);
      m.rotation.set(w * Math.sin(lt * 3.1), lt * 0.5, w * 0.8 * Math.sin(lt * 2.3 + 1));
      // lo que han recorrido las líneas hasta ahora (la velocidad baja al frenar: se suma paso a paso)
      let recorrido = 0; for (let i = 0; i < 120; i++) { const u = T3 + (t - T3) * (i + 0.5) / 120; recorrido += lerp(14, 6, smooth(range(u, 16.95, 17.6))) * (t - T3) / 120; }
      lineas.position.copy(P); lineas.pasa(recorrido, lerp(14, 6, frena), llega * (1 - 0.3 * frena));
      // las fuerzas: el peso (rojo, hacia abajo) en «ligera»; el aire (azul, hacia arriba) en «aire», más largo que el
      // peso, y en «frena» se queda igual que él: ya no acelera
      const kp = smooth(range(t, 15.83, 16.1)), ka = smooth(range(t, 16.6, 16.9));
      const lp = 0.035, la = lp * lerp(1.7, 1, frena) * ka;
      peso.position.set(P.x, P.y + 0.003 + lp, P.z); peso.rotation.set(Math.PI, 0, 0); peso.set(lp, kp);
      empuje.position.set(P.x, P.y - 0.003 - Math.max(la, 0.001), P.z); empuje.set(Math.max(la, 0.001), ka);
      // la cámara: encima (se ve la cara), a su altura en «plana» (se ve el canto) y un poco por debajo para las fuerzas
      const e = pasa(t, [[T3, 0.6], [15.2, 0.5], [15.45, 0.0], [15.8, 0.0], [16.2, -0.12], [T4, -0.1]]);
      const rad = pasa(t, [[T3, 0.13], [15.2, 0.12], [15.6, 0.1], [16.1, 0.2], [T4, 0.21]]);
      const az = Math.PI + 0.5 + 0.08 * lt;
      place(c, [P.x + rad * Math.sin(az) * Math.cos(e), P.y + rad * Math.sin(e), P.z + rad * Math.cos(az) * Math.cos(e)], [P.x, P.y, P.z]);
      // los rótulos: el canto (en «plana») y el peso (en «ligera»)
      const txt = t < 15.83 ? '1,5 mm' : '2,5 g';
      r.set(txt, smooth(range(t, 15.41, 15.6)) * (1 - smooth(range(t, 16.45, 16.6))));
      r.pantalla(c, 0, 0.36, 0.07, rad);
      return { dof: { focus: rad, aperture: 0.05, maxblur: 0.018 }, bloom: 0.4, sombraEn: [P.x, 0, Z_PASO] };
    },
  };
}

// ============ 05 · como una hoja (frase 6): pasa la raya de 15 m, se queda en 40 km/h y baja balanceándose ============
// A 15 m ya va a su velocidad de caída: unos 40 km/h, 11 m/s (Scientific American, idea.md).
const T5 = entre(7), V_HOJA = 40 / 3.6; // «Si te da...»
function comoHoja({ makeStage }) {
  const { scene } = mundo(makeStage);
  const m = moneda(); scene.add(m);
  const h = hoja(); scene.add(h);
  const Y0 = ALTO;
  // la raya de 15 m bajo la cornisa, de lado a lado de la fachada
  const raya = new THREE.Mesh(new THREE.BoxGeometry(14, 0.12, 0.06), new THREE.MeshBasicMaterial({ color: 0xffd23a, toneMapped: false }));
  raya.position.set(X_GOLPE, Y0 - 15, Z_FACHADA + 0.05); scene.add(raya);
  const r15 = rotulo({ alto: 0.5, color: '#ffd23a' }); r15.position.set(X_GOLPE - 1.6, Y0 - 14.55, Z_FACHADA + 0.3); scene.add(r15);
  const vel = rotulo({ color: '#ffffff', fondo: 'rgba(200,30,40,0.85)' }); scene.add(vel);
  const c = camGrande(34);
  return {
    scene, camera: c,
    update(lt) {
      const t = lt + T4, PASA = voz.frase(6).t('15') - T4; // «15»: pasa la raya
      const y = Y0 - 15 - V_HOJA * (lt - PASA);
      // desde «baja», se balancea de lado a lado y se inclina con el balanceo, como una hoja
      const bal = smooth(range(t, 20.3, 21.0)), f = 1.7 * (lt - 2);
      const P = new THREE.Vector3(X_GOLPE - 0.03 + 0.05 * bal * Math.sin(f), y, Z_CAE);
      m.position.copy(P);
      m.rotation.set(0.25 * Math.sin(lt * 2), lt * 2.4, 0.15 + 0.6 * bal * Math.cos(f));
      // la hoja entra por arriba en «hoja» y baja a su lado igual
      const hy = Math.max(0, 1.2 - 2.4 * (t - 21.7));
      h.visible = t > 21.6;
      h.position.set(X_GOLPE + 0.05 + 0.03 * Math.sin(1.4 * lt + 1), y - 0.005 + hy, P.z + 0.02); h.scale.setScalar(0.6);
      h.rotation.set(0.3 * Math.sin(lt * 1.8), lt * 1.1, 0.7 * Math.cos(1.4 * lt + 1));
      r15.set('15 m', 1 - smooth(range(t, 19.0, 19.3)));
      // la cámara: quieta en la raya, ve llegar la moneda; luego cae con ella, y se abre un poco cuando llega la hoja
      const quieta = { pos: [X_GOLPE + 1.4, Y0 - 14.6, Z_FACHADA + 3.6], mira: [X_GOLPE, Y0 - 15.2, Z_FACHADA + 0.8] };
      const ancho = lerp(0.24, 0.45, smooth(range(t, 21.5, 22.3)));
      const sigue = { pos: [X_GOLPE + 0.32 * ancho, y + 0.15 * ancho, P.z + 0.9 * ancho], mira: [X_GOLPE + 0.015 * smooth(range(t, 21.5, 22.3)), y - 0.004, P.z] };
      const v = mezclaCam(quieta, sigue, range(t, 18.45, 19.2));
      place(c, v.pos, v.mira);
      const kmh = Math.round(lerp(36, 40, range(lt, 0, PASA)));
      vel.set(`${kmh} km/h`, smooth(range(t, 18.3, 18.45)));
      vel.pantalla(c, 0, 0.36, lerp(0.07, 0.085, smooth(range(t, 22.8, 23.0)) * (1 - smooth(range(t, 23.3, 23.6)))), 0.5);
      return { dof: { focus: c.position.distanceTo(P), aperture: 0.03 * range(t, 18.6, 19.2), maxblur: 0.014 }, bloom: 0.4, sombraEn: [P.x, 0, Z_PASO] };
    },
  };
}

// ============ 06 · el capirotazo (frase 7): le rebota en la frente a cámara lenta; se frota y se ríe ============
const T6 = entre(8); // «Lo peligroso sería un boli...»
function capirotazo({ makeStage }) {
  const { scene, persona } = mundo(makeStage, { sombra: 3 });
  persona.root.position.set(X_GOLPE, ACERA, Z_PASO); persona.root.rotation.y = 0; // de cara a la calle (a la cámara)
  persona.setPose(DEPIE); persona.root.updateMatrixWorld(true);
  const frenteLocal = persona.j.head.worldToLocal(persona.root.localToWorld(new THREE.Vector3(...CUERPO.frente)));
  const m = moneda(); scene.add(m);
  const c = camGrande(34);
  const lento = (lt) => camaraLenta(lt, [[-1, 0.75, 0.1]], 0.2);
  const GOLPE = voz.frase(7).t('da') - T5, tsG = lento(GOLPE);
  return {
    scene, camera: c,
    update(lt) {
      const t = lt + T5, ts = lento(lt);
      // la postura: mira arriba; en el golpe, la cabeza atrás; en «capirotazo», se frota la frente
      const g = Math.max(0, 1 - Math.abs(ts - tsG - 0.12) / 0.12) * (ts > tsG ? 1 : 0);
      const arriba = 0.55 * (1 - smooth(range(t, 25.3, 25.8)));
      persona.setPose(mezclaPoses(depie(t), [mirarArriba(1), arriba], [golpeCabeza(1), Math.min(1, g * 1.4)]));
      persona.root.updateMatrixWorld(true);
      const F = persona.j.head.localToWorld(frenteLocal.clone());
      const frota = smooth(range(t, 25.75, 26.0)) * (1 - smooth(range(t, 27.05, 27.4)));
      if (frota > 0) {
        const roce = 0.015 * Math.sin(t * 16);
        const fl = persona.root.worldToLocal(F.clone());
        mano(persona, 'r', [lerp(-0.25, fl.x + roce - 0.01, frota), lerp(1.0, fl.y + 0.01, frota), lerp(0.1, fl.z + 0.05, frota)], [-0.45, 1.2, 0.25]);
        persona.setMano('r', 'abierta');
      } else persona.setMano('r', 'puño');
      const parpadeo = ts > tsG && t < 25.75;
      persona.setCara({ ojos: parpadeo ? 0 : 1, ceno: parpadeo ? 0.6 : 0, sonrisa: smooth(range(t, 26.0, 26.5)), abre: 0.4 * smooth(range(t, 26.2, 26.5)) * (1 - smooth(range(t, 27.0, 27.3))) * (0.6 + 0.4 * Math.sin(t * 18)), cejas: t > 26 ? 0.3 : 0 });
      // la moneda: baja balanceándose hasta la frente y rebota hacia la cámara
      if (ts < tsG) {
        const d = V_HOJA * (tsG - ts);
        m.position.set(F.x + 0.03 * Math.sin(ts * 9), F.y + 0.012 + d, F.z + 0.01);
        m.rotation.set(0.3 * Math.sin(ts * 7), ts * 3, 0.5 * Math.cos(ts * 9));
      } else {
        const u = ts - tsG;
        m.position.set(F.x + 0.5 * u, Math.max(ACERA + 0.001, F.y + 0.012 + 1.6 * u - 4.9 * u * u), F.z + 0.03 + 0.7 * u);
        m.rotation.set(u * 14, u * 5, 0.5 + u * 9);
      }
      // la cámara: de cerca, a su lado, mirando la frente y lo que cae encima; se acerca un poco
      const k = smooth(range(lt, 0, 1.2));
      const im = impacto(t, T5 + GOLPE, { fuerza: 0.35, dura: 0.35 });
      place(c, [F.x + lerp(0.5, 0.36, k) + im.d[0], F.y + lerp(0.12, 0.05, k) + im.d[1], F.z + lerp(0.62, 0.48, k) + im.d[2]], [F.x - 0.02, F.y + lerp(0.12, 0.02, k), F.z - 0.05]);
      return { dof: { focus: c.position.distanceTo(F), aperture: 0.025, maxblur: 0.014 }, bloom: 0.35 + 0.4 * im.flash, sombraEn: [F.x, 0, F.z] };
    },
  };
}

// ============ 07 · el boli (frase 8): se vuelca en la cornisa, cae de punta como una flecha y se clava en un banco ============
// Un boli puede caer de punta a unos 320 km/h, 200 mph (Scientific American, idea.md).
const T7 = entre(9); // «Así que la moneda...»
const BANCO = [X_GOLPE + 0.45, ACERA, Z_FACHADA + 1.0], ASIENTO = ACERA + 0.4775, X_BOLI = X_GOLPE;
function ponBanco(scene) {
  const b = banco(); b.position.set(...BANCO); scene.add(b);
  // la madera del banco, lisa (la textura de la armadura no sirve tan de cerca)
  const madera = new THREE.MeshStandardMaterial({ color: 0xb07a45, roughness: 0.7 });
  b.traverse((o) => { if (o.isMesh && o.material.map) o.material = madera; });
  return b;
}
function caeBoli({ makeStage }) {
  const { scene, persona } = mundo(makeStage);
  ponBanco(scene);
  // él ya está junto al banco, como en el plano 08 (si no, la cámara lo atraviesa al bajar con el boli)
  persona.root.position.set(X_GOLPE - 0.55, ACERA, BANCO[2] + 0.1); persona.root.rotation.y = 0.6;
  const b = boli(); scene.add(b);
  const fl = arrow(); scene.add(fl);
  const Y0 = ALTO + 0.005, Z_BOLI = BANCO[2] - 0.05;
  const VUELCA = voz.frase(8).t('boli') - T6, CAE = VUELCA + 0.35, CLAVA = voz.frase(8).t('hora') - 0.14 - T6; // se clava justo antes de «hora»
  const yBoli = (lt) => pasa(lt, [[CAE, Y0], [CAE + 0.5, Y0 - 10], [3.6, 230], [4.6, 60], [5.05, 6], [CLAVA, ASIENTO - 0.035]]);
  const sp = astillas({ n: 36, color: 0xb98a55, tam: 0.008, velocidad: 1.4, suelo: ASIENTO, seed: 4 }); sp.position.set(X_BOLI, ASIENTO, Z_BOLI); scene.add(sp);
  const pv = polvo({ n: 10, color: 0xd9c7a8, radio: 0.12, dura: 1.2 }); pv.position.set(X_BOLI, ASIENTO + 0.01, Z_BOLI); scene.add(pv);
  const fx = destello({ tam: 0.25 }); fx.position.set(X_BOLI, ASIENTO + 0.01, Z_BOLI); scene.add(fx);
  const vel = rotulo({ color: '#ffffff', fondo: 'rgba(200,30,40,0.85)' }); scene.add(vel);
  const c = camGrande(34);
  return {
    scene, camera: c,
    update(lt) {
      const t = lt + T6;
      ponCoches(scene, t);
      persona.setPose(depie(t));
      // el boli: tumbado en la cornisa; en «boli» rueda hasta el filo, se vuelca de punta y cae recto, sin girar
      const vuelca = smooth(range(lt, VUELCA, CAE));
      const enAire = lt > CAE;
      const y = enAire ? Math.max(ASIENTO - 0.035, yBoli(lt)) : Y0;
      const x = enAire ? lerp(X_GOLPE, X_BOLI, smooth(range(lt, CAE, 4.6))) : X_GOLPE;
      const z = enAire ? lerp(Z_BORDE + 0.05, Z_BOLI, smooth(range(lt, CAE, 4.6))) : lerp(Z_FACHADA + 0.15, Z_BORDE + 0.05, vuelca);
      b.position.set(x, y, z);
      b.rotation.set(0, 0, enAire ? 0 : lerp(Math.PI / 2, 0, vuelca));
      const P = b.position;
      // la flecha, en «flecha», cae a su lado igual de recta; luego se queda atrás
      // (se queda atrás subiendo y alejándose de la cámara: si sube recta, sus plumas pasan por delante del objetivo)
      const kf = range(t, 30.9, 31.25) * (1 - range(t, 32.2, 32.6)), atras = range(t, 32.2, 32.6);
      fl.visible = kf > 0; fl.rotation.set(Math.PI / 2, 0, 0);
      fl.position.set(P.x + 0.035 - 0.4 * atras, P.y + lerp(1.2, -0.03, smooth(range(t, 30.9, 31.25))) + 3 * atras, P.z - 0.05 - 1.2 * atras);
      // la velocidad: sube hasta 320 km/h en «300»
      const kmh = Math.round(320 * easeOut(range(t, 29.4, 32.02)));
      vel.set(`${kmh} km/h`, smooth(range(t, 29.5, 29.7)) * (1 - smooth(range(t, 32.95, 33.1))));
      // el golpe: astillas, polvo y destello a cámara lenta
      const tg = (lt - CLAVA) * 0.35;
      sp.visible = tg > 0; sp.update(Math.max(0, tg)); pv.update(Math.max(0, tg)); fx.update(tg);
      // la cámara: en la cornisa, con el boli; cae con él; abajo, de lado al banco, quieta para ver cómo se clava
      const cornisa = { pos: [X_GOLPE - 0.3, ALTO + 0.15, Z_FACHADA - 0.12], mira: [X_GOLPE + 0.04, ALTO - 0.08, Z_BORDE + 0.25] };
      const sigue = { pos: [P.x + 0.13, P.y + 0.2, P.z + 0.26], mira: [P.x + 0.025, P.y - 0.06, P.z] };
      const abajo = { pos: [X_BOLI + 0.26, ASIENTO + 0.1, Z_BOLI + 0.33], mira: [X_BOLI, ASIENTO + 0.05, Z_BOLI] };
      let v = mezclaCam(cornisa, sigue, range(lt, CAE - 0.05, CAE + 0.45));
      v = mezclaCam(v, abajo, range(lt, 5.0, 5.35));
      const im = impacto(t, T6 + CLAVA, { fuerza: 0.8, dura: 0.5 });
      place(c, [v.pos[0] + im.d[0], v.pos[1] + im.d[1], v.pos[2] + im.d[2]], v.mira);
      vel.pantalla(c, 0, 0.36, 0.07, Math.max(0.3, c.position.distanceTo(P)));
      return { dof: { focus: c.position.distanceTo(P), aperture: 0.025, maxblur: 0.014 }, bloom: 0.4 + 0.6 * im.flash, sombraEn: [P.x, 0, P.z] };
    },
  };
}

// ============ 08 · el remate (frase 9): él, con la moneda en la mano; la cámara se gira al boli clavado ============
const T8 = entre(10); // «Envíaselo...»
function remate({ makeStage }) {
  const { scene, persona } = mundo(makeStage, { sombra: 3 });
  ponBanco(scene);
  const b = boli(); b.position.set(X_BOLI, ASIENTO - 0.035, BANCO[2] - 0.05); b.rotation.set(0.08, 0, -0.05); scene.add(b);
  // él, de pie junto a la punta izquierda del banco, medio de cara a la calle
  persona.root.position.set(X_GOLPE - 0.55, ACERA, BANCO[2] + 0.1); persona.root.rotation.y = 0.6;
  const m = moneda(); scene.add(m);
  const c = camGrande(34);
  return {
    scene, camera: c,
    update(lt) {
      const t = lt + T7;
      ponCoches(scene, t);
      // la moneda en alto, entre los dedos; en «podría», el susto: mira abajo, al boli
      const susto = smooth(range(t, 36.55, 36.9));
      const pose = mezclaPoses(depie(t), [sorpresa(1), 0.5 * susto]);
      pose.neck = [0.45 * susto, 0.5 * susto, 0]; pose.head = [0.35 * susto, 0.35 * susto, 0];
      persona.setPose(pose);
      const baja = smooth(range(t, 36.5, 37.0));
      const alza = smooth(range(t, 33.95, 34.4)); // al empezar, levanta la moneda para enseñarla
      mano(persona, 'r', [-0.12, lerp(lerp(1.15, 1.45, alza), 1.15, baja), 0.32], [-0.45, 1.0, -0.1]);
      persona.setMano('r', 'puño');
      persona.root.updateMatrixWorld(true);
      m.position.copy(persona.root.localToWorld(new THREE.Vector3(-0.12, lerp(lerp(1.22, 1.52, alza), 1.22, baja), 0.35)));
      m.rotation.set(Math.PI / 2, 0.6, 0, 'YXZ');
      persona.setCara({ sonrisa: 0.75 * (1 - susto), abre: 0.75 * susto, cejas: 0.9 * susto });
      // la cámara: él y la moneda; en «boli», se gira al banco (el boli clavado, de cerca); en «podría», se abre: el boli
      // abajo y él encima, mirándolo
      const H = persona.root.localToWorld(new THREE.Vector3(0, 1.35, 0));
      const el = { pos: [m.position.x + 0.22, m.position.y + 0.04, m.position.z + 0.34], mira: [lerp(m.position.x, H.x, 0.4), m.position.y + 0.04, lerp(m.position.z, H.z, 0.4)] };
      const pen = { pos: [X_BOLI + 0.32, ASIENTO + 0.2, BANCO[2] + 0.45], mira: [X_BOLI, ASIENTO + 0.06, BANCO[2] - 0.05] };
      const mid = [(X_BOLI + H.x) / 2, (ASIENTO + 0.05 + H.y + 0.45) / 2, (BANCO[2] + H.z) / 2];
      const fin = { pos: [X_BOLI + 1.6, ASIENTO + 0.9, BANCO[2] + 2.6], mira: mid };
      let v = mezclaCam(el, pen, range(t, 36.05, 36.45));
      // de él al boli, en arco hacia la calle: en línea recta atraviesa su brazo
      const arco = Math.sin(Math.PI * range(t, 36.05, 36.45));
      v = { pos: [v.pos[0] + 0.3 * arco, v.pos[1], v.pos[2] + 0.8 * arco], mira: v.mira };
      v = mezclaCam(v, fin, range(t, 36.7, 37.4));
      place(c, v.pos, v.mira);
      const foco = c.position.distanceTo(t < 36.25 ? H : t < 36.9 ? b.position : new THREE.Vector3(...mid));
      return { dof: { focus: foco, aperture: 0.012, maxblur: 0.01 }, bloom: 0.35, sombraEn: [H.x, 0, H.z] };
    },
  };
}

// ============ 09 · el cierre (frase 10): él mira arriba; la cámara sube a la cornisa, donde hay otra moneda ============
function cierre({ makeStage }) {
  const { scene, persona } = mundo(makeStage);
  ponBanco(scene);
  const b = boli(); b.position.set(X_BOLI, ASIENTO - 0.035, BANCO[2] - 0.05); b.rotation.set(0.08, 0, -0.05); scene.add(b);
  persona.root.position.set(X_GOLPE - 0.55, ACERA, BANCO[2] + 0.1); persona.root.rotation.y = 0.6;
  const m = moneda(); scene.add(m);
  m.position.set(X_GOLPE, ALTO + 0.001, Z_BORDE - 0.03);
  const c = camGrande(34);
  return {
    scene, camera: c,
    update(lt) {
      const t = lt + T8;
      ponCoches(scene, t);
      persona.setPose(mezclaPoses(depie(t), [mirarArriba(1), smooth(range(t, 37.9, 38.4))]));
      persona.setCara({ cejas: 0.4, abre: 0.2 });
      m.rotation.set(0, 0.4, 0);
      // de él, mirando arriba, a la cornisa: cada vez más deprisa; arriba pasa por encima del filo y se para junto a la
      // moneda, mirando abajo a la calle, como al empezar
      // sube junto a la fachada; arriba, se asoma por fuera del filo y mira abajo: la moneda en la cornisa, la fachada
      // que cae y la calle al fondo (como al empezar)
      const h = pasa(t, [[38.3, 1.0], [38.7, 2.4], [39.3, 60], [39.85, 330], [40.35, ALTO + 0.6], [DURATION, ALTO + 0.18]]);
      const llega = smooth(range(t, 39.9, 40.6));
      const sube = { pos: [X_GOLPE + 0.9, h, Z_FACHADA + 3.2], mira: [X_GOLPE, h + 7, Z_FACHADA] };
      const asoma = { pos: [X_GOLPE, h, Z_BORDE + 0.06], mira: [X_GOLPE, h - 1.18, Z_BORDE - 0.19] };
      const w = mezclaCam(sube, asoma, llega);
      // al empezar, él mirando arriba, desde abajo
      const el = { pos: [X_GOLPE - 0.25, ACERA + 0.8, BANCO[2] + 1.7], mira: [X_GOLPE - 0.55, ACERA + 1.95, BANCO[2] + 0.1] };
      const v = mezclaCam(el, w, range(t, 38.3, 38.75));
      const pos = v.pos, mira = v.mira;
      place(c, pos, mira);
      return { dof: { focus: llega > 0.5 ? c.position.distanceTo(m.position) : 3, aperture: 0.03 * llega, maxblur: 0.014 }, bloom: 0.4, sombraEn: [X_GOLPE, 0, Z_PASO] };
    },
  };
}

export const SHOTS = [
  { start: 0, end: T1, build: despegue, tr: 'sigue' },
  { start: T1, end: T2, build: parada, tr: 'sigue' },
  { start: T2, end: T3, build: sinAire },
  { start: T3, end: T4, build: aire },
  { start: T4, end: T5, build: comoHoja },
  { start: T5, end: T6, build: capirotazo },
  { start: T6, end: T7, build: caeBoli },
  { start: T7, end: T8, build: remate },
  { start: T8, end: DURATION, build: cierre },
];
