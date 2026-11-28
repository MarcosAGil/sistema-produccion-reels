# Gráfica

```
┌──────────────────────┐
│ ¿Sabías que... siete │  el subtítulo, arriba, con la palabra clave subrayada en rojo
│        70 %          │  la cifra grande, en tinta o en un acento, que cuenta
│  🛒 🛒 🛒 🛒          │  las cosas, de cartón, de pie sobre el papel y con su sombra
│   🛒 🛒 🛒   ╲        │  el hilo de tinta que une un dato con el siguiente
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│  todo sobre una hoja de papel milimetrado, en 3D: la cámara vuela por ella
└──────────────────────┘
```

Un vídeo de datos hecho como un informe en papel: todo pasa sobre **una sola hoja de papel milimetrado, enorme**, y
cada dato tiene su sitio en ella, uno debajo de otro. Un **hilo de tinta** los une en el orden en que se cuentan, y la
**cámara viaja por la hoja** siguiéndolo: de frente para leer un dato, tumbada y rasante para volar sobre algo largo,
y muy lejos al final para ver el informe entero. Las cifras son grandes y negras; las cosas de las que se habla (un
carrito, un camión, un formulario) son dibujos de línea con relleno de papel, de pie sobre la hoja como recortables de
cartón.

Va bien con cualquier tema que se cuente con cifras de verdad: porcentajes, rankings, antes y después, cuántos de
cada diez. No va bien con algo que no tiene datos (para eso, `monigotes` o `explicativo-3d`).

Ejemplo entero: `estilos/grafica/ejemplo/carritos-abandonados/` (41 s, siete de cada diez carritos se quedan sin
pagar). Las piezas, dibujadas y con su nombre: `estilos/grafica/muestras.jpg`.

## Cómo se hace un vídeo

Con los pasos y los comandos de `METODO.md`, como cualquier vídeo de la carpeta. Lo propio de este estilo:

1. `node motor/nuevo.mjs "<la idea>" --estilo grafica` copia la plantilla: `video/mundo.js` (la hoja, los sitios, el
   hilo y la cámara) y `video/planos/01-hook.js` (un hook de muestra: una línea que sube y cae, y el 70 % encima).
2. **El plan, por sitios.** Antes de dibujar, en `plan.md`, reparte los datos por la hoja: cada uno, su sitio (una
   `y`), uno debajo de otro, en el orden de la voz. Escribe qué hay en cada sitio y por dónde va el hilo.
3. **El mundo.** En `mundo.js`, las `y` de cada sitio (`A`, `B`...), los puntos del hilo (`HILO`, cada uno con el
   segundo en que llega) y las claves de la cámara (`camara`), frase a frase y cada una en una palabra.
4. **Los planos.** El 01 (el hook) tiene su propia cámara y dibuja solo su sitio. Del 02 al final, cada plano:
   - dibuja lo suyo en una función `dibujaX(g, cam, t)` y la apunta con `sitio({ nombre, y0, y1, dibuja })`;
   - en su `dibuja(g, t)` solo llama a `dibujaHoja(g, t)`: la hoja entera con la cámara de `mundo.js`;
   - entra con `entrada = "sigue"`: la cámara no corta, viaja.

   Así, cuando la cámara va de un dato al siguiente, se ven los dos, y al final puede alejarse y verlo todo. Los planos
   están partidos solo por orden (uno por frase va bien).
5. **Un solo corte:** del hook al plano 02, cuando la cifra del hook ya se ha posado. Las dos aperturas del hook
   (`video/aperturas/01-*.js`) dibujan en el mismo sitio A y acaban igual, para que el corte valga para las dos.
6. **El final vuelve al principio:** la cámara se aleja hasta ver la hoja entera y vuelve al sitio del hook, que está
   como lo dejó la frase 1. Así el vídeo enlaza al repetirse.

## El lenguaje

### El mundo: la hoja

- Coordenadas de hoja como las de la pantalla: x a la derecha, y hacia abajo. Con la cámara de frente y zoom 1, un
  píxel de hoja es un píxel de pantalla. El centro de la hoja (x = 0) es el centro de la pantalla.
- **Pegado al papel** (`enHoja`, `trazo`, `barra`, `tarjeta`, `cifra`, `texto`): se tumba con la hoja cuando la cámara
  se tumba. Lo normal para cifras, gráficas y rótulos.
