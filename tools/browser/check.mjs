/*
 * Gra w prawdziwych przeglądarkach, bez okien i bez ruszania myszy: Chrome (mysz, klawiatura, dotyk, praca bez sieci, awarie)
 * i silnik Safari (Mac).
 *   node tools/browser/check.mjs [chrome] [safari] [nazwa sprawdzenia, np. retreat] [--shots folder]
 * Bez nazw sprawdza wszystko w obu. Zestawy idą równolegle, całość trwa około pół minuty.
 */
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PREMIUM, PRIZES } from '../../js/game/guest.js';
import { Chrome } from './chrome.mjs';
import { sleep } from './page.mjs';
import { Safari } from './safari.mjs';

/** Karta stałego gościa na dziś podbita, więc nie kładzie się na stole w środku sprawdzania. */
const STAMPED = 'dev.game.guest.ledger.sign()';
const BALANCE = 'dev.game.guest.balance';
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

/** Wstęp od bramy do wyboru przy łóżku. Kwestie zamyka się kliknięciem, jak gracz. */
async function intro(page) {
  await page.scene('prologue');
  for (let i = 0; i < 60 && !await page.eval('Boolean(dev.scene.choice)'); i++) { await page.eval('dev.scene.nudge()'); await sleep(500); }
}

/** Pierwsze wejście: wrota, wstęp, imię z klawiatury na ekranie, sala, język i dźwięk. */
async function visit({ page, url, ok, shot }) {
  await page.open(`${url}?lang=pl`);
  ok('witają wrota zamku', await page.eval('dev.now()') === 'gate');
  await sleep(1900);
  await shot('wrota');
  await page.tap(720, 500);
  await sleep(3500);
  await shot('zamieć');
  await intro(page);
  await sleep(400);
  await shot('łóżko');
  await page.press('choice-who');
  for (let i = 0; i < 40 && await page.eval('dev.now()') === 'prologue'; i++) { await page.eval('dev.scene.nudge?.()'); await sleep(400); }
  await page.scene('hello');
  await sleep(900);
  for (const letter of ['o', 'l', 's', 'erase', 'a']) await page.press(`key-${letter}`);
  await shot('imię');
  await page.press('done');
  await page.scene('prologue');
  for (let i = 0; i < 40 && await page.eval("dev.scene.shot !== 'drawStairs'"); i++) { await page.eval('dev.scene.nudge?.()'); await sleep(300); }
  await sleep(1500);
  await shot('schody');
  await page.scene('hall');
  await sleep(1600);
  await shot('worek');
  const { name } = JSON.parse(await page.eval("localStorage.getItem('casino-save')")).ledger;
  ok('imię trafia do księgi gości', name === 'Ola', String(name));
  await sleep(1600);
  await shot('sala');
  ok('dźwięk rusza po pierwszym kliknięciu', await page.eval("import('/js/core/audio.js').then(({ audio }) => audio.ctx?.state)") === 'running');
  await page.press('options');
  await page.press('language');
  ok('język angielski', await page.eval('document.documentElement.lang') === 'en');
  await page.press('language');
  await page.press('option-done');
  for (const mode of ['off', 'all']) {
    await page.eval("dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }))"); // tak samo w obu przeglądarkach
    ok(`klawisz M, dźwięk: ${mode}`, await page.eval("import('/js/core/audio.js').then(({ audio }) => audio.mode)") === mode);
  }
}

/** Ustawienia: suwak łapany myszą, 30 klatek i pełny ekran. */
async function options({ page, url, ok, shot }) {
  await page.load(`${url}?go=hall&name=Ola&lang=pl`);
  await page.ready();
  await sleep(900);
  const prefs = (name) => page.eval(`import('/js/core/prefs.js').then(({ prefs }) => prefs.${name})`);
  const rate = () => page.eval(`new Promise((done) => { const from = performance.now(), seen = new Set(); const look = () => { seen.add(dev.game.time); if (performance.now() - from < 1500) requestAnimationFrame(look); else done(seen.size / 1.5); }; look(); })`);
  await page.press('options');
  await sleep(300);
  await shot('ustawienia');
  await page.tap(...await page.pixel('[dev.game.options.tracks.music[0] + 28, dev.game.options.tracks.music[1] + 10]'));
  ok('suwak muzyki słucha myszy', await prefs('music') === 4);
  const before = await rate();
  await page.press('option-slow');
  const after = await rate();
  ok(`30 klatek z ustawień (${Math.round(before)} → ${Math.round(after)})`, after > 22 && after < 33 && before > after + 8);
  await page.press('option-slow');
  if (await page.eval('Boolean(document.fullscreenEnabled)')) {
    // Chrome bez okna odmawia pełnego ekranu każdej stronie, więc sprawdzamy samą prośbę: czy pada od razu po dotknięciu
    await page.eval("(Element.prototype.requestFullscreen = () => { window.asked = navigator.userActivation.isActive; return Promise.resolve(); }).length");
    await page.press('option-full');
    await sleep(200);
    ok('prośba o pełny ekran', await page.eval('window.asked === true'));
  }
  await page.press('option-done');
  await sleep(200);
  ok('panel się zamyka', await page.eval("!dev.game.options.open && dev.now() === 'hall'"));
}

