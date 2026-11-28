# Riso

## 1. Qué es

Una lámina impresa en una risógrafo. Cada fotograma es una hoja de papel crema que pasa por **tres tintas planas**
(turquesa, rosa fluorescente y amarillo); todos los demás colores salen de montarlas (coral, verde, azul tinta y un
oscuro verde oliva que hace de negro). Todo es **trama de puntos** que crecen con el tono, cada tinta un poco **fuera
de registro** (flecos de color en los bordes), con **grano**: faltas de tinta y fibras del papel. Se mueve **a doses**
(12 dibujos por segundo), como la fuente. Vale para cualquier tema: dinero, una app, un hábito, una casa, una planta.

```
+--------------------------------+   y 0
|  (lo tapa Instagram)           |
|:::::::::::::::::. . . . . . . .|   FONDO: campo a sangre con degradado (14 px, los puntos menguan)
|::: ( sol ) ::::. . [rótulo] . .|   + horizonte o pared con ventana: la capa lejana
|.._||_.__.._||__.__.____._____..|
|..|  | |  |    LA COSA     |....|   MEDIO: lo que se cuenta, del 55 al 70 % del ancho,
|..|  |_|__|   (60-70 %)    |....|   apoyado en la línea de suelo (y 1150 a 1290)
|______________________________  |
|//////[ tarjeta de pie ]/////// |   y 1315 a 1425: el subtítulo (por debajo del suelo)
|/ * ///////////////////////// */|   PRIMER TÉRMINO: suelo con textura que gana tinta y
|/**/////// (y 1440) ////////***/|   cosas cortadas por el borde (planta, caja, cajones)
+--------------------------------+   y 1920
```

Esa es UNA composición (la escena de tres términos). Hay cinco más en la sección 5: ningún vídeo usa la misma en
todos sus planos.

## 2. Cómo encaja en la carpeta

**Aviso: este look es una ESCENA, no un lienzo.** `METODO.md` y `guia/dibujar.md` explican el sistema de lienzo
(`video/planos/01-x.js`, `desde`, `entrada`, `dibuja(g, t)`, `k.mira`, `k.vidrio`...): aquí NO se usa. De ellos vale
el método (guion, tiempos, mirar lo que se dibuja); el dibujo se hace con los planos de `src/shots.js` y el kit de
abajo. Y la regla general de que el subtítulo va ARRIBA (y 318 a 482) tampoco vale aquí: en riso el subtítulo va
ABAJO (y 1315 a 1425) y la franja de arriba es para dibujar (sección 6).

- `estilo.json`: `{ "tipo": "escena", "plantilla": "motor" }`. `nuevo.mjs` copia `motor/` entero a `video/escena/`.
- `motor/index.html` + `motor/escena.json` (1080 × 1920) + `motor/src/`:
  - `main.js`: el montaje (no se toca). Busca el plano, pone su cámara, lo imprime y hace las transiciones.
  - `shots.js`: **los planos del vídeo; se reescribe entero para cada vídeo**. Trae un plano de muestra neutro (una
    cosa grande en una escena de tres términos): es un ejemplo de cómo se apilan las capas, no una plantilla que copiar.
  - el kit: `imprenta.js`, `base.js`, `fondos.js`, `figuras.js`, `personas.js`, `pantallas.js`, `rotulos.js`, `camara.js`.
- `subtitulos.mjs`: la tarjeta de pie del look (la pone la carpeta, no el plano).
- `muestras.mjs` + `muestras/piezas.js` hacen `muestras.jpg` (todas las piezas con su nombre).
- `LICENCIA-animate.txt`: la imprenta adapta código MIT de animate (cth9191); se queda siempre al lado.

**El contrato de un plano** (en `shots.js`, `export const SHOTS = [...]`):

