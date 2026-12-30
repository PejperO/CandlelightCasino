/* Kości i ich sukno: kostki obracane naprawdę w trzech wymiarach, pola z numerami, krążek punktu i linie. */
import { C } from '../../gfx/palette.js';
import { Surface } from '../../gfx/surface.js';
import { FIELD, PAYS, POINTS } from '../../game/craps/dice.js';
import { royal10, small7, tiny5 } from '../font.js';
import { cached } from '../ui.js';

/* ---------- kostki ---------- */

/** Oczka na ściance, w częściach połowy boku. */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/** Ścianki po osiach: [dodatnia, ujemna]. Naprzeciwko siebie zawsze jest siedem. */
const FACES = [[3, 4], [2, 5], [1, 6]];
/** Jasna kostka z sali i stara, z prawdziwej kości. Kolejno: ścianka ku światłu, bok, cień, oczko i jedynka. */
const SKINS = { bone: ['i4', 'i3', 'i2', 'n1', 'r3'], grave: ['i3', 'i2', 'i1', 'r2', 'n0'] };

const times = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, v, k) => sum + v * b[k][j], 0)));
const turnX = (a) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
const turnY = (a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
const turnZ = (a) => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
/** Obrót, który pokazuje graczowi podaną ściankę. Oś z biegnie od gracza w głąb. */
const SHOW = { 6: turnX(0), 1: turnX(Math.PI), 2: turnX(-Math.PI / 2), 5: turnX(Math.PI / 2), 3: turnY(Math.PI / 2), 4: turnY(-Math.PI / 2) };
/** Kostka leży i patrzy się na nią trochę z góry, więc spod wierzchniej ścianki wystaje przednia. */
const LEAN = -0.42;

/** Kostka w dowolnym położeniu. spin: [x, y, z] w radianach, same zera to kostka, która leży wartością do góry. */
export function die(value, [sx, sy, sz] = [0, 0, 0], { half = 9, skin = 'bone', yaw = 0 } = {}) {
  const pose = times(times(turnX(LEAN), turnZ(yaw)), times(times(turnX(sx), times(turnY(sy), turnZ(sz))), SHOW[value])), size = Math.ceil(half * 1.75) * 2 + 1, mid = (size - 1) / 2, s = new Surface(size, size), [light, side, dark, pip, ace] = SKINS[skin];
  const at = (col, v) => pose[0][col] * v[0] + pose[1][col] * v[1] + pose[2][col] * v[2]; // z układu ekranu do układu kostki
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const from = [x - mid, y - mid, 0], o = [0, 1, 2].map((i) => at(i, from) / half), d = [0, 1, 2].map((i) => at(i, [0, 0, 1]));
      let near = -Infinity, far = Infinity, axis = -1;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(d[i]) < 1e-6) { if (Math.abs(o[i]) > 1) near = Infinity; continue; }
        const a = (-Math.sign(d[i]) - o[i]) / d[i], b = (Math.sign(d[i]) - o[i]) / d[i];
        if (a > near) { near = a; axis = i; }
        far = Math.min(far, b);
      }
      if (near > far) continue;
      const hit = o.map((v, i) => v + d[i] * near), sign = -Math.sign(d[axis]), [u, v] = [0, 1, 2].filter((i) => i !== axis).map((i) => hit[i]);
      if (Math.abs(u) + Math.abs(v) > 1.86) continue; // starte rogi
      const face = FACES[axis][sign > 0 ? 0 : 1], normal = pose.map((row) => row[axis] * sign), lit = -normal[2] * 0.75 - normal[1] * 0.5 - normal[0] * 0.3;
      const spot = PIPS[face].some(([px, py]) => Math.hypot(u - px * 0.52, v - py * 0.52) < (face === 1 ? 0.3 : 0.21));
      s.set(x, y, spot ? (face === 1 ? ace : pip) : lit > 0.62 ? light : lit > 0.24 ? side : dark);
    }
  }
  return s.outlined('n0');
}
/** Leżąca kostka, malowana raz. */
export const still = (value, options = {}) => cached(`die|${value}|${JSON.stringify(options)}`, () => die(value, [0, 0, 0], options));

/** Mała kostka z płaską ścianką, 11x11: do list, znaków i ściągi. */
export function tinyDie(value, skin = 'bone') {
  return cached(`tiny-die|${value}|${skin}`, () => {
    const [light, , dark, pip, ace] = SKINS[skin], s = new Surface(11, 11).panel(0, 0, 11, 11, 'n0', 2).panel(1, 1, 9, 9, dark, 1).panel(1, 1, 9, 8, light, 1);
    for (const [px, py] of PIPS[value]) s.rect(5 + px * 2 - (value === 1 ? 1 : 0), 4 + py * 2 + (value === 1 ? 0 : 0), value === 1 ? 2 : 1, value === 1 ? 2 : 1, value === 1 ? ace : pip);
    return s;
  });
}

