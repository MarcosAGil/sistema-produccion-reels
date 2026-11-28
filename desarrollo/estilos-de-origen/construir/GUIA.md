# Construir

```
┌──────────────────────┐
│  cielo con nubes     │  el cielo de verdad, con el sol que se mueve
│ ▛▀▀▀▀▀ casa ▀▀▀▀▀▜   │  la casa de dos plantas, el patio, los árboles
│ ░░░ césped a rayas ░ │  el césped de briznas, con las rayas del cortacésped
│ ▓▓▓▓▓  Huecos  ▓▓▓▓▓ │  el subtítulo, una palabra, en el centro (52 %)
│ ▓▓▓┃~~agua~~~┃▓▓▓▓▓▓ │  el corte del suelo, como una tarta: lo que se construye
│ ░░░░ arena ░░░░░░░░░ │  las capas del suelo, de la tierra vegetal a la roca
│ ▒▒▒▒ arcilla ▒▒▒▒▒▒▒ │
└──────────────────────┘
```

Un explicativo de construir cosas de todos los días en el jardín de una casa, hecho con código en three.js y con
aspecto de foto: un bloque de jardín cortado como una tarta, con la casa detrás y las capas del suelo a la vista, y
paso a paso se construye algo (una piscina, un pozo, un estanque, un huerto) con sus medidas y sus materiales reales.
Es una escena de Chrome con materiales de verdad: texturas hechas por código, relieve, rugosidad, luz de cielo,
sombras suaves, oclusión ambiental y niebla.

Mira primero:
- `estilos/construir/muestras.jpg`: lo que el motor ya dibuja, pieza a pieza, con el nombre de cada función.
- `estilos/construir/ejemplo/piscina-jardin/`: el arranque de un vídeo (10 s, 2 frases) en español, con sus 9 pasos
  (idea con fuentes, guion, plan, dos hooks, planos, sonido, notas). «Si cavas un agujero en tu jardín y lo llenas con
  la manguera, tienes una piscina. Pero la mitad de la tierra son huecos, y se bebe el agua como una esponja.» Su
  `video/escena/src/shots.js` es el mejor punto de partida: un mundo, un `estado(t)` y una cámara que no para.
- Los dos planos de partida de `estilos/construir/motor/src/shots.js` (8 s, sin voz): se cava, se llena y la tierra se
  bebe el agua.

Dibuja con WebGL en un Chrome sin ventana, a 1080 × 1920 y 60 fotogramas por segundo. El primer fotograma de cada hilo
tarda 2 o 3 s (texturas y sombras); los demás, de 0,1 a 0,2 s. Los 10 s del ejemplo, con `--hilos 2`, en algo más de
2 minutos.

## Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio de este estilo es que los planos
no se dibujan con el kit: son los `SHOTS` de una copia del motor three.js.

