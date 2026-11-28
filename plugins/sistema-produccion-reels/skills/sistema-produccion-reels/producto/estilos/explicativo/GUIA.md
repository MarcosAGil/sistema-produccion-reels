# Explicativo: mundo dibujado con luz y volumen

## 1. Qué es

El look por defecto de la carpeta. Cada vídeo construye su propio mundo en un lienzo 2D (con cámara 3D si hace
falta), y todo en ese mundo está **iluminado**: fondos oscuros con profundidad, objetos con su lado de luz y su lado
de sombra, textura encima, bordes de luz y brillos que se suman. Colores vivos sobre oscuro, cosas grandes, nada plano.
Sirve para el espacio, una cocina, un salón, un móvil o una cifra de dinero: cambia el sitio, nunca la luz.

```
┌──────────────────────┐   y 0
│   (Instagram tapa)   │
│  subtítulo de la casa│   y 318-482: subtítulos arriba (nada importante detrás)
│                      │
│     ·  resplandor ·  │   fondo oscuro con la luz que lo ilumina
│    ┌────────────┐    │
│    │ LA COSA,   │    │   la cosa principal: media pantalla o más, con luz, sombra y textura
│    │ grande     │ ✦  │   brillos sumados, flecha de luz o cifra
│    └────────────┘    │
│ ░░ sombra en suelo ░ │
│        viñeta        │   y 1440: Instagram tapa por debajo
└──────────────────────┘
```

Ejemplos del producto: `ejemplo/estrella-verde/` (espacio y una cocina) y `ejemplo/alcohol/` (cerebro, fiesta, un
móvil, sangre). El nivel es ese.

## 2. Cómo encaja en la carpeta

Este look no tiene `estilo.json`: es el que usa `node motor/nuevo.mjs "<la idea>"` cuando no se dice estilo. Sus
piezas no están en esta carpeta sino en el kit de la casa:

```
motor/kit/            el kit (import * as k from "#kit"): SOLO ingredientes
  base.js camara.js   vectores, tiempo, azar con semilla, cámara 3D
  luz.js texturas.js  brillos, fogonazos, haces, rayos; ruido, red, manchas
  materiales.js       vidrio, reflejo, metal, superficie
  volumen.js          formas base con luz: pinta, bloque, bola, cilindro, caja, sombraSuelo, tonos
  escenario.js        sitios: ambiente, habitacion, mesa, bokeh, motas, vineta, velo, cámara 2D, capa
  personas.js         persona, cabeza, POSES, pose(), andar()
  objetos.js          modelos de objeto de casa: taza, lampara, planta, cajaCarton
  pantallas.js        movil, portatil, fondoPantalla, panel, lineasTexto, boton, barraProgreso, puntero
  cifras.js           cifra, cuenta, columnas, anillo, moneda, fichaDato
  flechas.js          camino, flecha, puntoEn, nodo
  texto.js            pastilla, etiqueta
  cielo.js cuerpos.js fuego.js   espacio, cuerpos redondos y fuego (los del primer ejemplo; ver punto 9)
guia/dibujar.md       el oficio general: planos, tiempos de voz, cámara (léelo entero)
estilos/explicativo/
  GUIA.md             esto: las reglas del look
  plantilla/          el plano mínimo y neutro (mundo.js y planos/01-hook.js)
  muestras.jpg        todo lo que el kit dibuja, con su nombre (node motor/muestras.mjs, luego se copia aquí)
  look.json, estandar.json
```

**El contrato de un plano** (detalle en `guia/dibujar.md`): `video/planos/NN-nombre.js` exporta `desde` (una palabra,
un segundo o una función de la voz), `entrada` (`"corte"`, `"sigue"` o `"fundido"`) y `dibuja(g, t)`, que pinta el
fotograma del segundo `t` del vídeo en un lienzo de 1080 × 1920. Lo que comparten varios planos va en `video/mundo.js`.
Todo sale de `t`; el azar, con `k.azar(semilla)`; lo pesado, una vez arriba del archivo.

