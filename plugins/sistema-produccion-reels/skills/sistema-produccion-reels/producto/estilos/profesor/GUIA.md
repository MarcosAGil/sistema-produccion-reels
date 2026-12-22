# Profesor

```
┌──────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐
│ // 01 · la idea   7 %│   │ // 02 · por dentro   │   │ // 03 · el camino    │   │                      │
│ subtítulo, *clave*   │   │ subtítulo            │   │ subtítulo            │   │ ┌──────────────────┐ │
│  UNA  *IDEA*         │   │  POR *DENTRO*        │   │ (o)──▶(o)──▶(o)      │   │ │ Esto *nadie* te  │ │
│ ┌──────────────────┐ │   │      ▐████▌          │   │ pasa  va   llega     │   │ └───────────────▽──┘ │
│ │ tarjeta          │ │   │ nota ▐████▌◀ el botón│   │                      │   │      (O_O)           │
│ └──────────────────┘ │   │      ▐████▌          │   │  7 DE 10             │   │     /|___|\          │
│            (o_o)/    │   │               (o_o)  │   │ (o_o)                │   │    profesor grande   │
└──────────────────────┘   └──────────────────────┘   └──────────────────────┘   └──────────────────────┘
   clase con tarjeta         dibujo grande              proceso / cifra suelta     primer plano
```

Una clase corta sobre papel con grano. Un profesor de dibujos (pelo rizado oscuro, gafas redondas, pajarita roja,
jersey mostaza) explica una idea: mueve la boca con la voz, señala, asiente y mira lo que llega. Lo que enseña está
dibujado en el mismo estilo que él (contorno de tinta, colores planos, sombra de puntos) o escrito como en una
diapositiva de apuntes: título en Anton con la palabra clave en rojo y subrayada a mano, tarjetas, cifras, flechas,
notas pegadas y sellos rojos. Vale para cualquier tema: una hipoteca, una receta, el sueño, un paquete, un móvil por
dentro, una orden de terminal o cómo se forma el hielo. El profesor no es siempre el mismo plano: cambia de sitio,
se acerca o sale del cuadro para dejar sitio a un dibujo grande.

Mira primero:
- `estilos/profesor/muestras.jpg`: todo lo que el kit sabe dibujar, con su nombre (piezas, dibujos, personas,
  composiciones y sitios del profesor). Una pieza en grande: `node estilos/profesor/muestras.mjs --solo "<nombre>"`.
- `estilos/profesor/motor/src/shots.js`: la plantilla, un plano mínimo y comentado que usa el kit.
- `estilos/profesor/ejemplo/fotos-webp/`: un vídeo entero de UN tema (una tienda online que carga lento), con sus
  pasos y su copia propia del motor de entonces. Sirve para ver un vídeo acabado; no se copia su composición.

Dibuja con HTML y SVG en un Chrome sin ventana, a 1080 × 1920. Una hoja de `ver.mjs` tarda unos segundos.

## Cómo encaja en la carpeta

Se hace con los pasos de `METODO.md`, como cualquier vídeo. Es de tipo `escena`: `nuevo.mjs --estilo profesor` copia
`estilos/profesor/motor/` a `video/escena/`, y la carpeta dibuja cada fotograma con `window.renderAt(t)` /
`SHOT_SPANS` / `ready`.

```
video/escena/
  index.html        el papel, la cabecera (#etiqueta, #dato), los planos, el profesor, la cortina y todo el CSS
  escena.json       { ancho: 1080, alto: 1920 }
  fonts/            Anton, Instrument Sans, Instrument Serif cursiva y JetBrains Mono (OFL, con sus licencias)
  src/main.js       el montaje: el grano, el plano de t, la cabecera, la cámara, el sitio del profesor y la cortina
  src/piezas.js     las piezas: título, tarjeta y lo que va dentro, dibujo suelto, flecha, proceso, bocadillo, nota...
  src/objetos.js    los objetos dibujados y el constructor dibujo() para hacer los que faltan
  src/figuras.js    las personas: persona() y gente()
  src/profesor.js   el profesor: la boca con la voz y los gestos
  src/anim.js       las curvas, el azar con semilla, numero() en español y la cámara (camara.lenta, hacia, golpe, paneo)
  src/shots.js      los planos de este vídeo: lo único que se reescribe siempre
```

