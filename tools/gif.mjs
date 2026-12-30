/* Zapis animacji do GIF-a, żeby README pokazywało grę w ruchu. Kolory są te same co w grze, bez przybliżeń. */
import { writeFileSync } from 'node:fs';
import { RGB } from '../js/gfx/palette.js';

const BITS = 6; // paleta ma 45 pozycji, więc mieści się w 64
const u16 = (n) => [n & 255, n >> 8];

/** Kompresja LZW w odmianie GIF: kody rosną od 7 do 12 bitów, a pełny słownik zaczyna się od nowa. */
function lzw(px) {
  const clear = 1 << BITS, out = [];
  let codes, next, size, buffer = 0, held = 0;
  const put = (code) => { buffer |= code << held; held += size; while (held >= 8) { out.push(buffer & 255); buffer >>= 8; held -= 8; } };
  const reset = () => { codes = new Map(); next = clear + 2; size = BITS + 1; };
  reset();
  put(clear);
  let prefix = px[0];
  for (let i = 1; i < px.length; i++) {
    const key = prefix * 256 + px[i], known = codes.get(key);
    if (known !== undefined) { prefix = known; continue; }
    put(prefix);
    if (next < 4096) { if (next === 1 << size) size++; codes.set(key, next++); } else { put(clear); reset(); }
    prefix = px[i];
  }
  put(prefix);
  put(clear + 1);
  if (held) out.push(buffer & 255);
  const blocks = [];
  for (let i = 0; i < out.length; i += 255) { const part = out.slice(i, i + 255); blocks.push(part.length, ...part); }
  return [BITS, ...blocks, 0];
}

/** Klatka jako poprawka do poprzedniej: prostokąt ze zmianami, a w nim zero tam, gdzie nic się nie zmieniło. */
function patch(now, before, scale) {
  const { w, h } = now;
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let i = 0; i < now.px.length; i++) {
    if (before && now.px[i] === before.px[i]) continue;
    const x = i % w, y = (i - x) / w;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < 0) return null;
  const pw = x1 - x0 + 1, ph = y1 - y0 + 1, px = new Uint8Array(pw * scale * ph * scale);
  for (let y = 0; y < ph * scale; y++) {
    for (let x = 0; x < pw * scale; x++) {
      const i = (y0 + Math.floor(y / scale)) * w + x0 + Math.floor(x / scale);
      px[y * pw * scale + x] = before && now.px[i] === before.px[i] ? 0 : now.px[i];
    }
  }
  return { x: x0 * scale, y: y0 * scale, w: pw * scale, h: ph * scale, px };
}

/** frames: powierzchnie tej samej wielkości, delay: setne sekundy na klatkę. */
export function saveGIF(path, frames, { scale = 1, delay = 8 } = {}) {
  const [{ w, h }] = frames, table = [...RGB, ...Array(64 - RGB.length).fill([0, 0, 0])].flat(), parts = [];
  parts.push(Buffer.from('GIF89a', 'latin1'), Buffer.from([...u16(w * scale), ...u16(h * scale), 0x80 | (BITS - 1), 0, 0, ...table]));
  parts.push(Buffer.from([0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0', 'latin1'), 3, 1, 0, 0, 0])); // w kółko
  const kept = [];
  frames.forEach((frame, i) => {
    const change = patch(frame, frames[i - 1], scale);
    if (change) kept.push({ ...change, wait: delay }); else kept.at(-1).wait += delay; // bez zmian: poprzednia klatka stoi dłużej
  });
  for (const { x, y, w: pw, h: ph, px, wait } of kept) {
    parts.push(Buffer.from([0x21, 0xf9, 4, 0b101, ...u16(wait), 0, 0]), Buffer.from([0x2c, ...u16(x), ...u16(y), ...u16(pw), ...u16(ph), 0]), Buffer.from(lzw(px)));
  }
  parts.push(Buffer.from([0x3b]));
  writeFileSync(path, Buffer.concat(parts));
}
