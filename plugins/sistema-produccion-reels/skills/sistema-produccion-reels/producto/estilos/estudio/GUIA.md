# Estudio

```
┌──────────────────────┐
│ ░░ estudio oscuro ░░ │  un estudio sin esquinas: el fondo se funde con el suelo y hay luz detrás de lo que se ve
│   «Lo que NADIE...»  │  arriba, si hace falta, un titular con una palabra del color de acento
│    ▭▭  ──── 01 Algo  │  en medio, objetos 3D de verdad (materiales, sombra, contraluz), grandes, con su etiqueta
│   ▯▯▮  ──── ×3 más   │  cifras hechas objeto, maniquíes, pantallas que se mueven, caminos de luz
│  [ la  PALABRA  ]    │  subtítulos abajo, 1 a 4 palabras, la clave en una pastilla de acento
└──────────────────────┘
```

**Estudio** es fotografía de catálogo en movimiento: cualquier cosa del mundo hecha objeto 3D realista y puesta en un
estudio oscuro sin esquinas, con una luz principal blanda, dos contraluces que dibujan el borde y reflejos de cajas de
luz. Encima, lo justo escrito a máquina: etiquetas con su línea pegadas a las piezas, cotas, cifras grandes, fichas.
Vale para enseñar un objeto por dentro, comparar cantidades, montar algo, una persona (un maniquí) haciendo algo, una
pantalla que cambia o un proceso que va de un sitio a otro. Abrir un producto en capas (el despiece) es solo una de
las cosas que sabe hacer.

- **Las piezas:** `estilos/estudio/muestras.jpg`, cada una con el nombre de su función.
  `node estilos/estudio/muestras.mjs --solo "<nombre>"` enseña una en grande (los nombres, los de la hoja).
- **El ejemplo:** `estilos/estudio/ejemplo/zapatillas-carbono/` (por qué hay zapatillas prohibidas en las maratones):
  un vídeo entero con voz, hecho con la versión anterior del motor (su `video/escena/src/` es una copia completa, con
  la zapatilla en `zapatilla.js` y sus planos en `shots.js`). Mira su nivel de acabado; sus planos son de su tema y
  no se copian.

Dibuja con three.js (WebGL) en un Chrome sin ventana, a 1080 × 1920, de 40 a 60 ms por fotograma en un Mac.

## Cómo encaja

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo de la carpeta.

1. `node motor/nuevo.mjs "<la idea>" --estilo estudio` crea el proyecto con `video/escena/` (la copia de
   `estilos/estudio/motor/`: `index.html`, `fonts/` y `src/`). La plantilla `src/shots.js` trae UN plano neutro de
   muestra (una pieza sin tema que gira con una etiqueta): bórralo y escribe los tuyos.
2. La voz: con `voz/tiempos.json` hecho, la carpeta sirve `/escena/voz.js`: `import { v } from '/escena/voz.js'`.
3. Los planos van en `video/escena/src/shots.js`. Lo que comparten los planos de un vídeo (la paleta, sus objetos,
   sus colores, los nombres) va en un archivo tuyo, `src/mundo.js`; un objeto nuevo y grande, en el suyo
   (`src/<objeto>.js`). Esos archivos son del proyecto, nunca vuelven al kit.
4. Los subtítulos los pone la carpeta con el aspecto del look (`estilos/estudio/subtitulos.mjs`, porque `guion.json`
   dice `"estilo": "estudio"`). `CAPTIONS` se queda vacío.
5. Revisar, sonar y renderizar como en `METODO.md` (`ver.mjs`, `revisar.mjs`, `sonido.mjs`, `render.mjs`).

### El contrato de `src/shots.js`

