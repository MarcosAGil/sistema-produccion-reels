# Cómo un agujero en tu jardín se convierte en una piscina

Pedido el 2026-11-06. Ejemplo del estilo `construir` (`estilos/construir/GUIA.md`), hecho con los 9 pasos de
`METODO.md`. Es el arranque de un vídeo de construir: 10,2 s, 2 frases, 1 sitio (2 planos que siguen sin corte).

## Lo decidido

- **Tema y guion:** la idea ingenua (cavas y llenas) y el primer problema de verdad (la tierra se bebe el agua). Datos
  y fuentes en `idea.md` (Cornell SoilNOW y Virginia Cooperative Extension para «la mitad son huecos»; la tabla 7 de
  la FAO para la infiltración; las medidas del agujero, de presupuestos de piscinas de 8 × 4 m). Las capas del corte
  son de dibujo y no se dicen.
- **Voz:** AILAB (`HfvB83WfJmz9muzlBPPN`), una sola toma, 32 de 32 palabras.
- **Hook:** Marcos eligió el A, la tarta (fotograma 0 pegado al corte con los terrones volando; la cámara sale
  disparada hasta ver la casa). El B, desde el cielo (picado desde 21 m), queda en `video/aperturas/01-cielo.js` como
  muestra de apertura; el render final no lo usa.

## Los planos (video/escena/src/shots.js)

| Plano | De a | Qué |
|---|---|---|
| 01-excavar | 0 a 4,67 | se cava y los terrones vuelan al montón; en «jardín», la casa, el césped y el corte; la manguera llena el agujero; en «piscina», lleno |
| 02-empapa | 4,67 a 10,16 (sigue) | la cámara se pega al corte; en «huecos», flechas y tierra mojada; el nivel baja hasta que asoma el fondo de la parte de atrás |

Todos los segundos salen de la voz (`T` en `shots.js`), y los dos planos comparten `estado(t)` (lo que pasa en el
jardín) y la misma escena: por eso el paso de uno a otro no se nota.

## Lo que se arregló

- **Manchas negras por bloques:** un NaN que el brillo extendía; un paso que limpia NaN antes del brillo.
- **El césped tapaba el agujero:** un plano de los lados cubría la boca; ahora solo va fuera del bloque.
- **La tierra parecía burbujas:** menos piedrecitas, más pequeñas y suaves.
- **El agua parecía una losa gris o plástico caqui:** agua turbia verdiazul, más clara arriba, con motas y rayos de luz.
- **La manguera se perdía entre las briznas:** más alta y más gruesa; el chorro, más visible.
- **La manguera de cerca era casi toda césped:** la cámara sube y mira dentro del agujero.
- **Lo que vio Marcos en los borradores:**
  - subtítulo pálido en «Con», «Tienes», «Agua» y «Agujero»: sale entero desde su primer fotograma (el salto es
    solo de tamaño), contorno más grueso y un halo oscuro ancho debajo;
  - el arranque era una pared marrón: la cámara sube un poco y asoman el césped y el borde del agujero;
  - la bajada del agua se notaba poco: baja más (hasta que asoma el fondo de atrás), empieza antes y la cámara se pone
    de frente al corte mientras baja.

## El sonido

Aires en cada viaje de la cámara, tierra en los terrones que caen, «sube» con el agua que sube y al revés cuando se
mete en la tierra, clic al llenarse y al salir las flechas, «aprieta» en «esponja». Sin huecos de más de 2 s.

## La revisión

`revisar.mjs` avisa de un salto de 3,3 en el «sigue» de 4,67 s. Mirado con `ver.mjs ... corte 1`: no hay salto; es la
cámara en marcha, las olas del agua y el grano entre dos fotogramas. El render final no avisa de ningún salto.
