# Caramelo

Render 3D pastel de estudio de producto: todo es una golosina blanda y brillante en un ciclorama rosa lila sin
esquinas. La palabra o la cifra que importa es un globo de gominola rosa chicle que cae, se aplasta, bota y se queda;
el suelo puede ser un campo de cientos de cápsulas crema y lila que ondula y se hunde donde algo cae. Luz de caja
grande y blanda, contraluz rosa, poca profundidad de campo y cámara de cola larga.

## 1. Qué es

```
┌──────────────────────────┐
│   rótulo en VERSALES     │  y 300-480: rótulo o etiqueta (opcional)
│                          │
│    ╭─╮ ╭──╮ ╭╮  ╭──╮      │  y 480-1100: lo que importa, de gominola, grande
│    │ │ │  │ ││  │  │      │  (palabra o cifra hinchada, persona, objeto)
│   ○○○○○○○○○○○○○○○○○○○    │  el suelo: ciclorama pastel o campo de cápsulas
│  ○○○○○○○○○○○○○○○○○○○○○   │
│   Tu (palabra) sale      │  y 1205-1430: subtítulos (Nunito 900 de 90 px, ciruela)
└──────────────────────────┘
```

- **Medio que imita:** el render de producto pastel hecho con un programa 3D (materiales físicos, luz de estudio,
  clones), no la ilustración plana. Todo tiene volumen, brillo y sombra blanda.
- **Paleta:** fondo rosa lila `#F1E4EC` que sube a lila `#E4D4EE`; un solo vivo, rosa chicle `#FF5AA6`; el resto,
  pastel (crema `#EBDCCD`, lila `#C6B9F3`, melocotón `#FFB08A`, menta `#9FE3C8`, cielo `#A9CDFB`, mantequilla
  `#FFE08A`); la tinta es ciruela `#4A2E4E`. Nunca negro, nunca blanco puro, nunca gris.
- **Movimiento:** lo que llega lo hace con la cola larga (el 80 % del camino en el primer 20 % del tiempo); lo que cae
  bota con un muelle (aplasta, estira, tiembla y para en unos 0,6 s).
- **De dónde sale:** del estilo «3D render» de la colección mg-styles-15 (MIT), leído como tipo de imagen: estudio
  pastel, campo de clones, palabra de gominola, cromo. La demo original es un render de Blender con su palabra y su
  bola de cromo; aquí no se copia ninguna de las dos: se ha rehecho todo en three.js para cualquier tema.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor three.js.

- `node motor/nuevo.mjs "<la idea>" --estilo caramelo` crea el proyecto con `video/escena/` (`index.html`,
  `escena.json`, `fonts/` y `src/`, copiados de `estilos/caramelo/motor/`). Lo que cambies en `video/escena/src/` es
  solo de ese vídeo.
- La plantilla (`src/shots.js`) es un solo plano neutro: estudio, campo de cápsulas, unas letras hinchadas que caen,
  una etiqueta y la cámara. Se reescribe entera para cada vídeo.
- Los subtítulos los pone la carpeta con `estilos/caramelo/subtitulos.mjs` (`"subtitulos": "caramelo"` en
  `look.json`). La escena no dibuja ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Renders de otras sesiones a la vez:
  `--borrador`.
- **Zonas: manda esta guía, no `guia/dibujar.md`.** `dibujar.md` es la API del lienzo 2D (`k.mira`, `k.fondo`...),
  que en caramelo no se usa, y su zona de subtítulos (arriba, y 318 a 482) es la de los looks de lienzo. En caramelo
  los subtítulos van ABAJO (y 1228 a 1408) y lo que se enseña vive de y 300 a 1220. De `dibujar.md` vale la idea, no
  los números.
- Lo que el kit sabe dibujar está en `muestras.jpg` (lo hace `node estilos/caramelo/muestras.mjs`; una pieza en grande:
  `--solo "persona"`).

### El contrato de `src/shots.js`

```js
import { v } from '/escena/voz.js';
export const DURATION = v.duracion;
export const CAPTIONS = [];   // los subtítulos los pone la carpeta
export const FADES = [];
function plano1({ makeStage }) {
  const scene = makeStage({ tam: 2 });          // en build va lo pesado (piezas, texturas)
  const c = camara(26);
  return { scene, camera: c, update(t, T) {     // t: segundos dentro del plano; T: segundos del vídeo (para v.t())
    pon(c, llega(t, A, B, 0, 1.2));
    return { dof: enfoque(...), dibuja: (g, cam) => { ... } };   // opcional: bloom, exposure, vineta, oclusion
  } };
}
export const SHOTS = [{ start: 0, end: v.frase(2).corte, build: plano1 }, { start: v.frase(2).corte, end: v.duracion + 1, build: plano2 }];
```

- `update` devuelve, todo opcional: `dof` (de `enfoque()`), `bloom` (0,2), `exposure` (1), `vineta` (0,26),
  `oclusion` (0,85, la sombra de contacto de la pantalla) y `dibuja(g, cam)`, que pinta encima en el lienzo de
  1080 × 1920 (rótulos, etiquetas, globos, números).
