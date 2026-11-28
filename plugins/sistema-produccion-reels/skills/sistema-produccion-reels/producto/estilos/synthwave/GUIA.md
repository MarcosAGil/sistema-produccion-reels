# Synthwave

Neón de los 80 sobre cinta VHS. Vale para cualquier tema: lo que diga la voz (una persona, una app, una cifra, un
objeto de casa, un proceso) se dibuja como un tubo de neón, un cuerpo de cristal oscuro con contorno de neón o una pieza
de cromo, dentro de un mundo de noche violeta con sol rayado y rejilla que corre hacia la cámara. El paisaje entero
(palmeras, montañas) no es obligatorio en cada plano: el look son la paleta, el material y el acabado de cinta.

## 1. Qué es

```
┌──────────────────────┐
│  subtítulos cursiva  │  y 350-450: blancas con resplandor magenta; la clave, en cromo
│   TITULAR CROMADO    │  y 560-760: el titular o el letrero de neón
│      ☀  (sol)        │
│   [ la cosa: neón ]  │  y 700-1300: la cosa principal, media pantalla, de cristal o cromo con borde de neón
│ ═════horizonte═════  │  yH entre 950 y 1300
│ ╱╱╱ rejilla ╲╲╲      │  la rejilla magenta corre hacia la cámara
│ PLAY ▶ / SP 0:00:07  │  y 1410: el letrero de la cinta (lo pone main.js)
└──────────────────────┘
```

Cielo de casi negro violeta `#060212` a ciruela `#75125f` en el horizonte, con bruma rosa `#ff3d8c`; sol rayado de
amarillo pálido `#fff59e` a magenta `#ff3d8f`; neón magenta `#ff3dcf` y cian `#3cf0ff` con doble resplandor (30 px y
7 px) y núcleo casi blanco; titulares de cromo (azul cielo, raya blanca, ciruela, naranja, crema). Encima de todo, la
cinta: rojo y azul separados 2 px, líneas de barrido cada 3 px, una banda de tracking que baja despacio, ruido y viñeta.

Sale de una referencia de tipo «cabecera synthwave de los 80 grabada en VHS» (mg-styles-15, estilo 10, licencia MIT).
Los colores, el sol rayado, la rejilla, el título cromado y el pase VHS están medidos en su código (shaders y
degradados pasados a hex) y adaptados a canvas 2D. Nada de sus textos, nombres ni letras.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D (`estilos/synthwave/motor/`).

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo synthwave` crea el proyecto con `video/escena/` (copia de `motor/`). Lo que
  cambies en `video/escena/src/` es solo de ese vídeo. La plantilla `src/shots.js` es un único plano neutro: se borra y
  se escriben los planos del vídeo.
- Los subtítulos los pone la carpeta con `estilos/synthwave/subtitulos.mjs` (`"subtitulos": "synthwave"`).
- **El acabado de cinta y el letrero de la cinta los pone `main.js` en todo plano.** Un plano no los dibuja.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';
const L = K.LOOK;
const f2 = v.frase(2);
export const T = { corte: f2.inicio - 0.22, clave: f2.t('palabra') };
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {          // g: contexto 2D; lt: segundo en el plano; T0: lo que dura; t: el del vídeo
  K.horizonte(g, t, { yH: 1150 });                                   // el fondo, en la pantalla
  const c = K.deriva(lt, T0, K.cam(540, 980, 0.95), K.cam(540, 960, 1.12));
  K.conCamara(g, c, (g) => K.caja(g, K.vista({ y: 1000, giroY: t * 0.4 }), { an: 2, al: 2, fo: 2 }, { color: L.cian }));
  K.titular(g, 'IDEA', 540, 640, { p: K.avance(t, T.clave, 0.45) });  // encima, sin cámara
}
export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio, tr: 'cinta' },
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta en `g` ya limpio. El fondo (`horizonte`, `sala`, `tunel`, `noche`) va en la pantalla;
  las cosas, dentro de `K.conCamara`; los rótulos, fuera. `K.aPantalla(c, x, y)` dice dónde cae un punto del mundo.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`.
