# Desarrollo

Esta carpeta no viaja a quien instala el plugin: es lo que hace falta para seguir desarrollando el sistema.

**El producto se desarrolla en su sitio:** `plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto/`.
No hay otra carpeta de la que copiar. Para trabajar en él en una máquina nueva: `npm install` y
`bash estilos/kit/preparar.sh` dentro de `producto/`, y `node motor/doctor.mjs`.

## Qué hay aquí

| Qué | Para qué |
|---|---|
| `inventario-fuentes.json` | Las nueve fuentes externas que se estudiaron para hacer los looks, estilo por estilo, con su descripción visual y su licencia. Las rutas `fuentes/...` son de los repositorios clonados, que no se conservan: se vuelven a clonar si hacen falta. |
| `fabrica-looks.workflow.js` | El guion con el que se construyeron los looks (construir, clips de prueba, revisión visual y corrección, un agente distinto en cada paso). Hay que poner la ruta de `producto/` en su primera constante. |
| `estilos-de-origen/` | Los cinco estilos de una sola animación de Formato Reels 1.2.0 (gráfica, ruta, despiece, jugada, construir), sin su vídeo de ejemplo. De ellos salieron los looks `papel`, `maqueta`, `estudio`, `comic` y `diorama`, que llevan ese ejemplo. No se usan: se guardan como referencia. |
| `hojas-reducidas/` | La hoja de contacto de cada look a tamaño pequeño, todas en una carpeta, para verlas de un vistazo. |

## Las fuentes

- https://github.com/patch-gg/pixelfx (MIT; su letra Patch Pixel es propietaria y no se usa)
- https://github.com/artemnovitckii/claude-animation-skills (MIT)
- https://github.com/cth9191/animate (MIT)
- https://github.com/Vincentwei1021/mg-styles-15 (MIT)
- https://github.com/lemomo-ai/lemo-opuscar (licencia mixta: solo inspiración visual)
- https://github.com/feitangyuan/onetake (no comercial: solo inspiración visual)
- https://visualizemy.com/guides/animation-styles (solo inspiración visual)
- https://github.com/HiAPIAI/awesome-opus-5-5-video-styles (solo inspiración visual)
- https://github.com/HeyChengC/vibe-knowledge-film (solo inspiración visual)

## Lo que solo está en esta máquina (git lo ignora)

- `producto/proyectos/prueba-<look>-<tema>/`: los 136 proyectos de los clips de prueba. Con ellos trabaja la puerta
  (`node _lab/herramientas/puerta.mjs <look>`).
- `producto/estilos/<look>/pruebas/*.mp4` e `informe.json`: los clips ya renderizados y el informe de la puerta.
- `node_modules/`.

## Cómo se añade o se cambia un look

`producto/estilos/CONTRATO-LOOK.md` (lo que tiene que cumplir), `producto/estilos/NUEVO-LOOK.md` (sacarlo de una
referencia) y `producto/_lab/INSTRUCCIONES-AGENTES.md` (reglas para los agentes que lo construyen). Antes de subir:
`bash herramientas/comprobar.sh`.