Para empezar un vídeo nuevo: copia `estilos/explicativo/plantilla/` sobre `video/` (mundo.js y planos/01-hook.js) y
reescribe el plano entero.

## 3. El lenguaje visual

### Paleta y luz
- **Fondo siempre oscuro y con profundidad**, entre `#05060b` (abajo) y `#0c1022` (arriba) para un sitio neutro;
  teñido con el color de su luz. Nunca un color plano: `k.ambiente(g, { luz: [x, y], tinte, fuerza: 0.35-0.5 })`,
  `k.habitacion`, `k.mesa` o `k.fondo` + `k.estrellas`. Luminancia media del fondo por debajo de un 20 %.
- **Una luz principal por vídeo**, siempre de **arriba a la izquierda** (`k.LUZ = { x: -0.55, y: -0.83 }`). Todo el
  kit la usa: no la cambies dentro de un plano. Su color va en `mundo.js` (por ejemplo `"120,150,255"` fría o
  `"255,200,150"` cálida).
- **Una segunda luz de contra, fría o de color**, en el borde contrario: `contraluz: "150,190,255"` en `pinta`,
  `bola` y `persona`. Es lo que despega las cosas del fondo oscuro.
- **Colores vivos para las cosas**, saturados y medios (ni pastel ni negros): azul `#4d8dff`, rojo `#d9483b`,
  verde `#3fa66b`, amarillo `#e8b23a`, violeta `#7f5ad6`. Las luces, de `k.COLORES` (`sodio`, `cian`, `verde`...).
- **Un color para lo invisible o lo que importa**, que no se usa para nada más en el vídeo (el sodio naranja; lo que
  está mal, rojo; el dato que cuenta, `"255,206,110"` oro).
- **La luz se suma** (`"lighter"`): brillos, pantallas encendidas, lámparas, flechas y cifras echan luz sobre lo que
  tienen cerca (`k.aura`, `k.brillo`).

### Materiales y textura
- **Cada objeto, cuatro capas**: degradado según la luz (claro arriba a la izquierda, sombra abajo a la derecha),
  textura encima (`k.red` y `k.manchas` en `"multiply"`, al 15-30 %), su lado de sombra y un **borde de luz** del lado
  iluminado. `k.pinta(g, x, y, w, h, color)` hace las cuatro sobre cualquier camino que traces.
- **Cada cosa apoyada deja sombra**: `k.sombraSuelo(g, x, y, ancho)` (ya la ponen `bloque`, `caja`, `cilindro`,
  `persona`, `planta`).
- Materiales del kit: `k.vidrio` y `k.reflejo` (cristal), `k.metal` (bandas de luz: móviles, tapones, tuberías),
  `k.superficie` (un suelo enorme), `k.causticas` y `k.rayos` (agua o aire espeso), madera en `k.mesa` y el suelo de
  `k.habitacion`.
- Los colores de los objetos, siempre `"#rrggbb"`: `k.tonos(color)` saca su luz y su sombra; `k.mezTono(a, b, u)`
  mezcla dos sin salir del formato.

### Letra
- **Figtree**, la de la casa (ya registrada): 800 para cifras y botones, 700 para etiquetas.
- Texto en la imagen, solo lo que el subtítulo no dice: una cifra (`k.cifra`, 170-260 px), un dato en tarjeta
  (`k.fichaDato`), una etiqueta (`k.etiqueta`, 46 px). Mínimo 44 px; quieto al menos 0,5 s.
- Las cifras, con relleno degradado de blanco a su color y su brillo detrás: nunca texto plano blanco sobre negro.

### Personas
- `k.persona(g, x, y, alto, { pose, cara, mira, piel, ropa, pelo })`: figura de piezas redondas iluminadas, como
  arcilla bajo una lámpara, con cabeza grande (radio 0,115 × alto) para que la cara se lea.
- Alto mínimo **600 px** si es la protagonista; 300-450 px si son varias. Siempre con `contraluz` sobre fondo oscuro.
- Las poses se mezclan en la palabra (`k.pose("quieta", "saluda", u)`); al caminar, `k.andar(t)`. Las caras:
  `sonrie`, `seria`, `sorpresa`, `triste`. Mira hacia lo que se nombra (`mira` de −1 a 1).
