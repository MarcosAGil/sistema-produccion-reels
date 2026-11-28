# Las zapatillas prohibidas: cómo se hizo

El primer vídeo del estilo `despiece` en three.js. Una sola zapatilla hecha a mano (`video/escena/src/zapatilla.js`)
con sus seis capas, que se abre, se aplasta, se corta y crece; siete planos en cuatro sitios (estudio, banco de
pruebas, laboratorio, carretera) y vuelta al encuadre del principio.

## El hook

Se hicieron dos: A, la zapatilla que cae y pega contra el suelo; B, la cámara que pasa junto a una fila de zapatillas
normales en peanas y frena en la de color. Marcos eligió B («Zapatillas B»). La caída se quitó y el pasillo pasó a
ser el plano 1; el cierre acaba en el encuadre donde frena el pasillo (el bucle).

## La duración

La voz salió de 47,3 s, por encima de los 30-45 s pedidos. No se volvió a pedir: el guion ya estaba aprobado tal cual
y cambiarlo era gastar otra voz sin permiso. Si hay que bajar, lo que sobra es la frase 5 (la palanca, unos 4 s): el
vídeo se entiende sin ella.

## Lo que se arregló y por qué

| Lo que pasaba | Por qué | Lo que se hizo |
|---|---|---|
| Una mancha blanca detrás de la zapatilla con la cámara baja. | El barniz y el brillo del suelo reflejaban la luz principal. | El suelo, sin barniz ni brillo; las peanas, sin barniz. |
| Al cortar la zapatilla, la placa entre espumas salía blanca y con astillas. | Las tapas por cara de atrás fallan con capas apiladas: se ven las caras de dentro de las otras. | Tapas con stencil, como `webgl_clipping_stencil`; el desenfoque no las ve. |
| Etiquetas blancas sobre espuma blanca, ilegibles. | Sin fondo. | Una tarjeta oscura detrás del texto. |
| Lo que se enseña caía debajo de los subtítulos. | La cámara miraba al centro de la pantalla. | La cámara mira a la altura 800 (`setViewOffset`). |
| La comparación de dos zapatillas no cabía en 9:16. | Dos cosas a lo ancho en vertical salen pequeñas. | Una sola zapatilla con las dos barras encima. |
| En el pasillo, la zapatilla se salía por la derecha justo en «prohibidas». | La cámara venía de lejos y la curva se pasaba de largo; además, de lado no cabía a esa distancia. | Una clave antes para frenar y otra después para quedarse; más lejos. |
| La carretera seguía corriendo al cortar a la sección. | Un bucle no acaba solo. | En el último medio segundo el tiempo del bucle frena y la zapatilla se queda en el suelo. |
| Casi quieto de 13 a 16 s («de otras zapatillas de maratón»). | Tras «doble» solo se movía la cámara. | La zapatilla pisa dos veces más, cada una con su sonido. |
| El plano del laboratorio empezaba vacío. | Las zapatillas salían después del corte. | La primera ya está al cortar y las demás salen hasta «corredores». |
| Sonidos en los cortes y huecos de más de 2 s. | Los aires de cámara empezaban justo en el corte; la cámara del banco y la flecha del peso no sonaban. | Los aires van 0,3 s después del corte; la flecha, la barra y la cámara del banco suenan. |

## Lo que hace bueno este vídeo

- Cada frase demuestra lo que dice con la misma zapatilla: se abre, se aplasta, se corta, crece.
- Los datos son de verdad y se ven: −4% sale de dieciocho zapatillas, 40 mm es una cota en el talón.
- El final vuelve al encuadre donde frena el hook, con la zapatilla sola (bucle).

## Lo que `revisar.mjs` aún marca

- **Corte 1 (pasillo → capas), «se parecen»:** a propósito. Es el mismo sitio y la misma cámara a los dos lados
  (`CAM1_FIN`); el hook va en su propio plano para poder cambiarlo por otro, y el paso no se nota.
- **Casi quieto de 43 a 48 s:** el cierre. Es el respiro tras el PROHIBIDA final, con la zapatilla girando despacio
  hasta el encuadre del principio.