Los `src/*.js` del proyecto son una copia: si arreglas una pieza en `estilos/profesor/motor/src/`, cópiala también al
proyecto, y al revés. Un dibujo que solo sirve a un vídeo va en el `shots.js` de ese vídeo (o en un archivo nuevo de
su `video/escena/src/`), nunca en el kit.

## El contrato de `src/shots.js`

```js
import { v } from "/escena/voz.js";          // v.t("palabra"), v.frase(n).t("palabra"), v.frase(n).inicio, v.duracion
import { piezas, el, pon, caja } from "./piezas.js";
import { movil, caja as cajaCarton, dibujo, C } from "./objetos.js";
import { persona, gente } from "./figuras.js";
import { camara, range, smooth } from "./anim.js";

export const DURATION = v.duracion;
const f = (n) => v.frase(n);
export const T = { cifra: f(1).t("siete"), paso: f(2).inicio };    // sonidos.js recalcula los mismos con #voz
const CORTE = T.paso - 0.04;
export const CORTINAS = [CORTE - 0.3];      // la cortina empieza aquí y tapa la página 0,3 s después: ahí se corta
export const GESTOS = { saluda: [-0.7], senala: [T.cifra], asiente: [...], cejas: [...], mira: [[t, dx, dy, dura]] };

function cifra({ capa }) {
  const P = piezas(capa);
  P.cifraSuelta(7, { y: 520, unidad: "de 10", a: T.cifra });
  P.dibujo(gente(10, { ancho: 120, semilla: 4 }), { x: 540, y: 1180, entra: T.cifra + 0.4, desde: "abajo" });
  return { update(lt, t) {
    P.en(t);
    return { etiqueta: "// 01 · el dato", mueve: camara.y(camara.lenta(lt), camara.golpe(t, T.cifra)), profesor: "esquina" };
  } };
}
export const SHOTS = [
  { start: 0, end: CORTE, build: cifra, tr: "puntos" },
  { start: CORTE, end: DURATION + 1, build: otroPlano },
];
```

- **build({ capa })** monta las piezas una vez, con la capa a la vista (se pueden medir con `caja(n)`).
  **update(lt, t)** llama a `P.en(t)` y devuelve cabecera, cámara y sitio del profesor. Todo sale de t: nada se
  guarda de un fotograma al siguiente, nada de transiciones CSS ni `Math.random` (azar: `azar(semilla)`).
- **etiqueta**: el apartado en mono, arriba a la izquierda. **dato**: a la derecha, `{ rotulo, valor, a, despues }`
  (corre desde `a`) o `{ rotulo, texto }`. Los dos son opcionales: un plano de primer plano va mejor sin cabecera.
- **mueve**: la cámara, `[escala, y, origen x, origen y, x]`. Usa `camara.*` de `anim.js` (abajo).
- **profesor**: `"abajo-der"` (si no dices nada), `"abajo-izq"`, `"grande"`, `"esquina"`, `"esquina-izq"`,
  `"fuera"`, o `{ pos, desde, a, dura }` para que cambie de sitio a mitad de plano (de `fuera` a `esquina`, de
  `abajo-der` a `grande`...). No pases de un lado al otro directamente (`abajo-der` ↔ `abajo-izq`): da la vuelta como
  una página; pasa por `fuera`.
- **gestos** (opcional en update): los del plano; si no, los `GESTOS` de arriba. `senala` levanta la mano con el
  índice 1,1 s; `saluda` la mueve 1,6 s; `asiente` y `cejas` en los golpes; `mira: [t, dx, dy, dura]` los ojos
  (dx negativo: hacia el centro de la página, también con el profesor a la izquierda, que va en espejo).
