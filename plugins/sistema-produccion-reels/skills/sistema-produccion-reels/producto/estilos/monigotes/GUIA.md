# Monigotes

```
┌──────────────────────┐
│  ▢ ventana   lámpara │  un sitio entero con su luz: una casa, una oficina, una calle, un escenario, una mesa de cerca
│                      │
│     ◯ !     ◯ ?      │  monigotes de cabeza grande y blanca, con caras que exageran lo que sienten
│    /█\     /█\  ▤▤   │  cosas con contorno grueso de tinta, su lado de sombra y su brillo
│    / \     / \  ▤▤   │
│   llega hoy          │  subtítulos de 1 o 2 palabras, en minúscula, a un 70 % de la altura
└──────────────────────┘
```

**Qué es.** Gente de cabeza grande en un mundo de dibujos animados de colores vivos: contorno de tinta grueso, cada cosa
con su sombra y su brillo, cada sitio con una luz que se ve, cámara siempre en marcha y barridos entre sitios. Vale para
cualquier tema que se pueda contar con **alguien que hace algo**: un trámite, un aparato por dentro, un dinero que crece,
una aplicación que falla, un paquete que viaja, una receta. Todo hecho con código, a tiempo con la voz, palabra a palabra.

**Mira primero:**
- `estilos/monigotes/muestras.jpg`: todas las piezas del kit con su nombre (sitios, luz, gente, caras, poses, formas
  base, cosas, pantallas, esquemas, efectos, transiciones). Se rehace con `node estilos/monigotes/muestras.mjs`.
- `estilos/monigotes/ejemplo/efecto-ikea/`: un vídeo entero en español (41 s) con su propia copia del motor, que además
  trae las piezas de su tema (el súper, la estantería, el tornillo, la llave Allen, la subasta, la grulla de papel).
  Su `video/escena/shots.js` es la mejor referencia de un vídeo de principio a fin.
- `estilos/monigotes/ejemplo/piratas/`: los planos del reel original de este motor (`shots.js`, en inglés, sin voz) y
  las piezas del mundo pirata (`piezas.js`: mar, barco, cubierta, bodega, cañón, farol, sombreros, cofre). Solo para
  leer: tiene recursos que valen para cualquier tema (la silueta con los ojos que brillan, los golpes a oscuras).

## Qué vale aquí de METODO.md y de guia/dibujar.md

Este look es una **escena** (un canvas en Chrome), no el motor de lienzo de la carpeta. De los documentos generales:

| Documento | Vale | No vale en monigotes |
|---|---|---|
| `METODO.md` | los pasos (idea, guion, voz, plan, hook, revisar, sonido, render) y los comandos | el paso 5 donde dice `video/mundo.js` y `video/planos/01-...js`: aquí todo va en `video/escena/shots.js` y lo propio del vídeo en `video/escena/propio.js` |
| `guia/dibujar.md` | el oficio general: todo sale de `t`, azar con semilla, la acción empieza y acaba en su plano, mirar en hoja pequeña | el motor `k.*`, `video/mundo.js`, `v.t()`; **los subtítulos arriba (y 318 a 482)**: aquí van abajo, de y 1250 a 1420; **«la cámara nunca deriva ni tiembla»**: aquí la cámara nunca está quieta y lleva vaivén en mano |

Cuando esta guía y un documento general digan cosas distintas, manda esta guía.

## Cómo encaja

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo de la carpeta. `estilo.json` dice que es una
escena: `nuevo.mjs` copia `motor/plantilla/web/` a `video/escena/` del proyecto. Los planos son los `SHOTS` de esa copia.

```
video/escena/
  lib.js        curvas, fotogramas clave (kf), azar con semilla (rng), formas sueltas, texto, mix y la paleta VIVOS
  luz.js        cielo, sol, halo, haz, manchaLuz, tinte (tarde, noche) y oscuridad
  formas.js     LA RECETA: sombra, pinta, brillo, bloque, cilindro, bola. Con esto se hace todo lo que no hay
  cuerpo.js     el cuerpo del monigote (drawStick) y su cara (drawFace)
  gente.js      persona(), peinados, caras, poses, reparto y ayudas para manos y cabezas
  cosas.js      modelos de cosas comunes (mesa, móvil, pantalla, coche, casa, moneda, bombilla, barras...)
  sitios.js     los sitios enteros con su luz (habitacion, salon, cocina, oficina, laboratorio, escenario, calle,
                campo, primerPlano, fondoRayos)
  interfaz.js   lo que sale dentro de una pantalla (app, boton, cursor, notificacion, progreso, renglones, tarjeta,
                interruptor, icono)
  esquemas.js   cifras, flechas y procesos (pasos, flechaPlana, recorrido, tarta, lupa, pictograma)
  efectos.js    lo que se dibuja encima: signos, corazones, cifras, rótulos, bocadillos, golpes, confeti, flechas
  camara.js     applyCam, camara, golpes, empujon, palabra(), frase() y el tiempo de las cosas (aparece, vive...)
  shots.js      los planos de este vídeo: lo único que se reescribe siempre (la plantilla trae un plano de muestra)
  main.js       el compositor: transiciones, viñeta y grano
  index.html    el orden de carga (un propio.js del vídeo va antes de words.js)
video/aperturas/01-x.js   la otra idea de hook (METODO, paso 5)
sonidos.js                los efectos y la música (guia/sonido.md)
```

