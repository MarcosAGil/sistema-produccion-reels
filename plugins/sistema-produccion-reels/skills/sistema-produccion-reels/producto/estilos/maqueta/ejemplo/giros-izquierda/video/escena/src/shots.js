// Por qué los camiones de UPS evitan girar a la izquierda: los seis planos (mira plan.md).
// Los planos 01, 02, 03 y 06 son la misma ciudad (un solo mundo, mundo()): la cámara sube y baja por ella sin corte, y
// todo lo que hay en él se coloca con el segundo del vídeo (estado(t)), así da igual qué plano lo dibuje.
// Los segundos salen de la voz: v.t("palabra").
import * as THREE from 'three';
import { v } from '/escena/voz.js';
import { ciudad } from './ciudad.js';
import { trazado, cinta, cabeza, alAzar } from './rutas.js';
import { vehiculo, trafico, flujo } from './vehiculos.js';
import { chincheta, chinchetas, humo } from './marcas.js';
import { pais } from './pais.js';
import { camara, poner, cenital, pajaro, persecucion, encuadra, mezcla } from './camaras.js';
import { tarjeta, etiqueta, giro, cifra, flecha, icPaquete, icReloj, ACENTO } from './ui.js';
import { clamp, lerp, range, smooth, easeInOut, easeOut, recorrido, azar, mix } from './anim.js';

const F = (n) => v.frase(n);
export const T = {
  izq1: F(1).t('izquierda'), larga: F(2).t('larga'), cada: F(3).inicio, n125: F(3).t('125'), paquetes: F(3).t('paquetes'),
  formas: F(4).t('formas'), tierra: F(4).t('tierra'), por5: F(5).inicio, programa: F(5).t('programa'), izq5: F(5).t('izquierda'),
  girar6: F(6).inicio, parado: F(6).t('parado'), motor: F(6).t('motor'), trafico6: F(6).t('trafico'),
  derecha7: F(7).t('derecha'), sigues: F(7).t('sigues'), segun: F(8).inicio, n46: F(8).t('46'), n11: F(8).t('11'),
  mas9: F(9).inicio, cuatro: F(9).t('cuatro'), piscinas: F(9).t('piscinas'), asi: F(10).inicio, barato: F(10).t('barato'),
  envia: F(11).inicio, atajo: F(11).t('atajo'), fin: v.duracion,
};

export const DURATION = v.duracion;
export const CAPTIONS = [];
export const FADES = [];

export const AZUL = 0x2f7cf6, ROJO = 0xef3b33, MARRON = 0x6b4a2f;
const VERDE = '#1fa35a', COLORES = [0xef3b33, 0xf2b632, 0x1fa35a, 0x8a5cf6, 0xf08a3c, 0x14b8c4, 0xe0559b, 0x2f7cf6];
export const CIUDAD = { semilla: 12, nx: 18, nz: 22, especiales: { '6,9': 'parque', '6,10': 'parque', '13,17': 'plaza' } };