- **Transiciones (`tr` en el plano de antes):** sin `tr`, corte; `'cinta'`, el plano nuevo baja como una banda de
  tracking (0,4 s, la del look); `'fundido'` (0,3 s); `'sigue'` (el mismo sitio partido en dos).
- **`cinta`** (de 0 a 1) baja el acabado en un plano; **`osd: false`** quita el letrero de la cinta en ese plano, y
  `osd: { texto: 'REW ◀◀' }` lo cambia (para un «antes», un rebobinado).

## 3. El lenguaje visual

### Paleta y luz

| Nombre en `LOOK` | Color | De la fuente | Para |
|---|---|---|---|
| `fondo` / `fondo2` / `cielo3` / `horizonte` | `#060212` `#1a063d` `#4d0d66` `#75125f` | shader del cielo (.022 .006 .07 → .46 .07 .40) | el cielo, de arriba al horizonte |
| `bruma` | `#ff3d8c` | `uHaze` (1 .24 .55) | la bruma que sube del horizonte, el halo del sol |
| `suelo` / `suelo2` | `#050010` `#170226` | base del suelo (.018 0 .05 → .09 .01 .15) | el suelo de la rejilla |
| `magenta` | `#ff3dcf` | rejilla (1 .16 .82) y letrero `#ff3dcf` | el neón principal: la rejilla, lo que se dice |
| `cian` | `#3cf0ff` | rótulo cian `#3cf0ff` / `#8ff9ff` | el segundo neón: objetos, pantallas, flechas |
| `amarillo` / `naranja` | `#ffdb5c` `#ff9e38` | bandas del sol | lo que se resalta (una barra ganadora, una luz) |
| `sol` | `#fff59e` → `#ff3d8f` | 5 paradas del shader del sol | el sol rayado |
| `tinta` | `#f4f4ff` | texto de la cinta | texto pequeño, subtítulos |
| `oscuro` | `#0a0014` | contorno del título | el contorno del cromo y de las siluetas de palmera |
| `cromo`, `canto` | 11 y 6 paradas | cara y canto del título cromado | titulares, cifras, cuerpos de cromo |

- La luz es de noche: todo lo que brilla brilla porque es neón o sol. No hay luz blanca plana ni sombras grises.
- Cada plano lleva magenta y cian. El amarillo es el acento: el sol, o lo que la voz marca, como mucho un 15 % del
  fotograma. Sin verdes, sin grises neutros, sin fondo blanco.

### Trazo, materiales y textura

- **El neón** (`K.neon`): tubo de `LOOK.linea` = 6 px (fijo con el zoom), resplandor ancho de 30 px a 0,42, resplandor
  apretado de 7 px y núcleo del color mezclado al 72 % con blanco, a 0,4 del grueso. Composición aditiva. Un tubo
  apagado (`encendido: 0`) es cristal rosado: se ve antes de encenderse.
- **El cristal**: cuerpo violeta casi negro (`#1a0838` → `#0d0322`) con un 22 % del color de su neón arriba.
- **El cromo**: el degradado de 11 paradas de la fuente (azul `#0b1a4d` arriba, raya blanca al 49-50 %, ciruela
  `#5a1438`, naranja `#ff9a3c`, crema `#fff6dc` abajo), contorno `#0a0014`.
- **Sólidos de alambre**: caras de cristal (o cromo) sombreadas por la luz de arriba a la izquierda, aristas del
  contorno y de los pliegues en neón; las de detrás, a 0,45 del grueso y 0,22 de alfa.
- **Grano y cinta**: ruido 0,1 en superposición, barrido de 3 px al 12 %, canales separados 2 px (el rojo se corre 4 y
  9 px más a la derecha a 0,35 y 0,2), viñeta 0,62, banda de tracking de 140 px que baja en unos 7 s y desplaza las
  líneas como mucho 16 px. Todo lo pone `cinta.js`.
