#!/usr/bin/env node
// nuevo.mjs: crea la carpeta de un vídeo nuevo, con lo mínimo para empezar.
import { disponibles, identificador, materializar } from "./lib/variantes.mjs";
import { mkdtempSync, renameSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RAIZ, argumentos, ayuda, escribirJson, fallo, leerJson } from "./lib/comun.mjs";

ayuda(`
node motor/nuevo.mjs "<la idea>" [--estilo nombre] [--guion tipo] [--slug nombre-corto] [--variante id]
node motor/nuevo.mjs --estilo pixel --listar-variantes

--guion: el tipo de guion (guiones/LEEME.md): explicativo (si no dices nada), historia, momento...

--estilo: explicativo (lo normal, si no dices nada) o uno de estilos/ (mira estilos/LEEME.md). Todos se hacen con los
mismos pasos de METODO.md; el estilo dice qué hay en video/ (su estilos/<estilo>/estilo.json):
  "tipo": "lienzo"   video/mundo.js y video/planos/, dibujados con el kit y las piezas del estilo (#estilos/<estilo>/...)
  "tipo": "escena"   video/escena/, la copia del motor del estilo: los planos son sus SHOTS

Crea proyectos/<fecha>-<nombre>/ y dice su ruta:
  idea.md             la idea, lo que cuenta en una frase y los datos con su fuente (lo escribes tú)
  guion.json          las frases (las escribes tú; mira METODO.md, paso 2)
  plan.md             frase a frase, lo que se ve (lo escribes tú; paso 4)
  video/mundo.js      lo que comparten los planos (el mismo objeto, el mismo cielo, la misma cámara)
  video/planos/       un archivo por plano; empieza por 01-hook.js
  video/escena/       (los estilos de escena, en lugar de mundo.js y planos/) la copia del motor del estilo
  sonidos.js          los efectos (si el vídeo los lleva)
  notas.md            lo que se hizo y por qué
`);

