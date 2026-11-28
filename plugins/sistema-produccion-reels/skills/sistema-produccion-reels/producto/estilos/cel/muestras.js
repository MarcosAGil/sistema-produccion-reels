// La hoja de piezas del look cel: cada pieza del kit (motor/src/) en su recuadro, con el nombre con que se llama.
// node estilos/cel/muestras.mjs la fotografía en estilos/cel/muestras.jpg.
import * as K from './motor/src/kit.js';

const { PAL, P } = K;
const COLS = 6, TW = 300, TH = 380, LAB = 46, CAB = 64, M = 24, T = 1.25;
window.ERRORES = [];

// una celda: el mundo alrededor de (cx, cy) con ancho ww cabe en el recuadro
const celda = (ww, cx, cy, f, o = {}) => ({ ww, cx, cy, f, ...o });

const SECCIONES = [
  ['Papel, tinta y material (papel.js, tinta.js, formas.js)', [
    ['fondo() + mancha(x, y, r)', celda(1080, 540, 960, () => { K.mancha(540, 900, 380, { semilla: 3 }); K.mancha(800, 1400, 200, { semilla: 8, color: PAL.rosa }); })],
    ['trazo(pts, {grosor})', celda(700, 540, 960, () => { [4, 7, 12, 20].forEach((w, i) => K.trazo([[300, 760 + i * 130], [520, 720 + i * 130], [780, 790 + i * 130]], { grosor: w, semilla: i + 1 })); })],
    ['hervor: 4 dibujos (S.h 0..3)', celda(420, 540, 960, () => { const h0 = K.S.h; [[440, 870], [640, 870], [440, 1070], [640, 1070]].forEach(([x, y], i) => { K.S.h = i; K.pinta(P.circulo(x, y, 80), { relleno: PAL.amarillo, semilla: 5 }); K.rotulo(String(i), x, y, { tam: 60, color: PAL.blanco, sombra: false }); }); K.S.h = h0; })],
    ['pinta(forma, {relleno})', celda(800, 540, 960, () => { K.pinta(P.circulo(400, 820, 150), { relleno: PAL.rojo }); K.pinta(P.rect(560, 700, 260, 240, 30), { relleno: PAL.amarillo }); K.pinta(P.estrella(420, 1140, 5, 150, 70), { relleno: PAL.azul }); K.pinta(P.alubia(700, 1130, 240, 200), { relleno: PAL.verde }); })],
    ['sombra · brillo · desfase', celda(800, 540, 960, () => { K.pinta(P.circulo(540, 900, 250), { relleno: PAL.rojo, sombra: true, brillo: true }); K.sombraSuelo(540, 1200, 360); })],
    ['hachura · sombraSuelo', celda(800, 540, 960, () => { const f = P.rect(330, 700, 420, 420, 20); K.pinta(f, { relleno: PAL.amarillo }); K.hachura(f, { separa: 22 }); K.sombraSuelo(540, 1160, 400); })],
    ['P.cuarto (tres caras)', celda(800, 540, 960, () => { const q = P.cuarto(330, 820, 340, 280, { fondo: 0.4 }); K.pinta(q.lado, { relleno: K.mezcla(PAL.azul, PAL.tinta, 0.3), sombra: 0.5 }); K.pinta(q.frente, { relleno: PAL.azul }); K.pinta(q.tapa, { relleno: K.mezcla(PAL.azul, PAL.blanco, 0.35) }); })],
    ['estira (smear) · bote', celda(900, 540, 960, () => { K.velocidad(420, 960, 1, 0, { n: 4, largo: 200 }); K.pinta(K.estira(P.circulo(800, 960, 110), 1, 0, 2.4), { relleno: PAL.amarillo }); const b = K.bote(0.5, 0.3, 0.5, 100); K.pinta(K.mueve(P.circulo(0, -110, 110), { x: 300, y: 1250, sx: 1.25, sy: 0.8 }), { relleno: PAL.rojo }); })],
    ['suelo(y) · gota · alubia', celda(900, 540, 960, () => { K.suelo(1180, 120, 960, { sombra: true }); K.pinta(P.gota(360, 1000, 110), { relleno: '#8fd0f5', brillo: true }); K.pinta(P.alubia(700, 1030, 280, 240), { relleno: PAL.rosa, sombra: true }); })],
  ]],
  ['Personas (figuras.js): persona(x, y, s, { pose, animo, pelo, piel, camiseta, pantalon })', [
    ['POSES.quieto', celda(900, 540, 1000, () => K.persona(540, 1350, 720, { pose: K.POSES.quieto }))],
    ['POSES.saluda(t)', celda(900, 540, 1000, () => K.persona(540, 1350, 720, { pose: K.POSES.saluda(T), animo: 'feliz', pelo: 'largo', piel: 1, camiseta: PAL.amarillo, pantalon: PAL.rojo, colorPelo: '#6b3a1e' }))],
    ['POSES.senala', celda(900, 540, 1000, () => K.persona(470, 1350, 720, { pose: K.POSES.senala, pelo: 'gorra', piel: 2, camiseta: PAL.verde, pantalon: '#3a3a55' }))],
    ['POSES.celebra', celda(900, 540, 1000, () => K.persona(540, 1350, 720, { pose: K.POSES.celebra, animo: 'risa', pelo: 'rizos', piel: 3, camiseta: PAL.azul, pantalon: PAL.amarillo, colorPelo: '#1c1613' }))],
    ['POSES.piensa', celda(900, 540, 1000, () => K.persona(540, 1350, 720, { pose: K.POSES.piensa, animo: 'duda', pelo: 'coleta', camiseta: PAL.rosa, colorPelo: '#c4572a' }))],
    ['POSES.encoge', celda(900, 540, 1000, () => K.persona(540, 1350, 720, { pose: K.POSES.encoge, animo: 'triste', pelo: 'calvo', piel: 2, camiseta: PAL.gris }))],
    ['POSES.jarras', celda(900, 540, 1000, () => K.persona(540, 1350, 720, { pose: K.POSES.jarras, animo: 'enfado', pelo: 'corto', piel: 1, camiseta: PAL.rojo, pantalon: PAL.tinta }))],
    ['POSES.carga + caja', celda(900, 540, 1000, () => { K.persona(540, 1350, 720, { pose: K.POSES.carga, animo: 'normal', pelo: 'gorra', colorGorra: PAL.rojo, camiseta: PAL.amarillo }); K.caja(430, 860, 220, 170, { fondo: 0.25 }); })],
    ['POSES.ofrece + enMano', celda(900, 540, 1000, () => K.persona(470, 1350, 720, { pose: K.POSES.ofrece, animo: 'feliz', pelo: 'largo', camiseta: PAL.verde, enMano: (x, y) => K.moneda(x + 30, y - 70, 60) }))],
    ['POSES.anda(t)', celda(900, 540, 1000, () => K.persona(540, 1350, 720, { pose: K.POSES.anda(T), pelo: 'corto', piel: 3, camiseta: PAL.azul }))],
    ['POSES.corre(t) + velocidad', celda(900, 540, 1000, () => { K.velocidad(470, 1050, 1, 0, { n: 4, largo: 260, ancho: 300 }); K.persona(540, 1350, 720, { pose: K.POSES.corre(T + 0.08), animo: 'sorpresa', pelo: 'coleta', camiseta: PAL.rojo, giro: 0.12 }); })],
    ['POSES.salta + bote', celda(900, 540, 1000, () => K.persona(540, 1300, 720, { pose: K.POSES.salta, animo: 'risa', pelo: 'rizos', piel: 1, camiseta: PAL.amarillo, sx: 0.92, sy: 1.08 }))],
  ]],
  ['Caras (figuras.js): cara(x, y, r, { animo, mira }) va en una persona o en cualquier cosa', K.CARAS.map((a) => [`'${a}'`, celda(420, 540, 960, () => { K.pinta(P.circulo(540, 960, 170), { relleno: PAL.piel[0] }); K.cara(540, 975, 140, { animo: a }); })]).concat([
    ['cara en un objeto', celda(700, 540, 960, () => { K.pinta(P.rect(360, 780, 360, 360, 40), { relleno: PAL.amarillo, sombra: true, brillo: true }); K.cara(540, 980, 130, { animo: 'feliz', mira: [0.4, 0] }); })],
    ['guante(x, y, r)', celda(500, 540, 960, () => { K.guante(450, 900, 70, 0); K.guante(640, 1030, 70, 1.2); })],
    ['personas a escala', celda(1080, 540, 1000, () => { K.persona(300, 1380, 760, { pelo: 'corto', camiseta: PAL.azul }); K.persona(620, 1380, 600, { pelo: 'largo', piel: 2, camiseta: PAL.rojo, animo: 'feliz' }); K.persona(860, 1380, 420, { pelo: 'rizos', piel: 1, camiseta: PAL.amarillo, animo: 'risa', pose: K.POSES.celebra }); })],
  ])],
  ['Objetos de modelo (objetos.js): así se construye cualquier cosa con P.* y pinta()', [
    ['caja(x, y, w, h)', celda(800, 540, 960, () => K.caja(320, 860, 380, 300))],
    ['caja({ abierta, cara })', celda(800, 540, 960, () => K.caja(320, 900, 380, 300, { abierta: 1, cara: 'feliz', color: '#e0a55e' }))],
    ['movil(x, y, h, {pantalla})', celda(800, 540, 960, () => K.movil(540, 960, 560, { giro: -0.08, pantalla: (x, y, w, h) => { K.burbuja('¡hola!', x + 20, y + 60, { tam: 34 }); K.burbuja('ya llego', x + w - 20, y + 190, { tam: 34, lado: 'der' }); } }))],
    ['pantalla(x, y, w, h, {pantalla})', celda(900, 540, 960, () => K.pantalla(540, 900, 640, 420, { pantalla: (x, y, w, h) => { const d = K.ventana(x + 16, y + 16, w - 32, h - 32, { titulo: 'pedidos' }); K.renglones(d.x, d.y + 10, d.w * 0.7, 3, { alto: 14, separa: 38 }); } }))],
    ['taza(x, y, r)', celda(700, 540, 960, () => K.taza(520, 1000, 150))],
    ['moneda(x, y, r, {giro})', celda(800, 540, 960, () => { K.moneda(400, 960, 150); K.moneda(700, 960, 150, { giro: 0.38 }); })],
    ['bombilla(x, y, r, {encendida})', celda(800, 540, 960, () => K.bombilla(540, 930, 150))],
    ['casa(x, y, w)', celda(900, 540, 960, () => K.casa(540, 1180, 500))],
    ['arbol(x, y, h, {frutos})', celda(900, 540, 960, () => K.arbol(540, 1320, 720, { frutos: true }))],
    ['reloj(x, y, r, {hora})', celda(800, 540, 960, () => K.reloj(540, 960, 230, { hora: 10.25 }))],
    ['mesa(x, y, w) + taza', celda(900, 540, 960, () => { K.mesa(540, 1000, 600); K.taza(470, 900, 80, { humo: false, color: PAL.azul }); })],
    ['nube(x, y, w)', celda(900, 540, 960, () => { K.nube(540, 960, 560); })],
  ]],
  ['Pantallas e interfaz (interfaz.js)', [
    ['ventana + renglones + boton', celda(900, 540, 960, () => { const d = K.ventana(200, 700, 680, 540, { titulo: 'mi app' }); K.renglones(d.x, d.y + 20, d.w * 0.8, 4, { alto: 16 }); K.boton('Enviar', 540, 1140, { tam: 50 }); })],
    ['cursor(x, y, {pulsa})', celda(700, 540, 960, () => { K.boton('Comprar', 520, 940, { tam: 56, color: PAL.verde, pulsa: 1 }); K.cursor(600, 960, { pulsa: 1, tam: 110 }); })],
    ['barra(x, y, w, h, k)', celda(900, 540, 960, () => { K.barra(170, 860, 740, 80, 0.7); K.barra(170, 1000, 740, 80, 0.35, { color: PAL.rojo }); })],
    ['burbuja(str, x, y, {lado})', celda(900, 540, 960, () => { K.burbuja('¿llega hoy?', 160, 800, { tam: 50 }); K.burbuja('¡sí, a las 5!', 920, 960, { tam: 50, lado: 'der' }); })],
    ['ventana oscura + linea', celda(900, 540, 960, () => { const d = K.ventana(160, 720, 760, 480, { titulo: 'terminal', oscura: true, color: PAL.gris }); K.linea('$ instalar', d.x, d.y + 30, { tam: 40, caret: false }); K.linea('listo', d.x, d.y + 100, { tam: 40, color: PAL.amarillo }); })],
    ['pantalla(o.oscura) + cifra', celda(900, 540, 960, () => K.pantalla(540, 900, 640, 420, { pantalla: (x, y, w, h) => { K.cifra('98', x + w / 2, y + h / 2, { tam: 200, unidad: '%', color: PAL.verde }); } }))],
  ]],
  ['Cifras, gráficas, flechas y procesos (datos.js)', [
    ['cifra(valor, x, y, {unidad})', celda(1000, 540, 960, () => K.cifra('1.240', 540, 960, { tam: 230, unidad: ' €' }))],
    ['cifra en rojo + chispas', celda(1000, 540, 960, () => { K.chispas(540, 960, 300, 0.4, 0.05, { n: 7 }); K.cifra('87', 540, 960, { tam: 300, unidad: '%', color: PAL.rojo }); })],
    ['barras(x, y, w, h, valores)', celda(1000, 540, 960, () => K.barras(200, 1250, 680, 520, [3, 5, 8, 6], { etiquetas: ['L', 'M', 'X', 'J'] }))],
    ['tarta(x, y, r, partes)', celda(900, 540, 960, () => K.tarta(540, 940, 260, [0.25, 0.45, 0.3]))],
    ['flecha(pts, {u})', celda(900, 540, 960, () => { K.flecha([[220, 1150], [420, 850], [800, 820]]); K.flecha([[250, 1250], [800, 1200]], { grosor: 8, color: PAL.rojo }); })],
    ['flechaGorda(x0, y0, x1, y1)', celda(900, 540, 960, () => K.flechaGorda(200, 1050, 860, 850, { ancho: 90 }))],
    ['pasos(xs, y, {activo})', celda(1080, 540, 960, () => K.pasos([200, 540, 880], 960, { activo: 1, r: 90 }))],
    ['bien · mal', celda(800, 540, 960, () => { K.bien(380, 960, 220); K.mal(720, 960, 200); })],
    ['cuenta(t, t0, d, desde, hasta)', celda(1000, 540, 960, () => { K.cifra(String(K.cuenta(0.4, 0, 1, 0, 365)), 540, 900, { tam: 220, color: PAL.amarillo }); K.etiqueta('días', 700, 1100, { tam: 60 }); })],
  ]],
  ['Efectos cel (efectos.js): uno o dos por plano, en las llegadas y los golpes', [
    ['chispa · chispas', celda(800, 540, 960, () => { K.chispa(540, 960, 160); K.chispas(540, 960, 280, 0.4, 0.05, { n: 8, tam: 50 }); })],
    ['estallido(x, y, r)', celda(900, 540, 960, () => K.estallido(540, 960, 330))],
    ['estallido + rotulo', celda(900, 540, 960, () => { K.estallido(540, 960, 360, { color: PAL.rojo, puntas: 13 }); K.rotulo('¡ZAS!', 540, 960, { tam: 150, giro: -0.1 }); })],
    ['humo(x, y, r, u)', celda(900, 540, 960, () => { K.humo(380, 1000, 180, 0.35, { semilla: 3 }); K.humo(720, 940, 200, 0.7, { semilla: 6 }); })],
    ['velocidad(x, y, dx, dy)', celda(900, 540, 960, () => { K.velocidad(500, 960, 1, 0, { n: 6, largo: 320, ancho: 300 }); K.pinta(P.circulo(620, 960, 120), { relleno: PAL.rojo, brillo: true }); })],
    ['radiales(x, y, r0, r1)', celda(900, 540, 960, () => { K.radiales(540, 960, 200, 420, { n: 16 }); K.bombilla(540, 930, 120, { encendida: 1 }); })],
    ['temblor(x, y, r)', celda(800, 540, 960, () => { K.movil(540, 960, 400, { color: PAL.rojo }); K.temblor(540, 960, 260); })],
    ['gotas(x, y, s, {u})', celda(800, 540, 960, () => { K.pinta(P.circulo(540, 1000, 170), { relleno: PAL.piel[1] }); K.cara(540, 1010, 140, { animo: 'sorpresa' }); K.gotas(700, 830, 160, { u: 0.4 }); })],
    ['nube + humo + chispas', celda(1000, 540, 960, () => { K.nube(500, 860, 440); K.humo(540, 1150, 170, 0.5); K.chispas(560, 1060, 300, 0.4, 0.05, { n: 5 }); })],
  ]],
  ['Letra (texto.js): Nunito 900 con tinta, color descuadrado y sombra de tinta; hierve letra a letra', [
    ['rotulo(str, x, y, {tam, color})', celda(1000, 540, 960, () => { K.rotulo('el título', 540, 860, { tam: 150 }); K.rotulo('otra línea', 540, 1080, { tam: 110, color: PAL.rojo }); })],
    ['rotulo con \\n y giro', celda(1000, 540, 960, () => K.rotulo('¿Y ahora\nqué hago?', 540, 960, { tam: 130, color: PAL.blanco, giro: -0.06 }))],
    ['rotulo(t, t0): letra a letra', celda(1000, 540, 960, () => K.rotulo('saltando', 540, 960, { tam: 150, t: 0.3, t0: 0.05 }))],
    ['etiqueta(str, x, y)', celda(800, 540, 960, () => { K.etiqueta('Sc. 05', 380, 840, { tam: 60 }); K.etiqueta('nº 073', 640, 1000, { tam: 60, giro: 0.05 }); K.etiqueta('antes', 420, 1140, { tam: 56, color: PAL.tinta }); })],
    ['bocadillo(str, x, y, {hacia})', celda(1000, 540, 960, () => K.bocadillo('¡Mira\nesto!', 560, 860, { tam: 70, hacia: [330, 1180] }))],
    ['tildes y signos', celda(1000, 540, 960, () => { K.rotulo('ÁÉÍÓÚ ñ ¿?¡!', 540, 880, { tam: 100, color: PAL.blanco }); K.rotulo('0123456789 € %', 540, 1060, { tam: 90 }); })],
  ]],
];

