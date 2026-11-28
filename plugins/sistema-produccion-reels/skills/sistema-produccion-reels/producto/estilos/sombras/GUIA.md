# Sombras

## 1. Qué es

```
┌──────────────────────┐
│ ▓▓ dintel (opcional) │  arriba de y 270: lo tapa Instagram
│  [placa narrador]    │  y 318-482: los subtítulos (placa de laca con filete de oro)
│     [cartel]   ·foco·│  y 510-700: carteles y cifras recortados, junto a lo que nombran
│   ▲▲ lejos (claro)   │  capa prof 1: montes o tejados, claros y borrosos
│  ▓ FIGURA ▓  ▓ obj ▓ │  y 600-1400: la cosa principal, casi negra y calada, delante del foco
│▀▀▀▀ suelo calado ▀▀▀▀│  y 1340-1400: la tira de suelo
└──────────────────────┘
```

Un teatro de sombras dentro del móvil. Una pantalla de tela iluminada por detrás con una sola lámpara cálida (crema
`#ffe7ad` en el foco, ámbar `#f5ae55` alrededor, naranja tostado `#bd5a1e` al borde y casi negro `#2b0e05` en las
esquinas) y, delante, siluetas casi negras (`#150b06`) caladas como encaje: por cada agujero pasa la luz. Lo de atrás
está en capas más claras y borrosas; lo que se mueve tiene remaches y varillas a la vista y tiembla un poco porque lo
sostiene una mano. Un único tinte, bermellón `#e5301c`, brilla como piel teñida en lo que la voz marca.

Sale de mirar el teatro de sombras clásico (marionetas de piel caladas y teñidas, pantalla de algodón, lámpara de
aceite) y las cajas de luz de papel recortado (la escalera de valores por profundidad). Solo inspiración visual: no hay
código ni recursos de ninguna fuente. Cuenta cualquier tema **solo con silueta**, así que todo se dibuja con su perfil
más reconocible.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son
los `SHOTS` de una copia de su motor de canvas 2D (`estilos/sombras/motor/`).

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo sombras` crea el proyecto con `video/escena/` (`index.html`, `escena.json`,
  `fonts/` y `src/`, copiados de `estilos/sombras/motor/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- `src/shots.js` llega con la plantilla neutra: **un solo plano** comentado (pantalla, tres capas, una figura que se
  pega a la tela, un cartel con la palabra clave y la cámara). Se borra y se escriben los planos del guion.
- Los subtítulos los pone la carpeta con `estilos/sombras/subtitulos.mjs` (`"subtitulos": "sombras"`). La escena no
  dibuja ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `PAGINAS=1`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const f2 = v.frase(2);
export const T = { corte: f2.inicio - 0.22, clave: f2.t('palabra') };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {          // g: el contexto 2D; lt: el segundo en el plano; T0: lo que dura; t: el del vídeo
  const c = K.deriva(lt, T0, K.cam(540, 1000, 1), K.cam(560, 970, 1.08));
  K.pantalla(g, t);                                                            // 1. la luz
  K.capa(g, { prof: 0.9, cam: c }, (k) => K.horizonte(k, 1250, { tipo: 'montes' }));   // 2. lo de atrás
  K.capa(g, { prof: 0, cam: c }, (k) => {                                      // 3. lo pegado a la tela
    K.suelo(k, 1380);
    K.persona(k, 400, 1385, 720, { t, gesto: t < T.clave ? 'quieto' : 'senala' });
  });
  K.cartel(g, 'palabra', 740, 640, { p: K.avance(t, T.clave - 0.2) });         // 4. encima, sin cámara
}

