# Plumilla

```
┌──────────────────────┐
│ ┌──────────────────┐ │  subtítulo en una etiqueta de papel con borde de tinta; la palabra clave, en terracota
│ │ tu  paquete  sale│ │
│ └──────────────────┘ │
│      ╱▔▔▔▔▔▔╱│       │  lo principal, grande, hecho con formas base: contorno de tinta que tiembla,
│     ▕ ░░░░ ▕▒│       │  lápiz de color por dentro, trama cruzada en el lado de la sombra
│     ▕ ░░▒▒ ▕▓│ ////  │  sombra rayada abajo a la derecha (la luz viene de arriba a la izquierda)
│   ↗  ▔▔▔▔▔▔          │  flechas, círculos y el plan en lápiz rojo se escriben, no aparecen
│  papel crema · madera · pared y suelo · cielo · o la noche marino «dentro de la máquina»
└──────────────────────┘
```

Una ilustración de libro hecha a plumilla: la línea de tinta marrón oscura tiembla y «hierve» 12 veces por segundo
aunque nada se mueva, el volumen sale de tramas cruzadas y el color, de lápiz de color sobre papel crema con grano.
Es cálido, artesano y luminoso. Vale para cualquier tema: una cocina, una oficina, una app, una fábrica, una cifra
o una persona que anda. Es una escena de canvas 2D dibujada en Chrome a 1080 × 1920.

**Lo primero que tienes que saber:** casi siempre vas a dibujar tú la cosa principal de tu tema. El kit no es un
catálogo: su valor está en el medio (`solido`, `forma`, `trama`, `lapiz`), en las personas y en las señales. Los
objetos que trae (una estantería, un vaso, un teclado...) son modelos de CÓMO se construye algo con formas base:
léelos en `objetos.js`, `liquidos.js` y `pantallas.js` antes de hacer lo tuyo (punto 4).

**Mira primero** `estilos/plumilla/muestras.jpg`: todo lo que sabe dibujar el kit, con su nombre en el código. Se
rehace con `node estilos/plumilla/muestras.mjs` (una sola pieza en grande: `--solo personas`).

## 1. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Es de tipo `escena`: `nuevo.mjs --estilo
plumilla` copia `estilos/plumilla/motor/` a `video/escena/`, y la carpeta hace cada fotograma con
`window.renderAt(t)`, `window.SHOT_SPANS` y `window.ready` (los pone `src/main.js`).

```
video/escena/
  index.html        el lienzo de 1080 × 1920 y las tres letras
  escena.json       { ancho: 1080, alto: 1920 }
  fonts/            Lora, Instrument Serif cursiva y JetBrains Mono, con sus licencias OFL
  src/main.js       el montaje: plano de t, cámara, dibujo, encima, grano y transiciones. No se toca.
  src/kit.js        todo el kit junto: import * as K from "./kit.js"
  src/tinta.js      el medio: trazo, forma, solido, texturas, luz, paleta C, geometría, azar, tiempos
  src/camara.js     acerca, aleja, paneo, respira, golpe, claves, temblor
  src/fondos.js     papel, pared, suelo, habitacion, madera, exterior, nube, noche, estrella, panel
  src/figuras.js    persona, cabeza, mano, tubo, POSES
  src/objetos.js    cubo, cilindro, esfera, losa y modelos (carton, taza, planta, ventana, reloj, estanteria, silla,
                    herramienta, foto, calendario, moneda que gira...)
  src/liquidos.js   lo transparente y lo líquido: recipiente (vaso, tarro, botella), agua, ola, gota, salpica
  src/pantallas.js  monitor, portatil, movil, app, lineas, boton, terminal, orden, teclado, pastilla, cursor, aviso
  src/senales.js    flecha, flechaGorda, plan, rodea, tacha, marca, chispa, velocidad, pasos, barras, lupa, regla
  src/texto.js      letras, rotulo, nota, mono, etiqueta, postit, bocadillo, cifra, cuenta
  src/shots.js      los planos de este vídeo: lo único que se reescribe siempre
