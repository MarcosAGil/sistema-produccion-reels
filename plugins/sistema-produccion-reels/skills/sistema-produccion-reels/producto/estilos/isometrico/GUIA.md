# Isométrico

```
┌──────────────────────┐
│        ──            │  (y 270: por encima lo tapa Instagram)
│  el agua se [hincha] │  subtítulos ARRIBA (y 310-470), 66 px, la clave en negativo
│ 01 ── la parte       │  rótulos y marca, de y 520 hacia abajo
│      ╱▔▔▔▔╲          │  objetos en isométrico 2:1, línea casi negra de dos grosores
│     ▕ ▣▣▣ ▕ ╱╲       │  caras blancas que tapan lo de detrás; el detalle, repetido
│  ━━▶ ╲____╱ 웃       │  UNA cosa con el acento (flecha, pieza, cifra): es el foco
│   ▒▒▒ base ▒▒▒▒      │  sobre SU base gris (habitación, mesa, suelo, sombra, peana)
│   ▒▒▒▒▒▒▒▒▒▒▒▒       │  el dibujo llena de y 520 a y 1430 (y 1440: lo tapa Instagram)
└──────────────────────┘
```

Ilustración técnica de producto: cualquier cosa dibujada en isométrico 2:1 solo con líneas de grosor constante
sobre blanco, como la lámina de un manual o la ilustración de una web de producto. Las caras son blancas y tapan lo de
detrás, el detalle sale de repetir piezas y hay un solo color de acento, que dice dónde mirar. Se mueve como un plano
técnico que se explica solo: las piezas se montan por capas o se despiezan, las aristas se trazan, lo que llega encaja
con un rebote pequeño, las cifras cuentan, el acento recorre su camino y la cámara va de la escena entera al detalle. Vale para explicar cómo funciona algo, un proceso,
una pantalla, una cifra o lo que hace una persona, de cualquier tema.

Mira primero:
- `estilos/isometrico/muestras.jpg`: todo lo que el kit sabe dibujar, con el nombre de cada función.
- `estilos/isometrico/motor/src/shots.js`: el plano de partida neutro (6 s, sin voz), comentado paso a paso.
- `estilos/isometrico/muestras/piezas.js`: el código de cada muestra; es el mejor recetario de cómo se combinan.

Sale de la lámina «isometric» de `animate` (cth9191, licencia MIT): su proyección, su línea, su losa redondeada y sus
muelles están adaptados aquí con su aviso (`LICENCIA-animate.txt`). Las personas, los objetos, los signos, la interfaz,
los textos y el acento de color son de este look.

## Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio de este look es que los planos son
los `SHOTS` de una copia del motor canvas.

- `node motor/nuevo.mjs "<la idea>" --estilo isometrico` crea el proyecto con `video/escena/` (`index.html`,
  `escena.json`, `fonts/` y `src/`, copiados de `estilos/isometrico/motor/`). Lo que cambies en `video/escena/src/` es
  solo de ese vídeo. El kit (`src/*.js` menos `shots.js`) no se toca: si falta algo, se dibuja en `shots.js` (abajo).
