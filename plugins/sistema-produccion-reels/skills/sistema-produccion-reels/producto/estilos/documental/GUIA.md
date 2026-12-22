# Documental gráfico

Una lámina sigue un dato desde su origen hasta su consecuencia.
El título identifica el asunto. El gráfico demuestra lo que cambia.
La línea temporal fija el orden y el pie explica el origen de la información.
Puede usarse para una historia, un proceso o un momento.

## Composición

La pantalla mide 1080 × 1920.
La voz ocupa la franja de subtítulos de arriba.
El encabezamiento empieza en y 511.
El título termina en y 688.
El campo gráfico usa coordenadas locales desde x 0 hasta 836 y desde y 0 hasta 450.
El origen global de ese campo es 90, 727.
La barra temporal queda debajo del dibujo.
La fuente debe caber antes de y 1430.
Los elementos de registro de los extremos son decorativos.

## Contrato de dibujo

El tipo es lienzo.
La plantilla se copia en video.
Cada plano importa sus piezas desde mundo.js.
Exporta desde y dibuja(g,t).
Importa v de #voz para anclar la acción al guion.
Si un término se repite, utiliza su ocurrencia correcta dentro de la frase.
La función lamina recibe la composición y llama a pinta dentro de la ventana.
El progreso u es un número entre cero y uno.
Los tiempos de una cronología se ajustan a los hitos narrativos.
Usa una escala lineal solo cuando represente el avance real de la variable.
El fotograma se calcula desde t, sin almacenar evolución entre llamadas.

## Paleta y luz

Papel cálido para el fondo editorial.
Azul petróleo para información y contraste.
Rojo lacre para el elemento que cambia.
Verde agua para referencias auxiliares.
En pantalla oscura usa crema para el titular y comprueba la legibilidad.
Mantén la misma tinta para un dato a través del corte.

## Materiales y trazo

Las líneas de la ruta tienen un borde de papel para separarlas del mapa.
No apliques sombra a la letra.
Usa un leve desplazamiento de sombra solo en las fichas físicas.
La retícula del margen no representa unidades.
Los contornos de formas pequeñas deben soportar la reducción a móvil.

## Tipografía y letra

Usa Figtree registrada por el compositor.
Reduce el texto antes de condensar un título.
Si una etiqueta no cabe a 36 px, abrevia su contenido o divide la lámina.
Usa cifras con unidades y especifica si son aproximaciones.
Deja la fuente estable en el último plano.

## Cámara y transición

El espectador debe conservar la ubicación del punto de interés.
Desplaza el dibujo dentro del campo y conserva fija la barra temporal.
La lupa vuelve a dibujar el contenido con un origen común.
Cuando se corta a detalle, repite el color y el identificador de la pieza.
Una animación de entrada termina antes de que llegue la siguiente idea.

## Herramientas

proyectar encaja coordenadas cartesianas respetando la proporción.
No es una proyección geográfica de precisión.
cortar calcula la fracción recorrida sobre una polilínea.
ruta dibuja la traza y devuelve la posición de su extremo.
ficha agrupa una etiqueta y el valor asociado.
lupa recibe un callback de dibujo que no debe invocar otra lupa.
cronologia admite hitos distribuidos uniformemente.
Para periodos desiguales presenta etapas ordinales o calcula posiciones reales.

## Cómo construir una pieza

Empieza por su silueta y elimina todo detalle que no explique su función.
Dibuja en coordenadas locales y define una referencia fija.
Usa caja para la masa, linea para un contorno y punto para el foco.
Coloca la pieza en una posición inicial visible.
Vincula su desplazamiento al verbo de la voz.
Dibuja la consecuencia en la misma lámina si se puede leer.
Si una persona es importante, usa una silueta abstracta original.

## Lo que no puede faltar

Una relación clara entre el hecho, su lugar en la secuencia y la conclusión.
Marcar explícitamente las simulaciones.
Cuando se muestran datos reales, citar una fuente verificada en el proyecto.

## Lo que ya ha fallado en composiciones de este tipo

Comprobar rótulos que coinciden con la línea y números sin unidad.
Examinar pausas y verificar que no queda vacío el campo de acción.
Revisar el principio y final en ver.mjs y el vídeo con revisar.mjs.

## Cuando el motor no tiene lo que necesitas

Crear la pieza específica en el plano del proyecto y probarla allí.
Promoverla al kit solo después de comprobar dos usos distintos.
Conservar el sistema de subtítulos, mezcla y exportación de la carpeta.