```js
import { v } from '/escena/voz.js';
export const CAPTIONS = [];                  // los subtítulos los pone la carpeta
export const FADES = [];                     // casi nunca
const inicio = (n) => v.frase(n).corte;      // un plano empieza 0,22 s antes de su primera palabra

function compara({ makeStage }) {            // el nombre de la función es el nombre del plano
  const scene = makeStage({ paleta: 'noche', tam: 3 });   acento(scene.userData.paleta.acento);
  const c = columnas([0.4, 1], { resalta: 1 }); scene.add(c.grupo);     // lo pesado, aquí
  const cam = camara(30), T = v.frase(2).t('doble') - inicio(2);        // segundos dentro del plano
  return { scene, camera: cam, update(t) {                              // t: segundos dentro del plano
    c.pon(range(t, T - 0.3, T + 0.6));
    const cc = rutaOrbita(t, [[0, { ang: 0.6, elev: 0.2, dist: 11, mira: [0, 1.4, 0] }], [4, { ang: 0.3, elev: 0.25, dist: 9.5, mira: [0, 1.5, 0] }]]);
    pon(cam, cc);
    return { dof: enfoque(cc, [0, 1.4, 0]), dibuja: (g, k) => cifra(g, { x: 540, y: 520, valor: 2, formato: (x) => '×' + Math.round(x), u: range(t, T, T + 0.8) }) };
  } };
}
export const SHOTS = [{ start: 0, end: inicio(2), build: entra }, { start: inicio(2), end: v.duracion, build: compara }];
export const DURATION = v.duracion;
```

- `update(t)` devuelve, todo opcional: `dof` (de `enfoque()`), `bloom` (0,22), `exposure` (1), `vineta` (0,32) y
  `dibuja(g, cam)`, que pinta encima, en el lienzo de 1080 × 1920, etiquetas, cotas, cifras, fichas y titulares.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente: el render dibuja trozos a la vez. El azar, con
  `rng(semilla)`.
- **Lo pesado, en `build`:** objetos, texturas, clones. En `update` solo se mueve y se pinta.
- **El tiempo de la voz:** `v.t('palabra')`, `v.fin('palabra')`, `v.frase(n)` (`inicio`, `fin`, `corte`, `t()`,
  `finDe()`), sin tildes ni signos («4%» es `'4%'` o `'4'`). Mejor dentro de su frase: `v.frase(6).t('media')`.
- **Mismo sitio, sin corte:** si el plano siguiente sigue en el mismo sitio, empieza con la cámara exacta con la que
  acaba este (expórtala: `CAM1_FIN`) y con los objetos igual. Un sitio nuevo es un corte, en su palabra.
- **La apertura** (la segunda idea de hook): `video/aperturas/01-algo.js` cambia `SHOTS[0].build` y acaba donde
  empieza el plano 2. `render.mjs --borrador --apertura 01-algo`.

## El lenguaje visual

### El mundo
- **Un estudio sin esquinas, siempre.** `makeStage()` pone un fondo esférico que se funde con el suelo (más claro
  detrás de lo que se enseña, oscuro hacia arriba y los bordes), un suelo mate, una mancha de luz bajo el objeto y
  niebla suave a lo lejos. Nunca una pared, una habitación, un paisaje o un fondo plano: si el tema pasa en una
  cocina, se trae a la mesa del estudio la taza, no la cocina.
- **Lo que mide lo que enseñas** va en `tam` (en unidades): el estudio escala con él la sombra, la mancha de luz, las
  luces y la niebla. Un móvil, 1,6; una taza, 1,2; una caja de envío, 4 a 5; un maniquí, 18 a 20; una mesa con su
  maniquí, 16.

### Paleta y luz
- **Cinco paletas** (`PALETAS` en `estudio.js`), cada una con su acento:

  | Paleta | Fondo y contraluz | Acento | Para |
  |---|---|---|---|
  | `grafito` | gris carbón, contraluz cálido | `#F08A5D` naranja | lo normal, cualquier tema |
  | `noche` | azul noche, contraluz azul | `#5DB8F0` azul | tecnología, datos, software, deporte |
  | `brasa` | marrón tostado, contraluz ámbar | `#FF7A45` naranja fuego | comida, casa, calor, dinero |
  | `musgo` | verde bosque, contraluz lima | `#9BE15D` lima | naturaleza, salud, ahorro |
  | `hueso` | gris claro, contraluz blanco | `#E8562A` teja | cosmética, comida clara, personas en claro |

  O una propia: `{ centro, borde, suelo, contra, acento }` (el centro, 4 a 8 veces más claro que el borde). **Una
  paleta por vídeo**; como mucho, un plano con otra para un contraste que la voz pide.
