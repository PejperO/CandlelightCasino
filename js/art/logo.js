/* Logo z liter czcionki royal: powiększone, wygładzone i pozłocone. */
import { C } from '../gfx/palette.js';
import { snowed } from './seasons.js';
import { Surface } from '../gfx/surface.js';
import { royal10 } from './font.js';
import { CANDLE, WICK } from './props.js';

/** Powiększenie 3x, które ścina schodki zamiast powielać kwadraty (Scale3x). */
export function scale3x(src) {
  const s = new Surface(src.w * 3, src.h * 3);
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const [a, b, c, d, e, f, g, h, i] = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => src.get(x + dx, y + dy)));
      const out = b === h || d === f ? Array(9).fill(e) : [
        d === b ? d : e, (d === b && e !== c) || (b === f && e !== a) ? b : e, b === f ? f : e,
        (d === b && e !== g) || (d === h && e !== a) ? d : e, e, (b === f && e !== i) || (h === f && e !== c) ? f : e,
        d === h ? d : e, (d === h && e !== i) || (h === f && e !== g) ? h : e, h === f ? f : e,
      ];
      out.forEach((color, n) => s.set(x * 3 + (n % 3), y * 3 + ((n / 3) | 0), color));
    }
  }
  return s;
}

/**
 * Napis w złocie: światło na górnych krawędziach, cień na dolnych, a pod spodem burgundowa grubość.
 * margin: miejsce nad i pod literami na polskie znaki. scale: 1, 2, 3 albo 6.
 */
export function gilded(text, { scale = 3, depth = 4, bow = 0, side = ['r2', 'r1'], margin = 0 } = {}) {
  const flat = new Surface(royal10.measure(text), 10 + margin * 2);
  royal10.draw(flat, text, 0, margin, 1);
  let big = scale === 6 ? scale3x(flat).scale2x() : scale === 3 ? scale3x(flat) : scale === 2 ? flat.scale2x() : flat;
  if (bow) {
    // litery na łuku: każda przesunięta w pionie, bez obracania
    const arched = new Surface(big.w, big.h + bow);
    let x = 0;
    for (const ch of text) {
      const w = royal10.measure(ch) * scale, at = ((x + w / 2) / big.w) * 2 - 1;
      arched.blit(big.crop(x, 0, w, big.h), x, Math.round(bow * at * at));
      x += w + scale;
    }
    big = arched;
  }
  const face = new Surface(big.w, big.h), h = 10 * scale;
  for (let x = 0; x < big.w; x++) {
    // gradient liczony od góry litery, nie od góry napisu na łuku
    const shift = margin * scale + (bow ? Math.round(bow * ((x / big.w) * 2 - 1) ** 2) : 0);
    for (let y = 0; y < big.h; y++) {
      if (!big.get(x, y)) continue;
      const t = (y - shift) / h;
      let c = t < 0.2 ? 'g4' : t < 0.5 ? 'g3' : t < 0.56 ? 'g4' : t < 0.8 ? 'g3' : 'g2';
      if (!big.get(x, y - 1) || !big.get(x - 1, y)) c = t < 0.55 ? 'g5' : 'g4';
      else if (!big.get(x, y + 1) || !big.get(x + 1, y)) c = t < 0.5 ? 'g2' : 'g1';
      face.set(x, y, c);
    }
  }
  const s = new Surface(big.w, big.h + depth);
  for (let d = depth; d > 0; d--) s.blit(face, 0, d, { map: new Uint8Array(256).fill(C[side[d > depth / 2 ? 1 : 0]]) });
  s.blit(face, 0, 0);
  return s.outlined('n0', true).outlined('n0');
}

const CROWN = Surface.from(`
...............kk...............
..............kOOk..............
..............kWYk..............
.kk............kk............kk.
kOWk..........kWWk..........kOWk
kWYk.........kWYYGk.........kWYk
.kkk.........kWYYGk.........kkk.
..kWk.......kWYYYYGk.......kYk..
..kWYk.....kWYYYYYYGk.....kYGk..
..kWYYk...kWYYYrrYYYGk...kYYGk..
..kWYYYk.kWYYYrqRrYYYGk.kYYYGk..
..kWYYYYkWYYYYrRRrYYYYGkYYYYGk..
..kWYYYYYYYYYYYrrYYYYYYYYYYYGk..
..kWYYYYYYYYYYYYYYYYYYYYYYYYGk..
..kGYYYYYYYYYYYYYYYYYYYYYYYGGk..
..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..
..kWOWWWWWWWWWWWWWWWWWWWWWWYYk..
..kWbBWWrqWWbBWWrqWWbBWWrqWYYk..
..kYBbYYRrYYBbYYRrYYBbYYRrYYGk..
..kGGGGGGGGGGGGGGGGGGGGGGGGGGk..
...kkkkkkkkkkkkkkkkkkkkkkkkkk...`, {
  k: 'n0', O: 'g5', W: 'g4', Y: 'g3', G: 'g2', r: 'r2', R: 'r3', q: 'r4', b: 'b4', B: 'b3',
});

/** Całe logo: korona, BLACK na łuku i JACK pod spodem. */
export function logo(scale = 3) {
  const top = gilded('BLACK', { scale, depth: scale + 1, bow: scale * 2 });
  const bottom = gilded('JACK', { scale, depth: scale + 1 });
  const crownH = CROWN.h - 5, w = Math.max(top.w, bottom.w);
  const s = new Surface(w, crownH + top.h + bottom.h - scale * 3);
  s.blit(bottom, (w - bottom.w) / 2, crownH + top.h - scale * 3);
  s.blit(top, (w - top.w) / 2, crownH);
  s.blit(CROWN, (w - CROWN.w) / 2, 0);
  return s;
}

/** Logo gry: Candlelight nad wielkim CASINO, a na skrajnych literach stoją dwie świece. Płomienie rysuje się osobno w punktach wicks. snow: na wielkich literach leży śnieg. */
export function houseLogo({ snow = false } = {}) {
  const top = gilded('CANDLELIGHT', { scale: 1, depth: 2 }), word = gilded('CASINO', { scale: 3, depth: 4, bow: 6 }), big = snow ? snowed(word) : word, up = top.h - 2;
  const s = new Surface(big.w, big.h + up).blit(big, 0, up).blit(top, Math.round((big.w - top.w) / 2), 0), wicks = [];
  // druga świeca pali się już dłużej, więc jest krótsza
  for (const [x, burnt] of [[9, 0], [big.w - 21, 3]]) {
    const y = up + 7 - CANDLE.h + burnt, neck = 4;
    s.blit(CANDLE.crop(0, neck + burnt, CANDLE.w, CANDLE.h - neck - burnt), x, y + neck).blit(CANDLE.crop(0, 0, CANDLE.w, neck), x, y);
    wicks.push([x + WICK[0][0], y + WICK[0][1]]);
  }
  return { art: s, wicks };
}
