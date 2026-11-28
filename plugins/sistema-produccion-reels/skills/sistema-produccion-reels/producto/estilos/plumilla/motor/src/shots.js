// shots.js: los planos de ESTE vídeo. Es lo único que se reescribe siempre (mira estilos/plumilla/GUIA.md).
//
// Cada plano: { nombre, start, end, tr, camara, noche, dibuja(lt, t, u) }
//   start, end  en segundos de la voz: v.t("palabra") (cuándo se dice), v.corte("palabra") (0,22 s antes: para cortar)
//   tr          cómo se sale de él: "cut" | "sigue" | "barrido" | "iris" (con iris: [x, y]) | "hoja"
//   camara      K.acerca([x, y], z0, z1), K.aleja(...), K.paneo(...), K.respira(...), K.golpe(...), K.claves([...])
//   noche       true si el plano es de noche (fondo marino: «dentro de la máquina»)
//   dibuja      dibuja el plano en coordenadas del dibujo (1080 × 1920; la cámara lo encuadra). lt: segundo dentro del
//               plano, t: segundo del vídeo, u: de 0 a 1 a lo largo del plano. Todo sale de lt y t.
// Lo que va quieto en la pantalla aunque la cámara se mueva (un rótulo, una etiqueta): K.encima(() => ...).
//
// Este plano es de partida: enseña cómo se usa el kit con una forma cualquiera. Se borra y se escriben los del vídeo.
import { v } from "/escena/voz.js";
import * as K from "./kit.js";

const fin = v.duracion || 5;

export const SHOTS = [
  {
    nombre: "muestra", start: 0, end: fin, tr: "cut",
    camara: K.acerca([540, 1000], 1.0, 1.08),
    dibuja(lt) {
      // 1. el fondo: nunca plano (papel, pared y suelo, madera, fuera o noche)
      K.papel({ rayado: true });
      // 2. lo principal, grande (más de la mitad de la pantalla) y hecho con formas base: aquí, un cubo
      //    (la luz viene de arriba a la izquierda; solido() y las formas base ya ponen la trama y el lápiz)
      const s = K.salta(lt, 0.2, 0.5);
      if (s > 0) {
        const g = K.S.g; g.save(); g.translate(540, 1180); g.scale(s, s); g.translate(-540, -1180);
        K.cubo(260, 820, 460, 460, 240, K.C.cielo, { key: "forma" });
        g.restore();
      }
      // 3. lo que explica: una flecha de tinta que se dibuja y una etiqueta que salta
      K.flecha([[200, 1640], [330, 1520], [420, 1380]], { frac: K.va(lt, 1.0, 0.7), key: "fl" });
      K.etiqueta("una forma", 540, 680, { size: 64, s: K.salta(lt, 1.6), punto: K.C.terracota });
    },
  },
];