```js
{ nombre: 'cocina', start: 0, end: v.frase(2).corte, tr: 'iris', iris: [540, 900],
  camara: acerca([560, 1000], 1.0, 1.12),
  dibuja(lt, t, u) {
    hoja();                                                   // 1. papel limpio
    cielo(TONO.cielo, TONO.melocoton, { y0: 300, y1: 1300,    // 2. el campo a sangre (trama gruesa)
      luz: () => resplandor(700, 900, 460) });                //    la luz va DENTRO del campo
    impreso(TRAMA.mundo, { shapes: true }, () => {            // 3. las cosas, en una capa de trama media
      suelo(1320, TONO.menta);
      persona(320, 1340, 760, { ropa: TONO.turquesa, cara: 'feliz', brazos: [0.2, 1.4] });
    });
    finHoja();                                                // 4. la hoja al fotograma
    encima([380, 480, 980, 640], () => etiqueta('tu idea', 680, 560, 84, { s: salta(lt, 1.6) }));  // 5. lo que flota
  } }
```

- `start` / `end`: segundos del vídeo. Con voz: `v.t('palabra')`, `v.frase(2).corte` (el corte llega 0,22 s antes de su
  palabra), o `cuando('palabra', 1.2)` (con un segundo de reserva). `v` y `cuando` salen de `camara.js`.
- `dibuja(lt, t, u)`: `lt` es el segundo dentro del plano, `u` va de 0 a 1 a lo largo del plano. Todo sale de ahí:
  nada se guarda de un fotograma al siguiente. El azar, siempre con `azar('clave')`.
- `tr`: cómo se sale al plano siguiente: `'cut'`, `'iris'` (el nuevo se abre en un círculo con borde de pincel
  turquesa, centrado en el `iris` del plano nuevo), `'hoja'` (la hoja nueva sube desde abajo como el papel en la máquina)
  o `'sigue'` (el mismo sitio partido en dos planos). `motor/revisar.mjs` llama «barrido» en su resumen a cualquier
  entrada que no sea corte: en este look, ese «barrido» es el iris o la hoja.
- `camara`: `quieta(x, y, z)`, `acerca([x, y], z0, z1)`, `aleja(...)`, `paneo([x0, y0], [x1, y1], z)`,
  `claves([[0, {x, y, z}], [1.5, {...}]])` o una función `(lt, u) => ({ x, y, z })`. Se le suman `empujon(lt, t0)` en z
  y `golpe(lt, t0)` en x, y.

## 3. El lenguaje visual

**Lo único que manda: nada se pinta, todo se imprime.** Un plano dice cuánta tinta va en cada sitio; la imprenta hace
el resto (puntos, ángulos, mezcla, desregistro, desgaste).

### Paleta y luz

- **Papel** crema (241,5; 235,5; 226,5). Es el blanco del look: brillos, ojos, juntas, letras sobre oscuro son papel
  **calado** (`{}`), nunca tinta blanca.
- **Tres tintas**: turquesa (54, 137, 171), rosa fluorescente (220, 68, 160), amarillo (238, 222, 30). Un tono es
  `{ turquesa, rosa, amarillo }` de 0 a 1. Los nombrados están en `TONO`: `oscuro` (las tres a 1, el negro del look),
  `coral` (rosa + amarillo), `verde` (turquesa + amarillo), `azul` (turquesa + rosa, el azul tinta), `naranja`,
  `melocoton`, `cielo`, `lila`, `oliva`, `oxido`, `piel`, `pielOscura`, `gris`, `menta`, `chicle`, `limon`, `marino`.
  `oscurece(t)` da la cara de sombra de un objeto y `aclara(t)` la de luz. `tonosDe('#e07a2f')` convierte un color
  cualquiera a lo más parecido que pueden imprimir las tres tintas.
- **Tono 1 sale lleno** (sin puntos); **de 0,1 a 0,9 sale en puntos**. Para que se vea la trama, las superficies grandes
  de color van entre 0,3 y 0,85; lo pequeño y las letras, a 1.
