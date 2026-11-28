# Jugada

```
┌──────────────────────┐
│ ////  rayos  \\\\    │  el instante clave congelado sobre un fondo de rayos amarillos
│    ( ⚽ )◯           │  el balón, el círculo naranja en la palabra clave
│   o/  ╲              │  personajes de contorno grueso, caras exageradas, colores lisos
│  /▌  - - - ➜         │  trayectorias a rayas y flechas naranjas que se dibujan
│  ¿Por qué...?        │  subtítulo blanco con contorno, la palabra clave en amarillo
└──────────────────────┘
```

Un momento deportivo real y famoso contado como una historia, en dibujos 2D: contorno grueso, colores planos, caras
exageradas. El instante clave se congela sobre un fondo de rayos, se repite como en la tele (rebobina y va a cámara
lenta, con la trayectoria y la flecha), y alrededor van la grada, la celebración y la cara del que se lo come. Todo se
dibuja con código en SVG, en un Chrome sin ventana, a 1080 × 1920.

Mira primero:
- `estilos/jugada/muestras.jpg`: lo que el motor ya dibuja, pieza a pieza, con el nombre de cada función.
- `estilos/jugada/ejemplo/penalti-panenka/`: un vídeo entero de 14 s (el hook de un vídeo más largo) con sus pasos:
  idea con fuentes, guion, plan, planos, sonido y notas. Sus planos (`video/escena/src/shots.js`) son el mejor punto
  de partida: el congelado desde dentro de la red, la repetición que rebobina, la celebración con confeti y el portero
  en el suelo.
- Los tres planos de partida de `estilos/jugada/motor/src/shots.js` (9 s, sin voz): el remate congelado, la jugada
  desde arriba con fichas y la celebración con la grada.

## Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio de este estilo es que los planos
son los `SHOTS` de una copia del motor SVG.

- `node motor/nuevo.mjs "<la idea>" --estilo jugada` crea el proyecto con `video/escena/` (`index.html`, `fonts/`
  y `src/`, copiados de `estilos/jugada/motor/`) y `video/aperturas/`. Lo que cambies en `video/escena/src/` es solo de
  ese vídeo; si es un arreglo del motor que sirve para todos, cámbialo también en `estilos/jugada/motor/src/`.
- No hace falta instalar nada más: es SVG en el Chrome de Playwright que ya usa la carpeta. La letra (Nunito) va en
  `motor/fonts/`, con su licencia OFL.
- Los subtítulos los pone la carpeta con los del estilo (`estilos/jugada/subtitulos.mjs`, ver abajo). Los planos no
  dibujan texto.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Renderiza con `--hilos 2` si otras sesiones
  trabajan a la vez (y `PAGINAS=1` para las hojas). El ejemplo tarda unos 2 minutos.

## El guion

Como dice `guia/guion.md`, con dos cosas propias:

- **Los hechos, con su fuente en `idea.md`:** la fecha, el partido, el resultado, quién tiró y cómo. Lo que las
  fuentes no dicen igual (en el ejemplo, si un penalti fue al larguero o por encima) no se cuenta. El nombre del
  deportista y del partido van en la voz; en la imagen, nunca.
- **Lo dicho, como suena:** las cifras en letra en `dicho` («de mil novecientos setenta y seis»). Y si el guion dijera
  IA, en `dicho` va «ía» (si no, la voz deletrea «i a»).

## El contrato de `src/shots.js`

```js
import { v } from '/escena/voz.js';
const C = window.Cartoon, P = C.pose;           // las piezas (motor/src/cartoon.js)
export const DURATION = v.duracion;             // el final del último plano: la duración de la voz

// las palabras que mueven algo: sonidos.js usa las mismas
export const T = { panenka: v.t('panenka'), porque: v.t('porque'), y: v.frase(3).inicio };

function red(lt, T_, t) {                       // lt: el segundo dentro del plano; t: el del vídeo
  const c = C.cam(540, 990, 1.2);               // la cámara: mira a (x, y) del mundo con zoom z y giro r
  return C.frame(c, () => [C.sky(900), C.pitch(900), C.ball(600, 760, 100, 300 * t)],   // el mundo, con su cámara
    () => [C.replay(1, t)]);                    // lo pegado a la pantalla (opcional)
}

export const SHOTS = [
  { nombre: 'red', start: 0, end: T.porque, dibuja: red, tr: 'barrido' },
  { nombre: 'repeticion', start: T.porque, end: v.corte('antonin'), dibuja: repeticion },   // un corte seco: 0,22 s antes
  // ...el último acaba en DURATION (o más tarde)
];
```