- Los subtítulos los pone la carpeta con los del look (`estilos/isometrico/subtitulos.mjs`). La escena no los dibuja.
- Dibuja en canvas 2D en un Chrome sin ventana, a 1080 × 1920. Un fotograma tarda pocos milisegundos.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';          // v.t('palabra'), v.frase(2).t('palabra'), v.frase(1).inicio, v.duracion
export const DURATION = v.duracion;
function taller(lt, T, t) {                  // lt: segundo dentro del plano; T: lo que dura; t: el del vídeo
  // la cámara por encuadres: la escena entera y, en la palabra, más cerca (anclada arriba: crece hacia abajo)
  const c = K.encuadres(t, [[0.3, 540, 960, 1.0], [v.t('pieza'), ...K.fijo(540, 540, 1.25)]]);
  K.cuadro(c, () => {                        // el mundo, con la cámara
    K.ponIso({ ox: 540, oy: 1060, u: 1.5 });   // el dibujo, de y 520 a y 1430
    const z = K.base('habitacion', -230, -200, -20, 420, 380, { alto: 200 });
    /* de atrás adelante */
  }, () => {                                 // encima, a tamaño de pantalla: marca, rótulos, cifras
    K.marca('01', 'la parte', t, 0.2);         // en y 545: debajo de los subtítulos
  });
}
export const SHOTS = [{ nombre: 'taller', start: 0, end: v.frase(2).corte, dibuja: taller, tr: 'deslizar' }, ...];
```

- Un plano es `{ nombre, start, end, dibuja, tr, foco }`. `tr` es cómo se pasa al SIGUIENTE: nada (corte), `'sigue'`,
  `'deslizar'`, `'subir'`, `'iris'` (se abre desde `foco: [x, y]`) o `'blanco'`.
- Todo sale de `t`: nada se guarda de un fotograma al siguiente. El azar, con `K.azar(semilla)`.
- Un corte llega `v.frase(n).corte` o `v.corte('palabra')` (0,22 s antes de la palabra).
- Las palabras de `v.t('...')` se buscan **sin tildes y en minúscula**: `v.t('dia')`, `v.frase(2).t('ano')`,
  `v.t('congelarse')` (lo dice también `guia/dibujar.md`).

### Lo que de `METODO.md` y `guia/dibujar.md` NO vale en este look

El método y la guía de dibujo valen para todos los looks, pero algunas de sus reglas son de los looks de color y aquí
se hace lo contrario. Si lees primero el método, quédate con esto:

| El método dice | Aquí |
|---|---|
| «Con color: colores vivos y luz, nada gris» | Blanco y gris; el color es UN acento y solo en el foco |
| «Con luz y volumen: brillos, sombras, textura», degradados | Sin luz ni degradados ni grano: el volumen sale de la línea y del orden de pintor. La única sombra es la de contacto, plana (`K.sombra`) |
| Fondo con profundidad | Fondo blanco siempre; la profundidad la dan el isométrico y la base gris |
| Subtítulos arriba (y 318-482) | Igual: arriba (y 310-470), con los del look; el dibujo va de y 520 a y 1430 |
| Empujes de cámara que se noten (15 % o más) | Igual: `K.encuadres` de un encuadre a otro, del 15 al 55 % de zoom, sin cambiar nunca el ángulo |

Lo demás del método (guion, tiempos, voz, revisar, entregar) vale igual. `revisar.mjs` puede avisar de «casi quieto»
cuando lo que cambia es fino (una línea que se escribe, un engranaje que gira): míralo en la hoja; si algo cambia a
cada momento, el aviso no es un fallo. Y también avisa de que dos planos se parecen en cada corte (todo es blanco con
línea): lo que cuenta es que el plano nuevo sea otra cosa desde su primer fotograma (otra base, otra composición).

## El lenguaje visual

### Paleta y luz

No hay luz: hay línea. Fondo y caras `#ffffff`. Siluetas, aristas vivas y la tapa que mira a cámara en casi negro
`#2e2f37` (1.2.0: con el gris `#6e6e78` de antes, en un móvil la línea se perdía); las líneas de dentro (pliegues de
una esquina redonda, rejillas, ranuras, baldosas, vapor) en `#9a9caa`. Grises planos, nunca degradados, y con
presencia: la cara de arriba de la base (suelo, encimera, peana, tablero de una mesa) en `#d3d6df`; los cantos de esa
base en `#a9adba`, para que la base pese (lo ponen solos `suelo`, `peana`, `mesa` y `habitacion`); las paredes de una
habitación en `#e7e9ef`; un líquido en `#d3def0`; y la **sombra de contacto** en `#c3c6d1`: una mancha plana, sin
degradado ni desenfoque, debajo de lo que se apoya (`K.sombra`), que asienta las cosas cuando no hay base. Textos en
`#1f2027` (lo que se lee) y `#3f4049` (las etiquetas). Nada de degradados, grano, sombras con desenfoque ni negro puro.

**Un solo color de acento por vídeo** (`K.ponAcento(K.ACENTOS.cobalto)` arriba de `shots.js`; hay cobalto, naranja,
verde, magenta, ámbar y rojo; cobalto si no se dice). El acento es el foco: la pieza de la que habla la voz
(`K.foco(() => ...)`: caras de acento al 40 %, bordes de acento), la flecha que importa, la cifra, el punto que viaja,
el cursor. **Una cosa con acento por fotograma.** Un grupo de piezas iguales que hacen lo mismo a la vez (los ocho
cubitos que se hinchan, las pilas de monedas que crecen) cuenta como UNA cosa; dos cosas distintas (la pila y la cifra)
no: la que no habla va en gris (una cifra se pone `color: 'tinta'` mientras el foco es otra cosa). Cuando el foco pasa a otra cosa, la de antes vuelve a gris
(`K.foco(fn, k)` con `k` de 0 a 1 hace la transición). Lo que está detrás o ya ha pasado puede ir `K.tenue(fn)`.

### Trazo

- **Dos grosores**, en px de pantalla, juntas y puntas redondas, constantes con cualquier zoom (`hair()` divide por el
  zoom): **contorno 4,6 px** (`HAIR`: siluetas, aristas vivas, flechas, el acento) y **detalle 2,6 px** (`FINO`: líneas
  de dentro, rejillas, baldosas, lo que está detrás con `tenue`). `hair(color)` elige solo por el color: un color
  oscuro (luminancia < 150) va con el contorno y uno claro con el detalle; un número lo fuerza. Sin temblor.