- **Lo claro (hielo, papel, cristal, nieve, una hoja) va de 0 a 0,2 y entonces se funde con el papel y con otra cosa
  clara.** Lleva SIEMPRE un contorno oscuro (`contorno: TONO.azul` en `bloque`, el contorno de `cristal` y `vaso`) o
  se separa por tono: sobre un fondo medio (0,4 a 0,6), nunca sobre otro claro.
- **Nada grande es liso**: `campo` lleva por defecto un degradado (la tinta baja un 40 % hacia abajo: los puntos
  menguan), `rayos` y `franjas` pierden tinta al alejarse, `suelo` gana tinta hacia abajo y `pared` hacia arriba. Un
  fondo plano a pantalla llena vibra y parece de otro look: `degrada: 0` solo si hay un motivo.
- **La luz** no es un brillo: es una plancha que sube sin borde (`resplandor(x, y, r, { amarillo: 0.7 })`), siempre en
  la capa del campo (opción `luz`). Sombra de objetos: un óvalo plano turquesa + rosa (`sombra()`). Nada de desenfoques.
- **Sin negro puro, sin blanco puro, sin degradados lisos de RGB, sin `ctx.filter`, sin sombras difuminadas.**

### Trama, trazo y textura

- Ángulos de la trama: turquesa 15°, rosa 75°, amarillo 45° (hacen muaré donde se montan, como en una impresión).
- **Una capa, una trama**: `TRAMA.campo` 14 px para el fondo lejano (cielo, pared, horizonte, ventana), `TRAMA.mundo`
  10,8 px para las cosas de un plano, `TRAMA.fina` 7 px para rótulos y piezas pequeñas, `TRAMA.gorda` 26 px para la
  lupa. Lo lejano en `TRAMA.campo` y lo cercano en `TRAMA.mundo`: el cambio de tamaño de punto es la profundidad. La
  trama va pegada al dibujo: si la cámara se acerca, los puntos crecen con él.
- **El papel se ve**: manchas de pasta, fibras y motas en todo lo que queda sin tinta (ya lo hace la imprenta).
- **Desregistro**: rosa (+4, −3) y amarillo (−3, +4) respecto al turquesa, con ±0,3 px que cambia en cada paso. Los
  bordes oscuros y azules sacan fleco rosa por un lado y amarillo por el otro.
- **Desgaste**: el 0,6 % de los píxeles pierde una tinta; `motas(...)` cala puntitos de color en un oscuro grande.
- **Rellenos calan, líneas se sobreimprimen**: `relleno()` tapa lo de debajo; `trazo()` suma su tinta (un trazo
  turquesa sobre amarillo sale verde). Para que una línea tape, `knock: true`. Un relleno con `{ over: true }` suma
  su tinta sin tapar (un velo, el agua sobre lo que hay dentro del vaso); con `{ hueco: true }` no entra en la máscara
  (deja ver las capas de debajo). Una capa entera `{ sobre: true }` se multiplica sobre todo lo ya impreso.
- **El trazo** es una cinta de pincel con presión: `rough` 0,15 es pincel; 0,45 a 0,55 es el borde de pincel seco que
  lleva todo lo redondo (`borde`, `aro`). Todo contorno se corta a mano (`aMano(P, clave)`): tiembla en cada paso.

### Letra

- **Nunito 900** (redonda y gorda, como la de la fuente) para etiquetas, tarjetas, botones y casi todo.
- **Anton** para titulares de cartel y cifras enormes (`titular`, `cifra`), con su eco desplazado en otra tinta.
- **JetBrains Mono** pequeña para marcas de imprenta y terminal (`codigo`, `marcas({ texto })`).
- Las letras se imprimen en tinta llena y salen con flecos. Texto en pantalla: 44 px como mínimo; cifras de 180 px arriba.
- En minúscula y pocas palabras: el rótulo nombra, no explica (lo explica la voz).

