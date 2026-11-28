# Líneas

```
┌──────────────────────┐
│ entre cinco, diez.   │  el subtítulo, arriba, fino y en minúscula; la clave, subrayada en coral
│                      │
│     ●      ┌───┐     │  personas: un punto de cabeza y líneas de cuerpo; cosas: contornos finos con un velo tenue
│    ╱│╲ ───▶│   │     │  lo que une o lleva: líneas y flechas que se dibujan solas
│    ╱ ╲     └───┘     │  lo que la voz marca, en un solo color de acento
│ ═══╱══╱══╲══╲═══════ │  un suelo que se pierde hacia el fondo y un charco de luz debajo de lo que manda
└──────────────────────┘  todo sobre negro, con la luz del sitio en su lado, rejilla de puntos y motas desenfocadas
```

## 1. Qué es

Un look hecho solo con **líneas finas color hueso y puntos blancos sobre negro**, con un brillo suave alrededor de cada
trazo y un único color de acento. Las cosas no se ilustran: **se dibujan mientras la voz las dice** (una línea sale de
un punto y llega a otro, un contorno se cierra, una flecha lleva algo de un sitio a otro) y la cámara se mueve con
ellas, en una vista 2D que se acerca, se aleja y gira, o en un mundo 3D de alambre con niebla.

No es un dibujo plano de icono: cada sitio tiene **profundidad** (un suelo que se pierde hacia el fondo, un charco de
luz bajo lo que manda, la luz del sitio en un lado, motas desenfocadas por delante) y la escena ocupa de y 520 a y 1440
de la pantalla, con la mitad de abajo llena.

Vale para cualquier tema porque sabe dibujar dos cosas: **metáforas** (un equipo es una red de puntos, aprender es un
punto hueco que se llena, lo complicado es un nudo) y **cosas reales reconocibles** solo con línea (un móvil con su
pantalla, una caja, la ventana de un programa, una persona andando o sentada, una moneda, una casa). Es sobrio y
tranquilo, pero nunca quieto: algo se dibuja, cae, corre o se cierra en cada frase. No va bien para enseñar el aspecto
real de un producto concreto (su color, su textura, su marca): para eso, otro look.

Ejemplo entero: `estilos/lineas/ejemplo/ley-de-brooks/` (45 s: por qué meter más gente en un proyecto que va tarde lo
retrasa más). Las piezas, dibujadas y con su nombre: `estilos/lineas/muestras.jpg` (`node estilos/lineas/muestras.mjs`
la rehace).

## 2. Cómo encaja en la carpeta y el contrato de sus planos

Es un look de tipo `lienzo`: los planos se dibujan en canvas en Node, con los nueve pasos y los comandos de
`METODO.md`, como cualquier vídeo. Los planos se escriben como en el explicativo (`guia/dibujar.md`): cada archivo de
`video/planos/` exporta `desde` (la palabra donde empieza) y `dibuja(g, t)`, y todo sale de `t` (nada se guarda de un
fotograma al siguiente; el azar, con semilla).

1. `node motor/nuevo.mjs "<la idea>" --estilo lineas` copia la plantilla: `video/mundo.js` (el color de acento y lo
   compartido) y `video/planos/01-hook.js`, un plano de muestra **sin tema** y comentado paso a paso (fondo, vista,
   rejilla, suelo y luz del sitio, la cosa ya en el primer fotograma, un punto que cae con su onda, una línea que
   llega a ella, una etiqueta y las motas). Se borra entero.
2. **El plan, por sitios y por figuras.** En `plan.md`, antes de dibujar:
   - una figura por frase: qué es cada cosa de la que se habla y cómo se dibuja (de verdad, con el kit de objetos;
     o en metáfora, con puntos y líneas). Que se entienda sin el subtítulo;
   - los sitios: cuatro o cinco, cada uno con su forma de mirar (2D de frente, 2D desde arriba, 3D detrás de algo
     que corre, 3D alto y lejos) **y su lado de la luz** (`foco` arriba a la izquierda, abajo a la derecha...). Un
     sitio nuevo en cada corte; nunca dos planos seguidos que se vean iguales (punto 3, Transiciones);
   - el primer fotograma de cada sitio ya se entiende: la cosa entera, centrada y con su borde claro (puede llegar
     con una escala o un fundido, nunca vacía, ni de canto, ni girada fuera de cuadro);
   - el sitio del hook vuelve al final, y el último fotograma lleva al primero.
3. **El mundo.** Lo que sale en más de un plano va en `video/mundo.js` una vez (el objeto del vídeo, la persona, sus
   colores, las cámaras con nombre). Así el hook, el plano que sigue y el final dibujan la misma cosa.
4. **Las piezas:** `import * as l from "#estilos/lineas/kit/index.js"`; el tiempo, el azar y la cámara 3D siguen en
   `#kit`: `k.tramo(t, a, b)` (0 a 1 entre a y b), `k.suave` y `k.entra` (curvas), `k.mez(a, b, u)` (de a a b según u),
   `k.pulso(t, t0, ancho)` (un golpe), `k.cuenta(t, a, b, desde, hasta)` (una cifra que corre), `k.azar(semilla)` (el
   azar con semilla: `const az = k.azar(7); az()` da de 0 a 1), y `k.mira`, `k.ruta`, `k.mezV` para la cámara 3D.
