/*
 * Pięć płomieni nie ma stołu: gra się na posadzce, tam, gdzie leży znak. To ta sama posadzka, którą widać z daleka, tylko oglądana z bliska.
 */
import { DARKER, remap } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { random } from '../room.js';

/** Czerwony odblask żaru na kamieniu. */
const BLUSH = remap({ n1: 'r0', n2: 'r0', n3: 'r1', n4: 'r2' });

/**
 * Płyty w prawdziwym skrócie: ich fugi schodzą się daleko za ścianą, a im bliżej, tym są większe. sign: [cx, cy, rx, ry], czyli znak, który
 * na nich leży. Z jego kształtu wynika, jak bardzo z góry patrzymy. size: bok płyty w tym miejscu, w którym leży środek znaku.
 */
export function paving(s, y0, y1, [cx, cy, rx, ry], { size = 60, seed = 5 } = {}) {
  const { w } = s, rnd = random(seed), lean = rx / ry, far = (cy - y0) * 1.1, near = cy - y0 + far, rows = new Map(), ids = new Int32Array(w * (y1 - y0 + 2)), stones = [];
  /** Rząd płyt: gdzie kończy się każda z nich. Szerokości są różne, więc fugi się mijają. */
  const row = (n) => {
    if (!rows.has(n)) {
      const ends = [], from = stones.length;
      for (let u = -w * 1.6 - rnd() * size; u < w * 1.6; stones.push({ tone: rnd() < 0.25 ? 1 : 2 })) ends.push(u += size * (0.78 + rnd() * 0.5));
      rows.set(n, { ends, from });
    }
    return rows.get(n);
  };
  for (let y = y0; y < y1 + 2; y++) {
    const t = y - y0 + far, deep = lean * near * (1 - near / t), { ends, from } = row(Math.floor(deep / size + 0.35)); // fuga omija poziome ramię gwiazdy
    for (let x = 0, i = 0; x < w; x++) { while (ends[i] < ((x - cx) * near) / t) i++; ids[(y - y0) * w + x] = from + i; }
  }
  const id = (x, y) => ids[Math.max(0, y - y0) * w + Math.max(0, Math.min(w - 1, x))];
  for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
    const own = id(x, y), { tone } = stones[own], grain = rnd();
    const c = id(x + 1, y) !== own || id(x, y + 1) !== own ? 'n0' : id(x - 1, y) !== own || id(x, y - 1) !== own ? `n${tone + 1}` : id(x, y + 2) !== own ? `n${tone - 1}` : grain < 0.016 ? `n${tone - 1}` : grain > 0.986 ? `n${tone + 1}` : `n${tone}`;
    s.set(x, y, c);
  }
  // pęknięcia, każde z jaśniejszym brzegiem
  for (let i = 0; i < w / 40; i++) {
    let x = rnd() * w, y = y0 + 12 + rnd() * (y1 - y0 - 20), long = 6 + rnd() * 16;
    const drift = rnd() * 2 - 1;
    while (long-- > 0 && y < y1) { s.set(x + 1, y, 'n3').set(x, y, 'n0'); x += drift + rnd() * 2 - 1; y += rnd() < 0.7 ? 1 : 0; }
  }
  // cień pod ścianą
  return s.tint(0, y0, w, 3, DARKER).tint(0, y0 + 3, w, 4, DARKER, 0.5);
}

/** Znak wykuty w kamieniu: bruzda z jaśniejszym dolnym brzegiem, a dookoła odblask żaru. marks: punkty z actors/sigil.js. */
export function carve(s, marks) {
  const shine = new Surface(s.w, s.h);
  for (const { x, y } of marks) for (let j = -2; j <= 3; j++) for (let i = -3; i <= 3; i++) if (dither(x + i, y + j, 0.62 - (Math.abs(i) + Math.abs(j)) * 0.14)) shine.set(x + i, y + j, 'r0');
  shine.px.forEach((on, i) => { if (on) s.px[i] = BLUSH[s.px[i]]; });
  for (const { x, y } of marks) s.set(x, y + 1, 'n3');
  for (const { x, y } of marks) s.set(x, y, 'n0');
  return s;
}

/** Cień karty, która wisi nad posadzką: płaska plama pod nią. */
export function hoverShade(s, cx, cy, rx, ry = 4) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1 && x >= 0 && x < s.w && y >= 0 && y < s.h && dither(x, y, (1 - d) * 1.7)) s.px[y * s.w + x] = DARKER[DARKER[s.px[y * s.w + x]]];
  }
}
