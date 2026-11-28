# Cuaderno

```
┌──────────────────────────┐
│ ) ) ) ) ) ) ) ) ) ) ) )  │  la espiral: es una página de cuaderno, crema, con su rejilla de puntos
│ [título a mano]          │  rotulador sobre cinta de pintor, subrayado en rojo
│  ☆        ✈ - - -        │  vida del margen en grafito (estrellas, el avión de papel)
│   ~~maraña~~  ──►  (•‿•) │  el lío en grafito, lo decidido en tinta; LO PROTAGONISTA en terracota
│        ✎ (el lápiz que   │  todo se dibuja delante: lápiz, luego tinta, luego color de garabato
│           está dibujando)│
│   Tu paquete sale del    │  subtítulos escritos a mano, palabra a palabra,
│   ▓almacén▓              │  la palabra clave con resaltador amarillo
└──────────────────────────┘
```

Una página de cuaderno de bocetos en la que todo se dibuja delante del que mira: primero una línea de lápiz que
tiembla, luego la tinta por encima, luego un garabato rápido de color que se sale un poco de la línea. Grafito y tinta
hacen casi todo; un solo acento terracota marca lo protagonista del plano, y el amarillo del resaltador, la palabra
que hay que leer. Letra escrita a mano trazo a trazo, flechas, notas y subrayados. Vale para cualquier tema: un
paquete, una cuenta, una app, una persona; todo cabe en un cuaderno.

Sale del estilo «sketchbook» de cth9191/animate (MIT): paleta, trazo con hervor, página y protagonista se han
adaptado de su kit (aviso en `LICENCIA-animate.txt`). La letra y todo lo demás son propios.

Mira primero `estilos/cuaderno/muestras.jpg`: todo lo que el kit dibuja, con su nombre.

## 1. Cómo encaja en la carpeta

Es un estilo de **escena** en canvas 2D (Chrome sin ventana), con el contrato de `src/shots.js`.