### Personas

`persona()`: cabeza redonda con ojos de papel y pupila oscura, mejillas rosas, ropa de un solo tono con su lado de
sombra y un brillo de papel, brazos y piernas como cintas, zapatos oscuros. Cinco peinados, cinco caras, dos pieles.
Para lo que siente sin ser persona (una idea, un dato, una app, una célula): `bicho()`, la judía de tinta de la fuente.

### Objetos

Planos, de frente o en 2,5D muy simple, con la receta de `figuras.js` (silueta cortada a mano en un tono, cara de
sombra con `oscurece`, brillo de papel calado arriba a la izquierda, detalles en oscuro, borde de pincel en lo
redondo, sombra plana debajo).

### Fondos

Siempre un **campo a sangre** (`campo`, `cielo`, `franjas`, `rayos`) que cubre más que el fotograma (la cámara puede
alejarse) y, encima, **una capa lejana** con lo que da profundidad: `horizonte` (dos siluetas de ciudad, colinas o
árboles, una clara detrás y otra oscura delante), o una `pared` con su textura (`juntas`: ladrillo, rayas de papel
pintado, baldosa) y un `ventanal` que deja ver el cielo de fuera. Luego la capa de las cosas con `shapes: true`. El
suelo lleva su línea oscura y juntas (`baldosa`, `tablas`, `ladrillo`) y gana tinta hacia abajo: **el tercio de abajo
del fotograma nunca queda liso ni vacío**. Dos planos seguidos no repiten el mismo tono de campo.

### Cámara

Siempre en marcha, suave y lenta: un acercamiento del 5 al 15 % por plano (`acerca`), un paneo que sigue a lo que se
mueve (`paneo`) o claves en las palabras. Un `empujon` de zoom en la palabra fuerte y un `golpe` cuando algo cae. La
cámara también va a doses: avanza a saltitos con el dibujo. Sin giro de cámara (si algo tiene que girar, gira su capa
con `T.rot`).

### Transiciones

`iris` (la firma del look, cuatro pasos: 170, 420, 680 px y pantalla llena, con borde de pincel turquesa), `hoja` (el
papel nuevo sube desde abajo con su canto impreso) y el corte seco. Un iris cada dos o tres planos, no en todos.

## 4. Las piezas del kit

Todas en `motor/src/`, todas en `muestras.jpg`. Coordenadas del mundo 1080 × 1920; `(x, y)` es el punto donde la cosa
toca el suelo, salvo lo que flota (bola, moneda, nube, sol, iconos), que va por su centro.

| Ingrediente | Archivo | Piezas |
|---|---|---|
| La imprenta | `imprenta.js` | `hoja`, `finHoja`, `capa` (opciones `full`, `shapes`, `auto`, `sobre`, `box`, `T`), `imprime`, `impreso`, `relleno` (`over`, `hueco`, `mask`, `rule`), `trazo`, `letras`, `anchoLetras`, `borde`, `aro`, `motas`, `recorta`/`suelta`, `girado`/`estira`, `lin`/`rad`/`funde` (degradados de tono), caminos `circ`, `elip`, `poli`, `curvo`, `rect`, `rred`, `aMano`, `cajaPts`, `anilloPts`; `TONO`, `TINTAS`, `TRAMA`, `oscurece`, `aclara`, `tonosDe`, `tinta` |
| Cuentas y tiempo | `base.js` | `azar`, `clamp`, `lerp`, `tramo`, `curva`, `entra`, `salta`, `oscila`, `elipsePts`, `arcoPts`, `rrectPts`, `mueve`, `trozo`, `puntoEn`, `tiembla`, `suaviza` |
| Fondos | `fondos.js` | `campo`, `cielo`, `franjas`, `rayos` (su propia capa, con degradado); `suelo`, `pared`, `juntas`, `horizonte`, `ventanal`, `resplandor`, `marcas`, `confeti` (dentro de una capa) |
| Formas y objetos | `figuras.js` | `sombra`, `brilloArco`, `brilloLinea`, `bola`, `bloque` (`caras`, `cristal`, `contorno`, `brillo`), `cilindro`, `placa`, `cristal`; modelos: `planta`, `taza`, `mesa`, `casa`, `moneda`, `nube`, `sol`, `arbol`, `humo`, `vaso`, `engranaje`, `hucha`, `herramienta` |
| Personas | `personas.js` | `persona`, `busto` (primer plano con cuello y hombros), `cabeza`, `mano`, `bicho` |
| Pantallas e interfaz | `pantallas.js` | `movil`, `portatil`, `ventana`, `terminal`, `teclado`, `tecla`, `filas`, `boton`, `cursor`, `burbuja`, `icono` (9 tipos, signo calado sobre su círculo), `carga`, `codigo` |
| Rótulos, cifras y signos | `rotulos.js` | `etiqueta`, `tarjeta`, `titular`, `cifra`, `sello`, `flecha`, `proceso`, `barras`, `quesito`, `subraya`, `encima`, `lupa` |
| Cámara y voz | `camara.js` | `v`, `cuando`, `quieta`, `acerca`, `aleja`, `paneo`, `claves`, `empujon`, `golpe` |

