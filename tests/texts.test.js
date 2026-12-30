import assert from 'node:assert/strict';
import { test } from 'node:test';
import { royal10, small7 } from '../js/art/font.js';
import { layoutSpeech } from '../js/art/ui.js';
import { CARD_H } from '../js/art/cards.js';
import { BOOKS } from '../js/i18n/index.js';
import { tableLayout } from '../js/scenes/layout.js';
import { Menu } from '../js/scenes/menu.js';
import { DEVICES, screenOf } from './devices.js';
import { Stage } from './stage.js';

/** Wszystkie teksty jako [ścieżka, tekst]. */
const walk = (node, path = '') => (typeof node === 'string' ? [[path, node]] : Object.entries(node).flatMap(([key, next]) => walk(next, path ? `${path}.${key}` : key)));
const params = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const sample = { sum: '16', up: '10', bust: '62', house: '42', best: 'DOUBLE', book: 'STAND', rival: 'STAND', ins: '31', net: '1250', streak: '5', win: '21', n: '21', total: '1000', balance: '12 500', left: '21', next: '777', mine: '26', his: '26', cards: '6', name: 'Przemysława' }; // szerszego imienia recepcja nie przyjmie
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
  for (const [path, text] of walk({ ...BOOKS.pl, say: {} })) if (!/^menu\.\w+\.0/.test(path)) assert.deepEqual(params(en.get(path)), params(text), path);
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
      const font = path.startsWith('banner') || /^menu\.\w+\.0/.test(path) ? royal10 : small7;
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

test('dymki mieszczą się na najmniejszym telefonie', () => {
  for (const [lang, book] of Object.entries(BOOKS)) {
    for (const [path, text] of walk(book.say)) {
      const tight = layoutSpeech(filled(text), 82).lines.length, usual = layoutSpeech(filled(text), 96).lines.length;
      assert.ok(tight <= 4 && usual <= 4, `${lang} ${path}: ${tight} wierszy na 82 px, ${usual} na 96 px: ${text}`);
    }
  }
});

test('powitanie w menu nie wchodzi na logo', () => {
  for (const device of DEVICES) {
    const { at: { logo, title, bubble }, screen } = new Stage(device).open(Menu), foot = logo[1] + title.h;
    if (!screen.portrait) continue; // dymek jest wtedy obok logo
    for (const [lang, book] of Object.entries(BOOKS)) {
      for (const [path, text] of walk(book.say.menu)) {
        const over = foot - (bubble.bottom - layoutSpeech(filled(text), bubble.width).height - 14);
        assert.ok(over <= 5, `${device[0]}, ${lang} ${path}: dymek o ${over} px za wysoki: ${text}`); // podstawę liter wolno musnąć
      }
    }
  }
});

test('żadna kwestia przy stole nie zasłania sumy kart gracza', () => {
  for (const device of DEVICES) {
    const { side, playerY, bubble } = tableLayout(screenOf(device));
    if (side) continue; // suma leży wtedy obok kart
    for (const [lang, { say: { menu, summary, folder, shop, hello, ...table } }] of Object.entries(BOOKS)) {
      for (const [path, text] of walk(table)) {
        const top = bubble.bottom - layoutSpeech(filled(text), bubble.width).height - 14;
        assert.ok(top >= playerY + CARD_H + 5, `${device[0]}, ${lang} ${path}: dymek o ${playerY + CARD_H + 5 - top} px za wysoki: ${text}`);
      }
    }
  }
});
