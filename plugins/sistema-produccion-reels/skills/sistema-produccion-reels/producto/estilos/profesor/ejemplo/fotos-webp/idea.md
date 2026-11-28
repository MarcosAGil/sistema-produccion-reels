# Paso uno para que tu tienda online cargue antes: fotos en WebP

Pedido el 2026-11-06 (el ejemplo del estilo `profesor/`, hecho con el método de `METODO.md`; tema propuesto por el
agente para el público de Marcos: dueños de tiendas online y profesionales que aplican IA a su negocio). Es la primera
parte de un vídeo de este estilo, unos 10 s: el problema y el primer paso.

## Lo que cuenta, en una frase

Si tu tienda tarda más de tres segundos en cargar en el móvil, se va el 53 % de las visitas; el primer paso para que
cargue antes es pasar las fotos a WebP, que pesan entre un 25 y un 34 % menos con la misma calidad.

## Los datos, cada uno con su fuente

- **El 53 % de las visitas se va si la web móvil tarda más de 3 s en cargar.** Google, ayuda de Google Ads,
  «Updates to mobile page speed score on the Landing Pages tab»: «53% of visits to a mobile site are abandoned if it
  takes more than three seconds to load» (https://support.google.com/google-ads/answer/9238823 , leído el
  2026-11-06). Sale del estudio de Google/DoubleClick «The Need for Mobile Speed» (septiembre de 2016), con más de
  10.000 dominios móviles; Google lo sigue citando en sus páginas de ayuda. Es un dato de 2016: el vídeo no dice el año
  en la voz, y el pie del post sí lo dice.
- **WebP pesa entre un 25 y un 34 % menos que JPEG con la misma calidad.** Google for Developers, «An image format for
  the Web» (https://developers.google.com/speed/webp , leído el 2026-11-06): «WebP lossy images are 25-34% smaller than
  comparable JPEG images at equivalent SSIM quality index». «Con la misma calidad» es el «equivalent SSIM quality
  index» de la fuente. (En PNG, el WebP sin pérdida pesa un 26 % menos: no se usa, para no mezclar cifras.)
- **El comando que se escribe en el terminal** es el de verdad: `cwebp -q 80 foto.jpg -o foto.webp`. La forma
  `cwebp [opciones] entrada -o salida.webp` y `-q` (calidad de 0 a 100, 75 por defecto) son de la documentación de
  Google, «cwebp» (https://developers.google.com/speed/webp/docs/cwebp , leído el 2026-11-06).

## Las comparaciones de casa

- De cada 100 visitas que entran por el móvil, 53 se van: cien puntos, y más de la mitad se caen de la tarjeta.
- La barra de la foto en JPEG entera y la de WebP, que se encoge a tres cuartos (−25 %) y luego a dos tercios (−34 %).

## Lo que se ve, en grande

La tienda (una ventana de navegador con unas zapatillas de running a la venta) que no termina de cargar; el reloj que
pasa de tres segundos; cien visitas que se van. Después, la cortina de puntos, el paso uno, el terminal que convierte la
foto y las dos barras que comparan lo que pesan.
