# Papel

```
┌──────────────────────┐
│  el agua se vuelve   │  el subtítulo, arriba, con la palabra clave subrayada con una barra de color
│      «hielo»         │
│   ┌──┐   ☺           │  las cosas: recortables de cartón DE PIE, con margen blanco, canto marrón y sombra
│   │▓▓│  /█\  ┌─────┐ │  una persona, un objeto, una pantalla, una cifra: todo con contorno de tinta y color vivo
│  ╱  [etiqueta] ╲     │  etiquetas de papel pegadas con cinta, flechas de tinta, el hilo que une una cosa con otra
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│  todo sobre UNA hoja de papel milimetrado enorme, en 3D: la cámara vuela por ella
└──────────────────────┘
```

Un vídeo hecho como una maqueta de papel encima de la mesa: todo pasa sobre **una sola hoja de papel milimetrado,
enorme**, y cada idea tiene su sitio en ella, una debajo de otra. Las cosas de las que se habla son **recortables de
cartón de pie**, con su margen blanco de tijera, su canto y su sombra, que **se levantan del papel** como en un libro
desplegable cuando la voz las nombra. Un **hilo de tinta** une las ideas en el orden en que se cuentan y la **cámara
viaja por la hoja** siguiéndolo: tumbada para ver las cosas de pie, de frente para leer una cifra, lejos al final.

Vale para cualquier explicación: personas (quién hace qué), objetos de casa (una nevera, un vaso, un mueble),
pantallas e interfaz (una app, un terminal), procesos (paso 1, 2, 3 con flechas), cifras y gráficas. No va bien
con lo que inquieta ni con lo que pide realismo (una textura de verdad, una cara reconocible).

Las piezas, dibujadas y con su nombre: `estilos/papel/muestras.jpg` (la hace `node estilos/papel/muestras.mjs`).
Un vídeo entero de ejemplo (datos de una tienda online, 41 s): `estilos/papel/ejemplo/carritos-abandonados/`. Es UNA
de las cosas que el look sabe enseñar, no un modelo que copiar: sus dibujos (carrito, camión, ticket) son de su tema
y viven en su carpeta (`video/dibujos.js`), no en el kit.

## Cómo encaja en la carpeta

```
estilos/papel/
  look.json, estandar.json   la ficha del catálogo y los números del look
  estilo.json                { "tipo": "lienzo", "plantilla": "plantilla" }: nuevo.mjs copia plantilla/ a video/
  plantilla/mundo.js         la hoja, los sitios, el hilo y la cámara (neutro: dos sitios de muestra)
  plantilla/planos/01-plano.js   un plano de muestra: un recortable que se levanta y una etiqueta; se cambia entero
  kit/                       SOLO ingredientes (abajo), importados como #estilos/papel/kit/index.js
  subtitulos.mjs             los subtítulos del look
  muestras.mjs, muestras.jpg todo lo que el kit sabe dibujar
  ejemplo/carritos-abandonados/   un vídeo entero de un tema (con sus dibujos propios)
```

Un vídeo se hace con los pasos y comandos de `METODO.md`: `node motor/nuevo.mjs "<la idea>" --estilo papel`. Es de
tipo lienzo: cada plano es un archivo de `video/planos/` que exporta `desde` (el segundo o la palabra en que empieza),
opcionalmente `entrada` (`"sigue"` para que la cámara no corte) y `dibuja(g, t)`, que pinta el fotograma del segundo
`t` en un lienzo de 1080 × 1920. Todo sale de `t`: nada se guarda de un fotograma al siguiente; el azar, con semilla
(`k.azar(7)`). La voz se lee con `import { v } from "#voz"` (`v.frase(2).t("palabra")`).

**El contrato de los planos, en este look:**

1. **El plan, por sitios.** En `plan.md`, reparte las ideas por la hoja: cada una, su sitio (una `y`), una debajo de
   otra, en el orden de la voz, con **al menos 1.500 de hoja entre dos sitios** si la cámara va tumbada (tumbada ve
   mucha hoja) y 1.000 si va de frente. Escribe qué hay en cada sitio, qué se levanta en qué palabra y por dónde va
   el hilo.
2. **El mundo** (`video/mundo.js`): las `y` de los sitios, el hilo (`gr.hilo([{ p, t }, ...])`) y la cámara
   (`gr.recorrido([[t, {...}], ...])`), clave a clave, cada una en una palabra.
