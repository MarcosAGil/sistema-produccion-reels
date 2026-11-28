# Goma

## 1. Qué es

```
┌──────────────────────────┐  esquinas negras redondeadas (la ventanilla del proyector)
│  ╔══ CARTEL DE TÍTULO ══╗ │  y 318-482: los subtítulos son un intertítulo (placa negra, doble filete)
│                          │
│   ┌──────┐   O  O        │  pared en aguada gris con motivo (rombos, rayas, ladrillo)
│   │ cosa │  ( ^ )  \o/   │  la cosa principal con cara, guantes y piernas de manguera,
│   └─┬──┬─┘   /|\         │  respirando al compás; a su lado, una persona de goma
│    ▄█  █▄    ▄ ▄         │
│▓▒▓▒▓▒▓▒▓▒▓▒▓▒▓▒▓▒▓▒▓▒▓▒▓│  suelo de damero o tablas en perspectiva
└──────────────────────────┘  encima de todo: grano, polvo, rayas, parpadeo y viñeta
```

Un dibujo animado de los años treinta proyectado en una copia gastada: solo blanco, negro y grises cálidos de papel
(ni un solo color), tinta de 6 px que hierve 12 veces por segundo, personajes con brazos y piernas de manguera sin
codos, guantes blancos y ojos de tarta, y un mundo en el que TODO respira y rebota con el mismo compás (un tiempo cada
0,5 s). Cualquier objeto puede cobrar vida: la cosa entera es el cuerpo y la cara va encima.

Sale de la gramática del dibujo animado de goma («rubber hose») de principios del cine sonoro: extremidades de tubo,
guantes, ojos de tarta, fondos de acuarela gris, daño de película y personajes que bailan al jazz. Se midió leyendo una
ficha de estilo y mirando un fotograma de una fuente externa de licencia no clara: solo inspiración visual. Todo el
código y todos los dibujos son propios, y los personajes son genéricos (nada de orejas redondas, gatos negros ni
cabezas de taza con pajita).

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D.

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo goma` crea el proyecto con `video/escena/` (`index.html`, `escena.json`,
  `fonts/` y `src/`, copiados de `estilos/goma/motor/`) y `video/aperturas/`. Lo que cambies en `video/escena/src/` es
  solo de ese vídeo.
- La plantilla `src/shots.js` trae UN plano neutro y comentado (un escenario, una caja que cobra vida, un gesto en la
  palabra clave y un cartel). Se borra y se escriben los planos del vídeo.
- Los subtítulos los pone la carpeta con `estilos/goma/subtitulos.mjs` (`"subtitulos": "goma"`). La escena no dibuja
  ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `PAGINAS=1`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const f2 = v.frase(2);
export const T = { corte: f2.inicio - 0.22, clave: f2.t('palabra') };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {          // g: el contexto 2D; lt: el segundo en el plano; T0: lo que dura; t: el del vídeo
  const c = K.deriva(lt, T0, K.cam(540, 1000, 1), K.cam(540, 1030, 1.08));   // cámara de teatro: un empuje lento
  K.conCamara(g, c, (g) => {
    K.pared(g, -200, 1250, { motivo: 'rayas' }); K.suelo(g, 1250);
    K.cobra(g, 540, 1340, { ancho: 360, alto: 420, cuerpo: (g, x, y, w, h) => K.cilindro(g, x, y, w / 2, h) });
  });
  K.cartel(g, 'rótulo', 540, 620, K.salta(t, T.clave));   // encima, sin cámara
}

export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio, tr: 'iris', iris: [540, 1000] },
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta el plano en `g` (ya limpio, con el gris `g3`). El mundo va dentro de
  `K.conCamara(g, c, fn)`; los carteles y las cifras, fuera, en la pantalla. `K.aPantalla(c, x, y)` dice dónde cae un
  punto del mundo.
- **Lo que hace `main.js` solo, en cada fotograma:** pone el tiempo en doses (12 dibujos por segundo, `K.enDoses`) y lo
  deja en `K.reloj.t` (la línea hierve y las cosas respiran sin pasarles nada), dibuja el iris de los planos con
  `tr: 'iris'` y pone la película encima (`pelicula.js`). Un plano no pinta grano, viñeta ni polvo.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`.
- **Transiciones:** sin `tr`, corte seco (con el saltito del proyector). `tr: 'sigue'`, sin cambio. `tr: 'iris'`, el
  iris se cierra los últimos 0,4 s sobre `iris: [x, y]` y se abre en el siguiente. No hay fundidos.
