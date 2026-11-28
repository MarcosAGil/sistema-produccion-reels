// piezas.js: la hoja de muestras del look aurora. Un plano de un segundo por pieza del kit, con su nombre. Lo usa
// muestras.mjs (sirve este archivo en lugar de motor/src/shots.js). Si añades una pieza al motor, añádele aquí su
// muestra. Las muestras llevan el acabado (grano y viñeta) que pone main.js, como en un vídeo.
import * as K from '/motor/src/kit.js';

const L = K.LOOK, S = [];
const pieza = (nombre, texto, dibuja) => S.push({ nombre, texto, dibuja });
const tt = (lt) => 3 + lt * 2;   // un segundo de vídeo cualquiera, para que la luz derive

// ---- la luz (fondos)
pieza('aurora', "paleta 'aurora' (la de la fuente)", (g, lt) => K.aurora(g, tt(lt)));
pieza('aurora fria', "paleta 'fria', semilla 3", (g, lt) => K.aurora(g, tt(lt), { paleta: 'fria', semilla: 3 }));
pieza('aurora calida', "paleta 'calida', semilla 2", (g, lt) => K.aurora(g, tt(lt), { paleta: 'calida', semilla: 2 }));
pieza('noche y foco', "'noche' + foco detrás de la cosa", (g, lt) => { K.aurora(g, tt(lt), { paleta: 'noche', foco: { x: 540, y: 1000, r: 420, i: 1, color: L.violeta } }); K.orbe(g, 540, 1000, 150); });
pieza('ola de luz', 'ola: el momento fuerte', (g, lt) => K.aurora(g, tt(lt), { semilla: 4, luz: 1.15, ola: { x: 540, y: 980, t0: tt(lt) - 0.9 } }));
pieza('halo y motas', 'charco de luz y motas sueltas', (g, lt) => { K.aurora(g, tt(lt), { paleta: 'noche', motas: 0 }); K.halo(g, 540, 960, 520, L.cian, 0.5); K.motas(g, tt(lt), { n: 40, semilla: 5 }); });

// ---- los materiales
pieza('panel', 'tarjeta de cristal: cabecera y texto', (g, lt) => {
  K.aurora(g, tt(lt), { semilla: 1 });
  K.panel(g, 90, 640, 900, 640, { brillo: -0.6 + lt * 1.2, contenido: (g, c) => {
    K.cabecera(g, c, 'Resumen', { dato: 'ahora' });
    K.escribe(g, ['Tres cosas que', 'cambian hoy.'], c[0] + 44, c[1] + 250, 5, 0, { tam: 64, peso: 300 });
    K.etiqueta(g, 'Ver más', c[0] + 44, c[1] + c[3] - 90, { alinea: 'left', tam: 34 });
  } });
});
pieza('capas', 'paneles en profundidad (parallax)', (g, lt) => {
  K.aurora(g, tt(lt), { semilla: 6 });
  const c = K.deriva(lt, 1, K.cam(500, 960, 0.98), K.cam(580, 980, 1.04));
  K.conCamara(g, c, (g) => K.panel(g, 120, 560, 620, 380, { inclina: 0.6, contenido: (g, k) => K.ondas(g, k[0] + 50, k[1] + 210, 380, 110, tt(lt)) }), 0.6);
  K.conCamara(g, c, (g) => K.panel(g, 300, 1010, 660, 400, { inclina: -0.5, contenido: (g, k) => { K.texto(g, 'Modo', k[0] + 50, k[1] + 90, { tam: 46, peso: 600, alinea: 'left' }); K.interruptor(g, k[0] + k[2] - 120, k[1] + 90, 1); K.deslizador(g, k[0] + 50, k[1] + 250, k[2] - 100, 0.68); } }), 1.3);
});
pieza('lente', 'lente líquida: aumenta y separa colores', (g, lt) => {
  K.aurora(g, tt(lt), { semilla: 2 });
  K.panel(g, 90, 700, 900, 520, { contenido: (g, c) => K.escribe(g, ['La luz entra', 'por la tarde', 'y se queda.'], c[0] + 60, c[1] + 130, 9, 0, { tam: 72, peso: 300 }) });
  K.lente(g, 430 + lt * 120, 960, 480, 200, {});
});
pieza('orbe y lineas', 'orbe, línea blanca y en degradado', (g, lt) => {
  K.aurora(g, tt(lt), { paleta: 'noche' });
  K.orbe(g, 540, 760, 130);
  K.linea(g, K.P.curva([[140, 1060], [400, 960], [680, 1140], [940, 1020]]));
  K.linea(g, K.P.curva([[140, 1220], [400, 1120], [680, 1300], [940, 1180]]), { degradado: [140, 0, 940, 0], grosor: 8 });
  K.linea(g, K.P.curva([[140, 1380], [400, 1300], [680, 1440], [940, 1360]]), { u: 0.4 + lt * 0.6, largo: 900 });
});
pieza('silueta', 'algo nuevo: taza con formas base', (g, lt) => {
  K.aurora(g, tt(lt), { paleta: 'calida', semilla: 1 });
  // una taza: cuerpo (rect), asa (palo de arco) y plato (elipse) en UNA silueta; el vapor, líneas de luz sueltas
  const asa = new Path2D(); asa.addPath(K.P.palo(680, 900, 760, 980, 40)); asa.addPath(K.P.palo(760, 980, 690, 1120, 40));
  K.silueta(g, [K.P.elipse(520, 1300, 330, 60), K.P.rect(330, 860, 360, 420, 70), asa], { caja: [190, 860, 660, 500], detalles: [K.P.elipse(510, 870, 180, 26)] });
  for (let i = 0; i < 3; i++) K.linea(g, K.P.curva([[430 + i * 80, 800], [410 + i * 80 + K.flota(tt(lt), 14, 0.4, i), 700], [440 + i * 80, 600]]), { grosor: 4, alfa: 0.7 });
});

