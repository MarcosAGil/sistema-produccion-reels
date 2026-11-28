# Neón

## 1. Qué es

```
┌──────────────────────┐
│  (pared casi negra)  │  la pared de una calle de noche, apenas insinuada: ladrillo, azulejo, persiana...
│   TUBOS DE SUBTÍTULO │  y 360-440: los subtítulos, también de tubo
│  ┌────────────────┐  │
│  │  (la cosa, de  │  │  la cosa principal: un letrero de tubo grueso, encendido, del tamaño de media pantalla,
│  │   tubo, en su  │  │  a menudo sobre un tablero pintado del color hondo de su tubo
│  │   tablero)     │  │
│  │    RÓTULO      │  │  la palabra, también de tubo (mayúsculas)
│  └────────────────┘  │
│~~~ suelo mojado ~~~~~│  y 1440 en adelante: asfalto y charcos con el reflejo de lo de arriba
└──────────────────────┘
```

Letreros de neón de verdad en una calle mojada de noche. Todo lo que se enseña (una persona, una taza, una cifra, una
palabra, una flecha) es un **tubo de vidrio doblado**: grueso (15 px), con la columna de gas del color, un núcleo casi
blanco, el brillo del vidrio arriba, una pinza oscura cada 170 px y un **electrodo negro en cada punta**. Los tubos
**arrancan con dos destellos**, echan su luz sobre la pared casi negra que tienen detrás (el ladrillo coge el color) y se
reflejan en el suelo mojado. Llueve un poco. Lo que no es tubo casi no se ve.

Sale de una referencia leída como tipo de imagen («letreros de neón de calle de noche con lluvia»), solo como inspiración
visual: no se ha copiado ni código, ni recursos, ni personajes, ni letreros. Las letras de tubo están dibujadas aquí.

**No es «lineas»** (trazo fino color hueso, sin luz) **ni «synthwave»** (rejilla, sol, cromo y cinta VHS): aquí manda el
tubo grueso con su halo, sus electrodos, la pared que se ilumina y el charco.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Es una escena de canvas 2D (`"tipo":
"escena"`): `node motor/nuevo.mjs "<la idea>" --estilo neon` copia `estilos/neon/motor/` a `video/escena/` del proyecto
(`index.html`, `escena.json`, `fonts/` y `src/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo. Los planos
van en `src/shots.js`; el kit, en los demás archivos de `src/`, no se toca en un vídeo.

- Los subtítulos los pone la carpeta con `estilos/neon/subtitulos.mjs` (`"subtitulos": "neon"`). La escena no dibuja
  ninguno.
- `ver.mjs`, `revisar.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `--borrador`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const f2 = v.frase(2);
export const T = { corte: f2.inicio - 0.22, clave: f2.t('palabra') - 0.22 };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {          // g: el contexto 2D; lt: el segundo en el plano; T0: lo que dura; t: el del vídeo
  const c = K.deriva(lt, T0, K.cam(540, 980, 0.95), K.cam(540, 960, 1.1));
  K.conCamara(g, c, (g) => {
    K.calle(g, t, { tipo: 'azulejo', suelo: 1480 });                     // pared + suelo mojado + lluvia
    K.tablero(g, 140, 600, 800, 700, { color: K.GAS.rosa });
    K.taza(g, 540, 900, 520, { t, color: K.GAS.blanco });                 // la cosa, encendida desde el fotograma 0
    K.rotulo(g, 'CAFÉ', 540, 1200, { tam: 130, color: K.GAS.rosa, t, t0: T.clave, cada: 0.05 });
  });
}
export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio, tr: 'apagon' },
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta el fotograma en `g`. Todo (pared incluida) va dentro de `K.conCamara(g, c, fn)`: la
  pared se mueve con la cámara. La luz (halo, pared iluminada, reflejo, lluvia, viñeta, grano) la pone `main.js` después
  de cada plano: no se llama.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla (`K.azar(7)`, `K.al(k)`).
- **Transiciones** (`tr` en el plano de antes): sin `tr`, corte; `'apagon'` (lo propio del neón: un instante a oscuras
  y lo nuevo arranca); `'fundido'` (0,3 s); `'sigue'` (el mismo sitio partido en dos).
- La plantilla que se copia (`motor/src/shots.js`) es un solo plano neutro y comentado: se borra y se escriben los del
  vídeo.

## 3. El lenguaje visual

### Paleta y luz

