# Contrato de un look

Un **look** es una estética entera que vale para cualquier tema: paleta, luz, materiales o trazo, letra, subtítulos y
forma de mover la cámara. No es una animación (una ruta, un despiece, una gráfica): esas son cosas que un look sabe
enseñar. El usuario elige un tipo de guion y un look, y el vídeo se hace con los pasos de `METODO.md`.

Un look que cumple este contrato entra en el catálogo (`estilos/CATALOGO.md`).

## La prueba de fondo

1. Vale para varios temas que no se parecen entre sí.
2. Se puede llevar al tema que pida el usuario, aunque el kit no tenga nada de ese tema.
3. Sale bien sin arreglos a mano.
4. Se ve bien siempre, y se reconoce como el mismo look en todos los vídeos.
5. Dos vídeos de temas distintos no repiten las mismas escenas.

## La carpeta

```
estilos/<look>/
  look.json        la ficha del catálogo (abajo)
  estilo.json      lo que copia nuevo.mjs: { "tipo": "lienzo" | "escena", "plantilla": "..." }
  GUIA.md          las reglas del look y cómo se hacen sus planos. No nombra ningún tema concreto como obligatorio.
  estandar.json    los números del look (abajo)
  kit/ o motor/    SOLO ingredientes. Ningún archivo con nombre de tema. La plantilla que se copia a cada vídeo es
                   NEUTRA: un plano mínimo que enseña cómo se usa el kit, no los planos de un tema.
  muestras.jpg     todo lo que el kit sabe dibujar, con su nombre (la hace muestras.mjs del look)
  subtitulos.mjs   los subtítulos del look (si no usa "arriba" o "abajo" de la carpeta)
  ejemplo/<tema>/  lo que es de UN tema vive aquí (planos, dibujos de ese tema), nunca en el kit
  pruebas/         lo que deja la puerta: informe.json, hoja.jpg y un clip por tema
  LICENCIA-*.txt   si lleva código de terceros, su aviso, siempre al lado
```

### Ingrediente o tema

| Ingrediente (va al kit) | Tema (va al ejemplo o al proyecto) |
|---|---|
| La luz, el fondo, la paleta, el grano, la sombra | El súper, el estadio, la ciudad de reparto |
| Cómo se hace una persona, una cara, una mano | El profesor concreto de un vídeo, un personaje con nombre |
| Formas base y cómo se construye un objeto nuevo con ellas | La zapatilla, el cartón de leche, la estantería |
| Rótulo, cifra, etiqueta, flecha, tarjeta, lupa | «Tu dato en una línea», los textos de un vídeo |
| Cámara, transiciones, tiempos, azar con semilla | La coreografía de un plano concreto |

Un dibujo de algo muy común (persona, móvil, mesa, moneda, casa, árbol) puede estar en el kit si está hecho con las
formas base y sirve de modelo de **cómo** se dibuja algo nuevo. Veinte dibujos del mismo tema, no.

### look.json

```json
{
  "id": "ciencia",
  "nombre": "Ciencia",
  "frase": "Ilustración plana con degradados y objetos con cara.",
  "para": ["datos sorprendentes", "mecanismos", "objetos de todos los días"],
  "no_para": ["historias que inquietan"],
  "motor": "svg",
  "guiones": ["explicativo"],
  "subtitulos": "ciencia",
  "version": "1.0.0",
  "estado": "candidato",
  "origen": { "de": "propio", "url": "", "licencia": "Ailendra Labs", "codigo_de_terceros": "no", "inspiracion": "" }
}
```

- `motor`: `lienzo` (canvas en Node), `canvas`, `svg`, `dom`, `three` o `webgl` (todos ellos, una escena en Chrome).
- `guiones`: los tipos de guion que acepta (`explicativo`, `historia`, `momento`...). Los tipos están en `guiones/`.
- `estado`: `candidato` (aún no ha pasado la puerta), `aprobado` (puerta y revisión visual) o `aparcado` (con el motivo).
- `origen.de`: `propio`, el nombre de la fuente de la que sale, o `referencia` si se sacó de un vídeo, unas imágenes o una web
  con `estilos/NUEVO-LOOK.md` (entonces `origen.inspiracion` dice cuál).
