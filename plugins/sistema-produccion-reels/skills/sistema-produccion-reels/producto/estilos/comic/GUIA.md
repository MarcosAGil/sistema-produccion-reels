# Cómic

```
┌──────────────────────┐
│ ////  rayos  \\\\    │  el instante clave congelado sobre rayos amarillos
│   [cosa] ◯           │  lo que importa, grande, con su círculo naranja
│  o/  ¡!   ➜          │  gente de contorno grueso y cara exagerada; la flecha que se dibuja
│ /▌  ┌─viñeta─┐       │  colores planos, sombra plana, brillo blanco, trama de puntos
│  la palabra clave    │  subtítulo blanco con contorno, la palabra clave en amarillo
└──────────────────────┘
```

## 1. Qué es

Un tebeo que se mueve. Dibujo 2D con contorno de tinta grueso, colores planos y vivos, cada cosa con su cara de sombra
y su brillo blanco, y gente de cabeza grande con caras que exageran lo que siente. Lo que importa se cuenta como un
instante: se congela sobre un fondo de rayos amarillos con líneas de velocidad, se señala con una flecha naranja que se
dibuja y un círculo, y si hace falta se repite como en la tele. Vale para cualquier tema: una persona en su casa, una
aplicación del móvil, una cifra que crece, un paquete que viaja, un gol. Todo es SVG en un Chrome sin ventana, a
1080 × 1920.

**Qué manda.** En este look mandan esta guía y `estandar.json`. Si lees también `METODO.md` o `guia/dibujar.md`: el
subtítulo de este look va **abajo** (de y 1320 a 1480), no arriba (y 318 a 482), y lo de arriba sí se puede usar a
partir de y 290. De `guia/dibujar.md` solo sirve el apartado de la pantalla (zonas, lo que tapa Instagram): lo de
`video/planos/*.js`, `mundo.js`, `k.mira` y `dibuja(g, t)` es del motor de lienzo, no de esta escena SVG.

Mira primero:
- `estilos/comic/muestras.jpg`: todas las piezas del kit, con su nombre.
- `estilos/comic/motor/src/shots.js`: la plantilla (un plano mínimo y comentado: alguien, una cosa, el congelado, la
  flecha y el círculo).
- `estilos/comic/ejemplo/penalti-panenka/`: un vídeo entero de 14 s (un momento deportivo) con sus pasos: idea con
  fuentes, guion, plan, planos y notas. Su tema (el fútbol) vive en `ejemplo/deportes/deportes.js`, no en el kit.

## 2. Cómo encaja en la carpeta y el contrato de los planos

Se hace con los pasos y los comandos de `METODO.md`. `node motor/nuevo.mjs "<la idea>" --estilo comic` crea el
proyecto con `video/escena/` (copia de `estilos/comic/motor/`: `index.html`, `fonts/` y `src/`). Lo único que se
escribe en cada vídeo es `video/escena/src/shots.js`. Si un vídeo necesita piezas de su tema (como el ejemplo), van en
un archivo aparte en `video/escena/src/` (por ejemplo `cocina.js`), cargado en su `index.html` después del kit.

El kit son nueve archivos que se cargan en este orden y llenan `window.Comic` (`const C = window.Comic`):
`tinta.js` (paleta, formas base, trama, papel), `camara.js`, `figuras.js`, `efectos.js`, `marcas.js`, `texto.js`,
`fondos.js`, `objetos.js` e `interfaz.js`. `main.js` hace el render y no se toca.

