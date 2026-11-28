# Recortable

```
┌──────────────────────┐
│ ~~~ empapelado ~~~   │  una pared de un color con su estampado (rayas, lunares, vichy...)
│ ●●● pájaros   [ETIQ] │  detalles de vida al fondo; el texto siempre sobre un papel con cinta
│                      │
│      ✸ ◕‿◕ ✸         │  el protagonista con cara (persona, cosa o la chispa naranja), grande
│  ♣     ▓▓▓     ▯      │  cosas de 3 a 8 trozos de papel, con sombra suave entre capas
│▒▒▒▒ suelo rasgado ▒▒▒│  una tira de suelo (madera, césped, nieve, mantel)
│  [ tira subtítulo ]  │  subtítulos en una tira de papel crema pegada con cinta
└──────────────────────┘
```

Escenas de cuento hechas de **papel de colores rasgado y recortado**: cada forma tiene el borde irregular, una sombra
suave que la despega de la de debajo, grano de papel y trazos de cera, y muchas llevan un estampado recortado dentro.
Personajes con cara que reaccionan, un mundo de un solo color de pared por escena, tres detalles de vida que no
cuentan la historia, y todo animado «de dos en dos» (12 imágenes por segundo), como un stop motion de papel. Vale para
cualquier tema: cualquier cosa se puede recortar.

Sale del estilo 1 (cut-paper) de la lámina de `animate` (cth9191, MIT). Ojo: **no es `papel/`** (recortables de cartón
de pie sobre papel milimetrado en 3D): aquí no hay 3D ni milimetrado, son capas planas de papel de colores, como un
libro ilustrado con collage.

**Mira primero:** `estilos/recortable/muestras.jpg`, todas las piezas con su nombre (se rehace con
`node estilos/recortable/muestras.mjs`; una pieza en grande con `--solo <nombre>`).

## Cómo encaja

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo de la carpeta
(`node motor/nuevo.mjs "<idea>" --estilo recortable`). Es una **escena** (`estilo.json`, tipo `escena`): `nuevo.mjs`
copia `motor/` a `video/escena/` y los planos son los `SHOTS` de `video/escena/src/shots.js`.

```
video/escena/
  index.html, escena.json   la página (1080 × 1920) y su tamaño: no se tocan
  src/main.js               el compositor: renderAt(t), SHOT_SPANS, ready, transiciones y grano: no se toca
  src/kit.js                todos los ingredientes en un import: import * as K from './kit.js'
  src/base.js               el paso, el azar, las curvas, las formas base y la cámara
  src/papel.js              el material: recorta, estampados, pared, suelo, luz, ventana rasgada
  src/texto.js              la letra: etiqueta, nota, bocadillo, letras recortadas, cifra
  src/figuras.js            cara, persona, busto, mano, chispa, gato, pájaro
  src/objetos.js            cosas de todos los días, pantallas con su interfaz, lupa
  src/esquemas.js           flechas, hilos, barras, tarta, pasos, insignia, sí y no
  src/vida.js               cable con pájaros, lo que cae, banderines, humo, destellos, golpes
  src/shots.js              LOS PLANOS DE ESTE VÍDEO: lo único que se reescribe siempre
  fonts/                    Nunito 700, 800 y 900 (OFL)
```