- **La primera vez:** `bash estilos/kit/preparar.sh` (three.js y Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo construir` crea el proyecto con `video/escena/` (`index.html` y `src/`,
  copiados de `estilos/construir/motor/`) y `video/aperturas/`. Lo que cambies en `video/escena/src/` es solo de ese
  vídeo. Hasta que tenga voz, `ver.mjs` no lo enseña.
- Los subtítulos los pone la carpeta con los del estilo (`estilos/construir/subtitulos.mjs`, ver abajo). En
  `shots.js`, `CAPTIONS = []`.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Renderiza con `--hilos 2` si otras sesiones
  trabajan a la vez (y `PAGINAS=1` para las hojas).
- **Si el guion dice IA,** en la voz va «ía» (lo que se dice), aunque el texto lo escriba en mayúsculas.

## El contrato de `src/shots.js`

```js
import { v as voz } from '/escena/voz.js';
import { mundo, HUECO, SOL } from './mundo.js';
import { cam, place, rutaCam, range, smooth, lerp, pulso } from './anim.js';

export const DURATION = voz.duracion;        // el final del último plano: la duración de la voz
export const CAPTIONS = [];                  // vacío: los subtítulos los pone la carpeta
export const FADES = [];                     // [empieza, lleno, sigue lleno, acaba]: a negro

const F1 = voz.frase(1);
export const T = { jardin: F1.t('jardín'), llenas: F1.t('llenas'), piscina: F1.t('piscina') /* ... */ };

// todo el jardín en el segundo t (lo comparten todos los planos)
export function estado(t) {
  return { t, cavado: lerp(0.42, 1, smooth(range(t, 0, T.jardin + 0.45))), nivel: -9, chorroOp: 0 /* ... */ };
}

function excavar({ makeStage }) {             // un plano: se llama por el nombre de esta función (01-excavar)
  const J = mundo(makeStage), c = cam(38);
  return { scene: J.scene, camera: c, update(lt, t) {   // lt: el segundo dentro del plano; t: el del vídeo
    J.pon(estado(t));
    const e = rutaCam(t, [[0, ENC.tarta], [T.jardin + 0.25, ENC.general] /* ... */]);
    const p = pulso(t, 0.8); place(c, e.pos.map((x, i) => x + p[i]), e.mira);
    return { sombraEn: [0, 0, -5] };          // y si hace falta: ao (1), bloom (0,12), exposure (1)
  } };
}

export const SHOTS = [
  { start: 0, end: T.corte, build: excavar, tr: 'sigue' },  // tr: 'sigue' → el siguiente entra sin corte
  { start: T.corte, end: DURATION, build: empapa },
];
```

- **`build({ makeStage, renderer, W, H })`** se llama una vez por plano y devuelve `{ scene, camera, update }`.
- **`makeStage({ sol, fuerza, sombra, niebla, entornoLuz })`** (en `main.js`): el cielo con nubes, la luz de entorno
  (el mismo cielo, por PMREM), el sol con sombras suaves de 4096 px que cubren `sombra` metros, la luz de relleno y la
  niebla del aire. `scene.userData.ponSol(dir, centro)` mueve el sol (el ejemplo lo gira un poco: pasan las horas).
- **`update(lt, t)`** pone cada cosa en su sitio para ese segundo y devuelve, si hace falta: `sombraEn` (el centro de
  la sombra, el de lo que se ve), `ao` (la oclusión ambiental, de 0 a 1), `bloom` (0,12) y `exposure` (1).
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente: la carpeta dibuja fotogramas sueltos, en hilos y
  sin orden. Lo que parezca azar, con semilla (`azar(semilla)`); los terrones vuelan por `t`, no por fotogramas.
- **Los segundos salen de la voz:** `voz.t('palabra')`, `voz.frase(n)` con `inicio`, `fin` y `.t('palabra')`,
  `voz.duracion`. En el ejemplo, todas las palabras que mueven algo están juntas arriba, en `export const T`, y
  `sonidos.js` saca de la voz los mismos segundos.
- **Transiciones:** un plano entra con «corte» (lo normal), con «sigue» si el anterior tiene `tr: 'sigue'` o con
  «fundido» si empieza dentro de un `FADES`. En este estilo lo normal es **un solo sitio y ningún corte**: el jardín no
  cambia, cambia lo que se construye y la cámara viaja.

### Un mundo, un estado

El jardín se monta una vez (`mundo(makeStage)` en `mundo.js`, que lo guarda) y cada plano lo pone en su segundo con
`J.pon(estado(t))`. `pon` recibe **todo** lo que se mueve, no solo lo de ese plano:

| Campo | Qué |
|---|---|
| `t` | el segundo del vídeo (el viento, los terrones, el chorro) |
| `cavado` | de 0 (césped entero) a 1 (el agujero cavado del todo) |
| `montonK` | lo que ha crecido el montón de tierra (igual que `cavado`) |
| `cavarDe: [t0, t1]` | de cuándo a cuándo vuelan los terrones del agujero al montón (null: ninguno) |
| `nivel` | la altura del agua en metros (el césped está en 0); por debajo del fondo, no hay agua |
| `chorroOp` | el chorro de la manguera (0 a 1) |
| `humedo: [radio, cantidad]` | la tierra mojada alrededor del agujero: hasta dónde llega y lo oscura que está |
| `flechasOp` | las flechas azules del agua que se va (0 a 1) |
| `sol`, `centroSombra` | de dónde viene el sol y dónde se centra su sombra |

Lo que se construye se mide en metros de verdad: `HUECO = { x0, x1, atras, fondoDelante, fondoAtras }` (en el
ejemplo 4 × 8 m, de 1,8 a 1,2 m de hondo, las medidas de una piscina familiar), y el montón, la manguera y las flechas
se colocan con esas medidas. **Para construir otra cosa** (un pozo, un estanque, un huerto), copia el patrón en el
`mundo.js` del proyecto: el bloque con su hueco, lo que se añade paso a paso y un campo nuevo de `pon` por cada paso.

## Las aperturas (la segunda idea de hook)

`video/aperturas/01-algo.js` es un módulo que cambia el `build` del plano 01. Se prueba con
`ver.mjs ... --apertura 01-algo` y `render.mjs ... --borrador --hasta 6 --apertura 01-algo`.

```js
import { mundo } from '../escena/src/mundo.js';
import { estado, camExcavar, ponCam } from '../escena/src/shots.js';
import { cam } from '../escena/src/anim.js';

export default (SHOTS) => { SHOTS[0].build = cielo; };

function cielo({ makeStage }) {
  const J = mundo(makeStage), c = cam(38);
  const ALTO = { pos: [0.6, 21, -1.5], mira: [0.2, -0.4, -7.5] };    // DENTRO de la función (ver abajo)
  return { scene: J.scene, camera: c, update(lt, t) {
    J.pon(estado(t));
    ponCam(c, camExcavar(t, ALTO), t);                                 // empieza arriba y acaba igual que el 01
    return { sombraEn: [0, 0, -5] };
  } };
}
```

- La carpeta añade el import de la apertura al final de `shots.js`, así que **los dos módulos se importan entre sí**:
  lo que importes de `shots.js` no existe aún fuera de las funciones. Una constante arriba del archivo que lo use da
  `ReferenceError` y la página no carga.
- Si el 02 entra con «sigue», la apertura acaba **exactamente** donde acaba el 01: el ejemplo lo consigue pasando a la
  misma ruta de cámara (`camExcavar(t, inicio)`) otro encuadre de entrada.
- El ejemplo guarda la apertura que no se eligió (`01-cielo.js`, el picado desde 21 m) como muestra.

## El lenguaje visual

### Lo que se ve siempre

- **El bloque cortado como una tarta:** el jardín es un bloque de 120 × 16 m que acaba en un corte recto delante de la
  cámara. En el corte, las capas del suelo (`CAPAS`), de arriba abajo:

  | Capa | Techo | Color |
  |---|---|---|
  | tierra vegetal (con raíces) | 0 | `#3a2a1e` |
  | tierra parda | -0,38 m | `#7a5434` |
  | arena | -1,55 m | `#c2a476` |
  | arcilla | -1,95 m | `#94573a` |
  | piedras | -3,6 m | `#8a8173` |
  | roca | -5 m | `#575049` |

  Son un perfil de dibujo: los horizontes del suelo existen, pero su grosor y su orden cambian en cada sitio. Si el
  guion habla de un suelo concreto, cambia `CAPAS` con su fuente en `idea.md`; si no, la voz no dice nada de ellas.
- **La casa detrás:** dos plantas, revoco blanco, tejado de teja mixta, contraventanas, puerta corredera con porche,
  patio de baldosas, canalón y chimenea. Las casas de los vecinos, la valla de madera, árboles y setos al fondo.
- **El césped a rayas:** briznas de verdad (instancias) con las rayas del cortacésped y un poco de viento, encima de
  una textura de césped que se ve de lejos.
- **El cielo de un día claro:** degradado, nubes que se mueven despacio y un sol que da sombras suaves y largas.

### Paleta y luz

- **Los colores son los de las cosas:** verdes del césped, marrones y ocres de la tierra, terracota del tejado, blanco
  roto de la fachada, el agua verdiazul turbia de una piscina recién llenada con manguera (`#5f8478`, más oscura al
  fondo). Nada saturado de más; el color fuerte lo ponen el césped y la arcilla.
- **El único color de dibujo es el azul de las flechas** (`#2f7cf6`): lo que no se ve (el agua que se mete en la
  tierra). Se usa poco y en lo que la voz explica.
- **ACES** con exposición 1, oclusión ambiental (GTAO), un brillo muy suave y grano fino con viñeta: lo que separa una
  foto de un juguete de plástico.

### La cámara

Siempre en marcha, con un pulso de cámara en mano muy suave (`pulso(t, 0.8)`). Va de un encuadre a otro por las
palabras con `rutaCam(t, [[t, { pos, mira }], ...])`, sin pararse en medio. Los encuadres del ejemplo (`ENC`):

| Encuadre | Para |
|---|---|
| `tarta`: pegada al corte, un poco por encima del césped | el hook: se ven el borde del agujero, el césped y las capas |
| `general`: a 17 m, a 2,4 m de alto | la casa, el césped y el corte: dónde estamos |
| `manguera`: encima del agujero, mirando dentro | lo que se hace dentro (el chorro, el agua que sube) |
| `corte`: pegada al corte, al lado del agua | lo que pasa en la tierra (se moja, las flechas) |
| `baja`: de frente al corte, a la altura del césped | un nivel que sube o baja, contra las capas |

## Las piezas

Todas están en `muestras.jpg`, con su nombre.

### El jardín (`jardin.js`)

| Pieza | Para qué |
|---|---|
| `bloque(hueco)` → `{ grupo, set(k), fondo(z) }` | el bloque de jardín con el corte, y el agujero que se cava de 0 a 1 (paredes y fondo con bultos); `fondo(z)` da la altura del fondo |
| `briznas({ zonas, densidad, evita, rayas })` | el césped de briznas; cada zona `{ x0, x1, z0, z1, densidad, alto, cae, inclina, y, libre }` |
| `piedrasCorte({ evita })` | las piedras que asoman en el corte |
| `casa({ x, z, ancho, fondo, plantas, pared, persiana, puerta })` | la casa entera |
| `arbol({ x, z, alto, copa, seed, tono, hojasN })`, `arbusto({ x, z, r })`, `valla(x0, x1, z)` | lo de alrededor |
| `monton({ x, z, radio, alto })` → `{ mesh, set(k), cima() }` | el montón de tierra que crece |
| `terrones({ n })` → `.set(t, t0, t1, desde(r), hasta(r))` | los terrones que vuelan del agujero al montón, en arco |
| `pala()` | la pala clavada en el montón |
| `manguera(puntos, { radio })` → `{ grupo, punta, dir }` | la manguera verde por el césped, con su boquilla de latón |
| `chorro()` → `.set(t, punta, dir, caida, op)` | el chorro en arco, con su brillo que corre y las gotas al caer |
| `agua(hueco)` → `.set(nivel, fondo, rizo)` | el agua: la superficie con olas y las ondas del chorro, y su corte con motas y rayos de luz; si el fondo sube, el agua se queda en la parte honda |
| `flechas(lista)` → `.set(t, op)` | las flechas azules que se deslizan: el agua que se va |
| `geoPiedra(seed)` | una piedra con bultos (terrones, piedras) |

### Los materiales y las texturas (`materiales.js`, `texturas.js`)

- `tierra({ capas, tono, escala, humedad })`: tierra con relieve en tres proyecciones, con capas por altura (`capas:
  true`) o suelta de un color (el montón, los terrones). Se moja sola alrededor del agujero con `U.uHumedo`.
- `cesped({ rayas })`, `uvMundo(geo, escala)` (la textura a escala del mundo, para que no se estire).
- `crearMateriales()`: revoco, zócalo, tejas, baldosas, madera, vallas, corteza, marcos, persiana, vidrio, canalón,
  ladrillo, acero, latón, plástico negro, manguera verde, tierra suelta y de corte, piedra y césped. Todos con color,
  relieve y rugosidad: nada liso y de un color en algo más grande que una mano.
- `texturas.js`: tierra, césped, madera, tejas, revoco, baldosas, corteza, hojas, olas y estrías, hechas con ruido
  (`fbm`) en un canvas, con su mapa de relieve. Se hacen una vez.
- `U` (uniforms compartidos): `uT` (el tiempo), `uHueco`, `uFondoZ`, `uHumedo`, `uSol`.

### La animación (`anim.js`)

`range`, `smooth`, `lerp`, `easeOut`, `kf` (por claves), `pasa` (por claves sin pararse), `azar(semilla)`,
`cam(fov)`, `place(c, pos, mira)`, `pulso(t, amp)`, `mezclaCam(A, B, k)`, `rutaCam(t, claves)`, `orbita`.

## Los subtítulos

Los del estilo (`estilos/construir/subtitulos.mjs`): los del formato original de estos vídeos, una palabra cada vez,
en el centro de la pantalla (al 52 %, donde se juntan el césped y el corte), en Inter de 92 px, blanca y gruesa, con
contorno oscuro de 19 px, un halo oscuro ancho debajo y sombra. La palabra clave de cada frase (`clave` en
`guion.json`), en amarillo `#ffd23f`. Sin franja: el contorno y el halo la separan de la fachada, el cielo o el agua.
Cada palabra sale **entera** en el primer fotograma en que suena (el salto de entrada es solo de tamaño, nunca de
transparencia) y se queda hasta la siguiente. No se tocan: si tapan algo, se mueve la cámara.

## Lo que no puede faltar

- **El corte como una tarta y la casa detrás,** en casi todos los fotogramas: es lo que dice «estamos en un jardín, y
  esto es lo que hay debajo».
- **Algo se construye o cambia todo el rato,** en las palabras que lo dicen: se cava, sube el agua, se moja la tierra,
  baja el nivel. Lo que la voz nombra se ve en su palabra.
- **Medidas y materiales reales,** con su fuente en `idea.md`: el tamaño del agujero, lo que pesa, lo que se tarda. Lo
  que no tiene fuente, ni se dice ni se dibuja como dato.
- **Las cosas se reconocen a la primera:** una pala de verdad, una manguera verde de jardín con su boquilla, una casa
  como las de una urbanización. Inspiradas, sin marcas.
- **Ningún texto encima del dibujo** (ni cifras ni rótulos): lo cuenta la voz y lo enseña la imagen.
- **La cámara en marcha** desde el fotograma 0 hasta el último.
- **Lo importante entre y 300 y 1500:** el subtítulo está en y 998 (más o menos de 940 a 1060) y los botones de la red
  a la derecha desde y 1050.

## Lo que ya ha fallado

- **Manchas negras por bloques:** un NaN en el render que el brillo extendía a media pantalla. Ahora un paso limpia los
  NaN antes del brillo; si vuelve a pasar, busca una normal rota o una división por cero en un shader.
- **Un plano del césped que tapaba la boca del agujero:** el césped de los lados va solo fuera del bloque.
- **La tierra parecía burbujas:** demasiadas piedrecitas redondas en la textura. Pocas, pequeñas y suaves.
- **El agua parecía una losa gris o plástico caqui:** el agua es turbia y verdiazul, más clara arriba, con motas y rayos
  de luz, y su superficie refleja poco el cielo.
- **La manguera se perdía entre las briznas:** va a 4,5 cm del suelo y con 1,5 cm de radio.
- **El encuadre de la manguera era casi todo césped:** a ras de suelo, el césped llena la pantalla. Más alta, mirando
  dentro del agujero.
- **Un arranque que era solo una pared marrón:** pegada al corte y por debajo del césped no se entiende que es un
  jardín. La cámara un poco por encima del césped: que asomen el borde del agujero y la hierba.
- **Una bajada de agua que no se notaba:** con la cámara moviéndose mucho y el agua bajando poco. Que baje hasta que
  asome el fondo, y la cámara de frente al corte, casi quieta, mientras baja: el nivel contra las capas.
- **Subtítulos pálidos sobre la fachada o el agua:** entraban con transparencia y justo en su palabra estaban a medio
  aparecer. Ahora salen enteros, con contorno más grueso y halo.
- **El picado desde arriba enseñaba el vacío bajo el bloque:** desde arriba, la cámara más atrás (`z` negativo) para
  que el borde del corte salga por abajo.
- **`revisar.mjs` y un «sigue» con la cámara en marcha:** el salto que mide (3,3 en el ejemplo) sale del movimiento,
  del agua y del grano, no de un salto. Míralo con `ver.mjs <proyecto> corte n`.

## Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo y la palabra que suena.
  `ver.mjs <proyecto> 1.7` uno solo, grande. `ver.mjs <proyecto> palabra huecos`, `... corte 1`. `--apertura 01-algo`
  con la otra apertura.
- `node motor/revisar.mjs <proyecto>`: los planos, los «sigue» que saltan, los huecos de sonido y las hojas
  `frases.jpg` y `cortes.jpg`.
- Para depurar en la consola de la página: `window.__post` tiene el composer, la oclusión, el brillo y los uniforms.
- `node estilos/construir/muestras.mjs` vuelve a hacer `muestras.jpg`; `--solo "<nombre>"` hace una pieza (en
  `--salida <carpeta>`). Las piezas están en `estilos/construir/muestras/piezas.js`: una pieza nueva del motor, una
  pieza nueva en la hoja.

## Cuando el motor no tiene lo que necesitas

Hazlo en el proyecto (`video/escena/src/`), con el mismo cuidado: geometría con bultos, un material de
`crearMateriales()` o uno nuevo con su textura de `texturas.js` (color, relieve y rugosidad), sombras y medidas en
metros. Si sirve para otros vídeos (un brocal de pozo, una lona, bloques de hormigón, una bomba), llévalo a
`estilos/construir/motor/src/jardin.js` con un comentario de qué es y su uso, añádelo a la hoja de piezas y apúntalo
aquí.
