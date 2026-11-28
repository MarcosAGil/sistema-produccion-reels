# Cosmos

## 1. Qué es

```
┌──────────────────────┐
│ (lo tapa Instagram)  │  y < 330: nada
│   [✓ Etiqueta héroe] │  y 380-480: la etiqueta del remate (una por vídeo)
│       ·   ✦     ·    │  noche #140c3f → #0c0830 → #26103f, neblina violeta, estrellas que parpadean
│    ((  la cosa  ))   │  y 600-1250: la cosa, grande, con halo; lado de noche abajo a la izquierda
│  [píldora]─┘         │  píldoras de color colgando de lo que nombran
│   Tu frase, aquí.    │  y 1300-1420: el subtítulo blanco, la clave en amarillo
└──────────────────────┘
```

Ilustración vectorial plana de divulgación sobre una noche azul y violeta. Formas redondeadas **sin contorno**, rellenos
planos muy saturados, cada cosa con su lado de noche violeta (`#1c1653` al 78 %) y un halo borroso de su color, estrellas
pequeñas que parpadean, capas que se mueven a distinta velocidad y píldoras de colores vivos (`#ff3d6e`, `#3cf2a0`,
`#ffc93b`, `#8d7dff`, `#2f8cff`) con letra blanca Poppins. Todo llega deslizando o saltando con un rebote corto, de uno
en uno, y el remate cae con un latido.

Sale de la ilustración vectorial plana de divulgación científica sobre fondo de noche, medida en el código de una
fuente MIT (`claude-animation-skills`, su skill de vector plano espacial): de ahí vienen el degradado, la neblina, las
estrellas, el lado de noche de los cuerpos, las píldoras y los tiempos. El lenguaje es genérico: no lleva personajes,
logos ni textos de nadie. Vale para cualquier tema, no solo el espacio: una cocina, una app, una cuenta de ahorro.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D.

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo cosmos` crea el proyecto con `video/escena/` (`index.html`, `escena.json`,
  `fonts/` y `src/`, copiados de `estilos/cosmos/motor/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- La plantilla (`src/shots.js`) es UN plano neutro y comentado: el sitio, una mancha azul que llega, una píldora en la
  clave de la frase 1 y la etiqueta héroe en la de la frase 2. Se borra y se escriben los planos del vídeo.
- Los subtítulos los pone la carpeta con `estilos/cosmos/subtitulos.mjs` (`"subtitulos": "cosmos"`). La escena no
  dibuja ninguno. La viñeta y el grano los pone `main.js` encima de todo plano.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `PAGINAS=1`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const L = K.LOOK, f2 = v.frase(2);
export const T = { corte: f2.inicio - 0.22, clave: f2.t('palabra') };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {      // g: el contexto 2D; lt: el segundo en el plano; T0: lo que dura; t: el del vídeo
  const c = K.deriva(lt, T0, K.cam(540, 980, 0.96), K.cam(540, 950, 1.1));
  K.espacio(g, t, { c, brillo: { y: 960 } });                         // el sitio, con la cámara (paralaje)
  K.conCamara(g, c, (g) => K.esfera(g, 540, 960, 260, [L.rosa, '#c42c56']));
  K.pildora(g, 'rótulo', 720, 800, { color: L.verde, p: K.salta(t, T.clave) });   // encima, sin cámara
}

