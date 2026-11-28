# ¿Y si tiras una moneda desde lo alto del Empire State?

Pedido el 2026-11-06. Ejemplo del estilo `explicativo-3d` (`estilos/explicativo-3d/GUIA.md`), hecho con los 9 pasos de
`METODO.md`. 41 s, 10 frases, 9 planos.

## Lo decidido

- **Tema y guion:** aprobados por Marcos antes de pedir la voz. Datos y fuentes en `idea.md` (esbnyc.com,
  Scientific American con Louis Bloomfield, US Mint para los rótulos de 2,5 g y 1,5 mm; la velocidad sin aire es una
  cuenta propia de caída libre).
- **Voz:** AILAB, la de leche-fondo (`HfvB83WfJmz9muzlBPPN`), una toma.
- **Hook:** Marcos eligió el B, el despegue (la cámara sale de la acera a lo alto y cae con la moneda). El A, la caída
  (la cámara ya cae pegada a la moneda desde el fotograma 0), queda fuera. Se vieron los dos borradores.

## Los planos (video/escena/src/shots.js)

Los límites de los planos y los momentos clave salen de la voz (`import { v as voz } from '/escena/voz.js'`): cada
corte cae en el silencio entre dos frases (`entre(n)`).


| Plano | De a | Qué |
|---|---|---|
| 01-despegue | 0 a 4,32 | de la acera a la cima en 1,5 s; la moneda rueda por la cornisa, cae en «Empire» y la cámara con ella, hasta encima de su cabeza |
| 02-parada | 4,32 a 9,12 | casi parada sobre su cabeza, la cámara gira; en «380» sube a la cima con la regla amarilla |
| 03-sinAire | 9,12 a 13,3 | el cielo se apaga; otra moneda cae y la cámara con ella; el rótulo pasa de 300 en «300» |
| 04-aire | 13,3 a 18,26 | tras el fundido: la moneda en el cielo, de canto («1,5 mm»), su peso («2,5 g») y el aire |
| 05-comoHoja | 18,26 a 24,75 | pasa la raya de 15 m, se queda en 40 km/h, se balancea; entra la hoja |
| 06-capirotazo | 24,75 a 27,6 | le rebota en la frente a cámara lenta; parpadea, se frota y se ríe |
| 07-caeBoli | 27,6 a 33,92 | el boli se vuelca, cae de punta junto a una flecha hasta 320 km/h y se clava en el banco |
| 08-remate | 33,92 a 37,78 | él enseña la moneda; la cámara va al boli clavado; él lo mira, asustado |
| 09-cierre | 37,78 a 40,98 | mira arriba; la cámara sube y se asoma a la cornisa, con otra moneda (enlaza con el principio) |

## Lo que avisa revisar.mjs y por qué se queda

- **Cortes 1 y 2 («sigue» que salta):** en el 1 (4,32 s, del despegue a la moneda parada) lo que cambia es el frenazo de la moneda y de él al entrar
  la cámara lenta: es el efecto («el tiempo casi se para»); la cámara, la moneda y él siguen en el mismo sitio (mira
  `revisar/corte-1.jpg`). En el 2 (9,12 s) la cámara empieza a girar hacia el horizonte justo en «Sin aire» y el
  cielo empieza a apagarse; el primer fotograma es igual al último del 02.
- **Cortes 4, 5 y 7 («aún se mueve al cortar»):** la moneda que cae balanceándose, la hoja y el polvo y las astillas
  del boli a cámara lenta, con coches al fondo: nunca reposan del todo. Cada corte cae en el cambio de frase (en el silencio entre una y otra), que es donde tiene que ir.
- **Saltos sueltos dentro de los planos** (los avisa `render.mjs`): todos son a propósito. 2,2 y 3,3 s: la cámara cae
  de golpe con la moneda (los `aire`). 13,0 s: entra su cabeza y empieza el fundido a «Pero hay aire». 33,2 s: el boli
  se clava. 39,4 s: la cámara se asoma a la cornisa.
- **Arreglado en el render final:** la cámara atravesaba a la persona al bajar con el boli (ahora espera junto al
  banco) y su brazo al ir al boli (ahora en arco); la grúa del 02 miraba su pelo de cerca al arrancar; la flecha de
  «como una flecha» quedaba por encima de la cámara (no se veía) y al irse le pasaba por delante; al caer sin aire,
  la niebla oscura dejaba un pozo negro (sin aire no hay neblina).
- **Fotogramas de GPU:** con 3 hilos, de 11 a 13 s y de 32 a 32,8 s salían negros o rojos; con `ver.mjs` salen bien.
  Se borraron de la caché y se dibujaron con `--hilos 1`.
- **El final del plano 03:** la caída va a cámara lenta en dos tramos y los últimos 60 cm frenan poco a poco
  (`yCaida3`), para que su cabeza entre por abajo en unos 8 fotogramas y la moneda se pare a un palmo antes del
  fundido. Con un tope en seco, la cabeza aparecía de golpe en un fotograma.

## El sonido

`sonidos.js`: 57 efectos, todos colocados con `v.t()` y `v.frase()` en lo que se ve: la cámara que sube o cae (`sube`,
`aire`), lo que frena en seco (`empujon`), lo que se marca (`clic`), las velocidades que corren (`tic`), la moneda que
toca algo (`toque`, `metal`), la hoja (`papel`) y el boli que se clava (`madera-rota`, `golpe`, `tierra`).
