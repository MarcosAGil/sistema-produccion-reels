#!/usr/bin/env node
// puerta.mjs: la puerta de un look. Comprueba su carpeta contra el contrato (estilos/CONTRATO-LOOK.md), renderiza sus
// clips de prueba, los mide y hace la hoja de contacto. Dice APROBADO o NO APROBADO y deja la evidencia en
// estilos/<look>/pruebas/ (informe.json, hoja.jpg, un .mp4 y el texto de revisar por clip).
//   node _lab/herramientas/puerta.mjs <look> [--solo-estructura]
// Aprobar la puerta no es que el look sea bonito: eso lo mira un revisor en la hoja. La puerta quita lo que está roto.
import { casos, completo, idSeguro } from './casos.mjs';
import { mkdtempSync, renameSync } from 'node:fs';
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const args = process.argv.slice(2), look = args.find((a) => !a.startsWith("--"));
if (!look) { console.error("uso: node _lab/herramientas/puerta.mjs <look> [--solo-estructura]"); process.exit(1); }
idSeguro(look);
const variante = args.includes('--variante') ? idSeguro(args[args.indexOf('--variante')+1]) : undefined;
const E = look === "explicativo" ? join(RAIZ, "estilos", "explicativo") : join(RAIZ, "estilos", look);
if (!existsSync(join(E, 'look.json'))) throw Error('Estilo desconocido');
const salida = variante ? join(E, 'variantes', variante) : E;
if (variante && !existsSync(join(salida,'variante.json'))) throw Error('Variante desconocida');
const destino = join(salida,'pruebas');
mkdirSync(destino, { recursive: true });
const P = mkdtempSync(join(destino, '.ensayo-'));
const leer = (f) => JSON.parse(readFileSync(f, "utf8"));
const estructura = [], pon = (ok, que, detalle = "") => estructura.push({ ok: !!ok, que, detalle });

// --- 1. La carpeta, contra el contrato
const fl = join(E, "look.json");
let L = null;
if (existsSync(fl)) { try { L = leer(fl); } catch (e) { pon(false, "look.json se puede leer", String(e.message)); } }
pon(!!L, "hay look.json");
if (L) {
  for (const k of ["id", "nombre", "frase", "motor", "guiones", "version", "para", "no_para", "origen"]) pon(L[k] != null && String(L[k]).length > 0, `look.json: «${k}»`);
  pon(L.id === look, "look.json: id igual que la carpeta", `${L.id} / ${look}`);
  pon(Array.isArray(L.guiones) && L.guiones.length > 0, "look.json: guiones es una lista con al menos un tipo");
  pon(L.origen && L.origen.licencia, "look.json: origen.licencia");
}
if (look !== "explicativo") {
  pon(existsSync(join(E, "estilo.json")), "hay estilo.json");
  if (existsSync(join(E, "estilo.json"))) { const d = leer(join(E, "estilo.json")); pon(!d.plantilla || existsSync(join(E, d.plantilla)), "estilo.json: la plantilla existe", d.plantilla || ""); }
}
const fg = join(E, "GUIA.md");
pon(existsSync(fg), "hay GUIA.md");
if (existsSync(fg)) {
  const g = readFileSync(fg, "utf8"), n = g.toLowerCase();
  for (const [que, re] of [["paleta y luz", /paleta/], ["materiales o trazo", /material|trazo|textura/], ["cámara", /c[aá]mara/], ["tipografía o letra", /tipograf|letra/],
    ["lo que no puede faltar", /lo que no puede faltar/], ["lo que ya ha fallado", /lo que ya ha fallado/], ["cuando falta una pieza", /cuando .{0,40}no tiene lo que necesitas|si falta una (pieza|cosa)/]])
    pon(re.test(n), `GUIA.md habla de: ${que}`);
  pon(!g.includes("—"), "GUIA.md sin raya larga");
  pon(g.split("\n").length >= 80, "GUIA.md tiene cuerpo (80 líneas o más)", `${g.split("\n").length} líneas`);
}
const fe = join(E, "estandar.json");
pon(existsSync(fe), "hay estandar.json");
if (existsSync(fe)) { try { const s = leer(fe); pon(s.subtitulos && s.zona_util && s.minimos, "estandar.json: subtitulos, zona_util y minimos"); } catch (e) { pon(false, "estandar.json se puede leer", String(e.message)); } }
pon(existsSync(join(E, "muestras.jpg")), "hay muestras.jpg");
const lic = L && L.origen && L.origen.codigo_de_terceros;
if (lic && lic !== "no") pon(readdirSync(E).some((f) => /^LICENCIA.*\.txt$/.test(f)), "código de terceros con su LICENCIA-*.txt al lado");