- Toda arista va por un eje del isométrico (pendiente ±0,5 o vertical), salvo lo que está girando (una tapa en su
  bisagra, una puerta, un engranaje).
- Las caras se rellenan de blanco antes de trazarse: lo que se dibuja después tapa lo de detrás. Se dibuja **de atrás
  adelante** (x + y pequeños primero; en una pila, de abajo arriba; lo que va encima de algo, al final).
- Los sólidos tienen grosor (las placas, del 2 al 5 % del objeto) y esquinas redondeadas (radio del 5 al 10 % de su
  lado largo). Las pilas enseñan sus capas con un hueco o un margen.
- El detalle sale de **repetir**: teclas, rejillas de ventilación, puertos, monedas, filas de pastillas. Las caras
  grandes se quedan vacías.

### Letra

Dos letras, las dos OFL, en `motor/fonts/`: **Inter** (500 y 600) para lo que se lee (títulos, cifras, subtítulos) y
**JetBrains Mono** (500) para lo que etiqueta (la marca de arriba, rótulos, cotas, valores de barras, texto de una
pantalla). En pantalla, nada por debajo de 40 px (rótulos de 44 a 46); una cifra grande, 150 px o más, en Inter 600. Lo escrito sobre un objeto va metido
en su cara (`K.textoCara`) y se tuerce con él; lo que va encima del dibujo, recto (`K.etiqueta`, `K.cifra`).

### Personas

`K.persona(x, y, z, { pose, rumbo, t })`: torso de losa redondeada, cabeza esfera, brazos y piernas cápsulas, sin cara
(la línea del pelo dice hacia dónde mira). Siempre a escala real: 170 de alto junto a una mesa de 75 y una puerta de
210. Poses: `quieta`, `anda`, `corre`, `señala` (con `mira: [x, y, z]`), `saluda`, `sentada` (con `asiento`), `lleva`
(devuelve `manos` para poner la caja), `teclea`, `movil`, `brazos`. Mejor de tres cuartos (`rumbo` 20 o 70) que de
frente del todo (45). La persona que actúa puede ir en foco (`foco: true`). Una persona nunca tapa la cosa de la que se
habla: va a un lado, con los pies fuera de lo que pisa el objeto.

### Objetos

Se construyen con las formas base (abajo) a escala real y en unidades del mundo (con `u` = 1, una unidad es un píxel).
El grupo de un plano va **sobre su base** (abajo, «Fondos y bases»), centrado. **La escena llena el formato
vertical:** la cosa principal ocupa del 45 al 60 % del alto útil (la zona útil es x 60 a 950, y 520 a 1430: del orden
de 420 a 560 px de alto solo ella) y el conjunto, con su base, va de y 520 a y 1430, del 70 al 90 % del ancho. Las cosas
planas en isométrico (una bandeja, una fila) salen anchas y bajas: súbeles la altura con lo que tienen alrededor (una
cuadrícula en lugar de una fila, un zigzag en lugar de una línea, la cifra encima). Nada importante por encima de
y 500 (los subtítulos) ni por debajo de y 1440.
Los objetos de `objetos.js` son modelos de cómo se hace, no un catálogo: una mesa, una silla, una caja de cartón, un
móvil, un portátil, una pantalla, monedas, una casa, un árbol, una planta, una taza, una puerta, un engranaje.

### Fondos y bases

Blanco, siempre. El «decorado» es la **base** (`bases.js`), lo que más pesa en la pantalla, y cambia con lo que se
cuenta (la misma peana en todos los planos hace que dos vídeos parezcan el mismo decorado con otra cosa encima). Todas
con `K.base(tipo, x, y, z, w, d, op)`, que devuelve la z de arriba:

| Base | Pieza | Para |
|---|---|---|
| Una habitación en L | `base('habitacion', ...)`, `habitacion({ alto, baldosa, tablas, ventana, cuadro, sube })` | personas, muebles, lo que pasa en casa o en una oficina |
| Una mesa | `base('mesa', ...)` (con su sombra) | lo que se usa con las manos: un portátil, una moneda, un calendario |
| Un suelo o una encimera | `base('suelo', ...)`, `suelo({ baldosa, tablas, grosor })` | un vaso, una bandeja, una tarima, un andén |
| Sin base, con sombra | `base('sombra', ...)`, `sombra(x, y, z, w, d, { redonda, alto })` | lo que flota, lo que se despieza, una cuadrícula de cosas, un proceso en zigzag |
| La peana de placas | `base('peana', ...)` | un producto suelto, una pieza enseñada como en un catálogo |

En un vídeo, como mucho uno de cada tres planos sobre la peana. Dos planos seguidos no repiten base salvo que sean el
mismo sitio. Sin base, cada cosa lleva su sombra de contacto; lo que salta o cae la tiene más pequeña y clara
(`alto`).