/** Mysz w sali: wszystko, co da się kliknąć, świeci pod kursorem i gaśnie, gdy kursor odjedzie. */
async function hover({ page, url, ok, shot }) {
  await page.open(`${url}?go=hall&lang=pl&name=Ola`);
  await sleep(900);
  for (const spot of ['blackjack', 'roulette', 'baccarat', 'holdem', 'bandit', 'fortune', 'craps', 'bar', 'folder', 'shop']) {
    await page.move(...await page.spot(spot));
    await sleep(320);
    ok(`pod myszą świeci: ${spot}`, await page.eval(`dev.scene.hot === '${spot}' && dev.scene.warm['${spot}'] === 1`));
    if (spot === 'roulette' || spot === 'bar') await shot(`mysz-${spot}`);
  }
  await page.move(...await page.pixel('[dev.scene.at.tables.holdem.x - 3, dev.scene.at.floor + 25]'));
  await sleep(320);
  ok('a obok niczego nie świeci', await page.eval('Object.values(dev.scene.warm).every((heat) => !heat)'));
  await page.press('bar');
  await sleep(1900);
  ok('bar otwarty', await page.eval("dev.now() === 'bar' && dev.game.guest.ledger.knocks === 1"));
  await page.press('drink-shield');
  await page.press('order');
  await sleep(3200);
  ok('napój wypity i zapłacony', await page.eval("dev.game.guest.bar.drink?.id === 'shield' && dev.game.guest.balance") === 750);
  await page.press('gossip');
  await sleep(900);
  ok('barman plotkuje', await page.eval('dev.game.guest.bar.told === 1 && Boolean(dev.scene.murmur.text)'));
  await shot('bar');
}

async function blackjack({ page, url, ok, shot }) {
  await page.open(`${url}?go=blackjack&hints=1&lang=pl&balance=1000&bet=50&played=18`);
  await page.eval("dev.next('8♠ 6♥ 8♦ 10♦ 3♥ K♣ 10♥ 9♠ 5♣', '10♠ A♥ 9♦ 7♣', 'A♠ 9♥ K♦ 7♣')");
  let purse = 1000 + PRIZES[0];
  const paid = async (what) => { const now = await page.eval(BALANCE); ok(what, now === purse, `w portfelu ${now}, a miało być ${purse}`); };
  await sleep(900);
  await shot('karta gościa');
  await page.press('visit');
  await page.settled();
  await paid('karta gościa: pieczątka i monety');
  await page.press('deal');
  await page.press('split');
  await page.press('double');
  await sleep(300);
  await shot('blackjack');
  await page.press('hit');
  await page.settled();
  purse += PREMIUM - 50; // dobieranie do 18 kończy się odznaką z palcem
  await paid('split, double i hit');
  await page.press('deal');
  await page.press('decline');
  await page.press('stand');
  await page.settled();
  purse += 50;
  await paid('bez ubezpieczenia, wygrana');
  await page.press('deal');
  await page.settled();
  purse += 75 + PREMIUM;
  await paid('blackjack płaci 3 do 2, a pierwszy to też odznaka z premią');
  await page.press('ticket');
  await sleep(700);
  const fields = await page.eval(`(() => { const { x, y, fields } = dev.scene.paper, u = dev.screen.unit, box = dev.screen.canvas.getBoundingClientRect(); return fields.map(([fx, fy, w, h]) => [box.x + (x + fx) * u, box.y + (y + fy) * u, w * u, h * u]); })()`);
  for (const [x, y, w, h] of fields) for (const row of [0.15, 0.39, 0.63, 0.87]) await page.swipe(x + 2, y + h * row, x + w - 2, y + h * row);
  await page.until('dev.scene.paper.complete');
  await shot('zdrapka');
  purse += await page.eval('dev.scene.paper.ticket.total');
  await page.press('take');
  await page.until('!dev.scene.paper');
  await paid('zdrapka zdrapana kursorem i wypłacona');
}

async function roulette({ page, url, ok, shot }) {
  await page.open(`${url}?go=roulette&hints=1&lang=pl&balance=1000`);
  await page.eval(`(${STAMPED}, dev.go('roulette'), dev.next('17', '0'))`);
  const start = await page.eval(BALANCE), bets = () => page.eval('JSON.stringify(Object.entries(dev.scene.seat.bets).sort())'), line = (spot) => page.pixel(`dev.scene.centre('${spot}')`);
  await sleep(700);
  await page.press('chip-50');
  await page.press('red');
  await page.press('chip-10');
  await page.press('n17');
  await page.tap(...await line('split-17-20'));
  await page.tap(...await line('corner-16-17-19-20'));
  ok('żetony na numerze, na linii i na rogu', await bets() === JSON.stringify([['corner-16-17-19-20', 10], ['n17', 10], ['red', 50], ['split-17-20', 10]]), await bets());
  await page.press('undo');
  await page.press('more');
  await sleep(1200);
  await shot('ruletka');
  ok('cofnięcie i podwojenie', await bets() === JSON.stringify([['n17', 20], ['red', 100], ['split-17-20', 20]]), await bets());
  await page.press('deal');
  await sleep(2500);
  await shot('ruletka w ruchu');
  await page.settled();
  ok('17 płaci 35 do 1, a linia 17 do 1, do tego odznaka', await page.eval(BALANCE) === start - 140 + 720 + 360 + PREMIUM, String(await page.eval(BALANCE)));
  await page.press('more');
  await page.press('deal');
  await page.settled();
  ok('powtórzone zakłady przegrywają na zerze', await page.eval(BALANCE) === start - 280 + 1080 + PREMIUM);
}