- **Las aperturas** (`video/aperturas/01-algo.js`) cambian el plano 01:
  `import { ... } from '../escena/src/shots.js'; export default (SHOTS) => { SHOTS[0].dibuja = otra; };`.
- `src/main.js`, `src/kit.js`, `index.html` y los archivos del kit no se tocan en un vídeo: si falta algo, va en
  `shots.js` (apartado 9).
- Para ver la escena sin película: `index.html?t=2.4&limpio` en un navegador.

## 3. El lenguaje visual

### Paleta y luz

Escala de grises cálida, de papel. **Ningún color** en ningún sitio, tampoco en un rótulo ni en una pantalla.

| Nombre en `LOOK` | Color | Para |
|---|---|---|
| `blanco` | #f8f4ea | caras, guantes, ojos, lo que la voz marca. Más claro que cualquier fondo |
| `tinta` | #15130f | contornos, brazos, piernas, zapatos, pupilas, placas de cartel. Más oscura que cualquier fondo |
| `g1` | #d8d2c5 | cielo, paredes claras, objetos claros |
| `g2` | #bfb8aa | paredes (la de por defecto) |
| `g3` | #a49d8f | el fondo por defecto, pared media |
| `g4` | #878073 | suelo, muebles |
| `g5` | #68625a | ropa, muebles oscuros, cajas oscuras |
| `g6` | #48433d | telón, ropa oscura, lo más oscuro del decorado |
| `banda` | #d2cbbd | la banda de sombra sobre lo blanco |

- **Los personajes tienen los extremos.** Blanco y tinta solo en lo que actúa (personas, cosas con cara, carteles,
  cifras). Los fondos viven de `g1` a `g6`; si un decorado lleva blanco puro, deja de leerse quién es el protagonista.
- **Luz:** de arriba a la izquierda. Cada forma rellena lleva UNA banda de sombra dura abajo a la derecha (un paso más
  oscura, el 14 % de su tamaño), nunca un degradado. Lo liso (loza, cristal, metal, moneda, pantalla) lleva además una
  raya de brillo blanca arriba a la izquierda (`brillo: true`).
- **El foco:** `K.foco` pone un cono y un círculo de luz (blanco al 22 y 35 %) sobre lo que importa.
- **El acabado de película** (`pelicula.js`, siempre): contraste ×1,12, parpadeo ±4 % a 24 por segundo, vaivén del
  fotograma de ±1,2 px con un salto raro de 6 px, saltito de 8 px en cada corte, de 0 a 3 rayas verticales, de 3 a 8
  motas de polvo, un pelo de vez en cuando, grano 0,09, viñeta 0,62 y esquinas negras redondeadas (r 36 px).

### Trazo, materiales y textura

- **Línea:** `LOOK.linea` = 6 px de pantalla, igual con cualquier zoom (`tinta()` la divide por la escala). Extremos y
  uniones redondos. Las líneas interiores (costuras, pliegues, marcas de reloj) van de 0,45 a 0,9 veces la línea.
- **Hervor:** cada punto de una forma se mueve ±1,3 px (`LOOK.hervor`), con tres dibujos que se repiten a 12 por
  segundo. Por eso las formas son listas de puntos (`K.F.*`), no `Path2D`. Los fondos no hierven nunca.
- **Rellenos:** planos, de la rampa. Nada de degradados ni texturas en lo que actúa.
- **Decorados:** aguadas (`K.lavado`): un lavado plano con manchas de ±5 %, bordes un poco más oscuros y grano de
  papel, pintadas una vez y guardadas. Motivos de época: papel pintado de rombos o rayas, ladrillo, tablas, suelo de
  damero o tablas en perspectiva, telón.
- **Esquinas:** redondas en todo lo que se hace con `F.rect` (18 px por defecto; 6 en cajas, 14 en pantallas).

### Letra

- **Carteles, etiquetas y subtítulos:** Lora negrita en MAYÚSCULAS (con remate, de intertítulo de cine mudo). OFL, en
  `motor/fonts/`. La referencia usa una letra de remate de imprenta antigua; Lora es la más parecida de las que ya hay
  en la carpeta.
- **Cifras y títulos gordos:** Nunito 900 (redonda y gorda, como el rótulo retro de la referencia, que no está en la
  carpeta): cara blanca, contorno de tinta del 14 % de su alto y sombra de tinta abajo a la derecha. Las letras botan en
  ola con el compás. Mínimo 140 px una cifra; 44 px cualquier texto.

