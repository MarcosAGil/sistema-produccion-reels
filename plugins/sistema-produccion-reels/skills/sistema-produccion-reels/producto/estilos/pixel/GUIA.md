# Pixel

Pixel art de videojuego para cualquier tema: el mundo se dibuja a **180 x 320 píxeles** y se amplía **x6** sin suavizado
a 1080 x 1920. Mundos oscuros de noche o de interior, cosas con contorno de tinta de 1 px y volumen en pasos duros,
**luz que se suma** (núcleos blancos, halos, charcos de luz en el suelo), efectos de pixelfx (fuego, humo, chispas, agua,
rayos, clima, monedas, confeti) e interfaz de consola: caja de diálogo, marcadores, barras, iconos. Se reconoce al
primer fotograma y vale igual para una hipoteca que para cómo se congela un lago.

```
 y 0  +----------------------+   lo tapa Instagram (y < 45)
      |  marcador · cielo    |
 y 47 |  · · ·  *    · ·     |   zona útil: x 10 a 158, y 47 a 200
      |   [rótulo / cifra]   |   la cosa principal, grande, con su luz
      |   persona   objeto   |
 y 200|======= suelo ========|
 y 202| [caja de diálogo:    |   subtítulos (los pone la carpeta)
      |  Tu paquete sale...] |
 y 240+----------------------+   lo tapa Instagram (y > 240; x > 158 desde y 175)
```

## 1. Cómo encaja en la carpeta

- `estilo.json`: `"tipo": "escena"`, `"plantilla": "motor"`. `node motor/nuevo.mjs "<idea>" --estilo pixel` copia
  `motor/` a `video/escena/` del proyecto. Luego los nueve pasos de `METODO.md`, con los mismos comandos.
- Motor: canvas. El dibujo es el raster por CPU de pixelfx (`motor/src/pixelfx/`, MIT): un frame con dos búferes,
  **color** (píxeles opacos, fundidos con tramado Bayer 4x4) y **luz** (se suma encima). `main.js` lo compone, lo amplía
  x6 a un `<canvas>` con `image-rendering: pixelated` y da `window.renderAt(t)`, `window.SHOT_SPANS` y `window.ready`.
- Los planos van en `video/escena/src/shots.js` (lo único que se reescribe en cada vídeo). Cada plano:

```js
import * as K from './kit/index.js';
import { v } from '/escena/voz.js';
export const DURATION = v.duracion;
export const SHOTS = [
  { nombre: 'cocina', start: 0, end: v.frase(2).corte, tr: 'iris',
    dibuja(p, lt, T, t, f) { /* p: el painter; lt: segundo dentro del plano; f.blanco = fotograma de impacto */ } },
];
```

- `tr` (cómo se pasa al siguiente): `'corte'`, `'sigue'`, `'blanco'` (corte con fotograma de impacto) o una transición
  de pixelfx girada a vertical: `'iris'`, `'iris-estrella'`, `'persianas'`, `'diamante'`, `'disolver'`, `'glitch'`,
  `'crt'`, `'quemar'`, `'astillas'`, `'tajo'` (0,7 s alrededor del corte; `trDura` lo cambia). En clips cortos o con
  planos de menos de 2 s, `trDura: 0.4`: a 0,7 s el glitch tapa casi medio segundo de lo importante.
- La plantilla trae un único plano de muestra comentado; se borra entero. Nada se guarda entre fotogramas: todo sale de
  `lt`. Los efectos simulados de pixelfx se rehacen desde su segundo 0 en pasos fijos de 1/120 s, así que son
  deterministas aunque se pida un fotograma suelto.
- Subtítulos: `subtitulos.mjs` (modo `pixel`), los dibuja la carpeta; el plano no dibuja la frase.

## 2. El lenguaje visual

**Paleta y luz.**
- Fondo oscuro por defecto: la noche de pixelfx (`#0d0b14` arriba, `#221d33` abajo, `#2f2956` en el horizonte). Los
  cielos (`K.CIELOS`: noche, atardecer, amanecer, día, neón, oficina, bosque, datos) son **bandas tramadas con Bayer**,
  nunca un degradado suave.
