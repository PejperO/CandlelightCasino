/*
 * Komnata z łóżkiem, na dwa sposoby: oczami kogoś, kto w nim leży, i oczami kogoś, kto nad nim stoi. Oraz kręte schody, po których się stąd schodzi.
 */
import { C, DARKER, LIGHTER, SHIFT } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { drawFire, stones } from '../castle.js';
import { gothic, warmth } from '../hall/room.js';
import { CANDLES, WICKS, drawFlame } from '../props.js';
import { illuminate, random } from '../room.js';

/** Belki pod sufitem. */
function beams(s, h) {
  const { w } = s;
  for (const [y, tall] of [[0, 9], [h, 6]]) { s.rect(0, y, w, tall, 'w1').rect(0, y, w, 1, 'w3').rect(0, y + tall - 1, w, 1, 'n0'); for (let x = 7; x < w; x += 13) s.rect(x, y + 2 + (x % 3), 8, 1, 'w0'); }
  for (let x = 24; x < w; x += 76) s.rect(x - 1, 0, 14, h + 6, 'n0').rect(x, 0, 12, h + 5, 'w2').rect(x, 0, 2, h + 5, 'w3').rect(x + 10, 0, 2, h + 5, 'w1').rect(x + 4, 3, 1, h - 2, 'w1');
}

const PATCH = [['r1', 'r2', 'r3'], ['b1', 'b2', 'b3'], ['w1', 'w2', 'w3'], ['r0', 'r1', 'r2'], ['e1', 'e2', 'e3'], ['n1', 'n2', 'n3']];
/**
 * Kołdra z łat, w skrócie: u góry wąska, na dole szeroka. lump(x, y): o ile coś pod nią wystaje.
 * top: gdzie się zaczyna, [near, far]: połowa szerokości na dole i u góry. sun: z której strony stoją świece, -1 z lewej, 1 z prawej.
 */
function quilt(s, cx, top, bottom, far, near, sun, lump) {
  const rnd = random(9), tone = Array.from({ length: 200 }, () => Math.floor(rnd() * PATCH.length));
  for (let y = top; y < bottom; y++) {
    const u = (y - top) / (bottom - top), half = far + (near - far) * u ** 0.8, deep = 1 / (1.5 - u * 1.1);
    for (let x = Math.max(0, Math.round(cx - half)); x < Math.min(s.w, cx + half); x++) {
      const lift = lump(x, y), v = deep * 7 + lift * 0.02, side = ((x - cx) / half) * 5, col = Math.floor(side + 50), row = Math.floor(v), fx = side + 50 - col, fy = v - row;
      const [dark, mid, light] = PATCH[tone[(row * 11 + col * 5) % tone.length]], edge = Math.abs((x - cx) / half) > 0.97;
      const slope = lump(x - 2 * sun, y + 1) - lump(x + 2 * sun, y - 1) + Math.sin(x * 0.13 + y * 0.09) * 0.5;
      const seam = fx < 0.05 || fy < 0.07;
      const ink = edge ? 'n0' : seam ? (Math.floor(x + y) % 3 ? 'i1' : dark) : slope > 0.9 ? light : slope < -0.9 ? dark : dither(x, y, 0.2 + slope * 0.4) ? light : mid, at = Math.round(y - lift);
      s.set(x, at, ink).set(x, at + 1, ink); // drugi punkt łata dziury tam, gdzie kołdra się wznosi
    }
  }
}
const hump = (x, at, wide, high) => high * Math.exp(-(((x - at) / wide) ** 2));

