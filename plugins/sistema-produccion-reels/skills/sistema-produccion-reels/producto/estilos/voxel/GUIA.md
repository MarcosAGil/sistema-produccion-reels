# Voxel

```
┌──────────────────────┐
│  fondo de estudio    │  un solo color en degradado suave (crema, coral, menta, mostaza, lila, petróleo, noche)
│ ╭ Tu pedido ╮        │  subtítulo en tarjeta crema, Inter Tight; la clave en su pastilla terracota
│        ▄█▄           │  lo que se cuenta: cubos de color liso que caen uno a uno con su rebote
│      ▄█████▄   ▮     │  el último cae de un golpe, levanta polvo y la cámara tiembla
│      █ ▣ ▣ █   ▯     │  figuritas de maqueta, pantallas, rótulos en pastilla, cifras de cubos
│   ▀▀▀▀▀▀▀▀▀▀▀▀▀▀     │  una peana de cubos con su sombra de contacto suave
└──────────────────────┘
```

Una maqueta de vóxeles de autor, fotografiada en un estudio: cada cosa (una casa, una cifra, una persona, una
pantalla, una flecha) está hecha de **cubos de color liso con la arista redondeada**, en una paleta corta y propia,
sobre una peana y un fondo de un solo color, con luz cálida y sombra blanda. Lo que se cuenta **se construye cubo a
cubo**: los cubos caen en su palabra con un rebote, y el que cierra cae de un golpe con polvo. Es «vóxel» como género,
con identidad propia: no imita ningún videojuego (ni sus texturas, ni su cielo, ni sus personajes, ni su letra). Vale
para cualquier tema: un proceso, una cifra, un objeto, una idea, una persona.

Mira primero `estilos/voxel/muestras.jpg`: todo lo que el kit sabe dibujar, con el nombre de cada función.

La caída de bloques con rebote, el polvo, el humo y la vuelta de cámara están adaptados de claude-animation-skills
(MIT, aviso en `LICENCIA-claude-animation-skills.txt`). Las letras (Inter Tight y JetBrains Mono, OFL) están en
`motor/fonts/` con sus licencias.

## 1. Cómo encaja en la carpeta y el contrato de sus planos

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Es un look de **escena three.js**
(`estilo.json`: `"tipo": "escena"`, `"plantilla": "motor"`).

