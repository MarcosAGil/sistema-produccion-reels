# Aurora

Cristal esmerilado sobre luz de aurora. Vale para cualquier tema: lo que diga la voz (una persona, una app, una cifra,
un objeto de casa, un proceso, un mecanismo) se dibuja como una cosa de cristal con un filo de luz, una línea o un icono
de luz clara, o una cifra grande y ligera, flotando sobre un fondo índigo casi negro con manchas de luz que derivan
despacio. El look no es «una interfaz»: las tarjetas son un material más, como las siluetas y las líneas.

## 1. Qué es

```
┌──────────────────────┐
│  subtítulos (Inter)  │  y 350-460: blancos con sombra índigo; la clave en pastilla de cristal
│   titular ligero     │  y 560-680: Montserrat 300, de 100 a 190 px, o una cifra de 200 a 300 px
│  ╭────────────────╮  │
│  │ cristal: la    │  │  y 720-1380: la cosa principal, media pantalla: silueta, persona, objeto,
│  │ cosa, con filo │  │  aro, gráfica o tarjeta de cristal, con un foco de luz detrás
│  ╰────────────────╯  │
│ ─── suelo de luz ─── │  y 1300-1440: el suelo, una etiqueta, un apoyo (el tercio de abajo no se deja vacío)
│  ~ manchas de luz ~  │  la aurora llena TODO el fondo (nunca negro plano)
└──────────────────────┘
```

Fondo índigo casi negro `#040312` con siete manchas gaussianas desenfocadas (violeta `#7050ff`, azul `#2f46f2`, cian
`#34cff0`, magenta `#b653f0`, índigo `#3320a8`, pervinca `#8c8cff`, azul `#3036d8`) que dan vueltas de 24 a 40 s y se
mezclan como un degradado de malla, con valles más oscuros entre ellas. Encima, cristal: lo de detrás desenfocado 30 px
y saturado, un 8,5 % de luz blanca, el canto con brillo interior y un filo de 2 px más claro arriba a la izquierda,
sombra índigo ancha y suave. Letra ligera, todo lento, en seno: nada rebota, nada golpea.

Sale de una referencia de tipo «presentación de producto de IA con cristal líquido» (mg-styles-15, estilo 12, licencia
MIT). La aurora, el cristal, la lente y los colores están medidos en su código (sombreadores GLSL y paleta) y adaptados
a canvas 2D. Nada de sus textos, nombres, marca ni composición.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D (`estilos/aurora/motor/`).

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo aurora` crea el proyecto con `video/escena/` (copia de `motor/`). Lo que
  cambies en `video/escena/src/` es solo de ese vídeo. La plantilla `src/shots.js` es UN plano neutro (luz, tarjeta,
  icono, titular, pastilla): se borra y se escriben los planos del vídeo.
- Los subtítulos los pone la carpeta con `estilos/aurora/subtitulos.mjs` (`"subtitulos": "aurora"`).
- **El grano y la viñeta los pone `main.js` en todo plano.** Un plano no los dibuja.
- Con otras sesiones a la vez: `PAGINAS=1`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';
const L = K.LOOK;
const f2 = v.frase(2);
export const T = { corte: f2.corte, clave: f2.t('palabra'), fin: f2.finDe('palabra') };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {          // g: contexto 2D; lt: segundo en el plano; T0: lo que dura; t: el del vídeo
  const c = K.deriva(lt, T0, K.cam(540, 990, 0.94), K.cam(540, 960, 1.1));   // con 'sigue': (t, DURATION, ...)
  K.aurora(g, t, { semilla: 3, foco: { x: 540, y: 1000 }, deriva: { x: c.x - 540, y: c.y - 960 } });  // la luz
  K.conCamara(g, c, (g) => K.persona(g, 540, 1350, 620, { pose: 'saluda', p: K.avance(t, 0, 0.8) }));  // la cosa
  K.titulo(g, 'Hola', 540, 620, { t, t0: T.clave - 0.25 });                                            // encima
}
export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio, tr: 'niebla' },
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta en `g` ya limpio. La aurora va en la pantalla, primero; las cosas, dentro de
  `K.conCamara(g, c, fn, prof)`; los rótulos y la lente, fuera. `K.aPantalla(c, x, y)` dice dónde cae un punto.
- **El cristal desenfoca lo que ya está pintado**: el orden importa. Primero la luz, luego lo de atrás, luego el
  cristal de delante. Una tarjeta encima de otra desenfoca la de abajo (así se ve la profundidad).
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`, `K.al(k)`.
- **La voz** (`/escena/voz.js`): `v.frase(n).t('palabra')` (cuándo empieza), `v.frase(n).finDe('palabra')` (cuándo
  acaba: para que algo termine en su palabra), `v.frase(n).corte` (0,22 s antes de la frase: el sitio de un corte),
  `v.frase(n).inicio`, `.fin`, `.clave`, `.palabras`; `v.duracion`. Una cifra que se dice por partes («trescientos
  sesenta y cinco») se ata a cada palabra, no a un tramo largo: si no, va por detrás de lo que se oye.