```js
import { v } from '/escena/voz.js';
const C = window.Comic, P = C.pose;
export const DURATION = v.duracion;
const ANA = C.gente(3, { shirt: C.COL.rojo });              // el reparto: personas con semilla

function cocina(lt, T, t) {                                   // lt: segundo dentro del plano; T: lo que dura
  const cam = C.viaje(C.cam(540, 1180, 1.3), C.cam(560, 1200, 1.5), lt, T);   // se acerca y llega quieta
  return C.frame(cam, () => [C.interior(1420), C.mesa(700, 1420), C.person(ANA, P.point(), 330, 1430, 1.25)],
    () => []);                                                // lo de encima, pegado a la pantalla (opcional)
}
export const SHOTS = [
  { nombre: 'cocina', start: 0, end: v.corte('factura'), dibuja: cocina, tr: 'barrido' },
  // ...el último acaba en DURATION (o más tarde)
];
```

- **Cada fotograma sale solo del tiempo:** nada se guarda de un fotograma al siguiente. Azar, siempre con semilla
  (`C.rng(semilla)`, `C.gente(semilla)`).
- **El mundo, dentro de `() => [...]`:** así `frame` le pone el contorno de su cámara (más fino cuanto más zoom: en
  pantalla siempre igual de grueso).
- **Las unidades:** las del fotograma con zoom 1; la y crece hacia abajo. Una persona a escala 1 mide unos 330.
- **Transiciones** (`tr` del plano que acaba): `'corte'` (lo normal), `'barrido'` (latigazo de 0,24 s, el de la tele),
  `'destello'` (fogonazo blanco al entrar) o `'sigue'` (el siguiente empieza donde acaba este).
- **Los segundos, de la voz:** `v.t('palabra')`, `v.corte('palabra')`, `v.frase(n).inicio`, `v.duracion`.
- **Un plano sin hacer** sale como una tarjeta gris con su nombre (`C.missing`).

### Los guiones

- **explicativo:** un plano cada 1,5 a 3 s; cada frase enseña una cosa. El gancho puede ser el congelado, una cosa
  que cae, algo que se escribe o una cara de cerca; el congelado, como mucho una vez.
- **momento:** un instante real contado como una historia (el ejemplo). Los hechos, con su fuente en `idea.md`; lo que
  las fuentes no dicen igual, fuera. Los nombres reales van en la voz, nunca en la imagen. Las cifras en letra en
  `dicho`, e «IA» como «ía».

## 3. El lenguaje visual

### Paleta y luz

- **Colores planos, sin degradados** (solo el cielo y la viñeta del borde, que pone `frame`). Todo en `C.COL`:
  tinta `#221c18`, papel `#fbf6ea`, rojo `#d8342c`, azul `#2f6fc0`, verde `#5bab3f`, morado `#7a3fb0`, menta
  `#7fd1b0`, celeste `#9fd6ee`. En un plano: un fondo, dos a cuatro colores de cosas y un acento.
- **La luz viene de arriba a la izquierda:** la cara de sombra de cada cosa es su color un 18 a 22 % más oscuro
  (`C.shade(color, -0.2)`), abajo a la derecha; el brillo es un trazo blanco arriba a la izquierda (`C.brillo`).
- **La sombra en el suelo, plana:** una elipse de tinta al 28 % (`C.shadow(x, y, ancho)`), nunca difuminada.
- **El congelado:** fondo `#ffcf3a` con rayos `#ffd84f`/`#ffb12a` que giran 6° por segundo y líneas de velocidad
  claras (`C.congelado(x, y, lt)`, centrado en lo que importa).
- **Lo que señala, en naranja `#ff7a1a`:** la flecha de rotulador (`C.arrow`), el círculo (`C.ring`), la flecha gorda
  (`C.flechaGorda`). Dos marcas naranjas por plano como mucho. Los recorridos, a rayas blancas o de tinta (`C.dashed`).
- **La trama de puntos** (`C.trama`, `C.liso(color, true)`): en fondos lisos y en la cara de sombra grande, al 10 a
  25 %. Encima de todo, el papel (lo pone `index.html`): no se quita.

### Trazo y materiales

Contorno de tinta en todo, de 6,5 unidades a zoom 1 (lo lleva `C.OW`; las piezas lo usan solas). Esquinas redondeadas
(`stroke-linejoin: round`). Las cosas son formas sencillas: rectángulos redondeados, bloques con cara de arriba y de
lado, óvalos. Nada de texturas finas ni de realismo: la madera es un color con dos rayas, el cristal un celeste con una
franja blanca.

