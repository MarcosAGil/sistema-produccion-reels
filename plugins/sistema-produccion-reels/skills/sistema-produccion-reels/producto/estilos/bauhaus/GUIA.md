# Bauhaus

Un póster cinético de escuela de diseño de los años veinte, impreso en papel crema: círculos, cuartos de círculo,
cuadrados, triángulos y barras en rojo, amarillo, azul y negro, sobre una rejilla de módulos que se ve. Todo se mueve a
golpes, en módulos enteros y sin rebote. Cualquier cosa del tema (una persona, un móvil, una cifra, un trámite) se
construye con esas formas y se entiende a la primera.

## 1. Qué es

```
┌──────────────────────┐
│  ✛   (cruz de registro, la tapa Instagram: adorno)
│ ┃ los subtítulos ▪ │  y 318-482: regleta de papel con barra negra; la clave, calada en un bloque rojo
│ ┌─┬──────┬───────┐ │  y 480: empieza el escenario (8 × 8 módulos de 120 px, x 60 a 1020)
│ │●│ ▐    │ ■■■■  │ │
│ │ │ ▐    │       │ │  la cosa principal llena 4 × 4 módulos o más; lo demás, bloques y campo
│ │▲│ ▐    │ ◔ ◑   │ │
│ ├─┴──────┴───────┤ │  y 1200-1440: el campo (piezas de celda que giran a golpes) o un rótulo
│ └────────────────┘ │  y 1440: acaba el escenario
│  ✛          ▪▪▪▪   │  marcas de la hoja (adorno: lo tapa Instagram)
└──────────────────────┘
```

Papel crema `#F1E9DA` liso con dientes y fibras, cuatro tintas planas (rojo `#E03C31`, amarillo `#F2B705`, azul
`#1E4FA3`, negro `#111111`), cantos que tiemblan 1 o 2 px como en una impresión, cada plancha un poco movida respecto a
las otras, y una rejilla de líneas finas `#CDC5B6` cada 120 px. Letra geométrica Poppins: enorme y negra (700) para lo
que se lee de lejos; pequeña, en versalitas muy espaciadas (400) para nombrar. Un golpe cada 0,5 s (120 por minuto).

De dónde sale: la animación «Geometric / Bauhaus Motion» de mg-styles-15 (licencia MIT; la pasada de prensa está
adaptada de su código, `LICENCIA-mg-styles-15.txt`) y la gramática de «Bauhaus Shapes» de lemo-opuscar (solo como
inspiración: la forma es la cantidad, una forma tiene un papel fijo, la rejilla se ve). No se copia ningún póster, logo
ni letra de la época.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son
los `SHOTS` de una copia de su motor de canvas 2D (`motor/`), con la prensa encima.

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo bauhaus` crea el proyecto con `video/escena/` (`index.html`,
  `escena.json`, `fonts/` y `src/`, copiados de `estilos/bauhaus/motor/`). Lo que cambies en `video/escena/src/` es solo
  de ese vídeo. El `shots.js` que llega es la plantilla neutra: un plano que enseña el kit. Se borra y se escriben los
  planos del vídeo.
- Los subtítulos son los del look (`estilos/bauhaus/subtitulos.mjs`, `"subtitulos": "bauhaus"`). La escena no dibuja
  ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `PAGINAS=1`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';
const M = K.M, X = K.X, Y = K.Y;
const f2 = v.frase(2);
export const T = { corte: f2.inicio - 0.22, clave: f2.t(f2.clave) };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {                    // g: el contexto 2D, ya con el papel; lt: el segundo en el plano
  const c = K.deriva(lt, T0, K.cam(540, 960, 1), K.cam(540, 980, 1.08));
  K.conCamara(g, c, (g) => {
    K.rejilla(g, t);
    K.aparece(g, K.golpe(t, T.clave - 0.3), 'cae', X(4), Y(8), (g) => K.forma(g, K.P.circulo(X(4), Y(8), 2 * M), 'rojo'));
  });
  K.rotulo(g, 'la clave', X(0) + 24, 1400, { p: K.golpe(t, T.clave), fondo: 'papel' });   // encima, sin cámara
}
export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio, tr: 'cascada' },
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta en `g`, que ya tiene el papel. El mundo va dentro de `K.conCamara(g, c, fn)`; lo de
  encima (rótulos fijos), fuera. `K.aPantalla(c, x, y)` dice dónde cae un punto del mundo.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`, `K.al(k)`.
