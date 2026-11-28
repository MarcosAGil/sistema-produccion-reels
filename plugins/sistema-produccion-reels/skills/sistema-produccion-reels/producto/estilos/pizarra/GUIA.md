# Pizarra

```
┌──────────────────────────┐
│                          │  (y < 270: lo tapa Instagram; aquí no se escribe)
│  LA IDEA                 │  título en tiza blanca, mayúsculas de palo, subrayado doble
│  ═══════                 │
│     (•‿•)      ╭─╮       │  contorno SIEMPRE en blanco; el color va en el relleno rayado
│     /▨▨\  ───► │▨│ ✶     │  una sola cosa en amarilla (lo que la voz marca)
│      ||        ╰─╯       │  flechas, círculos, tachones: lo que hace un profesor
│          UN RÓTULO       │
│  TU PAQUETE SALE         │  subtítulos de tiza gruesa (76), palabra entera a palabra,
│  DEL ALMACÉN             │  la palabra clave en amarilla y subrayada (y 1240 a 1420)
└──────────────────────────┘
```

Una pizarra verde de clase (`#20392f`), con su grano fino, un moteado lento y los velos casi invisibles de otras
clases borradas, en la que la tiza **se escribe sola**, trazo a trazo y en orden, soltando polvo por la punta. Tiza
blanca para todo lo que es estructura (contornos, letra, flechas, ejes) y cuatro tizas de color que solo rellenan:
amarilla (el acento), rosa, azul y naranja, nunca más de dos en un plano. El trazo es irregular: entra apretado, tiene
vetas y huecos, y el grano de la pizarra se come los poros. Letra de tiza en mayúsculas de palo. Cuando cambia la idea,
un borrador de fieltro barre la pizarra y se escribe lo siguiente en limpio.

Sale de mirar el estilo «chalkboard» de la fuente lemo-opuscar (su `STYLE.md` y su `poster.jpg`), de licencia mixta o no
clara: **no se ha copiado nada**, ni código ni recursos; todo está escrito desde cero. No se parece a `cuaderno`: allí es
papel crema, tinta oscura con hervor y color de garabato; aquí es fondo oscuro, tiza clara que no tiembla una vez
escrita, rellenos rayados y borrador.

Mira primero `estilos/pizarra/muestras.jpg`: todo lo que el kit dibuja, con su nombre.

## 1. Qué es

En cuatro líneas: **verde pizarra hondo `#20392f` · tiza blanca `#f2efe4` de 10 px con vetas y polvo · rellenos rayados
en una o dos tizas de color · todo se escribe delante, en su orden, y se borra con el borrador para cambiar de idea.**
Vale para cualquier tema porque en una pizarra se explica cualquier cosa: una persona, una casa, una app, una cuenta,
un proceso; todo se dibuja como lo dibujaría un profesor con prisa y buena letra.

## 2. Cómo encaja en la carpeta

Es un estilo de **escena** en canvas 2D (Chrome sin ventana), con el contrato de `src/shots.js`.