### Cámara

La cámara **se desplaza y hace zoom entre encuadres del mismo dibujo**: `K.encuadres(t, [[t0, x, y, z], [t1, ...]])`
va de una clave a otra con una curva suave (sale y llega despacio) y se queda en la última. Lo normal en un plano: la
escena entera, se acerca a lo que dice la voz (zoom 1,2 a 1,55) y, si el plano sigue, se abre otra vez o pasa a la
pieza siguiente siguiendo al acento. `K.fijo(px, py, z)` da la clave de un zoom que deja quieto un punto de la pantalla:
con el punto arriba (`fijo(540, 540, 1.3)`) el dibujo crece hacia abajo y no se mete en los subtítulos. Un empuje que no
se nota (menos de un 15 %) cuenta como quieto. El ángulo NO cambia nunca (no hay órbita ni perspectiva), sin temblores
ni golpes. `K.deriva` (de un encuadre a otro a lo largo de todo el plano) sigue valiendo.

### Movimiento y transiciones

**Que no haya más de 1,5 s de quietud.** En cada plano, en cada palabra que importa, pasa algo. Las formas de mover
del look (1.2.0), de más a menos usadas:

| Se mueve así | Con | Para |
|---|---|---|
| La cámara va de un encuadre a otro | `encuadres`, `fijo` | entrar en el detalle que dice la voz y volver a abrir |
| Se monta por capas | `porCapas(t, t0, i, paso, alto)` (o `monta` + `cae`) | una pila, un mueble, un edificio, un dato que se acumula |
| Se despieza y se vuelve a montar | `despiece(t, tAbre, tCierra)` por la separación de cada pieza | lo que hay dentro, las partes de algo |
| Las aristas se trazan y luego se rellena | `trazaCaja(..., k)`, `trazaLinea(P, k)` | algo que se crea, se diseña o se calcula |
| Encaja con un rebote pequeño | `encaja(t, t0)` | lo que llega a su sitio: una moneda, una pieza, una tecla |
| Una cifra que cuenta | `cifra` con una `cuenta(t)` por tramos de la voz, `latido` al llegar | cantidades, precios, porcentajes |
| El acento recorre un camino | `recorreAcento(P, k)` (línea del acento y punto que viaja) | un proceso, un envío, el orden de los pasos |

- Todo se asienta con un muelle (`K.muelle`, `K.cae`, `K.encaja`) y se queda quieto. Lo que no cae **aparece creciendo** en su
  sitio (`K.aparece(t, t0, base, fn)`: un cartel, una tecla, una pieza que brota). Lo que se monta pieza a pieza (un
  mueble, una pila, un edificio) cae escalonado con `K.monta(i, t0, t1, n)`. Lo que se va, se apaga entero con
  `K.alfa(k, fn)` (nunca con `ctx.globalAlpha` a mano: cada cara se transparentaría por su cuenta). Lo que gira o se
  ladea entero (una estantería torcida, una tapa con lo que lleva encima, una hoja que se arranca) va en
  `K.grupo({ centro, giro, eje }, fn)`. Las cosas **caen** en su sitio (`K.cae(t, t0,
  220)` devuelve lo que le falta a su z; antes de t0, `Infinity`: no se dibuja), **suben** en onda por la diagonal
  (`K.onda(t0, i, j)`, 0,028 s entre piezas), **se abren** sobre su bisagra (`portatil({ abre })`, `puerta({ abre })`,
  `cajaCarton({ abre })`), **se deslizan** o crecen (`flecha({ progreso })`, `barras`).
- Nada aparece de golpe: lo que llega se escalona a lo largo de la diagonal o de la frase.
- Vida en reposo, poca: vapor, una hoja que se mece, una luz que parpadea, la persona que respira.
- Transiciones: corte seco casi siempre; `'deslizar'` de un paso al siguiente; `'subir'` para ir a lo de dentro;
  `'iris'` para entrar en un detalle; `'blanco'` para un salto de tiempo.

## Las piezas

