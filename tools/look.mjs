/*
 * Dowolna scena do pliku PNG, bez przeglądarki. Tak ogląda się rysunki w trakcie pracy.
 *   node tools/look.mjs hall                        sala na pełnym HD
 *   node tools/look.mjs blackjack --deal "A♠ 10♥ K♦ 7♣" --wait 3 --press hit --wait 2 --out plik.png
 * Kroki idą po kolei: --deal ułożone rozdanie, --press przycisk, --hot przycisk pod myszą, --tap x,y, --hover x,y, --wait sekundy, --shot plik.
 * Ustawienia: --size 1920x1080, --lang en, --date 2026-12-31 (na ten dzień stroi się sala, bez tego zwykły dzień jesieni), --save '{"balance":50}' (to, co ma być w zapisie), --hints, --new, --scale 3, --crop x,y,w,h.
 */
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { savePNG } from './png.mjs';
import { ALL, gameDay, today } from '../js/game/ledger.js';
import { Stage } from '../tests/stage.js';

const [name = 'hall', ...rest] = process.argv.slice(2), steps = [], options = { scale: 3, wait: 1.5 };
for (let i = 0; i < rest.length; i++) {
  const key = rest[i].replace(/^--/, '');
  if (key === 'hints' || key === 'new') options[key] = true;
  else if (['size', 'lang', 'save', 'scale', 'out', 'crop', 'date'].includes(key)) options[key] = rest[++i];
  else steps.push([key, rest[++i]]);
}
const [w, h] = (options.size || '1920x1080').split('x').map(Number), game = name.replace('deep-', '');
const met = options.new ? { met: [] } : { ledger: { visit: gameDay(), name: 'Ola', badges: Object.fromEntries(ALL.map((id) => [id, today()])), paid: ALL.length } };
const save = { ...met, tables: { [game]: { hints: Boolean(options.hints) } }, ...(options.save ? JSON.parse(options.save) : {}) };
const stage = new Stage(['pełne HD', w, h, 1], { lang: options.lang || 'pl', ...(options.date ? { date: new Date(`${options.date}T21:00`) } : {}), ...save });
const cut = (s) => (options.crop ? s.crop(...options.crop.split(',').map(Number)) : s);
const shoot = (file) => { savePNG(file, cut(stage.draw()), Number(options.scale)); console.log(file, `${stage.screen.w}x${stage.screen.h}`); };
stage.decks.push(...steps.filter(([key]) => key === 'deal').map(([, text]) => text));
stage.start(name);
if (!steps.some(([key]) => key === 'wait')) steps.push(['wait', options.wait]);
for (const [key, value] of steps) {
  if (key === 'wait') await stage.run(Number(value), { draw: 6 });
  else if (key === 'press') stage.press(value);
  else if (key === 'hot') { stage.draw(); stage.hot = value; }
  else if (key === 'tap' || key === 'hover') stage.scene[key]?.(...value.split(',').map(Number));
  else if (key === 'shot') shoot(value);
}
shoot(options.out || join(tmpdir(), `${name}.png`));