```

Los subtítulos los pone la carpeta con `estilos/plumilla/subtitulos.mjs`. Si arreglas una pieza en
`estilos/plumilla/motor/src/`, cópiala también al proyecto, y al revés.

### El contrato de `src/shots.js`

```js
import { v } from "/escena/voz.js";       // v.t("palabra"), v.corte("palabra"), v.frase(n), v.duracion
import * as K from "./kit.js";
export const SHOTS = [
  { nombre: "nevera", start: 0, end: v.corte("hielo"), tr: "cut",
    camara: K.acerca([540, 1000], 1.0, 1.12),
    dibuja(lt, t, u) { K.habitacion({ horizonte: 1350 }); /* ... */ } },
  ...
];
```

- `start` / `end`: segundos de la voz. Un plano nuevo entra en `v.corte("palabra")` (0,22 s antes de la palabra).
  **Ojo:** `v.corte("el")` y `v.t("el")` cogen la PRIMERA vez que sale esa palabra en el guion. Con palabras que se
  repiten («el», «en», «que», «te») corta por la frase, `v.frase(2).corte`, o di cuál: `v.corte("el", 2)`.
- `tr`: cómo se sale. `"cut"` (corte), `"sigue"` (el mismo sitio partido en dos), `"barrido"` (la hoja entera se va a
  la izquierda y la siguiente entra pegada a ella con su canto de tinta; las dos se ven enteras), `"iris"` (un círculo de tinta de borde rayado se cierra en `iris: [x, y]` y se abre en el
  siguiente en `irisEntra`), `"hoja"` (la hoja siguiente sube por encima como una página del cuaderno).
- `camara(lt, u)`: devuelve `{ x, y, z, r }` (el punto del dibujo al centro de la pantalla, el zum y un giro). Usa las
  de `camara.js`. Sin cámara, va `respira()`.
- `noche: true` si el plano es marino (cambia el color base y el grano).
- `dibuja(lt, t, u)`: dibuja en coordenadas del dibujo. `lt` es el segundo dentro del plano; `u`, de 0 a 1. Todo sale
  del tiempo: nada se guarda de un fotograma al siguiente. Azar siempre con `K.azar("nombre", n)`.
- Lo que va quieto en la pantalla aunque la cámara se mueva: `K.encima(() => K.etiqueta(...))`. **Dentro de
  `K.encima` todo va en coordenadas de PANTALLA** (1080 × 1920 sin cámara): una `K.cifra` o un `K.rodea` dentro de
  `encima` no se mueven con el zum; lo demás de `dibuja` va en coordenadas del dibujo.

### El reparto de la pantalla y la cámara

```
y 0-270      lo tapa Instagram: nada
y 290-500    el subtítulo (la tira va de 318 a 482): nada importante
y 500-1440   la zona útil (940 px de alto): aquí va todo lo que cuenta
y 1440-1920  lo tapa Instagram (y la columna x > 950 desde y 1050): solo fondo, suelo, mangas
```

**La cámara desplaza el dibujo.** Un punto del dibujo `(x, y)` sale en la pantalla en
`(540 + (x - camX) × z, 960 + (y - camY) × z)`. Con `acerca` o `claves` a zum 1,1 a 1,18, algo dibujado en y 520 a 600
acaba debajo del subtítulo. Regla: **lo de arriba del dibujo, por debajo de y 600 si la cámara hace zum**, o haz la
cuenta con el zum y el centro del final del plano. Lo mismo a los lados: con zum, lo que está a menos de 100 px del
borde se corta.

## 2. El lenguaje visual

### Paleta y luz
- **Tinta** `#3a2417` (marrón casi negro) para TODA línea y letra. Nunca negro puro. **Papel** `#f4ecd9` y crema
  `#efe5cf` de fondo. Nunca blanco puro.
- Colores de lápiz, vivos y cálidos: amarillo `#f0c55a`, verde `#5f9c5c`, rojo `#d4382c`, cielo `#9cc4d6`, rosa
  `#d98b8b`, terracota `#d97757` (el acento: lo importante, la palabra clave), naranja `#e58a4e`, turquesa `#3d9f96`,
  malva `#8c78a8`, madera `#d6a466`. Están todos en `K.C`, con sus versiones clara (`C.verdeC`) y oscura (`C.verdeO`),
  y `K.claro(c)`, `K.oscuro(c)`, `K.mezcla(a, b, k)` para cualquier otro.
