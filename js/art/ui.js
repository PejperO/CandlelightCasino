/* Elementy interfejsu: przyciski, kafelki menu, tabliczki i dymek. */
import { Surface } from '../gfx/surface.js';
import { royal10, small7, tiny5 } from './font.js';
import { pip } from './suits.js';

const cache = new Map();
/** Każdy wariant przycisku maluje się raz. */
export function cached(key, paint) {
  if (!cache.has(key)) {
    if (cache.size > 400) cache.clear();
    cache.set(key, paint());
  }
  return cache.get(key);
}

const LIP = 3;

/**
 * Przycisk z aksamitu w złotej ramie. Dolne 3 px to grubość, która znika po wciśnięciu.
 * ramp: litera rampy koloru, percent: szansa w procentach (Szkółka), best: ruch zgodny ze strategią,
 * small: podpis drobną czcionką, hint: litera skrótu z klawiatury.
 */
export function button({ w, h, ramp = 'r', label, sub = '', percent = null, best = false, small = false, hint = '', down = false, hot = false, off = false }) {
  return cached(`b|${w}|${h}|${ramp}|${label}|${sub}|${percent}|${best}|${small}|${hint}|${down}|${hot}|${off}`, () => {
    const s = new Surface(w, h), top = down ? LIP - 1 : 0, face = h - LIP;
    const [base, dark, edge, light] = off ? ['n2', 'n1', 'n3', 'n3'] : hot || best
      ? [ramp + 3, ramp + 2, 'g5', ramp + 4] : [ramp + 2, ramp + 1, 'g4', ramp + 3];
    s.panel(0, top, w, h - top, 'n0', 2);
    s.panel(1, top + 1, w - 2, h - top - 2, off ? 'n1' : 'g1', 2);
    s.panel(1, top + 1, w - 2, face - 1, off ? 'n3' : 'g2', 2);
    s.panel(1, top + 1, w - 3, face - 2, edge, 2);
    s.panel(2, top + 2, w - 4, face - 3, off ? 'n3' : 'g3', 1);
    s.panel(3, top + 3, w - 6, face - 5, dark, 1);
    s.rect(4, top + 4, w - 8, face - 9, base).rect(4, top + 3, w - 8, 1, light);

    const ink = off ? 'n4' : ramp === 'g' ? 'w0' : 'i4', shade = off ? 'n0' : ramp === 'g' ? 'g4' : ramp + 0;
    const soft = off ? 'n4' : ramp === 'g' ? 'w1' : 'g4';
    const mid = top + 1 + Math.floor(face / 2);
    const write = (font, text, x, y, color) => {
      // drobne ciemne litery na złocie są czytelniejsze bez jasnej podszewki
      if (ramp !== 'g' || off || font !== small7) font.draw(s, text, x, y + 1, shade);
      font.draw(s, text, x, y, color);
    };
    const box = percent === null ? 0 : 30;
    const font = !small && royal10.measure(label) <= w - (box ? 12 + box : 11) ? royal10 : small7;
    const labelY = sub ? mid - 9 : mid - Math.floor(font.height / 2);
    if (percent === null) {
      write(font, label, Math.round((w - font.measure(label)) / 2), labelY, ink);
      if (sub) write(small7, sub, Math.round((w - small7.measure(sub)) / 2), mid + 2, soft);
    } else {
      // po prawej szansa na ciemnym tle, z paskiem, jeśli jest na niego miejsce
      const pw = box - 1, px = w - pw - 4, py = top + 4, ph = face - 7, bar = ph >= 18;
      write(font, label, 7, labelY, ink);
      if (sub) write(small7, sub, 7, mid + 2, soft);
      s.panel(px, py, pw, ph, 'n0', 1);
      // równe 100% nie mieści się dużą czcionką
      const text = `${percent}%`, big = royal10.measure(text) <= pw - 2 ? royal10 : small7, x = px + Math.round((pw - big.measure(text)) / 2);
      big.draw(s, text, x, py + Math.floor((ph - big.height - (bar ? 3 : 0)) / 2), best ? 'g4' : 'i2');
      if (bar) {
        s.rect(px + 3, py + ph - 4, pw - 6, 2, 'n2');
        s.rect(px + 3, py + ph - 4, Math.max(1, Math.round(((pw - 6) * percent) / 100)), 2, best ? 'g3' : ramp === 'g' ? 'g2' : ramp + 3);
      }
    }
    if (hint === 'enter') {
      // strzałka z klawisza Enter
      if (!off && (w - font.measure(label)) / 2 >= 13) { const ink = ramp === 'g' ? 'g1' : ramp + 4, y = top + 5; s.rect(12, y, 1, 4, ink).rect(6, y + 3, 7, 1, ink).rect(7, y + 2, 1, 3, ink).rect(8, y + 1, 1, 5, ink); }
    } else if (hint && !off) {
      // litera skrótu w lewym rogu, a gdy zajmuje go napis, to przy tabliczce z szansą, w wierszu, w którym jest miejsce
      const x = percent === null ? 6 : w - box - 3 - tiny5.measure(hint) - 3, free = (used) => percent === null || 7 + used + 2 <= x;
      const y = free(font.measure(label)) ? top + 5 : sub && free(small7.measure(sub)) ? mid + 3 : -1;
      if (y >= 0) tiny5.draw(s, hint, x, y, ramp === 'g' ? 'g1' : ramp + 4);
    }
    return s;
  });
}