const cli=process.argv.slice(2);
for (const k of ['--estilo','--variante','--guion','--slug','--listar-variantes']) {
  if (cli.filter(x=>x===k).length>1) fallo('Opción repetida: '+k);
}
for (const arg of cli) if (arg.startsWith('--') && !['--estilo','--variante','--guion','--slug','--listar-variantes'].includes(arg)) fallo('Opción desconocida: '+arg);
const consulta=cli.includes('--listar-variantes');
if (consulta) process.argv.splice(process.argv.indexOf('--listar-variantes'),1);
const { sueltos, op } = argumentos();
for(const [k,v] of Object.entries(op)) if (typeof v!=='string' || !v.trim()) fallo('Falta el valor de --'+k);
const laboratorio=process.env.REELS_LAB==='1';
// los estilos: el explicativo y cada carpeta de estilos/ con su estilo.json
//   { "tipo": "lienzo" | "escena", "plantilla": "carpeta del estilo que se copia a video/ (lienzo) o a video/escena/ (escena)",
//     "quitar": ["archivos de la copia que no van"] }
const ESTILOS = { explicativo: existsSync(join(RAIZ, "estilos", "explicativo", "plantilla")) ? { tipo: "lienzo", plantilla: "plantilla" } : { tipo: "lienzo" } };
for (const d of readdirSync(join(RAIZ, "estilos")).sort()) {
  const f = join(RAIZ, "estilos", d, "estilo.json");
  if (existsSync(f)) ESTILOS[d] = leerJson(f);
}
const estilo = String(op.estilo || "explicativo"), def = ESTILOS[estilo];
if (!Object.hasOwn(ESTILOS,estilo)) fallo(`No hay ningún estilo «${estilo}». Hay: ${Object.keys(ESTILOS).join(", ")}.`);
const escena = def.tipo === "escena";
// el tipo de guion: un archivo de guiones/ que el look admita (look.json "guiones"; si el look no dice nada, cualquiera)
const tipoGuion = String(op.guion || "explicativo");
if (!['explicativo','historia','momento'].includes(tipoGuion)) fallo("Guion no admitido.");
if (!existsSync(join(RAIZ, "guiones", `${tipoGuion}.md`)) && (op.guion || existsSync(join(RAIZ, "guiones")))) fallo(`No hay ningún tipo de guion «${tipoGuion}». Mira guiones/LEEME.md.`);
const fichaLook = existsSync(join(RAIZ, "estilos", estilo, "look.json")) ? leerJson(join(RAIZ, "estilos", estilo, "look.json")) : null;
if (fichaLook && Array.isArray(fichaLook.guiones) && !fichaLook.guiones.includes(tipoGuion)) fallo(`El look «${estilo}» no admite el guion «${tipoGuion}». Admite: ${fichaLook.guiones.join(", ")}.`);
if (fichaLook && fichaLook.estado!=='aprobado' && !laboratorio) fallo('Estilo no disponible.');
let variante;
try {
  identificador(estilo);
  if (consulta || op.variante) {
    const lista=disponibles(estilo,laboratorio);
    if(consulta) {
      if(op.variante || sueltos.length) fallo('Para consultar indica solo el estilo.');
      console.log(JSON.stringify(lista,null,2));
      process.exit(0);
    }
    variante=lista.find(v=>v.id===identificador(op.variante));
    if(!variante) fallo('Variante desconocida. Opciones: '+(lista.map(v=>v.id).join(', ')||'solo original'));
    if(!variante.guiones.includes(tipoGuion)) fallo('La variante no admite este guion.');
  }
} catch(e) { fallo(e.message); }
const idea = sueltos.join(" ").trim();
if (!idea) fallo('Falta la idea: node motor/nuevo.mjs "por qué el cielo es azul"');
const slug = String(op.slug || idea).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "video";
const hoy = new Date().toISOString().slice(0, 10), destino = join(RAIZ, "proyectos", `${hoy}-${slug}`);
if (existsSync(destino)) fallo(`Ya existe ${destino}. Si es otro vídeo, dale otro --slug.`);
mkdirSync(join(RAIZ,'proyectos'),{recursive:true});
const dir=mkdtempSync(join(RAIZ,'proyectos','.preparando-'));
try {
mkdirSync(join(dir, "video", escena ? "aperturas" : "planos"), { recursive: true });

writeFileSync(join(dir, "idea.md"), `# ${idea}

Pedido el ${hoy}.

## Lo que cuenta, en una frase

## Los datos, cada uno con su fuente

`);
escribirJson(join(dir, "guion.json"), {
  titulo: idea, idioma: "es", estilo, guion: tipoGuion,
  ...(variante ? {variante:variante.id,versionVariante:variante.version} : {}),
  frases: [
    { texto: "", clave: "", hook: true },
    { texto: "", clave: "" },
  ],
});
writeFileSync(join(dir, "plan.md"), `# Plan: ${idea}

## Los sitios

## Frase a frase

| # | Frase (y su palabra clave) | Lo que se ve, de su primera palabra a la última | En qué palabra pasa lo fuerte | Cámara | Cómo se pasa a la siguiente |
|---|---|---|---|---|---|
`);
const plantilla = def.plantilla && join(RAIZ, "estilos", estilo, def.plantilla);
if (escena) {
  // la copia del motor del estilo; sus planos de ejemplo son de su tema: se reescriben (mira la GUIA.md del estilo)
  const E = join(dir, "video", "escena");
  cpSync(plantilla, E, { recursive: true });
  for (const f of def.quitar || []) rmSync(join(E, f), { recursive: true, force: true });
} else if (plantilla) {
  // el mundo y el primer plano de la plantilla del estilo (con sus piezas)
  cpSync(plantilla, join(dir, "video"), { recursive: true });
  for (const f of def.quitar || []) rmSync(join(dir, "video", f), { recursive: true, force: true });
} else {
  writeFileSync(join(dir, "video", "mundo.js"), `// Lo que comparten los planos de este vídeo: el mismo objeto, el mismo cielo, la misma cámara. Si algo sale en más
// de un plano, se hace aquí una vez, para que sea siempre la misma cosa, del mismo tamaño.
import * as k from "#kit";
import { v } from "#voz";
`);
  writeFileSync(join(dir, "video", "planos", "01-hook.js"), `// «(la primera frase)»
// Lo que se ve, frase a frase, de la primera palabra a la última (lo mismo que dice plan.md).
import * as k from "#kit";
import { v } from "#voz";

export const desde = 0; // el primer plano empieza en 0; los demás, en la palabra que trae lo nuevo ("palabra" o "palabra#2")

export function dibuja(g, t) {
  // t: el segundo del vídeo. Todo se calcula desde t (nada se guarda de un fotograma al siguiente).
  // v.t("palabra"): cuándo se dice esa palabra.
  g.fillStyle = "#03050a"; g.fillRect(0, 0, 1080, 1920);
}
`);
}
writeFileSync(join(dir, "sonidos.js"), `// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
import { v } from "#voz";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });

export default e;

// La música de fondo, si la lleva (mira motor/lib/musica.mjs):
// export const musica = [{ tipo: "jugueton", desde: 0, hasta: v.duracion, tono: "menor" }];
`);
writeFileSync(join(dir, "notas.md"), `# ${idea}\n\nPedido el ${hoy}.\n`);
if (variante) materializar(dir,variante,fichaLook,escena);
renameSync(dir,destino);
} catch(e) {
  rmSync(dir,{recursive:true,force:true});
  fallo(e.message);
}
console.log(destino);
