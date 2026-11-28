# Diorama

```
┌──────────────────────┐
│      «Palabra»       │  el subtítulo: una palabra, arriba, en el cielo (y 430)
│   ☁   cielo   ☁      │  el cielo de un día (o de tarde, o nublado), con su sol
│    ╱‾‾‾‾‾‾‾‾‾‾‾╲     │  la superficie del bloque: césped, asfalto, tarima, arena, ladera...
│   ▕ 🧍  ▣  🌳   ▏╲    │  lo que pasa encima: personas, objetos, carteles, flechas
│   ▕▓▓▓▓▓▓▓▓▓▓▓▓▏▓▏   │  el CORTE: las capas de lo de dentro, de cara y de lado
│   ▕▒▒▒▒▒▒▒▒▒▒▒▒▏▒▏   │
│    ‾‾‾‾‾‾‾‾‾‾‾‾‾     │  el bloque flota sobre un mar de nubes
└──────────────────────┘
```

Un trozo de mundo realista en 3D, cortado como una tarta y flotando en el aire. Se ve lo de encima (un jardín, una
calle, una habitación, un trozo de mar, un monte) y, en el corte, lo de dentro (las capas del suelo, el agua, el
forjado, el interior de una máquina). Materiales con relieve hechos con código, luz de sol con sombras suaves y cielo
que ilumina, y una cámara que nunca se para. Vale para cualquier tema que tenga un sitio o una cosa que enseñar.

Mira primero `estilos/diorama/muestras.jpg`: los ingredientes, cada uno con su nombre en el código.

## 1. Cómo encaja en la carpeta

Es un look de escena (`estilo.json`: `{ "tipo": "escena", "plantilla": "motor" }`), con three.js en un Chrome sin
ventana a 1080 × 1920. Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo.

- `node motor/nuevo.mjs "<la idea>" --estilo diorama` copia `estilos/diorama/motor/` a `video/escena/` del proyecto.
  Lo que cambies en `video/escena/src/` es solo de ese vídeo. Lo que se reescribe en cada vídeo es `src/shots.js`
  (la plantilla trae UN plano neutro y comentado que enseña el kit); el resto del kit no se toca.
- La primera vez en un equipo: `bash estilos/kit/preparar.sh` (three.js y Playwright).
- Los subtítulos los pone la carpeta con `estilos/diorama/subtitulos.mjs`. En `shots.js`, `CAPTIONS = []`.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual (renders con `--borrador`, `--hilos 2` si
  hay más sesiones). El primer fotograma de cada hilo tarda 2 o 3 s (texturas y sombras); los demás, de 0,1 a 0,3 s.
- **El ejemplo** `estilos/diorama/ejemplo/piscina-jardin/` es la animación de la que salió el look (se cava una
  piscina en un jardín y la tierra se bebe el agua). Lleva su propia copia del motor antiguo en `video/escena/src/`
  (`jardin.js`, `mundo.js`: casa, manguera, pala, montón): es código de ese tema y vive solo ahí. Sirve para ver el
  acabado y el patrón «un mundo, un estado», no como plantilla.

### El contrato de `src/shots.js`

```js
import { v as voz } from '/escena/voz.js';
import { cam, ponCam, rutaCam, encuadre } from './camara.js';
import { diorama } from './bloque.js';
export const DURATION = voz.duracion, CAPTIONS = [], FADES = [];
const T = { corta: voz.frase(1).t('dentro') };                   // los segundos salen de las palabras

function plano({ makeStage }) {                                   // un plano: se llama por el nombre de la función
  const scene = makeStage({ cielo: 'dia', sombra: 9 });           // el cielo, el sol y su sombra (medio ancho + 2 m)
  const B = diorama({ ancho: 10, fondo: 7, alto: 2.6 }); scene.add(B.grupo);
  const c = cam(32);
  const general = encuadre(B, { ang: 32, elev: 26, encima: 2 });  // el bloque entero, debajo de los subtítulos
  const cerca = encuadre([[-3, -2.6, 0], [3, -2.6, 0], [-3, 1.5, -3], [3, 1.5, -3]], { ang: 18, elev: 16 });
  return { scene, camera: c, update(lt, t) {                     // lt: segundo dentro del plano; t: el del vídeo
    ponCam(c, rutaCam(t, [[0, general], [DURATION, cerca]]), t);
    return { sombraEn: [0, 0, -3.5] };                            // y si hace falta: ao, bloom (0,12), exposure (1)
  } };
}
export const SHOTS = [{ start: 0, end: DURATION, build: plano }];  // tr: 'sigue' = el siguiente entra sin corte
```

