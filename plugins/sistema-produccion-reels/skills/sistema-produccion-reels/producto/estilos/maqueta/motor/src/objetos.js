// Cosas de todos los días hechas con las formas base (formas.js). No son un catálogo: son el modelo de CÓMO se hace
// una cosa nueva en este look. Cada una se construye en pocas piezas blancas, con una separación en hueso o gris donde
// hace falta leer las partes, y deja un sitio claro para el acento (lo que se enciende, lo que se toca).
// Todas salen apoyadas en y = 0, mirando a +z, a su tamaño real en metros; con escala se agrandan para un primer plano.
//
//   Muebles y casa: mesa, silla, estanteria (por piezas, con montar), lampara, planta, taza, habitacion
//   Edificios y exterior: casa, edificio, arbol
//   Aparatos: movil, portatil, monitor (con su pantalla de pantallas.js), teclado, raton, bombilla
//   Máquinas: engranaje, maquina (cómo se compone una máquina con cajas, tubos y engranajes)
//   Medir y contener: recipiente (vaso, botella, jarra o bote de cristal con su líquido), balanza (platos sobre postes)
//   Cosas sueltas: paquete  (la moneda y las monedas están en datos.js)
import * as THREE from 'three';
import { caja, cilindro, esfera, cono, placa, extruir, torno, tubo, grupo, malla } from './formas.js';
import { mat, matPropio } from './materiales.js';
import { back, clamp, easeOut, azar } from './anim.js';
import { pantalla } from './pantallas.js';

