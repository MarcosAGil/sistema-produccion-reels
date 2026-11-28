# Despiece

```
┌──────────────────────┐
│ ░░ estudio oscuro ░░ │  un producto de verdad (móvil, zapatilla, pila...) en un estudio sin esquinas
│   ▭ ───── 01 Cristal │  se abre en capas que flotan, cada una con su línea y su etiqueta
│   ▭ ───── 02 Placa   │  la cámara entra a la pieza que se nombra; lo demás se vuelve fantasma
│   ▭ ───── 03 Batería │  cortes con la sección rayada, cotas, cifras, sellos
│  [ la  PALABRA  ]    │  subtítulos abajo, 1 a 4 palabras, la clave en una pastilla naranja
└──────────────────────┘
```

Un producto que se abre por dentro para explicar cómo funciona: un estudio oscuro con luz de catálogo, piezas que se
separan y encajan, etiquetas con su línea pegadas a cada capa, la cámara que entra a lo que se nombra, cortes que
enseñan el interior y cifras grandes. Todo en three.js, hecho con código para cada vídeo.

- **El ejemplo:** `estilos/despiece/ejemplo/zapatillas-carbono/` (por qué hay zapatillas prohibidas en las maratones):
  la carpeta entera, con `notas.md` y el vídeo en `salida/2026-11-06-zapatillas-carbono/`. Mira sus planos antes de
  hacer los tuyos: hook (el pasillo de peanas; la otra idea, la caída, se descartó), despiece con etiquetas, banco de pruebas, rejilla con cifra, carretera con reloj, sección
  con cota y cierre en bucle.
- **Las piezas:** `estilos/despiece/muestras.jpg` (lo que el motor ya dibuja, con el nombre de cada función).
  `node estilos/despiece/muestras.mjs --solo corte` enseña una en grande.

Dibuja con WebGL en un Chrome sin ventana, a 1080 × 1920, de 40 a 60 ms por fotograma en un Mac.

## Cómo encaja

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo de la carpeta. Lo propio de este estilo es
que los planos no se dibujan con el kit: son los `SHOTS` de una copia del motor three.js de `estilos/despiece/motor/`.

1. `node motor/nuevo.mjs "<la idea>" --estilo despiece` crea el proyecto con `video/escena/` (`index.html`, `fonts/`
   y `src/`, copiados de `motor/`) y `video/aperturas/`.
2. La voz: con `voz/tiempos.json` hecho, la carpeta sirve a la escena `/escena/voz.js` (la misma `v` que `#voz`):
   `import { v } from '/escena/voz.js'` en `shots.js` y en las aperturas. Si cambia la voz, los fotogramas se vuelven
   a dibujar solos.
3. Los planos se escriben en `video/escena/src/shots.js` (los de partida son de un móvil y una pila: bórralos). Lo que
   comparten (la paleta, el producto, sus colores) va en `video/escena/src/mundo.js`, y el producto, si es nuevo, en
   su archivo (`src/zapatilla.js`).
4. Los subtítulos los pone la carpeta con el aspecto de este estilo (`estilos/despiece/subtitulos.mjs`, porque
   `guion.json` dice `"estilo": "despiece"`). `CAPTIONS` se queda vacío.
5. Revisar, sonar y renderizar, como en `METODO.md` (`ver.mjs`, `revisar.mjs`, `sonido.mjs`, `render.mjs`).

### El contrato de `src/shots.js`

```js
import { v } from '/escena/voz.js';   // la voz, servida por la carpeta
export const CAPTIONS = [];            // los subtítulos los pone la carpeta
export const FADES = [];               // [empieza a oscurecer, negro, sigue negro, vuelve]: casi nunca
const inicio = (n) => v.frase(n).corte;           // un plano empieza 0,22 s antes de su primera palabra

function capas({ makeStage }) {        // el nombre de la función es el nombre del plano (02-capas)
  const scene = estudio(makeStage);    // el estudio (mundo.js)
  const z = zapatilla(); scene.add(z.grupo);
  const c = camara(30);
  const T0 = inicio(2), Testo = v.frase(2).t('esto') - T0;   // los segundos, dentro del plano
  return {
    scene, camera: c,
    update(t) {                         // t: segundos dentro del plano. Todo sale de t
      z.abrir(range(t, Testo - 0.12, Testo + 0.85), { orden: 'inverso' });
      const cc = rutaOrbita(t, [[0, { ang: 0.9, elev: 0.2, dist: 8 }], [Testo + 1, { ang: 0.55, elev: 0.33, dist: 9.6, mira: [0, 1, 0] }]]);
      pon(c, cc);
      return { dof: enfoque(cc, [0, 0.9, 0]), dibuja: (g, cam) => etiqueta(g, cam, { ancla: z.punto('placa', [..]), x: 640, y: 700, titulo: 'Placa', u }) };
    },
  };
}
export const SHOTS = [{ start: 0, end: inicio(2), build: cae }, { start: inicio(2), end: inicio(4), build: capas }];
export const DURATION = SHOTS[SHOTS.length - 1].end;
```