### El contrato de `shots.js`

```js
const SHOTS = [];
SHOTS.push({
  nombre: 'cocina',            // así lo llaman ver.mjs y revisar.mjs: «01-cocina»
  start: 0, end: palabra('factura') - .22,   // en segundos de la voz (de video/escena/tiempos-ref.json)
  tr: 'whip',                  // cómo se SALE de este plano: 'cut', 'whip', 'zoom', 'iris' o 'sigue'
  iris: [540, 900],            // solo con tr 'iris': dónde se cierra el círculo
  irisIn: [540, 900],          // en el plano siguiente: dónde se abre
  draw(ctx, lt, t) {           // lt: segundo dentro del plano; t: segundo de la voz
    const cam = camara(lt, [[0, { x: 540, y: 1000, z: 1.2 }], [2.5, { x: 560, y: 960, z: 1 }]]);
    applyCam(ctx, cam, .9); const { base } = cocina(ctx, t);
    applyCam(ctx, cam, 1);
    persona(ctx, REPARTO.abuela, { x: 400, y: base + 450, s: 900, cara: 'sorpresa', pose: POSES.miraMovil,
      prop: enMano('R', 900, c => drawMovil(c, 0, -10, 120)) });
  },
});
```

- **Los planos van seguidos,** sin huecos: el `end` de uno es el `start` del siguiente. El primero empieza en 0.
- **Los segundos son los de la toma de referencia.** La primera vez que se dibuja la escena, el motor guarda la voz en
  `video/escena/tiempos-ref.json`. Si la voz cambia y las palabras no, los planos se estiran solos (`window.WARP`). Si
  cambia el guion, vuelve a cronometrar `shots.js` y borra `tiempos-ref.json`.
- **Para cronometrar, mejor palabras que números:** `palabra('caja')`, `palabra('caja', 2)` (la segunda),
  `palabra('pujo', 1, 7)` (la primera de la frase 7), `finPalabra(...)` y `frase(5)` (`{ inicio, fin }`). Se buscan sin
  tildes ni signos. **Trampa:** `palabra('el')` da el PRIMER «el» de todo el vídeo, aunque pienses en otro. Con artículos,
  preposiciones y cualquier palabra que salga más de una vez (el, la, en, y, un, de, que, se), da siempre la frase:
  `palabra('el', 1, 2)`; o mejor, cronometra con una palabra que solo salga una vez (`palabra('programa')`). Si la voz no dice esa palabra, la escena da un error con la palabra. Un corte seco (`tr: 'cut'`)
  llega 0,22 s antes de su palabra: justo en ella se siente tarde.
- **Todo sale de `lt` y `t`:** nada se guarda de un fotograma al siguiente. El azar, con `rng(semilla)`; nunca
  `Math.random`. Lo pesado (una lista de estrellas, una textura), una vez, arriba del archivo. Cada fotograma, menos de
  0,1 s.
- **Entradas que cuenta el motor:** `'sigue'` no es cambio; `'whip'`, `'zoom'` e `'iris'` son entradas buscadas
  (`revisar.mjs` no avisa de movimiento en ellas); `'cut'` es un corte y ahí avisa si algo se mueve a los dos lados.

### La apertura

La segunda idea de hook es `video/aperturas/01-algo.js`, un script que se carga después de `shots.js`:

```js
SHOTS[0].draw = function (ctx, lt, t) { /* el otro primer segundo */ };
SHOTS[0].tr = 'cut';
```

Con `--apertura 01-algo`, `ver.mjs` y `render.mjs` la usan.

## El lenguaje visual

### Paleta y luz

- **Fondo claro y cálido, cosas saturadas.** Paredes en tonos pastel (`PARED`: crema `#f6e7c8`, menta `#cfeee0`, cielo
  `#cfe6f7`, melocotón `#ffd9b8`, lila `#e4d8f5`, amarillo `#fff0a8`) y encima cosas de colores vivos (`VIVOS`: rojo
  `#e0392f`, amarillo `#f2b52a`, verde `#3fa35b`, azul `#2f63c9`, morado `#7a4bc4`, naranja `#f08a3a`, rosa `#e85d9a`,
  turquesa `#2fb3b0`). La cosa principal de un plano lleva el color más fuerte; el fondo nunca compite con ella.
- **Gris solo para decir algo:** «el resto», «aburrido», «apagado», «sin valor» (`REPARTO.gente`, `PAL.grey`, un nodo
  apagado de `pasos`). Si todo es gris, nada lo es.
- **Una fuente de luz que se ve en cada plano** y su huella: la ventana con su mancha de sol en el suelo (`habitacion`
  con `ventana`), un foco con su círculo (`foco`, `escenario`), una lámpara (`drawLamparaPie`), una pantalla que echa
  luz (`drawPantalla`, `halo`), el sol (`drawSun`). La luz viene de arriba a la izquierda: **el lado de sombra de
  todo es el derecho**, un 16 % más oscuro (`rgba(40,15,40,.16)`), y el brillo blanco va arriba a la izquierda.
