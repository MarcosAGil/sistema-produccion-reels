// piezas.js: la hoja de muestras del look cosmos. Un plano de un segundo por pieza del kit, con su nombre. Lo usa
// muestras.mjs (sirve este archivo en lugar de motor/src/shots.js). Si añades una pieza al motor, añádele aquí su
// muestra. Las cosas que se dibujan aquí (una taza, un cohete, una planta) son ejemplos de CÓMO, no piezas del kit.
import * as K from '/motor/src/kit.js';

const L = K.LOOK, S = [];
const pieza = (nombre, texto, dibuja) => S.push({ nombre, texto, dibuja });
const tt = (lt) => 2 + lt;
const c0 = K.cam(540, 960, 1);

// ---- los sitios
pieza('espacio', 'la noche: neblina, estrellas, nebulosas', (g, lt) => { K.espacio(g, tt(lt), { brillo: { y: 900, r: 650 } }); K.polvo(g, tt(lt)); });
pieza('horizonte', 'suelo curvo, tres capas (verde)', (g, lt) => K.horizonte(g, tt(lt), { y: 1150, suelo: 'verde' }));
pieza('horizonte arena', 'otro suelo: arena, hielo, violeta', (g, lt) => { K.horizonte(g, tt(lt), { y: 1300, suelo: 'arena', curva: 140 }); });
pieza('interior', 'pared, suelo y ventana', (g, lt) => K.interior(g, tt(lt)));

// ---- el material
pieza('cuerpo', 'cualquier silueta con el look', (g, lt) => {
  K.espacio(g, tt(lt));
  K.cuerpo(g, K.P.mancha(330, 760, 190, 4, 0.2), L.naranja, { tam: 380, caja: [140, 570, 380, 380] });
  K.cuerpo(g, K.P.rect(560, 620, 340, 300), L.azul, { tam: 340, caja: [560, 620, 340, 300], halo: 0.5 });
  const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 110 : 230; st.push([540 + Math.cos(a) * r, 1250 + Math.sin(a) * r]); }
  K.cuerpo(g, K.P.blando(st, 26), L.amarillo, { tam: 460, halo: 0.6, caja: [310, 1020, 460, 440] });
});
pieza('luz', 'halo, destello, trazo de luz, cono', (g, lt) => {
  K.espacio(g, tt(lt), { nebulosas: false });
  K.cono(g, 300, 520, 520, 820, L.amarillo, 0.35);
  K.halo(g, 300, 520, 200, L.amarillo, 0.9);
  K.destello(g, 760, 760, 70, 0.9); K.destello(g, 640, 640, 30, 0.7);
  K.trazoLuz(g, K.P.curva([[140, 1400], [400, 1180], [700, 1330], [940, 1100]]), L.rosa, { grosor: 14, brillo: 30 });
});

