/*
 * Jednoręki bandyta: dębowy zbój w kapturze, wysoki na całą salę. Bębny ma w piersi, a jedyna ręka to dźwignia.
 * Pod zamkiem stoi drugi, taki sam, tylko że z niego zostały już same kości.
 */
import { brief, money } from '../../game/talk.js';
import { C, DARKER, remap } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { gloomy } from '../crypt.js';
import { VAULTS } from '../styles.js';
import { drawEyes } from '../dealer.js';
import { random } from '../room.js';
import { royal10, small7 } from '../font.js';
import { cached } from '../ui.js';
import { SYMBOL_H, SYMBOL_W, mini, symbol } from './symbols.js';

export const MACHINE_W = 142;
const MID = 71;
/** Okna bębnów: szerokość jednego i odstęp między nimi. */
const REEL_W = 27, GAP = 3;
/** Płaszcz zielony jak las, a pod zamkiem czarny. */
const SHROUD = remap({ e0: 'n0', e1: 'n0', e2: 'n1', e3: 'n2', e4: 'n3', e5: 'n4', r1: 'r0', r2: 'r1', r3: 'r2' });
const DEEP = gloomy(VAULTS.gloom).map((to, from) => (SHROUD[from] === from ? to : SHROUD[from]));

/** Wymiary maszyny o wysokości high: rośnie z ekranem, a zapas idzie w bębny i w postument. */
export function machineLayout(high) {
  const cell = 22 + Math.max(0, Math.min(6, Math.floor((high - 160) / 5))), top = 52, all = REEL_W * 3 + GAP * 2, x = MID - Math.round(all / 2);
  const reels = [0, 1, 2].map((i) => [x + i * (REEL_W + GAP), top, REEL_W, cell * 3]), below = top + cell * 3 + 5;
  return { high, cell, reels, plate: [MID - 41, below, 82, 14], tray: [MID - 33, below + 16, 66, 11], pivot: [MID + 62, 72], eyes: [MID - 9, 26] };
}

function head(s, deep) {
  // kaptur z czubkiem, który opada na bok
  s.poly([[MID - 30, 52], [MID - 28, 30], [MID - 21, 14], [MID - 8, 4], [MID + 6, 3], [MID + 18, 9], [MID + 26, 21], [MID + 30, 38], [MID + 31, 52]], 'e2');
  s.poly([[MID - 6, 4], [MID + 8, 2], [MID + 24, 5], [MID + 34, 15], [MID + 25, 13], [MID + 20, 12]], 'e3');
  s.poly([[MID - 25, 46], [MID - 23, 28], [MID - 16, 15], [MID - 5, 8], [MID + 5, 8], [MID - 8, 14], [MID - 15, 26], [MID - 16, 44]], 'e3');
  for (let i = 0; i < 12; i++) s.set(MID - 20 + i, 16 - Math.round(i * 0.75), 'e4');
  s.line(MID - 24, 44, MID - 21, 26, 'e4');
  s.ellipse(MID, 31, 17.5, 17.5, 'n0');
  // brzeg kaptura
  for (let a = -200; a < 20; a += 2) { const r = (a * Math.PI) / 180, x = MID + Math.cos(r) * 18, y = 31 + Math.sin(r) * 18; s.set(x, y, a < -70 ? 'e5' : 'e4').set(x, y + 1, 'e1'); }
  if (deep) {
    // czaszka zamiast twarzy
    s.ellipse(MID, 27, 12.5, 11, 'i2').ellipse(MID - 1, 26, 11.5, 10, 'i3').ellipse(MID - 3, 22, 6, 4, 'i4').rect(MID - 7, 35, 14, 7, 'i2').rect(MID - 7, 35, 13, 5, 'i3');
    s.ellipse(MID - 6.5, 28.5, 4.6, 4.2, 'n0').ellipse(MID + 6.5, 28.5, 4.6, 4.2, 'n0').poly([[MID, 32], [MID + 2, 36], [MID - 2, 36]], 'n0');
    for (let x = MID - 6; x < MID + 7; x += 3) s.rect(x, 38, 1, 4, 'n1');
    return;
  }
  // chusta na twarzy, znak zawodu
  s.poly([[MID - 16, 33], [MID, 36], [MID + 16, 33], [MID + 13, 43], [MID, 51], [MID - 13, 43]], 'r2').poly([[MID - 15, 34], [MID, 37], [MID + 4, 37], [MID - 2, 48], [MID - 12, 42]], 'r3');
  s.line(MID - 16, 33, MID, 36, 'r4').line(MID, 36, MID + 16, 33, 'r4').line(MID - 6, 39, MID - 4, 46, 'r2').line(MID + 6, 39, MID + 4, 46, 'r1');
  for (const [x, y] of [[-9, 38], [-3, 41], [4, 40], [9, 37], [0, 45]]) s.set(MID + x, y, 'g4');
  // skóra przy oczach ledwie widoczna w cieniu
  s.rect(MID - 11, 25, 22, 7, 'n1');
}