- Cada material es una **rampa de 5 pasos** de la sombra al brillo con cambio de tono (`K.RAMPA`: piel1 a piel4,
  pelo1 a pelo4, rojo, naranja, oro, verde, azul, cian, morado, rosa, gris, blanco, negro, madera, vaquero, metal,
  papel). Las 25 rampas de pixelfx (`K.px.PAL`: fire, ice, neon, cyber, gold...) también valen.
- **La luz viene de arriba a la izquierda**: paso claro arriba a la izquierda, oscuro abajo a la derecha. Pasos duros;
  la suavidad solo existe en la luz y en el humo translúcido.
- **Blanco solo en lo más caliente**: el núcleo de un fuego, el brillo de una moneda, la chispa. Si todo es blanco,
  nada brilla.
- **Luz que se suma en cada plano**: un charco en el suelo (`K.charco`, k 0,25 a 0,45), un halo en lo que brilla
  (`p.glow`, k 0,15 a 0,5) y una luz pequeña y fuerte en cada chispa. Un plano sin luz se ve plano.
- Acentos: oro `#ffe066` para la palabra clave y lo que importa; cian `#4ce8d8` para la tecnología; rojo `#ff5a50`
  para lo malo; verde `#7ee88a` para lo que sale bien.

**Trazo y materiales.**
- **Contorno de tinta `#0b0a10` de 1 px** alrededor de cada cosa (lo pone `K.pieza`; todas las piezas del kit lo llevan).
- Volumen con 3 o 4 pasos: bola (`K.bola`), tubo (`K.tubo`), caja de tres cuartos con tapa clara y costado oscuro
  (`K.caja`), cilindro con bandas (`K.cilindro`). El canto que mira a la luz lleva el paso más claro.
- Textura con píxeles sueltos repartidos por `rand` con semilla (vetas, juntas, motas), nunca ruido que salpique dentro
  de una forma pequeña.
- Borde de luz de 1 px por el lado de una fuente de luz fuerte: `luz: { color, lado: [1, -1] }` en persona y piezas.

**Letra.** Siempre de mapa de bits, en la misma rejilla (1 píxel de letra = 6 px del vídeo). Nunca `fillText`.
- `K.linea` / `K.parrafo` con la letra `texto` (12 filas: mayúsculas 5x7, minúsculas, tildes, ñ, ü, ¿, ¡, « », €).
- `K.rotulo` con `big` a escala 2 a 4: el acabado de pixelfx (degradado por pasos, canto blanco, contorno, sombra y un
  brillo que cruza con `brillo: 0..1`). Para títulos de una a tres palabras y cifras (`K.cifra`, que cuenta).
- `pequena` (3x5 con tilde) para etiquetas de ejes, unidades y marcadores; `mini` para números diminutos.
- En pantalla, pocas palabras: el texto largo lo dicen la voz y la caja de diálogo.
- `texto` a escala 1 tiene 7 px de mayúscula: vale para etiquetas, pero dentro de una pantalla grande se queda pequeño.
  Si el texto es lo principal (lo que se escribe en un terminal, un mensaje), `K.parrafo` o `K.linea` con `escala: 2`.
- El `€` va en las tres letras (rótulo, cifra, texto): `K.cifra(p, 365, x, y, { despues: ' €' })`.

**Personas.** `K.persona(p, x, y, o)`: sprite hecho por código a cualquier alto (64 a 120 px para la principal, 40 a
60 para secundarias), tres cuartos mirando a la derecha (`dir: -1` a la izquierda), pies en (x, y). Cabeza grande, ojos
de 1 x 2 px, boca de 2 o 3 px. Poses (`K.POSES`): quieto, anda, corre, saluda, senala, celebra, piensa, lleva, encoge,
habla, sorpresa, sentado. Caras: normal, feliz, sorpresa, triste, seria, habla. Pelo: corto, largo, rizado, coleta,
mono, calvo, gorra. Ropa: `ropa`, `pantalon`, `chaqueta`, `corbata`, `gafas`. `K.GENTE` trae seis de partida: cambia su
ropa y su pelo en cada vídeo. Devuelve `{ mano, otra, cabeza, boca }` para poner cosas en su mano o un bocadillo encima.
Con piel oscura (`piel3`) el kit ya pone el blanco del ojo al lado y la boca clara; aun así, **el pelo tiene que
contrastar con la piel**: piel oscura con pelo claro u oscuro azulado (`pelo4`, `pelo3`), no castaño anaranjado
(`pelo2`), que se funde con la cara y la cabeza parece vista de espaldas. Lo mismo con `mono`: mira la cara en grande.