- `update(t)` devuelve, todo opcional: `dof` (de `enfoque()`), `bloom` (0,22), `exposure` (1), `vineta` (0,32) y
  `dibuja(g, cam)`, que pinta encima, en el lienzo de 1080 × 1920, las etiquetas, cotas, cifras y sellos.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente: el render dibuja trozos a la vez. El azar, con
  `rng(semilla)`.
- **Lo pesado, en `build`:** el producto, las texturas, los clones. En `update` solo se mueve.
- **El tiempo de la voz** (`/escena/voz.js`): `v.t('palabra')`, `v.fin('palabra')`, `v.frase(n)` (`inicio`, `fin`, `t()`, `finDe()`),
  sin tildes ni signos («4%» es `'4%'` o `'4'`). Mejor dentro de su frase: `v.frase(6).t('media')`.
- **Mismo sitio, sin corte:** si el plano siguiente sigue en el mismo sitio, empieza con la cámara exacta con la que
  acaba este (expórtala: `CAM1_FIN`) y con el producto igual. Un sitio nuevo es un corte, en su palabra.

### La apertura (la segunda idea de hook)

`video/aperturas/01-algo.js`, un módulo que cambia el plano 01. Importa de `../escena/src/` y **acaba donde empieza
el plano 2** (la misma cámara, el producto en el mismo sitio), porque el plano 2 no sabe qué hook se eligió:

```js
import { camara, pon, rutaOrbita } from '../escena/src/camaras.js';
import { CAM1_FIN } from '../escena/src/shots.js';
import { v } from '/escena/voz.js';
function pasillo({ makeStage }) { /* ... rutaOrbita(t, [[0, {...}], [FIN, CAM1_FIN]]) ... */ }
export default (SHOTS) => { SHOTS[0].build = pasillo; };
```

`render.mjs --borrador --hasta <s> --apertura 01-algo` hace el borrador con ella.

## La pantalla

- **Los subtítulos van abajo,** centrados en y 1318 (de 1228 a 1408). Ahí no va nada importante.
- **La cámara mira a y 800,** no al centro: `camara()` desplaza la imagen para que lo que miras quede encima de los
  subtítulos. Pon `mira` en el centro de lo que enseñas y quedará bien.
- **Las etiquetas,** entre y 300 y 1220, de x 60 a 940. Instagram tapa por encima de 270, por debajo de 1440 y la
  columna de botones (x > 950 desde y 1050).
- **Grande:** el producto llena media pantalla o más. Para algo largo (una zapatilla de 2,85) en 9:16, la cámara a 10
  u 11 de distancia con fov 30, o de tres cuartos.

## El lenguaje

- **El mundo:** un estudio sin esquinas. Un fondo que se funde con el suelo, más claro detrás del producto; una
  mancha de luz donde se apoya; sombra suave. Nunca un fondo plano ni un sitio realista: el producto es lo único.
- **La paleta:** `grafito` (lo normal), `noche` (azul, para técnica y deporte), `brasa` (calor, cocina), `musgo`
  (natural), `hueso` (claro, para cosmética o comida). O una propia `{ centro, borde, suelo, contra, acento }`. El
  acento (naranja `#F08A5D` por defecto) es el de los números, los puntos, las cotas y la palabra clave del subtítulo.
  El rojo (`#ff4d3d`) es solo para lo prohibido o lo que está mal.
- **La letra:** Inter Tight (títulos, cifras y subtítulos), Inter, y JetBrains Mono para números de etiqueta, notas y
  rótulos de máquina. Ya están en `motor/fonts/`.
- **La luz:** de catálogo. Una luz principal arriba a la izquierda con sombra, dos contraluces del color `contra` que
  dibujan el borde, y un entorno de cajas de luz que se refleja en metal, vidrio y plástico.
- **La cámara:** de producto. Gira despacio alrededor, entra a la pieza que se nombra, se aleja para el conjunto. Nunca
  tiembla ni deriva sola. El único golpe permitido es `empujon()` en un choque.
- **Las transiciones:** corte seco a un sitio nuevo en su palabra. Dentro del mismo sitio, la cámara se mueve.
  Fundido a negro, casi nunca.
- **Los efectos:** pocos y con sentido. Una flecha para la fuerza o la energía, una onda en el suelo cuando algo cae o
  encaja, un brillo corto sobre la pieza que se nombra, polvo en un golpe.