const bodies = new Map();
/** Cała maszyna bez ręki, z dziurami na bębny. */
export function machine(high, deep = false) {
  const key = `${high}|${deep}`;
  if (bodies.has(key)) return bodies.get(key);
  const at = machineLayout(high), s = new Surface(MACHINE_W, high), rnd = random(8), [px, py, pw, ph] = at.plate, [tx, ty, tw, th] = at.tray, base = high - 8;
  // płaszcz na ramionach
  for (let x = 6; x < MACHINE_W - 6; x++) {
    const u = Math.abs(x - MID) / 65, y = Math.round(44 + u ** 3.2 * 20), fold = Math.sin(x * 0.55) + Math.sin(x * 0.19 + 1) * 1.2 - u;
    s.rect(x, y, 1, base - y, fold > 1.1 ? 'e3' : fold > -0.9 ? 'e2' : 'e1').set(x, y, x < MID ? 'e5' : 'e4').set(x, y + 1, x < MID + 20 ? 'e4' : 'e3');
  }
  // skrzynia z desek, spięta żelazem
  const left = MID - 53, wide = 107;
  s.rect(left - 1, 47, wide + 2, base - 47, 'n0').rect(left, 48, wide, base - 48, 'w3');
  for (let x = left, i = 0; x < left + wide; i++) { const plank = 11 + (i % 3) * 2; s.rect(x, 48, 1, base - 48, 'w1').rect(x + 1, 48, 1, base - 48, 'w4'); for (let k = 0; k < 9; k++) s.rect(x + 3 + rnd() * (plank - 5), 50 + rnd() * (base - 60), 1, 3 + rnd() * 9, rnd() < 0.5 ? 'w2' : 'w4'); x += plank; }
  s.rect(left, 48, wide, 1, 'w5');
  // złota rama bębnów
  const [[x0, y0]] = at.reels, rw = REEL_W * 3 + GAP * 2, rh = at.cell * 3;
  s.panel(x0 - 8, y0 - 5, rw + 16, rh + 10, 'n0', 3).panel(x0 - 7, y0 - 4, rw + 14, rh + 8, 'g2', 3).panel(x0 - 7, y0 - 4, rw + 14, rh + 6, 'g3', 3).rect(x0 - 4, y0 - 4, rw + 8, 1, 'g5').rect(x0 - 7, y0, 1, rh, 'g4');
  s.rect(x0 - 2, y0 - 2, rw + 4, rh + 4, 'g1').rect(x0 - 1, y0 - 1, rw + 2, rh + 2, 'n0');
  // guziki linii: po jednym na każdą, tam gdzie się zaczyna i kończy
  for (const x of [x0 - 5, x0 + rw + 3]) for (const row of [0, 1, 2]) { const y = y0 + at.cell * row + Math.floor(at.cell / 2) - 1; s.rect(x - 1, y - 1, 4, 5, 'g1').rect(x, y, 2, 3, 'r3').set(x, y, 'r5'); }
  for (const [x] of at.reels) s.rect(x, y0, REEL_W, rh, 'i3');
  // tabliczka na wyniki, wisi na pasie
  s.rect(left, py + 3, wide, 8, 'n0').rect(left, py + 4, wide, 6, 'w1').rect(left, py + 4, wide, 1, 'w2');
  for (let x = left + 4; x < left + wide - 3; x += 7) s.set(x, py + 7, 'g3');
  s.panel(px, py, pw, ph, 'n0', 2).panel(px + 1, py + 1, pw - 2, ph - 2, 'g2', 1).rect(px + 3, py + 1, pw - 6, 1, 'g4').panel(px + 2, py + 2, pw - 4, ph - 4, 'n1', 1);
  // koryto, do którego lecą monety
  s.panel(tx - 3, ty - 1, tw + 6, th + 3, 'n0', 3).panel(tx - 2, ty, tw + 4, th + 1, 'g2', 3).rect(tx + 1, ty, tw - 2, 1, 'g4').panel(tx, ty + 1, tw, th - 1, 'n0', 2).rect(tx + 2, ty + 2, tw - 4, 2, 'n1');
  s.rect(tx - 2, ty + th - 3, tw + 4, 3, 'g3').rect(tx - 2, ty + th - 3, tw + 4, 1, 'g5').rect(tx - 2, ty + th, tw + 4, 1, 'g1');
  // żelazne okucia
  for (const y of high < 168 ? [] : [base - 5]) { s.rect(left - 1, y, wide + 2, 6, 'n0').rect(left, y + 1, wide, 4, 'n3').rect(left, y + 1, wide, 1, 'n5'); for (let x = left + 4; x < left + wide; x += 12) s.set(x, y + 3, 'g4').set(x + 1, y + 3, 'g2'); }
  // postument
  s.panel(3, base, MACHINE_W - 6, 8, 'n0', 1).rect(4, base + 1, MACHINE_W - 8, 6, 'n3').rect(4, base + 1, MACHINE_W - 8, 1, 'n5').rect(4, base + 5, MACHINE_W - 8, 2, 'n2');
  const hood = new Surface(MACHINE_W, 60);
  head(hood, deep);
  s.blit(hood, 0, 0);
  // pusty rękaw po lewej, zawiązany na supeł
  s.poly([[3, 62], [15, 58], [18, 76], [14, 94], [6, 96], [2, 80]], 'e2').poly([[4, 64], [11, 60], [12, 78], [8, 92], [5, 86]], 'e3').ellipse(10, 98, 6, 4.5, 'e1').ellipse(9.5, 97.4, 4.6, 3, 'e4').ellipse(10, 98, 1.6, 1.2, 'e2').poly([[6, 101], [10, 101], [6, 110], [2, 108]], 'e2').poly([[10, 101], [14, 101], [18, 108], [13, 111]], 'e3');
  // po prawej naramiennik kościotrupa albo mosiężna tarcza ze szczeliną, w której chodzi dźwignia
  const [ax, ay] = at.pivot;
  if (!deep) {
    s.ellipse(ax - 1, ay, 11, 13, 'n0').ellipse(ax - 1, ay, 10, 12, 'g1').ellipse(ax - 1.6, ay - 0.8, 9.2, 11, 'g2').ellipse(ax - 2, ay - 1.4, 8, 9.6, 'g3').ellipse(ax - 1, ay, 7, 9, 'g1').ellipse(ax - 1, ay, 6, 8, 'n3').ellipse(ax - 2, ay - 2, 4, 5, 'n4');
    for (const [dx, dy] of [[-9, 0], [7, 0], [-1, -11], [-1, 11]]) s.rect(ax + dx, ay + dy, 2, 2, 'g5').set(ax + dx + 1, ay + dy + 1, 'g1');
    s.panel(ax - 3, ay - 8, 7, 17, 'n0', 2).rect(ax - 2, ay + 7, 5, 1, 'n2');
  } else s.ellipse(ax - 4, ay - 4, 13, 12, 'n0').ellipse(ax - 4, ay - 4, 12, 11, 'n3').ellipse(ax - 6, ay - 6, 9, 7.5, 'n4').ellipse(ax - 8, ay - 8, 4, 3, 'n5').ellipse(ax - 3, ay - 2, 4.4, 4.4, 'n0').ellipse(ax - 3, ay - 2, 3.4, 3.4, 'g2').ellipse(ax - 3.6, ay - 2.6, 2, 2, 'g4');
  const out = s.outlined('n0').crop(1, 1, MACHINE_W, high), art = deep ? out.recolored(DEEP) : out;
  if (deep) art.blit(hood.recolored(SHROUD).crop(0, 0, MACHINE_W, 60), 0, 0);
  const made = { ...at, art };
  bodies.set(key, made);
  return made;
}