pieza('formas base', 'P.gota, P.engranaje, P.vaso, P.une', (g, lt) => {
  const t = tt(lt); K.aurora(g, t, { paleta: 'fria', semilla: 5 });
  K.silueta(g, [K.P.gota(250, 820, 120)], { caja: [120, 570, 260, 380], tinte: L.cian, brillo: K.bucleBrillo(t, 2, 1) });
  K.silueta(g, [K.P.engranaje(770, 800, 170, 9, 34, t * 0.4), { c: K.P.circulo(770, 800, 52), quita: true }], { caja: [590, 620, 360, 360], solido: 0.35 });
  // un vaso con agua: el vaso de cristal, el agua (velo cian) por dentro y la línea de flotación
  const vaso = K.P.vaso(540, 1400, 420, 330, 360, 40);
  K.silueta(g, [vaso], { caja: [320, 1030, 440, 380], detalles: [K.P.elipse(540, 1040, 210, 26)] });
  g.save(); g.clip(vaso); g.fillStyle = K.degradado(g, 0, 1150, 0, 1400, [L.cian, L.azul], 0.32); g.fillRect(300, 1150 + K.flota(t, 4, 0.4), 480, 260); g.restore();
  K.linea(g, K.P.curva([[345, 1152], [450, 1146 + K.flota(t, 4, 0.4)], [630, 1158], [735, 1150]]), { grosor: 4, color: '#bff4ff' });
});
pieza('velo y suelo', 'velo (cifra legible), suelo, barrido', (g, lt) => {
  const t = tt(lt); K.aurora(g, t, { paleta: 'calida', semilla: 6, foco: { x: 540, y: 860, r: 420, i: 1, color: L.calido[2] } });
  K.cifra(g, '365', 540, 840, { tam: 260, unidad: '€', velo: true });
  K.panel(g, 240, 1040, 600, 230, { inclina: 0.3, contenido: (g, c) => K.texto(g, 'barrido de luz', c[0] + c[2] / 2, c[1] + c[3] / 2, { tam: 48, peso: 500 }) });
  K.barrido(g, K.P.rect(240, 1040, 600, 230), [240, 1040, 600, 230], -1 + lt * 2, { a: 0.3 });
  K.suelo(g, 540, 1380, 760);
});
pieza('terminal mono', 'escribe mono + cursor que lo sigue', (g, lt) => {
  const t = tt(lt); K.aurora(g, t, { paleta: 'fria', semilla: 8 });
  K.panel(g, 80, 700, 920, 520, { contenido: (g, c) => {
    K.cabecera(g, c, 'Terminal', { dato: 'zsh' });
    K.texto(g, '$', c[0] + 50, c[1] + 220, { tam: 52, peso: 500, letra: L.letraMono, color: L.acento, alinea: 'left', sombra: false });
    K.escribe(g, ['ordena las fotos', 'por fecha'], c[0] + 100, c[1] + 220, 0.2 + lt * 1.3, 0, { tam: 52, mono: true, cursor: true });
  } });
});
pieza('mezcla de poses', "pose: { de, a, k } y K.ladea", (g, lt) => {
  const t = tt(lt); K.aurora(g, t, { paleta: 'calida', semilla: 9 });
  [0, 0.5, 1].forEach((k, i) => K.persona(g, 220 + i * 320, 1300, 520, { pose: { de: 'sostiene', a: 'celebra', k: i === 1 ? lt : k }, pelo: ['corto', 'cola', 'largo'][i], tinte: [L.cian, L.calido[1], L.magenta][i] }));
  K.ladea(g, 300, 760, -0.08 - 0.06 * lt, (g) => K.caja(g, 540, 680, 520, 90, { fondo: 60 }));
});