### Composición

- **Plano medio de teatro.** La cosa principal ocupa la mitad de la pantalla (de 400 a 900 px de alto) y está apoyada
  en el suelo, que cruza el encuadre a la altura de y 1240-1420. Un personaje que hace un gag nunca va pequeño.
- El cartel va arriba, entre y 560 y 720 (debajo de los subtítulos), o colgado como etiqueta junto a la cosa.
- Nada importante a la derecha de x 950 por debajo de y 1050, ni por debajo de y 1440.

### Cámara y montaje

- **Tiempo en doses:** 12 dibujos por segundo (`LOOK.dibujos`). Lo pone `main.js`; no se toca.
- **Compás:** 0,5 s (120 por minuto). Todo lo que está en escena respira con él (`K.respira`: se estira un 5,5 % en el
  tiempo y se aplasta a contratiempo, todo en fase) y los botes caen en él (`K.bote`). En un momento de alegría, la
  amplitud ×3 (`respira: 0.16`).
- **Cámara de teatro:** quieta, o un empuje lento del 6 al 12 % en todo el plano (`K.deriva`). Se mueve de verdad solo
  para seguir a alguien que corre (`K.deriva` lateral) o para rematar un gag con un golpe a la cara (`K.golpeCamara`,
  0,18 s). Un golpe (`K.golpe`) puede sacudirla (`K.sacude`).
- **Actuar:** antes de cada movimiento grande, se agacha (aplaste a 0,8), aguanta y dispara (`K.anticipa`). Al caer,
  aplaste con muelle (`K.aplasta`). Andar: un paso por tiempo. Correr: piernas en molinillo, inclinado, rayas de
  velocidad.
- **Planos:** de 1,2 a 3 s. Una frase de la voz, un plano o dos. Quietud máxima 1,5 s (y aun quieto, respira).
- **Transiciones:** corte seco en un tiempo de música, o iris (`tr: 'iris'`). Nunca fundidos.

### Personas y objetos

- **Persona** (`K.persona`): cara blanca ovalada con ojos de tarta, nariz de botón y boca de dibujo; cuerpo de alubia
  con chaqueta gris, cuello blanco en pico y pajarita; brazos y piernas de manguera; guantes blancos; zapatones. Varía
  con `cabeza` ('gorra', 'sombrero', 'mono', 'rizo', 'calva'), `ropa` (un gris), `animo`, `brazos` y `piernas`. Una
  persona con nombre de un vídeo se hace con estas opciones en su `shots.js`.
- **Cualquier objeto** se hace con volúmenes (`K.caja`, `K.cilindro`, `K.F.*`), un paso de gris, su banda y, si es
  liso, su brillo, visto un poco desde arriba. Para que actúe, `K.cobra`: la cosa entera es el cuerpo, la cara va
  encima y algo secundario lleva el ánimo (vapor, una llama, una tapa que se levanta, un muelle).
- **Nunca** personajes, nombres, siluetas ni diseños de un estudio, ni logos ni marcas.

### No igualado

- **Formato:** la referencia es apaisada con ventanilla 4:3 y bandas negras; aquí es vertical a sangre con solo las
  esquinas redondeadas de la ventanilla (unas bandas se comerían media pantalla del móvil).
- **Parpadeo:** se queda en ±4 % y sin saltos de luz fuertes (un parpadeo grande en un reel parece un fallo).
- **Letra:** Lora y Nunito en lugar de las letras de la referencia (no están en la carpeta).
- **Cámara en doses:** en la referencia la cámara va a 24 y los dibujos a 12; aquí todo va a 12 por sencillez del
  contrato. Por eso la cámara casi no se mueve: un barrido largo daría tirones.

## 4. Las piezas

Todas están en `muestras.jpg`, con su nombre. Los planos las usan como `K.nombre` (`import * as K from './kit.js'`).