### Letra

Nunito Black (`motor/fonts/`, OFL). Dentro del dibujo solo: una cifra grande (`C.cifra`, 150 px o más), una
onomatopeya (`C.onomatopeya`), un bocadillo de una a tres palabras, una etiqueta corta (`ANTES`/`DESPUÉS`) o un signo
`!`/`?`. Lo que dice la voz lo pone el subtítulo: nunca un rótulo que lo repita. Las cifras con formato de España
(`1.250`, `3,5`; `C.formato`).

### Personas

Caricaturas, nunca retratos: cabeza grande, cuerpo de palitos con contorno, caras de tres o cuatro rasgos.
- `C.gente(semilla, cambios)` da una persona con piel, pelo y ropa armonizados; cambia lo que importe
  (`{ shirt: C.COL.rojo, hair: 'ponytail' }`). Cada personaje de un vídeo, con la misma semilla en todos sus planos.
- **Las caras exageran:** `eyes` (`open`, `wide`, `angry`, `closed`, `squint`) y `mouth` (`smile`, `grin`, `o`,
  `shout`, `flat`, `grit`, `frown`). El que se sorprende, `wide` + `o` + `C.sorpresa`; el que se agobia, `squint` +
  `grit` + `C.gotas`; el que celebra, `closed` + `shout`.
- **Las poses se escriben vistas de frente**: «I» es su izquierda, que sale a la derecha de la pantalla. Ángulos
  positivos abren su brazo izquierdo; negativos el derecho. Un brazo levantado (más de 100°) va delante de la cabeza.
  De espaldas, `facing: 'back'`. Pasar de una a otra: `C.mixPose(a, b, k)`.
- **De cerca:** `C.primerPlano(sp, pose, x, y, escala)` pone la cabeza en (x, y) del mundo. El radio de la cabeza en
  pantalla es unos **50 × escala × zoom** de la cámara (sin el pelo). Medido en los clips de prueba: con escala × zoom
  de 2,5 sale el cuerpo entero con una cabeza de unos 250 px (no es un primer plano); para que la cara llene media
  pantalla hace falta **escala × zoom de 3,8 a 4,5**, con la cabeza entre y 800 y 1050 de pantalla (el cuerpo sigue
  hacia abajo y lo corta el borde: está bien). El pelo sobresale: el centro de la cabeza, a **70 × escala × zoom** o
  más de cada borde (con escala 4,4 y zoom 1, x entre 310 y 770 como mucho; mejor 380 a 700). Una reacción de cerca
  vale más que un plano general; también vale una viñeta (`C.panel`) con la cara dentro de otro plano.
- **Un detalle de alguien que ya hemos visto** (el dedo que pulsa, la mano que coge): `C.brazo(x0, y0, x, y, r, {
  manga: sp.shirt, piel: sp.skin })`, con el hombro fuera de cuadro por el lado donde estaba la persona. Nunca una mano
  suelta flotando ni una manga de otro color.
- **En el suelo** (montar algo, arreglar, coger del suelo): `P.kneel` (de rodillas) y `P.squat` (en cuclillas). Para
  que se lea el trabajo, el antebrazo se mueve con el tiempo y la herramienta (`C.herramienta`) **toca** la pieza.
- **Delante de un mueble alto** (una encimera, un mostrador): la persona va detrás; se dibuja la pared y los azulejos
  (`C.azulejos`), luego la persona y luego la encimera con `zocalo: false`. Con los pies unos 90 por debajo del
  tablero a escala 1,5 se le ve de la cintura arriba.
- Las manos de una persona quedan en `out.hands` y su cabeza en `out.head` (último parámetro de `person`): ahí se pone
  lo que sostiene o se le pegan las rayitas de sorpresa.

