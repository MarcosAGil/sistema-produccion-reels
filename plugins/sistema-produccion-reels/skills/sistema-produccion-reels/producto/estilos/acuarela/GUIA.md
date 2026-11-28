# Acuarela

## 1. Qué es

```
┌──────────────────────┐
│  subtítulos a pluma  │  y 318-482: cursiva con cuerpo, 84 px, sobre el papel, sin caja
│  MEDIDA   nota ──┐   │  y 560-760: la medida pequeña y la nota con su guía de pluma
│         ╭────╮   │   │
│         │cosa│ ◄─┘   │  y 700-1300: una sola cosa grande, pintada en aguadas, con margen de papel
│   ~~~~~~╰────╯~~~~~  │  el horizonte de un pincelazo; cielo y suelo que se van al papel
│         papel        │  y 1440 en adelante: papel limpio (lo tapa Instagram)
└──────────────────────┘
```

Una página de cuaderno de campo que se pinta sola. Debajo de todo hay papel de algodón cálido (`#f3ead9`) con fibras y
grano; encima, cada cosa aparece como una mancha de agua que se extiende y luego recibe el pigmento, en tres pasadas
translúcidas al 60 % que se oscurecen donde se cruzan y dejan el borde más oscuro, como al secarse. Debajo de las
manchas, una línea de lápiz fina (2,2 px); al lado, notas en cursiva con una guía de pluma marrón. Paleta corta por
vídeo (de 3 a 5 pigmentos), un solo acento bermellón (`#c8442a`) y la tinta cálida (`#3a2c25`) solo para letras y
líneas. Se mueve despacio: pintar es el movimiento principal y la cámara se acerca o viaja sin golpes.

Sale de la gramática del cuaderno de naturalista y la lámina botánica (un objeto pintado y su nota) y del panorama
pintado seguido. La fuente que se leyó para medirlo es el estilo «watercolor» de lemo-opuscar (solo inspiración visual,
licencia no clara: no se ha copiado ni código ni recursos; todo está escrito desde cero).

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D (`tipo: "escena"`).

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo acuarela` crea el proyecto con `video/escena/` (`index.html`,
  `escena.json`, `fonts/` y `src/`, copiados de `estilos/acuarela/motor/`). Lo que cambies en `video/escena/src/` es
  solo de ese vídeo. Si cambias el kit en `estilos/acuarela/motor/src/`, un proyecto ya creado no se entera: copia
  `src/` otra vez (sin pisar su `shots.js`).
- La plantilla (`src/shots.js`) es NEUTRA: un plano mínimo y comentado (papel, cielo y suelo, una cosa redonda pintada
  capa a capa, su nota con guía y una medida). En cada vídeo se borra y se escriben sus planos.
- Los subtítulos los dibuja la carpeta con `estilos/acuarela/subtitulos.mjs` (`"subtitulos": "acuarela"`). La escena
  no dibuja ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `--borrador`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';
const P = K.LOOK.pig;
const f2 = v.frase(2), corte = f2.inicio - 0.22;          // la imagen nueva llega 0,22 s antes que su palabra
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {                               // g: contexto 2D; lt: segundo en el plano; T0: lo que dura
  K.papel(g);                                                // SIEMPRE lo primero
  const c = K.vaiven(lt, T0, K.cam(540, 1000, 0.92), K.cam(540, 990, 1.25));   // la cámara no frena nunca
  K.conCamara(g, c, (g) => {
    K.horizonte(g, { y: 1280, cielo: P.azul, suelo: P.ocre, u: K.avance(t, -0.6, 1.2) });
    K.florece(g, 540, 1000, 520, { color: P.siena, alfa: 0.22, u: K.tramo(t, -0.3, T0) });   // se extiende todo el plano
    K.taza(g, 540, 1280, 520, { u: K.avance(t, -0.3, 1.6), t });   // se pinta sola; ya ha empezado en el fotograma 0
  });
  K.etiqueta(g, 'recién hecho', 120, 680, K.aPantalla(c, 600, 820), { u: K.avance(t, v.t('café') - 0.22, 0.9) });
}
export const SHOTS = [
  { nombre: 'sitio', start: 0, end: corte, dibuja: sitio, tr: 'barrido' },
  { nombre: 'otro', start: corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta el fotograma. El mundo va dentro de `K.conCamara(g, c, fn)`; las notas, medidas y
  cifras, fuera (en la pantalla, a su tamaño), colocadas con `K.aPantalla(c, x, y)`.
- **Todo sale de `t`.** Cuánto está pintada una cosa es `u = K.avance(t, t0, d)`. El azar, con `semilla`.
- **Transiciones** (`tr` en el plano de antes): `'barrido'` (un filo de pincel ondulado cruza y descubre el plano
  nuevo, 0,55 s), `'niebla'` (la niebla de papel sube, borra y baja, 0,4 + 0,4 s), `'sigue'` (el mismo sitio partido en
  dos) o nada (corte, solo entre dos planos del mismo sitio).
- `src/main.js` e `index.html` no se tocan.

## 3. El lenguaje visual

### Paleta y luz

| Nombre en `LOOK` | Color | Para |
|---|---|---|
| `papel` | `#f3ead9` | el blanco del look: la luz es papel sin pintar; nunca se pinta blanco puro |
| `papel2` | `#e6d8bf` | fibras y bordes del papel |
| `tinta` | `#3a2c25` | letras, cifras, ojos; nunca un relleno |
| `tinta2` | `#7b5a43` | notas a mano y guías de pluma |
| `lapiz` | `#8d867c` | el boceto de debajo |
| `acento` | `#c8442a` | UNA cosa por vídeo: el sello, la palabra clave, la cosa que la voz marca |
| `pig.*` | ocre `#d9a441`, siena `#c06c3c`, rosa `#d98e86`, salvia `#8fae7e`, verde `#4e7c4c`, turquesa `#5f9e98`, azul `#5b87b5`, añil `#3e5b86`, pizarra `#83919d`, lila `#9b86b5`, sombra `#76708c`, pieles `piel` / `piel2` / `piel3`, pelos `pelo` / `pelo2`, gris `#9a958d` | los pigmentos |

