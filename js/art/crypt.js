/* Drugi stół: mur, skarby za plecami krupiera, czarne sukno i to, co pilnuje drzwi. */
import { remap } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { stones } from './castle.js';
import { random } from './room.js';

/** Zimny ogień świec. */
export const COLD = remap({ r4: 'b2', g3: 'b3', g4: 'b4', g5: 'i4' });
/** Czarny lakier zamiast drewna i sukno koloru zakrzepłej krwi. */
export const GLOOMY = remap({
  w0: 'n0', w1: 'n0', w2: 'n1', w3: 'n2', w4: 'n3', w5: 'n4',
  e0: 'n0', e1: 'n0', e2: 'r0', e3: 'r1', e4: 'r2', e5: 'r3',
});
/** Samo drewno na czarno, a reszta kolorów bez zmian. */
export const EBONY = remap({ w0: 'n0', w1: 'n0', w2: 'n1', w3: 'n2', w4: 'n3', w5: 'n4' });
/** Wnętrze panelu z przyciskami: czerń w złotą kratkę. */
export const LACQUER = remap({ w1: 'n0', w2: 'n1', w3: 'n2', w4: 'n3', w5: 'n4', r0: 'n0', r1: 'n1', r2: 'n2', e0: 'n0' });

/* ---------- mur i skarby ---------- */

/** Zimny, ciemny mur. */
export const masonry = (s, x, y, w, h, options) => stones(s, x, y, w, h, { tone: 2, ...options });

const FROST = ['b3', 'b3', 'b3', 'b2', 'b2', 'b1'];
/** Okrągłe wejście do skarbca: stalowa obręcz na nitach, a w środku zimna poświata, na której widać rogi krupiera. */
export function portal(s, cx, cy, r) {
  for (let y = Math.floor(cy - r - 8); y <= cy + r + 8; y++) {
    for (let x = Math.floor(cx - r - 8); x <= cx + r + 8; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), at = (d / r) * (FROST.length - 1), low = Math.floor(at), lit = (-dx - dy) / d;
      if (d < r) s.set(x, y, FROST[Math.min(FROST.length - 1, low + (dither(x, y, at - low) ? 1 : 0))]);
      else if (d < r + 7) s.set(x, y, d < r + 1 || d > r + 6 ? 'n0' : d < r + 2 ? 'n2' : d > r + 5 ? (lit > 0.3 ? 'n5' : 'n3') : lit > 0.9 ? 'n5' : lit > -0.4 ? 'n4' : 'n3');
    }
  }
  for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 8) * Math.PI, x = cx + Math.cos(a) * (r + 3.5), y = cy + Math.sin(a) * (r + 3.5); s.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, 'n1').rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, 'g3').set(Math.round(x) - 1, Math.round(y) - 1, 'g5'); }
  return s;
}

const L = { k: 'n0', g: 'g1', G: 'g2', Y: 'g3', W: 'g4', O: 'g5', r: 'r2', R: 'r3', q: 'r4', p: 'r5', b: 'b1', B: 'b2', C: 'b3', D: 'b4', e: 'e3', E: 'e4', F: 'e5', i: 'i1', I: 'i2', L: 'i3', M: 'i4', n: 'n1', N: 'n2', m: 'n3', a: 'r0', A: 'r1' };
const sprite = (rows) => Surface.from(rows, L);
const COINS = [
  ['.WWW.', 'YGYYk', '.kkk.'], ['.YWW.', 'GYYYk', '.kkk.'], ['.OWW.', 'WYYGk', '.kkk.'], ['.WY.', 'WYYk', 'YYGk', '.kk.'],
].map(sprite);
const GEMS = [['.q.', 'qpR', '.r.'], ['.D.', 'CDB', '.B.'], ['.F.', 'EFe', '.e.']].map(sprite);
const TREASURES = [
  // kielich
  sprite(['kkkkkkk', 'kOWYYGk', 'kWqWqGk', 'kWYYYGk', '.kWYGk.', '..kGk..', '..kGk..', '.kWYGk.', 'kkkkkkk']),
  // korona
  sprite(['.k...k...k.', 'kWk.kOk.kWk', 'kWWkWYWkYYk', 'kWYWYYYYYGk', 'kYqYYDYYqGk', 'kWYYYYYYYGk', '.kkkkkkkkk.']),
  // dzban
  sprite(['..kkkk..', '..kWGk..', '.kWYYGk.', 'kWYYYYGk', 'kWYBBYGk', 'kWYYYYGk', 'kYYYYYGk', '.kGGGGk.', '..kkkk..']),
];

