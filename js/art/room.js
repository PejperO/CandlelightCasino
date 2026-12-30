/*
 * Sala: tapeta, okno z nocnym niebem, kotary, boazeria i stół.
 * Wszystko maluje się raz na rozmiar ekranu, a ruchome rzeczy dochodzą na wierzch w każdej klatce.
 */
import { DARKER, LIGHTER, SHIFT } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';

/** Powtarzalna losowość, żeby słoje i gwiazdy nie skakały przy zmianie rozmiaru okna. */
export function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Kolor z listy dla t od 0 do 1; przejścia między kolorami są rastrowane. */
function blend(colors, t, x, y) {
  const at = Math.max(0, Math.min(colors.length - 1, t * (colors.length - 1)));
  const i = Math.floor(at);
  return colors[dither(x, y, at - i) ? Math.min(colors.length - 1, i + 1) : i];
}

/** Rozjaśnia albo przyciemnia elipsę z rastrowanym brzegiem. soft: jaka część promienia to przejście. */
export function glow(s, cx, cy, rx, ry, { table = LIGHTER, soft = 0.5, strength = 1, clip = null } = {}) {
  const [x0, y0, w, h] = clip || [0, 0, s.w, s.h];
  for (let y = Math.max(y0, Math.floor(cy - ry)); y < Math.min(y0 + h, s.h, cy + ry); y++) {
    for (let x = Math.max(x0, Math.floor(cx - rx)); x < Math.min(x0 + w, s.w, cx + rx); x++) {
      const d = Math.sqrt(((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2);
      if (d < 1 && dither(x, y, Math.min(1, (1 - d) / soft) * strength)) s.px[y * s.w + x] = table[s.px[y * s.w + x]];
    }
  }
  return s;
}

/** Podmiany kolorów od trzech stopni ciemniej do jednego jaśniej, jedna za drugą, żeby nie szukać ich dla każdego punktu osobno. */
const STEPS = new Uint8Array(5 * 256);
[-3, -2, -1, 0, 1].forEach((step, i) => SHIFT[step].forEach((to, from) => { STEPS[i * 256 + from] = to; }));

/** Ile światła dociera do każdego punktu prostokąta [x0, y0, x1, y1]. Każde światło liczy się tylko tam, dokąd sięga. */
function field(lights, [x0, y0, x1, y1], scale) {
  const w = x1 - x0, out = new Float32Array(Math.max(0, w * (y1 - y0)));
  for (const { x: lx, y: ly, rx, ry, power } of lights) {
    const wide = rx * scale, high = ry * scale;
    for (let y = Math.max(y0, Math.floor(ly - high)); y < Math.min(y1, ly + high); y++) {
      const dy = (y - ly) / high, rest = 1 - dy * dy;
      if (!(rest > 0)) continue;
      const half = Math.sqrt(rest) * wide + 1, end = Math.min(x1, lx + half);
      for (let x = Math.max(x0, Math.floor(lx - half)), at = (y - y0) * w + x - x0; x < end; x++, at++) {
        const dx = (x - lx) / wide, d = dx * dx + dy * dy;
        if (d < 1) out[at] += power * (1 - d) * (1 - d * 0.35);
      }
    }
  }
  return out;
}

/** Przyciemnia albo rozjaśnia rysunek według policzonego już światła. */
function shade({ px, w }, light, [x0, y0, x1, y1], power, ambient) {
  for (let y = y0, i = 0; y < y1; y++) {
    for (let x = x0, at = y * w + x0; x < x1; x++, at++, i++) {
      const level = Math.max(0, Math.min(4, (ambient + light[i] * power) * 3)), low = Math.floor(level);
      px[at] = STEPS[Math.min(4, low + (dither(x, y, level - low) ? 1 : 0)) * 256 + px[at]];
    }
  }
}

const within = ({ w, h }, clip) => { const [x, y, cw, ch] = clip || [0, 0, w, h]; return [Math.max(0, Math.ceil(x)), Math.max(0, Math.ceil(y)), Math.min(w, Math.ceil(x + cw)), Math.min(h, Math.ceil(y + ch))]; };

/**
 * Oświetlenie: im dalej od świec, tym niżej na rampie. Każde światło to { x, y, rx, ry, power }.
 * ambient: ile światła jest wszędzie. Skala: 1 to kolor namalowany, 0 to trzy stopnie ciemniej.
 */
export function illuminate(s, lights, { ambient = 0.25, clip = null, scale = 1 } = {}) {
  const box = within(s, clip);
  shade(s, field(lights, box, scale), box, 1, ambient);
  return s;
}

/**
 * Sala w pięciu odcieniach: trzy na drżenie płomieni (glow), mrok po przegranej (gloom) i blask po wygranej (bright).
 * steps: po kolei pary [siła świateł, ile światła jest wszędzie], finish: co dorysować na każdym. Samo światło liczy się raz.
 */
export function shades(s, lights, steps, clip, finish) {
  const box = within(s, clip), light = field(lights, box, 1);
  const [low, usual, high, gloom, bright] = steps.map(([power, ambient]) => { const out = s.copy(); shade(out, light, box, power, ambient); return finish(out); });
  return { glow: [low, usual, high], gloom, bright };
}

const DAMASK = Surface.from(`
......#......
.....###.....
.....###.....
....##.##....
.##.##.##.##.
#..#.###.#..#
#.##.###.##.#
.##..###..##.
...#######...
.....###.....
....#.#.#....
...##.#.##...
..#..###..#..
......#......`, { '#': 'n3' });

export function wallpaper(s, x0, y0, w, h) {
  s.rect(x0, y0, w, h, 'n2');
  const clip = [x0, y0, w, h];
  for (let row = -1; row * 15 < h; row++) {
    for (let col = -1; col * 26 < w + 26; col++) {
      s.blit(DAMASK, x0 + col * 26 + (row & 1 ? 13 : 0) + 3, y0 + row * 15, { clip });
    }
  }
  return s;
}

/** Słoje: poziome smugi o losowej długości. */
function wood(s, x0, y0, w, h, { base = 'w2', dark = 'w1', light = 'w3', seed = 7 } = {}) {
  const rnd = random(seed);
  s.rect(x0, y0, w, h, base);
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0 - Math.floor(rnd() * 30); x < x0 + w; ) {
      const len = 8 + Math.floor(rnd() * 34), kind = rnd();
      const from = Math.max(x0, x), to = Math.min(x0 + w, x + len);
      if (kind < 0.24) s.rect(from, y, to - from, 1, dark);
      else if (kind < 0.36) s.rect(from, y, to - from, 1, light);
      x += len + Math.floor(rnd() * 20);
    }
  }
  return s;
}