- **Cada fotograma sale solo del tiempo:** `dibuja` devuelve el SVG de ese instante; nada se guarda de un fotograma al
  siguiente (el render reparte los fotogramas entre hilos).
- **El mundo dentro de `() => [...]`:** `frame` dibuja el mundo con el contorno de su cámara (más fino cuanto más
  zoom, para que se vea siempre igual de grueso en pantalla). Si lo pasas ya hecho, sale con el grosor de otra cámara.
- **Cómo se pasa de un plano al siguiente** (`tr` del plano que acaba): `'corte'` (por defecto), `'barrido'` (un
  desenfoque horizontal de 0,24 s, el de las repeticiones de la tele), `'destello'` (un fogonazo blanco al entrar) o
  `'sigue'` (sin nada: el siguiente empieza exactamente donde acaba este, con la misma cámara).
- **Los segundos, de la voz:** `v.t('palabra')` (sin tildes ni signos; `v.t('1976')` para una cifra dicha en letra),
  `v.frase(n).inicio`, `v.fin`, `v.duracion`. Si se rehace la voz, los planos la siguen solos.
- **Un plano sin hacer** se ve como una tarjeta gris con su nombre (`C.missing`).
- **Los nombres** de los planos (`01-red`, `02-repeticion`...) salen de `nombre`.

## Las aperturas (la segunda idea de hook)

`video/aperturas/01-algo.js` cambia el plano 01. Se prueba con `ver.mjs ... --apertura 01-algo` y
`render.mjs ... --borrador --apertura 01-algo`.

```js
import { T, CONGELA, PANENKA } from '../escena/src/shots.js';
const C = window.Cartoon;

export default (SHOTS) => { SHOTS[0].dibuja = red; SHOTS[0].tr = 'barrido'; };

function red(lt, T_, t) {
  // lo de shots.js, DENTRO de las funciones (ver abajo)
}
```

- La carpeta añade el import de la apertura al final de `shots.js`, así que **los dos módulos se importan entre sí**:
  lo que importes de `shots.js` no existe aún fuera de las funciones. Una constante arriba del archivo que lo use da
  `ReferenceError` y la página no carga.
- Exporta de `shots.js` lo que la apertura necesite (el reparto, `T`, los segundos del congelado).
- Si el plano 02 entra con `'sigue'`, la apertura tiene que acabar exactamente igual que el 01 normal. Con `'barrido'`
  o `'corte'` no hace falta: por eso el ejemplo pasa a la repetición con un barrido.
- Cuando el creador elige un hook, el elegido se queda en `shots.js` y la apertura se borra.

## El lenguaje visual

### Paleta y luz

- **Colores planos, sin degradados** (salvo el cielo y la viñeta del borde, que pone `frame`). Contorno de tinta
  `#221c18` (`C.INK`) en todo.
- **Las equipaciones, por colores:** las del partido de verdad, sacadas de una fuente (`idea.md`), lisas. Sin escudo,
  sin rayas de marca, sin publicidad en la valla. Si el color de alguien no está comprobado, un gris oscuro neutro.
- **El congelado:** fondo amarillo `#ffcf3a` con rayos `#ffd84f`/`#ffb12a` (`C.burst`), líneas de velocidad claras y un
  brillo detrás de lo que importa.
- **Lo que señala, en naranja `#ff7a1a`:** el círculo (`C.ring`) en la palabra clave y las flechas (`C.arrow`). Las
  trayectorias, a rayas blancas (`C.dashed`).
- **La repetición:** `C.replay(k, t)` encima (líneas de la tele, una franja de luz que baja, un tinte azulado).
- Encima de todo, el papel (`#paper`, una textura que pone `index.html`): no lo quites.

### Los personajes

Caricaturas, nunca retratos: cabeza grande, cuerpo de palitos con contorno, caras de tres o cuatro rasgos. Al real se
le reconoce por lo que cuenta la voz y por lo que se ve de lejos (en el ejemplo, la melena y el bigote de Panenka y la
camiseta roja), no por su cara. Ni dorsal (salvo que la voz lo cuente con fuente) ni escudo.