3. **Los planos.** Cada plano dibuja lo de su sitio en una función `dibujaX(g, cam, t)`, la apunta con
   `sitio({ nombre, y0, y1, dibuja })` y su `dibuja(g, t)` solo llama a `dibujaHoja(g, t)`. Así, cuando la cámara
   viaja de una idea a la siguiente, se ven las dos y al final se puede ver todo. Del segundo plano en adelante,
   `export const entrada = "sigue"`.
4. **El hook** puede tener su propia cámara (una vista pegada a algo que se mueve) y cortar al plano 02 en una cosa
   que está igual en los dos lados del corte. Es el único corte; lo demás son viajes.
5. **El final vuelve al principio:** la cámara se aleja hasta ver la hoja entera y vuelve al primer sitio.

## El lenguaje visual

### La hoja y la luz

- Una hoja de papel crema `#f4f1e9` con su rejilla milimetrada (líneas finas cada 60, una más marcada cada 300) que
  se apaga a lo lejos, grano y fibras muy flojos (0,06 y 0,035), una luz cálida en el centro y las esquinas un 16 %
  más oscuras (`gr.vineta`). `gr.hoja(g, cam)` lo primero de cada fotograma; `gr.vineta(g)` lo último.
- Coordenadas de hoja como las de la pantalla: x a la derecha, y hacia abajo; con la cámara de frente y zoom 1, un
  píxel de hoja es un píxel de pantalla y x = 0 es el centro.
- **Bajo el subtítulo, un velo de papel** (`gr.veloArriba(g, 0.85)`) cuando la cámara va tumbada: lo que pasa por
  detrás no se come las letras. La plantilla ya lo pone.

### La paleta

Tres hojas: `papel` (lo normal), `kraft` (papel de estraza marrón, cálido, de taller o de casa) y `noche` (negro, para
algo serio o nocturno). Se elige con una línea en `mundo.js`: `gr.usar("kraft")`. Un vídeo, una hoja.

| Nombre | papel | Para qué |
|---|---|---|
| `fondo` | `#f4f1e9` | la hoja |
| `tinta` | `#15130f` | contornos, cifras, texto, el hilo |
| `tarjeta` | `#fbfaf6` | el margen blanco del recortable, etiquetas, papeles |
| `canto`, `carton` | `#c49a66`, `#dcb98a` | el grosor del cartón; las cajas |
| `rojo` | `#e5412d` | lo que se pierde, lo que está mal, lo que se va |
| `verde` | `#0f9a58` | lo que se gana, lo que sale bien |
| `azul` | `#2a62f0` | la referencia, «tú», lo neutro con color |
| `ambar` | `#f0a01a` | un aviso, el calor, el dinero |
| `cielo` | `#7cc3ee` | el agua, el frío, el cristal, una pantalla (relleno) |
| `rosa` | `#f08ab0` | un segundo protagonista, algo blando o vivo (relleno) |
| `piel(0..3)`, `pelo(0..2)` | cuatro tonos y tres | las personas |

- **Colores vivos y planos**, con una luz que baja de arriba (`gr.relleno`): un 22 % más claro arriba, un 10 % más
  oscuro abajo. Nada de degradados de colores distintos.
- **Los acentos significan lo mismo todo el vídeo.** Si el rojo es «lo que se pierde» en la frase 1, no puede ser «lo
  importante» en la 4. Dos acentos por sitio como mucho; el resto, tinta, papel y rellenos suaves (`cielo`, `rosa`,
  `carton`).

### El material: cartón recortado y tinta

- **Todo lo que es una cosa va de pie y recortado** (`gr.dePie`): margen blanco de 10 alrededor (como cortado con
  tijeras), canto de cartón de 7 por debajo, sombra suave detrás y una sombra ovalada en el papel (`sombra:` del
  ancho de la cosa más un 20 %). Es lo que hace que no parezca una diapositiva.
- **Contorno de tinta** en todo lo dibujado: un 3 % de lo que mide la cosa (9 en algo de 300; 5 como mínimo), puntas
  y esquinas redondas. Los detalles interiores, a la mitad.
- **Pegado al papel** (`gr.enHoja`, `cifra`, `texto`, `etiqueta`, `trazo`, `barra`, `tarta`): lo que es «escrito» o
  «impreso» en la hoja y se tumba con ella: cifras, rótulos, gráficas, flechas, el hilo.
