# Tipografía

## 1. Qué es

```
┌──────────────────────────┐
│ ──────────────────       │  y 318-482: subtítulos en una tira de papel, alineados a la izquierda
│ y pesa [menos]           │  (un grupo de sentido, sin contador)
│ 01 / 02          t 02.40 │  la fila de marcas técnicas (y 510-545, mono, gris): nada del plano entra ahí
│                          │
│ PALABRA                  │  la palabra o la cifra ES la imagen: Anton condensada, 4 a 6 columnas
│ ▬▬▬▬▬  ───────────────   │  un bloque en señal y un filete o un suelo
│                          │
│ ── nota pequeña          │  contraste de escala: lo enorme al lado de lo diminuto
│ OTRA                     │
└──────────────────────────┘
```

Estilo tipográfico internacional en movimiento. Papel liso `#F2F0EA`, tinta `#111111`, tres grises y **un** color de
señal por vídeo (rojo, naranja, azul o verde). Las palabras y las cifras son la imagen: enormes, condensadas, alineadas
a la izquierda en una rejilla de seis columnas; entran de golpe subiendo desde su línea base, se parten, se borran con
una cuchilla y hacen de estructura (una palabra es un dintel, una cifra llena la pantalla). Lo que no es letra se dice
con barras, filetes, formas geométricas simples y pictogramas mínimos. Nada rebota, nada se funde, nada tiene sombra.

Sale de tres referencias, leídas y no copiadas (sin código ni recursos de ellas): el «swiss motion» (papel, tinta, una
señal, rejilla modular, curva exacta, entradas por recorte, cuchilla), la tipografía cinética de cartel (letra
condensada que golpea, cifra a pantalla completa) y la tipografía arquitectónica (la palabra hace el papel que dice la
frase). Lo que manda aquí es la letra; en `bauhaus` mandan las formas de color: si un plano tuyo se puede contar sin
ninguna palabra grande, no es de este look.

### Lo que este look NO toma de `METODO.md` ni de `guia/dibujar.md`

Este look se hace con los pasos de `METODO.md`, pero algunas de sus reglas de dibujo son las contrarias a las de aquí.
Cuando chocan, manda esta guía, y es a propósito:

| Dicen `METODO.md` o `guia/dibujar.md` | Aquí | Por qué |
|---|---|---|
| «Con color: colores vivos y luz. Nada gris ni apagado» (METODO, apartado 4, regla 5) | papel, tinta, tres grises y **una** señal; el gris es la segunda voz | el color lo pone la señal, en una sola cosa: es lo que hace que se vea a la primera |
| «Con luz y volumen: brillos, sombras, textura, profundidad» (METODO, apartado 6) | sin luz, sin sombra, sin textura; la profundidad es la escala y el gris de detrás | es el lenguaje del cartel suizo: lo plano es el look, no un descuido |
| «Las cosas reales se reconocen a la primera; una forma genérica no se reconoce» (METODO, apartado 4, regla 6) | la cosa se dice con su **palabra** grande; lo que no es letra es un pictograma mínimo o un objeto hecho de marco, rayado y bloque (apartado 5) | la palabra se reconoce antes que cualquier dibujo; el pictograma solo acompaña |
| «Nunca deriva sola» (`guia/dibujar.md`, la cámara) | deriva lineal del 2 al 5 % en todo el plano, y golpes | en un look sin luz ni partículas, la deriva es lo que hace que nada esté quieto |