- **tr: "puntos"** en el plano que acaba con cortina. Sin cortina, corte seco.
- **nombre** (opcional): cómo sale el plano en `revisar.mjs`.

### Las aperturas

`video/aperturas/01-x.js` es `export default (SHOTS) => { SHOTS[0].build = otra; }` y puede importar de
`../escena/src/shots.js`, pero solo **dentro de las funciones** (se importan entre sí). Tiene que acabar donde acaba
el plano 01 normal. Se mira con `ver.mjs <proyecto> frases --apertura 01-x`.

## El lenguaje visual

### Paleta y luz

No hay luz ni degradados: es papel impreso. La «luz» es el grano del papel (ruido fijo con semilla, multiplicado al
55 %) y la sombra de puntos de cada cosa.

| Color | Valor | Para qué |
|---|---|---|
| papel | `#EBE7E1` con grano | el fondo, siempre; nunca un fondo de otro color |
| tinta | `#1E1C1A` | contornos, textos, el terminal, la cortina, la sombra de puntos |
| rojo | `#D7372C` | **lo que se tiene que mirar**: la palabra clave, el sello, el aro, la flecha que importa. Una o dos cosas por plano |
| tarjeta | `#F8F6F2` | tarjetas, bocadillos, nodos del proceso, lo blanco de un dibujo |
| mostaza | `#D9A13B` (sombra `#B8842B`, claro `#F2D27C`) | el color cálido: el jersey, monedas, notas pegadas, luz |
| azul | `#7FA6E0` (sombra `#5E86C4`, cielo `#CFE0F5`) | lo frío: cristal, pantallas, agua, carpetas |
| salvia | `#A9BE8E` (sombra `#86A06B`) | lo vivo: plantas, campo, «bien» sin gritar |
| madera | `#C98E5A` (sombra `#A8703F`) | cartón, madera, tejados, cuero |
| grises | `#8A857E` y `#BDB7AE` | lo secundario, lo que aún no ha llegado, el texto de mentira |

Todos los colores de dibujo están en `C` (`objetos.js`). Un color nuevo solo si el objeto lo pide (la piel de una
fruta); siempre apagado, nunca neón, y con su sombra al 82 % de brillo.

### Trazo y materiales

Todo lo dibujado lleva **las cinco capas** del profesor:

1. **Silueta** sencilla (rectángulos redondeados, círculos, curvas suaves), rellena de un color plano de la paleta.
2. **Cara de sombra**: el mismo color más oscuro, en la parte de abajo a la derecha, sin contorno.
3. **Brillo**: un trazo blanco corto (8 de grueso) arriba a la izquierda, solo en lo redondo, lo de cristal o lo de
   metal.
4. **Contorno de tinta de 6** (en un viewBox de unos 300 de ancho; es decir, 5 a 8 px en pantalla), esquinas y
   puntas redondas. Los detalles interiores, a 4.
5. **Sombra de puntos**: la silueta rellena con la trama `url(#k-puntos)` (puntos de tinta de radio 2,4 cada 10),
   desplazada abajo a la izquierda (-12, 10). Las tarjetas y los nodos la llevan igual (`.sombra`).

Los brazos, las piernas, los cables o las tuberías son trazos gordos con el truco del contorno: el trazo de tinta
12 px más ancho y encima el del color (`miembro()` en `figuras.js`). Nada de degradados, sombras difuminadas,
desenfoques ni transparencias (salvo el cristal de la lupa y el foco).

### Letra

| Letra | Para qué | Tamaño |
|---|---|---|
| Anton, mayúsculas | títulos, cifras, sellos | título 150-190 px; cifra suelta 300-400; cifra en tarjeta 190; sello 88 |
| Instrument Sans 600 | subtítulos, filas, textos del proceso, bocadillos | 44-60 px; nunca menos de 44 |
| Instrument Serif cursiva | la palabra clave del subtítulo y del bocadillo (en rojo), las notas pegadas | 60-66 px |
| JetBrains Mono 500 | cabecera, pestañas, código, terminal, llamadas | 26-46 px |