**Objetos.** Se construyen con las formas base. El kit trae unos pocos muy comunes como modelo: pantalla (base de
móvil, monitor, portátil, tele o cajero, con lo que muestra dibujado dentro y su luz), mesa, moneda que gira, monedas
apiladas de canto, billete, casa, árbol, planta, bombilla, paquete, vehículo (furgoneta o coche, con ruedas que giran),
reloj, **vidrio** (tarro, vaso o pecera: lo transparente, con lo de dentro y líquido), **estantería** (cualquier mueble de
baldas), **tecla** y **teclado**, **engranaje** que gira y **pájaro posado**.
- **Lo transparente** con `K.vidrio`: lo de dentro se ve tal cual y el cristal es solo canto, contorno, una raya de
  brillo y un velo de luz que se suma. Nunca se trama un cristal con Bayer (parece una mosquitera).
- **Algo que se tuerce, se inclina o se cae**: cualquier pieza acepta `sesgo` (px que se va la parte de arriba),
  `angulo` (radianes) y `pivote`; se tuerce en la rejilla, con su contorno por fuera. No dibujes el sesgo a mano.
- **Texturas**: vetas, cantos de luz y pocos detalles sueltos. Una trama de figuras repetidas (círculos, hexágonos,
  franjas iguales) parece plástico de burbujas o una plantilla sin acabar.

**Fondos.** Cielo + capa lejana (`K.ciudad` capa 0, `K.colinas`, `K.nubes`) + capa cercana + suelo (`K.suelo`: piedra,
cesped, madera, baldosa, asfalto, arena, moqueta, agua) con su borde iluminado de 1 px. Interiores con `K.pared`
(zócalo y ventana con luz que cae; `ventana.nubes` y `ventana.paisaje` ponen lo de fuera recortado al cristal; para
recortar cualquier cosa a un hueco, `K.recorte(p, [x0, y0, x1, y1], (q) => ...)` y `K.nubes(..., { recorte })`). Para lo que no tiene sitio físico, `K.rejilla`, pero **solo si de verdad no hay sitio**: casi todo tiene uno (el software
pasa en una pantalla de un escritorio, el dinero en un tarro o una cartera, el hielo en el agua). La rejilla no explica
nada y, si dos vídeos acaban en ella, se parecen.
Detalle vivo en el fondo siempre: estrellas que parpadean, ventanas que se encienden, luciérnagas, nubes.

**La parte de abajo (y 200 a 320) es escena, no relleno.** Ahí van la caja de diálogo y lo que tapa Instagram, pero
se ve: si es un suelo plano repetido (ladrillo, rayas, negro) el plano parece una plantilla. Se sigue el sitio hacia
abajo en bajo contraste: el suelo en perspectiva (`K.suelo(p, y, tipo, { fuga: x })`), el agua que se hace honda, el
frente de la mesa con el teclado, una alfombra, la caja de herramientas, y encima `K.penumbra(p, 212)` que lo oscurece
con tramado. Nada importante por debajo de y 200 (la cosa principal y los rótulos, arriba).

**Cámara.** Se mueve el mundo por **píxeles enteros** (`K.camara(p, x, y)`, `K.paneo`, `K.deriva` para el vaivén de 1
px). **Nunca zoom**: para acercarse se corta a otro plano con la cosa más grande. Las capas lejanas se desplazan menos
(`desplaza`). Lo fijo a la pantalla (marcadores, rótulos, cajas) se dibuja después de `K.fija(p)`.