Todo lo demás de `METODO.md` vale igual: el guion, el gancho, la voz que manda, mirar lo que se dibuja, los cortes.

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son
los `SHOTS` de una copia de su motor de canvas 2D (`estilos/tipografia/motor/`).

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo tipografia` crea el proyecto con `video/escena/` (la copia del motor: 
  `index.html`, `escena.json`, `fonts/` y `src/`). Lo que cambies en `video/escena/src/` es solo de ese vídeo.
- La plantilla que se copia (`src/shots.js`) es neutra: dos planos comentados, uno por frase, con su palabra clave en
  contorno desde el corte, que se llena al decirse, y un filete que crece mientras llega. Enseña el gancho y el ritmo
  del look; se borra y se escriben los planos del vídeo.
- Los subtítulos los dibuja `estilos/tipografia/subtitulos.mjs` (`"subtitulos": "tipografia"` en `look.json`). La
  escena no dibuja ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `PAGINAS=1`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';

K.ponSenal('naranja');                       // UNA señal por vídeo, arriba del archivo
export const DURATION = v.duracion;
const f2 = v.frase(2);
const T = { cifra: v.t('cuarenta'), corte: f2.inicio - 0.22, clave: f2.t('tarde') };

function dato(g, lt, T0, t) {                // g: contexto 2D; lt: segundo en el plano; T0: lo que dura; t: del vídeo
  const c = K.saltos(t, [[0, K.cam(540, 960, 1)], [T.cifra, K.cam(540, 1000, 1.06)]], 0.42, 1 + 0.03 * lt / T0);
  K.papel(g);
  K.conCamara(g, c, (g) => {
    K.rejilla(g, { u: K.recto(t, 0, 0.8) });
    K.cifra(g, K.col(0), 1160, { hasta: 40, despues: '%', ancho: K.cols(4), altoMax: 480, k: K.escalones(t, T.cifra - 0.6, 0.6, 5) });
  });
  K.nota(g, 'de los envíos', K.col(0), 1300, { u: K.avance(t, T.cifra, 0.4) });   // encima, sin cámara
  K.marcas(g, { t, izq: '01 / 03' });
}

export const SHOTS = [
  { nombre: 'dato', start: 0, end: T.corte, dibuja: dato, tr: 'cuchilla' },
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta el fotograma (el lienzo llega limpio, en papel). El mundo va dentro de
  `K.conCamara(g, c, fn)`; las notas y marcas, fuera. `K.aPantalla(c, x, y)` dice dónde cae un punto del mundo.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`.
- **Transiciones (`tr` del plano de antes):** sin `tr`, corte seco; `'cuchilla'` (un filete en señal cruza por el
  centro y lo de antes se aplasta hacia él, 0,36 s); `'barrido'` (una barra de tinta de 28 px baja y deja detrás lo
  nuevo, 0,36 s); `'sigue'`. No hay fundido: este look no funde. La barra del barrido cruza también la franja de los
  subtítulos: está aceptado (la tira del subtítulo va encima y se sigue leyendo). Lo que no se acepta es lo que deja
  detrás: el plano nuevo tiene que enseñar su cosa principal YA en su primer fotograma, con contraste (nada que entre
  desvaído ni un papel casi vacío detrás de la barra).
- `src/main.js` (`window.renderAt`, `SHOT_SPANS`, `ready`, las letras y las transiciones) e `index.html` no se tocan.

## 3. El lenguaje visual

### Paleta y luz

| `LOOK` | Color | Para |
|---|---|---|
| `papel` | `#F2F0EA` | el fondo de todo el vídeo, liso |
| `hoja` | `#FFFFFF` | una hoja encima del papel: el cristal de una pantalla, un documento |
| `tinta` | `#111111` | la letra, las barras, los pictogramas |
| `gris1` | `#E2DFD7` | la rejilla a la vista |
| `gris2` | `#C8C4BA` | la segunda voz: el muro de fondo, el resto de un todo, renglones |
| `gris3` | `#77736B` | las notas y las marcas pequeñas |
| `senal` | rojo `#E30613`, naranja `#FF5A00`, azul `#1F3FFF` o verde `#00A04A` | UNA cosa por fotograma: la que dice la voz |

- La señal se elige por el tema y no cambia en todo el vídeo (`K.ponSenal('azul')`): rojo para lo que sube, alarma o
  se pierde; naranja para lo que se mueve o llega; azul para lo técnico y las pantallas; verde para lo que se ahorra o
  crece. Dos señales en un vídeo es un defecto.
- Cuánta señal: como mucho un 15 % del fotograma, salvo el único plano «excepción» del vídeo (fondo entero en señal con
  `K.papel(g, { color: 'senal' })` y letra en tinta encima: sobreimpresión). Ojo con `cifra`: su unidad (`€`, `%`) va
  en señal; por eso sale al 0,62 del tamaño de la cifra (`unidad`). No la subas a 1 en una cifra de 4 columnas o más:
  pasa del 15 %.
