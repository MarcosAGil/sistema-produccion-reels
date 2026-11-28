// Las muestras de la hoja de piezas (muestras.mjs): un plano de un segundo por pieza, con el mismo contrato que
// src/shots.js. nombre: lo que sale en la hoja; texto: cómo se llama en el código. Cada muestra se fotografía en su
// segundo 0,5: lo que se anima tiene que estar entero ahí.
import { caja, cilindro, esfera, capsula, cono, placa, extruir, torno, tubo, peana, grupo, medida } from '/motor/src/formas.js';
import { mat, COLOR, CSS } from '/motor/src/materiales.js';
import { figurita, gente } from '/motor/src/personas.js';
import { mesa, silla, estanteria, lampara, planta, taza, habitacion, casa, edificio, arbol, movil, portatil, monitor, bombilla, engranaje, maquina, paquete, teclado, raton, recipiente, balanza } from '/motor/src/objetos.js';
import { cabecera, filas, boton, grafica, codigo, burbuja, puntero, progreso, terminal } from '/motor/src/pantallas.js';
import { barras, cubos, pila, quesito, moneda, monedas } from '/motor/src/datos.js';
import { trazado, cinta, cabeza, flecha3d, flujo } from '/motor/src/caminos.js';
import { chincheta, chinchetas, anillo, destello } from '/motor/src/marcas.js';
import { camara, poner, retrato, orbita, pajaro, retratoVarios, tramos } from '/motor/src/camara.js';
import { tarjeta, etiqueta, cifra, aviso, paso, globo, guia, icReloj, icCheck, icPersona, icRayo, rotulo, cajaDe } from '/motor/src/texto.js';
import { ciudad } from '/ejemplo/giros-izquierda/video/escena/src/ciudad.js';
import { vehiculo } from '/ejemplo/giros-izquierda/video/escena/src/vehiculos.js';

export const CAPTIONS = [];
export const FADES = [];
const P = [];
const pieza = (nombre, texto, build) => P.push({ nombre, texto, build });
const T = 0.5;   // el segundo de la foto
const nivel = { tilt: { centro: 0.48, ancho: 0.22, fuerza: 4 } };

