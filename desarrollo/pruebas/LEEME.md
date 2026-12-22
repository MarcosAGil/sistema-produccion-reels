# Verificación local de la ampliación

Trabajar en una copia de ensayo desechable del repositorio con las dependencias de dibujo y de escenas preparadas. Las pruebas utilizan Node 26 y las dependencias locales del producto.

Desde la raíz, `node --test desarrollo/pruebas/*.test.mjs` comprueba la selección de guion y estilo, la integridad de las variantes, el muestreo de color, el tratamiento de imágenes, los movimientos y la validación del banco. `node desarrollo/pruebas/pixel/preparar.mjs` prepara los clips de las cuatro opciones en proyectos nuevos. No sobrescribe proyectos existentes.

Para los dos estilos de lienzo, desde producto ejecutar `node _lab/herramientas/clip.mjs documental ahorro`. En el nuevo proyecto de prueba poner el contenido de `desarrollo/pruebas/documental/01-hook.js` en `video/planos/01-hook.js` y sustituir TEMA por ahorro. Repetir con hielo, mueble y terminal en proyectos distintos, después con cinematico. La prueba adicional de documental usa paquete. El archivo luz.js sustituye el plano de mueble en una copia aparte para demostrar continuidad de la luz.

Validar cada estilo desde producto con `node _lab/herramientas/puerta.mjs documental` o `node _lab/herramientas/puerta.mjs pixel --variante consola-monocroma`, según corresponda. Cada entrada conserva sus propias hojas y revisiones. Las plantillas estrella.js requieren la locución y los tiempos del ejemplo local de la estrella verde. No contienen audio. El guion debe identificar el estilo de destino y los subtítulos superiores.

Las cuatro recetas son pruebas de concepto para dos temas. Ver las condiciones de uso en [recetas](recetas/LEEME.md).