- **La hora:** `tinte(ctx, 'tarde' | 'noche' | 'frio', a)` sobre el sitio ya dibujado, y después lo que da luz con
  `halo()` (ventanas encendidas, farolas, pantallas): de noche se encienden de verdad. `oscuridad(ctx, a)` para un apagón.
- **El grano y la viñeta** los pone `main.js`: no los añadas.

### Materiales y trazo

- **Contorno de tinta** `INK` (`#221c22`) en todo: el 3,5 % del lado menor de la cosa, con 4 px de mínimo
  (`grosor(w, h)`), de 6 a 10 px en la gente y las cosas a tamaño normal. Nada sin contorno salvo la luz, el cielo, las
  sombras y los brillos.
- **La receta de una cosa** (la hace `pinta`, y la usan `bloque`, `cilindro` y `bola`): sombra de contacto en el suelo
  (`sombra`, elipse de 0,09 de alto por ancho, al 22 %), relleno de un color vivo, lado de sombra a la derecha, brillo
  blanco en franja inclinada si es liso (plástico, cristal, metal, pantalla) y contorno.
- **Materiales con tres trucos:** el cristal es un relleno blanco azulado al 55 % con una franja de brillo al 60 %
  (`cilindro({ vidrio: true })`); el metal, gris azulado `#c3cad4` con una franja blanca dura; la madera, `#b47a43` con
  líneas un 40 % más oscuras; el papel, `#fbfaf5` con sombra de contacto; la tela, un color liso sin brillo.
- **Esquinas redondeadas** (radio del 4 % del lado menor). Nada con esquinas vivas salvo las flechas y los rayos.

### Letra

- **Poppins Bold** en todo lo que se lee dentro del dibujo (rótulos, cifras, botones, etiquetas): blanca o tinta, con
  contorno oscuro grueso (un 12 a 16 % del cuerpo) cuando va sobre algo de color. **Lora** solo para lo escrito a mano o
  a tiza (una pizarra, una carta). No hay más letras.
- **Tamaños mínimos:** 44 px un texto, 140 px una cifra que es el plano. Lo que se lee va en `rotulo`, `cifra`,
  `boton` o `tarjeta`, nunca suelto en negro sobre la pared.
- **Poco texto:** lo que dice la voz ya está en los subtítulos. Un rótulo es para lo que la voz no dice (un precio, un
  nombre, una unidad).

### Personas

Un monigote mide `s` píxeles de los pies a lo alto de la cabeza: pies en y = 0, cadera en -0,3 s, hombros en -0,535 s,
cabeza en -0,765 s con radio 0,19 s. Se dibuja con `persona(ctx, base, o)`:

```js
persona(ctx, REPARTO.tu, { x: 420, y: 1720, s: 900, flip: -1, cara: 'orgulloso', pose: POSES.abraza, t });
```

- **El reparto** (`REPARTO`): `tu` (azul, pelo corto), `amigo` (naranja, gorra), `amiga` (rosa, coleta), `chica`
  (amarillo, melena), `experta` y `experto` (bata y gafas), `jefe` (corbata, pelo gris), `obrero` (casco y chaleco),
  `vecino` (verde, rizos), `abuela` (moño gris y gafas) y `gente` (gris, sin pelo: el resto del mundo). Uno propio:
  `const CAJERA = { ...REPARTO.amiga, cols: PAL.teal, hat: 'gorro', hatCol: '#e0392f' }`.
- **Lo que se le puede poner:** `hat` (`'pelo'`, `'flequillo'`, `'coleta'`, `'mono'`, `'rizos'`, `'melena'`,
  `'calvo'`, `'gorra'`, `'gorro'`, `'casco'`, `'none'`; color en `pelo` o `hatCol`), `cols` (la camiseta, `PAL.x`;
  con raya: `PAL.redStripe`), `bata`, `corbata`, `vest`, `belt`, `gafas`, `bigote`, `blush`, y para el momento `lean`,
  `squash`, `bob`, `headTilt`, `alpha`, `sil` (silueta), `eyesGlow`, `shadow: false`.
- **Las caras** (`cara: 'nombre'`): normal, feliz, orgulloso, enamorado, sorpresa, miedo, enfado, triste, dudoso, listo,
  concentrado, agobiado, aburrido, mareado, ko, dormido, deslumbrado y risa. Una nueva con piezas: `eyes`, `mouth`,
  `browAng`, `browUp`, `browOne`, `look`, `pupil`, `blink` (`cara('triste', { look: [1, 0] })`).
- **Las poses** (`pose: POSES.x`): quieto, manosArriba, brazosEnJarras, senala, senalaArriba, encoge, piensa, celebra,
  abraza, carga, ofrece, puja, presume, sentado, teclea, miraMovil, empuja; las que se mueven: `anda(t)`, `corre(t)`,
  `saluda(t)`, `aplaude(t)`, `salta(u)`. De una a otra sin salto: `mezclaPose(A, B, tramo(t, t0, t0 + .25))`.
- **Las manos:** `arms: { R: hacia(o, X, Y) }` lleva la mano a un punto del mundo; `prop: enMano('R', s, c => ...)`
  pone algo en la mano; `cabeza(o)` da el centro de la cabeza (para signos y bocadillos).