### Objetos

Que se reconozcan a la primera, grandes, y con las tres capas del look (forma con contorno, cara de sombra, brillo).
Cuando el objeto es lo que cuenta la frase, se dibuja más grande que a escala (un móvil de 400 de alto en la mano de
alguien a escala 1,3 está bien) y se le pone el círculo. Sin marcas ni logotipos: un móvil es un rectángulo oscuro con
pantalla.

### Fondos

`C.interior` (pared con trama fina, rodapié, suelo de tablas), `C.exterior` (`'ciudad'` o `'campo'`), `C.liso(color,
true)` para enseñar una cosa sola, `C.congelado` para el instante, `C.pagina` + `C.panel` para viñetas. Lo de detrás,
más apagado que lo de delante: los edificios del fondo son azul grisáceo sin detalle. Para hacer de cualquier plano un sitio: `encimera` (cocina,
mostrador), `balda` + `atrezo` (cosas de fondo apagadas hacia el color de la pared), `azulejos`, `ventana`, `cuadro`,
`mesa`. El `liso` solo, para un golpe corto.

### Cámara

- **Cerca:** zoom 1,3 a 2,6. Un plano entero visto de lejos se queda pequeño y la mitad de abajo es suelo vacío.
- **Siempre se mueve algo:** la cámara se acerca despacio (`C.viaje`, un 10 a 15 % de zoom por plano), los rayos
  giran, alguien anda, una cifra cuenta. Nada quieto más de 1,2 s, salvo el respiro del final.
- **Llega quieta antes del corte** (`C.viaje` frena al 85 % del plano): 0,15 a 0,3 s sin movimiento antes de cortar.
- **El golpe:** `C.cam(x, y, z, r, [cuánto, lt])` sacude la cámara (un choque, un portazo); un giro `r` de 2 a 4°
  en el congelado.
- **Encuadre:** lo importante entre y 290 y 1300 de pantalla; los pies de la gente, por encima de 1300. Si una persona
  está con los pies en y 1430 del mundo, la cámara a zoom 1,5 va centrada en y 1215 o más abajo.

### Transiciones

Corte seco en la palabra (0,22 s antes: `v.corte`). `'barrido'` para la repetición o para saltar de sitio,
`'destello'` para entrar en el congelado o en un golpe. Las viñetas (`C.panel` con `k` de 0 a 1) entran de golpe una
detrás de otra en la misma página.

## 4. Las piezas