- `build({ makeStage, renderer, W, H })` se llama una vez por plano; `update(lt, t)` pone cada cosa en su segundo.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente (se dibujan sueltos, en hilos y sin orden). Lo que
  parezca azar, con semilla (`azar(semilla)` de `anim.js`, `alguien(semilla)` para gente).
- **Lo que se coloca dentro de un grupo girado** (una mesa, una silla y una persona en `puesto`, girado) va en
  coordenadas LOCALES del grupo: +z local es «delante» del grupo, no de la escena. Gira el grupo al final.
- `.mira(camara)` (etiquetas, vectores) se llama **después** de `ponCam`: si no, mira a la cámara del fotograma de antes.
- Si varios planos comparten el mismo bloque, móntalo una vez en una función `mundo()` que lo guarda, y una función
  `estado(t)` con todo lo que cambia (el patrón del ejemplo). Así un «sigue» no salta.

## 2. El lenguaje visual

### El bloque (lo que se ve siempre)

- **Un bloque de mundo cortado, flotando.** Medidas reales en metros. Lo normal: de 6 a 14 m de ancho, de 4 a 11 de
  fondo y de 1 a 4 de alto (una habitación: su forjado de 0,32 m). La cara de delante (z = 0) y el lado derecho son
  el corte: **se ven en casi todos los fotogramas**, porque eso es el look.
- **Las capas del corte** (`CAPAS` en `materiales.js`) son perfiles de dibujo: `suelo` (tierra vegetal `#3a2a1e`,
  parda `#7a5434`, arena `#c2a476`, arcilla `#94573a`, piedras, roca), `calle` (asfalto `#2f3134`, zahorra, tierra,
  arcilla, roca), `forjado` (tarima, mortero, hormigón, yeso), `playa` (arena seca `#dcc391`, mojada, grava, roca) y
  `monte` (nieve, roca alta, prado `#4f6d2c`, tierra, roca). Se miden desde la superficie de encima (si el bloque es
  un monte, la capa de tierra sigue la ladera). Si el guion habla de un suelo concreto, se hace un perfil nuevo con
  su fuente en `idea.md`; si no, la voz no dice nada de las capas.
- **Escala como dato.** Medidas reales por defecto. Se exagera el tamaño de UN objeto solo cuando ese objeto es el
  dato (lo que se cuenta, se compara o se lee): una moneda de 0,4 m para hablar de dinero, una pantalla de 4 m para un
  programa, un billete de 1,5 m. Se dice con el cuerpo: se ve de lejos y el resto del sitio sigue a su tamaño (la persona
  al lado sigue midiendo 1,72 m). Nunca se exagera para que el bloque «quepa»; para eso, `encuadre`.
- **Una cosa nueva por frase**: algo aparece, se corta, se mueve, se llena o se recorre en la palabra que lo dice.

### Paleta y luz

- **Los colores son los de las cosas**: verdes del césped, ocres de la tierra, gris del asfalto, madera de la tarima,
  turquesa del mar. Nada saturado de más salvo el acento.
- **Un solo color de dibujo por vídeo** para lo que no se ve (el agua que se va, el dinero que pasa, el camino de un
  paquete): azul `#2F7CF6` por defecto (`AZUL`); rojo `#E5483B` para lo que se pierde o va mal, verde `#2FAE66` para lo
  que va bien, amarillo `#FFC83D` para resaltar (anillo, señal, cifra). Son de plástico brillante y hacen sombra.
- **Tres cielos** (`makeStage({ cielo })`): `dia` (lo normal: sol de 3,1 desde `[-0.45, 0.8, 0.55]`, cielo azul),
  `tarde` (sol bajo y cálido, para el final de algo o lo que dura un día) y `nublado` (luz blanda, para lo serio).
  Debajo del horizonte, un mar de nubes: el bloque flota. El sol se mueve con `scene.userData.ponSol(dir, centro)`.