- **Etiquetas de papel con cinta** (`gr.etiqueta`) para nombrar: pocas palabras, letra 46 a 70, un poco torcidas
  (−0,05 a 0,05).

### La letra

- **Cifras:** Inter Tight 800, con los dígitos de ancho fijo. Sufijo (`%`, `€`) a mitad de tamaño y subido. Una cifra
  principal, 200 a 320 de alto.
- **Rótulos, etiquetas, bocadillos:** Inter Tight 700-800, de 44 a 70. **Texto pequeño:** Inter 600, nunca menos de
  44 en pantalla.
- Los números de un eje, en Inter (nunca JetBrains Mono: su 0 parece un 8). JetBrains Mono, solo dentro de un
  terminal (`gr.codigo`).

### Las personas

`gr.persona(g, alto, {...})`: muñecos de papel recortado, cabeza redonda con dos puntos de ojos y una boca de una
línea, cuerpo de trapecio, brazos y piernas de tira gruesa con contorno. Una persona normal mide **340 a 400** de
hoja; en grupo (`unidades`), 220 a 260.

- `pose`: `quieta`, `saluda`, `senala`, `celebra`, `piensa`, `lleva`, `hombros`. `camina: t * 1.6` la hace andar.
- `gesto`: `feliz`, `serio`, `sorpresa`, `triste`. `mira: -1` la gira.
- Variedad sin pedirla: cambia `piel` (0 a 3), `pelo` (0 a 2), `peinado` (`corto`, `largo`, `mono`, `rizo`, `calvo`),
  `ropa` y `pantalon`. Nadie con nombre ni parecido a alguien real.
- `mano: (g) => gr.movil(g, 90)` le pone algo en la mano derecha. `gr.bocadillo` para lo que dice.

### Los objetos

Se construyen con las **formas base** (`bloque`, `cilindro`, `placa`, `bola`, `cuna`) y se detallan en su cara con
`cara: (g, x, y, w, h) => {...}`. Una nevera es un `bloque` alto `tarjeta` con dos rayas; un vaso, un `cilindro`
`cielo` al 85 %; un edificio, un `bloque` `ambar` con ventanas; un dado, un `bloque` con puntos; una lata, un
`cilindro` `rojo` con una franja. Pocas partes y grandes; se tienen que reconocer a 300 de alto.

### Las pantallas y la interfaz

`movil`, `pantalla` y `ventana` (de pie, como objetos) con lo de dentro dibujado en su `dentro: (g, w, h) => {...}`:
`renglones` (texto de mentira que se escribe), `casilla`, `boton`, `interruptor`, `puntero` (con su clic) y `codigo`
(un terminal que se escribe letra a letra). Nada de logos ni de apps reales.

### Las gráficas

`ejes`, `barra` (de papel levantado, con sombra), `ranking`, `tarta` (de cartón, con una porción que sale),
`unidades` (n cosas en cuadrícula: «7 de cada 10» con personas), `rango`, `cota` («+35 %»), `cifra` y `cuenta` (el
número que corre). De frente para leerlas.

### La cámara

`gr.vista({ x, y, zoom, inclina, gira, dy })`: (x, y) es el punto de la hoja que queda en el centro.

| Cómo | Valores | Para qué |
|---|---|---|
| tumbada | `inclina: 0,7-1,0`, zoom 1-1,4, `gira` ±0,2 | lo normal: las cosas de pie se ven de pie, con su sombra |
| rasante | `inclina: 1,05-1,2`, zoom 1,6-3 | un hook: pasar entre cosas de pie, a ras del papel |
| de frente | `inclina: 0`, zoom 0,9-1,3 | leer: una cifra, una gráfica, una pantalla |
| lejos | zoom 0,3 con `inclina: 0,9` | el final: todos los sitios a la vez |

- `gr.recorrido([[t, {...}], ...])`: la cámara clave a clave, sin tirones; lo que una clave no dice se queda como en la
  anterior. `gr.mezclaVista(a, b, u)` para pasar de una cámara que sigue algo a otra fija (la fija lo dice todo:
  `inclina`, `gira`, `dy`).
- Tumbada, mira hacia arriba de la hoja: lo de `y` menor queda al fondo. Con `inclina` 1 se ve el horizonte a media
  pantalla: deja el sitio en la mitad de abajo (`dy: 150`) o baja `inclina` a 0,8.