## 5. Componer un plano

Lo que más ha fallado en este look no es el dibujo, es la composición: un objeto suelto centrado a media altura, un
rótulo encima y el tercio de abajo vacío parece una pieza del kit sobre un fondo, no una lámina impresa. Reglas:

1. **Tres términos o una cosa que llena.** Fondo (campo con degradado + horizonte o pared con ventana, en `TRAMA.campo`),
   medio (lo que se cuenta) y primer término (algo cortado por el borde: planta, caja, cajones, libros, monedas).
2. **El protagonista grande**: del 55 al 70 % del ancho, o media pantalla de alto. Si se ve pequeño, acércate (cámara o
   tamaño), no añadas rótulos.
3. **La línea de suelo entre y 1150 y 1290**, por encima del subtítulo. Por debajo, suelo con textura y primer término.
4. **Cada plano una composición distinta** de estas seis, y ningún vídeo repite la misma en todos sus planos:
   - **Escena de tres términos**: la del dibujo de la sección 1 (una cocina, una calle, un escritorio).
   - **Primer plano**: `busto()` grande (r 220 a 300), con lo que importa detrás, en la capa lejana.
   - **Cenital**: el suelo o la mesa vistos desde arriba, a sangre (`relleno` grande + `juntas`), con las cosas
     repartidas y manos que entran por un borde. Bueno para montar, cocinar, ordenar, comparar piezas.
   - **La cosa llena la pantalla**: una tecla, una moneda, una pieza a tamaño enorme, cortada por los bordes, con
     `rayos` o `franjas` detrás. Bueno para el momento fuerte (pulsar, caer, romperse).
   - **Dos cosas comparadas**: una balanza, dos columnas, antes y después lado a lado; el mismo tamaño para las dos.
   - **La lupa**: la escena detrás y un círculo delante que enseña lo pequeño con la trama gorda.
5. **Un tramo quieto es un fallo**: si durante más de un segundo solo cambia una cifra o un rótulo, falta movimiento.
   Que lo grande reaccione a cada golpe (`estira` para aplastar y estirar, `girado` para inclinar o volcar), que llueva
   lo que se cuenta, que la cámara empuje en la palabra fuerte, que lo de fondo también viva (engranajes, humo, rayos).
6. **El rótulo es para lo que el subtítulo NO dice** (un dato, el nombre de una pieza, «0 °C», «mío»). Nunca repitas la
   palabra que ya está en la tarjeta de abajo.

### Cómo se ve algo a través de otra cosa (cristal, agua, una ventana)