// ---- iconos
const ICS = Object.keys(K.ICONOS);
const rejilla = (g, lt, lista) => lista.forEach((n, i) => { const x = 200 + (i % 3) * 340, y = 620 + Math.floor(i / 3) * 190; K.icono(g, n, x, y - 20, 100); K.texto(g, n, x, y + 66, { tam: 28, peso: 500, alfa: 0.55, sombra: false }); });
pieza('iconos 1', ICS.slice(0, 15).length + ' iconos de línea de luz', (g, lt) => { K.aurora(g, tt(lt), { paleta: 'noche' }); rejilla(g, lt, ICS.slice(0, 15)); });
pieza('iconos 2', 'icono(g, nombre, x, y, tam)', (g, lt) => { K.aurora(g, tt(lt), { paleta: 'noche', semilla: 1 }); rejilla(g, lt, ICS.slice(15, 30)); });
pieza('icono grande', 'degradado y u (se dibuja)', (g, lt) => { K.aurora(g, tt(lt), { semilla: 3 }); K.nodo(g, 540, 960, 260, {}); K.icono(g, 'bombilla', 540, 960, 300, { degradado: true, u: 0.5 + lt * 0.5, grosor: 14 }); });

// ---- objetos de modelo
pieza('moneda', 'modelo: elipses + canto, cálida', (g, lt) => { K.aurora(g, tt(lt), { paleta: 'calida' }); K.moneda(g, 540, 960, 300, { giro: Math.cos(lt * 1.2) }); });
pieza('casa', 'modelo: rect + tejado + detalles', (g, lt) => { K.aurora(g, tt(lt), { semilla: 5 }); K.casa(g, 540, 1300, 620, { luz: true }); });
pieza('movil', 'modelo: pantalla con contenido', (g, lt) => {
  K.aurora(g, tt(lt), { paleta: 'fria' });
  K.movil(g, 540, 1000, 900, { giro: -4, pantalla: (g, c) => { K.cabecera(g, c, 'Hoy', { tam: 34, margen: 30, dato: '9:41' }); K.anillo(g, c[0] + c[2] / 2, c[1] + 380, 120, 0.72, { texto: '72', unidad: '%' }); K.barra(g, c[0] + 40, c[1] + 640, c[2] - 80, 0.45); } });
});
pieza('caja', 'modelo: volumen con 3 caras', (g, lt) => { K.aurora(g, tt(lt), { semilla: 7 }); K.caja(g, 500, 1060, 480, 420, { fondo: 260 }); });