5. **Los subtítulos** los pone la carpeta con `estilos/lineas/subtitulos.mjs`: no se dibujan en el plano.

```js
import * as k from "#kit";
import * as l from "#estilos/lineas/kit/index.js";
import { v } from "#voz";

export const desde = (v) => v.frase(2).corte;   // 0,22 s antes de la frase: mejor que una palabra que se repite
const f = v.frase(2), Tanda = f.t("anda"), Tllega = f.t("llega");

export function dibuja(g, t) {
  // lo primero: pone la vista a cero. foco: la luz de este sitio, en su lado (otro sitio, otro lado)
  l.fondo(g, { luz: { y: 1000 }, foco: { x: 780, y: 820, al: 0.18, color: l.TINTA.oro }, acento: 0.3 * k.pulso(t, Tllega, 0.25) });
  const camina = k.suave(k.tramo(t, Tanda, Tllega));   // de 0 a 1 mientras anda
  const V = { x: k.mez(420, 640, camina), y: 1000, zoom: k.mez(1.45, 1.15, camina) };   // la vista sigue a quien anda
  g.save();
  l.vista(g, V);                                       // de aquí al restore, coordenadas del mundo 2D
  l.rejilla(g, V, { paso: 80, al: 0.14 });
  l.piso(g, V, 1240);                                  // el suelo: llena la parte de abajo
  l.cuerpo(g, k.mez(240, 640, camina), 1240, 560, 1, { pose: "anda", fase: l.frena(t, Tllega - 0.3, Tllega) * 6 });
  l.meta(g, 820, 1240, 520, l.frena(t, Tllega, Tllega + 0.4), k.tramo(t, Tanda, Tanda + 0.6), { color: l.TINTA.oro });
  l.reflejo(g, 820, 1240, 300, { color: l.TINTA.oro });
  g.restore();
  l.pantalla(g);                                       // la escala de las letras vuelve a la de la pantalla
  l.motas(g, t, { V });                                // las motas desenfocadas de primer plano
}
```

## 3. El lenguaje visual

### Paleta y luz

| Tinta | Color | Para |
|---|---|---|
| `TINTA.linea` | hueso (238,234,226) | casi todo: líneas, contornos, puntos, cifras |
| `TINTA.tenue` | gris (122,122,128) | lo de fondo, los ejes, el suelo, lo ya dicho, lo que se aparta |
| `TINTA.acento` | coral (255,98,66) | lo que la voz marca, lo que cuesta, lo que está mal, lo que viaja |
| `TINTA.frio` | azul (116,196,255) | lo que funciona, lo hecho, una pantalla encendida; el contrario del acento |
| `TINTA.oro` | ámbar (255,198,96) | lo que vale: dinero, premio, meta, una luz de casa |

- **El fondo** (`l.fondo`) es casi negro (`#060607`) con una luz suave y grande detrás de lo importante
  (`luz: { y }`, alfa 0,07), viñeta y grano muy fino. Nunca negro plano. En un momento fuerte, la luz se tiñe del
  acento durante 0,25 s (`acento: 0.3` con `k.pulso`).
- **La luz del sitio** (`foco` en `l.fondo`): un charco de luz más fuerte (alfa 0,14-0,26, radio 800-1000) detrás de
  lo que manda, del color del vídeo, en **un lado distinto en cada sitio** (arriba a la izquierda, abajo a la
  derecha, abajo en el centro...). Es lo que separa un sitio de otro a primera vista: sobre negro, con líneas finas,
  dos sitios con la luz en el mismo sitio parecen el mismo aunque el dibujo sea otro. Dentro de un plano la luz puede
  viajar con la cámara (de arriba a la izquierda hacia abajo mientras se aleja).
- **Colores con sentido: uno de acento, y como mucho otro con significado.** El acento del vídeo es el color de lo que
  la voz marca (coral si no hay motivo para otro; ámbar si el tema es dinero o premio; azul si es lo que funciona).
  Aparte, se puede usar **uno** de los otros con su significado fijo: azul para «hecho, funciona, encendido», ámbar
  para «vale, gusta», coral para «está mal, cuesta». Así, en un vídeo puede haber coral y azul (lo que haces y lo que
  hace el programa) o ámbar y coral (lo que gusta y lo torcido), pero **nunca tres** colores de acento en un vídeo.
  Si todo es acento, nada lo es: como mucho un 15 % de las líneas de un fotograma (la luz y los velos no cuentan).
- **Una línea nueva nace en acento y se calma a hueso** (`l.mezRgb(ACENTO, l.TINTA.linea, u)`): así se ve qué acaba de
  llegar.
- Los colores van como `"r,g,b"`; `l.c(TINTA.linea, 0.5)` da el `rgba`.

### Trazo y material

