/*
 * Pomiar głośności bez słuchania: nagrywa każdy dźwięk i muzykę do bufora i liczy je jak w radiu (ITU-R BS.1770).
 * Tylko w przeglądarce, na localhoście, w konsoli:
 *   (await import('/tools/loudness.js')).loudness().then(console.table)
 * peak: najwyższa próbka, od 0 do 1, loud: najgłośniejsze 400 ms w LUFS, avg: średnia w LUFS, length: sekundy.
 * phone i phoneAvg: to samo co loud i avg, ale z małego głośnika, który nie gra basu.
 */
import { SOUNDS, rig } from '../js/core/audio.js';

const RATE = 48000;
const VALUES = { win: 1, count: 3, coin: 4, voice: 97, scratch: 30, spin: 4, hop: 1 };
const PLACES = [['gate', 0], ['hall', 0], ['table', 0], ['table', 3], ['lesson', 0], ['summary', 0], ['dark', 0], ['crypt', 0], ['crypt', 3]];

function filter(x, [b0, b1, b2], [a1, a2]) {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    y[i] = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, x[i], y1, y[i]];
  }
  return y;
}
/** Filtr K: tak ucho słyszy niskie i wysokie tony. */
const heard = (x) => filter(filter(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]), [1, -2, 1], [-1.99004745483398, 0.99007225036621]);
/** Głośnik telefonu: poniżej 400 Hz szybko cichnie (Butterworth czwartego rzędu), a najwyższych tonów nie gra wcale. */
function speaker(x) {
  const w = Math.tan((Math.PI * 400) / RATE), pass = (y, q) => {
    const n = 1 / (1 + w / q + w * w);
    return filter(y, [n, -2 * n, n], [2 * (w * w - 1) * n, (1 - w / q + w * w) * n]);
  };
  return pass(pass(x, 0.5412), 1.3066);
}
const lufs = (energy) => Number((-0.691 + 10 * Math.log10(energy + 1e-12)).toFixed(1));

/** Nagrywa po sekundzie ciszy, bo kompresor na samym starcie przycisza. */
export async function measure(seconds, play) {
  const ctx = new OfflineAudioContext(2, RATE * (seconds + 1), RATE), parts = rig(ctx);
  ctx.suspend(1).then(() => { play(parts); ctx.resume(); });
  const buffer = await ctx.startRendering(), raw = [0, 1].map((channel) => buffer.getChannelData(channel).subarray(RATE));
  let peak = 0, last = 0;
  for (let i = 0; i < raw[0].length; i++) {
    const top = Math.max(Math.abs(raw[0][i]), Math.abs(raw[1][i]));
    if (top > peak) peak = top;
    if (top > 0.004) last = i;
  }
  const [loud, avg] = level(raw.map(heard)), [phone, phoneAvg] = level(raw.map(speaker).map(heard));
  return { peak: Number(peak.toFixed(3)), loud, avg, phone, phoneAvg, length: Number((last / RATE).toFixed(2)) };
}

/** Najgłośniejsze 400 ms i średnia. */
function level([left, right]) {
  const window = RATE * 0.4;
  let all = 0, best = 0;
  for (let i = 0; i < left.length; i++) all += left[i] ** 2 + right[i] ** 2;
  for (let from = 0; from + window <= left.length; from += window / 8) {
    let energy = 0;
    for (let i = from; i < from + window; i++) energy += left[i] ** 2 + right[i] ** 2;
    best = Math.max(best, energy / window);
  }
  return [lufs(best), lufs(all / left.length)];
}

export async function loudness() {
  const out = {};
  for (const [name, sound] of Object.entries(SOUNDS)) out[name] = await measure(2.5, ({ synth, music }) => { music.hum.stop(); sound(synth, VALUES[name]); });
  for (const [place, heat] of PLACES) {
    out[`muzyka ${place} ${heat}`] = await measure(26, ({ music }) => {
      music.set(place, heat);
      Object.assign(music, { next: 1.05, crackle: 1 });
      music.tick(26);
    });
  }
  return out;
}
