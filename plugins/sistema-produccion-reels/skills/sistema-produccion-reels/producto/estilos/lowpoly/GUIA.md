# Low poly

```
┌──────────────────────┐ y 0
│ ░ lo tapa Instagram ░│
│······················│ y 300 (100 en la imagen pequeña)
│ ┌────────────────┐   │  ventana de diálogo, cifra o etiqueta de juego, letra de píxel con tildes
│ │ ¿SABES CUÁNTO? │   │
│ └────────────────┘   │  LA COSA PRINCIPAL: persona de cajas, objeto de 4 a 8 lados, con su sombra de disco
│   ▟█▙     ▲▲  ▒▒▒    │  (centro hacia y 770; ocupa de y 300 a y 1230)
│ ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ │ y 1230 (410)
│ [tu paquete sale]    │ y 1242 a 1347: subtítulo en rótulo de consola (nada importante aquí)
│ ░ lo tapa Instagram ░│ y 1440 hacia abajo
└──────────────────────┘
```

El mismo esquema sobre un fotograma de verdad, con la zona buena y la franja del subtítulo marcadas, es la pieza
«zonas del cuadro» de `muestras.jpg` (`node estilos/lowpoly/muestras.mjs --solo "zonas del cuadro"`).

El 3D de una consola de 1997. Pocos polígonos con sombreado plano, la imagen pintada a 360 × 640 y ampliada con vecino
más próximo, vértices que tiemblan al moverse porque se pegan a la rejilla de píxeles, texturas de 16 a 32 píxeles,
color reducido a 15 bits con trama, niebla del color del horizonte y rótulos de juego (ventanas de diálogo, cifras de
arcade, barras). Vale para cualquier tema: una persona, una casa, un móvil, un proceso o una cifra se construyen con
las mismas formas base y heredan el look solas.

Mira primero `estilos/lowpoly/muestras.jpg`: todas las piezas del kit, con el nombre de cada función.

## 1. Cómo encaja en la carpeta

- `node motor/nuevo.mjs "<la idea>" --estilo lowpoly` crea el proyecto con `video/escena/` (copia de
  `estilos/lowpoly/motor/`: `index.html`, `escena.json` y `src/`). Lo que cambies ahí es solo de ese vídeo.
- La plantilla (`src/shots.js`) trae un plano de muestra sin tema: una peana de estudio, una persona que saluda, una
  caja que aparece con rebote y una etiqueta con la palabra clave de la frase 1. Se borra y se escriben los planos del
  vídeo. El resto de `src/` (el kit) no se toca para un vídeo.
- `escena.json` pide la captura a 1080 × 1920 (así el ×3 es exacto). No lo cambies.
- Los subtítulos los pone la carpeta con `estilos/lowpoly/subtitulos.mjs`. En `shots.js`, `CAPTIONS = []`.
- **Esta guía manda sobre `METODO.md` y `guia/dibujar.md` en dos cosas**, a propósito: el subtítulo va a 2/3 de la
  altura (y 1242 a 1347), no arriba (y 318 a 482), y la cámara de este look deriva siempre un poco (allí se pide que
  no derive sola). Todo lo demás de `METODO.md` vale igual. Cuando `revisar.mjs` avise de algo en y 318 a 482, en este
  look no es un fallo: lo que no puede tapar nada es la franja de y 1242 a 1347.
- Se mira y se hace igual que todo: `ver.mjs`, `revisar.mjs`, `render.mjs --borrador`.

### El contrato de `src/shots.js`