## Las piezas (`video/escena/src/`)

| Archivo | Qué hay y cómo se usa |
|---|---|
| `estudio.js` | `makeStage({ paleta, tam, suelo, foco, luz, sol, contra, niebla })`: el estudio de un plano. `tam` es lo que mide el producto (para la sombra y la mancha). `scene.userData` lleva `key`, `rim`, `fondo`, `paleta`. `PALETAS`. |
| `formas.js` | Cuatro maneras de construir casi cualquier producto: `placa(forma, grosor, mat)` (un contorno con grosor: suelas, pantallas, galletas), `torno(perfil, mat)` (botellas, latas, pilas), `loft(secciones, mat)` (un empeine, una carcasa), `tubo(puntos, r, mat)` (cables, cordones, muelles). Y `silueta(puntos)`, `rectRedondo`, `encoger(forma, d)`, `deformar(objeto, fn)` (doblar una pieza ya hecha: la curva de una suela), `muestrear`, `espiral()`. |
| `materiales.js` | `mat.aluminio, titanio, acero, cobre, oro, plastico(color, brillo), goma, suela, espuma, carbono, tejido, tela, vidrio, luz, pantalla(mapa), circuito, papel, ceramica, liquido`. Cada llamada da un material nuevo. |
| `texturas.js` | Las texturas de canvas que usan los materiales: `carbono`, `punto` (tejido), `espuma`, `dibujoSuela`, `circuito`, `cepillado`, `ruido`, y `rotulo(lineas)` para texto pintado en una pieza. |
| `capas.js` | **El constructor por capas.** `const z = despiece()`, `z.pieza(nombre, malla, { abre, gira, interior })` por capa (abre: cuánto se separa abierta). `z.abrir(u, { escalon, orden, encaja })`, `z.montar(u)`, `z.mover(nombre, u)`, `z.resaltar(['placa'], k)` (las demás, fantasma; o `{ placa: 1, espuma: 0.4 }`), `z.fantasma(nombre, f)`, `z.punto(nombre, [x, y, z])` (para anclar una etiqueta), `z.centro()`, `z.repartir(hueco)`. `radial(z)` para un despiece hacia fuera. |
| `productos.js` | Modelos ya hechos: `movil()`, `pila()`, `zapatilla()`. Cada uno trae `z.anclas` (dónde se ancla la etiqueta de cada capa). Cópialos para el tuyo. |
| `camaras.js` | `camara(fov)`, `pon(cam, c)`, `orbita({ ang, elev, dist, mira })` (ang 0: de frente, en +z), `rutaOrbita(t, [[t, {...}], ...])` (pasa por las claves sin pararse), `ruta`, `mezcla`, `giratoria`, `macro(punto)`, `enfoque(c, punto, apertura)`, `empujon(c, t, t0)`. |
| `etiquetas.js` | Lo de encima: `etiqueta(g, cam, { ancla, x, y, lado, n, titulo, nota, u })` (punto, línea con codo y texto sobre una tarjeta oscura), `columna(g, cam, lista)` (varias sin pisarse, numeradas 01, 02... de arriba abajo), `cota(g, cam, { a, b, texto })`, `cifra(g, { valor, desde, formato, unidad })`, `barra(g, { valor, texto, nota })`, `sello(g, { texto, color, alfa })`, `aro`, `rotulo`, `proyecta(cam, p)`. Todo aparece con `u` de 0 a 1. |
| `cortes.js` | `corte(objeto, { quita, colores })`: parte el objeto con un plano; cada capa se ve maciza, rayada y de su color en el plano del corte (stencil). `c.pon(d)` mueve la sierra. `colores: { empeine: null }` corta sin rellenar (piezas abiertas). `fila(objetos)` y `pedestal()` para comparar. |
| `efectos.js` | `flecha()`, `onda()`, `brillo()`, `polvo()`: cada uno con su `.pon(...)` desde `t`. |
| `anim.js` | `range`, `smooth`, `easeOut` (lo que entra), `easeIn` (lo que se va), `easeInOut`, `backOut`, `pulse`, `kf`, `curva`, `rng(semilla)`. |
| `main.js` | El render (sombras VSM, recortes, desenfoque, brillo, viñeta y grano) y `window.renderAt(t)`. No se toca. |

### Cómo se construye un producto nuevo

0. **Que se reconozca a la primera:** inspírate en un producto conocido de verdad, con fotos delante (una zapatilla de
   running de las grandes marcas deportivas, un móvil de los que todos llevan). Su silueta, sus proporciones, sus
   materiales y sus detalles: el empeine de malla con su textura, las costuras, los cordones de verdad, la suela con
   dibujo y la entresuela con su forma. Sin logos ni nombre de marca, y sin calcar un modelo concreto. La zapatilla
   del ejemplo es el aviso: lisa y genérica, se entiende pero no se reconoce, y el vídeo pierde fuerza.