- **Dos o tres colores por plano** además de tinta y papel. Lo importante, en el color más caliente.
- **La noche** («dentro de la máquina», un servidor, lo invisible, la noche de verdad): marino `#0c0d1c` / `#15173a`,
  líneas pervinca `#c8d0f0`, acentos que brillan: cian `#52d6c4`, magenta `#e0368f`, verde `#5de37a`. Un vídeo puede
  pasar del papel a la noche con un `iris`: en una hoja de contacto los dos mundos se distinguen de un vistazo.
- **La luz viene siempre de arriba a la izquierda.** Lo de arriba y lo de la izquierda, con lápiz claro; lo de abajo a
  la derecha, con lápiz oscuro y trama; lo más hondo, con trama cruzada. La sombra en el suelo cae abajo a la derecha
  y es una mancha rayada (`K.sombraSuelo`), nunca un gris liso.

### Trazo, materiales y textura
- Contorno de tinta de **4 px** en las cosas normales, **5 a 7** en lo principal y en las flechas, **2,5 a 3** en
  detalles. Siempre redondeado y temblón (`amt` 1,6 a 2,2). Nunca una línea de regla.
- **Ningún relleno plano** salvo el papel: `K.solido(puntos, color)` pone el color, lápiz claro en la luz, lápiz
  oscuro y trama (separación 7 px, a 45 grados) en la sombra, y cruzada en lo más hondo (`hondo` de 0 a 1).
- Las texturas: `trama` (rayas paralelas), `cruzada` (dos tramas), `lapiz` (trazos cortos de lápiz de color),
  `punteado` (puntos: piel de fruta, arena, hormigón). Se recortan dentro de la forma con `K.forma({ tex: [...] })`.
- Materiales con lo mismo: madera = `K.madera` (veta de tinta); cristal = forma casi transparente con una banda de
  lápiz blanco en diagonal; metal = gris `C.gris` con `hondo: 0.6`; tela = `lapiz` en dos tonos; papel = crema con
  `lapiz` oscuro suave.
- El grano del papel y un poco de viñeta cálida los pone `main.js` encima de todo. No los dupliques.

### Letra
- **Lora negrita** (`K.rotulo`, `K.letras`, `K.etiqueta`, `K.cifra`): rótulos, nombres, cifras. Rótulo de plano: 84 a
  110 px, con subrayado de lápiz terracota.
- **Instrument Serif cursiva** (`K.nota`, `K.bocadillo`, `K.postit`): lo escrito a mano, lo que dice o piensa alguien,
  anotaciones al lado de un dibujo. 56 a 80 px.
- **JetBrains Mono** (`K.mono`, `K.terminal`, `K.pastilla`): lo que sale en una pantalla. 34 a 46 px.
- Nunca menos de 44 px en lo que hay que leer. Las cifras grandes van huecas (`K.cifra`: lápiz y trama por dentro,
  contorno de tinta), de 160 a 300 px, y cuentan con `K.cuenta(t, a, b, t0, d)`.
- Todo texto entra escribiéndose (`frac` de 0 a 1) o de un salto (`s: K.salta(lt, t0)`).

### Personas
- `K.persona({ x, y, s, vista, pose, gesto, ropa, piel, pelo, peinado })`: tubos y una cabeza grande y redonda, con
  ojos de punto, cejas, mofletes de lápiz rosa. Vista de `frente`, `espalda` (para «alguien mira su pantalla»: el
  primer plano de espaldas es muy de este look) o `perfil` (anda: `K.POSES.anda`).
- Altura: de cuerpo entero con los pies en el suelo (y 1420 a 1440), **880 px como mucho**: más alta mete la cabeza
  en el subtítulo. Más grande solo si se corta (de cintura arriba, o de rodillas: `POSES.rodilla` baja 23 unidades).
  400 a 600 si es una más.