- **El acento** es lo que se tiene que mirar: el punto y el número de una etiqueta, la cota, la palabra clave del
  titular y del subtítulo, la columna que gana, el camino, el maniquí protagonista. **Una o dos cosas por plano.**
  Llama a `acento(scene.userData.paleta.acento)` al hacer el estudio y usa ese color en los objetos que lo llevan.
- **El rojo `#ff4d3d`** es solo para lo que está mal o prohibido (un sello «NO», una cifra que baja), una vez por
  plano.
- **La luz es de catálogo y no se toca**: principal arriba a la izquierda (`sol: [-4, 9, 6]`, intensidad 2,4) con
  sombra blanda, dos contraluces del color `contra` (1,5 y 0,7) y un entorno de cajas de luz para los reflejos.
  `luz` (2 a 3) y `contra` (1 a 2,2) se cambian poco; `bloom` 0,22 (hasta 0,35 si algo brilla de verdad).

### Materiales
- **Todo objeto lleva un material de verdad** de `mat` (`materiales.js`): metales (`aluminio`, `titanio`, `acero`,
  `cobre`, `oro`), `plastico(color, brillo)`, `goma`, `mate(color, brillo)` (satinado: lo de casa, los muebles
  lacados, lo que no sabes de qué es), `pintura(color)` (brillante con barniz: una lata, un coche, un electrodoméstico),
  `madera(color)`, `carton(color)`, `ceramica`, `vidrio`, `tela`, `tejido`, `espuma`, `carbono`, `papel`, `liquido`,
  `circuito`, `luz(color)` (lo que brilla por sí solo) y `pantalla(textura)` (una pantalla encendida).
- **Nunca un color plano sin luz** (`MeshBasicMaterial`) en un objeto: sale de plantilla. Lo plano es solo para el
  interior de un corte.
- **Colores de objeto:** de verdad y saturados con medida. Lo de fondo, grises cálidos (`0x8e959f`, `0x3a3f48`) o
  el tono neutro del objeto real; lo importante, el acento. Un objeto pequeño muy oscuro sobre `grafito` se pierde:
  súbele el tono o usa `noche` o `hueso`.
- **Detalle:** bisel en las placas (0,01 a 0,08), textura donde la tiene la cosa real (vetas, cartón, tejido,
  cepillado), piezas pequeñas que dicen qué es (las teclas del portátil, la cinta de la caja, el borde de la moneda).

### Letra
- **Inter Tight** 700/800 para titulares, cifras, nombres de etiqueta y subtítulos; **Inter** 500/600 para texto de
  interfaz; **JetBrains Mono** 500 (`Mono`) para números de etiqueta, notas, rótulos y terminales. Ya están en
  `motor/fonts/` (OFL).
- **Tamaños mínimos** a 1080 de ancho: titular 84 a 110 px, cifra 140 a 220 px, nombre de etiqueta 46 px, nota y
  rótulo 27 a 30 px (siempre en mayúsculas de máquina o en gris), texto de interfaz dentro de una pantalla 48 px o
  más con la cámara cerca.
- **Texto blanco `#f3f1ed`** con sombra; gris `#9aa0a8` para lo secundario. Sobre algo claro, con tarjeta oscura
  (`rgba(9,11,15,0.6)`): `etiqueta` y `ficha` ya la llevan.