- **El alcance del brazo:** el hombro está a (±0,1 s, -0,535 s) de los pies y la mano llega a **0,27 s** del hombro
  (`ALCANCE`). Con `hacia()` a un punto más lejos, el brazo se queda estirado y corto (la mano no llega a la tecla).
  Mira antes con `llega(o, X, Y, 'R')` y, si no llega, mueve a la persona: `o.x = cercaDe(o, X, Y)`. Un punto por
  encima de la cabeza deja el brazo escondido detrás de ella: la mano, siempre fuera del círculo de la cabeza.
- **Tocar o apoyarse en algo de al lado** (una estantería, una máquina, el hombro de otro): `pose: apoya(o, X, Y)` (una
  mano en el punto y la otra quieta). `POSES.abraza` es abrazarse la tripa, no tocar algo.
- **Tumbado y recostado:** `POSES.tumbado` (en una cama, en el suelo) y `POSES.recostado` (en una tumbona, en un sofá)
  giran el cuerpo desde la cadera (`pivote: -.3`), no desde los pies: con `lean` solo, parece que se cae. Sobre una
  superficie de altura Y: `y: Y + .17 * s` tumbado, `y: Y + .28 * s` recostado; `shadow: false`. `drawCama` y
  `drawTumbona` devuelven esa Y. `mezclaPose` no mezcla `lean` ni `pivote`: pásalos aparte.
- **Tamaño:** quien protagoniza, media pantalla (s de 700 a 1000). En grupo, de 400 a 550, nunca menos de 350 (la cara
  ya no se lee en un móvil). Un niño es la misma persona con s al 65 % del adulto y `blush`.

### Objetos

- Se apoyan en (x, y) = el centro de su base, y su tamaño se compara con el monigote: una mesa, 0,42 s; una caja de
  mudanza, 0,3 s; un coche, 0,9 s; una taza, 0,06 s. **Si el objeto es el tema, se exagera:** la cosa principal llena
  media pantalla (un móvil de 500 px de alto en la mano de alguien de s 900), y se dibuja en `primerPlano` o con la
  cámara a z 2 o más.
- Un objeto que importa **hace algo**: se enciende (`halo`), se abre (`abierta`, `abre`), se llena (`lleno`, `hasta`),
  tiembla (`tembleque`), salta (`squash` con `aparece`). Un objeto quieto en un plano es atrezo.

### Pantallas e interfaz

Lo de dentro de un móvil, un portátil o una pantalla se dibuja en su función `pantalla(ctx, x, y, w, h)`, que ya recorta:
`app` (una ventana con su barra y su título), `boton`, `cursor` con su clic, `notificacion` que entra con rebote,
`progreso`, `renglones` (texto o código como manchas de color: nunca letra pequeña de verdad), `tarjeta`, `interruptor`
e `icono`. El contorno de la interfaz es la mitad que el de las cosas. Cuando la pantalla ES el plano, la cámara se mete
en ella (`tr: 'zoom'` o z de 2,5 a 4 sobre `oficina(...).pantalla`) y alguien la mira o la señala en el plano siguiente.

### Fondos

Siempre un sitio entero con su luz, que devuelve su suelo (`base`). `primerPlano` acepta `detras: (ctx, fondo) => {}`
para poner a alguien DETRÁS de la mesa (la mesa le tapa de cintura abajo; sus pies en `fondo + .25 * s`); para eso,
dibuja el `primerPlano` con la misma profundidad de cámara que la persona (1). Delante de la mesa, una persona tapa el
canto: ponla a un lado o detrás. `habitacion` (la base de todos: pared, rodapié,
suelo de madera, baldosa o moqueta, ventana), `salon`, `cocina`, `oficina` (con `pantalla`), `laboratorio` (con
`pizarra`), `escenario` (con `focos`), `calle`, `campo`, `primerPlano` (una mesa de cerca con la pared desenfocada, para
cuando la cosa es el plano) y `fondoRayos` (una idea fuera de un sitio, como mucho un plano por vídeo). Los sitios se
pasan de los bordes del lienzo para que la cámara pueda moverse.

### Cámara

Una cámara es `{ x, y, z, r }` y se pone con `applyCam(ctx, cam, profundidad)` antes de cada capa: 0,9 el sitio, 1 la
gente y las cosas, 0,1 el cielo. Esa diferencia es el paralaje.

- `camara(lt, [[0, { x, y, z }], [2.4, { x, y, z, ease }]], mano)`: pasa por las claves sin tirones, con vaivén en mano
  de 3 px. **La cámara nunca está quieta:** como poco, z de 1,0 a 1,08 en el plano y el vaivén.
- `conGolpes(cam, t, [[palabra('pum'), 30]])` sacude en un golpe; `cam.z += empujon(t, palabra('x'), .06)` subraya una
  palabra.
- Se acerca a lo que se nombra (z de 1,6 a 3 sobre una cosa), se aleja para ver el conjunto, sigue a quien anda.

### El encuadre: cerrado y lleno

La referencia del look es un plano **cerrado**: la persona y la cosa del plano llenan el cuadro y casi no se ve pared
vacía ni cielo. Un plano abierto con gente pequeña en medio de un sitio es el fallo más común de este look.

