# Un look nuevo a partir de una referencia

Para cuando el creador enseña una estética que ningún look de `estilos/` tiene («quiero que se vea como este vídeo»,
«como esta web», «como estas imágenes») y la quiere para sus vídeos. Sale un look reutilizable, con su carpeta, que
cumple `estilos/CONTRATO-LOOK.md` y se usa como los demás: `node motor/nuevo.mjs "<idea>" --estilo <id>`.

Un look reproduce una **estética** (paleta, trazo, textura, composición, ritmo), nunca una obra. Lee «Límites y
derechos» al final antes de empezar.

Lee antes `estilos/CONTRATO-LOOK.md` entero y la `GUIA.md` del look que más se parezca: puede que baste con ese look y
otra paleta.

## 1. Reúne la referencia

Pide lo que tenga el creador. Cuanto más variado, mejor se separa lo que es del look de lo que es de un tema.
- **Un vídeo:** un archivo (mp4, mov, webm). Si solo hay un enlace, que lo descargue él: no se baja nada de una red
  social. De 10 a 60 s bastan.
- **Imágenes:** de 3 a 6 que enseñen el abanico: un plano general, uno de cerca, uno con texto y uno con una persona
  o un objeto. Mejor sin franjas ni interfaz alrededor.
- **Una página web o una demo en SVG o canvas:** la dirección. Su código da los colores y grosores exactos.
- Si solo hay una imagen, sirve, pero dilo en la guía: el look queda medido sobre un solo fotograma.

Guárdalo todo en `proyectos/referencia-<id>/` (lo que sale de `referencia.mjs` va ahí si no dices otra cosa). Nunca
dentro de `estilos/`: lleva píxeles de la obra de otro y el look se reparte.

## 2. Mide

Las herramientas están en `estilos/kit/medir/` (cada una explica sus opciones con `--ayuda`):

```
node estilos/kit/medir/referencia.mjs <imagen | carpeta | vídeo | url> --salida proyectos/referencia-<id>
node estilos/kit/medir/movimiento.mjs <vídeo> --json proyectos/referencia-<id>/movimiento.json
```

- `referencia.mjs`: tamaño y aspecto, recorte de bordes lisos, paleta (los colores más frecuentes, con su % y su hex),
  acentos (los colores vivos aunque ocupen poco), luz, vacío del encuadre, grosor de línea y grano. De un vídeo saca
  antes 12 fotogramas y una hoja de contacto (`hoja.jpg`): mírala. De una web, además, lee de su código los colores,
  grosores, esquinas y letras de verdad. Deja todo en `medidas.json`.
- `movimiento.mjs`: los cortes duros, si dibuja en unos o en doses, el parpadeo, cuánto se mueve cada segundo, los
  fotogramas quietos y cuánto dura un plano.
- Mira tú también lo que no se mide: el relleno (plano, degradado, trama, papel), las sombras, la perspectiva (plana,
  isométrica, 3D), cómo son las esquinas, cómo es la letra (de palo, con remate, a mano), qué se mueve cuando no pasa
  nada y cómo se mueve la cámara.
- Apunta lo que **significa** cada color (el fondo, la línea, el acento, la cosa principal), no solo su hex.

### Medida → dónde va en el look