| Ingrediente | Archivo | Piezas |
|---|---|---|
| Paleta y pluma | `trazo.js` | `PAL`, `ACENTOS`, `ponAcento`, `foco`, `tenue`, `sumergido`, `alfa`, `hair` (dos grosores: `HAIR`, `FINO`), `punteado`, `azar`, `numero` |
| Proyección | `proyeccion.js` | `ponIso`, `iso`, `isoP`, `aPantalla`, `grupo` (girar, mover y escalar un objeto entero), `enMundo`, `giraZ`, `giraEje`, vectores |
| Formas base | `solidos.js` | `extruir`, `losa`, `caja`, `panelY`, `panelX`, `cilindro` (eje z, x o y), `placas`, `peana`, `esfera`, `cono`, `capsula`, `cable`, `aro`, `rejilla` |
| Bases | `bases.js` | `base(tipo, ...)`, `habitacion` (suelo y dos paredes en L, con zócalo, ventana y cuadro), `sombra` (de contacto, plana) |
| Sobre una cara | `caras.js` | `caraDe`, `carasCaja`, `caraLosa`, `caraRect`, `caraElipse`, `caraLinea`, `caraBoton`, `textoCara`, `anchoTexto`, `hueco` (un agujero con paredes, fondo y líquido), `punto`, `luz`, `repite` |
| Personas | `figuras.js` | `persona` (diez poses) |
| Objetos comunes | `objetos.js` | `mesa`, `silla`, `cajaCarton`, `movil`, `portatil`, `pantalla`, `monedas`, `casa`, `arbol`, `planta`, `taza`, `puerta`, `engranaje` |
| Recipientes y bases | `objetos.js` | `recipiente` (abierto, opaco o de cristal, con `nivel` de líquido y lo de `dentro`), `suelo` (liso, baldosas, tablas, rincón) |
| Pantallas | `interfaz.js` | `ventana`, `lineaEscrita` (devuelve `{ hecho, n, ancho, fin }`; con `cursor: true` lo pone detrás de la última letra), `pastillas`, `boton`, `cursor`, `casilla`, `barraProgreso`, `grafica`, `aviso` |
| Signos | `signos.js` | `flecha`, `flechaGiro`, `guia`, `recorrido`, `viajero`, `cota`, `cotaAngulo`, `bulto` (letras y cifras de bulto), `barras`, `trazaLinea`, `trazaCaja`, `recorreAcento` |
| Textos encima | `texto.js` | `marca`, `titulo`, `cifra`, `etiqueta`, `nota` |
| Movimiento | `movimiento.js` | `muelle`, `golpe`, `cae`, `aparece`, `monta`, `onda`, `parpadea`, `vaiven`, `tramo`, `encaja`, `porCapas`, `despiece`, `latido` |
| Cámara | `camara.js` | `cam`, `encuadres`, `fijo`, `deriva`, `entre`, `cuadro`, transiciones |

## Cómo se dibuja algo nuevo

El kit no tiene casi nada de ningún tema, y está bien: casi todo lo que existe es una caja, un cilindro o un contorno
estirado. Paso a paso, para que salga con el look:

1. **Mira la cosa de verdad y quédate con su volumen grande.** Un frigorífico es una caja alta; una lavadora, una caja
   con un cilindro tumbado en la cara; un camión, dos cajas y cuatro cilindros de eje y; una botella, dos cilindros y
   un cono; un servidor, cajas finas apiladas; un edificio, una caja alta con su rejilla de ventanas.
2. **Ponle medidas reales** en unidades del mundo, a escala de una persona de 170 (una nevera, 180 × 70 × 70; una
   bici, 170 de largo; una tarjeta, 86 × 54). Si es enorme (un edificio, un barco), baja `u` en `ponIso`; si es
   diminuta (una pastilla, un chip), súbela y enséñala sola sobre su sombra o su peana.
3. **Elige la forma base de cada parte:** `caja`/`losa` (con `r` para redondear), `cilindro` (`eje: 'x'` o `'y'` si
   está tumbado), `esfera`, `cono`, `capsula` para palos y asas, y `extruir` para cualquier contorno (una L, una
   estrella, una pieza de puzle, una llave, el perfil de un tejado, una letra). Lo que no es convexo, con `extruir` o
   con dos piezas.
4. **Elige la base** (habitación, mesa, suelo, sombra o peana) y **ordena de atrás adelante.** Primero la base, luego lo de x + y pequeños, en las pilas de abajo arriba y lo
   que va encima de otra cosa al final. Si dos cosas se cruzan, pártelas o cambia su orden hasta que ninguna línea se
   vea a través de un sólido.
5. **Pon el detalle sobre sus caras, repetido.** `carasCaja(...)` te da arriba, izquierda y derecha; encima van
   `repite` (rejillas, botones), `caraRect` (puertas, pantallas, tapas), `caraBoton` (teclas, pulsadores), `textoCara`
   (una palabra o una cifra metida en la cara) y `luz`/`punto`. Pocas cosas y repetidas, nunca textura.
6. **Decide qué es el foco** en cada momento de la frase y envuélvelo en `K.foco(() => ...)`. Solo una cosa.
7. **Hazlo llegar y moverse:** que se monte por capas, que se trace y encaje, que se despiece, que se abra sobre su
   bisagra (`giraEje`) o que el acento recorra su camino (tabla de «Movimiento y transiciones»). Y la cámara, por
   encuadres: de la escena entera a la parte de la que se habla.
8. **Mide y míralo** con `ver.mjs` (abajo): aristas en los ejes, ninguna línea atravesando un sólido, una sola cosa
   con acento, el dibujo de y 520 a y 1430, nada en los subtítulos (y 310 a 470) y algo que cambia cada 1,5 s.

