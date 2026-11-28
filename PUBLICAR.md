# Mantener y publicar

Repositorio: `MarcosAGil/sistema-produccion-reels` (privado mientras no haya un vídeo entero de prueba con un look
nuevo). Es un marketplace de Claude Code completo (`claude plugin validate .`).

- **Cuando cambie el producto:** `bash herramientas/empaquetar.sh "<carpeta del producto>"`, subir `version` en
  `plugins/sistema-produccion-reels/.claude-plugin/plugin.json` y hacer commit.
- **Antes de hacerlo público:** un vídeo entero con voz de los looks que se vayan a enseñar, y revisar que la licencia
  (`LICENSE`, todos los derechos reservados) es la que se quiere.
- **Para que aparezca también en el marketplace de Ailendra Labs** (`ailab-skills`) sin engordarlo, se puede añadir allí
  una entrada que apunte a este repositorio. La forma exacta de esa entrada no está probada.
