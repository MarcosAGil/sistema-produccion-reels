# Serigrafía

## 1. Qué es

Un cartel serigrafiado que se imprime delante de la cámara. Cada plano es una hoja de **papel crema** sobre la que caen
**de 4 a 6 tintas planas y opacas**, una por pasada, que tapan del todo lo de debajo. No hay líneas: el borde de una cosa
es donde acaba su tinta. **No hay degradados**: los cielos y las sombras son **bandas** (una tinta lisa, rayas de la
siguiente que engordan, la siguiente lisa). Cada tinta cae **un poco fuera de registro** (de 1,6 a 3 px), y donde una
forma tapa a otra queda una **media luna de papel**. La letra es **condensada y enorme**, como la de un cartel. Lo nuevo
entra siempre con una **pasada de rasqueta** (lineal, con su cordón de tinta); nada se desvanece.

```
+--------------------------------+   y 0
|  (lo tapa Instagram)           |
|================================|   CIELO EN BANDAS (claro → cielo) con estrellas de papel
|   T I T U L A R      ( ( o ) ) |   titular de cartel impreso en el cielo; sol con anillos de papel
|--------------------------------|
|  /\  /\/\   lejos (claro)      |   LEJOS: sierra, colinas o ciudad, la tinta más clara
| /  \/    \______  ____         |
|      |  LA COSA  |   medio     |   MEDIO: lo que se cuenta, del 50 al 70 % del ancho,
|      |  (acento) |             |   apoyado en la línea de suelo (y 1100 a 1290)
|______|__________|______________|
|   cerca: suelo en bandas, oscuro|   CERCA: lo más oscuro (suelo, siluetas de primer término)
| [ TIRA DEL SUBTÍTULO ]          |   y 1316 a 1420: la tira impresa del subtítulo
+--------------------------------+   y 1920
```

Esa es UNA composición (el cartel de paisaje). Hay cinco más en la sección 5: ningún vídeo usa la misma en todos sus
planos. Vale para cualquier tema: una entrega, un ahorro, una app, una cocina, un hábito, un mecanismo.

## 2. Cómo encaja en la carpeta

**Aviso: este look es una ESCENA, no un lienzo.** `METODO.md` y `guia/dibujar.md` explican el sistema de lienzo
(`video/planos/01-x.js`, `k.mira`...): aquí NO se usa. De ellos vale el método (guion, tiempos, mirar lo que se dibuja);
el dibujo se hace en `src/shots.js` con el kit. La regla general de subtítulo arriba tampoco vale: aquí la tira va
ABAJO (y 1316 a 1420) y arriba se imprime el titular (sección 6).

- `estilo.json`: `{ "tipo": "escena", "plantilla": "motor" }`. `nuevo.mjs` copia `motor/` entero a `video/escena/`.
- `motor/index.html` + `motor/escena.json` (1080 × 1920) + `motor/src/`:
  - `main.js`: el montaje (no se toca). Pone la paleta y la cámara de cada plano, el papel, dibuja, pone la textura del
    papel y hace las transiciones.
  - `shots.js`: **los planos del vídeo; se reescribe entero para cada vídeo**. Trae UN plano neutro y comentado que
    enseña el orden (fondo, cosa principal, rótulo, sello). No es un tema: se borra.
  - `kit.js`: junta todo el kit en un import (`import * as K from './kit.js'`). Las piezas están en `base.js`,
    `imprenta.js`, `fondos.js`, `figuras.js`, `personas.js`, `pantallas.js`, `rotulos.js` y `camara.js`.
  - `fonts/`: Anton, Montserrat Bold y JetBrains Mono, con sus licencias OFL.
- `subtitulos.mjs`: la tira impresa del subtítulo (la pone la carpeta, no el plano).
- `muestras.mjs` + `muestras/piezas.js` hacen `muestras.jpg` (todas las piezas con su nombre).
- No hay `ejemplo/`: el look es nuevo y no tiene vídeo de ejemplo.

**El contrato de un plano** (en `shots.js`, `export const SHOTS = [...]`):