### El contrato de `shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';          // v.t('palabra'), v.frase(2).t('palabra'), v.frase(2).corte, v.duracion
export const DURATION = v.duracion + 0.4;
function plano1(lt, T, t) {                  // lt: segundo dentro del plano; T: lo que dura; t: segundo del vídeo
  const c = K.deriva(lt, T, [540, 980, 1], [548, 950, 1.06]);
  K.ponCamara(c, 0.5); K.pared(K.PAL.menta, K.patron.rayas('rgba(255,255,255,0.22)', 26, 70));
  K.ponCamara(c, 1);   K.suelo(1180, K.PAL.madera, K.patron.veta('rgba(120,60,20,0.18)'));
  /* lo grande, lo que actúa, los textos en papel, la vida */
  K.sinCamara();
}
export const SHOTS = [
  { nombre: 'cocina', start: 0, end: v.frase(2).corte, dibuja: plano1, tr: 'rasgado' },
  { nombre: 'calle', start: v.frase(2).corte, end: DURATION + 1, dibuja: plano2 },
];
```

- **Los planos van seguidos:** el `end` de uno es el `start` del siguiente; el primero empieza en 0 y el último acaba
  después de `DURATION`. Un corte llega 0,22 s antes que su palabra (`v.corte('palabra')`, `v.frase(n).corte`).
- **`dibuja` pinta de atrás adelante**, empezando SIEMPRE por `K.pared(...)` (cubre toda la pantalla).
- **`tr`** dice cómo se pasa al siguiente: `'cut'` (o nada), `'sigue'` (el mismo sitio), `'rasgado'` (la hoja se
  rompe de izquierda a derecha y debajo está el siguiente, 0,5 s), `'ventana'` (el siguiente se abre por un agujero
  rasgado en `foco: [x, y]`, 0,6 s) o `'deslizar'` (el siguiente entra por la derecha como una hoja nueva, 0,45 s).
- **Todo sale del tiempo.** Lo que se mueve usa `K.E.TT` (el segundo a pasos), `K.aparece(t0)`, `K.avance(t0, d)`,
  `K.onda(vueltas)` o `K.valor(t, claves)`. Nada se guarda de un fotograma al siguiente; el azar, con `K.azar('clave')`,
  nunca `Math.random`.
- **Las claves.** Cada `recorta` lleva `clave` (fija su rasgado y su temblor). Dos piezas iguales en el mismo cuadro,
  con claves distintas (`clave: 'taza2'`), o temblarán igual.
- La plantilla que copia `nuevo.mjs` trae un único plano neutro (`muestra`): la pared, el suelo, la chispa que salta,
  una etiqueta con la palabra clave de la frase 1 y tres detalles de vida. Se borra y se escriben los planos del vídeo.

## El lenguaje visual

### Paleta y luz

- **Paleta cálida y saturada sobre crema** (`K.PAL`): tinta `#2a1d18` (ojos, letra, líneas), papel `#fbf6ea`
  (etiquetas), crema `#f3ead6`, blanco de fondo `#efe5cf`, marino `#26315f`, madera `#c08048`, mostaza `#d9a441`,
  amarillo `#f6cf55`, turquesa `#3f9f9a`, menta `#a9d9c6`, rosa `#f3a3bf`, cielo `#cfe2ee`, morado `#8c7ad8`, azul
  `#4c6fb5`, verde `#5aa05a`, rojo `#b8463c`, pieles `piel1` a `piel3`.
- **El naranja `#ec7a4f` es solo del protagonista** (la chispa, o la cosa de la que va el vídeo si se quiere marcar):
  nunca un adorno, nunca una flecha. Si todo es naranja, nada lo es.
- **Una pared de un color por plano**, con su estampado, distinta del plano anterior: así cada plano se distingue en
  la hoja de contacto. Las paredes buenas: menta, mostaza, cielo, rosa, turquesa, morado, marino (noche), crema
  (cuaderno). Encima, dos o tres colores vivos más; no más de cinco en un cuadro.
- **La luz es de papel:** cada forma lleva un degradado suave (claro arriba, un 13 % más oscuro abajo) y la sombra
  suave cae abajo a la derecha (`sb` 12, `sx` 3, `sy` 7, `rgba(35,20,10,0.30)`). Lo que está más despegado (algo que
  vuela, una hoja que entra) lleva más sombra: `sb` 18 a 24, `sy` 12 a 16. Una lámpara o una ventana añaden
  `K.luz(x, y, r)` o `K.cono(...)` cálidos; de noche, pared marino y una luz amarilla.

### Materiales y trazo

