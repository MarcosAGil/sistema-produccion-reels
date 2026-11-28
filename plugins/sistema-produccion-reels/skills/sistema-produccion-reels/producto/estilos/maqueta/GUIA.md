# Maqueta

```
┌──────────────────────┐
│ [ ¿Por qué ... ? ]   │  subtítulo en pastilla oscura, la palabra clave en una píldora azul
│                      │
│   ┌─┐  ◯   ▲         │  un mundo blanco de maqueta: cartón pluma, yeso, balsa
│  ╱▢ ╲  ║  ●──[Tarjeta]│  lo que importa en azul (una figurita, una pieza, un camino)
│ ▭▭▭▭▭▭▭▭▭▭▭▭▭▭▭      │  sombras suaves y de contacto, la peana o el estudio blanco
└──────────────────────┘
```

Un look 3D (three.js) en el que todo es una maqueta blanca: paredes, muebles, personas, máquinas y cifras parecen de
cartón pluma o yeso, con sombras suaves y la sombra de contacto donde una cosa toca otra. Un solo color vivo, el
acento azul `#2f7cf6`, marca lo que importa en cada plano. Encima, una capa 2D limpia (tarjetas blancas, etiquetas,
la cifra grande) dice lo que hace falta leer. Vale para cualquier tema: una habitación, una mesa con objetos, personas
tipo figurita, un edificio, una máquina, un proceso, una gráfica, una pantalla, o una ciudad con su ruta.

Mira primero:
- `estilos/maqueta/muestras.jpg`: todo lo que el kit sabe dibujar, pieza a pieza, con el nombre de cada función.
- `estilos/maqueta/motor/src/shots.js`: la plantilla. Un plano mínimo y comentado (una peana, tres piezas blancas,
  una en acento, un camino que se dibuja, una tarjeta). Es lo que se copia a cada vídeo.
- `estilos/maqueta/ejemplo/giros-izquierda/`: un vídeo entero de 48 s (la ciudad blanca, la furgoneta que no gira a la
  izquierda, el país). Es UNA de las cosas que el look sabe enseñar: la ciudad, los vehículos y el país viven en su
  `video/escena/src/` (`ciudad.js`, `vehiculos.js`, `pais.js`), no en el kit.

Dibuja con WebGL en un Chrome sin ventana, a 1080 × 1920. Una hoja de `ver.mjs` tarda unos segundos con la máquina
libre, y de 20 a 60 s con otros renders en marcha (ver «Mirar lo que se dibuja»).

### Este look y `METODO.md`

El paso 4 de `METODO.md` pide, en su regla 5, «colores vivos y luz, nada gris ni apagado», y en la regla 6, productos
reconocibles por su detalle (costuras, cordones, suela con dibujo). **En este look esas dos reglas se sustituyen por
las suyas:**
- En vez de la regla 5: **todo blanco mate y un solo color vivo, el acento**, en lo que nombra la voz. La viveza la dan
  la luz (sol con sombras, oclusión) y el acento, no la paleta. Lo gris de aquí es el gris de separar piezas, nunca un
  mundo apagado: si un plano se ve sucio o gris azulado, está mal (ver «Lo que ya ha fallado»).
- En vez de la regla 6: **las cosas se reconocen por su silueta y por dos o tres rasgos de forma** (el canto acanalado
  y el € de una moneda, el asa de una taza, las teclas de un teclado), hechos en volumen, no por texturas ni detalle
  fino. Si con su silueta no se reconoce, se cambia la silueta.

## Cómo encaja en la carpeta

Se hace con los pasos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los `SHOTS` de
una copia del motor three.js (`estilo.json`: `{ "tipo": "escena", "plantilla": "motor" }`).

