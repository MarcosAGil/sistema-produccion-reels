# Looks

Un **look** es una estética entera que vale para cualquier tema: paleta, luz, materiales o trazo, letra, subtítulos y
forma de mover la cámara (`CONTRATO-LOOK.md`). El usuario elige **un tipo de guion** (`guiones/LEEME.md`) y **un
look**, y el vídeo se hace con los nueve pasos de `METODO.md`:

```
node motor/nuevo.mjs "<la idea>" --estilo <look> [--guion explicativo|historia|momento]
```

Hay 36 looks aprobados. Cada uno tiene su `GUIA.md` (léela entera antes de hacer un vídeo con él), su hoja de
piezas (`<look>/muestras.jpg`) y sus clips de prueba de cuatro temas que no se parecen (`<look>/pruebas/hoja.jpg`). La
ficha completa de todos, con su origen y su licencia, está en `CATALOGO.md`.

Este archivo lo escribe `_lab/herramientas/leeme.mjs` a partir de cada `look.json`: no se edita a mano.

## Dibujo plano y vectorial

| Look | Qué sale | Va bien para | Guiones | Planos |
|---|---|---|---|---|
| `documental` | Atlas de papel con mapas dibujados, fechas enlazadas, fichas de archivo y ampliaciones de detalle. | recorridos, cronologías, comparaciones de evidencia, procesos con etapas | explicativo, historia, momento | lienzo (lienzo) |
| `ciencia` | Ilustración vectorial plana con degradados vivos y cosas con cara. | datos sorprendentes, mecanismos, objetos de todos los días, dinero y cifras, procesos, aplicaciones y pantallas, gente haciendo cosas | explicativo | escena (svg) |
| `cosmos` | Ilustración vectorial plana de divulgación sobre noche azul y violeta: formas redondeadas sin contorno, colores muy saturados, el lado de noche violeta de cada cosa, halos que brillan, estrellas que parpadean, capas con paralaje y píldoras de colores que saltan. | ciencia y cómo funciona algo, datos sorprendentes y cifras, escalas y comparaciones (tamaños, distancias), procesos y pasos, personas y hábitos contados con calma, tecnología, apps y pantallas, objetos de todos los días | explicativo, historia, momento | escena (canvas) |
| `comic` | Dibujo 2D de tebeo: contorno grueso de tinta, colores planos y vivos, caras exageradas y el instante clave congelado sobre rayos amarillos. | un momento o un instante que se cuenta (lo que pasó, el antes y el después), personas en situaciones de todos los días, objetos y cosas de casa, pantallas, aplicaciones y avisos, cifras sencillas y comparaciones, procesos paso a paso, deporte y momentos famosos | explicativo, momento | escena (svg) |
| `monigotes` | Gente de cabeza grande en un mundo de dibujos de colores vivos, con contorno de tinta, sombra, brillo y una luz que se ve en cada sitio. | un tema contado con alguien que hace algo, trámites y procesos del día a día, objetos y aparatos por dentro, dinero y cifras sencillas, aplicaciones y pantallas, experimentos y casos con gente | explicativo, historia | escena (canvas) |
| `profesor` | Una clase en papel con grano: un profesor de dibujos, tinta, rojo y dibujos planos con sombra de puntos. | explicar un paso o un concepto, datos y comparaciones, procesos y caminos, objetos y pantallas por dentro, personas y situaciones de todos los días, tecnología y negocio | explicativo | escena (dom) |
| `bauhaus` | Póster cinético de escuela de diseño impreso en papel crema: círculos, cuartos de círculo, cuadrados, triángulos y barras en rojo, amarillo, azul y negro sobre una rejilla de módulos a la vista, que se mueven a golpes, en módulos enteros y sin rebote; personas, objetos y cifras se construyen con esas mismas formas. | cómo funciona algo (procesos, pasos, mecanismos), cifras y proporciones de un negocio (el área es la cantidad), personas y hábitos contados con figuras de taller, objetos de todos los días y productos, apps, webs y software (pantallas e interfaz hechas de bloques), ideas, principios y comparaciones | explicativo, historia, momento | escena (canvas) |
| `tipografia` | La letra es la imagen: papel claro, tinta negra y un solo color de señal por vídeo; palabras y cifras enormes y condensadas que entran de golpe, se parten y hacen de estructura sobre una rejilla suiza de seis columnas, con barras, filetes y pictogramas mínimos para lo que no es letra. | cifras y datos de un negocio (la cifra llena la pantalla), ideas, principios y reglas que se dicen en pocas palabras, procesos y pasos numerados, comparaciones y antes y después, apps, webs y software (la interfaz es letra y barras), personas y hábitos contados con pictogramas, objetos de todos los días y productos, en pictograma | explicativo, historia, momento | escena (canvas) |

