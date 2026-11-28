// piezas.js: un plano por pieza del kit, para la hoja de muestras (estilos/plano/muestras.mjs). Cada plano dura 1 s y
// en su final (lt ≈ 0,95) todo está dibujado. Si añades una pieza al kit, añade aquí su muestra.
import * as K from '/motor/src/kit.js';

const L = K.LOOK;
const SH = [];
const u = (lt, a = 0, d = 0.6) => K.tramo(lt, a * 0.5, d);   // todo acaba antes de lt 0,8
function muestra(nombre, texto, fn, c = K.cam(540, 960, 1)) {
  const i = SH.length;
  SH.push({ nombre, texto, start: i, end: i + 1, dibuja: (g, lt, T, t) => { K.fondo(g, c); K.conCamara(g, c, (g) => fn(g, lt, t)); K.acabado(g, t); } });
}

muestra('papel', 'fondo: la hoja de cianotipo', (g, lt) => {
  K.marco(g, 40, 120, 1000, 1680, { u: u(lt) });
  K.rotulo(g, 'HOJA DE CIANOTIPO', 540, 900, { tam: 54, alinea: 'center', u: u(lt) });
  K.rotulo(g, 'PLIEGUES · FIBRAS · MOTAS · BORDES LAVADOS', 540, 990, { tam: 24, alinea: 'center', u: u(lt), espacio: 1.6 });
  K.pieDeLamina(g, { u: u(lt, 0.2), titulo: 'LÁMINA', plano: 'A-01', hoja: '1 DE 1' });
}, K.cam(540, 960, 0.9));

muestra('sitios', 'sitio: la hoja entera y sus 9 sitios', (g, lt) => {
  for (const [nombre, [dx, dy]] of Object.entries(K.SITIOS)) {
    K.traza(g, K.P.rect(dx, dy, 1080, 1920), { peso: 4, u: u(lt), plumin: false, tipo: nombre === 'centro' ? 'continua' : 'oculta' });
    K.rotulo(g, nombre, dx + 540, dy + 960, { tam: 90, alinea: 'center', u: u(lt, 0.1) });
  }
}, K.cam(550, 925, 0.3));

muestra('pluma', 'traza: 4 pesos y 5 tipos de línea', (g, lt) => {
  ['contorno', 'detalle', 'fina', 'pelo'].forEach((p, i) => { K.traza(g, K.P.linea([120, 600 + i * 90], [700, 600 + i * 90]), { peso: p, u: u(lt, i * 0.05) }); K.rotulo(g, p, 740, 600 + i * 90, { tam: 30, u: u(lt) }); });
  ['continua', 'eje', 'oculta', 'fantasma', 'puntos'].forEach((p, i) => { K.traza(g, K.P.linea([120, 1000 + i * 90], [700, 1000 + i * 90]), { peso: 'detalle', tipo: p, u: u(lt, 0.1) }); K.rotulo(g, p, 740, 1000 + i * 90, { tam: 30, u: u(lt) }); });
});

muestra('rotulo', 'rotulo: la letra de un trazo', (g, lt) => {
  const lineas = ['ABCDEFGHIJKLM', 'NÑOPQRSTUVWXYZ', 'ÁÉÍÓÚÜ ¿?¡! «»', '0123456789', '12.500 € · 3,5 % · 2×', '+ - = / ( ) : ; #', 'Ø ± ≈ ≤ ≥ → ← ↑ ↓ ▽ ✓ °', 'αβγδεθλμπρστφω ΔΣΩ'];
  lineas.forEach((l, i) => K.rotulo(g, l, 90, 560 + i * 118, { tam: 54, u: u(lt, i * 0.05, 0.7) }));
});

muestra('plumin', 'plumin: la punta que dibuja', (g, lt) => {
  const f = K.P.curva([[140, 1200], [330, 760], [560, 1100], [800, 680], [930, 900]]);
  K.traza(g, f, { peso: 'pelo', tipo: 'puntos', alfa: 0.5, plumin: false });
  K.traza(g, f, { u: 0.62 });
  K.rotulo(g, 'SE DIBUJA', 300, 1350, { tam: 52, u: 0.7 });
});