El título lleva su palabra clave entre `*` (en rojo y con el subrayado a mano). Como mucho tres palabras; si no
cabe, baja solo hasta 90 px.

### Personas

`persona()` (`figuras.js`): de pie, cabeza grande (un tercio del alto), ojos de punto con brillo, mofletes rosas,
boca según la cara, sombra de puntos. Pelo, piel y ropa salen de una semilla (o se eligen): una fila de gente nunca
son clones. Poses: `quieto`, `contento`, `senala`, `duda`, `lleva` (las manos juntas delante: sostiene algo o cruza
los brazos). Caras: `sonrie`, `serio`, `sorpresa`, `triste`. Una persona importante en el plano: 340-420 px de ancho;
gente: 110-210 px, solapadas un 18-30 %. La ropa de nadie es roja, salvo la persona de la que se habla.

### Objetos

Se reconocen a la primera, inspirados en uno de verdad, sin marcas ni logotipos: el móvil tiene su isla y sus
botones laterales, la caja su cinta y su etiqueta, el despertador sus campanas. **La cosa principal de un plano va
grande: 430 px de ancho o más**; dentro de una tarjeta o un nodo, 110-150 px.

### Fondos

Siempre el papel. Para separar zonas: una tarjeta (`P.tarjeta`), una nota pegada o el foco. Nada de escenarios
dibujados detrás (ni habitaciones ni ciudades): los objetos flotan sobre el papel, como en una pizarra de apuntes, y se
apoyan en una raya de tinta si hace falta un suelo (la casa la lleva).

### Las composiciones

Un vídeo **no repite la misma composición dos planos seguidos**. Hay seis; se eligen por lo que dice la frase:

| Composición | Cuándo | Cómo |
|---|---|---|
| **Clase con tarjeta** | código, listas, chat, comparaciones con texto | título en y 430, tarjeta de 960 en y 680, profesor `abajo-der` o `abajo-izq` |
| **Dibujo grande** | «esto es un…», «por dentro», un objeto, una persona | título en y 330 (150-170 px), `P.dibujo` de 430-820 px centrado hacia y 1000, `P.llamada` a sus partes, profesor `esquina` o `fuera`; `camara.hacia` al detalle |
| **Camino** | «de aquí a allí», causa y efecto, antes y después | dos dibujos en diagonal y `P.flecha` roja entre ellos; o `P.proceso` en fila (hasta 4) o en columna (hasta 5) |
| **Cifra suelta** | un dato | `P.cifraSuelta` de 300-400 px en rojo hacia y 520, lo que la enseña dibujado debajo (gente, monedas...), profesor `esquina` |
| **Primer plano** | una frase fuerte, una pregunta, el cierre | profesor `grande`, `P.bocadillo` de 700-800 px en y 560-700 con la palabra clave en cursiva roja; sin título |
| **Apuntes** | un consejo, un truco, una regla | persona o objeto a un lado, `P.nota` pegada y torcida al otro, flecha entre los dos |

El profesor cambia de sitio al menos una vez en un vídeo de más de dos planos, y sale (`fuera`) cuando el dibujo
necesita toda la pantalla.

### Dónde va cada cosa

```
y 182          la cabecera (etiqueta y dato)
y 250-310      el subtítulo (línea base en 300): nada se dibuja ahí
y 330-640      el título (330 en planos de dibujo, 430 en los de tarjeta)
y 640-1330     el contenido: tarjeta, dibujo, proceso, cifra, bocadillo
y 1320-1920    el profesor en su sitio (abajo-der: x 430-1080; abajo-izq: x 0-600; esquina: x 650-1080 desde y 1600)
```

Lo que se escribe va por encima de y 1330 y nunca encima del profesor. Lo que tapa Instagram: por encima de y 270,
por debajo de y 1440 y la columna x > 950 desde y 1050: ahí solo dibujos que no se leen (un pie, una sombra).

### Cámara