// ================= el mundo: la ciudad, las dos rutas del cruce, el reparto de un día, las furgonetas =================
let M = null;
export function mundo(escenario) {
  if (M) return M;
  const scene = escenario({ niebla: [35, 120] });
  const c = ciudad(CIUDAD); scene.add(c.grupo);
  const carril = c.calle / 4, X = c.x(9), Z = c.z(14), Zn = c.z(13), Xe = c.x(10), Zs = c.z(21);
  // el destino: la casa a media manzana a la izquierda del cruce (9, 14)
  const casa = c.portal(8, 13, 's'), dx = casa.puerta[0];
  const trIzq = trazado([[X, Zs], [X, Z], [dx, Z]], { lado: carril, radio: 0.6 });
  const trDer = trazado([[X, Zs], [X, Zn], [Xe, Zn], [Xe, Z], [dx, Z]], { lado: carril, radio: 0.6 });
  const D0 = 19, DN = 27;                                  // la furgoneta al empezar; desde dónde se pintan las rutas
  const rojo = cinta(trIzq, { color: ROJO, discontinua: 0.42 }); scene.add(rojo);
  const azul = cinta(trDer, { color: AZUL }); scene.add(azul);
  const pin = chincheta({ tam: 1.6 }); pin.position.set(casa.puerta[0], 0, casa.puerta[1]); scene.add(pin);

  // las furgonetas: la de la historia, la que espera en el cruce y la que gira a la derecha
  const heroe = vehiculo('furgoneta', { color: MARRON }), espera = vehiculo('furgoneta', { color: MARRON }), otra = vehiculo('furgoneta', { color: MARRON });
  scene.add(heroe, espera, otra);
  const trB = trazado([[X + 20, Z], [X, Z], [X, Z - 16]], { lado: carril, radio: 0.6 });
  const escape = humo({ n: 16 }); scene.add(escape);

  // el tráfico: el de frente por la calle del cruce y el de fondo por las demás (no por las de la historia)
  const trF = trazado([[X, c.z(0)], [X, c.z(22)]], { lado: carril });
  const frente = flujo(trF, { n: 34, vel: 3.4, hueco: 2.6, semilla: 4 }); scene.add(frente);
  const calles = [];
  for (let i = 0; i <= c.nx; i++) if (i !== 9 && i !== 10) calles.push(['i', i]);
  for (let j = 0; j <= c.nz; j++) if (j !== 13 && j !== 14) calles.push(['j', j]);
  const fondo = trafico(c, { n: 110, semilla: 6, calles }); scene.add(fondo);

  // el reparto de un día: la ruta del programa (sin izquierdas) y sus paradas, a los dos lados de la calle
  const paradas = [[9, 14], [12, 17], [15, 13], [14, 8], [11, 4], [7, 3], [3, 6], [2, 11], [4, 16], [7, 19]];
  const esqProg = c.camino(paradas, { evita: 'izquierda', castigo: 8 });
  const trProg = trazado(esqProg, { lado: carril, radio: 0.6 });
  const prog = cinta(trProg, { color: AZUL, ancho: 0.9, borde: 0.22 }); scene.add(prog);
  const punta = cabeza(AZUL, 2.4); scene.add(punta);
  const N = 150, r = azar(8), puntos = [], caen = [];
  for (let k = 0; k < N; k++) {
    const p = trProg.en(trProg.largo * (k + 0.5) / N), s = k % 2 ? 1 : -1, o = s > 0 ? 0.95 : 0.3;
    puntos.push([p.x - p.dz * s * o, p.z + p.dx * s * o]);
  }
  // caen cada vez más deprisa (en orden al azar)
  const orden = puntos.map((_, k) => k).sort(() => r() - 0.5);
  orden.forEach((k, n) => { caen[k] = lerp(T.cada + 0.15, T.paquetes + 0.2, Math.sqrt(n / N)); });
  const pins = chinchetas(puntos, { tam: 1.9 }); scene.add(pins);
  // todas las formas de ordenarlas: rutas de colores que se amontonan
  const maraña = alAzar(c, 52, { paradas: 6, radio: 6, semilla: 31 }).map((e, k) => {
    const tr = trazado(e, { lado: carril, radio: 0.6 });
    const ci = cinta(tr, { color: COLORES[k % COLORES.length], ancho: 0.62, borde: 0.12, orden: 2 }); scene.add(ci);
    return { tr, ci, t0: lerp(F(4).inicio + 0.1, T.tierra - 1.0, (k / 52) ** 0.6) };
  });
  const derechas = trProg.giros.filter((g) => g.tipo === 'derecha');
  if (trProg.giros.some((g) => g.tipo !== 'derecha')) console.warn('la ruta del programa gira a la izquierda');

  // las poses de la cámara: el cruce desde arriba (E1), el barrio entero (TOP) y a ras de calle en el cruce (S1)
  const trozo = (tr) => tr.pts.filter((_, k) => tr.dd[k] > 24);
  const E1 = encuadra([...trozo(trIzq), ...trozo(trDer), [casa.puerta[0] - 2.2, casa.puerta[1]]], { margen: 1.25, fov: 42 });
  const TOP = encuadra([...trProg.pts, ...puntos], { margen: 0.88, fov: 42 });
  const S1 = { pos: [X + 0.45, 2.0, Z + 6.2], mira: [X - 0.1, 0.25, Z - 1.2] };

  // la distancia de la furgoneta en el gancho: sube a 3,1, acelera en el cruce y frena justo en la casa
  const t2 = 3.6 + (trDer.largo - (D0 + 3.1 * 2.9 + 5.55 * 0.7 + 4 * 0.7)) / 8;
  const V01 = [[0, 3.1], [2.9, 3.1], [3.6, 8], [t2, 8], [t2 + 0.7, 0]];
  const d01 = (t) => Math.min(trDer.largo, recorrido(t, D0, V01));
  const llega01 = t2 + 0.7;
  // la que espera: frena hasta la línea del cruce en «parado» y se queda
  const dStop = Zs - (Z + 1.55);
  const dA = (t) => Math.max(0, t >= T.parado ? dStop : t >= T.parado - 1.6 ? dStop - 1.8 * (T.parado - t) ** 2 / 1.6 : dStop - 2.88 - 3.6 * (T.parado - 1.6 - t));
  // la que gira a la derecha: pasa la esquina sin parar
  const tB = T.derecha7 + 1.2, dB = (t) => trB.giros[0].d + 3.0 * (t - tB);
  // en el remate: la de la historia coge la azul y llega en «barato»; la otra vuelve a subir como al principio
  const V06 = [[T.asi, 7.6], [T.barato - 0.62, 7.6], [T.barato - 0.02, 0]];
  const dIni06 = trDer.largo - (7.6 * (T.barato - 0.62 - T.asi) + 3.8 * 0.6);
  const d06 = (t) => Math.min(trDer.largo, recorrido(t, dIni06, V06));
  const d2 = (t) => D0 - 3.1 * (T.fin - t);

  // la cámara del barrio (02): de E1 sube hasta verlo entero, gira despacio y baja en picado a la calle (03)
  const cen = (t) => {
    const k = easeInOut(range(t, 5.9, 10.8)), x = lerp(E1.mira[0], TOP.mira[0], k), z = lerp(E1.mira[2], TOP.mira[2], k);
    const h = lerp(E1.pos[1], TOP.pos[1], k);
    return cenital([x, z], h, { giro: -20 * smooth(range(t, 5, 20.4)), inclina: lerp(0.12, 0.07, k) });
  };
  const barrio = (t) => {
    if (t < 20.3) return cen(t);
    const k = range(t, 20.3, 21.95), A = cen(20.3);
    // en picado: cae deprisa y frena al llegar a la calle; la mirada baja antes que la cámara
    // primero se pone encima de la calle y luego cae por ella (así no roza la chincheta ni los tejados)
    const kp = 1 - (1 - k) ** 2.6, kh = easeOut(clamp(k * 1.8)), km = easeInOut(clamp(k * 1.35));
    return { pos: [lerp(A.pos[0], S1.pos[0], kh), lerp(A.pos[1], S1.pos[1], kp), lerp(A.pos[2], S1.pos[2], kh)], mira: mix(A.mira, S1.mira, km) };
  };

  M = { scene, c, carril, X, Z, Zn, Xe, casa, trIzq, trDer, trB, trProg, D0, DN, rojo, azul, pin, heroe, espera, otra, escape,
    extra: [], frente, fondo, prog, punta, pins, puntos, caen, maraña, derechas, E1, TOP, S1, d01, llega01, dA, dB, d06, d2, cen, barrio };
  return M;
}