/**
 * Hałda złota: od left do right, najwyższa w peak, o wysokości high nad base. Monety leżą jedna na drugiej, więc
 * maluje się je od tylnych do przednich.
 */
export function hoard(s, left, right, peak, high, base, { seed = 1, finds = 2 } = {}) {
  const rnd = random(seed);
  const top = (x) => { const u = x < peak ? (x - left) / Math.max(1, peak - left) : (right - x) / Math.max(1, right - peak); return base - high * Math.sin(Math.max(0, Math.min(1, u)) * Math.PI / 2) ** 0.8 + Math.sin(x * 0.55 + seed) * 1.3; };
  for (let x = Math.floor(left); x < right; x++) { const y = Math.round(top(x)); if (y < base) s.rect(x, y, 1, base - y, 'g0'); }
  const spots = Array.from({ length: Math.round(((right - left) * high) / 7) }, () => [left + rnd() * (right - left - 4), rnd()]).map(([x, deep]) => [x, top(x + 2) - 1 + deep ** 1.2 * (base - top(x + 2) + 2)]).sort((a, b) => a[1] - b[1]);
  spots.forEach(([x, y], i) => {
    if (y > base + 1) return;
    const art = rnd() < 0.07 ? GEMS[Math.floor(rnd() * 3)] : COINS[Math.floor(rnd() * COINS.length)];
    s.blit(art, x, y);
    if (finds && i === Math.floor(spots.length * (0.12 + 0.3 * finds)) && y + 6 < base) { s.blit(TREASURES[(seed + finds) % 3], x, y - 5); finds--; }
  });
  return s;
}

/** Skrzynia z otwartym wiekiem. */
export const CHEST = sprite(`
.kkkkkkkkkkkkkkkkkkkkkkkkkk.
kmNNNNkWNNNNNNNNNNkWNNNNNnnk
kNnnnnkGnnnnnnnnnnkGnnnnnnnk
kNnnnnkGnnnnnnnnnnkGnnnnnnnk
kaaaaakGaaaaaaaaaakGaaaaaaak
kkkkWWkkkOWkkWWWkkkkWOkkkkkk
.kWYYWOWYYWWqWYYWOWYYGWWYGk.
kWYYGYYYWYYGYYYWYDYYYWYYGYGk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kmNNNNkWNNNNkkkkNNkWNNNNNnnk
kNnnnnkGnnnkWYYGkNkGnnnnnnnk
kNnnnnkGnnnkYkkGknkGnnnnnnnk
kNnnnnkGnnnkGkkgknkGnnnnnnnk
kNnnnnkGnnnnkkkknnkGnnnnnnnk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk`);

/* ---------- krupier ---------- */

const W = 74, H = 50, MID = 36.5;
const mirror = (points) => points.map(([x, y]) => [MID * 2 - x, y]);

/** Ta sama postać co na górze, tylko tutaj zdejmuje cylinder i widać, co pod nim nosi. */
function silhouette(rim) {
  const s = new Surface(W, H), both = (points, c) => s.poly(points, c).poly(mirror(points), c);
  s.poly([[1, 50], [4, 41], [13, 36], [25, 32], [48, 32], [60, 36], [69, 41], [72, 50]], 'n1');
  // rogi: od skroni na boki, a potem w górę
  both([[29, 17], [26, 11], [19, 9], [15, 4], [16, -1], [12, 5], [14, 13], [21, 18], [28, 21]], 'n2');
  both([[28, 18], [24, 13], [17, 11], [13, 5], [12, 5], [14, 13], [21, 18], [28, 21]], 'n1');
  for (const [x, y] of [[25, 12], [22, 11], [19, 10], [17, 8]]) for (const at of [x, 73 - x]) s.rect(at, y, 1, 4, 'n0');
  // głowa i szpiczaste uszy
  s.ellipse(MID - 0.5, 21, 10.6, 12, 'n0');
  both([[27, 19], [21, 17], [27, 25]], 'n0');
  // wysoki kołnierz z czerwonym podbiciem
  both([[15, 50], [16, 37], [17, 21], [24, 28], [33, 40], [36, 50]], 'n1');
  both([[25, 50], [22, 34], [19, 25], [25, 30], [33, 41], [36, 50]], 'r1');
  both([[29, 50], [26, 37], [25, 33], [33, 43], [36, 50]], 'r2');
  s.poly([[33, 41], [40, 41], [37, 50], [36, 50]], 'n0');
  // rubin pod szyją
  s.panel(34, 40, 5, 6, 'g2', 1).panel(35, 41, 3, 4, 'r4', 1).set(35, 41, 'r5');
  const out = s.outlined('n0').crop(1, 1, W, H);
  for (let y = 0; y < H; y++) {
    const row = [...Array(W).keys()].filter((x) => s.get(x, y));
    if (row.length) for (const x of [row[0], row.at(-1)]) out.set(x, y, rim);
  }
  return out;
}