- Siempre un acercamiento lento: `camara.lenta(lt)` (1 a 1,012 en 6 s). Ningún plano quieto del todo.
- `camara.hacia(t, a, dura, [x, y], 1.2-1.4)`: se acerca a un detalle del dibujo cuando la voz lo nombra.
- `camara.golpe(t, a)`: un empujón de 1,05 a 1 en 0,35 s, con un sello o una cifra que cae. Uno por plano.
- `camara.paneo(t, a, dura, x0, x1)`: para recorrer una fila de cosas más ancha que la pantalla.
- `camara.y(m1, m2)` junta dos (la lenta con un golpe).

### Movimiento y transiciones

Lo que entra lo hace con un pequeño rebote (`back`) en 0,4-0,55 s; lo que cae de golpe (título, sello), con
`golpe` (power4) desde 1,3 de escala como mucho. Los dibujos sueltos se mecen (7 px y 1,2°): siguen vivos aunque no
pase nada. Las flechas y los subrayados se trazan de principio a fin. Entre apartados, la **cortina de puntos**
(0,65 s: crecen desde el centro, tapan la página, se cambia de plano y se encogen). Dentro de un apartado, corte seco o
cambio de sitio del profesor.

## Las piezas

`const P = piezas(capa)`. Los tiempos son segundos del vídeo; `a <= -1` (o sin tiempo): ya está desde el principio.

### Texto y diapositiva

| Pieza | Qué hace |
|---|---|
| `P.titulo("UNA *IDEA*", { y, entra, sale, tam })` | el título: cae palabra a palabra; la de `*` en rojo con su subrayado; `entra: 0`, quieto (la portada) |
| `P.tarjeta({ y, x, ancho, pestana, entra, sale, sombra, sinBorde, centro })` | la tarjeta con pestaña mono; devuelve su interior. `P.centra(c)` la centra en `centro: [y0, y1]` |
| `P.filas(c, [[texto, nivel, icono]], tiempos, { marca })` | filas de archivos (carpeta, archivo, imagen) |
| `P.codigo(c, lineas, tiempos)` · `P.consola(c, cmd, salidas, tiempos)` · `P.terminal(cmd, { y, entra, escribe })` | código, consola negra y la barra del terminal que escribe |
| `P.chat(c, [{ de: "tu" \| "ia", texto }], tiempos)` | mensajes |
| `P.lista(c, ["…", { texto, no: true }], tiempos)` · `P.dos(c, izq, der, tiempos)` | lista con ✓ y ✕; antes y después |
| `P.barras(c, items, { max })` · `P.cifra(c, { valor, unidad, rotulo, a })` | barras que comparan; cifra en tarjeta |
| `P.carpeta(c, nombre, papeles, tiempos, pastilla)` · `P.ventana(c, { url, alto })` · `P.chip(c, texto, a)` | carpeta que recibe papeles, navegador, pastilla |
| `P.sello(texto, { x \| derecha, y, a, giro })` · `P.insignia(n, { x, y, a })` | sello rojo torcido; «#1» |
| `P.tacha(fila, a)` · `P.aro(nodo, { a, hueco })` · `P.late(n, a)` | raya roja, aro a mano, latido |

### Sobre el papel, sin tarjeta

| Pieza | Qué hace |
|---|---|
| `P.dibujo(svg \| (t) => svg, { x, y, entra, sale, desde, flota, giro })` | un dibujo suelto centrado en (x, y); entra `"escala"`, `"abajo"`, `"izq"`, `"der"` o `"cae"` (con bote); con una función, se repinta cuando cambia (la bombilla que se enciende, el engranaje que gira) |
| `P.flecha({ de, a, curva, entra, color, grosor })` | la flecha a mano que se traza; roja solo la que importa |
| `P.punto(nodo, fx, fy, [ex, ey])` | un punto de un dibujo (de 0 a 1 de su caja) para que una flecha salga o llegue |
| `P.proceso(pasos, { y, dir: "fila" \| "columna", tiempos, marca })` | pasos en círculos con su icono (un dibujo pequeño) o su número, unidos por flechas |
| `P.cifraSuelta(valor, { y, unidad, rotulo, a, tam })` | la cifra gigante que corre, con su subrayado |
| `P.bocadillo(texto, { x, y, ancho, a, cola, tam })` | lo que dice el profesor (o una persona); `*palabra*` en cursiva roja |
| `P.nota(texto, { x, y, ancho, giro, a })` | la nota pegada con su celo |
| `P.llamada(texto, { x, y, hacia, a, lado })` | el nombre de una parte, con su raya hasta ella |
| `P.foco({ x, y, r, a })` | aparta todo con papel menos un círculo (rojo discontinuo) |
| `P.entra(n, a, { dx, dy, s, dura, sale })` · `el()` · `pon()` · `caja()` | para piezas propias |