// ---- cuerpos base y objetos de modelo
pieza('esfera', 'bandas + anillo (planeta, bola)', (g, lt) => { K.espacio(g, tt(lt)); K.esfera(g, 540, 960, 230, ['#f7cf9b', '#e39b67', '#f8e6c4', '#c97c58'], { anillo: '#e7c98d' }); });
pieza('esfera manchas', 'continentes, célula, fruta', (g, lt) => {
  K.espacio(g, tt(lt));
  K.esfera(g, 420, 820, 230, [L.cielo, '#2b7fe0'], { continentes: L.hierba, giro: lt * 0.2 });
  K.esfera(g, 760, 1300, 120, [L.rosa, '#c42c56']);
});
pieza('caja', 'frente, tapa y costado', (g, lt) => {
  K.interior(g, tt(lt), { ventana: false });
  K.caja(g, 300, 1260, 380, 300, 180, L.teja, { frente: (g, x, y, w, h) => { g.fillStyle = K.tono(L.teja, -0.25); g.fillRect(x, y + h * 0.42, w, h * 0.12); } });
  K.caja(g, 640, 1300, 220, 520, 120, L.azul);
});
pieza('cilindro', 'vaso, lata, depósito', (g, lt) => {
  K.espacio(g, tt(lt));
  K.cilindro(g, 380, 1300, 150, 470, '#9fdcff', { lleno: 0.4 + 0.3 * Math.sin(lt * 3), liquido: L.naranja });
  K.cilindro(g, 760, 1300, 110, 300, L.rosa, { tapa: '#ff8aa8' });
});
pieza('moneda', 'disco de canto que gira', (g, lt) => { K.espacio(g, tt(lt)); K.moneda(g, 540, 960, 230, L.amarillo, { giro: Math.sin(lt * 2) * 0.5 }); K.moneda(g, 820, 1300, 110, L.amarillo, { giro: 0.3 }); });
pieza('casa', 'dos cuerpos y luz dentro', (g, lt) => { K.horizonte(g, tt(lt), { y: 1250 }); K.casa(g, 560, 1330, 420, 320); });
pieza('arbol y nube', 'lo natural: manchas', (g, lt) => {
  K.horizonte(g, tt(lt), { y: 1180, suelo: 'verde' });
  K.nube(g, 380, 560, 340); K.nube(g, 800, 760, 220, { alfa: 0.8 });
  K.arbol(g, 340, 1340, 560, { viento: K.flota(tt(lt), 10, 0.4) }); K.arbol(g, 760, 1300, 380, { copa: '#2fb38a', semilla: 8 });
});
pieza('criatura', 'una cosa viva y simpática', (g, lt) => {
  K.espacio(g, tt(lt));
  K.criatura(g, 540, 820, 230, L.verde, tt(lt), { puntos: '#1f9e6b' });
  K.criatura(g, 300, 1340, 120, L.rosa, tt(lt), { animo: 'sorpresa', semilla: 3, mira: [0.6, -0.3] });
  K.criatura(g, 800, 1330, 110, L.violeta, tt(lt), { animo: 'triste', semilla: 5 });
});
pieza('ojos', 'cara para cualquier cosa', (g, lt) => {
  K.interior(g, tt(lt));
  K.caja(g, 330, 1300, 420, 560, 160, L.crema, { frente: (g, x, y, w, h) => { g.fillStyle = K.tono(L.crema, -0.2); g.fillRect(x, y + h * 0.34, w, 8); } });
  K.ojos(g, 540, 1020, 50, tt(lt), { mira: [0.4, 0.1] });
});

// ---- personas
pieza('persona', 'quieto, saluda, señala', (g, lt) => {
  K.interior(g, tt(lt), { ventana: { x: 380, y: 520 } });
  K.persona(g, 230, 1420, 520, tt(lt), { pose: 'quieto', ropa: L.verde, piel: 0, peinado: 'largo', pelo: '#5a2a1a' });
  K.persona(g, 540, 1440, 600, tt(lt), { pose: 'saluda', ropa: L.rosa, piel: 2 });
  K.persona(g, 850, 1420, 540, tt(lt), { pose: 'senala', ropa: L.amarillo, piel: 3, mira: -1, peinado: 'mono', animo: 'sorpresa' });
});
pieza('persona anda', 'anda, celebra', (g, lt) => {
  K.horizonte(g, tt(lt), { y: 1250, suelo: 'verde' });
  K.persona(g, 380, 1450, 640, tt(lt), { pose: 'anda', ropa: L.azul, piel: 1 });
  K.persona(g, 780, 1440, 560, tt(lt), { pose: 'celebra', ropa: L.naranja, piel: 2, mira: -1, peinado: 'largo', pelo: '#1a1030' });
});
pieza('persona sentada', 'sentado, piensa, con un móvil', (g, lt) => {
  K.interior(g, tt(lt));
  K.caja(g, 250, 1380, 380, 150, 120, L.violeta);
  const m = K.persona(g, 440, 1400, 600, tt(lt), { pose: 'sentado', ropa: L.cian, piel: 1, peinado: 'calvo' });
  K.movil(g, m.der[0] + 30, m.der[1] - 40, 150, {});
  K.persona(g, 800, 1440, 560, tt(lt), { pose: 'piensa', ropa: L.rosa, piel: 3, mira: -1, animo: 'neutro' });
});