async function baccarat({ page, url, ok, shot }) {
  await page.open(`${url}?go=baccarat&hints=1&lang=pl&balance=1000`);
  await page.eval(`(${STAMPED}, dev.go('baccarat'), dev.next('2♠ 7♥ 3♦ K♣ 9♥ 5♦', '9♠ 9♥ K♦ K♣'))`);
  const start = await page.eval(BALANCE);
  await sleep(700);
  await page.press('chip-100');
  await page.press('banker');
  await page.press('deal');
  await sleep(2600);
  await shot('bakarat');
  await page.settled();
  ok('bank wygrywa i oddaje 5% prowizji', await page.eval(BALANCE) === start + 95, String(await page.eval(BALANCE) - start));
  await page.press('player');
  await page.press('deal');
  await page.settled();
  ok('remis oddaje zakład', await page.eval(BALANCE) === start + 95);
}

async function holdem({ page, url, ok, shot }) {
  await page.open(`${url}?go=holdem&hints=1&lang=pl&balance=1000&bet=50`);
  await page.eval(`(${STAMPED}, dev.go('holdem'), dev.next('A♠ A♥ K♦ K♣ 2♠ 7♥ 9♦ J♣ 4♠', '2♥ 7♣ K♦ K♣ 3♠ 8♥ 9♦ J♣ 4♠'))`);
  const start = await page.eval(BALANCE);
  await sleep(700);
  await page.press('deal');
  await page.until("dev.scene.phase === 'play'");
  await sleep(900);
  await shot('holdem');
  const [win] = [await page.eval('dev.scene.seat.advice.win')];
  ok('szanse po flopie policzone', win > 0.5 && win < 1, String(win));
  await page.press('call');
  await page.settled();
  ok('para asów wygrywa ante i CALL', await page.eval(BALANCE) === start + 150, String(await page.eval(BALANCE) - start));
  await page.press('deal');
  await page.press('fold');
  await page.settled();
  ok('PAS kosztuje samo ante', await page.eval(BALANCE) === start + 100);
}

async function bandit({ page, url, ok, shot }) {
  await page.open(`${url}?go=bandit&hints=1&lang=pl&balance=1000&bet=50`);
  await page.eval(`(${STAMPED}, dev.go('bandit'), dev.next('goblet', 'web'))`);
  const start = await page.eval(BALANCE);
  await sleep(700);
  await page.press('arm');
  await sleep(500);
  await shot('bandyta w ruchu');
  await page.settled();
  await shot('bandyta');
  const { pay, times } = await page.eval('dev.scene.seat.last');
  ok('ramię kręci bębnami, a trzy puchary płacą', times >= 3 && pay === times * 50 && await page.eval(BALANCE) === start - 50 + pay, `${times}, ${await page.eval(BALANCE) - start}`);
  const before = await page.eval(BALANCE);
  await page.press('deal');
  await page.settled();
  ok('przycisk robi to samo co ramię', await page.eval(BALANCE) === before + await page.eval('dev.scene.seat.last.net'));
}

async function fortune({ page, url, ok, shot }) {
  await page.open(`${url}?go=fortune&hints=1&lang=pl&balance=1000`);
  await page.eval(`(${STAMPED}, dev.go('fortune'), dev.next('n5', 'dragon'))`);
  const start = await page.eval(BALANCE);
  await sleep(700);
  await page.press('chip-10');
  await page.press('n5');
  await page.press('deal');
  await sleep(2500);
  await shot('koło w ruchu');
  await page.settled();
  ok('piątka płaci 5 do 1', await page.eval(BALANCE) === start + 50, String(await page.eval(BALANCE) - start));
  await page.press('dragon');
  await page.press('deal');
  await page.until("dev.scene.phase === 'dragon'", 20000);
  await sleep(500);
  await shot('smok');
  // karta zamknięta przy smoku: po powrocie śpi dalej
  await page.again();
  const before = await page.eval(BALANCE);
  await page.until("dev.scene.phase === 'dragon'", 20000);
  await page.press('leave');
  await page.settled();
  ok('przerwana przygoda czeka po odświeżeniu strony i płaci', await page.eval(BALANCE) === before + 10 + 160, String(await page.eval(BALANCE) - before));
}

async function craps({ page, url, ok, shot }) {
  await page.open(`${url}?go=craps&hints=1&lang=pl&balance=1000`);
  await page.eval(`(${STAMPED}, dev.go('craps'), dev.next('4-2'))`);
  await sleep(700);
  await page.press('pass');
  await page.press('deal');
  await sleep(700);
  await shot('kostki w locie');
  await page.until("dev.scene.phase === 'point'", 20000);
  await page.press('odds');
  await sleep(500);
  await shot('kości, punkt');
  // karta zamknięta przy punkcie: po powrocie dokładka dalej leży
  await page.again();
  await page.until("dev.scene.phase === 'point'", 20000);
  ok('przerwana runda czeka z punktem i żetonami', await page.eval('dev.scene.point === 6 && dev.scene.seat.bets.odds === 10'));
  await page.eval("dev.next('3-3')");
  await page.press('deal');
  await page.settled();
  ok('punkt płaci linię 1 do 1, a dokładkę 6 do 5', await page.eval('dev.scene.seat.last.net') === 22, String(await page.eval('dev.scene.seat.last.net')));
}