- **Números:** en pantalla (s × z), quien protagoniza mide 900 px o más; la cosa principal, más de 450 px por su lado
  mayor; la pared o el cielo sin nada, menos de un tercio del cuadro. La cámara va casi siempre de z 1,3 a 2,2; z 1,0
  solo un momento para «ver el conjunto».
- **Todo entero o cortado a propósito:** la persona, al menos 2/3 dentro del cuadro y con la cabeza entre x 200 y 850;
  la cosa principal, entera. Cortar está bien si es un primer plano claro (una cara, una mano en una tecla), nunca media
  cara en el borde. Nada importante aparece cortado por el borde en el primer fotograma de un plano: entra desde dentro.
- **La franja de los subtítulos (y 1250 a 1420 en pantalla)** queda para el subtítulo: ahí no van caras, manos que
  hacen la acción, teclas que se pulsan ni cifras. Los pies, el suelo y la mesa, sí.
- **Calcúlalo, no lo adivines:** `vista(cam)` da el rectángulo del mundo que se ve `{ x0, y0, x1, y1 }`;
  `aPantalla(cam, X, Y)` dice dónde cae un punto del mundo en la pantalla; `camaraPara([x0, y0, x1, y1])` da la cámara
  más cerrada que deja esa caja entera en la zona libre (x 100 a 950, y 270 a 1250). `drawBalanza`, `drawEstanteria`
  y `bloque` devuelven su caja.
- **Una cosa ancha (una balanza, una estantería, una pantalla) y una persona a la vez:** no caben las dos a media
  pantalla una al lado de otra. Elige una de estas tres:
  1. **La cámara viaja:** empieza cerrada en la cosa (z 2 o más) en su palabra y se abre hasta la persona que reacciona
     (o al revés). Es la mejor para 1 o 2 planos.
  2. **La persona detrás:** la cosa delante, abajo y entera; la persona detrás y más arriba, asomando por encima
     (detrás de una mesa: `primerPlano({ detras })`; detrás de una balanza: dibújala antes que la balanza y que no la
     cruce la barra por la cara).
  3. **La persona en primer término, cortada a propósito:** de cintura arriba, en un lado (x 150 a 350), de espaldas o
     de tres cuartos, mirando a la cosa que está al fondo y entera. Nunca en la columna x > 950.
- **Una pantalla que es el plano:** `oficina({ pantallaAncho: 560 })` o una `drawPantalla` propia grande; la cámara a la
  pantalla con `camaraPara(S)` y quien la usa entra en el plano siguiente o en el viaje de la cámara.

### Transiciones

El `tr` del plano que se va: `'whip'` (el barrido, la firma del look: en casi cada cambio de sitio), `'cut'` (un golpe,
un remate), `'zoom'` (entrar en un detalle: una pantalla, una etiqueta, una cara), `'iris'` (una vez por vídeo como
mucho, para un final o un «y entonces») y `'sigue'` (el mismo sitio partido en dos planos). Antes de cualquier salida,
la acción ha terminado y la imagen reposa 0,15 a 0,3 s.

### Las expresiones cuentan la historia

La cara cambia en la palabra que la provoca, no antes: `cara: t < palabra('multa') ? 'normal' : 'miedo'`. Un cambio de
cara va con algo más: un `signo`, un `empujon` de la cámara o un pequeño salto (`squash`). Corazones para el cariño,
gotas (`sweat`) para el apuro, estrellas (`estrellasMareo`) para el golpe, `nubeNegra` para el fastidio.

## Las piezas

Todas en coordenadas del mundo (1080 × 1920 de base). Lo que hay de cada una, con su dibujo, en `muestras.jpg`.