// todo el mundo en el segundo t del vídeo (o: cambios de la apertura)
export function estado(t, o = {}) {
  const m = M, s01 = t < T.cada, s02 = !s01 && t < T.girar6, s03 = t >= T.girar6 && t < T.segun, s06 = t >= T.asi;
  const L = m.trDer.largo;
  for (const x of m.extra) x.visible = false;             // lo que añade una apertura, solo en ella
  // las dos rutas del cruce
  const aparta = 1 - range(t, T.cada + 0.2, T.cada + 1.2);
  m.rojo.visible = s01 || (s02 && aparta > 0) || s06;
  m.rojo.tramo(m.DN, m.trIzq.largo);
  m.rojo.opacidad(s01 ? 1 - 0.45 * range(t, T.izq1, T.izq1 + 0.4) : s02 ? 0.55 * aparta : 1);
  m.azul.visible = (s01 && t > T.izq1) || (s02 && aparta > 0) || (s06 && t < T.envia + 1.6);
  m.azul.tramo(m.DN, s01 ? m.d01(t) - 0.4 * (1 - range(t, m.llega01 - 0.2, m.llega01)) : L); // al llegar, entera
  m.azul.opacidad(s02 ? aparta : s06 ? 1 - range(t, T.envia + 0.6, T.envia + 1.6) : 1);
  // las furgonetas
  const h = m.heroe;
  h.visible = !(t >= T.segun && t < T.asi);
  const dh = s01 ? m.d01(t) : s06 ? m.d06(t) : L;
  const ph = h.poner(m.trDer, dh);
  const llegada = s01 ? m.llega01 : T.barato - 0.02, andando = (s01 || s06) && t < llegada;
  h.luces({ t, freno: andando && t > llegada - 0.7 ? 1 : 0, intermitente: s01 ? (t < T.izq1 ? 'izquierda' : t < llegada ? 'derecha' : null) : s06 && andando ? 'derecha' : null });
  const e = m.espera;
  e.visible = s02 || s03 || (s06 && m.d2(t) > 0);
  if (s06) { e.poner(m.trDer, Math.max(0, m.d2(t))); e.luces({ t, intermitente: t > T.atajo - 0.6 ? 'izquierda' : null }); }
  else { const pa = e.poner(m.trIzq, m.dA(t)); e.luces({ t, freno: t > T.parado - 1.6 ? 1 : 0, intermitente: t > T.girar6 - 1.5 ? 'izquierda' : null }); m._pa = pa; }
  const b = m.otra, db = m.dB(t);
  b.visible = s03 && db > 0 && db < m.trB.largo;
  if (b.visible) { m._pb = b.poner(m.trB, db); b.luces({ t, intermitente: db < m.trB.giros[0].d + 0.6 ? 'derecha' : null }); }
  // el humo de la que espera, desde «motor»
  const pe = m.trIzq.en(m.dA(t)), atras = e.largo / 2;
  m.escape.update(t, [pe.x - pe.dx * atras, pe.z - pe.dz * atras], pe.ang, s03 ? 0.6 * range(t, T.motor - 0.15, T.motor + 0.35) : 0);
  // la chincheta de la casa: cae cuando llega la furgoneta (en el gancho y en «barato»); entre medias, clavada
  m.pin.caer(s01 ? t - (m.llega01 - 0.3) : s06 ? t - (T.barato - 0.32) : 9, 3);  // desde poco: desde arriba, lo que cae se agranda
  m.pin.visible = t < 20.6 || s06;
  m.pin.scale.setScalar(1.6 * (s06 ? 1 - smooth(range(t, T.envia + 0.6, T.envia + 1.0)) : 1));
  if (m.pin.scale.x < 0.001) m.pin.visible = false;
  // el tráfico
  m.frente.update(t); m.fondo.update(t);
  // el reparto de un día
  m.pins.visible = s02;
  if (s02) m.pins.caer(t, m.caen, { sale: 20.3, alto: 12 });
  const borra = range(t, T.programa - 0.15, T.programa + 0.3);
  for (const q of m.maraña) {
    const u = easeOut(range(t, q.t0, q.t0 + 0.9));
    q.ci.visible = s02 && u > 0 && borra < 1;
    q.ci.tramo(0, u * q.tr.largo); q.ci.opacidad(1 - borra);
  }
  const dp = easeInOut(range(t, T.programa, T.izq5 - 0.1)) * m.trProg.largo;
  const sale = range(t, 20.45, 20.95);
  m.prog.visible = s02 && t > T.programa && sale < 1;
  m.prog.tramo(0, dp); m.prog.opacidad(1 - sale);
  m.punta.visible = m.prog.visible && dp < m.trProg.largo - 0.01;
  m.punta.poner(m.trProg, dp, t);
  void o; void ph;
  return { dh, dp };
}