const BODY = ['b2', 'b1', 'b2'].map(silhouette);
const EYE = { o: 'g5', O: 'r5', g: 'r4', d: 'r2', k: 'n0' };
/** Źrenice jak u kozła, ale pionowe. */
const EYES = Object.fromEntries(Object.entries({
  calm: ['.....', 'dgggd', 'gOkOg', '.dkd.'],
  sharp: ['dg...', 'dOOgd', '.gkOg', '..dkd'],
  wide: ['.gOg.', 'gOkOg', 'OokoO', 'gOkOg', '.gOg.'],
  smile: ['.gOg.', 'gO.Og', 'd...d'],
  closed: ['.....', '.....', 'ddddd'],
}).map(([name, rows]) => [name, Surface.from(rows, EYE)]));
const GRIN = sprite(['k...........k', 'kkIkIkIkIkIkk', '.kkIkIkIkIkk.', '...kkkkkkk...']);

export function drawHost(s, x, y, { eyes = 'calm', look = [0, 0], flicker = 0, clip = null } = {}) {
  s.blit(BODY[flicker % BODY.length], x, y, { clip });
  watch(s, x + 28, y + 19, { eyes, look, clip });
  if (eyes === 'smile') s.blit(GRIN, x + 30, y + 26, { clip });
}

/** Same oczy, 18 px szerokości. */
export function watch(s, x, y, { eyes = 'calm', look = [0, 0], clip = null } = {}) {
  const art = EYES[eyes], top = y + Math.round(look[1]) - (art.h > 4 ? 1 : 0), left = x + Math.round(look[0]);
  s.blit(art, left, top, { clip }).blit(art, left + 13, top, { clip, flipX: true });
}

/* ---------- czaszka na szuflerze ---------- */

const SKULL = sprite(`
.....kkkkkkkkk.....
...kkMMMMMMMLLkk...
..kMMMMMMMMMMLLLk..
.kMMMMMMMMMMMLLLIk.
.kMMMMMMMMMMMMLLIk.
kMMMkkkkMMMkkkkLLIk
kMMkkkkkkMkkkkkkLIk
kMMkkkkkkMkkkkkkLIk
kLMkkkkkkMkkkkkkLIk
.kLMkkkkMkMkkkkLIk.
.kILLMMMkkkMMLLIik.
..kkILMMMMMMMLIkk..
...kLkLkMkMkLkIk...`);
const JAW = sprite(['..kIkLkLkLkIkik..', '..kkIIIIIIIIIkk..', '...kkkkkkkkkkk...']);
const GLARE = [['.B.', 'BDB', 'CMC'], ['...', '.C.', 'BDB'], ['..B', '.CB', 'BMC']].map(sprite);

/** Czaszka: w oczodołach pali się zimny ogień, a szczęka kłapie, gdy open > 0. Bez t oczy są puste. */
export function drawSkull(s, x, y, t = null, open = 0) {
  s.blit(JAW, x + 1, y + 12 + open).blit(SKULL, x, y);
  if (t === null) return;
  [4, 11].forEach((dx, i) => s.blit(GLARE[Math.floor(t * 7 + i) % 3], x + dx, y + 6));
}

/* ---------- krypta ---------- */