/** Kształt okna z półokrągłą górą: czy punkt leży co najmniej inset pikseli od brzegu. */
export function arch(w, h) {
  const mid = (w - 1) / 2, top = Math.min(w * 0.36, h * 0.42);
  return (x, y, inset) => {
    if (x < inset || x > w - 1 - inset || y > h - 1 - inset || y < inset) return false;
    return y >= top || ((x - mid) / (mid + 0.5 - inset)) ** 2 + ((y - top) / (top + 0.5 - inset)) ** 2 <= 1;
  };
}
/** Od tylu pikseli od brzegu zaczyna się szyba. */
export const GLASS = 4;

/** Okno z widokiem na miasteczko. Zwraca rysunek z przezroczystością poza ramą. moon: [x, y, promień], snow: czy na dachach leży śnieg. */
export function nightWindow(w, h, { seed = 3, moon = null, snow = false } = {}) {
  const s = new Surface(w, h), rnd = random(seed), archH = Math.min(w * 0.36, h * 0.42), inside = arch(w, h);
  const sky = ['b0', 'b0', 'b1', 'b1', 'b2', 'n4'];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside(x, y, 0)) continue;
      let c = 'n0';
      if (inside(x, y, 1)) c = inside(x - 1, y - 1, 1) ? 'g2' : 'g4';
      if (inside(x, y, 2)) c = 'g1';
      if (inside(x, y, 3)) c = 'n0';
      if (inside(x, y, GLASS)) c = blend(sky, y / h, x, y);
      s.set(x, y, c);
    }
  }
  const put = (x, y, c) => { if (inside(x, y, GLASS)) s.set(x, y, c); };
  for (let i = 0; i < (w * h) / 260; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h * 0.75), big = rnd();
    put(x, y, big > 0.6 ? 'i3' : big > 0.3 ? 'b4' : 'b3');
    if (big > 0.93) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + dx, y + dy, 'b3');
  }

  // księżyc z poświatą
  const [mx, my, mr] = moon || [Math.round(w * 0.8), Math.round(archH * 0.86), 9], k = mr / 9;
  for (const [grow, strength] of [[34, 0.5], [17, 0.9]]) glow(s, mx, my, mr + grow, mr + grow, { soft: 0.9, strength, clip: [6, 6, w - 12, h - 12] });
  s.ellipse(mx, my, mr, mr, 'i2').ellipse(mx - k, my - k, mr - k, mr - k, 'i3').ellipse(mx - 2 * k, my - 2 * k, mr - 4 * k, mr - 4 * k, 'i4');
  for (const [cx, cy, cr] of [[3, 2, 2], [-3, 4, 1.4], [2, -5, 1.4], [-5, -2, 1]]) s.ellipse(mx + cx * k, my + cy * k, cr * k, cr * k, 'i2');

  // miasteczko z zamkiem
  // śnieg przykrywa cały dach, od szczytu po okap
  const cap = (x, from, to) => { if (snow) for (let y = from; y < to; y++) put(x, y, y === from ? 'i4' : dither(x, y, 0.5) ? 'b4' : 'b3'); };
  const ground = h - 5, roofs = (scale, color, seedAt) => {
    const r = random(seedAt);
    for (let x = 3; x < w - 3; ) {
      const bw = 7 + Math.floor(r() * 9), bh = Math.round((7 + r() * 13) * scale), top = ground - bh;
      for (let i = 0; i < bw; i++) {
        const peak = Math.round(Math.min(i, bw - 1 - i) * 1.1);
        for (let y = top - peak; y <= ground; y++) put(x + i, y, color);
        cap(x + i, top - peak, top + 1);
      }
      if (color === 'n1') {
        for (let wy = top + 3; wy < ground - 2; wy += 5) {
          for (let wx = 2; wx < bw - 2; wx += 4) if (r() > 0.45) { put(x + wx, wy, 'g3'); put(x + wx, wy + 1, 'g2'); }
        }
      }
      x += bw - 1 + Math.floor(r() * 3);
    }
  };
  roofs(1.5, 'n3', 11);
  const cx = Math.round(w * 0.24);
  for (const [dx, tw, th] of [[-13, 7, 26], [-6, 13, 20], [7, 7, 32], [14, 6, 22]]) {
    for (let i = 0; i < tw; i++) {
      for (let y = ground - th; y <= ground; y++) put(cx + dx + i, y, 'n2');
      const cone = Math.round(Math.min(i, tw - 1 - i) * 2.2);
      if (tw < 10) { for (let y = ground - th - cone - 1; y < ground - th; y++) put(cx + dx + i, y, 'n2'); cap(cx + dx + i, ground - th - cone - 1, ground - th); }
      else if (i % 3 !== 2) put(cx + dx + i, ground - th - 1, 'n2');
    }
    put(cx + dx + (tw >> 1), ground - th + 4, 'g3');
    put(cx + dx + (tw >> 1), ground - th + 5, 'g2');
  }
  roofs(0.75, 'n1', 23);
  return s;
}