**Movimiento.** Los dibujos cambian a **12 fps** (`K.npaso`): poses, ciclos, parpadeos. Las posiciones son enteras
(`K.ir`, `K.salto` para parábolas). Las cosas **parpadean, no se funden**. Ataque rápido y salida lenta.

**El golpe** (regla de la casa de pixelfx): en la palabra fuerte, `const g = K.golpe(lt, v.t('palabra'))`: **2
fotogramas blancos** (`if (g.blanco) f.blanco = true`: lo claro en blanco y lo demás en tinta), **congelado** de 0,12 s
(dibuja con `g.t`) y **sacudida** de 2 px (`K.camara(p, x, y, g.dx, g.dy)`). Varias: `K.golpes(lt, [t1, t2])`.

**Un sitio por idea.** Toda una frase (y casi siempre todo el clip) pasa en el mismo sitio: para acercarse se corta al
mismo decorado de más cerca, no a otro fondo. Si el agua explica el hielo, el hielo se queda en el agua hasta el final.

**Desde el primer segundo pasa algo**: la cosa cae, entra o se enciende en el primer medio segundo, y el rótulo o la
cifra reaccionan a eso. Dos segundos de plano casi quieto se notan aunque la cámara derive.

**Transiciones.** Corte seco casi siempre; `'blanco'` en un golpe; una de pixelfx (`iris`, `persianas`, `glitch`...)
para cambiar de sitio. Entre dos planos del mismo sitio, `'sigue'`.

## 3. Las piezas del kit (`motor/src/kit/`)

| Archivo | Ingrediente | Piezas |
|---|---|---|
| `pantalla.js` | resolución, paleta, tiempo, cámara, golpe, piezas | `W H ESCALA TINTA RAMPA rampa C paso npaso tramo ir salto parpadea golpe golpes camara fija paneo deriva pieza (con sesgo, angulo, pivote) recorte penumbra origen pasoDe bayer` |
| `letra.js` | letra de mapa de bits | `linea parrafo partir rotulo cifra ancho alto` |
| `fondos.js` | cielos, suelos, capas, luz de ambiente | `cielo CIELOS estrellas astro suelo SUELOS ciudad colinas nubes pared charco foco rejilla vineta` |
| `figuras.js` | personas y volumen | `persona POSES GENTE retrato sombra bola tubo` |
| `objetos.js` | formas base y modelos | `caja cilindro esfera losa pantalla movil monitor mesa moneda monedas billete casa arbol planta bombilla paquete vehiculo reloj vidrio estanteria tecla teclado engranaje pajaro` |
| `interfaz.js` | interfaz de consola | `panel dialogo marcador barra etiqueta flecha ICONOS icono bocadillo barras pasos cursor UI` |
| `efectos.js` | pixelfx como ingrediente | `fx clima EFECTOS TRANSICIONES FX_INFO actorDe` |

`K.fx(p, nombre, tEfecto, x, y, opciones)` dibuja un efecto de pixelfx en el segundo de su vida (0 = su primer
fotograma; los de una vez no dibujan nada antes ni después). Nombres (`K.EFECTOS`): fuego y humo (`fogata antorcha
vela brasero llamarada bola-de-fuego meteorito humo ardiendo`), explosiones e impactos (`explosion gran-explosion pum
fuegos-artificiales cohete implosion polvo chispas golpe-seco critico aterriza onda rebote`), electricidad (`rayo
chispazo descarga nube-de-tormenta bobina plasma`), agua y hielo (`salpica fuente gota ondas burbujas cascada chorro ola
remolino geiser cristal escarcha hielo-roto carambanos helado`), luz (`sol columna-de-luz plumas sanar haz`),
tecnología (`holograma nucleo laser teletransporte rayo-tractor pulso escaner fallo escudo`), aparecer y recoger (`puf
lluvia-de-monedas eclosion portal moneda-gira gema recoge estrella cofre corazon llave pocion orbe`), avisos (`confeti
monedas nivel logro mision cuenta-atras numero numero-gordo combo exclamacion barra-golpe corazon-roto`), estados de una
persona (`dormido mareado aturdido prisa furia enamorado lento`, con `actor: K.actorDe(...)`), naturaleza y bichos
(`flor hojas tornado terremoto esporas nube-toxica roca pajaro mariposa peces rana babosa serpiente medusa murcielago
fuego-fatuo`) y clima a pantalla entera con `K.clima(p, nombre, t)` (`lluvia nieve niebla nubes-clima rayos-de-luz
luciernagas estrellas-fugaces aurora hojas-caen petalos tormenta ventisca`). Opciones comunes: `palette` (una rampa:
un fuego azul es `{ palette: K.px.PAL.ice }`), `seed`, `flip`, `light` (fuerza de la luz), `vel` (velocidad), `text` en
los avisos. Lo que dura y mide cada uno: `K.FX_INFO` (con `aviso` en los que engañan: `pajaro` vuela, `peces` necesita
agua, los climas traen fondo). `K.clima(p, nombre, t, { suelo })` quita la capa de fondo del clima (bruma, prado,
charcos) y lo apila desde tu suelo hacia arriba; con `fondo: true` la trae (solo para un plano que sea todo clima).
`burbujas` y `humo` son grandes y opacos: delante de una cosa la tapan; para unas pocas burbujas o el vapor de una
taza, dibuja aros o píxeles sueltos. Debajo de todo está pixelfx entero (`K.px`: Painter,
Particles, Bits, Lights, sparkle, flare, band, crystal, noise, fbm, PAL...).