- **El acabado**: ACES con exposición 1, oclusión ambiental (GTAO) en las esquinas, brillo muy suave (0,12), grano
  fino (0,014) y viñeta (0,22). Es lo que lo separa de un juguete de plástico. No se quita.

### Materiales

Todo con color, relieve y rugosidad; **nada de un color plano en algo más grande que una mano**. Los del kit:
`crearMateriales()` (revoco, tejas, baldosas, acera, madera, vallas, corteza, marco, vidrio, ladrillo, acero, latón,
asfalto, tarima, azulejo, hormigón, arena, nieve, césped, tierra suelta y de corte, piedra) y `mat.*` con un color:
`mat.pintura(c)` (paredes, muebles lacados), `mat.plastico(c, rugosidad)` (aparatos, carcasas), `mat.tela(c)` (sofás,
toldos), `mat.ropa(c)` y `mat.piel(c)` (personas), `mat.metal(c, rugosidad)` (acero, aluminio), `mat.oro(c)` y
`mat.plata(c)` (metales claros y brillantes: monedas, latón, joyas; un color dorado en `mat.metal` sale oliva oscuro),
`mat.madera('pino' | 'gris' | 'oscura')`, `mat.luz(c, fuerza)` (lo que alumbra), `mat.mate(c)`, `mat.vidrio(c)` (vidrio
oscuro que refleja: ventanas, pantallas apagadas), `mat.cristal(c)` (vidrio claro: un vaso, una vitrina), `mat.hielo()`
(translúcido, azulado, escarchado, con brillo en el borde), `mat.liquido(c, opacidad)` (zumo, aceite, gel: un líquido de
color que se ve a través) y `mat.escarcha(c)` (cristal escarchado). Las texturas se hacen con código (`texturas.js`),
nunca se descargan; la madera (512 × 2048) y la tarima (2048) aguantan un primer plano de una mesa.

### La letra

El texto vive **dentro del mundo** como un objeto con luz y sombra: un cartel clavado, una etiqueta colgada sobre algo
o una cifra de bulto. Letra Inter Tight 800 (`Rotulo`) para lo grande, Inter 700 (`Texto`) para la línea de debajo y JetBrains Mono
500 (`Mono`) para el texto de una pantalla de ordenador o un terminal (`consola()` de `objetos.js`), las tres en
`motor/fonts/` con su licencia OFL. Texto corto: una cifra o dos o tres palabras. Una cifra de bulto mide
de 0,8 a 1,5 m de alto en un bloque de 7 a 10 m (unos 140 px o más en pantalla cuando se nombra).

### Personas

Figuras de maqueta cuidadas a tamaño real (1,72 m por defecto): tronco con hombros y cintura, cuello de la prenda,
cinturón, manos con pulgar, zapatos con suela, y una cara sencilla (ojos, cejas, nariz, orejas y boca) que no hace
gestos: se leen por la postura, la ropa y lo que hacen. Ropa de tela con brillo suave (`mat.ropa`), piel mate. Peinados
`corto`, `largo`, `recogido` y `calvo`. Tienen pies en y = 0 y miran a +z. Poses que salen de `t`: `depie`, `anda` (1,8
pasos por segundo es andar normal), `sentado`, `senala`, `celebra` (los brazos suben por delante), `lleva`, `explica`,
`arrodillado`, `agachado`, `manos` (trabajar con las manos: montar, atornillar, cocinar), `teclea` (de pie), `encoge`
(encogerse de hombros), `sorpresa`, `fastidio`, y `mezcla(a, b, k)` entre dos. La pose dice lo que siente: no se
celebra algo que sale mal (ahí, `encoge`, `fastidio` o `sorpresa`). `camina(p, puntos, u)` las lleva por un camino mirando hacia donde van.
`alguien(semilla)` da gente de fondo distinta (ropa, piel, pelo, altura) sin repetirse.

### Objetos

A su tamaño real, hechos con las formas base (`formas.js`: `caja`, `cajaR`, `cil`, `esfera`, `toro`, `tubo`,
`perfil`) y un material distinto por pieza. Los del kit son modelo de cómo se hace uno: `mesa`, `silla`, `sofa`,
`lampara`, `planta`, `caja_carton`, `coche`, `farola`, `pantalla` (móvil, portátil, monitor, tele y `valla`, una
pantalla grande de pie), y los que salen en muchísimos temas: `moneda`, `pila` (de monedas), `billete`, `estanteria`
(se monta pieza a pieza con `.set(k)`) y `hielo` (un bloque translúcido con burbujas).

