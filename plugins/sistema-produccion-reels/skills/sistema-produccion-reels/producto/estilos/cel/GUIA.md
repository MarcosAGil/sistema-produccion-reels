# Cel

## 1. Qué es

```
┌──────────────────────┐
│  subtítulos cel      │  y 318-482: letra gorda blanco papel con tinta, la clave en amarillo
│      RÓTULO          │  y 560-700: el rótulo del plano (Nunito 900, amarillo o rojo, con sombra de tinta)
│    ( mancha de  )    │  la mancha de acuarela redonda, detrás de la cosa
│    (  la COSA   )    │  y 750-1300: la cosa principal, grande, con tinta que hierve
│  ════suelo═══════    │  una línea de suelo a tinta con hachuras debajo
│  [etiqueta]          │  y 1300-1420: una etiqueta de papel a lápiz rojo (opcional)
└──────────────────────┘
```

Un dibujo animado hecho a mano. Papel crema de animación (`#f4e9d0`) con su diente, una mancha de acuarela amarilla
redonda detrás de lo importante y, delante, personas, objetos y cifras dibujados con una **línea de tinta negra cálida
(`#1c1613`) de grosor variable que hierve**: se vuelve a dibujar 12 veces por segundo con otra semilla, en un ciclo de
4 dibujos. Los rellenos son planos y van **descuadrados** del contorno (8 px a la izquierda y 6 abajo), como coloreado
a mano; el rojo tomate (`#e5402b`) y el amarillo sol (`#ffc425`) mandan. Todo se mueve en doses (12 dibujos por
segundo), con anticipación, rebote y efectos cel: chispas de cuatro puntas, humo, estallidos y rayas de velocidad.

Sale del estilo «cel con line boil» (animación dibujada a mano fotograma a fotograma, estilo 05 de la fuente
mg-styles-15). Las medidas vienen del código de su demo (paleta, grosores, hervor, diente del papel); las imágenes de
la referencia no se guardan aquí.

No se parece a `cuaderno` (lápiz y grafito sobre página de cuaderno, letra de trazos, monigotes de palo, poco color) ni
a `plumilla` (ilustración plana de libro, tinta fina quieta, maderas y habitaciones). Cel es **dibujos animados**:
tinta gorda y viva, color saturado que se sale de la línea, caras con ojos grandes, guantes blancos y efectos cel.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D (`estilo.json`: `{ "tipo": "escena", "plantilla": "motor" }`).

