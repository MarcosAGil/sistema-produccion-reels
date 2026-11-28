# Ruta

```
┌──────────────────────┐
│ [ ¿Por qué ... ? ]   │  subtítulo en pastilla oscura, la palabra clave en azul
│ [↱ Gira a la derecha]│  la instrucción del navegador, la que se tacha
│ ▢ ▢ ┌──┐ ▢  📍 ▢     │  ciudad blanca de maqueta, la ruta azul que se dibuja
│ ▢ ▢ │▣ └───┘  ▢      │  la furgoneta, el tráfico, la chincheta que cae
│ ▢ ▢ │  ▢ ▢ ▢  ▢      │  la cámara: desde arriba, detrás de la furgoneta o volando
└──────────────────────┘
```

Un explicativo de logística, mapas y desplazamientos en una ciudad blanca de maqueta, hecho con código en three.js.
Lo que cuenta la voz pasa en las calles: una furgoneta que no gira a la izquierda, la cola que espera en el cruce,
cien paradas que caen sobre el barrio, mil rutas posibles que lo llenan, el país entero con sus carreteras. La cámara
cambia de escala sin cortar: desde detrás de la furgoneta sube a ver el barrio desde arriba, y de ahí al país.

Mira primero:
- `estilos/ruta/muestras.jpg`: lo que el motor ya dibuja, pieza a pieza, con el nombre de cada función.
- `estilos/ruta/ejemplo/giros-izquierda/`: un vídeo entero en español, de 48 s, con sus 9 pasos (idea con fuentes,
  guion, plan, dos hooks, planos, sonido, notas). Sus planos (`video/escena/src/shots.js`) son el mejor punto de
  partida: un mundo compartido por varios planos, persecución que sube a cenital, picado a la calle, el país, una
  comparación de escala con piscinas y un final que enlaza con el principio.
- Los tres planos de partida de `estilos/ruta/motor/src/shots.js` (15 s, sin voz): la ruta desde arriba, la
  persecución y el país.

Dibuja con WebGL en un Chrome sin ventana, a 1080 × 1920 y 60 fotogramas por segundo. En un Mac, una hoja de
`ver.mjs` tarda unos segundos y el vídeo entero unos minutos. Sin una tarjeta gráfica que sirva, `GL=swiftshader`
(mucho más lento).

## Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio de este estilo es que los planos
no se dibujan con el kit: son los `SHOTS` de una copia del motor three.js.