- Nadie concreto: varía piel (`k.PIELES`), ropa (`k.ROPAS`) y pelo (`k.PELOS`) entre personas.

### Objetos
- Se construyen con las formas base: `bloque` (cojín, ladrillo, tarjeta gruesa), `bola` (cabeza, fruta, pelota,
  célula), `cilindro` (taza, lata, pila, vaso), `caja` (mueble, paquete, libro, edificio, nevera). `objetos.js` trae
  cuatro modelos hechos así (taza, lámpara, planta, caja de cartón): son el ejemplo de cómo se hace uno nuevo.
- Proporciones de verdad, vistos de tres cuartos (la tapa se ve: `caja` sube su fondo hacia la derecha).

### Fondos y sitios
- Espacio: `k.fondo` + `k.estrellas`. Interior: `k.habitacion(g, t, { ventana, lampara })` (pared, suelo de tablas en
  perspectiva, luz que entra y cae al suelo). De cerca: `k.mesa(g, y)` con los objetos encima. Abstracto (un dato, un
  proceso): `k.ambiente` con `k.bokeh` o `k.motas` detrás.
- Siempre al final, `k.vineta(g, 0.5-0.65)`. Si lo de detrás del subtítulo es claro, `k.velo(g, 0.6)`.

### Pantallas e interfaz
- `k.movil` y `k.portatil` dibujan su pantalla con una función `(c, w, h)` y echan luz alrededor. Dentro:
  `k.fondoPantalla`, `k.panel` (ventana de cristal oscuro con borde de luz), `k.lineasTexto` (texto de mentira),
  `k.boton`, `k.barraProgreso`, `k.puntero`. Sin logos ni nombres de apps reales.
- El móvil protagonista, de 1000-1300 px de alto (casi toda la zona útil).

### Cifras, flechas y procesos
- Una cifra corre hasta su valor: `k.cifra(g, x, y, k.fmt(k.cuenta(t, t0, t1, 0, valor)), { unidad, golpe })`.
  `golpe: k.pulso(t, tPalabra, 0.15)` la hace latir en su palabra.
- Comparar: `k.columnas` (columnas de luz que crecen escalonadas). Una parte de un todo o un tiempo: `k.anillo`.
  Dinero: `k.moneda`.
- Algo que va de un sitio a otro: `k.flecha(g, pts, u, { curva })` (un tubo de luz que se dibuja) o
  `k.camino(..., { pulso })` con lo que viaja encima en `k.puntoEn(pts, u)`. Pasos: `k.nodo` que se enciende.

### Cámara
- Mundo 3D: `k.mira`, `k.ruta`, `k.orbita`, `k.proyecta` (ver `guia/dibujar.md`). Planos 2D: `k.camara2D` con
  `k.vista2D(g, Z, cx, cy)` (zoom y encuadre sin tirones) y `k.sinVista(g)` para volver a la pantalla.
- La cámara solo se mueve cuando la voz lo pide: entra a lo que se nombra, se aleja para ver el conjunto, gira para
  enseñar lo de detrás, baja con lo que cae. Nunca deriva sola ni tiembla. Un empuje lento (zoom de 1 a 1,06 en toda
  la frase) vale para que un plano quieto respire.

### Transiciones
- `"corte"` a otro sitio, 0,22 s antes de la palabra (`v.corte("palabra")`). `"sigue"` para el mismo sitio partido en
  dos archivos. `"fundido"` rara vez. Antes del corte, todo ha acabado y la imagen reposa.
- Para que algo complejo aparezca o se vaya entero: dibújalo en `k.capa()` y ponlo con `globalAlpha`.

## 4. Las piezas, por tipo de ingrediente

Todas en `muestras.jpg`, con su nombre y sus argumentos.