/** Rzeźbione wezgłowie albo szczyt w nogach łóżka: drewno, złota kula na każdym słupku i romby. */
function board(s, cx, top, half, bottom) {
  s.rect(cx - half, top, half * 2, bottom - top, 'n0').rect(cx - half + 1, top + 1, half * 2 - 2, bottom - top - 1, 'w2').rect(cx - half + 1, top + 1, half * 2 - 2, 2, 'w4').rect(cx - half + 1, top + 5, half * 2 - 2, 1, 'w1');
  for (let x = cx - half + 14; x < cx + half - 20; x += 24) {
    s.frame(x, top + 9, 20, bottom - top - 12, 'w1').rect(x + 1, bottom - 4, 19, 1, 'w3');
    const [mx, my, r] = [x + 9.5, (top + 9 + bottom - 4) / 2, Math.min(6, (bottom - top - 16) / 2)];
    s.poly([[mx, my - r], [mx + r, my], [mx, my + r], [mx - r, my]], 'w1').poly([[mx, my - r + 2], [mx + r - 2, my], [mx, my + r - 2], [mx - r + 2, my]], 'g1');
  }
  for (const x of [cx - half - 3, cx + half - 6]) s.rect(x - 1, top - 6, 11, bottom - top + 6, 'n0').rect(x, top - 5, 9, bottom - top + 5, 'w2').rect(x, top - 5, 2, bottom - top + 5, 'w4').rect(x + 7, top - 5, 2, bottom - top + 5, 'w1').ellipse(x + 4, top - 10, 5.6, 5.6, 'n0').ellipse(x + 4, top - 10, 4.6, 4.6, 'g2').ellipse(x + 3, top - 11, 3, 3, 'g4').set(x + 2, top - 13, 'g5');
}

/** Prawa połowa brzegu poduszki, od środka góry w dół: dołek nad głową, wypchany bok, ucho w rogu i krawędź, która ginie pod kołdrą. */
const CASE = [[0, 7], [10, 6], [22, 0], [36, -4], [52, -2], [63, 2], [70, 0], [74, 2], [72, 9], [70, 18], [70, 32], [72, 46], [75, 90]];
/** Zagniecenia od głowy ku rogom: skąd, dokąd. */
const CREASES = [[-21, -11, -33, -19], [-24, -3, -41, -7], [-24, 6, -38, 7], [22, -12, 32, -20], [24, -4, 38, -6], [24, 5, 42, 5]];