- **Recortar a una forma**: `recorta(camino)` ... `suelta()` (dentro de una capa): todo lo que se dibuje entre medias
  queda dentro de la forma. Así se pinta el líquido dentro del vaso o el paisaje dentro de una ventana:
  `recorta(rect(x0, y0, w, h)); horizonte(...); sol(...); suelta();` (es lo que hace `ventanal({ fuera })`).
- **Un cristal**: `cristal(P, clave)` es un velo de tinta con contorno oscuro y brillos de papel; su interior es un
  hueco y deja ver las capas de debajo. Lo que va DENTRO (un cubito, un pez) se dibuja antes, en la misma capa.
- **Un vaso con algo dentro**: `vaso(x, y, w, h, { nivel, liquido, dentro: (sup, ancho) => ... })`. Lo de dentro se
  dibuja antes del agua y el agua lo tiñe por debajo de la superficie (`sup`); lo que flota se coloca con `sup`.
- **Un cubo de algo claro** (hielo, azúcar, una caja blanca): `bloque(..., { caras: { tapa, lado }, contorno:
  TONO.azul })`; con `cristal: true` sus caras se sobreimprimen y se ve lo de detrás.
- **Teñir de verdad lo de debajo** (una sombra de color, un filtro, un agua sobre un fondo de otra capa): una capa
  `impreso(TRAMA.mundo, { sobre: true }, () => ...)`.

### Cómo se tuerce, cae o engorda algo

`girado(x, y, ang, () => { ...el dibujo entero... })` gira todo lo que se dibuje dentro alrededor de (x, y) (la
esquina de abajo de una estantería que se tuerce, el pie de algo que cae). `estira(x, y, sx, sy, fn)` lo aplasta y lo
estira desde su base (una hucha que engorda, un bote que rebota). La trama no gira: sigue siendo la de la hoja.

## 5 bis. Cómo se dibuja algo nuevo

Ejemplos de cosas que el kit no trae: una bicicleta, un frigorífico, una tarjeta de crédito, una vaca, un camión, un
cerebro, una factura. Siempre los mismos pasos:

Para lo muy común ya hay modelos que copiar: `vaso`, `engranaje`, `hucha`, `herramienta`, `teclado`/`tecla`,
`terminal`, `busto`. El resto:

1. **Descomponlo en formas base.** Un frigorífico es un `bloque` alto con dos `placa` de puerta y un tirador en
   `trazo`. Un camión, dos `bloque` y dos `bola` oscuras de ruedas. Una tarjeta de crédito, una `placa` con esquinas
   romas, una franja oscura y `filas` de números. Una vaca, una `bola` estirada (`elip`) con manchas en `oscuro` y la
   cabeza de `cabeza()` sin pelo. Un cerebro, una `bola` rosa con `trazo` de papel calado haciendo las curvas.
2. **Elige dos o tres tonos de `TONO`** y comprueba que el objeto se separa del campo: si el campo es cálido
   (melocotón, limón, chicle), el objeto frío (turquesa, azul, verde, menta) o al revés.
3. **Silueta cortada a mano**: `relleno(aMano(puntos, 'clave'), tono)`. Nunca `rect` en lo grande (sale de regla).
4. **Volumen sin luz**: la cara de sombra con `oscurece(tono)` en el lado derecho o abajo; la tapa con `aclara(tono)`.
5. **Brillo de papel**: `brilloLinea` o `brilloArco` arriba a la izquierda, calado.
6. **Detalles en oscuro** (ruedas, tiradores, pupilas, rayas), calados (`knock: true`), y `motas` si el oscuro es grande.
7. **Borde de pincel** en lo redondo: `borde(P, 'clave', { tones: oscurece(tono, 0.4), double: false })`.
8. **Sombra plana** debajo con `sombra(x, y, ancho)`.
9. **Que se mueva**: algo de él cambia con `lt` (una rueda que gira con `mueve(P, x, y, lt * 3)`, una puerta que se
   abre con `entra(lt, 0.8)`, humo con `humo()`). Si no se mueve, al menos la cámara.
