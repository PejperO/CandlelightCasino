/* Zamek od frontu: nocne niebo, dwie baszty, mur z blankami i wrota, przez które wchodzi się do sali. */
import { C, DARKER, LIGHTER } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { TORCH, banner, drawFire, stones } from '../castle.js';
import { feast } from '../look.js';
import { glow, illuminate, random } from '../room.js';
import { bulbs, snowed, spruce } from '../seasons.js';
import { warmth } from './room.js';

/** Wrota: szerokość i wysokość światła bramy. */
export const GATE_W = 82, GATE_H = 84;

/** Czy punkt światła bramy leży pod łukiem. (x, y) od lewego górnego rogu. */
export const under = (x, y) => { const dx = (x + 0.5 - GATE_W / 2) / (GATE_W / 2), dy = Math.max(0, 1 - y / 34); return x >= 0 && x < GATE_W && y >= 0 && y < GATE_H && dx * dx + dy * dy <= 1; };

/** Skrzydło wrót, lewe. Prawe to odbicie. */
export function leaf() {
  const w = GATE_W / 2, s = new Surface(w, GATE_H), rnd = random(12);
  for (let x = 0, i = 0; x < w; x += 10, i++) {
    s.rect(x, 0, 10, GATE_H, i % 2 ? 'w1' : 'w2').rect(x, 0, 1, GATE_H, 'n0').rect(x + 1, 0, 1, GATE_H, i % 2 ? 'w2' : 'w3');
    for (let k = 0; k < 7; k++) s.rect(x + 3 + rnd() * 6, rnd() * GATE_H, 1, 5 + rnd() * 16, i % 2 ? 'w0' : 'w1');
  }
  // żelazne zawiasy zakończone lilią
  for (const y of [28, 64]) {
    s.rect(0, y - 1, 31, 7, 'n0').rect(0, y, 30, 5, 'n3').rect(0, y, 30, 1, 'n5').rect(0, y + 4, 30, 1, 'n1');
    s.poly([[29, y - 3], [37, y + 2.5], [29, y + 8]], 'n0').poly([[30, y - 1], [35, y + 2.5], [30, y + 6]], 'n4');
    for (const x of [4, 13, 22]) s.rect(x, y + 1, 3, 3, 'n0').rect(x, y + 1, 2, 2, 'g3').set(x, y + 1, 'g5');
  }
  // kołatka
  s.ellipse(33, 50, 5, 5.5, 'n0').ellipse(33, 49.5, 4, 4.5, 'g3').ellipse(33, 50, 2.2, 2.8, 'w1').rect(31, 44, 5, 3, 'n0').rect(32, 44, 3, 2, 'g4');
  return s.rect(w - 1, 0, 1, GATE_H, 'n0').rect(w - 2, 0, 1, GATE_H, 'w4');
}

