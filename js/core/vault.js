/*
 * Zapieczętowany plik z zapisem. Treść jest zaszyfrowana, a na końcu leży pieczęć policzona z całego pliku, więc zmiana choćby jednego
 * bajtu wychodzi od razu i taki plik się nie otwiera. Sam plik nie mówi nic o tym, co jest w środku.
 *
 * Bez złudzeń: gra działa w przeglądarce, a jej kod jest jawny, więc ktoś, kto przeczyta ten plik i napisze własny program, zrobi sobie
 * fałszywy zapis. Pieczęć jest na edytor tekstu, ciekawskich i proszenie kogoś o dopisanie monet, a nie na włamywacza.
 *
 * Liczy się bez crypto.subtle, bo tego nie ma, gdy gra jest otwarta przez zwykłe http albo wprost z dysku.
 */

const HEAD = new TextEncoder().encode('CANDLELIGHT CASINO 1\n'), SALT = 16, TAG = 32;
/** Tyle razy miesza się klucz. Dla gry to chwila, a dla zgadywania dużo. */
const TURNS = 3000;
/** Większy plik to na pewno nie zapis. */
const MOST = 2 ** 20;

/** Pierwsze 32 bity części ułamkowych pierwiastków z liczb pierwszych: stałe SHA-256. */
const primes = [];
for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
const bits = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0;
const START = primes.slice(0, 8).map((p) => bits(Math.sqrt(p))), MIX = Int32Array.from(primes, (p) => bits(Math.cbrt(p)));

const join = (...parts) => { const all = new Uint8Array(parts.reduce((sum, { length }) => sum + length, 0)); let at = 0; for (const part of parts) { all.set(part, at); at += part.length; } return all; };

export function sha256(bytes) {
  const size = bytes.length, full = new Uint8Array(((size + 72) >> 6) << 6), view = new DataView(full.buffer), state = Int32Array.from(START), w = new Int32Array(64);
  full.set(bytes);
  full[size] = 0x80;
  view.setUint32(full.length - 8, Math.floor(size / 2 ** 29));
  view.setUint32(full.length - 4, size << 3);
  const turn = (x, n) => (x >>> n) | (x << (32 - n));
  for (let block = 0; block < full.length; block += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getInt32(block + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      w[i] = w[i - 16] + (turn(a, 7) ^ turn(a, 18) ^ (a >>> 3)) + w[i - 7] + (turn(b, 17) ^ turn(b, 19) ^ (b >>> 10));
    }
    let [a, b, c, d, e, f, g, h] = state;
    for (let i = 0; i < 64; i++) {
      const one = (h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + MIX[i] + w[i]) | 0, two = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      [h, g, f, e, d, c, b, a] = [g, f, e, (d + one) | 0, c, b, a, (one + two) | 0];
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { state[i] += x; });
  }
  const out = new DataView(new ArrayBuffer(32));
  state.forEach((x, i) => out.setInt32(i * 4, x));
  return new Uint8Array(out.buffer);
}

export function hmac(key, bytes) {
  const pad = (fill) => { const block = new Uint8Array(64).fill(fill); (key.length > 64 ? sha256(key) : key).forEach((x, i) => { block[i] ^= x; }); return block; };
  return sha256(join(pad(0x5c), sha256(join(pad(0x36), bytes))));
}

/** Klucze do jednego pliku: osobny do szyfrowania i osobny do pieczęci. Sól jest w każdym pliku inna. */
function keys(salt) {
  let key = join(salt, Uint8Array.from(MIX, (x, i) => x >> (i % 24)));
  for (let i = 0; i < TURNS; i++) key = sha256(join(key, salt));
  return [1, 2].map((n) => hmac(key, Uint8Array.of(n)));
}

/** Szyfruje i odszyfrowuje, bo to ta sama czynność: treść zmieszana ze strumieniem bajtów z klucza. */
function blur(key, bytes) {
  const out = bytes.slice(), count = new Uint8Array(4);
  for (let at = 0, n = 0; at < out.length; at += 32, n++) {
    new DataView(count.buffer).setUint32(0, n);
    const wave = sha256(join(key, count));
    for (let i = 0; i < 32 && at + i < out.length; i++) out[at + i] ^= wave[i];
  }
  return out;
}

/** Cokolwiek, co da się zapisać jako JSON -> bajty pliku. */
export function seal(data) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT)), [code, stamp] = keys(salt), body = join(HEAD, salt, blur(code, new TextEncoder().encode(JSON.stringify(data))));
  return join(body, hmac(stamp, body));
}

/** Bajty pliku -> to, co w nim jest, albo null, gdy to nie nasz plik albo ktoś go ruszał. */
export function unseal(bytes) {
  const from = HEAD.length + SALT, to = bytes.length - TAG;
  if (to < from || bytes.length > MOST || HEAD.some((x, i) => bytes[i] !== x)) return null;
  const [code, stamp] = keys(bytes.slice(HEAD.length, from)), tag = hmac(stamp, bytes.slice(0, to));
  if (tag.some((x, i) => bytes[to + i] !== x)) return null;
  try { return JSON.parse(new TextDecoder().decode(blur(code, bytes.slice(from, to)))); } catch { return null; }
}