10. **Mételo en una función** arriba de `shots.js` (`function frigorifico(x, y, tam, o) { ... }`) para usarlo igual en
    todos los planos. Si sirve para cualquier vídeo, propón añadirlo al kit (en el informe), no lo metas en el kit.
11. **Míralo grande** (`ver.mjs <proyecto> 2.4`) y compara con `muestras.jpg`: si no parece de la misma hoja, revisa
    tonos (¿se ven puntos?), contorno (¿tiembla?) y brillo (¿hay papel?).

Para **datos**: `cifra` (enorme, que cuenta con `u`), `barras`, `quesito`, `subraya`. Para **procesos**: `proceso` o
`flecha` entre cosas. Para **software**: `ventana`, `movil`, `portatil` con `filas`, `boton`, `cursor`, `codigo`.
Para **lo pequeño**: `lupa` (se ven los puntos gordos: es el momento más «riso» de todos).

## 6. Los subtítulos

**Aquí el subtítulo va ABAJO**, no arriba como dicen `METODO.md` y `guia/dibujar.md` para el resto de estilos (su
franja y 318 a 482 no aplica: arriba se dibuja). `subtitulos.mjs`: una tarjeta de papel con borde de pincel turquesa
centrada en y 1370 (de y 1315 a 1425, justo encima de lo que tapa Instagram y por debajo de la línea de suelo), letras
Nunito 900 azul tinta con flecos rosa y amarillo, de 1 a 3 palabras, en minúscula y sin signos. Cada palabra sale de
golpe, en su color pleno, al decirse; la palabra clave de la frase (`clave` en `guion.json`) va en rosa. La tarjeta
sale entera y se va de golpe (nunca se ve a medias), y **la última del vídeo se queda hasta el final**.
No dibujes nada importante entre y 1300 y 1440 de x 130 a 950 (barras, cifras, la base de lo protagonista): ahí va
suelo, textura o primer término.

## 7. Lo que no puede faltar

- El papel crema y las tres tintas; ningún color fuera de ellas.
- Un campo a sangre en todos los planos, y trama visible (tonos entre 0,3 y 0,85 en lo grande).
- Al menos una sobreimpresión por plano (coral, verde, azul tinta u oscuro) y flecos en los bordes oscuros.
- Brillos, ojos y juntas de papel calado.
- La cosa principal grande (del 55 al 70 % del ancho) y algo que se mueve siempre, a doses.
- Tres términos (o una cosa que llena) y el tercio de abajo con suelo, textura o primer término.
- Degradados en los fondos grandes (los puntos crecen y menguan) y la textura del papel.
- Un rótulo impreso solo cuando dice algo que el subtítulo no dice, en `encima(...)` para que vaya con trama fina.

## Lo que ya ha fallado

Lo que vio el revisor en los primeros cuatro clips (hielo, ahorro, mueble, terminal) y ya está arreglado en el look:

- **Composición de plantilla**: siempre un objeto centrado a media altura, rótulo arriba y el 35-40 % de abajo vacío.
  Ahora: sección 5 (tres términos, seis composiciones, suelo a y 1150-1290, primer término).
- **Trama uniforme y gorda en fondos enormes** (vibra, se ve plano). Ahora: `TRAMA.campo` 14 px, degradado por defecto
  en `campo`, `rayos`, `franjas` y `suelo`, textura de papel visible.
- **Tramos quietos** (una hucha que solo cambia la cifra, una red de moléculas que no se mueve en 3 s). Sección 5,
  regla 5.
- **Lo claro sobre lo claro** (un cubito delante de un vaso) desaparece: contorno oscuro (sección 3).
- **Lo que se explica, mal dibujado**: el cubito sumergido cuando lo que se cuenta es que flota. Lo que dice la frase
  tiene que verse literalmente (un tercio fuera del agua, una estantería de verdad torcida, una moneda que cae).
