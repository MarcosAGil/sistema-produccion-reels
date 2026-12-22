// Por qué flota el hielo: todo en el mismo mar de noche, de principio a fin.
// 1) Desde la orilla: un cubo de hielo cae al agua y se queda flotando (golpe en «flota»).
// 2) El mismo mar cortado por la mitad (arriba el aire, abajo el agua): un bloque de agua se congela desde fuera
//    («congelarse»), se hincha con flechas que empujan («hincha»), sube («pesa menos») y acaba flotando con un trozo
//    fuera. Debajo, el fondo del mar con algas y rocas en penumbra.
import * as K from './kit/index.js';
import { v } from '/escena/voz.js';

export const DURATION = v.duracion;
const hex = K.hex, WHITE = K.C.blanco;

const HIELO = ['#2f6fa8', '#58a4dc', '#8fd0f4', '#d4f2ff', '#ffffff'];
const HIELO_AGUA = ['#123a6a', '#1f5c98', '#3f8cc8', '#7cc4ec', '#bfe8ff']; // la parte del cubo que queda bajo el agua
const AGUA = ['#06122a', '#0b2a52', '#14508c', '#1c76bc', '#36a2e0', '#8fd8ff'].map(hex);
const T_FLOTA = v.t('flota'), CORTE = v.frase(2).corte;
const f2 = v.frase(2), T_CONG = f2.t('congelarse'), T_HINCHA = f2.t('hincha'), T_PESA = f2.t('tiene'), T_MENOS = f2.t('menos');

// el cielo de la noche polar con aurora, luna y la orilla nevada (lo comparten los dos planos)
function cieloPolar(p, lt, ySup) {
  K.cielo(p, ['#05060f', '#0b1330', '#123060', '#1a4a72'], { y1: ySup });
  K.estrellas(p, lt, { n: 40, semilla: 11, y1: ySup - 20 });
  p.place(0, 0);
  for (let k = 0; k < 3; k++)
    for (let x = 0; x < K.W; x += 2) {
      const y = ySup - 70 + k * 9 + Math.round(Math.sin(x * 0.05 + K.paso(lt) * 1.5 + k) * 5);
      p.glowLine(x, y, x + 2, y + 12, 3, hex(k === 1 ? '#7ee88a' : '#4ce8d8'), 0.1);
    }
  K.astro(p, 146, ySup - 66, 7, { halo: '#c4ecff', k: 0.28 });
  K.colinas(p, ySup, { semilla: 6, alto: 18, rampa: ['#4a6a8a', '#8aaccc', '#d0e6f4'], picos: true });
}

// el agua de ySup hacia abajo: capas que oscurecen con la hondura, rayos de luna que bajan y motas en suspensión
function mar(p, lt, ySup, fondo) {
  p.place(0, 0);
  for (let y = ySup; y < K.H; y++) {
    const d = y - ySup, i = d < 3 ? 4 : d < 30 ? 3 : d < 70 ? 2 : d < 120 ? 1 : 0;
    for (let x = 0; x < K.W; x++) p.put(x, y, i > 0 && d > 2 && (d - [0, 120, 70, 30, 3][i]) < 3 && K.bayer(x, y) > 0.5 ? AGUA[i - 1] : AGUA[i], 1);
  }
  // rayos de luz que bajan desde la superficie (luz que se suma)
  for (let k = 0; k < 4; k++) { const x = 20 + k * 44 + Math.round(Math.sin(lt * 0.8 + k) * 3); p.glowLine(x, ySup, x - 18, ySup + 110, 6, AGUA[5], 0.05); }
  // motas en suspensión, que suben despacio
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(K.px.rand(i, 4) * K.W), y = ySup + 6 + Math.floor(((K.px.rand(i, 5) * 180 - lt * 4 * (0.5 + K.px.rand(i, 6))) % 180 + 180) % 180);
    p.px(x, y, AGUA[4]);
  }
  // el fondo: arena, rocas y algas que se mecen a 12 fps
  // el lecho: arena mojada oscura con su borde iluminado por arriba y piedrecitas
  const LECHO = ['#0a1626', '#132840', '#1f3c58', '#3a5a74'].map(hex);
  for (let y = fondo; y < K.H; y++) for (let x = 0; x < K.W; x++) {
    const d = y - fondo, ola = Math.round(Math.sin(x * 0.08) * 2);
    if (d < ola) continue;
    p.put(x, y, d === ola ? LECHO[3] : K.px.rand(x, y, 7) > 0.93 ? LECHO[2] : d > 30 ? LECHO[0] : LECHO[1], 1);
  }
  for (let i = 0; i < 7; i++) {
    const x = 8 + i * 26 + Math.floor(K.px.rand(i, 8) * 10), alto = 14 + Math.floor(K.px.rand(i, 9) * 20);
    for (let s = 0; s < alto; s++) { const dx = Math.round(Math.sin(s * 0.35 + K.npaso(lt, 6) * 0.5 + i) * 2); p.px(x + dx, fondo - s, s % 4 === 0 ? hex('#3ec466') : hex('#17663e')); }
  }
  K.losa(p, [[110, fondo + 2], [116, fondo - 8], [132, fondo - 10], [140, fondo + 2]], { rampa: 'gris' });
  K.losa(p, [[18, fondo + 2], [22, fondo - 5], [34, fondo - 6], [40, fondo + 2]], { rampa: 'gris' });
}

