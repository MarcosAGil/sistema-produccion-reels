# Paisaje cinematográfico

Un lugar se revela mediante capas dibujadas desde el cielo hasta el primer término.
La cámara se desplaza según la distancia de cada silueta.
Una ventana, un reflejo o un objeto encuadrado conectan exterior e interior.
La luz conserva el lugar entre planos.

## Composición vertical

La salida mide 1080 por 1920.
La franja superior oscura recibe los subtítulos.
Sitúa el horizonte por debajo de y 800.
Reserva el intervalo de y 520 a 1430 para la acción principal.
Mantén el título entre x 70 y 940.
No sitúes información a la derecha de x 950 desde y 1050.
Los árboles cercanos ocupan el margen inferior a modo de primer término.
Las estrellas son textura. No deben confundirse con indicadores.
La fuente luminosa puede cruzar el borde si conserva su dirección.

## El plano

La plantilla usa lienzo y el kit local mundo.js.
En planos se exportan desde y dibuja(g,t).
Importa v de #voz para localizar verbos y puntos de corte.
Trabaja en segundos absolutos.
Un segundo plano resta su inicio al tiempo del vídeo.
La semilla de cada cordillera permanece fija.
Las pruebas a 30 y 60 imágenes por segundo deben coincidir en el mismo instante.

## Paleta y luz

Alba recorre índigo, coral, melocotón y sombras azul noche.
Brasa emplea óxidos y sombra violácea para interiores cálidos.
Noche reserva el cian para contraluz y reflejos.
Frío usa acero, gris y blanco cálido para el hielo y el agua.
Conserva una sola hora a ambos lados de un corte de continuidad.
Si cambia el tiempo, muestra una transición de la fuente de luz.
El halo se desvanece en el color de la propia fuente.

## Materiales y trazo

Las siluetas se recortan por valor, sin línea de contorno.
Los planos de fondo se acercan al color del cielo.
Los árboles salen de un mismo perfil escalonado.
Las líneas horizontales cortas indican el reflejo del agua.
Un objeto en sombra necesita un borde de luz en su cara visible.
Usa gradientes para la atmósfera y superficies planas para la geometría.

## Cámara

cam es el recorrido horizontal en píxeles de la cámara.
Las crestas avanzan a velocidades relativas de 0,13 a 0,91.
La cercana avanza a 1,35 y oculta parte del valle.
No desplaces la imagen ya terminada para simular paralaje.
Cada capa vuelve a calcular su posición en el espacio del paisaje.
La curva suave frena antes de un corte.
Usa encuadre con zoom mayor o igual que uno.
Comprueba las cuatro esquinas al acercarte a un objeto.

## Tipografía y letra

Usa Figtree en peso alto.
El título debe aportar una idea que no aparece en los subtítulos.
Evita rótulos extensos sobre el disco solar.
Una cifra aislada necesita unidad y contexto.
No dejes al usuario leer en una zona de contraste cambiante.

## Piezas del kit

cielo devuelve la paleta y pinta el cielo, el astro y el halo.
valle añade cuatro crestas y permite una función pieza delante del fondo.
abeto se coloca por su punto de apoyo.
cresta calcula el terreno a partir de la coordenada del mundo.
rect, perfil y circulo sirven para construir una silueta propia.
haze crea una luz radial con alfa.
encuadre transforma la capa local y restablece el contexto al salir.
rotulo mide el ancho con la letra cargada.
azar depende del índice, nunca del orden de dibujo.

## Cómo construir una escena nueva

Dibuja primero la silueta del objeto de interés.
Sitúa su apoyo delante del terreno.
Define qué cara recibe la luz.
Añade la luz reflejada en el material inferior.
Ancla la acción a la palabra y mantén su consecuencia visible.
Para una persona, dibuja una silueta de perfil con un apoyo claro.
Si hay dos planos, conserva al menos una referencia reconocible.

## Lo que no puede faltar

Debe verse una diferencia clara entre fondo y primer término.
La acción principal se entiende en una imagen reducida.
Comprueba el primer fotograma, el giro y la salida.

## Lo que ya ha fallado

Vigila el título cuando coincide con el sol.
La niebla excesiva borra la silueta del sujeto.
Un desplazamiento idéntico en todas las capas elimina la profundidad.
Comprueba ver.mjs y revisar.mjs antes del render final.

## Cuando el motor no tiene lo que necesitas

Añade la pieza al proyecto con sus coordenadas locales.
Separa la parte general del ejemplo cuando se reutilice en dos temas.
Mantén los subtítulos y la salida a cargo del compositor común.