- **Luz:** no hay. Ni degradados, ni sombras, ni brillos, ni viñeta, ni grano. La profundidad la da la escala y la
  segunda voz en gris2 detrás de la tinta.

### Trazo, materiales y textura

- Todo es plano y de esquina viva: rectángulos, barras, círculos y triángulos rellenos. Sin contorno, salvo el aro del
  reloj o un círculo `aro`.
- **Filete** (`LOOK.filete` = 3 px): la línea fina de la rejilla suiza, para separar, subrayar, colgar y cortar. Las
  notas llevan un filete de 2 px encima.
- **Barra** (`LOOK.barra` = 28 px): la línea gruesa, para flechas, tachas, suelos y miembros de los pictogramas.
- Un pictograma tiene un único grosor de miembro: su módulo `s = alto / 8` (piernas 0,82 s, brazos 0,62 s).
- Textura: ninguna. El oficio está en la rejilla a la vista (guías de columna en gris1 de 2 px) y en las marcas
  técnicas pequeñas en mono (`01 / 04`, `t 02.40`, `fig. 06`).

### Letra

Solo letras OFL que ya están en `motor/fonts/`, con su licencia al lado:

| Clase (`o.letra`) | Letra | Tamaño | Para |
|---|---|---|---|
| `grande` (por defecto) | Anton 400, en MAYÚSCULAS, interletraje -1 % | de 260 px a lo que llene: se ajusta con `ancho` | la palabra o la cifra que ES la imagen |
| `rotulo` | Inter Tight 800 (700 si se pide) | de 56 a 96 px, -2 % desde 90 px | frases cortas, rótulos de pasos, filas de una lista |
| `nota` | Inter 500 | 26 px, gris3, filete encima | el pie de una lámina, lo que explica la cifra |
| `mono` | JetBrains Mono 500 | 22 px, gris3 | contadores, coordenadas, nombres de los ejes |

- Todo **alineado a la izquierda** en el borde de una columna (`K.col(n)`), con la alineación óptica hecha (la tinta toca
  la columna, no la caja). Centrar es la excepción.
- **Contraste de escala** en cada plano: algo de 300 a 900 px al lado de algo de 22 a 26 px.
- La palabra grande es una sola palabra (dos como mucho) de la frase: la clave. Las palabras de relleno no se dibujan.
- Una palabra grande mide al menos 4 de las 6 columnas (`ancho: K.cols(4)`), o va de pie (`columna`) a toda la altura.
- **El alto también se mide, no solo el ancho.** Anton es muy alta: una cifra de 3 o 4 dígitos a 5 columnas pasa de
  600 px de alto, y desde una base en y 1160 se mete en la fila de marcas. Toda palabra o cifra grande lleva `altoMax`
  (el hueco que tiene: de la fila de marcas, y 568, a su base, o lo que deje lo de encima) y, si el interletraje se
  anima, `max` (el ancho que no se pasa). El kit achica la letra lo justo.

### Composición

- Rejilla de 6 columnas de 136 px con calles de 24 y márgenes de 72: `K.col(0)` = 72, `K.col(3)` = 552, `K.col(6)` =
  1008 (el borde derecho). `K.cols(n)` es el ancho de n columnas. Línea base de 24 px (`K.enBase(y)`).
- La zona útil va de y 510 a 1440. **Por debajo de y 1050 nada importante pasa de x 940** (lo tapa Instagram): ahí una
  palabra a 6 columnas se queda en `K.cols(5) + 100` como mucho, o se sube. Esto vale también para una persona (con el
  brazo extendido mide 7,8 módulos de ancho: `persona()` devuelve `ancho`) y para un bloque o una consola.
- La fila de y 510 a 545 es de las **marcas técnicas**: lo del plano empieza por debajo de `K.UTIL.yPlano` (568). Una
  rejilla de unidades, una ventana o una cifra que suban ahí tapan las marcas.
