/*
 * Gra w prawdziwych przeglądarkach, bez okien i bez ruszania myszy: Chrome (dotyk jak na telefonie, klawiatura, obroty,
 * praca bez sieci) i silnik Safari (Mac).
 *   node tools/browser/check.mjs [chrome] [safari] [nazwa sprawdzenia, np. retreat] [--shots folder]
 * Bez nazw sprawdza wszystko w obu. Zestawy idą równolegle, całość trwa około pół minuty.
 */
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PREMIUM, PRIZES } from '../../js/game/seat.js';
import { Chrome } from './chrome.mjs';
import { sleep } from './page.mjs';
import { Safari } from './safari.mjs';

const TABLE = 'dev.scenes.table';
/** Karta stałego gościa na dziś podbita, więc nie kładzie się na stole w środku sprawdzania. */
const STAMPED = 'dev.game.seat.ledger.sign()';
/** Odznaki ogłoszone, a premie za nie policzone w portfelu. */
const HONOURED = `!${TABLE}.prize && !dev.game.seat.ledger.unpaid && ${TABLE}.shown === dev.game.seat.balance`;
const args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at < 0 ? null : resolve(args.splice(at, 2)[1]);
if (shots) mkdirSync(shots, { recursive: true });

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** Serwer gry na podanym porcie. root: skąd bierze pliki. */
async function serve(port, root = ROOT, ...more) {
  const server = spawn(process.execPath, [join(root, 'tools/serve.mjs'), String(port), ...more], { stdio: 'ignore' });
  process.once('exit', () => server.kill());
  for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${port}/`); return server; } catch { await sleep(50); } }
  throw new Error(`serwer na porcie ${port} nie wstał`);
}

/* ---------- co sprawdzamy ---------- */

async function visit({ page, url, ok, shot }) {
  await page.open(`${url}?lang=pl`);
  ok('wita kurtyna', await page.eval('dev.now()') === 'splash');
  await sleep(1200);
  await shot('kurtyna');
  await page.tap(195, 300);
  await page.scene('hello');
  await sleep(900);
  for (const letter of ['o', 'l', 's', 'erase', 'a']) await page.press(`key-${letter}`);
  await shot('imię');
  await page.press('done');
  await page.scene('menu');
  ok('imię z klawiatury na ekranie trafia do teczki', JSON.parse(await page.eval("localStorage.getItem('blackjack-save')")).ledger.name === 'Ola');
  await sleep(900);
  await shot('menu');
  ok('dźwięk rusza po pierwszym dotknięciu', await page.eval("import('/js/core/audio.js').then(({ audio }) => audio.ctx?.state)") === 'running');
  await page.press('language');
  ok('język angielski', await page.eval('document.documentElement.lang') === 'en');
  await page.press('language');
  for (const [icon, mode] of [['music', 'fx'], ['sound', 'none'], ['sound', 'fx'], ['music', 'all'], ['sound', 'off'], ['music', 'all']]) {
    await page.press(icon);
    ok(`dźwięk: ${mode}`, await page.eval("import('/js/core/audio.js').then(({ audio }) => audio.mode)") === mode);
  }
}

async function thumbs({ page, url, ok }) {
  await page.open(`${url}?go=wild&lang=pl&balance=1000&bet=50`);
  await sleep(500);
  const bet = async (what, amount) => {
    await sleep(900); // z zapasem na kliknięcie, które przeglądarka dosyła za palcem
    const [real, seen] = await page.eval(`[dev.game.seat.bet, ${TABLE}.counted]`);
    ok(what, real === amount && seen === amount, `stawka ${real}, w stosiku ${seen}, a miało być ${amount}`);
  };
  const [ten, hundred] = [await page.spot('chip-10'), await page.spot('chip-100')];
  await page.tap(...ten);
  await bet('jedno stuknięcie to jeden żeton', 60);
  await page.together(ten, hundred);
  await bet('dwa kciuki naraz to dwa żetony', 170);
  for (let i = 0; i < 5; i++) await page.tap(...ten);
  await bet('pięć szybkich stuknięć to pięć żetonów', 220);
  await page.swipe(...ten, ten[0], ten[1] - 120);
  await bet('palec zsunięty z żetonu niczego nie dokłada', 220);
}

async function table({ page, url, ok, shot }) {
  await page.open(`${url}?go=school&lang=pl&balance=1000&bet=50&played=18`);
  await page.eval("dev.next('8♠ 6♥ 8♦ 10♦ 3♥ K♣ 10♥ 9♠ 5♣', '10♠ A♥ 9♦ 7♣', 'A♠ 9♥ K♦ 7♣')");
  const balance = () => page.eval('dev.game.seat.balance');
  let purse = 1000 + PRIZES[0];
  await sleep(700);
  await shot('karta gościa');
  await page.press('visit');
  await page.settled();
  ok('karta gościa: pieczątka i monety', await balance() === purse);
  await page.press('deal');
  await page.press('split');
  await page.press('double');
  await page.press('hit');
  await page.settled();
  await page.until(HONOURED);
  purse += PREMIUM - 50; // dobieranie do 18 kończy się odznaką z palcem
  ok('split, double i hit', await balance() === purse);
  await page.press('deal');
  await page.press('decline');
  await page.press('stand');
  await page.settled();
  purse += 50;
  ok('bez ubezpieczenia, wygrana', await balance() === purse);
  await page.press('deal');
  await page.until(`${TABLE}.banner?.name === 'natural' || ${TABLE}.phase === 'bet'`);
  await sleep(900);
  await shot('blackjack');
  await page.settled();
  await page.until(HONOURED);
  purse += 75 + PREMIUM;
  ok('blackjack płaci 3 do 2, a pierwszy to też odznaka z premią', await balance() === purse);
  await page.press('ticket');
  await sleep(700);
  const fields = await page.eval(`(() => { const { x, y, fields } = ${TABLE}.paper, u = dev.screen.unit, box = dev.screen.canvas.getBoundingClientRect(); return fields.map(([fx, fy, w, h]) => [box.x + (x + fx) * u, box.y + (y + fy) * u, w * u, h * u]); })()`);
  for (const [x, y, w, h] of fields) for (const row of [0.15, 0.39, 0.63, 0.87]) await page.swipe(x + 2, y + h * row, x + w - 2, y + h * row);
  await page.until(`${TABLE}.paper.complete`);
  await shot('zdrapka');
  const prize = await page.eval(`${TABLE}.paper.ticket.total`);
  await page.press('take');
  await page.until(`!${TABLE}.paper`);
  ok('zdrapka zdrapana i wypłacona', await balance() === purse + prize);
}

/** Środek pola ściągi na ekranie. */
const field = (page, row, column) => page.eval(`(() => {
  const { card, rows, cw, rh, label } = ${TABLE}.sheet.at, u = dev.screen.unit, box = dev.screen.canvas.getBoundingClientRect();
  return [box.x + (card[0] + rows[${row}].x + label + cw * ${column + 0.5}) * u, box.y + (card[1] + rows[${row}].y + rh / 2) * u];
})()`);

async function cheat({ page, url, ok, shot }) {
  const read = () => page.eval(`${TABLE}.sheet.spoken`);
  await page.open(`${url}?go=school&lang=pl&balance=1000&bet=50`);
  await page.eval("dev.next('10♠ 10♥ 6♦ 7♣ 5♣')");
  await page.press('deal');
  await page.until(`${TABLE}.phase === 'play'`);
  await page.press('sheet');
  await page.until(`${TABLE}.sheet && !${TABLE}.sheet.moving`);
  await shot('ściąga');
  ok('ściąga pokazuje rękę ze stołu', /Masz 16, krupier 10: HIT/.test(await read()), await read());
  await page.swipe(...await field(page, 2, 2), ...await field(page, 15, 5));
  ok('ściąga czyta pole pod palcem', /Masz 8\+8, krupier 7: SPLIT/.test(await read()), await read());
  await page.back();
  await page.until(`!${TABLE}.sheet`);
  ok('Wstecz chowa ściągę, a nie stół', await page.eval(`dev.now() === 'table' && ${TABLE}.phase === 'play' && history.state?.depth === 2`));
  await page.press('hit');
  await page.settled();
  ok('ręka spod ściągi gra dalej', await page.eval('dev.game.seat.balance') === 1050);
  await page.back();
  await page.scene('summary');
  ok('drugie Wstecz odchodzi od stołu', true);
}

async function summary({ page, url, ok, shot }) {
  await page.open(`${url}?go=wild&lang=pl&balance=5000&bet=100`);
  await page.eval(STAMPED);
  // piętnaście szybkich rąk, żeby było co przewijać
  await page.eval(`(() => { const { seat } = dev.game; for (let i = 0; i < 15; i++) { seat.deal(); if (seat.round.phase === 'insurance') seat.insure(false); while (seat.playing) seat.act(i % 4 ? seat.advice.best : 'hit'); } dev.go('table'); })()`);
  await page.press('sum');
  await page.scene('summary');
  await page.until('dev.scenes.summary.stamped');
  await sleep(700);
  await shot('podsumowanie');
  await page.swipe(180, 330, 180, 130);
  await sleep(700);
  ok('paragon jedzie za palcem', await page.eval('dev.scenes.summary.scroll') > 60);
  await page.back();
  await page.scene('menu');
  ok('Wstecz wraca do menu, a nie zamyka grę', !(await page.eval('history.state?.depth')));
  await page.open(`${url}?lang=pl&name=`);
  await page.eval("dev.next('10♠ 6♥ 6♦ 10♦ K♣')");
  await page.tap(195, 300);
  await page.press('tile-wild');
  await page.press('deal');
  await page.until("dev.ui.spots.get('hit')?.off === false");
  await page.again();
  ok('po przeładowaniu wita kurtyna, a ręka czeka', await page.eval('dev.now()') === 'splash' && await page.eval('dev.game.seat.playing'));
}

async function shop({ page, url, ok, shot }) {
  const worn = () => page.eval("import('/js/art/look.js').then(({ look }) => `${look.back} ${look.cloth}`)");
  await page.open(`${url}?go=menu&lang=pl&balance=1500&played=30`);
  await page.press('shop');
  await page.scene('shop');
  await sleep(900);
  await page.press('item-burgundy');
  await sleep(600);
  await shot('sklepik');
  await page.press('tab-back');
  await page.press('item-paws');
  await page.press('buy');
  await page.until('dev.scenes.shop.shown === 700 && !dev.scenes.shop.chips.size');
  ok('sklepik: łapki kupione, a burgund tylko przymierzony', await worn() === 'paws emerald', await worn());
  await page.back();
  await page.scene('menu');
  await page.again();
  ok('kupiony rewers zostaje po otwarciu gry od nowa', await worn() === 'paws emerald', await worn());
}

/** Piksel gry na ekranie, także gdy telefon leży na boku. js: para współrzędnych. */
const pixel = (page, js) => page.eval(`(() => {
  const { unit, turn, canvas } = dev.screen, [x, y] = ${js}.map((v) => v * unit), { left, right, top, bottom } = canvas.getBoundingClientRect();
  return { 0: [left + x, top + y], 90: [left + y, bottom - x], 270: [right - y, top + x] }[turn];
})()`);

async function cellar({ page, url, ok, shot }) {
  const menu = 'dev.scenes.menu', room = 'dev.scenes.cellar';
  await page.open(`${url}?go=menu&lang=pl&balance=4000&played=5`);
  await sleep(700);
  for (const i of [0, 1]) await page.tap(...await pixel(page, `(([x, y]) => [x + 5, y - 2])(${menu}.at.candles[${i}])`));
  await page.until(`${menu}.watch < -0.3`);
  await shot('po ciemku');
  await page.tap(...await pixel(page, `(([x, y]) => [x + 9, y + 2])(${menu}.at.eyes[${menu}.side])`));
  await page.scene('cellar');
  await sleep(700);
  await shot('drugi stół');
  await page.eval("dev.next('10♠ 10♥ 8♦ 10♦')");
  await page.press('all');
  await page.press('deal');
  await page.until(`${room}.phase === 'play'`);
  await page.press('stand');
  await page.until(`${room}.out?.grab === 1`);
  await shot('za drzwi');
  await page.scene('menu');
  ok('drugi stół: ręka jest w teczce, a podsumowania nie ma', await page.eval('dev.game.seat.balance === 0 && dev.game.seat.ledger.hands === 1 && dev.game.seat.session.count === 0'));
}

/**
 * Telefon poleżał chwilę, a potem samo Wstecz, krok po kroku. Safari pomija wpisy w historii dodane bez udziału gracza,
 * a każde nasze zajrzenie na stronę zaciera ślad dotknięcia, więc strona zapisuje drogę sama i czytamy ją dopiero na końcu.
 */
async function retreat({ page, url, ok }) {
  await page.open(`${url}?lang=pl&balance=1000&bet=50&name=`);
  await page.eval("dev.next('10♠ 10♥ 9♦ 7♣')");
  await page.tap(195, 300);
  await page.press('tile-school');
  await page.scene('table');
  await page.press('deal');
  await page.press('sheet');
  await page.until(`!${TABLE}.sheet.moving`); // dopóki wjeżdża, przycisk ucieka spod palca
  await page.press('sheet-back'); // zamknięta przyciskiem sama zdejmuje swój wpis z historii
  await page.press('stand');
  await page.settled();
  await page.press('sheet');
  await page.eval(`(() => { window.road = []; setInterval(() => { const at = ${TABLE}.sheet?.open ? 'sheet' : dev.now(); if (road.at(-1) !== at) road.push(at); }, 40); return true; })()`);
  await sleep(11000);
  for (let i = 0; i < 3; i++) { await page.back(); await sleep(1600); }
  const road = await page.eval('window.road?.join()');
  ok('samo Wstecz po przerwie: ściąga, stół, podsumowanie, menu', road === 'sheet,table,summary,menu', road || 'gra się zamknęła');
  await page.back();
  await sleep(600);
  ok('z menu Wstecz wychodzi z gry', await page.eval('typeof dev') === 'undefined');
}

async function rotation({ page, url, ok, shot }) {
  const fits = async (name, safe = {}) => {
    await sleep(200);
    const bad = await page.eval(`(() => {
      const box = document.getElementById('screen').getBoundingClientRect(), list = [];
      if (box.left > 0 || box.top > 0 || box.right < innerWidth || box.bottom < innerHeight) list.push('płótno nie zakrywa ekranu');
      for (const el of document.querySelectorAll('#controls > *')) { const b = el.getBoundingClientRect(); if (b.left < -4 || b.top < -4 || b.right > innerWidth + 4 || b.bottom > innerHeight + 4) list.push(el.getAttribute('aria-label')); }
      for (const [side, size] of Object.entries(${JSON.stringify({ top: 0, right: 0, bottom: 0, left: 0, ...safe })})) if (Math.abs(dev.screen.safe[side] * dev.screen.unit - size) > 3) list.push('wcięcie ' + side);
      return list; })()`);
    ok(name, !bad.length, bad.join(', '));
  };
  await page.open(`${url}?go=school&lang=pl&balance=2000&bet=100`);
  await page.eval("dev.next('8♠ 6♥ 8♦ 10♦ 8♥ 8♣ 10♠ 9♣ K♥ Q♣ 5♥')");
  await page.press('deal');
  const upright = () => page.eval('dev.screen.portrait && dev.screen.h > dev.screen.w');
  // dotknięcie Bolca trafia w niego tylko wtedy, gdy gra dobrze przelicza obrócony ekran
  const poked = async () => { const before = await page.eval(`${TABLE}.joker.prods`); await page.tap(...await pixel(page, `${TABLE}.face`)); await sleep(60); return await page.eval(`${TABLE}.joker.prods`) !== before; };
  for (const angle of [90, 270]) {
    await page.size(844, 340, { safe: { left: 47, right: 47, bottom: 21 }, angle });
    await fits(`telefon na boku (${angle}) w trakcie rozdawania`, { top: 47, bottom: 47 });
    await page.until(`${TABLE}.phase === 'play' && ${TABLE}.joker.show.value > 0.9`);
    ok(`na boku (${angle}) gra dalej stoi w pionie, a dotknięcia trafiają`, await upright() && await poked());
  }
  await shot('na boku');
  await page.press('split');
  await page.size(390, 844, { safe: { top: 47, bottom: 34 } });
  await fits('obrót w trakcie splitu', { top: 47, bottom: 34 });
  await page.press('split');
  await page.size(320, 460);
  await fits('najmniejszy ekran');
  await shot('najmniejszy');
  await page.size(690, 829);
  await fits('rozłożony telefon');
  await page.size(829, 690, { angle: 90 });
  await fits('rozłożony telefon na boku');
  ok('rozłożony wolno obracać', await page.eval('dev.screen.turn') === 0);
  for (let i = 0; i < 3; i++) await page.press('stand');
  await page.settled();
  await page.until(HONOURED);
  ok('licznik zgadza się z portfelem', true);
}

async function keyboard({ page, url, ok, shot }) {
  await page.open(`${url}?lang=pl&balance=1000&bet=50`);
  await page.key('Enter');
  await page.scene('hello');
  await sleep(400);
  for (const key of ['g', 'm', 'Backspace', 'a', 'l', 'a']) await page.key(key); // g, m i l gdzie indziej są skrótami
  await page.key('Enter');
  await page.scene('menu');
  ok('imię z prawdziwej klawiatury', await page.eval('dev.game.seat.ledger.name') === 'Gala');
  await page.key('2');
  await page.scene('table');
  ok('klawisz 2 to Szkółka', await page.eval(`${TABLE}.school`));
  await page.eval("dev.next('10♠ 9♥ 7♦ 10♦ 4♣')");
  await sleep(500);
  for (const key of ['c', '1', '1', '2']) await page.key(key);
  ok('stawka z klawiatury', await page.eval('dev.game.seat.bet') === 80);
  await page.key(' ');
  await page.until("dev.ui.spots.get('hit')?.off === false");
  await sleep(400);
  await shot('laptop');
  await page.key('t');
  await page.until(`${TABLE}.sheet && !${TABLE}.sheet.moving`);
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: (await field(page, 3, 9))[0], y: (await field(page, 3, 9))[1], button: 'none' });
  await sleep(150);
  ok('mysz czyta ściągę bez klikania', /Masz 11, krupier A: HIT/.test(await page.eval(`${TABLE}.sheet.spoken`)));
  await shot('ściąga na laptopie');
  await page.key('Escape');
  await page.until(`!${TABLE}.sheet`);
  ok('Escape chowa ściągę, a nie stół', await page.eval('dev.now()') === 'table');
  await page.key('h');
  await page.until(`${TABLE}.phase === 'bet' && !${TABLE}.clock.busy && ${HONOURED}`);
  ok('H dobiera na 21, a taki cud to odznaka', await page.eval('dev.game.seat.balance') === 1080 + PREMIUM);
  await page.key('q');
  await page.scene('summary');
  await page.key('Escape');
  await page.scene('menu');
  ok('Q podsumowuje, Escape wychodzi', true);
}

async function offline({ page, url, ok, port }) {
  let server = await serve(port);
  await page.open(`${url}?lang=pl&name=`);
  ok('gra zapisuje się w przeglądarce', /activ/.test(await page.eval('dev.offline(true)')));
  await sleep(300);
  server.kill();
  await new Promise((done) => { server.once('exit', done); });
  await page.load(url); // bez sieci nie ma dev.js, więc klikamy po etykietach
  const label = async (start) => {
    const js = `(() => { const el = [...document.querySelectorAll('#controls > *')].find((it) => !it.disabled && it.getAttribute('aria-label').startsWith('${start}')), b = el?.getBoundingClientRect(); return b && [b.x + b.width / 2, b.y + b.height / 2]; })()`;
    await page.until(js);
    await page.tap(...await page.eval(js));
  };
  await sleep(500);
  await page.tap(195, 300);
  await sleep(1400);
  await label('GRAJ NA ŻYWIOŁ');
  await sleep(1500);
  await label('Rozdaj');
  await sleep(300);
  ok('ręka zagrana bez internetu', JSON.parse(await page.eval("localStorage.getItem('blackjack-save')")).balance !== 1000);
  server = await serve(port);
  await page.open(url);
  ok('sprzątanie', await page.eval('dev.offline(false)'));
  server.kill();
}

/** Gdy coś się popsuje w środku gry, w drugiej karcie albo gra w ogóle nie wstanie. */
async function rescue({ page, url, ok, shot }) {
  const helped = () => page.eval("!document.getElementById('help').hidden");
  await page.open(`${url}?go=wild&lang=pl&balance=1000&bet=50`);
  await page.eval(STAMPED);
  await page.eval(`(() => { dev.next('10♠ 9♥ 10♦ 8♦'); const { table } = dev.scenes; table.settle = () => { delete table.settle; throw new Error('celowy błąd w rozdaniu'); }; return 1; })()`);
  await page.press('deal');
  await page.press('stand');
  await page.until(`!Object.hasOwn(${TABLE}, 'settle') && ${TABLE}.phase === 'bet'`);
  ok('błąd w środku ręki: stół wstaje od nowa, wygrana zostaje', await page.eval(`dev.game.seat.balance === 1050 && ${TABLE}.shown === 1050`));
  await page.press('deal');
  ok('i da się grać dalej', await page.eval('dev.game.seat.played + Number(dev.game.seat.playing)') === 2);
  await page.eval(`(() => { const save = JSON.parse(localStorage.getItem('blackjack-save')); localStorage.setItem('blackjack-save', JSON.stringify({ ...save, balance: 4320, round: null })); dispatchEvent(new Event('focus')); return 1; })()`);
  ok('zapis z drugiej karty wygrywa ze starym', await page.eval(`dev.game.seat.balance === 4320 && ${TABLE}.shown === 4320 && ${TABLE}.phase === 'bet'`));
  await page.eval(`(() => { ${TABLE}.update = () => { throw new Error('celowy błąd stołu'); }; return 1; })()`);
  await page.scene('menu');
  ok('stół, który nie wstaje, nie zabiera menu', !(await helped()));
  await page.send('Network.enable');
  await page.send('Network.setBlockedURLs', { urls: ['*/js/game/deck.js'] });
  await page.load(url);
  await page.until("!document.getElementById('help').hidden");
  await shot('gra nie wstała');
  await page.send('Network.setBlockedURLs', { urls: [] });
  await page.tap(...await page.eval("(() => { const b = document.querySelector('#help button').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()"));
  await sleep(300);
  await page.ready();
  ok('urwane pobieranie: jest wyjaśnienie, a przycisk ratuje sytuację', !(await helped()));
  const { identifier } = await page.send('Page.addScriptToEvaluateOnNewDocument', { source: 'delete Array.prototype.at' });
  await page.load(url);
  await page.until("!document.getElementById('help').hidden");
  ok('za stara przeglądarka: jest wyjaśnienie zamiast ciemnej strony', true);
  await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}

/** Nowa wersja na serwerze takim jak GitHub Pages: wchodzi przy powrocie do menu, a nie dopiero przy następnym otwarciu gry. */
async function update({ page, ok, port }) {
  const copy = mkdtempSync(join(tmpdir(), 'blackjack-copy-')), url = `http://localhost:${port + 1}/`, words = join(copy, 'js/i18n/pl.js');
  for (const path of ['js', 'icons', 'tools/serve.mjs', 'index.html', 'style.css', 'sw.js', 'manifest.webmanifest']) cpSync(join(ROOT, path), join(copy, path), { recursive: true });
  const server = await serve(port + 1, copy, '--live'), title = () => page.eval("import('./js/i18n/index.js').then(({ t }) => t('ui.deal'))");
  try {
    await page.open(`${url}?lang=pl&name=`);
    await page.eval('dev.offline(true)');
    writeFileSync(words, readFileSync(words, 'utf8').replace("deal: 'ROZDAJ'", "deal: 'NOWOŚĆ'"));
    await page.again();
    const before = await title();
    await page.tap(195, 300);
    await page.press('tile-wild');
    await page.scene('table');
    await sleep(7500); // sw.js zagląda na serwer po sześciu sekundach
    ok('w trakcie gry nic się nie zmienia', before === 'ROZDAJ' && await title() === 'ROZDAJ' && await page.eval('dev.now()') === 'table');
    await page.press('exit');
    await page.until("typeof dev === 'object' && dev.now() === 'splash'");
    ok('po wyjściu do menu działa już nowa wersja', await title() === 'NOWOŚĆ');
    await page.eval('dev.offline(false)');
  } finally {
    server.kill();
    rmSync(copy, { recursive: true, force: true });
  }
}