| Medida | Herramienta | Dónde va |
|---|---|---|
| El primer color de la paleta (el fondo) | `referencia.mjs` | `LOOK.fondo` en `motor/src/kit.js`; si es un degradado, el segundo tono en `LOOK.fondo2` |
| El color frecuente que más contrasta con el fondo | `referencia.mjs` («tinta») | `LOOK.tinta` |
| Un gris de la paleta | `referencia.mjs` | `LOOK.apagado` |
| El puro de la familia viva con más peso | `referencia.mjs` («acentos») | `LOOK.acento` (y `LOOK.acento2` si hay otra familia con peso) |
| El % de color vivo de un fotograma | `referencia.mjs` | GUIA.md, paleta: cuánto acento lleva un fotograma como mucho |
| Brillo medio y contraste | `referencia.mjs` («luz») | GUIA.md, paleta y luz; la luz de `fondo()` y `LOOK.vineta` |
| Grosor de línea a 1080 | `referencia.mjs` («línea») o el código de la web | `LOOK.linea`, escalado al tamaño del dibujo en el vídeo (0,9 px en una figura de 400 px que en el vídeo mide 800 son 1,8 px) |
| Grano | `referencia.mjs` | `LOOK.grano`: menos de 1, 0; de 1 a 3, de 0,04 a 0,08; más, de 0,1 a 0,15 |
| Esquinas | el código de la web, o a ojo | `LOOK.redondeo` |
| Letra, peso y tamaño | el código de la web, o a ojo | `LOOK.letra` y `motor/fonts/` (solo letras OFL que ya estén en la carpeta: `letra/`, `estilos/kit/fonts/`) |
| Vacío y caja del contenido | `referencia.mjs` («vacío») | GUIA.md, composición; `estandar.json` → `objetivos` |
| En unos o en doses | `movimiento.mjs` («ritmo») | `LOOK.paso` (1 o 2) |
| Plano medio y mínimo | `movimiento.mjs` («planos») | GUIA.md, cámara y montaje; `estandar.json` → `ritmo.plano_min_s` |
| Quietud más larga | `movimiento.mjs` | `estandar.json` → `ritmo.quietud_max_s` (nunca más de 1,5 s, lo pide el método) |
| Cortes duros o un movimiento seguido | `movimiento.mjs` («cortes») | GUIA.md, transiciones; el `tr` de los planos |
| Parpadeo | `movimiento.mjs` | no se copia: en un reel parece un fallo (`METODO.md`, paso 5) |

Los números de la web mandan sobre los de una captura: en una captura las líneas finas salen más claras y más gruesas.

## 3. Crea la carpeta desde la plantilla

```
cp -r estilos/_plantilla-look estilos/<id>
mv estilos/<id>/estilo.json.plantilla estilos/<id>/estilo.json
```

- `<id>`: minúsculas y guiones, que diga el aspecto («tinta-azul», «neon», «grabado»). Nunca el nombre de un artista,
  una película, una marca ni un estudio.
- En `look.json`: `"id": "<id>"` y todo lo que va entre paréntesis. `"origen": { "de": "referencia", ... }`.
- En `motor/src/kit.js`: los números de `LOOK`, con la tabla de arriba.
- La plantilla es una escena de canvas 2D (como la de `ciencia`, pero en canvas). Si la referencia es 3D de verdad,
  parte del motor de `explicativo-3d` o de `diorama` y respeta el mismo contrato.

## 4. Iguala dos fotogramas

1. Elige los dos fotogramas más distintos de la referencia (un plano general y uno de cerca, o uno con texto).
2. Haz un proyecto de prueba (`node motor/nuevo.mjs "<un tema cualquiera>" --estilo <id>`, o en el laboratorio
   `node _lab/herramientas/clip.mjs <id> <tema>`) y dibuja en su `shots.js` un plano que **recree el tipo de imagen**
   de cada fotograma con un sujeto propio: el mismo medio, las mismas proporciones, la misma paleta, otra cosa
   dibujada. Si la referencia enseña un coche de neón, tú dibujas una taza de neón.
3. Nunca copies la obra: ni su composición calcada, ni sus personajes, ni sus logos, ni sus textos, ni sus letras.
4. Lo que salga bien de estos planos y sirva para cualquier tema pasa al kit (`motor/src/kit.js`) como pieza.

## 5. Compara hasta que las diferencias sean a propósito

```
node estilos/kit/medir/comparar.mjs proyectos/referencia-<id>/fotogramas/f04-9.31s.png <proyecto> 2.4
```

- Mira la imagen que deja (`<proyecto>/revisar/comparar-2.4.jpg`), en este orden: las proporciones en la rejilla
  (tamaño de la cosa, márgenes, grosor de la línea respecto a la cosa), los números de la paleta, la textura y la letra.
