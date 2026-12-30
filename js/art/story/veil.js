/*
 * To, przez co patrzy się w scenkach: brzeg kaptura, powieki, śnieg w oczach i obraz, który się chwieje. Samego gracza nigdy nie widać.
 */
import { C } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { BELL } from '../joker.js';
import { random } from '../room.js';

/** Kołek od sznurka przy kapturze. */
const PEG = Surface.from(`
.kkk.
kWwvk
kWwvk
kWwvk
kWwvk
.kkk.`, { k: 'n0', W: 'w4', w: 'w3', v: 'w2' });

/**
 * Kaptur od środka w dwóch wersjach o tym samym kroju: szary płaszcz podróżny i ta druga, czerwono-niebieska ze złotym rąbkiem.
 * order: dla każdego punktu, jak wcześnie zmienia kolor (od 0 do 1), a 0 w px znaczy, że kaptur go nie zasłania.
 */
export function hood(w, h) {
  const plain = new Surface(w, h), motley = new Surface(w, h), order = new Float32Array(w * h), rnd = random(8);
  const cx = (w - 1) / 2, cy = h * 0.62, rx = w * 0.494, ry = h * 0.585, folds = Array.from({ length: 6 }, () => [rnd() * 6.3, 5 + Math.floor(rnd() * 9)]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // u góry lekki szpic, a w dół płaszcz się rozchyla
      const dx = (x - cx) / rx, dy = (y - cy) / ry, ax = Math.abs(dx), up = Math.max(0, -dy) * (1 - 0.055 * Math.exp(-((ax * 6) ** 2))), v = Math.max((ax ** 2.2 + up ** 2.2) ** (1 / 2.2), ax + Math.max(0, dy - 0.1) * 0.06);
      if (v <= 1) continue;
      const deep = (v - 1) * Math.min(rx, ry), a = Math.atan2(dy, dx), fold = folds.reduce((sum, [phase, n]) => sum + Math.sin(a * n + phase + deep * 0.03), 0) / 3, left = x < cx + Math.sin(y * 0.2) * 2;
      let c, m;
      if (deep < 1) c = m = 'n0';
      else if (deep < 5) {
        const stitch = Math.floor(a * 46) % 3 === 0 && deep > 2 && deep < 4;
        c = stitch ? 'n1' : deep < 2 ? 'i1' : dither(x, y, 0.5 + fold * 0.4) ? 'i0' : 'n4';
        m = stitch ? 'g1' : deep < 2 ? 'g5' : dither(x, y, 0.5 + fold * 0.4) ? 'g4' : 'g3';
      } else if (deep < 6) c = m = 'n0';
      else {
        const tone = Math.max(0, Math.min(2.99, 1.7 + fold * 1.1 - deep * 0.028)), i = Math.floor(tone) + (dither(x, y, tone % 1) ? 1 : 0);
        c = ['n0', 'n1', 'n2', 'n3'][i];
        m = (left ? ['r0', 'r1', 'r2', 'r3'] : ['b0', 'b1', 'b2', 'b3'])[i];
      }
      const at = y * w + x;
      plain.px[at] = C[c];
      motley.px[at] = C[m];
      order[at] = Math.min(1, Math.max(0, 0.75 - deep / 90 + fold * 0.12 + (deep < 6 ? 0.18 : 0)));
    }
  }
  return { w, h, plain, motley, order, mixed: plain.copy(), step: 0 };
}

/** Rysuje brzeg kaptura. turn: od 0 (szary) do 1 (błazeński), time i pace: kołysanie sznurków, pace rośnie przy każdym kroku. */
export function drawHood(s, art, { turn = 0, time = 0, pace = 0 } = {}) {
  const { w, h, plain, motley, order, mixed } = art, step = Math.round(turn * 48);
  if (art.step !== step) {
    art.step = step;
    for (let i = 0; i < mixed.px.length; i++) mixed.px[i] = plain.px[i] && (dither(i % w, Math.floor(i / w), (step / 48) * 2 - order[i]) ? motley.px[i] : plain.px[i]);
  }
  s.blit(mixed, 0, 0);
  // na sznurkach wiszą drewniane kołki, a potem już nie
  for (const [i, side] of [-1, 1].entries()) {
    const bell = turn > 0.45 + i * 0.2, x0 = w / 2 + side * w * 0.418, y0 = h * 0.13, long = h * 0.17, sway = Math.sin(time * 2.1 + i * 2) * 1.5 + Math.sin(pace * Math.PI + i) * 2.5;
    let x = x0, y = y0;
    for (let k = 0; k <= long; k++) { const u = k / long; x = x0 + sway * u * u * 2; y = y0 + k; s.rect(Math.round(x) - 1, y, 4, 1, 'n0').rect(Math.round(x), y, 2, 1, bell ? (k % 4 < 2 ? 'g4' : 'g2') : k % 4 < 2 ? 'i0' : 'n4'); }
    const end = bell ? BELL : PEG;
    s.blit(end, Math.round(x + 1 - end.w / 2), Math.round(y));
  }
  return s;
}

