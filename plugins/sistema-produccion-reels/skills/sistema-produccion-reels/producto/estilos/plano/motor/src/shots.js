// shots.js: los planos del vídeo. Esta es la plantilla NEUTRA del look «plano»: UN plano mínimo que enseña cómo se usa
// el kit sobre cualquier guion (una pieza cualquiera, una caja con un cilindro, dibujada en orden de delineante). No
// es de ningún tema: en cada vídeo se borra y se escriben los planos de ese vídeo (mira estilos/plano/GUIA.md).
//
//   import { v } from '/escena/voz.js';
//   v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).clave, v.frase(2).inicio, v.duracion
//
// Cada plano es { nombre, start, end, dibuja(g, lt, T, t), tr }. Todo sale de t; nada se guarda de un fotograma al
// siguiente. Un plano que empieza tras un corte dibuja lo suyo desde ANTES del corte (t0 = corte - 0,5): así su primer
// fotograma ya enseña la figura a medio hacer. Orden de cada fotograma: K.fondo (la hoja con la cámara) → lo dibujado dentro de K.conCamara → K.acabado.
import * as K from './kit.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;
const ANTES = 0.22;   // lo nuevo llega 0,22 s antes que su palabra

// el segundo de la palabra clave de una frase (o, si no se encuentra tal cual, un poco después de que empiece)
const enClave = (f) => { try { return f.t(f.clave); } catch { return f.inicio + 0.5; } };
const f1 = v.frase(1), f2 = v.frases.length > 1 ? v.frase(2) : null;
const T = { clave1: enClave(f1), f2: f2 ? f2.inicio - ANTES : null, clave2: f2 ? enClave(f2) : null };

// ============ EL PLANO: una pieza en isométrica, de los ejes a las cotas, que se despieza con la frase 2 ============
function pieza(g, lt, T0, t) {
  // 1. la cámara: un ojo que lee la hoja. Empuja todo el plano (un 20 %: que se note).
  //    K.sitio la pone en un trozo de la hoja (cada vídeo y cada figura, en uno distinto: K.SITIOS). Se dibuja igual.
  const c = K.sitio(K.deriva(lt, T0, K.cam(548, 1010, 0.98), K.cam(530, 990, 1.15)), 'centro');
  // 2. la hoja (con la cámara: el papel se mueve con lo dibujado)
  K.fondo(g, c);
  // 3. lo dibujado, en unidades de la hoja. Orden de delineante: ejes → contorno → detalle → rayado → cotas → globos y
  //    rótulos. Cada cosa con su u de 0 a 1: K.de(t, DESDE, HASTA), los dos en segundos (el principio y el FINAL).
  //    (K.tramo(t, desde, DURA) es lo mismo con lo que dura; no los mezcles.)
  const vi = K.vista(540, 1110, 1.27);                     // la vista isométrica: origen y escala
  const sube = T.f2 != null ? K.separa(t, T.f2, 0) * 70 : 0;   // el despiece: el cilindro se levanta en la frase 2
  K.conCamara(g, c, (g) => {
    K.eje(g, [540, 1340], [540, 650], { u: K.de(t, -0.5, 0) });   // el eje, lo primero (ya está en el fotograma 0)
    const caja = K.caja(g, vi, [-140, -140, 0], [280, 280, 150], { u: K.de(t, -0.3, 1.2), rayado: 'izq' });
    K.cilindro(g, vi, [0, 0, 150 + sube], 88, 120, { u: K.de(t, 0.7, 1.8) });
    // las cotas miden la pieza (el número sale solo de la distancia; aquí se escribe a mano)
    K.cota(g, caja.p(0, 1, 0), caja.p(1, 1, 0), { sep: -70, texto: '280', u: K.de(t, 1.2, 2.0) });
    K.cota(g, caja.p(1, 1, 0), caja.p(1, 0, 0), { sep: -70, texto: '280', u: K.de(t, 1.4, 2.2) });
    // el globo y la nota salen con la palabra clave de la frase 1
    //    (las notas van donde hay aire: arriba a la derecha, con el texto hacia la izquierda; nunca hasta el borde)
    K.globo(g, K.iso(vi, 140, 40, 75), [930, 900], 1, { u: K.de(t, T.clave1 - ANTES, T.clave1 - ANTES + 0.6) });
    K.llamada(g, K.iso(vi, -40, 140, 150), [950, 615], f1.clave || 'pieza', { u: K.de(t, T.clave1 - ANTES + 0.1, T.clave1 - ANTES + 0.9), lado: 'izq', tam: 38 });
    if (T.f2 != null) {
      // la frase 2: el número de figura se tacha y se reescribe, y su clave se anota junto a lo que se movió
      K.cota(g, K.iso(vi, 130, 130, 150), K.iso(vi, 130, 130, 150 + sube), { sep: -60, texto: String(Math.round(sube)), u: K.de(t, T.f2 + 0.3, T.f2 + 0.9), tam: 26 });
      K.llamada(g, K.iso(vi, 140, 120, 40), [880, 1385], f2.clave || '', { u: K.de(t, T.clave2 - ANTES, T.clave2 - ANTES + 0.8), lado: 'izq', tam: 38 });
    }
    // el número de figura: con la frase 2 se tacha, se escribe el nuevo y, al rato, el tachado se borra (borra)
    K.figura(g, 120, 1372, 2, T.f2 != null && t >= T.f2 ? 'DESPIECE' : 'VISTA ISOMÉTRICA', { antes: 1, cambio: T.f2 != null ? K.de(t, T.f2, T.f2 + 0.7) : 0, borra: T.f2 != null ? K.de(t, T.f2 + 1.3, T.f2 + 1.7) : 0, u: K.de(t, 0.3, 1.3), tam: 58 });
    // la lámina completa por abajo (la tapa Instagram: es decorado, no se lee)
    K.pieDeLamina(g, { titulo: 'PIEZA', plano: 'A-01', u: K.de(t, 0.5, 1.5) });
  });
  // 4. el acabado: la luz blanda, la viñeta y el grano (lo último)
  K.acabado(g, t);
}

export const SHOTS = [
  { nombre: 'pieza', start: 0, end: DURATION + 1, dibuja: pieza },
];