export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio },        // se llama por su nombre: 01-sitio
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta el fotograma en `g` (limpio con `#0c0830`). El mundo va dentro de
  `K.conCamara(g, c, fn)`; los rótulos, fuera, en la pantalla, al lado de lo que nombran: `K.aPantalla(c, x, y)`.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`.
- **Transiciones** (`tr` en el plano de antes): sin `tr`, corte; `'sigue'`, el mismo sitio partido en dos;
  `'fundido'`, 0,3 s; `'zoom'`, el plano nuevo sale de un círculo que crece desde el centro con un aro de luz (0,35 s),
  para «meterse dentro» de algo. Un plano puede llevar `acabado: { vineta, grano }`.
- `src/main.js` e `index.html` no se tocan.

## 3. El lenguaje visual

### Paleta y luz

| Nombre en `LOOK` | Color | Para |
|---|---|---|
| `cielo1` / `fondo` / `cielo3` | `#140c3f` / `#0c0830` / `#26103f` | el degradado de noche (paradas 0, 0,55 y 1) |
| `neblina` | `#3a1f86` al 45 % | la neblina radial del centro (r 1300 px) |
| `noche` | `#1c1653` | LA sombra: el lado de noche de todo, al 78 %. Nunca negro |
| `estrella`, `estrella2`, `destello` | `#6f5fd6`, `#d9d2ff`, `#b9aaff` | las estrellas (60 % violeta) y los destellos de cuatro puntas |
| `rosa`, `verde`, `amarillo`, `violeta`, `azul`, `naranja`, `cian` | `#ff3d6e`, `#3cf2a0`, `#ffc93b`, `#8d7dff`, `#2f8cff`, `#ff7a5c`, `#2fc6c9` | los vivos: píldoras, flechas, lo que la voz marca |
| `cielo`, `hierba`, `arena`, `teja`, `crema`, `rojo`, `madera`, `piedra`, `agua` | `#3aa0ff`, `#3fd28f`, `#f7cf9b`... | los rellenos de las cosas |
| `pieles` | `#ffd2b0`, `#f0b48a`, `#c98a62`, `#8e5a3f` | la piel de las personas |
| `apagado` | `#8f88c4` | lo ya dicho, lo de fondo |

- **Una sola luz para todo el plano:** viene de la derecha y arriba. El lado de noche cae abajo a la izquierda, el
  canto claro arriba a la derecha (`tono(color, 0.42)` al 50 %) y un brillo blando blanco al 16 %.
- Las sombras se oscurecen **hacia el violeta** (`K.tono(c, -k)` mezcla con `#1c1653`), nunca hacia el negro, y las
  luces hacia un blanco cálido (`#fff4e6`).
- Lo importante lleva un **halo** de su color (radio 1,9 veces el suyo, 50 %) y detrás de la cosa principal va una luz
  grande (`espacio(..., { brillo })` o `fondoLuz`): es el «mira aquí» del look.
- Como mucho **cuatro vivos** en un fotograma; uno manda (el de la cosa o el de la héroe).

### Material, trazo y textura

- **Sin contorno.** Ningún `stroke` negro alrededor de nada. Las formas se separan por color y por el lado de noche.
- **Relleno plano** con tres capas: base, lado de noche (`LOOK.luz` = 0,11: el cuerpo corrido un 11 % de su tamaño
  hacia la luz) y canto claro. Todo lo hace `K.cuerpo(g, camino, color, { tam, halo })`.
- **Trazos de luz** solo para lo que señala o une: flechas, órbitas, medidas, de 6 a 14 px, extremo redondo, con
  resplandor de su color (`trazoLuz`). Las medidas, discontinuas (10 18).
- **Esquinas:** todo redondeado (`LOOK.redondeo` 28 px en una caja de 200; las píldoras, 0,36 de su alto).
- **Textura:** ninguna en las cosas. Grano muy fino de 0,035 y viñeta violeta de 0,45 encima de todo (los pone
  `main.js`). Las estrellas parpadean (una de cada cuatro) y los destellos laten.

### Letra

Poppins 700 para rótulos, píldoras, cifras y subtítulos; Poppins 400 para el texto que se escribe en una pantalla.
Frase normal, nunca todo en mayúsculas. Blanca con la sombra violeta de la fuente (`rgba(10,5,40,0.6)`, 14 px, 2 px
abajo). En píldoras claras (verde, amarillo, cian) la letra va oscura (`#0d2a1e`, `#2a1250`). Tamaños: píldora 44 px
(40 como poco), héroe 60, cifra 150 a 220, texto suelto 56.