export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio, tr: 'apaga' },     // se llama por su nombre: 01-sitio
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** empieza siempre por `K.pantalla(g, t)`. El mundo va dentro de `K.capa(g, { prof, cam },
  fn)`: la capa pone la cámara (con paralaje según `prof`) y recoge los calados. Lo de encima (carteles, cifras,
  rótulos) va fuera de las capas, en la pantalla. `K.aPantalla(c, x, y, prof)` dice dónde cae un punto de la tela.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`.
- `main.js` pone encima de cada plano el acabado del look (`K.acabado`: halo, trama de la tela, viñeta, grano). Un plano
  puede cambiarlo con `acabado: { halo, tela, vineta }`.
- **Transiciones** (`tr` en el plano que se va): sin `tr`, corte (lo normal, un golpe); `'sigue'`, el mismo sitio en
  dos planos; `'apaga'`, la lámpara se apaga en 0,28 s y prende con un fogonazo; `'barre'`, un pilar borroso cruza por
  delante de la cámara (0,5 s); `'fundido'`, 0,3 s (con mesura: el teatro cambia piezas, no funde).
- **Las aperturas** (`video/aperturas/01-algo.js`) cambian el plano 01:
  `import { ... } from '../escena/src/shots.js'; export default (SHOTS) => { SHOTS[0].dibuja = otra; };`.
- `src/main.js`, `index.html` y los archivos del kit no se tocan para un vídeo.

## 3. El lenguaje visual

### Paleta y luz

| `LOOK` | Color | Para |
|---|---|---|
| `centro` | `#ffe7ad` | el foco de la lámpara: lo más claro del fotograma, detrás de lo importante |
| `pantalla` | `#f5ae55` | la tela iluminada (el ámbar que se ve por los calados) |
| `borde` | `#bd5a1e` | la tela lejos del foco |
| `fondo` | `#2b0e05` | esquinas y sala; nunca negro puro |
| `tinta` | `#150b06` | toda silueta pegada a la tela; nunca `#000` |
| `lejos` | `#c9773a` | hacia dónde va una capa lejana (prof 1 = mezcla al 82 %) |
| `acento` | `#e5301c` | el tinte bermellón: lo único vivo del plano |
| `acento2` | `#1d9a86` | jade, solo si la historia tiene dos lados (uno para cada uno) |
| `laca`, `oro` | `#1d0f08`, `#d9a44a` | la placa de los subtítulos |

- **Una sola lámpara.** `K.pantalla(g, t, { x, y, luz, ancho })`: el foco va detrás de la cosa principal (por defecto
  540, 880; entre y 760 y 940). Parpadea solo un 5 % como mucho (`parpadeo`). `luz: 0.45` es de noche: **la noche es
  menos lámpara, nunca azul**. `luz: 1.2` es mediodía o calor. Más luz en un sitio: `K.foco(g, x, y, r, k)`.
- **El tinte** ocupa como mucho un 6 % del fotograma y va en UNA cosa por plano: lo que la voz marca en ese momento
  (un sombrero, una ventana, la barra que gana, una cifra, el botón de una pantalla). Aparece en su palabra.
- **Lo más claro son los agujeros.** Nada es más claro que la tela: las letras se leen porque están recortadas en una
  tabla oscura (`cartel`, `cifra`), no pintadas en claro.

### Trazo, materiales y textura

No hay línea: hay **silueta y calado**.
- **Silueta** (`K.silueta`): piel opaca color `tinta`, de una pieza.
- **Calado** (`K.calar(g, camino, patron, caja, { paso, margen })`): convierte la silueta en encaje. Se deja un **filo
  macizo** de 10 a 16 px (`margen`) y se corta casi toda el área de dentro. `paso` de la celda: de 24 a 64 px (un
  sexto o un quinto de la pieza). Nueve patrones, cada uno con su significado:
  `rombos` (tela, ropa, celosía), `medialunas` (tejas, escamas, faldas), `monedas` (riqueza, adorno), `rendijas`
  (pelo, grietas, hierba, lluvia), `puntos` (metal, aros), `hojas` (copas, follaje), `rayas` (estratos, agua, madera),
  `nubes` (volutas, humo, cielo), `cuadros` (ventanas, rejillas, edificios).