- **Todo es trazo:** `pintar` pone debajo dos brillos anchos y suaves (6× y 2,6× el ancho, alfa 0,07 y 0,16) y encima la
  línea. Anchos en px de pantalla: **2,4 lo normal; 1,2-1,6 lo de fondo; 3-4 lo que manda.** No engordan al acercar la
  vista (las piezas dividen el ancho por el zoom).
- **Lo único macizo son los puntos** (cabezas, unidades, lo que viaja), con su halo (`halo` 0,55-1). Radio 10-40 px.
- **El velo** es el material de las cosas: un relleno del mismo color de la línea a alfa **0,03-0,08** (0,12-0,16 lo
  encendido, lo que manda: la moneda, el hielo, el mueble que gusta) que da cuerpo a un objeto y lo separa de la
  rejilla sin dejar de ser línea. En un volumen (`caja`), la tapa lleva 1,7× el velo y el lado 0,4×: la luz viene de
  arriba a la izquierda. El velo de una pieza aparece con su `u`: con `u` 0 no hay velo; con `u` 1, entero.
- **Un relleno sin contorno** (el agua bajo una superficie, la luz de una pantalla, la sombra de algo): `l.velo(g, pts,
  { al, color, degradado: [y0, y1] })`. La superficie que ondea sale de `l.ola(x0, x1, y, t)`: sus puntos sirven a la
  vez para el `trazo` de la superficie y para el `velo` de debajo (`[...ola, [x1, fondo], [x0, fondo]]`).
- **Varias piezas como una sola:** `l.grupo(g, { x, y, giro, sesgo, escala, al }, (g) => { ... })` mueve, gira,
  tuerce (un mueble que se vence), escala o transparenta a la vez todo lo que dibujes dentro, sin `save`, `translate`
  ni `restore` a mano. Para que algo complejo aparezca o se vaya entero, `al` del grupo.
- **Esquinas redondeadas** en todo lo que es una cosa de verdad (`redondeo` 6-30 px): una esquina viva parece un
  esquema; una redondeada, un objeto.
- **Las cosas se dibujan, no aparecen:** todas las piezas reciben `u` (0 a 1, lo dibujado). Un contorno tarda
  0,4-0,8 s; un detalle (botones, renglones) llega después del contorno.

### Profundidad (lo que lo separa de un icono)

- **El suelo** (`l.piso(g, V, y)`): la línea del suelo de lado a lado y, debajo, líneas tenues que se juntan hacia un
  punto de fuga y rayas que se aprietan hacia el fondo. Es lo que llena la parte de abajo de la pantalla
  (y 1100-1440) cuando la escena pasa en un sitio con suelo. Si el sitio no tiene suelo (dentro del agua, una pantalla
  de cerca, una pared), esa franja la llena la propia cosa: el agua, el teclado, el calendario.
- **El charco de luz** (`l.reflejo(g, x, y, w)`) debajo de lo que manda: lo asienta y le da peso.
- **Las esferas** (`l.esfera`, radio 17-120): lo que pesa o lo que se cuenta en grande (las moléculas, una persona en
  una red, un planeta) es una esfera maciza con volumen, no un punto plano. Una o dos cosas por plano.
- **Las motas** (`l.motas(g, t, { V })`, después del restore): discos desenfocados muy tenues por delante de todo, que
  se mueven con la cámara más que el mundo. Siempre, en todos los sitios: es el desenfoque de profundidad del look.
- **Alguna línea que sale de cuadro** (una red que sigue fuera, el suelo, el agua de lado a lado): la escena no es un
  icono centrado en medio del negro.

### Letra

- Poppins 400 (`"Poppins Linea"`), fina como las líneas. En minúscula, sin negritas, sin exclamaciones.
- **En la imagen, solo lo que el subtítulo no dice:** una cifra que corre (`l.cifra`, 140-230 px), el nombre de lo que
  se señala (`l.etiqueta` o `l.rotulo`, 36-54 px), una medida (`l.cota`), lo que se escribe en una pantalla
  (`l.escrito`). Quieta al menos medio segundo. **En un clip corto casi nunca hace falta una etiqueta:** si el
  subtítulo ya nombra la cosa y la cosa se reconoce, la etiqueta sobra. Sí hace falta lo que el subtítulo no dice
  (las iniciales de los meses que hacen de un montón de puntos un año, los años de unas filas de fotos).
- **Texto que se escribe:** `l.escrito(g, texto, x, y, n, { mono, cursor })` con `n = l.tecleo(texto.length, t, a, b)`
  (letra a letra, a saltos de persona) y `cursor: l.parpadeo(t)` (el cursor parpadea desde el primer fotograma).
  Para texto que no se lee, `l.renglones(..., { saltos: true })`.
- Una cifra o un rótulo que no van atados a una cosa se dibujan pegados a la pantalla (después de `g.restore()` y de
  `l.pantalla(g)`: sin ella, la letra sale a la escala del zoom, más pequeña o más grande).
  Una etiqueta que señala algo va en el mundo, con la vista puesta: se mueve con lo que señala.