| Nombre | Color | Para |
|---|---|---|
| `LOOK.fondo` | #07080b | lo que hay detrás de todo |
| paredes | ladrillo #22170f, azulejo #121b24, persiana #16191e, revoque #19171a, liso #0e0f12 | el sitio: casi negro, solo se ve donde llega la luz |
| `GAS.rosa` | #ff3d9e | el color de la casa (`LOOK.acento`) |
| `GAS.cian` | #1ff2d9 | el frío (`LOOK.acento2`) |
| `GAS.ambar` | #ffb02e | lo que se resalta: cifras, la clave, lo que importa |
| `GAS.violeta` | #a45bff | un tercer color |
| `GAS.rojo` | #ff3a14 | neón de verdad (rojo anaranjado): bares, peligro, «no» |
| `GAS.azul` | #3d75ff | argón: pantallas, frío, técnica |
| `GAS.blanco` | #fff1dc | blanco cálido: texto de interfaz, objetos neutros |
| `GAS.verde` | #5cff8a | solo para «sí», «hecho», «bien» |

- **Un color por cosa**, y la cosa lo conserva en todo el vídeo (la persona cian es cian en todos los planos).
- **Dos colores por plano, tres como mucho.** Frío contra cálido se lee mejor (cian contra rosa, azul contra ámbar).
- **Los valores:** núcleo del tubo > halo > pared iluminada > pared sin luz > cielo. Nada pintado es más claro que un
  tubo encendido.
- **Los tableros** son la versión honda y apagada del color de su tubo (`K.hondo(color)`): azul marino, burdeos,
  berenjena, verde botella.
- La luz la calcula `luz.js`: la capa de luz (a media resolución) se difumina a 26 y 70 px, se multiplica por lo que
  hay pintado detrás (brillo ×4,2) y se suma; halo apretado (5 px, 0,62) y ancho (18 px, 0,42); viñeta 0,55; grano 0,06.

### Trazo y materiales

- **El tubo** (`K.tubo`): grueso `LOOK.tubo` = 15 px del mundo (escala con la cámara: es un objeto). Por dentro: el gas
  al 0,94 del grueso, el núcleo (el gas con un 60 % de blanco) al 0,52, un hilo blanco al 0,2 y el brillo del vidrio
  arriba. Apagado se sigue viendo: cristal gris lechoso.
- **Electrodos:** un capuchón oscuro de 0,62 del grueso en cada punta, y la punta pintada de negro 1,5 gruesos. Es lo que
  dice «esto es un letrero de verdad». Un tubo cerrado tiene los dos juntos (abajo).
- **Apoyos:** una pinza oscura cada 170 px. **Sombra:** el tubo deja su sombra en el tablero (abajo a la derecha).
- **Esquinas dobladas**, nunca vivas: `T.poli` las dobla con un radio de 12 px; `T.rect` con 18.
- **Grosores:** cosa principal 15 px; detalles 0,5 a 0,65 del grueso; letras 0,105 de su alto (6 px como poco).
- **Texturas:** la pared (ladrillo, azulejo, revoque, persiana o lisa), el tablero con pintura gastada y tornillos, el
  asfalto con grava y los charcos. Todas con semilla.

### Letra

- **Los rótulos son tubo** (`K.rotulo`, `glifos.js`): mayúsculas de palo, de grosor único, con rectas y medias
  circunferencias, dibujadas aquí desde cero. Tienen Ñ, tildes, Ü, Ç, cifras, € y % y los signos de un letrero.
  No hay minúsculas: todo se escribe en mayúsculas.
- Alto de las mayúsculas: 60 px como poco (se lee en un móvil), 90 a 140 para una palabra, 180 a 260 para una cifra.
- **Letra pintada** (`K.pintado`, Nunito 800, OFL): solo donde en la calle habría pintura (una placa, un horario, un
  número de portal). No luce: va apagada (alfa 0,7).

### Composición

- La cosa principal llena media pantalla, entre y 510 y 1440 y de x 60 a 950. El suelo mojado empieza en y 1440-1500:
  lo que tapa Instagram enseña el reflejo, no nada importante.
- Mucho negro alrededor: el 60-70 % del encuadre es pared en penumbra. Una cosa, un rótulo, como mucho tres letreros.
- Un letrero puede ir sobre su tablero (cosas, rótulos, interfaz) o suelto en la pared (personas, flechas grandes).

### Cámara y montaje

