# Dependencias de Sistema de Producción Reels

Todo lo que hace falta para que funcione igual que en el ordenador donde se hizo. Lo marcado «lo instala
`instalar.mjs`» se instala solo la primera vez; lo del sistema lo instala la IA si falta (`instalar.mjs` sale con
código 2 y dice qué).

Probado en macOS con Apple Silicon, con Node 26.11.1 y ffmpeg 9.0.2. En Linux y Windows no está probado.

## Dentro del plugin (no se instala nada)

| Qué | Dónde |
|---|---|
| El método, las guías (guion, research, dibujo, sonido) y las reglas | `skills/sistema-produccion-reels/producto/` (`AGENTS.md`, `METODO.md`, `guia/`) |
| Los 34 looks, cada uno con su ficha, su guía, su motor, sus subtítulos, su hoja de muestras y su hoja de clips de prueba; los tipos de guion en `producto/guiones/` | `producto/estilos/` |
| Los vídeos de ejemplo enteros (research con fuentes, guion, voz, plan, planos, sonido, notas y el vídeo) | `producto/ejemplo/` y `producto/estilos/<estilo>/ejemplo/` |
| El motor (nuevo, voz, ver, revisar, sonido, render, doctor) | `producto/motor/` |
| Los efectos de sonido aprobados | `producto/sonidos/` |
| Las letras (Figtree, Poppins, Montserrat, Inter, Inter Tight, JetBrains Mono, Anton, Instrument Sans y Serif, Lora, Nunito, Open Sans), con su licencia OFL | `producto/letra/`, `producto/estilos/kit/fonts/` y las carpetas `fonts/` de cada estilo |
| Las licencias MIT de los kits de los que salen los estilos | `producto/estilos/LICENCIA-*.txt` y `producto/estilos/<estilo>/LICENCIA-*.txt` |

## Otros plugins

| Plugin | Para qué | Cómo |
|---|---|---|
| `ailab@ailendra-labs` | La voz con los créditos de AILAB (ElevenLabs v4), sin clave de ElevenLabs | Declarado en `plugin.json`: se instala con Sistema de Producción Reels si antes se añadió el marketplace `MarcosAGil/ailab-skills`. Hace falta una cuenta de AILAB con sesión y créditos |

Sin AILAB, la voz va con una clave propia de ElevenLabs: `node motor/clave.mjs` abre una página para pegarla y se guarda
en `.env.local` de la carpeta de trabajo.

## En el sistema (si falta, lo instala la IA)

| Qué | Versión | Para qué | En Mac |
|---|---|---|---|
| Node.js con npm | 20 o más | Todo el motor | `brew install node` |
| ffmpeg y ffprobe | cualquiera reciente | Voz, sonido, render | `brew install ffmpeg` |
| Python 3 | 3.9 o más | `estilos/kit/preparar.sh` | `brew install python` |
| bash | | `estilos/kit/preparar.sh` | viene con el sistema |
| Claude Code con búsqueda web | | El research del paso 1 | |
| Conexión a internet | | Research, voz y las descargas de la primera vez | |

## Lo instala `instalar.mjs`

| Qué | Versión | Para qué | Dónde queda | Tamaño |
|---|---|---|---|---|
| `@napi-rs/canvas` | 0.1.97 (exacta) | Dibujar los fotogramas | `node_modules/` de la carpeta de trabajo | unos 25 MB |
| `three` | 0.169.0 | Los estilos 3D | `estilos/kit/node_modules/` | unos 42 MB con lo de abajo |
| `playwright` | 1.49.1 | El Chrome sin ventana que dibuja los estilos de escena | `estilos/kit/node_modules/` | |
| `@fontsource/montserrat` | 5.1.0 | Letra de los estilos de escena | `estilos/kit/node_modules/` | |
| Chromium de Playwright | el de Playwright 1.49.1 | Dibujar los estilos de escena (todos menos líneas, papel y el explicativo) | caché de Playwright (en Mac, `~/Library/Caches/ms-playwright`) | unos 450 MB |
| HyperFrames | 0.9.13 (por `npx`) | Transcribir la voz de AILAB palabra a palabra | caché de npm | |
| whisper.cpp y el modelo Whisper large-v3 | `ggml-large-v3.bin` | Saber en qué segundo suena cada palabra (con `--engine whisper`, siempre el mismo) | `~/.cache/hyperframes/whisper/` | 3,1 GB |

## Espacio en disco

Unos 5 GB la primera vez: la carpeta de trabajo con los ejemplos (unos 500 MB), lo instalado (unos 520 MB más) y Whisper
(3,1 GB). Además, `doctor` pide 2 GB libres para hacer vídeos.

## Comprobar

`node motor/doctor.mjs` en la carpeta de trabajo dice una línea por cosa: ok, aviso o falta.