- Las cifras, como en España (1.225; 4,5); un año, como texto (`l.cifra(g, "1975", ...)`).

### Personas

- **`persona`** (un punto y medio círculo) para un grupo, un público, quién es quién: varias en fila o en corro.
- **`cuerpo`** (punto de cabeza y líneas de tronco, brazos y piernas) cuando alguien **hace** algo: `pose` "pie",
  "anda" (con `fase: t * 6`), "teclea" (`fase: t * 14`), "golpea" (martillar, clavar, amasar: `fase: t * 9`),
  "senala", "celebra", "sienta", "piensa"; `mezcla: { pose, u }` pasa de una a otra sin corte; `salto` (0 a 1) lo
  levanta del suelo con las piernas encogidas; `colores: { cabeza, tronco, brazos, piernas }` tiñe solo una parte (la
  cabeza que se alegra, el brazo que trabaja). Devuelve `manos` y `cadera` para darle algo en la mano (un móvil, una
  caja) o sentarlo en algo.
- Nunca cara, pelo ni ropa. Quién es se dice con el color (el que importa en acento o en frío, los demás en hueso o
  tenue) y con la postura. Alto de un cuerpo protagonista: 500-800 px del mundo.

### Objetos

- Una cosa de verdad se dibuja **de frente o en tres cuartos**, con su contorno redondeado, su velo y **dos o tres
  detalles que la hacen inconfundible** (el móvil: la isla de la cámara y los botones; la ventana: la barra con tres
  botones; la casa: la puerta con su pomo; la taza: el asa y el vapor). Nada más: ni sombras, ni texturas.
- Del kit: `caja` (cualquier volumen: un paquete, una nevera, un armario, un edificio), `movil`, `ventana` (un
  programa, una web, un terminal), `renglones` (texto o código que no se lee), `cursor`, `tecla` y `teclado`, `vaso`
  (un recipiente con su líquido que ondea), `casa`, `moneda`, `libro`, `reloj`, `balanza`, `engranaje` (con
  `engrana` para que casen). Lo demás se construye (punto 5).
- **La cosa antes que la metáfora:** si se puede enseñar lo que pasa de verdad (las fotos que se ordenan, el agua que
  se congela, el calendario que se llena), se enseña eso. Una metáfora genérica (engranajes para «el programa
  trabaja», una bombilla para «una idea») vale para cualquier tema y no cuenta nada de este.
- Lo principal **llena media pantalla** (alto 600-900 px del mundo a zoom 1, o la vista más cerca).

### Fondos

- Siempre el negro con luz de `l.fondo`. Para saber dónde estamos, **en 2D la rejilla de puntos** (`l.rejilla`,
  paso 70-100, alfa 0,12-0,22) y **en 3D el suelo de puntos** (`l.suelo`) que se pierde en la niebla.
- Un sitio se distingue de otro por la forma de mirar y la figura, no por el color del fondo.

### Cámara

- **En 2D** (una cuenta, un objeto, una pantalla, una mesa vista desde arriba): `l.vista(g, { x, y, zoom, giro })`
  encuadra el mundo 2D (1080 × 1920 a zoom 1). Zoom normal 1-1,8; un acercamiento a un detalle, hasta 2,5. `giro`
  hasta ±0,08 rad para que una vista quieta respire.
- **Dónde cae un borde del mundo:** sin giro, un punto del mundo sale en pantalla en
  `x = 540 + (x_mundo - V.x) × zoom` e `y = 960 + (y_mundo - V.y) × zoom` (`l.enVista(V, x, y)` lo calcula con giro).
  Antes de dar un encuadre por bueno, haz la cuenta con lo más alto de la escena (tiene que quedar por debajo de y 500:
  la franja del subtítulo es y 318-482) y con lo más bajo (por encima de y 1440). Si la cámara se acerca o sube, la
  cuenta se hace con el zoom y la `V.y` del final. Para fijar el suelo en un sitio de la pantalla mientras el zoom
  cambia: `V.y = y_suelo - (y_pantalla - 960) / zoom`. Un texto que la cámara lleva hacia el borde se apaga con
  `al: l.seVe(V, x, y)` (0 donde lo tapa Instagram).
- **Un empuje se nota si es de un 15 % o más** (de zoom 1,3 a 1,5, no de 1,1 a 1,15) y va atado a la frase: menos que
  eso, en el móvil y para `revisar.mjs`, es una imagen quieta.
- **En 3D** (algo que corre, un recorrido, volúmenes que crecen hacia el horizonte): la cámara del kit, `k.mira`,
  `k.ruta` y `k.mezV`; las piezas `linea3d`, `trazo3d`, `punto3d`, `aro3d`, `caja3d` con `niebla: [cerca, lejos]`.
- **Se mueve cuando la voz lo pide:** entra a lo que llega, se aleja cuando hay más, sube con lo que se dispara, sigue a
  lo que viaja. Con claves en las palabras (`k.tramo` entre dos palabras, `k.suave`), nunca a la deriva.

### Transiciones