### Fondos

No hay fondo aparte: **el fondo es el cielo** y el bloque flota. Lo que da contexto (una casa al fondo, una valla, un
árbol) va encima del bloque. Nunca un suelo infinito ni un fondo de un color liso.

### La cámara

- **Siempre en marcha**, desde el fotograma 0 hasta el último, con el pulso de mano (`ponCam(c, encuadre, t)`).
- **El encuadre que se calcula** (lo normal): `encuadre(que, { ang, elev, zona, encima })` da `{ pos, mira }` para que
  `que` quepa ENTERO en una zona de la pantalla. `que` es el bloque `B` (de su fondo a `encima` metros por arriba), una
  cosa (`Object3D`) o una lista de puntos. La zona por defecto es la del plano general: x 80 a 920, y 560 a 1400
  (debajo de los subtítulos y fuera de la columna de Instagram). No hace falta probar «mira» a mano: con `vista()` y la
  mira en la superficie, el bloque queda arriba (lo de encima se mete en los subtítulos) y abajo sobra medio fotograma
  de nubes; la regla práctica con `vista()` es poner la mira de 1,5 a 2,5 m por encima de la superficie. Mejor
  `encuadre`.
- **Un encuadre cerrado** se hace igual: los puntos de lo que tiene que verse (la cosa, un trozo del corte por debajo y
  lo más alto que haya detrás) y `encuadre(puntos, ...)`. **Mete siempre lo más alto de detrás** (un tejado, una
  pantalla grande, los árboles) en los puntos, o se mete en la franja de los subtítulos.
- **El encuadre de diorama a mano**: `vista(mira, { ang, elev, dist })`. Ángulo de 15 a 45° (0 = de frente al corte; con
  ángulo se ven el corte de delante y el de la derecha), elevación de 12 a 40° y fov 32 (de 28 a 36). Por debajo de
  12° se ve poco la superficie; por encima de 55°, deja de verse el corte.
- **El plano general**: `distBloque(ancho, fondo, { ang })` da la distancia para que el bloque llene el 86 % del ancho.
  Con `llena: 1.3` o más, la cámara entra y corta el bloque por los lados (para acercarse a lo que se nombra).
- De un encuadre a otro por las palabras con `rutaCam(t, [[t, encuadre], ...])`, sin pararse en medio. Lo normal en un
  plano: rodear el bloque entre 10 y 20° mientras se acerca o se aleja.
- La superficie del bloque queda entre y 650 y y 1350 en el plano general; por encima, el cielo (los subtítulos).
  `encuadre(B)` lo cumple solo.
- **El primer fotograma enseña el bloque entero** con lo importante a la vista (el gancho también): nada de empezar
  con un primer plano de un objeto suelto, que no se lee como diorama. Del general se va acercando sin parar.
- **Corte o cosa grande** (la tensión de un vertical estrecho): el plano general enseña el bloque y el corte; en la
  palabra que nombra la cosa, la cámara se acerca hasta que la cosa llene media pantalla, y **siempre con un trozo del
  corte a la vista** (abajo o a un lado). Un plano cerrado puede cortar el bloque por los lados; nunca dejar de verlo.
  Si la cosa es muy pequeña para el bloque (una moneda, un móvil, una llave), se usa la **escala como dato** (abajo).
- **Persona frente a algo y cámara viendo ese algo**: si la cámara está detrás de la persona, su espalda tapa lo que
  mira. Pon a la persona **de perfil** a la cámara (la mesa girada 90°) o la cosa grande detrás de ella, de cara a la
  cámara (como la pantalla grande sobre el bloque).

### Transiciones

Lo normal es **un bloque y ningún corte**: la cámara viaja y lo de encima cambia. Para cambiar de sitio (de la calle
a la casa por dentro), un corte seco con el bloque nuevo en un encuadre parecido, o `tr: 'sigue'` si los dos planos
comparten el mismo mundo. Fundido a negro (`FADES`) solo para un salto de tiempo.

## 3. Las piezas del kit