### Composición

- Una cosa grande en el centro (centro en y 820-1050, de 520 a 900 px de alto) con aire alrededor: el 55-65 % del
  encuadre es noche. Las píldoras cuelgan de su borde, al lado de lo que nombran, nunca encima.
- La etiqueta héroe va arriba (y 380-480), una por vídeo, en el remate. El subtítulo, abajo (y 1300-1420).
- Una serie (planetas, pasos, monedas) se apila o se alinea y llega de uno en uno, alternando el lado.

### Cámara y montaje

- La cámara **nunca está quieta**: deriva de 0,96 a 1,1 de zoom durante el plano (`deriva`). Las capas se mueven menos
  cuanto más lejos: nebulosas 0,1, estrellas 0,15 y 0,35, colinas 0,45 y 0,7, la cosa 1 (`enCapa`).
- **Cómo llegan las cosas:** deslizando de un lado con 40° de giro y back.out 1,25 en 0,34 s (`entrando` con `llega`),
  o creciendo desde su centro con back.out 2,5 en 0,35 s (`creciendo` o el `p` de `salta`). Uno cada 0,29 s
  (`escalon`).
- **El remate:** la cámara late (1,035 en 0,12 s y vuelve con rebote en 0,45 s: `latido` y `conLatido`), salta la
  héroe girada -3° y, si hace falta, un `estallido` o unas `chispas`.
- Cortes en el cambio de frase (la imagen nueva 0,22 s antes que su palabra). Un `'zoom'` o un `'fundido'` como mucho
  en uno de cada tres cortes.

### Personas y objetos

- **Persona** (`persona`): cabeza redonda, torso de cápsula ancha, brazos y piernas de cápsula, ojos de punto, mofletes
  rosas y sonrisa de arco. Ropa de un vivo, pantalón violeta oscuro. De 420 a 700 px de alto para que se vea. Mira hacia
  donde va la acción (`mira`).
- **Objetos:** cuerpos base (esfera, caja en tres cuartos con tapa clara y costado en sombra, cilindro) y cosas de
  modelo (moneda, casa, árbol, nube). Dos o tres detalles, nunca más.
- **Cosas vivas:** `criatura` (mancha que respira con ojos grandes) para células, bichos o ideas; `ojos` para darle cara
  a un objeto cuando la historia lo pide.
- **Pantallas:** el aparato es violeta oscuro (`#2a2366`) y la pantalla emite: degradado azul, halo alrededor, dentro
  tarjetas de colores vivos.

### No igualado

- La letra de la fuente es Poppins 500/600; aquí 700/400, que son las que hay en la carpeta (OFL). Se nota poco.
- La fuente pone el rótulo bajo en y 1408 y la etiqueta héroe en y 250; en un reel eso lo tapa Instagram: el subtítulo
  sube a y 1360 y la héroe baja a y 380 o más.
- Las píldoras de la fuente miden 27 px; aquí 44 px, porque en un móvil se leen a media pantalla.

## 4. Las piezas

`muestras.jpg` las enseña todas con su nombre (`node estilos/cosmos/muestras.mjs`).

