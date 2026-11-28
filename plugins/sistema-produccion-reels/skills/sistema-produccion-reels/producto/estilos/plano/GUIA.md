# Plano

## 1. Qué es

```
┌──────────────────────┐
│ ┌──┬───────────────┐ │  y 320-480: la nota (subtítulos del look): caja azul, doble filete, letra de un trazo
│ └1 ┴───────────────┘ │
│        LLAMADA ──╮   │  notas y globos en el aire que deja la figura (nada importante por encima de y 620)
│   ┆   ╱▔▔▔╲      ①   │
│   ┆  ▕ la  ▏ ─┼─     │  la cosa, de 45 a 60 % del ancho, dibujada en orden de delineante
│   ┆   ╲cosa╱   cota  │
│  ├──── 280 ────┤     │
│  FIG. 1              │  y 1300-1430: número de figura y su título (nunca a la derecha de x 950)
│ ┌AHORRO────┬A-01──┐ │  y 1500-1840: el pie de la lámina (cajetín de una fila y escala), decorado que tapa Instagram
└──────────────────────┘  azul de Prusia irregular con pliegues; la hoja cubre siempre la pantalla entera
```

Un plano de cianotipo que se dibuja solo: línea técnica blanca azulada `#E7F0F9` sobre un azul de Prusia que no es
plano (del `#122D66` hondo al `#2D5CAA` lavado, con fibras, motas, rayas del baño y pliegues). Todo se explica como si
fuera su plano: ejes, contornos, rayado de sección, cotas, globos numerados, número de figura. Solo azul y blanco, más
un color que no es azul (el rojo de un sello de goma, `#E2483A`) una vez por vídeo como mucho. Se mueve como dibuja un
delineante: cada cosa entra con la pluma encendida en la punta, en doses, y la cámara lee la hoja como un ojo.

Sale de una referencia de plano azul (cianotipo, dibujos de patente, planos de ingeniería animados). Solo se tomó el
tipo de imagen; el código y la letra son nuestros. Vale para cualquier tema: un objeto de casa, una persona, una
pantalla, una cifra, un líquido o un proceso se dibujan como su plano.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D (`estilos/plano/motor/`).

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo plano` crea el proyecto con `video/escena/` (`index.html`, `escena.json`,
  `fonts/` y `src/`, copiados de `estilos/plano/motor/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
  Si el kit del look cambia después, se copian sus `src/*.js` (todos menos `shots.js`) encima de los del proyecto.
- Los subtítulos son los del look (`estilos/plano/subtitulos.mjs`, `"subtitulos": "plano"`). La escena no dibuja
  ninguno: deja libre la franja de y 318 a 482.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `PAGINAS=1`.
- La plantilla (`motor/src/shots.js`) es UN plano neutro y comentado: una pieza cualquiera (una caja con un cilindro)
  dibujada en orden de delineante, que se despieza con la frase 2. Se borra en cada vídeo.

### Qué manda: `METODO.md` o este look

`METODO.md` y `guia/dibujar.md` valen para todos los looks; este look cambia algunas de sus reglas. Cuando choquen,
**manda esta guía**:

| De `METODO.md` / `dibujar.md` | En este look |
|---|---|
| Guion, tiempos, voz, palabra clave, una idea por plano, revisar con `ver.mjs` y `revisar.mjs` | **Valen tal cual.** |
| «No cortar si se sigue con la misma cosa» | Vale, con la regla de «Corte o cámara» (sección 3). |
| «Con color: colores vivos», «con luz y volumen: brillos, sombras» | **No.** Solo azul y blanco, sin sombreado 3D: el volumen sale de la isométrica, el rayado y el velo `tinte`. |
| «Cada cosa real se reconoce como la de verdad, con sus materiales» | Se reconoce por su **forma**, su vista de plano y su **rayado de material** (`K.material`), y lleva siempre una llamada con su nombre si puede confundirse con otra. |
| «La cámara nunca deriva sola» (`dibujar.md`) | **No.** Aquí la cámara siempre deriva un poco (`K.deriva`): es el ojo que lee la hoja. |
| Fundidos (`tr: 'fundido'` existe en `main.js`) | Existe, pero **este look no lo usa**: corte en tiempo fuerte o el número de figura que se reescribe. |

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';
const f2 = v.frase(2);
export const DURATION = v.duracion;
const CORTE = f2.inicio - 0.22;