| Archivo | Qué hay |
|---|---|
| `luz.js` | `CIELOS` (`dia`, `tarde`, `nublado`), el cielo con su mar de nubes, `makeStage` (lo crea `main.js`) y `luzInterior` (la luz de un sitio cerrado: sin ella, debajo de una losa todo es negro) |
| `main.js` | el render, el post (GTAO, brillo, grano, viñeta) y la línea de tiempo. No se toca |
| `camara.js` | `cam`, `place`, `pulso`, `ponCam`, `encuadre` (lo normal), `vista`, `distBloque`, `distPara`, `mezclaCam`, `rutaCam`, `orbita` |
| `anim.js` | `range`, `smooth`, `lerp`, `easeOut`, `kf`, `pasa`, `entraSale`, `late`, `azar(semilla)` |
| `bloque.js` | `diorama({ ancho, fondo, alto, capas, superficie, relieve, hueco, hierba, piedras })`: el bloque; `hueco: { ..., paredes: 'hormigon', losa: 0.3 }` es un sótano |
| `materiales.js` | `CAPAS`, `tierra({ capas, pendiente })`, `cesped`, `crearMateriales()`, `mat.*` (con `oro`, `plata`, `hielo`, `liquido`, `cristal`, `escarcha`, `ropa`, `piel`), `uvMundo`, `U` |
| `texturas.js` | tierra, césped, madera, tejas, revoco, baldosas, corteza, hojas, olas, asfalto, tarima, azulejo, hormigón, tela, cepillado, escarcha |
| `formas.js` | `caja`, `cajaR`, `cil`, `esfera`, `toro`, `tubo`, `perfil`, `grupo`, `en`, `apoyar`, `medidas`, `geoPiedra`, `rejilla` |
| `naturaleza.js` | `briznas`, `arbol`, `arbusto`, `pino`, `rocas`, `piedrasCorte`, `monton`, `terrones` (trozos que vuelan en arco) |
| `agua.js` | `agua({ x0, x1, z0, z1, suelo, tipo, caras, claridad })` con `AGUAS` (`mar`, `piscina`, `rio`, `turbia`) y `chorro()` |
| `edificios.js` | `casa`, `pared` (con su corte de ladrillo y su hueco), `habitacion` (forjado y dos paredes), `valla` |
| `escenarios.js` | bloques ya montados: `jardin`, `calle`, `mar`, `monte` (son composición, no temas: cópialos y cámbialos) |
| `objetos.js` | `mesa`, `silla`, `sofa`, `lampara`, `planta`, `caja_carton`, `coche`, `farola`, `pantalla({ tipo, dibuja, escala })`, `interfaz`, `consola` (terminal en letra Mono), `moneda`, `pila`, `billete`, `estanteria`, `hielo` |
| `personas.js` | `persona`, `alguien`, poses (`depie`, `anda`, `sentado`, `senala`, `celebra`, `lleva`, `explica`, `arrodillado`, `agachado`, `manos`, `teclea`, `encoge`, `sorpresa`, `fastidio`), `mezcla`, `camina` |
| `corte.js` | `cortar(objeto, { punto, normal, relleno })`: corta cualquier cosa hecha de piezas cerradas y enseña su interior |
| `texto.js` | `cartel`, `etiqueta` (con `.mira(camara)`), `cifra` (de bulto) |
| `flechas.js` | `flecha` (en arco, se dibuja de 0 a 1), `flujo` (flechas que se deslizan; es un grupo: pégalo como hijo de lo que se mueve), `recorrido` (trazos y bolas que viajan), `anillo`, `senal`, `vector` (una fuerza recta con su nombre: peso, empuje) |

Detalles que importan:

- `diorama` deja la cara del corte en z = 0 y el bloque hacia z negativa; `B.centro` es su centro. Con `hueco` (un
  agujero abierto al corte, solo en bloques planos) `B.set(k)` lo cava de 0 a 1 y `B.fondoHueco(z)` da su fondo. Cada
  bloque lleva su hueco y su humedad (`B.humedo`: radio, cantidad, nivel): puede haber varios bloques con hueco.
- **Un sitio cerrado bajo el suelo** (sótano, garaje, aljibe, sala de máquinas): `hueco: { x0, x1, z0, hondo, paredes:
  'hormigon', losa: 0.3 }` (paredes de hormigón, ladrillo o azulejo en vez de tierra, y su losa encima) y una o dos
  `luzInterior({ en: [x, -grosor de la losa, z] })` pegadas al techo, que se encienden con `.set(k)`.