/** Ścina rogi łamanej, więc z kilku punktów robi się miękki brzeg. */
const soften = (points) => points.flatMap(([x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return [[x * 0.75 + a * 0.25, y * 0.75 + b * 0.25], [x * 0.25 + a * 0.75, y * 0.25 + b * 0.75]]; });

/**
 * Poduszka oparta o wezgłowie. head: wysokość głowy, która robi w niej dołek. Najpierw liczy się, jak wysoko stoi puch w każdym punkcie,
 * a potem, ile światła łapie: świece są z lewej, trochę wyżej.
 */
function pillow(s, cx, top, bottom, half, head) {
  const { w } = s, k = half / 74, side = (m) => CASE.map(([x, y]) => [cx + m * x * k, top + y]), shape = new Surface(w, bottom + 60).poly(soften(soften([...side(1), ...side(-1).reverse()])), 'n1');
  // odległość od brzegu: raz z góry na dół, raz z powrotem
  const far = Float32Array.from(shape.px, (on) => (on ? 99 : 0)), near = (i, m) => { if (far[i]) far[i] = Math.min(far[i], far[i + m] + 1, far[i + m * w] + 1, far[i + m * (w + 1)] + 1.41, far[i + m * (w - 1)] + 1.41); };
  for (let i = w + 1; i < far.length; i++) near(i, -1);
  for (let i = far.length - w - 2; i >= 0; i--) near(i, 1);
  const puff = (x, y) => { const d = 1 - Math.min(1, far[y * w + x] / 20); return 15 * Math.sqrt(1 - d * d) - 11 * Math.exp(-(((x - cx) / 21) ** 2) - ((y - head) / 19) ** 2); };
  for (let y = top - 6; y < bottom; y++) for (let x = cx - half - 3; x <= cx + half + 3; x++) {
    const d = far[y * w + x];
    if (!d) continue;
    const dx = (puff(x + 1, y) - puff(x - 1, y)) / 2, dy = (puff(x, y + 1) - puff(x, y - 1)) / 2, lit = (0.72 + 0.5 * dx + 0.48 * dy) / Math.hypot(dx, dy, 1) - ((y - top) / (bottom - top)) * 0.12, tone = lit > 0.84 ? 4 : lit > 0.6 ? 3 : lit > 0.38 ? 2 : 1;
    // szew poszewki: przerywana nitka wzdłuż krótkich boków
    const hem = Math.floor(Math.abs(x - cx) - half * 0.83 + 2.6 * ((y - top - 24) / 24) ** 2);
    s.set(x, y, d < 1.4 ? 'n0' : !hem && y % 4 && d > 4 ? `i${tone - 2 > 0 ? tone - 2 : 0}` : `i${tone}`);
    // głowa rzuca cień w prawo, a tuż przy niej jest najciemniej
    const shade = 1.9 - 1.25 * Math.hypot((x - cx - 4) / 22, (y - head - 3) / 21);
    if (d >= 1.4 && dither(x, y, shade)) s.set(x, y, DARKER[s.get(x, y)]);
  }
  for (const [x0, y0, x1, y1] of CREASES) for (let i = 0, n = Math.abs(x1 - x0); i <= n; i++) {
    const x = Math.round(cx + x0 + ((x1 - x0) * i) / n), y = Math.round(head + y0 + (y1 - y0) * (i / n) ** 1.5);
    s.set(x, y, DARKER[s.get(x, y)]).set(x, y + 1, LIGHTER[s.get(x, y + 1)]);
  }
}

/** O ile kołdra wybrzusza się nad śpiącym po wydechu. */
const REST = 15;

/**
 * from: 'bed' (leżysz, w nogach stanie Bolec) albo 'floor' (stoisz, a na poduszce ktoś leży). Zwraca { art, front, chest, at }:
 * front to łóżko do narysowania na tym, kto za nim stoi albo pod nim leży, chest to ta sama kołdra w chwili wdechu, a at mówi, gdzie co jest.
 */
export function chamber(w, h, from) {
  const lying = from === 'bed', [back, soft, front, chest] = [0, 1, 2, 3].map(() => new Surface(w, h)), cx = Math.round(w / 2), head = [cx, 0], half = Math.round(Math.min(92, w * 0.23));
  const foot = Math.round(h * (lying ? 0.58 : 0.33)), top = Math.round(h * (lying ? 0.7 : 0.6));
  // szafka stoi po prawej ręce leżącego, więc od nóg łóżka widać ją po lewej, jak w lustrze: świece są zawsze bliżej łóżka niż miska
  const table = [lying ? Math.round(w * 0.86) - 21 : Math.max(27, cx - half - 99), Math.round(h * (lying ? 0.6 : 0.55))], place = (x, wide = 1) => table[0] + (lying ? x : 70 - x - wide);
  stones(back, 0, 0, w, h, { seed: lying ? 15 : 27, tone: 3, block: [27, 14] });
  beams(back, 13);
  const pane = [38, 64], win = [lying ? Math.round(w * 0.74) : table[0] + 16, 24], { art: glazed, glass } = gothic(...pane, { seed: 5, moon: [27, 36, 5], snow: true });
  back.blit(glazed, ...win);
  back.rect(win[0] - 3, win[1] + pane[1], pane[0] + 6, 5, 'n0').rect(win[0] - 2, win[1] + pane[1], pane[0] + 4, 3, 'n5').rect(win[0] - 2, win[1] + pane[1], pane[0] + 4, 1, 'i4');
  back.rect(table[0], table[1], 70, 5, 'n0').rect(table[0] + 1, table[1] + 1, 68, 3, 'w3').rect(table[0] + 1, table[1] + 1, 68, 1, 'w5').rect(table[0] + 4, table[1] + 5, 62, h, 'n0').rect(table[0] + 5, table[1] + 5, 60, h, 'w2');
  for (const x of [table[0] + 9, table[0] + 36]) back.rect(x, table[1] + 10, 25, 14, 'w1').frame(x, table[1] + 10, 25, 14, 'n0').rect(x + 11, table[1] + 16, 3, 3, 'g3');
  const bowl = [place(52), table[1] + 1], wax = [place(7, CANDLES.w), table[1] - 17];
  back.blit(BOWL, place(40, BOWL.w), bowl[1] - BOWL.h, { flipX: !lying }).blit(CANDLES, ...wax, { flipX: !lying });
  if (lying) {
    board(front, cx, foot, Math.round(w * 0.3), top + 12);
    quilt(front, cx, top, h + 8, w * 0.27, w * 0.62, 1, (x, y) => (hump(x, cx - 27, 15, 13) + hump(x, cx + 24, 14, 11)) * Math.max(0, 1 - (y - top) / (h * 0.34)));
    // brzeg prześcieradła tuż pod brodą
    for (let x = 0; x < w; x++) { const y = h - 9 + Math.round(Math.sin(x * 0.05) * 2 + Math.abs(x - cx) * 0.03); front.rect(x, y, 1, h - y, 'i2').set(x, y, 'i4').set(x, y + 1, 'i3').set(x, y - 1, 'n0'); }
  } else {
    const brim = (x, rise = REST) => Math.round(top + 7 - hump(x, cx, half * 0.52, rise));
    head[1] = brim(cx) - 14; // broda i ramiona są pod kołdrą
    board(back, cx, foot, half, h);
    pillow(soft, cx, head[1] - 30, top + 14, Math.round(half * 0.78), head[1]);
    for (let x = cx - half; x < cx + half; x++) for (let i = 2; i < 6; i++) if (dither(x, brim(x) - i, 1.3 - i * 0.22)) soft.set(x, brim(x) - i, DARKER[soft.get(x, brim(x) - i)]);
    for (const [cover, rise] of [[front, REST], [chest, REST + 1.4]]) {
      quilt(cover, cx, top + 6, h + 26, half * 0.98, half * 1.6, -1, (x, y) => hump(x, cx, half * 0.52, rise) * Math.max(0, 1 - (y - top) / (h * 0.8)));
      for (let x = Math.round(cx - half * 0.98); x < cx + half * 0.98; x++) { const y = brim(x, rise); cover.rect(x, y - 1, 1, 1, 'n0').rect(x, y, 1, 7, 'i2').set(x, y, 'i4').set(x, y + 1, 'i3').set(x, y + 7, 'i0'); }
    }
  }
  const flames = WICKS.map(([x, y]) => [place(7 + x), wax[1] + y]), lamps = [{ x: flames[0][0], y: flames[0][1], rx: w * 0.62, ry: h * 0.95, power: 0.95 }, { x: win[0] + 20, y: win[1] + 60, rx: 90, ry: 90, power: 0.3 }];
  illuminate(back, lamps, { ambient: 0.16 });
  for (const cloth of [soft, front, chest]) illuminate(cloth, lamps, { ambient: 0.22 });
  return { art: back.blit(soft, 0, 0), front, chest, glass, at: { cx, foot, top, window: [...win, ...pane], flames, table, bowl, head } };
}

/** Miska rosołu z łyżką. Paruje, dopóki ktoś na nią patrzy. */
const BOWL = Surface.from(`
.................kk....
................kIik...
....kkkkkkkkkkkkIik....
..kkGGgGGGGGGGGIikkk...
.kIGGYGGrRGGeGGikGGik..
.kiIIGGGGGGGGGGGGIIik..
.kbiiIIIIIIIIIIIIiibk..
..kbbbbbbbbbbbbbbbbk...
..kiiIIIIIIIIIIiiidk...
...kdiiIIIIIIiiiddk....
....kkddiiiiiddkkk.....
......kkkkkkkkkk.......
`.trim().split('\n'), { k: 'n0', I: 'i4', i: 'i3', d: 'i1', G: 'g4', Y: 'g5', g: 'g3', r: 'r4', R: 'r5', e: 'e4', b: 'b3' });

/** Para nad miską: trzy smużki, które wiją się i rzedną. */
export function drawSteam(s, [x, y], time) {
  for (let i = 0; i < 3; i++) for (let k = 0; k < 17; k++) {
    const up = k + ((time * 9 + i * 5) % 3), thin = 1 - k / 17, sway = Math.sin(time * 1.6 + k * 0.42 + i * 2.1) * (1 + k * 0.13), px = Math.round(x - 6 + i * 5 + sway), py = Math.round(y - 11 - up);
    if (dither(px, py + Math.floor(time * 7), thin * 0.85)) s.set(px, py, k < 6 ? 'i3' : 'n5');
  }
}

/** Płomienie na stoliku i ciepło dookoła nich. */
export function drawCandles(s, flames, time) {
  flames.forEach(([x, y], i) => drawFlame(s, x, y, time, i * 3));
  warmth(s, flames[0][0], flames[0][1] - 3, 34 + Math.floor(time * 7) % 3, 27, 0.28);
}

/** Kaptur, który na ramionach przechodzi w płaszcz. Środek głowy wypada w [36, 21]. Ma dwa tony, bo światło pada z lewej, i jasny brzeg od tej strony. */
const HOOD = (() => {
  const s = new Surface(74, 48), side = (m, d) => [[0, -20], [7, -19], [13, -14], [16.5, -6], [17.5, 2], [17.5, 8], [20, 12], [27, 15], [33, 20], [35, 30]].map(([x, y]) => [36 + m * (x - d), 21 + y + d]), shape = (d, c) => new Surface(74, 48).poly(soften(soften([...side(1, d), ...side(-1, d).reverse()])), c);
  s.blit(shape(0, 'n0'), 0, 0).blit(shape(1.3, 'n3'), 0, 0);
  for (let y = 0; y < 48; y++) for (let x = 0; x < 74; x++) if (s.get(x, y) === C.n3 && (36 - x) * 0.55 - (y - 21) * 0.35 > 1.5 - (y > 31 ? 3 : 0)) s.set(x, y, 'n4');
  for (let y = 1; y < 38; y++) for (let x = 1; x < 35; x++) if (s.get(x, y) === C.n4 && s.get(x - 1, y) === C.n0) s.set(x, y, 'n5');
  // fałdy, które schodzą od twarzy na ramiona
  s.line(24, 33, 15, 39, 'n2').line(48, 33, 57, 39, 'n1');
  return s.ellipse(36, 24, 11.4, 12.8, 'n0').ellipse(36, 25, 10, 11.2, 'n1');
})();

/** Śpiący w kapturze. Rysuje się go przed kołdrą, bo broda i ramiona są pod nią. eyes: od 0 (śpi) do 1 (patrzy). Gra nigdy go nie pokazuje, więc twarz jest w cieniu. */
export function drawSleeper(s, [x, y], eyes) {
  s.blit(HOOD, x - 36, y - 21);
  for (const side of [-1, 1]) {
    const ex = x + side * 5 - (side > 0 ? 2 : 1), ey = y + 3;
    if (eyes < 0.25) s.rect(ex, ey + 1, 4, 1, 'i0').set(side < 0 ? ex : ex + 3, ey, 'i0');
    else s.rect(ex, ey + (eyes < 0.7 ? 1 : 0), 4, eyes < 0.7 ? 1 : 3, 'i3').rect(ex + 1, ey + 1, 2, 1, 'i4');
  }
}

/* ---------- schody w dół ---------- */

const LAPS = 64, NEAR = 0.42, FAR = 1.65;
/** Ściana szybu, zwinięta w rulon: kamienie i co pewien czas pochodnia. */
const SHAFT = (() => { const s = new Surface(LAPS * 8, 96); return stones(s, 0, 0, s.w, s.h, { seed: 33, tone: 4, block: [23, 12] }); })();

/** Dwa sąsiednie odcienie i próg między nimi. tone: 1 to kolor namalowany, a każda całość w dół to stopień ciemniej. */
const tones = (tone) => { const v = Math.max(-2, Math.min(1, tone)), low = Math.floor(v); return [SHIFT[Math.max(-3, low - 1)], SHIFT[Math.min(0, low)], v - low]; };

/**
 * Zejście kręconymi schodami, widziane oczami schodzącego. angle: ile radianów już za nami, bob: kołysanie kroku.
 * Każda kolumna ekranu to jeden promień: idzie po stopniach aż do słupa albo do muru, a to, co bliżej, zasłania to, co dalej.
 * up: to samo, tylko w górę, więc każdy następny stopień jest wyżej, a nie niżej.
 */
export function descend(s, angle, bob, time, up = false) {
  const { w, h } = s, wide = Math.min(1.75, 1.05 + w / h * 0.3), ex = Math.cos(angle) * 1.06, ey = Math.sin(angle) * 1.06, look = angle + Math.PI / 2 + 0.66, step = Math.PI / 8, drop = up ? -0.16 : 0.16, eye = 0.86, zoom = h * 0.5, horizon = h * (up ? 0.56 : 0.3) + bob;
  const torch = (Math.PI * 2) / 2.5, here = -(angle / step) * drop, fires = [], glow = (a) => Math.abs((((a % torch) + torch) % torch) - torch / 2) / (torch / 2);
  for (let x = 0; x < w; x++) {
    const ray = look - (x / w - 0.5) * wide, dx = Math.cos(ray), dy = Math.sin(ray), straight = Math.cos(ray - look);
    let low = h, hit = 0, turn = angle, inner = false;
    for (let d = 0.16; d < 4.2; d += 0.03 + d * 0.022) {
      const px = ex + dx * d, py = ey + dy * d, r = Math.hypot(px, py);
      let a = Math.atan2(py, px); while (a < turn - Math.PI) a += Math.PI * 2;
      hit = d; turn = a;
      if (r <= NEAR) { inner = true; break; }
      if (r >= FAR) break;
      const at = a / step, part = at - Math.floor(at), y = Math.max(0, Math.round(horizon + ((eye + Math.floor(at) * drop + here) / (d * straight)) * zoom));
      if (y >= low) continue;
      const u = (r - NEAR) / (FAR - NEAR), rug = u > 0.24 && u < 0.78, nose = part > 0.84, ink = C[rug ? (nose ? 'r4' : 'r3') : u > 0.21 && u < 0.81 ? 'g3' : nose ? 'n5' : 'n4'], [dark, lit, mix] = tones(0.55 + glow(a) * 0.75 + part * 0.6 - d * 0.5);
      for (let yy = y; yy < low; yy++) s.px[yy * w + x] = dither(x, yy, mix) ? lit[ink] : dark[ink];
      low = y;
    }
    const scale = zoom / (hit * straight), base = -(turn / step) * drop - here, u = Math.floor(turn * (inner ? 26 : 62)) & (SHAFT.w - 1), [dark, lit, mix] = tones((inner ? 0.75 : 0.5) + glow(turn) * 1.05 - hit * 0.42), from = (base - eye) * 46 - (horizon / scale) * 46, by = 46 / scale;
    for (let y = 0; y < low; y++) { const c = SHAFT.px[(((Math.floor(from + y * by) % 96) + 96) % 96) * SHAFT.w + u]; s.px[y * w + x] = dither(x, y, mix) ? lit[c] : dark[c]; }
    // pochodnie wiszą na zewnętrznej ścianie, tam, gdzie jest najjaśniej
    const near = ((turn % torch) + torch) % torch;
    if (!inner && (near < 0.02 || near > torch - 0.02) && !fires.some(([fx]) => Math.abs(fx - x) < 14)) fires.push([x, Math.round(horizon + (eye - (base + 1.3)) * scale), Math.round(turn / torch)]);
  }
  for (const [x, y, id] of fires) { s.rect(x - 2, y + 2, 5, 11, 'n0').rect(x - 1, y + 2, 3, 10, 'w3').rect(x - 4, y + 1, 9, 4, 'n0').rect(x - 3, y + 2, 7, 2, 'g3').rect(x - 3, y + 2, 7, 1, 'g5'); drawFire(s, x, y + 1, time, id * 3); warmth(s, x, y, 38 + Math.floor(time * 7 + id) % 3, 36, 0.4); }
  return s;
}