Casos que se repiten, con su receta:
- **Algo transparente (un vaso, una pecera, una botella, un tarro):** `recipiente(..., { cristal: true, nivel, dentro })`.
  Lo de detrás se ve claro, el líquido es un bloque gris frío, lo de dentro se dibuja en `dentro` y lo que está bajo el
  agua con `I.sumergido(fn)`; la línea del agua y las aristas de delante van encima de todo. Algo que flota se parte en
  la línea del agua: lo de abajo sumergido, lo de arriba entero (y en foco si es de lo que se habla).
- **Algo abierto o con hueco (una caja abierta, una bandeja, una cubitera, un cajón, una ranura):** `recipiente` opaco
  o `hueco(cara, ...)` sobre la cara de cualquier sólido. Lo de dentro va en `dentro` (recortado a la boca); lo que
  asoma por encima del borde se dibuja otra vez después, sin recortar, desde el borde hacia arriba. Si lo de dentro es
  blanco y liso, no se lee: dale una seña (el hielo, dos rayas de brillo; el agua, dos rizos; la tierra, puntos).
- **Algo que se monta pieza a pieza (un mueble, una pila, un edificio):** una función que dibuja las piezas en orden de
  pintor, cada una con su `cae(t, cuando[pieza])`, y `cuando` repartido con `monta(i, t0, t1, n)`. El foco va en la
  última pieza que ha caído.
- **Algo girado o ladeado entero:** se dibuja recto y se envuelve en `grupo({ centro, giro, eje })`. Ojo: dentro, el
  orden de pintor es el del MUNDO. Con un giro de 90 grados alrededor de z, lo que era «la derecha» queda detrás:
  cambia el orden de las piezas que se cruzan.
- **Un ángulo, una inclinación, «torcido»:** `guia` punteada para la vertical (la plomada) y `cotaAngulo` entre la
  plomada y el canto; si el número no cabe junto al arco, en un `etiqueta` con su línea hasta él.

Ejemplos de temas distintos con las mismas piezas:
- **Una tarjeta que paga:** `losa` fina con `r` (la tarjeta) que cae sobre un `movil({ de: 'suelo' })`, `flechaGiro`
  encima y la `casilla` que se marca en su pantalla.
- **Cómo se riega un huerto:** placas de tierra con `peana`, `cilindro` tumbado para la manguera (`cable` por los
  puntos), `cono` para las gotas y `guia` punteada del agua; la planta que crece, `planta` con escala que sube.
- **Un correo que llega:** `pantalla` con `ventana` y `aviso`; el sobre es un `extruir` de un rectángulo con su solapa
  (dos `caraLinea` en diagonal) que viaja por una `guia` de un portátil a otro.
- **Lo que pesa un coche:** el coche, cajas y cilindros de eje y; al lado, `bulto('1.400 kg', ...)` tumbado en el suelo
  en foco y una `cota` del largo.
- **Un turno de cocina:** `mesa` larga, `cilindro`s de ollas con su tapa, `persona` con pose `teclea` (o `lleva`), y la
  `barraProgreso` sobre un `panelY` de pie como pantalla de pedidos.
- **Las ventas de una tienda en cuatro meses:** `barras` con el mes bueno en foco, `monedas` que caen una a una (`caen: (i) => K.cae(...)`)
  y la `cifra` grande que cuenta encima.

## Los subtítulos

Los del look (`estilos/isometrico/subtitulos.mjs`), **arriba**, como el título de una lámina: Inter 600 en tinta
`#1f2027` de **66 px** (si un bloque no cabe en 900 px se encoge, pero nunca por debajo de 56), de 2 a 4 palabras y 22
letras como mucho, centrados en y 400 con una raya corta de 4,6 px encima (y 326). Cada palabra sube cuando se dice y
la línea va **siempre centrada con lo ya dicho**; el último bloque se queda entero hasta el final. La clave de la frase
(`clave` en `guion.json`) va **en negativo**: una pastilla de tinta con la letra en blanco, la marca más fuerte que hay
sin color (el acento es del dibujo). Llevan un velo blanco suave, pero **nada del dibujo debe ir por encima de y 500**:
la marca y los rótulos van de y 520 hacia abajo.

## Lo que no puede faltar

- Línea de dos grosores (contorno 4,6 y detalle 2,6), casi negra, caras blancas y orden de pintor correcto.
- Una sola cosa con el acento por fotograma, y es la que dice la voz en ese momento.
- La escena llena el formato vertical: la cosa principal, del 45 al 60 % del alto útil; el conjunto con su base, de
  y 520 a y 1430 y del 70 al 90 % del ancho; subtítulos arriba. Ni una franja de 500 px con media pantalla en blanco.