- **`lt` vuelve a 0 en cada plano.** `K.deriva(lt, T0, ...)` empieza de cero en cada uno. Con `tr: 'sigue'` (el mismo
  sitio partido en dos planos), la cámara y todo lo que siga moviéndose salen de `t` (`K.deriva(t, DURATION, ...)` o de
  los segundos del sitio entero): con `lt` la cámara salta en el corte.
- **Transiciones (`tr` en el plano de antes):** sin `tr`, corte; `'niebla'` (la del look, 0,35 s: lo de antes se
  desenfoca y se apaga mientras lo nuevo se aclara; `revisar.mjs` la llama «barrido» porque el motor no conoce su
  nombre: no es un fallo); `'fundido'` (0,4 s); `'sigue'` (el mismo sitio partido en dos).

## 3. El lenguaje visual

### Paleta y luz

| Nombre en `LOOK` | Color | De la fuente | Para |
|---|---|---|---|
| `fondo` | `#040312` | `PAL.base` | la base índigo casi negra, los valles entre manchas |
| `violeta`, `azul`, `cian`, `magenta`, `indigo`, `pervinca`, `azul2` | `#7050ff` `#2f46f2` `#34cff0` `#b653f0` `#3320a8` `#8c8cff` `#3036d8` | `PAL` y `BLOBS` | las manchas de la aurora |
| `acento` | `#43d3f2` | interruptor, halo de la onda | lo que se enciende: la luz que viaja, lo activo |
| `degradado` | `#7a5cff` → `#43d3f2` | deslizador | líneas de datos, flechas, barras resaltadas, anillos |
| `degradado2` | `#5b7cff` → `#43d3f2` | interruptor | el interruptor encendido |
| `orbe` | `#e9e4ff` `#9a7cff` `#3f55f0` `#35c8ee` | `orbIcon` | la bola de luz, un nodo activo |
| `calido` | `#e07bd8` `#ffb3c7` `#ffd9a8` | `warmRamp` de la lente | el acento caliente: dinero, hogar, lo humano, la tarde |
| `hielo` | `#c9d2ff` | degradado de la lente | el pie de las cifras |
| `sombra` | `rgba(6,4,36,0,55)` | halo de los rótulos | la sombra de textos y cristales |

- **Solo tonos vecinos.** La fuente lo dice claro: los colores que chocan ensucian. Sin verde, sin amarillo, sin rojo
  puro, sin gris neutro. Para cambiar de ambiente entre planos hay paletas de aurora: `'aurora'` (la de la fuente),
  `'fria'` (sin magenta: lo técnico, el agua, el frío, la calma), `'calida'` (magenta, rosa y melocotón: lo humano, el
  dinero, la casa, la tarde) y `'noche'` (casi apagada, para que mande una sola cosa o para un final).
- **La luz está detrás.** La aurora ocupa el 100 % del fondo; los valles son índigo, nunca negro puro. Un `foco` (una
  mancha más, `r` 380-450, `i` 0,6-1) pone la luz justo detrás de la cosa principal.
- Donde se solapan las manchas la luz se calienta (×1,22), no se ensucia. Ganancia `luz` 1; hasta 1,3 en el momento
  fuerte, con una `ola` de luz que sale de la cosa.
- Cada plano de un vídeo lleva su `semilla` (las impares, en espejo): dos planos nunca tienen la misma luz.

### Trazo, materiales y textura