- **Todo relleno es `K.recorta(puntos, color, o)`.** Nunca un `fillRect` ni un `fill` a pelo: es lo que da el borde
  rasgado (`rasgado` 1,6), el temblor de cada paso (`temblor` 0,9), el grano y la sombra. Bordes muy rasgados
  (`rasgado` 2,5) para montañas, nubes o un trozo arrancado; casi rectos (0,6) para pantallas y cosas fabricadas.
- **Al menos un estampado por cuadro** (`K.patron.*`): rayas, lunares, vichy, renglones, cuadrícula, veta, ondas,
  degradado. Se combinan en lista. El estampado va en la ropa, la pared, el mantel, la maceta; casi siempre en blanco
  con transparencia del 15 al 40 % sobre el color.
- **Cera** (`cera: color`) en lo que tiene que parecer coloreado a mano (la chispa, una fruta, una mejilla).
- **Líneas de tinta** (`K.tinta`) solo para lo fino: hilos, cables, agujas de reloj, vapor, ramas finas. El trazo no
  contornea las formas: el borde lo da el papel.
- **Grano de toda la pantalla y viñeta cálida** los pone `main.js`. No se tocan.

### Letra

- **Nunito** (700, 800, 900), redonda, en tinta. **Nunca texto suelto sobre el dibujo:** va en `K.etiqueta` (papel
  rasgado con cinta), `K.nota` (nota adhesiva), `K.bocadillo` (globo de papel), o es él mismo papel:
  `K.recortadas` (letras recortadas de colores, para títulos) y `K.cifra` (un número que cuenta y se pega).
- Tamaños: rótulos de 56 a 84 px; títulos en letras recortadas de 120 a 220 px; cifras de 160 a 240 px. Nada por debajo
  de 44 px. Cada palabra tiembla medio píxel con el paso, como pegada a mano.
- Una etiqueta salta en su palabra (`s: K.aparece(v.t('palabra') - 0.06)`) y se escribe
  (`frac: K.avance(t0 + 0.1, 0.5)`).

### Personas

- `K.persona(x, y, alto, o)`: cuerpo entero de frente, cabeza grande (el 28 % del alto), brazos de dos trozos unidos
  como un recortable con encuadernador. Peinados (`K.PEINADOS`), pieles, camiseta con estampado, pantalón o vestido,
  gafas, barba. Poses (`K.POSES`): quieto, saluda, senala, senalaArriba, brazosArriba, piensa, lleva (con `lleva` para
  lo que sujeta), jarras, anda. Una persona protagonista mide de 520 a 760 px.
- `K.busto` para un primer plano (la cara llena el tercio de arriba) y `K.mano` para una mano que entra por un lado y
  señala (`dedo: true`).
- **Todo lo que actúa tiene cara** (`K.cara`) y su ánimo cambia en la palabra: sonrie, feliz, asombro, triste, atento,
  enfado, duda, dormido; `mira: [dx, dy]` hacia donde pasa algo. Se le pega cara a una caja, una taza, una nube, una
  moneda, un sol: `K.cara(x, y, s, 'feliz')` encima de la forma.
- **La chispa** (`K.chispa`) es el protagonista abstracto: «la idea», «tú», «tu dinero», «el dato». Más rayos, más
  grande o más tarde en la historia.

### Objetos

Cada cosa es de 3 a 8 trozos de papel, de grande a pequeño: el cuerpo con su estampado o su cera, un trozo más oscuro
debajo o detrás (el canto, la sombra propia), los detalles encima (un brillo, una etiqueta, una cinta). Las del kit
(`objetos.js`) son modelos de cómo se hace: taza, planta, libros, reloj, lámpara, mesa, casa, árbol, nube, sol,
ventana, moneda, caja, coche y furgoneta, pantallas (móvil, portátil, monitor) y lupa.

### Fondos