### Personas
- **Un maniquí** (`figuras.js`): articulado, liso, satinado, sin cara ni ropa. Es «alguien», cualquiera, y se lee
  por la postura. Mide 17,5 (una persona de 1,75 m) y se pone en las mismas unidades que los objetos (una taza en su
  mano mide lo que mide).
- **Color:** `0xe2d6c6` (marfil) para la gente; el acento para el protagonista o la persona de la que se habla. Dos
  grupos que se comparan: marfil y acento, nunca cinco colores.
- **Posturas:** `POSES` (`pie`, `firme`, `senalar`, `pensar`, `coger`, `mirarMano`, `celebrar`, `saludar`, `dudar`,
  `cansado`, `sentado`, `teclear`), `mezclaPoses(a, b, u)` para pasar de una a otra en 0,4 a 0,7 s y `andar(fase)`.
  Un gesto por frase; nunca quieto del todo más de 1,5 s (gira la cabeza, cambia el peso, mezcla con otra postura al
  10 %).

### Objetos
- **Grandes y solos:** lo principal llena media pantalla o más. Dos o tres objetos para comparar, como mucho cinco
  pequeños en fila (`fila()` y `pedestal()`).
- **Proporciones reales** (1 unidad = 10 cm): móvil 0,72 × 1,5; portátil 3,1 × 2,15; taza 0,8 de alto; caja de
  envío 4 × 3 × 2,6; moneda de radio 0,12; mesa 7,5 de alto; silla con asiento a 4,6. Si escalas algo para que se
  vea (una moneda × 3), que sea a la vista, no mezclado con otro objeto a su tamaño real.
- **Las cifras también son objetos:** `columnas` (comparar cantidades), `rejilla` (una parte de un todo: 37 de cada
  100), `anillo` (un porcentaje, un progreso), `monedas` (dinero que crece). La cifra exacta va encima con `cifra()`.

### Cámara
- **De producto:** `camara(30)` (fov 24 a 34; 24 para macro), siempre mirando a y 800 de la pantalla para dejar sitio
  a los subtítulos. Gira despacio alrededor (`rutaOrbita`, 0,2 a 0,4 radianes por plano), entra a lo que se nombra y
  se aleja para el conjunto. `elev` 0,1 a 0,5 (un maniquí, 0,08 a 0,15: a la altura del pecho).
- **Nunca tiembla ni deriva sola.** El único golpe es `empujon()` en un choque o un encaje.
- **Distancias de partida** (fov 30, en vertical se ven unos 17° de ancho): móvil, 5 a 6; taza, 4,5; portátil, 9 a
  12; caja de envío, 15 a 21; columnas de 3 de alto, 12 a 16; un maniquí entero, 45 a 50; tres maniquíes en fila,
  70 a 75; maniquí sentado a una mesa, 40.
- **Desenfoque poco:** `enfoque(cc, punto, 0.0005 a 0.0012)`; macro con `macro(punto, { dist })`.

### Transiciones
- **Corte seco** a un sitio nuevo en su palabra (el plano empieza en `v.frase(n).corte`).
- **Dentro del mismo sitio, la cámara se mueve** y los objetos cambian (se abren, crecen, se van).
- **Fundido a negro, casi nunca.** Antes de un corte todo ha acabado: ningún brillo, sello ni latido cruza el corte.

### Efectos
- Pocos y con sentido: `flecha()` para una fuerza o lo que sube y baja, `onda()` en el suelo cuando algo cae o
  encaja, `brillo()` sobre lo que se nombra, `polvo()` en un golpe, `camino()` para lo que viaja o un proceso.

## Las piezas (`motor/src/`)

**El estudio y el render**