| Tipo de ingrediente | Archivo | Piezas |
|---|---|---|
| Luz | `luz.js` | `drawSky`, `drawSun`, `halo`, `haz`, `manchaLuz`, `tinte`, `oscuridad`; y en `sitios.js`, `ventana`, `foco` |
| Formas base | `formas.js` | `sombra`, `ladoSombra`, `pinta`, `brillo`, `bloque`, `cilindro`, `bola`, `grosor` |
| Personas | `gente.js`, `cuerpo.js` | `persona`, `REPARTO`, `PELOS`, `CARAS`/`cara`, `caraEn`, `POSES`, `mezclaPose`, `hacia`, `dondeMano`, `enMano`, `cabeza` |
| Sitios | `sitios.js` | `habitacion`, `salon`, `cocina`, `oficina`, `laboratorio`, `escenario`, `calle`, `campo`, `primerPlano`, `fondoRayos` |
| Cosas comunes | `cosas.js` | `drawCaja`, `drawMesa`, `drawSilla`, `drawSofa`, `drawLamparaPie`, `drawPlanta`, `drawCuadro`, `drawPuerta`, `drawArbol`, `drawFrasco`, `drawMoneda`, `drawPilaMonedas`, `drawBillete`, `drawEtiqueta`, `drawBalanza` (con `{ brazo, plato }`), `drawMovil`, `drawPortatil`, `drawPantalla`, `drawTeclado`, `drawTaza`, `drawLibro`, `drawReloj`, `drawBombilla`, `drawCoche`, `drawCasa` |
| Muebles, herramientas y descanso | `cosas.js` | `drawEstanteria` (se monta: `laterales`, `baldas`, `libros`, `torcido`), `drawTabla` (una pieza suelta), `drawTornillo`, `drawMartillo`, `drawDestornillador`, `drawLlaveAllen` (estas tres, para `enMano`), `drawCama`, `drawTumbona` |
| El paso del tiempo | `cosas.js` | `drawCalendario` (hojas que caen, `texto`, `marca`), `drawReloj` (horas que giran) |
| Pantallas | `interfaz.js` | `app`, `boton`, `cursor`, `notificacion`, `progreso`, `renglones`, `tarjeta`, `interruptor`, `icono`, `consola` (terminal con su orden corta y legible), `lista` (tareas que se marcan solas) |
| Agua y líquidos | `efectos.js`, `formas.js` | `drawGota` (con cara), `salpicadura`, `superficie` (la ola de un líquido), `cilindro({ vidrio, lleno })` |
| Cifras | `esquemas.js`, `cosas.js`, `efectos.js` | `cifra`, `rotulo`, `drawBarras`, `drawMedidor`, `drawTermometro`, `tarta`, `pictograma` |
| Flechas y procesos | `esquemas.js`, `efectos.js` | `flecha`, `flechaPlana`, `pasos`, `recorrido`, `lupa` |
| Efectos | `efectos.js`, `lib.js`, `cuerpo.js` | `corazones`, `signo`, `emanata`, `lineasVelocidad`, `bocadillo`, `onda`, `impacto`, `estrellasMareo`, `zzz`, `nubeNegra`, `sello`, `confeti`, `fogonazo`, `tembleque`; en `lib.js`: `puff`, `burst`, `star5`, `sweat`; en `cuerpo.js`: `sparkle(ctx, x, y, r, a)` (r el radio, **a la opacidad de 0 a 1, no el tiempo**) |
| Manos y poses de ayuda | `gente.js` | `hacia`, `apoya`, `llega`, `cercaDe`, `hombro`, `ALCANCE`, `POSES.tumbado`, `POSES.recostado` |
| Tiempo y cámara | `camara.js`, `lib.js` | `applyCam`, `camara`, `golpe`, `conGolpes`, `empujon`, `palabra`, `finPalabra`, `frase`, `aparece`, `seVa`, `vive`, `tramo`, `kf`, `ease`, `easeOut`, `backOut`, `elastic`, `shake`, `rng`; para encuadrar: `vista`, `aPantalla`, `camaraPara` |

Los sitios devuelven `{ base, fuga }` (y `oficina`, además, `pantalla`; `oficina({ pantallaAncho })` la agranda). `drawPantalla` devuelve el rectángulo de su
pantalla; `bloque`, el de su frente; `recorrido`, dónde va el viajero; `drawBalanza`, dónde quedan los platos.

## Cómo se dibuja algo nuevo

El kit no tiene casi nada de ningún tema, y está bien: lo de un vídeo se dibuja en ese vídeo, en `video/escena/propio.js`
(añádelo a `index.html` antes de `words.js`), con estos pasos. Ejemplos de tres temas distintos: una lavadora, una
tarjeta de crédito, un pulmón.

1. **Redúcelo a formas base.** Mira la cosa de verdad y quédate con su silueta: una lavadora es un `bloque` blanco con
   un círculo delante; una tarjeta, un `rrect` plano con un rectángulo dorado (el chip); un pulmón, dos `pinta` con
   forma de judía rosa. Si tiene más de 5 o 6 partes, sobra detalle.
2. **Ponle su base y su tamaño.** Una función `drawLavadora(ctx, x, y, s, o = {})` con (x, y) en el centro de su base y
   sus medidas comparadas con el monigote (una lavadora, 0,45 s de alto; una tarjeta en la mano, 0,08 s; un pulmón
   explicado, media pantalla, aunque de verdad sea pequeño: se exagera lo que es el tema).
3. **Aplica la receta:** `sombra` en el suelo, `pinta` (o `bloque`, `cilindro`, `bola`) con un color de `VIVOS`, el lado
   de sombra a la derecha, un `brillo` si es liso y el contorno con `grosor`. Los detalles de delante (botones, una
   ventana, un logotipo inventado) van en `frente` del bloque, recortados.
4. **Dale un parámetro que se mueva:** lo que la cosa hace en el vídeo, de 0 a 1 o con `t`: la lavadora gira el tambor
   (`giro: t * 6`), la tarjeta brilla al pagar (`halo` con `aparece(t, palabra('pago'))`), el pulmón se hincha
   (`escala: 1 + .06 * Math.sin(t * 3)`).
5. **Si es un sitio,** empieza por `habitacion` (o `calle`, `campo`) con su ventana o su foco y pon encima cosas de
   `cosas.js` y las tuyas: un banco es una `habitacion` con un mostrador (`bloque` largo), una `drawPantalla` y una
   planta; un hospital, `laboratorio` con la pared menta y una camilla hecha con `drawMesa`.
6. **Si es una persona concreta** (una médica, un repartidor, una clienta), es el reparto con su ropa:
   `{ ...REPARTO.experta, cols: PAL.teal }`. Un uniforme es un color de camiseta y un gorro, nada más.