muestra('rayado', 'rayado: la sección (simple y cruzado)', (g, lt) => {
  const a = K.P.rect(140, 620, 360, 420), b = K.P.circulo(760, 830, 180), c = K.P.poligono([[160, 1150], [920, 1150], [920, 1250], [560, 1250], [560, 1400], [160, 1400]]);
  K.forma(g, a, { u: u(lt) }); K.rayado(g, a, { u: u(lt, 0.2) });
  K.forma(g, b, { u: u(lt) }); K.rayado(g, b, { u: u(lt, 0.2), cruzado: true });
  K.forma(g, c, { u: u(lt) }); K.rayado(g, c, { u: u(lt, 0.2), sep: 22, angulo: 45 });
});

muestra('cota', 'cota: mide y escribe su número', (g, lt) => {
  const r = K.P.rect(220, 700, 520, 360);
  K.forma(g, r, { u: u(lt) });
  K.cota(g, [220, 1060], [740, 1060], { sep: -80, texto: '520', u: u(lt, 0.1) });
  K.cota(g, [740, 700], [740, 1060], { sep: -90, texto: '360', u: u(lt, 0.15) });
  K.forma(g, K.P.circulo(480, 880, 100), { u: u(lt) });
  K.cota(g, [380, 880], [580, 880], { sep: 0.01, prefijo: 'Ø', texto: '200', u: u(lt, 0.2), tam: 26 });
  K.cota(g, [220, 1260], [880, 1260], { sep: 0.01, texto: '0,66 M', u: u(lt, 0.25) });
});

muestra('globo-llamada', 'globo y llamada: piezas y notas', (g, lt) => {
  const f = K.P.rect(300, 780, 420, 300, 30);
  K.forma(g, f, { u: u(lt) });
  K.globo(g, [380, 860], [200, 650], 1, { u: u(lt, 0.1) });
  K.globo(g, [700, 1000], [880, 1180], 2, { u: u(lt, 0.15) });
  K.llamada(g, [520, 930], [820, 650], 'NOTA DE UNA LÍNEA', { u: u(lt, 0.2), lado: 'izq', tam: 32 });
  K.llamada(g, [320, 1060], [230, 1300], 'OTRA NOTA, A LA DERECHA', { u: u(lt, 0.25), lado: 'der', tam: 32 });
});

muestra('ejes-corte', 'cruzEje, eje y corte A-A', (g, lt) => {
  K.forma(g, K.P.circulo(540, 900, 230), { u: u(lt) });
  K.forma(g, K.P.circulo(540, 900, 90), { u: u(lt), relleno: 'tinte' });
  K.cruzEje(g, 540, 900, 230, { u: u(lt) });
  K.corte(g, [200, 1250], [880, 1250], 'A', { u: u(lt, 0.1) });
  K.eje(g, [150, 1330], [930, 1330], { u: u(lt) });
});

muestra('flecha', 'flecha: proceso, con algo que viaja', (g, lt, t) => {
  K.flecha(g, K.P.curva([[150, 700], [450, 620], [700, 820], [880, 760]]), { u: u(lt), viaja: t + 0.4 });
  K.flecha(g, K.P.poligono([[200, 1000], [880, 1000]], false), { u: u(lt), doble: true, peso: 'fina' });
  K.flecha(g, K.P.poligono([[880, 1150], [880, 1300], [200, 1300]], false), { u: u(lt), tipo: 'oculta' });
});

muestra('escala-regla', 'escala gráfica y regla', (g, lt) => {
  K.escala(g, 200, 760, { u: u(lt), largo: 640, tramos: 4, unidad: 'M' });
  K.regla(g, 150, 1120, 760, [{ en: 0, texto: '0 S' }, { en: 0.25, texto: '1' }, { en: 0.5, texto: '2' }, { en: 0.75, texto: '3' }, { en: 0.125, mayor: false }, { en: 0.375, mayor: false }, { en: 0.625, mayor: false }, { en: 1, texto: '4 S' }], { u: u(lt) });
  K.regla(g, 200, 1420, 220, 4, { u: u(lt), vertical: true });
});

muestra('figura', 'figura: FIG. 1 se tacha, pasa a 2 y se borra', (g, lt) => {
  K.figura(g, 140, 700, 1, 'VISTA EN ALZADO', { u: u(lt), tam: 80 });
  K.figura(g, 140, 1000, 2, 'DETALLE A (CAMBIO)', { u: 1, antes: 1, cambio: u(lt, 0.1), tam: 80 });
  K.figura(g, 140, 1300, 2, 'DETALLE A (BORRA)', { u: 1, antes: 1, cambio: 1, borra: 0.5 + 0.5 * u(lt, 0.4), tam: 80 });
});