/* ---------- sukno ---------- */

/** Miejsca pól. (x, y): lewy górny róg, w: szerokość, rows: wysokości rzędów z numerami, polem, linią i zakładem przeciw. */
export function crapsBoard({ x, y, w, rows: [high, field, line, low] }) {
  const cell = Math.floor(w / 6), wide = cell * 6, x0 = x + Math.floor((w - wide) / 2), side = cell * 2, zones = {};
  POINTS.forEach((n, i) => { zones[`n${n}`] = [x0 + i * cell, y, cell, high]; });
  zones.field = [x0, y + high + 2, wide, field];
  zones.pass = [x0, y + high + field + 4, wide - side, line];
  zones.odds = [x0 + wide - side, y + high + field + 4, side, line + low];
  zones.dont = [x0, y + high + field + line + 4, wide - side, low];
  return { zones, x: x0, w: wide, h: high + field + line + low + 5 };
}

/** Środek żetonu na polu: tam, gdzie nie zasłania napisu. */
export function chipSpot([x, y, w, h], spot) {
  if (spot[0] === 'n') return [x + w / 2, y + h - 10];
  if (spot === 'odds') return [x + w / 2, y + h - 11];
  return [x + w - 13, y + h / 2];
}

/** Krążek na polu punktu: biały ON albo czarny OFF. */
export function puck(on, text) {
  return cached(`puck|${on}|${text}`, () => {
    const w = Math.max(15, tiny5.measure(text) + 6), s = new Surface(w, 12);
    s.panel(0, 1, w, 11, 'n0', 5).panel(0, 0, w, 11, 'n0', 5).panel(1, 1, w - 2, 9, on ? 'i4' : 'n2', 4).panel(2, 2, w - 4, 7, on ? 'i3' : 'n3', 3).panel(2, 3, w - 4, 6, on ? 'i4' : 'n2', 3);
    tiny5.draw(s, text, Math.round((w - tiny5.measure(text)) / 2), 3, on ? 'n1' : 'n5');
    return s;
  });
}

/**
 * Jedno pole. state: 'hot' pod myszą, 'won', 'lost' albo ''. shut: teraz nic tu nie wolno położyć.
 * words: { title, sub, note }, note: szansa z włączonymi podpowiedziami.
 */
export function drawSpot(s, [x, y, w, h], spot, { title, sub = '', note = '' }, { state = '', shut = false, marked = false, cloth = null, time = 0 } = {}) {
  const dyed = (name) => cloth?.[C[name]] ?? C[name], line = dyed('e5'), won = state === 'won' && time % 0.4 < 0.25, number = spot[0] === 'n';
  s.rect(x - 1, y - 1, w + 1, h + 1, line).rect(x, y, w - 1, h - 1, won ? 'g3' : dyed(state === 'hot' ? 'e4' : marked ? 'e2' : 'e3'));
  if (state === 'lost') for (let j = 0; j < h - 1; j++) for (let i = j % 2; i < w - 1; i += 2) s.set(x + i, y + j, dyed('e1'));
  const ink = won ? 'n0' : shut ? line : 'i4', soft = won ? 'n0' : shut ? line : 'g4', cx = x + (w - 1) / 2;
  if (number) {
    royal10.center(s, title, cx, y + 4, ink);
    small7.center(s, note || sub, cx, y + 16, note ? (won ? 'n0' : 'i3') : soft);
    return s;
  }
  if (spot === 'odds') {
    small7.center(s, title, cx, y + 4, ink);
    small7.wrap(note || sub, w - 4).slice(0, 2).forEach((text, i) => small7.center(s, text, cx, y + 14 + i * 9, soft));
    return s;
  }
  const mid = y + Math.round((h - 9) / 2) + 1;
  if (spot !== 'field') {
    const end = (spot === 'pass' && h > 17 && royal10.measure(title) < w * 0.5 ? royal10 : small7).draw(s, title, x + 6, mid - (spot === 'pass' && h > 17 && royal10.measure(title) < w * 0.5 ? 1 : 0), ink);
    small7.draw(s, note || sub, end + 6, mid, soft);
    return s;
  }
  // pole: numery w rzędzie, a skrajne w kółkach, bo płacą więcej
  const end = small7.draw(s, title, x + 6, mid, ink) + 8, sums = Object.keys(FIELD).map(Number), step = Math.min(24, Math.floor((x + w - 30 - end) / sums.length)), from = end + Math.max(0, Math.round((x + w - 30 - end - step * sums.length) / 2)) + step / 2;
  sums.forEach((sum, i) => {
    const at = Math.round(from + i * step), more = FIELD[sum] > 1;
    if (more) s.ellipse(at, mid + 3, 8, 7.4, won ? 'n0' : 'g3').ellipse(at, mid + 3, 7, 6.4, won ? 'g3' : dyed('e2'));
    small7.center(s, String(sum), at + 0.5, mid, more && !won ? 'g5' : ink);
    if (more && h > 24) tiny5.draw(s, `x${FIELD[sum]}`, at - 3, mid + 12, soft);
  });
  return s;
}
export const priceOf = (spot) => PAYS[spot].join(':');