- `agua({ claridad })`: de 0 (turbia, lo normal en el mar) a 1 (muy clara). Con lo que flota o está dentro (un hielo,
  un pez, unas raíces), claridad de 0,7 a 0,9 y la cosa unos centímetros por detrás del corte: se ve a través.
- `agua` dibuja la superficie y los cortes que le pidas (`caras`), desde `suelo(x, z)` hasta el nivel: vale para un
  mar con su fondo inclinado o para una piscina en un hueco (`suelo: (x, z) => B.fondoHueco(z)`).
- `pantalla({ tipo, dibuja })`: `dibuja(ctx, ancho, alto, t)` pinta la pantalla en canvas 2D en cada segundo; llama a
  `.set(t)` en `update`. Sin `dibuja`, una interfaz neutra.
- `cortar` necesita piezas cerradas (cajas, cilindros, esferas): un plano suelto no tiene interior. `.set(k)` hace
  entrar el corte de 0 a 1.

## 4. Cómo se dibuja algo nuevo

Nada del tema está en el kit a propósito. Para cualquier tema, paso a paso:

1. **Elige el sitio**: ¿dónde pasa? Un jardín, una calle, una cocina, el mar, un monte, una fábrica, un almacén, un
   aula, el interior de una pared. Ese es el bloque. **Si el tema es abstracto o de software, llévalo a un sitio**:
   un programa es una oficina arriba y la sala de máquinas en un sótano debajo (lo que pasa «por dentro»); el ahorro,
   una hucha en una plaza con el sótano donde se apilan las monedas; una red, una calle con el cableado en el corte. Si es interior, `habitacion()`; si es exterior,
   `diorama({ superficie, capas })` o un escenario (`calle`, `mar`, `monte`, `jardin`). Mide en metros reales.
2. **Decide qué enseña el corte**: lo de dentro es la razón de ser del look. Las raíces y el agua bajo un huerto, las
   tuberías bajo una calle (`tubo` dentro del bloque, con el corte a la vista), el cableado de una pared (`pared` y
   `tubo`), el interior de una lavadora o de un motor (`cortar`), la profundidad del mar, la nieve sobre la roca.
3. **Construye la cosa principal con formas base**, a su tamaño real: un cuerpo (`cajaR` o `cil`), dos o tres piezas
   que la hacen reconocible y un material del kit por pieza. Una lavadora: `cajaR(0.6, 0.85, 0.6)` de
   `mat.plastico(blanco)`, un `toro` y un `cil` de `mat.vidrio` como puerta y una tira de `mat.luz` como piloto. Un
   cajero: `cajaR` de `mat.metal`, una `pantalla({ tipo: 'monitor' })` y una ranura (`caja` de `mat.mate`). Un árbol
   frutal: `arbol()` y `esfera`s de `mat.plastico(rojo)`. Un barco: un `perfil` de casco con grosor y una `cajaR` de
   cabina, sobre el `agua` de un `mar()`.
4. **Ponle escala**: una persona (`alguien(n)`), una puerta, un coche o una silla al lado.
5. **Haz que algo cambie en cada frase**, en su palabra: crece (`scale` con `smooth(range(t, a, b))`), se corta
   (`cortar(...).set(k)`), se llena (`agua.set(nivel)`), se cava (`B.set(k)`), viaja (`recorrido`, `camina`), sale de
   la tierra (`cartel.set(..., k)`, `cifra.set(..., k)`).
6. **Pon el dato dentro del mundo** si lo hay: una `cifra` de bulto sobre el bloque, un `cartel` clavado o una
   `etiqueta` colgada sobre lo que mide. Y lo que no se ve, con el color de dibujo: `flecha`, `flujo`, `recorrido`.
7. **Encuadra**: plano general con `distBloque`, y en la palabra importante, la cámara se acerca a la cosa (que llene
   media pantalla) sin perder del todo el corte.
8. **Mira** con `ver.mjs` (abajo) y corrige: cosas que flotan, colores planos, bloque cortado por el borde.