| Tipo | Pieza (`kit.js`) | Qué hace |
|---|---|---|
| Números | `LOOK`, `VIVOS`, `vivo(i)` | la paleta y los números del look; el vivo i de la serie |
| Tiempos | `avance`, `salta`, `llega`, `latido`, `flota`, `pulso`, `escalon`, `curva.*` | aparecer, llegar, el remate, flotar |
| Azar y color | `azar`, `al`, `rgba`, `mezcla`, `tono` | con semilla; `tono(c, -k)` es la sombra del look |
| Caminos | `P.circulo`, `elipse`, `rect`, `capsula`, `poligono`, `blando`, `curva`, `mancha`, `arco`, `junta` | las formas base; `blando` redondea cualquier polígono |
| Cámara | `cam`, `deriva`, `entre`, `sacude`, `conLatido`, `conCamara`, `capa`, `enCapa`, `aPantalla` | la cámara y el paralaje |
| Llegar | `entrando`, `creciendo` | deslizar con giro desde un lado; crecer desde el centro |
| Material | `cuerpo`, `dentro`, `halo`, `destello`, `sombraSuelo`, `trazoLuz`, `cono`, `plano` | el relleno del look con su noche, canto, brillo y halo |
| Sitios | `espacio`, `horizonte` (`SUELOS`: violeta, verde, arena, hielo), `interior`, `noche`, `estrellas`, `nebulosas`, `fondoLuz` | los fondos, todos de la misma noche |
| Cuerpos y modelos | `esfera`, `caja`, `cilindro`, `moneda`, `casa`, `arbol`, `nube` | cómo se hace un objeto nuevo |
| Vivos | `criatura`, `ojos` | algo vivo y simpático; una cara para cualquier cosa |
| Personas | `persona` (`POSES_PERSONA`: quieto, anda, saluda, senala, celebra, piensa, sentado, sujeta) | devuelve dónde quedan las manos |
| Pantallas | `movil`, `monitor`, `ventana`, `escribe`, `barra`, `boton`, `icono` (`ICONOS`) | interfaz que emite |
| Rótulos | `texto`, `pildora`, `heroe`, `cifra`, `cuenta`, `numero`, `flecha`, `medida`, `corchete`, `nodo`, `barras`, `anillo`, `bocadillo`, `orbita` | lo que se lee y lo que señala |
| Efectos | `estallido`, `chispas`, `polvo`, `estela`, `pulsoLuz` | el momento: llegar, cumplirse, moverse, emitir |
| Acabado | `acabado` (lo llama `main.js`) | viñeta violeta y grano fino |

## 5. Cómo se dibuja algo nuevo

Ejemplos de cosas que el kit no tiene: una taza de café, una bombilla, un cohete, una planta en maceta, un camión, un
corazón que late, un candado de una cuenta, una gota de agua.

1. **Busca la silueta con formas base.** Mírala de frente o en tres cuartos y descomponla en dos a cinco piezas: una
   taza es `P.rect` (cuerpo) + `P.capsula` curvada o `P.arco` grueso (asa) + `P.elipse` (plato). Una bombilla es
   `P.circulo` + `P.rect` pequeño (casquillo). Un cohete es `P.blando` de cinco puntos (cuerpo) + dos `P.blando` de tres
   (aletas) + `P.circulo` (ventanilla). Una maceta es `caja` o `cilindro` con tres `P.mancha` de hojas.
2. **Dale tamaño:** la cosa principal mide de 520 a 900 px de alto y su centro va en y 820-1050.
3. **Píntala con `K.cuerpo`**, pieza a pieza, de atrás hacia delante, con un relleno de `LOOK` (o un `tono` suyo) y
   `tam` = lo que mide esa pieza. Las piezas que se tocan y son del mismo color, juntas en un solo camino
   (`P.junta(...)`): así el lado de noche es uno. Con `caja: [x, y, an, al]` sale el brillo blando.
4. **Los detalles van dentro** (`detalles: (g) => {...}` o `K.dentro`): las bandas de un cohete, la etiqueta de una lata,
   el agua de una gota. Dos o tres, planos, en otro tono del mismo color o en un vivo.
5. **Si emite o es lo importante, `halo`** (0,4 a 0,6) y una luz grande detrás (`fondoLuz`). Lo que da luz (bombilla,
   pantalla, fuego) además echa un `cono` o un `halo` amarillo sobre lo que tiene cerca.