/** Powieki. shut: od 0 (otwarte szeroko) do 1 (zamknięte). */
export function drawLids(s, shut) {
  if (shut <= 0) return s;
  const { w, h } = s, cx = (w - 1) / 2, cy = h * 0.52, open = (1 - shut) ** 1.4;
  for (let x = 0; x < w; x++) {
    const arc = Math.sqrt(Math.max(0, 1 - ((x - cx) / (w * (0.52 + open * 0.5))) ** 2)), half = open * h * 0.86 * arc;
    for (let y = 0; y < h; y++) { const out = Math.abs(y - cy) - half; if (out > 0 || dither(x, y, 1 + out / 7)) s.px[y * w + x] = C.n0; }
  }
  return s;
}

/** Ciemność punkt po punkcie. amount: od 0 do 1. color: czasem to nie ciemność, tylko światło. */
export function veil(s, amount, color = 'n0') {
  if (amount <= 0) return s;
  const ink = C[color];
  if (amount >= 1) { s.px.fill(ink); return s; }
  for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i++) if (dither(x, y, amount)) s.px[i] = ink;
  return s;
}

const FLAKE = [['b3'], ['b4'], ['i3', 'i4'], ['i4', 'i4', 'b4']];
/** Śnieg w powietrzu. t: czas opadania, który może też płynąć wstecz, dense: ile płatków na tysiąc punktów, wind: piksele w bok na sekundę. */
export function snowfall(s, t, { dense = 1, wind = 14, speed = 34, seed = 5 } = {}) {
  const rnd = random(seed), { w, h } = s, count = Math.round((w * h * dense) / 1000);
  for (let i = 0; i < count; i++) {
    const near = rnd(), size = Math.min(3, Math.floor(near * 4)), fall = speed * (0.4 + near), x0 = rnd() * w, y0 = rnd() * h, phase = rnd() * 6.3;
    const x = (((x0 + t * wind * (0.5 + near) + Math.sin(t * 1.7 + phase) * 4) % w) + w) % w, y = (((y0 + t * fall) % (h + 6)) + h + 6) % (h + 6) - 3;
    FLAKE[size].forEach((c, k) => s.set(x + (k === 1 ? 1 : 0), y + (k === 2 ? 1 : 0), c));
    if (size === 3) s.set(x + 1, y + 1, 'b4');
  }
  return s;
}

/** Obraz komuś, kto ledwo stoi: fala w poziomie i drugi obraz obok pierwszego. dizzy: od 0 do 1. */
export function reel(s, time, dizzy) {
  if (dizzy <= 0) return s;
  const { w, h, px } = s, from = px.slice(), apart = Math.round(Math.sin(time * 1.3) * 7 * dizzy);
  for (let y = 0; y < h; y++) {
    const wave = Math.round(Math.sin(y * 0.035 + time * 1.9) * 5 * dizzy + Math.sin(time * 0.9) * 6 * dizzy), row = y * w;
    for (let x = 0; x < w; x++) { const shift = wave + ((x + y) & 1 ? apart : 0); px[row + x] = from[row + Math.max(0, Math.min(w - 1, x + shift))]; }
  }
  return s;
}

/** Widok przechyla się i wali w dół: tak wygląda upadek z pierwszej osoby. tilt: w stopniach, drop: o ile pikseli. */
export function topple(s, tilt, drop) {
  if (!tilt && !drop) return s;
  const { w, h, px } = s, from = px.slice(), a = (tilt * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), cx = w / 2, cy = h * 0.8;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy + drop, fx = Math.round(cx + dx * cos + dy * sin), fy = Math.round(cy - dx * sin + dy * cos);
      px[y * w + x] = from[Math.max(0, Math.min(h - 1, fy)) * w + Math.max(0, Math.min(w - 1, fx))];
    }
  }
  return s;
}