/** Baszta z blankami i okienkami. (x, y): lewy górny róg, na wysokości blanków. */
function tower(s, x, y, w, bottom, { roof = null, seed = 1, lights = [] } = {}) {
  const body = new Surface(w, bottom - y);
  stones(body, 0, 0, w, body.h, { seed, tone: 2, block: [15, 9] });
  // okrągła: bok od księżyca jaśniejszy, drugi ginie w cieniu
  for (let j = 0; j < body.h; j++) for (let i = 0; i < w; i++) { const u = i / w; if (u > 0.62 && dither(i, j, (u - 0.62) * 2.4)) body.set(i, j, DARKER[body.get(i, j)]); else if (u > 0.12 && u < 0.4 && dither(i, j, 0.35)) body.set(i, j, LIGHTER[body.get(i, j)]); }
  s.blit(body, x, y + 9).rect(x - 1, y + 9, 1, bottom - y, 'n0').rect(x + w, y + 9, 1, bottom - y, 'n0');
  // wystająca korona blanków
  const cw = w + 8, cx = x - 4;
  s.rect(cx - 1, y + 6, cw + 2, 10, 'n0').rect(cx, y + 7, cw, 7, 'n3').rect(cx, y + 7, cw, 1, 'n4').rect(cx, y + 13, cw, 1, 'n1');
  for (let i = 0; i < cw; i += 6) s.rect(cx + i, y + 14, 3, 3, 'n0').rect(cx + i, y + 14, 2, 2, 'n2');
  const teeth = Math.round(cw / 13), step = cw / teeth;
  for (let i = 0; i < teeth; i++) { const tx = Math.round(cx + i * step + 1), tw = Math.round(step * 0.62); s.rect(tx - 1, y - 1, tw + 2, 9, 'n0').rect(tx, y, tw, 8, 'n3').rect(tx, y, tw, 1, 'n5').rect(tx, y, 1, 8, 'n4'); }
  for (const [lx, ly] of lights) {
    const px = x + lx, py = y + ly;
    s.panel(px - 1, py - 1, 9, 17, 'n0', 4).panel(px, py, 7, 15, 'g3', 3).panel(px + 1, py + 1, 5, 13, 'g4', 2).rect(px + 3, py, 1, 15, 'n0').rect(px, py + 7, 7, 1, 'n0');
  }
  if (roof) { // stożek z proporcem
    const mid = x + w / 2;
    s.poly([[mid, y - roof], [x - 6, y + 4], [x + w + 6, y + 4]], 'n0').poly([[mid, y - roof + 3], [x - 4, y + 3], [x + w + 4, y + 3]], 'r1').poly([[mid, y - roof + 3], [x - 4, y + 3], [mid - 2, y + 3]], 'r2');
  }
  return s;
}

/**
 * Cały front, przystrojony na dzisiejszy dzień. Światło bramy zostaje puste, bo widać przez nie to, co w środku.
 * Zwraca { art, dim, gate, torches, moon, sky, lamps, pumpkins }: dim to ten sam zamek, zanim ktoś zapali pochodnie,
 * sky(x, y): czy widać tu niebo, lamps: lampki na święta, pumpkins: rogi dyń.
 * tale: zamek ze scenek, zawsze zimą i bez ozdób; dochodzi wtedy bare, czyli to samo miejsce bez zamku, stone(x, y): czy stoi tu mur, i panes: okna.
 */