- Mucho vacío: el papel sin nada es parte de la maqueta. Una sola cosa grande por plano y una o dos notas.
- Lo que se repite (el muro) va en gris2 y detrás; puede salirse del encuadre. Lo que importa nunca se sale.

### Cámara y montaje

- Cámara 2D (`K.cam(x, y, z, r)`). Se mueve **a golpes** (`K.saltos`): cambia de sitio con la curva exacta
  `cubic-bezier(.7,0,.2,1)` en 0,42 s y **aterriza en su palabra**. Movimientos con sentido: paneo duro de una o dos
  columnas (lo siguiente de un sistema), empuje a un módulo (el detalle), giro de 90 grados y parada (lo mismo leído de
  otra manera), alejarse hasta ver el muro (uno entre muchos).
- Entre golpe y golpe, una **deriva lineal** del 2 al 5 % del zoom en todo el plano (el cuarto argumento de `saltos`):
  así nada está quieto más de 1,5 s.
- **La cámara saca las cosas de la zona útil.** Un empuje de zoom z aleja del centro (540, 960) todo lo que va dentro
  de la cámara: un punto a d px del centro acaba a d × z. Con la deriva y un golpe de 1,05 a la vez, algo en x 900 por
  debajo de y 1050 ya pasa de 940. Reglas: con un empuje total de más del 10 %, lo que va dentro de la cámara se queda
  a la izquierda de `K.col(4)` y entre y 640 y 1320; las notas y marcas van FUERA de la cámara (en pantalla), y si
  tienen que seguir a algo del mundo, se colocan con `K.aPantalla(c, x, y)`. Comprueba el fotograma del golpe más
  cerrado con `ver.mjs`.
- Planos de 1,2 a 3 s, un plano por idea. Corte seco por defecto; `cuchilla` cuando algo se elimina o se descarta;
  `barrido` cuando se pasa de página (otro paso, otro capítulo).

### Movimiento

- **Dos curvas, nada más:** `K.exacta` (y sus atajos `golpe`, `avance`) para todo lo que llega, y lineal (`recto`,
  `lineal`) para lo que se dibuja (un filete que crece, un cabezal, una regla que avanza).
- `K.golpe(t, v.t('palabra'))` empieza 0,32 s antes y **termina en la palabra**. Así la imagen cae con la voz.
- Entradas: la letra sube desde debajo de su línea base dentro de su caja (`u`), o letra a letra (`cascada: 0.12`); los
  bloques entran por barrido; los filetes crecen a lo largo; las cifras suben a escalones (`K.escalones(t, t0, d, 5)`).
- Salidas: la letra se va hacia arriba por su caja (`sale`), o la cuchilla la corta y la aplasta (`K.cuchilla`).
- Lo único que puede ir por libre (lineal, sin rejilla) es la excepción: un cabezal, un punto que viaja, el
  protagonista que rompe el sistema. Uno por vídeo como mucho.
- Una persona que cambia de pose lo hace con paso (`de`, `pose`, `paso: K.golpe(t, v.t('palabra'), 0.3)`), nunca de
  golpe seco de un fotograma a otro.
- Un texto se ve entero o no se ve: las notas se van casi de golpe (`sale`), los subtítulos cambian en un corte seco.
  Ningún fotograma suelto con media palabra tapada por su filete.

### El gancho en este look

`METODO.md` pide que el primer fotograma ya enseñe de qué va. Aquí eso es una palabra o una cifra grande **en el
fotograma 0**, aunque la voz la diga tarde:
- si la clave se dice al principio, está entera desde el fotograma 0 y lo que llega en su palabra es otra cosa (la
  unidad, el bloque en señal, el golpe de cámara);
- si se dice tarde, está desde el fotograma 0 **en contorno** (`llenado` con k 0) o **en gris2** (el plano, las
  instrucciones) y se llena o se pone en tinta al decirse;
- si el tema es una cosa (una ventana, un bloque, una tecla), esa cosa ya está en el fotograma 0 con su palabra dentro,
  y lo que hace llega con la voz.

Un primer segundo con el papel casi vacío es un gancho flojo: se rehace.

### Personas y objetos