- Lo que cuenta la voz se VE: si dice «flota», hay algo flotando con su línea de agua; si dice «hace el resto», se ve
  lo que hace. Un objeto abstracto (un engranaje solo, una bandeja con fichas) no explica nada por sí mismo.
- Las cifras van con la voz: si dice «trescientos», la cifra marca 300 en ese momento (una función `cuenta(t)` por
  tramos entre las palabras, no un contador con su propio ritmo).
- El primer fotograma ya dice algo: la base y la cosa principal están (o caen) desde el segundo 0, y nada cae desde
  arriba de y 270 (`cae` con alto de 150 a 330, no más).
- Personas a escala real cuando hay personas; objetos a escala real entre sí.
- Algo cambia al menos cada 1,5 s y se ve en pequeño: se monta, se traza, encaja, cuenta, viaja el acento o la cámara
  va de un encuadre a otro (15 % de zoom o más). La puerta mide el movimiento: que salga de 15 o más por clip.
- Planos rellenos de gris donde toca (la base, la sombra, el líquido, lo que está en foco): con solo línea sobre blanco
  todos los vídeos se parecen entre sí.
- La marca de arriba (`K.marca('01', '...')`) cuando el vídeo tiene partes; texto solo donde hace falta.

## Lo que ya ha fallado

- **La peana demasiado ancha** se sale por los lados: con `u` 1,25 una peana de 460 × 400 ya no cabe. Mide: el ancho en
  pantalla es (w + d) · u.
- **Rótulos cortados por el borde:** `etiqueta` siempre empieza el texto en x; deja x a 60 o más y comprueba que el
  final no pase de 950 por debajo de y 1050.
- **El dibujo invadiendo los subtítulos:** con los subtítulos abajo (1.1), la base bajaba de y 1270; ahora que van
  arriba, lo que se mete es lo alto (una pared, la tapa de un portátil, un calendario de pie). Un punto (x, y, z) del
  mundo cae en pantalla en `y = oy + ((x + y) / 2 − z · 1,22) · u`. El más bajo es la esquina de delante abajo de la
  base; el más alto, lo de atrás arriba. Calcula los dos y pon `oy` y `u` para que todo vaya de y 520 a y 1430.
- **El trazo pálido y la escena pequeña (1.1):** con 3,2 px en gris `#6e6e78` y el dibujo en una franja de unos
  500 px en el tercio de arriba, debajo quedaba más de media pantalla en blanco y en un móvil la línea se perdía. Desde
  la 1.2.0: subtítulos arriba, el dibujo de y 520 a y 1430, contorno de 4,6 px casi negro, detalle de 2,6 px y grises
  de relleno con más cuerpo. No lo aclares ni lo encojas.
- **Muy poco movimiento (1.1):** la puerta medía de 5 a 7 de movimiento medio (los demás looks, de 15 a 40): todo caía,
  se asentaba y se quedaba quieto con un empuje de cámara del 4 % que no se notaba. Desde la 1.2.0 la cámara va por
  encuadres y las piezas se montan, se trazan, encajan, cuentan y viajan (los cuatro clips de prueba, de 16 a 21).
- **Subtítulos pequeños (1.1):** a 60 px que se encogían para caber, en la práctica unos 36 px y con la clave en una
  cajita de línea fina que no se distinguía. Ahora 66 px (mínimo 56), Inter 600 y la clave en negativo.
- **Los clips casi iguales para la puerta (1.1):** blanco con línea fina, cada par de clips se diferenciaba en 9 a 10
  (mínimo 14). Con bases distintas, grises con cuerpo, sombras y la escena llenando la pantalla, de 18 a 20.
- **El zoom que se mete en los subtítulos:** un `encuadres` hacia (x, y) con z 1,3 hace crecer el dibujo hacia arriba
  y la parte alta acaba por encima de y 500. Para acercarse, `K.fijo(px, 540, z)`: deja quieto ese punto y crece hacia
  abajo. Mide los dos extremos del encuadre.
- **La misma peana con una bandeja de cosas encima en todos los vídeos:** tres de los cuatro clips de la 1.0 usaban
  la peana con bandeja; parecían el mismo decorado. Base según el tema (tabla de «Fondos y bases»: habitación, mesa,
  suelo, sombra, peana) y composición distinta (una cuadrícula, un vaso alto, un rincón, un zigzag).
- **Un movimiento que sigue al cortar:** las hojas del calendario se seguían arrancando en el último fotograma del
  plano y el corte las dejaba a medias. Lo que pasa en un plano acaba 0,3 s antes de su corte.
- **La cifra por detrás de la voz:** un contador de 0 a 365 en 1,3 s marcaba 211 cuando se decía «trescientos».
- **Las últimas palabras del subtítulo, grises y descentradas:** el bloque se apagaba al final y reservaba el sitio de
  la frase entera. Ya no; no lo cambies en el vídeo.