// ---- pantallas e interfaz
pieza('movil', 'pantalla que emite', (g, lt) => {
  K.espacio(g, tt(lt));
  K.movil(g, 540, 1000, 820, { contenido: (g, [x, y, w, h]) => {
    K.pildora(g, 'Hoy', x + 50, y + 120, { color: L.violeta, tam: 40 });
    [L.rosa, L.verde, L.amarillo].forEach((c, i) => { g.fillStyle = K.rgba(c, 0.9); g.fill(K.P.rect(x + 40, y + 210 + i * 150, w - 80, 120, 30)); });
    K.barra(g, x + 50, y + h - 90, w - 100, 0.3 + 0.5 * lt);
  } });
});
pieza('monitor y ventana', 'aplicación flotando', (g, lt) => {
  K.interior(g, tt(lt), { ventana: false });
  K.monitor(g, 540, 1080, 700, { color: L.cian });
  K.ventana(g, 150, 560, 560, 340, { titulo: 'tarea', contenido: (g, [x, y, w, h]) => K.escribe(g, 'hola, mundo', x + 40, y + 120, lt, tt(lt), { tam: 50 }) });
});
pieza('barra y botón', 'progreso y pulsar', (g, lt) => {
  K.espacio(g, tt(lt));
  K.barra(g, 190, 800, 700, 0.2 + 0.7 * lt, { alto: 60 });
  K.barra(g, 190, 920, 700, 0.6, { alto: 40, color: L.rosa });
  K.boton(g, 'Aceptar', 540, 1180, { tam: 60, t: lt, t0: 0.4 });
});
pieza('iconos', 'ICONOS: dibujados con formas', (g, lt) => {
  K.espacio(g, tt(lt));
  K.ICONOS.forEach((n, i) => K.icono(g, n, 240 + (i % 3) * 300, 620 + Math.floor(i / 3) * 230, 120, { fondo: K.vivo(i) }));
});

// ---- lo que se lee
pieza('pildora y heroe', 'etiquetas que cuelgan; la del remate', (g, lt) => {
  K.espacio(g, tt(lt));
  K.esfera(g, 540, 1080, 150, [L.cielo, '#2b7fe0'], { continentes: L.hierba });
  K.pildora(g, 'Etiqueta', 720, 1000, { color: L.azul, p: K.salta(lt, 0.1) });
  K.pildora(g, 'otra', 360, 1180, { color: L.verde, alinea: 'der', p: K.salta(lt, 0.2) });
  K.pildora(g, '12 cm', 720, 1260, { color: L.naranja, p: K.salta(lt, 0.3) });
  K.heroe(g, 'Lo clave', 540, 700, { p: K.salta(lt, 0.05, 0.32) });
});
pieza('cifra', 'número grande que cuenta', (g, lt) => {
  K.espacio(g, tt(lt), { brillo: { y: 900, color: L.amarillo, a: 0.3 } });
  K.cifra(g, K.numero(Math.round(K.cuenta(lt, 0, 0.8, 0, 12500))), 540, 880, { unidad: '€' });
  K.cifra(g, '3,5', 540, 1250, { tam: 150, color: L.verde, unidad: '%', antes: '+' });
});
pieza('flecha', 'curva de luz que se dibuja', (g, lt) => {
  K.espacio(g, tt(lt));
  K.esfera(g, 250, 700, 100, [L.rosa, '#c42c56'], { halo: 0.3 }); K.esfera(g, 800, 1250, 120, [L.azul, '#2b6fe0'], { halo: 0.3 });
  K.flecha(g, [[330, 790], [560, 860], [720, 1080], [760, 1110]], L.verde, { u: K.avance(lt, 0, 0.7) });
  K.flecha(g, [[160, 1450], [540, 1380], [900, 1460]], L.amarillo, { grosor: 10, discontinuo: [2, 26] });
});
pieza('medida y corchete', 'distancias y tramos', (g, lt) => {
  K.espacio(g, tt(lt));
  K.medida(g, 200, 760, 880, 760, { texto: '406.700 km', u: K.avance(lt, 0, 0.6), color: L.violeta });
  K.corchete(g, 380, 980, 1400, L.verde); K.pildora(g, 'margen', 350, 1190, { color: L.verde, alinea: 'der' });
  K.medida(g, 640, 980, 640, 1400, { color: L.cian, texto: '2 m', tam: 38 });
});
pieza('nodos', 'pasos de un proceso', (g, lt) => {
  K.espacio(g, tt(lt));
  const pts = [[220, 700], [700, 860], [360, 1120], [800, 1360]];
  K.flecha(g, pts, L.violeta, { u: K.avance(lt, 0, 0.9), grosor: 10, punta: false, discontinuo: [2, 24] });
  pts.forEach(([x, y], i) => K.nodo(g, x, y, 80, i + 1, K.vivo(i), { activo: i < 3 ? 1 : 0 }));
});
pieza('barras', 'barras que crecen', (g, lt) => {
  K.espacio(g, tt(lt));
  K.barras(g, 140, 1340, 800, 620, [{ v: 40, texto: '40' }, { v: 75, texto: '75' }, { v: 55, texto: '55' }, { v: 100, texto: '100' }], { p: (i) => K.llega(lt, i * 0.12, 0.4), etiquetas: ['L', 'M', 'X', 'J'] });
});
pieza('anillo', 'progreso redondo', (g, lt) => { K.espacio(g, tt(lt)); K.anillo(g, 540, 960, 260, 0.2 + 0.6 * lt, L.verde, { texto: `${Math.round((0.2 + 0.6 * lt) * 100)} %`, tam: 120 }); });
pieza('bocadillo', 'lo que dice o piensa alguien', (g, lt) => {
  K.interior(g, tt(lt), { ventana: false });
  K.persona(g, 380, 1440, 560, tt(lt), { pose: 'saluda', ropa: L.violeta, piel: 0 });
  K.bocadillo(g, '¡Hola!', 640, 780, 470, 950, { tam: 60 });
});
pieza('orbita', 'algo que da vueltas', (g, lt) => {
  K.espacio(g, tt(lt));
  K.esfera(g, 540, 960, 150, [L.amarillo, '#ffa63b'], { halo: 0.8 });
  K.orbita(g, 540, 960, 360, 140, tt(lt), { giro: -0.3, color: L.cian });
  K.orbita(g, 540, 960, 300, 300, tt(lt), { vel: 0.15, color: L.rosa, r: 26 });
});