function uno(g, lt, T0, t) {            // g: el contexto 2D; lt: segundo en el plano; T0: lo que dura; t: el del vídeo
  const c = K.sitio(K.deriva(lt, T0, K.cam(540, 1000, 1.0), K.cam(530, 990, 1.1)), 'noroeste');  // la cámara, en su sitio
  K.fondo(g, c);                                                             // 1. la hoja, con la cámara
  K.conCamara(g, c, (g) => {                                                 // 2. lo dibujado, en la hoja
    K.forma(g, K.P.circulo(540, 1000, 260), { u: K.de(t, -0.4, 0.6) });     //    sólido: papel + contorno
    K.cota(g, [280, 1300], [800, 1300], { texto: '520', u: K.de(t, 0.6, 1.2) });
    K.pieDeLamina(g, { titulo: 'LO QUE SEA', u: K.de(t, 0.5, 1.5) });       //    el pie de la lámina (decorado)
  });
  K.acabado(g, t);                                                           // 3. luz, viñeta y grano
}
function dos(g, lt, T0, t) {
  const t0 = CORTE - 0.5;                // tras un corte, lo nuevo empieza ANTES del corte: el primer fotograma no sale vacío
  const c = K.sitio(K.deriva(lt, T0, K.cam(540, 1000, 1.05), K.cam(545, 990, 1.12)), 'sureste');  // otro sitio
  ...
}
export const SHOTS = [
  { nombre: 'uno', start: 0, end: CORTE, dibuja: uno },
  { nombre: 'dos', start: CORTE, end: DURATION + 1, dibuja: dos },
];
```

- **`dibuja(g, lt, T, t)`**: primero `K.fondo(g, c)`, luego todo lo dibujado dentro de `K.conCamara(g, c, fn)` (en
  unidades de la hoja: la hoja y el dibujo se mueven juntos), y al final `K.acabado(g, t)`.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`.
- **Lo que se dibuja lleva `u` de 0 a 1.** Hay dos formas de decirlo y **no se mezclan**:
  - **`K.de(t, DESDE, HASTA)`**: los dos son segundos, el principio y **el final**. Es la que se usa en este look.
  - `K.tramo(t, desde, DURA)`: el tercer número es **lo que dura**. `K.tramo(t, 1.2, 0.8)` es `K.de(t, 1.2, 2.0)`.
  - Dentro del kit, `sub(u, a, b)` va de a a b (final), como `K.de`.
- **Tras cada corte**, el plano nuevo dibuja lo suyo desde antes del corte (`t0 = corte - 0,35 a 0,65`), igual que el
  fotograma 0 del vídeo: el primer fotograma de cada plano ya enseña la figura a medio hacer.
- **Transiciones:** sin `tr`, corte (en este look, el corte cae en un tiempo fuerte); `tr: 'sigue'` para partir el
  mismo sitio en dos. `tr: 'fundido'` existe en `main.js`, pero este look no lo usa.
- `src/main.js` e `index.html` no se tocan.

## 3. El lenguaje visual

### Paleta y luz

| Nombre en `LOOK` | Color | Para |
|---|---|---|
| `papel` (= `fondo`) | `#1B3F86` | el azul medio de la hoja |
| `papelOscuro` | `#122D66` | las manchas hondas del baño |
| `papelClaro` | `#2D5CAA` | el baño lavado, el centro y los bordes blanqueados |
| `tinta` | `#E7F0F9` | toda línea y toda letra |
| `apagado` | `#9FBCE3` | ejes, líneas de construcción, lo ya dicho |
| `tinte` | blanco al 10 % | la cara de luz de un sólido, lo activo |
| `acento` | `#E2483A` | el sello de goma: el veredicto, UNA vez por vídeo |

- **Solo azul y blanco.** El azul cambia de valor (baño, pliegues, manchas); el blanco cambia de peso y de blandura,
  nunca de tono. Para distinguir dos cosas se usa el peso de línea, el rayado de material (`K.material`) o el velo
  `tinte`, nunca otro color. El rojo del sello, como mucho un 3 % del fotograma y una vez.
- **Luz:** blanda, del papel. `K.acabado` pone una luz suave en el centro (`LOOK.luz` 0,12, en modo soft-light),
  viñeta 0,38 hacia azul casi negro y grano 0,07. Sin sombras proyectadas (solo el sello lleva un halo de tinta).
- Cada línea tiene un halo blando (`LOOK.sangrado` 0,11: 3,2 veces su ancho al 11 %): la tinta se come el papel.

### Trazo, materiales y textura