## Hecho a mano (lápiz, tinta, papel, tiza)

| Look | Qué sale | Va bien para | Guiones | Planos |
|---|---|---|---|---|
| `cuaderno` | Página de cuaderno con bocetos a lápiz que se entintan y se colorean delante, notas y letra a mano. | explicar cómo funciona algo, procesos paso a paso, cifras y comparaciones sencillas, personas y hábitos, herramientas y pantallas, ideas de negocio | explicativo, historia | escena (canvas) |
| `plumilla` | Tinta a plumilla que tiembla, sombreado cruzado y lápiz de color sobre papel crema: cálido y artesano. | mecanismos y procesos, objetos de casa y de todos los días, personas y lo que hacen, pantallas y software contados con calma, cifras y comparaciones, historias pequeñas de un día cualquiera | explicativo, historia | escena (canvas) |
| `cel` | Dibujo animado a mano: tinta negra que hierve sobre papel crema, colores planos descuadrados en rojo tomate y amarillo, manchas de acuarela redondas detrás. | explicar cómo funciona algo, personas y hábitos, cifras y comparaciones, procesos paso a paso, objetos de todos los días, pantallas y aplicaciones, ideas de negocio con humor | explicativo, historia, momento | escena (canvas) |
| `oscuro` | Boceto a lápiz en grises con un solo rojo: caricatura de ojos grandes, sombra plana y el rojo solo en lo importante. | explicar algo con personas y cosas de todos los días, cifras y comparaciones, procesos paso a paso, pantallas y programas, historias cortas inventadas que inquietan | explicativo, historia | escena (svg) |
| `acuarela` | Página de cuaderno de campo que se pinta sola: manchas translúcidas sobre papel de algodón cálido, lápiz fino debajo y notas a pluma al lado. | mecanismos y procesos explicados con calma, objetos de casa y productos, personas y hábitos, cifras y comparaciones sencillas, lugares, rutas y naturaleza, pantallas e interfaz contadas como un apunte | explicativo, historia | escena (canvas) |
| `pizarra` | Tiza blanca y cuatro tizas de color que se escriben solas, trazo a trazo y con polvo, sobre una pizarra verde de clase. | explicar cómo funciona algo, procesos paso a paso, cifras y cuentas sencillas, personas y hábitos, pantallas y programas, corregir una idea equivocada, comparar antes y después | explicativo, historia | escena (canvas) |
| `goma` | Dibujo animado de los años treinta en blanco, negro y grises de película: personajes de brazos de manguera con guantes blancos y ojos de tarta, objetos que cobran vida y todo rebota al compás. | explicar algo con un personaje que lo hace, objetos de todos los días que cobran vida, procesos y pasos contados como un número de teatro, cifras y comparaciones sencillas, aparatos y pantallas, tratados como cosas de época, marcas y temas con humor | explicativo, historia | escena (canvas) |
| `recortable` | Escenas de cuento hechas de papel de colores rasgado y recortado, con sombra suave entre capas, grano, cera, estampados y personajes con cara, animadas a 12 imágenes por segundo. | explicar un proceso paso a paso, cosas de personas y de casa, cifras y comparaciones contadas con calma, productos y pantallas contados como un cuento, historias cortas y cronologías | explicativo, historia | escena (canvas) |
| `papel` | Recortables de cartón de pie sobre una hoja de papel milimetrado en 3D por la que vuela la cámara, con tinta, cifras grandes y un hilo que une una idea con la siguiente. | procesos paso a paso, personas y lo que hacen, objetos de casa y cómo funcionan, pantallas e interfaz, cifras y gráficas, antes y después | explicativo | lienzo (lienzo) |

## Imprenta y cartel

