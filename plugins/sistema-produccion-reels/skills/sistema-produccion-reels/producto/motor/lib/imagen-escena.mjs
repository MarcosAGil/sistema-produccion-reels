// Un JPEG válido puede contener los bytes de una etiqueta SVG dentro del flujo comprimido.
// En algunas versiones de Canvas el detector de SVG se adelanta al decodificador JPEG.
import {loadImage} from '@napi-rs/canvas';
import {execFileSync} from 'node:child_process';
export async function leerFotograma(bytes) {
  try {
    return await loadImage(bytes);
  } catch (error) {
    if (bytes[0]!==255 || bytes[1]!==216 || bytes[2]!==255 ||
        !bytes.includes('<svg') || !/Invalid SVG image/i.test(error.message)) throw error;
    const png=execFileSync('ffmpeg',[
      '-v','error','-xerror','-f','mjpeg','-i','pipe:0','-frames:v','1',
      '-f','image2pipe','-c:v','png','pipe:1'
    ],{input:bytes,maxBuffer:32*1024*1024,timeout:20000,stdio:['pipe','pipe','pipe']});
    return loadImage(png);
  }
}