/** Ściąga przy każdym stole i przełącznik podpowiedzi. */
async function cheat({ page, url, ok, shot }) {
  for (const game of ['roulette', 'baccarat', 'holdem', 'bandit', 'fortune', 'craps', 'blackjack']) {
    await page.open(`${url}?go=${game}&hints=0&lang=pl&balance=1000&bet=50`);
    await sleep(500);
    await page.press('sheet');
    await page.until('dev.scene.sheet && !dev.scene.sheet.moving');
    await shot(`ściąga-${game}`);
    await page.press('sheet-close');
    await page.until('!dev.scene.sheet');
    ok(`ściąga bez podpowiedzi: ${game}`, await page.eval(`dev.now() === '${game}' && !dev.scene.hints`));
  }
  await page.press('hints');
  ok('przełącznik podpowiedzi działa od razu', await page.eval('dev.scene.hints'));
  await page.eval("dev.next('10♠ 10♥ 6♦ 7♣ 5♣')");
  await page.press('deal');
  await page.until("dev.scene.phase === 'play'");
  await page.press('sheet');
  await page.until('dev.scene.sheet && !dev.scene.sheet.moving');
  const read = () => page.eval('dev.scene.sheet.spoken');
  ok('ściąga pokazuje rękę ze stołu', /Masz 16, krupier 10: HIT/.test(await read()), await read());
  await page.back();
  await page.until('!dev.scene.sheet');
  ok('Wstecz chowa ściągę, a nie stół', await page.eval("dev.now() === 'blackjack' && dev.scene.phase === 'play'"));
  await page.press('hit');
  await page.settled();
  await page.back();
  await page.scene('summary');
  ok('drugie Wstecz odchodzi od stołu', true);
}

async function papers({ page, url, ok, shot }) {
  await page.open(`${url}?go=blackjack&lang=pl&balance=5000&bet=100`);
  await page.eval(STAMPED);
  // piętnaście szybkich rąk, żeby było co przewijać
  await page.eval("(() => { const seat = dev.game.seat('blackjack'); for (let i = 0; i < 15; i++) { seat.deal(); if (seat.round.phase === 'insurance') seat.insure(false); while (seat.playing) seat.act(i % 4 ? seat.advice.best : 'hit'); } dev.go('blackjack'); })()");
  await page.press('sum');
  await page.scene('summary');
  await page.until('dev.scene.stamped');
  await sleep(700);
  await shot('podsumowanie');
  const list = await page.pixel('[dev.screen.w * 0.7, dev.screen.h * 0.5]');
  await page.swipe(...list, list[0], list[1] - 200);
  await sleep(500);
  ok('lista jedzie za kursorem', await page.eval('dev.scene.scroll') > 30);
  await page.back();
  await page.scene('hall');
  ok('Wstecz wraca do sali, a nie zamyka gry', !(await page.eval('history.state?.depth')));
  await page.press('folder');
  await page.scene('folder');
  await sleep(1200);
  await shot('księga gości');
  ok('księga gości zna te ręce', await page.eval('dev.game.guest.ledger.games.blackjack.hands ?? dev.game.guest.ledger.hands') === 15);
}

async function shop({ page, url, ok, shot }) {
  const worn = () => page.eval("import('/js/art/look.js').then(({ look }) => `${look.back} ${look.cloth}`)");
  await page.open(`${url}?go=hall&lang=pl&balance=1500&played=30`);
  await page.press('shop');
  await page.scene('shop');
  await sleep(900);
  await page.press('item-burgundy');
  await sleep(600);
  await shot('sklepik');
  await page.press('tab-back');
  await page.press('item-paws');
  await page.press('buy');
  await page.until('dev.scene.shown === 700 && !dev.scene.chips.size');
  ok('sklepik: łapki kupione, a burgund tylko przymierzony', await worn() === 'paws emerald', await worn());
  await page.back();
  await page.scene('hall');
  await page.again();
  ok('kupiony rewers zostaje po otwarciu gry od nowa', await worn() === 'paws emerald', await worn());
}