- **De 3 a 5 pigmentos por vídeo**, elegidos al principio (`const PALETA = {...}` en `shots.js`) y siempre los
  mismos. Más la tinta, el lápiz y el acento. El acento no pasa del 4 % del fotograma.
- **Más oscuro = más pasadas, no otro color.** La sombra de algo es su mismo pigmento cargado (`K.carga(c, 0.3)`) y
  algo más transparente (alfa 0,35-0,45). Lo lejano, aguado (`K.carga(c, -0.4)`) y más pequeño.
- **La luz viene de arriba a la izquierda**: la zona levantada (`luz: [x, y, r]` en una mancha) arriba a la izquierda;
  la sombra propia (`F.creciente(..., 0.8)`) abajo a la derecha; la sombra de suelo (`K.sombra`), fría (`pig.sombra`
  al 28 %).
- **El color puede ser el dato**: una rampa de 4 a 6 bandas (`K.bandas`, `K.enBandas`), nunca un degradado seguido.
- Cielo y suelo (`K.horizonte`) al 22 % y al 34 %, y se van al papel arriba y abajo: el papel se ve en los márgenes
  (más de un tercio del fotograma).

### Trazo, materiales y textura

- **Mancha** (`K.mancha`): `alfa` 0,6 en 3 pasadas desplazadas (`tiembla` 5 px); borde 2,6 px más cargado; el grano
  del papel asoma (`LOOK.grano` 0,26). Aparece así: el agua se extiende desde `desde` (u 0-0,6) y el pigmento llega
  (u 0,16-1). Se compone en «multiply»: donde se cruzan dos, oscurece, como pigmento transparente.
- **Pincelada** (`K.trazo`): cinta de ancho variable al 62 % con ±22 % de aspereza, de 3 a 9 cerdas más cargadas que
  se cortan, y huecos de pincel seco en la segunda mitad (`seco`). Perfiles: `pincel` (entra con fuerza y se seca),
  `punta`, `igual` (brazos, barras), `hoja`, `tronco`. Se pinta hasta donde diga `u`: es la punta del pincel moviéndose.