const en = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// ---------------- muebles y casa ----------------
export function mesa({ ancho = 1.2, fondo = 0.7, alto = 0.75, grosor = 0.04, tablero = 'blanco' } = {}) {
  const g = grupo(en(placa(ancho, fondo, { grosor, mat: tablero }), 0, alto - grosor, 0));
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.add(en(caja(0.045, alto - grosor, 0.045, { r: 0.01 }), sx * (ancho / 2 - 0.07), 0, sz * (fondo / 2 - 0.07)));
  g.userData.encima = alto;            // lo que va sobre la mesa, a esta y
  return g;
}
export function silla({ asiento = 0.45, ancho = 0.44 } = {}) {
  const g = grupo(en(placa(ancho, ancho, { grosor: 0.035 }), 0, asiento - 0.035, 0));
  g.add(en(caja(ancho, 0.42, 0.035, { r: 0.012 }), 0, asiento, -ancho / 2 + 0.02));
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.add(en(caja(0.032, asiento - 0.035, 0.032, { r: 0.008 }), sx * (ancho / 2 - 0.04), 0, sz * (ancho / 2 - 0.04)));
  g.userData.asiento = asiento;
  return g;
}
// una estantería hecha de piezas sueltas (dos laterales, el fondo y las baldas), para poder montarla, desmontarla o
// romperla. e.piezas = { lateralI, lateralD, fondo, baldas: [...] } (cada una en su sitio de casa); e.montar(u): de 0
// (todo en el suelo, sin montar) a 1 (montada), pieza a pieza; e.montar(1 - u) la desmonta. userData.baldas: la y de
// encima de cada balda (para poner cosas).
export function estanteria({ ancho = 1, alto = 1.8, fondo = 0.32, baldas = 5 } = {}) {
  const g = new THREE.Group(), e = 0.025;
  const lateralI = en(caja(e, alto, fondo, { r: 0.004 }), -ancho / 2 + e / 2, 0, 0), lateralD = en(caja(e, alto, fondo, { r: 0.004 }), ancho / 2 - e / 2, 0, 0);
  const fondoE = en(caja(ancho, alto, 0.01, { r: 0.003, mat: 'hueso' }), 0, 0, -fondo / 2 + 0.005);
  g.add(lateralI, lateralD, fondoE);
  g.userData.baldas = [];
  const bs = [];
  for (let k = 0; k < baldas; k++) { const y = 0.04 + k * (alto - 0.06) / (baldas - 1); const b = en(caja(ancho - e * 2, e, fondo, { r: 0.004 }), 0, y - e / 2, 0); g.add(b); bs.push(b); g.userData.baldas.push(y + e / 2); }
  g.piezas = { lateralI, lateralD, fondo: fondoE, baldas: bs };
  const orden = [lateralI, lateralD, fondoE, ...bs], casa0 = orden.map((o) => o.position.clone());
  g.montar = (u) => {
    const n = orden.length;
    orden.forEach((o, i) => {
      const k = clamp(u * (n * 0.6 + 0.4) - i * 0.6);   // cada pieza empieza cuando la anterior va por la mitad
      o.position.copy(casa0[i]); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.visible = k > 0;
      if (o === lateralI || o === lateralD) o.rotation.z = (1 - back(k, 1.3)) * (o === lateralI ? 1.5 : -1.5);   // se levanta
      else if (o === fondoE) o.scale.y = Math.max(0.001, easeOut(k));
      else o.position.y = casa0[i].y + (1 - easeOut(k)) * 0.45;                                                   // cae a su sitio
    });
  };
  return g;
}
// lámpara de pie (tipo 'pie') o de mesa ('mesa'); encendida de 0 a 1 enciende la pantalla con el acento cálido
export function lampara({ tipo = 'pie', encendida = 0 } = {}) {
  const alto = tipo === 'pie' ? 1.55 : 0.48, g = new THREE.Group();
  g.add(cilindro(tipo === 'pie' ? 0.16 : 0.09, 0.025));
  g.add(cilindro(0.012, alto - 0.12, { lados: 12 }));
  const r = tipo === 'pie' ? 0.2 : 0.12, luz = mat('blanco').clone();
  const pant = torno([[r, 0], [r * 0.62, r * 0.95], [r * 0.6, r * 0.95], [r * 0.98, 0.002]], { mat: luz, lados: 40 }); pant.material.side = THREE.DoubleSide; pant.position.y = alto - 0.18; g.add(pant);
  g.encender = (k) => { luz.emissive.set(0xffd9a0); luz.emissiveIntensity = 0.9 * k; };
  g.encender(encendida);
  return g;
}
export function planta({ alto = 0.9, maceta = 'hueso' } = {}) {
  const g = new THREE.Group(), m = alto * 0.3;
  g.add(torno([[0, 0], [m * 0.38, 0], [m * 0.5, m], [m * 0.54, m], [m * 0.54, m * 1.04], [0, m * 1.04]], { mat: maceta }));
  const hojas = [[0, 0.62, 0, 0.2], [-0.1, 0.48, 0.05, 0.15], [0.11, 0.52, -0.04, 0.16], [0.03, 0.82, 0.02, 0.14]];
  for (const [x, y, z, r] of hojas) { const b = esfera(r * alto, { lados: 28 }); b.scale.set(1, 1.25, 1); b.position.set(x * alto, (y - r) * alto, z * alto); g.add(b); }
  g.add(en(cilindro(0.012, alto * 0.55, { lados: 8, mat: 'balsa' }), 0, m, 0));
  return g;
}
export function taza({ alto = 0.1 } = {}) {
  const r = alto * 0.42, g = grupo(torno([[0, 0], [r * 0.92, 0], [r, alto * 0.1], [r, alto], [r * 0.9, alto], [r * 0.9, alto * 0.12], [0, alto * 0.12]], { lados: 40 }));
  g.add(tubo([[r * 0.95, alto * 0.78, 0], [r * 1.55, alto * 0.7, 0], [r * 1.55, alto * 0.32, 0], [r * 0.95, alto * 0.28, 0]], alto * 0.06));
  return g;
}
// una habitación abierta como una maqueta: el suelo y dos paredes (fondo y a la izquierda), con una ventana y una
// puerta si se piden. Lo de dentro se coloca sobre el suelo (y = suelo). La cámara la mira desde el lado abierto.
//   ventana: { x, ancho, alto, y } en la pared del fondo; puerta: { z, ancho } en la pared de la izquierda
export function habitacion({ ancho = 4, fondo = 3.5, alto = 2.5, grosor = 0.12, suelo = 'balsa', ventana = { x: 0.6, ancho: 1.2, alto: 1.1, y: 0.95 }, puerta = null } = {}) {
  const g = new THREE.Group(), sg = 0.08;
  g.add(caja(ancho + grosor, sg, fondo + grosor, { r: 0.01, mat: suelo === 'balsa' ? 'balsa' : 'blanco' }));
  g.add(en(placa(ancho - 0.02, fondo - 0.02, { grosor: 0.012, mat: suelo === 'balsa' ? 'hueso' : 'blanco' }), grosor / 2, sg, grosor / 2));
  // la pared del fondo, con su ventana como hueco
  const hw = ancho / 2 + grosor / 2;
  const huecos = ventana ? [[[ventana.x - ventana.ancho / 2, ventana.y], [ventana.x + ventana.ancho / 2, ventana.y], [ventana.x + ventana.ancho / 2, ventana.y + ventana.alto], [ventana.x - ventana.ancho / 2, ventana.y + ventana.alto]]] : [];
  const fondoP = extruir([[-hw, 0], [hw, 0], [hw, alto], [-hw, alto]], grosor, { huecos, bisel: 0.006 });
  fondoP.position.set(0, sg, -fondo / 2); g.add(fondoP);
  if (ventana) {
    const v = en(caja(ventana.ancho, 0.03, grosor + 0.06, { r: 0.008 }), ventana.x, sg + ventana.y - 0.03, -fondo / 2); g.add(v);
    const cr = malla(new THREE.PlaneGeometry(ventana.ancho, ventana.alto), mat('cristal')); cr.position.set(ventana.x, sg + ventana.y + ventana.alto / 2, -fondo / 2); g.add(cr);
  }
  const hd = fondo / 2 + grosor / 2;
  const huecosP = puerta ? [[[(puerta.z ?? 0.6) - puerta.ancho / 2, 0.001], [(puerta.z ?? 0.6) + puerta.ancho / 2, 0.001], [(puerta.z ?? 0.6) + puerta.ancho / 2, 2.05], [(puerta.z ?? 0.6) - puerta.ancho / 2, 2.05]]] : [];
  const izq = extruir([[-hd, 0], [hd, 0], [hd, alto], [-hd, alto]], grosor, { huecos: huecosP, bisel: 0.006 });
  izq.rotation.y = Math.PI / 2; izq.position.set(-ancho / 2, sg, 0); g.add(izq);
  g.userData.suelo = sg + 0.012;
  g.userData.medida = { ancho, fondo, alto };
  return g;
}