Ejemplos de temas distintos con el mismo look: cómo llega el agua a un grifo (calle con tuberías en el corte y una
cocina encima), cómo se forma un glaciar (`monte` con nieve y capas de hielo), por qué flota un barco (`mar` con el
casco cortado), cómo se ahorra en la factura de la luz (`habitacion` con una `cifra` y `pantalla`), un paquete que
cruza la ciudad (`calle` con `recorrido` y un `coche`), qué hace un programa cuando pulsas intro (una oficina con la
sala de máquinas en el sótano: `hueco` con `losa`, `luzInterior`, una `pantalla({ tipo: 'valla' })` con `consola`),
por qué flota el hielo (un lago con `agua({ claridad })`, `hielo()` y dos `vector` dentro del agua).

## 5. Los subtítulos

Los del look (`estilos/diorama/subtitulos.mjs`): **una palabra cada vez, arriba**, centrada en y 430 (en el cielo, por
encima del bloque), en Inter 700 de 96 px, blanca con contorno oscuro de 19 px, halo y sombra; la palabra clave de
cada frase (`clave` en `guion.json`), en amarillo `#FFD23F`. Sale entera en el primer fotograma en que suena (el salto
de entrada es solo de tamaño) y se queda hasta la siguiente. No se tocan: si tapan algo, se baja el encuadre (lo
importante, de y 520 hacia abajo).

## 6. Lo que no puede faltar

- **El corte del bloque a la vista** en casi todos los fotogramas, con sus capas: es lo que dice «esto es un trozo de
  mundo, y esto es lo que tiene dentro».
- **El cielo y el sol**, con sombras suaves y el bloque flotando. Nada de fondos lisos.
- **Materiales con relieve** en todo lo grande; un solo color de dibujo para lo que no se ve.
- **Medidas reales** y algo conocido al lado para la escala. Lo que no tiene fuente, ni se dice ni se dibuja como dato.
- **Algo cambia en cada frase**, en su palabra.
- **El bloque entero en el primer fotograma**, y lo más alto de detrás por debajo de los subtítulos en todo el clip.
- **Densidad**: un bloque no es un suelo con una cosa. Lo principal, una o dos personas haciendo algo, y tres o cuatro
  cosas del sitio (un árbol, un banco, una farola, macetas, un cuadro, una lámpara, una tubería en el sótano).
- **La cámara en marcha** del primer fotograma al último.
- **Lo importante entre y 520 y y 1440** y fuera de la columna x > 950 desde y 1050.
- **Sin marcas ni logos reales**: coches, pantallas y carteles, genéricos.

## 7. Lo que ya ha fallado

- **Manchas negras por bloques**: un NaN en el render que el brillo extendía. Un paso limpia los NaN antes del brillo;
  si vuelve, busca una normal rota o una división por cero en un shader.
- **Una raya oscura que cruzaba el cielo**: los planos de la cifra eran mucho más anchos que el texto y la oclusión
  ambiental dibujaba su borde. Ahora la placa se recorta al texto y lleva `userData.sinAO = true`. Todo plano con
  transparencia (texto, hojas, agua) va fuera de la oclusión.
- **El bloque cortado por los lados** en el plano general: una pantalla vertical es estrecha. Usa `distBloque`.
- **Un fondo gris y plano**: el mar de nubes de abajo no tenía contraste. Ahora tiene nubes con luz y sombra y un azul
  más vivo; no lo aclares.
- **`Object.assign(malla, { position })`** rompe la página (la posición de three es de solo lectura): usa `en(o, x, y, z)`.
- **La tierra parecía burbujas**: demasiadas piedrecitas redondas en la textura. Pocas, pequeñas y suaves.
- **El agua parecía una losa gris**: el agua es transparente arriba, más oscura al fondo, con motas y rayos de luz.
- **Raíces en un forjado**: las raíces y la ondulación de las capas son del suelo. Un bloque fino (menos de 1,2 m) las
  aplana solo (`ondula` 0,04); un perfil propio no lleva raíces.
- **Arranques que eran solo una pared marrón**: pegada al corte y por debajo de la superficie no se entiende el sitio.
  La cámara un poco por encima de la superficie: que se vea el borde y lo de encima.
- **Una bajada de nivel que no se notaba** (en el ejemplo): con la cámara moviéndose mucho y el agua bajando poco. Que
  baje hasta que se note, y la cámara de frente al corte, casi quieta, mientras baja.

- **Un hielo que parecía una caja de cartón** (blanco opaco sin brillo) y que pasaba el clip hundido: ahora `hielo()`
  y `mat.hielo()` (translúcido, borde brillante, burbujas, cantos redondeados), y lo que flota saca una décima parte.