7. **Si es algo abstracto** (un virus, una idea, un dato), conviértelo en un objeto con cara: una `bola` con
   `caraEn(ctx, x, y, r * .8, 'enfado', t)` encima (la cara del monigote, sobre lo que quieras), o en un
   proceso con `pasos` en una pizarra, o en un `pictograma` de gente.
8. **Míralo a tamaño de móvil** (`node motor/ver.mjs <proyecto> 2.4`, y la hoja con `--fps 2`): si no se reconoce en la
   hoja pequeña, quita detalle y engorda el contorno. Si sirve para cualquier vídeo, propón llevarlo al kit con su
   muestra en `muestras.js`.

## Los subtítulos

Los pone la carpeta con el aspecto de este look (`"estilo": "monigotes"` en `guion.json`, modo `monigotes` de
`motor/lib/subtitulos.mjs`): Poppins Bold, blancos con contorno oscuro, de 1 o 2 palabras, en minúscula, sin signos, a un
70 % de la altura (y de 1250 a 1420). La escena se dibuja sin los suyos. Nada importante (una cara, una cifra) en esa
franja.

## Los pasos (lo propio de este look, dentro de los de METODO.md)

**Un clip corto** (una prueba de 5 s, un hook, dos frases): uno o dos planos, uno por frase, sin plan de 10 a 14
planos. Cada plano tiene que contar su frase solo con el dibujo: si se quita el subtítulo, se sigue entendiendo qué
pasa. Lo demás de esta lista vale igual.

1. **La idea y los datos,** como en METODO. Busca **quién hace qué**: cada idea del tema tiene que poder contarse con
   alguien que actúa y reacciona.
2. **El guion,** de 110 a 130 palabras para 35 a 40 s, una idea por frase. Si una frase solo se puede ilustrar con
   texto, se reescribe.
3. **La voz,** como en METODO.
4. **El plan** (`plan.md`): un sitio por idea, quién sale, qué hace, qué cara pone y en qué palabra, cómo se sale. De
   10 a 14 planos, casi todos de 2 a 4 s. Apunta qué piezas faltan y haz primero esas, en `propio.js`.
5. **El hook primero:** dos ideas de primer segundo, en plena acción desde el fotograma 0.
6. **Dibujar el resto,** plano a plano, mirando cada uno con `ver.mjs`.
7. **Revisar en movimiento** (`ver.mjs corte N`, `ver.mjs palabra X`, `revisar.mjs`); lo que se deje, en `notas.md`.
8. **El sonido:** un efecto por cada golpe, aparición o cambio de cara; la música, `jugueton` por debajo.
9. **El render,** con `--hilos 3` si el Mac va justo.

## Lo que no puede faltar

- Un sitio entero de fondo en cada plano, con una luz que se ve. Nunca un monigote sobre un color plano (salvo
  `fondoRayos`, como mucho en un plano).
- Gente haciendo cosas: cada plano tiene a alguien que actúa. Una cosa sola es una diapositiva.
- La receta en cada cosa: sombra de contacto, lado de sombra, contorno de tinta y, si es lisa, brillo.
- La cosa principal llena media pantalla.
- Plano cerrado: quien protagoniza, 900 px o más en pantalla; la cosa principal, entera; poca pared vacía.
- Sin subtítulo, el dibujo cuenta la frase: lo que dice la voz se ve hacer.
- Las caras cambian en su palabra, y la acción de cada plano empieza y acaba dentro de él.
- Las caras y lo importante fuera de la franja de subtítulos y dentro de lo que deja ver Instagram (x de 100 a 950,
  y de 270 a 1440; la columna x > 950 está tapada desde y 1050). Los pies pueden quedar debajo; la cabeza, nunca en la
  franja.
- Las cifras, con su fuente en `idea.md`, y en pantalla las mismas que dice la voz.
- La cámara en marcha en todos los planos y un barrido en casi cada cambio de sitio.

## Lo que ya ha fallado

- **Poses que cruzan el cuerpo:** un `ik` con la mano en el lado contrario pone los brazos en cruz. Las manos van a su
  lado; para abrazar algo, `bend: 1` con x pequeña.
- **La mano detrás de la cabeza:** la cabeza se dibuja después de los brazos. Una mano a la altura de la cara tiene que
  quedar fuera del círculo de la cabeza (radio 0,19 s).
- **Un efecto en coordenadas de pantalla dentro de un plano con cámara:** se queda quieto mientras el mundo se mueve.
  Dentro de `draw`, todo en coordenadas del mundo; `fogonazo` y `oscuridad` son las únicas que van a pantalla.
- **Un signo o un rótulo encima de una cabeza que lo tapa:** ponlo con `cabeza(o)` y súbelo 0,3 s más.
- **Texto con letra de otra fuente:** la Poppins se carga con la página; lo que se dibuje en un lienzo aparte arriba del
  archivo sale con otra letra. Los textos, dentro de `draw`.
- **Un objeto pequeño que no se lee:** una grulla de papel con líneas finas parecía un garabato. Lo pequeño, grueso y con
  relleno; míralo en la hoja de `ver.mjs`, no en el fotograma grande.