- **Cuatro pesos de pluma** (`LOOK.pesos`, px con zoom 1): `contorno` 4,6 · `detalle` 3,0 · `fina` 2,0 · `pelo` 1,3.
  Con zoom z se ven a peso × z^0,65. Contorno para la silueta; detalle para las aristas de dentro; fina para cotas y
  tablas; pelo para rayado, líneas de referencia y ejes.
- **Tipos de línea** (en unidades de la hoja): `continua`, `eje` (trazo y punto), `oculta` (rayitas: lo que no se
  ve), `fantasma` (largo, corto, corto: plano de corte y **posición alternativa**, `K.alternativa`) y `puntos`.
- **Lo que se aplasta o se gira** se aplasta o se gira **sobre los puntos** (`K.estira`, `K.gira`, `K.giraPunto`) o
  con `K.sobrePivote`, nunca con `g.scale` en un solo eje: eso deforma el grosor de la pluma.
- **Material:** papel. Un sólido se rellena con el MISMO papel de la hoja (`K.forma`, `relleno: 'papel'`), así tapa lo
  que tiene detrás: el orden de pintado hace las ocultaciones. La cara de arriba o lo activo lleva `'tinte'`.
- **Rayado de material** (`K.material(g, forma, tipo)`), como en una sección de verdad: `metal` (45°, el de siempre),
  `cruzado` (otro material o lo marcado), `liquido` (rayas horizontales cortas y alternas), `cristal` (red de
  hexágonos: hielo, sal), `madera` (vetas con nudo), `hormigon` (puntos y piedrecitas: también tierra o arena) y
  `aislante` (zigzag: espuma, relleno). Dos cosas que pueden confundirse llevan materiales distintos **y** su llamada.
- **Textura:** la hoja es una textura quieta con semilla, mucho más grande que la pantalla (3.300 × 4.400: fbm entre
  los tres azules, rayas del baño, fibras, motas, siete pliegues y bordes lavados). No se cambia de vídeo a vídeo: es
  lo que hace que todos se reconozcan. Lo que cambia es **el sitio** (abajo).

### La hoja y sus sitios

La hoja tiene nueve sitios (`K.SITIOS`: `centro`, `norte`, `sur`, `este`, `oeste`, `noreste`, `noroeste`, `sureste`,
`suroeste`). `K.sitio(c, 'noreste')` corre la cámara y el dibujo a la vez: se sigue dibujando en las coordenadas de
siempre (x 0-1080, y 0-1920), pero debajo queda otro trozo de papel, con sus manchas y sus pliegues.

- **Cada figura en un sitio distinto de la hoja, y cada vídeo en sitios distintos de los de otros vídeos.** Si todo se
  dibuja en el centro, dos vídeos de temas distintos comparten decorado y la puerta los marca como «se parecen
  demasiado» (con todo centrado salieron diferencias de 9,7 a 13,9 con un mínimo de 14).
- La cámara **nunca enseña el borde de la hoja**: `K.fondo`, `K.conCamara` y `K.aPantalla` corrigen la cámara solas
  (`K.dentroDeHoja`). Un zoom de menos de lo que cabe se sube a lo que cabe. Ya no hay mesa ni franjas negras.
- `K.sitio` va lo último: `K.sitio(K.sacude(K.deriva(...)), 'sur')`.

### Letra

- **Rotulación técnica de un solo trazo**, en mayúscula, hecha para este look (`src/letra.js`, sin archivo de letra):
  se escribe con la misma pluma que el dibujo, de izquierda a derecha, con el plumín en la punta. Todo pasa a
  mayúscula menos el griego. Tiene tildes, Ñ, ¿?, ¡!, €, %, «», los símbolos de plano (Ø ± ≈ ≤ ≥ → ← ↑ ↓ ▽ ✓ °) y el
  griego de ángulos y magnitudes (α β γ δ ε θ λ μ π ρ σ τ φ ω Δ Σ Ω).
- Tamaños (alto de la mayúscula, en la hoja): número de figura 44-80, notas y llamadas 30-44, cotas 22-34, celdas de
  tabla 22-30, cifra grande 120-170. Rótulos secundarios (título de la figura, cajetín, escala, título de una
  ventana) 26 como mínimo, que es una letra de unos 30 px o más (`K.figura` ya no baja de 26, `K.cajetin` de 30).
  Nada de menos de 22 px en pantalla.
- Lo que la tabla no tiene sale en JetBrains Mono 500 (OFL) y se ve distinto: si un carácter hace falta a menudo, se
  añade a la tabla de `letra.js`.

### Composición

- Una figura principal grande (45-60 % del ancho, entre y 620 y 1300) con aire alrededor para las notas. El 55-65 %
  del encuadre es papel.