| Archivo | Qué hay |
|---|---|
| `estudio.js` | `makeStage({ paleta, tam, suelo, foco, luz, sol, contra, niebla })`, `PALETAS`, `sombras(grupo)`. `scene.userData`: `key`, `rim`, `fondo`, `paleta`, `suelo`, `mancha`. |
| `main.js` | El render (sombras VSM, recortes, desenfoque, brillo, viñeta, grano) y `window.renderAt(t)`. No se toca. |
| `camaras.js` | `camara(fov)`, `pon(cam, c)`, `orbita({ ang, elev, dist, mira })` (ang 0: de frente, en +z), `rutaOrbita(t, claves)`, `ruta`, `mezcla`, `giratoria`, `macro`, `enfoque`, `empujon`. |
| `anim.js` | `range`, `smooth`, `easeOut`, `easeIn`, `easeInOut`, `backOut`, `pulse`, `kf`, `curva`, `rng(semilla)`. |

**Formas, materiales y texturas**

| Archivo | Qué hay |
|---|---|
| `formas.js` | `placa(forma, grosor, mat)` (un contorno con grosor), `torno(perfil, mat)` (lo que gira), `loft(secciones, mat)` (secciones que se unen), `tubo(puntos, r, mat)` (cables, asas, muelles), `silueta(puntos)`, `rectRedondo`, `encoger`, `deformar(objeto, fn)`, `muestrear`, `espiral()`. |
| `materiales.js` | `mat.*` (lista en «Materiales»). Cada llamada da un material nuevo. |
| `texturas.js` | Texturas de canvas: `ruido`, `carbono`, `espuma`, `punto`, `dibujoSuela`, `circuito`, `cepillado`, `veta`, `carton`, `lienzo(w, h, dibuja)` y `rotulo(lineas)` (texto impreso en una pieza). |

**Lo que se enseña**

| Archivo | Qué hay |
|---|---|
| `objetos.js` | Modelos de objetos de todos los días, hechos con las formas: `movil()` (por capas, con anclas), `pila()` (capas concéntricas), `portatil({ pantalla })` con `.abrir(u)`, `caja({ rotulo })` con `.abrir(u)`, `moneda()`, `monedas(n)` con `.pon(cuantas)`, `taza()`, `mesa()`, `silla()`. Son modelo de cómo se construye uno nuevo. |
| `figuras.js` | `maniqui({ alto, color })` con `.pon(postura)`, `.punto('manoD')`, `.agarrar(objeto, 'manoD')`, `.partes`; `POSES`, `mezclaPoses`, `andar(fase)`. |
| `interfaz.js` | `pantallaViva(w, h, dibuja(g, t, w, h))` con `.pon(t)` y `.textura`; `ui.fondo`, `ui.barra`, `ui.tarjeta`, `ui.boton`, `ui.terminal`, `ui.grafica`, `ui.aviso`, `ui.puntero`, `ui.texto`; `TEMAS` (oscuro, claro). |
| `datos.js` | `columnas(valores, { resalta })` con `.pon(u)` y `.cima(i)`, `rejilla(cols, filas, { cuantos })` con `.pon(u)`, `anillo({ radio })` con `.pon(fraccion)`. |
| `procesos.js` | `camino(puntos, { discontinuo, flecha })` con `.pon(u)` y `.curva`, `recorrer(objeto, curva, u)`, `curva(puntos)`, `estaciones(n)` con `.sitios` y `.aparecer(u)`. |
| `capas.js` | El despiece: `despiece()`, `z.pieza(nombre, malla, { abre, gira, interior })`, `z.abrir(u)`, `z.montar(u)`, `z.mover`, `z.resaltar`, `z.fantasma`, `z.punto`, `z.centro`, `z.repartir`; `radial(z)`. Sirve para abrir algo en capas y para montarlo (un mueble, un bocadillo, una pila de papeles). |
| `cortes.js` | `corte(objeto, { quita, colores })` con `.pon(d)`: el interior macizo y rayado; `fila(objetos)`, `pedestal(radio, alto)`. |
| `efectos.js` | `flecha()`, `onda()`, `brillo()`, `polvo()`, cada uno con su `.pon(...)` desde `t`. |

**Lo que se escribe encima** (`etiquetas.js`, en el lienzo de 1080 × 1920)

