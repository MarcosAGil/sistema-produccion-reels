// shots.js: los planos del vídeo. Es lo ÚNICO que se reescribe en cada vídeo (mira estilos/comic/GUIA.md).
// Esta plantilla es neutra a propósito: un solo plano que enseña cómo se usa el kit. Bórralo y escribe los tuyos.
//
//   Un plano: { nombre, start, end, dibuja(lt, T, t), tr }
//   dibuja: devuelve el SVG del fotograma con las piezas del kit (const C = window.Comic). lt es el segundo dentro del
//           plano, T lo que dura y t el segundo del vídeo. Todo sale del tiempo: nada se guarda entre fotogramas.
//   tr:     cómo se pasa al siguiente: 'corte' (lo normal), 'barrido', 'destello' o 'sigue'.
// Los segundos salen de la voz: v.t('palabra'), v.corte('palabra') (0,22 s antes: ahí se corta), v.frase(2).inicio,
// v.duracion. Un plano nuevo cada 1,5 a 2,5 segundos, cortando en la palabra que nombra lo que se ve.
import { v } from '/escena/voz.js';

const C = window.Comic, P = C.pose;
export const DURATION = v.duracion;

// el reparto: una persona cualquiera hecha con semilla (piel, pelo y ropa salen de la paleta)
const QUIEN = C.gente(5, { shirt: C.COL.azul });

// Un plano de muestra: alguien ve «la cosa», el instante se congela sobre rayos y una flecha y un círculo la señalan.
function muestra(lt, T) {
  const congela = lt > 1.2;                                     // el instante clave: a partir de aquí, todo quieto
  // 1. la cámara: cerca (zoom 1,35 a 1,5), se acerca despacio y llega quieta antes del corte. Los pies (y 1430 del
  //    mundo) quedan en la pantalla por encima de y 1300: debajo va el subtítulo.
  const cam = C.viaje(C.cam(560, 1180, 1.35), C.cam(580, 1215, 1.5), lt, T);
  return C.frame(cam, () => {
    // 2. el fondo: un interior; en el congelado, los rayos amarillos centrados en lo que importa
    const fondo = congela ? C.congelado(700, 1000, lt) : [C.interior(1420), C.ventana(120, 560, 260, 320), C.cuadro(640, 640), C.mesa(720, 1420, 420, 300)];
    // 3. «la cosa»: lo que el kit no tiene se hace con las formas base (caja, ovalo, brillo) y llega con un bote
    const e = C.ease.out(C.clamp(lt / 0.5));
    const cosa = C.pon(C.caja(-110, -130, 220, 260, C.COL.rojo) + C.ovalo(0, -10, 62, 62, C.COL.amarillo), 720, 980 - 260 * (1 - e), 1);
    // 4. la persona: la pose dice lo que hace y la cara lo que siente (exagerado: ojos muy abiertos y boca en «o»)
    const cara = congela ? { eyes: 'wide', mouth: 'o', look: [0.9, -0.2] } : { eyes: 'open', mouth: 'smile' };
    const donde = {};                                          // person apunta aquí dónde han quedado su cabeza y sus manos
    const quien = C.person(QUIEN, P.point(cara), 330, 1430, 1.25, 1, 0, donde);
    // 5. las marcas: se dibujan con k de 0 a 1 y caen en la palabra clave (aquí, tras el congelado)
    const flecha = C.arrow([[470, 800], [570, 760], [640, 840]], C.ease.out((lt - 1.4) / 0.5));
    const circulo = C.ring(720, 980, 190, C.ease.out((lt - 1.7) / 0.5));
    return [fondo, C.shadow(330, 1432, 80), cosa, quien, C.sorpresa(donde.head[0], donde.head[1], donde.headR, congela ? (lt - 1.2) / 0.3 : 0), flecha, circulo];
  });
}

export const SHOTS = [
  { nombre: 'muestra', start: 0, end: DURATION + 1, dibuja: muestra },
];