- La pared, el tablero y los tubos **nunca se mueven**: se mueve la cámara. Todo plano empuja o deriva un 10-20 %
  (`K.deriva`).
- Movimientos del neón: empuje lento hacia una figura (atención); barrido de látigo por la fachada (`K.latigo`, «allí»);
  bajar hasta el charco (`K.cam(540, 1500, 1.6)`: la ciudad doblada); subir del reflejo al letrero (una revelación);
  alejarse a ver toda la pared (todo a la vez).
- **Transiciones:** el corte con `'apagon'` (el plano de antes se apaga, el nuevo arranca), el corte seco, o el
  mismo letrero que cambia de tubos. Los fundidos, poco.

### Cómo se mueve (lo propio del look)

- **Arrancar** (`K.arranque(t, t0)`, `K.encendido`): 100 % 50 ms, oscuro 70 ms, 70 %, oscuro, y sube en 0,1 s (0,34 s).
  Cada cosa nueva entra así, en su palabra. Un rótulo letra a letra: `cada: 0.05`.
- **Cambiar, no deformar.** Una persona o una cosa no se desliza ni se estira: CAMBIA de pose o de dibujo de golpe, cada
  0,2-0,5 s (`K.toca(t, 0.25, 2)`, `K.anda(t)`). Dos dibujos de una cosa que se alternan son un antes y un después, un
  latido, un ala que bate.
- **La luz que corre** (`corre` de 0 a 1): una cosa cobra vida de un electrodo al otro. **Persigue** (`persigue`): la luz
  salta a trozos hacia la punta de una flecha, por un borde o por una cinta: dirección y avance.
- **Romperse y acabarse** (`K.muere`): fogonazo blanco, se queda pálido (lavanda) y se apaga a tramos. Lo que se apila
  (niveles de una barra, columnas) se enciende o se apaga nivel a nivel.
- **Averiado** (`K.falla`): una letra que parpadea de vez en cuando. Una sola, y nunca la que hay que leer.
- El zumbido de la red (±3 %) está en todo lo que luce; la lluvia cae siempre (0,5).

### Personas y objetos

- **Personas** (`K.persona`): de frente, como figura de letrero: el cuerpo es UN tubo de contorno (sale de cápsulas
  juntadas con `contorno`) y la cabeza otro círculo; la cara, tres tubos finos rosas (dos ojos, la boca). Pelo `corto`,
  `largo` o `mono` para distinguir a dos. Diez poses en `K.POSES` (de pie, saluda, celebra, señala, anda1, anda2,
  sostiene, piensa, jarras, agachada); una nueva se escribe con cuatro pares de ángulos. Alto: de 700 a 1000 px.
- **Objetos:** silueta de formas base en un tubo (`K.silueta`) y dos o tres detalles en tubos finos sueltos. De frente
  o, si es una caja, en tres cuartos con tubos rectos (`K.caja`).

### No igualado

- La referencia se ve en apaisado y con letreros reales en chino; aquí todo va en vertical, en castellano y en
  mayúsculas latinas de tubo dibujadas a mano.
- No hay refracción ni relieve de ladrillo calculado: la luz sobre la pared es un difuminado que se multiplica por la
  textura (se parece de lejos; de muy cerca, menos).
- Las figuras son de frente con cápsulas, no siluetas de animal en movimiento: se leen mejor en un móvil y valen para
  cualquier tema.
- Sin sonido ni música (el look solo dibuja los planos).

## 4. Las piezas

Todas están en `muestras.jpg` con su nombre. Un solo import: `import * as K from './kit.js'`.