// ---- personas
pieza('persona', 'de_pie, saluda, celebra', (g, lt) => {
  K.aurora(g, tt(lt), { semilla: 2 });
  K.persona(g, 210, 1380, 560, { pose: 'de_pie', pelo: 'largo', tinte: L.magenta });
  K.persona(g, 540, 1380, 620, { pose: 'saluda' });
  K.persona(g, 870, 1380, 560, { pose: 'celebra', pelo: 'cola', tinte: L.cian });
});
pieza('persona 2', 'senala, piensa, sostiene', (g, lt) => {
  K.aurora(g, tt(lt), { paleta: 'fria', semilla: 1 });
  K.persona(g, 210, 1380, 560, { pose: 'senala', pelo: 'nada' });
  K.persona(g, 540, 1380, 600, { pose: 'piensa', pelo: 'largo', tinte: L.calido[0] });
  const p = K.persona(g, 870, 1380, 560, { pose: 'sostiene', solido: 0.45 });
  K.orbe(g, (p.manoI[0] + p.manoD[0]) / 2, p.manoD[1] - 50, 48);
});
pieza('persona anda', 'anda: t, sentada, brazos_abiertos', (g, lt) => {
  K.aurora(g, tt(lt), { paleta: 'calida', semilla: 3 });
  K.persona(g, 220, 1380, 580, { anda: tt(lt), tinte: L.cian });
  K.persona(g, 540, 1380, 580, { pose: 'sentada', pelo: 'largo' });
  K.persona(g, 860, 1380, 580, { pose: 'brazos_abiertos', tinte: L.magenta });
});

// ---- interfaz
pieza('conversacion', 'burbuja, respuesta y ondas', (g, lt) => {
  K.aurora(g, tt(lt), { semilla: 8 });
  K.panel(g, 70, 560, 940, 860, { contenido: (g, c) => {
    K.cabecera(g, c, 'Asistente', { dato: 'ahora' });
    K.burbuja(g, '¿Qué hago esta tarde?', c[0] + c[2] - 44, c[1] + 170, { lado: 'der' });
    K.burbuja(g, 'Un paseo largo y luego nada más.', c[0] + 24, c[1] + 330, { lado: 'sola', max: 760, tam: 48 });
    K.ondas(g, c[0] + 60, c[1] + 680, 560, 120, tt(lt));
  } });
});
pieza('controles', 'interruptor, deslizador, barra, botón', (g, lt) => {
  K.aurora(g, tt(lt), { paleta: 'fria', semilla: 4 });
  K.panel(g, 90, 600, 900, 760, { contenido: (g, c) => {
    K.icono(g, 'luna', c[0] + 80, c[1] + 110, 64); K.texto(g, 'Descanso', c[0] + 140, c[1] + 110, { tam: 46, peso: 600, alinea: 'left', sombra: false });
    K.interruptor(g, c[0] + c[2] - 130, c[1] + 110, K.limita(lt * 2));
    K.icono(g, 'sol', c[0] + 80, c[1] + 290, 64); K.texto(g, 'Brillo', c[0] + 140, c[1] + 290, { tam: 46, peso: 600, alinea: 'left', sombra: false });
    K.deslizador(g, c[0] + 60, c[1] + 400, c[2] - 120, 0.3 + lt * 0.5);
    K.barra(g, c[0] + 60, c[1] + 560, c[2] - 120, 0.62, { texto: 'Cargando' });
  } });
  K.boton(g, 'Continuar', 540, 1250, { pulso: K.pulso(lt, 0.2, 0.6) });
});
pieza('escribe', 'texto que llega palabra a palabra', (g, lt) => { K.aurora(g, tt(lt), { semilla: 9 }); K.escribe(g, ['Primero se calienta,', 'después se mueve', 'y al final se rompe.'], 540, 860, 0.2 + lt * 1.6, 0, { tam: 66, peso: 300, alinea: 'center', sombra: true }); });

