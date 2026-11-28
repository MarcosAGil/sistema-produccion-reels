// shots.js: los planos del vídeo. Es lo ÚNICO que se reescribe en cada vídeo (mira estilos/oscuro/GUIA.md).
// Esta plantilla es neutra a propósito: un solo plano que enseña cómo se usa el kit. Bórralo y escribe los tuyos.
//
//   { start, end, nombre, dibujo(lt, t, u), camara, goteo }
//   dibujo: devuelve el SVG del dibujo de 1024 × 1536, siempre K.escena(fondo, cosa, cosa, ...). lt es el segundo
//           dentro del plano, t el del vídeo y u va de 0 a 1. Todo sale del tiempo: nada se guarda entre fotogramas.
//   camara: K.acerca, K.aleja, K.paneo, K.golpe o K.va (camara.js). Con zoom 1 se ve 864 × 1536 del centro del
//           dibujo: lo importante va entre x 80 y x 944.
//   goteo:  true pone el pringue gris por arriba (historias que inquietan); en un explicativo, casi nunca.
// Los segundos salen de la voz: v.t("palabra"), v.corte("palabra") (0,22 s antes: ahí se corta), v.frase(2).corte,
// v.duracion. Un plano nuevo cada 1 a 2 segundos, cortando en la palabra que nombra lo que se ve.
import { v } from "/escena/voz.js";
import * as K from "./kit.js";

const { C } = K;
export const DURATION = v.duracion;

// Un plano de muestra: alguien explica algo y una flecha lleva la mirada a «la cosa», que el rojo rodea.
function muestra(lt, t, u) {
  // 1. el fondo: un rincón (pared, rodapié y suelo). Lo de detrás siempre más oscuro que lo de delante.
  const fondo = K.rincon({ y: 1180 });
  // 2. la persona: el cuerpo entero con una pose; el gesto de la cara dice cómo se siente
  const quien = K.cuerpo({ x: 330, suelo: 1330, s: 0.62, pose: "explica", gesto: "explica", pelo: "largo", cuello: "redondo", camisa: C.claro });
  // 3. «la cosa»: lo que el kit no tiene se dibuja con las formas base (aquí un bloque con su sombra plana y su brillo).
  //    Llega con un saltito al principio: lo de dentro del plano se mueve con tiempo.js y acaba antes del corte.
  const e = K.salta(K.avance(lt, 0.1, 0.45));
  const cosa = K.poner(
    K.sombra(0, 170, 170) +
    K.sombreado(K.redondoD(-150, -150, 300, 320, 40), C.palido, -46, -24) +
    K.linea(-110, -110, -60, -120, { grosor: 7, color: C.blanco, pasa: 0, boceto: false }),
    { x: 720, y: 930, s: 0.4 + 0.6 * e });
  // 4. la marca: una flecha que se dibuja sola, un rótulo de papel y el círculo rojo en lo importante (UNA cosa roja)
  const flecha = K.flecha(450, 600, 640, 780, { curva: -0.35, dibuja: K.avance(lt, 0.5, 0.5) });
  const rotulo = K.rotulo("La cosa", 730, 560, { tam: 60, rot: 4 });
  const rojo = K.rodea(720, 930, 200, 230, { dibuja: K.avance(lt, 1.1, 0.6) });
  return K.escena(fondo, quien, cosa, flecha, rotulo, rojo);
}

export const SHOTS = [
  { start: 0, end: DURATION + 1, nombre: "muestra", dibujo: muestra, camara: K.acerca([540, 840], 1.0, 1.1), goteo: false },
];
