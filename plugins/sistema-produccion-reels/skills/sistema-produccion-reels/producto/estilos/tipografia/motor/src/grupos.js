// Grupos que deben entrar juntos en la caja de texto.
const unidad = /^(?:€|£|\$|%|‰|°C|°F|kg|g|mg|cm|m|km|km\/h|m²|m³|ml|l|ms|s|min|h|kW|kWh|MB|GB|TB|px|fps)[.,:;!?…]?$/u;
export function grupos(str) {
  const partes=String(str).normalize('NFC').trim().split(/\s+/u).filter(Boolean);
  const salida=[];
  for(const p of partes) {
    const anterior=salida.at(-1);
    if(anterior && ((unidad.test(p) && /\d$/.test(anterior)) || /^[¿¡(]+$/.test(anterior) ||
      (/^[+−-]?\d{1,3}(?: \d{3})*$/.test(anterior) && /^\d{3}(?:,\d+)?$/.test(p)))) {
      salida[salida.length-1]=anterior+' '+p;
    } else salida.push(p);
  }
  return salida;
}
