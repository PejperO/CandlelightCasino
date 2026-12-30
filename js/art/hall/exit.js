/* Drzwi na dwór, widziane z sali samym kątem oka: uchylone skrzydło na lewej krawędzi, smuga zimnego światła i wieszak. */
import { C } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { rack } from '../story/coat.js';

/** (h): wysokość drzwi. Zwraca { art, beam }: skrzydło z wieszakiem i smugę światła, obie od lewej krawędzi ekranu. */
export function exitDoor(h, coats, off = 0) {
  const beam = new Surface(112 + off, h + 26), art = new Surface(46 + off, h + 6), tall = h - 4;
  // światło rozchodzi się po posadzce klinem i gaśnie z odległością, najmocniejsze zaraz za progiem
  for (let y = 0; y < beam.h; y++) for (let x = 0; x < beam.w; x++) {
    const v = (x - off) / (beam.w - off - 6), u = (y - tall * 0.86) / (tall * 0.42), wide = 0.3 + v * 0.62, lean = u + 0.12 - v * 0.1;
    const lit = (1 - Math.max(0, v)) * Math.min(1, (1 - Math.abs(lean) / wide) * 2.4);
    if (v < 1 && dither(x, y, lit * 0.92)) beam.set(x, y, dither(x + 1, y, lit * 1.5 - 0.95) ? 'b4' : dither(x, y + 1, lit * 1.6 - 0.3) ? 'b3' : 'b2');
  }
  // wieszak stoi tuż za drzwiami
  const stand = rack(Math.min(4, coats));
  const at = [off + 7, Math.round(tall * 0.5) - 11];
  art.blit(stand, ...at);
  // zimny brzeg od strony drzwi
  for (let y = 9; y < 40; y++) for (let x = 0; x < 6; x++) if (stand.get(x, y) && stand.get(x, y) !== C.n0) { art.set(at[0] + x, at[1] + y, 'b4'); break; }
  // skrzydło widać od strony krawędzi: kilka desek w ostrym skrócie
  const w = off + 8;
  for (let x = 0; x < w; x++) { const top = Math.round((x / w) * 5); for (let y = top; y < tall; y++) art.set(x, y, x === w - 1 ? 'n0' : x === w - 2 ? 'b4' : x === w - 3 ? 'b3' : x % 4 === 3 ? 'n0' : x % 4 ? 'w1' : 'w2'); art.set(x, top - 1, 'n0').set(x, tall, 'n0'); }
  for (const y of [Math.round(tall * 0.2), Math.round(tall * 0.76)]) art.rect(0, y - 1, w - 1, 6, 'n0').rect(0, y, w - 2, 4, 'n3').rect(0, y, w - 2, 1, 'n5');
  art.rect(w - 6, Math.round(tall * 0.5), 5, 4, 'n0').rect(w - 5, Math.round(tall * 0.5), 3, 3, 'g3');
  // nawiany śnieg
  for (let x = 0; x < w + 9; x++) { const high = 2.4 + Math.sin(x * 0.7) - Math.max(0, x - w) * 0.24; for (let y = 0; y < high; y++) art.set(x, tall + 1 - y, y > high - 1.7 ? 'i4' : 'b4'); }
  return { art, beam };
}