- **Las posiciones se miden en la pantalla, no en la hoja.** La cámara empuja de un 10 a un 20 %, y con zoom 1,15 lo
  que está en la hoja a y 600 cae justo debajo de la nota. Regla: **nada importante por encima de y 620 de la hoja**
  si el plano llega a zoom 1,15; para estar seguro, `K.aPantalla(c, x, y)` con la cámara del final del plano (la más
  cerrada) tiene que dar y ≥ 500, y ≤ 1440, y x ≤ 950 si y > 1050.
- Notas y globos en el aire de la figura, con el texto hacia dentro del encuadre (`lado: 'izq'` cuando la llamada
  está a la derecha). El número de figura abajo a la izquierda (x 120-500, y 1300-1430).
- **La lámina se ve entera**: `K.pieDeLamina` pone el cajetín y la escala en y 1500-1840 (la franja que tapa
  Instagram). Es decorado, pero lo que dice se lee: una sola fila con el título de lo dibujado y el número de plano a
  34 de mayúscula, sin etiquetas pequeñas («TÍTULO», «ESCALA», «REV.») ni números en la escala gráfica.
- **La apertura se entiende sin la voz**: si la cosa es un objeto de verdad (una moneda, un tornillo, un móvil), el
  primer plano es su plano técnico: el alzado grande con su cruz de ejes y su cota de medida real (Ø 23,25 mm para la
  moneda de 1 €), y si hace falta el perfil a la misma escala al lado. Nada de metáforas de entrada (una balanza para
  «no parece nada») que obligan a pensar antes de entender.

### Cámara y montaje

- La cámara es un ojo que lee la hoja: empuje lento de un 10-15 % por plano (`K.deriva`), o un viaje de una parte de
  la figura a otra (`K.entre` con `K.avance`: de la ventana al teclado, del detalle al conjunto).
- Primer plano al doble (z 1,8-2,2) para el corazón de algo; se abre con un viaje de cámara, no con un corte.
- Plano general (z 0,85-0,95) muy de vez en cuando: para el veredicto o para cerrar. La hoja cubre la pantalla igual.
- El tiempo va en doses (`LOOK.paso` 2): el dibujo a mano a 30 fps. Golpe de cámara (`K.sacude`) solo cuando el sello
  cae.
- **Corte o cámara.** Se **corta** (en un tiempo fuerte, con número de figura nuevo y en otro sitio de la hoja) cuando
  cambia la VISTA o la idea: de isométrica a alzado, de la sección a la balanza, del terminal al programa. Una vista
  nueva de la misma cosa es otra figura. Se mueve la **cámara** (sin corte) cuando se sigue en la misma vista: acercarse
  a un detalle, pasar de una parte a otra, abrirse para ver el conjunto. Al cortar, el fotograma de después tiene que
  ser distinto del de antes: otro sitio, otra vista y otro encuadre (`revisar.mjs` avisa si se parecen por debajo de
  20). Como casi todo es papel azul, cambiar de sitio no basta: que el plano nuevo **entre con otro zoom** (un primer
  plano de lo nuevo, z 1,5-1,9, que se abre con su palabra) o que el de antes acabe acercándose a otra parte. Y que el
  plano de antes **repose** las últimas 0,25 s (la cámara quieta, el agua en calma): si no, el corte se ve a medias.
- **Transiciones:** cortes secos en el tiempo fuerte, o el número de figura que se tacha y se reescribe
  (`K.figura` con `antes`, `cambio` y `borra`: el número viejo tachado se borra 0,6-1 s después, porque en miniatura
  «FIG. 1̶ 2» se lee «FIG. 12»). Nunca fundidos ni barridos.

### Movimiento

- **Orden de delineante**: ejes → contorno → detalle → rayado → cotas → globos → rótulos. Cada capa empieza en su
  palabra, 0,22 s antes. Una figura entera se dibuja en 0,8-1,5 s; nunca aparece de golpe.
- **Mecanismos a golpes de diente** (`K.aGolpes`): un engranaje avanza un diente por paso con un frenazo corto.
- **Despiece** (`K.separa`): las piezas salen una detrás de otra, de lado mejor que hacia arriba, y vuelven con un
  pequeño rebote. **Montaje** (`K.llega` y `K.montaje`): al revés, las piezas llegan de lejos con su flecha de montaje
  a rayas y encajan.
- **Girar y aplastar**: lo que gira de canto (una moneda, una puerta, una tarjeta) se estrecha con `K.estira`; lo que
  se tuerce sobre un punto, con `K.sobrePivote` o `K.gira`, y deja su posición de antes con `K.alternativa`.