- **La prensa no se llama**: `main.js` la pasa sobre cada fotograma (dientes, papel, tinta desigual, grano).
- **Transiciones:** sin `tr`, corte seco (lo normal). `tr: 'cascada'` (con `trTinta`): columnas de un módulo bajan una
  detrás de otra y tapan la pantalla de una tinta en 0,25 s, y se van por abajo en los primeros 0,25 s del plano
  siguiente. `tr: 'sigue'`: el mismo sitio partido en dos. Nada de fundidos.
- **Las aperturas** (`video/aperturas/01-algo.js`) cambian el plano 01:
  `export default (SHOTS) => { SHOTS[0].dibuja = otra; };` (lo que importes de `shots.js`, solo dentro de funciones).

## 3. El lenguaje visual

### Paleta y luz

| Nombre (`K.LOOK`, tinta) | Color | Para |
|---|---|---|
| `papel` | `#F1E9DA` | el fondo (40 % del encuadre como poco) y los huecos: ventanas, pantallas, letra calada |
| `rojo` | `#E03C31` | la protagonista: lo que la voz señala, lo que crece o se mueve |
| `amarillo` | `#F2B705` | el campo o la masa grande y cálida; los bloques detrás de una cifra |
| `azul` | `#1E4FA3` | lo que pesa o se queda: bases, bloques, el resto de un todo |
| `negro` | `#111111` | barras, cabezas, ruedas, letra, flechas; nunca un fondo grande |
| `rejilla` / `eje` | `#CDC5B6` / `#B9B1A2` | solo las líneas de la rejilla (1,1 px en pantalla) |

- **Luz:** ninguna. El papel es plano; la prensa le pone una viñeta del 10 % y una mancha de ±2 % muy grande. Sin
  degradados, sin sombras, sin brillos, sin transparencias.
- **Una tinta, un papel:** en un plano, el rojo va en una sola cosa (la que la voz nombra). Como mucho un bloque grande
  de una tinta por plano. El negro, en barras y piezas pequeñas.
- **Las tintas se tapan, no se mezclan:** la forma de arriba tapa a la de abajo (como planchas con reserva). Para que
  algo se lea sobre una forma, va en papel (calado) o en negro.

### Trazo, materiales y textura

- **Relleno plano** en todo. **Sin contorno** en lo relleno. Las líneas son solo de camino, flecha, guía o rejilla.
- **Grosores:** flecha 40 px (barra de cantos rectos); camino o trazo `LOOK.linea` 6 px; guía o etiqueta `LOOK.fina`
  2,5 px; rejilla 1,1 px (que al llegar es un trazo de pluma de 3 px y se afina en 0,2 s). Los grosores de `trazo` son
  de pantalla: no engordan con el zoom.
- **Esquinas vivas** siempre. Ninguna esquina redondeada: lo redondo es un círculo entero, medio o un cuarto.
- **La prensa (`prensa.js`, automática):** cantos con dientes de 1 a 2 px (quietos: son del papel), textura del papel
  de ±6 a 8 niveles con fibras, tinta al 95,5 % con manchas de 9 y 37 px, viñeta 0,10 y grano 0,045 que cambia cada
  fotograma. **Desregistro:** cada plancha cae movida (`REGISTRO` × `LOOK.registro` 1,4): rojo (1,8; -1,3) px, azul
  (-1,4; 1,7), negro (0,7; 0,6), amarillo en su sitio. Por eso un rojo sobre amarillo enseña un filo amarillo: es el look.

### Letra