- **Corte a otro sitio** en la palabra que lo trae (`entrada` por defecto). El sitio nuevo se ve distinto desde su
  primer fotograma: **la luz del sitio cambia de lado** (de arriba a la izquierda a abajo a la derecha), la cosa ya
  está dibujada en el corte (no empieza vacía), y la rejilla cambia de paso (70 ↔ 90) o la cámara de distancia. Sobre
  negro, solo con otro dibujo en el mismo sitio de la pantalla, `revisar.mjs` lo ve como el mismo sitio (y el que
  mira, también).
- **`"sigue"`** cuando es el mismo sitio con la misma cámara; las dos mitades dibujan exactamente lo mismo en el corte.
- **Dentro de un sitio, sin corte:** una cosa se convierte en otra delante de la cámara (el anillo de personas que baja
  a una fila de barras; la caja que se abre y su contenido sale por una flecha; la ventana que encoge hasta ser la
  pantalla de un móvil).
- **Antes del corte, todo quieto:** lo que tiembla, gira u ondea se para con `l.frena(t, a, b)`. Ningún destello
  cruza el corte.

## 4. Las piezas

Todas en `estilos/lineas/kit/` y dibujadas en `muestras.jpg`. Las de línea se dibujan **hasta u** y aceptan las
opciones de `trazo`: `ancho`, `color`, `al`, `brillo` (0 a 2), `discontinua: [trazo, hueco]`, `cabeza` (el punto que
va dibujando) y `desde`. Las de objeto aceptan además `velo` y `redondeo`.

**La tinta y la vista** (`tinta.js`)

| Pieza | Para |
|---|---|
| `fondo(g, { luz, acento })` | el fondo de cada fotograma; lo primero en `dibuja` |
| `vista(g, V)` · `pantalla(g)` · `enVista(V, x, y)` | encuadrar el mundo 2D; volver a la pantalla; dónde sale un punto |
| `rejilla(g, V, { paso, al })` | la rejilla de puntos 2D que se mueve con la vista |
| `mundo(g, V, fn)` | save + vista + restore en uno, y la escala de vuelta a la pantalla |
| `seVe(V, x, y, margen)` | 0 a 1: si lo tapa Instagram ahí (para apagar un texto que la cámara lleva al borde) |
| `grupo(g, { x, y, giro, sesgo, escala, al }, fn)` | varias piezas como una: moverlas, girarlas, torcerlas, transparentarlas juntas |
| `TINTA`, `c(rgb, a)`, `mezRgb(a, b, u)` | los colores |

**El trazo** (`trazo.js`): todo el look sale de aquí

| Pieza | Para |
|---|---|
| `trazo(g, pts, u, o)` | un camino de puntos que se dibuja solo; devuelve su punta `{ x, y, ang }` |
| `linea` · `flecha` · `suavizar(pts, n, cerrado)` | una recta; una flecha que saca la punta al llegar; un camino suave |
| `circulo` · `arco` · `elipse` · `poligono` · `rect` | formas que se dibujan desde un punto |
| `enCamino(pts, u)` · `medir(pts)` | dónde está algo que viaja por un camino |
| `pintar(g, o)` · `cabeza(g, x, y, r)` | pintar un camino propio (`g.beginPath()...`) con el trazo del look |
| `ola(x0, x1, y, t, { amp, largo, vel })` | los puntos de una superficie que ondea (agua, tela) |

**La profundidad** (`profundidad.js`)

| Pieza | Para |
|---|---|
| `fondo(g, { foco })` | la luz del sitio, en su lado (en `tinta.js`) |
| `piso(g, V, y, u, { fuga, alto, hondo })` | el suelo que se pierde hacia el fondo y llena la parte de abajo |
| `reflejo(g, x, y, w, { al, color })` | el charco de luz debajo de lo que manda |
| `esfera(g, x, y, r, { color, anillo })` | lo que pesa: una esfera maciza con volumen |
| `motas(g, t, { V, n, al, color })` | motas desenfocadas de primer plano (después del restore) |

**Los puntos** (`puntos.js`): lo único macizo

| Pieza | Para |
|---|---|
| `punto(g, x, y, r, { aplasta, hueco, halo })` | una unidad, una idea, lo que viaja; `hueco: 1`, lo que aún no está |
| `onda(g, x, y, u, R)` · `chispas(g, x, y, u, { n, R })` | el golpe de lo que llega; lo que revienta |
| `salto(a, b, u, alto)` | el salto de un punto de a a b, aplastándose al despegar y al caer |

**Las personas** (`personas.js`)

| Pieza | Para |
|---|---|
| `persona(g, x, y, alto, u)` | alguien en un grupo: cabeza y hombros |
| `cuerpo(g, x, y, alto, u, { pose, fase, mezcla, mira, salto, colores })` | alguien que hace algo (también teclea, golpea, salta); devuelve `{ cabeza, manos, cadera }` |

**Los objetos** (`objetos.js`): construir y modelos