`etiqueta(g, cam, { ancla, x, y, lado, n, titulo, nota, u })` (punto, línea con codo y tarjeta), `columna(g, cam,
lista)` (varias sin pisarse, numeradas), `cota(g, cam, { a, b, texto })`, `cifra(g, { valor, desde, formato, unidad })`,
`barra(g, { valor, texto, nota })`, `ficha(g, { titulo, valor, nota })`, `titular(g, { texto, clave })`, `sello(g, {
texto })`, `aro(g, cam, { ancla })`, `rotulo(g, { texto, sub })`, `proyecta(cam, punto)`, `acento(color)`. Todo entra
con `u` de 0 a 1, sin saltos, y va pegado a su pieza (el ancla se proyecta cada fotograma).

## Cómo se dibuja algo nuevo

El kit no tiene tu tema y no hace falta. Una bicicleta, un frasco de crema, un grifo, un cajero automático, una
planta, un bocadillo, un servidor, un paquete de arroz o un coche se hacen igual:

1. **Qué es, a qué se parece y cuánto mide.** Piensa en la cosa real (con una foto delante, si puedes): su silueta,
   sus proporciones, sus materiales y dos o tres detalles que la hacen reconocible (el tapón del frasco y su etiqueta;
   las ruedas, el cuadro y el sillín de la bici; la pantalla y la ranura del cajero). Apunta sus medidas en unidades
   de 10 cm. Sin logos ni marcas reales.
2. **Pártela en formas base.** Lo que gira, con `torno` (frasco, vaso, rueda, tapón, maceta, lata, bombilla); lo plano
   con contorno, con `placa` (tablero, pantalla, galleta, tarjeta, puerta); lo que cambia de sección, con `loft` (un
   asiento, un casco, una botella de forma rara); lo alargado, con `tubo` (manillar, cable, asa, tallo, manguera).
   Lo que se dobla, con `deformar`. Muchas cosas son una caja con bisel y dos detalles.
3. **Dale su material.** El de la cosa real: `vidrio` para el frasco, `pintura` para el cuadro, `goma` para la rueda,
   `madera` para la tabla, `mate` cuando no lo sabes. Si su superficie tiene dibujo (una etiqueta, un teclado, una
   pantalla), píntalo con `lienzo()` o `pantallaViva()` y ponlo como `map`. Nunca un color plano.
4. **Móntala en un grupo** con su base en y = 0 y centrada en x y z, con `sombras(grupo)`. Si se tiene que abrir,
   cortar o montar, haz cada parte con `z.pieza()` de `despiece()` y guarda sus anclas para las etiquetas
   (`z.anclas = { tapa: ['tapa', [x, y, z]] }`). Si se mueve (una rueda, una puerta, una tapa), deja su pivote en un
   `THREE.Group` en la bisagra, como la tapa de `portatil()` o las solapas de `caja()`.
5. **Ponle el estudio a su medida:** `makeStage({ paleta, tam })` con `tam` igual a lo que mide, y una cámara de las
   distancias de partida (la que más se le parezca por tamaño).
6. **Míralo cerrado, en su mejor ángulo y en movimiento** antes de hacer los planos: `node motor/ver.mjs <proyecto>
   0.5`. Si parece un juguete o no se reconoce, le falta bisel, textura, detalle o proporción. Si se pierde en el
   fondo, sube su tono o cambia de paleta.
7. **Que haga algo en cada frase:** se abre, gira, crece, se llena, se corta, cae, recorre un camino, una persona lo
   coge. Elige la habilidad del kit que mejor lo cuente:

   | Lo que dice la voz | Lo que se ve |
   |---|---|
   | «por dentro tiene...» | `despiece()` que se abre con `columna` de etiquetas, o `corte()` |
   | «esto es más que esto» | `columnas`, o dos objetos en `pedestal` con `ficha` debajo |
   | «una parte de todo» | `rejilla` con `cuantos`, o `anillo` |
   | «se monta, se arma» | `despiece()` con `z.montar(u, { encaja: true })` y `onda()` |
   | «va de aquí a allí», «primero, luego» | `estaciones` + `camino` + `recorrer` |
   | «la gente hace...» | `maniqui` con una postura por frase y `mezclaPoses` |
   | «en la pantalla aparece...» | `pantallaViva` en un `portatil` o un móvil, con `ui.*` |
   | «mide», «pesa», «dura» | `cota` o `cifra` grande junto al objeto |
   | «está mal», «prohibido» | `sello` rojo, una vez |