- **Poppins** (OFL, `motor/fonts/`): geométrica, de círculos perfectos, como la sans de la escuela.
- **Lo grande** (`titular`, `cifra`, `texto` de más de 90 px): 700, espacio entre letras -3 % (-4 % en cifras),
  minúscula o como se diga. Titular de 150 a 220 px; cifra de 200 a 300 px.
- **Lo pequeño** (`rotulo`, `etiqueta`): 400, versalitas, espacio +22 % del tamaño, 40 px. Nombra, no explica: dos o
  tres palabras. Con `fondo: 'papel'` lleva su regleta y se lee encima de cualquier forma.
- **Cómo llega:** sube de su ranura (recortada por su línea de base), letra a letra en el titular. Nunca se funde,
  nunca se escribe a máquina.
- La letra es parte del póster: va en una línea de la rejilla, puede ir en vertical (`giro: -Math.PI / 2`) en un
  margen, y una cifra puede tener un bloque de tinta detrás alineado a los módulos (`bloque: 'amarillo'`).

### Composición

- **La rejilla manda:** módulo de 120 px; el escenario son 8 × 8 módulos (`X(0)` = x 60 a `X(8)` = x 1020, `Y(4)` =
  y 480 a `Y(12)` = y 1440). Todo empieza y acaba en una línea: tamaños en módulos enteros o medios (`2 * M`, `1.5 * M`).
- **La cosa principal** ocupa 4 × 4 módulos o más (45 % del escenario). Alrededor, dos o tres bloques o formas de
  composición (una barra negra, un bloque azul, un triángulo) que hacen póster, y una franja de campo si hace falta vida.
- **Vacío:** el papel es como poco el 40 % del encuadre. Mejor una cosa grande y dos acompañantes que diez pequeñas.
- **Tensión:** lo grande puede salirse del escenario por un lado (un círculo cortado por el borde); lo que se compara,
  entero dentro.
- **Diagonal y vertical:** una barra en vertical o un titular en vertical dan el aire de la escuela. Sin centrar todo:
  la cosa a un lado, el contrapeso al otro.

### Cámara y montaje

- **Casi quieta.** Un plano es un póster: empuje lento del 6 al 10 % (`K.deriva`) en todo el plano.
- **Salto:** para ir a otra parte del póster o acercarse a lo que se dice ahora, `K.salto(t, t0, a, b)`: 0,3 s, curva
  power2.inOut, de un encuadre a otro (zoom de 1 a 1,5 como mucho). Es la forma de «cortar» sin cortar.
- **Choque:** cuando algo cae o la voz marca, `K.choque(c, t, t0)`: zoom × 1,03 en un fotograma y vuelve en 0,12 s.
- **Montaje:** corte seco 0,22 s antes de la frase nueva, o `tr: 'cascada'` entre ideas distintas. Plano mínimo 1,2 s;
  nada quieto más de 1,5 s (algo entra, gira, se parte o se desplaza en cada palabra que importa).
- **El tiempo va en doses** (`LOOK.paso` 2: 30 dibujos por segundo), como la fuente.

### Movimiento

- **Curva única:** power2.inOut (`K.io2`, `K.golpe`). Lo que cae, power2.in (`K.in2`): llega y se queda clavado.
  **Sin rebote nunca**: lo mecánico es el look.
- **En módulos enteros:** una cosa se desplaza 1, 2 o 3 módulos (`M * K.pasos(t, t0, n)`: de uno en uno, a golpes);
  gira cuartos de vuelta enteros (`K.pieza(..., K.pasos(...))`) sobre su centro, una esquina o el centro del cuadro.
- **Un golpe, un gesto:** en cada golpe actúa una pieza: un cuadrado crece desde su esquina, un triángulo se voltea, un
  medio círculo se desliza un módulo, un cuadrado se parte, una barra se destapa. `K.aparece(g, u, modo, ...)` con los
  modos `crece`, `voltea`, `gira`, `cae`, `desliza`, `sube`, `abre`.
- **Series:** una pieza detrás de otra cada cuarto de golpe (`K.escalon(t0, i)`), en ola desde una esquina.

### Personas y objetos