- **Nunca quieta:** aunque no viaje, que derive un poco (zoom ±5 %, `gira` ±0,05 en 2 s). Una clave quieta de 0,3 s
  cuando algo remata, y viajes de 0,5 a 1 s con el hilo por delante.

### Las transiciones

- **Dentro del vídeo, la cámara viaja** de sitio en sitio (`entrada = "sigue"`): el cambio de plano no se nota.
- **Lo que entra, se levanta del papel:** `dePie(..., { sube: k.tramo(t, t0, t0 + 0.6) })`, en la palabra que lo
  nombra. Las etiquetas caen y se posan (`aparece`), las cifras suben (`sube`), los trazos se dibujan (`u`).
- **Lo que se va, se va con movimiento:** se tumba otra vez (`sube` de 1 a 0), se tacha (`gr.tacha`), se apaga al
  30 % o sale de lado. Nunca desaparece de golpe.
- Un solo corte, si hace falta: del hook al plano 02, en una cosa que está igual a los dos lados.

## Las piezas

Todas en `estilos/papel/kit/`, con `import * as gr from "#estilos/papel/kit/index.js"`. Las que reciben `cam`
dibujan en coordenadas de hoja; con `cam = null` dibujan tal cual (dentro de un `dePie` o de una tarjeta). Las cosas
(`figuras`, `formas`, `ventana`) tienen el **pie en (0, 0)** y crecen hacia arriba; las marcas (`check`, `cruz`) van
centradas.

| Archivo | Piezas | Qué son |
|---|---|---|
| `paleta.js` | `usar`, `paleta`, `col`, `color`, `mezcla`, `piel`, `pelo`, `letra`, `estado` | las tres hojas, los colores y la letra |
| `camara.js` | `vista`, `recorrido`, `mezclaVista`, `P`, `desproyecta`, `enHoja`, `dePie`, `rebote` | la cámara, pegar al papel y poner de pie |
| `hoja.js` | `hoja`, `vineta`, `veloArriba`, `tarjeta`, `foco` | el papel, las esquinas, el velo del subtítulo, un papel levantado, una luz |
| `recorte.js` | `recortable`, `pluma`, `relleno`, `tono`, `linea`, `poli`, `sombra`, `sinSombra` | el cartón recortado y la pluma para dibujar cosas nuevas |
| `formas.js` | `bloque`, `cilindro`, `placa`, `bola`, `cuna`, `rayas` | las formas base de cualquier objeto |
| `figuras.js` | `persona`, `movil`, `pantalla`, `documento`, `casa`, `arbol`, `caja`, `moneda`, `monedas`, `reloj`, `bombilla`, `check`, `cruz` | lo más común, como modelo de cómo se dibuja |
| `interfaz.js` | `ventana`, `renglones`, `codigo`, `casilla`, `boton`, `interruptor`, `puntero` | pantallas y lo de dentro |
| `trazos.js` | `curva`, `trazo`, `punta`, `flecha`, `flechaCurva`, `discontinua`, `arco`, `cota`, `tacha`, `hilo` | líneas de tinta que se dibujan solas |
| `texto.js` | `cifra`, `cuenta`, `texto`, `leyenda`, `etiqueta`, `cinta`, `bocadillo`, `insignia` | números, rótulos y papeles con letra |
| `graficos.js` | `ejes`, `escala`, `escalaX`, `marcasX`, `barra`, `ranking`, `unidades`, `rango`, `tarta`, `enPantalla` | gráficas de papel |

Ejemplos de uso:

```js
// una persona que se levanta en «tu» y saluda
gr.dePie(g, cam, -180, Y + 200, (g) => gr.persona(g, 360, { pose: "saluda", ropa: "verde", t }),
  { sombra: 200, caja: [300, 400], sube: k.tramo(t, v.t("tu") - 0.1, v.t("tu") + 0.5) });
// un móvil con una app dentro y un botón que se aprieta
gr.dePie(g, cam, 200, Y + 220, (g) => gr.movil(g, 420, { dentro: (g, w, h) =>
  gr.boton(g, 20, h - 100, w - 40, 72, "Enviar", { relleno: "verde", aprieta: k.pulso(t, T, 0.1) }) }), { sombra: 220, caja: [240, 460] });
// tres pasos con su número, unidos por flechas que se curvan
[0, 1, 2].forEach((i) => gr.insignia(g, cam, -300 + i * 300, Y, i + 1, { aparece: k.tramo(t, T + i * 0.4, T + i * 0.4 + 0.3) }));
gr.flechaCurva(g, cam, [-240, Y], [-60, Y], k.tramo(t, T + 0.2, T + 0.6));
// una cifra que corre y su etiqueta
gr.cifra(g, cam, 0, Y - 300, gr.cuenta(t, T, T + 0.8, 0, 35), { tam: 260, prefijo: "+", sufijo: " %", color: "verde" });
gr.etiqueta(g, cam, 0, Y - 120, "al año", { tam: 52, aparece: k.tramo(t, T + 0.6, T + 0.9) });
```