| Ingrediente | Piezas | Archivo |
|---|---|---|
| Números del look | `LOOK` (rampa, línea, hervor, compás, película), `gris(n)` (0 blanco a 7 tinta), `bandaDe` | `base.js` |
| Tiempos y compás | `avance`, `salta`, `flota`, `pulso`, `escalon`, `curva.*` (con `muelle`), `respira`, `bote`, `anticipa`, `aplasta`, `conEscala`, `enDoses`, `reloj` | `base.js` |
| Azar y cámara | `azar`, `al`, `cam`, `deriva`, `entre`, `golpeCamara`, `sacude`, `conCamara`, `aPantalla` | `base.js` |
| Trazo | `F.circulo`, `F.elipse`, `F.rect`, `F.poligono`, `F.curva`, `F.capsula`, `F.estrella`, `mover`, `girar`, `trozo`; `tinta(g, forma, o)`, `raya`, `juntas`, `manguera` | `tinta.js` |
| Personas y cuerpos | `persona`, `cara` (`animos`), `ojo`, `boca`, `guante` (abierta, puño, señala, pulgar, sujeta), `zapato`, `brazo`, `pierna`, `pasos` (quieto, anda, corre, salta), `cobra` | `figuras.js` |
| Objetos base | `caja` (con `frente` y `abre`), `cilindro`, `pantalla` ('movil', 'tele', 'monitor', con `dentro`), `moneda`, `relojEsfera`, `bombilla` | `objetos.js` |
| Fondos | `fondo`, `lavado`, `pared` (rombos, rayas, ladrillo, tablas, liso), `suelo` (damero, tablas, liso), `sombraSuelo`, `exterior` (cielo, nubes, colinas, sol), `telon`, `foco` | `fondos.js` |
| Texto, cifras y signos | `cartel`, `cifra`, `contador`, `etiqueta`, `flecha`, `bocadillo` (habla o piensa), `barras`, `golpe`, `velocidad`, `humo`, `notas`, `destello`, `sudor` | `rotulos.js` |
| Película y transición | `pelicula` (la pone `main.js`), `iris` | `pelicula.js` |

- `tinta(g, forma, o)` es la pieza de la que sale todo: `o.relleno`, `o.banda` (true, un número o false), `o.brillo`,
  `o.grosor`, `o.u` (lo dibujado de un contorno abierto), `o.semilla`, `o.hervor`.
- `cobra(g, x, y, o)` le da vida a cualquier cosa: `cuerpo(g, x, base, w, h)`, `ancho`, `alto`, `cara: { x, y, h }`,
  `animo`, `brazos: [[dx, dy], [dx, dy]]` (o `null` para quitar uno), `manos`, `piernas` (o `false`, apoyada),
  `salto`, `inclina`, `delante`.
- `persona(g, x, y, alto, o)`: `brazos` acepta 'abajo', 'cadera', 'arriba', 'saluda', 'señala', 'ofrece', 'piensa',
  'abre' o `[dx, dy]` en fracciones del alto; `lleva(g, x, y)` dibuja algo en la mano derecha.

## 5. Cómo se dibuja algo nuevo

Ejemplos de cosas que el kit no tiene: una lavadora, un árbol, un tren, una hucha, una nube de datos, un candado, una
vaca, un cohete. Siempre los mismos pasos:

1. **La silueta con volúmenes.** Busca la forma más simple que se reconozca de frente o un poco desde arriba: una
   lavadora es una `caja` con un `F.circulo` en el frente; un árbol, un `F.rect` estrecho de tronco y una copa hecha con
   `juntas` de cuatro `F.circulo`; un tren, tres `caja` en fila con `F.circulo` de ruedas; un candado, un `F.rect` y una
   `manguera` gruesa de arco. Grande: de 400 a 900 px de alto.
2. **El gris.** Un paso de la rampa por pieza: lo principal en `g1` o `g2` si tiene que destacar, lo secundario en
   `g4`-`g5`, los huecos y las sombras de dentro en `g6` o `tinta`. Blanco solo si es lo que la voz marca. Ningún color.
3. **El material del look.** Cada pieza con `K.tinta(g, forma, { relleno })`: el contorno, el hervor y la banda ya
   vienen. Si es liso (cristal, metal, loza, plástico), `brillo: true`. Las líneas de dentro (puertas, costuras,
   rendijas) con `K.raya`, más finas.
4. **Dos o tres detalles de época**, no más: remaches, un tirador redondo, patas cortas y torneadas, una antena con
   bola, un muelle. Los aparatos modernos se dibujan como si fueran de los años treinta (un móvil es una losa negra con
   la pantalla abombada; un ordenador, una tele de mueble).
5. **Vida.** Si actúa, pásalo por `K.cobra` (la cosa es el cuerpo; la cara arriba y centrada). Si no, que respire:
   `K.conEscala(g, x, base, ...K.respira(t), fn)`. Lo de alrededor, en fase.
6. **Entrada.** Salta en su palabra (`K.salta`, con rebote) o entra andando; nunca aparece fundiéndose. Para lo que
   se dibuja delante (un camino, una flecha), `u` de 0 a 1.