/** Osobno i na końcu, bo przy kilku przeglądarkach naraz mierzyłoby się zajęty procesor, a nie grę. */
async function smooth({ page, url, ok }) {
  await page.open(`${url}?go=menu`);
  await page.scene('menu');
  await sleep(700);
  const frames = await page.eval('new Promise((done) => { let n = 0; const start = performance.now(); (function next() { n++; if (performance.now() - start > 1000) done(n); else requestAnimationFrame(next); })(); })');
  ok(`płynność, ${frames} klatek na sekundę`, frames > 45);
}

/* ---------- przebieg ---------- */

// najdłuższe, czyli stół i Wstecz, idą osobno, a reszta zestawów trwa mniej więcej tyle co one
const PORT = 8031, SETS = [
  ['chrome', Chrome, {}, [table]],
  ['chrome', Chrome, {}, [retreat]],
  ['chrome', Chrome, {}, [visit, thumbs, rotation]],
  ['chrome', Chrome, {}, [cheat, summary]],
  ['chrome', Chrome, { w: 1440, h: 780, touch: false }, [keyboard, shop]],
  ['chrome', Chrome, {}, [offline], PORT + 1],
  ['chrome', Chrome, {}, [rescue]],
  ['chrome', Chrome, {}, [cellar]],
  ['chrome', Chrome, {}, [update], PORT + 2],
  ['safari', Safari, {}, [table]],
  ['safari', Safari, {}, [retreat]],
  ['safari', Safari, {}, [visit, cheat]],
  ['safari', Safari, {}, [cellar]],
  ['safari', Safari, {}, [summary, shop]],
  ['safari', Safari, {}, [update], PORT + 4],
], LAST = [['chrome', Chrome, {}, [smooth]], ['safari', Safari, {}, [smooth]]];
const names = SETS.map(([name]) => name), only = args.filter((arg) => !names.includes(arg));
const wanted = args.length > only.length ? args : process.platform === 'darwin' ? ['chrome', 'safari'] : ['chrome'];
let failed = 0;
process.setMaxListeners(0); // każda przeglądarka i serwer sprzątają po sobie przy wyjściu

