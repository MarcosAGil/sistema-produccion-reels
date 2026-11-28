# Explicativo 3D

```
┌──────────────────────┐
│   cielo o fondo de   │  el mundo de verdad en 3D de dibujos: personas de hoy con caras grandes,
│   un color vivo      │  objetos a su tamaño real, luz de sol suave con sombra, colores limpios
│   ●      ▣  [300 €]  │  la cámara va con lo que importa, se acerca y se para en el momento clave
│  /▓\ ⤻  ▤▤           │  datos dentro del mundo: tarjetas, letras gruesas, flechas en arco, barras
│ ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬ │  subtítulos propios del look (subtitulos.mjs), centrados en y 1320
└──────────────────────┘
```

Un look de 3D de dibujos hecho con código en three.js. Cualquier tema se cuenta como si existiera: una persona de hoy
hace algo con cosas de verdad (una taza, un portátil, una caja, un coche, una moneda) en un sitio de verdad (una
calle, una habitación, un estudio de un color), y los datos aparecen dentro de ese mundo, junto a lo que miden.
Vale para mecanismos, cifras, procesos, software, objetos por dentro e historias de personas.

Mira primero:
- `estilos/explicativo-3d/muestras.jpg`: todo lo que el kit sabe dibujar, con el nombre de la función.
- `estilos/explicativo-3d/motor/src/shots.js`: la plantilla. Un plano mínimo y comentado que usa una pieza de cada
  tipo (escenario, persona, objeto hecho con formas base, dato, flecha, cámara). Es lo que se copia a cada vídeo.
- `estilos/explicativo-3d/ejemplo/moneda-empire/`: un vídeo entero de 41 s (una moneda que cae desde un rascacielos),
  con sus 9 pasos. Sus planos enseñan la cámara lenta, la cámara que sigue a algo que cae y los «sigue» invisibles.
- `estilos/explicativo-3d/ejemplo/armaduras/`: el corto antiguo (en inglés, sin voz) de impactos a cámara lenta.

Dibuja con WebGL en un Chrome sin ventana, a 720 × 1280 escalado a 1080 × 1920, a 60 fotogramas por segundo.

## Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio de este look es que los planos son
los `SHOTS` de una copia del motor three.js.

