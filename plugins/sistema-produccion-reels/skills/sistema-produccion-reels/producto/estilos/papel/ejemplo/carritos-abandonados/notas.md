# Los carritos abandonados: cómo se hizo

El ejemplo del estilo gráfica: 41 s, 8 frases, una sola hoja de papel milimetrado por la que viaja la cámara. Datos
de Baymard Institute (`idea.md`). Tema y guion aprobados por Marcos; de las dos aperturas del hook eligió la A (la
cámara rasante entre los diez carritos).

## Lo que se arregló al revisar

| Lo que se vio | Por qué pasaba | Cómo quedó |
|---|---|---|
| El «%» de «35 %» no salía en el subtítulo. | Con espacio, «%» es una palabra sin letras y se pierde. | «35%» junto en `guion.json` (la voz se reaprovechó: la firma va por `dicho`). |
| El hook y los estudios, pequeños. | Diez carritos en fila, la cifra a 220, la cámara lejos. | Carritos en 4-3-3 a 236, la cifra a 320, la cámara más cerca y rasante en el fotograma 0. |
| Frase 3: todo pequeño y el hilo cruzando en diagonal por medio. | Zoom 0,95 para que cupiera todo; el hilo iba recto del sitio B al C. | Zoom 1,1-1,3 y la cámara bajando con lo que pasa; el hilo cruza por arriba y baja por el borde izquierdo. |
| El ticket de los gastos se veía 0,6 s. | La cámara se iba al ranking en «extra». | Se queda quieta hasta 0,3 s después de «extra». |
| El ticket asomaba bajo el subtítulo en el ranking; el botón verde, encima de las barras. | Los sitios, demasiado juntos en la hoja. | Más aire entre sitios (D a 4.650, F a 7.650, G a 8.800). |
| El número de casillas se salía por la derecha con la cámara tumbada, y luego al acercarse al botón. | La perspectiva agranda lo que está cerca. | Más a la izquierda mientras va tumbada, y se apaga antes de acercarse al botón. |
| El final, una tira estrecha y una trama oscura. | Vista de frente a zoom 0,18 con la rejilla entera. | Tumbada (inclina 1,05, zoom 0,3): el informe se aleja hacia arriba, y la rejilla se aclara de lejos. |
| El render avisó de un salto en 37,40 s: la rejilla se apagaba un fotograma. | Tumbada y lejos, la cámara veía más de 400 líneas y `hoja()` no dibujaba ninguna. | Dibuja como mucho 400 alrededor del foco (la niebla borra las de más allá). |
| La gráfica final de la plantilla, torcida. | `mezclaVista` hacia una vista que no decía `inclina: 0, gira: 0`. | La vista final lo dice todo. |

## Los avisos de `revisar.mjs` que quedan

- **Corte 1 (hook → estudios, 5,17 s): «se parecen».** Es buscado: del 70 % de los diez carritos al carrito rojo que
  cae en el 70 % del eje. Son sitios distintos de la hoja y se ve distinto desde el primer fotograma.
- **Cortes 2 a 5 («sigue»): «la imagen salta».** No hay salto: todos los planos desde el 02 dibujan la misma hoja con
  la misma cámara, y en esos cambios de plano la cámara va deprisa de un sitio al siguiente (en el 4, volando del
  ranking al formulario). `cortes.jpg` lo enseña continuo, fotograma a fotograma.

## Lo que lo hace funcionar

- Un solo sitio (la hoja) que se recorre, en vez de láminas: el hilo une los datos y al final se ve el informe entero
  y la cámara vuelve a los carritos del principio (el vídeo enlaza al repetirse).
- Cada frase tiene algo que se mueve con su palabra: las cajas que caen, los rojos, los estudios que llueven, la
  barra que crece, las casillas que salen y se pliegan, el botón que se aprieta.
- El segundo «¡hala!» a mitad: la cámara tumbada sobre el formulario mientras salen las 23 casillas.