async function crypt({ page, url, ok, shot }) {
  await page.open(`${url}?go=hall&lang=pl&balance=4000&played=5`);
  await sleep(700);
  for (const i of [0, 1]) await page.tap(...await page.pixel(`(([x, y]) => [x + 5, y - 2])(dev.scene.at.torches[${i}])`));
  await page.tap(...await page.pixel('(([x, y]) => [x + 37, y + 16])(dev.scene.at.ring)'));
  await page.press('fire');
  await page.until('dev.scene.eyes?.age > 0.4');
  await shot('po ciemku');
  await page.press('fire');
  await page.scene('crypt');
  await page.until('dev.scene.lit');
  await sleep(500);
  await shot('na dole');
  await page.press('deep-blackjack');
  await page.scene('deep-blackjack');
  await page.eval("dev.next('10♠ 10♥ 8♦ 10♦')");
  await sleep(600);
  for (let i = 0; i < 3; i++) if (await page.eval("dev.ui.spots.get('chip-1000')?.off === false")) await page.press('chip-1000');
  await page.press('deal');
  await page.until("dev.scene.phase === 'play'");
  await shot('na dole przy stole');
  await page.press('stand');
  await page.until("dev.scene.phase !== 'busy' || dev.now() === 'hall'", 20000);
  ok('przegrana schodzi z tego samego portfela', await page.eval(BALANCE) < 4000 && await page.eval("dev.game.seat('blackjack').session.count") === 0);
  await page.eval("dev.set({ balance: 1000 }), dev.next('9♠ 9♥'), dev.go('deep-flames')");
  await sleep(900);
  await page.press('deal');
  await page.until("dev.scene.phase === 'choose'");
  await shot('przy znaku');
  await page.press('up');
  await page.until('dev.scene.paper?.age > 1', 12000);
  await shot('umowa');
  await page.press('sign');
  ok('jest za co wyjść', await page.eval(BALANCE) === 10000);
}

/** Schody w sali, klucz, wieża i jedno rozdanie przy tamtejszym stole. */
async function tower({ page, url, ok, shot }) {
  await page.open(`${url}?go=hall&lang=pl&balance=40000`);
  await sleep(700);
  await page.press('tower');
  await sleep(400);
  await shot('klucz');
  await page.press('offer-buy');
  ok('klucz kosztuje raz i zostaje w zapisie', await page.eval(BALANCE) === 10000 && await page.eval('dev.game.guest.key'));
  await page.scene('glimpse');
  await page.until("dev.scene.shot === 'drawWindow' && dev.scene.dark === 0 && dev.scene.u > 0.4", 15000);
  await shot('po drodze na wieżę');
  await page.press('skip');
  await page.scene('tower');
  await sleep(3600);
  await shot('na wieży');
  await page.press('tower-blackjack');
  await page.scene('tower-blackjack');
  await page.eval("dev.next('10♠ 10♥ 8♦ 10♦')");
  await sleep(600);
  await page.press('deal');
  await page.until("dev.scene.phase === 'play'");
  await shot('przy stole na wieży');
  await page.press('stand');
  await page.until("dev.scene.phase !== 'busy'", 20000);
  ok('najniższa stawka na wieży to 500', await page.eval("dev.game.seat('blackjack', 'tower').session.net") === -500);
  await page.eval('dev.game.guest.sign()'); // żeby karta stałego gościa nie wyszła w połowie
  await page.eval("dev.go('tower-oracle')");
  await page.eval("dev.next('K♠ 7♦ K♥ 3♣ 9♠ K♦ 2♥ 2♣')");
  await sleep(900);
  await page.press('deal');
  await page.until("dev.scene.phase === 'choose'");
  await page.press('card-0');
  await page.press('card-2');
  await sleep(300);
  await shot('u wyroczni');
  await page.press('draw');
  await page.until("dev.scene.phase !== 'busy'", 20000);
  ok('full u wyroczni płaci dziewięć stawek', await page.eval("dev.game.seat('oracle', 'tower').session.net") === 4000);
  await page.press('exit');
  await page.scene('summary');
  await sleep(1500);
  await page.eval('dev.scene.exit()');
  await page.scene('tower');
  await page.press('exit');
  await page.scene('hall');
}

/** Drzwi na dwór i wszystko, co za nimi. Wystarczy, że każdy rozdział się rysuje, a po powrocie zgadza się portfel. */
async function outside({ page, url, ok, shot }) {
  const nudge = async (until, tries = 90) => { for (let i = 0; i < tries && !await page.eval(until); i++) { await page.eval('dev.scene.nudge?.()'); await sleep(250); } };
  await page.open(`${url}?go=hall&lang=pl&balance=12000&name=Ola`);
  await sleep(900);
  await page.press('exit');
  await sleep(300);
  await shot('tabliczka');
  await page.press('exit-go');
  await page.scene('porch');
  await nudge('Boolean(dev.scene.choice)');
  await sleep(500);
  await page.press('choice-leave');
  await nudge('Boolean(dev.scene.choice)');
  await sleep(500);
  await shot('rachunek');
  await page.press('choice-pay');
  await nudge("dev.now() === 'epilogue'");
  await page.scene('epilogue');
  await sleep(6500);
  await shot('marsz');
  for (let part = 1; part < 6; part++) {
    await page.press('skip');
    await page.until(`dev.scene.part === ${part}`);
    await sleep([0, 5200, 9000, 5000, 2600, 2000][part]);
    await shot(`rozdział ${part}`);
  }
  await page.scene('hall');
  ok('po powrocie w portfelu jest tyle, ile było', await page.eval(BALANCE) === 12000 && await page.eval('dev.game.guest.story.exits') === 1);
}

/**
 * Telefon poleżał chwilę, a potem samo Wstecz, krok po kroku. Safari pomija wpisy w historii dodane bez udziału gracza,
 * a każde nasze zajrzenie na stronę zaciera ślad dotknięcia, więc strona zapisuje drogę sama i czytamy ją dopiero na końcu.
 */