/** Nisza w murze, w której coś leży. (x, y): lewy górny róg, 27x25. */
export function niche(s, x, y) {
  for (let j = 0; j < 25; j++) {
    const half = j < 11 ? 13 * Math.sqrt(1 - ((11 - j) / 11.5) ** 2) : 13;
    for (let i = 0; i < 27; i++) { const d = Math.abs(i - 13); if (d <= half) s.set(x + i, y + j, d > half - 1.4 || !j ? 'n4' : d > half - 2.6 || j < 3 ? 'n1' : 'n0'); }
  }
  return s.rect(x - 1, y + 24, 29, 3, 'n0').rect(x, y + 24, 27, 2, 'n4').rect(x, y + 24, 27, 1, 'n5');
}

/** Łańcuch zwisający z góry. */
export function chain(s, x, long) {
  for (let y = 0; y < long; y += 5) s.rect(x - 1, y, 3, 4, 'n0').rect(x, y - 1, 1, 6, 'n0').rect(x - 1, y, 1, 4, 'n4').rect(x + 1, y, 1, 4, 'n3').rect(x, y + 4, 1, 2, 'n5');
  return s.panel(x - 3, long, 7, 7, 'n0', 2).panel(x - 2, long + 1, 5, 5, 'n4', 1).rect(x - 1, long + 2, 3, 3, 'n0');
}

/** Kamienny sarkofag, za którym stoi gospodarz. */
export function altar(w = 96, h = 24) {
  const s = new Surface(w, h);
  s.rect(0, 0, w, 7, 'n0').rect(1, 1, w - 2, 5, 'n4').rect(1, 1, w - 2, 1, 'n5').rect(1, 5, w - 2, 1, 'n2');
  s.rect(5, 7, w - 10, h - 9, 'n0').rect(6, 7, w - 12, h - 10, 'n3').rect(6, 7, w - 12, 2, 'n1').rect(2, h - 3, w - 4, 3, 'n0').rect(3, h - 3, w - 6, 2, 'n4');
  for (let x = 12; x < w - 14; x += 14) if (Math.abs(x + 6 - w / 2) > 12) s.rect(x, 10, 9, h - 15, 'n1').rect(x + 1, 11, 8, h - 16, 'n2').rect(x + 4, 12, 1, h - 18, 'n4').rect(x + 2, 13, 5, 1, 'n4');
  s.blit(SKULL.crop(0, 0, 19, 13), w / 2 - 10, 8);
  return s;
}

/** Znak na posadzce: krąg z gwiazdą, w skrócie. */
export function sigil(s, cx, cy, rx, ry) {
  const at = (i, k = 1) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; };
  for (let i = 0; i < 5; i++) s.line(...at(i), ...at(i + 2), 'r1');
  for (const [k, c] of [[1.12, 'r1'], [1, 'r2']]) for (let a = 0; a < 360; a++) s.set(cx + Math.cos((a * Math.PI) / 180) * rx * k, cy + Math.sin((a * Math.PI) / 180) * ry * k, c);
  return s;
}

/** Mgła przy podłodze: rastrowane kłęby, które powoli płyną. */
export function mist(s, y0, t) {
  for (let y = y0; y < s.h; y++) {
    const deep = (y - y0) / (s.h - y0);
    for (let x = 0; x < s.w; x++) {
      const wave = Math.sin(x * 0.021 + t * 0.32 + y * 0.06) + Math.sin(x * 0.047 - t * 0.21 + y * 0.11) * 0.7;
      if (wave > 0.2 && dither(x, y, (wave - 0.2) * 0.3 * deep)) s.set(x, y, 'n3');
    }
  }
  return s;
}

/* ---------- drzwi i ci, którzy przy nich stoją ---------- */

