# Dejó que una IA contestara sus correos: cómo se hizo

El ejemplo del estilo oscuro: 11,7 s, 3 frases, 10 planos (uno nuevo cada segundo, más o menos). Es una historia
inventada (`idea.md`): no dice ninguna cifra ni ningún hecho real. De las dos aperturas del hook Marcos eligió la A, el
teclado que escribe solo con sus manos levantadas por encima. La B (su cara enorme y las manos que suben de golpe) se
queda en `video/aperturas/01-manos.js` y en `revisar/hook-B-manos.mp4`, solo como registro.

## La voz: «IA» se dice «ía»

La primera toma decía «una II» en lugar de «una IA». Regla de Marcos desde entonces: siempre que el guion diga IA, en
lo que se dice se escribe «ía». En `guion.json` la frase 1 lleva «IA» en `texto` (lo que sale en el subtítulo) y
`"dicho": "Dejó que una ía contestara sus correos para ganar tiempo."` (lo que lee la voz). Se pidió una toma nueva
con `--rehacer` (una sola) y se escuchó antes de seguir: dice «ía» bien. Con ella cambiaron los tiempos (11,73 s) y
los planos se volvieron a cuadrar con sus palabras: todo sale de `v.t()` en `shots.js`, así que bastó con revisar.

Los borradores del hook (`revisar/hook-A-teclado.mp4` y `revisar/hook-B-manos.mp4`) son de la primera toma: se oye
«una II».

## Lo que se arregló al revisar

| Lo que se vio | Por qué pasaba | Cómo quedó |
|---|---|---|
| El subtítulo blanco se leía mal encima de caras y dientes blancos («tiempo.», «su jefe»). | Solo tenía sombra fina. | Contorno oscuro de 9, tres sombras y una franja oscura suave (desenfocada) detrás de las palabras que ya se ven, solo de esa línea. |
| La franja oscura tapaba palabras que aún no se oían. | Se dibujaba para el bloque entero. | Crece con las palabras que van saliendo. |
| «contestara sus correos» partía en dos líneas. | Bloques de 3 palabras largas. | Bloques más cortos cuando pasan de 18 letras. |
| «bien.» salía 0,17 s. | La frase siguiente empieza enseguida. | La última palabra de cada frase se queda al menos 0,36 s (empuja un poco el bloque siguiente). |
| Las manos del hook parecían mangas de papel. | La mano acababa en seco. | Puño blanco, manga que se ensancha y manos más abiertas; sin la barra espaciadora roja gigante. |
| En «relajado», los brazos detrás de la cabeza parecían tubos. | No se leían como brazos. | Sin brazos: echado hacia atrás, mirando al techo. |
| El pulgar arriba del jefe no se entendía. | Pequeño y raro. | Fuera: el jefe con una sonrisa enorme. |
| «Aún se mueve al cortar» en casi todos los cortes. | La curva de frenado acababa con velocidad. | `frena` en `camara.js` llega casi parada; sobres, lista, palmadas y gota acaban antes del corte; el paneo del hombro es más corto. |
| Un salto a 4,45 s (la hoja del calendario desaparecía de golpe). | La hoja se paraba a medio caer y al acabar se quitaba. | Cae acelerando hasta salir del cuadro (`calendario({ arranca })`). |
| Efectos de sonido justo en un corte. | Coincidían con el cambio de plano. | Movidos a 0,2 s después («para», «madrugada»). |

## Los avisos de `revisar.mjs` que quedan

Solo los de planos cortos («el plano nuevo dura 0,86 s; no da tiempo a verlo»): en este estilo es lo que se busca,
una imagen nueva cada segundo. Cada plano enseña una sola cosa grande y reconocible, así que se entiende en ese tiempo.

## Lo que lo hace funcionar

- El hook ya está pasando en el fotograma 0: las teclas se hunden solas, en rojo, y las manos no tocan nada.
- El rojo es solo la IA: las teclas, la fila del correo de las tres y su reflejo en los ojos del final.
- Va a peor sin enseñar nada fuerte: de la sonrisa demasiado grande a la oficina vacía a las tres y a su cara.
