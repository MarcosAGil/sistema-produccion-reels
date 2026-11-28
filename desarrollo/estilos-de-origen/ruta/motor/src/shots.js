// El montaje: los planos del vídeo. Cada plano es una función build({ escenario }) que devuelve
//   { scene, camera, update(lt, t), dibujaUI(g, lt, t, P) }
// update recibe el tiempo dentro del plano (lt) y el del vídeo (t), coloca todo y la cámara, y puede devolver
// { tilt: { centro, ancho, fuerza }, bloom, exposure }. dibujaUI pinta la capa 2D (ui.js) con P(x, y, z) -> pantalla.
// Todo sale del tiempo: nada se guarda de un fotograma al siguiente.
//
// Estos tres planos son de partida (15 s sin voz, para ver las piezas): la ciudad desde arriba con la ruta que se
// dibuja y la chincheta, la persecución detrás de la furgoneta y el país con sus carreteras. Se reescriben para cada
// vídeo con los segundos de su voz (mira estilos/ruta/GUIA.md).
import * as THREE from 'three';
import { ciudad } from './ciudad.js';
import { trazado, cinta, cabeza } from './rutas.js';
import { vehiculo, trafico } from './vehiculos.js';
import { chincheta, almacen, anillo } from './marcas.js';
import { pais } from './pais.js';
import { camara, poner, pajaro, persecucion, mezcla, vuelo, encuadra } from './camaras.js';
import { tarjeta, etiqueta, giro, cifra, icPaquete } from './ui.js';
import { easeInOut, easeOut, range, smooth, lerp } from './anim.js';

export const DURATION = 15;
// Los subtítulos los pone la carpeta: aquí no van.
export const CAPTIONS = [];
// [empieza, lleno, sigue lleno, acaba, color]: fundidos (a azul noche, o a blanco para pasar por las nubes)
export const FADES = [];

const AZUL = 0x2f7cf6;
// la misma ciudad en todos los planos: la misma semilla, las mismas calles
export const CIUDAD = { semilla: 7, nx: 16, nz: 20, especiales: { '5,13': 'vacio', '11,4': 'parque', '10,4': 'parque' } };

// ============ PLANO 1: desde arriba, la ruta se dibuja del almacén a la casa y cae la chincheta ============
function mapa({ escenario }) {
  const scene = escenario();
  const c = ciudad(CIUDAD); scene.add(c.grupo);
  const nave = almacen({ ancho: 2.6, fondo: 2.4 }); const m = c.manzana(5, 13); nave.position.set(m.x, 0.07, m.z); scene.add(nave);
  const tr = trazado(c.camino([[6, 14], [8, 8]]), { lado: c.calle / 4 });
  const ruta = cinta(tr, { color: AZUL }); scene.add(ruta);
  const punta = cabeza(AZUL); scene.add(punta);
  const fin = tr.en(tr.largo), pin = chincheta({ tam: 2.2 }); pin.position.set(fin.x, 0, fin.z); scene.add(pin);
  const tf = trafico(c, { n: 50 }); scene.add(tf);
  const cam = camara(30);
  const T0 = 0.4, T1 = 3.6;
  return {
    scene, camera: cam,
    update(lt) {
      const u = easeInOut(range(lt, T0, T1)), d = u * tr.largo;
      ruta.tramo(0, d); punta.poner(tr, d, lt); punta.visible = u < 1;
      pin.caer(lt - (T1 - 0.1), 8); pin.mira(cam);
      tf.update(lt);
      // de cerca y en diagonal a casi cenital, siguiendo la punta
      const p = tr.en(d), q = tr.en(tr.largo * 0.5);
      const A = pajaro([p.x, p.z], 30, { elev: 52, az: 20 }), B = encuadra(tr.pts, { fov: 30 });
      poner(cam, mezcla(A, B, smooth(range(lt, 0, 5))));
      scene.userData.foco(lerp(p.x, q.x, 0.5), lerp(p.z, q.z, 0.5), 30);
      return { tilt: { centro: 0.5, ancho: 0.2, fuerza: 9 } };
    },
    dibujaUI(g, lt, t, P) {
      const f = tr.en(tr.largo), s = P(f.x, 3.4, f.z);
      tarjeta(g, s.x, s.y - 40, { titulo: 'Tu casa', linea: 'Entregado', icono: icPaquete }, range(lt, T1 + 0.4, T1 + 0.8));
      const n = c.manzana(5, 13), sn = P(n.x, 1.2, n.z);
      etiqueta(g, sn.x, sn.y - 20, 'Almacén', range(lt, 0.2, 0.6));
    },
  };
}