/** Mały przycisk z ikoną. */
export function iconButton(icon, { down = false, hot = false } = {}) {
  return cached(`i|${icon}|${down}|${hot}`, () => {
    const s = new Surface(19, 19), top = down ? 1 : 0;
    s.panel(0, top, 19, 19 - top, 'n0', 2).panel(1, top + 1, 17, 16 - top, hot ? 'g4' : 'g2', 1).panel(2, top + 2, 15, 14 - top, hot ? 'r2' : 'n1', 1);
    const art = ICONS[icon];
    return s.blit(art, Math.round((19 - art.w) / 2), top + Math.round((18 - top - art.h) / 2));
  });
}

const L = {
  k: 'n0', K: 'n1', r: 'r1', 2: 'r2', R: 'r3', q: 'r4', p: 'r5', Y: 'g3', W: 'g4', O: 'g5', G: 'g2', g: 'g1',
  I: 'i3', L: 'i4', i: 'i2', d: 'i1', D: 'i0', b: 'b3', B: 'b2', N: 'n3', e: 'e4',
};
const icon = (rows) => Surface.from(rows, L);
const ICONS = {
  sound: icon(`
....W...W..
...WW....W.
.WWWW..W..W
WWWWW...W.W
WWWWW...W.W
WWWWW...W.W
.WWWW..W..W
...WW....W.
....W...W..`),
  mute: icon(`
....W......
...WW......
.WWWW.q...q
WWWWW..q.q.
WWWWW...q..
WWWWW..q.q.
.WWWW.q...q
...WW......
....W......`),
  music: icon(`
...WWWWWWW.
...WWWWWWW.
...W.....W.
...W.....W.
...W.....W.
.WWW...WWW.
WWWW..WWWW.
WWWW..WWWW.
.WW....WW..`),
  hush: icon(`
...WWWW....
...WWWW....
...W..q...q
...W...q.q.
...W....q..
.WWW...q.q.
WWWW..q...q
WWWW.......
.WW........`),
  gear: icon(`
....WWW....
.WW.WWW.WW.
.WWWWWWWWW.
..WWWWWWW..
WWWW...WWWW
WWWW...WWWW
WWWW...WWWW
..WWWWWWW..
.WWWWWWWWW.
.WW.WWW.WW.
....WWW....`),
  minus: icon(`
WWWWWWW
WWWWWWW`),
  plus: icon(`
...WW...
...WW...
...WW...
WWWWWWWW
WWWWWWWW
...WW...
...WW...
...WW...`),
  exit: icon(`
WWWWWW.....
W....W.....
W....W..W..
W.......WW.
W...WWWWWWW
W.......WW.
W....W..W..
W....W.....
WWWWWW.....`),
  sheet: icon(`
III.III.III
IiI.IiI.IiI
...........
RRR.eee.eee
RRR.eee.eee
...........
YYY.RRR.eee
YYY.RRR.eee
...........
bbb.YYY.RRR
bbb.YYY.RRR`),
  folder: icon(`
.WWWW......
WYYYYWWWWW.
WYYYYYYYYYG
WOOOOOOOOOG
WYYYYYYYYYG
WYYYqRRYYYG
WYYYRRRYYYG
WYYYYrYYYYG
.GGGGGGGGG.`),
  shop: icon(`
.WWWWWWWWW.
RRIIRRRIIRR
RRIIRRRIIRR
RRIIRRRIIRR
.r.i.r.i.r.
.W.......W.
.W.WWWWW.W.
.W.W...W.W.
WWWW...WWWW`),
  undo: icon(`
...W.......
..WW.......
.WWWWWWW...
WWWWWWWWW..
.WWWWWWWWW.
..WW....WW.
...W.....WW
.........WW
.......WWW.
.....WWWW..`),
  twice: icon(`
...........
.......WWW.
W...W.W...W
.W.W......W
..W.....WW.
..W....W...
.W.W..W....
W...W.WWWWW`),
  again: icon(`
...WWWWW.W.
..WW...WWW.
.WW.....WW.
.W.....WWW.
.W.........
.W.........
.W.......W.
.WW.....WW.
..WW...WW..
...WWWWW...`),
  clear: icon(`
WW...WW
WWW.WWW
.WWWWW.
..WWW..
.WWWWW.
WWW.WWW
WW...WW`),
};

