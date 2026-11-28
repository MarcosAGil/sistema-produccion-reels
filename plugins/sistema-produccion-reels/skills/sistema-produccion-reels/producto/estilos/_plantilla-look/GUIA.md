# (Nombre del look)

> **Esto es la plantilla de un look nuevo** (`estilos/_plantilla-look/`). No es un look: `nuevo.mjs` no la lista porque
> no tiene `estilo.json`. Se usa con el procedimiento de `estilos/NUEVO-LOOK.md`:
>
> 1. Copia la carpeta entera: `cp -r estilos/_plantilla-look estilos/<id>` (el id en minúsculas, con guiones, sin
>    nombres de marcas ni de artistas).
> 2. En la copia, renombra `estilo.json.plantilla` a `estilo.json`. Desde ese momento `node motor/nuevo.mjs "..." --estilo
>    <id>` ya crea vídeos con este look.
> 3. En `look.json`, pon `"id": "<id>"` y rellena todo lo que va entre paréntesis.
> 4. Cambia los números de `LOOK` en `motor/src/kit.js` por los medidos en la referencia.
> 5. Rellena esta guía apartado por apartado (todo lo que va entre paréntesis) y borra este recuadro.
>
> Los nueve apartados son los que pide `estilos/CONTRATO-LOOK.md`. La puerta (`_lab/herramientas/puerta.mjs`) busca que
> hablen de la paleta, el trazo o los materiales, la cámara, la letra, «lo que no puede faltar», «lo que ya ha fallado»
> y «cuando el motor no tiene lo que necesitas», y que la guía tenga cuerpo (80 líneas o más).

## 1. Qué es

```
┌──────────────────────┐
│   (subtítulos)       │  y 318-482: los subtítulos de la carpeta
│                      │
│      (la cosa)       │  (cómo es la imagen: dónde va la cosa, cuánto vacío, de qué color es el fondo)
│                      │
│   (rótulo)           │
└──────────────────────┘
```