| Ingrediente | Piezas (archivo) |
|---|---|
| Números y colores | `LOOK`, `GAS`, `hondo(color)` (base.js) |
| Tiempos y azar | `avance`, `salta`, `flota`, `pulso`, `escalon`, `toca`, `curva.*`, `azar`, `al` (base.js) |
| Cámara | `cam`, `deriva`, `entre`, `latigo`, `sacude`, `conCamara`, `aPantalla` (base.js) |
| Geometría | `T.linea`, `T.poli`, `T.curva`, `T.arco`, `T.circulo`, `T.elipse`, `T.rect`, `T.onda`, `T.zigzag`, `T.espiral`, `T.estrella`, `T.mueve`, `T.junta`, `largo`, `trozo`, `enTramo`, `limites` (trazos.js) |
| El material | `tubo(g, dibujo, o)` con `encendido`, `u`, `corre`, `desde`, `persigue`, `palido`, `destello`, `hueco`; `mide` (tubo.js) |
| La luz | `arranque`, `encendido`, `apaga`, `zumbido`, `falla`, `muere`, `foco` (una luz suelta), `emite` (luz.js) |
| Fondos | `calle`, `pared` (5 tipos), `tablero`, `ventana`, `bajante`, `cable`, `suelo`, `lluvia` (fondo.js) |
| Texto y cifras | `rotulo`, `cifra` (cuenta cambiando dígitos), `formatea`, `pintado`, `anchoRotulo`, `tamQueCabe` (letras.js) |
| Personas | `persona`, `POSES`, `cuerpo`, `anda` (figuras.js) |
| Cosas | `contorno`, `silueta`; modelos `casa`, `taza`, `caja`, `moneda`, `corazon`, `bombilla`, `reloj` (figuras.js) |
| Interfaz, datos, procesos | `pantalla` (móvil o monitor), `lineas`, `boton`, `cursor`, `barra`, `grafica`, `flecha`, `nodo`, `marca` (interfaz.js) |

## 5. Cómo se dibuja algo nuevo

Lo que el kit no tiene (una bicicleta, un frigorífico, un diente, un avión, un tenedor, una planta, un candado) se hace
siempre igual:

1. **Busca su silueta de frente** (o de perfil si se reconoce mejor: una bicicleta, un avión). Piensa en 2 a 5 formas
   base: círculos `{ c }`, cápsulas `{ s }`, cajas con esquinas `{ b }`, polígonos `{ p }`, aros `{ a }`; los agujeros,
   con `{ menos: true }`. Un frigorífico: una caja alta. Un candado: una caja y un aro con la mitad de abajo tapada.
   Un diente: una elipse y dos cápsulas abajo. Un avión: una cápsula larga, un polígono de alas y otro de cola.
2. **Hazla un tubo:** `K.silueta(g, formas, { color, suave })`. `suave` (px) redondea las uniones: 6-10 para cosas
   duras, 20-30 para cosas blandas. El contorno sale cerrado con los electrodos abajo (o donde digas con `abre`).
3. **Añade 2 o 3 detalles en tubos finos** (`grosor: K.LOOK.tubo * 0.6`) y, si hace falta, de otro color: la puerta del
   frigorífico (`T.linea`), los radios de una rueda (`T.linea` desde el centro), el ojo de la cerradura (`T.circulo`).
   Nunca rellenos: en neón solo luce el tubo.
4. **Tamaño:** que llene media pantalla (400-700 px de alto). El grueso no se toca: si la cosa es pequeña, se acerca la
   cámara.
5. **Que entre como neón:** en su palabra, con `encendido: K.encendido(t, T.palabra)`; o cobrando vida con `corre:
   K.avance(t, T.palabra, 0.6)`. Si se mueve, que **cambie** entre dos dibujos (`K.toca`), no que se deslice.
6. **Ponla en su sitio:** sobre un tablero de su color hondo si es un objeto o un rótulo; suelta en la pared si es una
   persona o algo grande. Suelo mojado debajo.
7. **Mírala** con `ver.mjs` (apartado 8): que se reconozca sin el rótulo, que tenga sus electrodos y que su halo no la
   empaste (si se empasta, más separación o `K.cuadro.halo = 0.7` en ese plano).

Más ejemplos de traducción, de temas que no se parecen:
- **Cifras** (ahorro, récord, precio): `K.cifra(g, 365, 540, 900, { desde: 0, p: K.avance(t, T.clave, 1.2), despues:
  ' €' })` sobre un tablero ámbar; los dígitos cambian, no se deslizan.
- **Un proceso** (un paquete que viaja, una receta, un trámite): `K.nodo` por paso y `K.flecha(..., { persigue: true, t
  })` entre ellos; cada nodo arranca cuando la voz lo nombra.
- **Software** (un terminal, una app): `K.pantalla` azul o blanca, `K.rotulo` verde alineado a la izquierda para lo que
  se escribe, `K.lineas` que se encienden de una en una, `K.cursor`.
- **Un mecanismo** (por qué flota el hielo, cómo calienta un horno): dos dibujos del mismo objeto que se alternan
  (antes/después), y flechas que corren para lo que se mueve (el calor, el agua).
- **Una persona que hace algo** (montar un mueble, saludar a un vecino): `K.persona` con la pose de cada momento,
  cambiando de golpe en cada palabra, y el objeto en otro color al lado.