- **Lápiz** (`K.lapiz`): 2,2 px de pantalla, al 55 %, dos pasadas que no coinciden, se pasa 10 px del final. Va
  primero, debajo de todo, y se queda.
- **Pluma** (`K.pluma`): 3,4 px, `tinta2`, para guías de notas, flechas finas y marcas de una escala.
- **No hay contornos vectoriales**: el contorno de algo es el borde de su mancha o el lápiz de debajo. Las esquinas de
  `F.rect` son de 18 px.

### Letra

- **Lora** (con remate, 500) para títulos y cifras: `K.titulo` (96 px), `K.cifra` (220 px, con unidad en cursiva y un
  pincelazo de acento debajo).
- **Instrument Serif cursiva** para las notas a mano (`K.nota`, 60 px) y los subtítulos (84 px, engordada con un trazo
  de 2,6 px de la misma tinta). La fuente usaba una
  letra manuscrita; aquí no hay ninguna con licencia OFL en la carpeta, así que la nota es una cursiva de plumilla
  (decisión anotada en «No igualado»).
- **JetBrains Mono** en mayúsculas con 0,2 em de espacio para las medidas (`K.medida`, 44 px: «05 / 12», «LLUVIA AL
  AÑO», «1.250 MM»).
- Todo se escribe de izquierda a derecha (`u`) sobre un halo del color del papel. Números a la española (`K.numero`:
  1.250,5). Las letras están en `motor/fonts/` con su licencia OFL.

### Composición

- Una cosa principal por plano, que llena media pantalla (de 520 a 760 px de alto), en la zona útil (x 60-950, y
  510-1440), con margen de papel alrededor.
- Su nota al lado, a la izquierda o arriba, nunca encima de la cosa; la guía de pluma llega a la parte que nombra.
- El horizonte entre y 1250 y 1320. Lo de abajo de y 1440 es papel o suelo sin nada importante.

### Cámara y montaje

- Una hoja pintada: se corta poco, pero **la cámara no para nunca**. Cada plano lleva `K.vaiven(lt, T, A, B)`: de A a
  B arrancando suave y llegando SIN frenar (con una respiración de zoom de ±1,5 %), con un recorrido claro: de 25 a
  40 % de zoom (de 0,9 a 1,3) y de 100 a 250 px de lado. `K.deriva` (frena al final y deja el último medio segundo
  quieto) queda para un plano corto. Un viaje lateral por un mundo seguido (`K.recorrido`) para una ruta, una línea
  del tiempo o un antes y después; una panorámica vertical para medir algo alto o profundo. Nunca sacude ni tiembla.
- Plano mínimo 1,6 s; pintar una cosa, de 0,8 a 2,2 s; nada quieto más de 1,5 s.

### Movimiento: lo que pasa cuando lo importante ya está pintado

Pintar la cosa principal dura 1 o 2 s; el resto del plano tiene que seguir vivo. Cuatro recursos, para cualquier
tema, y en cada plano van al menos dos:

1. **La mancha que se extiende** (`K.florece(g, x, y, r, { color, alfa, u })`): una aguada detrás de la cosa
   principal que crece de r × 0,25 a r durante todo el plano (`u = K.tramo(t, inicio, fin del plano)`), con borde
   irregular y su corona. Del pigmento de la cosa o del sitio, al 20-30 %. Es el fondo de color de la idea.
2. **El pigmento que entra** (`K.pigmentoEntra(g, x, y, r, { color, t, t0, cada, n, alfa })`): gotas que caen en una
   zona mojada (agua, una pantalla, el hueco de un mecanismo) y se abren una tras otra. Al 20 % como mucho y nunca
   encima de una cara lisa que deba verse limpia (sobre una moneda parecían manchas de suciedad).
3. **La deriva de cámara** (`K.vaiven`), siempre.
4. **Capas que se superponen**: una segunda `florece` de otro pigmento que empieza cuando la voz pasa a otra cosa
   (en el mismo plano: la pared detrás de la persona y luego el ocre detrás del mueble). Donde se cruzan, oscurece.