- **Persona** (`K.persona`): cabeza de círculo negro, tronco de una tinta con los hombros en medio círculo, brazos y
  piernas en barras negras, manos de punto. Sin cara ni pelo de lejos; se distinguen por el color del tronco
  (`tronco`), la forma (`bloque`, `vestido`, `ancho`) y la postura (`brazos`, `paso`, `sentada`). Alto: 400 a 520 px
  (cuatro módulos). De cerca, `K.cara` (círculo amarillo, ojos de punto, nariz de cuarto, boca de forma base) y
  `K.mano`.
- **Objeto:** su silueta con dos o tres formas base + un detalle en otra tinta + negro para lo pequeño + papel para los
  huecos. De frente o en axonometría plana (tres caras, tres tintas, como `K.caja`). Nunca sombreado.

### No igualado

- La fuente es horizontal (16 × 9 módulos); aquí la rejilla es vertical y el escenario es el cuadrado de 8 × 8 del medio,
  con los subtítulos encima y el margen de Instagram debajo.
- La fuente es un póster abstracto de 10 s; aquí las formas tienen que contar cosas: por eso hay personas y objetos
  hechos con las formas base.
- La pasada de prensa de la fuente es un shader con desenfoque de movimiento; aquí es una pasada por píxel sin
  desenfoque de movimiento (los golpes son cortos y se leen igual).
- La versalita de la fuente va a 13 px en 1920; aquí a 40 px para que se lea en un móvil.

## 4. Las piezas

`muestras.jpg` las enseña todas con su nombre (`node estilos/bauhaus/muestras.mjs`; una sola en grande con
`--solo persona`). Todo se usa como `K.<pieza>` desde `shots.js`.

| Tipo | Pieza | Qué hace |
|---|---|---|
| Números | `LOOK`, `M`, `X(c)`, `Y(f)`, `TINTA` | paleta, módulo, rejilla en módulos (columnas 0 a 8, filas 0 a 16) |
| Tiempos | `golpe`, `pasos`, `escalon`, `marca`, `compas`, `io2`, `in2`, `tramo` | la curva del look, pasos enteros a golpes, series |
| Azar | `azar(semilla)`, `al(k, a, b)`, `uno(k, lista)` | con semilla, siempre lo mismo |
| Papel y prensa | `papel`, `REGISTRO`, `registro`, `acabado` | el fondo y la impresión (`acabado` lo llama `main.js`) |
| Formas | `P.circulo`, `P.cuarto`, `P.medio`, `P.rect`, `P.cuadrado`, `P.triangulo`, `P.esquina`, `P.anillo`, `P.sector`, `P.barra`, `P.poligono`, `P.linea`, `P.arco` | los caminos base |
| Imprimir | `forma(g, camino, tinta)`, `trazo(g, camino, o)`, `conRegistro` | relleno plano con su plancha; líneas |
| Colocar | `en`, `aparece(g, u, modo, ax, ay, fn)` | mover, girar, escalar; las siete entradas del look |
| Rejilla | `rejilla`, `marcas`, `bloque`, `pieza`, `campo` | la rejilla que se traza, marcas de la hoja, bloques de color, la pieza de celda, el campo a golpes |
| Cámara | `cam`, `deriva`, `salto`, `choque`, `entre`, `conCamara`, `aPantalla` | quieta, empuje, salto de módulo, choque |
| Personas | `persona`, `cara`, `mano` | figura de taller, cara de cerca, mano abierta o que señala |
| Objetos | `casa`, `caja`, `pantalla` (`movil`, `monitor`, `ventana`; contenido `lista`, `grafica`, `texto`, `boton` o una función), `moneda`, `reloj`, `engranaje`, `gota`, `bombilla`, `vehiculo`, `documento`, `mesa`, `silla` | modelos de cómo se construye un objeto |
| Letra | `texto`, `titular`, `rotulo`, `cifra` | lo grande, lo pequeño, la cifra que cuenta con su bloque |
| Señales | `etiqueta`, `flecha`, `tacha`, `vale`, `puntero` | nombrar, dirigir, negar, aprobar, pulsar |
| Cantidades | `proceso`, `barras`, `porcion`, `comparar`, `unidades` | pasos con ficha, barras a escala, parte de un todo, áreas, «uno de cada cuatro» |
| Transición | `tr: 'cascada'` (`cortina`) | columnas de un módulo que tapan y destapan |