- **La primera vez:** `bash estilos/kit/preparar.sh` (three.js y Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo ruta` crea el proyecto con `video/escena/` (`index.html` y `src/`,
  copiados de `estilos/ruta/motor/`) y `video/aperturas/`. Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- Los subtítulos los pone la carpeta con los del estilo (`estilos/ruta/subtitulos.mjs`, ver abajo). En `shots.js`,
  `CAPTIONS = []`.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Renderiza con `--hilos 3` si otras sesiones
  trabajan a la vez (y `PAGINAS=1` para las hojas).

## El contrato de `src/shots.js`

```js
import { v } from '/escena/voz.js';
export const DURATION = v.duracion;          // el final del último plano: la duración de la voz
export const CAPTIONS = [];                  // vacío: los subtítulos los pone la carpeta
export const FADES = [];                     // [empieza, lleno, sigue lleno, acaba, color]: color por defecto azul noche

function cruce({ escenario }) {              // un plano: se llama por el nombre de esta función (01-cruce)
  const scene = escenario({ niebla: [35, 120] });
  const c = ciudad(CIUDAD); scene.add(c.grupo);
  const cam = camara(42);
  return {
    scene, camera: cam,
    update(lt, t) {                          // lt: el segundo dentro del plano; t: el del vídeo
      poner(cam, cenital(c.nodo(9, 14), 40));
      scene.userData.foco(x, z, 26);         // la sombra del sol, alrededor de lo que se ve
      return { tilt: { centro: 0.5, ancho: 0.24, fuerza: 6 }, bloom: 0.25 };
    },
    dibujaUI(g, lt, t, P) {                  // la capa 2D: tarjetas, etiquetas, cifras, giros
      const s = P(x, 2, z);                  // un punto del mundo en la pantalla: { x, y, visible }
      tarjeta(g, s.x, s.y - 40, { titulo: 'Tu casa', linea: 'a 6 min' }, range(t, 3, 3.4));
    },
  };
}

export const SHOTS = [
  { start: 0, end: v.t('cada'), build: cruce, tr: 'sigue' },   // tr: 'sigue' → el siguiente entra sin corte
  { start: v.t('cada'), end: DURATION + 1, build: barrio },
];
```

- **`build({ escenario, W, H })`** se llama una vez por plano y devuelve `{ scene, camera, update, dibujaUI }`.
- **`escenario({ cielo, niebla, sol, fuerza })`:** el cielo (`'dia'`, `'tarde'` o `'mar'`), la niebla `[desde, hasta]`
  (se aleja sola cuando la cámara sube), el sol con sus sombras. `scene.userData.foco(x, z, radio)` mueve la sombra:
  solo cubre `radio` alrededor de ese punto, así que llámalo en cada `update` con el centro de lo que se ve y la mitad
  de lo que cabe en pantalla.
- **`update(lt, t)`** pone cada cosa en su sitio para ese segundo y devuelve, si hace falta:
  - `tilt: { centro, ancho, fuerza }`: el desenfoque de maqueta. Nítido en una franja (`centro` de 0 abajo a 1 arriba,
    `ancho` su media altura) y borroso arriba y abajo. `fuerza` 4 a 9 desde arriba, 0 en el país.
  - `bloom` (0,25 por defecto) y `exposure` (1).
- **`dibujaUI(g, lt, t, P)`** pinta encima del 3D con las piezas de `ui.js`. `P(x, y, z)` da el sitio en pantalla con
  la cámara del plano en ese fotograma, así que una tarjeta pegada a una chincheta la sigue aunque la cámara vuele.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente: la carpeta dibuja fotogramas sueltos, en hilos y
  sin orden. Lo que parezca azar, con semilla (`azar(semilla)`).
- **Transiciones:** un plano entra con «corte» (lo normal), con «sigue» si el anterior tiene `tr: 'sigue'` (en el
  primer fotograma del nuevo, todo igual que en el último del viejo) o con «fundido» si empieza dentro de un `FADES`.
- **Los segundos salen de la voz:** la escena tiene la voz del proyecto en `/escena/voz.js` (`v.t("palabra", n)`,
  `v.fin("palabra")`, `v.frase(n)` con `inicio`, `fin` y `.t("palabra")`, `v.duracion`). Si cambia la voz, los planos
  la siguen solos. En el ejemplo, todas las palabras que mueven algo están juntas arriba, en `export const T = {...}`,
  y `sonidos.js` usa las mismas.
- **Exporta** lo que necesiten las aperturas y `sonidos.js`: el mundo, `estado`, la cámara de un encuadre, los tiempos.

### Un mundo para varios planos

Cuando varios planos pasan en la misma ciudad (el cruce, el barrio desde arriba, la calle, el remate), constrúyela una
vez y compártela:

```js
let M = null;
export function mundo(escenario) {
  if (M) return M;
  const scene = escenario({ niebla: [35, 120] });
  // ciudad, rutas, furgonetas, tráfico, chinchetas...
  return (M = { scene, c, rojo, azul, pin, extra: [] /* lo que añada una apertura */ });
}
// todo el mundo en el segundo t del vídeo: lo que se ve, hasta dónde va cada ruta, dónde está cada furgoneta
export function estado(t) {
  const m = M;
  for (const x of m.extra) x.visible = false;
  m.azul.tramo(0, dAzul(t)); m.heroe.poner(m.trDer, dHeroe(t));
  // ...
}
```

Cada plano llama a `mundo()` en su `build` y a `estado(t)` lo primero en su `update`. `estado` lo pone **todo**, no
solo lo de ese plano: cada hilo del render construye solo los planos que le tocan, en cualquier orden, y lo que no
pongas se queda como lo dejó otro fotograma.

## Las aperturas (la segunda idea de hook)

`video/aperturas/01-algo.js` es un módulo que cambia el `build` del plano 01. Se prueba con
`ver.mjs ... --apertura 01-algo` y `render.mjs ... --borrador --hasta 6 --apertura 01-algo`.

```js
import { estado, uiCruce } from '../escena/src/shots.js';

export default (SHOTS) => { SHOTS[0].build = mapa; };

function mapa({ escenario }) {
  const m = mundo(escenario);                    // lo de shots.js, DENTRO de las funciones (ver abajo)
  const propone = cinta(m.trIzq, { color: AZUL }); m.scene.add(propone); m.extra.push(propone);
  // ...
}
```

- La carpeta añade el import de la apertura al final de `shots.js`, así que **los dos módulos se importan entre sí**:
  la apertura se evalúa antes que `shots.js`. Lo que importes de `shots.js` no existe aún fuera de las funciones: una
  constante arriba del archivo da `ReferenceError` y la página no carga (`waitForFunction: Timeout`).
- Lo que la apertura añada al mundo compartido va a `m.extra`: `estado()` lo esconde, y la apertura lo enseña en su
  `update` después de llamar a `estado(t)`.
- Tiene que acabar **exactamente** donde acaba el plano 01 normal si el 02 entra con «sigue»: la misma cámara, las
  mismas rutas a la misma distancia, la furgoneta en el mismo sitio y la misma capa 2D (o ninguna).

## El lenguaje visual

### Paleta y luz

- **La ciudad es blanca:** manzanas de casas blancas y crema, aceras claras, asfalto gris azulado, parques verde
  claro, árboles redondos. Todo lo que importa lleva color encima de ese blanco.
- **Azul `#2f7cf6`:** la ruta buena, la punta que la dibuja, los anillos, el acento de las tarjetas.
- **Rojo `#ef3b33` / chincheta `#f0483e`:** el destino y la ruta que no se coge (discontinua, `discontinua: 0.42`,
  que se apaga a media opacidad cuando se tacha).
- **Verde `#1fa35a`:** el giro bueno del navegador («Gira a la derecha»).
- **Marrón `#6b4a2f`:** la furgoneta de reparto protagonista. El tráfico va en colores sueltos y saturados; nunca el
  marrón ni el azul de la ruta.
- **Más rutas a la vez** (todas las formas de ordenar las paradas): rojo, amarillo, verde, violeta, naranja, turquesa,
  rosa. Varios colores juntos son «muchas»; una sola azul es «la elegida».
- **Cielo:** `'dia'` lo normal; `'tarde'` para un final tranquilo; `'mar'` para el país (el horizonte es mar).
- **El desenfoque de maqueta** (`tilt`) es lo que hace que parezca una maqueta: siempre algo desde arriba (fuerza 4 a
  9), casi nada a ras de calle (0 a 2) y nada en el país.

### Las escalas

Una unidad del mundo son unos 10 m. Una manzana mide 4 (`celda`), una calle 1,3 de ancho (media calle 0,65), un
carril `c.calle / 4`, la furgoneta 0,78 de largo.

| Escala | La cámara | Para |
|---|---|---|
| **calle** | `persecucion(tr, d)`, a 1 o 2 de alto; o fija a ras de suelo dentro de la calle | el giro, la espera, el tráfico de frente |
| **barrio** | `cenital` o `encuadra`, a 20 a 60 de alto | la ruta entera, las paradas, la comparación de dos rutas |
| **ciudad** | `pajaro(centro, 75 a 120)`, con `nubes()` para pasar a la siguiente | el reparto de un día, muchas rutas a la vez |
| **país** | `pais(...)` y `pajaro(centro, 100 a 170)` | las ciudades unidas, las cifras de un año |

Se pasa de una a otra **sin corte**, con `mezcla` y `tr: 'sigue'`: la persecución sube a cenital mientras la voz sigue;
desde arriba se baja en picado a la calle; para ir de la ciudad al país, la cámara atraviesa `nubes()` (o un `FADES`
a blanco, `'#ffffff'`).

## Las piezas

Todas están en `muestras.jpg`, con su nombre.

### La ciudad (`ciudad.js`)

`ciudad({ semilla, nx, nz, celda, calle, alto, torres, parques, especiales, rio })`: una cuadrícula de `nx × nz`
manzanas. La misma semilla da la misma ciudad en todos los planos.
- `especiales: { 'i,j': 'parque' | 'plaza' | 'vacio' }`: una manzana concreta (`'vacio'` para poner encima un almacén
  o una pieza propia).
- `rio: { j, amplitud, ancho, fase }`: un río que cruza con un puente en cada calle vertical.
- `c.nodo(i, j)` el cruce `[x, z]`; `c.manzana(i, j)` `{ x, z, tipo, alto }`; `c.portal(i, j, lado)` la puerta de la
  manzana que da a la calle del lado `'n' | 's' | 'e' | 'o'` (`{ puerta, bordillo }`): ahí va la chincheta de una casa.
- `c.camino(paradas, { evita, castigo, cerradas })`: la ruta por las calles que pasa por esos cruces `[i, j]`. Con
  `evita: 'izquierda'` cada giro a la izquierda cuesta `castigo` calles de más (6 por defecto, 8 en el ejemplo): sale
  la ruta del programa de reparto.
- El norte es z negativo y se circula por la derecha.

### Las rutas (`rutas.js`)

Todo se mide en distancia, no en tiempo: el plano dice qué distancia va dibujada en cada segundo.
- `trazado(esquinas, { lado, radio, curva })`: la línea que se sigue, con las esquinas redondeadas. `lado: c.calle / 4`
  la corre al carril de la derecha. `tr.en(d)` → `{ x, z, ang, dx, dz }`, `tr.largo`, `tr.giros` → `[{ d, tipo }]`
  (dónde gira y hacia dónde: para las flechas y los sonidos), `tr.pts`.
- `cinta(tr, { color, ancho, discontinua, opacidad })`: la ruta pintada en el suelo con su borde blanco.
  `.tramo(a, b)` la dibuja de la distancia `a` a la `b`; `.opacidad(k)`.
- `cabeza(color)`: la punta que dibuja la ruta, con su latido. `.poner(tr, d, t)`.
- `alAzar(c, n, { desde, paradas, semilla })`: n rutas al azar por la ciudad, para «todas las formas posibles».

### Los vehículos (`vehiculos.js`)

- `vehiculo('furgoneta' | 'camion' | 'coche' | 'avion', { color, acento })`: cajas redondeadas con faros, frenos e
  intermitentes, ruedas que giran con la distancia. `.poner(tr, d)` lo pone en el trazado mirando hacia donde va;
  `.luces({ freno, intermitente: 'izquierda' | 'derecha', t })`.
- `trafico(c, { n, calles, velocidad })`: el tráfico de fondo por todas las calles. `.update(t, { libre: [[x, z, r]] })`
  esconde los coches que pasan cerca de esos sitios (el cruce del protagonista). Para que no crucen la escena
  importante, quita esas calles con `calles`.
- `flujo(tr, { n, vel, hueco, tipos, bucle })`: una fila por un trazado (el tráfico de frente, una cola).
  `.update(t, { para: d })` los detiene uno detrás de otro antes de la distancia `d`, sin pasarla: la cola del
  semáforo.
- `recorrido(t, d0, [[t, vel], ...])` (`anim.js`): la distancia de un vehículo que acelera y frena sin tirones. Úsalo
  en lugar de mezclar distancias con curvas: con una curva, la furgoneta resbala en las esquinas.

### Las marcas (`marcas.js`)

| Pieza | Para qué |
|---|---|
| `chincheta({ color, tam })`, `.caer(lt, alto)`, `.mira(cam)` | el destino: cae con un bote. `lt` son los segundos desde que empieza a caer (tarda 0,3 s en llegar) |
| `chinchetas(puntos, { tam })`, `.caer(t, tiempos, { sale })` | muchas a la vez, ligeras: las paradas de un día |
| `anillo({ color, r })`, `.late(t, t0)` | una parada que se enciende |
| `paquete({ tam })` | el paquete de cartón |
| `almacen({ ancho, fondo, color, muelles })` | la nave de donde salen las furgonetas, sobre una manzana `'vacio'` |
| `semaforo()`, `.estado('rojo' \| 'ambar' \| 'verde')` | el semáforo de la esquina |
| `humo()`, `.update(t, x, z, ang, fuerza)` | el humo del tubo de escape: el motor en marcha mientras espera |
| `nubes({ x, z, ancho, y0, y1, n })` | un banco de nubes que la cámara atraviesa para cambiar de escala |
| `destello({ color, tam })` | un brillo: entregado, una parada que se enciende |

### El país (`pais.js`)

`pais({ semilla, radio, contorno, ciudades: [{ nombre, x, z }], carreteras: [[a, b]], montes })`: una tierra con su
costa sobre el mar, bosques, ciudades (edificios blancos con un punto que brilla) y carreteras. `p.ciudad(nombre)` →
`[x, z]`; `p.ruta(a, b)` → esquinas para `trazado(..., { curva: true })`. La forma sale de la semilla: no es un mapa de
verdad. Si das un `contorno` real, su fuente va en `notas.md`.

### La capa 2D (`ui.js`)

Letra Inter (texto) e Inter Tight (cifras). Cada pieza recibe `u` de 0 a 1 para entrar.

| Pieza | Para qué |
|---|---|
| `tarjeta(g, x, y, { titulo, linea, color, icono })` | la tarjeta blanca con su pico hacia un sitio del mapa: «Tu casa», «Esperando» |
| `etiqueta(g, x, y, texto, u, { tam, color })` | un nombre pequeño en gris con halo blanco: calles, barrios, ciudades, «con la izquierda» |
| `cifra(g, x, y, { texto, sub, color })` | la cifra grande en su pastilla: «46 millones / de kilómetros» |
| `giro(g, x, y, lado, { texto, color, tachado })` | la instrucción del navegador; `tachado` de 0 a 1 la tacha con una línea roja |
| `barra(g, { titulo, linea })` | la barra del navegador con lo que queda (minutos, distancia) |
| `flecha(g, x, y, lado)`, `icReloj`, `icPaquete` | la flecha de giro y los iconos de las tarjetas |

### Las cámaras (`camaras.js`)

Cada una devuelve una pose `{ pos, mira }`; se mezclan con `mezcla(A, B, k)` y se ponen con `poner(cam, pose)`.
- `camara(fov)`: 32 por defecto; el ejemplo usa 42 en la ciudad para ver más a los lados.
- `cenital([x, z], alto, { giro })`: desde arriba, como el mapa del móvil. `giro` gira el norte.
- `pajaro([x, z], dist, { elev, az })`: en diagonal, la maqueta entera.
- `persecucion(tr, d, { atras, alto, delante, subeEnGiros })`: detrás del que va por el trazado. La cámara va por el
  mismo camino unas unidades antes (así siempre está en la calle) y sube como un dron en cada esquina para verla por
  encima de los tejados.
- `encuadra(puntos, { fov, margen, zona })`: desde arriba, a la altura justa para que esos puntos quepan en la zona
  útil (`[80, 500, 940, 1420]`, entre el subtítulo y lo que tapa Instagram). **Pásale el `fov` de la cámara.**
- `vuelo(t, [[t, pose], ...])`: de una pose a otra por las palabras, sin pararse en medio.

## Los subtítulos

Los del estilo (`estilos/ruta/subtitulos.mjs`): los de la casa (pocas palabras arriba, cada una al decirse, la que
suena en blanco y las dichas en gris), dentro de una pastilla oscura como la del navegador, para que se lean sobre la
ciudad blanca. La palabra clave de cada frase (`clave` en `guion.json`) va en una píldora azul, el color de la ruta.
No se tocan: si tapan algo, se mueve lo de debajo.

## Lo que no puede faltar

- **Una ruta que se dibuja, no que aparece:** con su punta (`cabeza`), en las palabras que la cuentan.
- **El protagonista se ve siempre:** la furgoneta marrón (o lo que se reparta) en primer plano en la calle, y desde
  arriba con su ruta azul delante.
- **La comparación en el mismo mapa:** la ruta que no se coge (roja discontinua) junto a la que sí (azul), con su
  nombre al lado («con la izquierda», «tres a la derecha»).
- **Cada cifra junto a lo que mide** y en la palabra en que la dice la voz, sacada de las fuentes de `idea.md`. Lo
  que no tiene fuente, fuera.
- **La escala, con algo conocido:** una piscina olímpica, la ciudad entera, el país. Un número sin nada al lado no se
  entiende.
- **Los cambios de escala sin corte** cuando la voz sigue hablando de lo mismo.
- **Lo importante dentro de la pantalla útil:** entre y 500 y 1420, x de 80 a 940. El subtítulo está entre y 318 y
  482 (nada debajo), la instrucción del navegador en y 640, y los botones de la red a la derecha desde y 1050.
- **Un final que enlaza con el principio** (el bucle): el ejemplo acaba con otra furgoneta en el mismo cruce y otro
  «Gira a la izquierda» que se tacha.

## Lo que ya ha fallado

- **`encuadra` con otro fov que la cámara:** supone 32; con una cámara de 42 lo dejaba todo pequeño y alto. Pásale
  `{ fov: 42 }`.
- **Una chincheta cerca de la cámara:** en la persecución, la chincheta del destino era una bola roja enorme en una
  esquina. Que caiga cuando la furgoneta llega, desde poca altura (`caer(lt, 3)`), y escóndela (o encógela) en los
  planos a ras de calle.
- **La cámara dentro de una manzana:** la calle mide 1,3 de ancho; una cámara a 1,25 del centro de la calle está
  dentro de un edificio. A ras de calle, la x de la cámara a menos de 0,5 del centro.
- **Un picado que baja recto:** pasaba rozando la chincheta y acababa en un tejado. Que vaya primero en horizontal
  hasta estar sobre la calle y luego baje.
- **Una cámara que gira hacia algo detrás de una esquina:** el edificio lo tapa. Gira menos (hasta la mitad) o pon la
  cámara más alta.
- **Un mundo compartido sin `estado(t)`:** en el render, cada hilo hace sus planos; lo que un plano no pone se queda
  como lo dejó el último fotograma de otro, y salen rutas o furgonetas de más.
- **`flujo` con `para`:** antes los que ya habían pasado `para` seguían y la cola no se formaba; ahora nadie la pasa.
  Deja `hueco` de 1 o más (un coche mide unos 0,6).
- **Algo hundido bajo una manzana (`'plaza'`):** el suelo de la plaza lo tapa a ratos (parpadea). Lo que va en una
  plaza, encima, con sus paredes.
- **Una comparación que no se lee:** la media piscina llena hasta arriba parecía una entera. Media piscina es una
  piscina de la mitad de largo, llena.
- **Etiquetas o tarjetas que siguen en pantalla en un «sigue»:** el plano siguiente no las tiene y salta. Que se vayan
  antes del cambio.
- **Una ruta debajo de la instrucción del navegador** en el primer fotograma de un hook: pasa la `zona` de `encuadra`
  más abajo (`[80, 780, 940, 1420]`).
- **Una apertura que lee constantes de `shots.js` arriba del archivo:** `ReferenceError` (importación circular).
- **`revisar.mjs` y la cámara en movimiento:** en un «sigue» con la cámara subiendo deprisa, el «salto» que mide puede
  salir de 2 a 3 aunque no haya salto (mide con fotogramas cada 1/60 s). Míralo con `ver.mjs <proyecto> corte n` y, si
  es el movimiento, explícalo en `notas.md`.

## Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo y la palabra que suena.
  `ver.mjs <proyecto> 21.9` uno solo, grande. `ver.mjs <proyecto> corte 1` los fotogramas alrededor de un cambio de
  plano. `--apertura 01-algo` con la otra apertura.
- `node motor/revisar.mjs <proyecto>`: los planos, los «sigue» que saltan, los cortes con cosas en movimiento, los
  huecos de sonido y las hojas `frases.jpg` y `cortes.jpg`.
- Para saber dónde cae algo en pantalla, `P(x, y, z)` en `dibujaUI` (o `vector.project(cam)` en la consola de la
  página: x e y de -1 a 1 si está en pantalla).
- `node estilos/ruta/muestras.mjs` vuelve a hacer `muestras.jpg`; `--solo <nombre>` hace una pieza (en
  `--salida <carpeta>`). Las piezas están en `estilos/ruta/muestras/piezas.js`: una pieza nueva del motor, una pieza
  nueva en la hoja.

## Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto, con formas sencillas de three.js (cajas, cilindros, un `CanvasTexture` para un
dibujo), en blanco con un color de la paleta. El ejemplo hace así sus piscinas (`piscina()`). Si sirve para otros
vídeos, llévalo a `estilos/ruta/motor/src/` (al archivo que le toque, con un comentario de qué es y su uso), añádelo
a la hoja de piezas y apúntalo aquí.