/** Czapka Bolca w dwóch połówkach, z dzwonkami. */
const CAP = (on) => Surface.from(`
...kkkkk...kkkkk...
..kRRRRRk.kBBBBBk..
.kRRkkRRRkBBBkkBBk.
.kRk.kRRRkBBBk.kBk.
kWWk.kRRRkBBBk.kWWk
kGGkkRRRRkBBBBkkGGk
.kk.kRRRRkBBBBk.kk.
....kWWYWWWYWWk....
....kGGGGGGGGGk....
.....kkkkkkkkk.....
...................`, { k: 'n0', R: on ? 'r3' : 'n4', B: on ? 'b3' : 'n3', W: on ? 'g4' : 'i0', Y: on ? 'g3' : 'n5', G: on ? 'g2' : 'n4' });

/** Przełącznik podpowiedzi: czapka Bolca i zielona albo zgaszona lampka. */
export function hintSwitch(on, { down = false, hot = false } = {}) {
  return cached(`h|${on}|${down}|${hot}`, () => {
    const s = new Surface(45, 19), top = down ? 1 : 0;
    s.panel(0, top, 45, 19 - top, 'n0', 2).panel(1, top + 1, 43, 16 - top, hot ? 'g4' : 'g2', 1).panel(2, top + 2, 41, 14 - top, hot ? 'r2' : 'n1', 1);
    s.blit(CAP(on), 4, top + 4);
    // suwak
    const x = 26, y = top + 5;
    s.panel(x, y, 16, 9, 'n0', 3).panel(x + 1, y + 1, 14, 7, on ? 'e3' : 'n2', 2);
    return s.panel(on ? x + 8 : x + 1, y + 1, 7, 7, on ? 'g3' : 'n4', 2).panel(on ? x + 8 : x + 1, y + 1, 6, 6, on ? 'g4' : 'n5', 2);
  });
}

/** Sam przełącznik, 26x18: do ustawień. */
export function switcher(on, { down = false, hot = false } = {}) {
  return cached(`w|${on}|${down}|${hot}`, () => {
    const s = new Surface(26, 18), y = down ? 3 : 2;
    s.panel(0, y, 26, 13, 'n0', 3).panel(1, y + 1, 24, 11, hot ? 'g4' : 'g2', 3).panel(2, y + 2, 22, 9, on ? 'e3' : 'n2', 2);
    const x = on ? 13 : 3;
    return s.panel(x, y + 2, 10, 9, on ? 'g3' : 'n4', 2).panel(x, y + 2, 9, 8, on ? 'g4' : 'n5', 2);
  });
}