- **Cristal** (`K.cristal`, `K.panel`): lo de detrás desenfocado `LOOK.esmerilado` = 30 px y saturado ×1,38; +8,5 % de
  luz blanca (`LOOK.blanco`); brillo interior del canto de 22 px desenfocado 9 px (22 % arriba a la izquierda, 7 %
  en medio, 10 % abajo); reflejo ancho en diagonal al 4,5 %; filo de `LOOK.borde` = 2 px por dentro (75 % del lado de
  la luz, 15 % del otro). Sombra índigo: caída 30 px, desenfoque 70 px, alfa 0,34. Tarjetas con `LOOK.redondeo` = 44 px.
- **Silueta de cristal** (`K.silueta`): el mismo cristal en la forma que sea, hecho con varias formas base unidas y UN
  solo contorno de luz de 2,5 px con resplandor cian (`color`) de 16 px. Caras con `luz` ±0,1-0,3 para dar volumen.
  `solido` (0,4-0,6) la llena del degradado: lo protagonista o lo que es luz.
- **Línea de luz** (`K.linea`): blanca al 95 % (o en degradado violeta → cian), de `LOOK.linea` = 5 px a 1080, extremos
  redondos, resplandor de 14 px. Constante con el zoom. Los iconos, a tam × 0,075 (7,5 px en uno de 100).
- **Lente** (`K.lente`): aumento ×1,35, rojo y azul separados un 2,5 %, bisel con brillo, destello especular arriba a
  la izquierda. Solo en la pantalla y como mucho una por vídeo: es el momento fuerte.
- **Textura:** grano del 4,5 % (`LOOK.grano`, en luz suave) que cambia cada fotograma y viñeta índigo de 0,38. Motas
  de luz (10, de 4 a 8 px, a menos de 10 px por segundo). Nada de rayas, papel ni ruido grueso.

### Letra

- **Titulares y cifras:** Montserrat 300 (titular) y 200 (cifra), en minúscula salvo el principio, espaciado -1 %, con
  sombra índigo de 12 % del tamaño. Titular de 100 a 190 px; cifra de 200 a 300 px, con la unidad (`€`, `%`, `h`) al 42 %
  y al 80 % de blanco. La fuente usa Sora 200, que no está en la carpeta: Montserrat ligera es la OFL más parecida.
- **Interfaz y etiquetas:** Inter 600 (títulos de tarjeta, 44 px) y 500 (texto, 44-48 px; datos secundarios al 50 %).
- **Terminal y código:** JetBrains Mono 500 (`LOOK.letraMono`; `escribe(..., { mono: true })` teclea letra a letra).
  Una terminal en Inter se reconoce peor.
- **Subtítulos:** Inter 600, 74 px (apartado 6).
- Lo que se lee va a 44 px o más: todos los valores por defecto del kit (`etiqueta`, `boton`, `burbuja`, `cabecera`,
  `escribe`) ya dan 44 o más. Solo los datos secundarios (el dato de la cabecera, el % del deslizador, las etiquetas
  de `barras`) bajan, y nunca de 36 px.
- Todas OFL, en `motor/fonts/` con su licencia.

### Composición

- Una cosa grande (media pantalla, de y 720 a 1380, x 100-940) y un rótulo; tres capas como mucho (atrás, la cosa,
  delante). **El tercio de abajo no se deja vacío:** la cosa apoya en un `suelo` de luz hacia y 1380-1420, o abajo
  va una etiqueta, una sombra o un apoyo secundario (hasta y 1440). Una composición que carga arriba se ve vacía. Lo de atrás más pequeño, más arriba y con `prof` 0,6; lo de delante con `prof` 1,3.
- Tarjetas con algo de giro (`inclina` -0,6 a 0,6; `giro` -4 a 4 grados) y nunca alineadas al píxel con el borde: flotan.
- Titular arriba (y 560-680); pastilla o botón abajo (y 1330-1420). Nada en la franja de los subtítulos (318-482) ni a
  la derecha de x 950 por debajo de y 1050.
- Mucho aire: lo vacío es la aurora, y es bonito. Un plano lleno de tarjetas es un fallo.

- **La variedad está en la escena, no en el color.** Todo vídeo del look es violeta, azul y cian (o rosa y melocotón
  con `'calida'`): dos vídeos de temas distintos se distinguen por lo que pasa (una silueta grande, una persona, un aro,
  una pantalla), por su composición y por su movimiento. No repitas «tarjeta con icono» de un vídeo a otro.

### Cámara y montaje