| Look | Qué sale | Va bien para | Guiones | Planos |
|---|---|---|---|---|
| `riso` | Una lámina impresa en risografía: papel crema, tres tintas planas (turquesa, rosa fluorescente y amarillo) que se montan y dan los demás colores, trama de puntos, registro un poco movido y grano de tinta. | datos y cifras de un negocio, cómo funciona algo (procesos, pasos, mecanismos), personas y hábitos, productos y objetos de todos los días, apps, webs y software, ideas que se quieren contar con calidez y humor | explicativo, historia, momento | escena (canvas) |
| `serigrafia` | Cartel serigrafiado: de 4 a 6 tintas planas y opacas de borde duro sobre papel crema, volumen en bandas (nunca degradados), registro un poco movido con medias lunas de papel, letra condensada enorme y todo lo que aparece lo imprime una pasada de rasqueta. | lugares, rutas y viajes (un barrio, una entrega, un recorrido), datos y cifras de un negocio, contados como un cartel, cómo funciona algo (procesos, pasos, mecanismos), personas y hábitos (en silueta), productos y objetos de todos los días, apps y software, resueltos en bloques planos, anuncios, lanzamientos, fechas y precios | explicativo, historia, momento | escena (canvas) |

## Línea y técnico

| Look | Qué sale | Va bien para | Guiones | Planos |
|---|---|---|---|---|
| `lineas` | Trazo fino color hueso y puntos blancos sobre negro, con un solo acento: las cosas se dibujan mientras la voz las dice. | ideas y mecanismos, procesos paso a paso, cifras que crecen o se comparan, personas que hacen algo, objetos de todos los días y pantallas, software e interfaz | explicativo | lienzo (lienzo) |
| `isometrico` | Ilustración técnica en isométrico 2:1 sobre blanco, línea casi negra de dos grosores, bases grises y un solo color de acento que marca el foco; se monta, se traza y encaja. | cómo funciona un producto o un servicio, procesos paso a paso, software, pantallas y apps, cifras y comparaciones, personas usando cosas, objetos por dentro y por fuera | explicativo, momento | escena (canvas) |
| `plano` | Dibujo técnico de línea blanca sobre azul de Prusia, con cotas y despieces: cualquier cosa se explica como si fuera su plano. | cómo funciona algo por dentro (mecanismos, aparatos, objetos de casa), procesos y pasos, de un servicio, una fábrica o un programa, cifras y comparaciones que se miden, personas y lo que hacen, como maniquí de proporciones, pantallas, interfaz y software dibujados en alambre, productos, edificios y proyectos antes de existir | explicativo | escena (canvas) |

## Luz sobre oscuro