- **De pie** (`dePie`): un recortable que mira siempre a la cámara y deja su sombra en el papel. Para las cosas
  (carritos, el camión, el ticket) y para una cifra que se tiene que leer aunque la cámara vaya rasante. Dentro, las
  piezas se dibujan con `cam = null`, con el pie en (0, 0) y hacia arriba.
- **Los sitios, con aire entre ellos.** Con zoom 1 se ven unos 1.900 de hoja de alto (y se leen bien unos 940, de
  y 500 a 1440 de pantalla). Entre el final de un sitio y el principio del siguiente, al menos 300: si no, lo de abajo
  asoma dentro de lo de arriba y se mete bajo el subtítulo.
- **El hilo** va por el borde izquierdo (x = -470), fuera de los datos: de cerca se sale de la pantalla, de lejos se
  ve uniéndolo todo. Solo cruza la hoja de lado a lado entre dos sitios, y por arriba.

### La paleta

Dos temas, `papel` (lo normal) y `noche`; se elige con una línea en `mundo.js`: `gr.usar("noche")`.

| Nombre | papel | noche | Para qué |
|---|---|---|---|
| `fondo` | `#f4f1e9` crema | `#0b0b0c` | la hoja |
| `tinta` | `#15130f` casi negro | `#f4f3ef` | casi todo: líneas, cifras, dibujos |
| `gris` | `#8b867c` | `#8a8a86` | rótulos secundarios, marcas de eje |
| `suave` | `#c9c2b4` | `#4a4a48` | casillas, líneas de referencia |
| `rojo` | `#e5412d` | `#ff5a44` | lo que se pierde, lo que está mal, lo que se va |
| `verde` | `#0f9a58` | `#2fd27f` | lo que se gana, lo que se arregla |
| `azul` | `#2a62f0` | `#5b8cff` | una referencia, sin juzgar (las visitas) |
| `ambar` | `#f0a01a` | `#ffb733` | un aviso; las cajas dentro de los carritos |

Los acentos significan **lo mismo en todo el vídeo.** Si el rojo es «lo que se pierde» en el hook, no puede ser «lo
importante» en la frase 4. Uno o dos acentos por sitio; el resto, tinta.

### La letra

- **Cifras:** Inter Tight 800, con los dígitos de ancho fijo (al contar no baila). El sufijo (`%`, `€`) va a la mitad
  de tamaño y subido. Una cifra principal, 200 a 320 de alto.
- **Títulos y rótulos grandes:** Inter Tight 700-800. **Texto:** Inter 600-700, de 32 (lo más pequeño, «antes»,
  «después») a 58.
- **Nunca JetBrains Mono en un número de eje:** su 0 se lee como un 8. Las marcas de eje van en Inter.

### La luz y el volumen

`hoja()` pone el papel con una luz suave en el centro, la rejilla en perspectiva (que se apaga a lo lejos) y el grano;
`vineta()` oscurece un poco las esquinas. Lo que se levanta del papel deja **sombra**: las barras (`levanta`), las
tarjetas, los dibujos y lo que está de pie. Eso es lo que hace que no parezca un PowerPoint: nada va plano sin sombra
salvo las líneas y el texto.

### La cámara

`vista({ x, y, zoom, inclina, gira, dy })`: (x, y) es el punto de la hoja que queda en el centro.

| Cómo | Valores | Para qué |
|---|---|---|
| de frente | `inclina: 0`, zoom 0,9 a 1,3 | leer un dato: una cifra, un ranking, unas barras |
| en perspectiva | `inclina: 0,6-0,85` | volar sobre algo largo (un formulario que crece hacia la cámara) |
| rasante | `inclina: 1-1,25`, zoom 2-3,5 | el hook: pasar entre cosas de pie, a ras del papel |
| lejos | zoom 0,3 con `inclina: 1,05` | el final: el informe entero alejándose hacia arriba |

- `recorrido([[t, {...}], ...])`: la cámara de `mundo.js`, clave a clave, sin tirones; el zoom va en escala
  logarítmica. Lo que una clave no dice se queda como en la anterior.
- `mezclaVista(a, b, u)`: para pasar de una cámara que sigue algo (la punta de una línea) a una fija. **La fija tiene
  que decir todo** lo que cambia la otra (`inclina: 0, gira: 0, dy: 0`): si no, se queda tumbada o girada.