Mira `muestras.jpg` (lo hace `node estilos/pixel/muestras.mjs`; una pieza en grande: `--solo personas`).

## 4. Cómo se dibuja algo nuevo que el kit no tiene

Ejemplos de lo que no trae: una lavadora, un pulmón, una nube de datos, una vaca, una tarjeta de crédito, un puente.

1. **Su silueta a tamaño real del look.** Decide cuántos píxeles mide en pantalla (la cosa principal, 70 a 150 px de
   alto) y dibuja esa silueta con formas base: una lavadora es `K.caja` blanca con un `p.circle` de cristal oscuro
   delante; un pulmón, dos `K.bola` alargadas rosas con `K.tubo` de bronquios; una vaca, una `K.caja` blanca con
   manchas, cuatro `K.tubo` de patas y una `K.bola` de cabeza.
2. **Dentro de una pieza.** Envuélvelo en `K.pieza(p, [x0, y0, x1, y1], (q) => { ... })`: así lleva el contorno de
   tinta de 1 px y, si hay una luz fuerte al lado, `{ luz: { color, lado } }` le pone su borde de luz (solo un objeto;
   en `K.pantalla` el color de su brillo es `brillo`). Si se tuerce o se cae, `{ sesgo, angulo, pivote }`. El texto
   que escribas dentro (`K.linea`, `K.parrafo`, `K.rotulo`) se mide bien para la zona segura.
3. **Volumen con su rampa.** Elige una rampa de `K.RAMPA` (o hazla de 5 pasos, oscuro frío a claro cálido). Cada cara o
   zona con su paso: lo que mira arriba a la izquierda, `R[3]`; el cuerpo, `R[2]`; la sombra, `R[1]`; un brillo de 1 a
   3 px en `R[4]` o blanco. Nada de degradados: dos colores juntos se traman con `K.bayer(x, y)`.
4. **Detalles a 1 px.** Botones, costuras, juntas, rótulos diminutos con `pequena`: líneas de 1 px en `R[1]` o en tinta,
   pocas. Si a 180 x 320 no se lee, sobra.
5. **Luz que se suma** si emite o refleja: `p.glow(x, y, r, color, 0.2 a 0.45)` y un `K.charco` en el suelo; el núcleo
   en blanco. Una pantalla, un fuego, un cristal mojado, una tarjeta con chip dorado.
6. **Que se mueva a 12 fps.** Dos o cuatro dibujos que se alternan con `K.npaso(lt) % 4` (el tambor de la lavadora gira
   en cuatro pasos, la vaca mueve la cola), posiciones con `K.ir` en enteros, y un efecto de pixelfx en su momento
   fuerte (`burbujas`, `chispas`, `puf`, `confeti`).