| Pieza | Para |
|---|---|
| `forma(g, pts, u, { redondeo, velo, cerrada })` | **la pieza para todo lo nuevo**: un contorno con esquinas redondas y velo |
| `redondeado(pts, r)` · `rectR(g, x, y, w, h, r, u)` | los puntos de un contorno redondeado; un rectángulo redondeado |
| `caja(g, x, y, w, h, fondo, u, { ocultas })` | un volumen en tres cuartos; devuelve su `frente` y su `tapa` |
| `movil(g, x, y, alto, u, { encendida })` | un móvil; devuelve la pantalla para dibujar dentro |
| `ventana(g, x, y, w, h, u)` | un programa o una web; devuelve el hueco de dentro |
| `renglones(g, x, y, w, n, u, { codigo, marca })` | texto o código que no se lee |
| `cursor(g, x, y, tam, { clic })` | la flecha del ratón y su clic |
| `casa(g, x, y, w, u)` · `moneda(g, x, y, r, u, { gira, signo })` | una casa; dinero |
| `velo(g, pts, { al, color, degradado })` | un relleno sin contorno: agua, luz de una pantalla, sombra |
| `vaso(g, x, y, w, h, u, { nivel, t, ola })` | un recipiente con su líquido; devuelve la superficie |
| `tecla(g, x, y, w, h, u, { pulsa, signo, luz })` · `teclado(g, x, y, w, u, { pulsa, luz })` | teclear |

**Las metáforas y los esquemas** (`figuras.js`, `esquemas.js`)

| Pieza | Para |
|---|---|
| `red(g, nodos, u)` · `pares(n)` · `enCirculo(n, x, y, r)` | un grupo y lo que lo une |
| `grafica(g, x, y, w, h, fn, u)` · `barras(g, x, y, w, h, valores, u, { destaca })` | una curva que crece; cifras que se comparan |
| `pasos(g, nodos, u, { viaja, hechos })` | un proceso: sitios unidos por flechas y algo que viaja por ellos |
| `escalones(...)` + `salto` · `orbita` · `meta` · `reloj` | avanzar; girar alrededor; un objetivo; el tiempo |
| `porciones` · `libro` · `balanza` · `marca` | un reparto; algo escrito; comparar; sí o no |
| `engranaje(g, x, y, r, n, giro, u, { velo, radios })` · `engrana(A, n, ang)` | una máquina; el engranaje que casa con A (distancia y giro justos) |
| `cinta(g, pts, t, vel)` · `nudo(g, x, y, r, lio, t)` · `parte(u, i, n)` | un flujo; lo complicado; repartir un `u` |

**En 3D** (`espacio.js`), con la cámara de `#kit`

| Pieza | Para |
|---|---|
| `linea3d` · `trazo3d` · `punto3d` · `aro3d` | rectas, caminos, puntos y aros del mundo; más finos y apagados a lo lejos |
| `caja3d(g, cam, centro, [w, h, d], u, { giro })` | cualquier volumen de alambre en 3D |
| `suelo(g, cam, { paso, medida, centro, al })` | el suelo de puntos que dice dónde estamos |

**El texto y el tiempo** (`texto.js`, `tiempo.js`)

| Pieza | Para |
|---|---|
| `cifra(g, valor, x, y, { tam, dec, antes, despues, color })` | un número grande y fino que corre |
| `rotulo(g, texto, x, y, { tam, color })` | un nombre suelto |
| `etiqueta(g, texto, x, y, tx, ty, u, { lado })` | señalar una parte de algo, como en un plano técnico |
| `cota(g, x1, y1, x2, y2, texto, u, { aparte })` | una medida |
| `escrito(g, texto, x, y, n, { mono, cursor })` | un texto que se escribe letra a letra, con su cursor |
| `frena(t, a, b)` | lo vivo llega quieto al corte |
| `marcha(t, a, b, { sube, baja })` | algo que arranca, va a su marcha y frena (giro = velocidad × marcha) |
| `tecleo(n, t, a, b)` · `parpadeo(t)` | cuántas letras van escritas (a saltos); el cursor que parpadea |
| `k.mez` · `k.cuenta` · `k.azar` (de `#kit`) | mezclar dos valores; una cifra que corre; el azar con semilla |

## 5. Cómo se dibuja algo nuevo

Casi siempre lo propio del tema no está en el kit (una bicicleta, una nevera, un avión, una bolsa de la compra, una
planta, un servidor, una factura). Se construye en el plano, o en `video/mundo.js` si sale más de una vez:

1. **Busca la silueta de verdad.** ¿Cómo la reconoce alguien en un segundo? Piensa en su contorno de frente o de lado
   y en sus dos o tres detalles inconfundibles (la bicicleta: dos círculos y el triángulo del cuadro; la nevera: un
   bloque alto con la raya de la puerta y el tirador; la factura: una hoja con el borde de abajo en zigzag y renglones).
2. **Hazla con las formas base, en coordenadas del mundo y a su proporción real.** Un bloque: `caja` o `rectR`. Algo
   curvo: `forma` con `redondeo` grande, o `suavizar` y `trazo`. Ruedas, botones, platos: `circulo` y `elipse`. Una
   hoja, una bolsa: `forma` con 4-6 puntos y `redondeo` 10-20. Escríbela como función con `(g, x, y, escala, u, o)`.