## 5. Cómo se dibuja algo nuevo

Lo que el kit no tiene se construye igual que sus piezas. Ejemplos: una planta (un tiesto de trapecio azul, un tallo
barra negra, tres hojas medio círculo amarillas), un servidor (tres rectángulos negros apilados con puntos rojo y
amarillo de luz), un avión (barra roja, alas triángulo azul, cola cuarto de círculo), un pez (círculo y triángulo de
cola), un carrito de compra (rectángulo de rejilla con barras, dos ruedas negras), un corazón (dos medios círculos y un
triángulo), un candado (rectángulo amarillo y arco negro grueso), un árbol (barra negra y círculo o triángulo encima),
una nube (tres círculos y un rectángulo de base, en azul o papel sobre azul), un edificio de oficinas (rectángulo azul
alto y ventanas de papel en módulos).

1. **Su silueta en formas base.** Busca de dos a cuatro formas de `K.P` que, juntas, la dibujen de frente (o en
   axonometría plana si es una caja). Tamaños en módulos: la cosa principal mide 3 o 4 módulos de alto.
2. **Sus tintas por papel.** La masa en una primaria; lo que la hace reconocible en otra; lo pequeño en negro; los
   huecos en `papel`. Si la voz la señala, la masa en rojo y lo demás del plano sin rojo.
3. **Dos o tres detalles**, nada más: la puerta de la casa, la cinta de la caja, el aro de la moneda. Un detalle es
   otra forma base, no una línea.
4. **Apoyada en la rejilla.** Su base en una línea de fila (`Y(f)`), su eje en una columna (`X(c)`). Escríbela como
   una función `cosa(g, x, y, s, o)` con el ancla abajo en el centro, como las del kit.
5. **Cómo llega:** con `K.aparece` y uno de sus siete modos, en su palabra (`K.golpe(t, v.t('palabra') - 0.3)`). Cómo
   se mueve: a golpes y en módulos (`K.pasos`), o gira cuartos de vuelta.
6. **Con sus acompañantes:** un bloque de una tinta detrás o al lado, una barra negra, el campo abajo. Que el fotograma
   sea un póster aunque se pare.
7. **Míralo** con `ver.mjs` a tamaño completo y en la hoja: tiene que leerse en un vistazo sin el subtítulo. Si sirve
   para otros vídeos, llévalo al kit (apartado 9).

Para una cantidad, la forma es la cantidad: el doble es el doble de área (`comparar`, radio × 1,41), una parte de un
todo es un sector (`porcion`), un recuento son unidades en la rejilla (`unidades`). Nunca se tuercen las proporciones
para que quede bonito: se cambia el encuadre.

## 6. Los subtítulos

Los del look (`estilos/bauhaus/subtitulos.mjs`): una regleta de papel de 132 px de alto (y 334 a 466, dentro de la
franja de 318 a 482), centrada, con una barra negra de 14 px a la izquierda y un cuadradito amarillo en la esquina. De
1 a 4 palabras que quepan en 860 px de texto (se mide con la letra, no se cuentan letras), en minúscula, Poppins 700
negra de 74 px (nunca menos de 56). Cada palabra aparece entera y de golpe 0,1 s antes de decirse, quieta en su línea
base (sin barrido ni subida); la palabra clave de la frase va calada en papel sobre un bloque rojo. La línea base deja
centrada la altura entera de la letra (0,81 del cuerpo hacia arriba, 0,27 de descendentes), y no hay recorte por
palabra: no se corta ni una g ni un acento. La regleta se abre desde su barra antes de la primera palabra (que ya está
puesta cuando suena) y se cierra hacia ella solo si viene un silencio; entre bloques seguidos se cambia el texto de
golpe, y el último bloque se queda hasta el final del clip. Como tapa lo que hay detrás, se lee sobre cualquier cosa,
pero lo importante del plano no va en esa franja.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- El papel crema y las cuatro tintas. Nada fuera de la paleta (ni verde, ni gris, ni degradados) sin motivo anotado.
- La rejilla visible en cada plano (`K.rejilla`), y todo apoyado en sus líneas.
- La cosa principal grande (4 × 4 módulos o más), hecha con formas base, en movimiento desde el fotograma 0.
- Un gesto por golpe en cada palabra que importa: entrar, girar, partirse, desplazarse. Nada quieto más de 1,5 s.
- Sin rebote, sin fundidos, sin contornos en lo relleno, sin esquinas redondeadas, sin sombras.
- Lo importante dentro de la zona útil: x 60 a 950 (a la derecha de 950 nada que leer por debajo de y 1050) y y 480 a
  1440. Ningún texto por encima de y 270 ni por debajo de y 1440.
