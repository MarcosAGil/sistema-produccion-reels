# Paso uno para que tu tienda online cargue antes, fotos en WebP: cómo se hizo

Pedido el 2026-11-06. El ejemplo del estilo profesor: 15,5 s, 4 frases, 2 planos (la tienda que no carga y el paso
uno) con una cortina de puntos entre ellos. Datos de la ayuda de Google Ads (el 53 %, del estudio de Google de 2016) y
de Google for Developers (WebP, entre un 25 y un 34 % menos que JPEG), con sus enlaces en `idea.md`. De las dos
aperturas del hook Marcos eligió la A (la portada de la clase: «TU TIENDA», la tienda cargando y el profesor
saludando); la B (la rueda de carga enorme y la cámara que sale de golpe) se quitó.

Dura 15,5 s, más que los 10 de un reel de un solo dato: la toma de voz de las 4 frases ya dura eso y la voz no se pide
dos veces. Las 4 frases hacen falta (el problema con su dato y el paso con el suyo).

## La voz

Una sola toma. `voz-ailab.mjs` la dio por mala (69 % de palabras reconocidas, con el mínimo en 70 %) porque Whisper
escribe las cifras con números («53 %») y la comparación era contra `"dicho"` («cincuenta y tres por ciento»). La toma
estaba bien: se aprovechó la misma (sin pedir otra) y la carpeta ya compara contra `"dicho"` y contra `"texto"`.

## Lo que se arregló al revisar

| Lo que se vio | Por qué pasaba | Cómo quedó |
|---|---|---|
| El navegador de la tienda salía pequeño, con mucho hueco hasta el profesor. | La tarjeta y la página eran más pequeñas. | Tarjeta de 960 desde x 60 y página de 560 de alto: llena el centro. |
| La zapatilla que cargaba era diminuta y no se sabía qué era. | Un dibujo pequeño y demasiado simple. | Dibujada de nuevo, a 540 px: zapatilla de correr con puntera, talón, lengüeta, cordones y ojales, mediasuela blanca y suela con tacos, sin marcas. Llega borrosa entera y se enfoca a trozos. |
| El sello «SE VAN» tapaba los puntos de las visitas. | Caía encima de la rejilla. | En la columna derecha de la página, que se queda vacía al apartarse. |
| El subrayado del título salía a rayas. | `stroke-dasharray` con `non-scaling-stroke`. | Se revela con `clip-path`. |
| El título que cae se salía por los lados. | El golpe empezaba a 1,6 de escala. | Empieza a 1,3. |
| La página no cargaba. | `dibujos.js` se creó en el estilo después de `nuevo.mjs` y faltaba en el proyecto. | Copiado. |

## Lo que dice `revisar.mjs`

Nada que avisar. El movimiento segundo a segundo (`--.-.-.|.=#..--.`) tiene algunos segundos tranquilos: es una
clase, y en ellos el profesor habla, el reloj corre, la foto se enfoca o el cursor parpadea.

`render.mjs` marca saltos en 1,60, 5,63, 10,93 y 13,83 s: son «3 SEGUNDOS» y el sello «SE VAN» cayendo de golpe, la
cifra «−4 %» que aparece en «25» y el sello «MISMA CALIDAD». Mirados con `ver.mjs`: son los golpes buscados.

## El sonido

`sonidos.js`: aire al cargar la página, tics sordos mientras la foto se enfoca, golpe en cada título y sello, clic en
los aros, la insignia y lo que aparece, tics cuando las visitas se ponen rojas, cuando las barras se encogen y mientras
el terminal escribe, aire cuando las visitas se van y en la cortina (empieza 0,3 s antes del corte). Música
«jugueton» suave debajo de la voz.

## Lo que lo hace funcionar

- El hook ya está pasando en el fotograma 0: la tienda cargando, el reloj corriendo y el profesor saludando.
- El dato se ve, no solo se lee: de cien visitas, 53 se ponen rojas y se van.
- El paso es una orden que se escribe delante de ti y una barra que se encoge a la vez que lo dice la voz.