- Movimiento en unos (`LOOK.paso` = 1), continuo. Un plano dura de 1,4 a 3,5 s **o lo que dure la voz en el mismo
  sitio**: si la voz sigue hablando de lo mismo (METODO.md: no se corta), el sitio se parte en planos con `'sigue'`
  (y entonces la cámara sale de `t`, apartado 2), o se deja un plano largo con algo que cambie en cada palabra fuerte.
- La cámara siempre empuja o deriva un **15 %** en seno (`K.deriva`, de 0,94 a 1,1 por ejemplo); `K.llega` frena al
  llegar, para lo importante. Sin sacudidas ni golpes de zoom.
- Las capas se mueven a distinta velocidad (`conCamara(g, c, fn, prof)`): eso es el parallax de la fuente. La aurora
  se desplaza un 35 % de lo que se mueve la cámara (`deriva` de `aurora`).
- Todo entra con `K.aparece` (opacidad y 12 px de subida, 0,6-1 s) o se dibuja (`u`), y en serie con 0,12-0,14 s entre
  uno y otro. Algo respira siempre: `K.flota` de 6-10 px a 0,18 vueltas por segundo, la onda de voz, la luz que viaja.
- Transiciones: `'niebla'` para cambiar de sitio; corte cuando el plano nuevo sigue la misma luz. Nunca cortes rápidos.

### Lento, pero que se vea que se mueve (el detector de quietud)

`revisar.mjs` y la puerta cuentan como **quieto** un tramo de 2 s o más en el que de una décima a la siguiente cambia
menos del 3 % de la pantalla. La calma del look (cristal de poco contraste sobre luz borrosa, cámara en seno) cae ahí
con facilidad: una tarjeta de cristal que entra subiendo 12 px casi no cambia píxeles. Cómo cumplir sin romper la calma:

1. La cámara empuja un 15 % o más en el plano (no un 8 %), o gira un poco (`r` de ±0,03-0,05 rad).
2. La cosa principal entra desde lejos con `K.llegaDesde(t, t0, 0.9, 160)` (frena al llegar, sin rebote) en vez de
   solo `aparece`, o se monta por piezas que vuelan a su sitio.
3. Un destello cruza el cristal en bucle: `brillo: K.bucleBrillo(t)` en `panel`, `silueta`, `caja` o `moneda`, o
   `K.barrido(g, camino, caja, K.bucleBrillo(t))` sobre lo que sea.
4. La luz se aviva en la palabra fuerte: `luz: 1 + 0.25 * K.pulso(t, t0, 1)` y una `ola` en `aurora`.
5. Algo vivo dentro: la onda de voz, burbujas, una luz que viaja por una `flecha`, una cifra que cuenta.

Mira la línea de movimiento de `revisar.mjs` (`.` casi nada) antes de pasar la puerta.

### Personas y objetos

- **Persona** (`K.persona`): figura esquemática de cristal (cabeza, tronco y palos redondeados) con un solo contorno de
  luz; sin cara ni dedos. Los brazos van un poco más claros que el tronco, así se ven delante del cuerpo. Poses:
  `de_pie`, `saluda`, `senala`, `celebra`, `piensa`, `sostiene` (manos juntas delante, a media altura), `levanta`
  (algo por encima de la cabeza), `apoya`, `brazos_abiertos`, `sentada`; o un objeto de ángulos propio
  `{ bi, bd, pi, pd }`. **Todo cambio de pose se mezcla en seno:** `pose: { de: 'sostiene', a: 'celebra', k }` o
  `K.mezclaPose(a, b, k)`. Si los brazos pasan de arriba a abajo, mezcla por una pose de en medio con los codos
  doblados: la mezcla directa pasa por los brazos en cruz y las manos barren fuera del cuadro. `anda: t` camina en el
  sitio. Pelo `corto`, `largo`, `cola` o `nada` (el pelo enmarca la cara; a tamaño de hoja, `nada` es lo más limpio).
  Varias personas se distinguen por `tinte` (cian, magenta, cálido); la protagonista, `solido: 0.35-0.45`.
- **Lo que una persona sujeta** se cuelga de lo que devuelve `persona` (`manoI`, `manoD`): nunca flota solo. Si
  toca un mueble, la mano llega a su cara o se queda delante de su canto; no lo atraviesa (mira dónde cae con
  `ver.mjs` en grande).
- **Objeto:** una `silueta` de formas base (de frente o en vista oblicua, como `caja`), un icono grande de línea de luz
  dentro de un `nodo`, o una tarjeta con lo que haga falta dentro. Nunca relleno opaco ni plano.