**`dibuja` dentro de `dePie` recibe el lienzo:** escríbelo siempre `(g) => ...`. Con `() => ...` sale bien pero sin
el recorte de cartón (dibuja en el lienzo de fuera).

## Cómo se dibuja algo nuevo

Lo que el kit no tiene (un cubito de hielo, un sofá, una vaca, un servidor, una maleta) se dibuja en el plano, o en
un archivo del proyecto (`video/dibujos.js`), así:

1. **Busca su forma base.** ¿Es una caja (nevera, sofá, servidor, maleta, cubito)? `bloque`. ¿Redondo y alto (vaso,
   lata, tronco, columna)? `cilindro`. ¿Plano (cartel, puerta, carta)? `placa`. ¿Una pelota, una cabeza, un planeta?
   `bola`. ¿Un tejado, una montaña? `cuna`. Si son dos o tres, se ponen una encima de otra (un sofá: un `bloque`
   bajo y ancho de asiento y otro detrás de respaldo; una maleta: `bloque` más un asa con `pluma`).
2. **Dibújalo con el pie en (0, 0)** y hacia arriba, centrado en x, a su tamaño de pantalla final (300 a 450 para la
   cosa principal), en una función `(g, opciones) => {...}` con sus opciones (`color`, `al`, lo que se mueva).
3. **Rellena con un color de la paleta** (`gr.relleno(g, "cielo")` sobre el camino), **contorno con la pluma**
   (`gr.pluma(g, grosor)`, un 3 % de lo que mide) y las caras de lado con `gr.tono(color, -0.2)` (la tapa, `+0.3`).
4. **Detalles en su cara**, pocos y gruesos: con `cara: (g, x, y, w, h) => {...}` de la forma base, o con `pluma` y
   `linea` a la mitad de grosor. Si tiene que «sentir» algo, una cara como la de `persona` (dos puntos y una línea)
   le basta; no le pongas ojos a todo.
5. **Ponlo de pie** con `gr.dePie(g, cam, x, y, (g) => miCosa(g, ...), { sombra, caja, sube })`. `caja` = su ancho y
   su alto más un 20 % (si el recorte corta un trozo, agrándala). Ya tiene margen blanco, canto y sombra: no le
   dibujes sombra propia.
6. **Muévelo con la voz:** que se levante (`sube`) en su palabra, que algo suyo cambie en la siguiente (se llena, se
   abre, cambia de color con `gr.mezcla`, gira con `ladea`), y que el hilo o una flecha lo una con lo siguiente.
7. **Míralo** con `node motor/ver.mjs <proyecto> <segundo>` a tamaño grande antes de seguir: ¿se reconoce a la
   primera?, ¿el contorno es igual de grueso que el de las piezas del kit?, ¿llena media pantalla?

Si la cosa nueva sirve para cualquier vídeo (no es de un tema), apúntalo en el informe para el kit; si es de un tema,
se queda en el proyecto.

## Los subtítulos

`subtitulos.mjs` del look: Inter Tight 700 a 70, arriba (franja de y 318 a 482), sin caja. La tinta se elige por lo
que hay detrás (oscura sobre el papel, clara sobre noche), con un halo del color del fondo. **La palabra clave lleva
una barra de color debajo** que se dibuja en 0,25 s (el rojo, o el que ponga el plano en `gr.estado.acento`). Las
palabras ya dichas, al 42 %. Bloques de 6 palabras o 30 letras como mucho.

## Lo que no puede faltar

- **Grande:** la cosa principal llena media pantalla (300 a 450 de alto con zoom 1 a 1,3); la cifra principal, 200 a
  320. Si un sitio se ve pequeño, se acerca la cámara en vez de alejarla para que quepa todo.