muestra('cajetin', 'cajetin: el bloque de datos', (g, lt) => {
  K.cajetin(g, 110, 760, 860, [[{ etiqueta: 'TÍTULO', valor: 'NOMBRE DE LO DIBUJADO' }], [{ etiqueta: 'PLANO N.º', valor: 'A-01', ancho: 0.34 }, { etiqueta: 'ESCALA', valor: '1:10', ancho: 0.33 }, { etiqueta: 'HOJA', valor: '1 DE 3', ancho: 0.33 }], [{ etiqueta: 'ESTADO', valor: 'EN REVISIÓN' }]], { u: u(lt), alto: 110 });
});

muestra('notas', 'notas: la columna de notas', (g, lt) => {
  K.notas(g, 130, 700, 800, ['LAS COTAS VAN EN MILÍMETROS.', 'LO RAYADO ES UN CORTE.', 'LA LÍNEA A RAYAS NO SE VE.'], { u: u(lt), tam: 32 });
});

muestra('tabla', 'tabla: lista de piezas o datos', (g, lt) => {
  K.tabla(g, 100, 700, [{ titulo: 'N.º', ancho: 110 }, { titulo: 'DESCRIPCIÓN', ancho: 520 }, { titulo: 'CANT.', ancho: 250, alinea: 'right' }], [['1', 'BASE', '1'], ['2', 'TAPA', '1'], ['3', 'TORNILLO M4', '6'], ['4', 'MUELLE', '2']], { u: u(lt), alto: 74, tam: 30, marca: 2 });
});

muestra('sello', 'sello: el único color, una vez', (g, lt, t) => {
  K.figura(g, 140, 760, 3, 'VISTA GENERAL', { tam: 60 });
  K.sello(g, 540, 1080, 'APROBADO', { t: lt, t0: 0.3, sub: 'REV. 2' });
});

muestra('caja', 'caja: prisma isométrico', (g, lt) => {
  const v = K.vista(540, 820, 1.4);
  K.caja(g, v, [-160, -120, 0], [320, 240, 200], { u: u(lt), rayado: 'izq' });
});

muestra('cilindro', 'cilindro isométrico', (g, lt) => {
  const v = K.vista(540, 1250, 1.3);
  K.cilindro(g, v, [0, 0, 0], 170, 340, { u: u(lt) });
});

muestra('extruye', 'extruye: de planta a objeto (k 0 → 1)', (g, lt) => {
  const perfil = K.P.poligono([[160, 760], [460, 760], [460, 900], [320, 900], [320, 1060], [160, 1060]]);
  K.extruye(g, perfil, 160, 0, { u: u(lt) });
  K.extruye(g, K.mueve(perfil, 400, 400), 160, 1, { u: u(lt) });
  K.flecha(g, K.P.curva([[480, 1000], [560, 1100], [600, 1180]]), { u: u(lt), peso: 'fina' });
  K.rotulo(g, 'K = 0', 200, 700, { tam: 30, u: u(lt) }); K.rotulo(g, 'K = 1', 600, 1520, { tam: 30, u: u(lt) });
});

muestra('despiece', 'separa: piezas que salen de una en una', (g, lt) => {
  const v = K.vista(470, 1060, 1.05);
  [0, 1, 2].forEach((i) => { const k = K.separa(0.9, 0, i, { paso: 0.1 }); K.caja(g, v, [-130 + 160 * i * k, -130, 70 * i + 30 * i * k], [260, 260, 60], { u: 1, ocultas: false }); });
  K.eje(g, [220, 1210], [880, 830]);
});

muestra('persona', 'persona: maniquí de frente, con cota', (g, lt) => {
  K.persona(g, 330, 1400, 820, K.POSES.pie, { u: u(lt), cota: true });
  K.persona(g, 680, 1400, 820, K.POSES.senala, { u: u(lt, 0.1) });
});

muestra('persona-perfil', 'persona: de perfil (anda, sentado, empuja)', (g, lt, t) => {
  K.persona(g, 270, 1400, 640, K.POSES.anda(t), { u: u(lt) });
  K.traza(g, K.P.linea([60, 1400], [1020, 1400]), { peso: 'detalle' });
  K.forma(g, K.P.poligono([[560, 1400], [560, 1080], [740, 1080], [740, 1400]], false), { relleno: null, peso: 'fina' });
  K.persona(g, 620, 1400, 640, K.POSES.sentado, { u: u(lt, 0.1) });
  K.persona(g, 880, 1060, 380, K.POSES.empuja, { u: u(lt, 0.15) });
});