- El origen de todas las piezas del kit está en su base: `y = 0` es el suelo.
- Un plano por frase o por idea nueva; el corte cae en la palabra que trae lo nuevo. Usa `v.frase(n).corte` (0,22 s
  antes de que empiece la frase, como pide `METODO.md`), no `.inicio`.
- `update(t, T)`: `main.js` llama a `shot.update(t_del_plano, t_del_vídeo)`. En un plano que no empieza en 0, compara
  con `v.t('palabra')` usando `T`, y usa `t` para la cámara del plano (que arranca al cortar).

## 3. El lenguaje visual

### Paleta y luz

| Qué | Valor | Regla |
|---|---|---|
| Fondo (pared) | `#F1E4EC` → `#E4D4EE` arriba | el ciclorama brilla un poco solo (`emissive` 0,22): nunca se va a gris |
| Suelo | `#F4E6F0`, franja clara `#FBF1F6` donde se curva | la curva del ciclorama se lee como un horizonte claro |
| El vivo | chicle `#FF5AA6` (o fresa `#FF6F91`) | uno por plano: la palabra, la cifra o la cosa de la que se habla |
| Pastel | crema, lila, melocotón, menta, cielo, mantequilla, lavanda | todo lo demás; dos o tres por plano, no siete |
| Tinta | ciruela `#4A2E4E`, noche `#2A1830` | letra, ojos, boca, la capa oscura de un despiece |
| Caja de luz | 1,5, cálida (1, 0,95, 0,92), arriba a la izquierda | da la sombra blanda (VSM, radio 9) |
| Contraluz | 1,1, rosa (1, 0,78, 0,88), detrás a la derecha | dibuja el borde de lo blando |
| Relleno | 0,3, lila frío, delante a la derecha | sombras que no se van a negro |
| Reflejos | cielo pastel con un octógono de luz, una tira rosa y una bandera ciruela | sin la bandera, el cromo es un gris plano |
| Acabado | NeutralToneMapping, oclusión 0,85, S suave, +8 % color, viñeta ciruela 0,26, grano 0,03 | no se toca salvo que el plano lo pida |

- Las luces son bajas a propósito: el suelo pastel ya es casi blanco y con más luz se quema. Si un plano sale lechoso
  y sin forma, baja la luz (`makeStage({ luz: 1.2 })`) antes de subir nada.
- **El rosa lila es la firma.** Otro pastel de estudio para un vídeo entero (`makeStage({ fondo: { pared: C.menta } })`)
  solo si el tema lo pide de verdad (frío, hielo: `C.cielo` o `C.lila`), y nunca uno que se aleje del rosa lila
  (menta, mantequilla): rompe la familia entre vídeos. Para dar identidad a un vídeo, cambia el pastel de los OBJETOS y
  del campo, no el del estudio. Un vídeo, un fondo: no cambies de color de estudio entre planos.

### Materiales

`mat` de `materiales.js`. Uno por pieza; ninguna textura de foto.

- `gominola(color)`: lo blando y lo importante (palabras, cifras, iconos, columnas, ropa). Barniz mojado (clearcoat
  0,75), velo claro en el borde (sheen 0,9) y luz propia del 16 %: parece que la luz entra y se queda.
- `plastico(color)`: lo de fábrica (cápsulas, carcasas, tazas, peanas). Barniz 1, rugosidad 0,3.
- `satinado(color)`: lo de casa y la piel (muebles, paredes, personas). Casi mate, con velo.
- `cromo()`: un acento por plano como mucho (una bola, una rosca, un botón). Espejo, rugosidad 0,045.
- `perla()`, `metal(color)` (monedas, oro pastel `#F2C46B`), `vidrio(color)` (esmerilado: un vaso, una burbuja suelta,
  una bombilla), `pantalla(textura)` y `luz(color)` (lo que se enciende).
- `hielo(color, { nucleo, fuerza, grietas, helada })` y `liquido(color)`: opacos. El hielo no es un blanco mate (eso es una nube de
  azúcar o una pastilla de jabón): su shader le da un núcleo cielo más hondo, los cantos casi blancos y brillantes, velos
  de aire por dentro y un barniz de espejo, y se lee como hielo desde cualquier ángulo; lleva grietas (planos finos y claros por dentro) y, con `helada` de 0 a 1
  (`m.userData.hielo.hHelada.value` en cada fotograma), el agua se congela delante de la cámara: la escarcha entra
  desde los cantos. Un cubito con aristas: `cajaBlanda(l, l, l, l * 0.14, mat.hielo())` (radio 0,14, no 0,24: los
  cantos que brillan son lo que lo hace hielo). Va bien con `hacerGelatina` (guarda una referencia a `userData.hielo`
  del material original: el clon no la tiene). **Un vidrio no se ve a través de otro vidrio** (en three.js un objeto con
  `transmission` es invisible detrás de otro con `transmission`): el cubito de vidrio dentro de un vaso de vidrio
  desaparece. Regla: `vidrio` solo para lo de FUERA (el vaso); lo de dentro (el agua, el hielo, el zumo), `liquido` y
  `hielo`. Mucha agua (un estanque, el mar): un `campo()` de bolas `C.cielo`.
