# Sistema de Producción Reels

Reels verticales explicativos dibujados, hechos en tu ordenador con Claude Code. Le das una idea («hazme un reel de por
qué el cielo es azul») y sale el vídeo terminado: research con fuentes, guion, voz, subtítulos, dibujo, sonido y portada,
con el texto del post. Nada se publica solo.

Eliges dos cosas y el resto lo hace el método de nueve pasos:

- **Un tipo de guion:** explicativo (el de siempre), historia (inventada, y se dice) o momento (un instante real).
- **Un look:** 36 looks generales, cada uno una estética entera que vale para cualquier tema. Vectorial (ciencia,
  cosmos, cómic, monigotes, profesor, bauhaus, tipografía), hecho a mano (cuaderno, plumilla, cel, oscuro, acuarela,
  pizarra, goma, recortable, papel), imprenta (riso, serigrafía), línea y técnico (líneas, isométrico, plano), luz
  sobre oscuro (explicativo, neón, synthwave, aurora, sombras, pixel) y 3D (explicativo 3D, maqueta, estudio, diorama,
  caramelo, low poly, voxel).

Pídelo como hablas: «hazme un reel en pixel art de por qué flota el hielo» o «cuéntalo como una historia, en cómic». Si
no dices nada, sale el explicativo. Para ver cómo es cada look, pide «enséñame los looks». Y si quieres uno que no
está: «hazme un look como este vídeo».

## Instalar

1. En Claude Code, añade primero el marketplace de Ailendra Labs (si no lo tienes ya), que trae `ailab`, el plugin que
   pone la voz; después el de Sistema de Producción Reels, e instala el plugin:
   ```
   /plugin marketplace add MarcosAGil/ailab-skills
   ```
   ```
   /plugin marketplace add MarcosAGil/sistema-produccion-reels
   ```
   ```
   /plugin install sistema-produccion-reels@sistema-produccion-reels
   ```
2. Pídele a Claude: «configúrame Sistema de Producción Reels». La primera vez crea tu carpeta de trabajo (`~/Documents/Sistema-Produccion-Reels`,
   o la que le digas), instala lo que falte y te pregunta una vez cómo quieres tus vídeos.
3. Pide tu primer vídeo.

Lo que se instala, con versiones y tamaños: [DEPENDENCIAS.md](DEPENDENCIAS.md).

## Tu carpeta de trabajo

Es una copia completa del producto (método, guías, tipos de guion, looks y ejemplos) más lo tuyo:

- `proyectos/`: un vídeo por carpeta, con su research (`idea.md`), su guion, su voz y sus planos.
- `salida/`: los vídeos terminados, con su portada y el texto del post.
- `preferencias.md`: lo que vale para todos tus vídeos, con tus palabras.
- `.env.local`: tu clave de ElevenLabs, si usas una. Nunca se enseña ni se comparte.

Al actualizar el plugin, Claude pone al día la carpeta sin tocar nada de eso.

También puedes abrir Claude Code directamente en esa carpeta: su `CLAUDE.md` le dice todo lo necesario.

---

Sistema de Producción Reels es de **Ailendra Labs**, creado por Marcos Gil. © 2026. Todos los derechos reservados (`LICENSE`).

## Elegir una variante

Conserva la selección sin variante como opción predeterminada. Consulta las opciones con `node motor/nuevo.mjs --estilo pixel --listar-variantes`. Para crear una usa `node motor/nuevo.mjs "Un euro al día" --estilo pixel --variante consola-monocroma`. La consola modifica toda la imagen. Arcade, Aventura RPG y Ciudad nocturna aportan plantillas iniciales para adaptar al guion. No convierten automáticamente todos los planos. Los proyectos guardan su selección en la copia de la escena.

Documental gráfico (`documental`) vincula recorridos, fechas y fichas. Paisaje cinematográfico (`cinematico`) compone siluetas y luz a varias distancias. Ambos usan lienzo y conservan el reloj de la voz. Antes de dibujar lee la guía del estilo y, si procede, la de la variante en `estilos/<estilo>/variantes/<id>/GUIA.md`.