6. **Si se apoya, `sombraSuelo`** debajo (violeta, nunca negra). Si flota, `K.flota` de 8 a 14 px.
7. **Hazla llegar:** `entrando` con `llega(t, t0)` desde un lado, o `creciendo` con `salta(t, t0)`. Nunca aparece de
   golpe. Si cambia de estado (se llena, se enciende, late), con `avance`, `pulso` o `latido`.
8. **Ponle su píldora** al lado (no encima), colgando de su borde, en su palabra; y, si es un ser vivo o la historia lo
   pide, `K.ojos` encima.
9. **Míralo** con `ver.mjs` junto a `muestras.jpg`: sin contornos, lado de noche abajo a la izquierda, halo, colores de
   la paleta.

Cifras, procesos y pantallas también se construyen así: una cuenta de ahorro es una `cifra` que `cuenta` + `moneda` que
caen en serie + `barras`; un proceso es `nodo` unidos por una `flecha` discontinua; una app es `movil` o `ventana` con
tarjetas `P.rect` de colores, `barra` y `boton` dentro; un mecanismo físico es un corte (`dentro` de un `cilindro` o una
`caja`) con `flecha` de luz que muestran por dónde va.

## 6. Los subtítulos

Los propios del look (`estilos/cosmos/subtitulos.mjs`): una línea Poppins 700 de 62 px, blanca, centrada en y 1360,
con la sombra violeta y un halo oscuro para que se lea sobre un suelo claro. Bloques de hasta 28 letras sin mezclar
frases y sin dejar una palabra corta colgando; el bloque entra entero con un pequeño salto. La palabra clave de la
frase va en amarillo `#ffc93b`. Nada importante en la franja de y 1300 a 1420.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- La noche de tres paradas con neblina y estrellas que parpadean, en todo plano (también dentro de un `interior`, por
  la ventana).
- El lado de noche violeta en cada cosa, todo desde la misma luz (derecha y arriba).
- Ningún contorno ni ninguna sombra negra.
- La cosa principal llenando media pantalla, con halo, en movimiento desde el fotograma 0.
- Las cosas llegan una a una con rebote; el remate, con latido y etiqueta héroe (una por vídeo).
- Lo importante dentro de la zona útil: y 330-1290, y nada a la derecha de x 950 por debajo de y 1050.

### Lo que ya ha fallado

- **Siluetas de varias piezas a cuadros.** El lado de noche se hacía con `evenodd`, y en una nube o una copa de árbol
  (círculos que se pisan) salía un damero. Ahora `cuerpo` recorta la noche en un lienzo aparte; usa `P.junta` sin miedo.
- **Una palabra corta colgando** al final de un subtítulo («Por la tarde llama a»): `bloques` la pasa al siguiente.
- **El halo de la cosa poco visible** sobre la neblina: en la cosa principal, sube `halo` a 0,6 o pon `fondoLuz` detrás.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo. `ver.mjs <proyecto>
  2.4` uno solo, grande.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo, los cortes, las hojas de frases y cortes.
- `node estilos/cosmos/muestras.mjs`: `muestras.jpg` con todas las piezas; `--solo esfera --t 0.5` una en grande.
- Qué mirar: que se vea el lado de noche, que no haya ningún negro, que las píldoras no tapen lo que nombran, que el
  subtítulo se lea y que en cada plano algo se mueva.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.P.*`) y `K.cuerpo` (apartado 5): así queda con el material
del look. Si sirve para otros vídeos, llévalo a `estilos/cosmos/motor/src/` al archivo de su tipo (un objeto a
`figuras.js`, un rótulo a `rotulos.js`, un sitio a `fondos.js`), con un comentario de qué es y sus opciones, añade su
muestra en `muestras/piezas.js`, regenera `muestras.jpg` y apúntalo en el apartado 4. Nunca con nombre de tema.
Si lo que falta es otra técnica (3D de verdad, una textura fotográfica), se anota como hueco aquí y se pregunta antes de
cambiar de motor: este look es plano a propósito.