8. **Una persona con un objeto:** el objeto a escala real con el maniquí (los dos en unidades de 10 cm), y
   `p.agarrar(objeto, 'manoD')` para que vaya en su mano. Para una escena de casa u oficina, trae solo los muebles
   que la cuentan (`mesa`, `silla`) al estudio: nada de paredes.
9. **Si un objeto se repite en varios vídeos** y está hecho con las formas base, propón llevarlo al kit (a
   `objetos.js`) en el informe; no lo metas tú desde un proyecto.

## Los subtítulos

Los pone la carpeta con `estilos/estudio/subtitulos.mjs`: Inter Tight 800 a 78 px, blancos, centrados en y 1318 (de
1228 a 1408, ancho 820), de 1 a 4 palabras, cada palabra sube un poco al decirse y la palabra clave de la frase va
en una pastilla del color de acento (`#F08A5D`). En esa franja no se dibuja nada importante; por eso `camara()` mira
a y 800.

## La pantalla

- **Lo que se lee**, entre y 300 y 1220, de x 60 a 940. Instagram tapa por encima de 270, por debajo de 1440 y la
  columna de botones (x > 950 desde y 1050).
- **El titular**, de y 300 a 620; las etiquetas, a un lado del objeto (x 600 a 700 si el objeto está en el centro);
  la ficha y la barra, de y 950 a 1210.
- **Grande:** la cosa principal ocupa media pantalla o más.

## Lo que no puede faltar

- **El hook se mueve desde el fotograma 0** y lo principal está en su mejor momento (cayendo, abriéndose, pasando,
  llenándose).
- **Cada frase hace algo con un objeto.** Una pieza quieta con texto es una diapositiva.
- **Lo que la voz nombra llega en su palabra y se queda** al menos medio segundo quieto (la etiqueta, la cifra).
- **Etiquetas cortas:** un nombre de 1 a 3 palabras y, si hace falta, una nota de máquina. Datos solo si son de verdad
  y con fuente en `idea.md`.
- **Materiales de verdad, sombra y contraluz** en todo lo 3D. **El estudio sin esquinas** en todos los planos.
- **Antes de un corte, todo ha acabado.** **El último plano acaba como empieza el primero** (bucle).
- **Variedad:** dos vídeos de temas distintos no repiten escenas; dentro de un vídeo, mezcla al menos dos clases de
  pieza (un objeto y un maniquí, unas columnas y una pantalla).

## Lo que ya ha fallado (y cómo se arregló)

- **Una mancha blanca enorme detrás del objeto** con la cámara baja: el barniz del suelo reflejaba la luz principal.
  El suelo y las peanas van sin barniz (`clearcoat: 0`). No se lo vuelvas a poner.
- **El suelo lleno de manchas oscuras** con un maniquí o una escena grande (cámara a 50): la profundidad perdía
  precisión con el plano cercano a 0,02 y el desenfoque manchaba. `pon()` ya ajusta el cercano y el lejano a la
  distancia; si haces tu propia cámara, pásala por `pon()`.
- **El corte enseñaba las caras de dentro de otras capas:** las tapas van con stencil en el plano del corte; el render
  necesita su `stencilBuffer` (ya está en `main.js`). `colores: { pieza: null }` corta sin rellenar.
- **Las piezas fantasma no se volvían transparentes:** cambiar `transparent` exige `material.needsUpdate`
  (`resaltar` ya lo hace).