async function main() {
  const letras = [
    new FontFace('Nunito', 'url(motor/fonts/nunito-900.ttf)', { weight: '900' }),
    new FontFace('Nunito', 'url(motor/fonts/nunito-800.ttf)', { weight: '800' }),
    new FontFace('JetBrains Mono', 'url(motor/fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
  ];
  for (const f of letras) document.fonts.add(await f.load());
  let filas = 0; for (const [, it] of SECCIONES) filas += Math.ceil(it.length / COLS);
  const hoja = document.getElementById('hoja');
  hoja.width = COLS * TW + (COLS + 1) * M; hoja.height = 110 + SECCIONES.length * CAB + filas * (TH + LAB + M) + M;
  const g = hoja.getContext('2d');
  g.fillStyle = '#2a211c'; g.fillRect(0, 0, hoja.width, hoja.height);
  g.fillStyle = PAL.papel; g.font = '900 54px Nunito'; g.fillText('cel: las piezas del kit (motor/src)', M, 72);
  K.ponTiempo(T);
  const celdaLienzo = document.createElement('canvas'); celdaLienzo.width = TW; celdaLienzo.height = TH;
  let y = 110;
  for (const [titulo, items] of SECCIONES) {
    g.fillStyle = PAL.amarillo; g.font = '800 30px Nunito'; g.fillText(titulo, M, y + 40); y += CAB;
    items.forEach(([nombre, c], i) => {
      const col = i % COLS, x = M + col * (TW + M);
      if (col === 0 && i > 0) y += TH + LAB + M;
      const cg = celdaLienzo.getContext('2d');
      cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, TW, TH);
      const k = TW / c.ww;
      // el papel del look, en grande (el fondo se pinta en coordenadas de pantalla: se escala aparte)
      K.S.g = cg; K.S.z = 1;
      cg.save(); cg.scale(TW / 1080, TH / 1440); K.fondo(); cg.restore();
      try {
        cg.save(); cg.translate(TW / 2, TH / 2); cg.scale(k, k); cg.translate(-c.cx, -c.cy);
        c.f(cg);
        cg.restore();
      } catch (e) { window.ERRORES.push(`${nombre}: ${e.message}`); cg.restore(); cg.fillStyle = 'red'; cg.fillText(e.message, 10, 30); }
      cg.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(celdaLienzo, x, y);
      g.fillStyle = PAL.papel; g.font = '800 21px Nunito'; g.fillText(nombre, x + 4, y + TH + 30, TW - 8);
    });
    y += TH + LAB + M;
  }
  // el diente del papel encima de toda la hoja
  K.S.g = g; g.save(); g.globalAlpha = 0.9; K.diente(); g.restore();
  window.LISTO = true;
}
main().catch((e) => { window.ERRORES.push(String(e && e.stack || e)); window.LISTO = true; });
