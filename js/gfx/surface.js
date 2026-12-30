/*
 * Powierzchnia do rysowania: tablica indeksów palety zamiast kolorów RGB.
 * Nie dotyka strony, więc te same rysunki powstają w przeglądarce, w testach i w narzędziach z tools/.
 */
import { C, DARKER } from './palette.js';

const color = (c) => (typeof c === 'string' ? C[c] : c);

/** Kolejność zapalania punktów przy rastrowaniu (macierz Bayera 4x4), wartości 0..1. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const dither = (x, y, amount) => amount > BAYER[(y & 3) * 4 + (x & 3)];

export class Surface {
  constructor(w, h, fill = 0) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h);
    if (fill) this.px.fill(color(fill));
  }

  /** Rysunek z liter: każdy znak to kolor z legendy, kropka i spacja to dziura. */
  static from(rows, legend) {
    const lines = Array.isArray(rows) ? rows : rows.replace(/^\n+|\n\s*$/g, '').split('\n');
    const s = new Surface(Math.max(...lines.map((l) => l.length)), lines.length);
    lines.forEach((line, y) => {
      for (let x = 0; x < line.length; x++) {
        const ch = line[x];
        if (ch === '.' || ch === ' ') continue;
        const c = color(legend[ch]);
        if (c === undefined) throw new Error(`Nieznany znak "${ch}" w wierszu ${y}: ${line}`);
        s.px[y * s.w + x] = c;
      }
    });
    return s;
  }

  copy() {
    const s = new Surface(this.w, this.h);
    s.px.set(this.px);
    return s;
  }

  /** Ten sam rysunek po podmianie kolorów. */
  recolored(table) {
    const s = new Surface(this.w, this.h);
    for (let i = 0; i < s.px.length; i++) s.px[i] = table[this.px[i]];
    return s;
  }

  clear(c = 0) { this.px.fill(color(c)); return this; }

  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.px[y * this.w + x]; }

  set(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = color(c);
    return this;
  }

  rect(x, y, w, h, c) {
    c = color(c);
    const x0 = Math.max(0, x | 0), x1 = Math.min(this.w, (x + w) | 0);
    const y0 = Math.max(0, y | 0), y1 = Math.min(this.h, (y + h) | 0);
    if (x1 > x0) for (let j = y0; j < y1; j++) this.px.fill(c, j * this.w + x0, j * this.w + x1);
    return this;
  }

  frame(x, y, w, h, c) {
    return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c);
  }

  /** Prostokąt ze ściętymi rogami: r pikseli w pierwszym rzędzie, potem coraz mniej. */
  panel(x, y, w, h, c, r = 1) {
    for (let j = 0; j < h; j++) {
      const edge = Math.min(j, h - 1 - j);
      const cut = edge < r ? cornerCut(r, edge) : 0;
      this.rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
    return this;
  }

  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) return this;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, c);
      }
    }
    return this;
  }

  /** Wielokąt bez wygładzania; piksel należy do niego, gdy jego środek leży w środku. */
  poly(points, c) {
    const ys = points.map((p) => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(this.h - 1, Math.ceil(Math.max(...ys))); y++) {
      const cross = [], mid = y + 0.5;
      for (let i = 0; i < points.length; i++) {
        const [x0, y0] = points[i], [x1, y1] = points[(i + 1) % points.length];
        if (y0 <= mid !== y1 <= mid) cross.push(x0 + ((mid - y0) / (y1 - y0)) * (x1 - x0));
      }
      cross.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cross.length; i += 2) {
        const from = Math.ceil(cross[i] - 0.5), to = Math.ceil(cross[i + 1] - 0.5);
        this.rect(from, y, to - from, 1, c);
      }
    }
    return this;
  }

  /**
   * Wkleja rysunek. map: podmiana kolorów, flipX/flipY: odbicie, clip: [x, y, w, h] na tej powierzchni,
   * skew: o ile góra wyprzedza dół w poziomie (karta w locie).
   */
  blit(src, x, y, { map = null, flipX = false, flipY = false, clip = null, skew = 0 } = {}) {
    x = Math.round(x); y = Math.round(y);
    const cx0 = clip ? Math.max(0, clip[0]) : 0, cy0 = clip ? Math.max(0, clip[1]) : 0;
    const cx1 = clip ? Math.min(this.w, clip[0] + clip[2]) : this.w, cy1 = clip ? Math.min(this.h, clip[1] + clip[3]) : this.h;
    const y0 = Math.max(cy0, y), y1 = Math.min(cy1, y + src.h);
    for (let j = y0; j < y1; j++) {
      const left = x + (skew ? Math.round(skew * (0.5 - (j - y) / src.h)) : 0);
      const x0 = Math.max(cx0, left), x1 = Math.min(cx1, left + src.w);
      const row = (flipY ? src.h - 1 - (j - y) : j - y) * src.w;
      let to = j * this.w + x0;
      for (let i = x0; i < x1; i++, to++) {
        const c = src.px[row + (flipX ? src.w - 1 - (i - left) : i - left)];
        if (c) this.px[to] = map ? map[c] : c;
      }
    }
    return this;
  }

  /** Przepuszcza prostokąt przez tabelę kolorów (cień, światło). amount < 1 rastruje. */
  tint(x, y, w, h, table, amount = 1) {
    for (let j = Math.max(0, y | 0); j < Math.min(this.h, y + h); j++) {
      for (let i = Math.max(0, x | 0); i < Math.min(this.w, x + w); i++) {
        if (amount >= 1 || dither(i, j, amount)) this.px[j * this.w + i] = table[this.px[j * this.w + i]];
      }
    }
    return this;
  }

  /** Cień o kształcie rysunku: przyciemnia to, co już leży pod spodem. */
  shadow(src, x, y, { table = DARKER, skew = 0, clip = null } = {}) {
    x = Math.round(x); y = Math.round(y);
    const cy0 = clip ? Math.max(0, clip[1]) : 0, cy1 = clip ? Math.min(this.h, clip[1] + clip[3]) : this.h;
    for (let j = Math.max(cy0, y); j < Math.min(cy1, y + src.h); j++) {
      const left = x + (skew ? Math.round(skew * (0.5 - (j - y) / src.h)) : 0);
      for (let i = Math.max(0, left); i < Math.min(this.w, left + src.w); i++) {
        if (src.px[(j - y) * src.w + i - left]) this.px[j * this.w + i] = table[this.px[j * this.w + i]];
      }
    }
    return this;
  }

  /** Nowy rysunek z konturem dookoła, większy o piksel z każdej strony. */
  outlined(c = 'n0', corners = false) {
    const s = new Surface(this.w + 2, this.h + 2);
    c = color(c);
    for (let y = 0; y < s.h; y++) {
      for (let x = 0; x < s.w; x++) {
        const at = (dx, dy) => this.get(x - 1 + dx, y - 1 + dy);
        const own = at(0, 0);
        const near = at(1, 0) || at(-1, 0) || at(0, 1) || at(0, -1)
          || (corners && (at(1, 1) || at(-1, 1) || at(1, -1) || at(-1, -1)));
        s.px[y * s.w + x] = own || (near ? c : 0);
      }
    }
    return s;
  }

  /** Wycinek jako nowy rysunek. */
  crop(x, y, w, h) {
    const s = new Surface(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.px[j * w + i] = this.get(x + i, y + j);
    return s;
  }

  /**
   * Obrót o mały kąt trzema przesunięciami rzędów i kolumn. Każdy piksel tylko zmienia miejsce, żaden nie znika
   * ani się nie dubluje, więc kontury zostają cienkie. Rysunek zachowuje rozmiar, obraca się wokół (cx, cy).
   */
  rotated(degrees, cx = this.w / 2, cy = this.h / 2) {
    const angle = (degrees * Math.PI) / 180, a = -Math.tan(angle / 2), b = Math.sin(angle);
    const shearX = (from) => {
      const to = new Surface(this.w, this.h);
      for (let y = 0; y < this.h; y++) {
        const dx = Math.round((y + 0.5 - cy) * a);
        for (let x = 0; x < this.w; x++) to.px[y * this.w + x] = from.get(x - dx, y);
      }
      return to;
    };
    const shearY = (from) => {
      const to = new Surface(this.w, this.h);
      for (let x = 0; x < this.w; x++) {
        const dy = Math.round((x + 0.5 - cx) * b);
        for (let y = 0; y < this.h; y++) to.px[y * this.w + x] = from.get(x, y - dy);
      }
      return to;
    };
    return degrees ? shearX(shearY(shearX(this))) : this;
  }

  /** Powiększenie 2x z zaokrągleniem schodków (Scale2x). */
  scale2x() {
    const s = new Surface(this.w * 2, this.h * 2);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const p = this.get(x, y), a = this.get(x, y - 1), b = this.get(x + 1, y), c = this.get(x - 1, y), d = this.get(x, y + 1);
        s.set(2 * x, 2 * y, c === a && c !== d && a !== b ? a : p);
        s.set(2 * x + 1, 2 * y, a === b && a !== c && b !== d ? b : p);
        s.set(2 * x, 2 * y + 1, d === c && d !== b && c !== a ? c : p);
        s.set(2 * x + 1, 2 * y + 1, b === d && b !== a && d !== c ? d : p);
      }
    }
    return s;
  }
}

function cornerCut(r, row) {
  return Math.max(0, Math.round(r - Math.sqrt(Math.max(0, r * r - (r - row - 0.5) ** 2)))) || (row === 0 ? 1 : 0);
}