Pictogramas planos en tinta, frontales o de perfil, nunca en perspectiva: cabeza redonda, tronco con los hombros
redondeados y miembros en barras del mismo grosor. Solo la parte que la voz marca va en señal (el tronco de la
protagonista, la puerta de «tu casa», la barra que crece). Las pantallas son interfaz hecha de letra y barras (listas,
gráficas, código en mono). Nada de caras, manos con dedos ni detalles realistas. Ningún logo ni marca.

### No igualado

- La referencia es apaisada y de una sola familia de letra; aquí es vertical y usa Anton para la palabra-imagen (la
  más condensada y pesada de las OFL de la carpeta) más Inter Tight para los rótulos, porque en un móvil la palabra
  enorme tiene que leerse a 4 columnas.
- Los subtítulos no llevan el color de señal (es del plano), para que la regla «una cosa en señal» se cumpla siempre.

## 4. Las piezas

Todo se usa como `K.<pieza>` (`src/kit.js` lo reúne). La hoja `muestras.jpg` las enseña todas.

| Archivo | Piezas | Qué hace |
|---|---|---|
| `base.js` | `LOOK`, `SENALES`, `ponSenal` | los números del look y el color de señal del vídeo |
| | `col`, `cols`, `enBase`, `UTIL` | la rejilla de 6 columnas y la zona útil |
| | `exacta`, `golpe`, `avance`, `recto`, `lineal`, `escalon`, `escalones` | los tiempos |
| | `azar`, `al`, `rgba`, `mezcla`, `tono` | azar con semilla y color |
| `camara.js` | `cam`, `saltos`, `deriva`, `entre`, `conCamara`, `aPantalla` | la cámara a golpes con deriva lineal |
| `papel.js` | `papel`, `rejilla`, `marcas`, `hoja` | el fondo liso, las guías, las marcas técnicas, la hoja blanca |
| `letra.js` | `palabra`, `ajusta`, `mide`, `pila`, `titular`, `partir` | la letra: ajustada a un ancho, en bloque, en frase; con `max` y `altoMax` (topes) y `espaciado` animable (se hincha, se separa, se aprieta) |
| | `cifra` | la cifra enorme que cuenta (con `antes` y `despues` en señal al 0,62; mientras cuenta, alineada a la izquierda; `fija` para tablas) |
| | `partida`, `llenado`, `dentroDeLetra` | la palabra que se rompe; la que cambia de estado (de contorno a llena, o al revés, con barrido); la letra como ventana a otra imagen |
| | `nota`, `marca` | lo pequeño: la nota con filete y la marca en mono |
| `formas.js` | `bloque`, `marco`, `filete`, `barra`, `circulo`, `triangulo`, `poligono` | las formas planas (`marco`: un rectángulo solo de borde) |
| | `flecha`, `cuchilla`, `tacha` | la flecha rígida, el borrado y el tachado |
| `estructura.js` | `suelo`, `dintel`, `columna`, `cuelga`, `muro`, `calada` | la letra como arquitectura (`dintel` con `altos` distintos se inclina; con `cascada`, se monta letra a letra; `u: [izq, der]`, cada pilar a su tiempo) |
| `materia.js` | `rayado`, `fluido`, `sumergida` | de qué es algo y hasta dónde llega: el rayado de corte del dibujo técnico (líquido, sólido, puntos), un líquido con su nivel, la palabra medio metida en él |
| `datos.js` | `barras`, `porcion`, `unidades`, `comparar` | cantidades con masa (`unidades` con `total`, `llenas` animable y `ancho` para cientos: una por día, una por cliente) |
| | `proceso`, `regla`, `lista`, `vale`, `cruz` | pasos, tiempo, fichas, sí y no |
| `pictos.js` | `persona` (quieta, anda, senala, arriba, sentada, carga; `de` y `paso` para pasar de una a otra) | la persona en pictograma |
| | `pantalla` (movil, monitor, ventana; texto, lista, barras, codigo o `dibuja`), `puntero` | interfaz |
| | `caja`, `casa`, `documento`, `moneda`, `reloj`, `vehiculo`, `bombilla`, `mesa`, `silla` | objetos comunes, modelos de cómo se hace cualquier otro |
| | `conBarrido` | descubre cualquier dibujo nuevo de abajo arriba (la entrada de un pictograma) |
| `interfaz.js` | `consola`, `campo`, `tecla`, `progreso`, `renglones` | el software en letra grande: la ventana de órdenes con cabecera, «$», orden grande (en una o dos líneas), cursor y respuesta; el campo de texto; la tecla con canto que se hunde; la barra con su porcentaje; la salida que corre, legible |