- **Corte** (`K.corte`, 3-4 px): una línea de luz que separa dos piezas que se solapan (el brazo delante del pecho, el
  cajón de la cómoda). Sin él, dos siluetas se funden en una mancha.
- **Tinte** (`K.tinte`): piel teñida, más clara en el centro, con filo oscuro de 2,7 px y un brillo que se derrama.
- **Remache** (`K.remache`, r 6-22 px): anillo de luz con el nudo oscuro: toda articulación lo lleva.
- **Varilla** (`K.varilla`, 3,5 px, alfa 0,8): de la pieza hacia abajo, fuera de la tela. Toda figura que se mueve la
  lleva (la persona, dos; un cartel, dos).
- **Textura:** la trama de la tela (multiply 0,13), manchas de densidad, grano 0,05, viñeta cálida 0,62 y el halo
  (0,22) que se come un poco el borde de la silueta. Lo pone `main.js`.

### Profundidad (capas)

| `prof` | Color | Desenfoque | Paralaje | Para |
|---|---|---|---|---|
| 0 | `tinta` | 0 | 100 % | lo que cuenta: figura, objeto, suelo |
| 0,3-0,5 | marrón | 3-4 px | 80 % | segundo término: colinas, árboles, una fila de cosas |
| 0,8-1 | casi ámbar | 7-9 px | 50-60 % | el fondo: montes, tejados, una ciudad |

Un plano general lleva las tres. Un primer plano, solo la de delante (y quizá una lejana).
**Pegarse y despegarse** (`despega` de `capa`, con `K.pega(t, t0)` y `K.despega(t, t0)`): lo que llega viene grande,
borroso y claro (despega 1) y se enfoca en 0,5 s; lo que se va crece, se emborrona y se apaga en 0,9 s. Es la entrada y
la salida propias del look: nada aparece de golpe ni se escala desde cero.

### Letra

**Lora** 700 (OFL, `motor/fonts/`), con remate: la de los carteles, las cifras y los subtítulos. Siempre recortada en
una tabla oscura (`cartel`, `cifra`) o, si es corta y va sobre el centro claro, de piel (`rotulo`). Cartel de 56 a 72
px; etiqueta, 48; cifra, de 160 a 240; nunca menos de 44. **JetBrains Mono** 500 solo para texto de máquina dentro de
una `interfaz`.

### Personas

Marionetas **de perfil**, siempre: cabeza un 20 % más grande, con un tocado que se reconoce (`pelo`, `mono`,
`sombrero`, `gorra`, `trenza`, `calva`), ojo y oreja calados, cuerpo calado en rombos, brazos de dos piezas con remache
en hombro y codo, piernas que giran en la cadera. Alto de 620 a 860 px si es la cosa principal (pies en y 1340-1400);
la cabeza, con el tocado, nunca por encima de y 500. No cambian de cara: la actitud la dan `cabeza` (+0,12 decisión,
-0,1 duda o pena), `inclina` (+0,2 empuje, prisa) y `gesto` (`quieto`, `senala`, `saluda`, `sostiene`, `ofrece`,
`piensa`, `arriba`, `encoge`, `empuja`), o `paso: K.zancada(t)` para andar. Tiemblan siempre; `fuerza: 2-3` con tensión.
`persona()` devuelve dónde quedan las manos para poner algo en ellas.

### Objetos

De frente o de perfil, el que mejor se reconoce en silueta (una taza de perfil con su asa; un móvil de frente con su
pantalla de luz). Grandes: la cosa principal ocupa la mitad de la zona útil. Cada objeto lleva un calado que dice de
qué está hecho y, si es de vidrio o de pantalla, **el vidrio o la pantalla es un agujero** y lo que hay dentro, sombra.

### Fondos