- **Anotaciones vivas**: una cota mide algo que se mueve y su número cambia (`K.contador`); una aguja se pasa y
  vuelve; un ángulo se acota mientras se abre (`K.cotaAngulo`); lo que viaja por una flecha es un punto de luz.
- **Una cifra que cuenta llega a su valor en la palabra que lo dice**: la cuenta va por tramos atados a las palabras
  (`v.frase(2).finDe('trescientos')` → 300; `v.frase(2).t('cinco')` → 365), nunca una curva suelta que llega antes o
  después. Lo mismo con una rejilla que se llena (`K.rejilla`).
- La máquina actúa con ángulos y agujas: lo que falla se cae despacio (1,5 s); lo que funciona se endereza de golpe.

### Personas y objetos

- **Personas**: el maniquí de proporciones (`K.persona`): 8 cabezas, cápsulas rellenas de papel, articulaciones con
  su circulito, cabeza con cruz de ejes. De frente o de perfil. Poses: `pie`, `brazos`, `senala`, `sentado`, `empuja`,
  `agachado`, `rodillas`, `monta` (una rodilla en el suelo, trabajando delante) y `anda(t)`; con `herramienta`
  (`'destornillador'` o `'martillo'`) en la mano de delante. Sin cara, sin pelo, sin ropa: un rasgo (un casco, una
  mochila) se dibuja como una pieza más con `K.forma`.
- **Objetos**: siempre en una de las tres vistas de plano: alzado (de frente), isométrica (`K.caja`, `K.cilindro`,
  `K.iso`; para rotular o dibujar sobre una cara, `K.enCara` y `K.rotuloIso`) o la extrusión oblicua (`K.extruye`).
  Nunca perspectiva cónica ni sombreado 3D.
- **Que se reconozca a la primera.** Si un objeto puede confundirse (un mueble con un radiador, una tecla suelta con
  una caja, el agua con el hielo), se dibuja con lo que lo delata (los libros en las baldas, varias filas de teclas,
  el rayado de su material) **y** se rotula con una llamada. El rótulo de la figura dice lo que se ve, no más.
- **Pantallas e interfaz**: en alambre (`K.pantalla`, `K.ui.*`): cajas, rayas de texto, huecos de imagen con sus
  diagonales, botones de cápsula, la línea de comandos (`ui.prompt`) y las filas de una lista (`ui.fila`). Nunca una
  marca, un logo ni una captura.
- **Líquidos**: en sección (`K.liquido`): rayado de líquido, superficie que ondula con `t`, el ▽ de nivel
  (`K.marcaNivel`); devuelve la altura de la superficie para poner encima lo que flota.

### No igualado

- La referencia usa letra a mano; aquí la letra es de plantilla técnica, de un trazo y hecha a medida (no hay letra a
  mano con licencia OFL en la carpeta, y se lee mejor en un móvil).
- La referencia pone los subtítulos sueltos por el cielo de cada plano; aquí van en una nota fija arriba (y 322-478),
  por la franja que pide la carpeta.
- Sin **acuarela**: ni manchas que florecen en el papel ni «la cosa real» con volumen. (El agua como TEMA sí está: se
  dibuja en sección con `K.liquido`.)

## 4. Las piezas