Siempre un mundo a sangre: `K.pared(color, estampado)` y, casi siempre, `K.suelo(y, color, estampado)` (de y 1100 a
1300) para apoyar las cosas. Una cosa nunca flota sobre papel en blanco, salvo en el instante de una transición. Al
fondo, **tres detalles de vida** (`vida.js`): pájaros en un cable, gato que duerme, nieve o confeti que cae, banderines,
humo de una taza, una polilla en la lámpara, destellos, una planta. Se mueven solos.

### Cámara

- **Siempre en marcha, poco:** `K.deriva(lt, T, [x, y, z], [x, y, z])` empuja de z 1,0 a 1,06 o deriva 10 a 40 px en
  todo el plano. La pared va con `K.ponCamara(c, 0.5)` (se mueve la mitad: paralaje) y lo de delante con
  `K.ponCamara(c, 1)`. Lo fijo en pantalla (un título, una cifra) va después de `K.sinCamara()`.
- Golpe en un impacto: `K.sacude(c, t0, 14)`. Entrar en un detalle: `K.entre(c1, c2, k)` hacia z 1,6 a 2,2.
- **Se mueve a pasos.** Todo va a 12 imágenes por segundo (`K.E.TT`): las cosas saltan, no se deslizan. Lo que aparece
  salta con rebote en 0,25 s (`K.aparece`); lo que se va, se va de golpe o sale de cuadro; nunca se funde con
  `globalAlpha` (las texturas lo reinician).

### Transiciones

Entre sitios, con papel: `'rasgado'` (lo normal entre dos sitios), `'ventana'` (para entrar en un detalle, un recuerdo
o lo de dentro: `foco` en la cosa) y `'deslizar'` (una lista, un paso más, otra hoja del mismo cuaderno). `'cut'` en el
golpe del final. Entre dos planos del mismo sitio, `'sigue'`.

## Las piezas

| Ingrediente | Piezas |
|---|---|
| Formas base (`base.js`) | `rect`, `elipse`, `capsula`, `poligono` (y estrella con `r2`), `arco`, `gira`, `mueve`, `escala` |
| Tiempo y cámara (`base.js`) | `E.TT`, `aparece`, `avance`, `onda`, `valor`, `curva.*`, `azar`; `cam`, `deriva`, `entre`, `sacude`, `ponCamara`, `sinCamara`, `aPantalla` |
| Material (`papel.js`) | `recorta`, `agujero`, `patron.*`, `tinta`, `punto`, `pared`, `suelo`, `luz`, `cono`, `sombraSuelo`, `ventanaRasgada`, `PAL`, `PAREDES` |
| Letra (`texto.js`) | `etiqueta`, `nota`, `bocadillo`, `recortadas`, `cifra`, `escribe`, `subraya`, `miles` |
| Personas (`figuras.js`) | `persona` (+ `POSES`, `PEINADOS`), `busto`, `mano`, `cara` (+ `ANIMOS`), `chispa`, `gato`, `pajaro` |
| Objetos (`objetos.js`) | `taza`, `planta`, `libros`, `reloj`, `lampara`, `mesa`, `casa`, `arbol`, `nube`, `sol`, `ventana`, `moneda`, `caja`, `coche`, `lupa` |
| Pantallas (`objetos.js`) | `pantalla` (móvil, portátil, monitor) y `ui.cabecera`, `ui.tarjeta`, `ui.boton`, `ui.fila`, `ui.aviso`, `ui.cursor` |
| Cifras, flechas y procesos (`esquemas.js`) | `flecha`, `hilo`, `chincheta`, `barras`, `tarta`, `pasos`, `insignia`, `marca` |
| Vida (`vida.js`) | `cable`, `cae` (nieve, confeti, hojas, estrellas), `destello`, `brillos`, `banderines`, `humo`, `polilla`, `rapido`, `golpe` |

## Cómo se dibuja algo nuevo

El kit no tiene un frigorífico, una bici, un pez, una nube de etiquetas ni un servidor. Se hacen así:

1. **Mira la cosa de verdad en silueta.** ¿Qué 3 a 8 formas base la explican? Un frigorífico: un `rect` alto (cuerpo),
   un `rect` más bajo encima (congelador), dos `capsula` finas (asas). Una bici: dos `elipse` (ruedas), tres `capsula`
   (cuadro), una `capsula` corta (manillar). Un pez: una `elipse` (cuerpo), un triángulo (cola), un círculo (ojo).
2. **Dibújala en una función propia** arriba de `shots.js`, con su origen en la base (donde toca el suelo) y una
   escala `s`: `function nevera(x, y, s, o = {}) { ... }`. Así se puede poner grande o pequeña y en otro plano.
3. **Cada trozo con `K.recorta`**, de atrás adelante, con su `clave` propia (`clave: k + 'asa'`). El trozo principal
   con un estampado (`K.patron.rayas` claras, `lunares`) o una cera; los trozos de detrás, del mismo color un 20 %
   más oscuro (el canto); los de encima, más pequeños y con menos sombra (`sb` 4 a 6).
4. **Colores de `K.PAL`**, nunca uno inventado salvo un tono más oscuro o más claro de uno de ellos. Un aparato es
   menta, cielo o crema con detalles carbón; un alimento, su color vivo con cera; algo de madera, `madera` con `veta`.
5. **Si actúa, ponle cara** (`K.cara` sobre el trozo principal, `s` = el ancho / 120) y cámbiale el ánimo en su
   palabra.
6. **Si tiene texto** (una marca inventada no, nunca logos reales; un rótulo, una cifra), va en una `K.etiqueta`
   pegada encima o al lado, no escrito sobre la forma.
7. **Si es una pantalla** (una app, una web, un panel), usa `K.pantalla` con `dentro` y construye la interfaz con
   `K.ui.*` y trozos de papel de colores: barras, tarjetas, un botón grande, una cifra. Sin letra pequeña.
8. **Si es un esquema** (un proceso, una relación, una comparación), usa los de `esquemas.js` con notas o etiquetas:
   los pasos en notas adhesivas unidas por `K.hilo`, la comparación en dos `K.barras`, el antes y el después con una
   `K.flecha` curva.
9. **Míralo en grande** (`node motor/ver.mjs <proyecto> <segundo>`): tiene que leerse como papel (borde rasgado,
   sombra, grano) y reconocerse a la primera. Si parece otra cosa, se arregla la silueta antes que nada.

Ejemplos de temas que no se parecen: el ahorro (una hucha rosa con cara, monedas que caen con `K.golpe`, la cifra
recortada arriba); un mueble que se monta (dos personas con `POSES.lleva` y una caja, tornillos de `capsula`); un
terminal (un portátil con `K.pantalla`, renglones de papel verde sobre marino que salen con `K.aparece`); el hielo
que flota (un vaso de `rect` con agua de `patron.ondas` y un cubo de `poligono` con cara); un paquete que viaja (la
furgoneta, la casa con `cartel`, un `hilo` con chinchetas que dibuja la ruta).

## Los subtítulos

Los del look (`estilos/recortable/subtitulos.mjs`): una **tira de papel crema rasgada**, un poco torcida y pegada con
un trozo de cinta, centrada en x 505 y en y 1345 (la tira va de y 1294 a 1396; con su sombra y lo torcido, de 1285 a
1420, encima de lo que tapa Instagram; de x 75 a 935 como mucho). Encima, en Nunito 800 de 70 px color tinta (nunca
menos de 56: el bloque se parte antes que encogerse), de 1 a 4 palabras en una línea (800 px de texto como mucho).
Cada palabra sale entera cuando se dice, nunca antes, con un saltito corto (del 90 al 100 %) que ya se lee desde su
primer fotograma. **La tira crece con lo dicho**, ajustada al texto: nunca lleva hueco vacío para palabras que aún no
han sonado. Una palabra corta («en», «el», «un») sale junto a la siguiente, y si queda al final de un bloque pasa al
siguiente («un mueble»). **Nada se funde**: la tira se queda hasta que sale la siguiente (o medio segundo tras la última
palabra si hay pausa) y salta. La palabra clave de la frase (`clave` en `guion.json`) va sobre un trozo de papel
mostaza. Se leen sobre cualquier fondo (el papel es opaco), pero lo que esté entre y 1285 y 1420 queda tapado: ahí solo
suelo o fondo.