| Para | Piezas |
|---|---|
| La base (`tinta.js`) | `COL` (la paleta), `caja` (rectángulo con sombra y brillo), `bloque` (con cara de arriba y de lado), `ovalo`, `brillo`, `shadow`, `trama`, `pon` (mover, girar, escalar), `el`, `g`, `path`, `poly`, `circ`, `rng`, `shade`, `lerp`, `clamp`, `ease` |
| La cámara (`camara.js`) | `cam`, `lerpCam`, `viaje`, `frame`, `view` (lo que ve otra cámara en una caja), `panel` (una viñeta), `pagina` |
| La gente (`figuras.js`) | `gente`, `person`, `primerPlano`, `pose.stand/walk/run/point/think/hold/shrug/seated/sit/jump/armsUp/protest/facepalm/reach/kneel/squat`, `mixPose`, `mano`, `brazo` (brazo con manga y mano, desde fuera de cuadro), `fist`, `glove` |
| El instante (`efectos.js`) | `congelado`, `burst`, `speedLines`, `star` (el choque), `glow`, `flash`, `estela`, `polvo`, `sorpresa`, `gotas`, `vibra`, `rays`, `flashes`, `replay` (la repetición de la tele) |
| Lo que señala (`marcas.js`) | `arrow`, `ring`, `dashed`, `flechaGorda`, `pasos` (un proceso numerado que se enciende), `tick`, `cruz`, `subraya` |
| Las letras (`texto.js`) | `cifra`, `contar`, `formato`, `bigText`, `onomatopeya`, `bocadillo` (`habla`, `piensa`, `grito`), `etiqueta`, `signo` |
| Dónde (`fondos.js`) | `interior`, `exterior` (`ciudad`, `campo`), `liso`, `suelo`, `sky`, `clouds`, `sun`, `ventana`, `cuadro`, `room` |
| Cosas (`objetos.js`) | `mesa`, `silla`, `paquete`, `movil`, `portatil`, `monitor`, `tv`, `moneda`, `billete`, `taza`, `bombilla`, `puerta`, `reloj`, `planta`, `arbol`, `casa` |
| Cristal y líquido (`objetos.js`) | `recipiente` (vaso, tarro, bote o jarra con su líquido, lo que hay dentro, burbujas y tapa), `nivelDe`, `ola`, `burbujas`, `salpica`, `formaRecipiente` |
| Dinero apilado (`objetos.js`) | `monedaTumbada`, `pila` (una pila que crece; la de arriba cae con `cae`) |
| Teclas y herramientas (`objetos.js`) | `tecla` (con su hundido; `"intro"` dibuja la flecha), `teclado`, `herramienta` (`destornillador`, `martillo`, `llave`) |
| El sitio (`objetos.js`) | `encimera`, `azulejos`, `balda`, `atrezo` (cosas de fondo apagadas con semilla; `tipos` elige cuáles) |
| Utilidades (`tinta.js`) | `mezcla(a, b, k)` (un color que cambia con el tiempo), `recorte(x, y, w, h, svg, r)` (lo que se desplaza no se sale), `raya(d, color, o)` (un trazo sin contorno de tinta) |
| Pantallas (`interfaz.js`) | `terminal` (ventana oscura con renglones que se escriben y suben, recortados), `app` (ya recorta su contenido), `lineas`, `boton`, `barra`, `aviso`, `cursor`, `icono` (campana, sobre, corazon, euro, usuario, candado, carrito, estrella, rayo, ajustes, nube, casa), `grafica` |

Lo que sale en una pantalla (`movil`, `portatil`, `monitor`, `tv`) se pasa como `(w, h) => svg`, dibujado con (0, 0)
arriba a la izquierda de la pantalla: `C.movil(800, 900, 400, (w, h) => C.aviso(20, 60, w - 40, 'campana', k))`.

**Escribir en una pantalla** sin romper la regla de no parpadear: lo que se mueve es el renglón que crece, con el
cursor (un bloque claro) **pegado a su final** y quieto respecto a él (`C.terminal(..., { escribe: { fila, k } })`). Lo
que corre (un programa trabajando) son renglones que suben con `sube`, recortados a la ventana. Nunca letras de verdad.

Casi todo lo que aparece acepta `k` de 0 a 1 (se dibuja, crece o entra con un bote): ponlo con
`C.ease.out((lt - empieza) / dura)` para que caiga en su palabra.

## 5. Cómo se dibuja algo nuevo

El kit no tiene una nevera, una bici, un cohete ni un perro. Se hacen así, en el `shots.js` del vídeo:

1. **Míralo como un niño lo dibujaría:** dos a cinco formas grandes (una nevera: un bloque alto y dos puertas; una
   bici: dos círculos, un triángulo y un manillar; un perro: un óvalo de cuerpo, una cabeza redonda, cuatro patas y
   una oreja). Sin detalles pequeños: a 1080 × 1920 en un móvil, lo de menos de 20 px no se ve.
2. **Dibújalo alrededor de (0, 0)** con las formas base, que ya llevan la tinta, la sombra y el brillo:
   `C.bloque` para lo que tiene volumen de caja (nevera, horno, armario, edificio), `C.caja` para lo plano y
   redondeado (pantalla, tarjeta, puerta de coche), `C.ovalo` para lo redondo (fruta, rueda, cabeza de un animal),
   `C.circ`/`C.path`/`C.poly` con su color para lo demás (todos llevan contorno de tinta). Para un trazo SIN contorno
   (una raya blanca de brillo, una ola, el vapor, una veta) usa `C.raya(d, color, { w })`: `C.path` siempre pone tinta.
   Lo que se mueve dentro de algo (agua, renglones, monedas en un tarro) va recortado (`C.recorte` o el `dentro` de
   `C.recipiente`).