// la superficie: una línea viva con su brillo que corre
function superficie(p, lt, ySup) {
  p.place(0, 0);
  for (let x = 0; x < K.W; x++) { const on = (x + K.npaso(lt, 8)) % 9 < 2; p.px(x, ySup + (Math.floor((x + K.npaso(lt, 4) * 2) / 12) % 2), on ? WHITE : AGUA[5]); }
}

// un cubo de hielo (pieza nueva con K.caja): vetas en diagonal, cantos que brillan, pocas burbujas sueltas. hecho:
// 0..1 cuánto se ha congelado (de fuera adentro); bajo el agua, sus colores se enfrían (se dibuja otra vez recortado).
function cubo(p, x, y, w, h, f, t, o = {}) {
  const hecho = o.hecho ?? 1;
  const dibujo = (q, R) => K.caja(q, x, y, w, h, f, {
    rampa: R, tapa: R, luz: o.luz,
    detalle: (qq, x0, y0, ww, hh) => {
      const C = K.rampa(R);
      // por dentro, lo que aún es agua (de dentro afuera se congela)
      if (hecho < 1) {
        const m = Math.round(Math.min(ww, hh) / 2 * hecho);
        qq.rect(x0 + m, y0 + m, ww - 2 * m, hh - 2 * m, AGUA[3]);
        for (let k = 0; k < ww - 2 * m; k += 3) qq.px(x0 + m + k, y0 + m + ((k + K.npaso(t, 8)) % 4), AGUA[4]);
      }
      // vetas: dos grietas finas y una franja lechosa
      qq.line(x0 + ww * 0.62, y0 + 3, x0 + ww * 0.48, y0 + hh * 0.42, C[3]);
      qq.line(x0 + ww * 0.48, y0 + hh * 0.42, x0 + ww * 0.58, y0 + hh * 0.7, C[3]);
      qq.line(x0 + ww * 0.2, y0 + hh * 0.75, x0 + ww * 0.36, y0 + hh - 4, C[1]);
      for (let k = 0; k < 3; k++) qq.line(x0 + 3 + k, y0 + 6, x0 + 3 + k + hh * 0.3, y0 + 6 + hh * 0.3, k === 1 ? C[4] : C[3]);
      // cantos de luz: el de arriba y el de la izquierda, de 1 px blanco
      qq.rect(x0, y0, ww, 1, WHITE); qq.rect(x0, y0, 1, Math.round(hh * 0.6), C[4]);
      // cuatro burbujas sueltas, atrapadas
      for (const [bx, by, r] of [[0.3, 0.3, 1], [0.7, 0.55, 1.4], [0.42, 0.62, 1], [0.78, 0.25, 1]]) if (hecho > 0.8) qq.ring(x0 + ww * bx, y0 + hh * by, r + 0.6, 1, C[4]);
    },
  });
  dibujo(p, HIELO);
  if (o.agua != null) {
    const ox = p.frame.ox | 0, oy = p.frame.oy | 0;
    K.recorte(p, [0, o.agua - oy + 1, K.W, K.H], (q) => dibujo(q, HIELO_AGUA));
  }
  p.place(0, 0);
  if (K.npaso(t, 3) % 4 !== 3) { p.px(Math.round(x - w / 2) + 2, Math.round(y - h) + 2, WHITE); p.glow(x - w / 2 + 3, y - h + 3, 5, WHITE, 0.4); }
  p.glow(x, y - h / 2, Math.max(w, h) * 0.8, hex('#8fd0f4'), 0.16);
}

