// «(la primera frase)»
// Lo que se ve, de la primera palabra a la última (lo mismo que dice plan.md).
//
// PLANO DE MUESTRA, sin tema: enseña cómo se usa el kit del look líneas. Bórralo entero y escribe el hook de tu vídeo.
// Lo que hace: la cosa (un marco hecho con forma) ya está en el primer fotograma, de pie sobre un suelo con su charco
// de luz; un punto cae y lanza su onda, una línea sale de él y llega a la cosa, y una etiqueta la señala. La cámara
// empuja despacio. Antes del final, todo quieto.
// Las piezas, con su nombre y su dibujo: estilos/lineas/GUIA.md y estilos/lineas/muestras.jpg.
import * as k from "#kit";                         // el tiempo (tramo, suave, entra, pulso, mez, cuenta), el azar y la cámara 3D
import * as l from "#estilos/lineas/kit/index.js"; // las piezas del look
import { v } from "#voz";
import { ACENTO } from "../mundo.js";

export const desde = 0; // el primer plano empieza en 0; los demás, (v) => v.frase(n).corte

export function dibuja(g, t) {
  // t: el segundo del vídeo. Todo sale de t (nada se guarda de un fotograma al siguiente).
  // v.frase(1).fin: cuándo acaba la primera frase; v.frase(1).t("palabra"): cuándo se dice esa palabra.
  const fin = v.frase(1).fin, cae = 0.35, quieto = l.frena(t, fin - 0.4, fin - 0.1);

  // 1. el fondo, lo primero (pone la vista a cero). luz: la de ambiente; foco: la luz de este sitio, en SU lado (otro
  //    sitio, otro lado); acento: el golpe de luz al caer.
  l.fondo(g, { luz: { y: 1000 }, foco: { x: 760, y: 820, r: 880, al: 0.18, color: ACENTO }, acento: 0.35 * k.pulso(t, cae, 0.2) });

  // 2. la vista 2D: lo que se dibuja entre save y restore va en coordenadas del mundo (1080 × 1920 a zoom 1).
  //    k.mez(a, b, u) mezcla de a a b; el empuje, de 1,3 a 1,45 en toda la frase: menos de un 15 % no se nota.
  const V = { x: 560, y: 1010, zoom: k.mez(1.3, 1.45, k.suave(k.tramo(t, 0, fin))), giro: k.mez(-0.03, 0, k.tramo(t, 0, fin)) };
  g.save();
  l.vista(g, V);
  l.rejilla(g, V, { paso: 80, al: 0.14 });             // la rejilla: así se nota que la cámara se mueve
  l.piso(g, V, 1300, 1, { al: 0.45 });                 // el suelo llena la parte de abajo (y 1100-1440 de la pantalla)
  l.reflejo(g, 720, 1300, 420, { al: 0.18, color: ACENTO });

  // 3. la cosa, ya en el primer fotograma (nunca un arranque vacío). Con forma o rectR, o un objeto del kit. El velo
  //    aparece con u; para que algo hecho de varias piezas aparezca o se vaya entero, l.grupo(g, { al }, fn).
  l.rectR(g, 580, 900, 280, 400, 24, 1, { velo: 0.06 });

  // 4. lo que llega, con su golpe: el punto cae, se aplasta y lanza su onda.
  const u = k.entra(k.tramo(t, 0, cae));
  l.punto(g, 340, k.mez(1000, 1280, u), 26, { aplasta: 1 - 0.3 * k.pulso(t, cae, 0.08) });
  l.onda(g, 340, 1300, k.tramo(t, cae, cae + 0.9), 260, { color: ACENTO });

  // 5. algo se dibuja mientras la voz habla: una línea nace en acento y se calma a hueso al llegar.
  const dib = k.suave(k.tramo(t, cae + 0.1, fin * 0.7));
  l.trazo(g, l.suavizar([[340, 1280], [450, 1180], [580, 1120]]), dib, { cabeza: 8, color: l.mezRgb(ACENTO, l.TINTA.linea, dib) });
  l.circulo(g, 720, 1100, 60 + 4 * Math.sin(quieto * 3), k.tramo(dib, 0.5, 1), { color: ACENTO });

  // 6. una etiqueta señala lo que se nombra (en un clip corto casi nunca hace falta: el subtítulo ya lo dice).
  l.etiqueta(g, "(nombre)", 840, 920, 700, 820, k.tramo(t, fin * 0.55, fin * 0.8), { lado: -1 });
  g.restore();
  l.pantalla(g); // después de un restore, la escala vuelve a la de la pantalla (o usa l.mundo(g, V, fn))

  // 7. lo pegado a la pantalla: una cifra (l.cifra(g, 45, 540, 640)) y las motas desenfocadas de primer plano.
  l.motas(g, t, { V, n: 6, al: 0.07 });
}
