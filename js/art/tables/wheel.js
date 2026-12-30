/*
 * Koło ruletki z góry: drewniana misa, tor kulki, pierścień numerów i mosiężny kołpak. Kręci się naprawdę, piksel po pikselu,
 * a numery czyta się tylko wtedy, gdy koło prawie stoi.
 */
import { WHEEL, colorOf } from '../../game/roulette/wheel.js';
import { C } from '../../gfx/palette.js';
import { Surface, dither } from '../../gfx/surface.js';
import { tiny5 } from '../font.js';

const TURN = Math.PI * 2, STEP = TURN / WHEEL.length;
const RED = [C.r3, C.r2], BLACK = [C.n2, C.n1], GREEN = [C.e4, C.e3];
const INK = WHEEL.map((n) => ({ red: RED, black: BLACK, green: GREEN })[colorOf(n)]);

/** Kąt środka kieszeni z tym numerem, gdy koło stoi. */
export const angleOf = (number) => (WHEEL.indexOf(number) + 0.5) * STEP;

const plans = new Map();
/** Dla każdego punktu misy: co tam jest, bez obrotu. Liczone raz na rozmiar. */
function plan(r) {
  if (plans.has(r)) return plans.get(r);
  const size = r * 2 + 5, mid = (size - 1) / 2, still = new Surface(size, size), angle = new Float32Array(size * size), zone = new Uint8Array(size * size);
  // promienie: tor kulki, pierścień numerów, kieszenie, stożek, kołpak
  const track = r * 0.9, ring = r * 0.875, pocket = r * 0.675, cone = r * 0.53, hub = r * 0.17;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - mid, dy = y - mid, d = Math.hypot(dx, dy), at = y * size + x, lit = (-dx - dy) / (d || 1);
      if (d > r + 1.6) continue;
      angle[at] = ((Math.atan2(dy, dx) + Math.PI / 2) % TURN + TURN) % TURN;
      let c = 'n0';
      if (d <= r + 0.6) c = lit > 0.9 ? 'w5' : lit > -0.2 ? 'w4' : 'w3';
      if (d <= r - 1.6) c = 'g2';
      if (d <= r - 2.6) c = lit > 0.5 ? 'w1' : lit > -0.6 ? 'w2' : 'w3'; // tor jest wklęsły, więc światło pada odwrotnie
      if (d <= track) c = 'n0';
      
      still.set(x, y, c);
      if (d <= ring && d > pocket) zone[at] = 1;
      else if (d <= pocket && d > cone) zone[at] = 2;
      else if (d <= cone && d > hub) zone[at] = 3;
      else if (d <= hub) still.set(x, y, d > hub - 1.2 ? 'g1' : lit > 0.4 ? 'g5' : lit > -0.4 ? 'g4' : 'g3');
    }
  }
  // romby na rancie, na których kulka podskakuje
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TURN + 0.39, x = Math.round(mid + Math.cos(a) * (r * 0.93)), y = Math.round(mid + Math.sin(a) * (r * 0.93)); still.set(x, y, 'g4').set(x + 1, y, 'g3').set(x - 1, y, 'g3').set(x, y + 1, 'g2').set(x, y - 1, 'g5'); }
  const made = { size, mid, still, angle, zone, track, ring, pocket, cone, hub, art: new Surface(size, size) };
  plans.set(r, made);
  return made;
}

/** Gdzie w misie jest kulka: na torze (out = 1) albo w kieszeni (out = 0). */
export const reach = (r, out) => r * (0.605 + 0.325 * out);

/**
 * Rysuje koło ze środkiem w (cx, cy). turn: obrót, blur: czy kręci się za szybko na czytanie numerów,
 * ball: { angle, out, hop } albo null, lucky: numer, którego kieszeń ma świecić, map: podmiana kolorów drewna.
 */
export function drawBigWheel(s, cx, cy, r, turn, { blur = false, ball = null, lucky = null, time = 0, map = null } = {}) {
  const { size, mid, still, angle, zone, art, ring, pocket, cone } = plan(r), win = lucky === null ? -1 : WHEEL.indexOf(lucky), blink = time % 0.5 < 0.28;
  art.px.set(still.px);
  for (let at = 0; at < zone.length; at++) {
    const kind = zone[at];
    if (!kind) continue;
    const turned = (((angle[at] - turn) % TURN) + TURN) % TURN, i = Math.floor(turned / STEP) % WHEEL.length, part = turned / STEP - i;
    if (kind === 3) { // stożek z czterema ramionami krzyża
      const cross = (turned % (TURN / 4)) / (TURN / 4), arm = Math.min(cross, 1 - cross) < 0.085, x = at % size, y = (at / size) | 0;
      art.px[at] = arm ? C.g3 : (x + y < mid * 2 - 8) === dither(x, y, 0.5) ? C.w3 : C.w2;
      continue;
    }
    const tones = INK[i], fence = part < (kind === 1 ? 0.1 : 0.14);
    if (i === win && blink) art.px[at] = kind === 1 ? C.g5 : C.g4;
    else art.px[at] = fence ? (kind === 1 ? C.g2 : C.g3) : tones[kind - 1];
  }
  // cienkie mosiężne kręgi między pierścieniami
  for (const at of [pocket, cone]) for (let k = 0; k < at * 7; k++) { const a = (k / (at * 7)) * TURN; art.set(Math.round(mid + Math.cos(a) * at), Math.round(mid + Math.sin(a) * at), a > 2.4 && a < 5.4 ? 'g4' : 'g2'); }
  if (!blur) {
    const far = (ring + pocket) / 2;
    WHEEL.forEach((n, i) => {
      const a = (i + 0.5) * STEP + turn - Math.PI / 2, text = String(n), x = mid + Math.cos(a) * far - tiny5.measure(text) / 2, y = mid + Math.sin(a) * far - 2.5;
      tiny5.draw(art, text, Math.round(x + 0.5), Math.round(y + 0.5), i === win && blink ? 'n0' : 'i3');
    });
  }
  // uchwyt na kołpaku
  const top = [mid, mid];
  for (const k of [0, 1]) { const a = turn + (k * Math.PI) / 2, [ux, uy] = [Math.cos(a), Math.sin(a)]; for (let d = -r * 0.24; d <= r * 0.24; d++) art.set(Math.round(top[0] + ux * d), Math.round(top[1] + uy * d), Math.abs(d) > r * 0.2 ? 'g5' : 'g4'); }
  art.ellipse(mid, mid, 2.2, 2.2, 'g5');
  const x = Math.round(cx - mid), y = Math.round(cy - mid);
  s.shadow(still, x + 3, y + 4).blit(art, x, y, { map });
  if (ball) {
    const d = reach(r, ball.out), a = ball.angle - Math.PI / 2, bx = Math.round(cx + Math.cos(a) * d), by = Math.round(cy + Math.sin(a) * d), up = Math.round(ball.hop || 0);
    s.set(bx + 1, by + 2, 'n0').set(bx, by + 2, 'n0').set(bx + 2, by + 1, 'n0');
    s.rect(bx - 1, by - 2 - up, 3, 5, 'n0').rect(bx - 2, by - 1 - up, 5, 3, 'n0').rect(bx - 1, by - 1 - up, 3, 3, 'i3').rect(bx - 1, by - 1 - up, 2, 2, 'i4');
  }
  return s;
}
