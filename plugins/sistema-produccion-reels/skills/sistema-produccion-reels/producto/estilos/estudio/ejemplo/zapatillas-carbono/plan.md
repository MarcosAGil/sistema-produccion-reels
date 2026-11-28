# Plan: las zapatillas prohibidas

Lo que cuenta: las zapatillas de maratón con placa de carbono parecen normales, pero llevan una placa rígida entre dos
espumas que devuelven mucha energía; en laboratorio ahorraron de media un 4% de energía, con un prototipo así Kipchoge
bajó de las dos horas, y por eso la norma limita la suela a 40 mm y a una sola placa (datos y fuentes en `idea.md`).
Estilo `despiece`: three.js, la zapatilla por capas en un estudio azul noche, etiquetas con su línea, subtítulos abajo.

## Lo que hay en la escena (video/escena/src/)

- **La zapatilla (`zapatilla.js`):** suela de goma, espuma de abajo, placa de carbono, espuma de arriba, plantilla y
  empeine de punto con cordones. Mide 2,85 de largo (28,5 cm); en el talón, la suela mide 0,40 (40 mm). Sin marca.
- **El mundo (`mundo.js`):** la paleta azul noche con acento naranja, el rojo de lo prohibido y el estudio.
- **Los sitios:** el estudio con la zapatilla (planos 1 y 2), el banco de pruebas (3), el laboratorio con 18 zapatillas
  (4), la carretera (5), la sección (6) y el cierre (7).

## Frase a frase

| # | Frase (clave) | Lo que se ve | Lo fuerte, en | Cámara | A la siguiente |
|---|---|---|---|---|---|
| 1 | ¿Por qué hay **zapatillas** prohibidas en las maratones? | Fotograma 0: la cámara pasa rápido junto a una fila de zapatillas normales en peanas y frena en la de color; sello rojo PROHIBIDA; las otras se hunden en el suelo. | «prohibidas» | lateral rápida, frena en la de color | sigue (misma cámara) |
| 2 | Por fuera parecen normales, pero **dentro** esconden esto. | Gira despacio; en «esto» se abre en sus seis capas. | «esto» | sube y se aleja para ver la pila | sigue |
| 3 | Una placa de fibra de **carbono**, metida entre dos capas de espuma. | En «placa» lo demás es fantasma y la placa sale con su etiqueta; en «dos» vuelven las espumas con las suyas; en «metida» se juntan. | «placa», «dos» | entra a la placa | corte en «La» |
| 4 | La espuma se aplasta al pisar y devuelve casi el **doble** de energía que la de otras zapatillas de maratón. | De lado: baja la flecha del peso y la suela se aplasta; en «devuelve» se estira y sube la flecha de energía; arriba dos barras, la de esta crece en «doble» y sale CASI ×2. | «doble» | tres cuartos, quieta | sigue |
| 5 | Y la placa no hace de muelle: es una **palanca** rígida bajo el pie. | La placa sale de la suela, debajo bota un muelle y se tacha en «es»; en «palanca» la placa vuelve y la zapatilla rueda sobre la puntera. | «palanca» | baja de lado | corte en «En» |
| 6 | En un laboratorio, dieciocho corredores gastaron con ellas de media un **4%** menos de energía. | Dieciocho zapatillas salen una a una en dos filas; en «media» se oscurecen y entra −4%. | «4%» | cenital, se acerca | corte en «Con» |
| 7 | Con un prototipo así, Kipchoge bajó por primera vez de las dos **horas** en una maratón. | La zapatilla corre en su sitio sobre una carretera que pasa; rótulo Viena · 12 oct 2019; el reloj corre hasta 1:59:40. | «horas» | lateral baja | corte en «Por» |
| 8 | Por eso hoy la suela no puede pasar de **40** milímetros, ni llevar más de una placa. | La zapatilla cortada a lo largo; en «40» la cota del talón; en «placa» otra placa intenta entrar, rebota y sale MÁX. 1. | «40», «placa» | entra al talón | sigue |
| 9 | No las prohíben por el carbono: lo que tiene límite es cuánto te levantan del **suelo**. | En «carbono» brilla la placa; en «límite» la raya roja a 40 mm; en «levantan» la suela crece y la pasa; en «suelo», PROHIBIDA. | «levantan» | se aleja un poco | corte en «Envíaselo» |
| 10 | Envíaselo a ese amigo que se ha comprado unas de carbono para correr los **domingos**. | La zapatilla entera gira despacio; acaba en el encuadre donde frena el pasillo del hook (bucle). | (ninguna) | de lado a tres cuartos | fin |

## Las dos aperturas

- **A (la caída):** la zapatilla cae y pega contra el suelo. Descartada.
- **B (el pasillo):** la cámara pasa rápido junto a una fila de zapatillas normales en peanas y frena en la de color;
  las otras se hunden. **La eligió Marcos** («Zapatillas B»): ahora es el plano 1 (`pasillo` en shots.js).