- Las poses: `quieto`, `saluda`, `senala`, `jarras` (manos en la cadera, codos fuera), `sostiene` (con las dos),
  `sostieneUna`, `cruzados`, `pulgar`, `piensa`, `encoge`, `teclea(t)`, `agacha`, `rodilla` (de perfil: montar algo en
  el suelo), `sentado` (se puede juntar: `{ ...K.POSES.teclea(t), sentado: true }`) y `anda(t)`. `ladea` inclina la
  cabeza; `manga: "corta"`; `manos: { der: "puno" }`.
- **Lo que coge una mano**: `enMano: { der: (x, y, ang) => K.herramienta("martillo", x, y, 260, ang) }`. Se dibuja
  antes de la mano, así los dedos quedan por encima. `persona()` devuelve `{ manos, cabeza }` en px para poner algo
  al lado (un corazón junto a la cabeza, un bocadillo).
- **Que se mueva**: una persona quieta 5 s es un muñeco. Cambia de pose en las palabras fuertes, ladea la cabeza,
  mira (`mira: [1, 0]`), habla (`habla: true`), coge algo.
- Variedad de piel, pelo y ropa entre personas: nunca dos iguales en el mismo plano.
- Primer plano de cara: `K.cabeza(x, y, r, { gesto })` con r de 150 a 260. Una mano que señala: `K.mano`.

### Objetos
- Todo se construye con las cuatro formas base de `objetos.js`: `cubo` (cajas, muebles, electrodomésticos, edificios,
  bloques de datos), `cilindro` (botes, vasos, tazas, latas, pilas, columnas), `esfera` (fruta, pelotas, planetas,
  gotas), `losa` (tableros, tarjetas, baldas, botones) y `tubo` (cables, mangueras, asas, brazos de máquinas).
- Lo principal ocupa la mitad de la ZONA ÚTIL o más (unos 470 px de alto o de ancho como mínimo: la zona útil son
  940 px de alto, no los 1920). Mejor una cosa grande con detalle que diez pequeñas.
- Lo transparente (vaso, tarro, botella, agua) tiene su orden de capas: `K.recipiente` y `K.agua` lo hacen; si haces
  otro, sigue el punto 4 bis.

### Fondos
- Papel (`K.papel`, con `rayado` si es un cuaderno), un cuarto (`K.habitacion`: pared con su lápiz, zócalo y suelo de
  tarima o baldosa en perspectiva), una mesa vista desde arriba (`K.madera`), fuera (`K.exterior` con colinas, sol y
  nubes) o la noche (`K.noche`, con `hex` para un suelo de circuito). Un panel de color (`K.panel`) detrás de un objeto
  aislado lo hace saltar.
- El horizonte de un cuarto, entre y 1250 y 1500: así el suelo recoge las sombras y la pared deja sitio arriba.

### Cámara
- Siempre se mueve un poco: empuja hacia lo que importa (`acerca`, zum de 1,0 a 1,12), se abre desde un detalle
  (`aleja`), se desliza de una cosa a otra (`paneo`) o entra de golpe en la palabra fuerte (`golpe`). Giros de 0,01 a
  0,03 rad como mucho. Para un choque, `K.temblor`.
- El dibujo va a 24 dibujos por segundo y la línea hierve a 12: no lo cambies, es lo que lo hace parecer hecho a mano.

### Transiciones
- Corte seco lo normal. `barrido` para pasar de un sitio a otro (la hoja entera se va y entra la otra pegada: nada
  se parte ni se repite), `iris` para entrar en algo (en una pantalla, en una
  máquina, en un cajón, en la noche), `hoja` para el paso siguiente de una lista o un proceso, `sigue` para partir un
  mismo sitio en dos planos.

## 3. Las piezas

