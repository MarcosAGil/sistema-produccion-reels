---
name: sistema-produccion-reels
description: Sistema de producción de reels de Ailendra Labs. Hace reels verticales dibujados en el ordenador del creador, de la idea al vídeo terminado (research con fuentes, guion escrito para el ojo, voz, dos hooks para elegir, dibujo, revisión, sonido y render). El creador elige un tipo de guion (explicativo, historia o momento) y un look entre 36 looks generales (vectorial, hecho a mano, imprenta, línea y técnico, luz sobre oscuro y 3D); también saca un look nuevo de un vídeo, unas imágenes o una web de referencia. Úsala cuando pidan un reel, un vídeo explicativo vertical, un guion o ideas para un reel, ver o elegir looks, crear un look nuevo, configurar o actualizar Sistema de Producción Reels, o pasar el doctor de Sistema de Producción Reels.
---

# Sistema de Producción Reels

Producto de Ailendra Labs (© 2026, creado por Marcos Gil; `producto/LICENCIA.md`).

Todo el producto viaja dentro de esta skill, en `${CLAUDE_SKILL_DIR}/producto/`: el método, las guías del guion y del
research, los tipos de guion, los 36 looks con su guía, sus piezas y su hoja de clips de prueba, el motor, las letras y
los sonidos. No se trabaja
ahí (esa carpeta se cambia en cada actualización): se trabaja en una copia en la carpeta del creador, que es igual que
la original y donde quedan sus vídeos, sus preferencias y su clave.

## 1. Antes de nada: la carpeta de trabajo

```bash
node "${CLAUDE_SKILL_DIR}/instalar.mjs" --estado --datos "${CLAUDE_PLUGIN_DATA}"
```

Dice en JSON `carpeta`, `instalada`, `version`, `versionPlugin`, `actualizar` y `ocupadaSinInstalar`.

- **`instalada: false`:** instala. La carpeta es `~/Documents/Sistema-Produccion-Reels` salvo que el creador haya dicho otra; si
  `ocupadaSinInstalar` es `true`, pregúntale una sola vez dónde la quiere. Lánzalo en segundo plano (baja Chromium y
  Whisper large-v3, unos 3,5 GB la primera vez):
  ```bash
  node "${CLAUDE_SKILL_DIR}/instalar.mjs" --instalar --datos "${CLAUDE_PLUGIN_DATA}" [--carpeta "<ruta>"]
  ```
  Si sale con código 2, falta algo del sistema (Node 20+, ffmpeg, Python 3.9+): instálalo tú (en Mac, `brew install`)
  y vuelve a lanzarlo. Lo único del creador es una contraseña o un permiso que el sistema no deja dar a nadie más.
- **`actualizar: true`:** pon al día la carpeta. No toca `proyectos/`, `salida/`, `preferencias.md` ni la clave:
  ```bash
  node "${CLAUDE_SKILL_DIR}/instalar.mjs" --actualizar --datos "${CLAUDE_PLUGIN_DATA}"
  ```
- **Si algo de la máquina falla después** (otro Node, se borró la caché):
  `node "${CLAUDE_SKILL_DIR}/instalar.mjs" --preparar --datos "${CLAUDE_PLUGIN_DATA}"`.

## 2. Después: trabaja dentro de esa carpeta

Entra en ella (`cd "<carpeta>"`) y lee **`<carpeta>/AGENTS.md` entero**: a partir de ahí todo es como si el creador
hubiera abierto esa carpeta (su `CLAUDE.md` carga el mismo `AGENTS.md`). Todos los comandos (`node motor/...`,
`node estilos/kit/...`) se lanzan desde ella. Para un vídeo, `AGENTS.md` te manda a `METODO.md`, que se lee entero y se
sigue paso a paso.

## Qué hay dentro (mismas rutas en la skill y en la carpeta)