- **Lo que flotaba bajo el agua no se veía**: el corte del agua era casi opaco. `agua({ claridad: 0.8 })`.
- **Un sótano que parecía una cueva de tierra y quedaba negro**: `hueco.paredes` y `luzInterior()`.
- **Monedas color oliva**: un dorado en `mat.metal` refleja el cielo azul. `mat.oro`, `mat.plata`, `moneda()`.
- **Brazos en T**: `celebra` abría los brazos por los lados y, mezclada con otra pose, pasaba por la cruz. Ahora sube
  por delante.
- **Pinos como dientes de sierra negros**: ahora tienen pisos que cuelgan y agujas de tarjeta, en verde medio.
- **Arranques en primer plano** (un monitor a 2 m, un trozo de suelo con una persona y media moneda): no parecen un
  diorama y rompen el look. El primer fotograma es el bloque entero.
- **Cosas cortadas por el borde derecho** (un árbol, una persona, la mesa) y **un tejado en la franja de los
  subtítulos**: encuadres a mano. `encuadre()` con todos los puntos que tienen que verse.
- **Flechas de fuerza diminutas y una debajo del fondo, fuera del agua**: `vector()` con su nombre, el doble de gordo,
  dos colores (peso y empuje) y dentro del sitio donde actúan.
- **Un arco en el suelo que parecía una manguera** como señal de «torcido»: para un ángulo, una plomada a trazos y el
  arco del ángulo en la vertical del objeto, no en el suelo.
- **Personas de maniquí con punto gordo**: la textura de tela se leía como lana. `mat.ropa` es casi lisa con brillo
  suave, y el cuerpo tiene hombros, cintura, manos y cara.
- **Etiquetas de perfil**: `.mira(camara)` antes de `ponCam` mira a la cámara del fotograma anterior.

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 2 --ancho 300`: una hoja con un fotograma cada medio segundo y la palabra
  que suena. `ver.mjs <proyecto> 1.7` uno solo, grande; `ver.mjs <proyecto> palabra corte`, `... corte 1`.
- `node motor/revisar.mjs <proyecto>`: los planos, los «sigue» que saltan, los huecos de sonido y las hojas
  `frases.jpg` y `cortes.jpg`. Con la cámara en marcha, un «sigue» mide algo de salto por el movimiento y el grano:
  míralo con `ver.mjs <proyecto> corte n` antes de tocar nada.
- `node estilos/diorama/muestras.mjs` rehace `muestras.jpg`; `--solo "<nombre>" --salida <carpeta>` hace una pieza en
  grande. Las muestras están en `estilos/diorama/muestras/piezas.js`: una pieza nueva del kit, una muestra nueva.
- En la consola de la página: `window.__post` tiene el composer, la oclusión, el brillo y los uniforms.
- La puerta del laboratorio (`_lab/herramientas/puerta.mjs`) puede quedarse viva al acabar y no escribir nada en la
  salida: lo que vale es lo que deja en `estilos/diorama/pruebas/` (`informe.json`, `hoja.jpg`). Mira la hora de esos
  archivos y, si ya están, para el proceso.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el proyecto (`video/escena/src/shots.js` o un archivo nuevo al lado), con el mismo cuidado: formas base,
un material del kit (o uno nuevo con su textura de `texturas.js`: color, relieve y rugosidad), sombras, medidas en
metros y apoyado en la superficie (`apoyar`). Si es un sitio nuevo (una fábrica, un aula, un puerto), compón un
bloque como los de `escenarios.js`. Si hace falta un perfil de capas que no existe (un muro de piedra, el hielo de un
glaciar, un asfalto con tuberías), pásale a `diorama` una lista propia `[{ nombre, techo, color }]`.

Si la pieza sirve para muchos temas (una escalera, un árbol de otra forma, una nube de lluvia, una estantería),
llévala al kit con un nombre de lo que es (nunca de un tema), un comentario de su uso, su muestra en
`muestras/piezas.js` y su línea en la tabla de arriba. Lo que el motor no sabe hacer de ningún modo (texto 3D de
verdad con geometría, simulación de fluidos) se finge con lo que hay (capas de planos, el `agua` y el `chorro`) y se
anota en las notas del vídeo.