const BONY = Surface.from(`
..kk.kk.kk...
.kIkkIkkIkkk.
.kLkkLkkLkIk.
.kIkkIkkIkLk.
.kLIkLIkLkIk.
.kIIIIIIIIIk.
..kLIIIIIIk..
..kkIIIIIkk..
...kIkkIkk...
...kLkkLk....
...kkkkkk....`, { k: 'n0', I: 'i2', L: 'i3' });

/** Ile radianów robi dźwignia od góry do samego dołu i jak daleko stoi ten, kto na nią patrzy. */
const SWING = 2.5, LONG = 41, AWAY = 132;

/**
 * Ręka: (x, y) to oś w barku, pull: od 0, gdy sterczy w górę, do 1, gdy ktoś ściągnął ją na dół. Idzie w stronę gracza, więc w połowie
 * drogi jest najkrótsza i najbliżej. hot: ktoś trzyma na niej mysz. Pod zamkiem zostały z niej same kości.
 */
export function drawLever(s, x, y, pull, { deep = false, hot = false } = {}) {
  if (deep) { drawBones(s, x, y, pull); return; }
  const turn = pull * SWING, near = 1 / (1 - (Math.sin(turn) * LONG) / AWAY), hx = x + 4 + Math.sin(turn) * 5, hy = y - Math.cos(turn) * LONG * near, r = 6.6 * near, n = Math.max(6, Math.ceil(Math.abs(hy - y)));
  // cień idzie za kulą i odsuwa się od niej, gdy jest bliżej gracza
  const away = 2 + near * 2;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < r * r) { const px = Math.round(hx + away + i), py = Math.round(hy + away + j); if (dither(px, py, 0.7)) s.set(px, py, DARKER[s.get(px, py)]); }
  // drążek: im bliżej, tym grubszy, a pod samą kulą złoty kołnierz
  for (const grow of [1, 0]) for (let i = 0; i <= n; i++) {
    const k = i / n, half = 1.9 + (near - 1) * 3 * k + (k > 0.72 && k < 0.9 ? 1 : 0) + grow, px = Math.round(x + (hx - x) * k), py = Math.round(y + (hy - y) * k), gold = k > 0.74 && k < 0.88;
    for (let j = -Math.floor(half); j <= half; j++) for (let d = -Math.floor(half); d <= half; d++) if (d * d + j * j <= half * half + 0.5) s.set(px + d, py + j, grow ? 'n0' : gold ? (d < 0 ? 'g4' : d < 2 ? 'g3' : 'g1') : d < -1 ? 'n5' : d < 1 ? 'i2' : d < 2 ? 'n5' : 'n3');
  }
  s.ellipse(hx, hy, r + 1.2, r + 1.2, hot ? 'g4' : 'n0').ellipse(hx, hy, r, r, 'r1').ellipse(hx - 0.6, hy - 0.8, r - 0.9, r - 1, 'r2').ellipse(hx - 1.1, hy - 1.4, r - 2, r - 2.2, 'r3');
  s.ellipse(hx - r * 0.34, hy - r * 0.4, r * 0.42, r * 0.36, 'r4').rect(Math.round(hx - r * 0.5), Math.round(hy - r * 0.55), 2, 2, 'r5').set(Math.round(hx - r * 0.5), Math.round(hy - r * 0.55), 'i4');
}

