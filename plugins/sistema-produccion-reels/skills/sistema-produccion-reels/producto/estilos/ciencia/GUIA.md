# Ciencia

```
┌──────────────────────┐
│     Tu frase uno     │  el título grande desde el fotograma 0: dice la frase 1, palabra por palabra
│      PALABRA         │  la palabra fuerte en mayúsculas y amarillo
│ ░░░ degradado ░░░░░  │  fondo de degradado vivo, con bokeh suave
│    ┌────┐   (◉)──    │  la cosa principal, grande, con su cara; la lupa que amplía lo pequeño
│    │ ◕‿◕│  [rótulo]  │  rótulos al lado, con su línea hasta la cosa
│   más de mil veces.  │  subtítulos pequeños, blancos con borde, la clave en amarillo
└──────────────────────┘
```

Ilustración vectorial plana con degradados suaves y cosas con cara. Cualquier tema se cuenta con objetos redondos y
gruesos que tienen ojos, mofletes y ánimo (una moneda que presume, un móvil que se asusta, una casa que duerme),
rótulos que saltan en su palabra, cifras que corren en su caja y lupas que entran en lo pequeño. Colores alegres y
limpios sobre fondos de degradado. El tono es el de la divulgación seria contada con gracia: el dato es de verdad; las
cosas se ríen, se asustan o presumen.

Vale para datos sorprendentes, mecanismos, objetos de todos los días, dinero y cifras, procesos, aplicaciones y
pantallas, gente haciendo cosas. No vale para historias que inquietan ni para temas tristes: las caras lo vuelven
todo amable.

Mira primero:
- `estilos/ciencia/muestras.jpg`: todo lo que el kit dibuja, con su nombre en el código.
- `estilos/ciencia/motor/src/shots.js`: la plantilla neutra, un plano comentado.
- `estilos/ciencia/ejemplo/agua/`: un tema entero hecho con el kit (el vaso, la molécula, el mar y tres planos).
- `estilos/ciencia/ejemplo/vaso-oceanos/`: un vídeo terminado de 11,5 s con sus 9 pasos (lleva su propia copia del
  motor de entonces, con todo en un `piezas.js`: no la copies, copia el kit de ahora).

**Esta GUIA manda sobre `guia/dibujar.md`.** `dibujar.md` es la guía del motor de lienzo de la carpeta (`g`,
`k.mira`, `mundo.js`, `video/planos/`), que este look NO usa: de ella solo vale lo de contar con imágenes (una idea por
plano, lo dicho se ve). En dos puntos dice lo contrario y aquí manda esto: **el subtítulo va abajo** (y 1366, sección 5),
no arriba, y **la cámara deriva siempre un poco** (sección 2, «Cámara»), no se queda quieta.

## 1. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Es un look de escena (`estilo.json`:
`"tipo": "escena", "plantilla": "motor"`): dibuja SVG en un Chrome sin ventana, a 1080 × 1920, unos 50 ms por
fotograma.