- **Las caras exageran lo que pasa:** `eyes` (`open`, `wide`, `angry`, `closed`, `squint`) y `mouth` (`smile`,
  `grin`, `o`, `shout`, `flat`, `grit`, `frown`). El que se lo come, `wide` y `o`; el que celebra, `closed` y
  `shout`.
- **Las poses se escriben vistas de frente** (`P.stand`, `run`, `jump`, `keeperReach`, `protest`, `armsUp`, `sit`, y
  `C.mixPose(a, b, k)` para pasar de una a otra). «I» es su izquierda, que sale a la derecha de la pantalla: ángulos
  positivos abren su brazo izquierdo, negativos el derecho. Un brazo derecho con ángulo positivo se cruza por delante
  de la cara. De espaldas, `facing: 'back'`.
- **Un brazo levantado (más de 100°) se dibuja delante de la cabeza.**

### Los objetos

Que se reconozcan a la primera: el balón con sus pentágonos (`C.ball`; también `'basketball'` y `'tennis'`), la
portería con postes, larguero y red (`C.goal`), la bota con tacos, cordones y contrafuerte (`C.boot`). Sin marcas.
Cuando la cámara está lejos y el objeto es lo que cuenta la frase, se dibuja algo más grande que a escala (en el
ejemplo, el balón del remate a 1,8) y se le pone el círculo naranja.

### Las cámaras

- **Siempre se mueve algo:** la cámara se acerca despacio en un congelado, los rayos giran, la grada se mueve
  (`bob`). Nada quieto más de un segundo, salvo el respiro del final.
- **Cerca:** los personajes grandes en pantalla (zoom 1,2 a 2,5). Una escena entera vista de lejos se queda pequeña y
  la mitad de abajo es césped vacío.
- **Antes de un corte, quieto un momento** (0,15 a 0,3 s): que la acción acabe. En una celebración con confeti, el
  ejemplo frena el tiempo hasta pararlo (la foto) 0,25 s antes del corte.

## Las piezas

Todas en `motor/src/cartoon.js` (`const C = window.Cartoon`), con un comentario de qué es cada una. La hoja
`muestras.jpg` las enseña.

| Para | Piezas |
|---|---|
| La cámara y el fotograma | `cam(x, y, z, r, shake)`, `lerpCam(a, b, k)`, `frame(cam, mundo, encima, fondo)`, `view(cam, mundo, w, h)` (lo que ve otra cámara, en una caja: la pantalla de una tele) |
| Las personas | `person(sp, pose, x, y, s, flip, rot, out)`, `pose.*`, `mixPose`, `shadow(x, y, w, lift)`, `glove`, `fist` |
| El fútbol | `ball`, `goal`, `boot`, `pitch(y)`, `stadium(y, {colors, bob, arms, noSky})`, `line`, `topPitch` y `token` (la pizarra desde arriba) |
| Otros deportes | `arena`, `court` y `hoop` (baloncesto); `tennisCourt` y `tennisNet`; `boxingRing` y `boxingRingFront`; `track` y `finishLine`; desde arriba `topCourt`, `topTennis`, `topTrack` |
| El cielo | `sky(y)`, `clouds(dx)`, `cloud`, `sun`, `rays` |
| El congelado y los golpes | `burst` (los rayos), `speedLines`, `star` (el choque), `glow`, `flash` (fogonazo de pantalla), `flashes` (los de la grada) |
| Lo que señala | `ring(x, y, r, k)` (se dibuja con k de 0 a 1), `arrow(puntos, k)`, `dashed(puntos, k)` |
| La tele | `replay(k, t)` (la repetición), `tv`, `room`, `pressTable` |
| Utilidades | `rng(semilla)`, `lerp`, `clamp`, `sm`, `ease.in/out/inout`, `shade(color, k)`, `el`, `g`, `path`, `poly`, `circ` |

`bigText` y `board` dibujan letras: no se usan para títulos ni rótulos encima del dibujo (lo dice la voz y lo pone el
subtítulo). Solo si el texto es parte de la escena (un marcador de verdad) y no tapa el subtítulo.

## Los subtítulos