- Letra de 40 px como poco (versalitas) y cifras de 200 px o más.

### Lo que ya ha fallado

- **Rótulos de las marcas abajo:** los textos pequeños de la hoja iban en y 1508 y la revisión los marcaba como tapados
  por Instagram. Ahora van en vertical en el margen izquierdo (x 36), dentro de la zona.
- **Plano casi quieto:** con solo el campo girando y un empuje del 6 %, `revisar.mjs` lo da por quieto. Hace falta un
  gesto grande en cada frase (un salto de cámara, algo que cae o se desplaza módulos).
- **Rótulo encima de formas:** un rótulo de versalitas sobre el campo no se lee. Con `fondo: 'papel'` lleva su regleta.
- **Marcas de registro encima del póster:** las cruces de la hoja van debajo de todo (se dibujan antes de la cámara);
  encima parecían un error.
- **Subtítulos descolgados y cortados:** la palabra subía desde debajo de su línea dentro de un recorte de 102 px, y
  la línea base quedaba baja: en mitad de la entrada se cortaban los descendentes («conaelarse», «pulsas» sin la p) y
  la palabra se veía fuera de su línea. Un barrido horizontal tampoco valía: la hoja pillaba medias palabras («no pa»).
  Ahora cada palabra aparece entera y de golpe, quieta en su línea base, sin recorte.
- **Regleta vacía mientras se habla:** la primera palabra de cada bloque entraba desde fuera del recorte y la regleta
  se cerraba y se volvía a abrir entre bloques seguidos, así que había fotogramas con solo la barra. Ahora la primera
  palabra está desde que se abre la regleta, entre bloques seguidos no hay cierre y el último no se cierra.
- **Letra pequeña:** las versalitas de la fuente (13 px) no se leen en vertical; el mínimo es 40 px.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 2`: una hoja de fotogramas. `ver.mjs <proyecto> 2.4`: uno grande (ahí se
  ven los dientes del papel y el desregistro).
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo, cortes, textos tapados y las hojas de frases.
- `node estilos/bauhaus/muestras.mjs --solo <pieza>`: una pieza del kit en grande, para compararla con lo tuyo.
- Mira que: el papel ocupe un 40 % o más, no haya más de un bloque grande de una tinta, el rojo esté solo en lo que se
  dice, todo caiga en la rejilla, y el fotograma parado sea un póster.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.P.*`) y `K.forma`: así sale con la tinta, el desregistro y
la prensa del look sin hacer nada más. Si sirve para otros vídeos, llévalo a `estilos/bauhaus/motor/src/` al archivo de
su tipo (una figura a `figuras.js`, un objeto a `objetos.js`, una forma de contar a `signos.js`), con un comentario de
qué es y sus opciones, añade su muestra en `muestras/piezas.js`, rehaz `muestras.jpg` y apúntalo en el apartado 4.
Ningún archivo ni pieza con nombre de tema: una pieza se llama por lo que es (`vehiculo`, no `furgoneta-de-reparto`).

Huecos conocidos: no hay texto largo (el look no lo quiere), ni fotografía, ni 3D, ni desenfoque de movimiento. Si un
vídeo necesita una imagen real o volumen de verdad, es otro look.