- three.js y Playwright ya están preparados en `estilos/kit/node_modules` (no hay que instalar nada).
- `node motor/nuevo.mjs "<la idea>" --estilo explicativo-3d` copia `estilos/explicativo-3d/motor/` a
  `video/escena/` (`index.html` y `src/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo: los planos se
  escriben en `src/shots.js`; las piezas nuevas de ese tema, en un archivo nuevo del proyecto (`src/tema.js`).
- Los subtítulos los pone la carpeta con los del look (`estilos/explicativo-3d/subtitulos.mjs`). En `shots.js`,
  `CAPTIONS = []`.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `--hilos 3` (o 1)
  y `PAGINAS=1` para las hojas.

### Los archivos del kit (`motor/src/`)

| Archivo | Qué es |
|---|---|
| `main.js` | el render: cielo, sol con sombra, reflejos, desenfoque, bloom, viñeta y grano. No se toca |
| `cielos.js` | los cielos y su luz (`dia`, `despejado`, `atardecer`, `noche`, `estudio`, `interior`) |
| `materiales.js` | `mat`: la paleta de materiales para cualquier objeto; y los de las personas |
| `texturas.js` | texturas pintadas en canvas: ropa, piel, suelos, fachadas, metal, brillos |
| `formas.js` | las formas base: cajas redondeadas, cilindros, torno, extrusiones, tubos, carteles, `apoyar`, `deformar` (torcer, aplastar) y `monton` (cientos de copias iguales) |
| `personas.js`, `poses.js` | personas de hoy, sus caras, manos y posturas |
| `objetos.js` | cosas de casa a su tamaño real, hechas con las formas base |
| `escenarios.js` | suelos, calle, edificios, ciudad, habitación, mesa, banco, árbol, farola, fondo de un color |
| `pantallas.js` | teléfono, monitor, portátil, ventana flotante (con interfaz dibujada), teclado y ratón |
| `texto.js` | letras gruesas en 3D, tarjetas con un dato, etiquetas que señalan |
| `diagramas.js` | flechas en arco, caminos, peanas, barras, quesito, engranajes |
| `efectos.js` | aire que pasa, astillas y gotas, polvo, ondas, superficie de agua, destellos, chispas, rótulos, estelas, flechas de fuerza |
| `anim.js`, `camara.js` | curvas de tiempo, cámara (con `alzar`), cámara lenta, impactos, órbitas, comparar tamaños |
| `shots.js` | la plantilla neutra (se reescribe para cada vídeo) |

## El contrato de `src/shots.js`

```js
import { v as voz } from '/escena/voz.js';   // «voz»: «v» se usa mucho para otras cosas
export const DURATION = voz.duracion;        // el final del último plano
export const CAPTIONS = [];                  // vacío: los subtítulos los pone la carpeta
export const FADES = [[13.08, 13.3, 13.36, 13.62]]; // fundidos a negro: [empieza, negro, sigue negro, vuelve]

function mesa({ makeStage }) {               // un plano: se llama por el nombre de esta función
  const scene = makeStage({ cielo: 'interior', suelo: habitacion(), escala: 'metros' }); // 'mesa' para cosas pequeñas
  const c = cam(34);                         // lo que se mira, un poco por encima del centro (alzar 0,08)
  return {
    scene, camera: c,
    update(lt, t) {                          // lt: el segundo dentro del plano; t: el del vídeo
      place(c, [0, 1.3, 2.2], [0, 0.8, 0]);
      return { dof: { focus: 2.2, aperture: 0.006, maxblur: 0.008 }, bloom: 0.4, sombraEn: [0, 0, 0] };
    },
  };
}

export const SHOTS = [
  { start: 0, end: voz.frase(2).corte, build: mesa, tr: 'sigue' },   // 'sigue': el siguiente entra sin corte
  { start: voz.frase(2).corte, end: DURATION, build: otro },
];
```

- **`build({ makeStage, W, H })`** se llama una vez por plano y devuelve `{ scene, camera, update }`.
- **`makeStage({ escala })`**: `'metros'` (personas, muebles, calles) o `'mesa'` (monedas, una taza, una tecla:
  cosas de 1 a 30 cm vistas de cerca). Con la escala de metros en cosas de mesa, la sombra hace manchas y se despega.
- **`update(lt, t)`** pone cada cosa en su sitio para ese segundo y devuelve, si hace falta: `dof` (desenfoque: `focus`,
  la distancia a lo que importa; `aperture` de 0,003 a 0,05), `bloom` (0,35 a 0,6), `exposure` (1) y `sombraEn`
  (dónde centrar la sombra del sol, que solo cubre `shadowSize` metros).
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente: la carpeta dibuja fotogramas sueltos, en hilos y
  sin orden. El azar, siempre con semilla (`rng(semilla)` de `texturas.js`).
- **Los segundos salen de la voz:** `voz.t('palabra')`, `voz.fin('palabra')`, `voz.frase(n)` (con `inicio`, `fin`,
  `corte`, `clave` y `.t('palabra')`). Si la voz cambia, los planos la siguen solos. No llames `v` a la voz si dentro
  de `update` hay un `const v = ...`.
- **Transiciones:** «corte» (lo normal), «sigue» si el plano anterior tiene `tr: 'sigue'` (mismo sitio y misma cámara: en
  el primer fotograma del nuevo todo está igual que en el último del viejo) o «fundido» si empieza dentro de un `FADES`.
- **Las aperturas** (`video/aperturas/01-algo.js`) cambian el `build` del plano 01. Importan de `shots.js` y `shots.js`
  las importa a ellas: lo que leen de `shots.js` solo existe **dentro** de sus funciones, nunca arriba del archivo.

## El lenguaje visual

### Paleta y luz

- **Fondo:** un cielo (`makeStage({ cielo })`) o un fondo de estudio de un color (`fondoColor({ color })`). Nunca
  negro liso ni blanco liso.

| Cielo | Cuándo |
|---|---|
| `'dia'` (por defecto) | personas y objetos al aire libre o sobre suelo claro |
| `'despejado'` | exteriores grandes, ciudad, alturas |
| `'atardecer'` | rosa y naranja, sol bajo (`sunDir: [-6, 2.5, -3]`): un final, algo tranquilo |
| `'noche'` | azul muy oscuro; las luces se encienden (`mat.luz`, `farola().luz`, un `SpotLight`) |
| `'estudio'` | gris azulado; con `fondoColor` es un estudio del color que digas |
| `'interior'` | cálido, para habitaciones y mesas |

- **Colores del look** (los mismos en todo el kit): rojo `0xd9483b`, azul `0x2f6fd6`, amarillo `0xf2b84b`, verde
  `0x2f8f6b`, morado `0x7b4fc9`, rosa `0xe56b9a`, crema `0xf4f1ea`, tinta `#16181d`. Fondos de estudio claros y
  suaves (`0xbfd6f6`, `0xf4efe6`, `0xffb547`, `0x7fb2ff`) o uno oscuro (`0x3a4a6b`) para que brille lo que da luz.
- **Lo importante, del color más vivo; el resto, neutro** (piedra, asfalto, crema, gris). Un solo acento por plano: si
  la barra que importa es azul fuerte, las otras son azul claro.
- **Luz:** sol suave con sombra (`sun` 2,3; `sunDir` alto y de lado, `[-3, 6, 4]`), relleno del cielo y contraluz.
  `niebla` de 0 a 1 para dar distancia en exteriores; en escenas de kilómetros, `scene.fog = new THREE.Fog(horizonte,
  300, 2400)`.
- Cifras: blanco sobre oscuro (lo normal), blanco sobre rojo (peligro, velocidad), amarillo (una medida).

### Materiales

Todo objeto se hace con `mat` (`materiales.js`): `plastico(color, brillo)` (el de casi todo: color limpio y un barniz
suave), `metal`, `metalRayado`, `cobre`, `laton`, `vidrio`, `cristal`, `agua`, `hielo`, `goma`, `ceramica`, `papel`,
`madera` (lisa), `tela`, `pantalla` y `luz(color, fuerza)` (lo que brilla). Nada de texturas fotográficas: superficies
lisas, esquinas redondeadas (`cajaRedonda`), un poco de brillo. Las texturas de `texturas.js` solo para suelos, ropa y
fachadas, y siempre apagadas (el parquet es un roble claro con poco contraste; la `mesa()` es de un roble claro liso,
`mesa({ color })` para otra).

**Lo transparente.** `mat.vidrio` usa «transmission»: three.js no dibuja a través de él lo que también es
transparente, y el agua, un cubito o otro cristal desaparecen. Para un vaso, una pecera, un molde o un escaparate con
algo dentro, `mat.cristal` (poca opacidad, sin escribir profundidad) y un canto de color para que se lea el borde. El
agua, `mat.agua` (azul de verdad, casi opaca: el agua transparente no se lee en un móvil); el hielo, `mat.hielo`
(blanco azulado translúcido con brillo propio) con un `brillo()` pequeño en una esquina. Lo transparente que va dentro
de otra cosa transparente, con `renderOrder` mayor que su recipiente. `vaso()` ya lo hace así (`v.nivel(k)`, `v.boca`).

### Letra

Montserrat Bold (la de los subtítulos, «Cap» en `index.html`) en todo lo que se escribe dentro del mundo: `rotulo`,
`tarjeta`, `etiqueta`, `letras3d` y la interfaz de `pantallas.js`. Texto corto: una cifra o dos o tres palabras, con
coma decimal y unidad («1,5 m», «300 €», «x10»).

### Personas

`makeHuman(ropa, opts)`: cabeza grande, cara que actúa, cuerpo de muñeco con ropa de hoy.
- ropa: `'calle'` (camiseta), `'sudadera'`, `'traje'`, `'bata'`, `'chaleco'` (de trabajo, con bandas), `'delantal'`.
- `opts`: `piel`, `pelo`, `peinado` (`'corto'`, `'largo'`, `'rapado'`, `'calvo'`), `barba`, `gafas`, `gorra` (color),
  `ropa`, `pantalon`, `zapatos`, `manga`, `chaleco`, `delantal` (colores), `altura` (1 = 1,8 m; 0,6 un niño).
- Devuelve `{ root, j, setPose, setCara, setMano }`. `root` está en el suelo y mira a +z (su izquierda es +x); `j`
  son las articulaciones (`j.head`, `j.rWr`...) para pegar cosas a la mano o saber dónde está la cabeza.
- `setCara({ abre, cejas, ceno, ojos, sonrisa, mirada })`. Que actúe siempre: sonríe, se sorprende (`cejas: 1, abre:
  0.8, ojos: 1.4`), duda (`ceno: -0.8`), parpadea (`ojos: 0` dos fotogramas cada 3 o 4 s).
- `setMano(lado, 'puño' | 'abierta' | 'señala')`.
- `poses.js`: `depie(t)`, `andar(fase)` (1,4 m por fase), `correr`, `mirarArriba`, `senalar(lado, alto)`,
  `encogerse`, `sorpresa`, `saludar(t)`, `sentado` (asiento a 0,45 m), `agacharse`, `arrodillarse(k, lado)`,
  `golpeCabeza`, y `mezclaPoses(base, [postura, peso])` para pasar de una a otra. **`alSuelo(h)`** después de
  `setPose` deja los pies o la rodilla tocando el suelo en cualquier postura (sin él, agacharse o arrodillarse se
  quedan en el aire o se hunden). `mano(h, lado, punto)` lleva la mano a un punto (`CUERPO.frente`, `boca`,
  `caderaD`...) o a algo que coge; para un punto del mundo, `h.root.worldToLocal(punto)`. `dosManos(h, punto, ancho)`
  coge algo con las dos manos. Varias personas: cambia ropa, piel, pelo y peinado.
- **La misma persona en todos los planos:** una función del proyecto que la crea siempre igual (`const persona = () =>
  makeHuman(...)`) y `barba` dicha siempre (por defecto lleva barba: si un plano la crea sin opciones, cambia de cara).
  El cinturón solo con `cinturon: true`.

### Objetos

A su tamaño real, con el origen donde se apoyan. Del kit: `moneda`, `boli`, `hoja`, `tabla`, `vaso`, `botella`,
`movil`, `pelota`, `libro` (`.abre`), `cajaCarton` (`.set` la aplasta), `manzana`, `regla`, `coche` (`.ruedas`),
`taza`, `silla`, `planta`, `bombilla` (`.enciende`). Pantallas: `telefono`, `monitor`, `portatil` (`.abre`) y
`ventana` (una app que flota), todas con `.ui.dibuja(u => ...)`; y `teclado` (`.pulsa('intro', k)`) y `raton`
(`.clic(k)`) para cualquier tema de ordenador. Lo que no está se hace con las formas base (abajo).

- **Torcido, aplastado, vencido:** `deformar(obj)` lo mete en un grupo con `.set({ cizalla: [x, z], aplasta, ensancha })`
  que se anima desde `t` (cizalla 0,15: un mueble mal montado; aplasta 0,5: la mitad de alto). La base no se mueve.
- **Muchas cosas iguales** (una cifra hecha de objetos: 365 monedas, mil granos, una multitud de cajas):
  `monton(pieza, n)` hace una sola malla con n copias; `m.pon(i, pos, giro, escala)` y `m.listo()` en cada fotograma.
- **Agua que se mueve:** `superficieAgua({ radio })` (o `{ forma: 'caja', ancho, fondo }`) ondula con `.set(t, { golpe:
  { x, z, t0 } })`; una salpicadura, `astillas({ forma: 'gota', material: mat.agua() })`.

### Fondos y sitios

`suelo(tipo)`, `calle()`, `edificio`, `rascacielos`, `ciudad`, `farola`, `arbol`, `banco`, `habitacion`, `mesa` y
`fondoColor`. Regla: un sitio de verdad cuando la historia pasa en un sitio (una calle, una cocina, una oficina);
un fondo de color cuando se explica una idea o un objeto solo. Un vídeo puede alternar los dos.

### Datos y diagramas

Siempre dentro del mundo, con volumen y sombra, junto a lo que miden: `tarjeta` (un dato o un paso), `letras3d` (la
cifra grande que es la noticia), `etiqueta` (señala una parte: «40 cm»), `rotulo` (pastilla que mira a cámara),
`barras` y `quesito` (comparar), `flechaCurva` (de una cosa a otra: un paso de un proceso), `camino` (un recorrido),
`peana` (presenta cada paso o cada cosa que se compara), `engranaje` (un mecanismo), `flechaFuerza` (una fuerza).

### Cámara

- `cam(34)` y `place(c, pos, mira)`. fov 30 a 40. `cam(fov, alzar)`: el punto al que se mira sale `alzar` del alto
  por encima del centro (0,08 por defecto: en y 806). Así lo importante queda lejos de los subtítulos (y 1320) sin
  inclinar la cámara; súbelo (0,12 a 0,15) si lo que se mira es bajo y llega a los subtítulos.
- En 9:16 con fov 34 el ancho que se ve es **0,35 × la distancia en el plano de lo que se mira**. Lo que está más cerca
  de la cámara que ese plano se sale antes, y lo de más lejos se ve más pequeño. Encuadres que funcionan:

| Lo que tiene que caber | Cámara a |
|---|---|
| una persona de 1,8 m entera y de pie (sin tocar los subtítulos) | 4 a 4,5 m, a la altura del pecho |
| una persona y un mueble a su lado | 4,3 a 4,8 m, mirando al punto medio entre los dos |
| una persona de rodillas o sentada | 2,7 a 3 m |
| un monitor de 60 cm entero | 1,6 a 1,75 m (más el teclado: 2 m) |
| una balanza, una maqueta o tres cosas de mesa de 50 cm | 2 m |
| un vaso de 12 cm con algo al lado | 0,45 a 0,5 m |
| una taza (10 cm) llenando media pantalla | 0,55 m |
- La cámara **nunca está quieta del todo**: un acercamiento lento (`mezclaCam(A, B, k)` a lo largo del plano), una
  órbita corta (`orbita`), o `shake(t, 0.5)` de cámara en mano.
- **Encuadres relativos a lo que se mueve** (`{ pos: [P.x + 0.3, P.y + 0.2, P.z + 1], mira: P }`): así no lo pierde.
- El momento clave, despacio: `camaraLenta(t, [[t0, t1, 0.1]])` convierte el tiempo del plano en el de la física.
  `impacto(t, tGolpe)` sacude la cámara y da un `flash` para el bloom.
- Comparar tamaños: `enFila(cosas, hueco)` y `distanciaPara(alto, fov, llena)`.
- Desenfoque suave siempre (`aperture` 0,004 a 0,008, `focus` a lo que importa) y que se note en el fondo de los planos
  cercanos (0,01 a 0,012 con objetos de mesa); fuerte (0,03 a 0,06) solo en planos muy cerca de algo pequeño.

### Transiciones

Corte en el cambio de frase (`voz.frase(n).corte`), «sigue» cuando la cámara viaja de un sitio a otro del mismo mundo,
y un fundido a negro en el giro del guion (el «pero»). Plano de 1,2 s como mínimo; nada quieto más de 1,5 s.

## Las piezas

En `muestras.jpg`, una por recuadro con el nombre de la función. Por tipo de ingrediente:

- **Luz y fondo:** `makeStage({ cielo, suelo, sun, sunDir, niebla, shadowSize })`, `CIELOS`, `fondoColor`.
- **Materiales y formas:** `mat.*` (con `cristal`, `agua`, `hielo`), `caja`, `cajaRedonda`, `cilindro`, `esfera`,
  `capsula`, `cono`, `aro`, `asa`, `torno`, `extruir`, `tubo`, `cartel`, `grupo`, `apoyar`, `sombras`, `deformar`,
  `monton`.
- **Personas:** `makeHuman`, `setCara`, `setMano`, las posturas de `poses.js`, `alSuelo`, `mano`, `dosManos`, `CUERPO`.
- **Objetos:** los de `objetos.js` y `pantallas.js` (lista arriba), con `teclado` y `raton`.
- **Sitios:** `suelo`, `calle`, `edificio`, `rascacielos`, `ciudad`, `farola`, `arbol`, `banco`, `habitacion`, `mesa`.
- **Texto y datos:** `letras3d`, `tarjeta` (las dos con `encima`), `etiqueta`, `rotulo` (y `rotulo.pantalla` pegado a
  la pantalla).
- **Diagramas:** `flechaCurva`, `camino`, `peana`, `barras`, `quesito`, `engranaje`, `flechaFuerza`.
- **Efectos:** `lineasAire`, `astillas` (y gotas), `superficieAgua`, `polvo`, `ondaSuelo`, `destello`, `estela`, `brillo` (`glowSprite`),
  `chispas`, `trazo`, `ondaImpacto` (anillos rojos sobre una malla).
- **Cámara y tiempo:** `cam`, `place`, `shake`, `kf`, `pasa`, `range`, `smooth`, `mezclaCam`, `rutaCam`, `orbita`,
  `camaraLenta`, `impacto`, `distanciaPara`, `enFila`.
- **Interfaz** (dentro de `ui.dibuja(u => ...)`): `u.fondo`, `u.barra`, `u.texto`, `u.caja`, `u.fila`, `u.boton`,
  `u.grafica`, `u.progreso`, `u.aviso`, `u.cursor`, `u.letraPara(f)`; `interfaz({ letra })` o `ui.letra`.

## Cómo se dibuja algo nuevo

El kit no tiene casi nada de ningún tema: lo de cada vídeo se construye. Para que salga con el look:

1. **Busca la cosa de verdad y sus medidas** (una lavadora mide 60 × 85 × 60 cm; una llave, 6 cm; un servidor, 45 cm de
   fondo). Escribe el objeto en metros y a su tamaño, con el origen en la base.
2. **Descomponlo en 3 a 8 formas base** de `formas.js`: lo que es una caja, `cajaRedonda` (radio de 1/8 del lado más
   corto); lo que gira, `torno` con su perfil (un jarrón, una lámpara, un bote); lo plano con silueta, `extruir` (una
   llave, una nube, un rayo); lo que serpentea, `tubo` (un cable, una tubería). Sin detalles que no se vean a 1 m.
3. **Píntalo con `mat`** y la paleta del look: el cuerpo de un color vivo, los detalles en crema, tinta o metal. Lo que
   brilla, con `mat.luz`. Las letras o el dibujo de su cara, con `cartel(ancho, alto, (ctx, w, h) => ...)` (nunca una
   marca real).
4. **Júntalo** con `grupo(...)`, llama a `apoyar(g)` y guárdalo como función en `src/tema.js` del proyecto:
   ```js
   export function lavadora({ color = 0xf4f1ea } = {}) {
     const g = grupo(
       cajaRedonda(0.6, 0.85, 0.6, 0.05, mat.plastico(color), [0, 0.425, 0]),
       cilindro(0.2, 0.03, mat.vidrio(0xbfe3ff), [0, 0.4, 0.3], [Math.PI / 2, 0, 0]),
       aro(0.21, 0.02, mat.metal(), [0, 0.4, 0.31]),
       cajaRedonda(0.5, 0.08, 0.02, 0.01, mat.plastico(0x2f6fd6), [0, 0.78, 0.3]),
     );
     const tambor = g.children[1];                   // lo que se mueve, a mano: g.gira = (a) => { tambor.rotation.z = a; }
     return apoyar(g);
   }
   ```
5. **Si se mueve por dentro**, dale una función de un número (`g.abre(k)`, `g.set(k)`, `g.gira(a)`) y llámala desde
   `update` con un valor que salga de `t`.
6. **Ponlo con algo conocido al lado** para la escala (una persona, una mano, una mesa) y **míralo** con `ver.mjs`
   en el fotograma donde más importa, de cerca y de lejos.

Ejemplos de cómo quedan temas que no se parecen:
- un dato de dinero: una persona en la cocina con una `taza`, `letras3d('300 €')` que caen sobre la mesa y `barras`
  que crecen al lado;
- un programa o una web: un `portatil` en una mesa, la cámara entra hasta la pantalla y la interfaz (`u.fila`,
  `u.boton`, `u.cursor`) cuenta lo que pasa; luego una `ventana` que flota sobre un fondo de color;
- un proceso (un pedido, una receta, un trámite): tres `peana` en fila en profundidad, en cada una lo de ese paso
  (hecho con formas base) y una `flechaCurva` que se enciende de una a la siguiente;
- un mecanismo (cómo enfría una nevera, cómo funciona una cerradura): el objeto cortado por la mitad sobre un fondo de
  color, `engranaje` o `tubo` dentro, `etiqueta` en cada parte;
- algo físico (lo que tarda en derretirse algo, una caída): cámara lenta, `lineasAire`, `astillas`, cifras en
  `rotulo` que salen de la física;
- una persona y su historia: `calle` o `habitacion`, la persona andando (`andar`) y su cara contando lo que siente.

## Los subtítulos

Los dibuja `estilos/explicativo-3d/subtitulos.mjs` (la carpeta lo carga cuando `guion.json` dice `"estilo":
"explicativo-3d"`): de 1 a 3 palabras, Montserrat Bold blanca de 69 px con sombra y halo, **centrados en y 1320** (la
franja de y 1280 a 1360). Así quedan por encima de lo que tapa Instagram abajo (y > 1440). Si una frase de un bloque es
más ancha de 900 px, la letra baja hasta caber. El look no dibuja subtítulos en el mundo: `CAPTIONS = []`.

**Ojo: en este look los subtítulos van ABAJO**, no arriba como en `guia/dibujar.md` (y 318-482). Aquí la parte de
arriba es para el mundo y sus datos. Lo importante va entre y 300 y 1260 del cuadro (en coordenadas de pantalla de -1 a
1: entre y = 0,69 y y = -0,31), nada de texto por encima de y 300 (Instagram tapa hasta y 270) y nada importante a la
derecha abajo (x > 950 desde y 1050: los botones de la red). Los números, en `estandar.json`.

## Lo que no puede faltar

- **La cosa principal grande:** media pantalla o más en el momento en que se nombra. Si es pequeña (una moneda, una
  llave), la cámara va a 10 o 30 cm; si se ve de lejos, con `brillo` que crece con la distancia (0,014 × distancia).
- **La escala, con algo conocido** al lado: una persona, una mano, una mesa, una regla.
- **Cada cifra junto a lo que mide** y en la palabra en que la dice la voz, sacada de las fuentes del guion.
- **Una persona que actúa** cuando el tema tiene personas: cara, manos y postura cambian con lo que se cuenta.
- **Movimiento siempre:** cámara que se acerca u orbita, algo que crece o gira. Nada quieto más de 1,5 s.
- **Luz con sombra y un fondo con color.** Lo importante, del color más vivo del plano.
- **Los «sigue» invisibles:** en el fotograma del cambio, todo igual (ni temblor, ni brillo, ni rótulo que el otro
  plano no tenga).
- **Un final que enlaza con el principio** (el último fotograma se parece al primero).

## Lo que ya ha fallado

- **Encuadres de ancho de horizontal:** en 9:16 se ve muy poco de ancho (0,35 × distancia). Tres cosas en fila de 0,75
  m necesitan la cámara a 6 m y quedan diminutas: ponlas **en profundidad** (una detrás de otra) o en vertical.
- **Mezclar hacia un encuadre fijo mientras algo cae deprisa:** se sale de cuadro. Encuadres relativos a lo que se mueve.
- **Lo que acompaña, «al lado», fuera de cuadro:** a 40 cm de la cámara se ven 13 cm de ancho. Lo que acompaña va a 4 o
  6 cm, no a 20. Compruébalo con `obj.position.clone().project(c)` (x e y de -1 a 1 si está en pantalla).
- **Mirar casi en vertical:** `lookAt` gira la imagen de golpe. Deja unos centímetros de separación horizontal.
- **Cosas que flotan o se hunden:** apoya con `apoyar()` y pon `y` = la altura de lo que hay debajo (`mesa.alto`,
  `peana.alto`, `silla.asiento`).
- **La cámara que atraviesa a una persona o a un objeto** al ir de un encuadre a otro: haz un arco hacia fuera
  (`+ sin(π·k)`) o esconde lo que estorba en ese plano.
- **Saltar de mirar abajo a mirar al frente:** mezcla también la mirada (`mezclaCam` con `{ pos: nueva, mira: vieja }`).
- **La niebla:** blanca al mirar el horizonte desde arriba (empieza a 300 m, no a 220) y un pozo negro con el cielo de
  noche (aleja `fog.near` y `fog.far`).
- **Texturas de vetas de madera:** hacen rayas en zigzag de cerca. Madera lisa (`mat.madera`).
- **Una interfaz con mucho texto:** no se lee en el móvil. Como mucho tres filas y un botón. La letra que cuenta es la
  del vídeo final (44 px o más): una letra de `tam` en la interfaz sale a `tam × 1,5 × f` px, con f la parte del ancho
  del cuadro que ocupa la pantalla. Ventana al 80 %: `tam` 37 o más; al 50 %: 60. `u.fila(..., { tam })`,
  `u.boton(..., tam)` o `ui.letra = u.letraPara(f)` para escalar toda la letra de una vez. `u.aviso` lleva letra de 38:
  en una pantalla pequeña, haz tu aviso con `u.caja` y `u.texto` más grandes.
- **La cámara que pasa pegada a una pantalla con texto** al ir de un encuadre a otro (de la pantalla a la tecla): el
  texto sale enorme y cortado. Un punto de paso que se aparta (arriba y atrás) o que mira fuera de la pantalla.
- **Una cifra detrás de cosas que se mueven** (monedas que caen, gente que pasa): queda tapada. `letras3d({ encima:
  true })` o `tarjeta({ encima: true })` (o `.encima(true)`): se dibuja por delante de todo.
- **`mat.vidrio` delante de agua o hielo:** desaparecen (three.js no dibuja lo transparente detrás de «transmission»).
  `mat.cristal`, `mat.agua`, `mat.hielo` (arriba, en Materiales).
- **Sombra de metros en cosas de mesa:** con monedas o una tecla, la sombra hace manchas en bloques o se despega.
  `makeStage({ escala: 'mesa' })`.
- **Dos caras en el mismo plano:** la peana tenía su aro de arriba en el mismo plano que la cara y parpadeaba (manchas
  blancas). Ya está arreglado en el kit; en una pieza nueva, nunca dos caras a la misma altura: baja una 0,5 a 1 mm.
- **Lo que pasa en el guion que no se ve:** «torcido» con un mueble recto, «pesa menos» sin nada que pese. Lo que dice
  la frase lo hace la cosa (`deformar`, una balanza, una flecha de fuerza junto a lo que empuja).
- **La persona quieta en la segunda mitad:** un gesto nuevo en cada frase (señalar, encogerse, manos en la cintura) y
  la cámara que se sigue moviendo.
- **Agacharse o arrodillarse sin `alSuelo(h)`:** la persona queda en el aire o se hunde.
- **Personas en primer plano delante de lo que hacen:** la tapan. Ponla a un lado y de tres cuartos.
- **Un fondo de color lavado** (amarillo claro con agua azul pálida): no se entiende. Contraste entre el fondo y lo
  importante: agua azul sobre crema o coral, hielo blanco sobre un fondo medio.
- **La palabra clave de la frase escrita en el mundo:** repite el subtítulo. En el mundo, solo datos que la imagen no
  dice sola (una medida, una cifra, el nombre de una parte).
- **`letras3d` vistas muy de lado** (más de 35°): se ven las capas sueltas. Gíralas hacia la cámara.
- **Una apertura que lee constantes de `shots.js` arriba del archivo:** `ReferenceError` (importación circular).
- **Una variable local que se llama igual que una función** (`giro`, `v`): «is not a function» o «before initialization».
- **Las líneas de aire con `set(t, vel)` y una `vel` que cambia:** saltan. Con la velocidad cambiando, `pasa(recorrido)`.
- **Parar en seco con `Math.max(tope, y)`:** lo de debajo entra de golpe. Frena los últimos centímetros con una curva.
- **Fotogramas negros en el render que no salen en `ver.mjs`:** la GPU con varios hilos. Borra esos `.jpg` de
  `video/.escena/<firma>/` y renderiza con `--hilos 1`. Si `ver.mjs` también los dibuja negros, algo tapa la cámara.

## Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-5 --fps 2 --ancho 240`: una hoja con un fotograma cada medio segundo y la palabra
  que suena. `ver.mjs <proyecto> 2.4` uno solo, grande.
- `node motor/revisar.mjs <proyecto>`: los planos, los «sigue» que saltan, los cortes con cosas en movimiento y las
  hojas `frases.jpg` y `cortes.jpg`.
- Para saber dónde está algo en un fotograma, guárdalo en `window.__dbg` dentro de `update` y mide
  `m.position.clone().project(c)`.
- `node estilos/explicativo-3d/muestras.mjs` rehace `muestras.jpg`; `--solo <nombre>` hace una pieza en grande. Las
  piezas están en `estilos/explicativo-3d/muestras/piezas.js`: pieza nueva del kit, muestra nueva en la hoja.

## Cuando el motor no tiene lo que necesitas

1. **Un objeto o un sitio:** hazlo en `src/tema.js` del proyecto con las formas base, como en «Cómo se dibuja algo
   nuevo». Es lo normal: el kit no trae temas.
2. **Una forma que las formas base no dan** (algo blando, orgánico): una `torno` con muchos puntos, una `esfera` escalada
   (`esfera(r, m, p, [sx, sy, sz])`) o varias juntas, o un `THREE.BufferGeometry` hecho a mano. Un dibujo plano en la
   cara de algo: `cartel`.
3. **Una librería que no está** (física, texto en 3D con fuentes, modelos .glb): no se instala. Se escribe a mano lo que
   haga falta (la caída con su fórmula, la cifra con `letras3d`) o se anota como hueco en `notas.md`.
4. **Si la pieza sirve para cualquier tema** (no solo para el tuyo), llévala a `estilos/explicativo-3d/motor/src/` al
   archivo de su tipo de ingrediente, con un comentario de qué es, su tamaño real y dónde está su origen; añade su
   muestra a `muestras/piezas.js`, rehaz `muestras.jpg` y apúntala en esta guía. Nada con nombre de un tema en el kit.