function drawBones(s, x, y, pull) {
  const turn = pull * 2.3, long = 40, hx = x + 7 + Math.sin(turn) * 7, hy = y - Math.cos(turn) * long, thick = 3 + Math.sin(turn) * 1.4, n = Math.max(8, Math.ceil(Math.abs(hy - y)));
  const bone = (k) => (k < 0.12 || (k > 0.42 && k < 0.56) || k > 0.9 ? thick : thick - 1.6), flat = 1 - Math.min(1, Math.abs(hy - y) / long); // w połowie drogi leży prawie poziomo
  for (const [grow, ink] of [[1, 0], [0, 1]]) for (let i = 0; i <= n; i++) {
    const k = i / n, px = x + (hx - x) * k, py = y + (hy - y) * k, half = bone(k) + grow, tall = Math.round(half * flat * 0.7);
    for (let j = -tall; j <= tall; j++) for (let d = -half; d <= half; d++) s.set(Math.round(px + d), Math.round(py + j), !ink ? 'n0' : d < -0.5 ? 'i3' : d < 1.5 ? 'i2' : 'i1');
  }
  s.blit(BONY, Math.round(hx - 6), Math.round(hy - 7), { flipY: turn > Math.PI / 2 + 0.2 });
}

const EDGES = [[0, 'i0'], [1, 'i1'], [2, 'i1'], [3, 'i2'], [4, 'i2']];
/**
 * Bęben w oknie box. position: numer znaku w górnym rzędzie, z ułamkiem, gdy bęben jest w ruchu, strip: taśma, blur: czy pędzi,
 * lit: zbiór rzędów, które właśnie płacą, deep: w piwnicy zamiast Bolca kręci się czaszka.
 */