muestra('pantalla', 'pantalla: móvil y ventana en alambre', (g, lt) => {
  K.pantalla(g, 120, 640, 330, 660, { tipo: 'movil', u: u(lt), boton: 'ACEPTAR', titulo: 'INICIO' });
  K.pantalla(g, 510, 700, 460, 380, { tipo: 'ventana', u: u(lt, 0.1), titulo: 'VENTANA' });
  K.ui.cursor(g, 760, 980, 44, u(lt, 0.3));
  K.ui.casilla(g, 540, 1180, 44, u(lt, 0.4)); K.rotulo(g, 'CASILLA', 610, 1202, { tam: 28, u: u(lt) });
});

muestra('monitor', 'pantalla: monitor, con cotas', (g, lt) => {
  K.pantalla(g, 150, 720, 780, 470, { tipo: 'monitor', u: u(lt), cotas: true, textoAncho: '600', textoAlto: '340', contenido: (g, a, k) => { K.ui.barra(g, a.x, a.y, a.w, 50, 'PANEL', k); K.barras(g, a.x + 30, a.y + a.h - 30, a.w * 0.55, a.h - 130, [{ valor: 3 }, { valor: 5 }, { valor: 8, marca: true }], { u: k, tam: 20 }); K.ui.texto(g, a.x + a.w * 0.66, a.y + 100, a.w * 0.3, 5, 34, k); } });
});

muestra('engranaje', 'engranaje y muelle (giran engranados)', (g, lt, t) => {
  const g1 = K.aGolpes(t, 2) * (2 * Math.PI / 18);
  K.engranaje(g, 400, 860, 220, 18, { giro: g1, u: u(lt) });
  K.engranaje(g, 400 + 220 + 120 + 2, 860, 120, 10, { giro: -g1 * 18 / 10 + Math.PI / 10, u: u(lt, 0.1), radios: 0 });
  K.muelle(g, [160, 1300], [900 - 120 * Math.abs(Math.sin(t * 3)), 1300], { u: u(lt), n: 9, w: 70 });
});

muestra('cifra', 'cifra y contador (12.500)', (g, lt) => {
  K.cifra(g, 540, 900, K.contador(lt, 0, 0.8, 0, 12500), { tam: 170, unidad: '€', u: u(lt), textoCota: 'AL AÑO' });
  K.cifra(g, 540, 1250, '3,5', { tam: 120, unidad: '%', u: u(lt, 0.1), cota: false });
});

muestra('barras', 'barras rayadas, la marcada cruzada', (g, lt) => {
  K.barras(g, 140, 1300, 800, 620, [{ valor: 120, nombre: 'ANTES' }, { valor: 180, nombre: 'AHORA' }, { valor: 410, nombre: 'LUEGO', marca: true }], { u: u(lt), tam: 34 });
});

muestra('proceso', 'bloque y flecha: un proceso', (g, lt, t) => {
  const a = K.bloque(g, 290, 600, 500, 130, 'PRINCIPIO', { forma: 'capsula', u: u(lt) });
  const b = K.bloque(g, 290, 850, 500, 150, 'UN PASO', { u: u(lt, 0.1), numero: 1, activo: true });
  const c = K.bloque(g, 320, 1110, 440, 240, '¿SÍ O NO?', { forma: 'rombo', u: u(lt, 0.2) });
  K.flecha(g, K.P.linea(a.abajo, b.arriba), { u: u(lt, 0.1), viaja: t });
  K.flecha(g, K.P.linea(b.abajo, c.arriba), { u: u(lt, 0.2), viaja: t + 0.5 });
  K.flecha(g, K.P.poligono([c.der, [900, c.der[1]], [900, b.der[1]], b.der], false), { u: u(lt, 0.3), peso: 'fina' });
});

muestra('cuadrante', 'cuadrante: indicador de aguja', (g, lt) => {
  K.cuadrante(g, 540, 960, 340, 0.72 + 0.08 * Math.sin(lt * 9) * (1 - lt), { u: u(lt), rotulos: ['0', null, null, null, null, '50', null, null, null, null, '100'], zona: 0.8 });
});

muestra('material', 'material: el rayado de cada material', (g, lt) => {
  const tipos = ['metal', 'cruzado', 'liquido', 'cristal', 'madera', 'hormigon', 'aislante'];
  tipos.forEach((tp, i) => { const x = 110 + (i % 2) * 450, y = 560 + Math.floor(i / 2) * 270, f = K.P.rect(x, y, 380, 190);
    K.forma(g, f, { u: u(lt), peso: 'detalle' }); K.material(g, f, tp, { u: u(lt, 0.15) }); K.rotulo(g, tp, x, y + 222, { tam: 26, u: u(lt) }); });
});