- `tinta()`: regaliz brillante para ojos, bocas y lo oscuro pequeño.

### Letra

- **Dentro del mundo:** Nunito 900 hinchada (`palabra()`, `letras()`): globos de gominola, una mayúscula de 0,8 a 1,4
  unidades de alto. Es la única manera de poner la palabra o la cifra clave. Una o dos palabras, nunca una frase.
- **Encima:** el rótulo (`rotulo()`): VERSALES de Inter 600 con un 26 % de espacio entre letras, ciruela, una raya
  de 64 × 3 px y una línea en Nunito 800 debajo. Etiquetas y globos en Nunito 900 (46 a 48 px) y 700 para la nota.
- **Pantallas:** Nunito 800/900 en la interfaz, Inter 700 para el código.
- Ninguna otra letra. Mínimo 44 px en el vídeo final; una cifra encima, 140 px o más (mejor hinchada en 3D).

### Personas

Muñecos de goma de vinilo (`persona()`): cuerpo de alubia, cabeza de bola, brazos con codo y piernas de churro, manos
de bolita, ojos de regaliz con brillo, mofletes de gominola y una boca de arco (o de «oh»). Sin nariz, sin dedos, sin
orejas. Miden 2 unidades. Cinco pieles (`PIELES`), cinco peinados (`casco`, `mono`, `coleta`, `rizos`, `calvo`), la
ropa en gominola y el pantalón en satinado. Actúan con el cuerpo: `POSES` (`depie`, `saluda`, `señala`, `celebra`,
`sostiene`, `piensa`, `encoge`, `sentado`, `movil`), `andar(t)`, `mezclar(A, B, u)` y `cara({ sonrisa, ojos, oh })`.
Parpadean cada 3 o 4 s (`ojos: t % 3.3 < 0.1 ? 0 : 1`). Nunca una persona real ni un personaje con nombre.

### Objetos

Dos o tres formas blandas por objeto, un material por forma, nada más fino que un dedo de la persona. **Nada grande
en nube sobre el estudio**: una carcasa, un mueble o una pantalla blancos sobre el rosa lila claro se pierden (blanco
sobre blanco). Lo grande lleva un pastel con color (`monitor()` ya es lila) y una pantalla de software va oscura
(`ui.fondo(g, w, h, '#3b2442', '#2a1830')`) con la letra clara y grande: es el único sitio oscuro del plano y se lee
de lejos. Una tecla (`tecla()`) se mira desde arriba (`elev` 0,8 o más): su símbolo es un relieve tumbado. En el kit hay
modelos (`objetos.js`): móvil, monitor, tecla, teclado, taza, casa, planta, árbol, moneda (que rueda), caja, mesa,
estantería (que se monta y se tuerce), sillón y bombilla. Son el ejemplo de cómo se hace, no una lista cerrada
(apartado 5).

### Fondos

- El estudio pastel siempre (`makeStage`). No hay sitios: una calle es un camino de peanas, una ciudad son tres casas
  de almohada, una cocina es una taza y un sillón.
- **Tres suelos, y se elige uno por tema.** El ciclorama liso (el estudio tal cual), las baldosas blandas
  (`campo({ forma: 'losa', colores: [A, B], paso: 0,6 a 0,7, onda: { alto: 0 } })`: a cuadros, quietas, hacen onda
  cuando algo cae) y el campo de clones (cápsulas o bolas que ondulan). Además, una placa blanda grande de un pastel
  (`placaBlanda({ w, l, r })`) hace de mesa o de alfombra, y una balsa de `liquido` en un borde de goma, de estanque.
- **El campo de clones no es el decorado por defecto.** Es la sorpresa del look: un plano fuerte de un vídeo, no el
  suelo de todos. En una serie de vídeos de temas distintos, como mucho uno de cada tres lo lleva de suelo principal;
  los demás, liso, baldosas o placa. Si tres vídeos seguidos salen sobre clones, parece una plantilla. Su `delante`
  siempre pasa la cámara (que no se vea el borde). Un campo de bolas muy cargado detrás de los subtítulos compite con
  ellos: en ese plano, bolas de un pastel claro o el campo fuera de la franja.
- **El primer fotograma ya enseña la cosa.** Nada de arrancar con media pantalla vacía esperando a que algo caiga:
  lo que va a montarse ya está en cuadro (un montón, un paquete plano, la persona entrando), y lo que cae, cae desde
  dentro del cuadro en el primer medio segundo.
- Sombra de contacto (`contacto(r)`) bajo todo lo que se apoya; con lo que sube, `m.set(alto)` la agranda y la aclara.

### Cámara

- **Primera regla: en vertical manda el ANCHO.** Con fov 26 se ven de ancho 0,26 × la distancia (y de alto 0,46 ×).
  Una palabra o una cifra se corta por los lados mucho antes que por arriba. Calcula la distancia con
  `distanciaCabe(ancho, alto, 26)` (deja la cosa en el 80 % del ancho, fuera de la columna de Instagram) y no con
  `distanciaPara(alto)`. Mide lo que mide de verdad (`L.ancho`, `medidas(obj)`).