export function drawReel(s, [x, y, w, h], cell, strip, position, { blur = false, lit = null, map = null, time = 0, deep = false } = {}) {
  const clip = [x, y, w, h], top = Math.floor(position), off = Math.round((position - top) * cell);
  s.rect(x, y, w, h, 'i3');
  for (let row = -1; row <= 3; row++) {
    const name = strip[(((top + row) % strip.length) + strip.length) % strip.length], sy = y + row * cell - off + Math.floor((cell - SYMBOL_H) / 2);
    if (sy > y + h || sy + SYMBOL_H < y) continue;
    const hot = lit?.has(row), art = symbol(deep && name === 'bolec' ? 'skull' : name);
    if (hot) s.rect(x, Math.max(y, y + row * cell - off), w, cell, time % 0.5 < 0.28 ? 'i4' : 'g5');
    if (blur) for (const [dy, share] of [[-5, 0.3], [5, 0.3], [0, 0.72]]) smear(s, art, x + Math.floor((w - SYMBOL_W) / 2), sy + dy, clip, share);
    else s.blit(art, x + Math.floor((w - SYMBOL_W) / 2), sy + (hot ? Math.round(Math.sin(time * 9) * 1) : 0), { clip });
  }
  // bęben jest okrągły, więc przy górze i dole ucieka w cień
  for (const [i, ink] of EDGES) for (const yy of [y + i, y + h - 1 - i]) for (let xx = x; xx < x + w; xx++) if (s.get(xx, yy) === C.i3 || i < 2) s.set(xx, yy, i < 1 || dither(xx, yy, 0.8 - i * 0.12) ? ink : 'i3');
  s.rect(x, y, 1, h, 'i1').rect(x + w - 1, y, 1, h, 'i1');
  if (map) s.tint(x, y, w, h, map, 1);
}

function smear(s, art, x, y, [cx, cy, cw, ch], share) {
  for (let j = 0; j < art.h; j++) for (let i = 0; i < art.w; i++) { const c = art.px[j * art.w + i], px = x + i, py = y + j; if (c && px >= cx && px < cx + cw && py >= cy && py < cy + ch && dither(px, py, share)) s.set(px, py, c); }
}

/** Oczy pod kapturem. Reszta postaci to maszyna. */
export const banditEyes = (s, x, y, { eyes, look, clip }) => drawEyes(s, x + 28, y + 20, { eyes, look: [look[0], look[1] * 0.6], clip });

/* ---------- co stoi obok ---------- */

/** Wysokość wiersza na szyldzie. */
const LINE = 11;
export const signHeight = (rows) => rows * LINE + 19;

/** Szyld na łańcuchach: po trzy znaki i wypłata. rows: [[znak, ile ich trzeba, napis], ...], lit: zbiór wierszy, które właśnie zapłaciły. */
export function drawSign(s, x, y, w, title, rows, { lit = new Set(), time = 0, map = null, deep = false } = {}) {
  const h = signHeight(rows.length), art = cached(`sign|${w}|${title}|${rows}|${deep}`, () => {
    const board = new Surface(w, h).panel(0, 0, w, h, 'n0', 2).panel(1, 1, w - 2, h - 2, 'w4', 1).panel(2, 2, w - 4, h - 4, 'w2', 1).rect(3, h - 4, w - 6, 1, 'w1').rect(4, 13, w - 8, h - 18, 'n0').rect(5, 14, w - 10, h - 20, 'n1');
    small7.center(board, title, w / 2, 5, 'w0');
    small7.center(board, title, w / 2, 4, 'g4');
    rows.forEach(([name, count, pays], i) => {
      for (let k = 0; k < 3; k++) if (k < count) board.blit(mini(deep && name === 'bolec' ? 'skull' : name), 7 + k * 12, 15 + i * LINE); else board.rect(12 + k * 12, 20 + i * LINE, 2, 1, 'n4');
      small7.draw(board, pays, w - 8 - small7.measure(pays), 17 + i * LINE, i < 2 ? 'g5' : i < 5 ? 'g4' : 'g3');
    });
    return board;
  });
  for (const cx of [x + 9, x + w - 11]) for (let cy = 0; cy < y + 2; cy += 4) s.rect(cx, cy, 2, 3, 'n0').rect(cx, cy, 1, 2, 'n5').set(cx + 1, cy + 1, 'n3');
  s.shadow(art, x + 2, y + 3).blit(art, x, y, { map });
  for (const i of lit) {
    if (time % 0.6 > 0.34) continue;
    const ry = y + 14 + i * LINE;
    for (let py = ry; py < ry + LINE; py++) for (let px = x + 5; px < x + w - 5; px++) if (s.get(px, py) === (map ? map[C.n1] : C.n1)) s.set(px, py, 'r2');
  }
}