/** Ikony kafelków, 24x24. */
const TILE_ICONS = {
  fire: icon(`
...........q............
..........qq............
.........qRq...q........
.........qRRq..qq.......
........qRRRqq.qq.......
.......qRRRRRqqRq.......
...q..qRRRRRRRRRqq......
...qqqRRRRYRRRRRRq......
..qRRRRRRYYRRRRRRRq.....
..qRRRRRYYYYRRRRRRq..q..
..qRRRRYYYYYYYRRRRRqqq..
.qRRRRYYYYYYYYYRRRRRRq..
.qRRRYYYYYkYYYYYRRRRRq..
.qRRRYYYYkkkYYYYYRRRRq..
.qRRYYYWkkkkkWYYYRRRRq..
.qRRYYWkkkkkkkWYYYRRRq..
.qRRYYWkkkkkkkWYYYRRRq..
.qRRYYWkkkkkkkWWYYRRRq..
.qRRRYYWWWkWWWWYYYRRq...
..qRRYYWWkkkWWWYYRRRq...
..qRRRYYYYYYYYYYRRRq....
...qqRRRYYYYYYRRRqq.....
.....qqRRRRRRRRqq.......
.......qqqqqqqq.........`),
  school: icon(`
...........kk...........
.........kkqqkk.........
.......kkqRRRRRkk.......
.....kkqRRRRRRRRRkk.....
...kkqRRRRRRRRRRRRRkk...
.kkqRRRRRRRWYRRRRRRRRkk.
kqRRRRRRRRWOYYYYYYRRRRRk
.kkRRRRRRRRYGRRRRYRRRkk.
...kkRRRRRRRRRRRRYRkk...
...kNkkRRRRRRRRRkYkk....
...kNNNkkRRRRRkkNYNk....
...kNNNNNkkRkkNNNYNk....
...kNNNNNNNkNNNNNYNk....
...kNNNNNNNNNNNNNYNk....
...kkNNNNNNNNNNNkkkk....
.....kkkNNNNNkkkWOYk....
........kkkkk.kWYYYGk...
..............kWYYYGk...
..............kkkkkkk...
..............kYYkYGk...
...............kGGGk....
................kkk.....`),
  what: (() => {
    const s = new Surface(24, 24);
    s.panel(4, 1, 17, 23, 'n0', 2).panel(5, 2, 15, 21, 'i2', 1).panel(5, 2, 14, 20, 'i4', 1).panel(6, 3, 13, 19, 'i3', 1);
    royal10.draw(s, '?', 9, 8, 'r3');
    s.set(7, 4, 'r3').set(7, 5, 'r3').set(17, 19, 'r3').set(17, 20, 'r3');
    return s;
  })(),
};