- Nunca personajes, logos ni marcas (de la fuente ni de nadie).

### No igualado

- **Vertical.** La fuente es apaisada (1920 × 1080): las manchas se recolocaron para un 1080 × 1920 y los tamaños de
  texto y filo suben (filo de 2 px en vez de 1; subida de 12 px en vez de 8) para leerse en un móvil.
- **Canvas 2D, no WebGL.** La aurora se calcula en una rejilla de 180 × 320 y se amplía (es borrosa de todas formas);
  el cristal no tuerce lo de detrás cerca del canto (en la fuente, 24 px de refracción); la lente aumenta igual en todo
  su cuerpo en vez de curvar el borde; no hay bloom de luz global. A la vista, el cristal se reconoce igual.
- **Las tarjetas no giran en 3D de verdad:** se tuercen con una transformación plana (`inclina`).
- **Letra:** Montserrat 300/200 en lugar de Sora 200; Inter igual que la fuente.
- **Sin la ola dorada del final ni las letras de cristal** de la fuente: son su firma de marca, no del look.

## 4. Las piezas

| Tipo | Pieza | Qué hace |
|---|---|---|
| números | `LOOK`, `PALETAS` | paleta, material, letra (base.js, luz.js) |
| tiempos y azar | `aparece`, `avance`, `flota`, `pulso`, `escalon`, `curva.*`, `azar`, `al`, `ruido` | base.js |
| caminos | `P.circulo`, `elipse`, `rect`, `capsula`, `palo`, `poligono`, `arco`, `curva`, `svg`, `junta`, `une`; formas base `P.gota`, `P.engranaje`, `P.vaso` (recipiente); `muestrea`, `recorrido` | base.js |
| entradas | `aparece(t, t0, d, sube)`, `llegaDesde` (entrada que se ve: desde 160 px, frenando) | base.js |
| cámara | `cam`, `deriva`, `llega`, `entre`, `conCamara` (con `prof`), `aPantalla`; `ladea` (tuerce algo alrededor de una esquina) y `ladeado` (dónde queda un punto) | camara.js |
| luz | `aurora` (paleta, semilla, foco, luz, ola, motas, deriva), `halo`, `motas`, `velo` (charco oscuro para leer algo claro), `suelo` (suelo de luz con reflejo); `acabado` (main.js) | luz.js |
| materiales | `cristal`, `panel`, `silueta` (con `brillo`), `linea`, `orbe`, `lente`, `sombra`, `esmerilado`, `barrido` (luz que cruza), `bucleBrillo` | cristal.js |
| iconos | `icono` con 32 nombres de `ICONOS` (casa, persona, reloj, calendario, corazon, estrella, check, rayo, gota, hoja, sol, luna, nube, termometro, candado, mensaje, campana, carrito, ubicacion, engranaje, buscar, euro, grafica, tendencia, documento, caja, pantalla, movil, bombilla, mas, menos, flecha) | figuras.js |
| objetos de modelo | `moneda` (elipses y canto, cálida, gira), `casa` (rect + tejado), `movil` (con pantalla que dibuja lo que sea), `caja` (volumen de 3 caras) | figuras.js |
| personas | `persona` (`POSES`, `pose: { de, a, k }`, `anda`, `pelo`, `tinte`, `solido`), `mezclaPose` | personas.js |
| interfaz | `cabecera`, `burbuja`, `ondas`, `interruptor`, `deslizador`, `barra`, `boton`, `escribe` (`mono`; devuelve dónde acaba), `cursor` | interfaz.js |
| rótulos y datos | `texto` (`letra`), `titulo`, `cifra` (`velo`), `cuenta`, `etiqueta`, `flecha`, `nodo`, `anillo`, `barras`, `grafica` | rotulos.js |
| transiciones | `'niebla'`, `'fundido'`, `'sigue'` | main.js |

`muestras.jpg` las enseña todas (`node estilos/aurora/muestras.mjs`; una sola en grande: `--solo lente --t 0.5`).

## 5. Cómo se dibuja algo nuevo