`pantalla('ventana')` sigue sirviendo para enseñar una ventana pequeña dentro de un monitor; cuando lo que se escribe
ES la imagen, se usa `consola` o `campo`.

Ejemplos de uso con temas distintos (ninguno está en el kit):

- Una comisión bancaria: `cifra` con `antes: '€'`, después `cuchilla` sobre la palabra GASTO y `vale` en señal.
- Una rutina de sueño: `regla` con las horas y el cabezal, `persona` en pose `'sentada'` y luego `'arriba'`.
- Una app de reservas: `pantalla` tipo `'movil'` con `contenido: 'lista'` y `marca` en la fila elegida, `puntero` que
  pulsa.
- Cuánto se llena un depósito: `fluido` con el nivel que sube y la palabra `sumergida`; `progreso` con su porcentaje.
- Una cifra al año: `unidades` con `total: 365` y `llenas` que avanza, y `cifra` que cuenta debajo.
- Por qué un equipo pequeño rinde más: `dintel('EQUIPO', ...)` sostenido por pilares, `persona` en señal debajo.

## 5. Cómo se dibuja algo nuevo

1. **Busca la palabra.** Antes de dibujar un objeto, pregunta si la palabra sola lo dice: casi siempre sí. Un plano de
   este look empieza por la palabra clave de la frase a 4 o 6 columnas (`K.palabra(g, 'HIELO', K.col(0), y, { ancho:
   K.cols(6) })`) o por su cifra (`K.cifra`).
2. **Dale un papel a la palabra.** ¿Sostiene algo? `dintel`. ¿Se monta o se tuerce? `dintel` con `cascada` o `altos`.
   ¿Pesa o está pendiente? `cuelga`. ¿Se rompe o se divide? `partida`. ¿Se elimina? `cuchilla`. ¿Cambia de estado (se
   llena, se vacía, se congela, se apaga)? `llenado`. ¿Se hincha, se separa, se aprieta? `espaciado` animado con
   `max`. ¿Flota, se hunde, llega hasta un nivel? `sumergida` en un `fluido`. ¿Es el sitio donde pasa algo?
   `dentroDeLetra`. ¿Crece? `cifra` a escalones. ¿Se repite o hay muchos? `muro` en gris2 y una calada en señal, o
   `unidades`. ¿Se escribe? `consola` o `campo`. Estos dos pasos son los que más rinden: con ellos casi nunca hace
   falta dibujar un objeto.
3. **Si hace falta una cosa, constrúyela como pictograma** en el `shots.js` del vídeo, con `K.bloque`, `K.circulo`,
   `K.triangulo` y `K.barra`, todo en tinta y con un solo grosor: el módulo `s = alto / 8` (las barras de s × 0,6 a
   s × 0,8). Frontal o de perfil, nunca en perspectiva. Los huecos (ventanas, ojos de cerradura, ruedas) se calan en
   `papel` o `hoja`. El material, con el rayado de corte (`rayado`): líneas horizontales para un líquido, a 45 grados
   para un sólido cortado (un bloque de madera o de piedra: un `marco` grueso con relleno `hoja` y su rayado), puntos
   para un polvo; así un objeto plano se reconoce sin luz ni textura. Una taza: un `bloque` de 3 s × 3,4 s, el asa un `circulo` con `aro` de 0,6 s, el vapor tres
   `barra` cortas verticales. Un árbol: un `circulo` de 2 s sobre una barra de 0,7 s. Un candado: un `bloque` y un
   arco hecho con `circulo` de `aro`, el ojo calado en papel.
4. **Una sola parte en señal**, la que nombra la voz. Todo lo demás, tinta y grises.
5. **Hazlo entrar** con `K.conBarrido(g, K.golpe(t, v.t('palabra')), x, y, w, h, fn)` (de abajo arriba, con la curva
   exacta), o crecer a lo largo si es una línea. Nada de fundidos ni rebotes.
