# Por qué los camiones de UPS evitan girar a la izquierda: cómo se hizo

El ejemplo del estilo ruta: 48 s, 11 frases, una sola ciudad (semilla 12) en la que pasan el cruce, el barrio, la
espera y el remate, más el país y las piscinas. Datos de The New York Times Magazine (2007) y de la ficha ORION de UPS
(`idea.md`). Tema y guion aprobados por Marcos; de las dos aperturas del hook eligió la A (detrás de la furgoneta,
que tacha la izquierda y da la vuelta por la derecha). La B (el mapa desde arriba, con la ruta que se recalcula) se
quitó.

Dura 48 s, algo más de los 45 que se pedían: la voz de las 11 frases aprobadas ya dura eso, y quitar una frase
quitaba un dato (las combinaciones o las piscinas).

## Lo que se arregló al revisar

| Lo que se vio | Por qué pasaba | Cómo quedó |
|---|---|---|
| Una bola roja enorme arriba a la izquierda en la persecución. | La chincheta de la casa, a 6 de alto, muy cerca de la cámara. | Cae cuando llega la furgoneta, desde 3; se esconde en la calle y se encoge en el remate antes de la persecución. |
| Las dos rutas, pequeñas y altas en el cruce y en el barrio. | `encuadra` supone fov 32 y la cámara es de 42. | `encuadra(..., { fov: 42 })`, con un punto al oeste de la chincheta para que no se corte. |
| El picado al cruce rozaba la chincheta y acababa dentro de una manzana. | Bajaba recto, y la cámara iba a 1,25 del centro de una calle de 1,3. | Va primero en horizontal y luego baja; la cámara, a 0,45 del centro de la calle. |
| La furgoneta que sigue se escondía tras la esquina. | La cámara giraba del todo hacia ella. | Gira la mitad, y «Sin esperar» sale cuando se va la instrucción del navegador. |
| Las piscinas parpadeaban. | Hundidas bajo el suelo de la plaza. | Encima, con sus paredes hasta el suelo. |
| La media piscina parecía entera. | Era una piscina entera llena hasta la mitad. | Una piscina de la mitad de largo, llena. |
| La cola del cruce no se formaba. | `flujo` solo paraba a los que no habían pasado el punto, y el hueco era menor que un coche. | Arreglado en el motor del estilo: nadie pasa el punto y se paran a 1,05 uno de otro. |
| Los cortes 1 y 2 eran cortes. | Es el mismo sitio con la cámara moviéndose. | `tr: 'sigue'`; las etiquetas se van antes del cambio y el desenfoque y la sombra siguen igual. |
| Huecos de sonido en 0,3-2,8, 16,4-18,6, 29,9-32,7, 35,5-37,9 y 39,5-43,1. | Pasaban cosas sin sonido. | Aire de la cámara y de los giros en cada uno. |

## Los avisos de `revisar.mjs` que quedan

- **Corte 1 («sigue», 6,21 s): «la imagen salta» (2,9).** No hay salto: la cámara está subiendo deprisa de la
  persecución al barrio. El aviso mide con fotogramas a ±0,02 s, que se redondean a 1/60, así que justo en el cambio
  compara 0,05 s de movimiento contra 0,033 en los demás. `corte-1.jpg` lo enseña continuo.
- **Corte 2 («sigue», 21,25 s): «la imagen salta» (23,6).** Tampoco: es el picado del barrio a la calle, en plena
  bajada. Medido con fotogramas a 0,04 s, antes del cambio da 23,8 y 23,2, en el cambio 23,6 y después 21,7: el mismo
  movimiento. `corte-2.jpg` lo enseña continuo.

## Lo que lo hace funcionar

- El hook es la pregunta pasando: el navegador dice «Gira a la izquierda», se tacha, y la furgoneta da la vuelta de
  tres derechas mientras la cámara sube a enseñar las dos rutas.
- Cambios de escala sin corte: de detrás de la furgoneta al barrio, del barrio en picado al cruce.
- El segundo «¡hala!» a mitad: las 150 paradas que caen y las 52 rutas que llenan la ciudad.
- Lo que se dice se comprueba: la cola parada con el humo del motor; 11 millones de litros son cuatro piscinas y
  media que se llenan.
- El final enlaza: otra furgoneta en el mismo cruce, otro «Gira a la izquierda» que se tacha.

## Para tocarlo

- Los segundos de los sonidos de los giros (3,55, 3,95 y 4,34 s; 1,14, 1,55 y 1,96 s tras la frase 10) y las
  fracciones de la ruta del programa en `sonidos.js` salen de `shots.js` (`d01`, `d06`, `trProg.giros`): si cambias
  esas distancias o velocidades, cámbialos también.
