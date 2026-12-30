import assert from 'node:assert/strict';
import { test } from 'node:test';
import { royal10, small7 } from '../js/art/font.js';
import { layoutSpeech } from '../js/art/ui.js';
import { GAMES } from '../js/game/ledger.js';
import { BOOKS } from '../js/i18n/index.js';
import { hallLayout } from '../js/scenes/hall.js';
import { barLayout } from '../js/scenes/bar.js';
import { tableLayout, wideLayout } from '../js/scenes/layout.js';
import { DEVICES, screenOf } from './devices.js';

/** Wszystkie teksty jako [ścieżka, tekst]. */
const walk = (node, path = '') => (typeof node === 'string' ? [[path, node]] : Object.entries(node).flatMap(([key, next]) => walk(next, path ? `${path}.${key}` : key)));
const params = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const sample = { sum: '16', up: '10', bust: '62', house: '42', best: 'DOUBLE', book: 'STAND', rival: 'STAND', ins: '31', net: '1250', streak: '5', win: '21', n: '21', total: '1000', balance: '12 500', left: '21', next: '777', mine: '26', his: '26', cards: '6', name: 'Przemysława', percent: '97', winning: '18', cost: '27', number: '36', run: '7', a: '9', b: '9', fee: '1250', idle: '17', times: '100', lines: '5', hit: '41', prize: '250', now: '120', more: '250', back: '98', pool: '12 500', point: '10', hole: '10♠', who: 'Przemysława', party: 'NOC MUSZKIETERÓW', drink: 'ELIKSIR Z KONICZYNY' }; // szerszego imienia recepcja nie przyjmie
const filled = (text) => text.replace(/\{(\w+)\}/g, (_, name) => sample[name] ?? '100');

test('oba języki mają te same klucze, a dialogów jest dużo', () => {
  const shape = (node, path = '') => (typeof node === 'string' ? [path] : Array.isArray(node) ? [`${path}[]`] : Object.entries(node).flatMap(([key, next]) => shape(next, `${path}.${key}`)));
  assert.deepEqual(shape(BOOKS.en).sort(), shape(BOOKS.pl).sort());
  for (const [lang, book] of Object.entries(BOOKS)) {
    const lines = walk(book.say).map(([, text]) => text);
    assert.ok(lines.length > 1000, `${lang}: ${lines.length} kwestii`);
    assert.equal(new Set(lines).size >= lines.length - 2, true, `${lang}: powtórzone kwestie`);
  }
});

test('parametry w tekstach są znane, a w interfejsie takie same w obu językach', () => {
  for (const [path, text] of walk(BOOKS.pl.say).concat(walk(BOOKS.en.say))) for (const name of params(text)) assert.ok(name in sample, `${path}: {${name}}`);
  const en = new Map(walk({ ...BOOKS.en, say: {} }));
  // tytuły kafelków to warianty długości, więc może ich być różna liczba
  for (const [path, text] of walk({ ...BOOKS.pl, say: {} })) assert.deepEqual(params(en.get(path)), params(text), path);
});

test('w każdym temacie Bolec umie powiedzieć coś po imieniu i coś bez niego', () => {
  for (const [lang, { say: { hello, ...rest } }] of Object.entries(BOOKS)) {
    const topics = (node, path = '') => (Array.isArray(node) ? [[path, node]] : Object.entries(node).flatMap(([key, next]) => topics(next, `${path}.${key}`)));
    for (const [path, lines] of topics(rest)) {
      const named = lines.filter((line) => line.includes('{name}')).length;
      assert.ok(named > 0 && named < lines.length, `${lang} ${path}: z imieniem ${named} z ${lines.length}`);
    }
  }
});

test('czcionki mają wszystkie potrzebne znaki', () => {
  for (const [lang, book] of Object.entries(BOOKS)) {
    for (const [path, text] of walk(book)) {
      if (path.startsWith('voice') || /Label$|^ui\.(title|sound|music|language|site|odds|best|skip|chip|clear)|^ticket\.wait/.test(path)) continue; // tylko dla czytnika ekranu
      const font = /^banner|^hall\.\w+\.0/.test(path) ? royal10 : small7;
      for (const ch of filled(text).replaceAll('*', '')) assert.ok(ch === ' ' || font.glyphs.has(ch), `${lang} ${path}: brak znaku "${ch}" w "${text}"`);
    }
  }
});

test('gwiazdki się domykają', () => {
  for (const book of Object.values(BOOKS)) {
    for (const [path, text] of walk(book.say)) {
      assert.equal((text.match(/\*/g) || []).length % 2, 0, `${path}: ${text}`);
      const words = layoutSpeech(filled(text), 94).lines.flat();
      assert.ok(words.every((word) => !word.text.includes('*')), path);
      assert.ok(words.some((word) => !word.strong) || words.length < 6, `${path}: całe zdanie wyróżnione: ${text}`);
    }
  }
});

test('liczba w dymku nie łamie się w połowie', () => {
  const words = layoutSpeech('Ostatnio *+1 250*. Krupier źle sypia, a 12 500 to 2 rzędy.', 40).lines.flat().map(({ text, strong }) => [text, strong]);
  assert.deepEqual(words.filter(([text]) => /\d/.test(text)), [['+1 250.', true], ['12 500', false], ['2', false]]);
});

test('dymki mieszczą się na każdym ekranie, przy stole i w sali', () => {
  for (const device of DEVICES) {
    const screen = screenOf(device), hall = hallLayout(screen).bubble, tables = [tableLayout(screen).bubble, wideLayout(screen).bubble];
    for (const [lang, { say: { hall: greetings, bar: { gossip, ...bar }, fire, cat, ...table } }] of Object.entries(BOOKS)) {
      const fits = (text, { bottom, width }, path) => { const top = bottom - layoutSpeech(filled(text), width).height - 14; assert.ok(top >= 0, `${device[0]}, ${lang} ${path}: dymek o ${-top} px za wysoki: ${text}`); };
      for (const [path, text] of walk({ greetings, fire, cat })) fits(text, hall, path);
      for (const [path, text] of walk({ bar })) fits(text, barLayout(screen).bubble, path);
      for (const [path, text] of walk({ gossip })) fits(text, barLayout(screen).murmur, path);
      for (const [path, text] of walk(table)) for (const bubble of tables) fits(text, bubble, path);
    }
  }
});

test('każda gra ma komplet powitań, a kwestia mieści się w czterech wierszach', () => {
  for (const [lang, { say }] of Object.entries(BOOKS)) {
    for (const game of GAMES) assert.ok(say[game], `${lang}: ${game}`);
    for (const [path, text] of walk(say)) assert.ok(layoutSpeech(filled(text), 96).lines.length <= 4, `${lang} ${path}: ${text}`);
  }
});

test('duża kwota zostaje w dymku w jednym kawałku', () => {
  for (const sum of ['12 500', '2 543 210', '1 002 543 210']) {
    const words = layoutSpeech(`Uuaa, *${sum}* monet! Pożyczysz?`, 96).lines.flat();
    assert.ok(words.some(({ text, strong }) => text === sum && strong), sum);
  }
});