### Dibujos (`objetos.js`, `figuras.js`)

| Dibujo | Opciones |
|---|---|
| `movil(ancho, { pantalla })` · `portatil(ancho, { pantalla })` | pantalla: `"app"`, `"mensajes"`, `"carga"`, `"grafica"`, `"vacia"` |
| `casa(ancho)` · `arbol(ancho)` · `caja(ancho)` · `documento(ancho)` | |
| `moneda(ancho, { simbolo })` · `reloj(ancho, { minutos })` · `bombilla(ancho, { encendida })` | `encendida` de 0 a 1; `minutos` mueve las agujas |
| `lupa(ancho)` · `engranaje(ancho, { giro, dientes, color })` · `rueda(ancho)` | |
| `persona({ ancho, pose, cara, pelo, colorPelo, piel, ropa, pantalon, semilla })` · `gente(n, { ancho, semilla, poses, caras })` | |
| `dibujo({ vb, silueta, cuerpo, ancho })` · `brillo(d)` · `C` | el constructor de dibujos nuevos y la paleta |

### El profesor y la cortina

`GESTOS` (saluda, senala, asiente, cejas, mira) y el sitio (`profesor` en update) mueven al profesor. `CORTINAS`
lleva la cortina de puntos.

## Cómo se dibuja algo nuevo

El kit no tiene una taza, un camión, un cerebro, una pizza ni un enchufe. Se dibujan en el `shots.js` del vídeo con
el constructor, y salen con el look solos si se siguen estos pasos:

1. **Mira la cosa de verdad y quédate con su silueta**: lo que la hace reconocible en negro sobre blanco (la taza:
   cilindro y asa; el camión: cabina más baja que la caja y dos ruedas; el cerebro: nube con surcos; la pizza:
   triángulo con borde). Si no se reconoce en silueta, cambia el punto de vista (de frente o de perfil, nunca en
   perspectiva rara; tres cuartos solo para cajas).
2. **Hazla con formas base** en un viewBox de unos 300 de ancho: `rect` con `rx`, `circle`, `ellipse` y `path` con
   curvas suaves. Cinco a doce formas. Nada de detalles de menos de 10 unidades.
3. **Píntala con la paleta**: un color principal (`C.mostaza`, `C.azul`, `C.salvia`, `C.madera`, `C.blanco`) y como
   mucho otro; el rojo, solo si ese detalle es lo que se tiene que mirar (el botón, el pedazo que falta).
4. **Ponle sombra propia** (el mismo color más oscuro en un trozo de abajo a la derecha, sin contorno) y **brillo**
   (`brillo("M… C…")`) si es redonda o de cristal.
5. **Pásala al constructor**: `dibujo({ vb: [300, 260], silueta, cuerpo, ancho })`. `silueta` son las formas de fuera
   sin `fill` (se rellenan de puntos para la sombra); `cuerpo`, todo el dibujo (contorno de tinta de 6 ya puesto).
6. **Ponla grande** con `P.dibujo(svg, { x, y, entra })`: 430 px o más si es lo principal del plano.
7. **Mírala en grande** (`ver.mjs <proyecto> 2.4`) y compárala con `muestras.jpg`: mismo grosor de contorno, misma
   sombra, mismos colores. Si se ve más fina o más detallada que la casa o el móvil, simplifícala.