muestra('liquido', 'liquido: sección con nivel ▽ y lo que flota', (g, lt, t) => {
  const hueco = K.P.rect(250, 760, 580, 560);
  K.forma(g, K.P.poligono([[220, 700], [220, 1350], [860, 1350], [860, 700], [830, 700], [830, 1320], [250, 1320], [250, 700]]), { u: u(lt) });
  K.rayado(g, K.P.poligono([[220, 700], [220, 1350], [860, 1350], [860, 700], [830, 700], [830, 1320], [250, 1320], [250, 700]]), { u: u(lt, 0.1) });
  const sup = K.liquido(g, hueco, 930, t, { u: u(lt, 0.1), marca: 760, texto: 'NIVEL' });
  const cx = 470, cy = sup(cx) + 40;   // lo que flota: un cuerpo hundido en parte, que sube y baja con la superficie
  const cubo = K.P.rect(cx - 90, cy - 150, 180, 180, 18);
  K.forma(g, cubo, { u: u(lt, 0.2) }); K.material(g, cubo, 'cristal', { u: u(lt, 0.3) });
});

muestra('cota-angulo', 'cotaAngulo: arco con su valor (12°, α)', (g, lt) => {
  K.traza(g, K.P.linea([200, 1200], [900, 1200]), { peso: 'contorno', u: u(lt) });
  K.traza(g, K.P.linea([200, 1200], [200 + 640 * Math.cos(-0.5), 1200 + 640 * Math.sin(-0.5)]), { peso: 'contorno', u: u(lt) });
  K.cotaAngulo(g, [200, 1200], 420, -28.6, 0, { u: u(lt, 0.1), texto: 'α', tam: 44, lineas: false });
  K.cotaAngulo(g, [600, 760], 140, -90, -60, { u: u(lt, 0.2) });
  K.traza(g, K.P.linea([600, 760], [600, 560]), { peso: 'detalle', u: u(lt) }); K.traza(g, K.P.linea([600, 760], [700, 587]), { peso: 'detalle', u: u(lt) });
});

muestra('en-cara', 'enCara y rotuloIso: rotular una cara', (g, lt) => {
  const v = K.vista(540, 1000, 1.3);
  K.caja(g, v, [-150, -110, 0], [300, 220, 180], { u: u(lt) });
  K.rotuloIso(g, v, [0, 110, 90], 'FRENTE', 'izq', { tam: 34, u: u(lt, 0.2) });
  K.rotuloIso(g, v, [150, 0, 90], 'LADO', 'der', { tam: 34, u: u(lt, 0.25) });
  K.rotuloIso(g, v, [0, 0, 180], 'TAPA', 'arriba', { tam: 40, u: u(lt, 0.3) });
  K.enCara(g, v, [-120, 110, 160], 'izq', (g) => K.traza(g, K.P.rect(0, 0, 70, 40, 6), { peso: 'fina', u: u(lt, 0.3) }));
});

muestra('estira-alternativa', 'estira (de canto) y alternativa (fantasma)', (g, lt) => {
  const puerta = K.P.rect(200, 620, 300, 560), ang = 0.35;
  K.alternativa(g, (g) => K.forma(g, puerta, { u: u(lt) }));
  K.forma(g, K.estira(puerta, Math.cos(1.1), 1, 200, 0), { u: u(lt, 0.1), relleno: 'tinte' });
  K.cotaAngulo(g, [200, 1180], 220, 0, -50, { u: u(lt, 0.2), texto: 'ABRE', lineas: false, tam: 26 });
  K.alternativa(g, (g) => K.estante(g, 620, 1350, 260, 440, { huecos: 2, objetos: false, u: 1 }));
  K.estante(g, 620, 1350, 260, 440, { huecos: 2, objetos: false, inclina: -ang * 0.3, u: u(lt, 0.2) });
});

muestra('llega-montaje', 'llega y montaje: las piezas encajan', (g, lt) => {
  const v = K.vista(500, 1120, 1.0);
  [0, 1, 2].forEach((i) => { const k = K.llega(0.55, 0, i, { paso: 0.2 }); const dest = [-130, -130, i * 90]; const o = [dest[0] + 260 * k, dest[1], dest[2] + 120 * k];
    K.caja(g, v, o, [260, 260, 60], { u: 1, ocultas: false });
    if (k > 0.02) K.montaje(g, K.iso(v, o[0] + 130, o[1] + 130, o[2] + 60), K.iso(v, dest[0] + 130, dest[1] + 130, dest[2] + 60), { u: 1, alfa: 0.9 }); });
});