/** Lewe skrzydło bramy. Prawe daje odbicie, a pośrodku składa się z nich głowa z rogami. */
export function gate(w, h) {
  const s = new Surface(w, h), rnd = random(12);
  for (let x = w - 1, i = 0; x >= 0; i++) {
    const wide = 13 + (i % 3);
    s.rect(x - wide + 1, 0, wide, h, i % 2 ? 'w1' : 'w2').rect(x - wide + 1, 0, 1, h, 'n0').rect(x - wide + 2, 0, 1, h, i % 2 ? 'w2' : 'w3');
    for (let k = 0; k < h / 16; k++) s.rect(x - wide + 3 + rnd() * (wide - 5), rnd() * h, 1, 6 + rnd() * 26, i % 2 ? 'w0' : 'w1');
    x -= wide;
  }
  // żelazne okucia z nitami
  for (const at of [0.12, 0.5, 0.86]) {
    const y = Math.round(h * at) - 7;
    s.rect(0, y - 1, w, 16, 'n0').rect(0, y, w, 13, 'n2').rect(0, y, w, 1, 'n4').rect(0, y + 1, w, 1, 'n3').rect(0, y + 12, w, 1, 'n1');
    for (let x = w - 9; x > 0; x -= 15) s.panel(x, y + 4, 5, 5, 'n0', 1).rect(x + 1, y + 5, 3, 3, 'g2').set(x + 1, y + 5, 'g4');
  }
  s.rect(w - 2, 0, 2, h, 'n0').rect(w - 3, 0, 1, h, 'n4');
  // połowa kołatki: głowa z rogami, a w pysku pierścień
  const half = new Surface(27, 70);
  half.ellipse(27, 54, 13, 14, 'g3').ellipse(27, 53, 12, 12.5, 'g4').ellipse(27, 53.5, 9, 9.5, 0);
  half.poly([[27, 12], [15, 15], [12, 9], [4, 7], [1, 0], [0, 10], [5, 19], [13, 23], [14, 32], [19, 40], [20, 47], [27, 50]], 'g3');
  half.poly([[27, 38], [21, 41], [21, 46], [27, 49]], 'g2').poly([[16, 25], [25, 29], [24, 32], [18, 30]], 'n0').rect(20, 28, 3, 2, 'r5').rect(23, 43, 2, 2, 'n0');
  half.poly([[1, 1], [5, 9], [12, 12], [12, 9], [4, 7]], 'g4').rect(26, 13, 1, 24, 'g4').line(15, 16, 26, 13, 'g4').line(14, 24, 19, 24, 'g2');
  s.blit(half.outlined('n0'), w - 28, Math.round(h / 2) - 28);
  return s;
}

/** Wielka rękawica, która łapie z lewej strony. */
export const GRIP = (() => {
  const s = new Surface(74, 56);
  // rękaw, a na nim mankiet ze złotą lamówką
  s.rect(0, 6, 22, 44, 'n0').rect(0, 7, 21, 42, 'n1').rect(0, 7, 21, 1, 'b3').rect(0, 8, 21, 3, 'n2').rect(0, 40, 21, 9, 'n0');
  s.panel(17, 2, 13, 52, 'n0', 3).panel(18, 3, 11, 50, 'r2', 2).rect(18, 5, 11, 3, 'r3').rect(18, 42, 11, 10, 'r1').rect(26, 3, 2, 50, 'g3').rect(26, 5, 2, 9, 'g5').rect(26, 42, 2, 11, 'g1');
  // grzbiet dłoni, a na nim cztery palce
  s.panel(28, 4, 26, 48, 'n0', 5).panel(29, 5, 24, 46, 'n1', 5).rect(33, 5, 16, 1, 'b3').rect(31, 7, 18, 4, 'n2');
  [[4, 25], [16, 29], [28, 28], [40, 23]].forEach(([y, long]) => {
    s.panel(44, y, long, 13, 'n0', 5).panel(45, y + 1, long - 2, 11, 'n2', 5).rect(48, y + 1, long - 9, 1, 'b3').rect(47, y + 2, long - 6, 2, 'n3').rect(48, y + 9, long - 9, 2, 'n1');
    s.rect(43 + (long >> 1), y + 3, 1, 7, 'n0').rect(45, y + 5, 2, 4, 'n1');
  });
  return s;
})();

/** Widok, który ucieka w ciemność: src pomniejszony do części size, ze środkiem w (cx, cy). */
export function recede(s, src, size, cx, cy) {
  const step = 1 / size;
  s.clear('n0');
  for (let y = Math.max(0, Math.ceil(cy - cy * size)); y < Math.min(s.h, cy + (src.h - cy) * size); y++) {
    const row = Math.min(src.h - 1, Math.floor(cy + (y - cy) * step)) * src.w;
    for (let x = Math.max(0, Math.ceil(cx - cx * size)); x < Math.min(s.w, cx + (src.w - cx) * size); x++) s.px[y * s.w + x] = src.px[row + Math.min(src.w - 1, Math.floor(cx + (x - cx) * step))];
  }
  return s;
}