| Look | Qué sale | Va bien para | Guiones | Planos |
|---|---|---|---|---|
| `cinematico` | Luz atmosférica, siluetas a distintas distancias y un desplazamiento que conecta el paisaje y el detalle. | lugares y viajes, historias de objetos, cambios de escala, fenómenos naturales | historia, momento, explicativo | lienzo (lienzo) |
| `explicativo` | Un mundo dibujado con luz y volumen: fondos oscuros con profundidad, objetos con luz, sombra, textura y borde de luz, y brillos que se suman. | mecanismos y por qués, datos y cifras, objetos de todos los días, personas y lo que hacen, pantallas y software, procesos y recorridos, espacio y ciencia | explicativo, historia | lienzo (lienzo) |
| `neon` | Letreros de neón de verdad en una calle mojada de noche: todo lo que se enseña (personas, cosas, cifras, palabras y flechas) es un tubo de vidrio doblado, grueso, con núcleo blanco, halo de color y electrodos negros en las puntas, que se enciende con dos destellos, ilumina la pared casi negra que tiene detrás y se refleja en el suelo. | cifras y datos con gancho, procesos y pasos (la luz corre por la flecha), personas que hacen algo (figuras de letrero que cambian de pose), objetos de todos los días, software, pantallas e interfaz, noche, ocio, hostelería, comercio de barrio, ciudad, un antes y un después (dos tubos que se alternan), algo que se rompe o se acaba | explicativo, historia, momento | escena (canvas) |
| `synthwave` | Neón de los 80 sobre cinta VHS: cielo violeta con estrellas, sol rayado de amarillo a magenta, rejilla de neón que corre hacia la cámara, cosas de cristal oscuro con contorno de neón magenta y cian, titulares cromados y el acabado de la cinta (canales separados, líneas de barrido y ruido). | tecnología, apps y software, cifras y datos con gancho, cómo funciona algo (procesos y pasos), productos y objetos de todos los días, personas y hábitos contados con energía, historias de antes y ahora, nostalgia, el futuro visto desde el pasado | explicativo, historia, momento | escena (canvas) |
| `aurora` | Tarjetas y cosas de cristal esmerilado con filo de luz sobre manchas de aurora violeta, azul, cian y magenta que derivan despacio en un fondo índigo casi negro; líneas e iconos de luz clara, cifras grandes y ligeras, todo lento. | tecnología, apps, software e inteligencia artificial, cifras y datos que se cuentan con calma, cómo funciona algo (procesos y pasos), objetos de todos los días por dentro o en uso, personas y hábitos (bienestar, descanso, rutinas), producto y servicios con acabado de marca | explicativo, momento, historia | escena (canvas) |
| `sombras` | Teatro de sombras: siluetas casi negras caladas como encaje ante una pantalla de tela con luz ámbar, capas de atrás claras y borrosas, varillas a la vista y un solo tinte bermellón que brilla. | mecanismos y procesos contados como una función, personas y lo que hacen, objetos de casa y de todos los días, cifras y comparaciones, pantallas y software dichos con calma, historias, fábulas y lo que pasó una vez, quién mueve los hilos de algo (detrás de la pantalla) | explicativo, historia | escena (canvas) |
| `pixel` | Pixel art de baja resolución (180 x 320 a x6) con luz que se suma: mundos oscuros, núcleos blancos, efectos de videojuego e interfaz de consola. | cualquier explicación con personas y objetos de todos los días, procesos y pasos, cifras, marcadores y progreso, tecnología y software, dinero y ahorro, mecanismos físicos (fuego, agua, electricidad, clima), historias cortas con un personaje | explicativo, historia, momento | escena (canvas) |

## 3D

| Look | Qué sale | Va bien para | Guiones | Planos |
|---|---|---|---|---|
| `explicativo-3d` | 3D de dibujos con personas de hoy y objetos a su tamaño real, luz de sol con sombra y datos dentro del mundo. | mecanismos y física de todos los días, cifras y comparaciones de tamaño, procesos paso a paso, programas y pantallas, objetos por dentro, personas que hacen algo | explicativo, historia, momento | escena (three) |
| `maqueta` | Mundo blanco de maqueta en 3D, como cartón pluma o yeso, con sombras suaves, un solo color de acento para lo que importa y una capa 2D limpia encima. | procesos y pasos, personas que hacen algo, objetos y aparatos por dentro o por fuera, cifras y proporciones construidas con piezas, programas y pantallas, sitios: una habitación, un edificio, una ciudad, rutas | explicativo, historia, momento | escena (three) |
| `estudio` | Objetos 3D realistas en un estudio oscuro sin esquinas, con luz de catálogo, etiquetas con su línea, cifras y cotas. | objetos y productos por dentro o por fuera, comparar cosas o cantidades, algo que se monta, se abre o se mueve, personas y gestos de todos los días (maniquí), pantallas, software e interfaces, cifras, porcentajes y procesos paso a paso | explicativo | escena (three) |
| `diorama` | Un trozo de mundo realista en 3D, cortado como una tarta y flotando en el cielo: se ve lo de encima y lo de dentro. | lo que pasa debajo o dentro de algo (suelo, paredes, máquinas, mar), sitios: una casa, una calle, una habitación, una playa, un monte, procesos con un recorrido sobre un sitio, cifras puestas en un sitio concreto, personas haciendo algo en su sitio, construir o cambiar algo paso a paso, programas y procesos abstractos llevados a un sitio (una oficina con la sala de máquinas debajo), dinero y cifras con un objeto como dato (monedas, una hucha) | explicativo, historia, momento | escena (three) |
| `caramelo` | Render 3D pastel de estudio: ciclorama rosa lila sin esquinas, luz de caja grande y blanda, todo de gominola, plástico brillante, goma y cromo, palabras y cifras hinchadas como globos, cosas que caen y botan, y poca profundidad de campo. | datos y cifras dichos con gracia (la cifra cae y bota), objetos de todos los días y productos de consumo, procesos y pasos (un camino de peanas, flechas de churro), personas sencillas que hacen algo (muñecos de goma), apps, pantallas y software amable, algo por dentro (despiece de capas) | explicativo, historia, momento | escena (three) |
| `lowpoly` | 3D retro de consola de los 90: pocos polígonos de caras planas, imagen de 360 × 640 ampliada con píxel gordo, vértices que tiemblan, texturas diminutas, niebla y rótulos de juego. | historias cortas con personas o animales, procesos y pasos, objetos de todos los días, cifras con un toque de juego, software e interfaces, datos curiosos | explicativo, historia, momento | escena (three) |
| `voxel` | Maqueta de cubos de color liso con luz de estudio. | procesos que se montan paso a paso, cifras grandes y comparaciones, personas y objetos de todos los días, pantallas e interfaces, explicaciones ligeras con aire de maqueta | explicativo, momento | escena (three) |