pieza('formas base', 'caja(), cilindro(), esfera(), capsula(), cono()', ({ escenario }) => {
  const scene = escenario(), b = peana({ ancho: 3.6, fondo: 2.2 }); scene.add(b); const y = b.userData.alto;
  const xs = [-1.3, -0.65, 0, 0.65, 1.3];
  const f = [caja(0.45, 0.45, 0.45), cilindro(0.22, 0.6), esfera(0.25, { mat: 'acento' }), capsula(0.13, 0.7), cono(0.24, 0.6)];
  f.forEach((o, k) => { o.position.set(xs[k], y, k % 2 ? -0.3 : 0.2); scene.add(o); });
  const pl = placa(0.9, 0.5, { grosor: 0.04, mat: 'hueso' }); pl.position.set(0.4, y, 0.75); scene.add(pl);
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0, 0.3, 0], 1.56, { az: 20, elev: 30 })); scene.userData.foco(0, 0, 2.5); return nivel; } };
});
pieza('extruir y torno', 'extruir(silueta, fondo), torno(perfil)', ({ escenario }) => {
  const scene = escenario(), b = peana({ ancho: 3.2, fondo: 2 }); scene.add(b); const y = b.userData.alto;
  const fl = extruir([[-0.5, 0], [0.1, 0], [0.1, -0.12], [0.5, 0.2], [0.1, 0.52], [0.1, 0.4], [-0.5, 0.4]], 0.16, { mat: 'acento' }); fl.position.set(-0.75, y, 0.3); fl.rotation.x = 0; scene.add(fl);
  const est = []; for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.16 : 0.38; est.push([Math.cos(a) * r, Math.sin(a) * r + 0.38]); }
  const e = extruir(est, 0.12); e.position.set(-0.6, y, -0.45); scene.add(e);
  const jarron = torno([[0, 0], [0.16, 0], [0.24, 0.2], [0.18, 0.5], [0.1, 0.62], [0.12, 0.7], [0.0, 0.7]]); jarron.position.set(0.55, y, 0.25); scene.add(jarron);
  const botella = torno([[0, 0], [0.12, 0], [0.12, 0.45], [0.05, 0.6], [0.045, 0.78], [0, 0.78]], { mat: 'hueso' }); botella.position.set(1.05, y, -0.35); scene.add(botella);
  const t = tubo([[0.2, y + 0.02, -0.5], [0.4, y + 0.5, -0.6], [0.7, y + 0.1, -0.7], [0.9, y + 0.6, -0.5]], 0.03, { mat: 'gris' }); scene.add(t);
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0.1, 0.4, -0.05], 1.28, { az: 12, elev: 26 })); scene.userData.foco(0, 0, 2.2); return nivel; } };
});
pieza('materiales', "mat('blanco' | 'hueso' | 'gris' | 'balsa' | 'cristal' | 'acento')", ({ escenario }) => {
  const scene = escenario(), nombres = ['blanco', 'hueso', 'gris', 'balsa', 'cristal', 'acentoClaro', 'acento', 'contra'];
  const cajas = nombres.map((n, k) => { const o = caja(0.42, 0.42 + (k % 2) * 0.15, 0.42, { mat: n }); o.position.set((k % 4 - 1.5) * 0.8, 0, Math.floor(k / 4) * 1.0 - 0.5); scene.add(o); return o; });
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0, 0.3, 0], 1.4, { az: 0, elev: 34 })); scene.userData.foco(0, 0, 2.2); return nivel; },
    dibujaUI(g, lt, t, P2) { nombres.forEach((n, k) => { const o = cajas[k].position, s = P2(o.x, 0, o.z + 0.36); etiqueta(g, s.x, s.y + 24, n, 1, { tam: 34 }); }); } };
});
pieza('figuritas', "figurita({ color, pelo }).pose('senala')", ({ escenario }) => {
  const scene = escenario(), poses = ['quieto', 'senala', 'saluda', 'piensa', 'celebra'], pelos = [null, 'corto', 'mono', 'largo', 'corto'];
  const fs = poses.map((p, k) => { const f = figurita({ color: k === 1 ? 'acento' : 'blanco', pelo: pelos[k] }); f.pose(p); f.position.set((k - 2) * 0.72, 0, k % 2 ? -0.3 : 0.15); f.rotation.y = (k - 2) * -0.12; scene.add(f); return f; });
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0, 0.95, -0.05], 1.56, { az: 0, elev: 10 })); scene.userData.foco(0, 0, 2.5); return nivel; },
    dibujaUI(g, lt, t, P2) { poses.forEach((p, k) => { const o = fs[k].position, s = P2(o.x, 0, o.z + 0.3); etiqueta(g, s.x, s.y + 24, p, 1, { tam: 30 }); }); } };
});
pieza('andar y sentarse', "p.andar(fase), pose('teclea'), silla(), mesa()", ({ escenario }) => {
  const scene = escenario(), tr = trazado([[-1.6, 0.9], [0.2, 0.9]]);
  scene.add(cinta(tr, { color: COLOR.acento, ancho: 0.12, borde: 0.03 }));
  const an = figurita({ color: 'acento', pelo: 'corto' }); scene.add(an);
  const m = mesa({ ancho: 1.1, fondo: 0.65 }); m.position.set(0.5, 0, -0.45); scene.add(m);
  const s = silla(); s.position.set(0.5, 0, 0.12); s.rotation.y = Math.PI; scene.add(s);
  const se = figurita({ pelo: 'mono' }); se.pose('teclea'); se.position.set(0.5, 0, 0.08); se.rotation.y = Math.PI; scene.add(se);
  const pc = portatil({ ancho: 0.34 }); pc.position.set(0.5, 0.75, -0.42); scene.add(pc);
  pc.pantalla.pintar((g2, W) => { cabecera(g2, W, 'Notas'); filas(g2, W, 120, [{ texto: 'Lista' }, { texto: 'Ideas', marca: true }], 1); });
  const cam = camara(32);
  return { scene, camera: cam, update(lt) {
    const d = 0.4 + lt * 1.1, p = tr.en(d); an.position.set(p.x, 0, p.z); an.rotation.y = Math.PI / 2; an.andar(d / 0.7, 1);
    poner(cam, retrato([-0.3, 0.75, 0.2], 1.28, { az: 28, elev: 18 })); scene.userData.foco(-0.3, 0.2, 2.4); return nivel;
  } };
});
pieza('gente', 'gente(n, { columnas, destaca }).aparecer(t)', ({ escenario }) => {
  const scene = escenario(), gn = gente(20, { columnas: 5, paso: 0.6, destaca: [2, 9, 13, 16] }); scene.add(gn);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { gn.aparecer(lt, -1); poner(cam, retrato([0, 0.7, 0], 1.6, { az: 22, elev: 30 })); scene.userData.foco(0, 0, 2.6); return nivel; } };
});
pieza('habitación', 'habitacion({ ventana, puerta }) + muebles', ({ escenario }) => {
  const scene = escenario(), h = habitacion({ ancho: 4, fondo: 3.4, puerta: { z: 0.4, ancho: 0.9 } }); scene.add(h); const y = h.userData.suelo;
  const add = (o, x, z, r = 0) => { o.position.set(x, y, z); o.rotation.y = r; scene.add(o); return o; };
  add(mesa(), 0.6, -0.9); add(silla(), 0.6, -0.3, Math.PI); add(estanteria({ ancho: 0.9, alto: 1.7 }), -1.45, -1.3, Math.PI / 2);
  const l = add(lampara({ tipo: 'pie', encendida: 1 }), 1.6, -1.35); void l;
  add(planta(), -1.4, 0.9); const p = add(figurita({ color: 'acento', pelo: 'largo' }), -0.4, 0.2, 0.6); p.pose('saluda');
  const ta = taza(); ta.position.set(0.3, y + 0.75, -0.85); scene.add(ta);
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0, 0.9, 0], 2.32, { az: 32, elev: 30 })); scene.userData.foco(0, 0, 3.4); return { ...nivel, ao: { radio: 0.6 } }; } };
});
pieza('casa, edificio, árbol', 'casa(), edificio({ pisos }), arbol({ tipo })', ({ escenario }) => {
  const scene = escenario(), b = peana({ ancho: 4.2, fondo: 3 }); scene.add(b); const y = b.userData.alto;
  const add = (o, x, z, r = 0) => { o.position.set(x, y, z); o.rotation.y = r; scene.add(o); return o; };
  add(casa(), -1.1, 0.3, 0.3); add(edificio({ pisos: 7 }), 0.9, -0.5); add(edificio({ pisos: 4, ancho: 0.9, color: 'hueso' }), 1.3, 0.8);
  add(arbol(), -0.1, 0.9); add(arbol({ tipo: 'cono', alto: 1.3 }), -1.7, -0.8); add(arbol({ alto: 1.1 }), 0.1, -1.0);
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0, 0.9, 0], 2.08, { az: 25, elev: 30 })); scene.userData.foco(0, 0, 3); return nivel; } };
});
pieza('móvil con app', 'movil({ escala }).pantalla.pintar()', ({ escenario }) => {
  const scene = escenario({ fondo: 'azul' }), m = movil({ escala: 9 }); scene.add(m); m.rotation.y = -0.25;
  m.pantalla.pintar((g2, W, H) => { cabecera(g2, W, 'Pedidos'); filas(g2, W, 120, [{ texto: 'En camino', sub: 'hoy', marca: true }, { texto: 'Entregado', sub: 'ayer' }, { texto: 'Entregado', sub: 'lunes' }], 1, { alto: 110 }); boton(g2, 40, H - 150, W - 80, 90, 'Seguir', { pulsado: 1 }); });
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0, 0.7, 0], 0.62, { az: 14, elev: 12 })); scene.userData.foco(0, 0, 1.2); return { tilt: { fuerza: 0 }, ao: { radio: 0.2 } }; } };
});
pieza('portátil y monitor', 'portatil(), monitor(), codigo(), grafica()', ({ escenario }) => {
  const scene = escenario({ fondo: 'noche' }), m = mesa({ ancho: 1.6, fondo: 0.8 }); scene.add(m);
  const mo = monitor({ ancho: 0.62 }); mo.position.set(0.25, 0.75, -0.15); scene.add(mo);
  mo.pantalla.pintar((g2, W, H) => { cabecera(g2, W, 'Ventas'); grafica(g2, 60, 140, W - 120, H - 230, [3, 5, 4, 7, 6, 9], 1, { destaca: 5 }); });
  const pc = portatil({ ancho: 0.38 }); pc.position.set(-0.45, 0.75, 0.05); pc.rotation.y = 0.35; scene.add(pc);
  pc.pantalla.pintar((g2, W) => { g2.fillStyle = '#10151d'; g2.fillRect(0, 0, W, 999); codigo(g2, 30, 60, ['$ instalar', 'listo en 3 s', '$ probar', 'todo bien'], 1, { color: '#e7ecf3', tam: 32 }); });
  const l = lampara({ tipo: 'mesa', encendida: 1 }); l.position.set(0.68, 0.75, 0.15); scene.add(l);
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0, 0.95, 0], 0.76, { az: 12, elev: 16 })); scene.userData.foco(0, 0, 1.5); return { tilt: { centro: 0.5, ancho: 0.2, fuerza: 4 }, bloom: 0.45, ao: { radio: 0.25 } }; } };
});
pieza('chat y puntero', 'burbuja(), progreso(), puntero()', ({ escenario }) => {
  const scene = escenario(), m = movil({ escala: 9 }); scene.add(m); m.rotation.y = 0.2;
  m.pantalla.pintar((g2, W, H) => { cabecera(g2, W, 'Ana'); let y = 130; y += burbuja(g2, 26, y, W - 120, '¿Te llega hoy?') + 18; y += burbuja(g2, 94, y, W - 120, 'Sí, por la tarde', { mio: true }) + 18; progreso(g2, 40, H - 120, W - 80, 0.7); puntero(g2, W * 0.6, H * 0.6, { clic: 0.4 }); });
  const f = figurita({ color: 'acento', pelo: 'corto' }); f.scale.setScalar(0.62); f.position.set(-0.55, 0, 0.25); f.pose('piensa'); scene.add(f);
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([-0.15, 0.7, 0.1], 0.72, { az: 8, elev: 12 })); scene.userData.foco(0, 0, 1.4); return { tilt: { fuerza: 0 }, ao: { radio: 0.2 } }; } };
});
pieza('máquina y flujo', 'maquina(), engranaje(), flujo(camino)', ({ escenario }) => {
  const scene = escenario(), mq = maquina(); scene.add(mq);
  const entra = flecha3d([-2.1, 0.02, 0.2], [mq.entrada[0], mq.entrada[1], 0], { alto: 1.2, grosor: 0.035 }); scene.add(entra);
  const tr = trazado([[0.95, 0.12], [2.4, 0.12]]); scene.add(cinta(tr, { color: COLOR.acentoClaro, ancho: 0.24, borde: 0.03 }));
  const fl = flujo(tr, { n: 4, hueco: 0.4, vel: 0.5, forma: 'caja', tam: 0.18, color: COLOR.acento }); scene.add(fl);
  const fe = flujo(entra, { n: 3, hueco: 0.6, vel: 0.9, forma: 'bola', tam: 0.14 }); scene.add(fe);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { mq.update(lt, 1); fl.update(lt + 2); fe.update(lt + 1); poner(cam, retrato([0.1, 0.6, 0.1], 1.56, { az: 24, elev: 22 })); scene.userData.foco(0, 0, 2.6); return nivel; } };
});
pieza('flechas 3D y pasos', 'flecha3d(a, b).crecer(u), paso(g, x, y, n)', ({ escenario }) => {
  const scene = escenario(), xs = [-1.2, 0, 1.2], objs = [paquete({ cinta: 'acento' }), engranaje({ r: 0.25 }), bombilla({ alto: 0.42 })];
  const peanas = xs.map((x, k) => { const p = cilindro(0.38, 0.12, { mat: k === 2 ? 'acentoClaro' : 'hueso' }); p.position.set(x, 0, 0); scene.add(p); objs[k].position.set(x, 0.12, 0); scene.add(objs[k]); return p; });
  objs[2].encender(1);
  const f1 = flecha3d([-0.85, 0.35, 0], [-0.35, 0.35, 0], { alto: 0.35 }), f2 = flecha3d([0.35, 0.35, 0], [0.85, 0.35, 0], { alto: 0.35 }); scene.add(f1, f2);
  const cam = camara(32);
  return { scene, camera: cam, update() { f1.crecer(1); f2.crecer(0.7); poner(cam, retrato([0, 0.3, 0], 1.28, { az: 0, elev: 20 })); scene.userData.foco(0, 0, 2); return { ...nivel, bloom: 0.5 }; },
    dibujaUI(g, lt, t, P2) { xs.forEach((x, k) => { const s = P2(x, 0, 0.55); paso(g, s.x, s.y + 40, k + 1, 1, { activo: k === 2 }); }); void peanas; } };
});
pieza('camino y marcas', 'trazado(), cinta(), cabeza(), chincheta(), anillo()', ({ escenario }) => {
  const scene = escenario(), b = peana({ ancho: 3.4, fondo: 3 }); scene.add(b); const y = b.userData.alto;
  const tr = trazado([[-1.3, 1.1], [-1.3, 0], [0.2, 0], [0.2, -1.0], [1.2, -1.0]], { radio: 0.3 });
  const ci = cinta(tr, { color: COLOR.acento, ancho: 0.12, borde: 0.035, y: y + 0.004 }); scene.add(ci);
  const pu = cabeza(COLOR.acento, 0.3, y + 0.004); scene.add(pu);
  const pin = chincheta({ tam: 0.32 }); const f = tr.en(tr.largo); pin.position.set(f.x, y, f.z); scene.add(pin);
  const an = anillo({ r: 0.32 }); an.position.set(-1.3, y, 1.1); scene.add(an);
  for (const [x, z] of [[-0.6, -0.7], [0.9, 0.6], [-0.4, 0.8]]) { const c = caja(0.5, 0.35 + Math.abs(x) * 0.3, 0.5); c.position.set(x, y, z); scene.add(c); }
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { const d = tr.largo * 0.8; ci.tramo(0, d); pu.poner(tr, d, lt); pin.caer(2, 2); pin.mira(cam); an.late(lt, 0); poner(cam, retrato([0, 0.2, 0], 1.52, { az: 20, elev: 48 })); scene.userData.foco(0, 0, 2.4); return nivel; } };
});
pieza('barras y cifra', 'barras(valores, { destaca }), cifra()', ({ escenario }) => {
  const scene = escenario(), br = barras([2, 3, 2.5, 4, 6], { destaca: 4, altoMax: 1.6 }); scene.add(br);
  const cam = camara(32);
  return { scene, camera: cam, update() { br.crecer(1); poner(cam, retrato([0, 0.75, 0], 1.4, { az: 18, elev: 16 })); scene.userData.foco(0, 0, 2.2); return nivel; },
    dibujaUI(g, lt, t, P2) { const c = br.cima(4), s = P2(...c); cifra(g, s.x, s.y - 90, { texto: '×3', sub: 'que al principio' }, 1); } };
});
pieza('cubos y pila', 'cubos(100, { destaca }), pila(n)', ({ escenario }) => {
  const scene = escenario(), cu = cubos(100, { destaca: Array.from({ length: 12 }, (_, k) => k) }); cu.position.set(-0.4, 0, 0); scene.add(cu);
  const pl = pila(9, { tam: 0.36, acento: 'acento' }); pl.position.set(1.35, 0, 0.2); scene.add(pl);
  const pl2 = pila(4, { tam: 0.36 }); pl2.position.set(1.4, 0, -0.45); scene.add(pl2);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { cu.aparecer(lt, -3); pl.subir(9); pl2.subir(4); poner(cam, retrato([0.3, 0.2, 0], 1.28, { az: 20, elev: 40 })); scene.userData.foco(0, 0, 2.2); return nivel; } };
});
pieza('quesito', 'quesito([0,25, 0,75]).sacar(u)', ({ escenario }) => {
  const scene = escenario({ fondo: 'azul' }), q = quesito([0.3, 0.7], { radio: 0.9 }); scene.add(q);
  const cam = camara(32);
  return { scene, camera: cam, update() { q.sacar(1); poner(cam, retrato([0, 0.2, 0], 0.92, { az: 30, elev: 38 })); scene.userData.foco(0, 0, 1.6); return nivel; },
    dibujaUI(g, lt, t, P2) { const s = P2(0.5, 0.5, 0.5); tarjeta(g, s.x, s.y - 30, { titulo: 'Casi un tercio', linea: 'la parte que importa' }, 1); } };
});
pieza('capa 2D', 'tarjeta(), aviso({ tachado }), globo(), guia()', ({ escenario }) => {
  const scene = escenario(), f = figurita({ pelo: 'corto' }); f.position.set(-0.35, 0, 0); f.pose('senala'); f.rotation.y = 0.5; scene.add(f);
  const pq = paquete(); pq.position.set(0.6, 0, -0.1); scene.add(pq);
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retrato([0.1, 0.8, 0], 1.0, { az: 10, elev: 12 })); scene.userData.foco(0, 0, 1.8); return nivel; },
    dibujaUI(g, lt, t, P2) {
      const c = P2(-0.35, 1.85, 0); globo(g, c.x, c.y, '¡Aquí!', 1);
      const p = P2(0.6, 0.3, 0.1); guia(g, p, { x: 860, y: p.y - 180 }, 'La caja', 1);
      aviso(g, 540, 600, { texto: 'Por la izquierda', icono: 'izquierda', tachado: 1 }, 1);
      aviso(g, 540, 780, { texto: 'A la derecha', icono: 'derecha', color: CSS.bien }, 1);
      tarjeta(g, 300, 1320, { titulo: '2 min', linea: 'esperando', icono: icReloj }, 1);
    } };
});
pieza('fondo noche', "escenario({ fondo: 'noche' }), bombilla().encender()", ({ escenario }) => {
  const scene = escenario({ fondo: 'noche' }), b = peana({ ancho: 2.4, fondo: 2 }); scene.add(b); const y = b.userData.alto;
  const bo = bombilla({ alto: 0.9 }); bo.position.set(0, y, 0); scene.add(bo);
  const gn = gente(3, { columnas: 3, paso: 0.55, semilla: 8 }); gn.scale.setScalar(0.5); gn.position.set(0, y, 0.7); scene.add(gn);
  const d = destello({ color: 0x8fb8ff, tam: 2.4 }); d.position.set(0, y + 0.62, 0); scene.add(d);
  const cam = camara(32);
  return { scene, camera: cam, update() { bo.encender(1); poner(cam, retrato([0, 0.55, 0.2], 1.0, { az: 15, elev: 18 })); scene.userData.foco(0, 0, 1.8); return { ...nivel, bloom: 0.9 }; } };
});
pieza('cámara a ras de suelo', 'retrato(..., { elev: 4 }) + tilt fuerte', ({ escenario }) => {
  const scene = escenario({ fondo: 'tarde' }), gn = gente(12, { columnas: 4, paso: 0.9, semilla: 5, destaca: [9] }); gn.position.z = -1.2; scene.add(gn);
  for (const [x, z] of [[-2, -2], [1.8, -2.6], [0.4, -3.4]]) { const e = edificio({ pisos: 8, ancho: 1.3, fondo: 1.3 }); e.position.set(x, 0, z); scene.add(e); }
  const cam = camara(36);
  return { scene, camera: cam, update() { poner(cam, { pos: [0.5, 0.55, 4.6], mira: [0, 1.0, -1.2] }); scene.userData.foco(0, -1.5, 4); return { tilt: { centro: 0.47, ancho: 0.1, fuerza: 9 } }; } };
});
pieza('ciudad (del ejemplo)', 'ejemplo/giros-izquierda: ciudad(), vehiculo()', ({ escenario }) => {
  const scene = escenario({ fondo: 'dia', suelo: false, niebla: [60, 190] }), c = ciudad({ semilla: 7, nx: 10, nz: 14 }); scene.add(c.grupo);
  const v = vehiculo('furgoneta', { color: COLOR.acento }); const n = c.nodo(5, 7); v.position.set(n[0] + 0.33, 0, n[1] + 1.4); scene.add(v);
  const cam = camara(42);
  return { scene, camera: cam, update() { poner(cam, pajaro([n[0], n[1]], 14, { elev: 48, az: 30 })); scene.userData.foco(n[0], n[1], 12); return { tilt: { centro: 0.5, ancho: 0.15, fuerza: 7 }, ao: { radio: 0.4 } }; } };
});