// ---------------- edificios y exterior ----------------
// una casa de tejado a dos aguas: la silueta extruida, con la puerta y las ventanas hundidas
export function casa({ ancho = 1.4, fondo = 1.6, alto = 1, tejado = 0.6, ventanas = 2, color = 'blanco' } = {}) {
  const g = new THREE.Group(), w = ancho / 2;
  g.add(extruir([[-w, 0], [w, 0], [w, alto], [0, alto + tejado], [-w, alto]], fondo, { bisel: 0.015, mat: color }));
  // el tejado: dos placas un poco más grandes, en hueso
  const largoT = Math.hypot(w, tejado) + 0.08, ang = Math.atan2(tejado, w);
  for (const s of [1, -1]) { const t = placa(largoT, fondo + 0.12, { grosor: 0.04, mat: 'hueso' }); t.position.set(s * w / 2, alto + tejado / 2 - 0.02, 0); t.rotation.z = -s * ang; g.add(t); }
  g.add(en(caja(0.26, 0.5, 0.03, { r: 0.008, mat: 'hueso' }), 0, 0, fondo / 2));
  for (let k = 0; k < ventanas; k++) { const x = (k - (ventanas - 1) / 2) * ancho * 0.55; if (Math.abs(x) < 0.2) continue; g.add(en(caja(0.24, 0.24, 0.025, { r: 0.006, mat: 'cristal' }), x, alto * 0.48, fondo / 2)); }
  return g;
}
// un edificio moderno: el bloque, la línea de cada forjado y las bandas de ventana en cristal
export function edificio({ ancho = 1.2, fondo = 1.2, pisos = 6, altoPiso = 0.34, color = 'blanco' } = {}) {
  const g = new THREE.Group(), alto = pisos * altoPiso;
  g.add(caja(ancho * 0.97, alto, fondo * 0.97, { r: 0.01, mat: color }));
  for (let k = 1; k <= pisos; k++) g.add(en(caja(ancho, 0.035, fondo, { r: 0.006, mat: color }), 0, k * altoPiso - 0.035, 0));
  for (let k = 0; k < pisos; k++) {
    const y = k * altoPiso + altoPiso * 0.28;
    g.add(en(caja(ancho * 0.84, altoPiso * 0.42, fondo * 0.985, { r: 0.004, mat: 'cristal' }), 0, y, 0));
    g.add(en(caja(ancho * 0.985, altoPiso * 0.42, fondo * 0.84, { r: 0.004, mat: 'cristal' }), 0, y, 0));
  }
  g.userData.alto = alto;
  return g;
}
// un árbol de maqueta: palo de balsa y copa blanca (bola, o cono para un abeto)
export function arbol({ alto = 1.6, tipo = 'bola', copa = 'blanco' } = {}) {
  const g = new THREE.Group();
  g.add(cilindro(alto * 0.022, alto * 0.55, { arriba: alto * 0.016, lados: 10, mat: 'balsa' }));
  if (tipo === 'cono') g.add(en(cono(alto * 0.24, alto * 0.75, { mat: copa }), 0, alto * 0.25, 0));
  else { const b = esfera(alto * 0.27, { mat: copa }); b.position.y = alto * 0.4; g.add(b); }
  return g;
}