```js
import * as K from './kit.js';
const { v, cuando, TI } = K;                // TI: las tintas de la paleta del plano (se rellenan solas)
const tPrecio = cuando('precio', 2.1);      // el segundo de una palabra (o 2,1 s sin voz)

{ nombre: 'precio', start: v.frase(2).inicio - 0.22, end: v.duracion + 1,
  paleta: 'desierto',                        // noche, alba, puerto, invierno, bosque, desierto, verbena
  camara: K.acerca([540, 900], 1, 1.1),
  tr: 'silueta',                             // cómo se pasa al SIGUIENTE
  dibuja(g, lt, T, t, c) {
    K.rayos(g, 540, 900, TI.claro, TI.cielo, { giro: lt * 0.1 });
    K.pasada(g, K.tira(t, tPrecio - 0.3, 0.4), [100, 700, 980, 1150],
      () => K.cifra(g, 19, 540, 920, { tam: 320, despues: '€' }), { color: TI.acento });
  } }
```

- `start` / `end`: segundos del vídeo. El corte llega 0,22 s antes de la palabra de la frase nueva.
- `dibuja(g, lt, T, t, c)`: `g` ya tiene el papel y la cámara puestos; `lt` es el segundo dentro del plano, `T` lo
  que dura, `t` el segundo del vídeo y `c` la cámara del fotograma (para `aPantalla`). Todo sale de ahí: nada se guarda
  de un fotograma al siguiente. El azar, siempre con `azar('clave')`.
- `paleta`: una de `PALETAS` (o un objeto con `papel, claro, cielo, lejos, medio, cerca, acento`).
- `camara`: `quieta`, `acerca`, `aleja`, `paneo`, `claves` o una función `(lt, u) => ({ x, y, z, r })`; se le suman
  `empujon(lt, t0)` en z y `golpe(lt, t0)` en x, y.
- `tr`: `'rasqueta'` (por defecto: una rasqueta ancha cruza en diagonal en 0,4 s y deja impreso el plano nuevo detrás),
  `'silueta'` (una silueta oscura de copas cruza la pantalla; el cambio pasa cuando la tapa, 0,5 s), `'sigue'` (el
  mismo sitio en dos planos) o `'corte'` (solo con motivo). `revisar.mjs` llama «barrido» a lo que no es corte.

## 3. El lenguaje visual

**Lo que manda: nada se pinta, todo se imprime.** Una cosa es una o varias tintas planas sobre caminos (`Path2D`), en
el orden en que se imprimirían: de lejos a cerca, de lo grande a lo pequeño, la información al final.

### Paleta y luz

- **Una paleta por plano, de 4 a 6 tintas más el papel**, cada tinta con un papel fijo: `claro` (cielo claro, pared),
  `cielo` (cielo hondo y sus bandas), `lejos`, `medio` (lo que se cuenta), `cerca` (lo más oscuro: primer término,
  siluetas, la banda de información, el texto sobre claro) y `acento` (UNA cosa: el sol, la ruta, la cifra clave, el
  botón, el producto).