Con eso la puerta mide de 13 a 24 de movimiento medio (antes, de 7 a 12). La cosa principal ocupa del orden de la mitad
de la zona útil (de 500 a 750 px de alto o de ancho).
- Entre sitios distintos: `barrido` o `niebla`. Sin fundidos entre imágenes que no tienen que ver, sin cortes secos.

### Personas y objetos

- **Personas** (`K.persona`): de frente, 600-700 px de alto. Piernas y brazos de un pincelazo `igual`, cuerpo en
  aguada con su sombra a la derecha, cabeza de aguada de piel con luz, pelo en aguada, ojos de tinta y mejillas rosa.
  Varía la ropa, la piel (`piel`, `piel2`, `piel3`), el peinado y la pose; nunca personajes con nombre ni parecidos.
- **Objetos**: tres valores del mismo pigmento (cara iluminada, cara de frente, cara en sombra), dos o tres detalles,
  su sombra de suelo. Los de `objetos.js` son el modelo.
- **Pantallas e interfaz**: la pantalla es papel con un velo frío; lo de dentro se pinta igual (manchas, notas,
  pinceladas grises como renglones). Un terminal es una ventana de aguada oscura con el texto en papel.

### No igualado

- La letra de las notas: cursiva con remate en lugar de una manuscrita (no hay una OFL en la carpeta).
- La fuente es apaisada y pone los subtítulos abajo; aquí van arriba (y 318-482) porque Instagram tapa por debajo de y
  1440, y la cosa grande va en el centro.
- No hay paralaje de muchas capas ni sprites en caché: se pinta todo en cada fotograma (rinde bien con pocas decenas de
  manchas; un árbol de 60 hojas es lo más caro).
- No hay sonido de pincel: el sonido lo pone la carpeta.

## 4. Las piezas

`muestras.jpg` las enseña todas con su nombre (la hace `node estilos/acuarela/muestras.mjs`).

| Ingrediente | Pieza | Qué hace |
|---|---|---|
| Números | `LOOK`, `TAU`, `ANCHO`, `ALTO` | paleta, pigmentos, opacidad, grosores, letras |
| Tiempos | `avance`, `tramo`, `enSerie`, `curva.*`, `flota`, `pulso`, `balanceo`, `aPaso` | cuánto está pintado algo y en qué orden |
| Azar y color | `azar`, `al`, `ruido`, `rgba`, `mezcla`, `carga`, `enBandas` | todo con semilla |
| Formas base (`K.F`) | `circulo`, `elipse`, `rect`, `poligono`, `hoja`, `franja`, `arco`, `creciente`, `deforma`, `suaviza`, `densa`, `mueve`, `centro`, `caja` | listas de puntos |
| Pincel | `mancha`, `trazo`, `lapiz`, `pluma`, `salpica`, `pinta` | las maneras de poner algo en el papel; `pinta` encadena capas |
| Papel y sitio | `papel`, `lavado`, `horizonte`, `sombra`, `niebla` | la hoja, un cielo y un suelo, la sombra de suelo, la goma |
| Vida del plano | `florece`, `pigmentoEntra` | la mancha que se extiende todo el plano; las gotas de pigmento que entran |
| Texto | `titulo`, `nota`, `medida`, `etiqueta`, `cifra`, `numero` | la capa de anotaciones |
| Personas | `persona`, `cara`, `POSES` (quieto, saluda, señala, brazosArriba, piensa, lleva, anda(fase)) | cualquier persona |
| Objetos modelo | `caja`, `movil`, `ventana`, `documento`, `moneda`, `taza`, `bombilla`, `casa`, `arbol` | cómo se pinta un objeto; devuelven sus puntos |
| Datos y signos | `flecha`, `rodea`, `marca`, `sello`, `barras`, `tarta`, `pasos`, `escala`, `bandas` | flechas, procesos, cifras, el sello |
| Cámara | `cam`, `entre`, `vaiven`, `empuje`, `deriva`, `recorrido`, `conCamara`, `aPantalla` | la cámara (`vaiven` por defecto: no frena) |
| Transiciones | `tr: 'barrido' / 'niebla' / 'sigue'` (en `main.js`) | entre planos |

## 5. Cómo se dibuja algo nuevo