- **La mira va en el CENTRO de lo que se enseña**, no en su base: el punto que se mira cae en y 780, y lo que quieres
  que ocupe de y 300 a 1220 tiene su centro ahí. Si miras la base, la cosa sube y deja vacío el tercio de abajo.
- **Media pantalla con palabras y cifras:** si cabe a lo ancho, una palabra de una línea ocupa un 15 a 20 % del alto.
  Para llenar: apila (la cifra encima de su objeto: el «365» encima de las pilas), pon el objeto debajo o detrás,
  parte la palabra en dos alturas, o acerca piezas de primer término desenfocadas abajo (un campo que llega a la
  cámara, monedas, cápsulas). El suelo vivo bajo la franja de subtítulos llena el cuadro sin estorbar.
- **Nada importante por encima de y 300** (lo tapa Instagram): lo que cae, cae desde dentro del cuadro o pasa por ahí
  en menos de 0,2 s; nunca se queda parado arriba. Comprueba la altura de caída: `aPantalla(cam, [x, alto, z])`.
- Objetivo largo: fov 22 a 32 (26 lo normal), con el punto que se mira en y 780 (por encima de los subtítulos).
- Poca profundidad de campo siempre: `enfoque(c, punto)` con apertura 0,0025; 0,004 a 0,005 en un macro.
- Se mueve con `llega()` o `ruta()`: cola larga (80 % en el primer 20 %). Las órbitas (`{ ang, elev, dist, mira }`)
  giran alrededor sin cortar por dentro.
- `golpe(c, t, t0)` cuando algo cae: el cuadro se aprieta un 3,5 % y vuelve en 6 fotogramas, con un temblor de 2.
- `empuje(c, t, t0)` en el último segundo: se acerca despacísimo, para que el final respire.
- Nunca cámara al hombro, nunca deriva sin motivo. Distancia: `distanciaPara(alto, fov, 0.45)`.

### Transiciones

- Corte seco en la palabra que trae lo nuevo, casi siempre con algo que entra cayendo en el plano nuevo.
- **Cómo se nota un corte en este look.** No hay sitios: todo es el estudio, y dos planos del mismo color se parecen
  (`revisar.mjs` avisa «se parecen»). El plano nuevo tiene que verse distinto desde su primer fotograma con DOS de
  estas: otro suelo (ciclorama liso ↔ campo de cápsulas o de bolas), otra escala (de lejos ↔ macro con fov 22 y
  apertura 0,005), otro ángulo (de frente ↔ picado cenital, `elev` 1,1), otro relleno (`makeStage({ relleno:
  C.melocoton })`) u otro color dominante de los objetos. Si no puedes, no cortes: lleva la cámara con `ruta()`.
- Sin corte: el mismo estudio y una `ruta()` de cámara de una cosa a otra (de la persona al móvil que sujeta).
- Un fundido a pastel (`FADES`, color `#F6E8F1`) solo para un salto de tiempo. Nunca a negro.

## 4. Las piezas del kit (`motor/src/`)

| Archivo | Ingrediente | Piezas |
|---|---|---|
| `escenario.js` | el estudio y la luz | `makeStage({ tam, luz, contra, fondo, bruma, sombra })`, `contacto(r)`, `sombras(grupo)`, `entorno()` |
| `materiales.js` | paleta y materiales | `C`, `CSS`, `mat.gominola / plastico / satinado / perla / cromo / metal / vidrio / hielo / liquido / pantalla / luz / tinta`, `tono()` |
| `formas.js` | formas blandas | `esfera`, `capsula`, `cajaBlanda`, `pastilla`, `torno`, `dona`, `gota`, `churro`, `placaBlanda`, `silueta`, `enPie`, `grupo`, `apoyar`, `medidas`, `hacerGelatina(malla, alto, { abomba })` y `gelatina` |
| `hinchado.js` | lo hinchado (letra, cifra, icono) | `palabra()`, `letras()`, `cifraViva({ formato }).set(n)` con `cuenta(t, t0, t1, de, a)` (un contador que sube sin saltos), `hinchar(dibujo)`, `icono(nombre)` con `ICONOS`: corazón, estrella, check, rayo, nube, chincheta, play, intro, borrar, más |
| `campo.js` | los suelos | `campo({ forma: 'capsula' \| 'bola' \| 'gota' \| 'losa', colores, onda })` con `update(t, { golpes, hundir, esconder })` y `altura(t, x, z)` |
| `figuras.js` | personas | `persona()`, `PIELES`, `POSES`, `andar(t)`, `mezclar()`; `p.mano()`, `p.agarra(obj)` |
| `objetos.js` | modelos de cosas | `movil`, `monitor`, `tecla({ simbolo })` con `.pulsa(s)`, `teclado()`, `taza`, `casa`, `planta`, `arbol`, `moneda` (de canto, `.gira(ang)`; `cara: '1 €'` le pone el valor en relieve), `caja`, `mesa`, `estanteria()` con `.torcer(u)`, `sillon`, `bombilla` |
| `interfaz.js` | pantallas | `pantallaViva(w, h, dibuja)` y `ui.fondo / tarjeta / texto / lineas / boton / progreso / interruptor / avatar / mensaje / codigo / grafica / hecho / barra` |
| `diagramas.js` | explicar | `flecha().set(u)`, `columnas(valores).set(t, t0)` y `puntas()`, `anillo().set(u)`, `camino(puntos).set(t)` y `posicion(u)`, `separar(grupo, u)`, `peana()` |
| `efectos.js` | lo que pasa | `estallido().update(t, t0)`, `onda().update(t, t0)`, `burbujas({ material }).update(t)` (dentro de un vaso, `material: mat.perla()`) |
| `rotulos.js` | encima (2D) | `etiqueta`, `rotulo`, `globo`, `numero` |
| `camara.js` | cámara | `camara(fov)`, `pon`, `orbita`, `llega`, `ruta`, `golpe`, `empuje`, `enfoque`, `distanciaCabe`, `distanciaPara`, `aPantalla` |
| `anim.js` | tiempo | `colaLarga`, `muelle`, `caida`, `aplastar`, `brota`, `respira`, `brinco` y `saltos` (de un sitio a otro en parábola), `rodar`, `kf`, `range`, `smooth`, `rng(semilla)` |
| `main.js` | render y acabado | no se toca en un vídeo |