- `node motor/nuevo.mjs "<la idea>" --estilo voxel` copia `estilos/voxel/motor/` a `video/escena/` del proyecto
  (con `fonts/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo. Los archivos del kit (todo menos
  `shots.js`) se usan tal cual; si un vídeo necesita una pieza nueva, se escribe en su `shots.js` o en un archivo
  nuevo de su `src/` (punto 4).
- La plantilla (`src/shots.js`) es **un solo plano neutro** de 6 s: una peana, una torrecita dibujada con letras que se
  construye, el cubo que cierra con su golpe, una figurita que saluda, un rótulo en pastilla y la cámara del look.
  Se reescribe entero.
- Dibuja a 1080 × 1920 (`escena.json`). Sin posproceso. Las letras se cargan antes del primer fotograma
  (`window.ready` espera a Inter Tight y JetBrains Mono).
- Los subtítulos los pone la carpeta con `estilos/voxel/subtitulos.mjs`. En `shots.js`, `CAPTIONS = []`.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Renders siempre con `--borrador` en pruebas.

### El contrato de `src/shots.js`

```js
import { v as voz } from '/escena/voz.js';
import { Obra } from './bloques.js';
import { isla } from './mundo.js';
import { cam, vuelta, sacudida, ponCam, encuadra } from './camara.js';

export const DURATION = voz.duracion;
export const CAPTIONS = [];
export const FADES = [];                      // [empieza, lleno, sigue lleno, acaba]: a negro
const F1 = voz.frase(1);
const T = { sale: F1.t('sale'), golpe: voz.frase(2).t('puerta') };

function montaje({ makeStage }) {             // el plano se llama por su función: 01-montaje
  const scene = makeStage({ fondo: 'crema' });
  isla(scene, { radio: 8, suelo: 'hueso', costado: 'arena' });   // la cara de arriba en y = 0
  const obra = new Obra(scene);
  // ... cubos con su T (ver «Las piezas»)
  obra.listo();
  const c = cam(40);
  return { scene, camera: c, update(lt, t) {   // lt: segundo dentro del plano; t: el del vídeo
    obra.mueve(t);
    ponCam(c, vuelta(t, { centro: [0, 0, 0] }), sacudida(t, T.golpe));
    return { sombraEn: [0, 2, 0] };            // donde se centra la sombra de la luz principal
  } };
}
export const SHOTS = [{ start: 0, end: DURATION, build: montaje }];
```

- **Los segundos de la voz** (`motor/lib/voz-actual.js`): `voz.frase(n).t('palabra')` (la primera de esa frase;
  `.t('palabra', 2)` la segunda), `voz.frase(n).finDe('palabra')`, `voz.frase(n).corte` (cuándo cortar al plano de esa
  frase: 0,22 s antes de que empiece) y `voz.corte('palabra')`. Las palabras se buscan sin tildes, sin eñes ni signos:
  `t('año')` y `t('ano')` son lo mismo, `t('mas')` encuentra «más.».
- **`build({ makeStage, renderer, W, H })`** una vez por plano; devuelve `{ scene, camera, update }`.
- **`update(lt, t)`** pone cada cosa en su segundo y devuelve `sombraEn` si lo que se ve no está cerca de (0, 4, 0).
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente (se dibujan sueltos, en hilos). El azar, con
  semilla (`azar(n)` de `anim.js`; los tonos de los cubos y las obras ya la llevan).
- **Transiciones:** «corte» normal; `tr: 'sigue'` en un plano para que el siguiente entre sin corte (mismo sitio);
  `FADES` para un fundido a negro. En este look lo bonito es **pocos cortes**: una maqueta, y lo que cambia es lo que
  se construye y la cámara que la rodea.

## 2. El lenguaje visual

### Paleta y luz

- **Fondo de estudio** (`makeStage({ fondo })`): un degradado vertical de un solo color, claro arriba y más hondo
  abajo, con un foco suave detrás de la maqueta y un viñeteado leve. Fondos: `crema`, `coral`, `menta`, `mostaza`,
  `lila` (claros) y `petroleo`, `noche` (oscuros, para pantallas que brillan o luces encendidas). Nunca cielo con
  nubes, horizonte ni campo.
- **Luz**: una principal cálida (`#ffe6c7` en crema) desde arriba a la izquierda, con sombra blanda (VSM); una de
  relleno fría y suave (0,28 de la principal) por el otro lado; y una de ambiente del color del fondo, que el suelo
  devuelve tintada. Tone mapping neutro (respeta los colores de la paleta).
- **Paleta** (`PALETA` en `materiales.js`): crema, arena, coral, terracota, melocotón, mostaza, pistacho, menta,
  salvia, petróleo, noche, celeste, polvo, lila, rosa, hueso, niebla, grafito, tinta, nogal, roble. **Cada escena usa
  cuatro o cinco**: el suelo (hueso o crema), un costado (arena, salvia, melocotón, lila) y dos o tres de acento.
  Los nombres de siempre caen en la paleta (`rojo` es coral, `azul` es un azul petróleo, `amarillo` es mostaza).
- **Contraste**: lo importante en un color que no sea el del fondo ni el del suelo (mostaza sobre petróleo, petróleo
  sobre crema, coral sobre menta). Dos piezas pegadas del mismo color se funden.

### Materiales

- **Cubos de color liso**, mate (rugosidad 0,82), con la arista redondeada (`CUBO`: radio 0,07). Sin texturas de
  ningún tipo: ni píxeles imitando hierba, tierra, piedra o ladrillo, ni vetas, ni ruido.
- **Tres tonos por material** (`tonoDe`): base (64 %), uno un poco más claro (18 %) y uno un poco más oscuro (18 %),
  repartidos por la posición del cubo con semilla. Así una pared de un solo color se lee como hecha de piezas.
- Materiales con nombre (`TIPOS`): `suelo`, `peana`, `hierba` (menta), `tierra` (barro claro), `piedra`, `roca`,
  `grava`, `arena`, `nieve`, `madera`, `oscura`, `tronco`, `hojas`, `ladrillo` (barro coral, sin juntas), `hielo` y
  `agua` (transparentes), `cristal` (casi transparente, se enciende), `metal` (un poco metálico), `oro` (mostaza que
  brilla un poco), `luz` (brilla). También cualquier `'#rrggbb'`.
- **Lo transparente** grande (una pecera, una botella, un depósito) va de una pieza (`volumen.js`), no en cubos.

### La letra

- **Inter Tight** extranegrita en rótulos (`etiqueta`), carteles (`cartel`) y pantallas; **JetBrains Mono** para
  código y terminales (`ui.letra('mono')`). Siempre limpia: sin contorno, sin sombra dura, sin letra pixelada.
- **Las cifras grandes** pueden ser de cubos (`rotulo`, `Marcador`): la rejilla de 5 × 7 de `letra.js` construida
  con cubos lisos. Solo cifras y signos cortos (`37 %`, `365`, `+9`); las palabras van en pastilla.

### Personas

- **Figuritas de maqueta** (`persona()`), 2 bloques de alto: cabeza pequeña (0,4) un poco redondeada, cuerpo de
  2 × 3 × 1 (0,5 × 0,74 × 0,26), piernas largas y brazos finos. Cara mínima: **dos puntos** por ojos y, según el
  gesto, una raya de boca (`contenta`, `seria`) o un punto (`sorpresa`). Sin caras dibujadas en píxeles.
- Ropa, pantalón y pelo en colores de la paleta; piel en tonos reales y variados. Peinados: `corto`, `largo`, `calvo`,
  `gorra`; `gafas`. Para que se vea al lado de algo grande, `alto: 3` (la escala de la maqueta es libre).

### Objetos

- Hechos de cubos con las formas base (`formas.js`) o de cajas redondeadas (`figuras.js`). Cada objeto lleva el
  detalle que lo nombra (la botella su cuello y su tapón; la estantería sus patas y sus libros).
- Árboles de maqueta: tronco de nogal y copa redonda de cubos salvia (`arbol`); matas de cuatro o cinco cubos
  pequeños (`mata`).

### Fondos y suelo

- **La peana** (`isla`): una losa de cubos (`suelo` arriba, `costado` debajo) con la base metida un bloque, de forma
  `redonda` o `cuadrada`, sobre el suelo invisible del estudio que recoge la sombra, con una mancha de contacto suave
  debajo. **La peana escalonada** (`colina`): una meseta con gradas de un bloque.
- Al fondo, si hace falta hondura, unas pocas piezas pequeñas y claras (`lejos`). Nunca paisaje.

### Cámara

- La vuelta lenta alrededor de la maqueta que baja y se acerca (`vuelta`), o una ruta entre encuadres (`rutaCam`);
  la cámara **no se para del todo en ningún momento**. Sacudida corta en el golpe (`sacudida`).
- El encuadre se calcula con `encuadra([cosa, persona, flecha, cifra])`: mete el conjunto en la franja útil, bajo el
  subtítulo. La cosa principal llena media pantalla (`cerca` entre 0,55 y 0,85).

### Cómo se mueve todo

- **Un cubo cae** (`matrizBloque`): baja 2,4 bloques en 0,2 s creciendo de la mitad a su tamaño y girando un poco;
  al llegar bota 0,2 y se aplasta (22 %) con un muelle que se apaga en 0,1 s. Los cubos de una lista caen
  repartidos entre dos palabras (`T0`, `T1`), con 0,01 s de temblor para que no caigan a la vez.
- **El golpe** (`obra.golpe`): el cubo que cierra cae desde 5,5 bloques en 0,23 s y se aplasta un 40 %; en ese
  instante, polvo de cubos en anillo (`Polvo`) y sacudida. Uno por frase importante, en su palabra fuerte.
- **Lo que se va** salta y encoge (`obra.desmonta`, o `{ fuera: T }` en un cubo). Nunca se desvanece.
- Humo, chispas y vaho también son cubos lisos. Las luces se encienden en tres golpes rápidos (`encendido`).

## 3. Las piezas del kit

Todas están en `motor/src/` y en `muestras.jpg`.

| Ingrediente | Archivo | Qué |
|---|---|---|
| Estudio | `main.js` | `makeStage({ fondo, sol, sombra, centro })`; `ESTUDIOS` (crema, coral, menta, mostaza, lila, petroleo, noche) |
| Materiales | `materiales.js` | `material(tipo)`, `materialTonos(tipo)`, `tonoDe(tipo, x, y, z)`, `PALETA`, `COLORES`, `TIPOS`, `CUBO`, `encender(tipo, k)` |
| Lienzos | `texturas.js` | `texFondo` (el degradado), `texSombra` (la mancha de contacto), `texHalo`, `aTextura(canvas)` |
| La obra | `bloques.js` | `new Obra(scene, { origen, escala })`: `pon`, `anade`, `capas`, `frente`, `programa`, `golpe`, `desmonta`, `pivota`, `listo`, `mueve`, `caja`, `fin`, `caidos(t)` |
| Formas base | `formas.js` | `caja`, `anillo`, `esfera`, `cilindro`, `disco`, `piramide`, `linea`, `camino`, `flecha`, `dibujo` |
| Suelo | `mundo.js` | `isla` (la peana), `colina` (peana escalonada), `sueloSombra`, `arbol` (también crece), `mata`, `lejos`, `quietos`, `ruido` |
| Figuras | `figuras.js` | `persona`, `casa` + `interior`, `pantalla` (con `ui`), `cartel`, `etiqueta`, `cajaR`, `tintaSobre`, `LETRA` |
| Cifras de cubos | `letra.js`, `texto.js` | `pixeles` (la rejilla 5 × 7); `rotulo(obra, texto)`, `new Marcador(scene)` |
| Efectos | `efectos.js` | `Polvo`, `Salpicadura`, `Escarcha` (vaho frío o vapor), `Humo`, `Chispas`, `halo`, `encendido` |
| Lo transparente | `volumen.js` | `cristalPlano(an, al)`, `agua(an, al, fo)` con `.nivel(h)`, `vitrina(an, al, fo, { tapa })` |
| Herramientas y botones | `figuras.js` | `martillo()`, `llave()` (para `p.mano('derecha')`), `boton3d()` con `.pulsa(t, T)`, `teclado()` con `.pulsa(t, [[T, fila, col]])` |
| Cámara | `camara.js`, `anim.js` | `encuadra`, `cajaDe`, `cam`, `place`, `vuelta`, `sacudida`, `ponCam`, `distanciaPara`, `distanciaAncho`, `rutaCam`, `orbita`, `pulso`; curvas `smooth`, `kf`, `pasa`, `range`, `rebote`, `azar` |

- **La persona** (`persona({ ropa, pantalon, piel, pelo, peinado, gafas, cara, alto })`): `pose`, `anda`, `saluda`,
  `senala`, `celebra`, `trabaja(t)` (martillea; `golpeEn(t)` dice cuándo da), `encoge(t, T)`, `lleva()` y
  `llevaAndando(t)` (con `delante(obj)`), `mano('derecha' | 'izquierda')`, `cara(gesto)`.
- **El marcador** (`new Marcador(scene, { largo, tipo, origen, escala })`): `pon(texto, t, tCambio, antes)` en cada
  fotograma, con textos de cualquier largo en cualquier orden (1 → 365). `m.grupo`, `m.im`, `m.ancho`.
- **La pantalla** (`pantalla()`): coordenadas en unidades de 16 por bloque, pintadas a 4 veces esa resolución.
  `ui.texto(s, x, y, k, color)` (k = 1 son 8 unidades de cuerpo; en el vídeo, `k` de 1,5 en adelante),
  `ui.parrafo` (parte por palabras), `ui.redondo`, `ui.barra`, `ui.boton`, `ui.cursor`, `ui.letra('mono' | 'sans')`.
- **La etiqueta** (`etiqueta(texto, { alto, fondo, color })`): una pastilla que mira a la cámara; la tinta se elige
  sola (oscura sobre claro, crema sobre oscuro). Para escalarla, guarda `sprite.scale` al crearla y multiplícalo.
- **Girar sobre una esquina** (`obra.pivota([rx, ry, rz], [px, py, pz])`): una estantería que se tuerce sobre su
  pata, una tapa que se abre, un vaso que se vuelca.

### La obra, en detalle

```js
const obra = new Obra(scene, { origen: [0, 0, 0] });   // x, z: centro del cubo; y: su cara de abajo
obra.pon('coral', 0, 0, 0, { T: 1.2 });                 // un cubo que cae en 1,2 s (sin T: ya está puesto)
obra.anade(esfera(3, [0, 3, 0]), 'petroleo', { T0: 1, T1: 2.5, orden: 'abajo' });
obra.capas([                                             // vista desde arriba, capa a capa (la 1.ª fila, atrás)
  ['mmm', 'm.m', 'mmm'],
  ['.c.', 'c.c', '.c.'],
], { m: 'roble', c: 'cristal' }, { T0: 0.5, T1: 1.5 });
obra.frente(['.#.', '###', '.#.'], { '#': 'menta' }, { fondo: 2, T0: 2, T1: 2.6 });  // de frente, en x-y
obra.golpe(obra.pon('mostaza', 0, 6, 0), 3.0);           // el que cierra
obra.listo();                                            // al final de build()
// en update: obra.mueve(t)
```

Órdenes (`orden`): `'abajo'` (capa a capa dando la vuelta: el más bonito), `'lista'` (como vienen: caminos,
procesos), `'x'` (de izquierda a derecha: flechas, cifras), `'y'`, `'centro'`, `'desde'`, `'arriba'`, `'azar'`.
Varias obras en la misma escena sirven para mover cada una entera (`obra.grupo.position`, `.rotation`, `.scale`).

## 4. Cómo se dibuja algo nuevo

El kit no trae «un camión», «un cubito de hielo», «una nevera», «un servidor» ni «una gráfica de barras». Se hacen
así, siempre igual:

1. **Escoge la escala.** Una persona son 2 bloques (o 3 si tiene que verse al lado de algo grande). Si es lo
   importante del plano, hazlo grande (que llene media pantalla): un cubito de 5 × 5 × 5, un móvil de 4 × 7.
2. **Descomponlo en formas base** (`formas.js`): una nevera es una `caja` con una `linea` de asa; un balón, una
   `esfera`; una tarta, `cilindro`s apilados; un montón, `piramide`; un cable, una `linea`; una rueda, un `disco`.
3. **Lo que tiene un dibujo propio**, dibújalo con letras: `obra.capas` si se ve en 3D, `obra.frente` si se ve de
   frente (un icono, un rayo, un símbolo inventado), con **una letra por tipo de cubo** y una leyenda.
4. **Elige los colores**: cuatro o cinco de la `PALETA` para toda la escena, con el acento en lo que importa. Lo que
   brilla, `'luz'` u `'oro'`; lo transparente, `'cristal'`, `'hielo'`, o de una pieza con `volumen.js`. **Que la
   forma diga lo que es**: si con la forma y el color no se reconoce a la primera, añádele el detalle que lo nombra
   (patas, asa, tapón, botones). Nunca una textura.
5. **Una pieza que no es de cubos** (un mango, un marco, un botón): una caja redondeada, `new THREE.Mesh(cajaR(an,
   al, fo), material('petroleo'))`.
6. **Ponle su construcción**: cada parte cae en la palabra que la nombra (`T0`, `T1` de la voz), con el orden que
   cuenta algo. El detalle final, con `obra.golpe`.
7. **Si algo se mueve entero**, hazlo en su propia obra y mueve `obra.grupo` por `t` (o `obra.pivota`). Si cambia de
   estado (se derrite, se rompe, se vacía), quita cubos con `obra.desmonta` o `{ fuera: T }` y pon los nuevos.
8. **Mira el fotograma** (`ver.mjs`) y corrige escala, color y encuadre.

Ejemplos de temas distintos con las mismas piezas:

- **Un ahorro que crece**: peana escalonada sobre fondo petróleo; moneda (`disco` mostaza) con su cifra de cubos;
  montón (`piramide`) que sube; `Marcador` hueso que corre; chispas al cerrar.
- **Cómo se hace un mueble**: tarima clara sobre fondo coral; una figurita con martillo; la estantería de roble que
  sube cubo a cubo; libros de colores de la paleta; se tuerce con `pivota`.
- **Un programa en el ordenador**: monitor grande con `ui.letra('mono')`, la orden que se escribe, `ui.barra`;
  teclado de cubos; las piezas revueltas que se ordenan por colores.
- **Por qué flota el hielo**: `vitrina` con `agua()` dentro, un cubo de `'hielo'` que sube y se queda con el 90 %
  dentro, `Salpicadura`, `flecha` coral hacia arriba; fondo menta.

## 5. Los subtítulos

`estilos/voxel/subtitulos.mjs`: Inter Tight extranegrita a **76 px** (nunca menos de 58), en minúscula de frase,
**rectos** (sin giros, sin ondas, sin letras que caen), tinta `#22303a` sobre una **tarjeta crema** `#faf5ea` de
esquinas redondeadas con sombra suave. La tarjeta crece con las palabras que van sonando y cada palabra sube 14 px al
aparecer. La palabra clave (`"clave"` en el guion) va en su **pastilla terracota** `#c9583f` con la letra crema, con un
pequeño rebote de escala. Arriba, de y 318 a 510, centrados y entre x 130 y 950; de 1 a 3 palabras, 2 líneas como
mucho. La tarjeta los hace legibles sobre cualquier fondo; aun así, no pongas nada importante por encima de y 540.

## 6. Lo que no puede faltar

- Cubos de color liso con la arista redondeada; tres tonos por material; ninguna textura.
- Fondo de estudio de un color, peana con su sombra de contacto, luz cálida con sombra blanda.
- Paleta corta por escena (cuatro o cinco colores de la `PALETA`).
- Algo que **se construye o cambia en cada frase**, cubo a cubo, en las palabras de la voz.
- **Un golpe** (cubo que cierra, polvo, sacudida) en el momento fuerte de la frase que lo tiene.
- La cosa principal grande, en la franja central (`encuadra`); la cámara siempre en movimiento; pocos cortes.
- Rótulos en pastilla con Inter Tight; cifras grandes de cubos.
- Datos de verdad en las cifras y los rótulos (si falta un dato, se pregunta).

## 7. Lo que ya ha fallado

- **Parecerse a un videojuego concreto** (la primera versión del look): bloques de hierba sobre tierra con textura de
  16 píxeles, cielo azul con nubes planas de bloques, un muñeco cúbico de camiseta turquesa y letra pixelada con
  contorno. Todo junto evoca un juego conocido y no puede salir en el catálogo. **No se imitan juegos**: ni sus
  texturas, ni su cielo, ni sus proporciones de personaje, ni su letra. Vóxel es un género, no un juego.
- **Primer encuadre demasiado cerca y cortado**: la distancia se calcula con `encuadra([...])`, el conjunto entero,
  no la cosa sola ni a ojo.
- **El hielo encima del agua, no en ella**: algo que flota se hunde casi entero (el hielo, un 90 %).
- **Motas de colores en el agua**: dos superficies transparentes en el mismo plano. Con `agua()` y `vitrina()` no
  pasa; deja 0,02 bloques entre el agua y el cristal.
- **Una escena que no se reconoce**: cada objeto lleva el detalle que lo nombra.
- **Dos piezas del mismo color pegadas** (columnas petróleo delante de un pedestal petróleo): se funden. El pedestal o
  el soporte, en un color neutro (arena, crema, hueso).
- **Una cifra pegada al subtítulo o tapada por el decorado**: la cifra va delante de todo y por debajo de y 540.
- **La figurita diminuta al lado de algo grande**: `alto: 3` y más cerca de la cámara.
- **La cámara quieta entre dos golpes**: cada tramo de `rutaCam` va a un encuadre distinto (otro ángulo o un poco más
  cerca), aunque sea poco.
- **Una etiqueta enorme**: `alto` es el alto de la pastilla en bloques; 0,7 a 1,1 basta a 15 bloques.
- `encender(tipo, k)` cambia el material de **todos** los cubos de ese tipo: llámalo en `update`, en cada fotograma.
- **Chispas y Polvo sin `mueve()`**: nacen escondidos; si no llamas a `mueve(t, ...)` en cada fotograma no salen.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5 --fps 2 --ancho 270`: la hoja de fotogramas. Mira que los cubos caen en su
  palabra, que el golpe está en la palabra fuerte, que el subtítulo no tapa nada y que lo importante llena la franja.
- `node motor/ver.mjs <proyecto> 2.4`: un fotograma grande (las aristas, las caras, la letra).
- `node motor/revisar.mjs <proyecto>`: hojas de frases y cortes y los avisos.
- `node estilos/voxel/muestras.mjs` rehace `muestras.jpg`; `--solo "<pieza>" --salida <dir>` saca una pieza en grande.

## 9. Cuando el motor no tiene lo que necesitas

- **Si falta una pieza** (un animal, un vehículo, una máquina), dibújala en el `shots.js` del proyecto con el paso a
  paso del punto 4. Si sirve para más temas, anótalo en `notas.md` para pasarla al kit (con su muestra en
  `muestras/piezas.js`).
- **Si falta un color**, cualquier `'#rrggbb'` vale, pero antes mira si la `PALETA` tiene uno que encaje.
- **Si falta un movimiento**, muévelo por `t` con las curvas de `anim.js` (`kf`, `pasa`, `smooth`) sobre
  `obra.grupo`, nunca guardando estado.
- **Lo que este look no hace bien**: aspecto de foto o de producto real, texto largo dentro de la imagen, líquidos y
  humo realistas (aquí son cubos o piezas lisas). No tiene oclusión ambiental de pantalla ni profundidad de campo
  (sin posproceso): la sombra de contacto la hace la mancha de `sueloSombra`.
- Si algo de verdad no se puede, se dice en `notas.md` y se resuelve con otra pieza del look: no se mete otra estética.