// ---------------- piezas añadidas tras la primera prueba de usuario ----------------
pieza('recipientes con líquido', "recipiente({ forma, nivel }).llenar(k)", ({ escenario }) => {
  const scene = escenario(), b = peana({ ancho: 2.6, fondo: 1.6 }); scene.add(b); const y = b.userData.alto;
  const formas = [['vaso', 0.62, 0.7], ['botella', 0.8, 0.45], ['jarra', 0.6, 0.55], ['cuenco', 0.32, 0.6]];
  const rs = formas.map(([f, alto, n], k) => { const r = recipiente({ forma: f, alto, nivel: n, radio: f === 'cuenco' ? 0.34 : undefined }); r.position.set((k - 1.5) * 0.6, y, k % 2 ? -0.25 : 0.2); scene.add(r); return r; });
  // un cubo opaco dentro del vaso: se ve a través del cristal y del agua
  const cu = caja(0.16, 0.15, 0.16, { r: 0.03, mat: 'acento' }); cu.position.set(rs[0].position.x, y + rs[0].userData.superficie() - 0.11, rs[0].position.z); cu.rotation.y = 0.5; scene.add(cu);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { rs[2].llenar(0.2 + 0.5 * lt); poner(cam, retratoVarios(rs, { az: 48, elev: 16 })); scene.userData.foco(0, 0, 2); return nivel; },
    dibujaUI(g, lt, t, P2) { formas.forEach(([f], k) => { const o = rs[k].position, s = P2(o.x, y, o.z + 0.3); etiqueta(g, s.x, s.y + 34, f, 1, { tam: 32 }); }); } };
});
pieza('balanza', "balanza().inclinar(k), .encima('I')", ({ escenario }) => {
  const scene = escenario(), b = peana({ ancho: 2.6, fondo: 1.4 }); scene.add(b); const y = b.userData.alto;
  const bz = balanza({ brazo: 1.6, alto: 0.9 }); bz.position.y = y; scene.add(bz);
  const pesa = caja(0.34, 0.34, 0.34, { r: 0.05, mat: 'acento' }), pluma = caja(0.3, 0.12, 0.3, { r: 0.04 });
  scene.add(pesa, pluma);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) {
      bz.inclinar(0.6 + 0.2 * lt); const i = bz.encima('I'), d = bz.encima('D');
      pluma.position.set(...i); pesa.position.set(...d);
      poner(cam, retratoVarios([bz, pesa, pluma], { az: 42, elev: 14 })); scene.userData.foco(0, 0, 2); return nivel; },
    dibujaUI(g, lt, t, P2) { const r1 = cajaDe(bz, P2); const a = P2(pesa.position.x, pesa.position.y + 0.34, 0); rotulo(g, a, 'pesa más', 1, { evita: [] }); void r1; } };
});
pieza('moneda', "moneda({ color }).deCanto(k)", ({ escenario }) => {
  const scene = escenario({ fondo: 'azul' });
  const m1 = moneda({ color: 'acento', radio: 0.3 }); m1.deCanto(1); m1.position.set(-0.25, 0, 0); m1.rotation.y = 0.5; scene.add(m1);
  const m2 = moneda({ color: 'blanco', radio: 0.3 }); m2.position.set(0.42, 0, 0.35); m2.rotation.y = 0.3; scene.add(m2);
  const m3 = moneda({ color: 'blanco', radio: 0.3 }); m3.deCanto(1); m3.position.set(0.55, 0, -0.35); m3.rotation.y = -0.4; scene.add(m3);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { m1.rotation.y = 0.4 + lt * 0.6; poner(cam, retratoVarios([m1, m2, m3], { az: 10, elev: 22 })); scene.userData.foco(0, 0, 1.2); return { ...nivel, ao: { radio: 0.2 } }; } };
});
pieza('monedas en torres', "monedas(365, { porTorre, columnas }).caer(t, a, b)", ({ escenario }) => {
  const scene = escenario({ fondo: 'azul' });
  const ms = monedas(120, { porTorre: 12, columnas: 5, radio: 0.12, destaca: [0] }); scene.add(ms);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { ms.caer(lt, 0, 0.45); poner(cam, retrato([0, 0.2, 0], 0.62, { az: 28 + lt * 5, elev: 16 })); scene.userData.foco(0, 0, 1.4); return { tilt: { centro: 0.5, ancho: 0.2, fuerza: 4 }, ao: { radio: 0.18 } }; } };
});
pieza('teclado y ratón', "teclado().escribir(t, a, b), raton()", ({ escenario }) => {
  const scene = escenario(), m = mesa({ ancho: 1.1, fondo: 0.6 }); scene.add(m); const y = m.userData.encima;
  const k = teclado({ ancho: 0.46 }); k.position.set(-0.08, y, 0.05); scene.add(k);
  const r = raton({ boton: 'acento' }); r.position.set(0.3, y, 0.08); r.rotation.y = -0.15; scene.add(r);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { k.escribir(lt, 0, 1); k.pulsar(k.intro, 1); k.encenderIntro(1); poner(cam, retratoVarios([k, r], { az: 62, elev: 30 })); scene.userData.foco(0, 0, 1); return { tilt: { centro: 0.5, ancho: 0.22, fuerza: 3 }, ao: { radio: 0.12 } }; } };
});
pieza('estantería por piezas', "estanteria().montar(u), .piezas", ({ escenario }) => {
  const scene = escenario(), b = peana({ ancho: 2.4, fondo: 1.4 }); scene.add(b); const y = b.userData.alto;
  const e1 = estanteria({ ancho: 0.8, alto: 1.4 }); e1.position.set(-0.55, y, -0.1); scene.add(e1);
  const e2 = estanteria({ ancho: 0.8, alto: 1.4 }); e2.position.set(0.5, y, -0.1); scene.add(e2);
  const p = figurita({ color: 'acento', pelo: 'corto' }); p.position.set(0.05, y, 0.4); p.rotation.y = 0.6; scene.add(p);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) { e1.montar(0.55); e2.montar(1); p.pose('encoge'); poner(cam, retratoVarios([e1, e2, p], { az: 18, elev: 16 })); scene.userData.foco(0, 0, 2); return nivel; },
    dibujaUI(g, lt, t, P2) { etiqueta(g, P2(-0.55, y, 0.3).x, P2(-0.55, y, 0.3).y + 36, 'montar(0,55)', 1, { tam: 30 }); etiqueta(g, P2(0.5, y, 0.3).x, P2(0.5, y, 0.3).y + 36, 'montar(1)', 1, { tam: 30 }); } };
});
pieza('terminal en el estudio', "pantalla(..., { fondo }) + terminal()", ({ escenario }) => {
  const scene = escenario(), m = mesa({ ancho: 1.2, fondo: 0.7 }); scene.add(m); const y = m.userData.encima;
  const mon = monitor({ ancho: 0.62, px: 1000 }); mon.position.set(0, y, -0.12); scene.add(mon);
  const k = teclado({ ancho: 0.44 }); k.position.set(0, y, 0.18); scene.add(k);
  const cam = camara(32);
  return { scene, camera: cam, update(lt) {
      mon.pantalla.pintar((g, W, H) => terminal(g, W, H, [{ texto: 'ordena las fotos', k: 1 }, { tipo: 'tarea', texto: 'leer', k: 1, hecho: 1 }, { tipo: 'tarea', texto: 'agrupar', k: 1, hecho: 1 }, { tipo: 'tarea', texto: 'guardar', k: 1, hecho: 0 }, { tipo: 'barra', k: 0.7 }], { titulo: 'terminal' }));
      poner(cam, retratoVarios([mon, k], { az: 12 + lt * 4, elev: 16 })); scene.userData.foco(0, 0, 1.2); return { tilt: { centro: 0.5, ancho: 0.22, fuerza: 2 }, ao: { radio: 0.15 } }; } };
});
pieza('poses nuevas', "pose('celebra' | 'encoge' | 'manosCabeza')", ({ escenario }) => {
  const scene = escenario(), poses = ['celebra', 'encoge', 'manosCabeza'];
  const fs = poses.map((n, k) => { const f = figurita({ color: k === 0 ? 'acento' : 'blanco', pelo: ['corto', 'mono', 'largo'][k] }); f.pose(n); f.position.set((k - 1) * 0.85, 0, 0); f.rotation.y = (k - 1) * -0.35 + 0.35; scene.add(f); return f; });
  const cam = camara(32);
  return { scene, camera: cam, update() { poner(cam, retratoVarios(fs, { az: 10, elev: 8 })); scene.userData.foco(0, 0, 2); return nivel; },
    dibujaUI(g, lt, t, P2) { poses.forEach((p, k) => { const o = fs[k].position, s = P2(o.x, 0, o.z + 0.3); etiqueta(g, s.x, s.y + 30, p, 1, { tam: 30 }); }); } };
});

let t0 = 0;
export const SHOTS = P.map((p) => { const s = { start: t0, end: t0 + 1, build: p.build, nombre: p.nombre, texto: p.texto }; t0 += 1; return s; });
export const DURATION = t0;
void [grupo, medida, chinchetas, mat, icCheck, icPersona, icRayo, orbita, engranaje, T];