## 5. Cómo se dibuja algo nuevo

El kit no tiene casi nada de ningún tema, y está bien: cualquier cosa se hace igual. Ejemplos de cosas distintas: un
cubito de hielo, una hucha, un cohete, un cepillo de dientes, un camión de reparto, una nube de datos, un tenedor.

1. **Redúcelo a su silueta de niño.** ¿Qué tres formas lo explican? Un cohete: una gota de pie (`gota`, punta 2,5),
   dos aletas de almohada (`cajaBlanda` finas) y una ventana de bola (`esfera` achatada de `cromo`). Una hucha: una
   cápsula tumbada, cuatro pastillas de patas y una pastilla de hocico. Un tenedor: una placa blanda con su silueta
   (`placaBlanda(silueta([...]))`). Si necesitas más de cinco piezas, sobra detalle.
2. **Engórdalo.** Todo el doble de gordo de lo que sería de verdad: radios de borde de al menos el 20 % del lado,
   grosores mínimos de 0,08 unidades, ninguna arista. Un cubito de hielo es `cajaBlanda(0.8, 0.8, 0.8, 0.22,
   mat.hielo())`, no un cubo (y nunca de `vidrio` si va dentro de un vaso o de agua: no se vería).
3. **Dale un material por pieza y un color de la paleta.** Lo importante en gominola chicle; el resto en pastel,
   plástico o satinado. El cromo, solo si es un acento.
4. **Ponlo en su sitio.** `grupo(...)` + `apoyar()` (la base en `y = 0`), `sombras(g)` y un `contacto(r)` debajo. Si es
   pequeño (una moneda, un tenedor), súbelo a una `peana()` o acércale la cámara (`distanciaPara`), nunca lo dejes
   diminuto.
5. **Haz que llegue blando.** Que caiga (`caida()` + `aplastar()` en un grupo, o `hacerGelatina()` + `gelatina()` en una
   pieza suelta), que brote (`brota()`), que bote cuando lo toca algo (`muelle()`), que respire cuando está quieto
   (`respira()`), que salte de un sitio a otro (`brinco()`, `saltos()`), que ruede (`rodar()`). Lo rígido no existe en
   este look. En piezas anchas y bajas (una tecla, un cojín, una balda) usa `hacerGelatina(m, alto, { abomba: 0.2 })`
   y s pequeños (-0,15): con el abombado normal se salen por los lados.
6. **Si es plano** (un logo inventado, una señal, un símbolo, un mapa simple, una hoja), dibuja su silueta en un lienzo
   2D y pásala a `hinchar((g, w, h) => { ... }, { px: [512, 512], ancho: 1 })`: sale un globo de gominola con borde
   nítido. Trazos de al menos 40 px en un lienzo de 512; huecos de al menos 30 px.
7. **Si es una pantalla** (una app, un panel, un terminal), es un `movil()` o un `monitor()` con una `pantallaViva`
   dibujada con `ui`: tarjetas blancas redondas, texto ciruela, un botón chicle. Lo que cambia se redibuja desde t.
8. **Si es una cantidad**, la cifra va hinchada (`letras('3 €')`) y cae en su palabra; si la voz dice un número
   largo («trescientos sesenta y cinco»), NO caen las cifras una a una (se lee «3», luego «36»): es un contador
   (`cifraViva` + `cuenta`) que sube sin saltos desde la palabra que lo trae y llega justo en la última («cinco»), con
   su símbolo («365 €»), y lo que cuenta (monedas, cajas) crece a la vez (la pieza k sale cuando el contador pasa por
   su valor). Una cantidad pequeña y concreta («un euro») es su objeto grande y legible (`moneda({ cara: '1 €' })`); una comparación son
   `columnas()`; una parte de un todo, un `anillo()`; un montón, varias monedas o un `campo()` pequeño.