const VELVET = ['r0', 'r1', 'r2', 'r3', 'r4'];

/** Kotara podwiązana złotym sznurem. Lewa; prawą daje odbicie. */
export function curtain(w, h, tieAt = 0.62) {
  const s = new Surface(w, h), tie = Math.round(h * tieAt);
  const width = (y) => {
    if (y < tie) return w - (w * 0.52) * (y / tie) ** 2.4;
    const t = (y - tie) / Math.max(1, h - tie);
    return w * 0.48 + w * 0.3 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5);
  };
  const folds = w / 8.5;
  for (let y = 0; y < h; y++) {
    const edge = width(y);
    for (let x = 0; x < edge; x++) {
      const u = x / edge, pinch = Math.exp(-(((y - tie) / 14) ** 2));
      const wave = Math.sin(u * folds * Math.PI * 2 + Math.sin(y * 0.035) * 0.8);
      let level = 2 + wave * 1.55 - pinch * 0.5 + (y < 10 ? -1 : 0);
      if (x >= edge - 2) level = 3.4;
      s.set(x, y, VELVET[Math.max(0, Math.min(4, Math.round(level)))]);
    }
  }
  const out = s.outlined('n0').crop(1, 1, w, h);
  // sznur z chwostem
  const rope = Math.round(width(tie));
  for (let x = 0; x < rope + 1; x++) {
    const y = tie - 2 + Math.round(2.5 * Math.sin((x / rope) * Math.PI));
    out.rect(x, y - 1, 1, 5, 'n0').rect(x, y, 1, 3, (x >> 1) & 1 ? 'g3' : 'g4').rect(x, y + 2, 1, 1, 'g2');
  }
  out.blit(TASSEL, Math.max(0, rope - 9), tie);
  return out;
}