Mucha tela vacía: el fondo es luz, no decorado. Como mucho una tira de suelo calada (`suelo`) y una o dos filas de
siluetas lejanas (`horizonte`). El sitio del tema se dice con el horizonte (tejados, montes, árboles) y con la luz, no
llenando la tela. El marco del teatro (`marco`) solo para abrir o cerrar («esto es una función»).

### Cámara

Siempre se mueve: `K.deriva` de zoom 1 a 1,06-1,15 o un viaje lateral por una tela ancha (las capas se mueven con
paralaje). En la palabra fuerte, `K.golpe(c, t, t0)`: un zoom de golpe del 12 % que vuelve despacio (es el tambor). Se
empuja sobre el centro del encuadre, nunca sobre un borde. Con zoom, la tela llena siempre la pantalla.

### Transiciones

Corte en la palabra (0,22 s antes). Para cambiar de sitio o de momento: `'apaga'` (la lámpara) o `'barre'` (el pilar).
Dentro de un plano: piezas que se pegan o se despegan, una pieza que se cambia por otra en su varilla, una luz que
prende (`foco` con `pulso`). Nada se deforma ni se estira: las piezas giran en sus remaches, se deslizan o se cambian.

### No igualado

- El teatro clásico tiñe muchas piezas en varios colores; aquí hay **un** tinte (dos como mucho) para que se lea en un
  móvil qué es lo importante.
- El teatro mira en apaisado; aquí todo va en vertical: la lámpara arriba del centro, la figura grande y el suelo abajo.
- La fuente compone la luz por píxel (lámpara × transmisión × tela) en WebGL; aquí es canvas 2D: el foco es un
  degradado, la transmisión son agujeros y el halo, un desenfoque sumado en `screen`.

## 4. Las piezas

`muestras.jpg` las enseña todas con su nombre (`node estilos/sombras/muestras.mjs`).

| Tipo | Pieza | Qué hace |
|---|---|---|
| números | `LOOK` (`base.js`) | paleta, grosores, desenfoque, tela, grano, viñeta, halo, letras |
| luz | `pantalla(g, t, o)` | la tela iluminada: foco, lóbulo, parpadeo; `luz` 0,45 noche, 1,2 día fuerte |
| luz | `foco(g, x, y, r, k)` | otra lámpara que se suma (una idea que prende, algo que se enciende) |
| luz | `acabado`, `apagon`, `fogonazo`, `parpadeo` | el acabado (lo pone `main.js`) y las luces de las transiciones |
| materiales | `capa(g, o, fn)`, `enCapa` | profundidad, paralaje, pegarse y despegarse; recoge los calados |
| materiales | `silueta`, `agujero`, `corte`, `calar` + `PATRONES`, `tinte`, `remache`, `varilla` | de qué está hecho todo |
| personas | `persona(g, x, y, alto, o)` + `GESTOS`, `TOCADOS` | la marioneta articulada de perfil |
| personas | `mano(g, x, y, tam, o)` | una mano grande que entra por un borde: `senala`, `abierta`, `coge` |
| objetos | `caja` | paquete, mueble con cajones, armario o nevera con puerta, caja abierta |
| objetos | `recipiente` | vaso, botella, taza, tarro; vidrio de luz, líquido de sombra o de tinte, `dentro` |
| objetos | `moneda`, `engranaje`, `reloj` | dinero, mecanismo, tiempo |
| objetos | `casa`, `arbol`, `mesa` | sitio, naturaleza, interior |
| pantallas | `movil`, `interfaz` | pantallas de bolsillo y de ordenador: filas, burbujas, texto de máquina, barra |
| efectos | `llama`, `nube` | fuego, humo, tiempo atmosférico (cambiados a mano a 12 por segundo) |
| decorado | `suelo`, `horizonte`, `marco` | tira de suelo, fila de fondo, el teatro |
| texto | `cartel`, `etiqueta`, `cifra`, `rotulo`, `mide` | letras recortadas en tablas; cifras que cuentan |
| señales | `flecha`, `camino`, `barras` | dirección, recorrido o proceso, comparación |
| cámara | `cam`, `deriva`, `entre`, `golpe`, `sacude`, `conCamara`, `aPantalla`, `paralaje` | la cámara |
| tiempo | `avance`, `salta`, `pulso`, `flota`, `escalon`, `curva.*`, `temblor`, `pendulo`, `pega`, `despega`, `zancada`, `vaiven`, `a12` | cómo se mueve el teatro |