Los del estilo (`estilos/jugada/subtitulos.mjs`): grandes, en Nunito Black blanca con contorno de tinta grueso y
sombra, abajo (centro en y 1405, de 1320 a 1480). Entran de golpe con un pequeño rebote cuando suena su primera
palabra, nunca antes, y se quedan hasta el siguiente. Bloques de hasta 19 letras o 4 palabras, cortados en la
puntuación o en el cambio de frase; una palabra corta al final («a», «de», «ya», «este»...) pasa al siguiente. La
palabra clave de cada frase (`clave` en `guion.json`) va en amarillo `#ffd24a`.

No llevan franja: el contorno basta sobre el césped, la grada o los rayos. No se tocan: si tapan algo, se mueve lo de
debajo.

## Lo que no puede faltar

- **El instante clave congelado**, con su fondo de rayos, en el hook.
- **La repetición** con la trayectoria que se dibuja y la flecha o el círculo en la palabra que lo cuenta.
- **Que se vea quién lo hace:** en el congelado, el protagonista a un lado y el balón al otro, sin taparse.
- **Una cara que reacciona:** el que celebra o el que se lo come, de cerca.
- **Los hechos con fuente** en `idea.md`; lo que no la tiene, fuera.
- **Lo importante entre y 200 y 1300:** de 1320 a 1480 va el subtítulo (nada importante debajo).
- **El final, con un respiro:** el último segundo, una cara o una imagen quieta que se acerca despacio.

## Lo que ya ha fallado

- **El balón grande tapando al que tira** en el congelado: el balón acababa justo encima de él. Que acabe a un lado y
  algo más pequeño (en el ejemplo, radio 100 a la derecha y Panenka a la izquierda).
- **El brazo derecho del portero cruzado por delante de la cara:** tenía ángulos positivos. Su brazo derecho, con
  ángulos negativos (`[[150, 168], [-140, -160]]`).
- **El portero que se va de la pantalla al tirarse:** el salto (`lift`) y el desplazamiento, más pequeños, y la cámara
  del congelado centrada donde acaba.
- **Una escena pequeña con medio cuadro de césped vacío:** más zoom y la cámara más abajo.
- **Un rasgo que no se ve:** el bigote medía 0,04 de la cabeza y lo tapaba la boca abierta. Los rasgos que identifican
  a alguien, grandes y encima de todo lo demás de la cara.
- **Saltos en un zoom lento:** el zoom se redondeaba a 0,01 y la imagen saltaba unos 5 px cada pocos fotogramas
  (`render.mjs` avisaba de 27 saltos). Ya va con 5 decimales; si haces otra transformación de cámara, igual.
- **Cortes con cosas moviéndose:** la cámara de la repetición y el confeti seguían al cortar (`revisar.mjs` avisa). Que
  la cámara llegue antes y que lo que cae se pare.
- **Un sonido en el corte:** el aire del plano nuevo, 0,2 s después.
- **Una apertura que lee constantes de `shots.js` arriba del archivo:** `ReferenceError` (importación circular).

## Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo y la palabra que suena.
  `ver.mjs <proyecto> 6.6` uno solo, grande. `ver.mjs <proyecto> corte 1` los fotogramas alrededor de un cambio de
  plano. `--apertura 01-algo` con la otra apertura.
- `node motor/revisar.mjs <proyecto>`: los planos, los cortes con cosas en movimiento, los huecos de sonido y las hojas
  `frases.jpg` y `cortes.jpg`.
- Mira siempre la cara del protagonista grande (`ver.mjs <proyecto> <t>`): en una hoja pequeña no se ve si sale el
  rasgo que lo identifica.
- `node estilos/jugada/muestras.mjs` vuelve a hacer `muestras.jpg`; `--solo <nombre>` hace una pieza (en
  `--salida <carpeta>`). Las piezas están en `estilos/jugada/muestras/piezas.js`: una pieza nueva del motor, una
  pieza nueva en la hoja.

## Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con SVG sencillo (`C.el`, `C.path`, `C.poly`, `C.circ`), con contorno de tinta y
colores planos. El ejemplo hace así la red vista desde dentro (`malla()`), el balón que viene a la cámara y las rayitas
de sorpresa (`sorpresa()`). Si sirve para otros vídeos, llévalo a `estilos/jugada/motor/src/cartoon.js` (con un
comentario de qué es y su uso, y en el `window.Cartoon` del final), añádelo a la hoja de piezas y apúntalo aquí.