| Ingrediente | Piezas |
|---|---|
| Luz | `brillo`, `aura`, `fogonazo`, `haz`, `rayos`, `halo`, `COLORES`, `LUZ` |
| Textura | `red`, `red2`, `manchas`, `causticas`, `ruido`, `tenir` |
| Formas con volumen | `pinta` (cualquier camino), `bloque`, `bola`, `cilindro`, `caja`, `sombraSuelo`, `tonos`, `mezTono` |
| Materiales | `vidrio`, `reflejo`, `metal`, `superficie` |
| Sitios y fondos | `ambiente`, `habitacion`, `mesa`, `bokeh`, `motas`, `vineta`, `velo`, `fondo`, `estrellas`, `cielo` |
| Personas | `persona`, `cabeza`, `POSES`, `pose`, `andar`, `PIELES`, `ROPAS`, `PELOS` |
| Objetos modelo | `taza`, `lampara`, `planta`, `cajaCarton`, `moneda` |
| Pantallas | `movil`, `portatil`, `fondoPantalla`, `panel`, `lineasTexto`, `boton`, `barraProgreso`, `puntero` |
| Cifras y texto | `cifra`, `cuenta`, `columnas`, `anillo`, `fichaDato`, `pastilla`, `etiqueta`, `fmt` |
| Flechas y procesos | `flecha`, `camino`, `puntoEn`, `nodo` |
| Cámara y tiempo | `mira`, `ruta`, `orbita`, `proyecta`, `deLejosACerca`, `camara2D`, `vista2D`, `sinVista`, `capa`; `tramo`, `suave`, `entra`, `sale`, `pulso`, `claves`, `azar` |
| Espacio y fuego (del primer ejemplo) | `estrella`, `planeta`, `tierra`, `roca`, `galaxia`, `lengua`, `anilloDeLlamas`, `estallido` |

## 5. Cómo se dibuja algo nuevo

Casi siempre el tema trae cosas que el kit no tiene (una bicicleta, un frigorífico, un semáforo, una hoja de
cálculo, un perro). Se hacen así, en `video/mundo.js` si salen en más de un plano:

1. **Mira cómo es de verdad** (proporciones, de qué partes está hecho). Descomponlo en formas base: una nevera es una
   `caja` alta con dos `bloque` de puerta y un tirador de `metal`; una bicicleta, dos aros (arcos gruesos con
   `pinta`), un cuadro de tubos (`miembro` al estilo de `personas.js`: un `redondo` girado y `pinta`); un semáforo, una
   `caja` oscura con tres `bola` que se encienden con `k.brillo`.
2. **Traza cada parte como camino** (`beginPath`, `quadraticCurveTo`, `k.redondo`) y **píntala con `k.pinta`** con su
   color medio `"#rrggbb"`. La luz viene de arriba a la izquierda: no la inventes en otra dirección.
3. **Ordena de atrás a delante** (lo de detrás, el cuerpo, lo de delante) y pon **su sombra en el suelo**
   (`k.sombraSuelo`).
4. **Si se enciende o brilla** (una pantalla, una luz, algo caliente), suma su luz alrededor con `k.aura` o `k.brillo`
   y tiñe el fondo con el mismo color (`k.ambiente({ tinte })`).
5. **Separa del fondo**: `contraluz` de color frío en el borde de la sombra, o un brillo detrás.
6. **Dale vida durante toda la frase**: gira, respira (`1 + 0.03 * Math.sin(t * 2)`), se abre, se llena. Llega en su
   palabra con `k.entra` y se queda quieta al menos 0,5 s.
7. **Mírala a tamaño completo** (`node motor/ver.mjs <proyecto> <segundo>`). Si parece un icono plano, un emoji o una
   pegatina, le falta una de las cuatro capas: degradado, textura, sombra o borde de luz.

Ejemplos de temas que no se parecen:
- **Ahorro**: una `mesa` con una pila de `moneda` que crece, y la `cifra` que corre hasta el total encima.
- **Un mueble que se monta**: `habitacion` con ventana, una `persona` con pose `sujeta` y las piezas como `caja` que
  encajan una a una.