// ============ PLANO 2: detrás de la furgoneta, que gira a la derecha en el cruce ============
function persigue({ escenario }) {
  const scene = escenario({ niebla: [25, 90] });
  const c = ciudad(CIUDAD); scene.add(c.grupo);
  const tr = trazado(c.camino([[3, 15], [3, 11], [7, 11]]), { lado: c.calle / 4, radio: 0.6 });
  const ruta = cinta(tr, { color: AZUL, ancho: 0.22, borde: 0.05 }); scene.add(ruta);
  const van = vehiculo('furgoneta', { color: 0x6b4a2f }); scene.add(van);
  const tf = trafico(c, { n: 70, semilla: 5 }); scene.add(tf);
  const cam = camara(42);
  const d0 = tr.giros[0].d - 5;                               // empieza 5 unidades antes del giro
  const vel = (lt) => 1.5 * lt - 0.35 * Math.sin(Math.min(lt, 6.28) * 0.5); // la distancia, de t (frena un poco al girar)
  return {
    scene, camera: cam,
    update(lt, t) {
      const d = d0 + vel(lt), p = van.poner(tr, d);
      const g0 = tr.giros[0], cerca = g0 ? 1 - Math.min(1, Math.abs(d - g0.d) / 2.5) : 0;
      van.luces({ freno: cerca > 0.4 && d < g0.d ? 1 : 0, intermitente: cerca > 0 ? g0.tipo : null, t });
      ruta.tramo(d, tr.largo);
      tf.update(t, { libre: [[p.x, p.z, 1.6]] });
      poner(cam, persecucion(tr, d, { atras: 2.6, alto: 1.3, delante: 2.2 }));
      scene.userData.foco(p.x, p.z, 10);
      return { tilt: { centro: 0.42, ancho: 0.2, fuerza: 5 } };
    },
    dibujaUI(g, lt) {
      giro(g, 540, 1240, 'derecha', { texto: 'Gira a la derecha' }, range(lt, 0.3, 0.7) * (1 - range(lt, 4.3, 4.6)));
    },
  };
}

// ============ PLANO 3: el país: los camiones van de una ciudad a otra y la cámara se aleja ============
const CIUDADES = [{ nombre: 'Norte', x: -12, z: -26 }, { nombre: 'Centro', x: 2, z: -2, tam: 2.4 }, { nombre: 'Este', x: 24, z: 4 }, { nombre: 'Sur', x: -4, z: 30 }, { nombre: 'Oeste', x: -26, z: 6 }];
function mapaPais({ escenario }) {
  const scene = escenario({ cielo: 'mar', niebla: [160, 420] });
  const p = pais({ semilla: 4, ciudades: CIUDADES, carreteras: [[1, 0], [1, 2], [1, 3], [1, 4], [0, 4], [3, 2]] }); scene.add(p.grupo);
  const viajes = [[1, 0], [1, 2], [1, 3], [1, 4]].map(([a, b], k) => {
    const tr = trazado(p.ruta(a, b), { curva: true, paso: 0.1 });
    const ci = cinta(tr, { color: AZUL, ancho: 0.5, borde: 0.18, y: 0.06 }); scene.add(ci);
    const cam2 = vehiculo('camion', { color: 0xffffff, acento: AZUL, escala: 3 }); scene.add(cam2);
    const an = anillo({ color: AZUL, r: 1.6 }); const f = tr.en(tr.largo); an.position.set(f.x, 0, f.z); scene.add(an);
    return { tr, ci, cam2, an, t0: 0.3 + k * 0.35 };
  });
  const cam = camara(34);
  return {
    scene, camera: cam,
    update(lt) {
      for (const v of viajes) {
        const u = easeInOut(range(lt, v.t0, v.t0 + 3.2)), d = u * v.tr.largo;
        v.ci.tramo(0, d); v.cam2.poner(v.tr, d); v.cam2.visible = u > 0 && u < 1;
        v.an.late(lt, v.t0 + 3.2);
      }
      poner(cam, vuelo(lt, [[0, pajaro([2, -2], 75, { elev: 58, az: 12 })], [5, pajaro([2, 2], 135, { elev: 66, az: 0 })]]));
      scene.userData.foco(0, 0, 60);
      return { tilt: { centro: 0.5, ancho: 0.22, fuerza: 6 } };
    },
    dibujaUI(g, lt, t, P) {
      CIUDADES.forEach((c, k) => { const s = P(c.x, 2, c.z); etiqueta(g, s.x, s.y - 30, c.nombre, range(lt, 0.2 + k * 0.1, 0.6 + k * 0.1), { tam: 36, color: '#3c4148', peso: 700 }); });
      cifra(g, 540, 1260, { texto: '4 rutas', sub: 'a la vez' }, range(lt, 3.6, 4.0));
    },
  };
}

export const SHOTS = [
  { start: 0, end: 5, build: mapa },
  { start: 5, end: 10, build: persigue },
  { start: 10, end: DURATION + 1, build: mapaPais },
];
void THREE; void easeOut;
