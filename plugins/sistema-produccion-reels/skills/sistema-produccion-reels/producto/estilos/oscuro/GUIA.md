# Oscuro

```
┌──────────────────────┐
│ ╿ ╿  ╿   (goteo)  ╿  │  en una historia, pringue gris que cuelga del borde (en un explicativo, casi nunca)
│      ┌──────┐        │
│  ◉ ◉ │ COSA │ ←──    │  bocetos a lápiz en grises: caricatura de ojos grandes, cosas con volumen y sombra plana
│  ▀▀▀ └──────┘        │  UN solo color, el rojo: lo importante de cada plano (lo que se rodea, la cifra, la fila)
│   lo que de verdad   │  subtítulos blancos de 1 a 3 palabras en el centro; la palabra clave, en rojo
│   ▤▤▤▤▤▤▤▤▤▤▤▤       │  un dibujo nuevo cada 1 o 2 segundos, con su cámara que empuja y frena antes del corte
└──────────────────────┘
```

Oscuro es un boceto a lápiz en grises: línea de tinta temblona repasada con un trazo fino de construcción, rellenos
planos en nueve grises, sombra plana abajo a la derecha y un único color, el rojo, que marca lo importante. Las personas
son caricaturas de cabeza grande y ojos enormes. Sirve igual para **explicar** (cómo funciona algo, cuánto cuesta, qué
pasos sigue) que para **contar una historia corta inventada que inquieta**: cambia el gesto de las caras, la luz y si hay
goteo, no el lápiz. Es SVG dibujado en Chrome, a 1080 × 1920.

**Mira primero:**
- `estilos/oscuro/muestras.jpg`: todos los ingredientes del kit con su nombre en el código. Se rehace con
  `node estilos/oscuro/muestras.mjs`; una muestra en grande: `--solo "caja"`.
- `estilos/oscuro/motor/src/shots.js`: la plantilla, un solo plano comentado que enseña cómo se usa el kit.
- `estilos/oscuro/ejemplo/correo-madrugada/`: un vídeo entero de historia (11,7 s, 10 planos). Lleva su propia copia de
  un kit anterior con las piezas de SU tema (teclado, bandeja del correo, sobre, calendario, baño, cama...). Si una de
  esas te sirve, se copia a tu proyecto, no al kit.

## 1. Cómo encaja en la carpeta

Se hace con los pasos de `METODO.md`, como cualquier vídeo. Es de tipo `escena`: `nuevo.mjs --estilo oscuro` copia
`estilos/oscuro/motor/` a `video/escena/` y `escena.mjs` hace cada fotograma con `window.renderAt(t)`, `SHOT_SPANS` y
`ready`. La voz, los subtítulos, el sonido y la entrega los pone la carpeta: el look solo dibuja los planos.

```
video/escena/
  index.html        el SVG de 1080 × 1920: #cam (el dibujo, que mueve la cámara) y #goteo (encima, quieto)
  fonts/            Open Sans 800 (OFL): la letra de rótulos y cifras
  src/main.js       busca el plano de t, pone su dibujo, lo encuadra y le pone el goteo. No se toca.
  src/kit.js        todos los ingredientes en uno: import * as K from "./kit.js"
  src/trazo.js      la paleta C, las formas base, azar con semilla y escena()
  src/figuras.js    cabeza y GESTOS, persona (busto), cuerpo y POSES, mano, nuca, miembro
  src/cosas.js      objetos comunes hechos con las formas base: el modelo de cómo se dibuja una cosa
  src/interfaz.js   lo de dentro de una pantalla
  src/rotulos.js    texto, cifra, rótulo, etiqueta, flecha, marcas, gráfica, pasos, lupa
  src/fondos.js     pared, suelo, rincón, exterior, papel
  src/luz.js        noche, resplandor, luz de pantalla, foco, sombra, viñeta
  src/tiempo.js     curvas y avances para lo que se mueve dentro de un plano
  src/camara.js     los movimientos de cámara y el goteo
  src/shots.js      los planos de ESTE vídeo: lo único que se reescribe siempre
```

Lo que dibujes para tu tema (un patinete, una nevera, el mapa de tu barrio) va en `src/shots.js` o en un archivo nuevo
de tu proyecto (`src/mis-cosas.js`), nunca en `estilos/oscuro/motor/`.

### El contrato de `src/shots.js`