1. **Decide qué es en el look.** ¿Una cosa con forma reconocible (una taza, una bombilla, una nevera, un coche de lado,
   una planta, un cubito de hielo, una zapatilla)? `silueta` de cristal. ¿Una idea, un estado o un dato pequeño (el
   calor, una alarma, un candado)? Un `icono` grande dentro de un `nodo`, o uno de línea suelto. ¿Una pantalla, un
   mensaje, un ajuste? Un `panel` con interfaz dentro. ¿Un número? `cifra`. ¿Un camino o un orden? `flecha` y `nodo`.
2. **Constrúyelo con formas base** (`K.P.*`) en UNA silueta: el contorno de luz sale solo alrededor de todo. Las
   formas van como **partes separadas** de la lista (`[a, b, { c, luz }]`), o juntas en una parte con `P.une(a, b)`.
   No las juntes con `P.junta`: se rellena con «nonzero» y dos formas que se solapan girando al revés dejan un hueco.
   - Una taza: `P.rect` (cuerpo) + `P.palo` doblado (asa) + `P.elipse` (plato); vapor con `linea` suelta.
   - Un cubito de hielo: `K.caja` con `fondo` alto, `tinte` blanco frío y `solido` 0,15 con colores de hielo; dos
     `detalles` en diagonal y unas motas de escarcha. Solo, se lee como una caja de cristal: para que sea hielo, que
     flote en agua (lo siguiente).
   - **Agua o un líquido:** el recipiente (`P.vaso`) de cristal; el líquido, un relleno cian translúcido recortado
     al recipiente (o a todo el ancho, si es un mar) dibujado DESPUÉS de lo que flota, para que la parte hundida se vea a
     través; la superficie, una `linea` de luz ondulada (`flota`) en degradado. Lo de fuera del agua no lleva velo.
   - Una gota: `P.gota`. Una máquina o un proceso: `P.engranaje` con su agujero (`{ c: P.circulo, quita: true }`).
   - Una nevera o un armario: `K.caja` alta, con una línea de puerta en `detalles` y un asa con `P.capsula`.
   - Un coche de lado: `P.rect` redondeado (cuerpo) + `P.poligono` (cabina) + dos `P.circulo` (ruedas); las
     ventanillas, `{ c, quita: true }` (agujeros) o `detalles`.
   - Un portátil: `K.caja` baja (base) + `K.movil` girado sin muesca, o un `panel` inclinado con su pantalla.
   - Un árbol: `P.palo` (tronco) + tres `P.circulo` (copa) con `tinte: L.cian`.
   - Una terminal o un programa: `panel` con `cabecera`, y `escribe(..., { mono: true, cursor: true })`; el cursor
     va solo detrás de lo escrito (o `K.cursor` en el `x, y` que devuelve `escribe`).
   - Algo que se tuerce, se cae o se abre: `K.ladea(g, esquinaX, esquinaY, ang, fn)`; lo que cuelga de ello, en
     `K.ladeado(...)`.
3. **Ponle luz, no relleno.** Cristal por defecto; `solido` 0,4-0,6 para la protagonista; `tinte` para distinguir dos
   del mismo tipo; `luz` ±0,15 en las caras para el volumen (arriba más clara, el lado más oscuro). Colores solo de la
   tabla: cálido para dinero, casa y personas; cian y frío para lo técnico; violeta para la idea.
4. **Dos o tres detalles en línea fina** (`detalles`, grosor 3) y nada más: nada de sombreados ni texturas.
5. **Tamaño y sitio:** media pantalla, en y 720-1380, con un `foco` de la aurora detrás y su `suelo` o su sombra
   debajo. Algo flota (`K.flota`) o gira despacio. **Una cifra o un texto claro sobre un foco claro** (sobre todo con
   `'calida'`) no se lee: el foco va debajo o al lado de la cifra, o la cifra lleva `velo: true`.
6. **Que entre en su palabra:** `p: K.aparece(t, t0)` (opacidad y subida) o `u` (la línea se dibuja). La luz que viaja
   por una `flecha` (`viaje: t * 0.5`) o una `ola` de `aurora` marcan el momento fuerte.
7. **Míralo** (`ver.mjs`) y compáralo con `muestras.jpg`: mismo filo, misma sombra, mismos colores, mismo aire.

**Un plano no es siempre una tarjeta.** La plantilla trae un `panel` solo porque es el ejemplo más corto. Hay al
menos cinco composiciones de plano, y un vídeo mezcla varias:

