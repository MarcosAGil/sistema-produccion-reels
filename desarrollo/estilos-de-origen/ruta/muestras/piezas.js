// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código.
import { ciudad } from '/motor/src/ciudad.js';
import { trazado, cinta, cabeza, alAzar } from '/motor/src/rutas.js';
import { vehiculo, trafico, flujo } from '/motor/src/vehiculos.js';
import { chincheta, chinchetas, paquete, anillo, almacen, semaforo, humo, nubes, destello } from '/motor/src/marcas.js';
import { pais } from '/motor/src/pais.js';
import { camara, poner, cenital, pajaro, persecucion, encuadra } from '/motor/src/camaras.js';
import { tarjeta, etiqueta, cifra, giro, barra, icReloj, icPaquete } from '/motor/src/ui.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
const pieza = (nombre, texto, build) => P.push({ nombre, texto, build });
const AZUL = 0x2f7cf6, ROJO = 0xef3b33, MARRON = 0x6b4a2f;
const COLORES = [0xef3b33, 0xf2b632, 0x1fa35a, 0x8a5cf6, 0xf08a3c, 0x14b8c4, 0xe0559b, 0x2f7cf6];

pieza('ciudad', 'ciudad({ semilla, nx, nz, especiales })', ({ escenario }) => {
  const scene = escenario(), c = ciudad({ semilla: 7, nx: 10, nz: 14, especiales: { '4,6': 'parque', '5,6': 'plaza' } }); scene.add(c.grupo);
  const tf = trafico(c, { n: 40 }); scene.add(tf);
  const cam = camara(42);
  return { scene, camera: cam, update(lt) { tf.update(lt + 3); poner(cam, cenital([0, 0], 46, { inclina: 0.12 })); scene.userData.foco(0, 0, 26); return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 6 } }; } };
});
pieza('río y puentes', "ciudad({ rio: { j, amplitud } })", ({ escenario }) => {
  const scene = escenario(), c = ciudad({ semilla: 3, nx: 12, nz: 14, rio: { j: 7, amplitud: 2 } }); scene.add(c.grupo);
  const cam = camara(42);
  return { scene, camera: cam, update() { poner(cam, pajaro([0, 0], 44, { elev: 55, az: 20 })); scene.userData.foco(0, 0, 26); return { tilt: { centro: 0.5, ancho: 0.22, fuerza: 6 } }; } };
});
pieza('ruta y chincheta', 'trazado(), cinta(), cabeza(), chincheta()', ({ escenario }) => {
  const scene = escenario(), c = ciudad({ semilla: 7, nx: 10, nz: 14 }); scene.add(c.grupo);
  const tr = trazado(c.camino([[2, 12], [7, 3]]), { lado: c.calle / 4 });
  const ci = cinta(tr, { color: AZUL }); scene.add(ci);
  const pu = cabeza(AZUL); scene.add(pu);
  const f = tr.en(tr.largo), pin = chincheta({ tam: 1.6 }); pin.position.set(f.x, 0, f.z); scene.add(pin);
  const cam = camara(42);
  return { scene, camera: cam, update(lt) {
    const d = tr.largo * 0.72; ci.tramo(0, d); pu.poner(tr, d, lt); pin.caer(2, 3);
    poner(cam, encuadra(tr.pts, { fov: 42, margen: 1.05, zona: [80, 300, 1000, 1700] })); scene.userData.foco(0, 0, 26); return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 6 } };
  }, dibujaUI(g, lt, t, P2) { const s = P2(f.x, 2.6, f.z); tarjeta(g, s.x, s.y - 20, { titulo: 'Tu casa', linea: 'a 6 min', icono: icPaquete }); } };
});
pieza('sin izquierdas', "c.camino(paradas, { evita: 'izquierda' })", ({ escenario }) => {
  const scene = escenario(), c = ciudad({ semilla: 12, nx: 10, nz: 14 }); scene.add(c.grupo);
  const par = [[5, 13], [5, 11], [2, 6]];
  const a = trazado(c.camino(par), { lado: c.calle / 4 }), b = trazado(c.camino(par, { evita: 'izquierda' }), { lado: c.calle / 4 });
  // la roja, por encima y solo desde su giro a la izquierda (antes van por la misma calle)
  const roja = cinta(a, { color: ROJO, discontinua: 0.42, orden: 7 }); roja.tramo(a.giros[a.giros.length - 1].d - 1.2, a.largo);
  scene.add(cinta(b, { color: AZUL }), roja);
  const cam = camara(42);
  return { scene, camera: cam, update() { poner(cam, encuadra([...a.pts, ...b.pts], { fov: 42, margen: 1.05, zona: [80, 300, 1000, 1700] })); scene.userData.foco(0, 0, 26); return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 6 } }; } };
});
pieza('persecución', "persecucion(tr, d), luces({ intermitente })", ({ escenario }) => {
  const scene = escenario({ niebla: [35, 120] }), c = ciudad({ semilla: 7, nx: 10, nz: 14 }); scene.add(c.grupo);
  const tr = trazado(c.camino([[4, 13], [4, 7], [7, 7]]), { lado: c.calle / 4, radio: 0.6 });
  const ci = cinta(tr, { color: AZUL, ancho: 0.22, borde: 0.05 }); scene.add(ci);
  const v = vehiculo('furgoneta', { color: MARRON }); scene.add(v);
  const cam = camara(42);
  return { scene, camera: cam, update(lt) {
    const d = tr.giros[0].d - 4; v.poner(tr, d); v.luces({ intermitente: 'derecha', t: 0.1 }); ci.tramo(d, tr.largo);
    poner(cam, persecucion(tr, d, { atras: 2.6, alto: 1.3, delante: 2.2 })); const p = tr.en(d); scene.userData.foco(p.x, p.z, 10);
    return { tilt: { centro: 0.42, ancho: 0.2, fuerza: 5 } };
  } };
});
pieza('vehículos', "vehiculo('furgoneta'|'camion'|'coche'|'avion')", ({ escenario }) => {
  const scene = escenario({ niebla: [30, 90] }), c = ciudad({ semilla: 5, nx: 8, nz: 8, especiales: { '3,3': 'plaza', '4,3': 'plaza', '3,4': 'plaza', '4,4': 'plaza' } }); scene.add(c.grupo);
  const vs = [['coche', { color: ROJO }], ['furgoneta', { color: MARRON }], ['camion', { color: 0xffffff, acento: AZUL }]].map(([tp, o], k) => { const v = vehiculo(tp, o); v.position.set(-0.3, 0.07, -1.4 + k * 1.2); v.rotation.y = 0.5; v.luces({ faro: 1.5 }); scene.add(v); return v; });
  const av = vehiculo('avion', { color: 0xffffff, acento: AZUL, escala: 0.8 }); av.position.set(-1.6, 1.7, -0.6); av.rotation.set(0, 0.5, 0.12); scene.add(av);
  const cam = camara(36);
  return { scene, camera: cam, update() { void vs; poner(cam, pajaro([0.1, -0.4], 8.2, { elev: 34, az: 58, y: 0.5 })); scene.userData.foco(0, 0, 6); return { tilt: { centro: 0.5, ancho: 0.3, fuerza: 3 } }; } };
});
pieza('tráfico y cola', "trafico(c), flujo(tr, { para }), semaforo()", ({ escenario }) => {
  const scene = escenario({ niebla: [35, 120] }), c = ciudad({ semilla: 9, nx: 10, nz: 14 }); scene.add(c.grupo);
  const X = c.x(5), Z = c.z(7), car = c.calle / 4;
  const tr = trazado([[X, c.z(14)], [X, c.z(0)]], { lado: car });
  const cola = flujo(tr, { n: 9, vel: 2.4, hueco: 1.3, bucle: false }); scene.add(cola);
  const frente = flujo(trazado([[X, c.z(0)], [X, c.z(14)]], { lado: car }), { n: 20, vel: 3, hueco: 2.5, semilla: 3 }); scene.add(frente);
  const se = semaforo(); se.position.set(X + 0.75, 0.07, Z + 0.75); se.rotation.y = Math.PI / 2; se.estado('rojo'); scene.add(se);
  const dPara = c.z(14) - (Z + 1.3);
  const cam = camara(40);
  return { scene, camera: cam, update(lt) {
    cola.update(30 + lt, { para: dPara }); frente.update(3 + lt);
    poner(cam, { pos: [X + 0.45, 2.4, Z + 9.5], mira: [X, 0.2, Z + 1.0] }); scene.userData.foco(X, Z + 4, 10);
    return { tilt: { centro: 0.45, ancho: 0.22, fuerza: 4 } };
  } };
});
pieza('muchas paradas', 'chinchetas(puntos), alAzar(c, n)', ({ escenario }) => {
  const scene = escenario(), c = ciudad({ semilla: 7, nx: 12, nz: 16 }); scene.add(c.grupo);
  alAzar(c, 16, { paradas: 5, radio: 5, semilla: 4 }).forEach((e, k) => scene.add(cinta(trazado(e, { lado: c.calle / 4 }), { color: COLORES[k % 8], ancho: 0.5, borde: 0.1, orden: 2 })));
  const pts = [], r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
  for (let k = 0; k < 40; k++) pts.push([c.x(Math.floor(r() * 12)) + 0.9, c.z(Math.floor(r() * 16)) + 1.6]);
  const pins = chinchetas(pts, { tam: 1.4 }); scene.add(pins);
  const cam = camara(42);
  return { scene, camera: cam, update() { pins.caer(5, pts.map(() => 0)); poner(cam, cenital([0, 0], 62, { inclina: 0.1 })); scene.userData.foco(0, 0, 34); return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 6 } }; } };
});
pieza('almacén y marcas', 'almacen(), anillo(), paquete(), humo()', ({ escenario }) => {
  const scene = escenario({ niebla: [30, 100] }), c = ciudad({ semilla: 2, nx: 8, nz: 8, especiales: { '3,3': 'vacio', '4,3': 'vacio', '3,4': 'vacio', '4,4': 'vacio' } }); scene.add(c.grupo);
  const al = almacen({ ancho: 4.4, fondo: 3 }); al.position.set(0, 0.07, -0.8); scene.add(al);
  const an = anillo({ r: 0.7 }); an.position.set(-1.4, 0, 2.2); scene.add(an);
  const v = vehiculo('furgoneta', { color: MARRON }); v.position.set(0.9, 0.07, 1.9); v.rotation.y = Math.PI / 2; scene.add(v);
  const hu = humo(); scene.add(hu);
  [[-0.4, 1.6], [-0.15, 1.75], [-0.3, 1.95]].forEach(([x, z], k) => { const p = paquete({ tam: 0.22 }); p.position.set(x, 0.07 + (k === 2 ? 0.18 : 0), z); p.rotation.y = k; scene.add(p); });
  const cam = camara(36);
  return { scene, camera: cam, update(lt) {
    an.late(lt + 2, 0); hu.update(lt, [0.9, 1.9 + v.largo / 2], Math.PI / 2, 0.8);
    poner(cam, pajaro([0, 0.6], 11, { elev: 40, az: 28 })); scene.userData.foco(0, 0, 7); return { tilt: { centro: 0.5, ancho: 0.3, fuerza: 3 } };
  } };
});
pieza('nubes y destello', 'nubes(), destello()', ({ escenario }) => {
  const scene = escenario({ niebla: [60, 260] }), c = ciudad({ semilla: 7, nx: 14, nz: 18 }); scene.add(c.grupo);
  scene.add(nubes({ x: 0, z: -60, y0: 14, y1: 20, ancho: 160, n: 45, semilla: 4 }));
  const de = destello({ color: 0xbfe0ff, tam: 6 }); de.position.set(0, 2, 0); scene.add(de);
  const pin = chincheta({ tam: 2.4 }); scene.add(pin);
  const cam = camara(42);
  return { scene, camera: cam, update() { pin.caer(2, 3); poner(cam, pajaro([0, -6], 75, { elev: 36, az: 12 })); scene.userData.foco(0, 0, 40); return { tilt: { centro: 0.5, ancho: 0.26, fuerza: 5 }, bloom: 0.5 }; } };
});
const CIU = [{ nombre: 'Norte', x: -12, z: -26 }, { nombre: 'Centro', x: 2, z: -2, tam: 2.4 }, { nombre: 'Este', x: 24, z: 4 }, { nombre: 'Sur', x: -4, z: 30 }, { nombre: 'Oeste', x: -26, z: 6 }];
pieza('país', "pais({ ciudades, carreteras }), escenario({ cielo: 'mar' })", ({ escenario }) => {
  const scene = escenario({ cielo: 'mar', niebla: [160, 420] });
  const p = pais({ semilla: 4, ciudades: CIU, carreteras: [[1, 0], [1, 2], [1, 3], [1, 4], [0, 4], [3, 2]] }); scene.add(p.grupo);
  const vs = [[1, 0], [1, 2], [1, 3], [1, 4]].map(([a, b]) => {
    const tr = trazado(p.ruta(a, b), { curva: true, paso: 0.1 }); scene.add(cinta(tr, { color: AZUL, ancho: 0.6, borde: 0.18, y: 0.06 }));
    const v = vehiculo('camion', { color: 0xffffff, acento: AZUL, escala: 3 }); v.poner(tr, tr.largo * 0.55); scene.add(v); return v;
  });
  const cam = camara(34);
  return { scene, camera: cam, update() { void vs; poner(cam, pajaro([0, 2], 120, { elev: 62, az: 8 })); scene.userData.foco(0, 0, 60); return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 5 } }; },
    dibujaUI(g, lt, t, P2) { CIU.forEach((c2) => { const s = P2(c2.x, 2, c2.z); etiqueta(g, s.x, s.y - 34, c2.nombre, 1, { tam: 36, color: '#3c4148', peso: 700 }); }); } };
});
pieza('tarjetas y cifras', 'tarjeta(), etiqueta(), cifra()', ({ escenario }) => {
  const scene = escenario(), c = ciudad({ semilla: 7, nx: 10, nz: 14 }); scene.add(c.grupo);
  const cam = camara(42);
  return { scene, camera: cam, update() { poner(cam, cenital([0, 0], 40, { inclina: 0.12 })); scene.userData.foco(0, 0, 22); return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 6 } }; },
    dibujaUI(g) {
      tarjeta(g, 540, 760, { titulo: 'Esperando', linea: 'con el motor en marcha', color: '#ef3b33', icono: icReloj });
      etiqueta(g, 540, 900, 'Calle Mayor', 1, { tam: 40 });
      cifra(g, 540, 1180, { texto: '46 millones', sub: 'de kilómetros' });
    } };
});
pieza('navegador', "giro(lado, { tachado }), barra()", ({ escenario }) => {
  const scene = escenario({ niebla: [35, 120] }), c = ciudad({ semilla: 7, nx: 10, nz: 14 }); scene.add(c.grupo);
  const tr = trazado(c.camino([[4, 13], [4, 7], [7, 7]]), { lado: c.calle / 4 });
  scene.add(cinta(tr, { color: AZUL, ancho: 0.22, borde: 0.05 }));
  const cam = camara(42);
  return { scene, camera: cam, update() { poner(cam, persecucion(tr, tr.giros[0].d - 6, { atras: 2.6, alto: 1.6, delante: 3, subeEnGiros: 0 })); scene.userData.foco(c.x(4), c.z(10), 10); return { tilt: { centro: 0.42, ancho: 0.2, fuerza: 4 } }; },
    dibujaUI(g) {
      giro(g, 540, 640, 'izquierda', { texto: 'Gira a la izquierda', tachado: 1 });
      giro(g, 540, 820, 'derecha', { texto: 'Gira a la derecha', color: '#1fa35a' });
      barra(g, { titulo: '12 min', linea: '3,4 km', icono: icReloj, y: 1180 });
    } };
});
pieza('tarde', "escenario({ cielo: 'tarde' })", ({ escenario }) => {
  const scene = escenario({ cielo: 'tarde', niebla: [35, 120], sol: [-0.9, 0.45, 0.2], fuerza: 2.6 }), c = ciudad({ semilla: 7, nx: 10, nz: 14 }); scene.add(c.grupo);
  const tr = trazado(c.camino([[4, 13], [4, 7], [7, 7]]), { lado: c.calle / 4, radio: 0.6 });
  const v = vehiculo('furgoneta', { color: MARRON }); scene.add(v);
  const tf = trafico(c, { n: 40 }); scene.add(tf);
  const cam = camara(42);
  return { scene, camera: cam, update(lt) { const d = tr.giros[0].d - 4.5; v.poner(tr, d); v.luces({ faro: 2.5 }); tf.update(lt + 4, { libre: [[tr.en(d).x, tr.en(d).z, 3]] });
    poner(cam, persecucion(tr, d, { atras: 3, alto: 1.8, delante: 3 })); const p = tr.en(d); scene.userData.foco(p.x, p.z, 10); return { tilt: { centro: 0.42, ancho: 0.2, fuerza: 4 } }; } };
});

let t0 = 0;
export const SHOTS = P.map((p) => ({ start: t0, end: (t0 += 1), build: p.build, nombre: p.nombre, texto: p.texto }));
export const DURATION = t0;