// --- 2. Los clips de prueba
const clips = [];
if (!args.includes("--solo-estructura")) {
  for (const {tema,dir,error,historico} of casos(RAIZ,look,variante)) {
    const mp4 = join(P, tema + ".mp4");
    const c = { tema, historico, render: false, avisos: [], defectos: [], medidas: {} };
    if (error) { c.defectos.push(error); clips.push(c); continue; }
    const r = spawnSync("node", [join(RAIZ, "motor", "render.mjs"), dir, "--borrador", "--salida", mp4], { cwd: RAIZ, encoding: "utf8", timeout: 900000 });
    c.render = r.status === 0 && existsSync(mp4);
    if (!c.render) { c.defectos.push("no renderiza: " + (r.stderr || r.stdout || "").trim().split("\n").slice(-3).join(" | ").slice(0, 400)); clips.push(c); continue; }
    const rv = spawnSync("node", [join(RAIZ, "motor", "revisar.mjs"), dir], { cwd: RAIZ, encoding: "utf8", timeout: 900000 });
    writeFileSync(join(P, tema + "-revisar.txt"), (rv.stdout || "") + (rv.stderr || ""));
    c.avisos = (rv.stdout || "").split("\n").filter((l) => /^ {2}- /.test(l)).map((l) => l.slice(4).slice(0, 260));
    if (rv.status !== 0) c.defectos.push("revisar falla");
    for (const a of c.avisos) if (/lo tapa Instagram|fondo casi blanco/.test(a)) c.defectos.push(a.slice(0, 160));
    // fotogramas: 6 repartidos
    const info = spawnSync("ffprobe", ["-v","error","-show_entries","stream=codec_type,width,height,duration,nb_frames,r_frame_rate","-of","json",mp4],{encoding:"utf8"});
    let streams = [];
    try { if (info.status===0) streams = JSON.parse(info.stdout).streams || []; } catch {}
    const video=streams.find(s=>s.codec_type==='video'), audio=streams.find(s=>s.codec_type==='audio');
    const dur=Number(video?.duration), esperado=leer(join(dir,'voz','tiempos.json')).duracion;
    if (!Number.isFinite(dur) || dur <= 0) { c.defectos.push('duración no válida'); clips.push(c); continue; }
    if (video.width!==1080 || video.height!==1920 || video.r_frame_rate!=='30/1') c.defectos.push('formato de borrador distinto de 1080x1920 a 30 fps');
    if (!Number.isFinite(esperado) || Math.abs(dur-esperado)>1/30 || Number(video.nb_frames)!==Math.round(esperado*30))
      c.defectos.push('fotogramas o duración de imagen distintos del guion');
    if (!Number.isFinite(Number(audio?.duration)) || Math.abs(Number(audio.duration)-esperado)>1/30)
      c.defectos.push('duración de sonido distinta del guion');
    c.medidas.duracion = +dur.toFixed(3);
    c.medidas.fotogramas = Number(video.nb_frames);
    c.fotos = [];
    for (let i = 0; i < 6; i++) {
      const t = Math.min(dur - 0.05, 0.15 + (i * (dur - 0.4)) / 5), f = join(P, `.${tema}-${i}.jpg`);
      const captura = spawnSync("ffmpeg", ["-y", "-v", "error", "-ss", t.toFixed(2), "-i", mp4, "-frames:v", "1", "-vf", "scale=270:480", f]);
      if (captura.status === 0 && existsSync(f)) c.fotos.push({ t: +t.toFixed(2), f });
    }
    clips.push(c);
  }
  // medidas sobre los fotogramas
  const gris = async (f) => { const im = await loadImage(readFileSync(f)), k = createCanvas(54, 96), g = k.getContext("2d"); g.drawImage(im, 0, 0, 54, 96); const d = g.getImageData(0, 0, 54, 96).data, o = new Float32Array(54 * 96); for (let i = 0; i < o.length; i++) o[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return o; };
  const dif = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
  const desv = (a) => { let m = 0; for (const x of a) m += x; m /= a.length; let s = 0; for (const x of a) s += (x - m) ** 2; return Math.sqrt(s / a.length); };
  for (const c of clips) {
    if (!c.fotos || c.fotos.length !== 6) { if (c.render) c.defectos.push("no se pudieron sacar fotogramas"); continue; }
    c.g = []; for (const x of c.fotos) c.g.push(await gris(x.f));
    const ds = c.g.map(desv), mv = c.g.slice(1).map((g, i) => dif(g, c.g[i]));
    c.medidas.detalle_min = +Math.min(...ds).toFixed(1); c.medidas.movimiento_medio = +(mv.reduce((a, b) => a + b, 0) / mv.length).toFixed(1); c.medidas.movimiento_min = +Math.min(...mv).toFixed(1);
    if (Math.min(...ds) < 6) c.defectos.push(`algún fotograma está casi vacío (detalle ${c.medidas.detalle_min})`);
    if (c.medidas.movimiento_medio < 2.5) c.defectos.push(`casi no se mueve (movimiento medio ${c.medidas.movimiento_medio})`);
    if (c.medidas.duracion < 3.5) c.defectos.push(`dura ${c.medidas.duracion} s: menos de 3,5 s`);
  }
  // ¿se parecen dos clips entre sí? (el mismo decorado con otro rótulo)
  const parecidos = [];
  for (let i = 0; i < clips.length; i++) for (let j = i + 1; j < clips.length; j++) {
    if (!clips[i].g || !clips[j].g) continue;
    const n = Math.min(clips[i].g.length, clips[j].g.length); let s = 0;
    for (let k = 0; k < n; k++) s += dif(clips[i].g[k], clips[j].g[k]);
    const m = s / n; if (m < 14) parecidos.push({ a: clips[i].tema, b: clips[j].tema, diferencia: +m.toFixed(1) });
  }
  // la hoja de contacto: una fila por clip
  const buenos = clips.filter((c) => c.fotos && c.fotos.length);
  if (buenos.length) {
    const W = 180, H = 320, M = 150, hoja = createCanvas(M + 6 * W, 40 + buenos.length * (H + 8)), g = hoja.getContext("2d");
    g.fillStyle = "#16181d"; g.fillRect(0, 0, hoja.width, hoja.height);
    g.fillStyle = "#fff"; g.font = "bold 22px sans-serif"; g.fillText(`${look}: clips de prueba (una fila por tema)`, 12, 27);
    for (const [i, c] of buenos.entries()) {
      const y = 40 + i * (H + 8);
      g.fillStyle = c.defectos.length ? "#ff8a7a" : "#cfe8cf"; g.font = "bold 20px sans-serif"; g.fillText(c.tema, 10, y + 30);
      g.fillStyle = "#aab"; g.font = "15px sans-serif"; g.fillText(`${c.medidas.duracion} s`, 10, y + 54); g.fillText(`mov ${c.medidas.movimiento_medio}`, 10, y + 74); g.fillText(`${c.avisos.length} avisos`, 10, y + 94);
      for (const [k, x] of c.fotos.entries()) g.drawImage(await loadImage(readFileSync(x.f)), M + k * W, y, W, H);
    }
    writeFileSync(join(P, "hoja.jpg"), hoja.toBuffer("image/jpeg", 88));
  }
  for (const c of clips) { delete c.g; if (c.fotos) c.fotos = c.fotos.map((x) => x.t); }
  var extra = { parecidos };
}

const MIN_CLIPS = 4;
const fallosE = estructura.filter((x) => !x.ok), solo = args.includes("--solo-estructura");
const fallosC = solo ? [] : clips.filter((c) => c.defectos.length);
const aprobado = !fallosE.length && (solo || completo(clips, extra.parecidos || []));
const informe = { look, variante, cuando: new Date().toISOString(), aprobado, solo_estructura: solo, estructura, clips, ...(extra || {}), minimo_de_clips: MIN_CLIPS };
writeFileSync(join(P, "informe.json"), JSON.stringify(informe, null, 2) + "\n");

// Conservar el último ensayo completo si se interrumpe o falla una ejecución.
if (solo) {
  renameSync(join(P,'informe.json'),join(destino,'estructura.json'));
} else if (aprobado) {
  for (const f of [...clips.map(c => c.tema+'.mp4'), 'hoja.jpg','informe.json'])
    renameSync(join(P,f),join(destino,f));
}
console.log('Evidencias', solo ? join(destino,'estructura.json') : aprobado ? destino : P);
console.log(`${look}: ${aprobado ? "APROBADO" : "NO APROBADO"}${solo ? " (solo estructura)" : ""}`);
for (const x of fallosE) console.log(`  estructura: falta ${x.que}${x.detalle ? " (" + x.detalle + ")" : ""}`);
if (!solo) {
  if (clips.length < MIN_CLIPS) console.log(`  clips: hay ${clips.length}, hacen falta ${MIN_CLIPS} (node _lab/herramientas/clip.mjs ${look} <tema>)`);
  for (const c of clips) { console.log(`  ${c.tema}: ${c.defectos.length ? "DEFECTOS" : "bien"} · ${JSON.stringify(c.medidas)} · ${c.avisos.length} avisos de revisar`); for (const d of c.defectos) console.log(`      defecto: ${d}`); for (const a of c.avisos) console.log(`      aviso: ${a.slice(0, 170)}`); }
  for (const p of extra.parecidos || []) console.log(`  se parecen demasiado: ${p.a} y ${p.b} (diferencia ${p.diferencia}; mínimo 14): mismo decorado con otro texto`);
  
}
process.exit(aprobado ? 0 : 1);