- **Esquinas**: `LOOK.redondeo` = 14 px en ventanas y tarjetas; las pastillas, del todo redondas.

### Letra

- **Titulares y cifras**: Inter Tight 800 (la fuente usa Archivo Black cursiva, que no está en la carpeta), en cursiva
  sintética (`LOOK.inclina` = -0,2), espaciado 1,5 %, de 150 a 260 px. Siempre en cromo (`K.titular`, `K.cifra`).
- **Letrero de neón**: Instrument Serif cursiva (la fuente usa una de pincel, Mr Dafoe), de 120 a 230 px, magenta.
  Una o dos palabras, en minúscula.
- **La cinta y las pantallas**: JetBrains Mono 500, en mayúsculas y espaciada 12 % en las etiquetas; 44 px como poco.
- **Subtítulos**: Inter Tight 800 cursiva, 78 px (apartado 6).
- Todas OFL, en `motor/fonts/` con su licencia.

### Composición

- Una cosa grande (media pantalla, de y 700 a 1300) y un rótulo; nunca más de tres cosas a la vez.
- El horizonte decide el plano: `yH` 950-1050 si la cosa está en el suelo (se ve mucha rejilla); 1150-1300 si la cosa
  flota delante del sol. El sol detrás de la cosa la recorta y la hace protagonista.
- Titulares en y 560-760; letreros debajo de la cosa (y 1250-1350) o encima; nada en la franja 318-482.
- Simetría central de cabecera de los 80, salvo para un proceso (de izquierda a derecha) o un antes y después.

### Cámara y montaje

- Movimiento en unos (cada fotograma), sin tirones. Plano de 1,2 a 3 s.
- Siempre algo corre: la rejilla (`vel` 0,4-3 casillas por segundo: más rápida para una idea de velocidad, casi quieta
  para una pausa), el túnel, un sólido que gira, una luz que viaja.
- La cámara empuja un 10-20 % durante el plano (`K.deriva`) o llega frenando en seco (`K.golpe`) cuando cae un
  titular; `K.sacude` 0,3 s en el golpe.
- Transiciones: `tr: 'cinta'` para cambiar de sitio; corte seco en el golpe de un titular. Nada de parpadeos, apagones
  ni cortes de señal: parecen un fallo.

### Personas y objetos

- **Persona**: figura de letrero de neón (`K.persona`): cuerpo de cristal hecho de círculo, cápsulas y torso, con un
  solo contorno de neón; sin cara, sin dedos; unas gafas de sol en neón cian. Pelo `corto`, `largo`, `cola` o `nada`.
- **Objeto**: un sólido de alambre (`caja`, `cilindro`, `esfera`, `prisma` o `poliedro`) o una `silueta` de formas
  planas. Visto en tres cuartos desde un poco arriba (`giroX` 0,3-0,5) y girando despacio.
- Nunca personajes, logos ni marcas (de la fuente ni de nadie).

### No igualado

- Formato vertical: el sol y la rejilla bajan a la mitad de abajo; el título de la fuente (apaisado) se hace más corto.
- La fuente hace parpadear el letrero al encenderse, mete cortes de tracking de 1-2 por segundo y baja a 15 fps:
  quitado (en un reel parece un fallo). Aquí el letrero se enciende de izquierda a derecha y la banda es suave.
- La máscara 4:3 redondeada de la fuente no se pone: comería el vertical.
- Separación de canales a 2 px a 1080 (la fuente: 1,2-2,2 px a 1920); se nota más en un móvil, a propósito.

## 4. Las piezas