// la cámara de la persecución, igual en el primer fotograma y en el último (el vídeo enlaza)
const tras = (d) => persecucion(M.trDer, d, { atras: 2.6, alto: 1.3, delante: 2.2, subeEnGiros: 0 });

// lo que se lee en el gancho (también en la apertura)
export function uiCruce(g, t, P) {
  const m = M;
  // el navegador: «Gira a la izquierda» desde el primer fotograma, tachado en «izquierda»; luego, a la derecha
  const u1 = 1 - range(t, T.izq1 + 0.55, T.izq1 + 0.75);
  giro(g, 540, 640, 'izquierda', { texto: 'Gira a la izquierda', tachado: range(t, T.izq1 - 0.05, T.izq1 + 0.3) }, u1);
  giro(g, 540, 640, 'derecha', { texto: 'Gira a la derecha', color: VERDE }, range(t, T.izq1 + 0.75, T.izq1 + 1.0) * (1 - range(t, 4.7, 4.9)));
  // desde arriba, las dos: la corta con la izquierda y la larga por la derecha
  const a = m.trIzq.en(m.trIzq.largo - 1.2), sa = P(a.x, 0, a.z);
  const b = m.trDer.en(m.trDer.giros[1].d), sb = P(b.x, 0, b.z);
  const ue = range(t, T.larga - 0.5, T.larga - 0.2) * (1 - range(t, T.cada - 0.4, T.cada - 0.1)); // se van antes del 02
  etiqueta(g, sa.x - 20, sa.y + 70, 'con la izquierda', ue, { tam: 40, color: '#d4322b', peso: 700 });
  etiqueta(g, sb.x + 10, sb.y - 70, 'tres a la derecha', ue, { tam: 40, color: '#1f63d6', peso: 700 });
}