```js
import { v as voz } from '/escena/voz.js';
export const DURATION = voz.duracion;
export const CAPTIONS = [];
export const FADES = [[3.1, 3.3, 3.35, 3.55, '#000000']];   // fundido con trama: [empieza, lleno, sigue, acaba, color]

function entrega({ mundo }) {                     // un plano: se llama por el nombre de la función
  const scene = mundo({ luz: 'tarde' });          // luz, cielo y niebla
  scene.add(calle());                             // un sitio
  const c = cam(52);
  return { scene, camera: c, update(lt, t, hud) { // lt: segundo del plano; t: del vídeo; hud: lo pegado a la pantalla
    deriva(c, A, B, lt, 0, 3);
    return { temblor: 1, afin: 0.5, niveles: 31 };  // el grado de consola vieja (opcional)
  } };
}
export const SHOTS = [{ start: 0, end: voz.frase(2).inicio, build: entrega }, ...];
```

- `build({ mundo })` se llama una vez por plano; `update(lt, t, hud)` en cada fotograma. Todo sale de `t`: la carpeta
  dibuja fotogramas sueltos y sin orden. Azar siempre con `azar(semilla)`.
- Los segundos salen de la voz: `voz.frase(n).inicio`, `voz.t('palabra')`, `voz.frase(n).t('palabra')`.
- `tr: 'sigue'` en un plano hace que el siguiente entre sin corte (mismo sitio y misma cámara en el fotograma del cambio).

## 2. El lenguaje visual

### Resolución y píxel
- Todo (3D y HUD) se dibuja a **360 × 640** y se enseña ×3. Nada suave dentro de la imagen: ni letra con antialias, ni
  degradados finos, ni desenfoque. Lo único suave son los subtítulos (que pone la carpeta, encima).
- El shader de `materiales.js` hace el resto solo: vértices pegados a cada píxel (`temblor: 1`), texturas que se doblan
  un poco (`afin: 0.5`) y 31 niveles por canal con trama de Bayer (`niveles: 31`). Para más «consola vieja» en un
  plano concreto (un recuerdo, algo raro): `temblor: 0.3, afin: 1, niveles: 12`. No bajes de ahí.

### Paleta y luz
- **Siete luces** (`mundo({ luz })`): `tarde` (la de la fuente: sol naranja, cielo malva, cálida; lo normal para una
  historia), `dia` (azul limpio; exteriores y procesos), `noche` (azul muy oscuro; enciende farolas y ventanas),
  `interior` (marrón cálido sin cielo, para habitaciones), `estudio` (fondo azul con suelo de damero; para enseñar una
  cosa sola o una cifra), `niebla` (gris verdosa y cerrada; frío, misterio) y `neon` (morado y rosa; pantallas,
  software, tecnología).