- **Una interfaz con letra de verdad:** renglones de 20 px de texto real no se leen en un móvil y parecen una captura.
  Usa `renglones` (manchas) y un solo rótulo grande con lo que importa.
- **Un `'cut'` con todo en marcha:** si algo se mueve justo antes y justo después del corte, se ve como un salto. Antes
  de un corte, todo reposa; si el cambio va en movimiento, `'whip'`.
- **Un cambio de pose de golpe** (de apretar a celebrar en un fotograma) es un salto: `mezclaPose` en 0,25 s.
- **Lo que llega en la última palabra antes de un barrido** no da tiempo a leerse: ponlo en la palabra de la cifra.
- **Encuadres abiertos y vacíos** (primeras pruebas): gente de s 800 a z 1,1 en medio de una pared lisa o un cielo, y
  todo pequeño. Plano cerrado (ver «El encuadre»): s × z de 900 px o más y nada de pared vacía.
- **La persona casi fuera de cuadro:** una cámara a z 2,5 sobre una pantalla dejó media cara y un brazo en el borde. Si la
  cámara se mete en una cosa, o la persona sale entera (2/3 dentro) o no sale; compruébalo con `vista(cam)`.
- **Una cosa ancha cortada y cruzando a la persona:** una balanza con un plato fuera del borde y su barra por delante de
  la bata. La cosa ancha, entera con `camaraPara(caja)`; la persona, a un lado o detrás sin solaparse con ella.
- **El tema que no se ve:** «montar un mueble» con una estantería que aparece sola y alguien que mira. Lo que dice la
  voz se ve hacer: las piezas en el suelo, la llave en la mano, el mueble que sube parte a parte.
- **Un final que no cuenta la frase:** «el programa hace el resto» con un portátil en un parque y una cinta de rayas. La
  causa y el efecto, en el mismo cuadro: la pantalla trabaja sola (`lista` que se marca, `progreso`) y la persona
  descansa al lado. Nada de atrezo que se lea como otra cosa (una cinta de rayas es un precinto de obra).
- **Un subtítulo encima de lo que actúa:** el teclado y la tecla que se pulsa quedaron detrás del subtítulo. La acción,
  por encima de y 1250 en pantalla.
- **Una hoja semitransparente sobre otras cosas:** parece un error de capas. Lo que vuela o se va es opaco y con su
  contorno; para que desaparezca, sale del cuadro o se encoge, no se vuelve transparente.
- **Algo cortado por el borde de arriba en el primer fotograma** (un cubito que cae): lo que entra, entra desde dentro
  del cuadro o desde fuera en movimiento, nunca quieto y cortado.
- **El tema metido en el kit:** el súper, la estantería y la subasta del primer vídeo vivían en la plantilla y cada
  vídeo nuevo los arrastraba. Lo de un tema va en `propio.js` del vídeo o en `ejemplo/<tema>/`.

## Mirar lo que se dibuja

```
node motor/ver.mjs <proyecto> planos           el principio, el medio y el final de cada plano
node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2  una hoja de fotogramas
node motor/ver.mjs <proyecto> 12.4             un fotograma grande
node motor/ver.mjs <proyecto> frase 5          una frase entera
node motor/ver.mjs <proyecto> palabra mitad    alrededor de una palabra, a 30 fps
node motor/ver.mjs <proyecto> corte 3          una salida, a 30 fps
node motor/revisar.mjs <proyecto>              los avisos de todo el vídeo
node estilos/monigotes/muestras.mjs            la hoja de piezas del kit
```

Cada una deja un `.jpg` en `revisar/`: ábrelo siempre. Lo que hay que buscar está en `METODO.md`, paso 7.

## Cuando el motor no tiene lo que necesitas

- **Una cosa o un sitio:** se dibuja en `propio.js` del vídeo con «Cómo se dibuja algo nuevo». No se toca la plantilla
  para un solo vídeo.
- **Una pose:** se escribe como las de `POSES` (`{ arms: { L: [a1, a2], R: { ik: [x, y], bend } }, legs }`) o con
  `hacia` para llevar una mano a un punto.
- **Un peinado o un gorro:** `PELOS.nombre = { detras(ctx, hx, hy, hr, lw, o) {}, delante(...) {} }` en `propio.js`,
  en unidades de la cabeza (radio `hr`).
- **Una transición que no está** (un fundido, una cortinilla): no se añade a `main.js` desde un vídeo. Se resuelve
  dentro de los planos (el plano que llega empieza con `oscuridad` que se va, o con un `fogonazo`) y se anota en
  `notas.md` como propuesta para el kit.
- **Algo que este look no sabe contar** (un mapa con calles de verdad, una gráfica con muchos datos exactos, una escena
  en 3D): no lo fuerces. Cuéntalo con gente y una cifra grande, o usa otro look del catálogo para ese vídeo.
- **Si la pieza vale para cualquier tema,** se propone para el kit: su función en el archivo que toca, su muestra en
  `muestras.js`, `muestras.jpg` rehecha y su fila en «Las piezas».

## Licencia

El motor canvas lleva código con licencia MIT (de animation-skills); su aviso está en `LICENCIA-animation-skills.txt`, en
esta carpeta, y se queda siempre con él.