// ============ 01 · el cruce: detrás de la furgoneta; tacha la izquierda y da la vuelta por la derecha ============
function cruce({ escenario }) {
  const m = mundo(escenario), cam = camara(42);
  return {
    scene: m.scene, camera: cam,
    update(lt, t) {
      const { dh } = estado(t);
      const k = easeInOut(range(t, 2.9, 5.0));
      poner(cam, mezcla(tras(dh), m.cen(t), k));
      const p = m.trDer.en(dh), cm = m.cen(t).mira; m.scene.userData.foco(lerp(p.x, cm[0], k), lerp(p.z, cm[2], k), lerp(12, 26, k));
      return { tilt: { centro: lerp(0.42, 0.5, k), ancho: lerp(0.2, 0.24, k), fuerza: lerp(5, 6, k) } };
    },
    dibujaUI(g, lt, t, P) { uiCruce(g, t, P); },
  };
}

// ============ 02 · el barrio desde arriba: las paradas, todas las rutas posibles y la del programa ============
function barrio({ escenario }) {
  const m = mundo(escenario), cam = camara(42);
  return {
    scene: m.scene, camera: cam,
    update(lt, t) {
      estado(t);
      const pose = m.barrio(t); poner(cam, pose);
      const baja = range(t, 20.3, 21.95);
      m.scene.userData.foco(lerp(pose.mira[0], m.X, baja), lerp(pose.mira[2], m.Z, baja), lerp(lerp(26, 70, range(t, T.cada, 10.8)), 12, baja));
      return { tilt: { centro: lerp(0.5, 0.45, baja), ancho: lerp(0.24, 0.2, baja), fuerza: lerp(6, 4, baja) } };
    },
    dibujaUI(g, lt, t, P) {
      cifra(g, 540, 1250, { texto: '125 a 175', sub: 'paquetes al día' }, range(t, T.n125 - 0.08, T.n125 + 0.25) * (1 - range(t, T.formas - 0.6, T.formas - 0.3)));
      // en cada esquina de la ruta del programa, una flecha verde a la derecha (cuando la punta pasa)
      const dp = easeInOut(range(t, T.programa, T.izq5 - 0.1)) * m.trProg.largo, sale = 1 - range(t, 20.3, 20.6);
      for (const q of m.derechas) {
        const u = range(dp, q.d, q.d + 2.5) * sale;
        if (u <= 0) continue;
        const p = m.trProg.en(q.d), s = P(p.x, 0, p.z);
        g.save(); g.globalAlpha = clamp(u * 2); g.translate(s.x, s.y); const e = 0.6 + 0.4 * easeOut(u); g.scale(e, e);
        g.shadowColor = 'rgba(20,30,50,0.25)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fill(); g.shadowColor = 'rgba(0,0,0,0)';
        g.fillStyle = VERDE; g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.fill();
        flecha(g, 0, 3, 'derecha', '#ffffff', 0.42); g.restore();
      }
      giro(g, 540, 640, 'izquierda', { texto: 'Gira a la izquierda', tachado: range(t, T.izq5 - 0.02, T.izq5 + 0.3) }, range(t, T.izq5 - 0.45, T.izq5 - 0.2) * (1 - range(t, 21.0, 21.2)));
    },
  };
}

