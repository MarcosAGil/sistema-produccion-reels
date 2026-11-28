# Tipos de guion

El usuario elige dos cosas: **un tipo de guion** y **un look**. El tipo de guion dice cómo se cuenta; el look, cómo se
ve. Se combinan con libertad, salvo que el look diga otra cosa en su `look.json` (`guiones`).

```
node motor/nuevo.mjs "<la idea>" --guion explicativo --estilo comic
```

| Tipo | Qué es | Su guía |
|---|---|---|
| `explicativo` | Explica algo sorprendente y verdadero: una pregunta o un hecho imposible, su mecanismo y el remate. Es el de siempre, y el que se usa si no se dice nada. | `explicativo.md` |
| `historia` | Una historia corta inventada, contada en segunda o tercera persona, que va a peor y acaba en una imagen. | `historia.md` |
| `momento` | Un instante real (de deporte, de ciencia, de un oficio) contado como una escena, con sus hechos y sus fuentes. | `momento.md` |

Todos comparten lo que no cambia (METODO.md): el hook se juzga con su imagen, cada frase se puede ver pasar, una palabra
clave por frase, el cierre es el del creador, y `guion.json` tiene la misma forma.

## Un tipo nuevo

Un tipo de guion es un archivo `guiones/<tipo>.md` con: para qué sirve, la estructura frase a frase, cómo es su hook,
qué va en `idea.md`, qué no se hace nunca y un ejemplo real de la carpeta. Se añade a la tabla de arriba y a los
`guiones` de los looks que lo admitan. No se inventa un tipo para un solo vídeo.