- **Un programa que falla**: un `portatil` cuya pantalla lleva un `panel` con `lineasTexto` y un `boton` rojo que se
  pulsa, y su luz roja sumada en la cara de la `persona` que mira.
- **Un envío**: `nodo` 1, 2, 3 unidos por un `camino` con `pulso`, y una `cajaCarton` que viaja en `puntoEn`.
- **El hielo que flota**: una `bola` o `caja` translúcida con `vidrio` y `reflejo` sobre agua con `causticas` y
  `rayos`.

## 6. Los subtítulos

Los de la casa, arriba (`"arriba"`: y 318 a 482), en Figtree, la palabra que suena en blanco y la clave en su recuadro
azul. Los pone el motor: no se dibujan en los planos. Detrás de ellos no va nada importante; si el fondo es claro,
`k.velo(g, 0.6)`.

## 7. Lo que no puede faltar y lo que ya ha fallado

**Lo que no puede faltar:**
- Un fondo con profundidad y la luz que lo ilumina. Nunca un color plano.
- La cosa principal llena media pantalla o más, con sus cuatro capas (degradado, textura, sombra, borde de luz).
- Una sola dirección de luz en todo el vídeo, y la viñeta al final de cada plano.
- Algo que se mueve durante toda la frase; lo nombrado, quieto al menos 0,5 s.
- Cada plano de un sitio distinto o con otra cámara: dos temas distintos no repiten decorado.

**Lo que ya ha fallado:**
- Objetos con un solo color de relleno: parecen iconos. Se arregla con `k.pinta`.
- Texto blanco plano encima de la imagen repitiendo el subtítulo.
- Cosas pequeñas en medio de un fondo vacío.
- Varias capas transparentándose cada una por su cuenta (un fantasma): usa `k.capa()`.
- Personas con los brazos al revés: en las poses, positivo es hacia la derecha de la imagen.
- Una melena o un objeto en la mano dibujados en el orden equivocado (por delante del cuerpo cuando va detrás).
- Brillos o latidos que cruzan un corte.
- Texto o cifras bajo y 1440, sobre y 270 o en la columna de botones (x > 950 desde y 1050).

## 8. Mirar lo que se dibuja

```
node motor/ver.mjs <proyecto> 2.4                un fotograma grande
node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2    una hoja de fotogramas
node motor/ver.mjs <proyecto> frase 1            una frase entera
node motor/ver.mjs <proyecto> planos             principio, medio y final de cada plano
node motor/revisar.mjs <proyecto>                hojas de frases y cortes, y avisos (texto tapado, quietud)
node motor/muestras.mjs                          rehace guia/muestras.jpg (se copia a estilos/explicativo/)
```

Ábrelos siempre. Lo que hay que buscar: la cosa grande y con luz, el fondo con profundidad, nada tapado, nada quieto
más de 1,5 s, ningún tirón en los cortes.

## 9. Cuando el motor no tiene lo que necesitas

- **Una cosa que no existe en el kit**: se dibuja con el punto 5, en `video/mundo.js`. Si sirve para muchos temas
  (no para uno), puede pasar al kit en un archivo con nombre de ingrediente (nunca de tema) y su muestra en
  `motor/muestras.mjs`.
- **Una persona, marca o sitio real**: mejor una foto con licencia (apuntada en `notas.md`) puesta en el mundo con su
  luz encima que un muñeco: `loadImage` de `@napi-rs/canvas`, una vez arriba del archivo.
- **3D de verdad** (girar un objeto complejo, miles de piezas): el lienzo no lo hace; mira el look `explicativo-3d`.
- **Lo que sobra del primer ejemplo**: `cielo.js`, `cuerpos.js` y `fuego.js` son del espacio y del fuego. Se quedan
  en el kit porque los ejemplos los usan y valen como ingredientes (una esfera que brilla vale para una bombilla, la
  roca para una piedra, la llama para una vela), pero no son el centro del look.
- **Si algo falla en el motor**, no se toca `motor/lib/`: se anota en `notas.md` qué pasó y qué se hizo en su lugar.