Una bicicleta, un frasco de crema, una nevera, un servidor, una vaca, una factura, un pulmón: nada de eso está en el
kit y todo sale igual. El ejemplo de la última celda de `muestras.jpg` es una botella hecha así.

1. **Busca su silueta en formas base**, de frente o en tres cuartos, a 500-750 px de alto: `F.rect` para una nevera o
   un servidor, `F.poligono` para un frasco o una botella, `F.circulo` para las ruedas de una bicicleta, `F.elipse` y
   `F.hoja` para una vaca o un pulmón. Divídela en 2-5 piezas grandes.
2. **Escribe sus capas en orden**, en una lista para `K.pinta(g, capas, u)`:
   1. `lapiz` por el contorno (recto entre puntos; `suave: true` para curvas).
   2. Las aguadas grandes (`mancha`) de cada pieza, de su pigmento al 50-60 %, con `luz` arriba a la izquierda.
   3. La sombra: el mismo pigmento `K.carga(c, 0.3)` al 35-45 %, en el lado de abajo a la derecha
      (`F.creciente` si es redondo; un `F.poligono` de la mitad derecha si es anguloso).
   4. Dos o tres detalles que lo hacen inconfundible: un `trazo` (un asa, un cable, una costura), una mancha pequeña
      (una etiqueta, un botón, una rueda) o pluma (radios, un logotipo genérico, nunca una marca real).
   5. Si va en el suelo, `K.sombra(g, x, y, ancho)` antes de todo.
3. **Usa la paleta del vídeo**: el objeto se pinta con uno de sus 3-5 pigmentos; el acento solo si es la cosa clave.
4. **Aparece pintándose**: `u = K.avance(t, t0, 1.2)` con `t0` 0,22 s antes de su palabra. Nunca de golpe (salvo el
   sello).
5. **Ponle su nota** con `K.etiqueta` y su guía de pluma a la parte que se nombra; si hay un número de verdad,
   `K.medida` o `K.cifra`.
6. **Míralo** con `ver.mjs` a tamaño grande: el lápiz se ve debajo, los bordes más oscuros, el grano del papel asoma,
   nada de blanco puro, ninguna línea dura alrededor.

Si lo vas a usar en varios planos, hazlo una función `nombre(g, x, y, tam, o)` en el `shots.js` del vídeo que se apoye
en (x, y) y devuelva sus puntos, como las de `objetos.js`.

Para un **sitio** (una cocina, un almacén, un campo): `K.horizonte` con otros pigmentos (una pared de `pig.rosa` y un
suelo de `pig.siena`), dos o tres objetos aguados al fondo más pequeños y claros (`K.carga(c, -0.4)`) y la cosa grande
delante. Para **pantallas o software**: `K.ventana` o `K.movil` con su contenido pintado (notas, pinceladas grises,
una mancha de acento para el botón). Para **cifras**: `K.cifra` grande en su plano, o `K.barras` / `K.tarta` /
`K.bandas` con los valores del guion. Para **procesos**: `K.pasos` o objetos unidos con `K.flecha` en curva.

## 6. Los subtítulos

`subtitulos.mjs`: Instrument Serif cursiva de **84 px con cuerpo** (un trazo de 2,6 px de la misma tinta la engorda:
la cursiva fina de 72 px casi no se leía en el móvil), en tinta oscura `#2a1d17`, sobre un halo de papel ancho y casi
opaco (desenfoque de 12 px, 95 %), centrados en la franja de y 318 a 482, una o dos líneas de 820 px como mucho.

- **Cada palabra aparece entera cuando se oye** (0,05 s antes): la tinta cae y se asienta en 0,1 s (algo de desenfoque
  y transparencia que se van). Nunca de izquierda a derecha: así salían «Cuan», «Escrit» en los fotogramas.
- La palabra clave de cada frase, en bermellón `#c03d24` con un pincelazo debajo que se pinta en 0,3 s, ya leída.
- **Bloques cortos**: cada frase se parte buscando bloques de unas 18 letras (5 palabras como mucho), en la coma si la
  hay, sin acabar un bloque en una palabra corta («y», «de», «el») ni dejar un bloque huérfano de menos de 9 letras
  («y cinco.»). Las dos líneas se parten parejas y la primera no acaba en palabra corta.