// ---------------- aparatos ----------------
// un móvil de pie, la pantalla hacia +z. escala: para un primer plano (3 a 8). Su pantalla: m.pantalla.pintar(...)
export function movil({ escala = 1, px = 420 } = {}) {
  const g = new THREE.Group(), w = 0.075, h = 0.155, d = 0.009;
  g.add(caja(w, h, d, { r: 0.0042, mat: 'blanco' }));
  const marco = caja(w - 0.003, h - 0.003, 0.001, { r: 0.0012, mat: 'tinta' }); marco.position.set(0, 0.0015, d / 2); g.add(marco);
  const s = pantalla(w - 0.008, h - 0.012, { px }); s.position.set(0, h / 2, d / 2 + 0.0016); g.add(s);
  g.add(en(caja(0.012, 0.002, 0.003, { r: 0.0008, mat: 'tinta' }), 0, h - 0.01, d / 2 + 0.002));
  g.pantalla = s; g.scale.setScalar(escala);
  return g;
}
// un portátil; abierto de 0 a 1 (la tapa gira); su pantalla: p.pantalla
export function portatil({ ancho = 0.34, abierto = 1, px = 640 } = {}) {
  const g = new THREE.Group(), fondo = ancho * 0.68, alto = ancho * 0.64;
  g.add(caja(ancho, 0.014, fondo, { r: 0.006 }));
  g.add(en(placa(ancho * 0.86, fondo * 0.42, { grosor: 0.002, mat: 'hueso' }), 0, 0.014, -fondo * 0.12));
  g.add(en(placa(ancho * 0.3, fondo * 0.22, { grosor: 0.001, mat: 'hueso' }), 0, 0.014, fondo * 0.3));
  const bisagra = new THREE.Group(); bisagra.position.set(0, 0.014, -fondo / 2); g.add(bisagra);
  const tapa = caja(ancho, alto, 0.008, { r: 0.005 }); tapa.position.z = -0.004; bisagra.add(tapa);
  const s = pantalla(ancho * 0.92, alto * 0.86, { px }); s.position.set(0, alto * 0.52, 0.0012); bisagra.add(s);
  g.abrir = (k) => { bisagra.rotation.x = -Math.PI / 2 + (Math.PI / 2 + 0.3) * k; };
  g.abrir(abierto); g.pantalla = s;
  return g;
}
// un monitor (o una tele) sobre su pie; ancho de la pantalla en metros
export function monitor({ ancho = 0.6, px = 900, pie = true } = {}) {
  const g = new THREE.Group(), alto = ancho * 0.6, y0 = pie ? 0.14 : 0;
  if (pie) { g.add(placa(0.22, 0.16, { grosor: 0.015 })); g.add(en(caja(0.04, y0 + 0.08, 0.025, { r: 0.008 }), 0, 0, -0.03)); }
  g.add(en(caja(ancho + 0.025, alto + 0.025, 0.025, { r: 0.008 }), 0, y0, -0.01));
  const s = pantalla(ancho, alto, { px }); s.position.set(0, y0 + alto / 2 + 0.0125, 0.0045); g.add(s);
  g.pantalla = s;
  return g;
}
// un teclado: la base y las teclas en cuatro filas, el espacio y el intro (en acento, se enciende). Mira a +z (la fila
// de abajo hacia quien escribe). k.escribir(t, t0, t1): se hunde una tecla distinta cada poco (sale de t, con semilla);
// k.pulsar(tecla, h): hunde esa tecla (h de 0 a 1); k.intro, k.espacio, k.teclas; k.encenderIntro(k)
export function teclado({ ancho = 0.44, intro = 'acento', semilla = 5 } = {}) {
  const g = new THREE.Group(), paso = ancho / 15.4, fondo = paso * 5.6, alto = paso * 0.42, t0 = paso * 0.62;
  g.add(caja(ancho, alto, fondo, { r: alto * 0.35 }));
  const tecla = (w, m) => { const k = caja(w, paso * 0.4, paso * 0.82, { r: paso * 0.12, mat: m }); return k; };
  const teclas = [], filas = [14, 13, 12, 11];
  filas.forEach((n, f) => {
    const x0 = -ancho / 2 + paso * 0.6 + f * paso * 0.25;
    for (let i = 0; i < n; i++) { const k = tecla(paso * 0.82); k.position.set(x0 + i * paso + paso * 0.41, alto, -fondo / 2 + paso * 0.7 + f * paso); g.add(k); teclas.push(k); }
  });
  const espacio = tecla(paso * 5.6); espacio.position.set(-paso * 1.2, alto, -fondo / 2 + paso * 0.7 + 4 * paso); g.add(espacio); teclas.push(espacio);
  const mi = matPropio(intro);
  const ki = caja(paso * 1.5, paso * 0.4, paso * 1.82, { r: paso * 0.14, mat: mi }); ki.position.set(ancho / 2 - paso * 1.15, alto, -fondo / 2 + paso * 1.2 + paso); g.add(ki);
  for (const k of [...teclas, ki]) k.userData.y0 = k.position.y;
  const r = azar(semilla), orden = teclas.map((_, i) => i).sort(() => r() - 0.5);
  g.teclas = teclas; g.intro = ki; g.espacio = espacio; g.userData.alto = alto + paso * 0.4;
  g.pulsar = (k, h) => { k.position.y = k.userData.y0 - paso * 0.28 * clamp(h); };
  g.escribir = (t, a, b, { ritmo = 15 } = {}) => {
    for (const k of teclas) k.position.y = k.userData.y0;
    if (t <= a || t >= b) return;
    const n = Math.floor(t * ritmo), u = t * ritmo - n;
    g.pulsar(teclas[orden[n % orden.length]], 1 - u);
  };
  g.encenderIntro = (k) => { mi.emissive.set(mi.color); mi.emissiveIntensity = 0.15 + 1.1 * clamp(k); };
  return g;
}
// un ratón: un huevo aplastado con la rueda (y el botón izquierdo en acento si se pide). r.clic(k) lo hunde un poco
export function raton({ largo = 0.11, boton = null } = {}) {
  const g = new THREE.Group();
  const c = esfera(largo / 2, { lados: 40 }); c.scale.set(0.58, 0.34, 1); g.add(c);
  const rueda = cilindro(largo * 0.06, largo * 0.07, { mat: boton || 'grisOscuro', lados: 16 }); rueda.rotation.z = Math.PI / 2; rueda.position.set(largo * 0.035, largo * 0.34, -largo * 0.18); g.add(rueda);
  g.clic = (k) => { c.scale.y = 0.34 - 0.03 * clamp(k); };
  return g;
}