9. **Si es un proceso**, un `camino()` de peanas con un `numero()` encima de cada una, algo que va de una a otra
   (`posicion(u)` va a ras de suelo; para que salte, `saltos(t, puntos, tiempos)`) y `flecha()` entre pasos. Lo que
   avanza tiene que ser una COSA que se reconozca (una hoja, un paquete, una carpeta), no una bola: una bola y unos
   discos no cuentan nada sin subtítulo. Un paquete que viaja, una gota que se evapora, un dato
   que pasa de un móvil a otro: lo mismo.
10. **Si es algo que cambia** (se tuerce, se rompe, se llena, se ordena), el cambio se VE en la cosa en su palabra:
    la estantería se tuerce en «torcido» (`estanteria().torcer(u)`), las hojas se apilan en «ordena». Lo que dice la
    voz y lo que pasa en la imagen tienen que ser lo mismo.
11. **Si es algo por dentro**, haz las capas como hijos de un grupo y ábrelas con `separar(grupo, u)`.
12. **Míralo** con `node motor/ver.mjs <proyecto> <segundo>` y compáralo con `muestras.jpg`: si no parece de la misma
    caja de golosinas (mismo brillo, mismo grosor, misma paleta), vuelve al paso 2.

Si la pieza te sale bien y sirve para cualquier tema (no solo el tuyo), puede pasar al kit con su muestra en
`muestras/piezas.js`. Si es de un tema, se queda en tu proyecto.

## 6. Los subtítulos

`subtitulos.mjs`: Nunito 900 de 90 px en ciruela `#4A2E4E` con un contorno claro de 16 px y halo, abajo y centrados
(centro en y 1316, de x 140 a 940: fuera de la columna de Instagram; dos líneas como mucho, de y 1205 a 1430).

- **Bloques de 2 a 4 palabras** (24 letras como mucho), sin pasar de una frase a otra y cortando en la puntuación. Un
  bloque de una sola palabra se junta con el de al lado si cabe; solo queda suelta una palabra larga al final de frase.
- **Las palabras cortas** («y», «el», «en el», «un», las de dos letras) van pegadas a la siguiente y salen CON ella,
  cuando la voz dice esa siguiente. Nunca hay una corta sola en pantalla, y nada sale antes de decirse: la corta sale
  unas décimas tarde (no se nota); una palabra larga adelantada sí se nota.
- **Sincronía:** cada unidad sale en el inicio de su palabra con un anticipo de 0,03 s (nunca más de 0,08).
- Cada palabra sale opaca desde su primer fotograma con un botecito de gominola (se estira un 12 % desde su base y
  vuelve; sin fundido). La palabra clave de la frase va en una pastilla rosa chicle opaca (1,3 veces la letra de alto)
  con borde claro y borde ciruela, letra blanca y un brillo arriba. Lo importante del plano vive entre y 300 y 1200.
- `franja = null` a propósito: la comprobación de `revisar.mjs` («subtítulo sobre fondo casi blanco») es para
  subtítulos blancos. Los de caramelo son oscuros con contorno y se leen sobre el pastel claro y sobre lo saturado.
- Aun así, detrás de la franja de subtítulos no pongas lo más contrastado del plano (una cifra chicle, una pantalla):
  ahí va el suelo, el campo o algo desenfocado.

## 7. Lo que no puede faltar

- El estudio pastel con su curva sin esquinas y la luz baja (nada quemado a blanco).
- Un solo vivo por plano y es lo que importa.
- La palabra o la cifra clave hinchada en 3D, que llega cayendo y botando en su palabra de la voz.
- Algo que se aplasta y vuelve en cada frase; algo que se mueve siempre (nada quieto más de 1,5 s).
- Sombra blanda y sombra de contacto bajo todo lo apoyado; oclusión puesta.
- Poca profundidad de campo; cámara de cola larga; golpe cuando algo cae.
- La cosa principal llena media pantalla cuando se nombra, entre y 300 y 1220, a 60 px de los bordes (apartado 3,
  Cámara: distancia por el ancho, mira en el centro, apilar).
- Lo que dice la voz se ve: si la frase dice que algo se tuerce, se ordena o se llena, pasa en la cosa y en su palabra.
- El primer fotograma ya tiene la cosa en cuadro; ninguna pieza grande en nube sobre el estudio.
- Un suelo elegido para el tema (liso, baldosas, placa o clones), no el campo de clones por costumbre.

## 8. Lo que ya ha fallado

- **Todo lechoso y sin forma.** Con la caja de luz a 3 y el hemisferio a 0,85 el suelo pasaba de 1 y se quemaba; y el
  brillo (bloom) con umbral 0,9 hacía brillar el fondo entero. Arreglo: caja 1,5, hemisferio 0,4, ciclorama con
  `emissive` 0,22 y color 0,86, umbral del brillo 1,02. Si vuelve a pasar, baja luz, no subas contraste.
