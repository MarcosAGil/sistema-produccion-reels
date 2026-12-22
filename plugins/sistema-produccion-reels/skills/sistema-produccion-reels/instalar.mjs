#!/usr/bin/env node
// instalar.mjs: pone Sistema de Producción Reels en la carpeta de trabajo del creador y deja la máquina lista. La carpeta queda igual
// que la original (motor, guías, estilos, ejemplos), con sus vídeos, su clave y sus preferencias, que nunca se tocan.
//
//   node instalar.mjs --estado   --datos <dir>                 dice en JSON dónde está y si hay que instalar o actualizar
//   node instalar.mjs --instalar --datos <dir> [--carpeta <ruta>] [--sin-preparar]
//   node instalar.mjs --actualizar --datos <dir> [--sin-preparar]
//   node instalar.mjs --preparar --datos <dir>                  solo lo de la máquina (npm, Chromium, Whisper, doctor)
//
// --datos es la carpeta del plugin que sobrevive a sus actualizaciones (${CLAUDE_PLUGIN_DATA}): ahí se apunta la ruta de
// la carpeta de trabajo. Sin --carpeta, la carpeta es ~/Documents/Sistema-Produccion-Reels.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = dirname(fileURLToPath(import.meta.url));
const PRODUCTO = join(SKILL, "producto");
const PLUGIN = JSON.parse(readFileSync(join(SKILL, "..", "..", ".claude-plugin", "plugin.json"), "utf8"));
const MARCA = ".sistema-produccion-reels.json";
// Lo del creador y lo de su máquina: nunca se copia encima ni se borra.
const SUYO = ["proyectos", "salida", "preferencias.md", "maquina.md", ".env.local", "node_modules", join("estilos", "kit", "node_modules"), MARCA];

const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const fallo = (m, codigo = 1) => { console.error(m); process.exit(codigo); };
const datos = opcion("--datos") || fallo("Falta --datos (la carpeta de datos del plugin).");
const fichaRuta = join(datos, "carpeta.txt");
const guardada = existsSync(fichaRuta) ? readFileSync(fichaRuta, "utf8").trim() : "";
const carpeta = resolve((opcion("--carpeta") || guardada || join(homedir(), "Documents", "Sistema-Produccion-Reels")).replace(/^~(?=$|\/)/, homedir()));
const marca = existsSync(join(carpeta, MARCA)) ? JSON.parse(readFileSync(join(carpeta, MARCA), "utf8")) : null;

// Todos los archivos del producto, con su ruta relativa.
function archivos(dir, base = dir, lista = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    const rel = relative(base,p);
    if (esSuyo(rel) || e.name.startsWith('.ensayo-') || e.name === 'node_modules') continue;
    if (rel.split(sep).includes('pruebas') && !e.isDirectory() && !['hoja.jpg','revision.json'].includes(e.name)) continue;
    if (e.isSymbolicLink()) fallo('Enlace no admitido en el paquete: '+rel);
    if (e.isDirectory()) archivos(p, base, lista);
    else lista.push(relative(base, p));
  }
  return lista;
}
const esSuyo = (rel) => SUYO.some((s) => rel === s || rel.startsWith(s + sep));
const comparar = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };

function copiar() {
  const nuevos = archivos(PRODUCTO).filter((r) => !esSuyo(r) && !r.endsWith(".gitkeep"));
  for (const rel of nuevos) {
    mkdirSync(dirname(join(carpeta, rel)), { recursive: true });
    cpSync(join(PRODUCTO, rel), join(carpeta, rel));
  }
  // Lo que traía la versión anterior y esta ya no trae, fuera (solo lo que puso el plugin, nunca lo del creador).
  let quitados = 0;
  for (const rel of (marca?.archivos || [])) {
    if (typeof rel !== 'string' || !resolve(carpeta,rel).startsWith(carpeta+sep) || relative(carpeta,resolve(carpeta,rel))!==rel) fallo('Ruta inválida en el inventario anterior.');
    if (!nuevos.includes(rel) && !esSuyo(rel) && existsSync(join(carpeta, rel))) { unlinkSync(join(carpeta, rel)); quitados++; }
  }
  for (const d of ["proyectos", "salida"]) mkdirSync(join(carpeta, d), { recursive: true });
  writeFileSync(join(carpeta, MARCA), JSON.stringify({ version: PLUGIN.version, instalado: new Date().toISOString(), archivos: nuevos }, null, 2) + "\n");
  mkdirSync(datos, { recursive: true });
  writeFileSync(fichaRuta, carpeta + "\n");
  console.log(`copiado: ${nuevos.length} archivos en «${carpeta}»${quitados ? ` (${quitados} que ya no van, fuera)` : ""}`);
}