## 5. Cómo se dibuja algo nuevo

El kit no tiene bicicletas, ni bombillas, ni gráficos de tarta, ni un camión. Se hacen así:

1. **Busca el perfil que se reconoce a oscuras.** Si solo vieras su sombra, ¿desde dónde lo sabrías? Una bicicleta, de
   lado (dos ruedas y el cuadro); una bombilla, de lado (globo y rosca); un camión, de lado (cabina y caja); un cerebro,
   de lado; una tarta de cifras, de frente. Lo que solo se reconoce por su color o su texto no vale: cámbialo por algo
   que lo signifique (una factura es un papel con renglones y un sello).
2. **Arma la silueta con las formas base** (`K.P.circulo`, `elipse`, `rect`, `poligono`, `curva`, `almendra`, `banda`)
   dentro de una función `(g, x, y, tam, o)`, con todas sus medidas proporcionales a `tam`, y píntala con `K.silueta`.
   Grande: de 400 a 800 px si es la cosa principal.
3. **Cala lo que tiene superficie** con el patrón que diga su material: la caja del camión en `rayas` (tablas), el
   globo de la bombilla como `agujero` entero (es vidrio) con el filamento de silueta dentro, la rueda con radios como
   `agujero`s en almendra (como `engranaje`), la ropa en `rombos`, un tejado en `medialunas`. Deja un filo macizo de
   10 a 16 px y separa las piezas que se solapan con `K.corte`.
4. **Pon los remaches y las varillas** en lo que se mueve: la rueda gira sobre un remache, el pedal también; la varilla
   baja desde el cuerpo. Lo que gira, gira; lo que se dobla, se dobla en un remache; nada se estira.
5. **Un solo tinte, si la voz lo marca:** el filamento que se enciende (`tinte` + `foco` con `pulso`), la porción de la
   tarta que importa, la carga del camión.
6. **Mételo en una capa** (`K.capa(g, { prof: 0, cam: c }, (k) => miCosa(k, ...))`) delante del foco de la lámpara, y
   haz que llegue pegándose (`despega: K.pega(t, t0)`) o en una varilla que se desliza. Tiembla con `K.temblor`.
7. **Míralo** con `ver.mjs` a tamaño de móvil: si a 270 px de ancho no se sabe qué es, el perfil no sirve. Vuelve al 1.

Dos ejemplos más, de temas que no se parecen:
- **Un gráfico de tarta**: un círculo de silueta, cuñas separadas por `corte` de 5 px, cada cuña calada con otro patrón
  (así se distinguen sin colores) y la cuña que importa en `tinte`, que se despega 20 px hacia fuera en su palabra.
- **Un pájaro que migra**: perfil de cuerpo y cola (`curva`), el ala como pieza aparte con remache en el hombro que
  gira con `K.vaiven`, plumas en `medialunas`; la ruta, un `K.camino` de puntadas por montes en dos capas.

## 6. Los subtítulos

