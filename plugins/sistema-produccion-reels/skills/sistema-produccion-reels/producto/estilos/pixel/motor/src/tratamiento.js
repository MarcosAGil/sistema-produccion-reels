// La plantilla original no requiere un archivo de variante. El proyecto que sí la usa
// sustituye seleccion.js por el cargador local antes de que arranque el dibujo.
const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
export function prepararConsola({paleta}) {
  const colores = paleta.map(hex => hex.slice(1).match(/../g).map(c=>parseInt(c,16)));
  // Levantar la media sombra sin lavar la tinta. La trama permanece fija en la rejilla.
  const tabla = Array.from({length:256},(_,l) => {
    const valor = Math.pow(Math.max(0,(l-15)/220),.8)*3;
    return bayer.map(b=>colores[Math.min(3,Math.max(0,Math.floor(valor+.5+(b-7.5)*.045)))]);
  });
  return function convertir(d,w,h) {
    for(let y=0,k=0;y<h;y++) for(let x=0;x<w;x++,k+=4) {
      const l=(54*d[k]+183*d[k+1]+19*d[k+2]+128)>>8;
      const color=tabla[l][(y%4)*4+x%4];
      d[k]=color[0]; d[k+1]=color[1]; d[k+2]=color[2];
    }
  };
}