- **Texto blanco ilegible sobre una pieza clara:** las etiquetas llevan tarjeta oscura (`fondo: true`).
- **Lo principal tapado por los subtítulos:** por eso `camara()` mira a y 800.
- **Una capa abierta por debajo del suelo:** los `abre`, positivos.
- **Un loft vacío o del revés:** `loft(..., { girar: true })`, o material `DoubleSide`.
- **Un plano vacío al empezar** (los objetos salían en su palabra, un segundo tarde): lo que llena el plano empieza en
  el corte; lo que se nombra solo se resalta en su palabra.
- **Una comparación de lado a lado no cabe en 9:16** (dos objetos largos): mejor uno delante y otro detrás, o uno y
  sus cifras arriba.
- **La cámara llegaba y se pasaba de largo:** `rutaOrbita` pasa por las claves sin pararse; pon una clave antes para
  que frene y otra después casi igual para que se quede.
- **Tres maniquíes en fila cortados por los lados:** en vertical se ven 17° de ancho; a 6 de separación, la cámara a
  70 o más.
- **Brazos del maniquí por encima de la mesa al teclear:** hombro + codo deben sumar unos 90° para que el antebrazo
  quede horizontal (`teclear`: 18 y 70).
- **Un bucle que sigue moviéndose al cortar** (un ciclo de andar): `revisar.mjs` lo marca. Frena la fase en el último
  medio segundo y deja una pose quieta.

## Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2 --ancho 300`: la hoja del clip; `ver.mjs <proyecto> 2.4`, un
  fotograma grande; `planos`, `frase 3`, `palabra columnas`, `corte 2`; `--apertura 01-algo` para la otra entrada.
- `node motor/revisar.mjs <proyecto>`: hojas de frases y cortes, y avisos (lo que tapa Instagram, lo quieto).
- `node estilos/estudio/muestras.mjs --solo "<pieza>" --salida <carpeta>`: una pieza del kit en grande.
- Ábrelo siempre. Busca: ¿se reconoce lo que es?, ¿tiene sombra y borde de luz?, ¿lo principal llena media
  pantalla?, ¿hay algo en la franja de los subtítulos?, ¿el acento está en una o dos cosas?

## Cuando el motor no tiene lo que necesitas

1. **Primero, con lo que hay:** casi todo objeto sale de `placa`, `torno`, `loft` y `tubo` con un material de `mat`
   (mira «Cómo se dibuja algo nuevo»). Una textura que falta (piel de naranja, tela vaquera, asfalto) se pinta con
   `lienzo()` en el proyecto.
2. **Lo que es de tu vídeo va en tu proyecto:** `src/<objeto>.js` o `src/mundo.js`. Nunca se edita
   `estilos/estudio/motor/` desde un vídeo.
3. **Si falta un ingrediente** (algo que servirá para muchos temas: una postura nueva, un material, una forma de
   cifra), hazlo en el proyecto, úsalo y propón en el informe llevarlo al kit, con su muestra en `muestras/piezas.js`.
4. **three.js 0.169 está en `estilos/kit/node_modules`** (con sus `addons`): se importa como `three` y
   `three/addons/...`. No se instala nada más; lo que haga falta, se escribe a mano.
5. **Lo que este look no hace bien** (paisajes, ciudades, caras con emoción, multitudes): dilo y propón otro look del
   catálogo antes de forzarlo.

## Mesa de montaje

Usa despiece de capas.js con abre local para cada componente. Conserva una única malla por pieza.
Con cicloMontaje(z, t, [0.2, 1.4, 2.2, 3.4], { encaja: true }) abre, detén e invierte el recorrido.
Los tiempos están en segundos. Asigna el giro en la pieza y la órbita en la cámara.
Durante la pausa coloca las etiquetas desde el ancla proyectada. Si dos etiquetas se cruzan, alterna su entrada.
Compara el centro de cada pieza antes de abrir y al terminar el cierre.