| Tipo | Pieza | Qué hace |
|---|---|---|
| números | `LOOK` | paleta, trazo, cinta, letras (base.js) |
| tiempos y azar | `avance`, `salta`, `flota`, `pulso`, `escalon`, `curva.*`, `azar`, `al`, `ruido` | base.js |
| caminos | `P.circulo`, `elipse`, `rect`, `poligono`, `capsula`, `arco`, `curva`, `junta`; `recorrido`, `enRecorrido` | base.js |
| cámara | `cam`, `deriva`, `golpe`, `sacude`, `conCamara`, `aPantalla` | camara.js |
| materiales | `neon`, `silueta`, `forma`, `cristal`, `cromo`, `canto`, `luz`, `destello`, `reflejo` | neon.js |
| fondos | `horizonte`, `sala`, `tunel`, `noche`; sueltas: `cielo`, `sol`, `rejilla`, `montanas`, `palmera` | mundo.js |
| sólidos | `vista`, `proyecta`, `poliedro`, `caja`, `cilindro`, `esfera`, `prisma` | figuras.js |
| objetos de modelo | `moneda` (cilindro de cromo con símbolo), `casa` (caja + prisma, puerta y ventana) | figuras.js |
| personas | `persona` (poses `de_pie`, `saluda`, `senala`, `celebra`, `piensa`, `sostiene`, `sentada`; `anda: t`) | personas.js |
| pantallas | `ventana`, `escribe`, `barra`, `boton` | pantallas.js |
| rótulos | `titular`, `cifra`, `cuenta`, `letrero`, `etiqueta`, `flecha`, `nodo`, `barras` | rotulos.js |
| cinta | `cinta` (main.js), `osd`, `barridoCinta` (tr `'cinta'`), `banda` | cinta.js |

`muestras.jpg` las enseña todas (`node estilos/synthwave/muestras.mjs`; una sola: `--solo <nombre>`).

## 5. Cómo se dibuja algo nuevo

1. **Elige el cuerpo.** ¿Tiene volumen claro (una nevera, un servidor, un edificio, una lata, un planeta, una caja de
   envío)? Sólido de alambre: `caja`, `cilindro`, `esfera`, `prisma` o `poliedro` con sus vértices. ¿Es una silueta
   reconocible de frente (una taza, una bombilla, un coche de lado, una zapatilla, una planta)? `silueta` de formas
   planas. ¿Es una idea o un camino? Neón suelto (`neon` sobre `P.curva`).
2. **Constrúyelo con formas base.** Una bombilla: `P.circulo` (el globo) + `P.rect` (el casquillo) en una `silueta`,
   y dos `detalles` (el filamento en zigzag y una raya del casquillo). Un coche de lado: `P.rect` redondeado (cuerpo),
   `P.poligono` (cabina) y dos `P.circulo` (ruedas) como partes; las ventanillas, detalles. Un portátil: `caja` baja
   (la base) y `caja` fina inclinada (la tapa) con `ventana` delante. Un árbol: `cilindro` de tronco y `esfera` de copa.
3. **Ponle material.** Cristal con neón por defecto; cromo para lo que es protagonista o valioso (un trofeo, una
   moneda, el producto); solo neón (`material: 'neon'`) para lo que es una idea, un plano o algo que aún no existe.
   Color: magenta lo que se habla, cian lo técnico o lo que acompaña, amarillo lo que gana.
4. **Dos o tres detalles en neón fino** (`detalles` de `silueta`, o `neon` con `grosor` 3-4), nunca texturas ni rayas
   de sombra: el look es luz sobre oscuro.
5. **Tamaño y sitio:** media pantalla, delante del sol o de la luz de la `sala`, en tres cuartos y algo girando
   (`giroY: t * 0.3`), o flotando (`K.flota`).
6. **Que entre en su palabra:** las aristas se dibujan (`u` de 0 a 1), el tubo se enciende (`encendido` de 0 a 1), o
   salta (`K.salta`). El titular cae con `p` y lo barre su `brillo`.
7. **Míralo** con `ver.mjs` y compáralo con `muestras.jpg`: mismo grueso, mismo resplandor, mismos colores.