- `--recorte x,y,an,al` y `--recorte-nuestro x,y,an,al` comparan una figura con otra del mismo tamaño;
  `--recortar-bordes` quita las franjas de una captura; `--sin-subtitulos` si la referencia no lleva.
- La distancia de cada color: menos de 20, igual a la vista; menos de 45, cerca; más, distinto. Arregla `LOOK` y vuelve
  a comparar.
- Una referencia apaisada no se iguala en composición con un vídeo vertical: se iguala el dibujo, y la composición la
  decide el formato (la cosa grande en la zona útil, el texto fuera de lo que tapa Instagram).
- Lo que sigue distinto a propósito (por legibilidad, por el formato, por el contrato) va en «No igualado» de la guía.

## 6. Escribe la guía con los números

Rellena los nueve apartados de `estilos/<id>/GUIA.md` (la plantilla dice qué va en cada uno) con los números medidos,
no con adjetivos: «tinta #f1ede4 sobre #14161b, acento #ff7a45 como mucho en un 3 % del fotograma, línea de 6 px,
vacío del 80 %». Añade las piezas que hayas llevado al kit y un `muestras.mjs` que dibuje `muestras.jpg` (el de
`estilos/ciencia/muestras.mjs` es el modelo). Borra el recuadro de la plantilla del principio de la guía.

## 7. Pasa la puerta con temas distintos

- Cuatro clips de temas que no se parecen (en el laboratorio, los del banco: `hielo`, `ahorro`, `mueble`, `terminal`,
  `paquete`, `movil`), cada uno con sus planos, no el mismo decorado con otro texto.
- `node _lab/herramientas/puerta.mjs <id>` y mira la hoja de contacto entera. Que se reconozca el mismo look en todos y
  que no se parezcan entre sí.
- Fuera del laboratorio: haz dos vídeos cortos de temas distintos con `METODO.md` y míralos con `ver.mjs` y
  `revisar.mjs`.

## 8. Guarda

- `look.json` con `"estado": "candidato"` hasta que la puerta y alguien que mira la hoja lo aprueben.
- Borra los proyectos de prueba que no vayas a enseñar. La carpeta `proyectos/referencia-<id>/` se queda en el ordenador
  del creador y no se reparte con el look.
- Dile al creador en una línea que ya puede pedir vídeos con `--estilo <id>`, y enséñale un fotograma al lado de su
  referencia.

## Límites y derechos

- **Un look reproduce una estética, no copia una obra.** La paleta, el grosor de línea, la textura, el vacío y el ritmo
  no son de nadie; un dibujo concreto, un personaje, un plano o una secuencia, sí.
- **No se usan imágenes de la referencia** en el look ni en los vídeos: ni de fondo, ni de textura, ni recortadas. Todo
  se dibuja con código.
- **Ni personajes, ni logos, ni marcas, ni textos** de la referencia, aunque se redibujen.
- **Ni sus letras:** si la referencia usa una letra con licencia comercial, se elige la más parecida de las OFL que ya
  están en la carpeta, y se apunta en la guía.
- **Ni su código**, salvo que tenga una licencia que lo permita (MIT, por ejemplo): entonces se adapta con su aviso
  `LICENCIA-<fuente>.txt` al lado y se dice en `look.json` (`origen.codigo_de_terceros`).
- **Ni el nombre del artista** en el id, en `look.json` ni en lo que se publica, salvo que el creador quiera darle el
  crédito.
- Si la referencia es tan reconocible que cualquier vídeo con el look parecería suyo (el estilo registrado de una
  marca, el de una serie concreta), díselo al creador y aléjate a propósito: otra paleta, otro trazo.
- Lo que hay en `proyectos/referencia-<id>/` tiene píxeles de la obra: se queda en local, no se sube ni se reparte.

## Variantes

Si se conserva el motor y solo cambian la paleta o la apertura, consulta primero el contrato de variantes y el ejemplo de Pixel. Guarda las pruebas por separado. Mantén fuera de la selección estable las opciones sin revisar.
