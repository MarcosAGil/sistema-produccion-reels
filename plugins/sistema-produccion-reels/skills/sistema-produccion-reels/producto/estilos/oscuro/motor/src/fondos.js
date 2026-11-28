// fondos.js: lo de detrás, siempre más oscuro y más plano que lo de delante (lo que cuenta la voz va delante, grande).
// Una pared lisa (o de azulejos), el suelo, el rincón de una habitación, el exterior con su horizonte y el papel.
import { C, f, linea, rect, curva, poligono, elipse, azar } from "./trazo.js";

// una pared plana del color que digas (C.fondo de normal, C.oscuro de noche); azulejos: el lado de cada azulejo
export function pared(o = {}) {
  let s = `<rect x="-60" y="-60" width="1144" height="1656" fill="${o.relleno || C.fondo}"/>`;
  if (o.azulejos) {
    const t = o.azulejos;
    for (let y = o.ty || 0; y < 1536; y += t) s += linea(-20, y, 1044, y + 3, { grosor: 2, color: o.junta || C.medio, pasa: 0, boceto: false });
    for (let x = o.tx || 0; x < 1024; x += t) s += linea(x, -20, x - 3, 1556, { grosor: 2, color: o.junta || C.medio, pasa: 0, boceto: false });
  }
  return s;
}
// el suelo desde y hacia abajo (una banda más oscura con su línea y unas rayas de tablas)
export function suelo(y, o = {}) {
  let s = rect(-60, y, 1144, 1660 - y, { relleno: o.relleno || C.oscuro, grosor: 4.4 });
  if (o.tablas !== false) for (let i = 1; i < 5; i++) { const yy = y + i * i * 26; if (yy < 1536) s += linea(-40, yy, 1064, yy + 4, { grosor: 2, color: C.tinta, pasa: 0, boceto: false, opacidad: 0.6 }); }
  return s;
}
// el rincón de una habitación: la pared, el rodapié y el suelo desde y (1150). Sirve para poner a alguien de pie.
// relleno: la pared; noche: más oscuro
export function rincon(o = {}) {
  const y = o.y || 1150;
  let s = pared({ relleno: o.relleno || (o.noche ? C.oscuro : C.fondo) });
  s += linea(-40, o.zocalo || 360, 1064, (o.zocalo || 360) + 8, { grosor: 2.6, color: C.oscuro, boceto: false });
  s += suelo(y, { relleno: o.noche ? C.tinta : C.oscuro }) + rect(-60, y - 34, 1144, 34, { relleno: C.medio, grosor: 3.6 });
  return s;
}
// la calle o el campo: cielo, horizonte en y (1050) con edificios o colinas lejanos y el suelo. noche: cielo negro y
// luna; lejos: 'ciudad' | 'colinas' | 'nada'; semilla: otra silueta
export function exterior(o = {}) {
  const y = o.horizonte || 1050, r = azar(o.semilla || "exterior"), noche = o.noche;
  let s = `<rect x="-60" y="-60" width="1144" height="1656" fill="${noche ? C.tinta : C.medio}"/>`;
  if (noche) s += elipse(780, 260, 70, 70, { relleno: C.palido, grosor: 3 });
  else s += `<circle cx="760" cy="300" r="160" fill="${C.blanco}" opacity="0.25" filter="url(#halo)"/>` + elipse(760, 300, 80, 80, { relleno: C.palido, grosor: 3 });
  const lejos = o.lejos || "ciudad";
  if (lejos === "ciudad") {
    let x = -60;
    while (x < 1084) {
      const w = 90 + r() * 120, h = 140 + r() * 320;
      s += rect(x, y - h, w, h + 10, { relleno: noche ? C.oscuro : C.fondo, grosor: 3.4 });
      for (let wy = y - h + 30; wy < y - 30; wy += 50) for (let wx = x + 18; wx < x + w - 30; wx += 36)
        if (r() < (noche ? 0.35 : 0.7)) s += `<rect x="${f(wx)}" y="${f(wy)}" width="16" height="22" fill="${noche ? C.claro : C.oscuro}" opacity="${noche ? 0.8 : 0.5}"/>`;
      x += w - 4;
    }
  } else if (lejos === "colinas") {
    s += curva([[-60, y], [180, y - 220], [420, y - 120], [700, y - 260], [1084, y - 60], [1084, y + 20], [-60, y + 20]], { relleno: noche ? C.oscuro : C.fondo, grosor: 4 }, true);
  }
  s += rect(-60, y, 1144, 1660 - y, { relleno: noche ? C.tinta : C.oscuro, grosor: 4.4 });
  if (o.calle !== false) s += poligono([[440, y], [584, y], [900, 1600], [124, 1600]], { relleno: noche ? C.oscuro : C.fondo, grosor: 3.6 }) +
    [0.12, 0.3, 0.55, 0.9].map((k) => linea(512, y + (1536 - y) * k, 512, y + (1536 - y) * (k + 0.08), { grosor: 6 + 10 * k, color: C.palido, pasa: 0, boceto: false })).join("");
  return s;
}
// una hoja de papel de lado a lado (para pizarras, esquemas, listas): papel claro con renglones y margen rojo fino
export function papel(o = {}) {
  let s = `<rect x="-60" y="-60" width="1144" height="1656" fill="${o.fondo || C.fondo}"/>`;
  const x = o.x ?? 60, y = o.y ?? 120, w = o.w ?? 904, h = o.h ?? 1300;
  s += `<rect x="${x + 18}" y="${y + 22}" width="${w}" height="${h}" fill="#000" opacity="0.35"/>`;
  s += rect(x, y, w, h, { relleno: C.palido, grosor: 4.4 });
  for (let yy = y + 120; yy < y + h - 20; yy += 72) s += linea(x + 10, yy, x + w - 10, yy, { grosor: 1.6, color: C.claro, pasa: 0, boceto: false });
  if (o.margen !== false) s += linea(x + 110, y + 6, x + 110, y + h - 6, { grosor: 2, color: C.acentoClaro, pasa: 0, boceto: false });
  return s;
}