async function retreat({ page, url, ok }) {
  await page.open(`${url}?lang=pl&balance=1000&bet=50&name=`);
  await page.eval("dev.next('10♠ 10♥ 9♦ 7♣')");
  await sleep(300);
  await page.tap(420, 200);
  await page.scene('hall');
  await page.press('blackjack');
  await page.scene('blackjack');
  await page.press('deal');
  await page.press('sheet');
  await page.until('!dev.scene.sheet.moving'); // dopóki wjeżdża, przycisk ucieka spod palca
  await page.press('sheet-close'); // zamknięta przyciskiem sama zdejmuje swój wpis z historii
  await page.press('stand');
  await page.settled();
  await page.press('sheet');
  await page.eval("(() => { window.road = []; setInterval(() => { const at = dev.scene.sheet?.open ? 'sheet' : dev.now(); if (road.at(-1) !== at) road.push(at); }, 40); return true; })()");
  await sleep(11000);
  for (let i = 0; i < 3; i++) { await page.back(); await sleep(1600); }
  const road = await page.eval('window.road?.join()');
  ok('samo Wstecz po przerwie: ściąga, stół, podsumowanie, sala', road === 'sheet,blackjack,summary,hall', road || 'gra się zamknęła');
  await page.back();
  await sleep(600);
  ok('z sali Wstecz wychodzi z gry', await page.eval('typeof dev') === 'undefined');
}

/** Telefon: wcięcia, granie na boku i trzymanie pionowo, gdy gra leży na boku sama. */
async function phone({ page, url, ok, shot }) {
  const fits = async (name) => {
    await sleep(250);
    const bad = await page.eval(`(() => {
      const box = document.getElementById('screen').getBoundingClientRect(), list = [];
      const wide = dev.screen.w === 620; // najszersza sala: po bokach zostaje cienka ciemna rama
      if ((!wide && (box.left > 0 || box.right < innerWidth)) || box.top > 0 || box.bottom < innerHeight) list.push('płótno nie zakrywa ekranu');
      for (const el of document.querySelectorAll('#controls > *')) { const b = el.getBoundingClientRect(); if (b.left < -4 || b.top < -4 || b.right > innerWidth + 4 || b.bottom > innerHeight + 4) list.push(el.getAttribute('aria-label')); }
      return list; })()`);
    ok(name, !bad.length, bad.join(', '));
  };
  await page.open(`${url}?go=blackjack&hints=1&lang=pl&balance=2000&bet=100`);
  await page.eval(STAMPED);
  await page.eval("dev.next('10♠ 9♥ 10♦ 8♦')");
  await page.size(844, 340, { dpr: 3, safe: { left: 47, right: 47, bottom: 21 }, angle: 90 });
  await fits('telefon na boku');
  const ten = await page.spot('chip-10');
  await sleep(500);
  await page.tap(...ten);
  await page.together(ten, await page.spot('chip-100'));
  await sleep(900);
  ok('dwa kciuki naraz to dwa żetony', await page.eval('dev.scene.seat.bet') === 220, String(await page.eval('dev.scene.seat.bet')));
  await shot('telefon na boku');
  await page.size(390, 664, { dpr: 3, safe: { top: 47, bottom: 34 } });
  await fits('telefon pionowo: gra leży na boku');
  ok('i dalej jest pozioma', await page.eval('dev.screen.turn === 270 && dev.screen.w > dev.screen.h'));
  await page.press('deal');
  await page.press('stand');
  await page.settled();
  ok('a dotknięcia trafiają', await page.eval(BALANCE) === 2220);
  await shot('telefon pionowo');
  for (const game of ['roulette', 'baccarat', 'holdem', 'bandit', 'fortune', 'craps', 'hall']) {
    await page.eval(`dev.go('${game}')`);
    await fits(`telefon pionowo: ${game}`);
    await sleep(700);
    await shot(`telefon-${game}`);
  }
}