| Ingrediente | Pieza (`kit.js`) | Qué hace |
|---|---|---|
| Números | `LOOK`, `HOJA` | paleta, pesos, rayado, sangrado, grano, viñeta, luz, paso; dónde está la hoja |
| Fondo | `fondo(g, c)`, `acabado(g, t)`, `rellenoPapel(g)`, `PLIEGUES` | la hoja con la cámara; luz, viñeta y grano; el papel para rellenar |
| Sitios | `SITIOS`, `sitio(c, nombre)`, `dentroDeHoja(c)` | cada figura en otro trozo de papel; la cámara nunca enseña el borde |
| Formas base | `P.rect`, `P.circulo`, `P.elipse`, `P.arco`, `P.poligono`, `P.curva`, `P.regular`, `P.linea`, `mueve`, `estira`, `gira`, `giraPunto` | listas de puntos; mover, aplastar y girar sin tocar la pluma |
| Pluma | `traza`, `forma`, `rayado`, `material`, `serie`, `plumin`, `grosor`, `largo`, `recorta`, `enRecorrido`, `alternativa` | la línea, el sólido, el rayado de cada material, la posición alternativa |
| Letra | `rotulo`, `medida`, `glifo` | la rotulación de un trazo (con griego y símbolos) |
| Anotaciones | `cota`, `cotaAngulo`, `globo`, `llamada`, `cruzEje`, `eje`, `corte`, `flecha`, `montaje`, `punta`, `escala`, `marcaNivel` | lo que hace de un dibujo un plano |
| Lámina | `marco`, `figura` (`antes`, `cambio`, `borra`), `cajetin`, `notas`, `tabla`, `pieDeLamina`, `sello` | el documento; el sello, el único color |
| Volumen | `vista`, `iso`, `caja`, `cilindro`, `extruye`, `enCara`, `rotuloIso`, `C30`, `S30`, `separa`, `llega` | isométrica, caras rotuladas, de planta a objeto, despiece y montaje |
| Personas | `persona` (`herramienta`), `POSES` (`pie`, `brazos`, `senala`, `sentado`, `empuja`, `agachado`, `rodillas`, `monta`, `anda(t)`), `capsula` | el maniquí |
| Objetos | `pantalla` (`movil`, `ventana`, `monitor`), `ui` (`barra`, `imagen`, `texto`, `boton`, `casilla`, `cursor`, `prompt`, `fila`), `tecla`, `teclado`, `engranaje`, `ruedaDentada`, `muelle`, `moneda`, `balanza`, `estante`, `nivel`, `liquido` | modelos de lo común (y de cómo se dibuja algo nuevo) |
| Cifras y procesos | `contador`, `numero`, `cifra`, `barras`, `rejilla`, `regla`, `bloque`, `cuadrante` | datos y pasos; `rejilla`: N unidades que se llenan contando (por filas, columnas o un calendario; `vacias: 'aro'` enseña lo que falta) |
| Cámara y tiempos | `cam`, `deriva`, `entre`, `sacude`, `sitio`, `conCamara`, `aPantalla`, `sobrePivote`, `de`, `tramo`, `avance`, `salta`, `pulso`, `escalon`, `aGolpes`, `curva.*`, `azar`, `al` | |

Todas las piezas están en `muestras.jpg` con su nombre (`node estilos/plano/muestras.mjs`; una sola en grande:
`--solo cota`).

## 5. Cómo se dibuja algo nuevo

Ejemplo: una cafetera, una bicicleta plegable, un formulario de alta o una nave de almacén.

1. **Elige la vista.** De frente (alzado) si importa su perfil (una cafetera, una botella, una silla); isométrica si
   importa su volumen (un armario, un paquete, un edificio: `K.caja` y `K.cilindro`); en sección si importa lo de
   dentro (un depósito, un vaso, una pared: `K.material`, `K.liquido`); planta que se levanta (`K.extruye`) si la idea
   es «de plano a objeto».
2. **Descomponlo en formas base** (`K.P.*`): la cafetera es un cilindro, un tronco de cono (`P.poligono` de cuatro
   puntos) y un asa (`P.arco`); la bicicleta, dos círculos, un triángulo y un muelle; el formulario, `K.pantalla` con
   `K.ui.*` dentro. De 4 a 10 formas, más lo que lo delata (sección 3, «que se reconozca a la primera»). Mira cómo
   están hechos `K.moneda`, `K.balanza`, `K.estante` o `K.nivel` en `figuras.js`: son el modelo.
3. **Dale su tamaño y su sitio:** la figura principal de 480 a 650 px de ancho, centrada en x 540, entre y 620 y 1300,
   y un `K.sitio` distinto del de las otras figuras del vídeo.
4. **Píntalo en orden de delineante**, cada capa con su `u` (`K.de`): el eje de simetría (`K.eje`), el contorno
   (`K.forma`, peso contorno, relleno de papel: lo de delante se pinta después de lo de detrás), los detalles (peso
   detalle o fina), lo oculto (`tipo: 'oculta'`), el material de lo que se corta (`K.material`) y la cara de luz
   (`'tinte'`).
5. **Anótalo**: una o dos cotas con números de verdad (si no hay dato, la cota sin número o con una letra griega:
   «α», «Δ», «V»); los ángulos con `K.cotaAngulo`; un globo por parte que la voz nombra; una llamada con la palabra
   clave y otra con el nombre de lo que pueda confundirse. Las notas, donde haya aire.
6. **Hazlo actuar**: lo que la voz cuenta se mueve como una máquina: se despieza (`K.separa`) o se monta (`K.llega`),
   gira a golpes (`K.aGolpes`), gira de canto (`K.estira`), se tuerce sobre un pivote dejando su fantasma
   (`K.sobrePivote` + `K.alternativa`), una aguja sube (`K.cuadrante`), una cota cambia de número (`K.contador`), una
   rejilla se llena (`K.rejilla`), algo viaja por una flecha.
