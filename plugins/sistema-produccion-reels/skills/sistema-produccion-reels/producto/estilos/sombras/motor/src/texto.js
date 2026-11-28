// texto.js: el texto del teatro es una pieza más. Un cartel es una tabla de piel oscura con las letras recortadas
// (por las letras pasa la luz), un filete de luz alrededor, remaches en las esquinas y dos varillas; llega pegándose a
// la tela (grande y borroso, y se enfoca). Una cifra es lo mismo en grande. Un rótulo son letras de piel sueltas sobre
// la tela. La letra es Lora (OFL), con remate; el texto de máquina, JetBrains Mono, solo dentro de una interfaz.
import { LOOK, P, limita, lerp, mezcla, TAU } from './base.js';
import { capa, silueta, agujero, corte, remache, varilla, tinte, escala } from './materiales.js';
import { pendulo } from './tiempo.js';

const fuente = (tam, peso = 700, letra = LOOK.letra) => `${peso} ${Math.round(tam)}px "${letra}", serif`;
/** Lo que mide un texto con la letra del look. */
export function mide(g, s, tam, peso = 700) { g.save(); g.font = fuente(tam, peso); const w = g.measureText(s).width; g.restore(); return w; }

/** Un cartel: tabla oscura con las letras recortadas. o: { tam (px de la letra; 64 por defecto, 44 como poco), p (0 a
 *  1: se pega a la tela; 0 no se ve), sello (true: un sello teñido a la izquierda; o un color), varillas (true),
 *  cuelga (true: cuelga de dos hilos desde arriba en vez de varillas), giro, t (para que se columpie colgado),
 *  ancho (px: ancho mínimo de la tabla) }. (x, y) es el centro. Devuelve el ancho de la tabla. */
export function cartel(g, texto, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return 0;
  const tam = o.tam ?? 64, wTexto = mide(g, texto, tam), sello = o.sello ? tam * 0.9 : 0;
  const pad = tam * 0.62, w = Math.max(o.ancho || 0, wTexto + 2 * pad + sello), h = tam * 1.62;
  const giro = (o.giro ?? 0) + (o.cuelga ? pendulo(o.t ?? 0, -10, 0, 1, 1, 5) * 1.2 : 0);
  capa(g, { matriz: g.getTransform(), despega: 1 - limita(p), centro: [x, y] }, (k) => {
    k.save(); k.translate(x, y); k.rotate(giro);
    const x0 = -w / 2, y0 = -h / 2, tabla = P.rect(x0, y0, w, h, h * 0.18);
    if (o.varillas !== false && !o.cuelga) { varilla(k, x0 + w * 0.2, h / 2 - 8, { dx: -30, largo: 1400 }); varilla(k, x0 + w * 0.8, h / 2 - 8, { dx: 30, largo: 1400 }); }
    if (o.cuelga) for (const s of [-1, 1]) { k.save(); k.strokeStyle = LOOK.tinta; k.lineWidth = 3 / escala(k); k.beginPath(); k.moveTo(s * w * 0.32, y0 + 6); k.lineTo(s * w * 0.4, y0 - 1600); k.stroke(); k.restore(); }
    silueta(k, tabla);
    // los remates de los extremos: dos medias lunas
    for (const s of [-1, 1]) silueta(k, P.elipse(s * (w / 2 + 2), 0, h * 0.2, h * 0.36));
    corte(k, P.rect(x0 + 11, y0 + 11, w - 22, h - 22, h * 0.13), 3);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) remache(k, sx * (w / 2 - 24), sy * (h / 2 - 24), 6);
    if (o.sello) {
      const sx = x0 + pad * 0.7, sz = tam * 0.62, sp = P.rect(sx, -sz / 2, sz, sz, 4);
      tinte(k, sp, typeof o.sello === 'string' ? o.sello : LOOK.acento, { caja: [sx, -sz / 2, sz, sz] });
      silueta(k, P.rect(sx + sz * 0.3, -sz * 0.2, sz * 0.4, sz * 0.4, 2));
    }
    k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#000';
    k.font = fuente(tam); k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText(texto, sello / 2, tam * 0.05);
    k.restore();
  });
  return w;
}

/** Una etiqueta: un cartel pequeño colgado de un hilo que baja hasta lo que nombra (a: [x, y]), con su alfiler.
 *  o: como cartel (tam 48 por defecto), y t para que se columpie. */