async function keyboard({ page, url, ok }) {
  await page.open(`${url}?lang=pl&balance=1000&bet=50`);
  await sleep(300);
  await page.key('Enter');
  await page.scene('prologue');
  await sleep(700);
  await page.key('Escape');
  await page.scene('hello');
  await sleep(900);
  for (const key of ['g', 'm', 'Backspace', 'a', 'l', 'a']) await page.key(key); // g, m i l gdzie indziej są skrótami
  await page.key('Enter');
  await page.scene('hall');
  ok('imię z prawdziwej klawiatury', await page.eval('dev.game.guest.ledger.name') === 'Gala');
  await page.until("dev.ui.spots.get('blackjack')?.off === false");
  await page.key('1');
  await page.scene('blackjack');
  await page.eval("dev.next('10♠ 9♥ 7♦ 10♦ 4♣')");
  await sleep(500);
  for (const key of ['c', '1', '1', '2']) await page.key(key);
  ok('stawka z klawiatury', await page.eval('dev.scene.seat.bet') === 80, String(await page.eval('dev.scene.seat.bet')));
  await page.key('w');
  ok('W przełącza podpowiedzi', !(await page.eval('dev.scene.hints')));
  await page.key('w');
  await page.key(' ');
  await page.until("dev.ui.spots.get('hit')?.off === false");
  await page.key('t');
  await page.until('dev.scene.sheet && !dev.scene.sheet.moving');
  const field = await page.eval('(() => { const { card, rows, cw, rh, label } = dev.scene.sheet.at; return [card[0] + rows[3].x + label + cw * 9.5, card[1] + rows[3].y + rh / 2]; })()');
  await page.move(...await page.pixel(JSON.stringify(field)));
  await sleep(150);
  ok('mysz czyta ściągę bez klikania', /Masz 11, krupier A: HIT/.test(await page.eval('dev.scene.sheet.spoken')));
  await page.key('Escape');
  await page.until('!dev.scene.sheet');
  ok('Escape chowa ściągę, a nie stół', await page.eval('dev.now()') === 'blackjack');
  await page.key('h');
  await page.settled();
  ok('H dobiera na 21, a taki cud to odznaka', await page.eval(BALANCE) === 1080 + PREMIUM, String(await page.eval(BALANCE)));
  await page.key('q');
  await page.scene('summary');
  await page.key('Escape');
  await page.scene('hall');
  ok('Q podsumowuje, Escape wychodzi', true);
  await page.key('2');
  await page.scene('roulette');
  await sleep(500);
  await page.key('Enter'); // karta stałego gościa, bo to już drugie siadanie
  await page.settled();
  ok('2 to ruletka, a Enter przybija pieczątkę', await page.eval('dev.game.guest.ledger.visits') === 1);
  await page.eval("dev.scene.put('red')");
  await sleep(500);
  await page.key('Enter');
  await page.until('dev.scene.seat.session.count === 1');
  await page.settled();
  await sleep(500);
  await page.key('Enter');
  await sleep(300);
  ok('Enter kładzie to samo, co ostatnio', await page.eval('dev.scene.seat.bets.red > 0 && dev.scene.seat.session.count === 1'));
  await page.key('Enter');
  await page.until('dev.scene.seat.session.count === 2');
  ok('a następny Enter kręci kołem', true);
  await page.settled();
  await page.key('Escape');
  await page.scene('summary');
  await page.key('Escape');
  await page.scene('hall');
  await page.eval("dev.game.go('bandit')");
  await page.scene('bandit');
  await sleep(700);
  await page.hold('Enter', 9000);
  const pulls = await page.eval('dev.scene.seat.session.count');
  ok('trzymany Enter kręci bandytą raz za razem', pulls >= 3, `${pulls} razy w 9 s`);
  await page.settled();
  ok('a puszczony przestaje', await page.eval('dev.scene.seat.session.count') === pulls);
}

/** Zapis do pliku i z powrotem. Okna systemu nie da się kliknąć, więc plik przechodzi z rąk do rąk na stronie, ale reszta drogi jest prawdziwa. */
async function savefile({ page, url, ok }) {
  await page.open(`${url}?lang=pl&balance=4321&name=ola`);
  await page.eval(`(() => {
    const make = URL.createObjectURL.bind(URL), press = HTMLElement.prototype.click;
    URL.createObjectURL = (blob) => { window.kept = blob; return make(blob); };
    HTMLAnchorElement.prototype.click = function () { window.keptAs = this.download; };
    HTMLInputElement.prototype.click = function () {
      if (this.type !== 'file') { press.call(this); return; }
      const box = new DataTransfer();
      box.items.add(new File([window.kept], window.keptAs));
      this.files = box.files;
      this.dispatchEvent(new Event('change'));
    };
  })()`);
  await page.eval("dev.game.go('folder')");
  await page.scene('folder');
  await sleep(1800);
  const spot = async (id) => { await page.eval(`dev.scene.wheel((dev.scene.spots.find((it) => it.id === '${id}').box[1] - dev.scene.scroll - 60) / 0.4)`); await page.until('!dev.scene.moving'); await sleep(200); await page.press(id); await sleep(400); };
  await spot('save');
  ok('zapis wychodzi do pliku', /^candlelight-ola-.*\.candle$/.test(await page.eval('window.keptAs')) && await page.eval('window.kept.size > 100'));
  await page.eval("[dev.game.guest.forget(), dev.game.house.renew(), dev.game.go('folder')].length");
  await sleep(1500);
  await page.scene('folder');
  await sleep(1500);
  await spot('load');
  await page.until('dev.scene.found');
  await sleep(900);
  await page.press('load');
  await page.scene('hall');
  ok('i wraca z pliku po skasowaniu gry', await page.eval('dev.game.guest.balance === 4321 && dev.game.guest.ledger.name === "Ola"'));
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
  await page.tap(720, 500);
  await sleep(4200);
  await label(await page.eval("import('./js/i18n/index.js').then(({ t }) => t('hall.enterLabel', { game: t('games.blackjack') }))"));
  await sleep(2000);
  await label('Rozdaj');
  await sleep(300);
  ok('rozdanie bez internetu', JSON.parse(await page.eval("localStorage.getItem('casino-save')")).balance !== 1000);
  server = await serve(port);
  await page.open(url);
  ok('sprzątanie', await page.eval('dev.offline(false)'));
  server.kill();
}