7. **Míralo** con `node motor/ver.mjs <proyecto> <segundo>` y compáralo con `muestras.jpg`: mismo contorno, mismos
   pasos de luz, misma rejilla. Si parece de otro juego, le falta tinta, luz o pasos duros.

Para una persona concreta (una médica, un repartidor, una abuela) se cambia ropa, pelo y lo que lleva en la mano; no se
dibuja otra persona desde cero. Para un sitio nuevo (un quirófano, una granja, un banco), se combina cielo o pared,
suelo, dos capas y uno o dos objetos nuevos hechos con los pasos de arriba.

## 5. Cómo se monta un plano

- **Una idea por plano**, la cosa principal grande (40 % o más de la zona útil) y en la mitad de la pantalla.
- **Capas de atrás adelante:** cielo, capa lejana, capa cercana, suelo y charcos de luz, cosas y personas, efectos,
  `K.fija(p)`, interfaz (rótulos, marcadores, etiquetas, bocadillos).
- **La palabra fuerte**, con un golpe, un efecto o un rótulo que cae (`K.rotulo(..., { salto: K.tramo(lt, a, b) })`).
- **Cifras** con `K.cifra` (cuenta de `desde` a `hasta`), o con `K.barra`, `K.barras` o `K.marcador` si es un progreso.
- **Procesos** con `K.pasos` (casillas con iconos que se encienden una a una) o con `K.flecha` entre cosas.
- **Pantallas y software** con `K.pantalla`, `K.movil` o `K.monitor` y lo que muestran dibujado dentro (iconos, barras,
  líneas de 1 px), `K.cursor` que pulsa y `K.rejilla` de fondo.
- **Alguien que habla** con `pose: 'habla'`, un `K.bocadillo` con icono o signo, o un `K.dialogo` con `K.retrato`.
- Dos vídeos de temas distintos no comparten decorado: cambia cielo, suelo, capas y paleta de acento.

## 6. Los subtítulos

Caja de diálogo de consola abajo (x 8 a 156, y 202 a 238 del look; 1212 a 1428 px del vídeo), con la letra `texto` a 6
px por píxel: blanca con sombra violeta, la palabra clave de cada frase en oro, una o dos líneas por bloque. Las
palabras aparecen al decirse, la caja se abre en dos fotogramas al empezar a hablar y el ▼ parpadea cuando el bloque
está dicho. Nada importante del plano debajo de y 200: ahí va la caja.

## 7. Lo que no puede faltar

- Todo en la rejilla de 180 x 320: nada de medio píxel, ni de escalas que no sean enteras, ni de letra del sistema.
- Contorno de tinta de 1 px en cada cosa; luz arriba a la izquierda en pasos duros.
- Al menos una luz que se suma por plano y blanco solo en lo más caliente.
- Un detalle vivo de fondo (estrellas, ventanas, partículas, nubes) y movimiento a 12 fps.
- Un golpe (blanco, congelado, sacudida) o un efecto de pixelfx en la palabra fuerte de cada frase.
- Los avisos de interfaz de pixelfx en castellano: `text: '¡NIVEL 2!'`, `text: 'PUM!'`.
- Lo importante entre y 47 y y 200, y x 10 y 158.

## 8. Lo que ya ha fallado

- **`pum` con palabras largas**: su lienzo es para unas 4 letras; `'¡PUM!'` se corta. Usa 4 letras (`'PUM!'`, `'ZAS!'`).
- **`nivel`, `logro` y `mision` en inglés** si no se pasa `text`.
- **Fondos con el suelo muy alto**: deja medio plano vacío de baldosa. El suelo va entre y 190 y y 215; debajo, la caja.
- **Personas pequeñas** (40 px) como protagonista: no se leen en el móvil. La principal, 64 px o más.
- **Pelo que tapa media cara** en tres cuartos: la cara va hacia donde mira; el pelo, arriba y detrás.
- **Etiquetas que apuntan al mundo** después de `K.fija(p)`: lo que devuelve `K.persona` está en coordenadas del mundo;
  réstale la cámara.