- **Subtítulo que se desvanece al final o sale gris**: arreglado en `subtitulos.mjs` (ver sección 6).
- **Subtítulo encima de lo importante** (la base de la estantería, una barra de progreso): el subtítulo bajó a y 1370
  y lo protagonista se apoya por encima de y 1290.
- **Rótulos que repiten el subtítulo** («hielo», «agua», «al día»): el rótulo es para lo que no se dice.
- **`icono('corazon')` con fondo** salía rosa sobre rosa (una bola): ahora el signo va calado en papel.
- **`cuando('El')` encontró el primer «el»** de la frase anterior y el plano se quedó sin tiempo: `cuando` busca la
  primera vez que suena la palabra. Para una palabra repetida, usa otra palabra única de la frase o `v.t(palabra, n)`.
- **La puerta tarda más de 600 s** con cuatro clips y a veces su proceso no termina: lánzala en segundo plano con la
  salida a un archivo (`node _lab/herramientas/puerta.mjs riso > puerta.log 2>&1`) y mira `pruebas/informe.json`.

- **El resplandor en la capa de las cosas** salió como un círculo crema que tapaba el cielo: con `shapes: true` todo
  relleno entra en la máscara. La luz va en la opción `luz` del campo.
- **Cambiar el kit y no ver el cambio**: `nuevo.mjs` copia el motor al proyecto; lo que cambies en `estilos/riso/motor`
  no llega a un proyecto ya creado (o se copia a mano o se rehace el proyecto).
- **Superficies a tono 1** (un bloque rosa lleno) salen planas, sin puntos: parecen de otro look. Bajar a 0,8.
- **Un `getImageData` sin `willReadFrequently`** hace la imprenta lenta; los lienzos del kit ya lo llevan.
- Una petición a `/escena/voz.js` que no existe (la hoja de muestras) rompe la carga: `muestras.mjs` sirve una voz vacía.
- Texto en mono pequeño por encima de y 300: lo tapa Instagram y la puerta lo marca.

## 8. Mirar lo que se dibuja

```
node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2     la hoja de fotogramas
node motor/ver.mjs <proyecto> 2.4                 un fotograma grande (mira los puntos y los flecos)
node motor/revisar.mjs <proyecto>                 frases, cortes y avisos (texto tapado, quietud)
node motor/render.mjs <proyecto> --borrador       el clip
node estilos/riso/muestras.mjs --solo bola        una pieza del kit en grande
```

Cada fotograma cuesta de 0,2 a 0,4 s (una pasada por píxel por capa); como el dibujo va a doses, solo se imprimen 12
fotogramas por segundo de vídeo. No pongas más de tres capas a pantalla completa en un plano: lo pequeño, con `box`
(`impreso(TRAMA.fina, { shapes: true, box: [x0, y0, x1, y1] }, ...)`) o con `encima`.

## 9. Cuando el motor no tiene lo que necesitas

- **Una cosa**: dibújala con las formas base (paso 5) en `shots.js`. No copies piezas del ejemplo de otro look.
- **Un color que no está en `TONO`**: escribe sus tonos a mano (`{ turquesa: 0.2, rosa: 0.6, amarillo: 0.9 }`) o usa
  `tonosDe('#hex')`; nunca un `fillStyle` RGB directo.
- **Un efecto que no existe** (un brillo que late, una ola, una explosión): constrúyelo con `relleno`, `trazo` y `lt`
  dentro de una capa; la imprenta lo pasa a puntos sola.
- **Una foto o una imagen de verdad**: el look no las usa; se redibuja la cosa con formas planas.
- **Algo en 3D de verdad o mucho texto**: este no es tu look (mira `estilos/LEEME.md`).
- Si echas en falta una pieza que valdría para cualquier tema, dilo en `notas.md` del vídeo para añadirla al kit.
