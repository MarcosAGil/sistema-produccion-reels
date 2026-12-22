#!/usr/bin/env node
// leeme.mjs: escribe estilos/LEEME.md a partir de las fichas (look.json) de los looks aprobados.
//   node _lab/herramientas/leeme.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..", ".."), E = join(RAIZ, "estilos");
const leer = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };
const looks = readdirSync(E).sort().filter((d) => !d.startsWith("_")).map((d) => ({ d, L: leer(join(E, d, "look.json")) })).filter((x) => x.L && x.L.estado === "aprobado");
const lista = (x) => (Array.isArray(x) ? x.join(", ") : String(x || ""));
const FAMILIAS = [
  ["Dibujo plano y vectorial", ["documental", "ciencia", "cosmos", "comic", "monigotes", "profesor", "bauhaus", "tipografia"]],
  ["Hecho a mano (lápiz, tinta, papel, tiza)", ["cuaderno", "plumilla", "cel", "oscuro", "acuarela", "pizarra", "goma", "recortable", "papel"]],
  ["Imprenta y cartel", ["riso", "serigrafia"]],
  ["Línea y técnico", ["lineas", "isometrico", "plano"]],
  ["Luz sobre oscuro", ["cinematico", "explicativo", "neon", "synthwave", "aurora", "sombras", "pixel"]],
  ["3D", ["explicativo-3d", "maqueta", "estudio", "diorama", "caramelo", "lowpoly", "voxel"]],
];
const por = Object.fromEntries(looks.map((x) => [x.d, x.L]));
const ya = new Set(FAMILIAS.flatMap((f) => f[1]));
const sueltos = looks.map((x) => x.d).filter((d) => !ya.has(d));
if (sueltos.length) FAMILIAS.push(["Otros", sueltos]);
const tipo = (L, d) => (existsSync(join(E, d, "estilo.json")) ? leer(join(E, d, "estilo.json")).tipo : "lienzo");
const ORIGEN = existsSync(join(E, "ruta", "estilo.json")) ? `## Los estilos de origen

\`grafica\`, \`ruta\`, \`despiece\`, \`jugada\` y \`construir\` son los cinco estilos de una sola animación de los que salieron
los looks \`papel\`, \`maqueta\`, \`estudio\`, \`comic\` y \`diorama\`. Siguen en la carpeta con su ejemplo y funcionan
(\`--estilo ruta\`), pero para un vídeo nuevo se usa el look: sabe hacer lo mismo y lo demás.

` : "";
let md = `# Looks

Un **look** es una estética entera que vale para cualquier tema: paleta, luz, materiales o trazo, letra, subtítulos y
forma de mover la cámara (\`CONTRATO-LOOK.md\`). El usuario elige **un tipo de guion** (\`guiones/LEEME.md\`) y **un
look**, y el vídeo se hace con los nueve pasos de \`METODO.md\`:

\`\`\`
node motor/nuevo.mjs "<la idea>" --estilo <look> [--guion explicativo|historia|momento]
\`\`\`

Hay ${looks.length} looks aprobados. Cada uno tiene su \`GUIA.md\` (léela entera antes de hacer un vídeo con él), su hoja de
piezas (\`<look>/muestras.jpg\`) y sus clips de prueba de cuatro temas que no se parecen (\`<look>/pruebas/hoja.jpg\`). La
ficha completa de todos, con su origen y su licencia, está en \`CATALOGO.md\`.

Este archivo lo escribe \`_lab/herramientas/leeme.mjs\` a partir de cada \`look.json\`: no se edita a mano.
`;
for (const [fam, ids] of FAMILIAS) {
  const f = ids.filter((d) => por[d]);
  if (!f.length) continue;
  md += `\n## ${fam}\n\n| Look | Qué sale | Va bien para | Guiones | Planos |\n|---|---|---|---|---|\n`;
  for (const d of f) md += `| \`${d}\` | ${por[d].frase} | ${lista(por[d].para)} | ${lista(por[d].guiones)} | ${tipo(por[d], d)} (${por[d].motor}) |\n`;
}
md += `
## Cuál usar

Si el creador no dice look, es \`explicativo\`. Si lo describe («con monigotes», «en pixel art», «como un plano»), es el
look de esa familia. Si duda, enséñale dos o tres hojas (\`<look>/pruebas/hoja.jpg\`) de looks cuyo «va bien para» encaje
con su tema y que elija. Lo que cada look dice que **no** le va está en su \`look.json\` (\`no_para\`).

**Ninguno encaja, o trae una referencia** (un vídeo, unas imágenes, una web): se hace un look nuevo con
\`NUEVO-LOOK.md\`, que mide la referencia (\`kit/medir/\`) y parte de \`_plantilla-look/\`. Un look nuevo no entra en esta
lista hasta que cumple el contrato.

## Lo que vale para todos

- **La primera vez:** \`bash estilos/kit/preparar.sh\` (three.js y Playwright). Los looks de lienzo no lo necesitan; los
  de escena, sí.
- **Cada tema se dibuja de nuevo.** Las piezas son del look y sirven para cualquier tema; los planos de un ejemplo o de
  un clip de prueba son de su tema y no se copian.
- **La voz, los subtítulos (cada look con su aspecto), los efectos, la música y la entrega** los pone la carpeta; el
  look solo dibuja los planos.
- **Los datos son de verdad.** Si falta algo, se pregunta; nunca se inventa. En un guion de \`historia\` la historia es
  inventada (y se dice), pero ningún dato del mundo real lo es.
- **«IA» se dice «ía»** en lo que dice la voz.
- **Se mira en movimiento antes de entregar:** \`ver\`, \`revisar\` y la hoja de fotogramas.
- **Sin marcas ni personajes de nadie.** Ningún look imita un juego, una serie o un estudio concretos.

${ORIGEN}## La carpeta

\`\`\`
LEEME.md, CATALOGO.md, catalogo.json   la lista de looks (los escribe el laboratorio)
CONTRATO-LOOK.md                       lo que tiene que cumplir un look
NUEVO-LOOK.md                          cómo se saca un look nuevo de una referencia
_plantilla-look/                       el punto de partida de un look nuevo
kit/                                   lo común: preparar.sh, voz-ailab.mjs, fonts/, medir/
<look>/look.json                       su ficha
<look>/GUIA.md                         cómo se hace un vídeo con él
<look>/estilo.json                     qué copia nuevo.mjs ("lienzo" o "escena") y de dónde
<look>/estandar.json                   sus números (subtítulos, zona útil, mínimos)
<look>/muestras.jpg                    sus piezas, dibujadas
<look>/kit/ o motor/                   sus ingredientes
<look>/subtitulos.mjs                  sus subtítulos
<look>/ejemplo/<tema>/                 un vídeo entero de un tema (los que lo tienen)
<look>/pruebas/                        hoja de contacto, informe de la puerta y revisión
<look>/LICENCIA-*.txt                  avisos de licencia del código de terceros que lleva; se quedan siempre al lado
\`\`\`

## Opciones de Pixel

Con \`node motor/nuevo.mjs --estilo pixel --listar-variantes\` se consultan las variantes locales. [Catálogo y guías](CATALOGO.md#variantes-disponibles).

## Licencias

Sistema de Producción Reels es de Ailendra Labs (\`LICENCIA.md\`, en la raíz). Parte del código de algunos looks adapta código de
terceros con licencia MIT, y las letras llevan licencia OFL: sus avisos están en los \`LICENCIA-*.txt\` y \`OFL*.txt\` de
cada carpeta y se quedan siempre con ese código y esas letras. Qué lleva cada look está en \`CATALOGO.md\`.
`;
writeFileSync(join(E, "LEEME.md"), md);
console.log(`escrito estilos/LEEME.md con ${looks.length} looks`);