- `origen.codigo_de_terceros`: `"no"`, o qué código y con qué licencia (y su `LICENCIA-*.txt` al lado).

### estandar.json

```json
{
  "subtitulos": { "modo": "arriba", "y0": 318, "y1": 482 },
  "zona_util": { "x0": 60, "x1": 950, "y0": 510, "y1": 1440 },
  "minimos": { "texto_px": 44, "cifra_px": 140, "cosa_principal_pct": 45 },
  "ritmo": { "quietud_max_s": 1.5, "plano_min_s": 1.2 },
  "defectos": ["texto donde lo tapa Instagram", "subtítulo que no se lee", "algo importante cortado por el borde"],
  "objetivos": ["la cosa principal llena media pantalla"]
}
```

Los `defectos` no se entregan; los `objetivos` se buscan y se anotan si no se llega.

### GUIA.md: lo que tiene que decir

1. Qué es el look en cuatro líneas, con su dibujo de pantalla.
2. Cómo encaja en la carpeta y el contrato de sus planos.
3. **El lenguaje visual:** paleta y luz, materiales o trazo, letra, personas, objetos, fondos, cámara, transiciones.
4. **Las piezas** del kit, por tipo de ingrediente.
5. **Cómo se dibuja algo nuevo** que el kit no tiene, paso a paso, para que salga con el look.
6. Los subtítulos.
7. **Lo que no puede faltar** y **lo que ya ha fallado**.
8. Mirar lo que se dibuja (`ver.mjs`, `revisar.mjs`).
9. **Cuando el motor no tiene lo que necesitas.**

## Lo que no cambia de un look a otro

- 1080 × 1920. Todo sale del segundo `t`: cualquier fotograma se puede dibujar solo. Azar siempre con semilla.
- La voz, los subtítulos, los efectos, la música y la entrega los pone la carpeta. El look solo dibuja los planos.
- Una escena (`tipo: "escena"`) es una página `index.html` con `window.renderAt(t)`, `window.SHOT_SPANS`, `window.ready`
  y sus planos en `src/shots.js`; la voz, en `/escena/voz.js`. Da igual con qué dibuje (DOM, SVG, canvas, WebGL).
- Lo que tapa Instagram: por encima de y 270, por debajo de y 1440 y la columna x > 950 desde y 1050.

## La puerta

`node _lab/herramientas/puerta.mjs <look>` (herramienta del laboratorio) comprueba la carpeta contra este contrato,
renderiza los clips de prueba del look (un tema por clip, sin voz, con `motor/sinvoz.mjs`), mide que no haya fotogramas
vacíos ni clips quietos ni dos clips casi iguales, y hace la hoja de contacto. Pasar la puerta quita lo que está roto;
que el look sea bonito lo decide quien mira la hoja.

## Elegir una variante

Conserva la selección sin variante como opción predeterminada. Consulta las opciones con `node motor/nuevo.mjs --estilo pixel --listar-variantes`. Para crear una usa `node motor/nuevo.mjs "Un euro al día" --estilo pixel --variante consola-monocroma`. La consola modifica toda la imagen. Arcade, Aventura RPG y Ciudad nocturna aportan plantillas iniciales para adaptar al guion. No convierten automáticamente todos los planos. Los proyectos guardan su selección en la copia de la escena.

Documental gráfico (`documental`) vincula recorridos, fechas y fichas. Paisaje cinematográfico (`cinematico`) compone siluetas y luz a varias distancias. Ambos usan lienzo y conservan el reloj de la voz. Antes de dibujar lee la guía del estilo y, si procede, la de la variante en `estilos/<estilo>/variantes/<id>/GUIA.md`.