- **De pie y recortado:** todo lo que es una cosa va con `dePie` y su sombra. Si un fotograma solo tiene cosas pegadas
  al papel y la cámara de frente, parece una diapositiva: tumba la cámara o levanta algo.
- **Algo se mueve con la voz en cada frase:** algo que se levanta, una cifra que corre, un trazo que se dibuja, una
  persona que saluda o anda. Y la cámara nunca quieta del todo.
- **Todo dentro:** lo importante entre y 500 y 1440 de pantalla, a la izquierda de x 950 por debajo de y 1050.
  Cuenta la cámara: algo en x 400 de hoja con zoom 1,2 sale en x 1020.
- **El hilo** une los sitios; **el velo** bajo el subtítulo cuando la cámara va tumbada.
- **Cada cifra, con su fuente** en `idea.md`, y en pantalla tal como la dice la voz.
- Dos vídeos de temas distintos no comparten planos: el kit son ingredientes; los planos se dibujan de nuevo.

## Lo que ya ha fallado

- **El sitio de arriba bajo el subtítulo:** con la cámara tumbada se ve mucha hoja hacia el fondo, y lo del sitio
  anterior asomaba detrás de las letras. Ahora: 1.500 de hoja entre sitios con la cámara tumbada, y `veloArriba`.
- **El desplegable que ya estaba casi de pie al 25 %:** el primer `rebote` subía demasiado deprisa. Ahora gira como
  una solapa (lento al principio) y se pasa un 7 % antes de quedarse.
- **`dePie(..., () => ...)`** dibuja sin recorte (el lienzo de fuera): siempre `(g) =>`.
- **Dos piezas con el mismo nombre** en el kit (`pantalla`) hacían que ninguna se exportara: la de las gráficas se
  llama `enPantalla`.
- **Todo pequeño** (en el ejemplo): cosas de 140 en una fila de diez con zoom 0,95 se ven como iconos. Menos cosas,
  más grandes, la cámara más cerca.
- **La cifra de pie que se sale por la derecha** con la cámara tumbada (la perspectiva la agranda): más a la izquierda.
- **`mezclaVista` hacia una vista sin `inclina: 0, gira: 0`:** la gráfica se quedaba torcida.
- **El 0 de JetBrains Mono** leído como un 8 en un eje: los ejes, en Inter.
- **La rejilla de lejos** era una trama oscura: `dibujaHoja` la aclara cuando la cámara se aleja; y con la cámara muy
  tumbada dibuja como mucho 400 líneas por lado (antes se apagaba un fotograma).
- **El subtítulo tapando su propia barra:** se dibuja el halo, luego la barra, luego la letra.

## Mirar lo que se dibuja

- `node estilos/papel/muestras.mjs` y abre `muestras.jpg`: lo que hay, antes de dibujar.
- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2 --ancho 140`: la hoja de fotogramas. Busca: cosas que se cortan con el
  borde o el recorte, letras bajo el subtítulo, fotogramas sin nada de pie, la cámara quieta.
- `node motor/ver.mjs <proyecto> 2.4`: un fotograma grande para el detalle (contorno, margen, sombra).
- `node motor/revisar.mjs <proyecto>`: los avisos (lo que tapa Instagram, el fondo detrás del subtítulo) y los cortes.
- `node motor/render.mjs <proyecto> --borrador`: el clip en movimiento.

## Cuando el motor no tiene lo que necesitas

- **Una cosa que no hay:** se dibuja con las formas base y la pluma (arriba, «Cómo se dibuja algo nuevo»).
- **Una textura de verdad** (una foto, madera real): no; este look es papel y tinta. Se sugiere con color y dos rayas.
- **Una gráfica que no hay** (líneas apiladas, un mapa): con `trazo`, `curva`, `barra`, `escala` y `texto`; un mapa es
  una `tarjeta` con caminos de `trazo` y chinchetas (`bola` pequeña de pie).
- **Mucho texto:** no cabe; una etiqueta de dos o tres palabras y la voz dice el resto.
- **Algo que necesita otra librería** (3D de verdad, física): no se instala nada. Se finge con `dePie`, `sube`,
  `ladea` y la cámara; si no se puede, se anota como hueco en `notas.md` del proyecto.
- **Si una pieza del kit falla** (se corta, sale mal con una paleta), no se arregla en el proyecto copiando el kit: se
  anota y se avisa para arreglarla en `estilos/papel/kit/`.
