/* Wyłączniki dźwięku: cały dźwięk i sama muzyka. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEVICES } from './devices.js';
import { Stage } from './stage.js';

const KEY = 'casino-sound', saved = new Map();
globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => { saved.set(key, value); } };
let copy = 0;
/** Dźwięk po ponownym otwarciu gry: moduł czyta zapis przy wczytaniu. */
const reopen = async () => (await import(`../js/core/audio.js?copy=${copy++}`)).audio;

test('muzykę wycisza się osobno, a głośnik pamięta, czy grała', async () => {
  let audio = await reopen();
  assert.deepEqual([audio.on, audio.tuned], [true, true], 'na dzień dobry gra wszystko');
  audio.toggleMusic();
  assert.deepEqual([audio.on, audio.tuned], [true, false], 'zostają efekty');
  audio = await reopen();
  assert.deepEqual([audio.on, audio.tuned], [true, false], 'także po ponownym otwarciu');
  audio.toggle();
  assert.deepEqual([audio.on, audio.tuned], [false, false], 'cisza');
  audio = await reopen();
  audio.toggle();
  assert.deepEqual([audio.on, audio.tuned], [true, false], 'muzyka dalej wyłączona');
  audio.toggle();
  audio.toggleMusic();
  assert.deepEqual([audio.on, audio.tuned], [true, true], 'nuta włącza wszystko');
});

test('śmieci w zapisie nie wyłączają dźwięku', async () => {
  for (const [word, on, tuned] of [['off', false, false], ['fx', true, false], ['all', true, true], ['constructor', true, true], ['', true, true]]) {
    saved.set(KEY, word);
    const audio = await reopen();
    assert.deepEqual([audio.on, audio.tuned], [on, tuned], word);
  }
});

test('obie ikony są w rogu i działają', async () => {
  saved.clear();
  const { audio } = await import('../js/core/audio.js'), stage = new Stage(DEVICES[0]);
  stage.open('hall');
  await stage.run(0.5);
  assert.ok(audio.tuned);
  stage.press('music');
  assert.equal(saved.get(KEY), 'fx');
  stage.press('sound');
  assert.ok(!audio.on);
  stage.press('music');
  assert.ok(audio.tuned);
});

test('ustawienia: suwaki, ozdoby i panel, który zasłania przyciski sceny', async () => {
  saved.clear();
  const { audio } = await import('../js/core/audio.js'), { prefs } = await import('../js/core/prefs.js'), { feast } = await import('../js/art/look.js');
  const stage = new Stage(DEVICES[0], { date: new Date(2026, 11, 24, 20) });
  audio.set(true, true);
  stage.open('hall');
  await stage.run(0.5);
  stage.press('options');
  assert.ok(stage.can('option-done') && !stage.spots.has('bar'), 'pod panelem nic się nie klika');
  stage.press('music-less');
  assert.deepEqual([prefs.music, prefs.effects], [9, 10], 'ścisza samą muzykę');
  const [x, y] = stage.game.options.tracks.music;
  stage.game.options.tap(x - 2, y + 5);
  assert.deepEqual([audio.tuned, audio.level('music')], [false, 0], 'na zerze muzyka milknie');
  stage.game.options.drag(x + 35, y + 5);
  assert.deepEqual([audio.tuned, audio.level('music')], [true, 5], 'i wraca, gdy suwak jedzie w górę');
  stage.game.options.drop();
  assert.ok(feast.xmas && stage.scene.tree);
  stage.press('option-festive');
  assert.ok(!feast.xmas && !stage.scene.tree && feast.season === 'winter', 'choinka znika, a śnieg za oknem zostaje');
  stage.press('option-festive');
  stage.press('option-done');
  assert.ok(stage.can('bar') && stage.scene.tree);
});