| Tipo | Piezas |
|---|---|
| Medio | `trazo`, `forma`, `solido`, `material`, `trama`, `lapiz`, `punteado`, `sombra`, `sombraSuelo`, `luzSuave`, `grano` |
| Geometría | `elipse`, `rrect`, `caja`, `arco`, `curva`, `mueve`, `remuestrea`, `trozo`, `puntoEn`, `bbox` |
| Tiempo y azar | `va(t, a, d)`, `salta(t, a)`, `tramo`, `EZ`, `azar(...)`, `encima(fn)`, `funde(fnA, fnB, k)` |
| Cámara | `acerca`, `aleja`, `paneo`, `respira`, `golpe`, `claves`, `temblor` |
| Fondos | `papel`, `pared`, `suelo`, `habitacion`, `madera`, `exterior`, `nube`, `noche`, `estrella`, `panel` |
| Personas | `persona` (con `enMano`, `ladea`, `manga`, `manos`), `cabeza`, `mano`, `tubo`, `POSES` (quieto, saluda, senala, senalaIzq, brazosArriba, jarras, sostiene, sostieneUna, piensa, encoge, cruzados, pulgar, teclea, agacha, rodilla, sentado, anda) |
| Formas base | `cubo`, `cilindro`, `esfera`, `losa` |
| Transparente y líquido | `recipiente` (vaso, tarro, botella, taza; con `nivel`, `liquido`, `dentro`), `agua` (estanque, mar: `dentro` y `sup(x)`), `ola`, `rellenoAgua`, `gota`, `salpica`, `AGUA` |
| Modelos (ejemplos de construcción) | `carton`, `taza`, `planta`, `ventana`, `reloj`, `lampara`, `bombilla`, `moneda` (`giro`, `tumbada`), `pilaMonedas`, `mesa`, `libro`, `puerta`, `casa`, `arbol`, `estanteria` (baldas, cajón, se monta, se tuerce), `silla`, `herramienta` (destornillador, martillo, llave, boligrafo, nivel), `foto`, `calendario` (arranca, rejilla) |
| Pantallas | `monitor`, `portatil`, `movil`, `app`, `lineas`, `boton`, `terminal` (`fin`, `caja: false`), `orden` (una línea grande con cursor), `teclado` (pulsa, teclea), `pastilla`, `cursor`, `aviso` |
| Señales | `flecha`, `flechaRecta`, `flechaGorda`, `plan`, `rodea`, `tacha`, `marca`, `chispa`, `velocidad`, `pasos`, `barras`, `lupa`, `regla`, `corazon`, `estrellaVal`, `valoracion`, `signo` (!, ?, gotas, rayitas) |
| Texto | `letras`, `rotulo`, `nota`, `mono`, `etiqueta`, `postit`, `bocadillo`, `cifra`, `cuenta`, `ancho` |

Los modelos son ejemplos de construcción, no un catálogo cerrado: léelos antes de hacer algo nuevo. Si tu tema
necesita algo que no está (y casi siempre pasará), se hace como en el punto 4.

## 4. Cómo se dibuja algo nuevo

Ejemplo: una nevera, un camión de reparto, una tarjeta bancaria, una máquina de café o un servidor.

1. **Míralo como formas base.** Una nevera es un `cubo` alto con una puerta (`losa`) y un tirador (`tubo`). Un camión
   es dos cubos (cabina y caja) y dos esferas aplastadas o `elipse` para las ruedas. Una tarjeta es una `losa` con
   esquinas redondas. Un servidor es una pila de cubos con lucecitas (`esfera` pequeñas de `C.brillo`).
2. **Escribe una función en `shots.js`** (o en un `src/propio.js` si la usan varios planos) que reciba `(x, y, s, o)` y
   dibuje de atrás adelante: sombra en el suelo, cuerpo, detalles, contornos finos encima.
3. **Cada forma con `K.solido(puntos, color, { key })`**: así hereda trama, lápiz y luz. Cada pieza con su `key`
   distinta (si dos comparten `key`, tiemblan igual y se nota).
4. **Detalles con `K.trazo`** de 2,5 a 3 px (juntas, costuras, rejillas) y lo que sea textura (rejilla de un altavoz,
   piel de una naranja), con `tex: [{ k: "punteado" }]` o una `trama` de otro ángulo.
5. **Color:** uno principal de la paleta, uno de acento y la tinta. Si es metal o plástico, `C.gris` con más `hondo`.
6. **Escala:** lo principal, a la mitad de la pantalla. Comprueba con `ver.mjs` que se reconoce a 270 px de ancho.
7. **Muévelo con el tiempo:** que algo se abra (`va`), salte (`salta`), gire o se escriba. Nada cambia de golpe salvo
   en un corte.