3. **Si es un grupo de piezas** que se mueve junto (un mueble que se tuerce, un objeto que gira o se va), dibújalo
   dentro de `l.grupo(g, { x, y, giro, sesgo, al }, ...)` en coordenadas propias, con (0, 0) en su pivote.
4. **Contorno primero, detalles después:** el contorno con `u` de 0 a 0,6 y cada detalle con su tramo
   (`l.parte(u, i, n)` o `k.tramo(u, 0.6, 1)`). Así se dibuja sola, como el resto del look.
5. **Dale material:** `velo` 0,04-0,06 en la cara principal, ancho 2,4 en el contorno y 1,2-1,6 en los detalles.
   Si tiene volumen, que la cara de arriba tenga más velo que el lado.
6. **Color con sentido:** hueso; en acento solo la parte de la que habla la voz (la puerta que se abre, la rueda que
   gira); en ámbar, si es dinero o premio; en azul, si está encendido o funciona.
7. **Vida:** algo se mueve en ella con `t` (la rueda gira, la puerta se abre con `k.suave`, el vapor ondea), y frena
   antes del corte con `l.frena`. Algo que arranca, va y se para: `l.marcha(t, a, b)` por su velocidad.
8. **Colócala grande** (media pantalla), **asiéntala** (`l.reflejo` debajo, en su suelo) y, si hace falta nombrar una
   parte, con `l.etiqueta`.
9. **Mírala** con `node motor/ver.mjs <proyecto> <segundo>`. Si no se reconoce sin el subtítulo, falta un detalle o
   sobra uno: el libro de rectángulos parecía una almohada; con las hojas curvas y los renglones, es un libro.

`muestras.jpg` tiene dos construidas así (una taza: `forma` + `arco` + vapor con `trazo`; una silla: `caja` + cuatro
`linea` + el respaldo con `forma` abierta). Para una persona que usa algo: `cuerpo` con la pose y el objeto en su mano
(`const { manos } = l.cuerpo(...)`, y el objeto en `manos[1]`).

Para algo que no es una cosa (una idea, una relación), se busca la metáfora: muchos que se hablan, una `red`; algo que
avanza por fases, `pasos`; algo que se complica, `nudo`; dos opciones, `balanza`.

## 6. Los subtítulos

`estilos/lineas/subtitulos.mjs`: arriba (y 318-482), Poppins 64 en minúscula salvo siglas, de cinco palabras o 26
letras como mucho y sin mezclar frases. Cada palabra sube un poco y se aclara al decirse; las ya dichas quedan en gris.
La clave de cada frase se subraya con una línea coral que se dibuja de izquierda a derecha. No hace falta velo: el
fondo es negro. Nada de lo dibujado entra en esa franja.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- **El primer fotograma ya se entiende:** la cosa entera, centrada, con su borde claro y su luz. Nada de arranques
  vacíos ni de cosas de canto, oscuras o cortadas por el borde.
- **Profundidad en cada sitio:** la luz del sitio en su lado, el suelo o algo que llene la parte de abajo
  (y 1100-1440), el charco de luz debajo de lo que manda y las motas por delante.
- **Algo se dibuja en cada frase,** en sus palabras. Una línea que ya está y no hace nada es un esquema.
- **Una figura por frase,** la misma cosa con la misma figura todo el vídeo (si el producto es una caja, lo es en el
  hook, en la respuesta y en el final).
- **Lo principal, grande y reconocible:** media pantalla, con su contorno redondeado, su velo y sus detalles.
- **El acento solo en lo que la voz marca.**
- **Lo que llega, con su golpe:** un punto que cae lleva su onda (y chispas si es fuerte); un momento fuerte, un pulso
  de luz en el fondo (`acento` en `l.fondo`).
- **La rejilla o el suelo,** para que la cámara se note.
- **Las cifras que se dicen, en grande,** corriendo hasta su valor en su palabra.
- **El final enlaza con el principio.**

### Lo que ya ha fallado

- **Puntos gordos y halos grandes** tapan las líneas y la imagen se vuelve una mancha: radio 10-40 px y `halo` 0,55.
- **Líneas tan finas que no se ven en un móvil:** 2,2-2,6 lo normal, 3-4 lo que manda; en 3D, `ref` cerca de la
  distancia de la cámara.
- **Lo pequeño en medio del negro:** un objeto de 200 px a zoom 1 no se lee. Cámara cerca o el objeto más grande.
- **Una figura que no parece lo que es:** el libro de rectángulos parecía una almohada. Busca la forma de verdad.
- **Esquinas vivas y cajas sin velo:** una caja de cuatro rectas sobre la rejilla parece un esquema de pizarra; con
  `redondeo` y `velo`, un objeto.
- **Una opción como `color: undefined`** borraba el color por defecto y la línea no salía: el kit ya las ignora, pero
  pasa colores de verdad.
- **Un `desde` con una palabra que ya salió antes** hace que el plano empiece en otro sitio: usa
  `(v) => v.frase(n).corte`.