async function run([name, Browser, options, checks, port = PORT], index) {
  const page = await Browser.launch(options);
  for (const check of checks) {
    const ok = (what, good, more = '') => {
      if (!good) failed++;
      console.log(`${good ? 'ok ' : 'ŹLE'} ${name} | ${what}${good || !more ? '' : `: ${more}`}`);
    };
    const shot = (title) => shots && page.shot(join(shots, `${name}-${title}.png`));
    try { await check({ page, ok, shot, port, url: `http://localhost:${port}/` }); } catch (error) { ok(check.name, false, error.message); await shot(`blad-${index}`); }
  }
  // to nie błędy gry: ikony szuka strona do sprzątania, a dev.js nie ma prawa wczytać się bez sieci
  const planned = checks.includes(rescue) ? /celowy błąd|ERR_BLOCKED_BY_CLIENT|Failed to fetch|at is not a function/ : /favicon\.ico/;
  const lines = (await page.logs()).filter((line) => !line.includes('favicon.ico') && !planned.test(line) && !(port !== PORT && line.includes('dev.js')));
  if (lines.length) { failed++; console.log(`ŹLE ${name} | konsola:\n  ${lines.join('\n  ')}`); }
  await page.close();
}

const picked = ({ name }) => !only.length || only.includes(name);
const choose = (all) => all.filter(([name]) => wanted.includes(name)).map((set) => set.with(3, set[3].filter(picked))).filter((set) => set[3].length);
const sets = choose(SETS), last = choose(LAST);
if (!sets.length && !last.length) { console.error(`Nie ma takiego sprawdzenia: ${only.join(', ')}`); process.exit(1); }

const main = await serve(PORT);
await Promise.all(sets.map(run));
await Promise.all(last.map(run));
main.kill();
console.log(failed ? `Do poprawy: ${failed}` : 'Wszystko działa.');
process.exit(failed ? 1 : 0);