Propios (`estilos/sombras/subtitulos.mjs`): la **placa del narrador**. Tabla de laca `#1d0f08` con un filete de oro
`#d9a44a` de 2,5 px, remates en media luna a los lados, un sello bermellón en la esquina y sombra en la tela. Lora 700
de 64 px color crema `#f7e6c2`; la palabra clave de la frase en bermellón claro `#ff7046` con un brillo. De 1 a 4
palabras (24 letras como mucho) por bloque; cada palabra sale cuando se oye y en su sitio de siempre. Centrada en y 400
(de 318 a 482). Es su propio fondo: se lee sobre la tela clara y sobre una silueta. Nada importante en esa franja.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- La lámpara: foco claro detrás de lo importante, bordes tostados y la viñeta cálida. Nunca un fondo liso.
- Todo lo de delante casi negro y **calado**: ninguna silueta grande sin agujeros, filo macizo alrededor.
- Profundidad: al menos dos capas (pegada y lejana) en un plano general; las de atrás más claras y borrosas.
- Remaches y varillas en lo que se mueve, y el temblor de la mano en toda marioneta.
- Un solo tinte, en lo que la voz marca, que aparece en su palabra.
- La cosa principal llenando media pantalla y en movimiento desde el fotograma 0.
- Lo importante dentro de la zona útil: x 60-950, y 510-1440, nada a la derecha de x 950 por debajo de y 1050, y
  nada en la franja de los subtítulos (y 318-482): el tocado de una persona tampoco.

### Lo que ya ha fallado

- **La hoja de muestras repetía fotogramas** de otras piezas: el bucle de vista previa de `main.js` seguía dibujando
  mientras se hacía la captura, y la captura salía antes de que se pintara un fotograma pesado. Se abre la página con
  `?render` y se lee el lienzo con `toDataURL`. Si haces una herramienta que mira la escena, haz lo mismo.
- **La celosía de rombos dejaba la mitad de abajo maciza** (contaba las filas con el paso entero y cada fila mide medio
  paso). Arreglado en `calar`.
- **Texto de una interfaz cortado por la izquierda**: la alineación `center` venía de una pieza anterior en la misma
  capa. Toda pieza que escribe pone su `textAlign`.
- **El sombrero de una persona de 860 px se metía en la placa de subtítulos** con el zoom de la cámara. Persona
  principal de 720 px con los pies en y 1385 y zoom de 1,06 como mucho; con un `golpe` encima, deja 40 px de margen.
- **Un agujero hecho fuera de una capa agujerea la pantalla entera** (sale el negro de la página). Todas las piezas del
  kit se meten solas en una capa (`enCapa`); lo que dibujes a mano con `agujero`, `calar` o `tinte`, dentro de
  `K.capa`.
- **Una capa lejana pierde el tinte** (se tiñe entera de su color de profundidad): el tinte va siempre en la capa 0.
- **Lo pegado que llega con `pega(t, 0)` está invisible en el fotograma 0**: empieza en `pega(t, -0,2)` para que el
  primer fotograma ya enseñe la figura.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 2`: la hoja de fotogramas. `ver.mjs <proyecto> 2.4`: uno grande.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve, los cortes y los avisos.
- `node estilos/sombras/muestras.mjs` rehace `muestras.jpg`; `--solo persona` saca una pieza en grande.
- Al mirar: ¿se reconoce cada cosa solo por su silueta?, ¿hay tres valores (silueta, capa media, tela)?, ¿el tinte está
  en una sola cosa?, ¿se leen los carteles a 270 px de ancho?, ¿algo toca la placa de subtítulos?

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base y los materiales (`K.P.*`, `K.silueta`, `K.calar`, `K.tinte`,
`K.remache`, `K.varilla`) siguiendo el apartado 5: así hereda el look. Si sirve para otros vídeos y no es de un tema,
llévalo al archivo del kit que le toque (`objetos.js`, `senales.js`...) con un comentario de qué es y sus opciones,
añade su muestra a `muestras/piezas.js`, rehaz `muestras.jpg` y apúntalo en el apartado 4. Lo que es de un tema (un
camión con su logo, el decorado de un vídeo) se queda en el proyecto o en `ejemplo/<tema>/`.

Huecos conocidos: no hay luz por píxel ni bloom de verdad (el halo es una aproximación), ni sombras proyectadas entre
capas, ni vista desde detrás de la pantalla (la tramoya con las manos). Si un vídeo lo necesita, se anota aquí y se
pregunta antes de cambiar de motor.