8. **Explícalo con señales:** una `flecha` que se traza hacia la pieza que importa, `rodea` lo que se nombra, una
   `etiqueta` con su nombre, `plan` en rojo para lo que va a pasar y luego lo que pasa de verdad en tinta.

### 4 bis. Algo transparente (cristal, agua, hielo, plástico claro)

Lo opaco se dibuja de atrás adelante; lo transparente, en capas, o se ve como plástico:
1. Lo de detrás: el borde de atrás de la boca y el cuerpo con muy poco relleno (alfa 0,3).
2. El líquido de atrás, más oscuro, con su lápiz claro y su trama a la derecha (`K.rellenoAgua`).
3. Lo de dentro: lo que flota o está hundido (el `dentro()` de `recipiente` y `agua`).
4. El líquido de delante: otra capa con poco alfa (0,35) SOLO por debajo de la superficie: lo hundido se ve tintado y
   lo que asoma, limpio. Así se ve que algo flota.
5. La superficie (línea que se mueve con `K.ola` y, en un recipiente, su elipse), la banda de brillo en diagonal, el
   borde grueso de tinta y la boca.
Lo que flota asoma SIEMPRE por encima de la superficie desde el primer fotograma en que flota (un cubito hundido
dice lo contrario). Una gota se reconoce por su punta y su brillo: dibújala sobre algo claro (aire, papel), no
dentro del agua azul.

Para un sitio nuevo (una cafetería, un andén, un almacén, una consulta), parte de `habitacion` o `exterior` y pon
encima tres o cuatro cosas grandes hechas como arriba. Para un dato (un ahorro, un tiempo, un porcentaje), `cifra`
grande con `cuenta`, y al lado un objeto que lo haga físico (`pilaMonedas`, un `reloj`, `barras`). Para software, la
pantalla en grande (`monitor` o `movil` a 800 px o más de ancho) con `app` dentro, o el `iris` a la noche con
`terminal`. Para un proceso, `pasos` o una cadena de objetos unidos por `flecha` y un plano por paso con `hoja`.

## 5. Los subtítulos

Una etiqueta de papel crema con borde de tinta temblón y sombra rayada, arriba (centrada en y 400; la etiqueta va de
y 350 a 452 y con la sombra llega a 463, dentro de la franja de y 318 a 482). De 1 a 4 palabras en Lora negrita de
76 px color tinta (nunca menos de 56: el bloque se parte antes que encogerse), en una sola línea de 820 px como mucho.
Cada palabra sale **entera** cuando se oye, opaca, en su sitio de siempre; la etiqueta crece con lo dicho y se ajusta a
ello (30 px de margen a cada lado, sin hueco vacío): nunca sale vacía, nunca mide la frase entera antes de tiempo,
nunca enseña media palabra («puls», «E») y nunca se funde. Una palabra corta («el», «y», «por») sale junto a la
siguiente, y si queda al final de un bloque pasa al siguiente («un mueble», «el resto»); así no hay etiquetas con una
letra o un artículo suelto. La etiqueta anterior se queda hasta que sale la siguiente. La palabra clave va en
terracota con su subrayado de lápiz.
Están en `estilos/plumilla/subtitulos.mjs` y los pone la carpeta. No dibujes nada importante entre y 290 y 500.

## 6. Lo que no puede faltar

- Contorno de tinta temblón en todo y relleno con textura en todo (salvo el papel).
- Luz de arriba a la izquierda y sombras rayadas abajo a la derecha.
- Al menos un sólido grande con trama cruzada en cada plano.
- Algo que se escribe o se mueve cada 1,5 s como mucho.
- Los textos en sus tres letras, nunca menos de 44 px.
- Nada importante por encima de y 270, por debajo de y 1440 ni en x > 950 desde y 1050.

## 7. Lo que ya ha fallado

- **El pelo largo que se dibuja como un bloque detrás de la cabeza parece una barba.** Ahora son dos cortinas a los
  lados; si haces otro peinado, que no tape el cuello.
- **La mancha de luz con relleno** se veía como un círculo pegado a la pared. `luzSuave` lleva un relleno casi
  transparente: la luz es el lápiz, no el relleno.
