// La hoja de piezas: cada pieza de la plantilla (motor/plantilla/web/) en su recuadro, con el nombre con que se llama.
// node estilos/monigotes/muestras.mjs la fotografía en estilos/monigotes/muestras.jpg.
const COLS = 8, TW = 280, TH = 320, LAB = 44, CAB = 90, MARGEN = 30;
const T = 1.3; // el segundo en que se dibuja todo (para lo que se mueve)

// dibuja algo del mundo (de 1080 × 1920) en el recuadro: centrado en (cx, cy), con escala k
const enMundo = (k, cx, cy, f) => (ctx) => { ctx.translate(TW / 2, TH / 2); ctx.scale(k, k); ctx.translate(-cx, -cy); f(ctx); };
const sitio = f => enMundo(TW / 1300, 540, 980, f);
const suelo = '#efe8dc';
const cosa = (k, cx, cy, f, fondo = suelo) => ({ fondo, f: enMundo(k, cx, cy, f) });

const SECCIONES = [
  ['Sitios (sitios.js): fondos enteros con su luz, que devuelven su suelo', [
    ['salon(ctx, t)', sitio(c => salon(c, T))],
    ['cocina(ctx, t)', sitio(c => cocina(c, T))],
    ['oficina(ctx, t, {pantalla})', sitio(c => oficina(c, T, { pantalla: (g, x, y, w, h) => app(g, x + 10, y + 10, w - 20, h - 20, { titulo: 'Panel', sombra: false, dentro: (q, X, Y, Wd, Hd) => drawBarras(q, X + 30, Y + Hd - 20, Wd - 60, Hd - 40, [.4, .7, .95], PROD, 1) }) }))],
    ['laboratorio(ctx, t, {pizarra})', sitio(c => laboratorio(c, T, { pizarra: (g, x, y, w, h) => { text(g, 'E = mc²', x + w / 2, y + h / 2, 110, '#f6f1e8', null, 0, 'Lora', 700); } }))],
    ['escenario(ctx, t, {focos})', sitio(c => escenario(c, T, { focos: [[540, 1]] }))],
    ['calle(ctx, t)', sitio(c => calle(c, T))],
    ['campo(ctx, t)', sitio(c => campo(c, T))],
    ['primerPlano(ctx, t, {mesa})', sitio(c => { const r = primerPlano(c, T); cilindro(c, 420, r.base + 40, 200, 300, { col: '#e0392f', banda: [.3, .7, '#f6f1e8'] }); bola(c, 700, r.base - 70, 110, '#f2b52a', { sombra: true }); })],
    ['habitacion(ctx, t, {pared, suelo})', sitio(c => habitacion(c, T, { pared: PARED.lila, suelo: 'moqueta', ventana: [100, 400, 300, 380] }))],
    ['fondoRayos(ctx, t, c1, c2)', sitio(c => fondoRayos(c, T, '#9fe0ff', '#5ab8f0'))],
  ]],
  ['Luz (luz.js): todo sitio tiene una fuente que se ve', [
    ['drawSky + drawSun', sitio(c => { drawSky(c); drawSun(c, 640, 600, 120, T); drawCloud(c, 330, 900, 160, 1); })],
    ['halo(ctx, x, y, r, a)', sitio(c => { habitacion(c, T, { pared: '#3a3456', sueloCol: '#4a3a5a' }); halo(c, 540, 800, 700, 1); drawBombilla(c, 540, 800, 160, 1, T); })],
    ['haz + manchaLuz', sitio(c => { habitacion(c, T, { pared: '#5a4a7a', suelo: 'baldosa', sueloCol: '#6a5a8a' }); haz(c, 540, -200, 260, 760, 1700, 1); manchaLuz(c, 540, 1450, 800, 1); })],
    ['tinte(ctx, \'noche\') + luz', sitio(c => { calle(c, T); tinte(c, 'noche', 1); for (const [x, y] of [[200, 800], [600, 700], [900, 900]]) halo(c, x, y, 240, .9); })],
    ['tinte(ctx, \'tarde\')', sitio(c => { campo(c, T); tinte(c, 'tarde', 1); })],
  ]],
  ['Gente (gente.js): persona(ctx, REPARTO.x, { x, y, s, cara, pose })', [
    ...Object.keys(REPARTO).map(n => [`REPARTO.${n}`, cosa(.42, 0, -330, c => persona(c, REPARTO[n], { x: 0, y: 0, s: 640, pose: POSES.quieto, cara: 'normal' }))]),
    ['hat: flequillo / gorro', cosa(.42, 0, -330, c => { persona(c, { cols: PAL.redStripe, hat: 'flequillo' }, { x: -170, y: 0, s: 500 }); persona(c, { cols: PAL.teal, hat: 'gorro', hatCol: '#e85d9a' }, { x: 170, y: 0, s: 500 }); })],
    ['un niño: s pequeño', cosa(.42, 0, -330, c => { persona(c, REPARTO.amiga, { x: -150, y: 0, s: 620, pose: POSES.ofrece, cara: 'feliz' }); persona(c, { cols: PAL.green, hat: 'rizos', blush: true }, { x: 180, y: 0, s: 400, flip: -1, cara: 'risa', pose: POSES.saluda(T) }); })],
    ['sil (silueta, ojos que brillan)', cosa(.42, 0, -330, c => { c.fillStyle = '#0c0a10'; c.fillRect(-500, -900, 1000, 1200); persona(c, REPARTO.tu, { x: 0, y: 0, s: 640, sil: '#09070b', eyesGlow: true, face: { eyes: 'normal', pupil: .3 } }); }, '#0c0a10')],
  ]],
  ['Caras: cara: \'nombre\' (CARAS)', Object.keys(CARAS).map(n => [`'${n}'`, cosa(1.15, 0, -470, c => persona(c, REPARTO.tu, { x: 0, y: 0, s: 600, cara: n, t: T }), '#d9eef9')])],
  ['Poses: pose: POSES.x (las que se mueven son funciones del tiempo)', [
    ...['quieto', 'senala', 'senalaArriba', 'encoge', 'piensa', 'celebra', 'abraza', 'carga', 'ofrece', 'puja', 'presume', 'brazosEnJarras', 'manosArriba', 'sentado', 'miraMovil', 'empuja'].map(n => [`POSES.${n}`, cosa(.42, 0, -330, c => persona(c, REPARTO.amiga, { x: 0, y: 0, s: 640, pose: POSES[n], cara: n === 'celebra' ? 'feliz' : 'normal', prop: n === 'miraMovil' ? enMano('R', 640, g => drawMovil(g, 0, -10, 90)) : undefined }))]),
    ['POSES.teclea + drawPortatil', cosa(.42, 0, -300, c => { drawSilla(c, -60, 0, 1, '#2fb3b0'); persona(c, REPARTO.chica, { x: -40, y: -100, s: 640, pose: POSES.teclea, cara: 'concentrado' }); drawMesa(c, 200, 0, 300, 250); drawPortatil(c, 170, -280, 200, 1, (g, x, y, w, h) => renglones(g, x + 10, y + 10, w - 20, 4, { alto: 10, codigo: true })); })],
    ...['anda', 'corre', 'saluda', 'aplaude'].map(n => [`POSES.${n}(t)`, cosa(.42, 0, -330, c => persona(c, REPARTO.amigo, { x: 0, y: 0, s: 640, pose: POSES[n](T), cara: 'feliz' }))]),
    ['POSES.carga + drawCaja', cosa(.42, 0, -330, c => { persona(c, REPARTO.tu, { x: 0, y: 0, s: 640, pose: POSES.carga, cara: 'concentrado' }); drawCaja(c, 0, -170, 260, 170, { fondo: .15 }); })],
    ['POSES.salta(u)', cosa(.42, 0, -380, c => persona(c, REPARTO.amigo, { x: 0, y: -60, s: 640, pose: POSES.salta(1), cara: 'risa' }))],
    ['arms: { R: hacia(o, X, Y) }', cosa(.42, 0, -330, c => { const o = { x: -60, y: 0, s: 640 }; persona(c, REPARTO.tu, Object.assign({}, o, { arms: { L: [.3, -.1], R: hacia(o, 260, -520) }, cara: 'dudoso' })); drawTaza(c, 260, -470, 90, '#2fb3b0', T); })],
    ['prop: enMano(lado, s, dibuja)', cosa(.42, 0, -330, c => persona(c, REPARTO.jefe, { x: 0, y: 0, s: 640, pose: POSES.puja, cara: 'listo', prop: enMano('R', 640, g => drawBombilla(g, 0, -60, 80, 1, T)) }))],
    ['POSES.tumbado + drawCama', cosa(.36, 0, -200, c => { const r = drawCama(c, 0, 60, 760, { col: '#2f63c9', tapa: .7 }); persona(c, REPARTO.tu, { x: 30, y: r.colchon + .17 * 560, s: 560, pose: POSES.tumbado, cara: 'dormido', shadow: false }); r.colcha(); zzz(c, -260, -260, T, 70); })],
    ['POSES.recostado + drawTumbona', cosa(.4, 0, -200, c => { const r = drawTumbona(c, 0, 60, 620); persona(c, REPARTO.chica, { x: 30, y: r.asiento + .28 * 560, s: 560, pose: POSES.recostado, cara: 'orgulloso', shadow: false }); })],
    ['apoya(o, X, Y) + llega()', cosa(.4, 0, -330, c => { drawEstanteria(c, -170, 0, 300, 620, { libros: 1 }); const o = { x: 150, y: 0, s: 640, flip: -1 }; o.x = cercaDe(o, -40, -380); persona(c, REPARTO.vecino, Object.assign({}, o, { pose: apoya(o, -40, -380), cara: 'orgulloso' })); })],
  ]],
  ['Formas base (formas.js): así se hace cualquier cosa nueva', [
    ['bloque(ctx, x, y, w, h, {col})', cosa(.5, 0, -200, c => bloque(c, -30, 40, 300, 420, { col: '#2fb3b0', brillo: true }))],
    ['bloque({ frente }) = nevera', cosa(.4, 0, -280, c => bloque(c, -30, 60, 300, 640, { col: '#f4f6f8', fondo: .25, frente: (g, x0, top, w, h) => { line(g, x0, top + h * .35, x0 + w, top + h * .35, 8); rrect(g, x0 + 22, top + h * .12, 16, 90, 8); fillStroke(g, '#b9c2cc', 4); rrect(g, x0 + 22, top + h * .45, 16, 150, 8); fillStroke(g, '#b9c2cc', 4); } }))],
    ['bloques apilados = servidor', cosa(.4, 0, -300, c => { for (let i = 0; i < 4; i++) bloque(c, -30, 60 - i * 150, 360, 140, { col: '#3a3440', fondo: .22, sombra: i === 0, frente: (g, x0, top, w, h) => { for (let k = 0; k < 3; k++) { circle(g, x0 + 40 + k * 34, top + h / 2, 11); g.fillStyle = k === (i % 3) ? '#5fd07a' : '#f2b52a'; g.fill(); } renglones(g, x0 + 160, top + h * .35, w - 190, 2, { alto: 14, col: '#6a6276' }); } }); })],
    ['cilindro({ banda }) = lata', cosa(.55, 0, -160, c => cilindro(c, 0, 60, 220, 340, { col: '#e0392f', banda: [.25, .7, '#f6f1e8'], frente: (g, x0, top, w, h) => text(g, 'OK', x0 + w * .45, top + h * .53, 80, '#e0392f', null, 0, 'Poppins', 700) }))],
    ['cilindro({ vidrio, lleno })', cosa(.55, 0, -160, c => cilindro(c, 0, 60, 220, 340, { vidrio: true, lleno: .6, liquido: '#5ab8f0' }))],
    ['bola + caraEn = algo con vida', cosa(.6, 0, -40, c => { bola(c, 0, 0, 170, '#3fa35b', { sombra: true }); caraEn(c, 0, 10, 130, 'risa', T); })],
    ['bola(ctx, x, y, r, col)', cosa(.6, 0, -40, c => { bola(c, -110, 0, 110, '#e0392f', { sombra: true }); bola(c, 140, 30, 80, '#3fa35b', { sombra: true }); })],
    ['pinta(ctx, forma, col, caja)', cosa(.6, 0, -40, c => pinta(c, () => { c.beginPath(); c.moveTo(-200, 120); c.quadraticCurveTo(-180, -200, 0, -220); c.quadraticCurveTo(200, -200, 200, 120); c.closePath(); }, '#7a4bc4', [-200, -220, 400, 340], { brillo: true }))],
    ['sombra + ladoSombra + brillo', cosa(.6, 0, -40, c => { sombra(c, 0, 140, 420); rrect(c, -200, -200, 400, 340, 30); fillStroke(c, '#f2b52a', 10); ladoSombra(c, () => rrect(c, -200, -200, 400, 340, 30), 50, 300); brillo(c, -150, -200, 50, 340); })],
  ]],
  ['Cosas (cosas.js): modelos de cosas comunes, base en (x, y)', [
    ['drawCaja(ctx, x, y, w, h, o)', cosa(.5, 0, -150, c => drawCaja(c, -20, 0, 380, 300, { etiqueta: 'FRÁGIL' }))],
    ['drawCaja({ abierta })', cosa(.5, 0, -150, c => drawCaja(c, -20, 0, 380, 300, { abierta: 1 }))],
    ['drawCasa(ctx, x, y, w, {luz})', cosa(.36, 0, -320, c => drawCasa(c, -40, 60, 560, { luz: 1 }))],
    ['drawCoche(ctx, x, y, w, o)', cosa(.5, 0, -120, c => drawCoche(c, 0, 40, 520, { col: '#e0392f', t: T, vel: 1 }))],
    ['drawCoche({ furgoneta })', cosa(.5, 0, -150, c => drawCoche(c, 0, 40, 520, { col: '#2fb3b0', furgoneta: true, carga: (g, x, y, w, h) => icono(g, 'rayo', x + w / 2, y + h / 2, h * .6) }))],
    ['drawPantalla(ctx, x, y, w, dentro)', cosa(.5, 0, -230, c => drawPantalla(c, 0, 60, 460, (g, x, y, w, h) => { g.fillStyle = '#2b2a3a'; g.fillRect(x, y, w, h); renglones(g, x + 20, y + 20, w - 40, 6, { alto: 16, codigo: true }); }))],
    ['drawMovil / drawPortatil', cosa(.6, 0, -40, c => { drawPortatil(c, -70, 120, 300, 1, (g, x, y, w, h) => drawBarras(g, x + 20, y + h - 20, w - 40, h - 50, [.3, .6, .9], PROD, 1)); drawMovil(c, 160, -40, 220, (g, x, y, w, h) => { corazonForma(g, x + w / 2, y + h / 2, w * .25); fillStroke(g, '#ef3b5d', 4); }); })],
    ['drawMesa / drawSilla', cosa(.42, 0, -220, c => { drawSilla(c, -200, 0, 1); drawMesa(c, 120, 0, 420, 260); drawTaza(c, 120, -290, 60, '#e85d9a', T); })],
    ['drawSofa', cosa(.38, 0, -160, c => drawSofa(c, 0, 0, 1))],
    ['drawLamparaPie / drawPlanta', cosa(.36, 0, -340, c => { drawLamparaPie(c, -160, 0, 1, 1); drawPlanta(c, 200, 0, 1.2, T); })],
    ['drawCuadro / drawReloj', cosa(.5, 0, -40, c => { drawCuadro(c, -130, 0, 220, 170); drawReloj(c, 170, 0, 110, 2.2); })],
    ['drawPuerta(ctx, x, y, w, h, abre)', cosa(.32, 0, -400, c => drawPuerta(c, 0, 0, 400, 760, .4))],
    ['drawArbol / drawFrasco', cosa(.38, 0, -300, c => { drawArbol(c, -150, 0, 1, T); drawFrasco(c, 220, 0, 1.3, '#e85d9a', T); })],
    ['drawTaza / drawLibro', cosa(.9, 0, -60, c => { drawTaza(c, -60, 30, 120, '#e0392f', T); drawLibro(c, 90, 40, 70, 180, '#3fa35b', .1); })],
    ['drawBombilla(ctx, x, y, s, on)', cosa(.9, 0, 0, c => drawBombilla(c, 0, 0, 100, 1, T))],
    ['drawMoneda(ctx, x, y, r, giro)', cosa(1, 0, 0, c => { drawMoneda(c, -60, 0, 70); drawMoneda(c, 80, 0, 70, 1.1); })],
    ['drawPilaMonedas(ctx, x, y, r, n)', cosa(.8, 0, -120, c => { drawPilaMonedas(c, -90, 0, 70, 8); drawPilaMonedas(c, 90, 0, 70, 4); })],
    ['drawBillete / drawEtiqueta', cosa(.7, 0, 0, c => { drawBillete(c, -60, 60, 260, -.2); drawEtiqueta(c, 110, -140, 200, '9,99', .15); })],
    ['drawTermometro / drawTrofeo', cosa(.6, 0, -120, c => { drawTermometro(c, -110, 0, 140, .7); drawTrofeo(c, 120, 0, 200); })],
    ['drawCalendario(x, y, w, hojas, {texto})', cosa(.6, 0, 0, c => drawCalendario(c, -40, -200, 300, 2.45, { texto: 'ENERO', marca: 1 }))],
    ['drawEstanteria({ baldas, laterales })', cosa(.36, 0, -330, c => { drawEstanteria(c, -150, 40, 320, 640, { baldas: 2.5, laterales: 1 }); drawEstanteria(c, 230, 40, 260, 640, { libros: 1, torcido: 1 }); })],
    ['drawTabla + drawTornillo + llaves', cosa(.6, 0, -40, c => { drawTabla(c, -60, 160, 380, -.05); drawTabla(c, 20, 60, 300, .08, '#c98b52'); drawTornillo(c, 170, -60, 90); c.save(); c.translate(-170, -40); drawLlaveAllen(c, 150); c.restore(); })],
    ['drawMartillo / drawDestornillador', cosa(.8, 0, -40, c => { c.save(); c.translate(-80, 150); c.rotate(-.3); drawMartillo(c, 260); c.restore(); c.save(); c.translate(110, 150); c.rotate(.25); drawDestornillador(c, 260); c.restore(); })],
    ['drawTeclado(x, y, w, {pulsa, luz})', cosa(.6, 0, -40, c => drawTeclado(c, 0, 80, 420, { pulsa: .6, luz: 1 }))],
    ['drawBalanza(..., { brazo, plato })', cosa(.4, 0, -280, c => { const b = drawBalanza(c, 0, 60, 340, -.4, (g, x, y) => drawGota(g, x, y, 110, { cara: 'feliz' }), (g, x, y) => drawPilaMonedas(g, x, y, 45, 4)); })],
  ]],
  ['Pantallas e interfaz (interfaz.js): lo que sale dentro de un móvil o una pantalla', [
    ['app(ctx, x, y, w, h, {titulo, dentro})', cosa(.6, 0, 0, c => app(c, -220, -170, 440, 340, { titulo: 'Mi app', dentro: (g, x, y, w, h) => renglones(g, x + 24, y + 24, w - 48, 5, { alto: 18 }) }))],
    ['boton(..., pulsado) + cursor', cosa(.8, 0, 0, c => { boton(c, 0, -20, 280, 100, 'ENVIAR', 0); cursor(c, 60, 10, 80, T, T - .1); })],
    ['notificacion(..., t, t0)', cosa(.6, 0, 0, c => notificacion(c, 0, 0, 440, 'Ha llegado', T, T - 1, 1e9, { icono: 'si', col: '#3fa35b' }))],
    ['progreso(ctx, x, y, w, h, u)', cosa(.7, 0, 0, c => { progreso(c, -200, -80, 400, 60, .65, '#2f63c9', T); progreso(c, -200, 30, 400, 60, .3, '#e0392f', T); })],
    ['renglones({ codigo, hasta })', cosa(.6, 0, 0, c => { rrect(c, -230, -190, 460, 380, 20); fillStroke(c, '#2b2a3a', 8); renglones(c, -200, -160, 400, 8, { alto: 18, codigo: true, hasta: .8 }); })],
    ['tarjeta(ctx, x, y, w, h, o)', cosa(.6, 0, 0, c => { tarjeta(c, -220, -170, 440, 150, { titulo: 'Pedido', icono: 'casa', col: '#2fb3b0' }); tarjeta(c, -220, 20, 440, 150, { titulo: 'Pagado', icono: 'si', col: '#3fa35b' }); })],
    ['interruptor(ctx, x, y, w, on)', cosa(.8, 0, 0, c => { interruptor(c, 0, -70, 220, 1); interruptor(c, 0, 80, 220, 0); })],
    ['consola(..., { texto, escrito, enviado })', cosa(.6, 0, 0, c => { rrect(c, -235, -195, 470, 390, 20); fillStroke(c, '#3a3440', 8); c.save(); rrect(c, -220, -180, 440, 360, 12); c.clip(); consola(c, -220, -180, 440, 360, { t: T, texto: 'ordena fotos', escrito: 1, enviado: .7, alto: 52 }); c.restore(); })],
    ['lista(ctx, x, y, w, n, hechas)', cosa(.6, 0, 0, c => lista(c, -220, -190, 440, 3, 1.6, { alto: 100 }))],
    ['icono(ctx, nombre, x, y, s)', c => { c.fillStyle = '#efe8dc'; c.fillRect(0, 0, TW, TH); ['si', 'no', 'alerta', 'rayo', 'candado', 'corazon', 'estrella', 'mas', 'casa', 'persona', 'nube', 'reloj'].forEach((n, i) => { const x = 45 + (i % 4) * 63, y = 70 + Math.floor(i / 4) * 85; circle(c, x, y, 26); fillStroke(c, PROD[i % 8], 4); icono(c, n, x, y, 30); }); }],
  ]],
  ['Cifras, flechas y procesos (esquemas.js y cosas.js)', [
    ['pasos(ctx, pts, u, o)', cosa(.55, 0, 0, c => pasos(c, [[-200, 120], [0, -80], [200, 120]], 2.4, { r: 70 }))],
    ['recorrido(ctx, pts, p, {viajero})', cosa(.5, 0, 0, c => recorrido(c, [[-250, 200], [-100, -150], [150, 100], [250, -200]], .55, { viajero: (g, x, y) => bola(g, x, y, 45, '#f2b52a') }))],
    ['tarta(ctx, x, y, r, partes, u)', cosa(.6, 0, 0, c => tarta(c, 0, -20, 200, [.25, .45, .3], 1, ['#e0392f', '#2f63c9', '#f2b52a'], 0, ['25 %', '45 %', '30 %']))],
    ['lupa(ctx, x, y, r, dentro, zoom)', cosa(.55, 0, 0, c => { drawMovil(c, -40, 0, 360, (g, x, y, w, h) => renglones(g, x + 10, y + 20, w - 20, 10, { alto: 10, codigo: true })); lupa(c, -40, -40, 120, g => drawMovil(g, -40, 0, 360, (q, x, y, w, h) => renglones(q, x + 10, y + 20, w - 20, 10, { alto: 10, codigo: true })), 2.4, -40, -40); })],
    ['pictograma(ctx, x, y, n, k)', cosa(.4, 0, -130, c => pictograma(c, -250, -60, 10, 3, 200, 5))],
    ['flechaPlana(...)', cosa(.8, 0, 0, c => { flechaPlana(c, -160, 80, 160, 80, 1, '#2f63c9'); flechaPlana(c, -160, -80, 160, -80, 1, '#3fa35b', .2); })],
    ['drawBarras(x, y, w, h, valores)', cosa(.55, 0, -180, c => drawBarras(c, -200, 0, 400, 360, [.48, .78], ['#8d8f9a', '#3fa35b'], 1, ['0,48', '0,78']))],
    ['drawMedidor(ctx, x, y, r, valor)', cosa(.9, 0, -40, c => drawMedidor(c, 0, 40, 140, .8, 'NIVEL'))],
  ]],
  ['Efectos (efectos.js, lib.js): salen de un segundo t0', [
    ['corazones(ctx, x, y, t, t0)', cosa(.8, 0, -80, c => corazones(c, 0, 80, T, T - .5, 5, 45))],
    ['signo(ctx, x, y, t, t0, t1, \'?\')', cosa(1, 0, 0, c => { signo(c, -70, 0, T, T - .4, T + 1, '!'); signo(c, 70, 0, T, T - .4, T + 1, '?', 130, '#9fe0ff'); })],
    ['emanata(ctx, x, y, r)', cosa(.42, 0, -480, c => { persona(c, REPARTO.amiga, { x: 0, y: 0, s: 640, cara: 'sorpresa' }); emanata(c, 0, -490, 130, 1); })],
    ['lineasVelocidad(...)', cosa(.5, 0, -200, c => { lineasVelocidad(c, 60, -280, 0, 360, 300, 1, T); persona(c, REPARTO.amigo, { x: 60, y: 0, s: 560, pose: POSES.corre(T), cara: 'miedo', lean: .2 }); })],
    ['cifra(ctx, x, y, t, t0, t1, a, b)', cosa(1, 0, 0, c => cifra(c, 0, 0, T, T - 1, T - .1, 0, 60, n => `+${Math.round(n)} %`, 70))],
    ['rotulo(ctx, txt, x, y, t, t0)', cosa(.8, 0, 0, c => rotulo(c, 'EFECTO X', 0, 0, T, T - 1, 70))],
    ['bocadillo(ctx, x, y, w, h, a, dentro)', cosa(.8, 0, -60, c => { bocadillo(c, -120, 120, 300, 200, 1, '¡MÍO!'); })],
    ['bocadillo(..., nube = true)', cosa(.8, 0, -60, c => bocadillo(c, -120, 120, 320, 220, 1, (g, x, y) => drawBombilla(g, x, y, 50, 1, T), 1, true))],
    ['impacto(ctx, x, y, t, t0, s, txt)', cosa(.8, 0, 0, c => impacto(c, 0, 0, T, T - .08, 1, '¡PAM!'))],
    ['puff / burst / sparkle / sweat', cosa(1, 0, 0, c => { puff(c, -70, 40, 70, T); burst(c, 70, -50, 60, 11); sparkle(c, -70, -70, 40); sweat(c, 80, 60, 40); })],
    ['estrellasMareo / zzz', cosa(.42, 0, -480, c => { persona(c, REPARTO.vecino, { x: 0, y: 0, s: 640, cara: 'mareado', t: T }); estrellasMareo(c, 0, -640, 150, T); })],
    ['nubeNegra(ctx, x, y, s, t)', cosa(.42, 0, -560, c => { persona(c, REPARTO.gente, { x: 0, y: 0, s: 640, cara: 'triste' }); nubeNegra(c, 0, -800, 160, T); })],
    ['sello(ctx, x, y, t, t0, txt)', cosa(.42, 0, 0, c => { rrect(c, -300, -300, 600, 600, 20); fillStroke(c, '#f5ead2', 8); sello(c, 0, 0, T, T - .5, 'HECHO', 1); })],
    ['confeti(ctx, t, t0)', c => { c.fillStyle = '#2a3f8f'; c.fillRect(0, 0, TW, TH); c.scale(TW / 1080, TW / 1080); confeti(c, T, T - .9, 80); }],
    ['flecha(ctx, x0, y0, x1, y1, p)', cosa(.8, 0, 0, c => flecha(c, -140, 100, 140, -80, 1))],
    ['tembleque(ctx, x, y, h)', cosa(.32, 0, -380, c => { bloque(c, 0, 0, 300, 700, { col: '#f08a3a' }); tembleque(c, 20, 0, 760, 1, T); })],
    ['drawGota(x, y, s, { cara })', cosa(.8, 0, -60, c => { drawGota(c, -80, 120, 220, { cara: 'feliz', t: T }); drawGota(c, 110, 120, 140, { col: '#e0392f' }); })],
    ['salpicadura(x, y, t, t0, s)', cosa(.5, 0, -40, c => { c.save(); rrect(c, -260, 0, 520, 260, 20); c.clip(); superficie(c, -260, 260, 40, T, 1); c.restore(); rrect(c, -260, 0, 520, 260, 20); fillStroke(c, null, 8); salpicadura(c, 0, 40, T, T - .18, 1); })],
    ['superficie(x0, x1, y, t)', cosa(.5, 0, 0, c => { cilindro(c, 0, 260, 380, 520, { vidrio: true }); c.save(); c.beginPath(); c.rect(-185, -260, 370, 520); c.clip(); superficie(c, -190, 190, -40, T, 1, 'rgba(90,180,240,.6)'); c.restore(); })],
  ]],
  ['Transiciones (tr del plano que se va, en main.js) y cámara (camara.js)', [
    ['tr: \'whip\' (barrido)', c => dibujaTr(c, 'whip')],
    ['tr: \'zoom\' (se mete)', c => dibujaTr(c, 'zoom')],
    ['tr: \'iris\' (círculo)', c => dibujaTr(c, 'iris')],
    ['camara(t, claves) + golpe', c => { c.fillStyle = '#efe8dc'; c.fillRect(0, 0, TW, TH); text(c, 'camara(t, [[t, {x,y,z}]])', TW / 2, 120, 18, INK, null, 0, 'Poppins', 700); text(c, 'conGolpes(cam, t, [[t0, 30]])', TW / 2, 170, 18, INK, null, 0, 'Poppins', 700); text(c, 'palabra(\'caja\', 2)', TW / 2, 220, 18, '#e0392f', null, 0, 'Poppins', 700); }],
    ['vista(cam) / camaraPara(caja)', c => { c.fillStyle = '#efe8dc'; c.fillRect(0, 0, TW, TH); c.save(); c.translate(TW / 2, TH / 2); c.scale(.13, .13); c.translate(-540, -960); rrect(c, 0, 0, 1080, 1920, 30); fillStroke(c, '#ffffff', 12); c.fillStyle = 'rgba(224,57,47,.18)'; c.fillRect(0, 1250, 1080, 170); c.fillStyle = 'rgba(40,40,60,.15)'; c.fillRect(950, 1050, 130, 870); c.fillRect(0, 0, 1080, 270); c.fillRect(0, 1440, 1080, 480); rrect(c, 100, 270, 850, 980, 20); c.lineWidth = 14; c.strokeStyle = '#3fa35b'; c.stroke(); c.restore(); text(c, 'zona útil: x 100 a 950', TW / 2, TH - 50, 17, INK, null, 0, 'Poppins', 700); text(c, 'y 270 a 1250', TW / 2, TH - 26, 17, INK, null, 0, 'Poppins', 700); }],
  ]],
];
// una muestra de cada transición: el plano que se va (verde) y el que llega (azul), a medio camino
function dibujaTr(c, tr) {
  const a = document.createElement('canvas'); a.width = TW; a.height = TH; const g = a.getContext('2d');
  const pinta = (col, txt) => { g.fillStyle = col; g.fillRect(0, 0, TW, TH); g.save(); g.translate(TW / 2, TH * .8); g.scale(.3, .3); persona(g, REPARTO.tu, { x: 0, y: 0, s: 600, cara: 'feliz' }); g.restore(); text(g, txt, TW / 2, 40, 30, '#fff', INK, 6, 'Poppins', 700); };
  pinta('#7cc46a', 'A');
  if (tr === 'whip') { for (let k = 0; k < 9; k++) { c.globalAlpha = 1 / (k + 1); c.drawImage(a, -90 + (k / 8 - .5) * 70, 0); } c.globalAlpha = 1; }
  else if (tr === 'zoom') { for (let k = 0; k < 7; k++) { const z = 1.6 * (1 + k * .04); c.globalAlpha = 1 / (k + 1); c.drawImage(a, TW / 2 - TW * z / 2, TH / 2 - TH * z / 2, TW * z, TH * z); } c.globalAlpha = 1; }
  else { c.drawImage(a, 0, 0); c.beginPath(); c.rect(0, 0, TW, TH); c.arc(TW / 2, TH * .55, 80, 0, TAU, true); c.fillStyle = '#120c16'; c.fill('evenodd'); c.beginPath(); c.arc(TW / 2, TH * .55, 80, 0, TAU); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
}

// la hoja (con la fuente ya cargada)
(async () => {
await document.fonts.load('700 40px Poppins'); await document.fonts.load('700 40px Lora');
const cv = document.getElementById('hoja'), ctx = cv.getContext('2d');
let alto = MARGEN; for (const [, ps] of SECCIONES) alto += CAB + Math.ceil(ps.length / COLS) * (TH + LAB + 16);
cv.width = MARGEN * 2 + COLS * (TW + 16) - 16; cv.height = alto + MARGEN;
ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
let y = MARGEN;
const errores = [];
for (const [titulo, piezas] of SECCIONES) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.font = '700 40px Poppins'; ctx.fillText(titulo, MARGEN, y + 45);
  y += CAB;
  piezas.forEach(([nombre, pieza], i) => {
    const x = MARGEN + (i % COLS) * (TW + 16), yy = y + Math.floor(i / COLS) * (TH + LAB + 16);
    const fondo = typeof pieza === 'function' ? '#e6dfd2' : pieza.fondo, f = typeof pieza === 'function' ? pieza : pieza.f;
    ctx.save(); ctx.translate(x, yy); rrect(ctx, 0, 0, TW, TH, 14); ctx.clip(); ctx.fillStyle = fondo; ctx.fillRect(0, 0, TW, TH);
    try { ctx.save(); f(ctx); ctx.restore(); } catch (e) { errores.push(`${nombre}: ${e.message}`); }
    ctx.restore();
    ctx.save(); rrect(ctx, x, yy, TW, TH, 14); ctx.lineWidth = 3; ctx.strokeStyle = '#cfc6b8'; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.font = `700 ${nombre.length > 30 ? 14 : nombre.length > 22 ? 16 : 19}px Poppins`; ctx.textAlign = 'left'; ctx.fillStyle = '#3a3440'; ctx.fillText(nombre, x + 4, yy + TH + 24); ctx.restore();
  });
  y += Math.ceil(piezas.length / COLS) * (TH + LAB + 16);
}
window.ERRORES = errores; window.LISTO = true;
})();