/** Kafelek menu: aksamit w złotej ramie, ikona po lewej, tytuł i podpis. */
export function tile({ w, h, ramp, icon: name, title, sub, down = false, hot = false }) {
  return cached(`t|${w}|${h}|${ramp}|${name}|${title}|${sub}|${down}|${hot}`, () => {
    const s = new Surface(w, h), top = down ? 2 : 0, face = h - 4;
    s.panel(0, top, w, h - top, 'n0', 3);
    s.panel(1, top + 1, w - 2, h - top - 2, 'g1', 3);
    s.panel(1, top + 1, w - 2, face - 1, 'g2', 3).panel(1, top + 1, w - 3, face - 2, hot ? 'g5' : 'g4', 3);
    s.panel(3, top + 3, w - 6, face - 5, 'g1', 1).panel(4, top + 4, w - 8, face - 7, 'n0', 1);
    const x0 = 5, y0 = top + 5, iw = w - 10, ih = face - 9;
    for (let y = y0; y < y0 + ih; y++) {
      for (let x = x0; x < x0 + iw; x++) {
        const u = (x + y) % 12, v = (((x - y) % 12) + 12) % 12;
        s.set(x, y, u === 0 || v === 0 ? ramp + (hot ? 1 : 0) : ramp + (hot ? 2 : 1));
      }
    }
    s.rect(x0, y0, iw, 1, ramp + 0).rect(x0, y0 + ih - 1, iw, 1, ramp + (hot ? 3 : 2));
    // ćwieki w rogach
    for (const [x, y] of [[3, top + 3], [w - 5, top + 3], [3, top + face - 4], [w - 5, top + face - 4]]) s.rect(x, y, 2, 2, 'g5').set(x + 1, y + 1, 'g2');
    const art = TILE_ICONS[name], ix = 7, iy = y0 + Math.round((ih - art.h) / 2);
    s.shadow(art, ix + 1, iy + 2).blit(art, ix, iy);

    const tx = ix + 27, room = w - tx - 5;
    const text = [].concat(title).find((t) => royal10.measure(t) <= room) || [].concat(title).at(-1);
    const lines = small7.wrap(sub, room);
    const total = 10 + 3 + lines.length * 9 - 2, ty = y0 + Math.round((ih - total) / 2);
    royal10.draw(s, text, tx, ty + 1, 'n0');
    royal10.draw(s, text, tx + 1, ty + 1, 'n0');
    const mask = new Surface(royal10.measure(text), 14);
    royal10.draw(mask, text, 0, 3, 1);
    for (let y = 0; y < mask.h; y++) for (let x = 0; x < mask.w; x++) if (mask.get(x, y)) s.set(tx + x, ty + y - 3, y < 6 ? 'g5' : y < 9 ? 'g4' : 'g3');
    lines.forEach((line, i) => small7.draw(s, line, tx, ty + 14 + i * 9, 'i2'));
    return s;
  });
}

/** Ciemna tabliczka w złotej ramce. */
export function plaque(w, h, { fill = 'n1', edge = 'g3' } = {}) {
  return cached(`p|${w}|${h}|${fill}|${edge}`, () => new Surface(w, h).panel(0, 0, w, h, 'n0', 2).panel(1, 1, w - 2, h - 2, edge, 1).panel(2, 2, w - 4, h - 4, fill, 1));
}

const TONES = { neutral: ['n1', 'g2', 'i4'], good: ['e1', 'e4', 'i4'], bad: ['r1', 'r4', 'i4'], gold: ['r1', 'g4', 'g5'] };

/**
 * Suma ręki w ramce. note: dopisek obok (szansa na bust albo wynik), column: dopisek pod spodem.
 * tone: neutral, good, bad, gold.
 */
export function tag(text, { tone = 'neutral', note = '', ink = 'i2', column = false } = {}) {
  return cached(`s|${text}|${tone}|${note}|${ink}|${column}`, () => {
    const [fill, edge, color] = TONES[tone], own = Math.max(22, royal10.measure(text) + 11), extra = note ? small7.measure(note) : 0;
    const w = column ? Math.max(own, extra ? extra + 9 : 0) : own + (note ? extra + 7 : 0), s = new Surface(w, column && note ? 30 : 18);
    if (column && note) {
      s.blit(plaque(extra + 9, 14, { fill: 'n1', edge: 'g1' }), 0, 16);
      small7.draw(s, note, 5, 19, ink);
    }
    s.blit(plaque(column ? own : w, 18, { fill, edge }), 0, 0);
    const x = Math.round((own - royal10.measure(text)) / 2);
    royal10.draw(s, text, x, 5, 'n0');
    royal10.draw(s, text, x, 4, color);
    if (note && !column) {
      s.rect(own - 1, 4, 1, 10, edge);
      small7.draw(s, note, own + 2, 6, ink);
    }
    return s;
  });
}