const TASSEL = Surface.from(`
..kkk..
.kWYGk.
kWYYYGk
kYYYYGk
.kkkkk.
.kWYGk.
kWYYGGk
kWYWGGk
kYYWGgk
kWYWYGk
kYGYGgk
kWGYGgk
kYkGkgk
.k.k.k.`, { k: 'n0', W: 'g4', Y: 'g3', G: 'g2', g: 'g1' });

/** Na ile półkoli dzieli się lambrekin i jak nisko zwisa w punkcie x, od 0 do 1. */
const swagsOf = (w) => Math.max(3, Math.round(w / 46));
const sagAt = (x, w) => { const span = w / swagsOf(w); return Math.sin(((x % span) / span) * Math.PI); };
/** Dolny brzeg lambrekinu w punkcie x. */
export const hem = (x, w, drop) => Math.round(5 + drop * 0.72 * sagAt(x, w));

/** Lambrekin: półkola aksamitu ze złotymi frędzlami. */
export function valance(w, drop = 16) {
  const swags = swagsOf(w), span = w / swags, h = drop + 9;
  const s = new Surface(w, h);
  for (let x = 0; x < w; x++) {
    const sag = sagAt(x, w), bottom = hem(x, w, drop);
    for (let y = 0; y <= bottom; y++) {
      // fałdy biegną równolegle do dolnej krawędzi
      const ring = (y / Math.max(1, bottom)) * 3.2 + sag * 0.6;
      const level = 1.9 + Math.sin(ring * Math.PI * 2) * 1.2 + (y < 3 ? -1 : 0);
      s.set(x, y, VELVET[Math.max(0, Math.min(4, Math.round(level)))]);
    }
    s.set(x, bottom + 1, 'g4').set(x, bottom + 2, 'g2');
    s.rect(x, bottom + 3, 1, x & 1 ? 3 : 2, x & 1 ? 'g3' : 'g2');
  }
  const out = s.outlined('n0').crop(1, 1, w, h);
  for (let i = 1; i < swags; i++) out.blit(TASSEL, Math.round(i * span) - 3, 2);
  return out;
}

/** Boazeria z wpuszczanymi płycinami i złotą listwą u góry. */
export function wainscot(s, x0, y0, w, h) {
  wood(s, x0, y0, w, h, { seed: 21 });
  s.rect(x0, y0, w, 1, 'n0').rect(x0, y0 + 1, w, 1, 'g4').rect(x0, y0 + 2, w, 1, 'g2').rect(x0, y0 + 3, w, 1, 'n0');
  s.rect(x0, y0 + 4, w, 1, 'w4');
  const count = Math.max(2, Math.round(w / 62)), span = w / count;
  for (let i = 0; i < count; i++) {
    const x = Math.round(x0 + i * span) + 6, pw = Math.round(span) - 12, y = y0 + 11, ph = h - 20;
    if (ph < 12) continue;
    s.frame(x, y, pw, ph, 'w0').rect(x + 1, y + ph, pw, 1, 'w4').rect(x + pw, y + 1, 1, ph, 'w4');
    s.tint(x + 1, y + 1, pw - 2, ph - 2, DARKER, 0.35);
    s.frame(x + 4, y + 4, pw - 8, ph - 8, 'w3').rect(x + 4, y + ph - 5, pw - 8, 1, 'w1').rect(x + pw - 5, y + 4, 1, ph - 8, 'w1');
  }
  return s;
}