6. **Ponle su nota**: una `nota` de 26 px con su filete o una `marca` en mono (`fig. 02`, `x 3`, `09:00`), alineada a
   la misma columna. Es lo que le da la escala.
7. **Colócalo en la rejilla**: bordes en `K.col(n)`, lo importante entre y 510 y 1440 y a la izquierda de x 940 por
   debajo de y 1050.
8. **Míralo** con `ver.mjs` y compáralo con `muestras.jpg`: ¿se reconoce el look sin la palabra grande? Si sí, falta
   la palabra.

Para la gente: `K.persona` con `pose` y `color`; dos personas que hablan, una a cada lado mirándose (`mira: 1` y
`mira: -1`); un grupo, cinco o seis personas en fila del mismo alto con una en señal; una multitud, `unidades` con
cuadrados pequeños.

## 6. Los subtítulos

Los dibuja `estilos/tipografia/subtitulos.mjs`: un grupo de sentido de 1 a 5 palabras (unas 22 letras; si pasa, la
línea se estrecha) en una tira de papel, en la franja de y 318 a 482, alineado a la izquierda en x 72; Inter Tight 800
de 72 px en tinta, con un filete de 4 px que crece encima. El bloque entra entero, en corte seco (así nunca hay un
fotograma con una palabra suelta esperando a las demás); la palabra clave de la frase se cala al decirse: un bloque de
tinta sube por detrás en un golpe de 0,1 s y la letra pasa a papel.
Nada importante del plano en y 318 a 482: lo tapa la tira.

- **Cómo se parte:** por grupos de sentido, con el corte que menos cuesta de cada frase: ningún bloque termina en una
  palabra de relleno («en el», «un», «y») y ninguna palabra corta va sola («y», «El»); los signos de puntuación cortan.
  Sale «Escribes una frase | en el terminal | y pulsas intro.», no «Escribes una frase en el | terminal y pulsas».
- **Cuánto dura:** cada bloque se queda hasta que entra el siguiente (en las pausas también), y el último hasta el
  final. El cambio es un corte seco: nada se queda a medias saliendo por su recorte.
- **Sin contador:** el único contador de la pantalla es el de las marcas del plano (`01 / 02`).

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- Una palabra o una cifra grande (más de 260 px) en cada plano, y una nota pequeña al lado.
- Un solo color de señal en todo el vídeo, en una sola cosa por fotograma.
- Todo alineado a una columna de la rejilla; la rejilla a la vista en gris1 en la mayoría de planos.
- Cada llegada en su palabra (`golpe` con `v.t`), con la curva exacta, sin rebote, sin fundido.
- Algo en marcha siempre: la deriva lineal de la cámara, un filete que crece, una cifra que cuenta o el contador de
  las marcas. Mientras la voz dice palabras de relleno entre dos claves, algo crece o se escribe: nunca un rato con un
  solo bloque y un filete quietos.
- Lo importante dentro de la zona útil (y 568 a 1440; x hasta 940 por debajo de y 1050), también en el fotograma del
  golpe de cámara más cerrado.
- Una palabra o una cifra grande en el fotograma 0 (el gancho).
- Las palabras y cifras grandes con `altoMax`; con interletraje animado, con `max`.

### Lo que ya ha fallado

- **Una nota encima de la palabra grande** después de un golpe de cámara: la nota va fuera de la cámara y la palabra
  dentro, así que se cruzan. Arreglo: las notas se van (`sale`) cuando cambia la frase, o van dentro de la cámara.
- **Una palabra a 6 columnas por debajo de y 1050** se mete bajo los botones de Instagram (x > 950). Arreglo: subirla
  o ajustarla a `K.cols(5) + 100`.
- **La persona sentada con la silla a otra altura:** el asiento de `silla` tiene que medir 0,29 del alto de la persona
  (`alto: 480 * 0.29`).
