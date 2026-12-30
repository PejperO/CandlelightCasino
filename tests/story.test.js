/* Scenki: wstęp, który da się przejść i pominąć, i to, że każda kwestia mieści się w dymku. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { layoutSpeech } from '../js/art/ui.js';
import { BOOKS } from '../js/i18n/index.js';
import { DEVICES } from './devices.js';
import { Stage } from './stage.js';

const HD = DEVICES[0], PHONE = DEVICES[13];
const walk = (node, path = '') => (typeof node === 'string' ? [[path, node]] : Object.entries(node).flatMap(([key, next]) => walk(next, `${path}.${key}`)));

test('wstęp: można go pominąć, a worek i tak czeka; z księgi ogląda się go jeszcze raz bez worka', async () => {
  for (const device of [HD, PHONE]) {
    const stage = new Stage(device, { met: [] }), { guest } = stage.game;
    stage.start('gate');
    await stage.run(1);
    stage.press('enter');
    await stage.until(() => stage.name === 'prologue');
    stage.press('skip');
    assert.equal(stage.name, 'hello', 'o imię Bolec pyta zawsze');
    stage.press('skip');
    await stage.until(() => stage.name === 'hall');
    assert.ok(stage.shows('0') && guest.balance === 1000, 'w zapisie monety są od razu');
    await stage.run(6);
    assert.ok(stage.shows('1 000'));
    stage.start('folder');
    stage.game.go('prologue', { replay: true });
    await stage.until(() => stage.can('choice-where'), 40);
    stage.press('choice-where');
    await stage.until(() => stage.name === 'hall', 60);
    assert.ok(stage.shows('1 000'), 'drugiego worka nie ma');
  }
});

test('kwestie ze scenek mieszczą się w trzech wierszach i domykają gwiazdki', () => {
  for (const [lang, { story }] of Object.entries(BOOKS)) {
    for (const [path, text] of walk(story)) {
      assert.equal((text.match(/\*/g) || []).length % 2, 0, `${lang}${path}: ${text}`);
      assert.ok(layoutSpeech(text.replaceAll('{name}', 'Maksymilian'), 130).lines.length <= 3, `${lang}${path}: ${text}`);
    }
  }
});
