/* Sala, w której nikt nie gra od bardzo dawna: bez dachu, bez ognia i pod śniegiem. Powstaje z tych samych rysunków co zwykła. */
import { remap } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { illuminate, random } from '../room.js';
import { snowed } from '../seasons.js';
import { heavens } from '../tower.js';

/** Bez ognia wszystko, co ciepłe, jest sine. */
const DEAD = remap({
  r0: 'n0', r1: 'n1', r2: 'n2', r3: 'n3', r4: 'n4', r5: 'n5', g0: 'n1', g1: 'n2', g2: 'n3', g3: 'n4', g4: 'n5', g5: 'i1', w0: 'n0', w1: 'n1', w2: 'n2', w3: 'n3', w4: 'n4', w5: 'n5',
  e0: 'b0', e1: 'b0', e2: 'b1', e3: 'b1', e4: 'b2', e5: 'b3', i0: 'n3', i1: 'n4', i2: 'n5', i3: 'b4', i4: 'b4',
});

/** wall: ściana i podłoga, standing: to, co stoi przy ścianie ({ x, y, art }), tables: stoły, w kolejności od tylnych. */
export function wreck({ wall, standing, tables, floor }) {
  const { w, h } = wall, s = new Surface(w, h), rnd = random(23), left = new Surface(w, h), block = [27, 14];
  s.blit(heavens(w, floor + 44, { seed: 21, moon: [Math.round(w * 0.42), Math.round(floor * 0.36), 9] }), 0, 0);
  left.blit(wall, 0, 0);
  for (const { x, y, art } of standing) left.blit(art, x, y);
  // mur zachował się po bokach, a pośrodku runął razem z dachem. Brzeg idzie po fugach, więc widać, że to kamienie
  const tops = Array.from({ length: Math.ceil(w / 9) + 1 }, (_, i) => { const u = Math.abs((i * 9) / w - 0.46) * 2, high = 0.86 - u ** 1.7 * 0.95 + Math.sin(i * 1.3) * 0.07 + Math.sin(i * 0.47 + 1) * 0.1; return Math.round((floor * Math.max(-0.1, Math.min(0.88, high))) / (block[1] / 2)) * (block[1] / 2); });
  for (let x = 0; x < w; x++) for (let y = 0; y < Math.min(floor, tops[Math.floor(x / 9)]); y++) left.set(x, y, 0);
  s.blit(snowed(left.recolored(DEAD), 4), 0, 0);
  // na podłodze zaspy, wyższe pod murem
  for (let y = floor - 5; y < h; y++) for (let x = 0; x < w; x++) {
    const v = (y - floor) / (h - floor), drift = Math.sin(x * 0.021 + y * 0.09) * 0.2 + Math.sin(x * 0.047 - y * 0.13 + 2) * 0.13, bank = 5 * Math.exp(-(((x / w - 0.46) * 4) ** 2)) + Math.sin(x * 0.2);
    if (y < floor - bank) continue;
    const tone = 0.7 + drift + Math.max(0, 0.45 - v * 3);
    if (dither(x, y, tone)) s.set(x, y, dither(x + 1, y + 1, (tone - 0.6) * 0.9) ? 'b4' : 'b3');
  }
  // co drugi stół leży na jednym boku
  tables.forEach(({ x, y, art }, i) => {
    const old = art.recolored(DEAD), lean = [7, 0, -9, 5, 0, -6][i % 6];
    for (let k = 0; k < 7; k++) { const cx = rnd() * old.w, cy = old.h * (0.55 + rnd() * 0.45), r = 3 + rnd() * 6; for (let j = -r; j < r; j++) for (let a = -r; a < r; a++) if (Math.abs(a) + Math.abs(j) * 1.4 < r && old.get(cx + a, cy + j)) old.set(cx + a, cy + j, 0); }
    const tipped = new Surface(old.w, old.h + 12);
    for (let a = 0; a < old.w; a++) for (let j = 0; j < old.h; j++) { const c = old.get(a, j); if (c) tipped.set(a, j + 6 + Math.round(((a / old.w) - 0.5) * lean), c); }
    s.blit(snowed(tipped, 3), x, y - 4);
  });
  return illuminate(s, [{ x: w * 0.42, y: floor * 0.4, rx: w * 0.5, ry: h * 0.6, power: 0.55 }, { x: w * 0.42, y: h * 0.75, rx: w * 0.45, ry: h * 0.4, power: 0.35 }], { ambient: 0.42 });
}