// la bombilla de «una idea»: brilla del acento (o de luz cálida) con encender(k)
export function bombilla({ alto = 0.3, color = 'acento' } = {}) {
  const g = new THREE.Group(), r = alto * 0.33;
  g.add(torno([[0, 0], [r * 0.42, 0], [r * 0.45, alto * 0.25], [r * 0.5, alto * 0.27]], { mat: 'grisOscuro' }));
  const vidrio = mat(color).clone(); vidrio.transparent = true; vidrio.opacity = 0.92;
  const pts = []; for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + k / 16 * Math.PI * 1.35; pts.push([Math.max(r * 0.45, r * Math.cos(a)), alto * 0.62 + r * Math.sin(a)]); }
  const v = torno([[r * 0.48, alto * 0.27], ...pts.filter((p) => p[1] > alto * 0.3), [0, alto * 0.62 + r]], { mat: vidrio }); g.add(v);
  g.encender = (k) => { vidrio.emissive.set(vidrio.color); vidrio.emissiveIntensity = 1.4 * k; };
  g.encender(0);
  return g;
}

// ---------------- máquinas ----------------
// un engranaje plano (de pie, mirando a +z, centrado en su eje a la altura r): girar(ang) lo hace girar
export function engranaje({ r = 0.3, dientes = 12, grosor = 0.08, color = 'blanco' } = {}) {
  const pts = [], n = dientes * 4, ri = r * 0.84;
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, f = k % 4; const rr = f === 0 || f === 3 ? ri : r; pts.push([Math.cos(a + (f === 1 ? 0.08 : f === 2 ? -0.08 : 0) * 12 / dientes) * rr, Math.sin(a) * rr]); }
  const hueco = []; for (let k = 0; k < 24; k++) { const a = -k / 24 * Math.PI * 2; hueco.push([Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22]); }
  const m = extruir(pts, grosor, { huecos: [hueco], bisel: 0.008, mat: color });
  m.geometry.translate(0, -r, 0);       // el centro del engranaje, en el origen del objeto
  const eje = new THREE.Group(); eje.add(m); eje.position.y = r;
  const g = new THREE.Group(); g.add(eje);
  g.girar = (ang) => { eje.rotation.z = ang; };
  g.userData.r = r;
  return g;
}
// una máquina genérica (lo que transforma algo): un cuerpo, una tolva arriba por donde entra, una boca por donde sale,
// un panel con su botón de acento y dos engranajes a la vista. Es un modelo de composición: cambia las piezas.
//   m.update(t, k): los engranajes giran a k de velocidad; m.entrada y m.salida: [x, y, z] para flecha3d o flujo
export function maquina({ ancho = 1.4, alto = 1, fondo = 0.9 } = {}) {
  const g = new THREE.Group();
  g.add(caja(ancho, alto, fondo, { r: 0.05 }));
  g.add(en(caja(ancho * 1.04, 0.08, fondo * 1.04, { r: 0.02, mat: 'hueso' }), 0, 0, 0));
  const tolva = torno([[0.12, 0], [0.32, 0.28], [0.34, 0.28], [0.34, 0.3], [0.1, 0.3]], { lados: 4 }); tolva.rotation.y = Math.PI / 4; tolva.position.set(-ancho * 0.22, alto, 0); g.add(tolva);
  const boca = caja(0.42, 0.26, 0.2, { r: 0.03, mat: 'hueso' }); boca.position.set(ancho / 2 - 0.05, 0.12, fondo * 0.12); boca.rotation.y = Math.PI / 2; g.add(boca);
  g.add(en(caja(ancho * 0.36, 0.3, 0.03, { r: 0.02, mat: 'hueso' }), ancho * 0.18, alto * 0.52, fondo / 2));
  const boton = cilindro(0.045, 0.03, { mat: 'acento' }); boton.rotation.x = Math.PI / 2; boton.position.set(ancho * 0.28, alto * 0.67, fondo / 2 + 0.01); g.add(boton);
  for (let k = 0; k < 3; k++) g.add(en(caja(0.09, 0.018, 0.01, { r: 0.004, mat: k === 0 ? 'acento' : 'gris' }), ancho * 0.08 + k * 0.11, alto * 0.42, fondo / 2 + 0.02));
  const e1 = engranaje({ r: 0.22, dientes: 12, grosor: 0.05 }), e2 = engranaje({ r: 0.15, dientes: 8, grosor: 0.05, color: 'hueso' });
  e1.position.set(-ancho * 0.25, alto * 0.18, fondo / 2 + 0.03); e2.position.set(-ancho * 0.25 + 0.33, alto * 0.18 + 0.2, fondo / 2 + 0.03);
  g.add(e1, e2);
  g.update = (t, k = 1) => { e1.girar(t * 1.6 * k); e2.girar(-t * 1.6 * k * 12 / 8 + 0.2); };
  g.entrada = [-ancho * 0.22, alto + 0.35, 0];
  g.salida = [ancho / 2 + 0.2, 0.12, fondo * 0.12];
  g.update(0);
  return g;
}

