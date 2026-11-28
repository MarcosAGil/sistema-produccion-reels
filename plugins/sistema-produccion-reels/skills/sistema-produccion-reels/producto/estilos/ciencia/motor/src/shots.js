// shots.js: los planos de ESTE vídeo. Es la plantilla neutra del look ciencia: un solo plano que enseña cómo se usa el
// kit. Se reescribe entera para cada vídeo (mira estilos/ciencia/GUIA.md: el lenguaje visual y cómo se dibuja algo nuevo).
//
// Cada plano es { nombre, start, end, dibuja(lt, T, t), tr, foco } (mira main.js). dibuja devuelve el SVG del fotograma
// con F.cuadro(cámara, mundo, encima, fondo): el mundo se ve con la cámara; lo de encima (título, rótulos, cifras) va
// en la pantalla. Todo sale del segundo t: nada se guarda de un fotograma al siguiente.
import * as F from './piezas.js';

// La voz: en un vídeo, los segundos salen de /escena/voz.js (v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).palabras,
// v.duracion). Si el proyecto aún no tiene tiempos, la plantilla usa unos de mentira para poder mirarla.
const v = await import('/escena/voz.js').then((m) => m.v).catch(() => null);
const palabras1 = v ? v.frase(1).palabras : 'La frase uno del guion dice tu DATO'.split(' ').map((texto, i) => ({ texto, inicio: 0.1 + i * 0.28 }));
export const DURATION = v ? v.duracion : 5;
const clave1 = v ? v.frase(1).clave || '' : 'dato';                                    // la palabra fuerte del título
const T = { aparece: v && v.frases.length > 1 ? v.frase(2).inicio : 2.4 };            // el segundo en que entra el rótulo

// ======== PLANO 1: el título dice la frase 1 (sin subtítulo abajo) y la cosa principal, grande, ya moviéndose ========
function plano(lt, T0, t) {
  // la cámara siempre se mueve un poco: empuja del zoom 1 al 1,06 durante todo el plano
  const c = F.deriva(lt, T0, [540, 1010, 1.0], [540, 990, 1.06]);
  // la cosa principal: una forma cualquiera (aquí, un rectángulo redondeado) con el relleno del look y su cara.
  // Cámbiala por lo que nombre el guion: una persona (F.persona, F.busto), un objeto (F.movil, F.moneda...) o una forma
  // nueva hecha con F.P y F.mancha (mira «Cómo se dibuja algo nuevo» en la GUIA).
  const x = 540, y = 1000, w = 500, h = 500, respira = F.flota(t, 8, 0.5);
  const cosa = () => [
    F.foco(x, y, 380, '#ffffff', 0.16),                                             // el disco claro detrás de lo importante
    F.sombra(x, y + h / 2 + 40, w * 0.45, 0.25),                                    // su sombra en el suelo
    F.conCara(F.P.rrect(x - w / 2, y - h / 2 + respira, w, h - respira, 90), F.PAL.coral, x, y + respira * 0.5, 2.4,
      { k: 60, h: 18, animo: t < T.aparece ? 'o' : 'contenta', mira: [0.4, -0.3], parpadeo: F.pulso(t, 1.6, 0.18) }),
  ];
  // el sitio: un suelo con textura (nunca liso: la mitad de abajo se ve) y algo de decorado detrás, pequeño
  return F.cuadro(c, () => [F.desenfoque(8, [-200, 400, 1500, 1500], t, 7, '#ffffff', 0.07),
    F.colinas(1250, { colores: ['#8fe0a8'], arboles: true }), F.suelo(1310, '#5cc46f', { textura: 'cesped', reflejo: 540 }), ...cosa()],
    () => {
      const [ax, ay] = F.aPantalla(c, x + w * 0.38, y - h * 0.3);                   // dónde cae la cosa en la pantalla
      return [
        F.titulo(F.lineasDeFrase(palabras1, { clave: clave1, letras: 18 }), 540, 300, t, { t0: -0.7 }),
        F.rotulo('tu rótulo', 790, 700, ax, ay, { p: F.salta(t, T.aparece - 0.04), fondo: F.PAL.morado, tam: 52 }),
      ];
    }, F.FONDOS.cielo);
}

export const SHOTS = [
  { nombre: 'plano', start: 0, end: DURATION + 1, dibuja: plano },
];