export function facade(w, h, cx, ground, { tale = false } = {}) {
  const night = new Surface(w, h, 'b0'), s = new Surface(w, h), winter = tale || feast.season === 'winter', party = tale ? {} : feast, rnd = random(5), wall = ground - GATE_H - 14, gate = [cx - GATE_W / 2, ground - GATE_H], moon = [cx, Math.round(wall * 0.5)];
  // niebo
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / wall; night.set(x, y, dither(x, y, v * 1.7 - 1) ? 'b2' : dither(x, y, v * 1.6) ? 'b1' : 'b0'); }
  for (let i = 0; i < (w * wall) / 210; i++) { const x = rnd() * w, y = rnd() * wall * 0.95, big = rnd(); night.set(x, y, big > 0.6 ? 'i3' : big > 0.3 ? 'b4' : 'b3'); if (big > 0.94) night.set(x + 1, y, 'b3').set(x - 1, y, 'b3').set(x, y + 1, 'b3').set(x, y - 1, 'b3'); }
  const [mx, my] = moon, mr = 37;
  for (const [grow, strength] of [[44, 0.4], [20, 0.8]]) glow(night, mx, my, mr + grow, mr + grow, { soft: 0.9, strength, clip: [0, 0, w, wall + 10] });
  night.ellipse(mx, my, mr, mr, 'i2').ellipse(mx - 2, my - 2, mr - 3, mr - 3, 'i3');
  for (const [x, y, r] of [[13, 10, 6], [-15, 17, 5], [9, -20, 5], [-22, -9, 4], [22, -6, 3], [-4, 26, 3]]) night.ellipse(mx + x, my + y, r, r * 0.9, 'i2');
  // dalekie wzgórza
  const hill = (x) => Math.round(wall + 6 - Math.sin(x * 0.021 + 1) * 11 - Math.sin(x * 0.057) * 5);
  for (let x = 0; x < w; x++) { const y = hill(x); night.rect(x, y, 1, h - y, 'n1').set(x, y, 'n2'); if (winter) for (let k = 0; k < 12; k++) if (dither(x, k, 1 - k / 12)) night.set(x, y + k, k < 2 ? 'b4' : 'b3'); }

  const tw = 58, off = 88, high = Math.max(20, wall - 74);
  // mur po bokach i baszty w głębi
  for (const side of [-1, 1]) {
    const x = side < 0 ? 0 : cx + off + tw - 4, wide = side < 0 ? cx - off - tw + 4 : w - x;
    if (wide > 4) {
      stones(s, x, wall + 26, wide, ground - wall - 26, { seed: 7 + side, tone: 2, block: [19, 10] });
      s.rect(x, wall + 25, wide, 1, 'n0');
      for (let i = 0; i < wide; i += 14) s.rect(x + i, wall + 17, 10, 9, 'n0').rect(x + i + 1, wall + 18, 8, 8, 'n2').rect(x + i + 1, wall + 18, 8, 1, 'n4');
    }
    const far = cx + side * (off + tw + 46) - 15;
    if (far > -30 && far < w) tower(s, far, wall - 18, 30, ground, { roof: 34, seed: 21 + side, lights: [[11, 26]] });
  }
  // środkowy mur z wrotami
  stones(s, cx - off - 4, wall, off * 2 + 8, ground - wall, { seed: 3, tone: 3, block: [21, 11] });
  s.rect(cx - off - 4, wall - 1, off * 2 + 8, 1, 'n0').rect(cx - off, wall, off * 2, 1, 'n5');
  for (let x = cx - off + 5; x < cx + off - 8; x += 16) s.rect(x - 1, wall - 9, 12, 9, 'n0').rect(x, wall - 8, 10, 8, 'n3').rect(x, wall - 8, 10, 1, 'n5').rect(x, wall - 8, 1, 8, 'n4');
  // kamienne obramowanie łuku, klin po klinie
  const [gx, gy] = gate;
  for (let y = -11; y < GATE_H; y++) {
    for (let x = -11; x < GATE_W + 11; x++) {
      const dx = (x + 0.5 - GATE_W / 2) / (GATE_W / 2 + 10), dy = Math.max(0, (34 - y) / 44), d = dx * dx + dy * dy;
      if (d > 1 || under(x, y)) continue;
      const a = y < 34 ? Math.atan2(34 - y, x - GATE_W / 2) * 5.2 : y / 9.5, seam = ((a % 1) + 1) % 1 < (y < 34 ? 0.09 : 0.11), inner = under(x + 1, y) || under(x - 1, y) || under(x, y + 1);
      s.set(gx + x, gy + y, seam || inner || d > 0.965 ? 'n0' : d > 0.92 ? 'n5' : 'n4');
    }
  }
  // zwornik z kierem
  s.panel(cx - 9, gy - 15, 18, 19, 'n0', 2).panel(cx - 8, gy - 14, 16, 17, 'n4', 2).panel(cx - 8, gy - 14, 16, 2, 'n5', 1);
  s.poly([[cx, gy - 11], [cx + 6, gy - 5], [cx, gy + 1], [cx - 6, gy - 5]], 'g1').poly([[cx, gy - 10], [cx + 5, gy - 5], [cx, gy], [cx - 5, gy - 5]], 'g3').poly([[cx, gy - 10], [cx - 5, gy - 5], [cx, gy - 5]], 'g4');

  const torches = [cx - GATE_W / 2 - 25, cx + GATE_W / 2 + 14].map((x) => [x, gy + 26]);
  for (const [x, y] of torches) s.shadow(TORCH, x + 2, y + 2).blit(TORCH, x, y);
  tower(s, cx - off - tw, high, tw, ground, { seed: 11, lights: [[25, 32]] });
  tower(s, cx + off, high, tw, ground, { seed: 13, lights: [[25, 32]] });
  const flag = banner('spade', 25, 52), pair = banner('diamond', 25, 52);
  for (const [art, x] of [[flag, cx - off - tw / 2 - 14], [pair, cx + off + tw / 2 - 14]]) s.shadow(art, x + 2, wall + 12).blit(art, x, wall + 10);

  if (winter) s.px.set(snowed(s).px);

  // bruk przed bramą
  s.rect(0, ground, w, h - ground, 'n0');
  for (let y = ground + 1, row = 0; y < h; row++) {
    const deep = 4 + row * 2, wide = 11 + row * 5;
    for (let x = cx - Math.ceil(cx / wide) * wide - (row % 2) * (wide >> 1); x < w; x += wide) { const tone = rnd() < 0.3 ? 1 : 2; s.panel(x, y, wide - 1, deep - 1, `n${tone}`, 1).rect(x + 2, y, wide - 5, 1, `n${tone + 1}`); }
    y += deep;
  }
  // śnieg leży wszędzie poza ścieżką, którą ktoś odgarnął
  if (winter) for (let y = ground - 3; y < h; y++) for (let x = 0; x < w; x++) {
    const bank = Math.sin(x * 0.13) + Math.sin(x * 0.31 + 2) * 0.7, away = Math.abs(x + 0.5 - cx) - GATE_W / 2 - 14 - (y - ground) * 0.9 + Math.sin(y * 0.9 + (x < cx ? 0 : 2)) * 2;
    if (away < 0 || y < ground - 1.4 - bank) continue;
    s.set(x, y, away < 1.5 ? 'b2' : y < ground + 0.5 - bank ? 'i4' : dither(x, y, 0.4 + Math.sin(x * 0.07 + y * 0.5) * 0.3) ? 'b4' : 'b3');
  }
  // choinki po obu stronach wrót, a w Halloween dynie
  const lamps = [], pumpkins = [];
  if (party.xmas) {
    const tall = Math.min(46, GATE_H - 40), tree = spruce(29, tall, { snow: true });
    for (const side of [-1, 1]) { const x = Math.round(cx + side * (GATE_W / 2 + 33) - tree.art.w / 2), y = ground + 3 - tall; s.blit(tree.art, x, y); lamps.push(...tree.lamps.map(([dx, dy, color]) => [x + dx, y + dy, color])); }
    const arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI - (i / 8) * Math.PI; return [cx + Math.cos(a) * (GATE_W / 2 + 14), gy + 34 - Math.sin(a) * 48]; });
    lamps.push(...bulbs(arc, 0, 11).filter(([x]) => Math.abs(x - cx) > 12));
  }
  if (party.halloween) for (const side of [-1, 1]) pumpkins.push([cx + side * (GATE_W / 2 + 19) - 9, ground - 13], [cx + side * (GATE_W / 2 + 37) - 9, ground - 8]);
  const open = (x, y) => x >= 0 && x < w && y >= 0 && y < hill(x) && !s.px[Math.floor(y) * w + Math.floor(x)], clear = Uint8Array.from({ length: w * h }, (_, i) => (open(i % w, Math.floor(i / w)) ? 1 : 0));
  const built = tale && s.px.map((c, i) => (c && i < w * ground ? 1 : 0)), bare = tale && s.copy();
  for (let i = 0; i < s.px.length; i++) if (!s.px[i]) s.px[i] = night.px[i] || C.b0;
  if (tale) for (let i = 0; i < w * ground; i++) { const c = night.px[i] || C.b0, x = i % w, y = Math.floor(i / w); bare.px[i] = c === C.n0 || c === C.n1 ? C[dither(x, y, (y - ground + 74) / 74) ? 'b2' : 'b1'] : c; } // nad śniegiem snuje się mgła, więc widać kontur ruin
  // dziura na to, co w środku
  for (let y = 0; y < GATE_H; y++) for (let x = 0; x < GATE_W; x++) if (under(x, y)) s.set(gx + x, gy + y, 0);
  const shine = { x: mx, y: my, rx: w * 0.55, ry: wall * 1.25, power: 0.62 }, fires = torches.map(([x, y]) => ({ x: x + 5, y, rx: 74, ry: 66, power: 0.78 }));
  return { art: illuminate(s.copy(), [shine, ...fires], { ambient: 0.32 }), dim: illuminate(s, [shine], { ambient: tale ? 0.5 : 0.2 }), sky: (x, y) => x >= 0 && y >= 0 && x < w && y < h && clear[y * w + x] === 1, lamps, pumpkins, gate, torches, moon, wall, ground, ...(tale ? { bare: illuminate(bare, [shine], { ambient: 0.62 }), stone: (x, y) => built[y * w + x] === 1, panes: [[cx - off - tw + 24, high + 31], [cx + off + 24, high + 31], ...[-1, 1].map((side) => [cx + side * (off + tw + 46) - 5, wall + 7])].map(([x, y]) => [x, y, 9, 17]) } : {}), high, towers: [cx - off - tw / 2, cx + off + tw / 2] };
}

