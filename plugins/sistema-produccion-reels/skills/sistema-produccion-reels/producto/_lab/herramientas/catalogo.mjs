#!/usr/bin/env node
// catalogo.mjs: hace estilos/CATALOGO.md y estilos/catalogo.json con todos los looks (los que tienen look.json).
//   node _lab/herramientas/catalogo.mjs [--estado]
// Lee cada estilos/<look>/look.json y, si existe, su pruebas/informe.json (lo que dejó la puerta) y pruebas/revision.json
// (el veredicto de la revisión visual). --estado: solo imprime la tabla de cómo va cada uno, sin escribir nada.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..", ".."), E = join(RAIZ, "estilos");
const leer = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };
import { disponibles } from '../../motor/lib/variantes.mjs';
import { createHash } from 'node:crypto';
const referencia=leer(join(RAIZ,'_lab','controles.json')) || {};
const looks = [];
for (const d of readdirSync(E).sort()) {
  if (d.startsWith("_")) continue; // la plantilla de look nuevo no es un look
  const L = leer(join(E, d, "look.json"));
  if (!L) continue;
  // Los informes del banco son locales. Conservar el dato publicado solo para la ficha y la hoja versionadas.
  const ref = referencia[d];
  const huella = createHash('sha256');
  for(const f of ['look.json','pruebas/hoja.jpg']) if(existsSync(join(E,d,f))) huella.update(readFileSync(join(E,d,f)));
  const control=ref && ref.sha256===huella.digest('hex') ? ref : null;
  const inf = leer(join(E, d, "pruebas", "informe.json")) || (control && {aprobado:control.aprobado,clips:Array(control.clips)}), rev = leer(join(E, d, "pruebas", "revision.json"));
  const variantes = disponibles(d).map(({id,nombre,version})=>({id,nombre,version}));
  looks.push({ ...L, ...(variantes.length ? {variantes} : {}), carpeta: d, puerta: inf ? (inf.aprobado && !inf.solo_estructura ? "aprobada" : inf.solo_estructura ? "solo estructura" : "no aprobada") : "sin pasar",
    clips: inf && inf.clips ? inf.clips.length : 0, revision: rev ? (rev.aprobado ? "aprobada" : "no aprobada") : "sin revisar", notas: rev ? rev.notas : null,
    muestras: existsSync(join(E, d, "muestras.jpg")), hoja: existsSync(join(E, d, "pruebas", "hoja.jpg")) });
}
const media = (n) => (n ? (Object.values(n).reduce((a, b) => a + b, 0) / Object.values(n).length).toFixed(1) : "");
console.log(`${looks.length} looks`);
for (const l of looks) console.log(`  ${l.id.padEnd(16)} ${String(l.estado || "").padEnd(10)} puerta: ${l.puerta.padEnd(16)} clips: ${l.clips}  revisión: ${l.revision.padEnd(12)} ${media(l.notas)}  motor: ${l.motor}`);
if (process.argv.includes("--estado")) process.exit(0);

const lista = (x) => (Array.isArray(x) ? x.join(", ") : String(x || ""));
const fila = (l) => `| \`${l.id}\` | ${l.nombre} | ${l.frase} | ${lista(l.para)} | ${lista(l.guiones)} | ${l.motor} |`;
const aprobados = looks.filter((l) => l.estado === "aprobado"), otros = looks.filter((l) => l.estado !== "aprobado");
let md = `# Catálogo de looks\n\nUn look es una estética entera que vale para cualquier tema (\`CONTRATO-LOOK.md\`). Se elige con \`node motor/nuevo.mjs "<la idea>" --estilo <look>\` y se hace con los pasos de \`METODO.md\` y la \`GUIA.md\` del look. Cada uno tiene su hoja de piezas (\`<look>/muestras.jpg\`) y sus clips de prueba de temas distintos (\`<look>/pruebas/hoja.jpg\`).\n\nEste archivo lo escribe \`_lab/herramientas/catalogo.mjs\` a partir de cada \`look.json\`: no se edita a mano.\n\n## Looks aprobados (${aprobados.length})\n\n| Look | Nombre | Qué es | Para | Guiones | Motor |\n|---|---|---|---|---|---|\n${aprobados.map(fila).join("\n")}\n`;
if (otros.length) md += `\n## En trabajo o aparcados (${otros.length})\n\nNo están en el catálogo del usuario: les falta pasar la puerta o la revisión visual.\n\n| Look | Nombre | Estado | Puerta | Revisión | Motivo |\n|---|---|---|---|---|---|\n${otros.map((l) => `| \`${l.id}\` | ${l.nombre} | ${l.estado || ""} | ${l.puerta} | ${l.revision} | ${l.motivo || ""} |`).join("\n")}\n`;
md += '\n## Variantes disponibles\n\n' + aprobados.flatMap(l=>(l.variantes||[]).map(v=>'- ['+v.nombre+']('+l.id+'/variantes/'+v.id+'/GUIA.md) · `--estilo '+l.id+' --variante '+v.id+'`')).join('\n')+'\n';
md += `\n## De dónde sale cada uno\n\n| Look | Origen | Licencia | Código de terceros |\n|---|---|---|---|\n${looks.map((l) => `| \`${l.id}\` | ${(l.origen && (l.origen.de || l.origen.inspiracion)) || ""} | ${(l.origen && l.origen.licencia) || ""} | ${(l.origen && l.origen.codigo_de_terceros) || ""} |`).join("\n")}\n`;
writeFileSync(join(E, "CATALOGO.md"), md);
writeFileSync(join(E, "catalogo.json"), JSON.stringify(looks.map(({ notas, ...l }) => ({ ...l, nota_media: media(notas) })), null, 2) + "\n");
console.log(`escrito: ${join(E, "CATALOGO.md")} y catalogo.json`);