// ---- rótulos y datos
pieza('titulo', 'Montserrat 300, palabra a palabra', (g, lt) => { K.aurora(g, tt(lt), { semilla: 10 }); K.titulo(g, 'Piensa\nen luz', 540, 900, { tam: 190, t: 0.3 + lt * 1.4, t0: 0, brillo: -1 + lt * 2 }); K.etiqueta(g, 'subtítulo pequeño', 540, 1180, { cristal: false, tam: 40 }); });
pieza('cifra', "cifra y cuenta(): '1.250 €'", (g, lt) => { K.aurora(g, tt(lt), { paleta: 'calida', semilla: 4 }); K.cifra(g, K.cuenta(0.3 + lt * 0.7, 0, 0.9, 0, 1250), 540, 900, { tam: 260, unidad: '€', max: 900 }); K.etiqueta(g, 'al año', 540, 1160, { icono: 'calendario' }); });
pieza('etiquetas', 'pastillas: punto, icono, activa', (g, lt) => {
  K.aurora(g, tt(lt), { semilla: 11 });
  K.etiqueta(g, 'En camino', 540, 700, { punto: L.acento }); K.etiqueta(g, '08:30', 540, 900, { icono: 'reloj' });
  K.etiqueta(g, 'Listo', 540, 1100, { icono: 'check', activo: 1 }); K.etiqueta(g, 'versalitas sin cristal', 540, 1280, { cristal: false });
});
pieza('flecha y nodos', 'proceso: 1 → 2 → 3', (g, lt) => {
  K.aurora(g, tt(lt), { paleta: 'fria', semilla: 7 });
  K.flecha(g, [[300, 720], [560, 690], [760, 840]], { u: 1, viaje: lt });
  K.flecha(g, [[760, 1010], [560, 1180], [330, 1240]], { u: 0.4 + lt * 0.6 });
  K.nodo(g, 220, 720, 90, { texto: '1' }); K.nodo(g, 820, 920, 90, { icono: 'engranaje', activo: 1 }); K.nodo(g, 250, 1260, 90, { texto: '3' });
});
pieza('anillo', 'progreso en degradado', (g, lt) => { K.aurora(g, tt(lt), { semilla: 12 }); K.anillo(g, 540, 960, 260, 0.35 + lt * 0.5, { texto: String(Math.round((0.35 + lt * 0.5) * 100)), unidad: '%', grosor: 22 }); });
pieza('barras', 'barras de cristal; la ganadora, de luz', (g, lt) => { K.aurora(g, tt(lt), { semilla: 13 }); K.barras(g, 150, 700, 780, 620, [3, 5, 4, 8], { u: 0.4 + lt, resalta: 3, etiquetas: ['ene', 'feb', 'mar', 'abr'], valores: ['3', '5', '4', '8'] }); });
pieza('grafica', 'línea de datos con área y punto', (g, lt) => { K.aurora(g, tt(lt), { paleta: 'fria', semilla: 14 }); K.panel(g, 70, 680, 940, 620, { contenido: (g, c) => { K.texto(g, 'Consumo', c[0] + 50, c[1] + 80, { tam: 44, peso: 600, alinea: 'left', sombra: false }); K.grafica(g, c[0] + 60, c[1] + 180, c[2] - 120, 340, [4, 6, 5, 8, 7, 11, 10, 14], { u: 0.3 + lt * 0.7 }); } }); });

// ---- transición
pieza('niebla', "tr: 'niebla' (a mitad)", (g, lt, T, t) => {
  const antes = document.createElement('canvas'); antes.width = 1080; antes.height = 1920;
  const a = antes.getContext('2d'); K.aurora(a, tt(lt), { paleta: 'calida' }); K.titulo(a, 'Antes', 540, 900, { tam: 180 });
  const nuevo = document.createElement('canvas'); nuevo.width = 1080; nuevo.height = 1920;
  const b = nuevo.getContext('2d'); K.aurora(b, tt(lt), { paleta: 'fria', semilla: 3 }); K.titulo(b, 'Después', 540, 900, { tam: 180 });
  const k = 0.5;
  g.filter = `blur(${(1 - k) * 12}px)`; g.drawImage(nuevo, 0, 0);
  g.filter = `blur(${k * 16}px)`; g.globalAlpha = 1 - k; g.drawImage(antes, 0, 0);
  g.filter = 'none'; g.globalAlpha = 1;
});

let t0 = 0;
export const SHOTS = S.map((s) => ({ ...s, start: (t0 += 1) - 1, end: t0 }));
export const DURATION = t0;