- **Un filete que no se iba:** el filete de `nota` se quedaba con el texto ya fuera; ahora también se recoge con `sale`.
- **Planos que parecen `bauhaus`:** muchas formas de color y la letra pequeña. Aquí las formas son de apoyo; si un
  plano no tiene una palabra grande, se rehace.
- **Subtítulos cortados a media salida, palabras huérfanas («y», «El») y la franja vacía en las pausas.** Arreglado en
  `subtitulos.mjs` (apartado 6). Si vuelve a pasar, es que alguien ha tocado ese archivo.
- **Dos contadores en la misma esquina** (el del subtítulo y el de las marcas): el subtítulo ya no lleva contador.
- **Una rejilla de unidades que sube hasta las marcas** y tapa «02 / 02»: lo del plano empieza en y 568; `unidades`
  devuelve su caja (`y1`) para colocar lo de debajo sin pisarlo.
- **Una nota medio tapada por su filete** en un fotograma suelto: `nota` ahora se va casi de golpe.
- **La cifra a 5 columnas que se mete en las marcas** y el `€` en señal que pasa del 15 %: `altoMax` y la unidad al
  0,62.
- **La cifra que cuenta con el «1» solo a la derecha** de un hueco: ahora cuenta alineada a la izquierda.
- **Marcas y figuras empujadas por la cámara** dentro de la columna de botones: apartado 3, «La cámara saca las cosas».
- **Una persona con el brazo en x 960** por debajo de y 1050: mide su `ancho` antes de colocarla.
- **El barrido con 120 px de barra y un plano nuevo desvaído detrás:** parecía un fallo de carga. La barra es de 28 px
  y el plano nuevo enseña su cosa desde el primer fotograma.
- **Una ventana de terminal hecha a mano con la cabecera vacía:** no se reconocía. Se usa `consola` (cabecera con sus
  puntos y su nombre, «$», orden grande, respuesta) y ocupa la altura que le toca.
- **Una salida de programa en barras grises:** se parecía al documento de cualquier tema. `renglones` con `lineas` que
  se leen y el resultado en tinta.
- **Un objeto que solo era su palabra** (un bloque gris con la palabra dentro): cuesta sin leer. La palabra va DENTRO
  de su objeto mínimo: un `marco` con su rayado, un `fluido` con su nivel, una `tecla` con su canto.
- **Un primer segundo flojo** (la palabra clave llegaba en el segundo 1): apartado 3, «El gancho en este look».

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo. `ver.mjs <proyecto>
  2.4`: uno solo, grande. Mira la alineación a la columna, el contraste de escala y que solo haya una cosa en señal.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo, los cortes y los avisos (texto tapado,
  quietud).
- `node estilos/tipografia/muestras.mjs`: rehace `muestras.jpg`. `--solo persona` dibuja una pieza en grande para
  mirarla de cerca.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las piezas base (`K.bloque`, `K.filete`, `K.barra`, `K.circulo`,
`K.triangulo`, `K.palabra`) y el paso 5: así sale con el look. Si sirve para otros vídeos, llévalo a
`estilos/tipografia/motor/src/` en el archivo de su tipo de ingrediente (nunca con nombre de tema), con un comentario
de qué es y sus opciones, añade su muestra a `muestras/piezas.js`, rehaz `muestras.jpg` y apúntalo en el apartado 4.
Si lo que falta es otra técnica (3D, fotografía, una letra que no está en `motor/fonts/`), se anota como hueco aquí y
se elige otro look antes de forzar este.

Huecos conocidos: no hay mapas (una ruta se dice con `regla` o con `flecha` en ángulo recto sobre la rejilla), ni
animales, ni plantas más allá de formas base, ni manos con gesto. `sumergida` y `fluido` hacen un nivel recto: no hay
olas ni salpicaduras (a propósito: el look no tiene física de fluidos).

## Componer una pregunta y una medida

Usa partir(g, '¿Qué cambió? 1.250,50 €', ancho, { tam: 64 }) antes de animar.
El cálculo mantiene juntas la cifra y la unidad, incluso si hay millares con espacios.
Mide la línea más ancha con la tipografía cargada y aplica ajusta si un grupo supera la columna.
Conserva el signo de apertura. Haz el relevo de pregunta a respuesta con llenado y filete.