Ejemplos de temas distintos con el mismo kit: un ahorro (cifra cromada que cuenta, `barras` con la ganadora en cromo,
`moneda`), un horario (`etiqueta` con la hora, `persona` que `anda` por la `sala`), una receta (taza en `silueta`,
vapor en neón), una app (`ventana` con `escribe` y `boton` pulsado), un viaje (`tunel` y `flecha` con luz que viaja),
la historia de un invento (`osd: { texto: 'REW ◀◀' }` y un `letrero` con el año).

## 6. Los subtítulos

`estilos/synthwave/subtitulos.mjs`: de 1 a 3 palabras (22 letras como mucho), tal cual se dicen, en Inter Tight 800
cursiva de 78 px, centradas en y 400. Blancas `#f4f4ff` con resplandor magenta y los canales cian y magenta separados
3 px; sombra oscura debajo, así se leen sobre el cielo, el sol o la rejilla. La palabra clave de la frase va en cromo
con canto magenta. Cada palabra entra con un pequeño crecimiento (0,82 a 1) al decirse. Nada del plano en y 318-482.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- La paleta de la tabla, magenta y cian en cada plano, el amarillo solo de acento.
- El neón con su doble resplandor y núcleo claro; el grueso de 6 px constante con el zoom.
- Un fondo del look en cada plano (`horizonte`, `sala`, `tunel` o `noche`), y algo que corre o gira.
- El acabado de cinta en todos los planos (lo pone `main.js`; no se quita).
- La cosa principal llenando media pantalla, en movimiento desde el fotograma 0.
- Lo importante dentro de la zona útil: entre y 510 y 1440, y nada a la derecha de x 950 por debajo de y 1050.
- Un titular cromado o un letrero de neón en el plano que nombra la idea.

### Lo que ya ha fallado

- **Sólidos vistos por dentro o desde abajo**: la normal de una cara cóncava (la planta de una flecha) salía al revés
  y el cabeceo tenía el signo cambiado. Arreglado: normales por el método de Newell y `giroX` positivo = desde arriba.
- **Líneas de dentro en una silueta**: las partes de cristal semitransparentes dejaban ver sus bordes; el cromo de
  varias partes pintaba el contorno de cada una. Arreglado: relleno opaco y contorno oscuro solo con una parte.
- **Letrero que no se lee sobre la rejilla**: se añadió la sombra oscura de detrás (la de la fuente) y un trazo de
  color más gordo.
- **Canales separados 3 px**: demasiado fleco rojo y cian en las personas; ahora 2 px.
- **Los cambios en `estilos/synthwave/motor/` no llegan a un proyecto ya creado**: cada proyecto lleva su copia en
  `video/escena/`. Para probar el kit, `muestras.mjs`; para un proyecto, `clip.mjs ... --rehacer` o copia el archivo.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 2`: hoja de fotogramas. `ver.mjs <proyecto> 2.4`: uno grande.
- `node motor/revisar.mjs <proyecto>`: avisos, textos donde los tapa Instagram, hojas de frases y cortes.
- `node estilos/synthwave/muestras.mjs`: `muestras.jpg` con todas las piezas; `--solo titular --t 0.5` una en grande.
- Mira en la hoja: que se vean magenta y cian, que el neón brille sin quemar la cosa, que el cromo tenga su raya
  blanca, que la rejilla corra y que nada quede negro plano.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.P.*`) y los materiales (`K.silueta`, `K.neon`, `K.poliedro`):
así queda con el look sin hacer nada más. Si sirve para otros vídeos, llévalo a `estilos/synthwave/motor/src/` (al
archivo de su tipo: un sólido a `figuras.js`, un rótulo a `rotulos.js`, un fondo a `mundo.js`), con un comentario de
qué es y sus opciones, añade su muestra en `muestras/piezas.js`, regenera `muestras.jpg` y apúntalo en el apartado 4.
Nunca con nombre de tema. Si lo que falta es otra técnica (3D de verdad con luces, un shader), se anota aquí como hueco:
el look está hecho en canvas 2D y el «3D» es alambre proyectado a mano, sin oclusión entre objetos distintos (se pintan
de atrás adelante a mano, en el orden de las llamadas).
