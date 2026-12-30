/* Wyłączniki dźwięku: cały dźwięk i sama muzyka. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Menu } from '../js/scenes/menu.js';
import { DEVICES } from './devices.js';
import { Stage } from './stage.js';

const KEY = 'blackjack-sound', saved = new Map();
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

test('dawny zapis wyłączonego dźwięku i śmieci w zapisie', async () => {
  for (const [word, on, tuned] of [['off', false, false], ['fx', true, false], ['all', true, true], ['constructor', true, true], ['', true, true]]) {
    saved.set(KEY, word);
    const audio = await reopen();
    assert.deepEqual([audio.on, audio.tuned], [on, tuned], word);
  }
});

test('obie ikony są w rogu i działają', async () => {
  saved.clear();
  const { audio } = await import('../js/core/audio.js'), stage = new Stage(DEVICES[0]);
  stage.open(Menu);
  await stage.run(0.5);
  assert.ok(audio.tuned);
  stage.press('music');
  assert.equal(saved.get(KEY), 'fx');
  stage.press('sound');
  assert.ok(!audio.on);
  stage.press('music');
  assert.ok(audio.tuned);
});
