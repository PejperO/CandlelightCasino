/* Zapis powierzchni do PNG, żeby dało się obejrzeć rysunki i zrobić ikony bez przeglądarki. */
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { RGB } from '../js/gfx/palette.js';

/** PNG z paletą, czyli dokładnie to, co jest w grze: numer koloru na piksel. background: kolor zamiast przezroczystości. */
export function encodePNG(surface, scale = 1, background = null) {
  const w = surface.w * scale, h = surface.h * scale;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) {
    const from = Math.floor(y / scale) * surface.w, at = y * (w + 1) + 1;
    for (let x = 0; x < w; x++) raw[at + x] = surface.px[from + Math.floor(x / scale)];
  }
  const chunk = (type, data) => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, 'latin1');
    data.copy(out, 8);
    out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 3, 0, 0, 0], 8);
  const colors = [background || RGB[0], ...RGB.slice(1)];
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('PLTE', Buffer.from(colors.flat())), chunk('tRNS', Buffer.from([background ? 255 : 0])),
    chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

export const savePNG = (path, surface, scale, background) => writeFileSync(path, encodePNG(surface, scale, background));
