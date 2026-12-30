/*
 * Kręte schody z sali na wieżę: szyb w murze, a w nim kamienny słup, wokół którego owijają się stopnie z czerwonym chodnikiem i złota poręcz.
 * Kto nie ma klucza, ten widzi na dole sznur z kłódką.
 */
import { DARKER, remap } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { CROWN } from './tower.js';

/** O ile pikseli wznosi się jeden stopień, ile stopni ma pełny obrót i jak wysoko nad nimi jest poręcz. */
const RISE = 3, ROUND = 13, RAIL = 9;
/** Pod tym kątem zaczyna się pierwszy stopień: z przodu, trochę z lewej, od strony wejścia. */
const START = (Math.PI * 7) / 9;
/** Słup w walcowym świetle. */
const PILLAR = ['n2', 'n3', 'n4', 'n5', 'n5', 'n4', 'n3', 'n3', 'n2'];
const FAR = remap({ r4: 'r2', r3: 'r1', r2: 'r1', g5: 'g3', g4: 'g2', g3: 'g1', n5: 'n3', n4: 'n2', n3: 'n2' });

const LOCK = Surface.from(`
..kkk..
.kYYGk.
.kYkGk.
kkkkkkk
kYYYYGk
kYGkGGk
kYGkGGk
kGGGGgk
kkkkkkk`, { k: 'n0', Y: 'g5', G: 'g3', g: 'g2' });

/** r: promień schodów, h: od sufitu do posadzki, open: klucz już jest, więc sznur wisi odpięty, a z góry pada światło. */
export function stairway({ r, h, open }) {
  const wide = r * 2 + 9, s = new Surface(wide, h + 8), cx = (wide - 1) / 2, tilt = 0.52, base = h - 2;
  // szyb: okrągła wnęka w murze, ciemna w głębi, w ramie z ciosanego kamienia
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < wide; x++) {
      const u = Math.abs(x - cx) / (wide / 2), edge = Math.min(x, wide - 1 - x), glow = open ? 1 - y / (h * 0.62) : 0;
      if (edge < 3) s.set(x, y, y % 11 === (x > cx ? 5 : 0) || edge === 2 ? 'n0' : edge ? 'n4' : 'n5');
      else s.set(x, y, dither(x, y, glow * 1.5 - u * 0.4) ? (dither(x + 1, y + 2, glow * 1.4 - 0.7 - u * 0.4) ? 'g1' : 'g0') : (y % 9 === 0 || (x + (Math.floor(y / 9) % 2) * 5) % 10 === 0) ? 'n0' : dither(x, y, u * 0.8) ? 'n0' : 'n1');
    }
  }
  const count = Math.ceil((h + 20) / RISE), at = (angle, rho, level) => [cx + Math.cos(angle) * rho, base - level + Math.sin(angle) * rho * tilt];
  const back = new Surface(s.w, s.h), front = new Surface(s.w, s.h);
  for (const layer of [back, front]) {
    for (let i = 0; i <= count; i++) {
      const from = START - (i * Math.PI * 2) / ROUND, level = (i + 1) * RISE;
      for (let k = 0; k < 12; k++) {
        const angle = from - (k / 12) * ((Math.PI * 2) / ROUND), near = Math.sin(angle) > -0.08;
        if (near !== (layer === front)) continue;
        for (let rho = 3; rho <= r; rho += 0.5) {
          const [x, y] = at(angle, rho, level), u = rho / r, carpet = u > 0.3 && u < 0.88;
          layer.set(Math.round(x), Math.round(y), carpet ? (k < 2 ? 'r4' : k > 9 ? 'r2' : 'r3') : u >= 0.96 ? 'g3' : k < 2 ? 'n5' : 'n4');
        }
        // bok stopnia, widoczny tylko z przodu
        const [x, y] = at(angle, r, level);
        if (near) for (let d = 1; d <= RISE + 4; d++) layer.set(Math.round(x), Math.round(y) + d, d === 1 ? 'g2' : d > RISE + 3 ? 'n0' : d > RISE + 1 ? 'n1' : k < 2 ? 'n2' : 'n3');
      }
    }
    // poręcz idzie po zewnętrznej stronie, co stopień słupek
    for (let i = 0; i <= count * 12; i++) {
      const angle = START - (i / 12) * ((Math.PI * 2) / ROUND), near = Math.sin(angle) > -0.08, [x, y] = at(angle, r, (i / 12 + 1) * RISE), px = Math.round(x), py = Math.round(y);
      if (near !== (layer === front)) continue;
      if (i % 12 === 6) layer.rect(px, py - RAIL, 1, RAIL, 'g2');
      layer.set(px, py - RAIL, 'g4').set(px, py - RAIL + 1, 'g1');
    }
  }
  s.blit(back, 0, 0, { map: FAR });
  PILLAR.forEach((c, i) => s.rect(Math.round(cx) - 4 + i, 0, 1, base + 2, c));
  for (let y = 7; y < base; y += 12) s.rect(Math.round(cx) - 4, y, PILLAR.length, 1, 'n1');
  s.rect(Math.round(cx) - 5, 0, 1, base + 2, 'n0').rect(Math.round(cx) + 5, 0, 1, base + 2, 'n0');
  // cień, który stopnie rzucają na słup
  for (let y = 0; y < s.h; y++) for (let x = Math.round(cx) - 4; x <= Math.round(cx) + 4; x++) if (!front.get(x, y) && front.get(x, y - 3)) s.set(x, y, DARKER[s.get(x, y)]);
  s.blit(front.outlined('n0').crop(1, 1, s.w, s.h), 0, 0);
  return gateway(s, cx, base, r, open);
}

/** Dwa złote słupki u dołu, a między nimi sznur z kłódką albo sam sznur, odpięty i zwinięty na bok. */
function gateway(s, cx, base, r, open) {
  const posts = [Math.round(cx - r - 1), Math.round(cx + r - 1)], top = base - 20;
  for (const x of posts) s.rect(x - 1, top - 1, 5, 25, 'n0').rect(x, top, 3, 23, 'g2').rect(x, top, 1, 23, 'g4').ellipse(x + 1, top - 2, 2.6, 2.6, 'n0').ellipse(x + 1, top - 2, 1.7, 1.7, 'g4').set(x, top - 3, 'g5');
  const [left, right] = [posts[0] + 3, posts[1] - 1], mid = (left + right) / 2, rope = (x, y) => { s.set(x, y - 1, 'n0').set(x, y, 'r5').set(x, y + 1, 'r3').set(x, y + 2, 'r2').set(x, y + 3, 'n0'); };
  if (open) { for (let y = 0; y < 13; y++) { const x = posts[0] + 4 + Math.round(Math.sin(y * 0.5)); s.rect(x - 1, top + 2 + y, 4, 1, 'n0').rect(x, top + 2 + y, 2, 1, y > 10 ? 'g3' : 'r3').set(x, top + 2 + y, y > 10 ? 'g4' : 'r4'); } }
  else { for (let x = left; x <= right; x++) rope(x, top + 2 + Math.round(6 * (1 - ((x - mid) / (right - mid)) ** 2))); s.blit(LOCK, Math.round(mid) - 3, top + 7); }
  // korona wisi na słupie tam, gdzie akurat nie ma stopni
  const free = START + Math.PI, lift = ((free - Math.PI / 2) / (Math.PI * 2)) * ROUND * RISE;
  return s.blit(CROWN, Math.round(cx) - 7, Math.round(base - lift - 7));
}
