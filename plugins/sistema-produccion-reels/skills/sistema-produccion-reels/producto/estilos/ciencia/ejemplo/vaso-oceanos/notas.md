# Un vaso de agua tiene más moléculas que vasos caben en los océanos

Pedido el 2026-11-06. Ejemplo del estilo `ciencia` (`estilos/ciencia/GUIA.md`), hecho con los 9 pasos de `METODO.md`.
11,5 s, 3 frases, 3 planos: la primera parte de un vídeo de este estilo, que acaba al final de la pregunta.

## Lo decidido

- **Tema y datos:** en `idea.md`, con sus fuentes (USGS para el volumen de los océanos, NIST para el número de
  Avogadro y la masa molar del agua). El vaso es de 250 ml, fijado: con 200 ml saldrían 997 veces y la voz no
  podría decir «más de mil». Con 250 ml salen unas 1.560: la voz dice «más de mil veces» y el pie, «más de 1.500».
- **Voz:** AILAB, la de leche-fondo (`HfvB83WfJmz9muzlBPPN`), una toma. La transcripción de la voz entera adelantaba
  hasta 0,4 s las palabras de las frases 2 y 3 (marcaba «¿Cómo» en el silencio de antes). Se transcribió cada frase
  por separado, se comprobó con la forma de onda y se corrigieron sus tiempos en `voz/toma.json` (la de AILAB está en
  `voz/toma-original.json`). No se pidió otra toma.
- **Hook:** Marcos eligió el A, la jarra (una jarra llena el vaso con cara en una islita en mitad del mar; en
  «moléculas», la lupa; en «océanos», la cámara se aleja y el mar está lleno de vasos). El B, la ola (una ola enorme
  rompe y lanza vasos; uno cae en la isla), queda fuera. Se vieron los dos borradores.
- **La frase 1 no lleva subtítulo abajo:** el subtítulo es el título. Dice lo mismo que la voz, palabra por palabra
  (cuatro líneas), está entero desde el fotograma 0 y cada palabra da un saltito cuando se oye, para que se vea que
  es lo que se está diciendo. Un subtítulo abajo caería encima de la isla y del rótulo «250 ml».

## Los planos (video/escena/src/shots.js)

Los segundos salen de la voz (`v.frase(n).t('palabra')`); cada plano nuevo llega dos fotogramas antes que su palabra.

| Plano | De a | Qué |
|---|---|---|
| 01-isla | 0 a 5,34 | la jarra llena el vaso y se va; «250 ml» en «agua»; la lupa con las moléculas en «moléculas»; de «vasos» a «océanos» salen vasos flotando por el mar; en «océanos» la cámara se aleja y sale «1.338 millones de km³» |
| 02-torre | 5,34 a 8,58 | la pirámide de vasos («vasos en los océanos») y el vaso del que sube una columna de moléculas («moléculas en un vaso»); con «más de mil» la columna se sale por arriba y la cifra corre hasta ×1.000; la cámara se aleja todo el plano |
| 03-lupa | 8,58 a 11,5 | el vaso preocupado; en «pequeña», la lupa; la cámara entra hasta que la lupa llena el centro; la molécula se asusta y sale el «?» |

## Lo que se arregló y por qué

- **El hook se leía como un plato:** el vaso era ancho y el mar parecía una mesa. El vaso es ahora más estrecho
  (como uno de verdad), la isla tiene relieve y la jarra se va al acabar de llenar.
- **Plano 2, todo diminuto:** la columna crecía a escala real (×1.000) y la cámara se alejaba tanto que no se leía
  nada. Ahora la columna se sale por arriba, el suelo se queda en la misma línea y la cifra cuenta el ×1.000. Los
  rótulos, a petición de Marcos, son más grandes y van en dos líneas, en su columna a la izquierda, con su línea hasta
  el dibujo (sin tocarlo).
- **Plano 3, la lupa cortada:** la cámara entraba demasiado y la lupa se salía de la pantalla y se metía bajo el
  subtítulo. Ahora acaba entera en el centro, y el «?» queda fuera del aro.
- **Segundo quieto antes del corte 2:** la columna sigue subiendo despacio y la cámara se aleja hasta el final.
- **«1.338 millones de km³»** salía 0,46 s antes del corte y en pequeño: ahora sale antes y más grande.
- **Portada:** es el fotograma del segundo 1; el saltito de las palabras del título es bajo para que no se vea torcido.

## Lo que avisa revisar.mjs y por qué se queda

- **Saltos en 4,93 y 4,98 s** (los avisa `render.mjs`): son los cien vasos que flotan y se mecen por todo el mar
  mientras la cámara acaba de alejarse; fotograma a fotograma no salta nada (mirado con `ver.mjs` y en el mp4).
- **El último segundo, casi quieto:** es el respiro después de la pregunta.

## El sonido

`sonidos.js`: 22 efectos, todos colocados con `v.frase(n).t()` en lo que se ve: el chorro y la jarra que se va
(`aire`, `sube`), lo que aparece o se marca (`clic`), la lupa de cristal (`toque`), los vasos que se posan en el mar
(`cristal`), la cámara que se aleja o entra (`aire`), la columna que sube (`sube`) y la cifra que corre (`tic`). Nada
en un corte. Música: punteo alegre (`jugueton`) mientras se cuenta el dato, campanitas (`brillo`) en «mil» e
`intriga` en la pregunta.