/** Tablica ze wspólną pulą. */
export const POOL_W = 70, POOL_H = 27;
/** party: ktoś właśnie trafił całość, up: podskok liczby, gdy coś wpadło, hot: pod myszą. */
export function drawPool(s, x, y, title, sum, { time = 0, up = 0, party = false, hot = false, deep = false, map = null } = {}) {
  const w = POOL_W, h = POOL_H, art = cached(`pool|${title}|${deep}|${hot}`, () => {
    const board = new Surface(w, h).panel(0, 0, w, h, 'n0', 3).panel(1, 1, w - 2, h - 2, hot ? 'g4' : 'g2', 2).rect(3, 1, w - 6, 1, hot ? 'g5' : 'g4').panel(5, 5, w - 10, h - 9, 'n0', 2).panel(6, 6, w - 12, h - 11, deep ? 'n1' : 'r0', 1);
    const wide = small7.measure(title) + 10, from = Math.round((w - wide) / 2);
    board.panel(from, 0, wide, 9, 'n0', 1).panel(from + 1, 1, wide - 2, 7, deep ? 'n2' : 'r2', 1);
    small7.center(board, title, w / 2, 1, 'g5');
    return board;
  });
  s.shadow(art, x + 1, y + 2).blit(art, x, y, { map });
  // lampki w ramie biegną dookoła, a przy wygranej migają wszystkie naraz
  const spots = [...Array.from({ length: 9 }, (_, i) => [4 + i * 7.6, h - 3]), ...[17, 10].map((dy) => [w - 4, dy]), ...[10, 17].map((dy) => [3, dy])];
  spots.forEach(([dx, dy], i) => { const on = party ? time % 0.3 < 0.16 : (Math.floor(time * 5) + i) % 4 === 0; s.set(x + dx, y + dy, on ? 'i4' : 'g1'); if (on && !map) s.set(x + dx - 1, y + dy, 'g5').set(x + dx + 1, y + dy, 'g5'); });
  const text = sum < 1e7 ? money(sum) : brief(sum), lift = Math.round(Math.max(-1, Math.min(3, up)));
  royal10.center(s, text, x + w / 2, y + 11 - lift, 'n0');
  royal10.center(s, text, x + w / 2, y + 10 - lift, up > 0.3 || party && time % 0.3 < 0.16 ? 'g5' : 'g4');
}

/** Ława z dębowej deski, na której drzemie kotka i leżą monety. */
export function bench(w, h) {
  const s = new Surface(w, h).rect(0, 0, w, 6, 'n0').rect(1, 1, w - 2, 4, 'w4').rect(1, 1, w - 2, 1, 'w5').rect(1, 4, w - 2, 1, 'w2');
  for (let x = 7; x < w - 8; x += 13) s.rect(x, 2, 6, 1, 'w3');
  for (const x of [6, w - 13]) s.rect(x, 5, 7, h - 5, 'n0').rect(x + 1, 6, 5, h - 7, 'w2').rect(x + 1, 6, 1, h - 7, 'w4').rect(x + 1, 6, 5, 2, 'w1');
  return s.rect(13, 9, w - 26, 3, 'n0').rect(13, 10, w - 26, 1, 'w2');
}

/** Półka na świece. */
export function shelf(w) {
  const s = new Surface(w, 11).rect(0, 0, w, 5, 'n0').rect(1, 1, w - 2, 3, 'w3').rect(1, 1, w - 2, 1, 'w5');
  for (const x of [4, w - 8]) s.poly([[x, 4], [x + 5, 4], [x + 5, 6], [x + 1, 11], [x, 11]], 'n0').poly([[x + 1, 4], [x + 4, 4], [x + 4, 6], [x + 1, 9]], 'n4');
  return s;
}