/** Gdy coś się popsuje w środku gry, w drugiej karcie albo gra w ogóle nie wstanie. */
async function rescue({ page, url, ok, shot }) {
  const helped = () => page.eval("!document.getElementById('help').hidden");
  await page.open(`${url}?go=blackjack&hints=0&lang=pl&balance=1000&bet=50`);
  await page.eval(STAMPED);
  await page.eval("(() => { dev.next('10♠ 9♥ 10♦ 8♦'); const { scene } = dev; scene.settle = () => { delete scene.settle; throw new Error('celowy błąd w rozdaniu'); }; return 1; })()");
  await page.press('deal');
  await page.press('stand');
  await page.until("!Object.hasOwn(dev.scene, 'settle') && dev.scene.phase === 'bet'");
  ok('błąd w środku ręki: stół wstaje od nowa, wygrana zostaje', await page.eval(`${BALANCE} === 1050 && dev.scene.shown === 1050`));
  await page.press('deal');
  ok('i da się grać dalej', await page.eval('dev.game.guest.played + Number(dev.scene.seat.playing)') === 2);
  await page.eval("(() => { const save = JSON.parse(localStorage.getItem('casino-save')); localStorage.setItem('casino-save', JSON.stringify({ ...save, balance: 4320, tables: null })); dispatchEvent(new Event('focus')); return 1; })()");
  ok('zapis z drugiej karty wygrywa ze starym', await page.eval(`${BALANCE} === 4320 && dev.scene.shown === 4320 && dev.scene.phase === 'bet'`));
  await page.eval("(() => { dev.scene.update = () => { throw new Error('celowy błąd stołu'); }; return 1; })()");
  await page.scene('hall');
  ok('stół, który nie wstaje, nie zabiera sali', !(await helped()));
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

/** Nowa wersja na serwerze takim jak GitHub Pages: wchodzi przy powrocie do sali, a nie dopiero przy następnym otwarciu gry. */
async function update({ page, ok, port }) {
  const copy = mkdtempSync(join(tmpdir(), 'casino-copy-')), url = `http://localhost:${port + 1}/`, words = join(copy, 'js/i18n/pl.js');
  for (const path of ['js', 'icons', 'tools/serve.mjs', 'index.html', 'style.css', 'sw.js', 'manifest.webmanifest']) cpSync(join(ROOT, path), join(copy, path), { recursive: true });
  const server = await serve(port + 1, copy, '--live'), title = () => page.eval("import('./js/i18n/index.js').then(({ t }) => t('ui.deal'))");
  try {
    await page.open(`${url}?lang=pl&name=`);
    await page.eval('dev.offline(true)');
    writeFileSync(words, readFileSync(words, 'utf8').replace("deal: 'ROZDAJ'", "deal: 'NOWOŚĆ'"));
    await page.again();
    const before = await title();
    await sleep(300);
    await page.tap(720, 500);
    await page.scene('hall');
    await page.press('blackjack');
    await page.scene('blackjack');
    await sleep(7500); // sw.js zagląda na serwer po sześciu sekundach
    ok('w trakcie gry nic się nie zmienia', before === 'ROZDAJ' && await title() === 'ROZDAJ' && await page.eval('dev.now()') === 'blackjack');
    await page.press('exit');
    await page.until("typeof dev === 'object' && dev.now() === 'gate'");
    ok('po wyjściu do sali działa już nowa wersja', await title() === 'NOWOŚĆ');
    await page.eval('dev.offline(false)');
  } finally {
    server.kill();
    rmSync(copy, { recursive: true, force: true });
  }
}

/** Osobno i na końcu, bo przy kilku przeglądarkach naraz mierzyłoby się zajęty procesor, a nie grę. */
async function smooth({ page, url, ok }) {
  for (const scene of ['hall', 'roulette']) {
    await page.open(`${url}?go=${scene}`);
    await page.scene(scene);
    await sleep(700);
    const frames = await page.eval('new Promise((done) => { let n = 0; const start = performance.now(); (function next() { n++; if (performance.now() - start > 1000) done(n); else requestAnimationFrame(next); })(); })');
    ok(`płynność, ${scene}: ${frames} klatek na sekundę`, frames > 45);
  }
}

/* ---------- przebieg ---------- */

const PHONE = { w: 844, h: 390, dpr: 3, touch: true };
// najdłuższe idą osobno, a reszta zestawów trwa mniej więcej tyle co one
const PORT = 8032, SETS = [
  ['chrome', Chrome, {}, [visit, shop]],
  ['chrome', Chrome, {}, [hover, papers]],
  ['chrome', Chrome, {}, [blackjack]],
  ['chrome', Chrome, {}, [roulette]],
  ['chrome', Chrome, {}, [baccarat, holdem]],
  ['chrome', Chrome, {}, [bandit, fortune, craps]],
  ['chrome', Chrome, {}, [cheat]],
  ['chrome', Chrome, {}, [keyboard]],
  ['chrome', Chrome, {}, [savefile, options, crypt, tower]],
  ['chrome', Chrome, PHONE, [phone]],
  ['chrome', Chrome, PHONE, [retreat]],
  ['chrome', Chrome, {}, [offline], PORT + 1],
  ['chrome', Chrome, {}, [rescue, outside]],
  ['chrome', Chrome, {}, [update], PORT + 2],
  ['safari', Safari, {}, [visit, shop]],
  ['safari', Safari, {}, [blackjack]],
  ['safari', Safari, {}, [roulette, baccarat]],
  ['safari', Safari, {}, [holdem, papers, savefile, options]],
  ['safari', Safari, {}, [bandit, fortune, craps]],
  ['safari', Safari, {}, [cheat, crypt, tower]],
  ['safari', Safari, {}, [retreat, outside]],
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