- Tumbada, la cámara mira hacia arriba de la hoja: lo de y menor queda al fondo. Lo que sale hacia y mayor viene hacia
  la cámara.
- **Una clave quieta antes de irse:** cuando un dato remata (el ticket, el 12 en verde), la cámara se queda al menos
  0,3 s antes de viajar al siguiente. Los viajes, de 0,5 a 1 s, con el hilo por delante.

### Las transiciones

- Dentro del vídeo, **la cámara viaja**: el plano siguiente entra con `"sigue"` y no se nota el cambio.
- **Un corte**, el del hook al 02, de una cifra a la misma cifra (el 70 % del hook → el carrito que cae en el 70 %).
- Lo que se va, se va con movimiento: se tacha y sale de lado, se apaga al 30 %, se pliega. Nunca desaparece de golpe.

### Los subtítulos

`subtitulos.mjs` del estilo: Inter Tight 700 a 70, en la franja de la casa (y 318 a 482), sin fondo (`franja =
null`). La tinta se elige por lo que hay detrás (negra sobre el papel, blanca sobre algo oscuro), con un halo del color
del fondo. **La palabra clave lleva una barra de acento debajo** que se dibuja en 0,25 s (el rojo, o el que ponga el
plano en `gr.estado.acento`). Las palabras ya dichas, al 42 %.

## Las piezas

Todas en `estilos/grafica/kit/`, importadas como `import * as gr from "#estilos/grafica/kit/index.js"`. Cada una
recibe `(g, cam, ...)` y dibuja en coordenadas de hoja; con `cam = null`, dibuja tal cual (dentro de un `dePie`).

| Pieza | Qué es | Cómo se usa |
|---|---|---|
| `usar(nombre)`, `tema`, `color(c, al)`, `mezcla(a, b, u)` | el tema y sus colores | `gr.mezcla("tinta", "rojo", u)`: algo que se pone rojo |
| `vista`, `recorrido`, `mezclaVista`, `P`, `desproyecta` | la cámara | en `mundo.js` y en el hook |
| `enHoja(g, cam, x, y, dibuja, alto)` | dibujar pegado al papel | cualquier dibujo en su sitio de la hoja |
| `dePie(g, cam, x, y, dibuja, { sombra, al })` | un recortable de pie, con sombra | carritos, camión, ticket, una cifra en rasante |
| `hoja(g, cam, { rejilla })`, `vineta`, `veloArriba`, `foco` | el papel, las esquinas, un velo bajo el subtítulo, una luz | `hoja` lo primero de cada fotograma |
| `tarjeta(g, cam, x, y, ancho, alto, {...})` | un trozo de papel levantado | un formulario, una ficha, un paso |
| `curva(puntos, { recta })`, `en`, `enX` | una línea suave (o a tramos) y sus puntos | la línea de una gráfica, el hilo |
| `trazo(g, cam, curva, u, {...})` | la curva dibujada hasta u, con perspectiva | devuelve la punta: ahí va `punta()` |
| `punta`, `discontinua`, `flecha`, `arco`, `cota` | la punta que late, líneas a trazos, flechas, anillos, cotas | `arco` rodea lo que falla; `cota` marca «+35 %» |
| `cifra(g, cam, x, y, valor, {...})`, `cuenta(t, t0, t1, a, b)` | el número grande y el que corre | `gr.cifra(g, c, 0, y, gr.cuenta(t, t0, t1, 0, 70), { sufijo: " %" })` |
| `texto`, `leyenda` | rótulos, en una o varias líneas | `aparece` para que entren subiendo |
| `ejes`, `escala`, `escalaX`, `marcasX` | ejes y escalas | un eje del 0 al 100 % |
| `barra(g, cam, x, y, ancho, alto, u, {...})` | una barra de papel con sombra que crece | `tumbada`, `claro`, `rayada` (lo que falta) |
| `ranking(g, cam, t, x, y, filas, {...})` | barras tumbadas, cada una en su segundo, con número, texto y dibujo | `filas: [{ valor, texto, t, color, icono }]` |
| `unidades(n, columnas, paso, x, y)` | n sitios en cuadrícula | 10 carritos, 50 estudios |
| `rango(g, cam, esc, y, a, b, u, { media })` | una banda de a a b con la raya de la media | «van del 55 al 84 %» |
| `carrito`, `ojo`, `tarjetaCredito`, `camion`, `reloj`, `persona`, `paquete`, `estudio`, `ticket` | dibujos de línea con relleno de papel | `carrito({ lleno, marca: "si"/"no" })` se llena y lleva su check o su cruz |
| `casilla`, `boton`, `check`, `cruz` | piezas de formulario y marcas | `boton(..., { relleno, aprieta })` |