- **Una raya recta en el suelo de cápsulas.** Era el borde del cuadrado de la sombra (las cápsulas de dentro se dan
  sombra unas a otras y las de fuera no). Arreglo: la sombra cubre 12 × `tam` por defecto (`sombra` en makeStage).
- **Rectángulos claros alrededor de las letras.** La oclusión y el desenfoque repintan la escena sin transparencias y
  veían los planos de las sombras de contacto. Arreglo: lo que no escribe profundidad se esconde en esas pasadas
  (`main.js`) y lo hinchado solo tiene triángulos donde hay dibujo.
- **El borde del campo a la vista.** El campo acababa delante de la cámara y se veía el canto lila. Arreglo:
  `delante` mayor que la distancia de la cámara.
- **Palabras más anchas que el cuadro.** Cuatro letras de 1,1 no caben a 9,6 unidades con fov 26 (se ven 2,5 de
  ancho). Calcula con `distanciaPara` o mide con `L.ancho`: el ancho visible es 0,26 × la distancia con fov 26.
- **Cifras cortadas y metidas en la franja de Instagram.** Distancias «razonables» (9 a 11) con fov 26 dejaban el «1 €»
  y el «365» cortados por los lados, y lo que caía desde muy alto se paraba por encima de y 270. Arreglo: distancia
  con `distanciaCabe`, caídas cortas (alto 2 a 2,5) y comprobar la hoja con `ver.mjs`.
- **El cubito invisible.** Un cubito de `vidrio` dentro de un vaso de `vidrio` con agua de `vidrio` no se veía. Arreglo:
  `mat.hielo()` y `mat.liquido()`, opacos, dentro; el vidrio solo fuera.
- **La tecla que se salía por los lados.** `hacerGelatina` con su abombado normal y s de -0,3 sobre una caja ancha.
  Arreglo: `{ abomba: 0.2 }` y s de -0,15 (`tecla()` ya lo trae).
- **Subtítulos marcados como ilegibles.** La puerta medía el fondo como si fueran blancos. Arreglo: `franja = null`
  (se leen con contorno). Y la palabra clave salía medio transparente en su primer fotograma sobre el campo de bolas:
  ahora sale opaca y con borde.
- **Discos y bolas que no dicen nada.** Un proceso hecho con peanas y una bola no se entendía sin subtítulo. Arreglo:
  lo que avanza o se ordena es una cosa reconocible (hojas, carpetas, paquetes).
- **La mitad de abajo vacía.** Con la mira en la base de las cosas y el estudio liso, de y 1100 a 1920 no había nada.
  Arreglo: mira en el centro de la cosa, algo en primer término abajo (campo, piezas desenfocadas) y planos más cerca.
- **El cubito que parecía una nube de azúcar.** `mat.hielo()` era un blanco opaco y mate: sin subtítulo no se leía
  como hielo. Arreglo: el hielo tiene núcleo cielo, cantos claros y velos de aire (shader propio). Si haces otro
  material con shader, `hacerGelatina` y `hinchar` ya lo conservan.
- **Burbujas invisibles dentro de un vaso.** `burbujas()` es de vidrio: dentro de otro vidrio no se ve. Arreglo:
  `burbujas({ material: mat.perla() })`.
- **Un terminal lavado.** Monitor nube y pantalla clara sobre el estudio claro: todo blanco rosado, sin forma, y el
  texto pequeño y rosa claro. Arreglo: carcasa lila, pantalla oscura, letra clara de 90 px en la textura, cámara que
  no deje la pantalla más pequeña que el 60 % del ancho, y nada encima de y 300 (ni una etiqueta de ventana).
- **La tecla de intro derretida.** El símbolo era un globo gordo de gominola tumbado y, visto de lado y desenfocado,
  parecía una mancha con estela. Arreglo: relieve bajo de plástico (`grosor` 0,45), centrado en la cara de arriba, y la
  tecla vista desde arriba y enfocada.
- **El mismo campo de clones en tres de cuatro vídeos.** Daba sensación de plantilla. Arreglo: un suelo por tema
  (apartado 3, Fondos) y el campo reservado para cuando sorprende.
- **Arranque vacío y clip quieto.** Una persona sola a un lado y media pantalla vacía hasta que caía la primera pieza;
  luego, nada hasta el final. Arreglo: el montón ya en cuadro, la persona entrando, cada pieza salta a su sitio
  (`brinco()`), el suelo hace onda con cada golpe y la cámara no para.
- **Una cifra que cae por encima de otras piezas.** En picado, el «5» que caía desde 1,5 de alto cruzaba las pilas de
  monedas en la pantalla y se leía «36» con un 5 flotando. Arreglo: en picado, caídas cortas (0,5) o que la cifra
  brote (`brota()`) en su sitio.
