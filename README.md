# Sistema de Producción Reels

Reels verticales dibujados, hechos en tu ordenador con Claude Code. Eliges un **tipo de guion** y un **look**, le das
una idea y sale el vídeo terminado: research con fuentes, guion, voz, subtítulos, dibujo, sonido y portada.

- **36 looks generales** en seis familias (vectorial, hecho a mano, imprenta, línea y técnico, luz sobre oscuro y 3D).
- **Tres tipos de guion:** explicativo, historia y momento.
- **Look desde una referencia:** un vídeo, unas imágenes o una web.
- El mismo método de nueve pasos para todo.

Qué es y cómo se usa, para quien lo instala: [plugins/sistema-produccion-reels/README.md](plugins/sistema-produccion-reels/README.md).
Lo que necesita, con versiones y tamaños: [DEPENDENCIAS.md](plugins/sistema-produccion-reels/DEPENDENCIAS.md).

## Estado de esta versión

Versión 2.1.0, publicada el 22-12-2026. Se conservan las 34 identidades previas y se añaden Documental gráfico y Paisaje cinematográfico, en vista previa, más cuatro variantes de Pixel (Consola monocroma, Arcade, Aventura RPG y Ciudad nocturna). Se han probado cuatro temas por incorporación y dos narraciones de ejemplo en local. La revisión de los cambios es una autoevaluación.

Es la continuación de Formato Reels 1.2.0 con otro nombre. Sus doce estilos están dentro: siete como looks con su
mismo nombre y cinco convertidos en looks generales (gráfica en `papel`, ruta en `maqueta`, despiece en `estudio`,
jugada en `comic` y construir en `diorama`).

## Instalar

La voz la pone el plugin `ailab`, del marketplace de Ailendra Labs, que va primero:

```bash
claude plugin marketplace add MarcosAGil/ailab-skills
```
```bash
claude plugin marketplace add MarcosAGil/sistema-produccion-reels
```
```bash
claude plugin install sistema-produccion-reels@sistema-produccion-reels
```

Dentro de Claude Code es lo mismo con `/plugin marketplace add ...` y `/plugin install ...`. Después abre una sesión
nueva y pide «configúrame Sistema de Producción Reels».

Si tenías Formato Reels, puede seguir instalado: este plugin tiene otro nombre y trabaja en otra carpeta
(`~/Documents/Sistema-Produccion-Reels`). Tus proyectos de Formato Reels se quedan donde estaban.

El repositorio pesa unos 330 MB (lleva doce vídeos de ejemplo enteros), así que la primera descarga tarda un poco.

## Estructura

```
.claude-plugin/marketplace.json            el marketplace «sistema-produccion-reels» (permite la dependencia de ailendra-labs)
plugins/sistema-produccion-reels/
  .claude-plugin/plugin.json               nombre, versión y la dependencia ailab@ailendra-labs
  README.md                                para quien lo instala
  DEPENDENCIAS.md                          todo lo que hace falta, con versiones y tamaños
  skills/sistema-produccion-reels/
    SKILL.md                               cuándo se usa y cómo: instalar o actualizar la carpeta, y seguir su AGENTS.md
    instalar.mjs                           copia el producto a la carpeta del creador y prepara la máquina
    producto/                              el sistema entero; aquí se desarrolla
desarrollo/                                lo que hace falta para seguir desarrollándolo (no lo usa quien instala)
herramientas/comprobar.sh                  lo que se mira antes de subir un cambio
PUBLICAR.md                                cómo se mantiene y se publica
```

## Qué no va en el repositorio

- `node_modules/`, el Chromium de Playwright y Whisper: los instala `instalar.mjs` en cada máquina.
- `proyectos/`, `salida/`, `preferencias.md`, `.env.local` y `maquina.md`: son de cada creador.
- Los borradores `revisar/`, las cachés de escena y los clips de prueba renderizados de cada look (queda su hoja de
  contacto, `pruebas/hoja.jpg`).