export const SHOTS = [
  {
    nombre: 'orilla', start: 0, end: CORTE, tr: 'corte',
    dibuja(p, lt, T, t, f) {
      const g = K.golpe(lt, T_FLOTA);
      // El contacto se marca con espuma y sacudida.
      const tt = g.t, ySup = 128;
      K.camara(p, 0, 0, g.dx, g.dy);
      cieloPolar(p, lt, ySup);
      mar(p, lt, ySup, 224);
      // el cubo cae y se queda con un trozo fuera (la mayor parte bajo el agua)
      const reposo = ySup + 34, caeY = K.ir(tt, 0, T_FLOTA, 52, reposo, (u) => u * u);
      const bote = tt > T_FLOTA ? K.salto(tt, T_FLOTA, 0.4, 6) : 0;
      const by = (tt < T_FLOTA ? caeY : reposo - bote) + (K.npaso(lt, 2) % 2);
      cubo(p, 86, by, 58, 46, 12, lt, { agua: ySup, luz: { color: '#c4ecff', lado: [-1, -1] } });
      superficie(p, lt, ySup);
      K.fx(p, 'peces', lt, 120, 196, { seed: 3 });
      K.charco(p, 92, ySup + 1, 60, '#8fd8ff', 0.3);
      K.fx(p, 'salpica', tt - T_FLOTA, 90, ySup, { seed: 2 });
      K.fx(p, 'ondas', tt - T_FLOTA, 90, ySup + 1, { seed: 4 });
      K.penumbra(p, 214, { fuerza: 0.7, color: '#06122a' });
      K.fija(p, g.dx, g.dy);
      K.rotulo(p, '¿FLOTA?', 90, 52, { escala: 3, rampa: K.rampa(HIELO), salto: K.tramo(lt, T_FLOTA - 0.05, T_FLOTA + 0.35), brillo: K.tramo(lt, 0.9, 1.5) });
    },
  },
  {
    nombre: 'corte del mar', start: CORTE, end: DURATION, tr: 'corte',
    dibuja(p, lt, T, t, f) {
      const L = (x) => x - CORTE;
      const gs = K.golpes(lt, [L(T_CONG) + 0.25, L(T_HINCHA), L(T_MENOS)]);
      // Se conserva el color del hielo.
      const tt = gs.t, ySup = 92;
      K.camara(p, 0, 0, gs.dx, gs.dy);
      cieloPolar(p, lt, ySup);
      mar(p, lt, ySup, 218);
      // congelarse: de 0 a 1 en 0,6 s; hincharse: de 56 a 66 px; subir: de y 186 a flotar con un trozo fuera
      const hecho = K.tramo(tt, L(T_CONG) - 0.1, L(T_CONG) + 0.5);
      const crece = K.tramo(tt, L(T_HINCHA), L(T_HINCHA) + 0.4);
      const w = Math.round(64 + 12 * crece), h = Math.round(52 + 9 * crece);
      const sube = K.ir(tt, L(T_PESA) - 0.05, L(T_MENOS) + 0.55, 186, ySup + h - 9);
      const flota = tt > L(T_MENOS) + 0.55 ? Math.round(Math.sin(K.paso(lt, 6) * 4)) : 0;
      const cx = 82, base = sube + flota + (tt < L(T_PESA) ? K.npaso(lt, 2) % 2 : 0);
      // antes de congelarse, el agua del bloque solo se ve por su borde de puntos que late
      if (hecho <= 0) {
        p.place(0, 0);
        const x0 = cx - w / 2, y0 = base - h;
        for (let k = 0; k < w; k += 2) { p.px(x0 + k, y0, AGUA[5]); p.px(x0 + k, base, AGUA[5]); }
        for (let k = 0; k < h; k += 2) { p.px(x0, y0 + k, AGUA[5]); p.px(x0 + w, y0 + k, AGUA[5]); }
        p.rect(x0 + 1, y0 + 1, w - 1, h - 1, AGUA[3]);
        for (let k = 0; k < 5; k++) p.ring(x0 + 8 + k * 10, base - 6 - ((K.npaso(lt, 8) * 2 + k * 9) % (h - 10)), 1.4, 1, AGUA[5]);
        p.glow(cx, base - h / 2, 40, AGUA[4], 0.12 + 0.06 * (K.npaso(lt, 4) % 2));
      } else cubo(p, cx, base, w, h, 12, lt, { hecho, agua: ySup, luz: { color: '#ffffff', lado: [-1, -1] } });
      superficie(p, lt, ySup);
      K.fx(p, 'escarcha', lt - L(T_CONG) + 0.2, cx, base - h / 2, { seed: 7 });
      // se hincha: cuatro flechas que empujan hacia fuera
      if (tt > L(T_HINCHA) - 0.05 && tt < L(T_PESA) + 0.1) {
        const av = K.tramo(tt, L(T_HINCHA), L(T_HINCHA) + 0.3), yA = base - h / 2;
        K.flecha(p, cx - w / 2 - 2, yA, cx - w / 2 - 14, yA, { rampa: 'oro', avance: av, t: lt });
        K.flecha(p, cx + w / 2 + 12, yA - 4, cx + w / 2 + 24, yA - 4, { rampa: 'oro', avance: av, t: lt });
      }
      // pesa menos: flecha verde que empuja desde abajo y burbujas que suben con él
      if (tt > L(T_PESA) - 0.05) {
        K.flecha(p, cx + 4, Math.min(232, base + 40), cx + 4, base + 6, { rampa: 'verde', avance: K.tramo(tt, L(T_PESA), L(T_MENOS)), t: lt, grosor: 4 });
        p.place(0, 0);
        for (let k = 0; k < 6; k++) { const by = base + 30 - ((K.npaso(lt, 12) * 2 + k * 11) % 44); if (by > ySup + 2) p.ring(cx - 22 + (k * 9) % 48, by, 1.3, 1, AGUA[5]); }
      }
      K.fx(p, 'salpica', tt - L(T_MENOS) - 0.5, cx, ySup, { seed: 5 });
      K.fx(p, 'ondas', tt - L(T_MENOS) - 0.5, cx, ySup + 1, { seed: 6 });
      K.fx(p, 'peces', lt + 2, 136, 214, { seed: 5, flip: true });
      // el nivel del agua a la derecha: una regla con la línea de la superficie
      p.place(0, 0);
      for (let y = ySup - 14; y < ySup + 40; y += 4) p.rect(150, y, y === ySup - 2 || (y - ySup + 14) % 12 === 0 ? 5 : 3, 1, hex('#d0e6f4'));
      p.rect(147, ySup, 10, 1, hex('#ffe066'));
      K.penumbra(p, 214, { fuerza: 0.7, color: '#06122a' });
      K.fija(p, gs.dx, gs.dy);
      const r = hecho <= 0 ? ['AGUA', AGUA.slice(1).map((c) => '#' + [c & 255, (c >>> 8) & 255, (c >>> 16) & 255].map((n) => n.toString(16).padStart(2, '0')).join(''))] : tt > L(T_PESA) - 0.05 ? ['MENOS DENSO', 'verde'] : crece > 0 ? ['SE HINCHA', 'oro'] : ['HIELO', HIELO];
      const tr0 = hecho <= 0 ? 0 : tt > L(T_PESA) - 0.05 ? L(T_PESA) : crece > 0 ? L(T_HINCHA) : L(T_CONG) - 0.1;
      K.rotulo(p, r[0], 90, 52, { escala: r[0].length > 6 ? 2 : 3, rampa: r[1], salto: K.tramo(tt, tr0, tr0 + 0.3), brillo: K.tramo(lt, tr0 + 0.3, tr0 + 0.9) });
    },
  },
];