| Composición | Cuándo | Con qué |
|---|---|---|
| Silueta grande | un objeto, un mecanismo | `silueta`, `caja`, `P.*`, `suelo` |
| Persona en su sitio | hábitos, personas, algo que se hace | `persona` + un objeto al lado, `nodo` con icono encima |
| Aro o cifra | datos y cantidades | `anillo` o aro de `silueta`, `cifra` con `velo`, `cuenta` |
| Pantalla | apps, software, mensajes | `panel` con `cabecera`, `escribe`, `boton`, o `movil` |
| Camino | procesos, envíos, pasos | `nodo` + `flecha` con luz que viaja |
| Piezas que se juntan | montar, construir, por dentro | piezas (`caja`, `silueta`) que vuelan a su sitio con `ladea` |

Ejemplos de temas distintos con el mismo kit: un ahorro (`cifra` con `cuenta`, `moneda` cálida que gira, `barras` con
la ganadora de luz); un mueble que se monta (`persona` que `sostiene`, `caja` de cristal, `flecha` entre pasos); un
mecanismo físico (silueta del objeto con `tinte` cian, `icono` 'termometro' en un `nodo`, `lente` sobre la parte
que importa); una app o terminal (`panel` con `cabecera`, `escribe`, `boton` pulsado, `interruptor`); un envío (`nodo`s
con iconos 'caja', 'ubicacion' y 'casa' unidos por `flecha` con luz que viaja); un móvil por dentro (`movil` con
`pantalla`, y `caja`s de cristal fuera para las piezas, separadas en capas con `prof`).

## 6. Los subtítulos

`estilos/aurora/subtitulos.mjs`: de 1 a 4 palabras (26 letras como mucho), tal cual se dicen, en Inter 600 de 74 px,
centradas en y 400. Blancas al 97 % con sombra índigo `rgba(6,4,36,0,6)` de 16 px, así se leen sobre cualquier mancha.
Cada palabra entra como todo en el look: opacidad y 10 px de subida en seno, pero en 0,22 s (0,1 s antes de oírse):
más larga, la palabra a medio entrar se veía lila tenue sobre el fondo lila. Las que aún no se han dicho no se dibujan.
El bloque se coloca con su anchura final, centrado entero: **mientras entran las primeras palabras, la línea parece
pegada a la izquierda.** Es a propósito (así ninguna palabra se mueve cuando llega la siguiente), no un fallo. La palabra clave de
la frase va dentro de una pastilla de cristal (blanco al 15 %, filo de 2 px) con un subrayado de luz en degradado
violeta → cian que crece. Nada del plano en y 318-482.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- La aurora en todo el fondo, con su semilla por plano, y un foco detrás de lo importante.
- Cristal (tarjeta o silueta) o línea de luz en cada plano: es el material del look.
- La paleta de tonos vecinos de la tabla; el cálido solo como acento.
- Todo lento: entradas de 0,6 a 1 s con subida, cámara en seno, transición `'niebla'`; y aun así, que se mueva lo
  bastante para el detector (apartado 3).
- Los cambios (de pose, de sitio, de valor) en seno, nunca de un fotograma al siguiente.
- La cosa principal llenando media pantalla, en movimiento desde el fotograma 0.
- Lo importante dentro de la zona útil: entre y 510 y 1440, y nada a la derecha de x 950 por debajo de y 1050.
- Texto de 44 px o más; titulares y cifras ligeros, nunca negritas gordas.

### Lo que ya ha fallado

- **Brazos levantados cortados en recto:** la caja de la silueta de la persona no llegaba a las manos en alto. Arreglado:
  la caja de `persona` va de 1,3 × alto por encima de los pies y 1,24 × alto de ancho. Si haces una silueta propia,
  dale una `caja` que la contenga entera (con lo que se mueve) o saldrá recortada.
- **Pelo corto como un casco o una gorra:** una elipse oscura sobre la mitad de arriba de una cabeza pequeña se leía
  como una gorra a tamaño de hoja. Ahora la cabeza es mayor (0,1 del alto), el pelo es un volumen que la rodea por
  arriba y por los lados y la cara una elipse más clara encima. A tamaños muy pequeños, mejor `pelo: 'nada'`.
- **Persona sin brazos y una cosa flotando:** con `sostiene`, los antebrazos quedaban dentro del tronco y la silueta
  los fundía: la tabla que sujetaba flotaba sola. Ahora los brazos van más claros y la pose tiene las manos delante; lo
  que se sujeta se cuelga siempre de `manoI` / `manoD`.