// ============ 03 · a ras de calle: la que gira a la izquierda espera; la que gira a la derecha sigue ============
function esperar({ escenario }) {
  const m = mundo(escenario), cam = camara(42);
  return {
    scene: m.scene, camera: cam,
    update(lt, t) {
      estado(t);
      const X = m.X, Z = m.Z;
      const S2 = { pos: [X + 0.4, 1.75, Z + 5.4], mira: [X - 0.5, 0.25, Z - 2.2] };
      let pose = t < 21.95 ? m.barrio(t) : mezcla(m.S1, S2, easeInOut(range(t, 21.95, 25.6)));
      // la que gira a la derecha entra en el cruce por delante de la que espera: la cámara la sigue un poco al irse
      const kb = easeInOut(range(t, M.trB.giros[0].d ? T.derecha7 + 0.9 : 0, T.sigues + 0.4));
      if (kb > 0) {
        const pb = M.trB.en(clamp(M.dB(Math.min(t, T.sigues + 0.4)), 0, M.trB.largo));
        pose = { pos: pose.pos, mira: [lerp(pose.mira[0], pb.x, 0.5 * kb), 0.25, lerp(pose.mira[2], pb.z, 0.5 * kb)] };
      }
      poner(cam, pose);
      m.scene.userData.foco(X, Z, 10);
      return { tilt: { centro: 0.45, ancho: 0.2, fuerza: 4 } };
    },
    dibujaUI(g, lt, t, P) {
      if (t < 22) return;
      const pa = M.trIzq.en(M.dA(t)), sa = P(pa.x, 0.75, pa.z);
      tarjeta(g, sa.x, sa.y - 30, { titulo: 'Esperando', linea: 'con el motor en marcha', color: '#ef3b33', icono: icReloj }, range(t, T.parado - 0.1, T.parado + 0.25) * (1 - range(t, T.derecha7 - 0.4, T.derecha7 - 0.15)));
      giro(g, 540, 640, 'derecha', { texto: 'Gira a la derecha', color: VERDE }, range(t, T.derecha7 - 0.1, T.derecha7 + 0.2) * (1 - range(t, T.sigues - 0.25, T.sigues - 0.05)));
      if (M.otra.visible) {
        const pb = M.trB.en(M.dB(t)), sb = P(pb.x, 0.7, pb.z);
        tarjeta(g, sb.x, sb.y - 20, { titulo: 'Sin esperar', color: VERDE, pico: true }, range(t, T.sigues - 0.1, T.sigues + 0.2) * (1 - range(t, T.segun - 0.5, T.segun - 0.3)));
      }
    },
  };
}