- `node motor/nuevo.mjs "<la idea>" --estilo ciencia` copia `estilos/ciencia/motor/` a `video/escena/` (`index.html`,
  `escena.json`, `fonts/` y `src/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- `src/piezas.js` junta todo el kit en un import (`import * as F from './piezas.js'`). Los archivos del kit están al
  lado, uno por ingrediente (abajo, «Las piezas»). `src/main.js` e `index.html` no se tocan.
- `src/shots.js` son los planos del vídeo: la plantilla trae uno, neutro, que se reescribe entero.
- Los subtítulos los pone la carpeta con `estilos/ciencia/subtitulos.mjs`. La escena no dibuja ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `--borrador` y
  `--hilos 2`.

### El contrato de `src/shots.js`

```js
import * as F from './piezas.js';
import { v } from '/escena/voz.js';             // los segundos de la voz (la plantilla lo carga con import() por si no hay)

const f1 = v.frase(1), f2 = v.frase(2);
const T = { moneda: f1.t('moneda'), cae: f2.t('cae') };    // todas las palabras que mueven algo, juntas arriba
export const DURATION = v.duracion;

function mesa(lt, T0, t) {                       // lt: el segundo dentro del plano; T0: lo que dura; t: el del vídeo
  const c = F.deriva(lt, T0, [540, 1000, 1.0], [540, 980, 1.08]);   // la cámara: [x, y, zoom] de un punto a otro
  return F.cuadro(c,
    () => [F.suelo(1300, '#ffcf9e'), F.moneda(540, 1000, 230, { cara: true, animo: 'chula' })],       // el mundo
    () => [F.titulo(F.lineasDeFrase(f1.palabras, { clave: f1.clave }), 540, 290, t, { t0: -0.7 })],  // encima
    F.FONDOS.casa);
}
export const SHOTS = [
  { nombre: 'mesa', start: 0, end: f2.corte, dibuja: mesa },
  { nombre: 'caida', start: f2.corte, end: DURATION + 1, dibuja: caida, tr: 'zoom', foco: [540, 1100] },
];
```

- **`dibuja(lt, T, t)`** devuelve el SVG del fotograma: `F.cuadro(cámara, mundo, encima, fondo)`. El mundo se dibuja
  con la cámara; lo de encima (título, rótulos, cifras), en la pantalla. `F.aPantalla(c, x, y)` dice dónde cae un
  punto del mundo, para poner al lado un rótulo con su línea.
- **La cámara** es `{ x, y, z, r }`. `F.deriva(lt, T, a, b)` va de una a otra durante el plano; `F.entre(A, B, k)`
  mezcla dos; `F.sacude(c, t, t0)` la sacude cuando algo cae.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente: se dibujan sueltos, en hilos y sin orden. Lo
  que parezca azar, con semilla (`F.azar(semilla)`, o la opción `semilla` de las piezas).
- **Los segundos salen de la voz:** `v.t('palabra')`, `v.frase(n).t('palabra')`, `v.frase(n).palabras` (cada una con
  `inicio`), `v.frase(n).corte` (0,22 s antes de que empiece: ahí se corta), `v.duracion`. La palabra se busca sin
  tildes, sin mayúsculas y sin signos, y la ñ cuenta como n: `f2.t('año')` y `f2.t('ano')` encuentran lo mismo, y
  `f1.t('¿Por')` es `f1.t('por')`. Si una palabra sale dos veces, `v.t('el', 2)`.
- **La voz se importa así en un proyecto:** `import { v } from '/escena/voz.js';` arriba del todo, como en el ejemplo de
  arriba. La plantilla neutra la carga con `await import(...)` y unos tiempos de mentira solo para poder mirarla sin
  proyecto; al reescribir `shots.js` para un vídeo, usa el `import` normal.
- **Transiciones:** sin `tr`, corte (lo normal, en la palabra que trae lo nuevo). `tr` en el plano de antes:
  `'sigue'`, `'zoom'` hacia `foco`, `'deslizar'`, `'lateral'`, `'iris'`, `'latigo'`, `'salto'`.
- **Aperturas** (la segunda idea de hook): `video/aperturas/01-algo.js` cambia el `dibuja` del plano 01. Importa de
  `shots.js` solo dentro de funciones (los dos módulos se importan entre sí: una constante arriba da `ReferenceError`)
  y acaba igual que el plano 01 normal.

## 2. El lenguaje visual

### Paleta y luz

- **Fondo:** siempre un degradado de arriba abajo de `F.FONDOS`, uno por clase de sitio: `cielo` (fuera), `casa`
  (dentro de casa, la gente), `noche` (lo pequeño, lo de dentro, los datos), `violeta` y `magenta` (comparaciones;
  magenta para la cifra que asusta), `turquesa` (lo técnico, las pantallas), `menta` (dinero, plantas, lo que crece),
  `calido` (remates y lo que sale bien), `lluvia`, `atardecer`. Cambiar de fondo es cambiar de sitio y va con un corte.
  Nunca un fondo blanco ni negro liso: si hace falta liso, `noche`.
- **Profundidad del fondo:** `F.desenfoque(8, caja, t, semilla, '#fff', 0.06-0.08)` detrás de todo, siempre que el
  fondo esté vacío. Detrás de lo importante, `F.foco(x, y, 380-430, '#fff', 0.14-0.2)` o `F.brillo`.
- **Amarillo `#ffe23a` (`PAL.amarillo`) es «mira esto»:** la palabra fuerte del título, el borde de la cifra, la
  clave del subtítulo, el aro de la lupa, la flecha. Como mucho dos cosas amarillas a la vez.
- **Colores de las cosas:** saturados y de `F.PAL` (`coral`, `verde`, `cielo`, `azul`, `morado`, `ambar`, `rosa`,
  `turquesa`, `lima`, `oro`, `madera`...). Nunca gris apagado ni negro puro: la tinta es `PAL.tinta` (#1b1340) y las
  sombras tiran a morado (`F.tono(c, -0.2)` ya lo hace). Un rótulo lleva el color de lo que nombra.
- **La luz viene de arriba a la izquierda** (-125 grados) en todo y siempre: el lado oscuro abajo a la derecha, el
  borde claro arriba a la izquierda. Sombra en el suelo: `F.sombra(x, ysuelo, rx, 0.2-0.25)`.
- **Grano:** una capa de ruido al 5 % encima de todo (la pone `index.html`); no se toca.

### Materiales: el relleno de la casa

- Toda forma lleva **`F.mancha(d, color, { k, h })`**: color plano, media luna más oscura del lado contrario a la luz
  (`k`: entre el 12 % y el 25 % del tamaño menor de la forma) y borde claro del lado de la luz (`h`: un tercio de `k`).
  Con eso, cualquier camino parece de este look. Atajos: `F.circulo`, `F.caja`.
- **Vidrio** (`F.vidrio`): relleno blanco al 16 %, borde blanco de 10 y una raya de reflejo. Para vasos, botellas,
  ventanas, bombillas, pantallas apagadas.
- **Volumen** (`F.volumen`): una cara de frente y la tapa clara y el lado oscuro hacia atrás. Para cajas, edificios,
  muebles, electrodomésticos. El look es plano: como mucho un poco de volumen, nunca perspectiva fuerte.
- Esquinas siempre redondeadas (radio de al menos el 10 % del lado). Nada de líneas finas: el trazo más fino es de 5.

### Letra

- Nunito (OFL), en 800 y 900. Nada de pesos finos. La única otra letra es la de máquina, JetBrains Mono (OFL,
  `texto(..., { mono: true })`), solo para lo que escribe o enseña un ordenador: un terminal, código, una orden.
- **Título** (`F.titulo`): blanco con borde azul noche (`PAL.marino`, ancho el 20 % del tamaño) y una sombra corrida;
  líneas de 58 a 72 y la palabra fuerte de 110 a 140, en mayúsculas y amarillo. Entre y 270 y 620.
- **Rótulos** de 50 a 56; si son largos, en dos líneas con `\n`. **Cifras** de 90 a 140. Nunca texto por debajo de 44.
- Los números, a la española: `F.miles(8357000)` da 8.357.000; con decimales, `F.miles(2.5, 1)` da 2,5.

### Personas

- `F.persona` de cuerpo entero (escala 1,5 a 2,2 para que llene) o `F.busto` de cerca (escala 2,2 a 2,8, con el
  cuerpo saliendo por abajo). Cabeza grande, la cara del look, cinco peinados, gafas y barba, pieles `piel`, `piel2`,
  `piel3` y pelos `pelo`, `pelo2`, `pelo3`. Mezcla pieles y peinados entre personas.
- Gente genérica: nunca alguien de verdad, ni su cara ni su nombre. Los brazos se mueven con el tiempo
  (`brazos: [[a + F.flota(t, 10), 20], ...]`) y la persona respira (`y + F.flota(t, 3, 0.4)`).

### Objetos y cosas con cara

- **Lo real se reconoce a la primera:** proporciones de verdad (un móvil es la mitad de ancho que de alto, una
  moneda es redonda y tiene canto) y uno o dos detalles que lo delatan (el asa, la muesca, el pico). Si una cosa con
  cara deja de parecer lo que es, se arregla la forma antes que nada.
- **Cualquier cosa puede tener cara** (`F.cara`, o la opción `cara: true` de las piezas, o `F.conCara`). La cara va
  centrada en la parte más ancha y lisa, a 1/4 o 1/3 del ancho de la cosa. Ánimos: `contenta`, `sonrie`, `o`, `seria`,
  `preocupada`, `chula`, `susto`, `dormida`, `aprieta`, `guiño`; `mira: [dx, dy]` hacia donde pasa algo; un parpadeo
  (`parpadeo: F.pulso(t, t0, 0.18)`) en un segundo tranquilo. **El ánimo cambia con la voz.**
- Una sola cosa con cara protagonista por plano; las demás, sin cara o con cara pequeña.

### Fondos y sitios

Un sitio es un fondo de `FONDOS` más un suelo con textura y dos o tres cosas de decorado que digan dónde estamos:
- **Dentro:** `F.pared(ysuelo, { textura: 'rayas' | 'ladrillo' | 'cuadros' })`, que pinta encima del degradado sin
  taparlo, más un `F.ventanal`, un `F.cuadroPared`, una `F.planta` o una `F.silla`. Suelo `tablas` o `baldosas`.
- **Encima de una mesa:** `F.suelo(y, madera, { textura: 'veta' })` y la pared detrás.
- **Fuera:** `F.colinas`, montañas o casas pequeñas al fondo, `F.nube`; agua con `F.liquido`; césped con `cesped`.
- **Dentro de algo, pantallas, lo pequeño:** `noche` o `turquesa` con `F.puntos`, `F.desenfoque` y algo que diga de
  dónde venimos (el borde de la pantalla, el aro de la lupa, el vaso).

**El suelo nunca es un color liso** (`F.suelo` con `textura` y `reflejo` bajo la cosa principal): la mitad de abajo de
la pantalla, de y 1300 a 1440, se ve y no puede quedar vacía. El decorado va detrás y más pequeño: el protagonista
sigue llenando la mitad.

**Cada plano en su sitio, y cada sitio del tema.** El segundo plano no es «fondo noche, disco claro, la cosa en medio y
puntitos»: eso vale para cualquier tema, así que no cuenta ninguno. Pregúntate dónde pasa de verdad (el vaso de la
cocina, la pared del salón, la pantalla del portátil) y ve allí. La cosa que el espectador ya conoce del plano 1 sigue
en el plano 2 (el mismo cubito, el mismo portátil): no la cambies por un símbolo abstracto (un octógono, unos
engranajes sueltos) ni la quites de escena. Y enseña el resultado concreto (las fotos entrando en sus carpetas), no un
«haciendo cosas» genérico.

### Cámara

Siempre se mueve, poco: empuja o deriva todo el plano (`F.deriva`, del zoom 1 al 1,05-1,1). Los movimientos grandes
van con la voz: en la palabra que nombra lo pequeño se entra hasta que la lupa llena el centro; en la cifra enorme se
aleja. Si una cosa crece, el suelo se queda en su línea de la pantalla y la cosa se sale por arriba. `F.sacude` cuando
algo cae o una cifra asusta.

### Transiciones

Lo normal es el corte, 0,22 s antes de la palabra que trae lo nuevo (`v.frase(n).corte`). `'zoom'` hacia lo que se
amplía (entrar en una pantalla, en una célula, en un motor); `'deslizar'` para «después» o «más abajo»; `'iris'` para
abrir un sitio nuevo desde un punto. Como mucho una transición que no sea corte cada tres planos.

## 3. Las piezas

Todas están en `muestras.jpg` con su nombre, y en `motor/src/`, cada una con un comentario de qué es y sus opciones.
Todas las que aparecen aceptan `p` (de 0 a 1, lo que llevan salido: `F.salta(t, t0)`).

| Archivo | Ingrediente | Piezas |
|---|---|---|
| `formas.js` | formas base | `el`, `g`, `en`, `P.circulo`, `P.elipse`, `P.rrect`, `P.poli`, `P.curva`, `P.gota`, `P.estrella`, `P.corazon`, `P.trapecio` |
| `tiempo.js` | tiempo y azar | `curva.*`, `avance`, `salta`, `flota`, `pulso`, `escalon`, `azar` |
| `paleta.js` | color | `PAL`, `FONDOS`, `tono`, `mezcla`, `degradado`, `fondo` |
| `materiales.js` | relleno | `mancha`, `circulo`, `caja`, `vidrio`, `volumen`, `transforma` |
| `luz.js` | luz y aire | `brillo`, `rayos`, `sombra`, `foco`, `puntos`, `estrellas`, `desenfoque`, `suelo` (con `textura`: tablas, veta, baldosas, moqueta, cesped) |
| `decorado.js` | sitios | `pared`, `ventanal`, `cuadroPared`, `liquido` (y su capa `delante`) |
| `texto.js` | letra | `titulo`, `altoTitulo`, `lineasDeFrase`, `rotulo`, `pastilla`, `cartel`, `bocadillo`, `texto` (`mono: true`), `teclea`, `miles`, `mide` |
| `senales.js` | señalar | `flecha`, `cota`, `lupa`, `marca` (si, no, alerta, mas, menos, rayo, corazon, estrella, reloj, euro, pregunta), `chispas`, `fantasma` |
| `caras.js` | caras | `cara` (con `disco`), `conCara`, `ANIMOS` |
| `personas.js` | personas | `persona` (con `apunta`, `mangas`), `busto`, `mano` (señala, pulsa, abierta, puño), `enPersona`, `PEINADOS` |
| `paisaje.js` | fuera | `nube`, `sol`, `gota`, `colinas`, `arbol`, `casa` |
| `objetos.js` | cosas de casa | `mesa`, `moneda` (con `tumbada`), `monedas`, `bombilla`, `planta`, `tabla`, `mueble` (baldas, puertas, cajones, libros, `p`, `tuerce`), `silla` |
| `aparatos.js` | pantallas | `movil`, `portatil`, `enMovil`, `enPortatil`, `teclado`, `tecla`, `teclasDe` |
| `interfaz.js` | interfaz | `ventana` (clara), `consola` (oscura, letra de máquina), `boton`, `lineas`, `cursor`, `progreso`, `aviso`, `interruptor`, `carpeta`, `foto` |
| `cifras.js` | cifras | `contador`, `barras`, `anillo`, `iconos` |
| `procesos.js` | procesos | `paso`, `enlace`, `camino`, `puntoEn`, `engranaje`, `vuela` |
| `medir.js` | comparar | `balanza`, `cubo`, `regla`, `cronometro` |
| `camara.js` | cámara | `cam`, `deriva`, `entre`, `sacude`, `aPantalla`, `cuadro`, `TRANSICIONES` |

Recetas que salen de juntar piezas:
- **Comparar:** lo pequeño al lado de lo enorme con el suelo en la misma línea, la cifra que corre arriba
  (`F.contador(valor * F.curva.sale(F.avance(t, t0, 1)), ...)`) y los rótulos en columna a la izquierda.
- **Ver por dentro:** `F.lupa` que sale de la cosa (`desde`) en la palabra que nombra lo de dentro, con otro mundo
  dentro (otro fondo, `noche` o `turquesa`).
- **Un proceso:** tres `F.paso` en zigzag unidos por `F.enlace`, cada uno en su palabra; o una cosa que avanza por
  `F.camino` (`F.puntoEn(pts, k)` da dónde está y hacia dónde mira).
- **Una aplicación:** `F.movil` o `F.portatil` grandes con `F.ventana`, `F.lineas` y `F.boton` dentro; `F.cursor`
  con su clic en la palabra; `F.aviso` que entra desde arriba. `F.ventana` es siempre una tarjeta clara: para un
  terminal o código, `F.consola` (oscura, con la letra de máquina y lo que se teclea).
- **Pulsar, tocar, señalar:** `F.mano(x, y, s, { gesto: 'pulsa', desde })` con la yema en lo que pulsa, entrando desde
  abajo o desde el lado a la altura de la acción (nunca desde arriba, por el título). Una tecla: `F.teclado` con
  `destaca` y `pulsa`, y `F.teclasDe(...)` dice dónde cae cada tecla; o `F.tecla` suelta y grande. Una persona que
  señala algo concreto: `F.persona(..., { apunta: [x, y] })`, que dobla el codo y lleva la mano ahí sola.
- **Montar algo pieza a pieza:** cada pieza (`F.tabla` u otra) con su sitio en el montón y su sitio montado;
  `F.vuela(desde, hasta, k, { arco })` da por dónde va, y cada una arranca en `F.escalon(t0, i, paso)`. Lo ya montado
  se dibuja quieto (`F.mueble(..., { p })` se monta de abajo arriba).
- **Que algo cambie:** de tamaño, `F.fantasma(d)` con el contorno de antes mientras la cosa crece; de forma (de gota a
  cristal, de semilla a árbol), `F.transforma(a, b, k, { centro })`.
- **Algo flota o se hunde:** `F.liquido(y, t)` detrás, la cosa, y `F.liquido(y, t, { delante: true })` encima: lo de
  debajo de la línea queda tapado por el agua translúcida. Dentro de un vaso, con `x0`, `x1`, `fondo` y un `clipPath`
  con la forma de dentro del vaso.
- **Pasar por detrás de algo** (una moneda que entra por la ranura, una carta que entra en el buzón, una foto en una
  carpeta): el orden de dibujo es la profundidad. Lo que entra se dibuja ANTES que lo que lo recibe; así desaparece
  detrás de él al llegar. `F.carpeta` trae `parte: 'atras'` y `parte: 'delante'` para meter algo entre las dos.
- **Una proporción:** `F.iconos` (1 de cada 10, marcados con color y cara) o `F.anillo`; una evolución, `F.barras`.

## 4. Cómo se dibuja algo nuevo

El kit no tiene casi nada de ningún tema, y está bien: lo de un tema se dibuja en el `shots.js` del vídeo (o en un
archivo propio al lado, como `ejemplo/agua/agua.js`). Paso a paso, con un ejemplo distinto cada vez:

1. **Mira la cosa de verdad y quédate con su silueta y uno o dos detalles que la delatan.** Una zapatilla: la suela
   gruesa y la puntera redonda, más los cordones. Un camión: la caja grande, la cabina más baja delante y dos ruedas.
   Un cerebro: el contorno de nube y tres surcos. Nada más.
2. **Haz la silueta con caminos de `F.P`:** `P.rrect` para lo cuadrado, `P.curva([...puntos])` para lo blando (la
   zapatilla, una hoja, una nube), `P.elipse`, `P.poli` para lo anguloso (un tejado, una flecha). Dibújala alrededor
   de (0, 0) y colócala con `F.en(x, y, escala, giro, ...)`: así se mueve y se escala entera.
3. **Rellena cada parte con `F.mancha(d, color, { k, h })`** (o `F.circulo`, `F.caja`, `F.volumen`, `F.vidrio`). De
   detrás hacia delante: primero lo que queda detrás (la rueda de atrás, el asa), luego el cuerpo, luego los detalles.
   Colores de `F.PAL`; las partes del mismo objeto, del mismo color con `F.tono(c, -0.15)` o `F.tono(c, 0.25)`.
4. **Detalles con trazos gruesos** (`F.el('path', { d, stroke, 'stroke-width': 6 a 12, 'stroke-linecap': 'round' })`):
   los cordones, los surcos, las costuras. Del color de la cosa oscurecido, nunca negro.
5. **Ponle sombra en el suelo** (`F.sombra`) y, si es la protagonista, **cara** (`F.cara` en su parte más ancha, o
   `F.conCara(d, color, cx, cy, s)`), y un `F.foco` detrás.
6. **Dale vida con `t`:** respira (`F.flota`), se balancea, parpadea, cambia de ánimo en su palabra; si llega, entra
   con `F.salta`. Un camión se mueve por `F.camino`; una planta crece con `F.avance` en su escala.
7. **Nómbrala:** un `F.rotulo` al lado, con su línea hasta ella, en su palabra.
8. **Mírala grande** (`ver.mjs <proyecto> <segundo>`): ¿se reconoce sin el rótulo? ¿tiene su lado oscuro abajo a la
   derecha? ¿llena media pantalla? Si no se reconoce, se arregla la silueta, no se añaden detalles.

Personas haciendo algo: `F.persona` con `brazos` (ángulos de hombro y codo) y `lleva(mx, my)` para ponerle algo en la
mano; un oficio sale de la ropa (color de `camiseta`) y de lo que lleva en la mano, no de un dibujo nuevo. Una
pantalla de una app inventada: `F.ventana` con su barra del color de la app, `F.lineas`, un `F.boton` y una cifra.
Un sitio (una cocina, una oficina, un almacén): fondo `casa` o `turquesa`, `F.suelo`, una `F.mesa` o un
`F.volumen` largo de estantería y, encima, la cosa del vídeo.

**Una cosa con cara sobre algo oscuro o con agujeros** (el cubo de un engranaje, una rejilla, una foto):
`F.cara(..., { disco: '#fff1c2' })` le pone un disco claro detrás.

Si sirve para otros vídeos y no es de un tema (otra forma de mano, un coche genérico, una silla), llévalo a su archivo
del kit con un comentario de qué es y sus opciones, añade su muestra en `muestras/piezas.js`, vuelve a hacer
`muestras.jpg` y apúntalo en «Las piezas».

## 5. Los subtítulos

Los del look (`estilos/ciencia/subtitulos.mjs`): Nunito blanca de 72 con borde azul noche sobre una pastilla azul noche
translúcida que crece con las palabras, de 2 a 4 palabras, en y 1366 (la pastilla va de y 1318 a 1414, encima de lo
que tapa Instagram). Cada palabra sale cuando se dice, nunca antes, con un saltito, y lo dicho queda siempre centrado.
La palabra clave de la frase (`clave` en `guion.json`) en amarillo. La frase 1 no lleva: es el título. Entre y 1318 y
1414 solo puede haber fondo, suelo o algo que se pueda tapar.

**Si el guion dice IA:** en el texto que lee la voz va «ía», para que la diga como una palabra.

## 6. Lo que no puede faltar

- **El título entero en el fotograma 0**, diciendo la frase 1 (`F.lineasDeFrase(v.frase(1).palabras, { clave })`),
  y la cosa principal debajo ya moviéndose.
- **La cosa principal llena media pantalla** (al menos 45 % del ancho o del alto útil). Pocas cosas y grandes.
- **Una cosa con cara** que reacciona a lo que dice la voz.
- **Cada rótulo en su palabra**, al lado de lo que nombra, con su línea, grande y al menos medio segundo en pantalla.
- **El dato con fuente:** cada cifra de la voz y de los rótulos sale de `idea.md`, con su fuente. Si una cuenta
  depende de un supuesto, el supuesto va en el vídeo (en un rótulo) y en `idea.md`.
- **Movimiento siempre:** la cámara deriva y algo respira o flota; nunca más de 1,5 s quieto.
- **Lo importante dentro de la pantalla útil:** entre y 270 y 1440, nada importante a la derecha de x 950 por debajo
  de y 1050 (y los adornos, como corazones o marcas, con el centro antes de x 880 para que no lo pase su radio).
- **Las cuentas del alto** (abre `muestras.jpg`, «medidas en pantalla»):
  - El título ocupa de y 270 hasta `290 + F.altoTitulo(lineas)`: con una frase 1 de más de 25 letras salen 3 o 4
    líneas y llega a y 600-620. **En el plano 1, la cosa principal empieza por debajo de y 640** (cuenta la cámara: un
    zoom de 1,05 sube lo de arriba). Si no cabe, baja el suelo o encoge a la persona, nunca encima del título.
  - **La cosa principal acaba por encima de y 1310** en los planos con subtítulo, también después de crecer: si va a
    crecer un 30 % (`salta`), dibújala un 30 % más pequeña o más arriba.
  - Entre y 640 y 1310 caben unos 670 px de alto. «Llenar media pantalla» se cuenta en ancho o en alto: lo ancho (un
    portátil, un mueble, un vaso) llega de sobra; lo alto (una persona entera, una botella) llega con el 45 % del
    ancho o acercando la cámara (zoom 1,1-1,3) y dejando que se salga por un lado que no tape nada.
- **Temas distintos, planos distintos:** cambia el fondo, la cosa, la receta y la cámara de un vídeo a otro.

## 7. Lo que ya ha fallado

- **El título que no decía lo mismo que la voz:** no se entendía que era lo dicho. Ahora dice la frase 1 palabra por
  palabra, con `dice`.
- **El saltito del título demasiado grande:** una palabra larga se comía el hueco. Sube un poco y crece un 4 %.
- **Rótulos diminutos:** a 38-40 no se leían en un móvil. De 50 a 56, en dos líneas si hace falta.
- **La comparación a escala real:** obligaba a alejar la cámara hasta que todo era un punto. Lo enorme se sale por
  arriba y la cifra dice el «×1.000».
- **La lupa cortada por el borde** o metida bajo el subtítulo: la cámara acaba con la lupa entera en el centro.
- **El «?» encima del aro de la lupa:** el bocadillo va fuera del aro, con la cola hasta él.
- **Objetos con cara que no parecían lo que eran** (un vaso ancho parecía un cubo): primero la silueta de verdad.
- **Una cosa que tapaba el título al moverse:** lo que se va, se va por el lado contrario al título.
- **Un segundo quieto antes de un corte:** algo sigue moviéndose hasta el corte.
- **Los tiempos de la voz adelantados:** si un subtítulo sale antes que su palabra, mira la forma de onda y corrige
  `voz/toma.json` (guarda la original).
- **Una apertura que lee constantes de `shots.js` arriba del archivo:** `ReferenceError`.
- **`render.mjs` avisa de «saltos» con cien cosas pequeñas meciéndose:** mira con `ver.mjs` a 30 fps; si no salta
  nada, explícalo en `notas.md`.
- **Toda la plantilla era de un tema** (vaso, jarra, mar): los vídeos de otros temas salían con agua. Ahora el kit es
  solo de ingredientes y lo del agua vive en `ejemplo/agua/`.
- **Media pantalla vacía:** suelos de color liso y degradados sin nada de y 1300 hacia abajo. Ahora el suelo lleva
  `textura` y la pared su decorado.
- **El mismo segundo plano en tres vídeos:** fondo noche o violeta, disco claro, la cosa en medio y puntitos. Parecía
  una plantilla con otro muñeco. Cada segundo plano va a un sitio del tema (sección 2, «Fondos y sitios»).
- **El plano 2 que perdía lo del plano 1:** el agua se iba y el hielo era un octógono que parecía una luna; el
  portátil desaparecía y quedaban engranajes que no decían nada. Lo conocido se queda y se ve el resultado.
- **La mano que entraba cortada por arriba,** encima del título: entra por abajo o por el lado, a la altura de la acción.
- **El brazo rígido de muñeco:** con ángulos a ojo el brazo quedaba recto. `apunta` dobla el codo; `mangas: 'cortas'`
  enseña el antebrazo.
- **La moneda que caía de canto** (`gira` cerca de 0,5): para caer, `tumbada`.
- **El subtítulo pequeño, a la izquierda mientras salían las palabras y perdido sobre el naranja:** ahora es de 72, va
  sobre una pastilla y lo dicho queda centrado.
- **El busto flotando:** el cuerpo de `F.busto` tiene que salir por abajo de la pantalla (cabeza hacia y 900-1000 con
  escala 2,4 o más).

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4 --ancho 900`: una hoja con un fotograma cada cuarto de segundo y la
  palabra que suena. `ver.mjs <proyecto> 5.2` uno solo, grande. `ver.mjs <proyecto> corte 1` alrededor de un corte.
  `--sin-subtitulos` para ver el dibujo limpio; `--apertura 01-algo` con la otra apertura.
- `node motor/revisar.mjs <proyecto>`: los planos, lo que se mueve, los cortes y las hojas `frases.jpg` y `cortes.jpg`.
- Para calibrar escalas, la muestra «medidas en pantalla» enseña las zonas (título, cosa principal, subtítulo, lo que
  tapa Instagram) con piezas a su tamaño de verdad: una persona a escala 1,5, monedas de radio 70, 120 y 240.
- `node estilos/ciencia/muestras.mjs` rehace `muestras.jpg`; `--solo <nombre> --salida <carpeta>` hace una pieza en
  grande. Mira siempre la pieza nueva en grande antes de usarla.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con `F.el` (cualquier etiqueta SVG), `F.P` (caminos), `F.mancha` y el resto del
kit, siguiendo «Cómo se dibuja algo nuevo»: así queda del look. Si es de un tema, se queda en el proyecto o en un
`ejemplo/<tema>/`; si es un ingrediente que vale para cualquier tema, se lleva a su archivo de `motor/src/`, con su
muestra y su línea en «Las piezas». Lo que el SVG no hace bien (desenfoques grandes animados, miles de partículas,
3D de verdad) no se fuerza: se cuenta de otra forma (una lupa, una cifra, una comparación) o se apunta como hueco.