1. **Las capas de verdad,** de abajo arriba, con sus medidas (1 unidad = 10 cm). Busca una foto o un despiece real.
2. **Cada capa, una forma:** casi siempre `placa()` con la silueta de la pieza y `deformar()` para doblarla, o
   `torno()` si gira. Las capas que se tocan comparten la altura exacta (`ALTO.esp1(x)` en la zapatilla).
3. **`z.pieza()` por capa** con su `abre` (todas positivas: abiertas, ninguna baja del suelo) e `interior` (el color
   del corte).
4. **`z.anclas`:** un punto por capa en el lado que mira a la cámara, para las etiquetas.
5. **Míralo cerrado, abierto y cortado** antes de moverlo (`muestras.mjs --solo` o `ver.mjs`), al lado de la foto
   del producto real. Si parece un juguete o no se reconoce, faltan textura, bisel, detalle o proporción.

## Lo que no puede faltar

- **El hook se mueve desde el fotograma 0** y el producto está en su mejor momento (cayendo, abriéndose, pasando).
- **Cada frase hace algo con el producto:** se abre, gira, se aplasta, se corta. Una pieza quieta con texto es una
  diapositiva.
- **Lo que la voz nombra llega en su palabra y se queda** al menos medio segundo quieto (la etiqueta, la cifra).
- **Etiquetas cortas:** un nombre de 1 a 3 palabras y, si hace falta, una nota de máquina. Datos solo si son de verdad
  y con fuente en `idea.md`.
- **Antes de un corte, todo ha acabado:** ningún brillo, sello ni latido cruza el corte.
- **El último plano acaba como empieza el primero** (el mismo encuadre: el vídeo hace bucle).

## Lo que ya ha fallado (y cómo se arregló)

- **Una mancha blanca enorme detrás del producto** con la cámara baja: era el barniz del suelo reflejando la luz
  principal. El suelo y las peanas van sin barniz (`clearcoat: 0`). No se lo vuelvas a poner.
- **El corte enseñaba las caras de dentro de otras capas** (una placa entre espumas salía blanca y con astillas): las
  tapas por caras traseras no sirven para capas apiladas. Ahora van con stencil en el plano del corte; el render
  necesita su `stencilBuffer` (ya está en `main.js`).
- **Al cortar, el empeine abierto se pintaba entero de su color:** `colores: { pieza: null }` manda sobre
  `interior`.
- **Las piezas fantasma no se volvían transparentes:** cambiar `transparent` exige `material.needsUpdate`
  (`resaltar` ya lo hace).
- **Texto blanco ilegible sobre una pieza clara:** las etiquetas llevan tarjeta oscura (`fondo: true`).
- **El producto tapado por los subtítulos:** por eso `camara()` mira a y 800.
- **Una capa abierta por debajo del suelo:** los `abre`, positivos.
- **Un loft vacío o del revés:** `loft(..., { girar: true })`, o material `DoubleSide` si se ve por dentro (el
  empeine oscurece sus caras de dentro con `gl_FrontFacing`).
- **Un plano vacío al empezar** (las 18 zapatillas salían en «dieciocho», un segundo tarde): lo que llena el plano
  empieza en el corte.
- **Una comparación de lado a lado no cabe en 9:16** (dos suelas de 2,85): mejor una pieza y barras arriba.
- **La cámara llegaba y se pasaba de largo** (en el pasillo del hook, la zapatilla se salía por la derecha justo en
  «prohibidas»): `rutaOrbita` pasa por las claves sin pararse, y tras un viaje largo la curva sigue de largo. Pon una
  clave antes para que frene y otra después casi igual para que se quede.
- **De lado, el producto no cabía:** con `fov` 30, en vertical se ven solo unos 17° a lo ancho. Una pieza de 2,85 de
  perfil pide `dist` de 9 o más; de tres cuartos, unos 8.
- **Un bucle que sigue moviéndose al cortar** (la zancada de la carretera): `revisar.mjs` lo marca. Frena el tiempo
  del bucle en el último medio segundo (`tw`, en el plano `carretera` del ejemplo) y que quede en una pose quieta.

## Mirar lo que se dibuja

Como en `guia/dibujar.md`: `node motor/ver.mjs <proyecto> planos`, `frase 5`, `palabra placa`, `corte 3`, y con
`--apertura 01-algo` para la otra entrada. Ábrelo siempre. Para una pieza suelta del motor,
`node estilos/despiece/muestras.mjs --solo <nombre>`.
