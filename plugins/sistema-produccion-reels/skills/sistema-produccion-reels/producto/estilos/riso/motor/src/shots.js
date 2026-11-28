// shots.js: los planos del vídeo. ESTE ARCHIVO SE REESCRIBE ENTERO PARA CADA VÍDEO (mira estilos/riso/GUIA.md).
// Aquí hay un solo plano de partida, neutro, que enseña cómo se usa el kit; no es de ningún tema.
//
// Un plano: { nombre, start, end, tr, camara, dibuja(lt, t, u) }   (el contrato entero, en main.js)
//   start, end  segundos del vídeo. Con voz: cuando('palabra', reserva) o v.t('palabra') (v sale de camara.js)
//   dibuja      imprime el fotograma, siempre en este orden:
//                 hoja()                                  papel limpio
//                 campo / cielo / franjas / rayos         el fondo a sangre, trama gruesa (su propia capa)
//                 impreso(TRAMA.mundo, { shapes: true }, () => { ... })   las cosas, trama media
//                 finHoja()                               la hoja al fotograma
//                 encima(...) / lupa(...)                 lo que flota encima, en su hojita (rótulos, la lupa)
//   Todo sale de lt (el segundo dentro del plano) y u (0 a 1 en el plano): nada se guarda de un fotograma a otro.
import { v, cuando, quieta, acerca, aleja, paneo, claves, empujon, golpe } from './camara.js';
import { entra, salta, oscila, curva, tramo } from './base.js';
import { TONO, TRAMA, hoja, finHoja, impreso, oscurece, aclara, girado, estira, recorta, suelta, funde } from './imprenta.js';
import { campo, cielo, franjas, rayos, suelo, pared, juntas, horizonte, ventanal, resplandor, marcas, confeti } from './fondos.js';
import { sombra, bola, bloque, cilindro, placa, planta, taza, mesa, casa, moneda, nube, sol, arbol, humo, cristal, vaso, engranaje, hucha, herramienta } from './figuras.js';
import { persona, cabeza, busto, mano, bicho } from './personas.js';
import { movil, portatil, ventana, filas, boton, cursor, burbuja, icono, carga, codigo, terminal, tecla, teclado } from './pantallas.js';
import { etiqueta, tarjeta, titular, cifra, sello, flecha, proceso, barras, quesito, subraya, encima, lupa } from './rotulos.js';

const FIN = (v ? v.duracion : 5) + 0.5;      // sin voz (la plantilla sola), 5 s

export const SHOTS = [
  {
    // 01 · muestra: UNA COSA GRANDE EN UNA ESCENA DE TRES TÉRMINOS (no es la única composición: mira GUIA.md, sección 5).
    //   fondo: cielo degradado + horizonte (dos siluetas) · medio: la cosa, el 60 % del ancho, sobre la línea de suelo
    //   primer término: algo cortado por el borde de abajo · el suelo con textura llena el tercio de abajo
    nombre: 'muestra', start: 0, end: FIN, tr: 'cut',
    camara: acerca([540, 960], 1.0, 1.1),
    dibuja(lt) {
      hoja();
      cielo(TONO.turquesa, { rosa: 0.25, amarillo: 0.85 }, { y0: 250, y1: 1150,     // 1. el cielo: degradado (los puntos crecen)
        luz: () => { resplandor(760, 620, 420, { amarillo: 0.8 }); sol(760, 620, 120, lt); } });
      impreso(TRAMA.mundo, { shapes: true }, () => {                                // 2. fondo lejano y suelo
        horizonte(1120, 'ciudad', { alto: 380, tono: TONO.lila, clave: 'lejos', motas: false });
        horizonte(1200, 'ciudad', { alto: 260, tono: TONO.marino, clave: 'cerca' });
        suelo(1200, TONO.naranja, { juntas: 'ladrillo' });
      });
      impreso(TRAMA.mundo, { shapes: true }, () => {                                // 3. término medio: LA COSA, grande
        sombra(540, 1240, 720);
        estira(540, 1240, 1, 0.2 + 0.8 * entra(lt, 0.2, 0.45), () =>
          bloque(520, 1240, 600, 520, 200, { turquesa: 0.75 }, { frente: (x0, y0, w, h) => placa(x0 + w * 0.2, y0 + h * 0.25, w * 0.6, h * 0.3, TONO.amarillo) }));
        planta(130, 1700, 520, lt);                                                 // 4. primer término, cortado abajo
        planta(1000, 1780, 420, lt + 1);
      });
      finHoja();
      encima([600, 300, 1000, 460], () => etiqueta('tu idea', 800, 380, 70, { s: salta(lt, 1.0) }));   // 5. solo si el subtítulo no lo dice
    },
  },
];
// lo que no usa este plano de muestra, para que se vea que existe (bórralo en un vídeo)
void [cuando, quieta, aleja, paneo, claves, empujon, golpe, oscila, curva, tramo, oscurece, aclara, girado, recorta, suelta, funde, campo, franjas, rayos, pared, juntas, ventanal, marcas, confeti, bola, cilindro, taza, mesa, casa, moneda, nube, arbol, humo, cristal, vaso, engranaje, hucha, herramienta, persona, cabeza, busto, mano, bicho, movil, portatil, ventana, filas, boton, cursor, burbuja, icono, carga, codigo, terminal, tecla, teclado, tarjeta, titular, cifra, sello, flecha, proceso, barras, quesito, subraya, lupa];