- **Efectos de clima con `K.fx`**: miden 320 x 180 y dejan media pantalla vacía; con `K.clima` se apilan solos.
- **`sentado` en el aire**: pon una silla, una caja o un banco bajo la cadera.
- **Cambiar de decorado a mitad de frase** (del mar a una rejilla con estrellas): el tema se pierde. Mismo sitio.
- **Dos vídeos que acaban en la misma rejilla espacial**: se parecen y no explican nada. Busca el sitio del tema.
- **Metáforas genéricas** (un engranaje con un check para «el programa trabaja»): enseña lo que pasa de verdad (los
  archivos que se colocan en sus carpetas, dentro de la misma ventana).
- **Texturas de plantilla**: hielo con una trama de círculos, monedas como franjas amarillas. Hielo con vetas y cantos
  de luz; monedas de canto con `K.monedas`.
- **Mitad de abajo de relleno** (ladrillo enorme, rayas, negro): ver «La parte de abajo».
- **Cosas en lo que tapa Instagram**: una moneda o un corazón por encima de y 45, un rótulo hasta x 150 con escala 3
  y 7 letras. Los efectos que suben (`enamorado`, confeti) también: ánclalos más abajo.
- **El efecto `polvo`** es una nube marrón que tapa; para el polvo de algo que se mueve, motas claras sueltas.
- **`luciernagas` con `K.fx`**: trae su bosque y su hierba encima de todo. Con `K.clima` ya no.
- **`pajaro` de `K.fx` puesto quieto**: es un pájaro que vuela; tumbado sobre algo parece muerto. `K.pajaro`.
- **Un cursor de 8 px** en un plano: no se ve. `K.cursor(..., { escala: 2 })` o 3.

## 9. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2`: la hoja de fotogramas (con la caja de subtítulos).
- `node motor/ver.mjs <proyecto> 2.4`: un fotograma grande; mira de cerca que todo esté en la rejilla y con contorno.
- `node motor/revisar.mjs <proyecto>`: planos, cortes, quietud y textos donde lo tapa Instagram (las letras del kit se
  apuntan solas para esta medida).
- `node estilos/pixel/muestras.mjs --solo <pieza>`: una pieza del kit en grande, sin navegador.
- En el navegador: abre `video/escena/index.html?t=2.4` con cualquier servidor de la carpeta para un fotograma.

## 10. Cuando el motor no tiene lo que necesitas

- **Si falta una pieza**, se dibuja en el `shots.js` del vídeo con los pasos del punto 4 (formas base + `K.pieza` +
  rampa + luz). Si sirve para muchos temas (no solo para este), se propone para `motor/src/kit/` con su muestra en
  `muestras/piezas.js`, nunca con nombre de tema.
- **Si falta un efecto**, primero busca en `K.FX_INFO` y en `motor/src/pixelfx/fx/` uno parecido con otra `palette`,
  `seed` o `vel` (un humo verde, una fuente de monedas). Si no hay, escríbelo con las herramientas de pixelfx
  (`K.px.Particles`, `K.px.Lights`, `K.px.sparkle`, `p.disc` para humo translúcido) siguiendo sus reglas: líneas y luz en
  vez de rellenos, núcleo blanco, fase de carga, golpe, dispersión y apagado largo.
- **Si falta una letra** (un signo raro), se añade a `SIGNOS` en `motor/src/pixelfx/core/font.js` con 7 filas.
- **Si el tema pide realismo** (un producto de lujo, una cara reconocible), este look no es el adecuado: usa otro.
- **Si un plano va lento** (más de 30 ms por fotograma), quita `p.shade` grandes por fotograma o efectos simulados
  largos; mídelo con `ver.mjs`.
- Lo que no se puede hacer: zoom suave, degradados, desenfoques y letras con antialias. Es el look.

## Licencia

`motor/src/pixelfx/` es pixelfx v0.3.1 (MIT, Patch y Hugo Duprez; partes de Sprite Fusion y Hollow Crown): avisos en
`LICENCIA-pixelfx.txt` y en `motor/src/pixelfx/LICENSE` y `NOTICE.md`, que viajan con el motor. La letra de mapa de bits
es la de pixelfx ampliada en castellano. La letra propietaria Patch Pixel de ese repositorio no se usa.