| Qué | Dónde |
|---|---|
| Qué hacer al abrir, reglas con el creador | `AGENTS.md` |
| El método de nueve pasos (idea y datos, guion, voz, plan, dos hooks, dibujar, revisar, sonido, render) | `METODO.md` |
| Cómo se hace el research | `METODO.md`, paso 1: la fuente original, cada dato con su fuente en `idea.md`, las cinco cosas que se buscan y lo que cuenta el vídeo en una frase |
| Cómo se escribe el guion y el hook | `guia/guion.md` (la estructura, las pruebas del hook, el cuerpo, el remate, el cierre, `guion.json`) |
| Cómo se dibuja y cómo suena | `guia/dibujar.md`, `guia/sonido.md`, `sonidos/LEEME.md` |
| Los tipos de guion (explicativo, historia, momento) | `guiones/LEEME.md` y `guiones/<tipo>.md` |
| Los looks, por familias, y para qué va bien cada uno | `estilos/LEEME.md`, `estilos/CATALOGO.md` y `estilos/<look>/GUIA.md` |
| Cómo se ve cada look en cuatro temas distintos | `estilos/<look>/pruebas/hoja.jpg` y `estilos/<look>/muestras.jpg` |
| Sacar un look nuevo de una referencia | `estilos/NUEVO-LOOK.md`, `estilos/CONTRATO-LOOK.md` |
| Ejemplos enteros: research con fuentes (`idea.md`), `guion.json`, `plan.md`, planos, `sonidos.js`, `notas.md` y el vídeo | `ejemplo/estrella-verde/`, `ejemplo/alcohol/` y `estilos/<estilo>/ejemplo/<tema>/` |
| Las herramientas (cada una dice cómo se usa con `--ayuda`) | `motor/` y `estilos/kit/` |

Los looks, por familias:
- **Dibujo plano y vectorial:** `ciencia`, `cosmos`, `comic`, `monigotes`, `profesor`, `bauhaus`, `tipografia`.
- **Hecho a mano:** `cuaderno`, `plumilla`, `cel`, `oscuro`, `acuarela`, `pizarra`, `goma`, `recortable`, `papel`.
- **Imprenta y cartel:** `riso`, `serigrafia`.
- **Línea y técnico:** `lineas`, `isometrico`, `plano`.
- **Luz sobre oscuro:** `explicativo` (el de siempre, si no se dice otro), `neon`, `synthwave`, `aurora`, `sombras`, `pixel`.
- **3D:** `explicativo-3d`, `maqueta`, `estudio`, `diorama`, `caramelo`, `lowpoly`, `voxel`.

Se crea el vídeo con `node motor/nuevo.mjs "<la idea>" --estilo <look> --guion <tipo>`. Si el creador no sabe qué look
quiere, enséñale dos o tres hojas (`estilos/<look>/pruebas/hoja.jpg`) de looks que encajen con su tema y que elija.

**Hasta dónde están probados los looks:** cada uno ha hecho cuatro clips de unos 5 segundos de temas distintos, sin
voz. Ninguno de los looks nuevos se ha usado todavía en un vídeo entero: en el primero de cada look, revisa en
movimiento con más cuidado (paso 7) y apunta en `notas.md` lo que falle.

Vídeos de ejemplo enteros (con voz), en `estilos/<look>/ejemplo/`: `ejemplo/` (explicativo), `lineas`, `monigotes`,
`explicativo-3d`, `profesor`, `ciencia`, `oscuro`, `papel`, `maqueta`, `estudio`, `comic` y `diorama`. Los demás looks
todavía no tienen vídeo entero: su nivel se ve en su hoja de clips.

Las dependencias, con versiones y tamaños: `${CLAUDE_PLUGIN_ROOT}/DEPENDENCIAS.md`.

## Lo que no cambia nunca

- Nunca pidas una clave en el chat: `node motor/clave.mjs` abre una página para pegarla. Nunca leas ni copies la
  configuración de AILAB.
- La voz cuesta créditos: una sola toma por guion. Si algo falla, se recupera la tarea con el `status` que imprime el
  script; nunca se pide otra sin que el creador lo diga.
- En lo que dice la voz, «IA» se escribe «ía» (campo `dicho` de `guion.json`).
- Nunca publiques ni envíes nada en nombre del creador.
- No cambies nada dentro de `${CLAUDE_SKILL_DIR}/producto/`: se pierde en la siguiente actualización.

## Elegir una variante

Conserva la selección sin variante como opción predeterminada. Consulta las opciones con `node motor/nuevo.mjs --estilo pixel --listar-variantes`. Para crear una usa `node motor/nuevo.mjs "Un euro al día" --estilo pixel --variante consola-monocroma`. La consola modifica toda la imagen. Arcade, Aventura RPG y Ciudad nocturna aportan plantillas iniciales para adaptar al guion. No convierten automáticamente todos los planos. Los proyectos guardan su selección en la copia de la escena.

Documental gráfico (`documental`) vincula recorridos, fechas y fichas. Paisaje cinematográfico (`cinematico`) compone siluetas y luz a varias distancias. Ambos usan lienzo y conservan el reloj de la voz. Antes de dibujar lee la guía del estilo y, si procede, la de la variante en `estilos/<estilo>/variantes/<id>/GUIA.md`.