3. **Colores de la paleta** (`C.COL`): uno principal vivo, otro de apoyo y tinta. Sombra con `C.shade(color, -0.2)`.
4. **Un detalle que lo identifica, grande:** el tirador de la nevera, los radios de la bici, la cola del perro. Es lo
   que hace que se reconozca, como el bigote del ejemplo.
5. **Ponlo en su sitio** con `C.pon(svg, x, y, escala, giro)` y su sombra plana debajo (`C.shadow`). Que ocupe media
   pantalla si es de lo que habla la frase.
6. **Muévelo con tiempo:** llega con un bote (`C.ease.out`), vibra (`C.vibra(lt)`), deja una estela (`C.estela`) o
   polvo al frenar (`C.polvo`). Una persona que lo usa, con la pose y la cara que toca.
7. **Míralo grande** (`node motor/ver.mjs <proyecto> <segundo>`): ¿se reconoce en un segundo? ¿tiene contorno,
   sombra y brillo como lo demás? Si no, más grande y menos piezas.

```js
// una nevera, con lo de arriba: bloque, dos puertas con tirador, brillo
const nevera = (k) => C.pon(C.bloque(-150, -520, 300, 520, 110, '#e8eef2')
  + C.caja(-136, -506, 272, 170, '#f6f9fb', { brillo: false }) + C.caja(-136, -324, 272, 310, '#f6f9fb', { brillo: false })
  + C.caja(96, -470, 18, 90, C.COL.gris) + C.caja(96, -300, 18, 130, C.COL.gris), 720, 1420, 1);
```

Para un sitio nuevo (una oficina, un hospital, una playa) se parte de `interior` o `exterior` y se le ponen dos o tres
cosas grandes que lo dicen (en la playa: `suelo(y, '#e9d39a')`, el mar como una franja azul con su raya blanca, una
sombrilla hecha con `path`). Para un proceso nuevo: `pasos` con tantos círculos como pasos, y en cada paso una cosa del
kit o una dibujada así. Para comparar dos cosas: dos `panel` (antes y después) o `tick` y `cruz`.

## 6. Los subtítulos

Los del look (`estilos/comic/subtitulos.mjs`): grandes, en Nunito Black blanca con contorno de tinta grueso y sombra,
abajo (centro en y 1405, de 1320 a 1480). Entran de golpe con un pequeño rebote cuando suena su primera palabra, nunca
antes. Bloques de hasta 19 letras o 4 palabras; una palabra corta al final pasa al siguiente. La palabra clave de cada
frase (`clave` en `guion.json`) va en amarillo `#ffd24a`. No llevan franja: el contorno basta. No se tocan: si tapan
algo, se mueve lo de debajo.

## 7. Lo que no puede faltar

- **Cada plano es un sitio, no un icono:** una superficie (suelo, mesa, encimera, balda), una pared o un fondo con dos
  o tres cosas que dicen dónde estamos (`atrezo`, `balda`, `ventana`, `cuadro`, `encimera`) y la sombra de lo que está
  apoyado. El tercio de arriba (y 290 a 640) y el de abajo (hasta 1300) tienen algo: una ventana, una balda, el
  tablero, el mantel. `C.liso` + un objeto solo en el centro, solo para un golpe de menos de un segundo.
- **Un sitio por tema, y que se vea que es el mismo** de un plano a otro (la misma mesa, la misma taza, la misma
  persona). Dos vídeos no comparten decorado: la cocina de uno no es el salón de otro con otro rótulo.
