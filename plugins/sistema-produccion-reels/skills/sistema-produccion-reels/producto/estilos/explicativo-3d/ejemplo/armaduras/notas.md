# Armaduras (el corto antiguo de muestra)

Lo que era la plantilla del estilo antes de convertirlo en look general: un corto en inglés, sin voz, de 29,5 s, sobre
si una armadura antigua pararía una bala. Es de un tema (armaduras, armas), así que vive aquí y ya no en el kit.

- `video/escena/` es la copia congelada del motor de entonces (`src/shots.js` con sus 9 planos, `src/props.js` con
  pistola, bala, espada, escudo, maza, arco y flecha, y `src/human.js` con las ropas de armadura).
- No tiene `guion.json` ni voz: no es un proyecto de la carpeta. Se mira abriendo `video/escena/index.html?t=12` con un
  servidor que sirva `node_modules/` (como hace `muestras.mjs`).
- Lo que tenía de general ya está en el kit: `chispas`, `brillo`, `trazo` y `ondaImpacto` (en `efectos.js`).