7. **Míralo** con `ver.mjs` a tamaño grande: misma línea, sin color, la banda abajo a la derecha, más blanco y más
   negro que el fondo.

Si lo nuevo es un sitio (un banco, una cocina, una fábrica, un bosque): una `pared` con el motivo que le vaya (ladrillo
para la calle o la fábrica, rombos para una casa, tablas para un granero) o un `exterior`, el `suelo`, y dos o tres
muebles hechos con `caja` y `cilindro` en grises de fondo (`g4`-`g6`), sin cara, para que lo que actúa destaque.

## 6. Los subtítulos

Los dibuja `estilos/goma/subtitulos.mjs`: un cartel de intertítulo arriba (de y 318 a 482). Placa casi negra con
sombra, doble filete blanco y adornos de punto y aro en las esquinas; de 1 a 4 palabras en Lora negrita, mayúsculas,
blanco papel. La placa salta al aparecer y se va de golpe; cada palabra sale cuando se oye, en su sitio; la palabra clave
de la frase va invertida (recuadro blanco con letra de tinta). La placa tiembla 1 px con el proyector. Nada importante de
la escena en esa franja: el cartel de la escena va debajo, desde y 560.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- Solo grises. Blanco y tinta en lo que actúa; los fondos en los grises de en medio.
- Tinta de 6 px que hierve, con su banda de sombra dura abajo a la derecha.
- Brazos y piernas de manguera sin codos, guantes blancos, ojos de tarta.
- Todo respira con el compás de 0,5 s, en fase. Nada está quieto del todo.
- La cosa principal en plano medio, llenando media pantalla, viva desde el fotograma 0.
- En la palabra clave, un gesto (anticipa y salta, un golpe, un cartel que salta).
- La película encima (la pone `main.js`: no la quites con `?limpio` en un render).
- Lo importante dentro de la zona útil: entre y 510 y 1440, y nada a la derecha de x 950 por debajo de y 1050.

### Lo que ya ha fallado

- **Un pulgar arriba largo y estrecho se leía como otro dedo:** el pulgar es corto (0,62 de la palma) y gordo (0,5), y
  el puño lleva las tres marcas de los dedos. Arreglado en `guante`.
- **Brazos que salían del centro del cuerpo** y manos «abajo» que llegaban a los pies: los hombros van al borde de la
  alubia (0,14 del alto) y las posturas de `persona` están medidas para que la mano quede a la altura de la cadera.
- **Un saludo que se salía del encuadre** con la persona cerca del borde: los brazos de `persona` miden hasta un 48 %
  del alto; deja 250 px de aire a cada lado de una persona de 760 px.
- **Rayas de velocidad fuera de cuadro:** van DETRÁS de lo que corre; si corre hacia la izquierda, salen a la derecha.
  Comprueba que caben.
- De la referencia (para no repetirlo): planos generales lejanos que hacen el gag ilegible; cejas de pena que parecen de
  enfado (se definen por el extremo de dentro, `cara` ya lo hace); un brazo dibujado detrás del cuerpo que la silueta
  tapa (los brazos van por fuera); humo en fila que se lee como un pensamiento (`humo` lo dispersa).

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo. `ver.mjs <proyecto>
  2.4` uno solo, grande. Mira que el blanco y la tinta estén en lo que actúa y el gris en el fondo.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo, los cortes, las hojas de frases y cortes.
- `node estilos/goma/muestras.mjs` rehace `muestras.jpg` con todas las piezas; `--solo <pieza>` saca una en grande.
- En un navegador, `video/escena/index.html?t=2.4&limpio` enseña el plano sin la película (para ver la línea limpia).

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas a puntos (`K.F.*`) y `K.tinta`, `K.juntas`, `K.raya` y
`K.manguera`: así hereda la línea que hierve, la banda y la paleta. Si necesitas una postura que `persona` no tiene,
dibuja la persona por piezas (`K.brazo`, `K.pierna`, `K.cara`, `K.guante`) con los mismos grosores (brazo 0,032 del
alto, pierna 0,036, guante 0,068). Si una pieza sirve para otros vídeos, llévala al archivo del kit que le toque
(`figuras.js`, `objetos.js`, `fondos.js`, `rotulos.js`) con un comentario de qué es y sus opciones, añade su muestra a
`muestras/piezas.js`, rehaz `muestras.jpg` y apúntala en el apartado 4. Lo que el look no hace (color, 3D de verdad,
fotos, mapas con calles reales) no se fuerza: se elige otro look o se anota como hueco aquí.
