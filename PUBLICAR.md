# Mantener y publicar

Repositorio: `MarcosAGil/sistema-produccion-reels` (privado mientras no haya un vídeo entero de prueba con un look
nuevo). Esta carpeta es el sistema completo y el único sitio donde se desarrolla: no depende de ninguna otra.

- **Dónde se trabaja:** en `plugins/sistema-produccion-reels/skills/sistema-produccion-reels/producto/`. Lo que hace
  falta para desarrollar está en `desarrollo/LEEME.md`.
- **Antes de subir un cambio:** `bash herramientas/comprobar.sh` (lista de looks al día, sin rayas largas ni rutas de
  la máquina, sin archivos enormes, marketplace válido) y subir `version` en
  `plugins/sistema-produccion-reels/.claude-plugin/plugin.json`. Quien lo tenga instalado se pone al día la próxima vez
  que use la skill.
- **Antes de hacerlo público:** un vídeo entero con voz de los looks que se vayan a enseñar, y revisar que la licencia
  (`LICENSE`, todos los derechos reservados) es la que se quiere.
- **Para que aparezca también en el marketplace de Ailendra Labs** (`ailab-skills`) sin engordarlo, se puede añadir allí
  una entrada que apunte a este repositorio. La forma exacta de esa entrada no está probada.