- **Un estudio menta** rompía la familia con los demás vídeos: el rosa lila es la firma (apartado 3).
- **Un cromo gris.** Sin cosas oscuras que reflejar, el espejo es un gris plano: el entorno lleva una bandera ciruela.
- **Subtítulos pequeños, sueltos y adelantados.** A 76 px y saliendo palabra a palabra, la hoja enseñaba «y», «el» o
  «En» solos, se leían pequeños y la voz iba una palabra por detrás. Arreglo (en `subtitulos.mjs`, para todos los
  vídeos): 90 px, bloques de 2 a 4 palabras, las cortas pegadas a la siguiente y anticipo de 0,03 s.
- **Un contador a trozos.** El «3», el «6» y el «5» caían cada uno en su palabra: mientras se decía «trescientos
  sesenta y cinco» se leía «3» y luego «36». Arreglo: `cifraViva` + `cuenta` en el kit (sube de 1 a 365 sin saltos y
  llega en «cinco»), con su «€», y las monedas crecen al mismo ritmo.
- **Un «1 €» que no se entendía.** Las letras hinchadas sobre un suelo de bolitas no decían «una moneda». Arreglo:
  `moneda({ cara: '1 €' })` en el kit: una moneda grande de caramelo con su valor en relieve, de frente.
- **Un hielo quieto que no flotaba.** Un vaso alto visto de lado escondía el cubito tras el borde; luego, un estanque
  donde casi nada se movía (movimiento medio 6,6). Arreglo: vaso ancho y bajo visto un poco desde arriba (el cubito
  asoma un tercio), un molde que se llena hasta un borde marcado, el agua que se congela (`helada`) y crece por encima
  del borde, y la cámara que no para. El hielo lleva grietas y aristas (radio 0,14).
- **Un plano que se salía por un lado y se quedaba vacío abajo.** En vertical manda el ancho: carpetas y hojas en fila
  sobre una mesa en picado llenaban el ancho y solo una franja del alto, y la cámara en ángulo las sacaba por la
  derecha. Arreglo: apilar en el alto (detrás la pantalla del programa, en medio las carpetas, delante las hojas), la
  mesa hasta pasar los subtítulos, la cámara casi de frente y todo dentro de x 60 a 950.
- **Una cámara con cola larga en un plano que crece.** El contador arrancaba con la cámara ya lejos y el «1 €» solo y
  pequeño. Arreglo: cuando el plano se abre a la vez que algo crece, la cámara va al ritmo de lo que crece (`smooth`),
  no con `colaLarga`.

## 9. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0.3-5.5 --fps 2 --ancho 270`: la hoja del clip. Mira primero eso.
- `node motor/ver.mjs <proyecto> 2.4 --ancho 540`: un fotograma para el brillo, el borde de lo hinchado y la sombra.
- `node motor/revisar.mjs <proyecto>`: las hojas de frases y cortes y los avisos (subtítulos que no se leen, cosas
  tapadas).
- `node estilos/caramelo/muestras.mjs --solo "<pieza>"` para ver una pieza del kit en grande.
- Qué mirar: ¿hay un solo vivo?, ¿se quema algo?, ¿se ve el borde del campo o una raya?, ¿la cosa llena media
  pantalla?, ¿bota lo que cae?, ¿se mueve algo en cada segundo?

## 10. Cuando el motor no tiene lo que necesitas

- **Falta una cosa:** constrúyela con el apartado 5 en el `src/` de tu proyecto (un archivo propio, por ejemplo
  `src/cosas.js`). No hace falta tocar el kit.
- **Falta una forma base** (un muelle, un engranaje, una espiral): `churro()` con los puntos de la curva, `torno()`
  con un perfil, o `hinchar()` con la silueta; si sigue sin salir, geometría de three.js con un material del kit y
  bordes redondos (`RoundedBoxGeometry`, `CapsuleGeometry`, `LatheGeometry`).
- **Falta un material** (pelo, tela con dibujo, papel): no lo hay a propósito; usa satinado o gominola del color.
  Si de verdad hace falta una textura, que sea un lienzo 2D de colores lisos, nunca una foto.
- **Falta un sitio** (una calle, el espacio, el mar): no hay sitios; se sugiere con objetos en el estudio (un camino
  de peanas, tres casas, burbujas de vidrio, un campo de bolas cielo como agua). Si el tema pide un sitio de verdad,
  este no es su look (mira `look.json`, `no_para`).
- **Falta una animación:** se escribe desde t con `colaLarga`, `muelle`, `kf` y `rng(semilla)`. Nunca `Math.random`
  ni nada que se guarde de un fotograma al siguiente.
- **Algo del render** (la luz, el acabado, el tamaño): no se cambia `main.js` en un vídeo; si hace falta para todos, se
  propone en el kit con su muestra y se vuelve a pasar la puerta.

## Goma elástica con pivote central

Para una esfera de radio 0,5 llama a reboteApoyado(esfera, t, 1, { altura: 0.5, piso: 0 }).
La altura es la distancia sin escala del pivote a la base. Si el pivote está en los pies, usa cero.
La función usa el tiempo absoluto, compensa la escala horizontal y no desplaza el plano de apoyo.
Coloca la sombra de contacto con la altura devuelta. Comprueba el instante de contacto y el reposo final.