7. **Cambia de figura** con un corte en un tiempo fuerte, otro sitio de la hoja y el número reescrito (`K.figura` con
   `antes`, `cambio` y `borra`), o con un viaje de cámara si sigue siendo la misma vista (sección 3, «Corte o cámara»).
8. **Míralo** con `ver.mjs` (sección 8). Si algo es de otro color, de otro grosor o tiene sombra, no es de este look.

Si lo que hay que dibujar es una idea sin forma (la confianza, un plazo, un riesgo), se dibuja su mecanismo: un
cuadrante con su zona rayada, una balanza (`K.balanza`), una regla de tiempo con sus hitos, una rejilla que se llena o
un proceso de bloques. Siempre como si fuera la pieza de una máquina.

## 6. Los subtítulos

Los del look (`estilos/plano/subtitulos.mjs`): una **nota** del plano. Caja azul hondo al 88 % (x 84-996, y 320-480)
con doble filete blanco (3 px y 1,3 px) que se dibuja de izquierda a derecha al empezar cada frase; una celda con el
número de la frase en grande (52 px, sin el rótulo «NOTA» de 15 px, que no se leía); el texto en la letra de un trazo
con **50 px de mayúscula** (como una letra de 70 px) y grosor 5,6.

- **Cada palabra sale entera al decirse** (0,05 s antes): aparece de una vez y se asienta en 0,08 s (de transparente
  a llena), sin barrido ni plumín. Nunca se ve media palabra en un fotograma.
- Lo ya dicho en `#C9DAF0`; la palabra clave subrayada con doble raya (0,3 s, cuando ya se lee).
- **Bloques cortos**: cada frase se parte buscando bloques de unas 18 letras (5 palabras como mucho, una o dos líneas
  de 734 px), en la coma si la hay, sin acabar un bloque en una palabra corta («Y», «DE», «EL») y sin bloques
  huérfanos de menos de 9 letras («Y CINCO.»). Las líneas se parten parejas.
- La escena deja libre toda la franja de y 318 a 482.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- La hoja de cianotipo de `K.fondo` y el `K.acabado` en todos los planos (sin ellos no es este look).
- Solo azul y blanco; el sello rojo, una vez o ninguna.
- Los pesos de línea de `LOOK.pesos`, sin inventar otros; el rayado en peso pelo.
- El orden de delineante: nada aparece de golpe, todo se dibuja con su `u`, y algo se está dibujando o moviendo en
  cada momento (nunca más de 1,5 s quieto).
- Al menos una anotación de plano por figura (cota, globo, llamada, eje o corte).
- La figura principal grande (45 % del ancho o más) y moviéndose desde el primer fotograma de cada plano.
- Cada figura en su sitio de la hoja (`K.sitio`), distinto del de las otras figuras y del de otros vídeos.
- Lo importante dentro de la zona útil **medido en pantalla** con el zoom más cerrado del plano.
- El pie de la lámina (`K.pieDeLamina`) en cada figura.

### Lo que ya ha fallado

- **Una llamada con el texto hacia fuera** se cortó por el borde izquierdo («AQUETE»). Arreglo: la llamada a la
  derecha con `lado: 'izq'` (el texto crece hacia dentro), y el texto de las notas de 30 a 44 px.
- **Una llamada encima de la figura** (la nota de la frase 2 tapaba el cilindro). Arreglo: las notas van al aire.
- **`K.caja` sin dibujar devolvía nada** y la cota que usaba sus puntos rompía el fotograma 0. Arreglo: `caja` y
  `cilindro` devuelven sus puntos aunque `u` sea 0 (igual `balanza` y `estante`).
- **El fotograma 0 casi vacío**, y **el primer fotograma tras un corte casi vacío**. Arreglo: lo primero de cada plano
  se dibuja con tiempos de antes de que empiece (`t0 = corte - 0,5`).
- **Una cota tapada por otra figura**. Arreglo: las cotas y notas se pintan las últimas, o al lado de fuera.
- **El tronco del maniquí demasiado ancho** parecía una caja. Arreglo: cintura de 0,062 de la altura.
- **El plano general enseñaba la mesa y franjas negras** (la hoja se salía del cuadro con zoom 0,7 y la figura fuera
  del centro): parecía un fallo de render. Arreglo: la hoja es mucho más grande y la cámara se corrige sola para que la
  hoja cubra siempre la pantalla (`K.dentroDeHoja`). Ya no hay mesa.