/** Skrzydła uchylają się do środka: im szerzej, tym węziej je widać. open: od 0 do 1, lit: czy w środku się pali. */
export function drawLeaves(s, { gate: [gx, gy], ground }, art, open, time, lit = true) {
  const half = GATE_W / 2, wide = Math.max(3, Math.round(half * (1 - open * 0.88))), shade = open > 0.55 ? DARKER : null;
  for (let i = 0; i < wide; i++) {
    const from = Math.floor((i / wide) * half), deep = open * 9 * (i / wide); // dalszy brzeg jest niższy
    for (let y = Math.round(deep); y < GATE_H - Math.round(deep * 0.5); y++) {
      const c = art.get(from, Math.floor(((y - deep) / (GATE_H - deep * 1.5)) * GATE_H)), ink = shade ? shade[c] : c;
      if (under(i, y)) s.set(gx + i, gy + y, ink);
      if (under(GATE_W - 1 - i, y)) s.set(gx + GATE_W - 1 - i, gy + y, ink);
    }
  }
  if (open < 0.02) {
    // przez szparę widać, że w środku się pali
    if (lit) for (let y = 6; y < GATE_H; y++) if (Math.sin(time * 5 + y * 0.3) > -0.75) s.set(gx + half - 1, gy + y, 'g3');
    return;
  }
  if (!lit) return;
  const light = open * 0.7, cx = gx + half;
  warmth(s, cx, gy + GATE_H * 0.55, 60 + open * 30, 62 + open * 14, light);
  for (let y = ground; y < s.h; y++) { const reach = (half - wide) * (1 + (y - ground) * 0.06) + 6; for (let x = Math.round(cx - reach); x < cx + reach; x++) if (dither(x, y, open)) s.set(x, y, LIGHTER[LIGHTER[s.get(x, y)]]); }
}