Si falta una pieza, se dibuja en el plano con la misma pluma (`lineWidth` 9 en un dibujo de 160, tinta, relleno
`tema.tarjeta`, la sombra de `dibujos.js`) y, si sirve para otros vídeos, se añade al kit.

## Lo que no puede faltar

- **Cada cifra, con su fuente** en `idea.md`, y en pantalla tal como la dice la voz (70 %, no 70,22 %).
- **Grande:** la cifra principal, 200 a 320; las cosas, 140 a 240. Si un sitio se ve pequeño, se acerca la cámara (zoom
  1,1 a 1,3) en vez de alejarla para que quepa todo.
- **Todo dentro:** lo importante entre y 500 y 1440 de pantalla, y a la izquierda de x 950 por debajo de y 1050.
  Cuenta la cámara: una cosa en x 400 de hoja con zoom 1,2 sale en x 1020.
- **Algo se mueve con la voz en cada frase:** una barra que crece, un número que corre, algo que cae, se tacha o se
  pliega. Una gráfica quieta mientras se habla es una diapositiva.
- **El hilo** une todos los sitios, y **el final** se aleja hasta verlos todos y vuelve al hook.
- **Los momentos, exportados** (`export const momentos`) para el sonido: cada caída, cada marca, cada barra.

## Lo que ya ha fallado

- **El «%» que desaparecía del subtítulo:** «35 %» con espacio dejaba «%» como palabra sin letras y se perdía. El
  ejemplo usa «35%» junto (la clave es «35%»). `motor/voz.mjs` ya junta el signo con su número; si un proyecto viejo
  lo tenía separado, se vuelve a pasar `node motor/voz.mjs <proyecto>` (no pide voz nueva).
- **Todo pequeño:** carritos de 140 en una fila de diez con zoom 0,95 se ven como iconos. Se arregló con menos cosas
  por fila, más grandes, y la cámara más cerca.
- **Los sitios demasiado juntos:** el ticket del sitio C asomaba bajo el subtítulo cuando la cámara estaba en el
  ranking. Más aire entre sitios (al menos 300 de hoja).
- **El hilo cruzando la pantalla en diagonal** por en medio de un dato. Ahora baja por el borde izquierdo y solo cruza
  entre dos sitios.
- **La cámara que se iba antes de tiempo:** el ticket del «gastos extra» se veía 0,6 s. Una clave quieta antes de cada
  viaje.
- **La cifra de pie que se sale por la derecha** con la cámara tumbada (la perspectiva la agranda). Más a la izquierda
  mientras la cámara va tumbada, y se aparta (se apaga) antes de que la cámara se acerque a otra cosa.
- **`mezclaVista` hacia una vista sin `inclina: 0, gira: 0`:** la gráfica final se quedaba torcida.
- **El 0 de JetBrains Mono** leído como un 8 en las marcas del eje: ahora Inter.
- **Una línea con remates redondos y transparencia** se oscurecía en las juntas: `trazo` la hace de un solo trazado.
- **La rejilla de lejos** (zoom 0,2) era una trama oscura: `dibujaHoja` la aclara cuando la cámara se aleja.
- **La rejilla que se apagaba un fotograma** con la cámara muy tumbada (veía tanta hoja que había demasiadas líneas y
  no dibujaba ninguna): ahora dibuja como mucho 400 por lado alrededor del foco.
- **El papel con manchas:** el grano y las fibras, muy flojos (0,06 y 0,035).
- **El subtítulo tapando su propia barra de acento:** se dibuja el halo, luego la barra, luego la letra.

`revisar.mjs` avisa de que los cortes «sigue» saltan cuando la cámara va deprisa justo en el cambio de plano: no es un
salto (es la misma cámara), pero mira `ver.mjs corte n` cada vez para comprobarlo y explícalo en `notas.md`.

## La hoja de muestras

`node estilos/grafica/muestras.mjs` dibuja `estilos/grafica/muestras.jpg`: cada pieza con su nombre, en papel y en
noche, con la cámara de frente y rasante, y los subtítulos. Mírala antes de dibujar: es lo que hay. Si añades una pieza
al kit, añade su muestra.