## Cuál usar

Si el creador no dice look, es `explicativo`. Si lo describe («con monigotes», «en pixel art», «como un plano»), es el
look de esa familia. Si duda, enséñale dos o tres hojas (`<look>/pruebas/hoja.jpg`) de looks cuyo «va bien para» encaje
con su tema y que elija. Lo que cada look dice que **no** le va está en su `look.json` (`no_para`).

**Ninguno encaja, o trae una referencia** (un vídeo, unas imágenes, una web): se hace un look nuevo con
`NUEVO-LOOK.md`, que mide la referencia (`kit/medir/`) y parte de `_plantilla-look/`. Un look nuevo no entra en esta
lista hasta que cumple el contrato.

## Lo que vale para todos

- **La primera vez:** `bash estilos/kit/preparar.sh` (three.js y Playwright). Los looks de lienzo no lo necesitan; los
  de escena, sí.
- **Cada tema se dibuja de nuevo.** Las piezas son del look y sirven para cualquier tema; los planos de un ejemplo o de
  un clip de prueba son de su tema y no se copian.
- **La voz, los subtítulos (cada look con su aspecto), los efectos, la música y la entrega** los pone la carpeta; el
  look solo dibuja los planos.
- **Los datos son de verdad.** Si falta algo, se pregunta; nunca se inventa. En un guion de `historia` la historia es
  inventada (y se dice), pero ningún dato del mundo real lo es.
- **«IA» se dice «ía»** en lo que dice la voz.
- **Se mira en movimiento antes de entregar:** `ver`, `revisar` y la hoja de fotogramas.
- **Sin marcas ni personajes de nadie.** Ningún look imita un juego, una serie o un estudio concretos.

## La carpeta

```
LEEME.md, CATALOGO.md, catalogo.json   la lista de looks (los escribe el laboratorio)
CONTRATO-LOOK.md                       lo que tiene que cumplir un look
NUEVO-LOOK.md                          cómo se saca un look nuevo de una referencia
_plantilla-look/                       el punto de partida de un look nuevo
kit/                                   lo común: preparar.sh, voz-ailab.mjs, fonts/, medir/
<look>/look.json                       su ficha
<look>/GUIA.md                         cómo se hace un vídeo con él
<look>/estilo.json                     qué copia nuevo.mjs ("lienzo" o "escena") y de dónde
<look>/estandar.json                   sus números (subtítulos, zona útil, mínimos)
<look>/muestras.jpg                    sus piezas, dibujadas
<look>/kit/ o motor/                   sus ingredientes
<look>/subtitulos.mjs                  sus subtítulos
<look>/ejemplo/<tema>/                 un vídeo entero de un tema (los que lo tienen)
<look>/pruebas/                        hoja de contacto, informe de la puerta y revisión
<look>/LICENCIA-*.txt                  avisos de licencia del código de terceros que lleva; se quedan siempre al lado
```

## Opciones de Pixel

Con `node motor/nuevo.mjs --estilo pixel --listar-variantes` se consultan las variantes locales. [Catálogo y guías](CATALOGO.md#variantes-disponibles).

## Licencias

Sistema de Producción Reels es de Ailendra Labs (`LICENCIA.md`, en la raíz). Parte del código de algunos looks adapta código de
terceros con licencia MIT, y las letras llevan licencia OFL: sus avisos están en los `LICENCIA-*.txt` y `OFL*.txt` de
cada carpeta y se quedan siempre con ese código y esas letras. Qué lleva cada look está en `CATALOGO.md`.