- `node motor/nuevo.mjs "<la idea>" --estilo pizarra` copia `estilos/pizarra/motor/` a `video/escena/` (`index.html`,
  `escena.json`, `src/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- La plantilla trae **un solo plano neutro** (`src/shots.js`): un título, una persona, una bombilla con su relleno de
  acento, una flecha y un rótulo, comentados paso a paso. Se reescribe entero para cada vídeo.
- Los subtítulos los pone la carpeta con `estilos/pizarra/subtitulos.mjs` (apartado 6). La escena no dibuja ninguno.
- `ver.mjs`, `revisar.mjs` y `render.mjs --borrador` funcionan igual. No hace falta ninguna fuente ni librería: la letra
  son trazos (`src/letra.js`). Un fotograma tarda de 50 a 200 ms según cuánta tiza haya.

### El contrato de `src/shots.js`

```js
import { v } from "/escena/voz.js";                    // la voz (la sirve la carpeta; también sin voz, con sinvoz.mjs)
import { dibuja, escribe as ritmo } from "./base.js";
import { titulo, rotulo, cifra } from "./texto.js";
import { flecha } from "./signos.js";
import { movil } from "./pantallas.js";
import { acerca, quieta } from "./camara.js";

const f1 = v.frase(1), f2 = v.frase(2);
export const DURATION = v.duracion;
export const SHOTS = [
  { nombre: "app", start: 0, end: f2.corte, tr: "borra",           // tr: cómo se sale ('corte', 'sigue', 'borra', 'panel')
    pizarra: { semilla: 4, restos: 1 },                            // la pizarra de este plano
    camara: acerca([540, 800], 1.0, 1.1),                          // (u, lt) -> { x, y, z }
    dibujo(lt, t) {                                                // coordenadas del mundo (1080 × 1920)
      movil(540, 780, 640, { p: dibuja(t, f1.t("app") - 0.3, 1.2) });
      titulo("TU APP", 140, 400, 110, { p: ritmo(t, 0.1, "TU APP") });
    } },
  { nombre: "dato", start: f2.corte, end: DURATION + 1, camara: quieta(540, 820, 1),
    dibujo(lt, t) { cifra("3", 380, 900, 360, { p: dibuja(lt, 0.5, 0.9), rodea: "amarilla" }); } },
];
```

- `start` y `end` en segundos del vídeo. Con voz: `v.t("palabra")`, `v.frase(n).t("palabra")`, `v.corte("palabra")`
  (0,22 s antes de la palabra). El último plano acaba en `DURATION + 1`.
- `dibujo(lt, t, u)`: `lt` es el segundo dentro del plano, `t` el del vídeo, `u` de 0 a 1. Escribe en la **capa de
  tiza** (`S.g`): al acabar, el grano de la pizarra se la come sola (`tiza.erosiona`, lo hace `main.js`). **Todo sale del
  tiempo**: nada se guarda de un fotograma al siguiente; el azar, con `RNG(clave)` o con las `key` de las piezas.
- `fondo(lt, t, u)` (opcional): lo que se pinta en la pizarra y no es tiza, por ejemplo `borron(...)`. Va en `S.fondo`.
- `encima(lt, t, u)` (opcional): tiza pegada a la pantalla, que no se mueve con la cámara. Casi nunca hace falta.
- `dibuja(t, t0, d)` da el 0..1 de «se está escribiendo» que piden todas las piezas en `p`. `escribe(t, t0, "texto")`
  (en `base.js`; impórtalo como `ritmo` para no confundirlo con `tiza.escribe`) da el 0..1 de un rótulo a su ritmo:
  0,055 s por letra.
- **Dos `escribe`**: `base.escribe(t, t0, texto)` es un ritmo; `tiza.escribe(lista, p)` escribe una lista de trazos.
- **Dos `llave`**: `signos.llave` es la llave `{` que agrupa; `objetos.llave` es una llave de puerta.
- **Dos `medida`**: `texto.medida(texto, tam)` mide un rótulo; `datos.medida(a, b, texto)` dibuja una cota.

## 3. El lenguaje visual

### Paleta y luz (`TIZA` y `PIZARRA` en `tiza.js`)

| Nombre | Valor | Para qué, y cuánto |
|---|---|---|
| pizarra | `#20392f` | el fondo de siempre, con moteado de ±3 % y grano fino de 1 px |
| blanca | `#f2efe4` | TODA la estructura: contornos, letra, flechas, ejes, caras. El 80 % de la tiza de un plano |
| amarilla | `#f6d86b` | EL ACENTO: lo que la voz marca en este plano. Una cosa (un relleno, una palabra, un círculo) |
| rosa | `#f2a1b4` | lo que está mal o se corrige (tachón, cruz), lo que quema o cuesta |
| azul | `#8ccbee` | lo frío, el agua, las pantallas, la ropa de alguien, lo que es de otro (la segunda mano) |
| naranja | `#f4a15c` | lo cálido (cartón, madera, barro) y lo que se sigue de un plano a otro |
| madera, pared | `#8a5a34`, `#dcd3bf` | solo en el plano general del aula (`pizarra.marco`) y en el borrador |

- **Nunca más de dos tizas de color en un plano**, además de la blanca. El color va en el **relleno rayado**, no en el
  contorno (excepción: un círculo o un subrayado de acento, que es la marca del profesor).
- La luz es la del aula: una ventana arriba a la izquierda (un 7 % más clara) y una caída suave hacia las esquinas
  (viñeta del 42 % en el borde). La pone `main.js`; no se pinta luz en los planos. La tiza no brilla, no tiene degradados
  ni sombras.

### Trazo y textura (`tiza.linea`)

- Grosor por defecto **10 px**; la letra, `0,085 × tamaño` (mínimo 5 px: más fino, el grano lo borra). Rellenos rayados
  de 5 px separados 12 a 18 px; el «canto» (la tiza tumbada) son franjas de 26 px muy flojas.
- Cada trazo entra apretado (un 12 % más ancho los primeros `2,2 × grosor` px), se aligera por el medio, se levanta al
  final y suelta de uno a tres granos de polvo. Lleva cuatro **vetas** paralelas que agarran distinto y **huecos** donde
  la tiza no agarra (el 20 % más flojo del ruido de la línea). Tiembla de 1 a 2,4 px, pero el temblor es fijo: la tiza
  escrita **no hierve** (eso es del cuaderno).
- Mientras se escribe, la punta deja caer polvo (cinco granos que cambian 12 veces por segundo).
- El grano de la pizarra se come los poros de toda la tiza (un azulejo de ruido de 320 px pegado al mundo).
- Relleno: `rayado` (diagonal de la mano derecha, ida y vuelta), `cruzado` (dos direcciones, para lo oscuro o lo
  denso) y `canto` (para luz, humo, agua, una zona).

### Letra (`letra.js`)

Mayúsculas de palo escritas trazo a trazo en su orden (lo que se escribe en minúsculas sale en mayúsculas, con tildes,
Ñ, Ü, `¿?¡!`, cifras, `% € $ + = / ( ) « » < > # * °`). Cada letra se tuerce ±2°, sube o baja un 2 % y las horizontales
suben 2° a la derecha, como la mano en la pizarra. Tamaños: rótulo 54 a 90, etiqueta 48 a 60 (nunca menos de 44),
título 100 a 140, cifra 220 a 420. Pocas palabras en la pizarra: la explicación la dice la voz.

### Personas (`figuras.js`)

Cabeza redonda de un trazo que se pasa de su principio, cara de puntos y una boca (seis ánimos), pelo de dos o tres
trazos, cuerpo de trapecio con la ropa **rayada** en una tiza de color, brazos y piernas de dos trozos, manos de un
punto. Sin dedos, sin nariz, sin orejas. Una persona de pie mide 520 a 700 px; un busto (plano cerca), radio 120 a 170.
Lo que la persona lleva o señala sale de lo que devuelve: `{ cabeza, manoI, manoD, pecho }`.

### Objetos (`objetos.js`, `pantallas.js`)

Contorno blanco con las formas base, detalles de dentro en blanco y un relleno rayado en su color de verdad (el cartón,
naranja; el agua y las pantallas, azul; la luz y las monedas, amarilla). Vistos de frente o en tres cuartos sencillo
(la caja). Una cosa principal de 300 a 600 px.

### Fondos (`pizarra.js`)

`pizarra: { semilla, restos, rejilla, marco }`. Por defecto la pizarra llena la pantalla. `restos: 0` es recién lavada;
1, la de siempre; 2, muy usada (para una sola escena de «otra clase»). `rejilla: "cuadros"` o `"renglones"` para
escribir cuentas o letra en orden. `marco: { x, y, w, h }` enseña el aula: marco de madera, bandeja con tres tizas y el
borrador, pared cálida y zócalo; úsalo una vez por vídeo como plano general.

### Cámara (`camara.js`)

Siempre **de frente**, sin girar ni inclinar. La cámara por defecto de un plano es **`empuja([ax, ay], [sx, sy], z0,
z1, { desliza })`**: se acerca sin frenar (de 0,82-0,9 a 1,1-1,25) con un punto del mundo quieto en la pantalla, el
ancla. Con el ancla en la base del dibujo (sy de 1170 a 1185) lo de abajo nunca baja a la franja de los subtítulos y lo
de arriba crece hacia arriba; `desliza` (de 160 a 380 px) hace a la vez un travelling de lado. El zoom final lo pone
lo más alto del dibujo: `sy - (ay - y_arriba) × z1` tiene que quedar por encima de 290. `viaja(A, B)` es lo mismo
entre dos cámaras. `acerca` (1,0 a 1,2; hasta 1,5 para un detalle), `paneo`, `recorre` y `sigue` frenan al final
(curva de entrada y salida): solo para planos cortos o para una parada buscada. `empujon` (+0,05 de zoom en 0,45 s
cuando la voz remata) va encima de cualquiera. Nunca rebota.

### Transiciones (`tr` del plano que se va, en `main.js`)

| `tr` | Qué se ve | Cuándo |
|---|---|---|
| `corte` | corte seco | dentro de la misma idea |
| `sigue` | nada cambia salvo el plano | partir un plano largo |
| `borra` | el borrador de fieltro barre la pizarra en cinco pasadas (0,8 s) y deja un velo que se apaga | cambia la idea: lo normal entre ideas |
| `panel` | la hoja de la pizarra se desliza a la izquierda con su canto de madera (0,6 s) | «y detrás de esto...», un capítulo nuevo, la respuesta |

Después de un `borra`, el plano nuevo empieza a escribir a partir de `lt = 0,45`. Nada aparece con fundido.

### Movimiento

Lo que se mueve en la pizarra es la tiza escribiéndose, la cámara y el borrador. Si algo dibujado tiene que moverse
(alguien que anda, un paquete que viaja), se vuelve a escribir en cada fotograma con su posición **a doce**
(`aDoce(t)`), como una animación de tiza fotograma a fotograma; con `persona({ anda: aDoce(t) * 1.6 })` anda.

La tiza es fina y la pizarra oscura: escribir una cosa cambia poco el fotograma y, en cuanto está escrita, el plano se
queda quieto. Para que siempre pase algo (y la cosa principal llene del orden de media zona útil), en cada plano:

1. **El trazo en orden**: la cosa principal se escribe primero (contorno, relleno, detalle) y sus gestos llegan con
   la voz (subrayar, rodear, flecha). Ya está a medias en el fotograma 0.
2. **El empuje de cámara** (`empuja`, arriba), siempre, de principio a fin del plano.
3. **La luz de tiza tumbada** (`halo(x, y, rx, ry, { p })` en `signos.js`): el profesor sombrea con el canto de la
   tiza una mancha clara detrás de la cosa, que se va llenando durante todo el plano (`p = tramo(t, inicio, fin)`).
   Al 10 % (más fuerte tapa lo escrito: al 22 % el texto de un terminal no se leía). Si la voz pasa a otra cosa en el
   mismo plano, una segunda luz detrás de esa cosa desde ese momento.
4. **El polvo** (`polvoAire(x0, y0, x1, y1, { t })` en `tiza.js`): granos que caen despacio por la zona útil después
   de escribir o borrar mucho.
5. **El borrador que limpia** (`tr: 'borra'`) cuando cambia la idea.

Con eso la puerta mide de 12 a 16 de movimiento medio (antes, de 8 a 11).

## 4. Las piezas (por tipo de ingrediente)

| Ingrediente | Archivo | Piezas |
|---|---|---|
| El trazo | `tiza.js` | `linea`, `escribe(lista, p)`, `rayado`, `punto`, `polvo`, `polvoAire`, `erosiona`, `TIZA`, `PIZARRA`, `grosor` |
| Formas base | `base.js` | `recta`, `quebrada`, `arco`, `lazo`, `elipse`, `rect`, `contorno`, `suave`, `mueve`, `trozo`; `RNG`, `EZ`, `dibuja`, `escribe` (ritmo), `aDoce`, `salta` |
| El fondo | `pizarra.js` | `pizarra` (con `restos`, `rejilla`, `marco`), `borrador`, `borron` |
| La letra | `letra.js`, `texto.js` | `trazosDe`, `medida`; `rotulo`, `titulo`, `cifra`, `etiqueta`, `recuadro`, `bocadillo`, `rectA` |
| Los signos | `signos.js` | `flecha`, `subraya`, `rodea`, `tacha`, `check`, `cruz`, `pregunta`, `exclama`, `chispa`, `estrella`, `corazon`, `llave`, `movimiento`, `ondas`, `cabeza`, `halo` |
| Personas | `figuras.js` | `persona` (POSES: quieto, saluda, señala, celebra, piensa, encoge, jarras, lleva, sentado; `anda`), `busto`, `cara` |
| Objetos | `objetos.js` | `caja`, `casa`, `taza`, `bombilla`, `moneda`, `reloj`, `mesa`, `silla`, `planta`, `llave`, `libro` |
| Pantallas | `pantallas.js` | `movil`, `portatil`, `ventana` (app o consola), `cursor`, `boton`, `progreso` |
| Cifras y procesos | `datos.js` | `barras`, `tarta`, `curva`, `pasos`, `ciclo`, `cronologia`, `palotes`, `medida`, `antesDespues`, `lista` |
| Cámara | `camara.js` | `empuja` (la de siempre: no frena), `viaja`, `quieta`, `acerca`, `aleja`, `paneo`, `recorre`, `sigue`, `empujon` |
| Montaje | `main.js` | transiciones `corte`, `sigue`, `borra`, `panel`; la luz del aula (no se toca) |

Todas las piezas aceptan `p` (0..1, cuánto se ha escrito) y `key` (semilla), y casi todas `col` (tiza del contorno).

## 5. Cómo se dibuja algo nuevo

El kit no tiene un camión, un cubito de hielo, un servidor ni una zapatilla, y no hace falta. Una cosa nueva es una
**lista de trazos** escrita con `tiza.escribe`, y hereda el look sola (vetas, polvo, grano, orden). Paso a paso:

1. **Mira la cosa de frente** y quédate con su silueta en 3 a 6 formas: rectángulos (`rect`, `quebrada`), círculos
   (`lazo`), arcos (`arco`) y curvas (`suave`). Un camión: dos rectángulos y dos ruedas. Un cubito de hielo: un
   cuadrado en tres cuartos (copia el esquema de `caja`). Un servidor: tres rectángulos apilados con dos puntos cada
   uno. Una zapatilla: una `suave` de la suela y otra del empeine, y tres rayitas de cordones.
2. **Escríbela en orden de profesor**: primero el contorno grande, luego las divisiones, luego los detalles pequeños.
   Cada trazo es `{ P, w }` en blanco. Grosor: `grosor(tamaño, 0.034)` para el contorno (unos 10 px para una cosa de
   300), un 70 % para los detalles.
3. **Pon el color en un relleno**: `{ relleno: contorno, col: "azul" }` (rayado), `modo: "cruzado"` para lo oscuro o
   denso, `modo: "canto"` para luz, humo, agua o hielo. Su color de verdad; amarilla solo si es lo que la voz marca.
4. **Lo que sale de ella** con `signos.js`: `ondas` (sonido, wifi, olor, calor), `chispa` (brillo, idea, golpe),
   `movimiento` (velocidad), `polvo` (un choque). Y si hay que señalar una parte, `etiqueta` con su flecha.
5. **Hazla función** `(x, y, s, o)` dentro de `video/escena/src/shots.js` (o en un archivo del vídeo), con `o.p` y una
   `key` fija, igual que las de `objetos.js`. Si la cosa se monta o se llena, haz que su lista dependa de un 0..1
   (`nivel`, `abierta`) en vez de mover piezas sueltas.
6. **Mírala** con `ver.mjs` a tamaño real (`--ancho 1080`) y compárala con `muestras.jpg`: mismo grosor, contorno
   blanco, un relleno, nada liso.

```js
import { rect, lazo, quebrada } from "./base.js";
import { escribe, grosor } from "./tiza.js";
function camion(x, y, s, o = {}) {                         // (x, y): el centro; s: el ancho
  const w = grosor(s, 0.03), c = [x - s / 2, y - s * 0.3];
  const caja = [[c[0], c[1]], [c[0] + s * 0.62, c[1]], [c[0] + s * 0.62, y + s * 0.12], [c[0], y + s * 0.12]];
  return escribe([
    { P: quebrada(...caja, caja[0]), w },                                       // 1. el contorno grande
    { P: quebrada([c[0] + s * 0.62, y - s * 0.12], [x + s * 0.4, y - s * 0.12], [x + s * 0.5, y], [x + s * 0.5, y + s * 0.12], [c[0] + s * 0.62, y + s * 0.12]), w },
    { P: lazo(x - s * 0.3, y + s * 0.15, s * 0.08), w }, { P: lazo(x + s * 0.3, y + s * 0.15, s * 0.08), w },  // 2. ruedas
    { relleno: caja, col: o.relleno || "naranja" },                             // 3. el color, rayado
  ], o.p ?? 1, { key: o.key ?? "camion" });
}
```

Para una **cara a un objeto** (una moneda que sonríe, un cubito que suda), `figuras.cara(x, y, r, { animo })` encima.
Para una **gráfica que no está** (un embudo, un mapa sencillo), ejes con `quebrada`, la forma con `suave` y el
destacado con un relleno amarillo: lo mismo que hacen `barras` y `curva`.

## 6. Los subtítulos

`estilos/pizarra/subtitulos.mjs`: escritos con tiza blanca en la letra de la pizarra a **tamaño 76** (mayúscula de
55 px) y con **tiza gruesa de 9,5 px** (la de 64 y 6,5 px era fina y pequeña en el móvil), centrados en x 530, con la
base de la primera línea en y 1308 y la de la segunda en 1408 (franja 1240 a 1420; ancho máximo 800 px, de x 130 a
930: nada a la derecha de x 950).

- **Cada palabra aparece entera cuando se oye** (0,05 s antes): la tiza se posa entera en 0,1 s (de transparente a
  llena), en su sitio fijo. Nunca trazo a trazo: así salían «ESCP», «TR», «UNE» en los fotogramas.
- La palabra clave de la frase (`clave` en `guion.json`) va en tiza amarilla y se subraya cuando ya se lee.
- **Bloques cortos**: cada frase se parte buscando bloques de unas 18 letras (5 palabras como mucho), en la coma si la
  hay, sin acabar un bloque en una palabra corta («Y», «DE», «EL») ni dejar uno huérfano de menos de 9 letras
  («Y CINCO.»). Las dos líneas se parten parejas.
- Detrás, un velo de pizarra oscura (85 %) que crece con las palabras ya escritas (antes cubría la línea entera y se
  veía una barra oscura por delante del texto).
- **Nada del plano se escribe en esa franja**: la zona útil acaba en y 1190 (con la cámara movida, mira la nota de
  `estandar.json`; con `empuja` y el ancla en 1170-1185 no baja nada).

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- Que todo se **escriba**: ninguna cosa aparece de golpe ni con fundido (solo `salta` para un sello o un bote, una vez).
- Contorno blanco y color en el relleno; **una** cosa amarilla por plano; dos tizas de color como mucho.
- La cosa principal grande (media pantalla) y legible sin el subtítulo.
- Un gesto de profesor por plano: subrayar, rodear, tachar y reescribir, una flecha, unos palotes.
- Cambiar de idea con `borra` (o `panel`), no con un corte en seco a otra pizarra llena.
- La pizarra nunca vacía más de medio segundo: después de un `borra`, se escribe a partir de 0,45 s.
- Cifras solo las del guion.

### Lo que ya ha fallado

- **Claves de texto en las piezas**: una versión del trazo usaba `key % 7`; con una `key` de texto daba `NaN` y en
  Chrome desaparecían todas las líneas (en Node no). Ahora la clave pasa por `hash`. Si una pieza nueva no se ve, busca
  un `NaN` en sus cuentas.
- **Tiza de lápiz**: con líneas lisas de 7 px y un grano de poro fino, aquello parecía lápiz blanco. Lo que lo hace
  tiza son las vetas, el grosor de 10 px y el grano de motas medianas. No bajes de 5 px.
- **Demasiado acento**: una bombilla amarilla, rodeada en amarillo, con rayos amarillos y una palabra amarilla debajo
  ya no marca nada. El acento, en una sola cosa.
- **El velo del borrador muy fuerte** deja fantasmas que se leen; está al 10 % y se apaga durante la barrida.
- **Dibujos que bajan a la franja de subtítulos** con la cámara acercada: una persona de pie con los pies en y 1180 y
  zoom 1,08 pisa el subtítulo. Pies como mucho en y 1120 si la cámara se acerca, o `empuja` con el ancla en la base.
- **Subtítulos trazo a trazo, finos y pequeños** (64, tiza de 6,5 px): en muchos fotogramas había palabras a medias
  («ESCP», «TR») y bloques con una palabra suelta («Y CINCO.»). Arreglo: tamaño 76 con tiza de 9,5 px, la palabra
  entera de una vez y bloques sin huérfanas.
- **Planos quietos** (la puerta medía de 8 a 11; los otros looks, de 15 a 35): la cámara iba de 1,0 a 1,05 y frenaba,
  y una vez escrita la cosa no pasaba nada. Arreglo: `empuja` sin frenar, `halo` que se sombrea todo el plano y
  `polvoAire`.
- **Una luz de tiza al 22 %** tapaba lo escrito (el texto del terminal no se leía): al 10 %.
- **Un visto arriba del todo** (y 400) se salía por arriba al acercarse la cámara: lo que sale al final del plano, lo
  más abajo posible, porque es cuando el zoom es mayor.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2`: la hoja de fotogramas; para ver la textura de la tiza, un
  fotograma a tamaño real con `--ancho 1080`.
- `node motor/revisar.mjs <proyecto>`: hojas de frases y cortes, y avisos.
- `node estilos/pizarra/muestras.mjs`: rehace `muestras.jpg` (con un nombre de pieza, `muestras.mjs persona`, hace
  solo esas en `pruebas/muestras-parcial.jpg`).
- Lo que hay que mirar: que la tiza tenga vetas y poros (no lisa), que el blanco domine, que haya una sola cosa amarilla,
  que nada pise la franja de subtítulos y que el borrador pase entre ideas.

## 9. Cuando el motor no tiene lo que necesitas

- **Una cosa que no está**: dibújala con el apartado 5, en el `shots.js` del vídeo. No hace falta tocar el kit.
- **Un signo de letra que no está** (`letra.js` lo escribe como un rayajo para que se note): dibújalo con `linea` al
  lado, o cambia la palabra. Si se repite en muchos vídeos, se añade a `G` en `letra.js` (centro de la línea de cada
  trazo, en una caja de 1 em con la base en 0 y las mayúsculas en -0,72).
- **Una transición que no está** (una pizarra que gira, un zoom a otra pizarra): no se inventa en `main.js` de un vídeo;
  haz un `corte` o un `panel`. Si hace falta de verdad, anótalo como hueco del look.
- **Una foto, un logo o una captura real**: no van en una pizarra. Se dibujan en tiza (sin marcas) o se elige otro look.
- **Mucho texto** (una cita larga, una tabla grande): la pizarra lleva palabras sueltas. Parte la idea en varios planos
  o usa `recuadro` con dos líneas como mucho.
- **Algo que se mueve mucho** (un coche que cruza, una pelota que bota): escríbelo entero una vez y muévelo a doce
  (`aDoce`) con `mueve` sobre sus puntos; la cámara puede seguirlo con `sigue`.
