#!/usr/bin/env node
// clip.mjs: prepara un clip de prueba de un look con un tema del banco (sin voz, unos 5 s).
//   node _lab/herramientas/clip.mjs <look> <tema> [--rehacer]
// Crea proyectos/prueba-<look>-<tema>/ con el guion del banco (_lab/banco/<tema>.json) y sus tiempos sin voz.
// Después se dibujan sus planos (como diga la GUIA.md del look) y se mira con motor/ver.mjs y motor/render.mjs --borrador.
import { nombreCaso, idSeguro } from './casos.mjs';
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const [look, tema, ...resto] = process.argv.slice(2);
const fallo = (m) => { console.error(m); process.exit(1); };
if (!look || !tema) fallo("uso: node _lab/herramientas/clip.mjs <look> <tema> [--rehacer]\ntemas: " + readdirSync(join(RAIZ, "_lab", "banco")).map((f) => f.replace(".json", "")).join(", "));
const variante = resto.includes('--variante') ? idSeguro(resto[resto.indexOf('--variante')+1]) : undefined;
const nombre = nombreCaso(look,tema,variante);
const fb = join(RAIZ, "_lab", "banco", tema + ".json");
if (!existsSync(fb)) fallo(`No hay tema «${tema}» en _lab/banco/.`);
const dir = join(RAIZ, "proyectos", nombre);
if (existsSync(dir)) { if (!resto.includes("--rehacer")) fallo(`Ya existe ${dir} (con --rehacer se borra y se crea de nuevo).`); rmSync(dir, { recursive: true, force: true }); }
const banco = JSON.parse(readFileSync(fb, "utf8"));
const args = [join(RAIZ, "motor", "nuevo.mjs"), banco.titulo, "--slug", nombre];
if (look !== "explicativo") args.push("--estilo", look);
if (variante) args.push('--variante',variante);
const creado = execFileSync("node", args, { cwd: RAIZ, encoding: "utf8" }).trim().split("\n").pop();
renameSync(creado, dir);
const fg = join(dir, "guion.json"), g = JSON.parse(readFileSync(fg, "utf8"));
g.frases = banco.frases; g.tipo_de_tema = banco.tipo_de_tema; g.prueba = true;
writeFileSync(fg, JSON.stringify(g, null, 2) + "\n");
process.stdout.write(execFileSync("node", [join(RAIZ, "motor", "sinvoz.mjs"), dir], { cwd: RAIZ, encoding: "utf8" }));
console.log(dir);