- **Un objeto por dentro** (un móvil, una mochila): el contorno por fuera en blanco y cada capa en un color, que se
  encienden por orden; las capas se separan cambiando de dibujo (pegadas → separadas), sin deslizarse.

## 6. Los subtítulos

`estilos/neon/subtitulos.mjs`: también son tubo, con las mismas letras (glifos.js). De 1 a 3 palabras (16 letras como
mucho), en mayúsculas, blanco cálido #fff1dc con halo rosa #ff3d9e; la palabra clave de la frase, en ámbar #ffb02e.
Alto 62 px (40 como poco si no cabe), centrados en y 400 (entre 318 y 482), con una sombra oscura detrás que los separa
de cualquier fondo. Cada palabra se enciende al decirse con un destello de 80 ms: no parpadean más. En la escena no se
pone nada importante en la franja de y 318 a 482.

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- Tubo grueso con núcleo blanco y halo, **electrodos negros** en las puntas y la pared que se ilumina detrás.
- Una pared o una calle casi negra (nunca negro liso) y, en casi todos los planos, el suelo mojado con su reflejo.
- El arranque de dos destellos cuando entra algo nuevo, en su palabra.
- Un color por cosa, dos o tres por plano.
- La cosa principal llenando media pantalla, dentro de la zona útil (y 510-1440; nada a la derecha de x 950 por debajo
  de y 1050), y algo que luce desde el fotograma 0 de cada plano.
- Todo el texto en tubo y en mayúsculas, con 60 px de alto como poco.

### Lo que ya ha fallado

- **La pared entera iluminada** (blanca y plana) en la primera versión: el «multiply» de la luz sobre la pared se hacía
  sobre un lienzo transparente y no oscurecía nada. Arreglado en `luz.js` (se rellena de negro antes).
- **Arcos de letra a trozos** (el 6, la S, el 9 con esquinas): `glifos.js` usaba el paso en px de los dibujos grandes; las
  letras tienen alto 1 y necesitan un punto cada 6 grados.
- **Tildes que eran puntos:** un tubo muy corto se lo comen los electrodos. Los trazos de menos de 3 gruesos se leen como
  un punto: las tildes miden 0,3 del alto.
- **Dos piezas con el mismo nombre** (`caja` de la geometría y `caja` del objeto): el `export *` las anula las dos sin
  avisar. La de la geometría se llama `limites`.
- **El rótulo encima del mango de la lupa** en la plantilla: el contorno de una cosa y su rótulo necesitan 60 px de aire.
- El blanco (`GAS.blanco`) con mucho tubo junto da mucho halo: para un abecedario o un párrafo, `K.cuadro.halo = 0.7`.
- La pose `agachada` de frente se lee como sentarse en cuclillas, no en una silla: para «sentado», dibuja la silla de
  perfil con `silueta` y la persona de perfil con cápsulas (apartado 5).

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 2`: una hoja con un fotograma cada medio segundo. `ver.mjs <proyecto> 2.4` uno
  solo, grande: ahí se ven los electrodos, los apoyos y si el halo empasta.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo, los cortes y los avisos.
- `node estilos/neon/muestras.mjs`: rehace `muestras.jpg` (todas las piezas); `--solo persona` una pieza en grande.
- Mira sobre todo: que nada pintado brille más que un tubo, que los arranques caigan en su palabra, que dos planos
  seguidos no tengan la misma pared con el mismo encuadre, y que el reflejo no tape nada importante.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base y `K.silueta`, o con `K.T.*` y `K.tubo`: así sale con el
material del look (cristal, núcleo, electrodos, halo, reflejo). Si sirve para otros vídeos, llévalo a
`estilos/neon/motor/src/` en el archivo de su ingrediente (figuras.js para cosas, interfaz.js para pantallas y datos,
fondo.js para sitios), con un comentario de qué es y sus opciones; añade su muestra en `muestras/piezas.js`, rehaz
`muestras.jpg` y apúntalo en el apartado 4. Nunca con nombre de tema.

Huecos que se conocen: no hay minúsculas de tubo, ni sitios con profundidad (una calle en perspectiva), ni figuras de
perfil hechas. Una letra que no existe sale como un hueco: añádela en `glifos.js` sobre la rejilla de alto 1. Si lo que
falta es otra técnica (3D de verdad, refracción del vidrio), se anota aquí como hueco y se pregunta antes de cambiar de
motor.