// Lo que tiene que haber en el sistema antes de nada. Si falta, lo instala la IA (brew, winget o apt) y vuelve a lanzar.
function sistema() {
  const falta = [];
  const node = Number(process.versions.node.split(".")[0]);
  if (node < 20) falta.push(`Node 20 o más (hay ${process.versions.node}): brew install node`);
  const hay = (c, a = ["--version"]) => spawnSync(c, a, { encoding: "utf8" }).status === 0;
  if (!hay("npm")) falta.push("npm (viene con Node): brew install node");
  if (!hay("ffmpeg", ["-version"]) || !hay("ffprobe", ["-version"])) falta.push("ffmpeg y ffprobe: brew install ffmpeg");
  const py = spawnSync("python3", ["-c", "import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)"]);
  if (py.status !== 0) falta.push("Python 3.9 o más: brew install python");
  if (!hay("bash")) falta.push("bash");
  if (falta.length) fallo(`Falta en el sistema:\n- ${falta.join("\n- ")}\nInstálalo y vuelve a lanzar.`, 2);
}

function correr(comando, lista, cwd) {
  console.log(`\n> ${comando} ${lista.join(" ")}`);
  execFileSync(comando, lista, { cwd, stdio: "inherit" });
}

function preparar() {
  sistema();
  correr("npm", ["install", "--no-audit", "--no-fund"], carpeta);
  correr("bash", [join(carpeta, "estilos", "kit", "preparar.sh")], carpeta);
  // Whisper large-v3 (unos 3 GB): con él se cronometra la voz de AILAB. Se baja ahora con tres segundos de un ejemplo.
  const muestra = join(carpeta, "ejemplo", "estrella-verde", "voz", "voz.wav");
  if (existsSync(muestra)) {
    const tmp = mkdtempSync(join(tmpdir(), "sistema-produccion-reels-"));
    try {
      correr("ffmpeg", ["-v", "error", "-y", "-t", "3", "-i", muestra, "-ar", "16000", "-ac", "1", join(tmp, "muestra.wav")], tmp);
      correr("npx", ["--yes", "hyperframes@0.9.13", "transcribe", join(tmp, "muestra.wav"), "--engine", "whisper", "--model", "large-v3", "--language", "es", "--dir", tmp], tmp);
    } catch { console.log("aviso: Whisper no se ha podido preparar ahora; voz-ailab.mjs lo vuelve a intentar con la primera voz"); }
    rmSync(tmp, { recursive: true, force: true });
  }
  const doc = spawnSync("node", [join(carpeta, "motor", "doctor.mjs")], { cwd: carpeta, encoding: "utf8" });
  console.log(`\n${doc.stdout}${doc.stderr || ""}`);
}

if (args.includes("--estado")) {
  const instalada = !!marca;
  console.log(JSON.stringify({
    carpeta, instalada,
    version: marca?.version || null,
    versionPlugin: PLUGIN.version,
    actualizar: instalada && comparar(PLUGIN.version, marca.version) > 0,
    ocupadaSinInstalar: !instalada && existsSync(carpeta) && readdirSync(carpeta).filter((n) => n !== ".DS_Store").length > 0,
  }, null, 2));
} else if (args.includes("--instalar")) {
  if (marca) fallo(`Ya está instalado en «${carpeta}» (versión ${marca.version}). Para ponerlo al día: --actualizar.`);
  if (existsSync(carpeta) && statSync(carpeta).isDirectory() && readdirSync(carpeta).some((n) => n !== ".DS_Store"))
    fallo(`«${carpeta}» ya tiene cosas y no es una instalación de Sistema de Producción Reels. Elige otra con --carpeta.`);
  if (!args.includes("--sin-preparar")) sistema();
  copiar();
  if (!args.includes("--sin-preparar")) preparar();
  console.log(`\nlisto: Sistema de Producción Reels ${PLUGIN.version} en «${carpeta}»`);
} else if (args.includes("--actualizar")) {
  if (!marca) fallo(`No hay una instalación en «${carpeta}». Primero --instalar.`);
  const antes = marca.version;
  copiar();
  if (!args.includes("--sin-preparar")) preparar();
  console.log(`\nlisto: de la ${antes} a la ${PLUGIN.version}; proyectos, salida, preferencias y clave, sin tocar`);
} else if (args.includes("--preparar")) {
  if (!marca) fallo(`No hay una instalación en «${carpeta}». Primero --instalar.`);
  preparar();
} else {
  fallo("uso: node instalar.mjs --estado|--instalar|--actualizar|--preparar --datos <dir> [--carpeta <ruta>] [--sin-preparar]");
}