(Qué es el look en cuatro líneas: el medio que imita, su paleta, su trazo y cómo se mueve. Con los números medidos: «tinta
hueso #f1ede4 sobre casi negro #14161b, un solo acento coral #ff7a45, línea de 6 px, el 80 % del encuadre vacío».)

(De qué referencia sale, dicho como tipo de imagen y no como obra: «grabado a dos tintas», «animación de neón sobre
negro». Las medidas de la referencia están en el apartado 3; las imágenes de la referencia no se guardan aquí.)

## 2. Cómo encaja en la carpeta

Se hace con los pasos y los comandos de `METODO.md`, como cualquier vídeo. Lo propio del look es que los planos son los
`SHOTS` de una copia de su motor de canvas 2D.

- **La primera vez:** `bash estilos/kit/preparar.sh` (Playwright).
- `node motor/nuevo.mjs "<la idea>" --estilo <id>` crea el proyecto con `video/escena/` (`index.html`, `escena.json`,
  `fonts/` y `src/`, copiados de `estilos/<id>/motor/`) y `video/aperturas/`. Lo que cambies en `video/escena/src/` es
  solo de ese vídeo.
- Los subtítulos los pone la carpeta (`"subtitulos"` de `look.json`; `arriba` si no se dice otro). La escena no dibuja
  ninguno.
- `ver.mjs`, `revisar.mjs`, `sonido.mjs` y `render.mjs` funcionan igual. Con otras sesiones a la vez: `PAGINAS=1`.

### El contrato de `src/shots.js`

```js
import * as K from './kit.js';
import { v } from '/escena/voz.js';

const f2 = v.frase(2);
export const T = { corte: f2.inicio - 0.22, clave: f2.t('palabra') };   // todo sale de la voz
export const DURATION = v.duracion;

function sitio(g, lt, T0, t) {          // g: el contexto 2D; lt: el segundo en el plano; T0: lo que dura; t: el del vídeo
  const c = K.deriva(lt, T0, K.cam(540, 980, 1.0), K.cam(560, 960, 1.15));
  K.fondo(g);
  K.conCamara(g, c, (g) => { K.forma(g, K.P.circulo(540, 1000, 260), { relleno: K.LOOK.acento }); });
  K.texto(g, 'rótulo', 540, 620, { p: K.salta(t, T.clave) });   // encima, sin cámara
  K.grano(g, t);
}

export const SHOTS = [
  { nombre: 'sitio', start: 0, end: T.corte, dibuja: sitio },            // se llama por su nombre: 01-sitio
  { nombre: 'otro', start: T.corte, end: DURATION + 1, dibuja: otro },
];
```

- **`dibuja(g, lt, T, t)`** pinta el fotograma en `g` (ya limpio, con el color de fondo). El mundo se pinta dentro de
  `K.conCamara(g, c, fn)`; lo de encima (rótulos, cifras), fuera, en la pantalla. `K.aPantalla(c, x, y)` dice dónde cae
  un punto del mundo, para poner al lado su rótulo.
- **Todo sale de `t`.** Nada se guarda de un fotograma al siguiente. El azar, con semilla: `K.azar(7)`.
- **Transiciones:** sin `tr`, corte. `tr` en el plano de antes: `'sigue'` (el mismo sitio partido en dos) o
  `'fundido'` (0,3 s, lo dibuja `main.js`).
- **Las aperturas** (`video/aperturas/01-algo.js`) cambian el plano 01:
  `import { ... } from '../escena/src/shots.js'; export default (SHOTS) => { SHOTS[0].dibuja = otra; };`. Lo que importes
  de `shots.js` úsalo solo dentro de las funciones (importación circular).
- `src/main.js` (el `window.renderAt(t)`, `SHOT_SPANS` y `ready` que pide la carpeta) e `index.html` no se tocan.

## 3. El lenguaje visual

Cada número de este apartado sale de la referencia (`estilos/kit/medir/referencia.mjs` y `movimiento.mjs`) o de una
decisión anotada. Lo que no se iguala a propósito va en «No igualado».

### Paleta y luz

| Nombre en `LOOK` | Color | Medido en la referencia | Para |
|---|---|---|---|
| `fondo` | (#hex) | (el primero de la paleta, con su %) | el fondo |
| `fondo2` | (#hex) | (el segundo tono, si es un degradado) | la parte de arriba del degradado |
| `tinta` | (#hex) | (el frecuente que más contrasta) | líneas, contornos, texto |
| `apagado` | (#hex) | (un gris de la paleta) | lo de fondo, lo ya dicho |
| `acento` | (#hex) | (el puro de la familia viva con más peso) | lo que la voz marca |

- Brillo medio de la referencia: (de 0 a 255). Contraste: (número). (Cómo es la luz: plana, una luz grande detrás de lo
  importante, viñeta.)
- Cuánto acento lleva un fotograma como mucho: (el % de color vivo medido).

### Trazo, materiales y textura

- **Línea:** `LOOK.linea` = (px a 1080; medido: px de la referencia y su rango). Constante o que cambia; extremos
  redondos o rectos; si tiembla (en doses) o está quieta.
- **Relleno:** (plano, degradado, trama, sombreado, papel). Sombras: (ninguna, caída, proyectada).
- **Grano:** `LOOK.grano` = (número; medido: valor y lectura).
- **Esquinas:** `LOOK.redondeo` = (px).

### Letra

(Qué letra y por qué se parece a la de la referencia: clase (de palo, con remate, a mano), peso, mayúsculas o no.
Tamaño en % del alto. Solo letras OFL que ya estén en la carpeta, en `motor/fonts/` con su licencia.)

### Composición

- Vacío medido: (el %); el contenido va de x (a) a (b) % y de y (a) a (b) %.
- (Una sola cosa grande o un mundo que llena; dónde va el texto.)

### Cámara y montaje

- Movimiento medido: (en unos o en doses: `LOOK.paso`); plano medio de (s); cortes duros (sí/no) o un solo movimiento.
- (Cómo se mueve la cámara: quieta, empuje lento, viaja entre sitios, golpes de zoom.)
- Transiciones: (cortes, fundidos o un movimiento continuo).

### Personas y objetos

(Cómo se dibuja una persona y un objeto en este look: con qué formas base, cuántos detalles, de frente o en tres
cuartos. Nunca personajes, logos ni marcas de la referencia.)

### No igualado

(Lo que difiere de la referencia a propósito, y por qué: el formato vertical, la legibilidad en un móvil, un color que
no se leía con los subtítulos...)

## 4. Las piezas

| Pieza (`kit.js`) | Qué hace |
|---|---|
| `LOOK` | los números del look (paleta, línea, grano, esquinas, letra, paso) |
| `fondo(g, o)`, `grano(g, t)` | el fondo: degradado, luz, viñeta y grano con semilla |
| `P.circulo`, `P.elipse`, `P.rect`, `P.poligono`, `P.curva` | los caminos base |
| `forma(g, camino, o)` | pinta un camino con el material del look (relleno, trazo, sombra, brillo, trazo que se dibuja) |
| `texto(g, str, x, y, o)` | el texto con la letra del look (aparece, o se escribe letra a letra) |
| `cam`, `deriva`, `entre`, `sacude`, `conCamara`, `aPantalla` | la cámara |
| `avance`, `salta`, `flota`, `pulso`, `escalon`, `curva.*`, `aPaso` | los tiempos |
| `azar(semilla)`, `al(k, a, b)` | el azar con semilla |
| `rgba`, `mezcla` | el color |

(Las piezas propias del look, por tipo de ingrediente: fondo, personas, objetos base, rótulos y cifras, flechas,
transiciones. Ninguna con nombre de tema.)

## 5. Cómo se dibuja algo nuevo

1. Se busca su silueta con las formas base (`P.*`): de frente o en tres cuartos, del tamaño que llena media pantalla.
2. Se pinta con `forma` y los colores de `LOOK`: el contorno en `tinta` y `LOOK.linea`, el relleno como diga el
   apartado 3, y el acento solo si la voz lo marca.
3. Se le ponen dos o tres detalles que lo hacen inconfundible, nada más.
4. Aparece dibujándose (`u` de 0 a 1) o saltando (`salta`) en su palabra, nunca de golpe con otra textura.
5. Se mira con `ver.mjs` y se compara con la referencia (`comparar.mjs`): misma línea, mismos colores, mismo vacío.

## 6. Los subtítulos

(Los de la carpeta, `arriba`, salvo que el look necesite otros: entonces `estilos/<id>/subtitulos.mjs`, como los de
`ciencia` o `lineas`, y `"subtitulos": "<id>"` en `look.json`. Nada importante en la franja de y 318 a 482.)

## 7. Lo que no puede faltar y lo que ya ha fallado

### Lo que no puede faltar

- La paleta medida, y nada fuera de ella sin motivo.
- La línea del grosor medido, constante con el zoom.
- La cosa principal llenando media pantalla, en movimiento desde el fotograma 0.
- Lo importante dentro de la zona útil: entre y 510 y 1440, y nada a la derecha de x 950 por debajo de y 1050.
- (Lo propio del look.)

### Lo que ya ha fallado

- (Se apunta aquí cada fallo visto en las pruebas, con lo que se hizo para arreglarlo.)

## 8. Mirar lo que se dibuja

- `node motor/ver.mjs <proyecto> 0-6 --fps 4`: una hoja con un fotograma cada cuarto de segundo. `ver.mjs <proyecto>
  2.4` uno solo, grande.
- `node motor/revisar.mjs <proyecto>`: lo que se mueve segundo a segundo, los cortes, las hojas de frases y cortes.
- `node estilos/kit/medir/comparar.mjs <referencia.png> <proyecto> <segundo>`: la referencia y el fotograma lado a lado,
  con la rejilla del 10 % y las dos paletas en números.
- `muestras.jpg`: todas las piezas del kit con su nombre (la pide el contrato). Se hace con un `muestras.mjs` del look,
  como el de `estilos/ciencia/muestras.mjs`.

## 9. Cuando el motor no tiene lo que necesitas

Hazlo en el `shots.js` del proyecto con las formas base (`K.P.*`) y `K.forma`: así queda con el material del look. Si
sirve para otros vídeos, llévalo a `estilos/<id>/motor/src/kit.js` con un comentario de qué es y sus opciones, añade
su muestra a `muestras.jpg` y apúntalo en el apartado 4. Si lo que falta es otra técnica (WebGL, SVG), se anota como
hueco aquí y se pregunta antes de cambiar de motor.
