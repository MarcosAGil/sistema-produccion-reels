// ailab-ruta.mjs: dónde está el script de AILAB (la skill ailab de Ailendra Labs) en esta máquina, o null si no está.
// Lo usan kit/voz-ailab.mjs (para pedir la voz) y motor/doctor.mjs (para decir si hay voz).
// Orden: AILAB_MJS si está puesta, el plugin instalado (la versión más nueva de la caché), la copia del marketplace y
// la skill suelta.
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const version = (v) => v.split(".").map((n) => Number.parseInt(n, 10) || 0);
const masNueva = (a, b) => { const x = version(a), y = version(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; };

export function rutaAilab() {
  if (process.env.AILAB_MJS && existsSync(process.env.AILAB_MJS)) return process.env.AILAB_MJS;
  const plugins = process.env.CLAUDE_CODE_PLUGIN_CACHE_DIR || join(homedir(), ".claude", "plugins", "cache");
  const cache = join(plugins, "ailendra-labs", "ailab");
  const versiones = existsSync(cache) ? readdirSync(cache).sort(masNueva) : [];
  const candidatas = [
    ...versiones.map((v) => join(cache, v, "skills", "ailab", "scripts", "ailab.mjs")),
    join(homedir(), ".claude", "plugins", "marketplaces", "ailendra-labs", "plugins", "ailab", "skills", "ailab", "scripts", "ailab.mjs"),
    join(homedir(), ".claude", "plugins", "marketplaces", "ailendra-labs", "skills", "ailab", "scripts", "ailab.mjs"),
    join(homedir(), ".claude", "skills", "ailab", "scripts", "ailab.mjs"),
  ];
  return candidatas.find(existsSync) || null;
}