- `node motor/nuevo.mjs "<la idea>" --estilo maqueta` crea el proyecto con `video/escena/` (`index.html`, `fonts/` y
  `src/`, copiados de `estilos/maqueta/motor/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- Los subtítulos los pone la carpeta con los del look (`estilos/maqueta/subtitulos.mjs`). En `shots.js`,
  `CAPTIONS = []`.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez, `--borrador` y
  `--hilos 3`.

### El contrato de `src/shots.js`

```js
import { v } from '/escena/voz.js';
export const DURATION = v.duracion;          // el final del último plano: la duración de la voz
export const CAPTIONS = [];                  // vacío: los subtítulos los pone la carpeta
export const FADES = [];                     // [empieza, lleno, sigue lleno, acaba, color]: por defecto blanco roto

const T = { entra: v.t('cocina'), gira: v.t('motor') };   // los segundos que mueven algo, juntos y de la voz

function cocina({ escenario }) {             // un plano: se llama por el nombre de esta función
  const scene = escenario({ fondo: 'estudio' });
  const h = habitacion({ ancho: 4, fondo: 3.4 }); scene.add(h);
  const p = figurita({ color: 'acento', pelo: 'corto' }); p.position.set(-0.4, h.userData.suelo, 0.3); scene.add(p);
  const cam = camara(32);
  return {
    scene, camera: cam,
    update(lt, t) {                          // lt: el segundo dentro del plano; t: el del vídeo
      p.pose('senala', range(t, T.gira, T.gira + 0.4));
      poner(cam, retrato([0, 0.9, 0], 2.4, { az: 25 + lt * 3, elev: 28 }));
      scene.userData.foco(0, 0, 3.5);        // la sombra, alrededor de lo que se ve
      return { tilt: { centro: 0.5, ancho: 0.2, fuerza: 4 }, ao: { radio: 0.5 } };
    },
    dibujaUI(g, lt, t, P) {                  // la capa 2D: tarjetas, etiquetas, cifras
      const s = P(-0.4, 2.1, 0.3);           // un punto del mundo en la pantalla: { x, y, visible }
      globo(g, s.x, s.y, '¡Aquí!', range(t, T.gira, T.gira + 0.3));
    },
  };
}

export const SHOTS = [
  { start: 0, end: v.corte('motor'), build: cocina, tr: 'sigue' },   // tr: 'sigue' → el siguiente entra sin corte
  { start: v.corte('motor'), end: DURATION + 1, build: motor },
];
```

- **`build({ escenario, W, H })`** se llama una vez por plano y devuelve `{ scene, camera, update, dibujaUI }`.
- **`update(lt, t)`** pone cada cosa en su sitio para ese segundo y devuelve, si hace falta: `tilt` (el desenfoque de
  maqueta), `ao: { radio, fuerza }` (la sombra de contacto), `bloom` (0,25) y `exposure` (1).
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente: la carpeta dibuja fotogramas sueltos, en hilos y
  sin orden. El azar, con semilla (`azar(semilla)` de `anim.js`).
- **Transiciones:** «corte» (lo normal), «sigue» si el anterior tiene `tr: 'sigue'` (en el primer fotograma del nuevo,
  todo igual que en el último del viejo) o «fundido» dentro de un `FADES`.
- **Los segundos salen de la voz:** `v.t('palabra', n)`, `v.fin('palabra')`, `v.corte('palabra')`, `v.frase(n)` con
  `inicio`, `fin` y `.t('palabra')`, `v.duracion`. Si cambia la voz, los planos la siguen solos.
- **Un mundo para varios planos:** si varios planos pasan en el mismo sitio, constrúyelo una vez (`let M = null;
  export function mundo(escenario) { if (M) return M; ... }`) y pon TODO su estado en una función `estado(t)` que cada
  plano llama lo primero en su `update` (el ejemplo lo hace así).
- **Las aperturas** (`video/aperturas/01-algo.js`) cambian el `build` del plano 01, como en el ejemplo. Lo que
  importen de `shots.js` se usa solo dentro de funciones (importación circular).

## El lenguaje visual

### Paleta y luz

- **Todo es blanco mate.** `mat('blanco')` (`#ffffff`, rugosidad 0,88) para paredes, muebles, personas, edificios,
  máquinas y cifras. Lo blanco se separa de lo blanco con **hueso** `#f1ece3` (una puerta, un tejado, un cajón, el
  pelo) o con **gris** `#d5d9de` (lo apagado, lo que ya pasó, lo que no cuenta). Detalles pequeños en `grisOscuro`
  (ruedas, ranuras) y casi nada en `tinta` (el marco de una pantalla).
- **Balsa** `#e2c79c`: la madera de las maquetas. Solo el canto de la peana, el suelo de una habitación, un tronco.
- **Cristal** `#cfe3f6` translúcido: ventanas y vidrio.
- **Acento** `#2f7cf6`: EL color. Una o dos cosas por plano: la figurita protagonista, la pieza que se nombra, el
  camino, la columna que crece, el botón que se pulsa. `acentoClaro` `#a8c7fa` para el resto de un grupo o una zona.
  `mat('acento', { brillo: 0.3 })` para que se encienda.
- **Lo translúcido en el fondo azul se pierde:** el agua o el cristal en `acentoClaro` sobre `fondo: 'azul'` casi no
  se ven (azul claro sobre azul claro). En el azul, objetos opacos (blanco o acento); el agua y el cristal, en el
  estudio.
- **Contra** `#ef3b33` y **bien** `#1fa35a`: solo en una comparación «sí / no» (lo tachado, lo que falla). Como mucho
  una cosa roja por plano.
- **Nunca** colores sueltos para decorar, texturas de foto, degradados en los objetos ni logos.
- **La luz:** un sol de arriba a la izquierda (`sol: [-0,55, 1, 0,42]`, fuerza 2,45 en el estudio) con sombras suaves,
  la luz del cielo (hemisférica, 1,5) que aclara las sombras, y la **oclusión ambiental** (GTAO) que oscurece los
  rincones y donde una cosa toca otra: es lo que hace que parezca cartón pluma. `ao.radio` va con la escala: 0,2 en
  un móvil en primer plano, 0,45 en una mesa o una peana, 0,6 en una habitación.
- **`scene.userData.foco(x, z, radio)`** en cada `update`: la sombra solo cubre `radio` alrededor de ese punto. Mesa
  1,5 a 3; habitación 3 a 5; barrio 20 a 30. Cuanto más pequeño, más fina la sombra.

### Los fondos

| `fondo` | Para |
|---|---|
| `'estudio'` (por defecto) | casi todo: la maqueta sobre una mesa blanca infinita, sin esquina ni horizonte |
| `'azul'` | el mismo estudio teñido de acento: una tesis, un objeto solo en primer plano, el remate |
| `'noche'` | solo cuando lo que cuenta es que hay luz en la oscuridad (una bombilla, una ciudad encendida); el blanco se queda gris azulado y el acento brilla (`bloom` 0,45 a 0,9). Para una pantalla NO hace falta: una pantalla oscura (`terminal`) dentro del mundo blanco se lee mejor y sigue siendo el look |
| `'dia'`, `'tarde'`, `'mar'` | exteriores con cielo: una ciudad, un paisaje, un final cálido. Con una ciudad propia, `suelo: false` |

Un vídeo usa uno o dos fondos, no seis: el estudio y, para un momento, el azul o la noche. Cuando se cambia de fondo
entre dos planos es por un cambio de sitio de verdad (ver «Las transiciones»), nunca de golpe dentro de la misma idea.

### Materiales y formas

Las cosas se construyen con pocas piezas de cantos redondeados (`caja` con `r`), siluetas extruidas con bisel
(`extruir`), perfiles girados (`torno`) y tubos. Sin detalle fino: un móvil es una losa con su pantalla; una casa, su
silueta con un tejado de hueso; un árbol, un palo de balsa con una bola blanca. Los bordes redondeados y el bisel
cogen luz y separan las caras: no hagas cajas de canto vivo.

### La escala

**La unidad es el metro.** Una figurita mide 1,75; una mesa, 0,75 de alto; una silla, 0,45 de asiento; una
habitación, 4 × 3,5 × 2,5; un móvil, 0,15 (con `escala: 6 a 9` para un primer plano). Las cosas pequeñas se agrandan
con `escala`, no se acerca la cámara hasta 5 cm. La ciudad del ejemplo va en otra escala (1 unidad = 10 m).

### La letra

Inter (texto, 500 a 700) e Inter Tight 800 (cifras) en la capa 2D; JetBrains Mono (`Mono`) dentro de las pantallas
para código y terminales. Texto principal de 44 px o más; la cifra grande, 92 px o más. Tinta `#16181b`, gris
`#6b6f75`, sobre tarjetas blancas con sombra suave.

### Las personas

Figuritas de maqueta de arquitectura: lisas, sin cara ni ropa, blancas; la protagonista en acento. Se leen por la
**postura**, no por la cara: `pose('senala' | 'saluda' | 'celebra' | 'piensa' | 'sentado' | 'teclea' | 'lleva')`,
mezcladas con `k` para que el gesto entre en la palabra (`p.pose('senala', range(t, a, a + 0.4))`). Para distinguir
a dos personas, el pelo (`'corto'`, `'largo'`, `'mono'`) y la altura; nunca colores de ropa. Andan con
`p.andar(distancia / 0.7, 1)` mientras se mueven por un camino. Muchas a la vez con `gente(n, { destaca })`.

- **De perfil o de tres cuartos, nunca de espaldas.** Una pose vista de espaldas no se lee (`celebra` desde atrás parece
  un palo). `p.mirar(x, z)` hacia algo del fondo la deja de espaldas a la cámara: pon la figurita a un lado de lo que
  mira (no entre la cámara y la cosa) y, para el gesto, gírala hacia la cámara mezclando su `rotation.y` entre «hacia la
  cosa» y «hacia la cámara».
- **Lejos de las paredes y a la luz.** Pegada a la pared del fondo cae en la sombra y su gesto se pierde: al menos
  0,5 m por delante.
- **Lo que lleva, entre las manos:** `pose('lleva')` y el objeto en `p.entreManos()` cada fotograma (si no, flota).
- Poses de ánimo: `celebra` (brazos en V), `encoge` (encogerse de hombros), `manosCabeza` (sorpresa), `piensa`.

### Los objetos y los fondos de escena

Lo que pasa, pasa **sobre algo**: una `peana` (la maqueta sobre su tablero, para objetos, sitios y procesos), una
`habitacion` abierta (para personas en casa o en el trabajo), una `mesa` (para cosas pequeñas y aparatos) o el
estudio vacío (para cifras y un objeto solo). Nada flota: todo apoyado en `y = 0`, en `peana.userData.alto`, en
`habitacion.userData.suelo` o en `mesa.userData.encima`.

**Lo que de verdad flota, cae o vuela** (el hielo en el agua, las monedas que llueven, una pelota en el aire) sí puede
estar sin apoyo, con tres condiciones: (1) su sombra cae en algo que está apoyado (el suelo, el agua, la peana), para
que se lea a qué altura va; (2) acaba apoyado o en su sitio (cae y se queda, o flota en una superficie que se ve); (3)
lo que lo contiene sí está apoyado (el vaso sobre la peana, la balanza en la mesa). Lo que flota en un líquido se pone
con `recipiente(...).userData.superficie()`: su parte de arriba asoma por encima del nivel. Lo que va en un plato, con
`balanza(...).encima('I' | 'D')` cada fotograma: así no se hunde en el plato.

### La cámara

La de alguien que se asoma a una maqueta: **en diagonal desde arriba** (elevación 18 a 40°), con `fov` 32, girando
despacio (`orbita`, 3 a 8 grados por segundo) o acercándose (`tramos` de dos o tres `retrato`). **Nunca quieta** más
de 1,5 s. Para un detalle, baja a la altura de las figuritas (elevación 4 a 12°, cámara a 0,5 a 1,6 de alto) con el
tilt fuerte. Desde arriba, `cenital` o `encuadra`.
- `retrato(centro, radio, { az, elev })`: una cosa entera en la zona útil (entre el subtítulo y lo que tapa
  Instagram). `radio`, el de la esfera que la envuelve (`medida(obj).radio`). **Usa del 60 al 75 % de ese radio**: con
  el 80 % la cosa sale pequeña o con media pantalla de suelo vacío.
- **Cámara baja para llenar:** con elevación 10 a 16 el suelo vacío de abajo casi desaparece; de 25 para arriba solo
  cuando la planta importa (un plano, una cuadrícula, una ruta).
- **Varias cosas a la vez** (la figurita y el mueble, el teclado y la pantalla, los dos platos de una balanza):
  `retratoVarios([obj1, obj2, [x, y, z]], { az, elev })` las mete enteras en la zona útil. En 9:16 manda el ancho: si
  las cosas están una al lado de otra, **gira el azimut (o la escena) para verlas una detrás de otra** y llenarán más.
- **De una pose a otra:** `tramos(t, [[t0, A], [t1, B], ...])` mezcla cada tramo sin pasarse nunca de la pose. `vuelo`
  (Catmull-Rom) pasa por las poses sin frenar pero se pasa de largo si dos poses están cerca o son muy distintas
  (la cámara puede meterse dentro del monitor): para acercarse a algo, siempre `tramos`.
- **El texto de dentro de la maqueta también cuenta:** una pantalla, una placa o un cartel en 3D no pueden subir de
  y 500 (el subtítulo) ni salirse por los bordes. Al acercarte a algo con texto, encuádralo con `retratoVarios` o
  `retrato` con `zona: [80, 540, 940, 1400]`.
- El **tilt** (desenfoque de maqueta) es la firma del look: `fuerza` 4 lo normal, 5 a 9 desde arriba o a ras de
  suelo, 0 con una pantalla en primer plano (que se lea). `centro` 0,5, donde está la cosa; `ancho` 0,15 a 0,24.

### Las transiciones

Dentro de un mismo sitio, «sigue» con la cámara volando (`tramos`, `mezcla`). Entre sitios, corte limpio en la palabra
(`v.corte`), o un fundido a blanco roto (`FADES` con `'#f2f1ee'`) para cambiar de escala. Lo que entra en un plano
entra con un bote (`back` de `anim.js`) o creciendo (`crecer`, `aparecer`, `subir`), nunca de golpe.

- **Dos cosas de la misma idea, un solo sitio:** si el segundo momento explica el primero (el vaso y luego la balanza;
  la pantalla y luego el teclado), ponlas en la misma peana o habitación y vuela de una a otra con `tramos` en la
  palabra. Es mejor que un corte.
- **Dos planos seguidos con el mismo fondo y corte** (estudio y estudio) parecen un salto: `revisar.mjs` lo avisa y
  se ve. O se hace «sigue» en el mismo mundo, o se cambia de fondo en el corte (estudio → azul), o se funde.
- **Cambiar de fondo de golpe dentro de la misma idea** (de blanco a azul sin cambiar de sitio) también se ve como un
  fallo: el cambio de fondo es para un cambio de sitio o de escala.

## Las piezas

Todas están en `muestras.jpg`, con su nombre. Archivos de `motor/src/`:

| Archivo | Ingrediente | Piezas |
|---|---|---|
| `main.js` | fondo, luz, oclusión, tilt, color | `escenario({ fondo, suelo, niebla, sol, fuerza })`, `FONDOS`. No se toca |
| `materiales.js` | paleta y materiales | `COLOR`, `CSS`, `mat(nombre, { brillo })`, `matPropio`, `pinta(obj, c)`, `encender(m, de, a, k)` |
| `formas.js` | formas base | `caja`, `cilindro`, `esfera`, `capsula`, `cono`, `placa`, `extruir`, `torno`, `tubo`, `peana`, `apoyar`, `medida`, `grupo` |
| `personas.js` | personas | `figurita({ color, pelo, altura })` con `.pose`, `.andar`, `.mirar`, `.cabeza`, `.mano`; `gente(n, { destaca })`, `POSES` |
| `objetos.js` | cosas comunes como modelo | `mesa`, `silla`, `estanteria` (por piezas: `.piezas`, `.montar(u)`), `lampara`, `planta`, `taza`, `habitacion`, `casa`, `edificio`, `arbol`, `movil`, `portatil`, `monitor`, `teclado`, `raton`, `bombilla`, `engranaje`, `maquina`, `paquete`, `recipiente`, `balanza` |
| `pantallas.js` | pantallas e interfaz | `pantalla(ancho, alto, { fondo })` con `.pintar(fn)`; dentro: `cabecera`, `filas`, `boton`, `progreso`, `grafica`, `codigo`, `burbuja`, `puntero`, `terminal` |
| `datos.js` | cifras hechas objeto | `barras(valores, { destaca })`, `cubos(n, { destaca })`, `pila(n, { forma })`, `quesito(partes)`, `moneda({ color })`, `monedas(n, { porTorre, columnas })` |
| `caminos.js` | flechas y procesos | `trazado`, `cinta`, `cabeza`, `flecha3d(a, b)` con `.crecer(u)`, `flujo(camino, { forma })` |
| `marcas.js` | señalar un sitio | `chincheta`, `chinchetas`, `anillo`, `destello`, `nubes` |
| `texto.js` | la capa 2D | `tarjeta`, `etiqueta`, `cifra`, `aviso`, `paso`, `globo`, `guia`, `rotulo`, `cajaDe`, `solapa`, `flecha`, iconos `icReloj`, `icCaja`, `icCheck`, `icCruz`, `icPersona`, `icEuro`, `icRayo` |
| `camara.js` | cámara | `camara`, `poner`, `retrato`, `retratoVarios`, `orbita`, `pajaro`, `cenital`, `encuadra`, `persecucion`, `tramos`, `vuelo`, `mezcla` |
| `anim.js` | tiempo y azar | `range`, `smooth`, `easeOut`, `easeInOut`, `back`, `pulse`, `kf`, `curva`, `recorrido`, `azar`, `shake` |

Notas de uso:
- **Personas:** `p.mano('D')` da dónde está su mano derecha en el mundo (para ponerle algo o tirar una `guia`).
  `pose(objeto)` acepta ángulos propios: `{ brazoD: { adelante, fuera, codo }, piernaI: { adelante, rodilla },
  torso: { inclina, gira }, cabeza: { inclina, gira }, baja }`.
- **Pantallas:** se repintan en cada `update` desde `t` (`s.pintar((g, W, H) => { ... })`). Lo que pasa dentro (una
  lista que entra, un botón que se pulsa, código que se escribe) sale de `u = range(t, a, b)`. Con una pantalla en
  primer plano, tilt 0.
- **Cifras:** el objeto da la forma (cuánto, en proporción); el número exacto va en `cifra()` pegado a la pieza con
  `P(...barras.cima(k))`. Cubos para «de cada cien», quesito para «una parte de», pila para «se acumula», barras para
  «comparar o crecer».
- **Caminos:** `cinta` y `cabeza` por el suelo (un recorrido, un trayecto, un orden de pasos); `flecha3d` en arco entre
  dos cosas (esto lleva a esto); `flujo` para lo que viaja por ellos. Sobre una peana, `y: alto + 0.004`.
- **Recipientes:** `recipiente({ forma: 'vaso' | 'bote' | 'jarra' | 'botella' | 'cuenco', alto, nivel })` es cristal
  con su líquido y el orden de dibujo ya resuelto (lo opaco de dentro se ve a través; el líquido no tapa el cristal).
  `.llenar(k)` cambia el nivel; `.userData.superficie()` da la y del líquido. No toques `depthWrite` ni `renderOrder`.
- **Balanza:** `balanza({ brazo, alto })` con los platos sobre postes (nada cuelga ni atraviesa lo que va encima).
  `.inclinar(k)` (positivo: baja el derecho) y lo de cada plato en `.encima('I' | 'D')`, cada fotograma.
- **Dinero:** `moneda({ color: 'acento' })` es una moneda que se reconoce sola (canto acanalado, aro y centro en dos
  tonos, € en relieve); `.deCanto(k)` la pone de pie (para rodar, gira su `children[0].rotation.y`). Para muchas,
  `monedas(n, { porTorre, columnas })`: caen con `.caer(t, a, b)` a torres que crecen a la vez (volumen, no una
  rejilla plana); con `porTorre: 1`, repartidas en cuadrícula. Aguantan cientos (se dibujan de una vez).
- **Montar y desmontar:** `estanteria().montar(u)` la monta pieza a pieza (los laterales se levantan, el fondo crece,
  las baldas caen); `.montar(1 - u)`, desmontar; `.piezas` da cada pieza para torcerla, quitarla o romperla. Cualquier
  objeto nuevo que haya que montar se hace igual: piezas sueltas en un grupo, su sitio de casa guardado y un `montar(u)`.
- **Escribir:** `teclado()` con `.escribir(t, a, b)` (teclas que se hunden), `.pulsar(tecla, h)` y
  `.encenderIntro(k)`; `raton()`. Con `terminal(g, W, H, lineas)` dentro de `pantalla(..., { fondo: '#16181b' })`
  se hace cualquier programa de consola: orden que se escribe, salida, tareas que se marcan y barra. Si no caben, la
  letra baja sola.
- **Texto que no tapa:** `rotulo(g, ancla, texto, u, { evita: [cajaDe(obj, P), ...] })` pone la guía y su nombre solos
  donde no pisan nada (los platos, la otra etiqueta, el subtítulo, lo que tapa Instagram). `tarjeta` y `cifra` nunca
  suben de y 500: si arriba no caben, van debajo. Todas devuelven su rectángulo para pasarlo al `evita` de la
  siguiente.
- **Máquina:** `maquina()` es un modelo de composición (cuerpo, tolva, boca, panel, engranajes), con `entrada` y
  `salida` para enganchar flechas y flujos. Para otra máquina, cópiala en el proyecto y cambia las piezas.

## Cómo se dibuja algo nuevo

Lo que el kit no tiene (una cafetera, un coche, un servidor, una vaca, un banco, una bici, un cohete) se construye en
el `shots.js` del proyecto con las formas base. Paso a paso:

1. **Busca la silueta en dos o tres volúmenes.** Una cafetera: un cuerpo (`torno` con su cintura), una tapa (`torno`)
   y un asa (`tubo`). Un servidor: una `caja` alta y ranuras (`caja` fina en `grisOscuro`). Una vaca: un cuerpo
   (`caja` muy redondeada), cuatro patas (`capsula`), la cabeza (`caja`) y dos cuernos (`cono`). Un cohete: un `torno`
   y tres aletas (`extruir`). Si con tres piezas no se reconoce, la silueta es la que falla, no el detalle.
2. **Ponlo a su tamaño real en metros** al lado de una figurita (1,75) y compara. Si es pequeño y es el protagonista,
   agrándalo con `escala` (como el móvil), no acerques la cámara a 5 cm.
3. **Todo en blanco.** Separa las partes que hay que leer con `hueso` o `gris`, nunca con colores. La parte que
   importa (el botón, la rueda que gira, el depósito que se llena) en `acento`.
4. **Redondea:** `caja` con `r` de un 5 a un 10 % del lado; `extruir` con bisel. El canto redondeado coge la luz.
5. **Apóyalo:** su base en `y = 0` (o sobre la peana, la mesa, el suelo de la habitación). `apoyar(obj, y)` lo ajusta.
   Nada flota salvo lo que vuela, y eso con su sombra en el suelo.
6. **Dale un movimiento que salga de `t`:** gira (`rotation`), se abre (un grupo con su bisagra, como `portatil`), se
   llena (`scale.y` de 0 a 1), se enciende (`encender` de `materiales.js`), entra con un bote (`back`).
7. **Encuádralo** con `retrato(medida(obj).centro, medida(obj).radio * 0.7, { az, elev: 12 a 16 })` (o
   `retratoVarios` si son varias cosas) y dale una órbita lenta.
8. **Míralo** con `ver.mjs` (hoja y un fotograma grande). Si se confunde con otra cosa, vuelve al paso 1.
9. **Si sirve para otros vídeos**, llévalo a `estilos/maqueta/motor/src/objetos.js` (con un comentario de qué es),
   añade su muestra en `muestras/piezas.js`, rehaz `muestras.jpg` y apúntalo aquí.

Ejemplos **del método**, no planos para copiar (cada vídeo busca su propia escena: si un ejemplo se parece a tu tema,
haz otra cosa; dos vídeos de un mismo tema no deben salir iguales):
- **Una silueta nueva:** una cafetera = `torno` con cintura + tapa (`torno`) + asa (`tubo`); en blanco, el botón en
  acento. Tres piezas y ya se reconoce.
- **Una cifra como volumen:** «cuánto se junta» con `monedas()` en torres, «una parte de» con `quesito`, «de cada
  cien» con `cubos`; el número en `cifra()`. Lo que cambia de un vídeo a otro es lo que se apila y desde dónde se mira.
- **Un antes y un después en el mismo sitio:** el mismo objeto en dos estados (montado y torcido, lleno y vacío,
  apagado y encendido) con la cámara que se mueve entre los dos, en vez de dos planos.
- **Un proceso:** `peana` con dos o tres sitios unidos por `trazado` + `cinta`, y algo que viaja con `flujo`.

## Los subtítulos

Los del look (`estilos/maqueta/subtitulos.mjs`): los de la casa (pocas palabras arriba, cada una al decirse, la que
suena en blanco y las dichas en gris) dentro de una pastilla oscura, que se lee sobre el blanco y sobre cualquier
fondo. La palabra clave de cada frase (`clave` en `guion.json`) va en una píldora del acento. Ocupan de y 318 a 482
(hasta unos 510 con dos líneas): nada importante debajo, **tampoco el texto de una pantalla o un cartel en 3D**.
La pastilla es opaca, con un filo claro: se lee sobre el blanco, sobre el azul y sobre una pantalla oscura. No se
tocan: si tapan algo, se mueve lo de debajo (en la capa 2D, `rotulo`, `tarjeta` y `cifra` ya se apartan solos).

## Lo que no puede faltar

- **Blanco y un acento:** en cada fotograma, casi todo blanco o neutro y una o dos cosas en acento: lo que dice la
  voz en ese momento. Si todo es importante, nada lo es.
- **Las cosas apoyadas, con su sombra de contacto** (oclusión y sol con `foco` bien puesto).
- **La base:** peana, habitación, mesa o el estudio. Una maqueta sin base parece un render suelto.
- **La cámara viva:** órbita lenta o acercamiento en cada plano, y el tilt.
- **La cosa principal grande:** media pantalla cuando se nombra, dentro de la zona útil (x 80 a 940, y 500 a 1420).
- **Cada cifra hecha objeto** (barras, cubos, pila, quesito) y su número en la capa 2D, en la palabra en que la dice
  la voz y sacada de las fuentes de `idea.md`. Lo que no tiene fuente, fuera.
- **Personas por la postura:** el gesto entra en la palabra.
- **Un final que se parece al principio** (el bucle).

## Lo que ya ha fallado

- **El fondo beis:** con la luz cálida y el suelo crema, el blanco parecía cartón viejo. El estudio es neutro (suelo
  `#f4f5f6`, horizonte `#f8f9fa`) y el sol casi blanco. No lo calientes; para calidez, `fondo: 'tarde'`.
- **Una raya clara entre la caja y su sombra** (la sombra despegada): el `normalBias` era grande. Ahora va con el radio
  del foco (`0,0012 × radio`); si vuelve a salir, baja el `radio` de `foco`.
- **Un destello con un cuadrado negro alrededor:** la oclusión pintaba el cuadro del sprite. Ahora lo transparente, los
  sprites y lo marcado con `userData.sinAO` no hacen oclusión.
- **Todo pequeño en el centro:** `retrato` con el radio entero de la peana deja mucho aire, y con el 80 % aún sale
  pequeño o con media pantalla de suelo. Usa del 60 al 75 % del radio y elevación 10 a 16; con varias cosas,
  `retratoVarios`.
- **La prueba de usuario (cuatro clips):**
  - **Un mundo azul marino apagado** (terminal en `'noche'` con mesa y teclado gris azulado): se salía del look. Una
    pantalla oscura va en el estudio blanco.
  - **El subtítulo encima del texto de una pantalla** y el monitor cortado por arriba: la cámara se acercó al teclado
    con `vuelo` y se pasó. Para acercarse, `tramos` y `retratoVarios` con lo que tiene que seguir entero.
  - **Una moneda que era un disco liso** (parecía una ficha): ahora `moneda()` del kit.
  - **El final de 365 monedas como rejilla plana vista desde arriba:** parecía un gráfico. Lo que se acumula, en
    torres y con la cámara baja y el sol de lado (`escenario({ sol: [-1, 0,55, 0,35] })`).
  - **Una tarjeta bajo un subtítulo de dos líneas:** las tarjetas y cifras ya no suben de y 500.
  - **La cabeza de la figurita como dos bolas** (el pelo giraba alrededor del cuello) y **las manos dentro de la
    cabeza** en `celebra`: arreglado en `personas.js`. Si haces una pose propia con los brazos arriba, `fuera` hasta
    2,5 y el codo casi recto.
  - **Lo que lleva la figurita, flotando delante:** ponlo en `p.entreManos()`.
  - **Una figurita de espaldas contra la pared:** su gesto no se lee. De perfil o de tres cuartos, a la luz.
  - **El cubo hundido en el plato de una balanza** y **etiquetas que tapaban platos y postes:** `balanza().encima()` y
    `rotulo({ evita })`.
  - **El agua translúcida en el fondo azul:** no se veía. Agua y cristal, en el estudio.
  - **Un cambio de fondo de golpe** (del vaso en el estudio a la balanza en azul): mejor el mismo sitio y la cámara
    volando.
- **Figuritas en `'tarde'`:** se vuelven color madera (maniquí). Para personas, estudio o azul.
- **Una cámara metida entre la gente:** a ras de suelo, ponla delante del grupo y lejos (4 a 6 m), con fov 32 a 36.
- **La ciudad del ejemplo:** viene de otra escala (10 m por unidad) y trae su suelo: con ella, `escenario({ fondo:
  'dia', suelo: false, niebla: [60, 190] })`, `foco` de radio 10 a 30 y `ao.radio` 0,4.
- Del estilo de origen (la ciudad): **`encuadra` con otro fov que la cámara** (pásale `{ fov }`), **la cámara dentro de
  un edificio** (a ras de calle, a menos de 0,5 del centro de la calle), **un mundo compartido sin `estado(t)`** (cada
  hilo deja las cosas como las dejó otro fotograma), **etiquetas que siguen en pantalla en un «sigue»** (que se vayan
  antes del cambio) y **una apertura que lee constantes de `shots.js` arriba del archivo** (`ReferenceError`).

## Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo y la palabra que
  suena. `ver.mjs <proyecto> 2.4` uno solo, grande. `ver.mjs <proyecto> corte 1` alrededor de un cambio de plano.
- `node motor/revisar.mjs <proyecto>`: los planos, los «sigue» que saltan, los cortes con cosas en movimiento y las
  hojas `frases.jpg` y `cortes.jpg`.
- Para saber dónde cae algo en pantalla, `P(x, y, z)` en `dibujaUI`.
- **Cuánto tarda:** con la máquina libre, segundos por hoja; con otros renders en marcha, de 20 a 60 s por hoja, y la
  puerta (`_lab/herramientas/puerta.mjs`) puede pasar de 20 minutos con cuatro clips. Mira hojas a 2 fps y fotogramas
  sueltos antes que renders enteros.
- `node estilos/maqueta/muestras.mjs` rehace `muestras.jpg`; `--solo "<nombre>" --salida <carpeta>` hace una pieza en
  grande. Las piezas están en `estilos/maqueta/muestras/piezas.js`: una pieza nueva del kit, una muestra nueva.
- Mira cinco cosas en cada hoja: ¿hay una sola cosa en acento?, ¿todo está apoyado con su sombra?, ¿la cámara se
  mueve?, ¿algo con texto (una pantalla, una etiqueta) sube a la franja del subtítulo o se corta por un borde?, ¿la
  figurita se ve de frente, de perfil o de tres cuartos (no de espaldas)?

## Cuando el motor no tiene lo que necesitas

- **Un objeto:** hazlo en el `shots.js` del proyecto con `formas.js`, siguiendo «Cómo se dibuja algo nuevo». Un
  dibujo plano (un cartel, un mapa, un logo inventado) va en una `pantalla` o en un `CanvasTexture` sobre una `placa`,
  en blanco y acento.
- **Una ciudad, carreteras, vehículos o un país:** copia `ciudad.js`, `vehiculos.js` y `pais.js` (y `marcas.js` si
  usas su almacén o su semáforo) de `estilos/maqueta/ejemplo/giros-izquierda/video/escena/src/` a tu
  `video/escena/src/`. Usan el mismo `anim.js`; con `fondo: 'dia'` y `suelo: false`. Su guía de uso está en los
  comentarios de cada archivo y en los planos del ejemplo.
- **Un efecto de render** (otro fondo, otra luz): `main.js` es igual en todos los vídeos; si de verdad hace falta,
  añade un fondo a `FONDOS` en la copia del proyecto y, si sirve para otros, propónlo en el kit.
- **Texto 3D:** no hay letras en 3D (no hay fuentes de three.js). El texto va en la capa 2D o dentro de una
  `pantalla`/`placa` con `CanvasTexture`.
- Si algo útil para otros vídeos sale de un proyecto, llévalo a `estilos/maqueta/motor/src/` (al archivo que le toque,
  con su comentario), añade su muestra y apúntalo aquí.
