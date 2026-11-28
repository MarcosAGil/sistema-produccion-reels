# Por qué a este penalti lo llamamos «a lo Panenka»: cómo se hizo

El ejemplo del estilo jugada: 14,4 s, 3 frases, 4 planos. Es el hook de un vídeo más largo (lo que viene después,
la apuesta del chocolate o la cerveza, está en `idea.md`). Datos de la Wikipedia (final de la Eurocopa de 1976 y
«Panenka (penalty kick)») y de UEFA.com; las equipaciones, de Historical Football Kits. Tema propuesto por el agente.

De los dos hooks, Marcos eligió el B (desde dentro de la red: el balón viene picado hacia la cámara y se clava en la
red delante de nosotros). El A (el balón congelado en lo alto con el portero volando) se quitó, y con él su apertura.

Dura 14,4 s, algo más de los 10 que se pedían: la voz de las tres frases ya dura eso, y el último segundo es el
respiro del final (el portero quieto con la boca abierta).

## Lo que se arregló al revisar

| Lo que se vio | Por qué pasaba | Cómo quedó |
|---|---|---|
| En el congelado del hook, el balón grande tapaba casi entero a Panenka. | El balón acababa justo encima de él, a 120 de radio. | El balón acaba a la derecha (x 610, radio 100) y Panenka a la izquierda (x 420); la cámara del congelado se centra entre los dos. |
| La repetición empezaba con los rayos del hook A. | Venía de un «sigue» desde el A. | Entra con un barrido, ya en la vista de la tele: rebobina desde el balón en la red. |
| En el remate, el balón en la red casi no se veía. | A esa distancia, el balón de verdad mide unos 20 px. | De cerca, 1,8 veces más grande, con el círculo naranja en «balón»; la cámara empieza más a la izquierda. |
| El bigote de Panenka no se veía. | Medía 0,04 de la cabeza de grueso y lo tapaba la boca abierta. | Bigote de los setenta, poblado, encima de la boca (en el motor del estilo). |
| Los cortes 2 y 3 se veían cortados a medias. | La cámara de la repetición y el confeti seguían moviéndose al cortar. | La cámara llega 0,35 s antes; la celebración se frena hasta quedarse quieta 0,25 s antes del corte (la foto). |
| El render avisaba de 27 saltos en el congelado. | El zoom se redondeaba a 0,01: con un zoom lento, la imagen saltaba unos 5 px cada pocos fotogramas. | El zoom con 5 decimales (en el motor del estilo). Sin saltos. |
| Un sonido caía en el corte del 10,76. | El aire del balón empezaba con el plano. | Empieza 0,2 s después. |

## La portada

`render.mjs` la saca del segundo 1: el balón chocando con la red, con Panenka al fondo. Se queda.