Un ejemplo entero, una taza:

```js
import { dibujo, brillo, C } from "./objetos.js";
const taza = (ancho = 320) => dibujo({ ancho, vb: [300, 260],
  silueta: `<rect x="30" y="40" width="190" height="210" rx="26"/><circle cx="235" cy="140" r="58"/>`,
  cuerpo: `
    <circle cx="232" cy="140" r="50" fill="none" stroke="${C.tinta}" stroke-width="40"/>
    <circle cx="232" cy="140" r="50" fill="none" stroke="${C.azul}" stroke-width="28"/>
    <rect x="30" y="40" width="190" height="210" rx="26" fill="${C.azul}"/>
    <path d="M170 46 H214 V230 C214 240 206 246 196 246 H170 Z" fill="${C.azul2}" stroke="none"/>
    <ellipse cx="125" cy="48" rx="88" ry="16" fill="${C.madera2}"/>
    ${brillo("M58 90 V190")}` });
P.dibujo(taza(460), { x: 540, y: 980, entra: T.taza });
```

Para una **persona concreta** (una cocinera, un repartidor, una médica), se parte de `persona()` con su ropa y su
pelo y se le añade encima lo que la distingue (un gorro, una gorra, una bata) dentro de un `<svg viewBox="0 0 300
520">` con la misma receta. Para una **pantalla o interfaz** que no está (una app de banco, un mapa), se dibuja dentro
de `P.ventana` o de una tarjeta con rectángulos redondeados, texto de mentira (barras grises) y un solo botón rojo.
Para **algo que se mueve** (una rueda que gira, un vaso que se llena), el dibujo es una función de sus números y se
pasa a `P.dibujo` como `(t) => vaso(460, { lleno: range(t, a, a + 1) })`.

## Los subtítulos

`estilos/profesor/subtitulos.mjs`: arriba, en la línea de y 300, a la izquierda en x 90 (ancho 900), Instrument Sans
a 58 px en tinta, de 2 a 5 palabras por bloque cortando por el sentido (nunca una palabra sola). La palabra clave de
cada bloque, en Instrument Serif cursiva roja a 66 px. Cada palabra sale cuando se dice. Sin franja: el papel ya deja
leerlos, y nada se dibuja en y 250-310.

## La voz

Una sola toma por vídeo con los pasos de `METODO.md`. Las cifras van en `"texto"` con números («53 %») y en `"dicho"`
con letras. **Siempre que el guion diga IA, en lo que se dice se escribe «ía».** La boca del profesor sale de las
letras de cada palabra en el segundo en que se dice.

## Lo que no puede faltar

- El hook ya pasando en el fotograma 0: el título está (`entra: 0`), algo se mueve, el profesor saluda.
- Algo nuevo en cada frase: un título, un dibujo, una cifra que corre, una flecha que se traza, un sello.
- Lo que se dice, dibujado: 10 personas y 7 en rojo, no solo «7 de 10»; la caja que viaja, no solo «envío».
- La cosa principal grande (media pantalla) y con las cinco capas del look.
- El rojo en una o dos cosas por plano.
- Composiciones distintas en planos seguidos, y el profesor en más de un sitio en el vídeo.
- El profesor señalando lo nuevo y asintiendo con los golpes; nunca tapado ni tapando.
- La cortina de puntos entre apartados; un acercamiento lento siempre.

## Lo que ya ha fallado

