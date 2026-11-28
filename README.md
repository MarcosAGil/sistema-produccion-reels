# Sistema de Producción Reels

Reels verticales dibujados, hechos en tu ordenador con Claude Code. Eliges un **tipo de guion** y un **look**, le das
una idea y sale el vídeo terminado: research con fuentes, guion, voz, subtítulos, dibujo, sonido y portada.

- **34 looks generales** en seis familias (vectorial, hecho a mano, imprenta, línea y técnico, luz sobre oscuro y 3D).
- **Tres tipos de guion:** explicativo, historia y momento.
- **Look desde una referencia:** un vídeo, unas imágenes o una web.
- El mismo método de nueve pasos para todo.

Qué es y cómo se usa, para quien lo instala: [plugins/sistema-produccion-reels/README.md](plugins/sistema-produccion-reels/README.md).
Lo que necesita, con versiones y tamaños: [DEPENDENCIAS.md](plugins/sistema-produccion-reels/DEPENDENCIAS.md).

## Estado de esta versión

Versión 2.0.0, candidata. Los 34 looks han pasado sus pruebas (cuatro clips de 5 segundos de temas distintos, sin voz,
revisados por un revisor independiente), pero **ningún look nuevo se ha usado todavía en un vídeo entero con voz**.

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
    producto/                              la carpeta de Sistema de Producción Reels entera (sin node_modules, proyectos ni salida)
herramientas/empaquetar.sh                 vuelve a copiar la carpeta original dentro de producto/
```

## Mantenimiento

- **Comprobar el marketplace:** `claude plugin validate .`
- **Lista de looks:** `estilos/LEEME.md` y `estilos/CATALOGO.md` se generan desde las fichas con
  `node _lab/herramientas/leeme.mjs` y `node _lab/herramientas/catalogo.mjs`, dentro del producto.
- **Cuando cambie la carpeta original:** `bash herramientas/empaquetar.sh "/ruta/a/Sistema-Produccion-Reels"` y sube `version` en
  `plugins/sistema-produccion-reels/.claude-plugin/plugin.json`. Las carpetas de los creadores se ponen al día solas la próxima vez
  que usen la skill (`instalar.mjs --actualizar`).

## Qué no va dentro

- `node_modules/`, el Chromium de Playwright y Whisper: los instala `instalar.mjs` en cada máquina (son binarios de cada
  sistema y pesan unos 3,5 GB).
- `proyectos/`, `salida/`, `preferencias.md`, `.env.local` y `maquina.md`: son de cada creador (`.gitignore`).
- Los borradores `revisar/` de los ejemplos: se rehacen con `render.mjs --borrador`.
- Los clips de prueba de cada look (queda su hoja de contacto, `pruebas/hoja.jpg`) y las fuentes externas que se
  estudiaron para hacer los looks.
- Los vídeos de los ejemplos van recomprimidos (crf 24, mismo tamaño, mismos fotogramas y mismo audio): pesan menos de
  la mitad y se ven igual.

---

© 2026 Ailendra Labs (Marcos Gil). Todos los derechos reservados (`LICENSE`).