// ============ 04 · el ahorro de un año: el país lleno de rutas y las dos cifras ============
const CIUDADES = [
  { nombre: 'a', x: -14, z: -30, tam: 1.6 }, { nombre: 'b', x: 10, z: -24 }, { nombre: 'c', x: 2, z: -4, tam: 2.4 },
  { nombre: 'd', x: 24, z: 2, tam: 1.8 }, { nombre: 'e', x: -22, z: 0 }, { nombre: 'f', x: -8, z: 22, tam: 1.8 },
  { nombre: 'g', x: 16, z: 26 }, { nombre: 'h', x: -26, z: -18 }, { nombre: 'i', x: 2, z: 38 },
];
const CARRETERAS = [[2, 0], [2, 1], [2, 3], [2, 4], [2, 5], [2, 6], [0, 7], [0, 1], [1, 3], [3, 6], [5, 6], [4, 7], [4, 5], [5, 8], [6, 8], [3, 1]];
function ahorro({ escenario }) {
  const scene = escenario({ cielo: 'mar', niebla: [160, 420] });
  const p = pais({ semilla: 9, radio: 44, ciudades: CIUDADES, carreteras: CARRETERAS }); scene.add(p.grupo);
  const r = azar(17);
  const rutas = CARRETERAS.map(([a, b], k) => {
    const tr = trazado(p.ruta(a, b), { curva: true, paso: 0.1 });
    const ci = cinta(tr, { color: AZUL, ancho: 0.7, borde: 0.2, y: 0.06 }); scene.add(ci);
    const vans = [0, 1, 2].map(() => { const f = vehiculo('furgoneta', { color: MARRON }); f.scale.setScalar(2.4); scene.add(f); return { f, fase: r(), vel: 1.6 + r() * 1.2, ida: r() < 0.5 }; });
    return { tr, ci, vans, t0: 0.05 + (k % 8) * 0.12 };
  });
  const cam = camara(34);
  return {
    scene, camera: cam,
    update(lt) {
      for (const q of rutas) {
        const u = easeInOut(range(lt, q.t0, q.t0 + 1.6));
        q.ci.tramo(0, u * q.tr.largo);
        for (const w of q.vans) {
          const L = q.tr.largo, s = ((w.fase * L + w.vel * lt * 2) % L), d = w.ida ? s : L - s;
          w.f.visible = d < u * L; w.f.poner(q.tr, d, { giro: w.ida ? 0 : Math.PI });
        }
      }
      const k = easeInOut(range(lt, 0, 8.2));
      poner(cam, pajaro([2, lerp(2, 5, k)], lerp(100, 165, k), { elev: lerp(58, 66, k), az: lerp(14, 2, k) }));
      scene.userData.foco(0, 4, 60);
      return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 5 } };
    },
    dibujaUI(g, lt, t) {
      const fuera = 1 - range(t, T.mas9 - 0.3, T.mas9 - 0.1);
      etiqueta(g, 540, 1000, 'Según UPS, en un año', range(t, T.segun + 0.3, T.segun + 0.6) * fuera, { tam: 38, color: '#3c4148', peso: 700 });
      cifra(g, 540, 1130, { texto: '46 millones', sub: 'de kilómetros' }, range(t, T.n46 - 0.08, T.n46 + 0.25) * fuera);
      cifra(g, 540, 1330, { texto: '11 millones', sub: 'de litros de combustible', color: '#b7791f' }, range(t, T.n11 - 0.08, T.n11 + 0.25) * fuera);
    },
  };
}

// ============ 05 · las piscinas: cuatro olímpicas y media que se llenan de combustible ============
function piscina({ largo = 5, ancho = 2.5, hondo = 0.42, borde = 0.32 } = {}) {
  const g = new THREE.Group();
  const M2 = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const caja = (w, h, d, mat, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  const blanco = M2(0xfbfaf7), azulejo = M2(0xa9d9f3), raya = M2(0x3b7fd0);
  const W = largo + borde * 2, D = ancho + borde * 2;
  // el borde baja hasta el suelo: la piscina es un vaso sobre la losa (y se ve lo que tiene dentro)
  const hb = hondo + 0.24, yb = (0.08 - hondo) / 2;
  caja(W, hb, borde, blanco, 0, yb, -(ancho + borde) / 2); caja(W, hb, borde, blanco, 0, yb, (ancho + borde) / 2);
  caja(borde, hb, ancho, blanco, -(largo + borde) / 2, yb, 0); caja(borde, hb, ancho, blanco, (largo + borde) / 2, yb, 0);
  caja(largo, 0.04, ancho, azulejo, 0, -hondo - 0.02, 0);
  for (let k = 0; k < 8; k++) caja(largo * 0.9, 0.012, 0.05, raya, 0, -hondo + 0.03, -ancho / 2 + ancho * (k + 0.5) / 8);
  // las paredes de dentro
  caja(largo, hondo, 0.02, azulejo, 0, -hondo / 2, -ancho / 2); caja(largo, hondo, 0.02, azulejo, 0, -hondo / 2, ancho / 2);
  caja(0.02, hondo, ancho, azulejo, -largo / 2, -hondo / 2, 0); caja(0.02, hondo, ancho, azulejo, largo / 2, -hondo / 2, 0);
  const liquido = caja(largo - 0.04, 1, ancho - 0.04, M2(0xf5a524, { roughness: 0.18, emissive: 0x8a4b00, emissiveIntensity: 0.25, transparent: true, opacity: 0.94 }), 0, 0, 0);
  g.llena = (u) => { const h = Math.max(0.001, hondo * u); liquido.scale.y = h; liquido.position.y = -hondo + h / 2; liquido.visible = u > 0.002; };
  g.W = W; g.D = D;
  return g;
}
function piscinas({ escenario }) {
  const scene = escenario({ niebla: [50, 160] });
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0xc9e6b5, roughness: 1 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);
  const losa = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.06, 20.6), new THREE.MeshStandardMaterial({ color: 0xeee6d6, roughness: 1 }));
  losa.position.y = 0.03; losa.receiveShadow = true; scene.add(losa);
  // cuatro enteras y media (la media, de la mitad de largo, a la izquierda como las otras)
  const ps = [0, 1, 2, 3, 4].map((k) => { const q = piscina({ largo: k < 4 ? 5 : 2.5 }); q.position.set(k < 4 ? 0 : -1.25, 0.06 + 0.42 + 0.08, -8 + k * 4); scene.add(q); return q; });
  // se llenan una detrás de otra
  const t0 = (k) => T.mas9 + 0.15 + k * 0.38, lleno = () => 1;
  const cam = camara(36);
  return {
    scene, camera: cam,
    update(lt, t) {
      ps.forEach((q, k) => q.llena(lleno(k) * easeInOut(range(t, t0(k), t0(k) + 0.55))));
      const k = range(lt, 0, 2.5);
      poner(cam, pajaro([0, 0.4], lerp(30.5, 28.5, k), { elev: lerp(47, 50, k), az: lerp(-9, 3, k) }));
      scene.userData.foco(0, 0, 14);
      return { tilt: { centro: 0.48, ancho: 0.26, fuerza: 4 } };
    },
    dibujaUI(g, lt, t, P) {
      ps.forEach((q, k) => {
        const s = P(-3.2, 0.2, q.position.z);
        etiqueta(g, s.x - 30, s.y, k < 4 ? String(k + 1) : '½', range(t, t0(k) + 0.1, t0(k) + 0.3), { tam: 64, color: '#16181b', peso: 700 });
      });
    },
  };
}