```js
import { v } from "/escena/voz.js";   // v.t("palabra"), v.corte("palabra") (0,22 s antes), v.frase(2).corte, v.duracion
import * as K from "./kit.js";
const { C } = K;
export const DURATION = v.duracion;
export const SHOTS = [
  { start: 0, end: v.corte("mitad"), nombre: "cifra", dibujo: cifra, camara: K.golpe([512, 700], 1, 1.3) },
  { start: v.corte("mitad"), end: DURATION + 1, nombre: "pasos", dibujo: pasos, camara: K.acerca([512, 760], 1, 1.15) },
];
```

- **dibujo(lt, t, u)** devuelve `K.escena(fondo, cosa, cosa...)`. `lt` es el segundo dentro del plano, `t` el del
  vídeo, `u` va de 0 a 1. Todo sale del tiempo: nada se guarda entre fotogramas. Azar, siempre con `K.azar("semilla")`.
- **El dibujo mide 1024 × 1536.** Con zoom 1 la cámara enseña 864 × 1536 del centro: lo importante va entre x 80 y
  x 944. Con zoom 1,3 se ven unos 660 × 1180.
- **camara**: `K.acerca(p, z0, z1)`, `K.aleja`, `K.paneo(a, b, z)`, `K.golpe` (llega en 0,2 s), `K.va([x,y,z],[x,y,z])`.
  `{ temblor: 3 }` la hace temblar (solo en historia, en el miedo). Todas frenan y llegan al corte casi paradas.
- **goteo**: `true` pone el pringue gris por arriba; un número, otra forma; `false` o nada, sin goteo.

## 2. El lenguaje visual