export function etiqueta(g, texto, x, y, a, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return 0;
  capa(g, { matriz: g.getTransform(), alfa: limita(p * 2) }, (k) => {
    k.save(); k.strokeStyle = LOOK.tinta; k.lineWidth = 3.2 / escala(k); k.lineCap = 'round';
    const [ax, ay] = a, u = limita(p * 1.4);
    k.beginPath(); k.moveTo(x, y); k.lineTo(lerp(x, ax, u), lerp(y, ay, u)); k.stroke();
    if (u >= 1) { k.fillStyle = LOOK.tinta; k.beginPath(); k.arc(ax, ay, 10, 0, TAU); k.fill(); }
    k.restore();
  });
  return cartel(g, texto, x, y, { tam: 48, varillas: false, ...o, giro: (o.giro ?? 0) + 0.04 * Math.sin((o.t ?? 0) * 1.7) });
}

/** Una cifra grande: los números recortados en una tabla (o, con placa: false, números de piel sueltos).
 *  o: { tam (px; 200 por defecto, 140 como poco), de (desde qué número cuenta), p (0 a 1: cuánto ha contado; la tabla
 *  ya está), aparece (0 a 1: se pega a la tela), decimales, antes, despues ('€', '%', ' kg'), tinte (los números en
 *  piel teñida), placa (true) } */
export function cifra(g, valor, x, y, o = {}) {
  const ap = o.aparece ?? 1; if (ap <= 0) return 0;
  const v = lerp(o.de ?? valor, valor, limita(o.p ?? 1)), dec = o.decimales ?? 0;
  const s = (o.antes || '') + new Intl.NumberFormat('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(dec ? v : Math.round(v)) + (o.despues || '');
  const tam = o.tam ?? 200, w = Math.max(mide(g, s, tam), mide(g, (o.antes || '') + new Intl.NumberFormat('es-ES').format(Math.round(valor)) + (o.despues || ''), tam)) + tam * 0.9, h = tam * 1.35;
  capa(g, { matriz: g.getTransform(), despega: 1 - limita(ap), centro: [x, y] }, (k) => {
    k.save(); k.translate(x, y);
    k.font = fuente(tam); k.textAlign = 'center'; k.textBaseline = 'middle';
    if (o.placa === false) {
      k.fillStyle = LOOK.tinta; k.fillText(s, 0, 0);
    } else {
      const tabla = P.rect(-w / 2, -h / 2, w, h, tam * 0.16);
      silueta(k, tabla); corte(k, P.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, tam * 0.1), 4);
      for (let i = 0; i < 9; i++) agujero(k, P.rombo(-w / 2 + w * (0.1 + i * 0.1), h / 2 - 30, 7, 7));
      for (let i = 0; i < 9; i++) agujero(k, P.rombo(-w / 2 + w * (0.1 + i * 0.1), -h / 2 + 30, 7, 7));
      k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#000'; k.fillText(s, 0, tam * 0.04);
      if (o.tinte) {
        k.globalCompositeOperation = 'source-over';
        const d = k.createLinearGradient(0, -tam / 2, 0, tam / 2);
        d.addColorStop(0, mezcla(LOOK.acento, LOOK.claro, 0.35)); d.addColorStop(1, typeof o.tinte === 'string' ? o.tinte : LOOK.acento);
        k.fillStyle = d; k.globalAlpha = 0.92; k.fillText(s, 0, tam * 0.04); k.globalAlpha = 1;
        k.strokeStyle = LOOK.tinta; k.lineWidth = 3; k.strokeText(s, 0, tam * 0.04);
      }
    }
    k.restore();
  });
  return w;
}

/** Un rótulo: letras de piel sueltas, oscuras, sobre la tela (se leen sobre el ámbar claro del centro; nunca sobre
 *  el borde oscuro). o: { tam (80), peso (700), p (0 a 1: se pega a la tela), alinea ('center'), color } */
export function rotulo(g, texto, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return 0;
  const tam = o.tam ?? 80;
  capa(g, { matriz: g.getTransform(), despega: 1 - limita(p), centro: [x, y] }, (k) => {
    k.font = fuente(tam, o.peso ?? 700); k.textAlign = o.alinea || 'center'; k.textBaseline = 'middle';
    k.fillStyle = o.color || LOOK.tinta; k.fillText(texto, x, y, o.max);
  });
  return mide(g, texto, tam, o.peso ?? 700);
}
