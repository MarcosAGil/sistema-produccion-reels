# Cuatro recursos en evaluación

Cada archivo contiene un plano para un estilo ya disponible. Son bocetos del laboratorio, separados de la selección estable. Se ha ensayado el dibujo en cinco instantes con dos temas por recurso. Las narraciones simuladas se usaron como reloj. El contenido debe adaptarse al guion final.

| Archivo | Recurso | Temas | Decisión |
|---|---|---|---|
| caramelo.js | Plastilina | mueble, hielo | La esfera se comprime y termina como maza o bloque. Relieve en coordenadas de la esfera, apoyo en el vértice más bajo y poses a 12 Hz con cámara continua. El escenario, la iluminación y la cámara de Caramelo son suficientes. Falta afinar el contacto del mango. |
| cel.js | Ilustración editorial | mueble, movil | Giro de cabeza y señal frente al despiece del teléfono. Conserva el papel y la cadencia de Cel. El montaje de capas funciona con un objeto sin rostro. La actuación sigue siendo un boceto. |
| recortable.js | Collage editorial | ahorro, paquete | Una pareja de recortes se despliega para comparar dos magnitudes. El papel y la sombra vienen del kit actual. En texto largo hace falta ensanchar el retal. |
| lineas.js | Espacio y símbolo | ahorro, terminal | Los brazos de una balanza forman las agujas del reloj. Un indicador de terminal se convierte en confirmación. La función de curvas y el fondo de Líneas bastan. |

## Reproducción en una copia de pruebas

Desde la raíz del producto con las dependencias disponibles, crear una prueba en un nombre libre con `node _lab/herramientas/clip.mjs lineas ahorro`. En el proyecto recién creado adaptar el contenido de `lineas.js` a `video/planos/01-hook.js` reemplazando el literal TEMA por ahorro. Para los otros tres estilos usar `video/escena/src/shots.js`. Ejecutar `node motor/ver.mjs proyectos/prueba-lineas-ahorro 0.20-5.0 --fps 1`. Repetir con el segundo tema usando un proyecto aparte. Mantener el código en una copia de laboratorio hasta revisar el movimiento completo, los cuatro temas y los subtítulos a tamaño de móvil.