- Nada importante del plano en esa franja.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- El papel debajo de todo y visible en los márgenes; nunca blanco puro pintado.
- Cada cosa nueva se ve pintarse: lápiz, agua, pigmento, detalle. Desde el fotograma 0 algo está ya a medio pintar.
- La paleta del vídeo (3-5 pigmentos), la sombra del mismo pigmento y un solo acento.
- Una nota con guía de pluma junto a la cosa clave de cada frase.
- La cosa principal llenando media pantalla, dentro de la zona útil (x 60-950, y 510-1440, nada a la derecha de x 950
  por debajo de y 1050).
- Barrido o niebla entre sitios distintos.

### Lo que ya ha fallado

- **Un cielo y un suelo de borde a borde** llenaban el fotograma de color plano y se perdía el papel: ahora
  `horizonte` funde los dos lavados al papel arriba y abajo (`funde`).
- **La sombra de suelo subía por encima de la base** y, como todo se suma en «multiply», se veía a través de la pared
  de una casa: ahora `sombra` queda casi entera por debajo de (x, y). Lo mismo vale para cualquier mancha: lo que
  esté detrás se transparenta, así que no pongas debajo algo que no deba verse.
- **El lápiz curvado por Catmull-Rom redondeaba las esquinas** de una caja o un papel y se salía del dibujo: ahora va
  recto entre puntos (`suave: true` para curvas).
- **Una opción `undefined` borraba el color de serie** de una nota (salía solo el halo): las piezas de texto ya
  ignoran las opciones sin valor.
- **Cambiar el kit no cambia un proyecto ya creado**: su `video/escena/src/` es una copia.
- El grano del pigmento a 0,34 se veía como puntitos: está a 0,26.
- **Subtítulos en cursiva fina de 72 px escritos letra a letra**: en el móvil no se leían y muchos fotogramas
  enseñaban palabras a medias («Cuan», «Escrit»). Arreglo: 84 px con cuerpo, tinta más oscura, halo más opaco y cada
  palabra entera de una vez (0,1 s); bloques de hasta 5 palabras sin huérfanas.
- **Planos casi quietos** (la puerta medía de 7 a 12 de movimiento medio; los otros looks, de 15 a 35): la cosa se
  pintaba en 1 s y luego solo una deriva de 10 % que frenaba al final, sobre mucho papel vacío. Arreglo: `K.vaiven`
  con 25-40 % de zoom sin frenar, la cosa a media pantalla y `K.florece` / `K.pigmentoEntra` detrás (apartado 3,
  «Movimiento»).
- **Gotas de pigmento encima de una moneda** parecían suciedad: `K.pigmentoEntra` va en zonas mojadas, no sobre caras
  lisas.
- **Una mancha de fondo al 40 %** tapaba el papel y ensuciaba lo de delante: `K.florece` al 20-30 %.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2 --ancho 220`: una hoja de fotogramas. `ver.mjs <proyecto> 2.4`, uno
  grande: ahí se ven el lápiz, los bordes y el grano.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo y los cortes.
- `node motor/render.mjs <proyecto> --borrador`: el clip.
- `node estilos/acuarela/muestras.mjs`: vuelve a hacer `muestras.jpg` cuando cambies o añadas una pieza.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.F.*`) y `K.pinta` (apartado 5): así queda con el material
del look. Si sirve para otros vídeos de temas distintos, llévalo a `estilos/acuarela/motor/src/` (al archivo de su
tipo: `objetos.js`, `datos.js`, `figuras.js`), con un comentario de qué es y sus opciones, añade su muestra en
`muestras.js` y apúntalo en el apartado 4. Nunca con nombre de tema. Si falta otra técnica (un mapa con miles de
manchas que necesitaría caché de sprites, una lámina con relieve), se anota aquí como hueco antes de cambiar de motor.

Huecos conocidos: no hay mapa ni texturas de terreno; no hay animales; las personas son siempre de frente (de perfil
hay que hacerlas en el plano con las mismas capas).