// un paquete: una caja blanca con la cinta en hueso (o del acento, si es «el» paquete)
export function paquete({ ancho = 0.4, alto = 0.3, fondo = 0.3, cinta = 'hueso' } = {}) {
  const g = grupo(caja(ancho, alto, fondo, { r: 0.012 }));
  g.add(caja(ancho + 0.004, alto + 0.002, 0.06, { r: 0.004, mat: cinta }));
  return g;
}

// ---------------- medir y contener ----------------
// los perfiles de fuera de un recipiente: [radio, y] en fracciones del radio y del alto, de abajo arriba
const PERFILES = {
  vaso: [[0.86, 0], [1, 1]],
  bote: [[1, 0], [1, 1]],
  jarra: [[0.86, 0], [1, 0.3], [1, 0.82], [0.92, 1]],
  botella: [[1, 0], [1, 0.58], [0.88, 0.7], [0.36, 0.84], [0.34, 1]],
  cuenco: [[0.5, 0], [0.86, 0.35], [1, 1]],
};
// un recipiente de cristal con su líquido. El orden de dibujo ya está resuelto: lo opaco de dentro (un cubo, una
// pieza) se ve a través del cristal; el líquido se dibuja antes que el cristal y ninguno escribe profundidad.
//   const r = recipiente({ forma: 'vaso', alto: 0.6, nivel: 0.7 });   forma: vaso, bote, jarra, botella, cuenco (o perfil)
//   r.llenar(k)              el nivel del líquido, de 0 (vacío) a 1 (lleno hasta arriba)
//   r.userData.fondo         la y del fondo por dentro (lo que se hunde no baja de aquí)
//   r.userData.superficie()  la y del líquido ahora;   r.radioDentro(y): el radio de dentro a esa altura
//   liquido: palabra de color ('acentoClaro' para agua; en fondo 'azul', mejor 'blanco' o 'acento': ver GUIA)
export function recipiente({ forma = 'vaso', perfil, alto = 0.6, radio, nivel = 0.7, liquido = 'acentoClaro', opacidad = 0.6, grosor, borde = true } = {}) {
  const R = radio ?? alto * 0.38;
  const pts = (perfil || PERFILES[forma] || PERFILES.vaso).map(([r, y]) => [r * R, y * alto]);
  const gr = grosor ?? Math.max(0.003, R * 0.05), fondo = gr * 2.2;
  const rFuera = (y) => {
    for (let i = 0; i < pts.length - 1; i++) { const [r0, y0] = pts[i], [r1, y1] = pts[i + 1]; if (y <= y1 || i === pts.length - 2) return r0 + (r1 - r0) * clamp((y - y0) / (y1 - y0 || 1)); }
    return pts[pts.length - 1][0];
  };
  const rDentro = (y) => Math.max(0.0005, rFuera(y) - gr);
  const g = new THREE.Group();
  // el cristal: un solo perfil cerrado (fuera, el labio y dentro)
  const dentro = pts.slice().reverse().filter(([, y]) => y > fondo).map(([, y]) => [rDentro(y), y]);
  const perfilV = [[0, 0], ...pts, ...dentro, [rDentro(fondo), fondo], [0, fondo]];
  const vidrio = torno(perfilV, { mat: mat('cristal'), lados: 64 });
  vidrio.castShadow = false; vidrio.renderOrder = 3; vidrio.userData.sinAO = true; g.add(vidrio);
  if (borde) {   // el canto de arriba, opaco y fino: dibuja la silueta del cristal sobre el blanco
    const [rt, yt] = pts[pts.length - 1];
    const aro = new THREE.Mesh(new THREE.TorusGeometry(rt - gr / 2, gr * 0.6, 8, 64), mat('gris')); aro.rotation.x = Math.PI / 2; aro.position.y = yt; g.add(aro);
    const pie = new THREE.Mesh(new THREE.TorusGeometry(pts[0][0] - gr * 0.4, gr * 0.5, 8, 64), mat('gris')); pie.rotation.x = Math.PI / 2; pie.position.y = gr * 0.5; g.add(pie);
  }
  const ml = matPropio(liquido, { opacidad }); ml.transparent = true; ml.opacity = opacidad; ml.depthWrite = false;
  const liq = new THREE.Mesh(new THREE.BufferGeometry(), ml); liq.renderOrder = 1; liq.castShadow = false; liq.userData.sinAO = true; g.add(liq);
  let ny = fondo;
  g.llenar = (k) => {
    ny = fondo + (alto - fondo - gr) * clamp(k);
    liq.visible = k > 0.005; if (!liq.visible) return;
    const ys = [fondo, ...pts.map(([, y]) => y).filter((y) => y > fondo && y < ny), ny];
    const p = [[0, fondo], ...ys.map((y) => [rDentro(y) - 0.0008, y]), [0, ny]];
    liq.geometry.dispose();
    liq.geometry = new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  };
  g.llenar(nivel);
  g.radioDentro = rDentro; g.liquido = liq; g.vidrio = vidrio;
  g.userData.fondo = fondo; g.userData.superficie = () => ny; g.userData.alto = alto;
  return g;
}