| Lo que se vio | Cómo se arregló |
|---|---|
| Todos los vídeos se parecían: profesor abajo a la derecha, título y tarjeta, siempre. | Seis composiciones y seis sitios del profesor; la tarjeta es una de ellas, no la única. |
| Tarjetas pequeñas y vacías, con mucho hueco hasta el profesor. | Tarjeta de 960 desde x 60; o mejor, un dibujo grande sin tarjeta. |
| Un objeto diminuto que no se sabía qué era (una zapatilla de 300 px). | Redibujado grande (540 px) con silueta, suela y detalles; lo principal, 430 px o más. |
| El subrayado del título salía a rayas. | Se revela con `clip-path`, no con `stroke-dasharray` (con `non-scaling-stroke` se rompe). |
| Piezas mal colocadas: medidas a 0. | Se miden con el plano a la vista: `main.js` lo construye con `display: block`. |
| La página no cargaba (`waitForFunction: Timeout`). | Faltaba un archivo del kit en la copia del proyecto: copiar cada archivo nuevo. |
| El título que cae se salía por los lados. | El golpe empieza a 1,3 de escala, no más. |
| El sello tapaba lo que había que mirar. | A una zona vacía. Un sello nunca encima de lo importante. |
| El aro de una cifra salía más arriba (la cifra vacía al medir). | `.num` con `min-height: 1em` y la cifra con su texto final antes de medirla. |
| La sombra de puntos del bocadillo salía encima del texto. | El bocadillo es un envoltorio sin fondo: la sombra y el cuerpo (`.b-cuerpo`) son hermanos. |
| `P.dibujo` devolvía su pieza y no el nodo, y `P.punto` daba NaN. | Devuelve el nodo (`caja(nodo)` y `P.punto(nodo)` ya funcionan). |

## Mirar lo que se dibuja

Cada cambio se mira, no se supone:

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2`: una hoja del tramo. También `corte <n>`, `frase <n>`, `frases`,
  `planos`, `palabra <p>` y un segundo suelto en grande (`2.4`).
- `node motor/revisar.mjs <proyecto>`: las hojas de frases y cortes y los avisos.
- `node estilos/profesor/muestras.mjs`: la hoja de todo el kit; `--solo "<nombre>" --t 0.9`: una pieza en grande.
- `node motor/render.mjs <proyecto> --borrador`: el clip. Los títulos y sellos que caen de golpe salen como saltos en
  su aviso: si al mirarlos son eso, se quedan.

Se mira: que lo principal llene media pantalla, que nada se escriba encima del profesor ni en la franja del
subtítulo, que haya contorno y sombra de puntos en todo lo dibujado, y que el rojo esté en una o dos cosas.

## Cuando el motor no tiene lo que necesitas

1. **Un objeto o una persona que no está**: se dibuja con `dibujo()` siguiendo «Cómo se dibuja algo nuevo», en el
   `shots.js` del vídeo. Si al acabar sirve para muchos temas (una taza, una mesa), se puede proponer para el kit.
2. **Una pieza de diapositiva que no está** (una tabla, un calendario, un mapa de puntos): se monta con `el()`,
   `pon()` y `P.entra()`, con las clases que ya hay (`.tarjeta`, `.sombra`, `.rotulo`, `.num`) para que herede letra,
   borde y sombra; y se mueve con `P.entra(nodo, a)` o con una pieza propia `P.add({ n: nodo, en(t) { … } })` que solo dependa de t.
3. **Un movimiento de cámara que no está**: `mueve` acepta cualquier `[escala, y, origen x, origen y, x]` calculado
   con `kf(t, [[t0, [..]], [t1, [..]]])`.
4. **Algo que el DOM y el SVG no hacen** (3D, partículas por miles): no se fuerza. Se cuenta con un dibujo plano
   (una lupa, un corte, un antes y después) o se elige otro look; si es importante, se anota como hueco en el informe.
5. Si un arreglo toca `main.js`, `index.html` o una pieza del kit, se arregla en `estilos/profesor/motor/` y se copia al
   proyecto, y se apunta en «Lo que ya ha fallado».

## Dos turnos en una sola pista

Usa un contenedor por figura. Para dos turnos crea las instancias con `crearProfesor(nodoA, voz, 'ana')` y `crearProfesor(nodoB, voz, 'leo')`. La copia local de cada palabra incluye `hablante`, además de texto, inicio y fin. Cada figura conserva el reloj común. En los silencios ambas bocas se cierran. Mantén identificadores distintos, evita intervalos superpuestos y coloca las figuras fuera del texto. Sin tercer argumento se usa la voz completa.