- **Un año con punto de miles:** `cifra(g, "1975", ...)`, como texto.
- **La cifra encima del dibujo:** una cifra va en un hueco libre, nunca sobre puntos ni líneas.
- **Una etiqueta con el texto fuera del cuadro:** si el punto de llegada está cerca del borde, `lado: -1` (el texto a
  la izquierda) o mueve `tx`.
- **Texto debajo de y 1440, en la columna x > 950 desde y 1050** (lo tapa Instagram) o dentro de la franja del
  subtítulo.
- **Lo que tiembla o gira sigue moviéndose al cortar:** `l.frena` y los destellos acabados 0,3 s antes.
- **Arranques muertos:** una ventana gris inclinada y vacía, una moneda de canto, un muñeco pegado al borde y un listón
  suelto. El primer fotograma tiene que enseñar ya la cosa (punto «lo que no puede faltar»).
- **Todo plano, de icono, centrado y con la mitad de abajo vacía:** sin luz del sitio, sin suelo, sin esferas ni
  motas, el look se ve un escalón por debajo de lo que es. La sección «Profundidad» es obligatoria.
- **Una metáfora genérica en lugar de la cosa:** unos engranajes para «el programa hace el resto» no dicen qué ha
  hecho el programa. Mejor la ventana que sigue en pantalla y enseña el resultado.
- **Algo que se acerca a la columna de la derecha** (x > 950 desde y 1050) o al borde: un brazo a 35 px del borde, un
  engranaje en x 990. Deja 60 px de margen con la zona útil.
- **Un texto que la cámara lleva por debajo de y 1440** (la etiqueta de una fila de abajo mientras la cámara se
  acerca): para la puerta es texto tapado. `al: l.seVe(V, x, y)`.
- **La letra a la escala del zoom:** una cifra dibujada tras `g.restore()` sin `l.pantalla(g)` sale del tamaño que
  diga el zoom de la vista (con zoom 2, a la mitad).
- **Cuatro clips de temas distintos que la puerta da por «parecidos»:** la puerta compara la media de gris de seis
  fotogramas de cada clip, y en este look (casi todo negro, líneas finas) cuatro clips completamente distintos dieron
  de 7,7 a 11,5 contra el mínimo de 14. Lo que la mueve es dónde hay luz y masa en la pantalla, no el dibujo: con la
  luz del sitio (`foco`) en lados distintos, la cosa principal con su velo encendido y la parte de abajo llena, dieron
  de 17,7 a 20,9. En el mismo vídeo pasa lo mismo con `revisar.mjs` en los cortes (avisa por debajo de 20): la luz
  del sitio nuevo en el lado contrario lo resuelve casi siempre. Si el sitio es otro y aún avisa, se apunta en
  `notas.md`.
- **Un empuje de cámara de menos del 15 %:** `revisar.mjs` da el tramo por quieto aunque algo se mueva. Empuja más
  (1,3 a 1,5) y átalo a la frase.
- **Engranajes de radios distintos que no casan:** el paso del diente depende del radio y del número de dientes; con
  `l.engrana(A, n, ang)` el segundo sale a la distancia justa, con el mismo paso y girado para entrar en los huecos.
- **El sesgo, el giro o la transparencia de un grupo, a mano** (`save`, `transform`, `restore`): con `l.grupo`.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2` hace una hoja de fotogramas; `node motor/ver.mjs <proyecto> 2.4`, uno
  grande. Mira la hoja antes de dar un plano por bueno.
- `node motor/revisar.mjs <proyecto>` hace las hojas de frases y cortes y avisa de lo que se mueve al cortar, del texto
  tapado y de los planos quietos.
- `node estilos/lineas/muestras.mjs` rehace la hoja de piezas. Si añades una pieza al kit, añádela también a la hoja.
- Preguntas al mirar: ¿se reconoce cada cosa sin el subtítulo? ¿lo principal llena media pantalla? ¿hay un solo
  acento? ¿algo se está dibujando en este momento?

## 9. Cuando el motor no tiene lo que necesitas

- **Un objeto:** se construye con `forma`, `caja`, `circulo` y `suavizar` (punto 5) en `video/mundo.js`. No se añade
  al kit una pieza de un tema: el kit solo guarda formas de construir y unos pocos objetos muy comunes que sirven de
  modelo.
- **Un efecto que no es línea** (una foto, un degradado de color, un relleno macizo grande, una textura): este look no
  lo hace. Se busca su versión en línea (una foto se vuelve un contorno; un relleno, un `l.velo`; una textura,
  renglones o puntos; un líquido, `l.ola` con su velo) o se cambia de look.
- **Un modelo 3D complejo:** con `caja3d`, `trazo3d` y `aro3d` se hace cualquier volumen de alambre; si hace falta
  más, se dibuja en 2D en tres cuartos con `caja` y `forma`.
- **Algo que debería estar en el kit para todos los vídeos** (una pieza de construir, no de un tema): se hace primero en
  el `mundo.js` del vídeo, se comprueba y se propone para `estilos/lineas/kit/` con su muestra.