// una balanza de dos platos sobre postes (los platos se quedan siempre planos y nada cuelga: lo que se pone encima no
// lo atraviesa ningún hilo). b.inclinar(k): k de -1 a 1 (positivo: baja el plato derecho); b.encima('I' | 'D'): el
// punto [x, y, z] del mundo donde se apoya algo en ese plato, después de inclinar. Lo que va en un plato se coloca
// cada fotograma con encima() (apoyado: su base en esa y).
export function balanza({ brazo = 1.8, alto = 1.0, plato = 0.4, angulo = 0.28 } = {}) {
  const g = new THREE.Group(), L = brazo / 2, POSTE = 0.2, GP = 0.035;
  g.add(caja(Math.min(0.8, brazo * 0.4), 0.07, 0.42, { r: 0.025, mat: 'hueso' }));
  g.add(en(cilindro(0.05, alto - 0.07, { arriba: 0.04 }), 0, 0.07, 0));
  const eje = new THREE.Group(); eje.position.y = alto; g.add(eje);
  eje.add(en(caja(brazo + 0.08, 0.06, 0.08, { r: 0.025 }), 0, -0.03, 0));
  eje.add(en(esfera(0.055, { mat: 'hueso' }), 0, -0.085, 0.0));
  // la aguja: marca hacia dónde se inclina
  const aguja = cono(0.03, 0.26, { mat: 'grisOscuro' }); aguja.position.y = 0.0; eje.add(aguja);
  const platos = {};
  for (const [n, s] of [['I', -1], ['D', 1]]) {
    const pg = new THREE.Group();
    pg.add(cilindro(0.028, POSTE, { mat: 'hueso' }));
    pg.add(en(cilindro(plato, GP, { arriba: plato * 1.02 }), 0, POSTE, 0));
    g.add(pg); platos[n] = { pg, s };
  }
  let ang = 0;
  g.inclinar = (k) => {
    ang = angulo * k; eje.rotation.z = -ang;
    for (const { pg, s } of Object.values(platos)) pg.position.set(s * L * Math.cos(ang), alto - s * L * Math.sin(ang), 0);
  };
  g.encima = (lado = 'I') => { g.updateMatrixWorld(true); const pg = platos[lado].pg; const v = new THREE.Vector3(0, POSTE + GP, 0); pg.localToWorld(v); return [v.x, v.y, v.z]; };
  g.userData.plato = plato;
  g.inclinar(0);
  return g;
}