const CREST = Surface.from(`
......................#......................
.....................###.....................
......................#......................
.........#...........###...........#.........
........###.........#####.........###........
.........##........#######........##.........
.........###......###.#.###......###.........
.........####....###..#..###....####.........
.........######.####.###.####.######.........
.........###########.###.###########.........
.........##..#######..#..#######..##.........
.........##..###################..##.........
.........###########################.........
..........#########################..........
.............................................
..........#########################..........
..........##.##.##.##.#.##.##.##.##..........
..........#########################..........`, { '#': 'e2' });

/** Górna krawędź stołu w punkcie x ekranu szerokiego na w. */
export const brink = (x, w, { arcY, sag }) => { const mid = (w - 1) / 2; return Math.round(arcY + sag * Math.abs((x - mid) / mid) ** 2.2); };

/**
 * Stół widziany z góry: łukowata krawędź z drewna i złota, a pod spodem sukno.
 * arcY: gdzie zaczyna się stół na środku, sag: o ile opada po bokach.
 */
export function table(s, { arcY, sag, bottom, crest = null, seam = true }) {
  const { w } = s, mid = (w - 1) / 2, edge = (x) => brink(x, w, { arcY, sag });
  const rail = ['n0', 'w4', 'w5', 'w4', 'w3', 'w3', 'w2', 'w1', 'n0', 'g4', 'g2', 'n0'];
  for (let x = 0; x < w; x++) {
    const top = edge(x), felt = top + rail.length;
    s.rect(x, top - 2, 1, 2, 'n0');
    rail.forEach((c, i) => s.set(x, top + i, c));
    s.rect(x, felt, 1, bottom - felt, 'e3');
    // cień rantu i złota linia na suknie
    s.rect(x, felt, 1, 3, 'e1').rect(x, felt + 3, 1, 2, 'e2');
    if (seam) s.set(x, felt + 11, 'e4').set(x, felt + 13, 'e2');
  }
  for (let x = Math.round(mid % 16); x < w; x += 16) {
    const top = edge(x);
    s.set(x, top + 3, 'g5').set(x + 1, top + 3, 'g3').set(x, top + 4, 'g3').set(x + 1, top + 4, 'g1');
  }
  if (crest) s.blit(CREST, crest[0] - CREST.w / 2, crest[1]);
  return s;
}

/** Dolny panel na przyciski: drewniana rama i aksamitne wnętrze. */
export function panel(s, y, h) {
  const { w } = s;
  s.rect(0, y - 2, w, 2, 'n0').rect(0, y - 4, w, 2, 'e0');
  wood(s, 0, y, w, h, { seed: 5, base: 'w2', dark: 'w1', light: 'w3' });
  s.rect(0, y, w, 1, 'w5').rect(0, y + 1, w, 1, 'w4').rect(0, y + 4, w, 1, 'w1').rect(0, y + 5, w, 1, 'n0');
  s.rect(0, y + 6, w, 1, 'g4').rect(0, y + 7, w, 1, 'g2').rect(0, y + 8, w, h - 8, 'n0');
  for (let j = y + 9; j < y + h; j++) {
    for (let x = 0; x < w; x++) {
      const u = (x + j) % 10, v = (((x - j) % 10) + 10) % 10;
      s.set(x, j, u === 0 && v === 0 ? 'g1' : u === 0 || v === 0 ? 'r0' : 'r1');
    }
  }
  s.rect(0, y + 9, w, 2, 'r0');
  return s;
}