- `node motor/nuevo.mjs "<la idea>" --estilo cuaderno` copia `estilos/cuaderno/motor/` a `video/escena/`
  (`index.html`, `escena.json`, `src/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- La plantilla trae **un solo plano neutro** (`src/shots.js`): un título, una maraña, la bola protagonista que se
  dibuja, una flecha y una etiqueta. Se reescribe entero para cada vídeo.
- Los subtítulos los pone la carpeta con `estilos/cuaderno/subtitulos.mjs` (abajo). La escena no dibuja ninguno.
- `ver.mjs`, `revisar.mjs`, `render.mjs --borrador` funcionan igual. No hace falta ninguna letra ni librería: la letra
  son trazos (`src/letra.js`). Cada fotograma tarda unos 60 a 150 ms.

### El contrato de `src/shots.js`

```js
import { v } from "/escena/voz.js";                       // la voz (la sirve la carpeta; también sin voz)
import { dibuja } from "./base.js";
import { C, flecha } from "./trazo.js";
import { titulo, rotulo, cifra } from "./texto.js";
import { caja } from "./objetos.js";
import { acerca, paneo } from "./camara.js";

const f1 = v.frase(1), f2 = v.frase(2);
export const DURATION = v.duracion;
export const SHOTS = [
  { nombre: "sale", start: 0, end: f2.corte, tr: "pasa",          // tr: cómo se sale ('corte', 'sigue', 'pasa', 'desliza')
    pagina: { rejilla: "puntos", espiral: "arriba" },              // la página de este plano
    camara: acerca([540, 820], 1.0, 1.12),                         // (u, lt) -> { x, y, z, r }
    dibujo(lt, t) {                                                // en coordenadas de la página (1080 × 1920)
      caja(540, 820, 420, { dib: dibuja(t, f1.t("paquete") - 0.2, 1.0), protagonista: true });
    } },
  // ...
];
```

- **Dos `caja` distintas**: `caja` de `objetos.js` es una caja de cartón (un paquete); `caja` de `base.js` es un
  rectángulo de puntos para hacer formas. Si usas las dos, importa la de base con otro nombre:
  `import { caja as rect } from "./base.js"`.
- `start` y `end` en segundos del vídeo. Con voz: `v.t("palabra")`, `v.frase(n).t("palabra")`, `v.corte("palabra")`
  (0,22 s antes de la palabra: el corte que llega a tiempo). El último plano acaba en `DURATION + 1`.
- `dibujo(lt, t, u)`: `lt` es el segundo dentro del plano, `t` el del vídeo, `u` de 0 a 1. **Todo sale del tiempo**:
  nada se guarda de un fotograma al siguiente. El azar, siempre con `RNG(clave)` o con las `key` de las piezas.
- `encima(lt, t, u)` (opcional): lo que va pegado a la pantalla y no se mueve con la cámara (casi nunca hace falta).
- `dibuja(t, t0, d)` da el 0..1 de «se está dibujando» que piden todas las piezas en `dib` o `p`.
- `escribe(t, t0, "texto")` da el 0..1 de un rótulo que se escribe a su ritmo (unas 0,03 s por unidad de tinta).

## 2. El lenguaje visual

### Paleta y luz (`C` en `trazo.js`)

| Papel | Valor | Para qué, y cuánto |
|---|---|---|
| página | `#f2ead8` | el fondo de siempre; las hojas pegadas, `#fffdf6` |
| tinta | `#2a2420` | contornos decididos, letra, ojos. Nunca negro puro |
| grafito | `#6f6a63` (claro `#9a948b`) | lápiz de construcción, el lío, la trama, la vida del margen, flechas de fondo |
| **terracota** | `#d97757` (sombra `#b85c3f`) | **solo lo protagonista del plano**: una cosa, como mucho dos del mismo tipo |
| amarillo resaltador | `#f7d64a` | la palabra que hay que leer, o la única cosa que brilla (bombilla, sol) |
| rojo rotulador | `#e0483a` | un subrayado de título, un sello, un círculo, una tachadura: una vez por plano |
| verde | `#4f9d5d` | el check (hecho, bien) |
| colores de objeto | azul `#7d9cc7`, salvia `#9cbf8f`, rosa `#ef9aa6`, lila `#b6a3cf`, gris `#b9b3a8`, madera `#ecc995`, cartón `#dcc08f`, cristal `#9cc6d8` | cosas y ropa, siempre en garabato y a medio tono |
| agua | `C.agua` `#8fbfe0`, su línea `C.azulTinta` `#3d6f9e`, hielo `C.hielo` `#d6ecf5` | líquidos, mar, hielo: el agua se reconoce por su azul |
| rojo suave | `C.rojoSuave` `#e98b7c` | la banda de un calendario, cosas rojas que no son el rotulador |

- No hay luz de escena: la «luz» es la del papel (viñeta cálida hacia los bordes) y la trama, que deja un círculo de
  luz arriba a la izquierda en lo redondo (`tramaLuz`, `luz: true` en una capa).
- **Si lo principal tiene un color propio que se reconoce** (agua, hielo, una moneda de euro, una hoja verde, el fuego),
  se queda con su color: un cubito o una moneda en terracota parecen otra cosa. El terracota pasa entonces **a la acción
  o a un detalle**: la flecha que dice qué pasa, la tecla que se pulsa, la última moneda, la banda del calendario, el
  mango de la herramienta. Las piezas del kit ya lo hacen así con `protagonista: true` (el vaso no se vuelve
  terracota; el calendario pone su banda; la tecla, su cara).
- Cuenta los colores de un fotograma: tinta y grafito hacen el 80 % del dibujo. Si dos cosas distintas van en
  terracota, el color ya no dice «esto es lo importante».

### Trazo y textura

- **Dos plumas.** `tinta()`: 5 px de ancho por defecto (de 3 a 7), una pasada firme y otra al 42 % de ancho y 55 % de
  opacidad que no coincide. `grafito()`: 2,4 px, dos pasadas claras (85 % y 50 %), la segunda más suelta.
- **El hervor.** El temblor (amplitud 1,7 px en tinta, 2,4 en grafito) se vuelve a sortear 12 veces por segundo; la
  forma no se mueve. Es lo que hace que el dibujo esté vivo aunque esté quieto. La cámara sí se mueve suave.
- **El color se sale de la línea**: `colorea()` lo desplaza 4 y 3 px; `garabato()` colorea con un vaivén de 3,4 px
  cada 11 px sobre un velo del 30 %. **La sombra es trama**, rayas a -0,85 rad cada 7 a 9 px; nunca un degradado.
- **La única sombra que se pone debajo de algo es una mancha de grafito** (`mancha()`), nunca una sombra plana.
- La pluma no cambia con la escala: `pinta` mantiene el grosor en el mundo aunque el objeto sea grande o pequeño.
- El papel: dientes, fibras, viñeta, manchas de la mano, fantasmas de líneas borradas, cerco de café, hojas de debajo
  y espiral (arriba o a la izquierda). Encima de todo, un grano fino que hierve.

### Letra

- **La letra es propia y está hecha de trazos** (`src/letra.js`): minúsculas, mayúsculas, cifras, tildes, ñ, ü y los
  signos del castellano. No se usa ninguna fuente. Cada letra baila un poco distinta y tiembla con el hervor.
- Dos pesos: a mano `0,085` del tamaño (rótulos, etiquetas, subtítulos) y rotulador `0,12 a 0,13` (títulos, cifras,
  sellos). Tamaños: rótulos de 52 a 72 px, título de 70 a 100, cifra de 180 a 320, nunca menos de 44.
- **Se escribe, no aparece**: `revela` 0..1 la escribe trazo a trazo. Un rótulo de cinco palabras tarda 0,6 a 1 s.
- Una palabra por plano con resaltador (`resalta: "palabra"`), y sale cuando la línea ya está escrita.

### Personas

- `persona()`: cabeza grande y redonda de papel (sin color de piel: vale para cualquiera), cara de tinta con seis
  ánimos, pelo (corto, largo, moño, rizos, calvo, gorra), tronco de ropa en garabato de un color de objeto, brazos y
  piernas de una línea. Poses en `POSES` (quieto, saluda, señala, arriba, piensa, encoge, jarras, anda); se puede
  sentar (`sentado: true`) y girar (`gira: -1`).
- La persona protagonista lleva la ropa terracota (`protagonista: true`); las demás, colores de objeto distintos.
- `protagonista()`: la bola terracota con su asterisco, para un vídeo que necesita un «yo» abstracto (una idea, un
  dato, el espectador). Estira y aplasta (`sx`, `sy`), bota, mira lo que pasa.

### Objetos

- Línea de tinta, relleno de color de objeto en garabato y trama en la cara en sombra. Pocos detalles: tres o cuatro
  líneas que dicen qué es (la cinta de una caja, el botón de un móvil, la ventana de una casa).
- Cualquier objeto puede ser lo protagonista (`protagonista: true`) o tener cara (`cara()` encima).

### Fondos

- El fondo **es la página**, siempre. Varía la rejilla según el tema: puntos (lo general), rayas (lo escrito, listas,
  colegio), cuadros (números, planos, cuentas), lisa (un dibujo grande). No hay paisajes de fondo: si hace falta un
  sitio, se dibuja con tres cosas en grafito (una línea de suelo, una casa, un árbol) y se deja papel.

### Cámara

- La cámara está **sobre la misma página**: se acerca a lo que se dibuja (zoom 1,0 a 1,3), se desliza de una cosa a
  otra (`paneo`, `recorre`) y se aleja para enseñar el conjunto. Siempre con un vaivén de mano de 3 px.
- Con zoom por debajo de 1 se ve la mesa de madera alrededor: úsalo para el final («la página entera, como un
  póster»).

### Transiciones

- Dentro de una idea, **no se corta**: se sigue dibujando en la misma página y la cámara va a lo nuevo.
- Para cambiar de idea, **se pasa la página** (`tr: "pasa"`, 0,55 s: la hoja se levanta por la esquina, se ve su
  revés con el dibujo traslucido y su sombra) o se **arranca la hoja** (`tr: "desliza"`, 0,45 s: la hoja vieja sube y
  sale por arriba, y la nueva está debajo, quieta; entre las dos solo hay el borde y una sombra corta, nunca un hueco
  oscuro). La página nueva empieza a dibujarse en el segundo en que empieza su plano: lo que asome durante el paso
  está a medio dibujar a propósito. Si no quieres que se vea nada, deja que lo primero del plano nuevo empiece
  0,3 s después de su `start`.
- `corte` seco solo para un golpe (una cifra, un sello). `sigue`: el mismo sitio partido en dos planos.

### Movimiento

- **Las cosas se dibujan, no aparecen**: lápiz (0 a 0,4 de `dib`), tinta (0,3 a 0,75), color (0,7 a 1), con el lápiz
  amarillo siguiendo la línea. Un objeto tarda de 0,8 a 1,4 s en dibujarse.
- **El gancho del primer segundo** (METODO pide algo grande pasando ya) no choca con lo anterior si se hace así: lo
  grande del primer plano se dibuja **deprisa, en 0,5 a 0,6 s**, empezando en el segundo 0, y **la acción empieza en el
  segundo 1** (se llena, se mueve, se tacha). O bien la cámara arranca **muy cerca** (zoom 1,6 a 1,8) de algo que ya se
  está dibujando y se aleja. Nunca un plano que empieza con el papel vacío y un lápiz que tarda 1,4 s.
- **La segunda mitad de un clip no puede quedarse quieta**: cuando ya está todo dibujado, algo cambia (se inclina,
  cae, se llena, la cara cambia de ánimo, se tacha, un tornillo rueda). Más de 1,5 s solo con hervor es un defecto.
- **Solo una reacción salta**: un ¡!, un sello, el bote de la protagonista (`salta()` en `base.js`).
- **Una cosa a la vez**: en cada momento hay un solo lápiz dibujando. Lo demás espera, quieto y hirviendo.
- El lío es grafito (`maraña`), lo que se resuelve es tinta, y el resultado lleva color.

## 3. Las piezas (por tipo de ingrediente)

- **Base** (`base.js`): `S` (lienzo, segundo, hervor), `RNG`, `hash`, `tramo`, `EZ`, `dibuja`, `salta`, `aDos`;
  formas `elipse`, `arco`, `lazo` (círculo a mano que se pasa), `caja` (rectángulo de un trazo), `mueve`, `cierra`.
- **Trazo** (`trazo.js`): `C`, `tinta`, `grafito`, `colorea`, `garabato`, `trama`, `tramaLuz`, `recorta`, `maraña`,
  `mancha`, `resalta`, `subraya`, `rodea`, `tacha`, `flecha` (curva, tinta o grafito), `curva`, `lapiz`, `goma`,
  `punta`, y **`pinta(capas, o)`**, que dibuja cualquier cosa hecha de capas en el orden del look.
- **Papel** (`pagina.js`): `pagina({ rejilla, espiral, tinte, cafe, semilla })`, `mesa()`, `grano()`.
- **Letra y rótulos** (`letra.js`, `texto.js`): `rotulo` (devuelve `[x0, x1]` y `.fin`, la x donde va la pluma: ahí
  se pone el cursor de un texto que se está escribiendo), `escribe`, `titulo` (cinta y subrayado rojo), `cifra`
  (rotulador, resaltada, `rodea`, `unidad`), `miles` (1.234.567), `etiqueta` (con flecha a un punto), `bocadillo`,
  `nota` (tarjeta con cinta).
- **Figuras** (`figuras.js`): `cara`, `persona`, `POSES`, `protagonista`, `suaviza` (redondea esquinas). `persona()`
  devuelve `{ cabeza, r, mano, manos }` (cada mano con `x`, `y` y `ang`, en el mundo) y acepta
  `lleva(x, y, ang, mano)`: ahí se dibuja lo que tiene en la mano (un destornillador, una taza, un móvil).
- **Objetos** (`objetos.js`): `caja`, `bolsa`, `movil`, `portatil`, `ventana` (app, web o terminal), `cursor`,
  `moneda`, `bombilla`, `casa`, `arbol`, `reloj`, `taza`, `silla`, `mesa`, `hoja`, `nube`, `sol`, y además:
  - `vaso(x, y, s, { nivel, liquido, ola })`: un recipiente con líquido; devuelve la superficie `{ y, x0, x1 }`. Para
    que algo flote, llámalo dos veces: `{ solo: "atras" }`, lo que flota, `{ solo: "delante" }` (el agua de delante vela
    la parte sumergida). `agua(x0, y, x1, y1, { ola, p })`: un mar, un estanque, una piscina.
  - `calendario(x, y, s, { mes, dia, cruz })`: el tiempo, un plazo, «al día», «en un año».
  - `engranaje(x, y, s, { dientes, vel, fase })`: «el programa trabaja», «proceso automático». Gira a dos.
  - `tecla(x, y, s, { texto, pulsa })` y `teclado(x, y, s, { destaca, pulsa })`: «pulsas intro», escribir.
  - `destornillador`, `martillo`, `llave` (Allen), `tornillo`: montar, arreglar, herramientas.
  - `estanteria(x, y, s, { baldas, inclina, suelta, libros })`: un mueble reconocible que se puede torcer.
- **Datos y procesos** (`datos.js`): `barras`, `tarta`, `curva`, `pasos`, `lista`, `antesDespues`, y para **cientos de
  cosas pequeñas iguales** (monedas de un año, una multitud, puntos de un porcentaje) `muchos(rejilla(x, y, cols, n,
  paso), "moneda" | "punto" | "persona" | "casilla" | "cruz", { k, r, destaca, apaga })`: barato, tiembla con el
  hervor y `k` (con decimales) dice cuántas hay puestas.
- **Signos** (`signos.js`): `pregunta`, `exclama`, `sudor`, `destello`, `corazon`, `sello`, `check`, `cruz`,
  `movimiento`, `estrella`, `pajaro`, `avion`, `vuelo`, `hormiga`, `margen` (la vida del margen de serie).
- **Cámara** (`camara.js`): `quieta`, `acerca`, `aleja`, `paneo`, `recorre`, `empujon`.
- **Montaje** (`main.js`): planos, transiciones (`pasa`, `desliza`), grano. No se toca.

## 4. Cómo se dibuja algo nuevo

El kit no tiene una nevera, una bicicleta, una furgoneta, un servidor ni una planta. Se dibujan así:

1. **Piensa la cosa en tres a seis formas simples** dentro de una caja de 1 × 1 centrada en (0, 0): rectángulos
   (`caja`), círculos a mano (`lazo`), arcos (`arco`), polígonos de puntos y curvas (`curva`). Una nevera: un
   rectángulo alto, una raya que separa el congelador, dos tiradores. Una bicicleta: dos `lazo` para las ruedas, un
   triángulo de puntos para el cuadro, el manillar y el sillín con dos líneas. Una planta: una maceta trapecio y tres
   hojas con `arco`.
   Un polígono de pocas esquinas (un trapecio, un triángulo, una tarjeta) vale tal cual: `pinta` lo vuelve a muestrear
   a la escala a la que se dibuja, así que el color y el papel llenan la forma con sus esquinas. Si llamas tú a
   `colorea`, `garabato` o `recorta` con puntos de una caja de 1 × 1 (sin `pinta`), pásales `paso` escalado
   (`paso: 14 / s`) o muestrea antes con `resample(P, true, 12 / s)`.
2. **Haz una capa por forma**, de atrás hacia delante: `{ P, c: true, color, relleno, papel, trama, luz, w }`.
   - `papel: true` en lo que tapa algo (así no se ve la rejilla ni lo de detrás).
   - `color`: un color de objeto (`C.azul`, `C.salvia`...), o nada si es solo línea. `relleno: "garabato"` (lo
     normal), `"plano"` (superficies lisas, pantallas, papel) o `"los dos"` (cartón, madera, ropa).
   - `trama: true` en la cara que queda en sombra (el lado derecho o la de abajo), `luz: true` si es redondo.
   - `grafito: true` en lo que se queda en lápiz (una raya de reflejo, un detalle de fondo).
   - `w`: 5 a 6 px para el contorno de fuera, 3 a 4 para los detalles de dentro (`doble: false` en los finos).
3. **Llama a `pinta(capas, { dib, key, x, y, s })`** con `s` en píxeles (lo que mide). Ya sale con el look: lápiz,
   tinta, color, trama, el lápiz que dibuja y el hervor.
4. **Si es lo protagonista**, su color principal es `C.terracota`, y nada más del plano lo es.
5. **Detalles que dicen qué es**, después de la tinta (`if (dib > 0.8)`): un rótulo (`rotulo`), unas rayas de grafito,
   una cara (`cara`), humo (`grafito` en curva), ruedas que giran.
6. **Si lo dibujas a mano** (con `S.g`, sin `pinta` ni `tinta`, porque son cientos de cosas o una forma especial),
   **imita el hervor**: el temblor sale de `S.B`, que cambia 12 veces por segundo. Por ejemplo, desplaza cada cosa
   `Math.sin(fase + S.B * 1.7) * 0.9` px, con una `fase` fija por cosa (de `hash`). Y lo que se mueve, que vaya a dos:
   `aDos(S.t)`. Sin esto, lo hecho a mano se ve muerto al lado de lo demás. Mira `muchos()` en `datos.js`.
7. **Pruébalo pequeño y grande** con `ver.mjs` y mira que se lea a 300 px de alto. Si no se entiende qué es, añade
   una etiqueta con flecha, no más detalle.

Ejemplo, una nevera (no está en el kit):

```js
import { pinta, C } from "./trazo.js";
import { caja as rect } from "./base.js";
export function nevera(x, y, s, o = {}) {
  pinta([
    { P: rect(-0.3, -0.5, 0.6, 1, 0.06, 0), c: true, color: o.protagonista ? C.terracota : C.cristal, relleno: "los dos", papel: true, trama: { gap: 9, a: 0.3 } },
    { P: [[-0.3, -0.18], [0.3, -0.18]], w: 4, doble: false },
    { P: [[0.2, -0.38], [0.2, -0.26]], w: 6, doble: false }, { P: [[0.2, -0.08], [0.2, 0.12]], w: 6, doble: false },
  ], { dib: o.dib ?? 1, key: o.key ?? "nevera", x, y, s });
}
```

Para un **sitio** (una tienda, una oficina, una calle), no dibujes el sitio entero: una línea de suelo en grafito, dos
o tres objetos que lo dicen (un mostrador, una estantería de rayas, una puerta) y mucho papel. Para **una pantalla**,
`ventana()` o `movil({ pantalla })` con rótulos dentro. Para **una cifra**, `cifra()` grande y una comparación al
lado. Para **un proceso**, `pasos()` o flechas de tinta entre objetos. Para **algo que no se ve** (una idea, un
riesgo, el tiempo), la bola protagonista actuándolo, o un objeto con cara.

## 5. Los subtítulos

`estilos/cuaderno/subtitulos.mjs`: escritos a mano con la misma letra, en tinta, 76 px, centrados en x 520, base de
la primera línea en y 1300 (segunda en 1392), bloques de una o dos líneas de unas 22 letras sin pasar de frase. Cada
palabra se escribe trazo a trazo al oírse (0,32 s como mucho). La palabra clave de la frase (`clave` en `guion.json`)
lleva el resaltador amarillo cuando ya está escrita. Detrás llevan un velo de papel difuminado, así que se leen aunque
pasen sobre un dibujo; aun así, **deja libre la franja de y 1220 a 1440** en todos los planos.

**Ojo: esas cifras son de pantalla, no de la página.** La cámara mueve el mundo: con la cámara centrada en y 800 y zoom
1, algo dibujado en la página en y 1100 cae en la pantalla en y 1260, encima de los subtítulos. Dos formas de no
equivocarse: con zoom 1, centra la cámara en y 960 (así página y pantalla coinciden), o calcula dónde cae: pantalla =
960 + (y_página - y_cámara) × zoom. Lo mismo arriba: un título en y 330 con zoom 1,1 y la cámara en 900 cae en y 273,
donde lo tapa Instagram. Pon los títulos en y 380 o más si la cámara se acerca, y mira la hoja de `ver.mjs`.

## 6. La composición

- Lo importante, entre y 300 y 1200 (de pantalla), y entre x 80 y 940. La cosa principal mide **del 55 al 70 % del
  ancho**: el cuaderno se ve vacío y de plantilla con dibujos pequeños.
- **Uno o dos detalles de cuaderno por plano**, además de lo principal: una nota a mano con flecha, un tachón, una
  cifra apuntada al margen, un garabato de grafito, una estrella. Es lo que hace que parezca un cuaderno usado.
- Título arriba a la izquierda (y 300 a 360). Vida del margen en los bordes, pequeña. **Deja papel**: nunca de borde
  a borde.
- Lo que tapa Instagram (por encima de y 270, por debajo de 1440 y x > 950 desde y 1050): ahí solo la espiral, el
  margen y la página.

## 7. Lo que no puede faltar y lo que ya ha fallado

**Lo que no puede faltar**

- La página se ve en todos los fotogramas (rejilla, espiral, una mancha, un borde).
- Las cosas se dibujan delante (lápiz, tinta, color) y el lápiz sigue la línea.
- Un solo terracota, un solo resaltador y un solo rojo por plano.
- Todo hierve; nada se desliza suave salvo la cámara.
- Una página nueva (`pasa` o `desliza`) cuando cambia la idea; dentro de la idea, la cámara se mueve por la misma.
- Datos de verdad: lo que pone una cifra o una barra sale del guion.

**Lo que ya ha fallado**

- Dos cosas dibujándose a la vez: salen dos lápices. Escalona los `dib` (que acabe una antes de que empiece otra).
- Un rótulo o una etiqueta dentro de la franja de los subtítulos (y 1220 a 1440): se pisan. Súbelos.
- Una etiqueta con la flecha hacia la izquierda desde un texto pegado al borde: el texto se sale. Pon el texto del
  lado contrario a lo que señala.
- Un objeto con color «plano» oscuro (el móvil) tapa lo de dentro hasta que la pantalla se colorea: dibuja la
  pantalla con `dib` completo antes de escribir dentro. (La `ventana` de terminal ya dibuja primero el contorno y luego
  pasa el oscuro de arriba abajo: no escribas dentro antes de su `p` 0,5.)
- Un polígono de pocas esquinas coloreado a mano (sin `pinta`) salía como una mancha redonda que no llenaba la forma.
  Con `pinta` ya no pasa; a mano, pasa `paso` (punto 4).
- Cosas dibujadas en la página entre y 1100 y 1200 con la cámara centrada más arriba de 960: caen encima de los
  subtítulos. Piensa en coordenadas de pantalla (sección 5).
- Un título arriba con un empujón o un zoom por encima de 1: sube y lo tapa Instagram.
- Un cambio de idea con hueco oscuro entre las páginas: parecía un fallo de render. `desliza` ya no lo tiene.
- Un objeto que no se reconoce sin el subtítulo (un mueble que parecía una escalera): dale las piezas que lo dicen
  (baldas, laterales llenos, libros, la caja de cartón y los tornillos al lado) y, si hace falta, una etiqueta.
- Perder lo que explica a mitad de clip (el vaso que se borra y el cubito que queda fuera del agua): lo que da sentido
  a la escena se queda hasta el final; lo que cambia, cambia dentro de ello.
- Una etiqueta tapada por una flecha o un garabato: la flecha sale del lado contrario al texto y acaba antes.
- La segunda mitad quieta (todo dibujado y nada cambia): ver «Movimiento».
- La plantilla copiada a un proyecto no se actualiza sola: si cambias el kit en `estilos/cuaderno/motor/`, vuelve a
  copiar `src/` o crea el proyecto otra vez.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2 --ancho 270`: la hoja de fotogramas (con `PAGINAS=1` si hay más
  sesiones). Mira que en cada fila haya un solo lápiz, que se lea todo a ese tamaño y que el terracota esté en una cosa.
- `node motor/ver.mjs <proyecto> corte 2`: el paso de página, a 30 fps.
- `node motor/revisar.mjs <proyecto>`: los textos del dibujo se apuntan a la carpeta (los rótulos avisan si caen donde
  tapa Instagram).
- `node estilos/cuaderno/muestras.mjs`: rehace `muestras.jpg` cuando añadas una pieza al kit.

## 9. Cuando el motor no tiene lo que necesitas

- **Si falta una pieza** (un objeto, un sitio, un gráfico): dibújala con `pinta` como en el punto 4, arriba de
  `shots.js` o en un `src/propio.js` del proyecto. Si sirve para cualquier tema, se propone para el kit.
- **Si son cientos de cosas iguales**: `muchos()` (no un `pinta` por cada una, que va muy lento).
- **Si falta una letra o un signo**, se ve un rayajo de su ancho: añádelo en `G` de `letra.js` con `L()` y `A()`
  (caja de 1 em, base en 0, x en -0,5, mayúsculas en -0,74).
- **Si hace falta una foto, un logo o una marca**: no se pega. Se dibuja una versión genérica a mano (sin marca) con
  una etiqueta que diga qué es.
- **Si hace falta 3D o luz de verdad**: este look no la tiene; la profundidad sale de la trama y del tamaño. Si el
  tema la pide de verdad, es de otro look.
- **Si un gráfico necesita muchos datos** (más de seis barras, una tabla): resume en lo que se dice en voz y escríbelo
  como lista o como dos cifras comparadas.