- **Escalar el lienzo para dibujar una figura** (g.scale grande) engorda la trama y el temblor diez veces. Las figuras
  pasan sus puntos a px (`M(puntos)`) y dibujan sin escalar. Haz lo mismo en piezas nuevas; para que algo aparezca de
  un salto, un `scale` pequeño (de 0 a 1,1) sí vale.
- `forma` y `solido` dejan `globalAlpha` en 1: para que algo se desvanezca, no lo dibujes o usa `frac`.
- Dos piezas con la misma `key` tiemblan igual: dale a cada una la suya.
- **La tira del subtítulo salía vacía, gris o con media caja en blanco** en las transiciones (se fundía y medía la
  frase entera desde la primera palabra). Ahora crece con lo dicho y no tiene alfa. No le pongas fundidos.
- **El barrido viejo partía los objetos en bloques** (siete copias corridas con alfa). Ahora es una hoja que empuja a
  la otra.
- **El cubito hundido en un vídeo sobre por qué flota**, con flechas a los lados: la física al revés. Lo que flota
  asoma; las flechas explican la idea (empuje arriba más grande que el peso abajo), no apuntan a tres sitios.
- **Una persona de juguete que no se mueve** (brazos de tubo con hombreras y manos de bola, 5 s en la misma pose):
  ahora los brazos tienen codo, puño de manga y mano con pulgar; cambia de pose en las palabras fuertes.
- **Una metáfora que no se entiende** (una pluma para decir «no parece nada»). Usa la cosa misma: la moneda pequeña
  en una mesa grande, una etiqueta «1 €».
- **Un contador que no va con la voz** (162 cuando se oye «trescientos»): la cifra llega a cada número cuando se dice
  (por tramos con `v.t`).
- **Pasar del papel a la noche sin motivo** a mitad de un vídeo de software: rompe la continuidad y deja media
  pantalla vacía. La noche, solo si la idea es «dentro de la máquina»; si no, sigue en el escritorio.
- **Una nube plana por debajo parecía un pan.** Ahora tiene bultos también abajo.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2 --ancho 270`: la hoja del clip. Mira que cada fotograma tenga su
  cosa grande, su trama y su color, y que la tira del subtítulo no tape nada.
- `node motor/ver.mjs <proyecto> 2.4`: un fotograma grande, para ver la trama y las letras de cerca.
- `node motor/revisar.mjs <proyecto>`: hojas de frases y cortes, y avisos (textos que tapa Instagram).
- `node estilos/plumilla/muestras.mjs --solo <pieza>`: una pieza del kit en grande.

## 9. Cuando el motor no tiene lo que necesitas

- **Si falta una cosa**, se construye con formas base como en el punto 4; si sirve para más vídeos, se añade a
  `objetos.js` (con su muestra en `muestras/piezas.js`) y se rehace `muestras.jpg`.
- **Si algo se convierte en otra cosa** (una gota en un cubito, un boceto en el objeto), `K.funde(fnA, fnB, k)`: cada
  una se dibuja entera en un lienzo aparte y se cruzan. Nunca `globalAlpha` sobre un dibujo con tramas.
- **Si algo entra desde fuera de cuadro** (cae, se tira), que ya se vea entero en el primer fotograma del plano y que
  nunca pase por encima de y 500 en la pantalla (ni por el subtítulo ni por lo que tapa Instagram): que entre desde
  y 600 o desde un lado. Las piezas que caen a su sitio (`estanteria` con `llega`) caen poco (`caida`, 280 px).
- **Si falta un movimiento** (algo que rueda, cae, se llena), se calcula con `va`, `salta`, `EZ` y `Math.sin` sobre
  `lt`: posición, giro o escala que salen del tiempo. Los muelles: `EZ.muelle`.
- **Si falta una textura** (escamas, ladrillo, tejido), es una `trama` o un `punteado` con otra separación y ángulo, o
  una textura `{ k: "fn", fn(bb) { ... } }` que dibuja dentro del recorte.
- **Si falta una letra o un símbolo**, no se trae una fuente nueva: Lora y Mono tienen €, % y los signos de siempre.
- **Si el look no encaja** (algo que tiene que verse fotográfico, acción muy rápida, una historia que inquieta), se
  dice y se propone otro look (`oscuro`, `explicativo-3d`, `despiece`).