/** Ostatnie rzuty: sumy od lewej, siódemki na czerwono, a ostatni w złotej ramce. */
export function drawThrows(s, sums, x, y, w, label, ink = 'e5') {
  const from = small7.draw(s, label, x, y + 3, ink) + 4, fit = Math.floor((x + w - from) / 15), shown = sums.slice(-fit);
  shown.forEach((sum, i) => {
    const bx = from + i * 15, last = i === shown.length - 1;
    s.panel(bx, y, 14, 13, last ? 'g4' : 'n0', 1).panel(bx + 1, y + 1, 12, 11, sum === 7 ? 'r3' : 'n2', 1);
    small7.draw(s, String(sum), Math.round(bx + 7 - small7.measure(String(sum)) / 2), y + 3, last ? 'i4' : 'i2');
  });
  return s;
}

/* ---------- z daleka ---------- */

export const BARREL_W = 42, BARREL_H = 44;
/** Beczka przy kominku, na której grają w kości. Kostki dorysowuje scena, bo podskakują. */
export function barrel() {
  return cached('barrel', () => {
    const s = new Surface(BARREL_W, BARREL_H), mid = (BARREL_W - 1) / 2;
    for (let y = 8; y < BARREL_H; y++) {
      const u = (y - 8) / (BARREL_H - 9), half = 17.5 + Math.sin(u * Math.PI) * 3, sag = (x) => Math.round(Math.sqrt(Math.max(0, 1 - ((x - mid) / half) ** 2)) * 5);
      for (let x = Math.ceil(mid - half); x <= mid + half; x++) {
        if (y > BARREL_H - 7 + sag(x)) continue;
        const v = (x - mid) / half, stave = Math.floor((Math.asin(Math.max(-1, Math.min(1, v))) / Math.PI + 0.5) * 9), edge = Math.floor((Math.asin(Math.max(-1, Math.min(1, (x + 1 - mid) / half))) / Math.PI + 0.5) * 9) !== stave;
        const hoop = [15, 30].some((top) => y - sag(x) >= top - 3 && y - sag(x) < top);
        const tone = v < -0.75 ? 1 : v < -0.2 ? 3 : v < 0.25 ? 4 : v < 0.7 ? 2 : 1;
        s.set(x, y, hoop ? ['n2', 'n3', 'n4', 'n5', 'n4'][tone] ?? 'n3' : edge ? 'w1' : `w${Math.max(1, tone)}`);
      }
    }
    // wieko obite suknem
    s.ellipse(mid, 8, 19, 8, 'w1').ellipse(mid, 7, 19, 7.6, 'w4').ellipse(mid, 7.4, 17.4, 6.4, 'w1').ellipse(mid, 7.6, 16.6, 5.8, 'e3');
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; if (i % 2) s.set(mid + Math.cos(a) * 13, 7.6 + Math.sin(a) * 4, 'e5'); }
    return s.outlined('n0').crop(1, 1, BARREL_W, BARREL_H);
  });
}

/** Dwie małe kostki na blacie: leżą, a gdy ktoś na nie patrzy, podskakują. heat: od 0 do 1. */
export function drawPair(s, cx, y, time, heat, { skin = 'bone', half = 4, map = null } = {}) {
  [[4, -half * 1.8, 0], [3, half * 1.8, 1.3]].forEach(([value, dx, late], i) => {
    const hop = heat ? Math.abs(Math.sin(time * 5 + late)) * 9 * heat : 0, art = hop > 1.5 ? die(value, [time * 7 + late, time * 5, 0], { half, skin }) : still(value, { half, skin, yaw: i ? 0.3 : -0.2 }), left = Math.round(cx + dx - art.w / 2), top = Math.round(y + i - art.h / 2);
    s.shadow(art, left + 1, top + 2).blit(art, left, Math.round(top - hop), { map });
  });
}