- Fondo de tierra o cielo y **un acento vivo** por plano: `PALETA.amarillo` (#fff21a), `rojo` (#d7473a), `azul`
  (#3b6fb6), `verde` (#7cae4a), `naranja`, `morado`, `turquesa`. Neutros de la fuente para todo lo demás: `marron`
  (#3a2a1f), `madera` (#8a5a34), `crema` (#f7dcaa), `hueso`, `beis`, `piedra`.
- La niebla es el horizonte: `niebla: [cerca, lejos]` en metros (por defecto 10 y 34; en interiores 8 y 26; en
  `niebla`, 3 y 16). No construyas más allá de `lejos`.
- Sin sombras calculadas. Debajo de lo que se apoya, `sombra(radio)`: un disco de 8 lados al 34 %. La parte de abajo
  de cada pieza ya va oscurecida en sus vértices (oclusión de juguete, `ao` 0,35).
- Una luz que sale de algo: `luzPunto(color, fuerza, alcance)`, `encendido(color)` para lo que brilla con caras y
  `brillo(color)` para lo que no recibe luz (pantallas, bombillas, cielo de ventana).

### Materiales y texturas
- `mate(color)` es lo normal (caras planas, luz por cara). `brillo(color)` para pantallas y rótulos. Las figuras
  aceptan un número de color y comparten el material.
- **Texturas de 16 a 32 píxeles** pintadas en código con `tex()` y filtro de vecino: `hormigon`, `madera`, `parquet`,
  `yeso`, `zocalo`, `techo`, `ladrillo`, `baldosa`, `damero`, `hierba`, `tierra`, `asfalto`, `nieve`, `agua`, `metal`,
  `tela`, `carton`, `papel`, `pelo`. `repetida(nombre, rx, ry)` la repite: una repetición cada 1,2 a 1,6 m. Una
  textura de más de 64 px ya no es este look.
- Una pantalla o un contador que cambian: `viva(ancho, alto, pinta)` (48 × 64 para un móvil), redibujada en `update`.
  Una pantalla con texto (un terminal, un chat, una lista): `consola({ lineas })`, que escribe palabras de verdad
  letra a letra. Una pantalla con rayas en lugar de palabras no se entiende.
- **Lo frío** (hielo, agua, nieve, cristal, metal frío): con luz `tarde` o `interior`, que son cálidas, un azul claro
  sale beis o marrón. Usa `frio(color)` (mate con emisivo azul) o `liquido(color)` para el agua: siguen leyéndose
  fríos con cualquier luz.
- **Cristal y líquido**: `vidrio()` (casi invisible, no escribe profundidad) y `liquido(color, opacidad)`; montados,
  `recipiente({ forma: 'caja' | 'vaso', nivel })` (acuario, vaso, jarra, pecera, tanque) con `.nivel(k)` y `.cima()`.
  El cristal se lee por sus aristas: marco oscuro o borde claro, nunca un cristal sin bordes.

### Letra
- Dentro de la imagen, **solo la letra de píxel** de `texto.js` (5 × 7, mayúsculas, con tildes, ñ, ¿, ¡, %, € y
  flechas). Tamaños en píxeles pequeños: `tam: 2` (etiquetas, lo mínimo; 42 px en el vídeo), `tam: 3` (texto
  normal), `tam: 4` (titular), `tam: 7` a `10` (cifras).
- Siempre con contorno negro de 1 píxel y sombra (`hud.texto` lo pone) o dentro de una ventana.
- Subtítulos: Inter 700 de 66 px, amarillo #fff21a sobre caja negra de consola, minúscula. No se tocan.

### Personas y animales
- `persona()`: cajas y troncos de 4 lados, 1,7 m, cabeza de caja con la cara en una textura de 16 × 16. Varía piel
  (`PALETA.piel[0..4]`), pelo (`PALETA.pelo[0..5]`), peinado (`corto`, `largo`, `calvo`, `coleta`, `gorra`, `mono`),
  `ropa` (un color vivo), `pantalon`, `falda`, `gafas`, `manga: 'larga'`, `alto` (escala). En un mismo vídeo, cada
  persona con su color de ropa, siempre el mismo.
- Gestos: `.cara('neutra' | 'sonrie' | 'habla' | 'sorpresa' | 'triste' | 'enfado' | 'duerme' | 'guino')`. Cuando la voz
  habla de alguien que dice algo, alterna `habla` y `neutra` cada 0,15 s.
- Posturas: `depie(t)`, `andar(t)` (avanza a `ANDA` = 1,3 m/s para que no patine), `correr`, `saludar`,
  `senalar(alto)`, `sentado` (en `silla()`), `celebrar`, `pensar`, `teclear`, `cargar`, `encogerse`, `triste`. Se
  mezclan con `mezclaPose(a, b, k)`. Algo en la mano: `pon(cosa, persona.manoD, [x, y, z])`.
- Con herramienta: `martillar(t)` (y `martillar.golpe(t)` = 1 en el instante del golpe, para `sacude` u `onda`),
  `atornillar(t)`, `remover(t)` y `ensenar(t)` (levanta lo que lleva hacia la cámara). La herramienta:
  `pon(herramienta({ tipo: 'martillo' | 'destornillador' | 'llave' | 'brocha' | 'cuchara' }), p.manoD, [0, -0.07, 0])`.
  Para que se vea el brazo que trabaja, gira a la persona de tres cuartos: su mano derecha es su -x; con
  `rotation.y` de +0,8 a +1,1 esa mano queda hacia la cámara.
- **Una postura nueva**: un objeto con los ángulos (radianes) de las articulaciones que quieras mover, sobre `depie(t)`:

  | Articulación | Valor | Qué hace |
  |---|---|---|
  | `hombroI`, `hombroD` | `[x, y, z]` | x: negativo lleva el brazo adelante (-1,57 = horizontal, -3 = arriba); positivo, atrás. z: abrir hacia fuera (I positivo, D negativo; 2,7 = brazos arriba por los lados) |
  | `codoI`, `codoD` | número | doblar: negativo (-1,57 = antebrazo en ángulo recto hacia delante) |
  | `manoI`, `manoD` | `[x, y, z]` | x: doblar la muñeca (positivo baja lo que lleva); z: girar sobre el eje de la herramienta |
  | `caderaI`, `caderaD` | `[x, 0, z]` | x: negativo levanta la pierna adelante (-1,5 = sentado) |
  | `rodillaI`, `rodillaD` | número | doblar: positivo |
  | `torso`, `cabeza` | `[x, y, z]` | x: asentir o inclinarse adelante (positivo); y: girar (positivo, a su izquierda); z: ladear |
  | `alto` | número | sube o baja todo el cuerpo (m): saltos, agacharse |

  Lo que tiene en la mano sigue al antebrazo: el ángulo total que cuenta es hombro x + codo + mano x.
- `animal({ tipo: 'perro' | 'gato' | 'vaca' })`, con `.pose('pie' | 'sentado', t)` y `.andar(t)`.

### Objetos y fondos
- Objetos a su tamaño real, con el origen donde se apoyan y mirando a +z: `mesa`, `silla`, `cajaCarton` (`.abre(k)`,
  `texto`), `movil`, `portatil`, `monitor` (los tres con `pantalla`), `moneda`, `billete`, `casa`, `arbol`, `farola`,
  `coche` (`tipo: 'furgoneta'`), `planta`, `lampara`, `taza`, `libro`, `bombilla`, `puerta` (`.hoja`), `teclado`,
  `tecla('INTRO')` (una tecla o un botón grande con su nombre, `.pulsa(k)`), `herramienta({ tipo })` y
  `recipiente({ forma })`. `moneda()` lleva un € en relieve (`marca: '$'`, una cifra, o `null` lisa). La textura de
  teclas, `teclas()`, sirve para cualquier botonera.
- **Fondos con tema**: un sitio del kit solo (suelo y pared) se ve genérico. Ponle **una o dos cosas del tema** al
  fondo, entre la cosa principal y la pared (en una cocina, una nevera de cajas y una ventana; en un taller, una
  tabla de herramientas; en una oficina, una estantería con carpetas), y **una luz que sale de algo** (`luzPunto` de una
  lámpara o una ventana) a un lado: da relieve sin sombras calculadas. Que la niebla funda lo de detrás.
- Sitios: `suelo(tipo, tam)`, `habitacion()` (tres paredes con zócalo y ventanas a la tarde), `calle()`, `campo()`
  (colinas de conos, árboles, `nieve`), `peana()` (estudio) y `horizonte()` (ciudad lejana en la niebla).

### Cámara
- Lente ancha y **cerca** de lo que importa: `cam(52)`; 40 a 46 para un objeto solo; 56 a 65 para un sitio entero.
- **Nunca quieta**: `deriva(c, A, B, lt, t0, t1)` va de un encuadre a otro con curva suave y flota 3 cm. Un
  acercamiento lento (del 15 al 25 % de la distancia por plano) es lo normal; un giro de `orbita()` para enseñar algo.
  (Es la regla de este look; manda sobre la de `guia/dibujar.md`.)
- Altura de los ojos (1,4 a 1,7 m) para las personas; cenital inclinada (3 a 4 m mirando abajo) para un proceso en el
  suelo, como un diorama.
- Un golpe: `sacude(t, t0)` sumado a la posición.
- Algo que se mueve y la cámara lo acompaña (una moneda que rueda, alguien que anda): `sigue(encuadre, desde, ahora,
  0.85)` sobre los dos encuadres de `deriva()`. Sin eso, lo que se mueve se sale del cuadro.

### Encuadrar en vertical (lo que más cuesta)
El cuadro es 9:16 y la cosa principal tiene que quedar **entre y 300 y 1230**, por encima del subtítulo. Dos reglas:

1. **Usa `encuadra(cosas, { desde, cerca })`** en lugar de poner la cámara a ojo. Calcula la distancia mirando el
   alto Y el ancho (en vertical casi siempre manda el ancho: cabe un 56 % de lo que cabe a lo alto) y **apunta la
   cámara por debajo de la cosa** para que suba en el cuadro hasta el centro de la zona buena (y 0,40 de la altura).
   Si lo haces a mano, el truco es el mismo: `mira` unos 0,2 × distancia por debajo del centro de la cosa.
   `const A = encuadra([p, mueble], { cerca: 1.2 }), B = encuadra([p, mueble]);` y `deriva(c, A, B, lt, 0, 3)`.
   Pásale solo lo que importa (no el suelo, ni la habitación, ni las partículas). Lo que crece o levanta los brazos,
   encuádralo en su tamaño mayor.
2. **Las cosas en fila hacia el fondo, no lado a lado.** Una persona y un mueble uno al lado del otro no caben a lo
   ancho: ponlos uno detrás del otro (la persona delante y a un lado, el mueble 0,6 a 1 m detrás) y mira desde un
   lado (`desde: [0.5, 0.3, 1]`). Dos objetos que se comparan, igual: uno delante y otro detrás, o uno encima de otro.
   En vertical la composición crece hacia arriba y hacia el fondo.

Medidas que ya han funcionado: una persona entera sola, a 3,5 a 4,5 m con `cam(52)`; una persona de medio cuerpo con
lo que tiene en las manos, 1,6 a 2 m; algo de mesa (un teclado, un vaso, una cubitera), 0,6 a 1 m; una moneda
protagonista, escalada ×12 y la cámara a menos de 1 m.

### Transiciones
- Corte seco 0,22 s antes de la palabra (`voz.corte`). Es lo normal.
- **Fundido con trama**: `FADES` con color: la pantalla se llena de cuadros de 4 píxeles con trama de Bayer (negro o el
  color que digas). Para el giro del guion o el paso del tiempo. Dura 0,3 a 0,5 s.
- `tr: 'sigue'` para seguir en el mismo sitio con otra idea.

### El movimiento
- Lo que aparece, aparece de golpe con rebote: `aparece(t, t0)` como escala.
- Lo que anda, a tirones si quieres un aire más de juego: `tirones(t, 12)` en lugar de `t` en la pose.
- Lo que explica, en la palabra: un rótulo, una etiqueta o una cifra entra cuando la voz la dice, nunca antes.
- Torcer, aplastar, estirar o hinchar un objeto o un grupo entero: `deforma(obj, { cizalla: [x, z], aplasta })` en
  cada fotograma (la base se queda quieta). «Torcido» es una cizalla de 0,12 a 0,2, no un giro (girar lo tumba).
  Para que se vea, cambia de golpe en la palabra y con un rebote, y deja la cámara donde se vea el mueble entero.
- Lo que la voz dice que cambia (crece, sube, se hincha, pesa menos) tiene que cambiar **mucho y a la vista**: al
  menos un 30 % de su tamaño, por encima de un borde o al lado de una referencia que no cambia. Un cambio de un 10 %
  dentro de un recipiente no se ve en el móvil.

## 3. Las piezas, por ingrediente

| Ingrediente | Archivo | Piezas |
|---|---|---|
| Luz y mundo | `luz.js` | `mundo({ luz, niebla, cielo, fondo })`, `LUCES`, `luzPunto()` |
| Materiales | `materiales.js` | `mate`, `brillo`, `encendido`, `frio`, `vidrio`, `liquido`, `ps1`, `oscurece(geo)`, `PALETA`, `U` |
| Texturas | `texturas.js` | `textura(nombre)`, `repetida()`, `tex()`, `viva()`, `cieloVentana()`, `px`, `col` |
| Formas base | `figuras.js` | `caja`, `tronco`, `cilindro`, `cono`, `bola`, `prisma`, `plano`, `cajaCaras`, `sombra`, `pon`, `grupo`, `deforma` |
| Personas | `personas.js` | `persona()`, `animal()`, posturas (también `martillar`, `atornillar`, `remover`, `ensenar`), `mezclaPose`, `GESTOS`, `ANDA` |
| Objetos | `objetos.js` | los de casa, pantallas, `teclado`, `tecla`, `teclas`, dinero, casa, árbol, farola, coche, puerta, `herramienta`, `recipiente` |
| Sitios | `escenarios.js` | `suelo`, `habitacion`, `calle`, `campo`, `peana`, `horizonte` |
| Explicar | `efectos.js` | `particulas`, `flecha3d`, `camino`, `columnas`, `onda`, `destello`, `letrero`, `humo` |
| HUD y letra | `texto.js` | `hud.texto`, `hud.ventana`, `hud.dialogo`, `hud.cifra` (`ventana`), `hud.etiqueta`, `hud.flecha`, `hud.barra`, `hud.icono`, `hud.trama`, `hud.proyecta`, `cartel()`, `consola()`, `ZONA` |
| Cámara y tiempo | `camara.js`, `anim.js` | `cam`, `place`, `deriva`, `orbita`, `mezcla`, `sacude`, `encuadra`, `sigue`, `distanciaPara`; `pasa`, `aparece`, `rebote`, `bota`, `suave`, `tramo`, `azar`, `ruido`, `tirones` |

El HUD usa coordenadas de la imagen pequeña: x de 0 a 360, y de 0 a 640. Zona buena (`ZONA`): x de 20 a 316, y de 100
a 410. `hud.etiqueta` se mete sola dentro (cambia de lado a lo ancho y a lo alto); lo demás lo colocas tú.

Los efectos que explican, con cuidado:
- `destello({ tam, pareja })` es un brillo ✦ de puntas finas, pequeño (0,08 a 0,18 m) y derecho: «brilla», «nuevo»,
  «ya está». Más grande se lee como una X de «mal»; para «mal», `hud.icono('mal')`.
- `onda({ dura })` dura 0,8 s por defecto: si cerca hay un corte, dale `dura` para que acabe antes (0,3 a 0,5 para un
  golpe).
- `hud.cifra` sobre un dibujo con detalle (un montón de monedas, una ciudad) va con `ventana: 'negro'`. Una cifra que
  cuenta mantiene su estilo de principio a fin; solo el valor final puede cambiar de color como remate.

## 4. Cómo se dibuja algo nuevo

Ejemplos: una lavadora, un servidor, un barco, una nevera, una estantería de súper, un cohete, un molino.

1. **Mira la silueta y quédate con 3 a 8 volúmenes.** Una lavadora: una caja blanca, un cilindro de 8 lados tumbado
   para la puerta, una caja fina para el panel. Un barco: un `tronco` de 4 lados tumbado y aplastado (casco), una caja
   (cabina), un cilindro (chimenea). Un servidor: una caja alta negra con `plano`s de luces.
2. **Constrúyelo en un `grupo()` con `pon()`**, en metros reales, con el origen donde se apoya y mirando a +z. Copia la
   forma de `objetos.js`: `casa()`, `coche()` y `monitor()` son los modelos.
3. **Color**: uno principal vivo de `PALETA` y uno de detalle oscuro (`carbon`, `marron`). Si es grande (un suelo, una
   pared, una fachada), una textura de `textura()`; si necesita una textura propia, `tex(32, 32, (g, w, h, r, ruido) =>
   ...)` pintando píxel a píxel con `px` y `col`, nunca con degradados.
4. **Detalle con texturas o carteles, no con polígonos**: los botones de la lavadora son una textura de 32 × 16; el nombre
   de una tienda, `letrero('PANADERÍA')`; la pantalla de un cajero, `viva()`.
5. **Ponle `sombra()` debajo** y, si es una geometría tuya (no de `figuras.js`), pásala por `oscurece(geo)` antes de
   usar `mate()`.
6. **Míralo en grande** con `ver.mjs` a la distancia a la que sale en el plano. Si se ve redondo y suave, quítale lados
   (8 como mucho); si no se entiende, agranda la pieza que lo identifica (la puerta redonda de la lavadora).
7. **Una interfaz o una pantalla**: `consola({ lineas })` para texto (órdenes, mensajes, listas) con palabras de
   verdad y cortas; `viva()` con barra de ventana de 6 px y tres puntos de color para lo demás (una gráfica, botones).
   Mira `ui()` en `muestras/piezas.js`. **Lo que hace un programa se enseña dentro de su pantalla** (líneas que salen,
   archivos que aparecen en una lista, una barra que se llena) o saliendo de ella sin cambiar de sitio: saltar a un
   vacío abstracto de neón rompe la historia y el look.
8. **Una cifra o una comparación**: `hud.cifra` grande en la palabra, y en el mundo `columnas()` o montones de
   `moneda()`. Un proceso: `camino()` en el suelo, visto desde arriba, con `flecha3d()` entre pasos y un `letrero` por
   paso.
9. **Algo abstracto** (una idea, un riesgo, una emoción): un objeto que lo represente sobre `peana()` con luz
   `estudio`, y un `hud.icono` o una ventana con dos o tres palabras.

## 5. Los subtítulos

`subtitulos.mjs`: un rótulo de consola como las ventanas del HUD (estilo `negro`): caja oscura en bandas, borde claro
de 3 px con esquinas mordidas y sombra dura abajo a la derecha, todo en múltiplos de 3 (el píxel gordo). Dentro, de 1 a
4 palabras en minúscula y sin puntuación, Inter 700 de 66 px (nunca menos de 58: el bloque se parte antes que
encogerse, como mucho 740 px de texto), amarillo #fff21a con sombra dura negra. La palabra clave, en negro sobre un
bloque amarillo, como la opción marcada de un menú. Una palabra corta al final («el», «un») pasa al bloque siguiente si
cabe. Centrado en x 540 e y 1290: la caja va de y 1242 a 1338 (con la sombra, 1347) y de x 130 a 950 como mucho. Sale
entera con su primera palabra y se queda hasta el siguiente bloque. Nada importante del plano ni del HUD entre y 1240 y
1350 del vídeo (y 413 a 450 en la imagen pequeña).

## 6. Lo que no puede faltar

- El píxel gordo: todo a 360 × 640, letra de píxel en la imagen. Si algo se ve suave, está mal.
- Caras planas y pocos lados (4 a 8). Ningún objeto que importe con más de 12 lados.
- Niebla del color del horizonte y un cielo de la luz elegida (o un fondo liso en interiores).
- Un acento vivo por plano sobre fondo neutro.
- La cámara siempre derivando, cerca de lo que importa; la cosa principal llena media pantalla.
- Cada rótulo, cifra o etiqueta en la palabra de la voz que lo dice y dentro de la zona buena.
- Sombra de disco debajo de lo que se apoya.

## 7. Lo que ya ha fallado

- Una geometría hecha a mano con `mate()` sin `oscurece()` sale sin sombra pintada; con `vertexColors: true` y sin
  atributo `color`, sale negra.
- Una caja enorme sin partir dobla mucho la textura con `afin`: las de `figuras.js` ya vienen partidas cada 0,8 m.
- Etiquetas pegadas al borde derecho: `hud.etiqueta` ya cambia de lado si no cabe, pero no si el punto mismo está fuera.
- Peanas y suelos al mismo nivel parpadean (dos caras en el mismo sitio): sepáralas 1 cm.
- En las pruebas de la plantilla, una cámara a 2,5 m dejaba la persona cortada: para una persona entera, 3,5 a 4,5 m con
  `cam(52)`.
- Monedas a tamaño real (2,4 cm) son un punto en un plano general: escálalas (×4 a ×8 en un montón; ×12 y la cámara
  a menos de 1 m si una moneda es la protagonista).
- `destello()` grande o girando se leía como una X blanca de «mal» (ya está cambiado: pequeño, derecho, de puntas
  finas). `onda()` de 0,8 s cruzaba un corte: usa `dura`.
- Una `sombra()` debajo de algo transparente (agua, hielo, cristal) o dentro de un recipiente se ve a través y queda
  como una cuña oscura encima: no la pongas ahí (`recipiente()` ya lleva la suya debajo de la base).
- Lo frío con luz cálida salía beis: `frio()` y `liquido()`.
- Una etiqueta sobre un punto alto se iba por arriba, a lo que tapa Instagram: ahora `hud.etiqueta` se queda en la
  zona buena; igualmente, míralo en la hoja.
- Al celebrar (brazos arriba) una persona encuadrada justa se sale por arriba: encuádrala con los brazos arriba o
  aléjate en esa frase.
- El subtítulo encima de lo que la frase nombra (una tecla, un número): la cosa que nombra la voz, en la mitad de
  arriba de la zona buena (y 300 a 900), nunca a la altura del subtítulo.
- Un plano en el que la persona solo está de pie no se entiende sin voz: que haga lo que dice la frase (montar,
  teclear, beber) con una herramienta o un objeto en la mano, y que el objeto del tema se vea desde el primer
  fotograma.
- Un plano que cambia de mundo a mitad de frase (de una habitación a un vacío de neón) rompe la historia: misma
  idea, mismo sitio; cambia la cámara, no el decorado.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2 --ancho 220`: la hoja de un tramo. Mira que el píxel se vea gordo,
  que los rótulos estén enteros y que la cámara se mueva.
- `node motor/ver.mjs <proyecto> 2.4`: un fotograma grande; ahí se ve la trama y si una letra se ha suavizado.
- `node motor/revisar.mjs <proyecto>`: las hojas de frases y cortes y los avisos. Ojo: el texto del HUD se pinta con
  rectángulos, así que la comprobación automática de zona segura no lo ve: míralo tú en la hoja.
- `node estilos/lowpoly/muestras.mjs --solo <pieza>`: una pieza del kit en grande.

## 9. Cuando el motor no tiene lo que necesitas

- Si falta una pieza (un objeto, un animal, un sitio), **se hace en el `shots.js` del vídeo** con las formas base,
  siguiendo el paso a paso del punto 4. No se copia de otro look ni se importan modelos.
- Si falta una textura, `tex()` de 16 o 32 px en el `shots.js`. Si falta una letra o un signo en la letra de píxel, se
  escribe la palabra de otra forma (sin el signo) y se anota en `notas.md`.
- Si algo sirve para muchos vídeos, se apunta en las notas para pasarlo al kit (`estilos/lowpoly/motor/src/`), con su
  muestra en `muestras/piezas.js` y `muestras.jpg` regenerada.
- Si el tema pide realismo (un producto real con detalle, un mapa exacto), este look no es el adecuado: díselo al
  usuario y propón otro.