- **El congelado es un recurso, no una obligación.** Sobre rayos (`C.congelado`) cuando lo que se cuenta es un
  instante (algo que pasa de golpe); en el resto, el gancho puede ser una cosa que cae, algo que se escribe, una cara
  de cerca. Si sale, una vez por vídeo, corto (0,6 a 1,5 s) y en lo que importa; también vale el estallido solo detrás
  de la cosa (`C.burst` en un círculo), sin cambiar de sitio. Con lo que importa a un lado y quien lo hace al otro.
- **Lo que enseña la imagen es verdad.** Si la frase simplifica («pesa menos»), la imagen enseña la versión correcta
  (la balanza con el mismo tamaño de agua y de hielo). Lo que flota asoma por encima del agua; lo que se pulsa se
  hunde bajo el dedo; la herramienta toca la pieza.
- **Las cifras van con lo que se dice:** el contador llega a cada número cuando suena (300 en «trescientos», 360 en
  «sesenta»), no a un ritmo propio.
- **Un remate al final:** algo que acaba (una tapa que se cierra, un visto bueno, un ¡CLIC!), no tres fotogramas iguales.
- **Una cara que reacciona, de cerca** (`C.primerPlano`), al menos una vez por vídeo.
- **La flecha o el círculo naranja en la palabra clave,** dibujándose a la vez que sale el subtítulo amarillo.
- **Contorno, sombra plana y brillo** en todo lo que se dibuje; nada sin tinta.
- **Algo que se mueve en cada plano** y que acaba antes del corte.
- **Lo importante entre y 290 y 1300** de pantalla: de 1320 a 1480 va el subtítulo.
- **A 120 px de los bordes** lo que cuenta (una cosa, un corazón, una flecha, un círculo), y nada que importe en la
  columna x > 950 por debajo de y 1050. Un círculo o una flecha se miden con su radio o su punta, no con su centro.
- **Ningún texto del dibujo por encima de y 290** (lo mira `revisar.mjs`): una cifra de 170 a 200 px necesita su centro
  por debajo de y 450 de pantalla para que su borde no pase de 270; un «?» o un «!» de 150, su centro por debajo de
  380. Cuenta con la cámara: una cosa en y 470 del mundo con zoom 1,3 sale bastante más arriba.
- **El final, con un respiro:** el último segundo, una imagen quieta que se acerca despacio.

## 8. Lo que ya ha fallado

- **Un objeto que no se reconoce** (pruebas de noviembre): una estantería de un marco y cuatro listones parecía una
  escalera o una puerta; con el fondo oscuro y con trama, un armario. Un mueble se reconoce por lo que tiene dentro o
  alrededor: laterales, fondo CLARO, baldas a la misma distancia con su sombra debajo, la caja de cartón y los
  tornillos al lado.
- **La cosa suelta en el centro sobre trama**, con vacío arriba y abajo: el revisor no lo aprueba aunque esté bien
  dibujado. Ver «cada plano es un sitio».
- **El mismo fondo de rayos en dos vídeos** con un personaje delante: parecen el mismo decorado.
- **La mano suelta con una manga cortada en el borde** y una tecla que nadie pulsa: `C.brazo` desde el lado de la
  persona, y el dedo hunde la tecla en su palabra con un ¡CLIC!.
- **El hielo a media altura** dentro del agua: no se ve que flota. Que asome por encima de la superficie.
- **Un punto blanco dentro de un bloque** (una burbuja en el hielo) lo convierte en una puerta con su pomo: vetas o
  aros, nunca un punto.
- **La persona tapada por los azulejos** de una encimera: `encimera` pinta la pared entera; si alguien va detrás,
  `C.azulejos` antes y la encimera con `zocalo: false` después.
- **Plantas en un congelador**: `atrezo` elige al azar; en un sitio raro, `tipos: [1, 4]` (botes y cajas).
- **`C.dashed` vertical u horizontal no se veía** (la máscara medía 0): ya está arreglado en el kit; si haces una
  máscara propia, `maskUnits="userSpaceOnUse"` y una caja holgada.