- **Cuatro vídeos con todo en el centro de la hoja** se parecían demasiado para la puerta. Arreglo: `K.sitio`.
- **El subtítulo letra a letra con plumín** se leía a trozos («UNF», «ESCRIB»). Primer arreglo: un barrido de 0,1 s;
  pero un fotograma a mitad de barrido seguía enseñando «UNE», «PAI». Arreglo: la palabra entera de una vez, solo la
  opacidad sube en 0,08 s.
- **El texto de la nota a 40 px y el rótulo «NOTA» a 15 px** no se leían en el móvil. Arreglo: 50 px de mayúscula y
  solo el número de la frase en la celda.
- **El cajetín con etiquetas de 13 px y una escala con números de 18 px** era ruido ilegible en cada plano. Arreglo:
  una fila con título y número de plano a 34 px; las etiquetas solo si la fila mide 110 px o más, y a 24.
- **Una apertura confusa** (clip de ahorro): una moneda girando de canto enseñaba el «1 €» del revés («Ǝ1») y una
  balanza que «casi no se movía» no se entendía. Arreglo: `K.moneda` solo escribe el valor de cara (`canto` > 0,3) y
  la apertura es el plano técnico de la moneda con su cota de diámetro.
- **Objetos que no se reconocían**: una tecla suelta rotulada «teclado», un mueble de dos cuerpos con los huecos
  rayados que parecía un radiador, el hielo y el agua de una balanza sin nombre. Arreglo: dibujar lo que delata a cada
  cosa (`K.teclado`, `K.estante` con libros, `K.material` distinto) y su llamada.
- **Un «torcido» de 3°** que no se veía. Arreglo: exagerar lo que la voz señala (6-8°) y acotarlo (`K.cotaAngulo`,
  `K.nivel`, la posición recta con `K.alternativa`).
- **Un contador que no casaba con la voz** (226 cuando decía «sesenta y»). Arreglo: la cuenta por tramos atados a
  las palabras.
- **Una rejilla con una muesca sin explicar** (365 en 20 columnas). Arreglo: una forma que se explica sola (un mes por
  fila, `K.rejilla` con `porFila`) o rotular el hueco.
- **La cifra y la ventana quedaron debajo de la nota** por medir en la hoja con zoom 1. Arreglo: medir en pantalla
  (sección 3, «Composición»).
- **El fotograma justo del corte enseñaba aún el plano de antes** (el plano se elegía con el tiempo ya en doses), y
  `revisar.mjs` medía «se parecen (1,4)» por mucho que cambiara el plano nuevo. Arreglo en `main.js`: el plano se elige
  con el segundo de verdad y se dibuja en doses.
- **La caja de la nota se redibujaba antes del corte** y el plano de antes «aún se movía». Arreglo en
  `subtitulos.mjs`: la caja de una frase nueva se dibuja desde el corte.
- **Un dibujo a medias** por leer `K.tramo(t, 0, 0.8)` como «de 0 a 0,8» cuando era «dura 0,8». Arreglo: `K.de`.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 2`: una hoja con un fotograma cada medio segundo. `ver.mjs <proyecto> 2.4`
  uno solo, grande. Mira que las líneas se vean del mismo grosor en todos los planos, que no haya nada de otro color,
  que las notas no se corten y que cada objeto se reconozca **sin leer el subtítulo**.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo, los cortes y si la nota se lee.
- `node estilos/plano/muestras.mjs`: la hoja de piezas (`muestras.jpg`); `--solo <pieza>` para ver una en grande.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.P.*`), la pluma (`K.traza`, `K.forma`, `K.material`) y
las anotaciones: así queda con el look solo (mismo papel, mismos pesos, misma letra). Si sirve para otros vídeos,
llévalo a `estilos/plano/motor/src/` en el archivo de su ingrediente (no uno nuevo con nombre de tema), con un
comentario de qué es y sus opciones, añade su muestra en `muestras/piezas.js`, rehaz `muestras.jpg` y apúntalo en el
apartado 4.

Huecos conocidos (no están en el kit): manchas de acuarela que florecen en el papel, papel de calco que se levanta, la
mano con la pluma, letra a mano y perspectiva cónica. Si un vídeo los pide, se anota aquí antes de cambiar de motor.

Fuera del look (del motor de la carpeta): `motor/render.mjs` se ha caído alguna vez con «Invalid SVG image» al abrir un
JPEG válido de la caché de la escena; `ver.mjs` no tiene el fallo. Si pasa, volver a lanzar el render.