**Si el guion dice IA:** en lo que se dice va «ía», para que la voz no lo deletree.

## Lo que no puede faltar

- La pared a sangre de un color, distinta del plano anterior, y un suelo donde se apoyan las cosas.
- Todo relleno con `recorta` (borde rasgado, sombra, grano); al menos un estampado por cuadro.
- Un personaje o una cosa con cara que actúa, grande (la mitad de la pantalla), que reacciona en su palabra.
- Tres detalles de vida de fondo que se mueven solos.
- El texto sobre papel (etiqueta, nota, bocadillo, letras recortadas), nunca suelto.
- El movimiento a pasos de 12 por segundo y la cámara siempre un poco en marcha.
- El naranja, solo en el protagonista.

## Lo que ya ha fallado

- **Fundir con `globalAlpha`:** el grano y las texturas reinician la transparencia y la cosa parpadea. Se salta con
  `K.aparece` o se saca de cuadro.
- **Mezclar dos paredes en una transición:** sale barro. Entre sitios, `'rasgado'` o `'ventana'`, que tapan una con
  otra.
- **Dos piezas con la misma clave:** tiemblan y se rasgan igual y se nota que son copia. Cada una, su `clave`.
- **Cosas pequeñas en el centro de una pared enorme:** en el móvil no se ve nada. La cosa principal llena la mitad de
  la pantalla; si no, la cámara se acerca (z 1,4 a 2).
- **Texto de interfaz pequeño dentro de una pantalla:** no se lee. Dentro de una pantalla, barras y bloques de color,
  y una sola palabra grande.
- **Un nombre `pantalla` o `caja` usado para otra cosa:** en el kit `pantalla()` es el aparato y `caja()` la caja de
  cartón; para quitar la cámara es `sinCamara()` y para la caja de una forma, `limites()`.

## Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.2-5 --fps 2`: la hoja de fotogramas; mira que cada plano tenga su pared, su cara y
  su vida, y que nada importante caiga en la tira del subtítulo.
- `node motor/ver.mjs <proyecto> 2.4`: un fotograma grande, para ver el borde rasgado, las sombras y el grano.
- `node motor/revisar.mjs <proyecto>`: las hojas de frases y cortes y los avisos (texto que tapa Instagram, cámara
  quieta).
- `node estilos/recortable/muestras.mjs --solo <pieza>`: una pieza del kit en grande, para copiar cómo está hecha.
- En un navegador, `video/escena/index.html?t=2.4` dibuja ese segundo.

## Cuando el motor no tiene lo que necesitas

1. **Primero, con las formas base:** casi todo sale de `rect`, `elipse`, `capsula` y `poligono` con `recorta`
   (mira «Cómo se dibuja algo nuevo»). Se escribe en `shots.js` (o en un `src/propio.js` que importa de `./kit.js`).
2. **Si es un efecto de pantalla** (un brillo, una luz): con `K.luz`, `K.cono` o un degradado dentro de `recorta`
   (`pat: K.patron.degradado(c0, c1)`).
3. **Si es otra forma de pasar de plano**, no se toca `main.js`: se hace dentro del plano (lo de antes se rompe con
   `K.ventanaRasgada`, o una hoja de `recorta` cruza la pantalla).
4. **Si no se puede hacer con papel** (una foto, un vídeo real, un 3D de verdad), este no es el look: se dice y se elige
   otro. No se mete una imagen que rompa el papel.
5. Lo que se haga dos veces en vídeos distintos y sirva para cualquier tema se puede proponer como pieza nueva del kit
   (con su muestra en `muestras/piezas.js`); lo de un tema se queda en su vídeo o en `ejemplo/<tema>/`.