- **Saltos de pose:** cambiar el nombre de la pose de un fotograma a otro es un golpe. Ahora `pose: { de, a, k }`.
- **El brazo que atraviesa el mueble y la mano en el borde:** con `brazos_abiertos` junto a un objeto, una mano lo
  cruzaba y la otra salía del cuadro. Pose propia con una mano en la cadera y la otra delante del canto.
- **Un tema que no se entiende sin subtítulo:** una persona genérica junto a una caja no dice «montar un mueble». Lo
  que hace reconocible un tema son sus piezas propias (tablas sueltas, tornillos, una llave), dibujadas con formas
  base en el proyecto, y que lo que dice la voz pase de forma clara (torcido: 11 grados con su plomada, no 3).
- **La moneda con una franja oscura:** su canto era un rectángulo que cruzaba la cara. Ahora es una media luna.
- **Una cifra que va por detrás de la voz:** una cuenta de 1 a 365 en un tramo largo marcaba 61 cuando se oía
  «trescientos». Las cifras dichas por partes se atan a cada palabra.
- **La niebla demasiado larga:** a 0,5 s con 24 px de desenfoque, la escena se quedaba borrosa y el subtítulo se
  perdía. Ahora 0,35 s y 16 px.
- **Cifra blanca sobre foco claro:** con `'calida'` y el foco detrás, no se leía. Ahora `cifra(..., { velo: true })`.
- **Una terminal en Inter** se leía como un texto cualquiera: ahora `mono`.
- **Agujeros en una silueta:** dos formas unidas con `P.junta` que giraban al revés. Partes separadas o `P.une`.
- **Tercio de abajo vacío:** todo cargaba arriba. Ahora la cosa apoya en un `suelo` y la zona baja se usa.
- **Planos «casi quietos» en el detector:** apartado 3, «Lento, pero que se vea que se mueve».
- **Icono en degradado sobre una tarjeta violeta:** casi no se veía. Sobre cristal, iconos blancos; el degradado, para
  iconos sueltos sobre la aurora `noche` o dentro de un `nodo`.
- **Texto de interfaz pequeño:** a 40 px la pastilla, la burbuja y el botón se perdían en el móvil; la etiqueta sin
  cristal y el dato de la cabecera bajaban a × 0,8. Ahora todo a 44 por defecto, y los secundarios a 36 como poco.
- **La palabra que entra se ve sucia:** la sombra de un subtítulo a medio aparecer pesaba más que la letra. Ahora la
  sombra se apaga con la palabra.
- **Los cambios en `estilos/aurora/motor/` no llegan a un proyecto ya creado**: cada proyecto lleva su copia en
  `video/escena/`. Para probar el kit, `muestras.mjs`; para un proyecto, `clip.mjs ... --rehacer` o copia el archivo.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 2`: hoja de fotogramas. `ver.mjs <proyecto> 2.4`: uno grande.
- `node motor/revisar.mjs <proyecto>`: avisos, textos donde los tapa Instagram, hojas de frases y cortes.
- `node estilos/aurora/muestras.mjs`: `muestras.jpg` con todas las piezas; `--solo persona --t 0.5` una en grande.
- Mira en la hoja: que la aurora tenga valles oscuros y no sea una sola mancha lisa, que el cristal deje ver la luz de
  detrás desenfocada, que el filo brille más arriba a la izquierda, que los textos se lean y que nada vaya rápido.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.P.*`) y los materiales (`K.silueta`, `K.cristal`,
`K.linea`): así queda con el look sin hacer nada más. Un icono que falta se dibuja con `K.P.svg('M... ', x, y, k)` en
una rejilla de 24 y se pinta con `K.linea` (grosor tam × 0,075). Si sirve para otros vídeos, llévalo a
`estilos/aurora/motor/src/` (al archivo de su tipo: un objeto a `figuras.js`, un icono a `ICONOS`, un rótulo a
`rotulos.js`, un control a `interfaz.js`), con un comentario de qué es y sus opciones, añade su muestra en
`muestras/piezas.js`, regenera `muestras.jpg` y apúntalo en el apartado 4. Nunca con nombre de tema. Si lo que falta es
otra técnica (refracción de verdad en el canto, letras de cristal, 3D con luces), se anota aquí como hueco: el look
está hecho en canvas 2D, sin WebGL, y el volumen es de caras planas con luz.