muestra('moneda', 'moneda: de frente y girando de canto', (g, lt, t) => {
  K.moneda(g, 330, 880, 190, { valor: '1', unidad: '€', u: u(lt) });
  K.moneda(g, 780, 880, 150, { canto: 0.35, valor: '1', u: u(lt, 0.1) });
  [1, 0.7, 0.3, 0.05].forEach((k, i) => K.moneda(g, 200 + i * 220, 1300, 90, { canto: k, u: u(lt, 0.2), valor: '2' }));
});

muestra('balanza', 'balanza: dos platos que se inclinan', (g, lt) => {
  const b = K.balanza(g, 540, 1350, 700, 0.12, { u: u(lt) });
  K.forma(g, K.P.rect(b.izq[0] - 70, b.izq[1] - 110, 140, 110), { u: u(lt, 0.2) });
  K.forma(g, K.P.circulo(b.der[0], b.der[1] - 80, 80), { u: u(lt, 0.25) });
});

muestra('estante', 'estante: mueble de tableros (y torcido)', (g, lt) => {
  K.estante(g, 140, 1400, 440, 760, { huecos: 3, u: u(lt) });
  K.alternativa(g, (g) => K.estante(g, 640, 1400, 300, 560, { huecos: 2, objetos: false }));
  K.estante(g, 640, 1400, 300, 560, { huecos: 2, inclina: -0.12, u: u(lt, 0.1) });
});

muestra('nivel', 'nivel: la burbuja se va al lado alto', (g, lt) => {
  K.nivel(g, 540, 800, 700, { u: u(lt) });
  K.nivel(g, 540, 1150, 700, { giro: 0.08, u: u(lt, 0.1) });
  K.cotaAngulo(g, [190, 1180], 300, 0, 4.6, { u: u(lt, 0.2), texto: '4,6°', lineas: true, tam: 28 });
});

muestra('teclado', 'teclado y tecla (se hunde)', (g, lt) => {
  K.teclado(g, 110, 700, 860, { u: u(lt), pulsa: 0.6 });
  K.tecla(g, 200, 1150, 200, 200, 'A', { u: u(lt, 0.1) });
  K.tecla(g, 460, 1150, 300, 200, 'INTRO', { u: u(lt, 0.15), pulsa: 1, activo: true });
});

muestra('prompt-fila', 'ui.prompt y ui.fila: terminal y lista', (g, lt, t) => {
  K.pantalla(g, 90, 620, 900, 360, { tipo: 'ventana', u: u(lt), titulo: 'TERMINAL', contenido: (g, a, k) => { K.ui.prompt(g, a.x + 10, a.y + 40, 'ORDENA LA LISTA', { u: k, t, tam: 36 }); K.ui.prompt(g, a.x + 10, a.y + 120, '', { u: 1, t, tam: 36 }); } });
  ['LEER EL CORREO', 'PAGAR LA LUZ', 'LLAMAR A CASA'].forEach((txt, i) => K.ui.fila(g, 150, 1110 + i * 90, 760, txt, { u: u(lt, 0.1 + i * 0.05), marcada: i < 2 ? u(lt, 0.4) : 0, tacha: i === 0 ? u(lt, 0.5) : 0, tam: 34 }));
});

muestra('rejilla', 'rejilla: unidades que se cuentan', (g, lt) => {
  K.rejilla(g, 120, 640, { columnas: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], paso: 22, n: 365 * Math.min(1, lt * 1.15), cabecera: ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], tam: 18 });
  K.rejilla(g, 460, 650, { cols: 10, filas: 10, paso: 46, n: 70 * Math.min(1, lt * 1.15) });
});

muestra('poses-nuevas', 'persona: agachado, rodillas, monta', (g, lt) => {
  K.traza(g, K.P.linea([60, 1300], [1020, 1300]), { peso: 'detalle' });
  K.persona(g, 220, 1300, 560, K.POSES.agachado, { u: u(lt) });
  K.persona(g, 520, 1300, 560, K.POSES.rodillas, { u: u(lt, 0.05) });
  K.persona(g, 790, 1300, 560, K.POSES.monta, { u: u(lt, 0.1), herramienta: 'destornillador' });
});

export const SHOTS = SH;
export const DURATION = SH.length;