- **Un primer plano a escala 2,5** que sacaba el cuerpo entero: ver «De cerca» (escala × zoom de 3,8 a 4,5).
- **Lo grande tapando a quien lo hace** en el congelado (el balón del ejemplo acababa encima del que tiraba): que la
  cosa acabe a un lado y algo más pequeña.
- **El brazo derecho cruzado por delante de la cara:** llevaba ángulos positivos. El brazo derecho, con negativos.
- **Alguien que se sale de la pantalla al saltar o tirarse:** el salto (`lift`) y el desplazamiento, más pequeños, y
  la cámara centrada donde acaba.
- **Medio cuadro de suelo vacío y los pies debajo del subtítulo** (la primera plantilla): más zoom y la cámara más
  abajo (los pies por encima de y 1300 de pantalla).
- **Un rasgo que no se ve:** un bigote de 0,04 de la cabeza lo tapaba la boca abierta. Lo que identifica a alguien,
  grande y encima de todo lo demás de la cara.
- **Un puntito naranja en el primer fotograma:** una flecha con `k = 0` pintaba su remate redondo. Ya no lo hace; si
  haces una marca propia, que con `k <= 0` devuelva `""`.
- **Saltos en un zoom lento:** el zoom redondeado a 0,01 saltaba 5 px. Va con 5 decimales; en otra transformación de
  cámara, igual.
- **Cortes con cosas moviéndose** (`revisar.mjs` avisa): la cámara llega antes y lo que cae se para.
- **El móvil tapando la cara** (prueba con `pose.hold`): las manos de `hold` quedan a la altura del pecho y un móvil
  de 260 centrado ahí sube hasta los ojos. Lo que sostiene alguien, por debajo de la barbilla o a un lado
  (`out.hands`), y para ver su pantalla, un plano aparte del móvil grande.
- **Pelo largo oscuro con piel oscura** se lee como una barba de lejos: en una cara importante, otro color de pelo o
  `hair: 'ponytail'`.

## 9. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo y la palabra que suena.
  `ver.mjs <proyecto> 2.4` uno solo, grande. `ver.mjs <proyecto> corte 1` alrededor de un cambio de plano.
- `node motor/revisar.mjs <proyecto>`: los planos, los cortes con cosas en movimiento y las hojas de frases y cortes.
- Mira siempre la cara del protagonista grande: en una hoja pequeña no se ve si sale lo que lo identifica.
- `node estilos/comic/muestras.mjs` rehace `muestras.jpg`; `--solo <nombre> --salida <carpeta>` hace una pieza en
  grande. Las muestras están en `estilos/comic/muestras/piezas.js`: una pieza nueva del kit, una muestra nueva.

## Cuando el motor no tiene lo que necesitas

Dibújalo en el `shots.js` del vídeo con las formas base, como dice el punto 5 (el ejemplo hizo así la red vista desde
dentro y el balón que viene a la cámara). Si son muchas piezas de un mismo tema, en un archivo aparte de
`video/escena/src/` cargado después del kit, como `ejemplo/deportes/deportes.js` (las porterías, el campo, las canchas,
la grada). Si sirve para cualquier tema, llévalo al kit (`estilos/comic/motor/src/`, al archivo de su tipo de
ingrediente y al `Object.assign` del final), añade su muestra a `muestras/piezas.js` y apúntalo en la tabla de arriba.
Un archivo del kit nunca se llama como un tema.

## Página continua

Monta el papel con pagina y encuadra cada acción con panel. El propio panel recorta el dibujo.
Coloca bocadillo en coordenadas del personaje y apunta la cola a donde.head.
Para el pase de una pelota entre tres viñetas usa C.cruce([[0,205,900],[1,520,760],[2,842,910]], t, 88).
Dibuja el objeto en la posición devuelta sobre los marcos para conservar la lectura entre viñetas.