- **El primer gesto donde lo tapa Instagram:** una pieza que caía desde y < 150 o una calculadora que salía por arriba.
  Lo que entra o sale lo hace dentro de la franja, o se apaga con `alfa`. Un número de una cota cerca de la parte de
  arriba del dibujo también acaba ahí: llévalo a un `etiqueta`.
- **El orden por profundidad con la altura dentro:** en las personas, ordenar por x + y + z ponía el torso detrás de
  las piernas (parecía una capa). Las partes de una figura se ordenan por lo horizontal y por capas.
- **Personas diminutas:** a 170 de alto con `u` 1 una persona mide 200 px; si la persona es la protagonista, sube `u` a
  2 o más y que la escena sea ella y lo que toca.
- **El objeto que cambia a mitad del clip:** un vaso redondo que en el plano de cerca era una cubeta cuadrada, un
  portátil que pasaba a ser un monitor. Si un plano es «lo mismo, más cerca», es EL MISMO objeto con sus medidas
  (una función que lo dibuja, llamada en los dos planos) y `u` más grande. Calcula antes cuánto puede crecer: el alto
  en pantalla es (lo de delante abajo − lo de atrás arriba) · u y tiene que caber en la franja de y 520 a y 1430; si no
  cabe, hazlo más bajo en los dos planos. Cuenta también la cámara: una clave en [540, 1000] sube todo 40 px.
- **Rótulos durante una transición:** en el `'iris'` o el `'deslizar'` (0,5 s) un rótulo que entra se corta con el
  círculo o se queda a medias. Los rótulos y las flechas del plano nuevo llegan cuando la transición ha terminado
  (inicio del plano + 0,6 s), y van a 20 px o más de cualquier flecha o arista.
- **Restos del plano de antes:** `'deslizar'` deja medio decorado en el borde mientras entra el nuevo. Si el plano nuevo
  empieza vacío (una tabla que aún no tiene nada), corte seco.
- **Lo que entra cayendo desde muy alto:** una pieza alta (un lateral de 180) que cae 150 entra por arriba, en la franja
  que tapa Instagram. Para piezas altas, `cae` con 60 a 80.
- **Una cota o un rótulo en el borde:** una fila larga (doce pilas) a `u` 1,3 llevaba la cota y el rótulo al borde.
  Mide el ancho con la cota incluida y baja `u` hasta que todo quede a 60 px o más del borde.
- **Texto con trazo dentro de una cara torcida:** el grosor se tuerce; `textoCara` rellena, no traza. Para letras con
  contorno, `bulto`.

## Mirar lo que se dibuja

```
node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2     la hoja de fotogramas
node motor/ver.mjs <proyecto> 2.4                 un fotograma grande
node motor/revisar.mjs <proyecto>                 frases, cortes y avisos
node estilos/isometrico/muestras.mjs --solo personas --salida /tmp/x   una pieza del kit en grande
```

En la hoja, mira: aristas en los ejes, líneas a través de sólidos, el acento en una sola cosa, aire alrededor, nada en
la franja de los subtítulos ni fuera de la caja roja de Instagram, que la escena llene de y 520 a y 1430 y que algo
cambie a cada momento (entre dos fotogramas de la hoja a 1 s, que se note). En el fotograma
grande, el detalle de las caras y que las personas se lean.

## Cuando el motor no tiene lo que necesitas

1. Casi siempre se construye: sigue «Cómo se dibuja algo nuevo» con `extruir`, `losa`, `cilindro`, `esfera`, `cono` y
   `capsula`. Una pieza nueva de ese vídeo se escribe como función en su `shots.js` (o en un archivo nuevo de
   `video/escena/src/` importado desde `shots.js`), con la misma firma que las del kit (`(x, y, z, op)`, dibuja de
   atrás adelante, usa `pluma()` para los colores y así hereda el `foco`).
2. Si es un movimiento que no hay (algo que gira sobre un eje raro), usa `giraEje` sobre los puntos y dibuja con
   `extruir` a partir de la cara girada.
3. Lo que el look no hace, y no se fuerza: fotos, texturas, degradados, cielos, caras con expresión, perspectiva, luz.
   Si el tema lo pide de verdad, es de otro look.
4. Si una pieza nueva sirve para cualquier tema (no solo para ese vídeo), anótalo en las notas del vídeo para pasarla
   al kit con su muestra en `muestras/piezas.js`.
5. Lo que el kit no tiene y se dibuja a mano sin problema: anillas (`capsula` cortas), una plomada (una `guia`
   vertical), cuerdas tensas (un `cable` de dos puntos). Lo que no sale bien: curvas libres en 3D (una tela, un chorro
   que cae): se resuelven con una `guia` punteada o con gotas (`cono` + `esfera`).
