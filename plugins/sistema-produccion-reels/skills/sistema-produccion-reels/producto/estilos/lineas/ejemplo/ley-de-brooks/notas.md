# por qué meter más gente en un proyecto que va tarde lo retrasa más

Pedido el 2026-11-06. Es el ejemplo del estilo `lineas` (estilos/lineas/GUIA.md). Voz de 44,7 s, siete planos y cinco
sitios: la carretera del proyecto (3D), la cuenta que se vuelve gráfica, la marcha, el libro y la mesa con las pizzas.
Hook A (el camino); la otra apertura, el ovillo, está en `revisar/apertura-B-ovillo.js.txt`.

## Lo que se arregló

- Puntos y halos tan grandes que tapaban las líneas, y la carretera y la bandera que no se veían: puntos de radio
  0,26, halo 0,55, bordes a `al: 1`, la meta más cerca y el mástil a la izquierda con la tela hacia dentro.
- El corte «sigue» del 01 al 02 saltaba: las dos mitades no dibujaban igual el lío, el color de las tres primeras
  líneas ni la luz de fondo. Ahora coinciden.
- 03 y 04: todo pequeño en medio del negro. Personas más grandes, la cámara pegada a la fila de la gráfica y, en la
  marcha, una cámara casi quieta con el nuevo siempre dentro.
- El libro parecía una almohada: rehecho con hojas curvas, lomo y líneas de texto.
- `desde = "por"` y `"más"` cogían la palabra del hook: ahora con `v.frase(n).inicio`.
- 1975 salía «1.975»: `cifra` escribe tal cual los textos.
- Al cortar del 02 y del 05 aún se movía la bola (el temblor) y el ovillo (el giro): `l.frena` los para antes del
  corte.
- Hueco sin sonido de 7,7 a 10,3 s: las dos primeras personas se terminan de dibujar en «dos», con su clic.

## Lo que aún dice revisar.mjs, y por qué se queda

- **Cortes 3, 4, 5 y 6 «se parecen» (9,2 / 6,1 / 10,1 / 16,7).** Son falsas alarmas: cada uno va a otro sitio
  (gráfica → dos puntos de lado, dos puntos → libro, libro → mesa desde arriba, mesa → carretera en 3D), como se ve en
  `revisar/cortes.jpg`. Con líneas finas sobre negro, dos fotogramas muy distintos se diferencian poco en la media.

Render: `salida/2026-11-06-ley-de-brooks/`, sin saltos.