- `node motor/nuevo.mjs "<la idea>" --estilo cel` crea el proyecto con `video/escena/` (`index.html`, `escena.json`,
  `fonts/` y `src/`, copiados de `estilos/cel/motor/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- Los subtítulos los pone la carpeta con `estilos/cel/subtitulos.mjs` (`"subtitulos": "cel"` en `look.json`). La
  escena no dibuja ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `--borrador`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const f2 = v.frase(2);
const T = { corte: f2.inicio - 0.22, clave: f2.t('palabra') };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {           // t llega EN DOSES; lt: el segundo en el plano; T0: lo que dura
  const c = K.deriva(lt, T0, K.cam(540, 990, 1.0), K.cam(540, 960, 1.12));
  K.conCamara(c, () => {
    K.mancha(540, 1000, 400);                                            // la acuarela detrás
    K.pinta(K.P.circulo(540, 1000, 240), { relleno: K.PAL.rojo, sombra: true, brillo: true });
  });
  K.rotulo('rótulo', 540, 620, { tam: 130, t, t0: T.clave });            // encima, sin cámara
}

export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio, tr: 'iris' },
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`**: el papel ya está puesto (`K.fondo()` lo pinta `main.js`). El mundo se pinta dentro de
  `K.conCamara(c, fn)`; lo de encima (rótulos, cifras, etiquetas), fuera. `K.aPantalla(c, x, y)` dice dónde cae un
  punto del mundo. Las piezas pintan en `K.S.g` (no hace falta pasarles `g`).
- **El tiempo llega en doses** (`t` salta cada 1/12 s). Para una acción rápida en unos: `K.enUnos(K.S.t)`. Para una
  pose quieta larga, en treses: `K.enTreses(K.S.t)`.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`, `K.hs(a, b)`.
- **Transiciones** (`tr` en el plano de antes): sin `tr`, corte; `'sigue'`, el mismo sitio partido en dos; `'iris'`,
  un círculo con borde de tinta que se abre (0,35 s; `{ tipo: 'iris', x, y }` para abrirlo desde un punto);
  `'barrido'`, dos bandas roja y amarilla con rayas de velocidad que cruzan la pantalla (0,3 s).
- **Las aperturas** (`video/aperturas/01-algo.js`): `export default (SHOTS) => { SHOTS[0].dibuja = otra; };`.
- `src/main.js` e `index.html` no se tocan. `main.js` pone al final el diente del papel encima de todo.

## 3. El lenguaje visual

### Paleta y luz

| Nombre en `PAL` | Color | De dónde sale | Para |
|---|---|---|---|
| `papel` | `#f4e9d0` | el fondo de la referencia | el fondo, siempre |
| `blanco` | `#fff6e2` | el blanco papel de la referencia | brillos, guantes, ojos, tarjetas, globos |
| `tinta` | `#1c1613` | la tinta de la referencia | toda línea, la sombra de las letras |
| `rojo` | `#e5402b` | rojo tomate | el protagonista, lo que la voz marca |
| `amarillo` | `#ffc425` | amarillo sol | cifras, rótulos, chispas, el segundo color |
| `lapiz` | `#d9573f` | lápiz rojo de animador | etiquetas y notas a mano |
| `acuarela` | `#f2cf63` | la mancha amarilla aguada | la mancha de detrás |
| `azul`, `verde`, `rosa`, `gris`, `piel[0..3]` | `#3e86c9`, `#55a35f`, `#f08a8a`, `#bfb3a0` | tintas de apoyo (no están en la referencia) | agua, plantas, ropa, pantallas, piel |

- **Luz plana**: no hay degradados de sombra ni luces de foco. El volumen se dice con tres recursos del dibujo animado:
  la **sombra en hachuras** abajo a la derecha (`sombra: true`), el **brillo** blanco papel en media luna arriba a la
  izquierda (`brillo: true`) y la **línea más gorda en el lado de la sombra** (la hace sola el pincel). La luz viene
  siempre de arriba a la izquierda.
- Por plano: **rojo y amarillo como mucho dos cosas grandes**; las tintas de apoyo solo cuando la cosa tiene ese color
  de verdad (el agua azul, la hoja verde). El papel tiene que verse alrededor: un 35-50 % del encuadre es papel o
  mancha.
- La **mancha de acuarela** (`K.mancha`) va detrás de la cosa principal, redonda, de 300 a 450 px de radio. Amarilla
  por defecto; `rosa` o `azul` con `alfa: 0.5` para distinguir un sitio de otro. No hierve: está pintada en el papel.

### Trazo, materiales y textura

- **Línea**: `LOOK.linea` = 7 px (contorno de una cosa grande), `LOOK.fina` = 4 px (detalles, hachuras, renglones).
  Entra fina, engorda y sale fina; la presión varía un 35 %; un 35 % más gorda en el lado de la sombra. Pesa igual con
  cualquier zoom (el pincel divide entre `S.z`).
- **Hervor**: `LOOK.hervor` = 2,2 px de desplazamiento con ondas de 70 px; 12 dibujos por segundo, ciclo de 4. Todo
  hierve: contornos, rellenos (aparte, con otra semilla), letras y hachuras. Solo la acuarela y el papel están quietos.
- **Relleno**: plano, descuadrado del contorno `LOOK.desfase` = [-8, 6] px. Así se ve una franja de papel entre la
  tinta y el color en un lado y el color se sale por el otro.
- **Contorno**: una o dos pasadas de pluma que se solapan y se pasan 2,5 px del cierre (no es un trazo perfecto).
- **Diente del papel**: `LOOK.diente` = 0,13: el grano de la hoja multiplicado encima de todo, que cambia con cada
  dibujo (cada cel es una hoja nueva). Viñeta muy suave (0,1) en los bordes.

### Letra

**Nunito 900** (OFL, `motor/fonts/`) para rótulos, cifras y subtítulos: de palo redondeado y gorda, la letra de un
título de dibujo animado. Cada letra lleva **sombra de tinta** (desplazada 4,5 % y 6 % del tamaño), **color
descuadrado** (amarillo, rojo o blanco papel) y **contorno de tinta** (7 % del tamaño), y hierve letra a letra (giro
de hasta 0,035 rad y 3,5 % del tamaño de desplazamiento). Nunito 800 en etiquetas, globos y botones. **JetBrains
Mono** 500 solo para texto de pantalla (terminal, código). Tamaños: rótulo 110-150 px, cifra 200-300 px, etiqueta
40-60 px, nunca menos de 44 px.

### Composición

- Una sola cosa grande en el centro, que ocupa del 45 al 60 % del ancho, sobre su mancha, con suelo o sin él.
- El rótulo arriba (y 560-700), la etiqueta abajo a la izquierda (y 1300-1420, x < 400). Nada importante en x > 950
  por debajo de y 1050.
- Personas de 560 a 760 px de alto, con los pies en un suelo hacia y 1300.

### Cámara y montaje

- La cámara va en doses como todo. Cada plano **empuja un poco** (`deriva`, de un 8 a un 18 %).
- En la palabra clave, **golpe de zoom** (`golpe(c, t, t0, 0.06)`, entra en 2 dibujos con rebote) o **sacudida**
  (`sacude`) cuando algo cae.
- Planos de 1,2 a 3 s. Cortes secos entre ideas parecidas; `iris` o `barrido` cuando cambia el sitio o la idea.

### Movimiento

- **En doses** (12 por segundo) lo normal; **en unos** las acciones rápidas; **en treses** las esperas.
- Todo llega con **anticipación y rebote** (`salta`, `curva.rebote`, `curva.impulso`), nunca lineal.
- **Estirar y aplastar** con `bote(t, t0, d, alto)` (aplasta al despegar y al caer, se estira en el aire).
- **Smear**: un solo dibujo en el que lo que va rápido se alarga 1,5-3 veces (`estira(pts, dx, dy, k)`), con rayas de
  velocidad detrás (`velocidad`).
- Un efecto cel por llegada (chispas, humo, estallido, radiales), como mucho dos por plano.

### Personas y objetos

- **Personas** de manguera de goma: cabeza grande (un tercio del alto), ojos negros ovalados con su brillo, cuerpo en
  alubia (camiseta arriba, pantalón abajo), brazos y piernas de tinta gruesa, **guantes blanco papel**, zapatos negros
  con brillo. Se distinguen por el pelo, la piel, la ropa y la cara, nunca por detalles finos.
- **Objetos** de frente o en tres cuartos (`P.cuarto`), con el material del look y 2 o 3 detalles de tinta fina.
  Cualquier cosa puede tener **cara** (`K.cara`): una caja, una moneda, una nube.

### No igualado

- La referencia es horizontal y de un solo tema; aquí es vertical y general: se añadieron tintas de apoyo (azul,
  verde, rosa, gris, pieles) y la letra es Nunito 900 (la manuscrita de la referencia no está en la carpeta).
- La referencia usa una textura de papel fotográfica; aquí el diente se genera con ruido (sin archivos de imagen).
- No hay sonido: lo pone la carpeta.

## 4. Las piezas

`muestras.jpg` las enseña todas con su nombre. Todo se llama con `K.` (de `kit.js`).

| Ingrediente | Piezas | Archivo |
|---|---|---|
| Números y tiempo | `PAL`, `LOOK`, `S`, `avance`, `salta`, `pulso`, `flota`, `escalon`, `claves`, `bote`, `curva.*`, `enUnos`, `enTreses`, `azar`, `hs`, `mezcla` | `base.js` |
| Pincel y material | `trazo`, `contorno`, `pinta`, `hachura`, `brillo`, `sombraSuelo`, `hierve` | `tinta.js` |
| Formas base | `P.circulo`, `P.elipse`, `P.rect`, `P.poligono`, `P.curva`, `P.gota`, `P.estrella`, `P.alubia`, `P.cuarto`, `mueve`, `estira`, `funde` | `formas.js` |
| Fondo | `fondo`, `mancha`, `suelo`, `diente` | `papel.js` |
| Cámara | `cam`, `deriva`, `entre`, `golpe`, `sacude`, `conCamara`, `aPantalla` | `camara.js` |
| Letra | `rotulo`, `etiqueta`, `bocadillo`, `medida` | `texto.js` |
| Personas | `persona`, `cara`, `guante`, `POSES`, `CARAS` | `figuras.js` |
| Objetos de modelo | `caja`, `movil`, `pantalla`, `taza`, `moneda`, `bombilla`, `casa`, `arbol`, `reloj`, `mesa` | `objetos.js` |
| Pantallas e interfaz | `ventana`, `renglones`, `boton`, `barra`, `cursor`, `burbuja`, `linea` | `interfaz.js` |
| Cifras y procesos | `cuenta`, `cifra`, `barras`, `tarta`, `flecha`, `flechaGorda`, `pasos`, `bien`, `mal` | `datos.js` |
| Efectos cel | `chispa`, `chispas`, `estallido`, `humo`, `nube`, `velocidad`, `radiales`, `temblor`, `gotas` | `efectos.js` |
| Transiciones | `tr: 'iris'`, `tr: 'barrido'`, `tr: 'sigue'` | `main.js` |

Lo más usado:

- `K.pinta(forma, { relleno, sombra, brillo, u })`: cualquier forma cerrada con el material cel. `u` de 0 a 1 la
  dibuja: el contorno se traza y el color entra al final.
- `K.persona(x, y, s, { pose: K.POSES.senala, animo: 'feliz', pelo: 'coleta', piel: 2, camiseta, pantalon, anda: t,
  enMano: (x, y) => K.movil(x, y - 60, 160) })`. Devuelve dónde quedan la cabeza y las manos.
- `K.rotulo(texto, x, y, { tam, color, t, t0 })`: el rótulo salta letra a letra desde `t0`.
- `K.cifra(valor, x, y, { tam, unidad, color, t0 })` con `K.cuenta(t, t0, d, desde, hasta)` para que cuente.

## 5. Cómo se dibuja algo nuevo

El kit tiene pocos objetos a propósito: son modelos. Para una cosa que no está (una bicicleta, un vaso de agua, un
camión, una gráfica de tarta con trozos que salen, una planta, un semáforo, un candado), se hace así:

1. **Silueta con formas base.** Se parte en 2-5 piezas grandes con `P.rect`, `P.elipse`, `P.curva` o `P.poligono`
   (un camión: dos `P.rect` y dos `P.circulo`; un vaso: un `P.poligono` de cuatro puntos más estrecho abajo; un
   candado: un `P.rect` y un arco hecho con `trazo` de 18 px). De frente, o en tres cuartos con `P.cuarto` si es una
   caja o un mueble. Del tamaño que llene media pantalla (400-600 px de ancho).
2. **Material.** Cada pieza con `K.pinta(pieza, { relleno })`, de atrás hacia delante. La pieza grande lleva
   `sombra: true` (o un número de 0,2 a 0,6: cuánto entra la hachura) y la que da la cara a la luz `brillo: true`.
   Colores de `PAL`: rojo o amarillo si es el protagonista; su color real (azul agua, verde hoja) si lo tiene; una
   versión oscura del mismo color para la cara de lado (`K.mezcla(c, PAL.tinta, 0.25)`), y clara para la de arriba
   (`K.mezcla(c, PAL.blanco, 0.2)`).
3. **Dos o tres detalles de tinta fina** con `K.trazo(pts, { grosor: 4 })`: lo que la hace inconfundible (las rayas de
   un botón, la ranura de una hucha, el número de una puerta). Nada más: el detalle fino no se lee a 12 dibujos por
   segundo.
4. **En el suelo**, `K.sombraSuelo(x, ySuelo + 12, ancho)`: hachuras cortas debajo, no una sombra gris.
5. **Vida**: si es el protagonista, una cara (`K.cara(x, y, r, { animo })`) o un movimiento de dibujo animado: llega
   con `salta` o `bote`, tiembla con `temblor`, se estira con `estira` en el dibujo más rápido.
6. **Llegada con efecto**: `K.chispas` cuando aparece algo bueno, `K.humo` cuando se va o cae, `K.estallido` en un
   golpe, `K.radiales` cuando se descubre algo, `K.velocidad` detrás de lo que corre.
7. **Si sirve para otros vídeos**, se lleva al kit (abajo, apartado 9). Si es de un tema, se queda en el `shots.js` del
   vídeo.

Ejemplos de temas distintos con las mismas piezas: una **factura** es un `P.rect` blanco papel con `renglones` y una
`cifra` roja encima; un **termómetro** es un `P.rect` redondeado blanco con una `barra` roja en vertical y una
bola `P.circulo`; un **cohete** es una `P.curva` en punta roja con dos aletas `P.poligono` amarillas, `humo` abajo y
`velocidad`; un **mapa** es un `P.rect` verde con un `trazo` gris de carretera y una `P.gota` roja de chincheta; una
**app de banco** es `movil` con `ventana`, `cifra` y `boton` dentro.

## 6. Los subtítulos

Los propios del look (`subtitulos.mjs`, modo `cel`): de 1 a 4 palabras en Nunito 900 de 76 px, blanco papel con
contorno de tinta de 11 px y sombra de tinta, centrados en y 400 (franja de y 318 a 482). Cada palabra salta cuando
se oye; la palabra clave de la frase (la `clave` del guion) va en amarillo. Hierven como la línea. Se leen sobre
cualquier fondo por el contorno. **Nada del plano en la franja de y 318 a 482**: el rótulo va como poco en y 560.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- El papel crema con su diente y una mancha de acuarela detrás de la cosa principal.
- La tinta que hierve en todo lo dibujado (nada de formas sin contorno salvo la acuarela, los brillos y el papel
  pegado de las etiquetas).
- El color descuadrado del contorno y la sombra en hachuras: sin ellos parece vector plano.
- El movimiento en doses, con rebote y anticipación, y un efecto cel en cada llegada.
- La cosa principal llenando media pantalla, en movimiento desde el fotograma 0.
- Lo importante dentro de la zona útil: entre y 510 y 1440, y nada a la derecha de x 950 por debajo de y 1050.
- Rojo y amarillo como colores protagonistas; las tintas de apoyo, solo con motivo.

### Lo que ya ha fallado

- **Subtítulos de la casa sobre el papel crema**: el blanco y el gris no se leían. Se hicieron los propios del look
  (blanco papel con contorno de tinta).
- **Dos piezas con el mismo nombre** (`caja` para los límites de una forma y `caja` de cartón): con `export *` las dos
  desaparecían de `K` sin avisar. Los límites se llaman `limites`. Una pieza nueva nunca repite un nombre del kit.
- **Humo que se deshacía pintando círculos de color papel**: sobre la acuarela salían agujeros crema. Ahora el humo
  encoge; nunca se «borra» pintando con el color del papel.
- **Una caja en las manos que tapaba la cara**: lo que se lleva va a la altura de las manos (con `POSES.carga`, hacia
  el 49 % del alto desde los pies), no del pecho para arriba.
- **Una persona que lleva algo no andaba**: las poses de brazos no movían las piernas. Ahora `anda: t` o `corre: t`
  mueven las piernas con cualquier pose.
- **La nube como suma de bultos** salía con forma de flor: se hace con festón (`nube`).

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo. Con `--fps 12` se ve
  cada dibujo (en doses) y si el hervor y las transiciones van bien. `ver.mjs <proyecto> 2.4`: uno solo, grande.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve, los cortes y los avisos.
- `node estilos/cel/muestras.mjs`: rehace `muestras.jpg` con todas las piezas. Hazlo al añadir o cambiar una.
- Al mirar: ¿se ve la franja de papel entre la tinta y el color? ¿hay hachuras en la sombra? ¿la línea pesa igual en
  todo el plano? ¿hay papel alrededor de la cosa? ¿algo importante toca la franja de los subtítulos?

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.P.*`), `K.pinta` y `K.trazo` siguiendo el apartado 5: así
sale con el look sin tocar el kit. Si sirve para otros vídeos, llévalo a `estilos/cel/motor/src/` en el archivo de su
ingrediente (una persona a `figuras.js`, un objeto común a `objetos.js`, un efecto a `efectos.js`), con un comentario
de qué es y sus opciones, sin nombre de tema y sin repetir un nombre que ya exista; añade su muestra en
`muestras.js`, rehaz `muestras.jpg` y apúntalo en el apartado 4. Si lo que falta es otra técnica (3D, vídeo, fotos
recortadas), no se fuerza en este motor: se anota aquí como hueco y se elige otro look.

Huecos conocidos: no hay letra manuscrita (la de la referencia no está en la carpeta: se usa Nunito 900); no hay
animales ni vehículos de modelo (se construyen con el apartado 5); no hay mapas.