- Las siete paletas (`imprenta.js`): `noche` (azul marino #1b2452, primer término #0e1427, acento mostaza #efb842),
  `alba` (melocotón #f6cf9a, salmón #ec9a70, malva #9c7ea6, verde mar #3e7078, acento rojo #e24a36), `puerto` (claro
  #d9e6e6, azul #82b3c6, arena #d6c29c, azul hondo #2f6c8c, acento #e9573c), `invierno` (grises azulados, acento
  #f2b134), `bosque` (verdes, acento naranja #ef8a2b), `desierto` (ocres y tierra, acento turquesa #2a8f9b), `verbena`
  (rosa, rojo coral, azules, acento amarillo #ffd23f). El papel va de #ede2c6 a #f4e9d2.
- **Los valores van de lejos (claro) a cerca (oscuro).** La profundidad es el valor de la tinta, nunca un desenfoque.
- **El papel es un color**: lo sin imprimir es lo más brillante del cartel. Úsalo para el haz de una lámpara, un camino,
  la nieve, los anillos del sol, las estrellas, los brillos, el signo de un icono, el texto sobre oscuro.
- **El acento es raro**: una sola cosa por plano. Si todo es acento, nada lo es.
- **La luz son caras planas**: `paso(tinta, -1)` da la cara de luz (la misma tinta rebajada hacia el papel, un 32 %) y
  `paso(tinta, 1)` la de sombra (cargada hacia `cerca`, un 38 %). Cuentan como su tinta. La luz entra por arriba a la
  izquierda: la cara de luz arriba o a la izquierda, la de sombra abajo o a la derecha.
- **El texto se elige por contraste**: `legible(fondo)` devuelve la tinta de la paleta que mejor se lee encima (4,5:1).
- **Una serie es una plantilla con otra paleta**: dos planos con el mismo dibujo y otra paleta cuentan un cambio (el día
  y la noche, verano e invierno, tres colores de un producto). Es la «re-entintada».

### Material, trazo y textura

- `tinta(g, camino, color)`: opaca, con **registro** (cada tinta su desplazamiento fijo, de 1,6 a 3 px de pantalla),
  **hueco** (debajo se cala papel sin registro: sale la media luna) y **canto** (2,4 px de luz arriba a la izquierda y
  de sombra abajo a la derecha: el grosor de la tinta).
- **Sin trazos**: nunca `stroke`. Un brazo, un cable o una carretera son `P.cinta(puntos, grosor)`, un relleno.
- **Bandas, no degradados**: `bandas(g, caja, A, B, { n, desde, hasta })`. Las rayas empiezan finas (7 % del paso) y
  acaban llenas.
- **Papel con textura**: `acabado()` (lo pone main.js) multiplica un moteado con fibras al 55 % y pone poros de papel al
  55 %, que solo se ven sobre la tinta. Va pegado al papel: con la cámara crece y se mueve.
- `registro(k)`: multiplica el registro de lo que se imprima después (5 o 6: las capas sueltas; 1: encajan). Para el
  momento del «encaje» antes de un dato clave (con un `golpe` de cámara). Vuelve a 1 solo en cada plano.

### Letra

- **Anton** (condensada) para titulares y cifras (`titular`, `cifra`, valores de `ficha` y `banda`): mayúsculas, un
  poco espaciadas (3 % del tamaño). Titular de 130 a 230 px; cifra de 180 a 340 px.
- **Montserrat Bold** para rótulos (`etiqueta`): mayúsculas espaciadas (12 % del tamaño), 44 px como poco.
- **JetBrains Mono** solo para código y terminal (`codigo`).
- El titular se imprime **en el cielo**, arriba (y 350 a 600). Pocas palabras: el rótulo nombra, la voz explica.

### Personas

Siluetas en tintas planas: cabeza redonda con su media cara de sombra, pelo de una pieza (`corto`, `largo`, `mono`,
`gorra`, `calvo`), torso trapecio con su banda de sombra, brazos y piernas como cintas, zapatos en `cerca`. Sin cara
en cuerpo entero; el `busto` lleva ojos y boca mínimos en `cerca` (o `cara: false` para silueta pura). La piel es una
tinta de la paleta (`claro` por defecto): en una paleta fría la persona sale azul, como en un cartel nocturno.

### Objetos

Formas base con caras planas: `caja` (frente, tapa clara, lado oscuro), `cilindro` (bandas de luz y sombra), `bola`
(media luna de sombra, casquete de luz y un brillo de papel), `placa`. Siempre de frente o en 2,5D sencilla. Una sombra
plana (`sombra`) debajo, nunca difuminada.

### Fondos

Siempre a sangre y más grandes que el fotograma. Un fondo tiene de dos a cuatro términos que se oscurecen al acercarse:
`cielo` (bandas + `estrellas`) o `pared`; lejos `sierra`, `colinas` o `ciudad`; medio la cosa; cerca `suelo` (bandas
hacia `cerca`) o una silueta cortada por el borde. `rayos` para el momento fuerte. `mesa` para lo cenital. Dos planos
seguidos no repiten fondo y paleta a la vez.

### Cámara

Siempre en marcha y lenta (un 5 a 15 % de zoom por plano). Lo que tiene sentido aquí: **acompañar** a lo que se
imprime (`paneo`), **cenital quieto** sobre la hoja entera (`quieta` con `mesa`), **alejarse de golpe** cuando algo
queda impreso (`aleja`), **empujar** hacia la banda de información o la cifra (`acerca` + `empujon`), un `golpe` cuando
el registro encaja o cae un sello. El giro, como mucho 0,03 rad.

### Transiciones

`rasqueta` (la firma: el plano nuevo se imprime detrás de una rasqueta en diagonal, con un cordón de tres tintas de la
paleta nueva), `silueta` (pasar al siguiente cartel por detrás de un primer término oscuro), `sigue`. Sin fundidos y
casi sin cortes secos.

## 4. Las piezas del kit

Todas en `motor/src/`, todas en `muestras.jpg`. Coordenadas del dibujo 1080 × 1920; `(x, y)` es donde la cosa toca el
suelo, salvo lo que flota (bola, moneda, nube, iconos, sol), que va por su centro.

| Ingrediente | Archivo | Piezas |
|---|---|---|
| Tiempo, azar, color | `base.js` | `tira` (lineal, para pasadas), `avance`, `curva`, `deGolpe`, `prensa`, `flota`, `pulso`, `escalon`, `azar`, `al`, `ruido`, `mezcla`, `contraste`, `luz`, `limita`, `lerp` |
| La imprenta | `imprenta.js` | `PALETAS`, `TI`, `usa`, `legible`, `paso`, `registro`, `hoja`, `tinta`, `cala`, `letras`, `mide`, `pasada` (con rasqueta y fuente partida), `bandas`, `acabado`, `bastidor`; caminos `P.rect`, `rred`, `circulo`, `elipse`, `anillo`, `sector`, `poli`, `curva`, `cinta`, `junta` |
| Fondos | `fondos.js` | `cielo`, `estrellas`, `sol`, `rayos`, `sierra`, `colinas`, `ciudad`, `agua`, `suelo`, `camino`, `pared`, `ventanal`, `mesa` |
| Formas y objetos | `figuras.js` | `sombra`, `caja`, `cilindro`, `bola`, `placa`; modelos: `pino`, `arbol`, `casa`, `taza`, `planta`, `moneda`, `lampara`, `nube` |
| Personas | `personas.js` | `persona` (quieta, andando, señalando, con algo en la mano), `busto`, `mano` (señala, abierta, pulsa) |
| Pantallas e interfaz | `pantallas.js` | `movil`, `portatil`, `ventana` (con `contenido`), `filas`, `boton`, `cursor`, `barra`, `icono` (si, no, mas, play, alerta, estrella, corazon, reloj, casa, rayo), `codigo` |
| Rótulos, cifras y signos | `rotulos.js` | `titular`, `etiqueta`, `cifra`, `ficha`, `banda`, `flecha`, `ruta`, `proceso`, `barras`, `quesito`, `sello`, `foco`, `subraya` |
| Cámara y voz | `camara.js` | `v`, `cuando`, `cam`, `quieta`, `acerca`, `aleja`, `paneo`, `claves`, `empujon`, `golpe`, `aPantalla`, `enPantalla` |

## 5. Componer un plano

1. **El primer fotograma ya dice dónde estamos**: el fondo sale impreso desde el inicio del plano; lo que entra con
   pasada es la cosa y la información.
2. **Orden de impresión** = orden de lectura: fondo, términos de lejos a cerca, la cosa, el rótulo, el dato. Cada cosa
   nueva entra con `pasada(g, tira(t, t0, d), caja, fn)` en su palabra (de 0,25 a 0,7 s, lineal), o de golpe con
   `deGolpe` + `prensa` si es un sello o un icono.
3. **La cosa principal grande**: del 50 al 70 % del ancho, apoyada en la línea de suelo (y 1100 a 1290).
4. **Seis composiciones**; cada plano otra:
   - **Cartel de paisaje**: el dibujo de la sección 1 (una calle, un almacén, un campo, una cocina vista de frente).
   - **Primer plano**: un `busto` grande (r 200 a 260) sobre `rayos` o una pared con ventana.
   - **Cenital**: `mesa` a sangre, las cosas repartidas, manos que entran por un borde, una `ruta` que las une.
   - **La cifra es el cartel**: una `cifra` enorme impresa en el cielo, con `foco` o `rayos` detrás y una `banda` abajo.
   - **La ficha**: el dibujo a un lado y una `ficha` oscura con tres datos que se imprimen de uno en uno.
   - **Serie re-entintada**: la misma geometría en dos o tres paletas (un plano cada una, o una `pasada` de
     `bandas` que cambia la paleta de una parte).
5. **Un tramo quieto es un fallo**: si durante más de 1 s solo cambia un rótulo, falta una pasada, una persona que anda
   (`anda: lt * 9`), un sol que respira (`latido: t`), agua que corre, un `empujon` de cámara.
6. **El rótulo es para lo que el subtítulo no dice** (un nombre, un dato, una fecha), nunca la misma palabra.

## 5 bis. Cómo se dibuja algo nuevo

Ejemplos que el kit no trae: una bicicleta, una nevera, una tarjeta de crédito, un camión, una vaca, un cerebro, un
grifo, un avión, un sofá, una factura. Siempre los mismos pasos:

1. **Descomponlo en formas base y cintas.** Una nevera: `caja` alta (prof 40) con dos `placa` de puerta y un tirador
   `P.cinta`. Un camión: una `caja` larga, otra corta delante y dos `bola` en `cerca` de ruedas con un círculo de papel
   calado. Una tarjeta de crédito: `placa` con `r` 18, una franja `cerca` y `filas`. Un sofá: tres `P.rred` (respaldo,
   asiento, brazos) con su cara de luz arriba. Una vaca: `P.elipse` con manchas en `cerca` y patas `P.cinta`. Un
   cerebro: una `bola` con `P.cinta` de papel haciendo las curvas. Una factura: `placa` de papel con `filas` y un `sello`.
2. **Asigna tintas por papel**, de la paleta del plano: la cosa en `medio` o en `acento` si es LA cosa; sus detalles en
   `cerca`; lo brillante en papel. Comprueba que se separa del fondo por valor (claro sobre oscuro o al revés).
3. **Silueta primero**: un camino (`P.poli`, `P.curva`, `P.rred`) relleno con `tinta`. Nada de `stroke`.
4. **Volumen con caras planas**: la cara de sombra con `paso(c, 1)` a la derecha o abajo (recortada con
   `g.save(); g.clip(camino); ...; g.restore()`), la de luz con `paso(c, -1)` arriba a la izquierda. Si es redondo,
   bandas (como `cilindro`) o media luna (como `bola`).
5. **Detalles en `cerca` y brillos de papel** (`cala` o `tinta(..., TI.papel)`).
6. **Sombra plana** debajo con `sombra(x, y, ancho)`.
7. **Que se imprima**: entra con una `pasada` en su palabra; después algo de él se mueve con `lt` (una rueda que gira,
   una puerta que se abre con `avance`, un vapor de `P.cinta` de papel).
8. **Mételo en una función** arriba de `shots.js` (`function nevera(g, x, y, alto, o) { ... }`) para usarlo igual en
   todos los planos. Si sirve para cualquier vídeo, dilo en `notas.md` para el kit; no lo metas tú en el kit.
9. **Míralo grande** (`ver.mjs <proyecto> 2.4`) junto a `muestras.jpg`: ¿se ven el canto y la media luna de papel?
   ¿hay papel en algún sitio? ¿el acento está en una sola cosa?

Para **datos**: `cifra` (que cuenta con `u`), `barras`, `quesito`, `ficha`, `banda`. Para **procesos**: `proceso`,
`ruta`, `flecha`. Para **software**: `movil`, `portatil`, `ventana` con `filas`, `boton`, `cursor`, `icono`, `codigo`.
Para **lugares**: `cielo`, `sierra`, `colinas`, `ciudad`, `agua`, `camino`.

## 6. Los subtítulos

`subtitulos.mjs`: una **tira impresa** abajo (centro en y 1368, de y 1316 a 1420): una franja de tinta azul noche
(#151b30) que entra con una pasada de 0,16 s y borde rasgado, con un filo mostaza abajo. Las palabras en Anton mayúscula
color papel, cada una estampada de golpe al decirse, con un eco oscuro de registro; la palabra clave en mostaza. De 1 a 3
palabras; la última tira se queda hasta el final. **No dibujes nada importante entre y 1300 y 1440**: ahí va suelo.

## 7. Lo que no puede faltar

- Papel crema con su textura y de 4 a 6 tintas planas de la paleta del plano.
- Bordes duros, sin una sola línea; registro movido y canto en lo impreso.
- Bandas en los fondos grandes; ningún degradado, desenfoque, sombra difuminada ni transparencia.
- Papel como color en algún sitio de cada plano (brillo, haz, camino, anillo, estrella, signo).
- El acento en una sola cosa; valores de claro (lejos) a oscuro (cerca).
- Lo nuevo entra con una pasada de rasqueta o de golpe; nunca un fundido.
- Titular de cartel en Anton y rótulos espaciados; 44 px como mínimo.

## Lo que ya ha fallado

- **Guardar `TI` en una constante cuando `usa()` creaba un objeto nuevo**: todos los planos salían en la paleta `noche`.
  Arreglado: `TI` es siempre el mismo objeto; `const { TI } = K` funciona.
- **Dos piezas con el mismo nombre** en archivos distintos (`ventana` de fondo y de interfaz, `sello` de tiempo y de
  goma) desaparecían del `import * as K`: ahora son `ventanal`, `ventana`, `deGolpe` y `sello`. Una pieza nueva no puede
  repetir nombre.
- **Las caras de luz saltaban de color** (una bola azul con brillo rojo) cuando el paso de luz era la tinta vecina de la
  paleta: ahora `paso` rebaja o carga la misma tinta.
- **La bola con un anillo de luz** parecía un ojo: ahora casquete y un brillo de papel.
- **La piel del mismo color que el fondo** (`claro` sobre `claro`) hace desaparecer manos y caras: pon la persona sobre
  otra tinta o dale `piel: TI.lejos`.
- **Las rayas de las bandas todas iguales** parecían un estampado: empiezan finas (7 %) y crecen.
- `nuevo.mjs` copia el motor al proyecto: lo que cambies en `estilos/serigrafia/motor` no llega a un proyecto ya creado.

## 8. Mirar lo que se dibuja

```
node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2     la hoja de fotogramas
node motor/ver.mjs <proyecto> 2.4                 un fotograma grande (mira el canto, el registro, el papel)
node motor/revisar.mjs <proyecto>                 frases, cortes y avisos
node motor/render.mjs <proyecto> --borrador       el clip
node estilos/serigrafia/muestras.mjs --solo caja  una pieza del kit en grande
```

Cada `tinta` con canto hace tres recortes: un plano normal (100 a 300 tintas) cuesta poco. Si un plano tiene miles de
piezas (estrellas, ventanas), júntalas en un camino (`P.junta` o un `Path2D` con varios `arc`) y una sola `tinta`.

## 9. Cuando el motor no tiene lo que necesitas

- **Una cosa**: dibújala con las formas base (sección 5 bis) en `shots.js`. No copies piezas del ejemplo de otro look.
- **Un color que no está**: elige otra paleta de `PALETAS` o pasa un objeto propio a `paleta` (las siete claves, de 4
  a 6 tintas distintas). Nunca un `fillStyle` suelto en mitad de un dibujo.
- **Un efecto que no existe** (una explosión, una ola, humo): fórmalo con caminos y `lt`, en tintas planas y bandas.
- **Una foto o una captura**: el look no las usa; se redibuja la cosa con formas planas.
- **3D de verdad, mucho texto o caras con expresión fina**: este no es tu look (mira `estilos/LEEME.md`).
- Si echas en falta una pieza que valdría para cualquier tema, dilo en `notas.md` del vídeo para añadirla al kit.