const BATS = [['k.......k', 'kk.k.k.kk', '.kkkkkkk.', '...kkk...'], ['...k.k...', '..kkkkk..', '.kkkkkkk.', 'kk.....kk']].map((rows) => Surface.from(rows, { k: 'n0' }));
/** Nietoperze krążą przed księżycem. */
export function bats(s, [mx, my], t) {
  for (let i = 0; i < 4; i++) {
    const a = t * (0.5 + i * 0.07) + i * 1.9, x = mx + Math.cos(a) * (62 + i * 9), y = my - 14 + Math.sin(a * 1.7) * (14 + i * 3) + i * 5;
    s.blit(BATS[Math.floor(t * 7 + i) % 2], x - 4, y);
  }
}

/** To, co na murach się rusza: nietoperze, ogień na pochodniach i proporce na wietrze. lit: czy pochodnie już się palą. */
export function enliven(s, { torches, moon, high, towers }, time, lit) {
  bats(s, moon, time);
  if (lit) for (const [i, [x, y]] of torches.entries()) { drawFire(s, x + 5, y + 1, time, i * 3); warmth(s, x + 5, y - 2, 21 + Math.floor(time * 7 + i) % 3, 21, 0.3); }
  for (const [i, x] of towers.entries()) {
    s.rect(x, high - 24, 1, 24, 'n0').rect(x + 1, high - 24, 1, 24, 'g2').rect(x, high - 26, 2, 2, 'g4');
    for (let k = 0; k < 20; k++) { const wave = Math.sin(time * 6 + i - k * 0.45) * (k / 9), tall = 9 - Math.floor(k * 0.42); s.rect(x + 2 + k, Math.round(high - 23 + k * 0.2 + wave), 1, tall, Math.cos(time * 6 + i - k * 0.45) > 0.2 ? 'r3' : 'r2'); }
  }
}