// ---- movimiento y efectos
pieza('entrando', 'llegan de lado, uno a uno', (g, lt) => {
  K.espacio(g, tt(lt));
  [[L.rosa, 680], [L.amarillo, 960], [L.verde, 1240]].forEach(([c, y], i) => {
    K.entrando(g, K.llega(lt, i * 0.2), { lado: i % 2 ? 1 : -1, x: 540, y }, (g) => K.esfera(g, 540, y, 120, [c, K.tono(c, -0.2)]));
  });
});
pieza('estallido', 'cuando algo llega o se cumple', (g, lt) => {
  K.espacio(g, tt(lt));
  const s = K.latido(lt, 0.1, 0.1);
  K.creciendo(g, s, 540, 960, (g) => K.criatura(g, 540, 960, 180, L.amarillo, tt(lt), { animo: 'sorpresa' }));
  K.estallido(g, 540, 960, 300, lt, 0.05, { d: 0.9 }); K.chispas(g, 540, 960, lt, 0.1, { r: 360 });
});
pieza('estela y ondas', 'velocidad y señal', (g, lt) => {
  K.espacio(g, tt(lt));
  K.estela(g, 340 + lt * 200, 760, 260, 0, { n: 3 });
  K.cuerpo(g, K.P.capsula(360 + lt * 200, 760, 520 + lt * 200, 760, 90), L.naranja, { tam: 200, caja: [315 + lt * 200, 715, 250, 90] });
  K.pulsoLuz(g, 540, 1250, 90, tt(lt), { color: L.cian });
  K.cuerpo(g, K.P.circulo(540, 1250, 80), L.cian, { tam: 160, halo: 0.6, caja: [460, 1170, 160, 160] });
});

S.forEach((s, i) => { s.start = i; s.end = i + 1; });
export const SHOTS = S;
export const DURATION = S.length;