**Paleta y luz.** Tinta `#151515` y nueve grises (`C.oscuro` #2f2f2f, `C.fondo` #4d4d4d, `C.medio` #6f6f6f, `C.tela`
#8a8a8a, `C.sombra` #9e9e9e, `C.claro` #a9a9a9, `C.piel` #c9c9c9, `C.palido` #dadada, `C.blanco` #efefef). Un solo
color: `C.acento` #d01818 (con `C.acentoClaro` y `C.acentoPapel` para sus tonos). Reglas:
- **Una sola cosa roja por plano**: la que dice la palabra clave (la cifra, la fila, el paso, la ventana encendida, el
  círculo que rodea). Si hay dos cosas rojas, ninguna es la importante.
- Fondo siempre más oscuro que lo de delante: fondo `C.fondo` u `C.oscuro`, lo principal en `C.claro` a `C.blanco`.
  Lo de detrás no pasa de `C.medio`.
- La luz viene de arriba a la izquierda: la sombra plana cae abajo a la derecha (`K.sombreado(d, relleno, -40, -18)`).
  Las sombras en el suelo son óvalos negros al 28 % (`K.sombra`).
- La luz es gris difuminada: `K.foco` (cono desde arriba), `K.luzPantalla` (lo que ilumina una pantalla),
  `K.resplandor` (halo rojo detrás de lo importante, opacidad 0,3 a 0,6), `K.vineta` (bordes al 55 %).
- Explicativo: `C.fondo` de pared, sin `noche`, viñeta suave o ninguna. Historia: `C.oscuro` o `K.noche(..., 0.3-0.45)`,
  viñeta 0,6, goteo en la mitad de los planos.

**Trazo y materiales.** Todo lleva línea de tinta: `grosor` 4 a 4,4 en lo principal, 2,2 a 3 en los detalles
(`boceto: false` para que no lleven el trazo de construcción). Los rellenos son planos, nunca degradados. Los materiales
se cuentan con dos o tres grises y rayitas (`K.rayado`): cartón con rayas en la cara de sombra, cristal con
`C.palido` al 35 % y dos rayas blancas de brillo, metal con un brillo blanco de 7 px, tela con curvas de pliegue de 2,4.
`{ dibuja: 0..1 }` en `trazo`, `flecha`, `rodea`, `etiqueta`, `tick`, `subraya`: la línea se dibuja sola, como a lápiz.

**Letra.** Rótulos y cifras en Open Sans 800 (la de los subtítulos) con un temblor leve (`K.texto`, filtro roughT), en
mayúsculas. Tamaños en px del dibujo: texto 44 a 70, rótulo 52 a 64, cifra 180 a 280. Encima de lo que sea, con
`borde: C.tinta`. Pocas palabras dentro del dibujo: la voz y el subtítulo ya dicen la frase.

**Personas.** Caricatura: cabeza enorme (a s 1 mide 330 × 500), ojos blancos grandes, cejas de 13 px, nariz larga. Se
diferencian por pelo (`raya`, `calvo`, `media`, `largo`, `rizado`, `mono`), forma (`larga`, `redonda`, `suave`),
gafas, bigote, ropa (`camisa`, `chaqueta`, `cuello: "redondo"`, `corbata`, `falda`) y grises distintos. Gestos para
explicar: `neutral`, `explica`, `contento`, `seguro`, `piensa`, `sorpresa`, `cansado`, `enfadado`. Gestos que
inquietan (solo en historia): `asustado`, `terror`, `sonrisa`, `siniestro`, `sonrisa_triste`, `susurro`, con
`demacrado: true` y `barba: true`. Cuerpo entero con `K.cuerpo({ x, suelo, s: 0.42-0.66, pose })` y poses `quieto`,
`explica`, `senala`, `senalaIz`, `celebra`, `duda`, `camina`, `espera`.

**Objetos.** Reconocibles al primer vistazo, sin marcas ni letras reales, grandes (la cosa principal ocupa media
pantalla), con volumen de dos o tres grises y su sombra. **Fondos.** Planos y sencillos: `K.pared`, `K.rincon` (para
poner a alguien de pie), `K.exterior` (calle con ciudad o colinas, de día o de noche), `K.papel` (para esquemas).

**Cámara y transiciones.** Corte seco entre planos, siempre en la palabra que nombra lo nuevo (`v.corte("palabra")`).
Cada plano tiene su movimiento: `acerca` 1 a 1,15 en un explicativo, `golpe` 1 a 1,35 para una cifra o un susto,
`paneo` corto (menos de 250 px) para recorrer una fila de cosas, `aleja` para enseñar el conjunto. Nunca dos planos
seguidos con el mismo movimiento. Lo que se mueve dentro del plano (una flecha que se dibuja, una cifra que cuenta, una
caja que llega con `K.salta`) acaba al menos 0,3 s antes del corte.

## 3. Las piezas del kit

| Tipo | Piezas | Notas |
|---|---|---|
| Formas base | `trazo`, `linea`, `elipse`, `rect`, `redondo`, `poligono`, `curva` (y sus `...D`), `sombreado`, `poner`, `recorta`, `rayado`, `gota`, `rayas` | todo el resto está hecho con estas |
| Personas | `cabeza({ gesto, pelo, forma, mira })`, `persona` (busto), `cuerpo({ pose })`, `mano({ dedos, dorso, manga })`, `nuca`, `miembro` | `GESTOS`, `POSES`, `INQUIETAN` |
| Cosas de casa | `mesa`, `taza({ vapor })`, `vaso({ nivel, dentro })`, `relojPared`, `ventana`, `puerta`, `bombilla({ encendida })` | |
| Pantallas | `monitor({ pantalla })`, `portatil`, `movil({ pantalla, dorso })` | lo de dentro con interfaz |
| Interfaz | `ventanaApp`, `renglones({ marcada, escribe })`, `boton`, `progreso`, `cursor`, `aviso`, `lista`, `consola` | un renglón gris es un texto |
| Para explicar | `caja({ abierta })`, `moneda`, `monedas`, `billete`, `casa({ luz })`, `arbol`, `engranaje({ gira })` | modelos de cómo se hace una cosa |
| Texto y marcas | `texto`, `cifra({ entra, sub })`, `rotulo`, `etiqueta`, `flecha({ curva, dibuja })`, `rodea`, `tacha`, `subraya`, `tick`, `cruz` | el rojo, aquí |
| Datos y procesos | `barras(valores, { marcada, crece })`, `pasos(puntos, { hecho, activo, dentro })`, `lupa({ dentro, zoom })` | |
| Fondos | `pared`, `suelo`, `rincon`, `exterior({ lejos, noche })`, `papel` | |
| Luz | `noche`, `resplandor`, `luzPantalla`, `foco`, `sombra`, `vineta` | |
| Tiempo | `avance(t, desde, dura)`, `entra`, `sale`, `suave`, `salta`, `cuenta(u, a, b)`, `tiembla` | `cuenta` pone puntos de miles |
| Cámara | `acerca`, `aleja`, `paneo`, `golpe`, `va` y el goteo | |

Ejemplos de cómo se combinan para temas que no se parecen:
- **Cuánto se ahorra:** `K.cifra(K.cuenta(u, 0, 1200) + " €", ...)` sobre `K.pared({ relleno: C.oscuro })`, luego
  `K.monedas` creciendo y `K.barras` con la última en rojo.
- **Cómo funciona un programa:** `K.monitor` con `K.ventanaApp` y `K.renglones({ escribe })`, el `K.cursor` que pulsa
  el `K.boton` rojo, y una persona por encima del hombro con `K.nuca`.
- **Un proceso:** `K.pasos` en zigzag con una cosa pequeña dentro de cada círculo y la flecha que se dibuja hasta el
  paso activo.
- **Algo por dentro:** el objeto grande y `K.lupa({ dentro, zoom: 2 })` encima de la pieza que importa, rodeada en rojo.
- **Una persona que decide:** `K.cuerpo({ pose: "duda", gesto: "piensa" })` en `K.rincon`, y en el plano siguiente su
  cara en grande con `gesto: "seguro"`.

## 4. Cómo se dibuja algo nuevo

El kit no tiene tu tema, y no tiene que tenerlo. Una bicicleta, una nevera, un cohete o una vaca se dibujan así:

1. **Piensa la silueta en 3 a 6 formas base.** Una nevera: un `redondo` alto (el cuerpo), una `linea` (la junta de las
   puertas), dos `redondo` finos (las asas). Una bicicleta: dos `elipse` (ruedas), un `poligono` abierto (el cuadro),
   una `linea` (el manillar). Si necesitas más de ocho formas, simplifica: es un boceto.
2. **Dibújala alrededor de (0, 0)** y colócala con `K.poner(svg, { x, y, s, rot })`. Escala para que mida 400 a 700 px
   de alto en el dibujo (la cosa principal llena media pantalla).
3. **Rellena con dos o tres grises**: la cara que mira a la luz más clara (`C.palido`), la de sombra un escalón más
   oscura (`C.claro` o `C.tela`). Para una forma redonda, `K.sombreado(d, C.palido, -40, -18)` hace la sombra plana sola.
4. **Línea de tinta**: el contorno a `grosor` 4,2; los detalles de dentro a 2,4 con `boceto: false`.
5. **Un brillo y una textura**: una `linea` blanca de 6 a 8 px en la esquina de arriba a la izquierda si es brillante;
   unas rayitas `K.rayado` en la cara de sombra si es mate (cartón, madera, tela).
6. **Su sombra en el suelo**: `K.sombra(x, ySuelo, ancho / 2)`.
7. **El rojo, solo si es LO importante del plano**: la pieza que falla, la que cuesta, la que cambia. Si no, gris.
8. **Muévelo con el tiempo**: llega con `K.salta(K.avance(lt, 0.1, 0.45))` en la escala, gira con `rot: lt * 30`,
   o se llena con `K.avance`. Que acabe antes del corte.
9. **Míralo en grande** (`node motor/ver.mjs <proyecto> 1.2`). Si a 1 segundo no se reconoce, añade el detalle que lo
   distingue (los radios de la rueda, el tirador de la nevera) o pon un `K.rotulo` con su nombre.

Para una persona concreta (la dueña de una tienda, un repartidor, una médica) no hace falta nada nuevo: combina pelo,
forma de cara, gafas, ropa y un objeto en la mano (`cosaEnMano: (x, y) => ...` en `K.cuerpo`). Para un sitio (una
tienda, un almacén, una cocina): `K.rincon` o `K.pared` y dos o tres cosas grandes delante, nunca un decorado lleno.

## 5. Los subtítulos

`estilos/oscuro/subtitulos.mjs`: Open Sans 700 a 88 px, blancos, en el centro (y 1114), de 1 a 3 palabras; la palabra
clave de cada frase en rojo. Cada palabra sale cuando se oye. Llevan contorno oscuro, tres sombras y una franja suave
detrás de las palabras ya dichas, para leerse encima de cualquier gris. La última palabra de cada frase se queda al menos
0,36 s. Por eso **lo importante del dibujo no va entre y 1040 y 1190 de pantalla**: súbelo o bájalo.

## 6. Lo que no puede faltar

- Una sola cosa roja por plano, y que sea la de la palabra clave.
- Línea de tinta y sombra plana en todo; fondos más oscuros que lo de delante.
- La cosa principal grande (media pantalla) y dentro de x 80 a 944 del dibujo.
- Un dibujo nuevo cada 1 a 2 segundos, cortando en la palabra que lo nombra; algo que se mueve dentro de cada plano.
- El gancho ya pasando en el fotograma 0.
- La cámara frenada al cortar; nunca dos movimientos iguales seguidos.
- En una historia: que vaya a peor, el final en una cara, goteo en la mitad de los planos, `idea.md` diciendo que es
  inventada. En un explicativo: caras tranquilas, sin goteo, el rojo en el dato.
- Renderizar con `--borrador` y `--hilos 2` (hay más gente renderizando a la vez).

## 7. Lo que ya ha fallado

| Lo que se vio | Cómo se arregló |
|---|---|
| El kit solo sabía de oficinas y baños de madrugada (teclado, bandeja de correo, calendario, cama). | Esas piezas se quedan en el ejemplo; el kit tiene ingredientes que valen para cualquier tema. |
| Todas las caras parecían enfermas (mejillas hundidas, puntitos de barba) también en un explicativo. | `demacrado` y `barba` ya no salen solos: se piden en una historia. |
| La voz decía «una II». | En `"dicho"`, «ía» en lugar de «IA». |
| El subtítulo blanco no se leía sobre caras y dientes. | Contorno, sombras y franja suave detrás (ya en `subtitulos.mjs`). |
| Una palabra al final de frase salía 0,17 s. | Mínimo de 0,36 s para la última palabra de cada frase. |
| Las manos parecían mangas de papel. | `mano({ manga, puno })`: puño blanco y manga que se ensancha. |
| Un gesto (pulgar arriba, brazos detrás de la cabeza) que no se entendía a 1 s. | Fuera. Si un gesto no se lee a 1 s, se cambia por una cara o una pose de `POSES`. |
| «Aún se mueve al cortar» en casi todos los cortes. | `frena` llega casi parada; lo de dentro acaba antes del corte; paneos cortos. |
| Una cosa que desaparece de golpe a mitad de plano. | Que salga del cuadro antes de quitarla. |
| Una mano con solo el dedo corazón levantado. | Cuidado con `dedos`: señalar es `[0, 1, 1, 1]`; míralo siempre en grande. |
| El círculo rojo de `rodea` cortado por el borde. | `rx` de `rodea` más el centro, dentro de x 80 a 944. |
| Una caja abierta que parecía un bloque negro. | Hueco, pared de dentro y tres solapas en grises distintos. |

## 8. Mirar lo que se dibuja

Cada cambio se mira, no se supone:

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2`: una hoja de fotogramas. `node motor/ver.mjs <proyecto> 2.4`: uno grande.
- `PAGINAS=1 node motor/ver.mjs <proyecto> 3.8-4.8 --fps 20`: un tramo, para ver un corte.
- `node motor/revisar.mjs <proyecto>`: las hojas de frases y cortes y los avisos.
- `node estilos/oscuro/muestras.mjs --solo "caja"`: una pieza del kit en grande (los nombres, en `muestras.jpg`).
- El SVG es rápido (unos 100 ms por fotograma): un borrador entero tarda menos de un minuto.

## 9. Cuando el motor no tiene lo que necesitas

- **Si falta una cosa**: se dibuja con las formas base en tu proyecto siguiendo «Cómo se dibuja algo nuevo». Si te
  hace falta algo del ejemplo (teclado, sobre, bandeja de correo, calendario, espejo, cama), copia la función desde
  `ejemplo/correo-madrugada/video/escena/src/objetos.js` a tu `src/` (importa de `./kit.js` en lugar de `./boceto.js`).
- **Si falta un gesto o una pose**: `cabeza({ g: { bi, bo, abre, pup, boca } })` cambia el gesto sin tocar el kit;
  `cuerpo({ pose: { iz: [hombro, codo], de: [hombro, codo], piernas: [iz, de] } })` hace una pose nueva.
- **Si falta un efecto** (humo, agua que cae, chispas): curvas con `K.curva` cuyos puntos salen de `lt`, en gris claro;
  `K.gota` para el agua; `K.rayas` para la velocidad.
- **Si falta algo del motor** (una transición con fundido, otra letra, color de fondo distinto): no se cambia en el
  proyecto a escondidas. Se anota en `notas.md` del proyecto y se propone para el kit, que lo revisa quien mantiene el
  look. El gris y el rojo no se cambian: son el look.
- **Si un tema pide muchos colores** (un mapa de metro, una marca): el look no es para eso; los colores se cuentan con
  grises distintos y rótulos, y lo que importa en rojo. Si aun así no se entiende, elige otro look.