// ============ 06 · el remate: la furgoneta coge la azul y llega; la otra vuelve a subir hacia el cruce ============
function remate({ escenario }) {
  const m = mundo(escenario), cam = camara(42);
  return {
    scene: m.scene, camera: cam,
    update(lt, t) {
      estado(t);
      const baja = easeInOut(range(t, T.asi, T.envia));
      const arriba = cenital([m.E1.mira[0], m.E1.mira[2]], lerp(m.E1.pos[1], m.E1.pos[1] * 0.88, baja), { inclina: 0.12 });
      const k = easeInOut(range(t, T.envia, T.atajo - 0.2));
      poner(cam, mezcla(arriba, tras(Math.max(0, m.d2(t))), k));
      const p = m.trDer.en(Math.max(0, m.d2(t)));
      m.scene.userData.foco(lerp(m.E1.mira[0], p.x, k), lerp(m.E1.mira[2], p.z, k), lerp(26, 12, k));
      return { tilt: { centro: lerp(0.5, 0.42, k), ancho: lerp(0.24, 0.2, k), fuerza: lerp(6, 5, k) } };
    },
    dibujaUI(g, lt, t, P) {
      const f = m.casa.puerta, s = P(f[0], 2.6, f[1]);
      tarjeta(g, s.x, s.y - 20, { titulo: 'Entregado', linea: 'sin girar a la izquierda', icono: icPaquete }, range(t, T.barato + 0.05, T.barato + 0.4) * (1 - range(t, T.envia + 0.5, T.envia + 0.8)));
      giro(g, 540, 640, 'izquierda', { texto: 'Gira a la izquierda', tachado: range(t, T.atajo - 0.05, T.atajo + 0.3) }, range(t, T.atajo - 0.7, T.atajo - 0.4));
    },
  };
}

export const SHOTS = [
  { start: 0, end: T.cada, build: cruce, tr: 'sigue' },      // la misma ciudad: la cámara sube sin corte
  { start: T.cada, end: T.girar6, build: barrio, tr: 'sigue' }, // y baja en picado a la calle
  { start: T.girar6, end: T.segun, build: esperar },
  { start: T.segun, end: T.mas9, build: ahorro },
  { start: T.mas9, end: T.asi, build: piscinas },
  { start: T.asi, end: DURATION + 1, build: remate },
];
void ACENTO;