/** Dzieli tekst na wiersze słów; *gwiazdki* wyróżniają słowo albo kilka słów. */
export function layoutSpeech(text, width) {
  const lines = [[]];
  let used = 0, strong = false;
  for (const raw of text.replace(/(\d) (?=\d{3}\b)/g, '$1_').split(' ')) { // tysiące zostają w jednym wierszu
    if (raw.startsWith('*')) strong = true;
    const word = { text: raw.replaceAll('*', '').replace('_', ' '), strong };
    if (/\*[.,!?…]*$/.test(raw)) strong = false;
    const w = small7.measure(word.text);
    if (used && used + 4 + w > width) { lines.push([]); used = 0; }
    word.x = used ? used + 5 : 0;
    used = word.x + w;
    lines.at(-1).push(word);
  }
  return { lines, width: Math.max(...lines.map((line) => line.at(-1).x + small7.measure(line.at(-1).text))), height: lines.length * small7.line - 2 };
}

/** Jedno słowo krupiera: ciemna tabliczka z ogonkiem w górę. */
export function drawWhisper(s, text, cx, y) {
  const w = small7.measure(text) + 16, art = cached(`w|${text}`, () => {
    const p = new Surface(w, 20);
    p.blit(plaque(w, 16, { fill: 'n0', edge: 'g2' }), 0, 4).poly([[w / 2 - 4, 6], [w / 2, 0], [w / 2 + 4, 6]], 'g2').poly([[w / 2 - 3, 7], [w / 2, 2], [w / 2 + 3, 7]], 'n0');
    small7.draw(p, text, 8, 8, 'g4');
    return p;
  });
  s.shadow(art, cx - w / 2 + 1, y + 2).blit(art, cx - w / 2, y);
}

/** Dymek. tail: ogonek w lewo, w prawo albo w dół, tailAt: gdzie na tej krawędzi. shown: ile znaków już wypisano. */
export function drawBubble(s, x, y, speech, { shown = Infinity, tail = 'left', tailAt = 14, padX = 8, padY = 7 } = {}) {
  const w = speech.width + padX * 2, h = speech.height + padY * 2;
  const ox = tail === 'left' ? 8 : 0;
  const frame = cached(`d|${w}|${h}|${tail}|${tailAt}`, () => {
    const p = new Surface(w + (tail === 'down' ? 0 : 9), h + (tail === 'down' ? 10 : 3));
    // ogonek: najpierw kontur, potem wnętrze o piksel mniejsze
    const point = (grow, color) => p.poly({
      down: [[tailAt - 5 - grow, h - 4], [tailAt - 3, h + 8 + grow], [tailAt + 5 + grow, h - 4]],
      left: [[ox + 4, tailAt - 5 - grow], [1 - grow, tailAt + 4], [ox + 4, tailAt + 5 + grow]],
      right: [[w - 4, tailAt - 5 - grow], [w + 7 + grow, tailAt + 4], [w - 4, tailAt + 5 + grow]],
    }[tail], color);
    p.panel(ox, 0, w, h, 'n0', 4);
    point(1, 'n0');
    p.panel(ox + 1, 1, w - 2, h - 2, 'i2', 3).panel(ox + 1, 1, w - 2, h - 4, 'i3', 3);
    point(-0.5, 'i3');
    return p.rect(ox + 4, 1, w - 8, 1, 'i4');
  });
  s.shadow(frame, x - ox + 1, y + 3).blit(frame, x - ox, y);
  let left = shown;
  speech.lines.forEach((line, row) => {
    for (const word of line) {
      if (left <= 0) return;
      small7.draw(s, word.text.slice(0, left), x + padX + word.x, y + padY + row * small7.line, word.strong ? 'r3' : 'n2');
      left -= word.text.length + 1;
    }
  });
  return { w, h };
}

export const speechLength = (speech) => speech.lines.flat().reduce((n, word) => n + word.text.length + 1, 0);

/** Pasek z czterema kolorami: ozdobnik pod tytułami. */
export function suitsRow() {
  return cached('suits', () => {
    const s = new Surface(43, 7);
    ['spade', 'heart', 'diamond', 'club'].forEach((suit, i) => s.blit(pip(suit, i === 1 || i === 2 ? 'r4' : 'i2'), i * 12, 0));
    return s;
  });
}
