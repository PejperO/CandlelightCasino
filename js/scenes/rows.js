/* Wiersze na liście rozdań w podsumowaniu, osobno dla każdej gry. */
import { small7 } from '../art/font.js';
import { SHIELD, miniHand } from '../art/receipt.js';
import { LABEL } from '../game/blackjack/coach.js';
import { mini } from '../art/tables/symbols.js';
import { tinyDie } from '../art/tables/craps.js';
import { TONES, digits, isNumber, trialMark } from '../art/tables/fortune.js';
import { at } from '../game/bandit/reels.js';
import { points } from '../game/baccarat/round.js';
import { WHEEL } from '../game/fortune/wheel.js';
import { cards, spell, total } from '../game/deck.js';
import { QUALIFY, hand } from '../game/holdem/hands.js';
import { colorOf } from '../game/roulette/wheel.js';
import { money, signed } from '../game/talk.js';
import { find, t } from '../i18n/index.js';
import { Surface } from '../gfx/surface.js';

/** Numer rozdania, a pod nim kwota, oba dosunięte do prawej. Zwraca, gdzie zaczyna się kwota. */
function amount(s, net, y, n) {
  const text = signed(net), x = s.w - 8 - small7.measure(text), number = `#${n}`;
  small7.draw(s, number, s.w - 8 - small7.measure(number), y, 'i0');
  small7.draw(s, text, x, y + 10, net > 0 ? 'e3' : net < 0 ? 'r3' : 'i0');
  return x;
}

/** Uwagi o błędach pod kartami, z czerwoną kropką. */
function remarks(s, lines, y) {
  lines.forEach((line, i) => {
    if (!i) s.rect(10, y + 1, 5, 5, 'r4').rect(11, y + 2, 3, 3, 'r3');
    small7.draw(s, line, 20, y + i * 10, 'r2');
  });
}
const wrong = (notes) => notes.filter((note) => note.grade !== 'good');

function blackjack({ hands, dealer, net, notes, insurance }, w, n) {
  const rows = hands.length, half = Math.floor((w - 60) / 2);
  const lines = wrong(notes).flatMap((note) => small7.wrap(note.move === 'insure' ? t('summary.insurance') : t('summary.better', { move: LABEL[note.move], sum: total(cards(note.cards)).sum, best: LABEL[note.best] }), w - 34));
  const s = new Surface(w, rows * 19 + lines.length * 10 + 7).rect(8, 0, w - 16, 1, 'i2'), y = 4 + ((rows - 1) * 19) / 2;
  hands.forEach((one, i) => miniHand(s, cards(one.cards), 9, 4 + i * 19, half));
  miniHand(s, cards(dealer), 9 + half + 10, y, half);
  small7.draw(s, ':', 9 + half + 3, y + 5, 'i0');
  const x = amount(s, net, y, n);
  if (insurance) s.blit(SHIELD, x - 10, y + 10);
  remarks(s, lines, rows * 19 + 4);
  return s;
}

const POCKET = { red: ['r3', 'r4'], black: ['n1', 'n3'], green: ['e2', 'e3'] };
/** Numer w kolorowej kieszeni, 17x13. */
export function pocket(number) {
  const s = new Surface(17, 13), [fill, edge] = POCKET[colorOf(number)];
  small7.center(s.panel(0, 0, 17, 13, 'n0', 2).panel(1, 1, 15, 11, edge, 1).panel(1, 2, 15, 10, fill, 1), String(number), 8.5, 3, 'i4');
  return s;
}

function roulette({ number, bets, bet, net }, w, n) {
  const s = new Surface(w, 26).rect(8, 0, w - 16, 1, 'i2'), hit = net + bet > 0;
  s.blit(pocket(number), 9, 7);
  const x = amount(s, net, 4, n), text = t('summary.spots', { n: Object.keys(bets).length, sum: money(bet) });
  small7.draw(s, small7.measure(text) < x - 36 ? text : money(bet), 32, 10, hit ? 'n2' : 'i0');
  return s;
}

function baccarat({ player, banker, winner, bets, net }, w, n) {
  const s = new Surface(w, 35).rect(8, 0, w - 16, 1, 'i2'), half = Math.floor((w - 60) / 2);
  [['player', player, 9], ['banker', banker, 19 + half]].forEach(([side, text, x]) => {
    const list = cards(text), ink = winner === side ? 'e3' : winner === 'tie' ? 'b3' : 'i0', at = small7.draw(s, find(`baccarat.${side}`), x, 5, ink);
    small7.draw(s, String(points(list)), at + 4, 5, winner === side ? 'n1' : 'n3');
    if (bets[side]) s.rect(x, 13, at - x - 1, 1, 'g3');
    miniHand(s, list, x, 16, half);
  });
  amount(s, net, 14, n);
  if (bets.tie) { const text = find('baccarat.tie'), x = w - 8 - small7.measure(text); small7.draw(s, text, x, 4, winner === 'tie' ? 'b3' : 'i0'); s.rect(x, 12, small7.measure(text) - 1, 1, 'g3'); }
  return s;
}

function holdem({ mine, house, board, result, net, notes }, w, n) {
  const all = cards(board), his = hand([...cards(house), ...all]), fold = result === 'fold';
  const lines = wrong(notes).flatMap((note) => small7.wrap(t(`summary.${note.move === 'fold' ? 'folded' : 'called'}`), w - 34));
  const s = new Surface(w, 38 + lines.length * 10).rect(8, 0, w - 16, 1, 'i2'), half = 26;
  miniHand(s, cards(mine), 9, 4, half);
  miniHand(s, all, 42, 4, 66);
  miniHand(s, cards(house), w - 9 - 23 - 40, 4, half);
  amount(s, net, 4, n);
  const said = fold ? t('summary.fold') : find(`hands.${hand([...cards(mine), ...all]).name}`), other = fold ? '' : his.value >= QUALIFY ? find(`hands.${his.name}`) : t('holdem.idle');
  small7.draw(s, said, 9, 25, fold ? 'i0' : 'n2');
  small7.draw(s, other, w - 8 - small7.measure(other), 25, 'i0');
  remarks(s, lines, 35);
  return s;
}

/** Środkowy rząd bębnów i ile linii trafiło. */
function bandit({ stops, times, lines, net, prize }, w, n) {
  const s = new Surface(w, 26).rect(8, 0, w - 16, 1, 'i2');
  for (let i = 0; i < 3; i++) s.panel(9 + i * 16, 5, 15, 16, 'n0', 1).rect(10 + i * 16, 6, 13, 14, 'i4').blit(mini(at(stops, i, 1)), 11 + i * 16, 8);
  const x = amount(s, net, 4, n), text = prize ? t('summary.pool') : lines ? t('summary.lines', { n: lines, times }) : t('summary.dry');
  small7.draw(s, small7.measure(text) < x - 68 ? text : `x${times}`, 62, 10, prize ? 'r3' : times > 1 ? 'n2' : 'i0');
  return s;
}

/** Pole, na którym stanęło koło. */
export function sector(field) {
  const s = new Surface(17, 15), [dark, base, , ink] = TONES[field];
  s.panel(0, 0, 17, 15, 'n0', 2).panel(1, 1, 15, 13, dark, 1).panel(1, 2, 15, 12, base, 1);
  if (isNumber(field)) small7.center(s, digits(field), 8.5, 4, ink); else s.blit(trialMark(field), 4, 3);
  return s;
}

function fortune({ stop, bets, bet, net }, w, n) {
  const s = new Surface(w, 26).rect(8, 0, w - 16, 1, 'i2'), hit = Boolean(bets[WHEEL[stop]]);
  s.blit(sector(WHEEL[stop]), 9, 6);
  const x = amount(s, net, 4, n), text = t('summary.field', { n: Object.keys(bets).length, sum: money(bet) });
  small7.draw(s, small7.measure(text) < x - 36 ? text : money(bet), 32, 10, hit ? 'n2' : 'i0');
  return s;
}

/** Karty przed wymianą z kreską pod zatrzymanymi, obok karty po wymianie, a niżej układ i to, co było lepsze. */
function oracle({ dealt, final, kept, kind, net, notes }, w, n) {
  const first = cards(dealt), lines = wrong(notes).flatMap(({ best }) => small7.wrap(best ? t('summary.keep', { cards: spell(first.filter((_, i) => best >> i & 1)) }) : t('summary.burn'), w - 34));
  const s = new Surface(w, 40 + lines.length * 10).rect(8, 0, w - 16, 1, 'i2'), half = Math.floor((w - 74) / 2);
  miniHand(s, first, 9, 4, half);
  const step = Math.min(11, Math.floor((half - 12) / 4));
  for (let i = 0; i < 5; i++) if (kept >> i & 1) s.rect(10 + i * step, 23, step - 1, 1, 'g3');
  miniHand(s, cards(final), 17 + half, 4, half);
  amount(s, net, 4, n);
  small7.draw(s, t(`oracle.hands.${kind ? NAMES[kind - 1] : 'nothing'}`), 9, 27, net > 0 ? 'n2' : 'i0');
  remarks(s, lines, 37);
  return s;
}
const NAMES = ['jacks', 'twoPair', 'trips', 'straight', 'flush', 'full', 'quads', 'straightFlush', 'royal'];

/** Kostki z rzutu, który skończył rundę, i ile rzutów to było. */
function craps({ rolls, bet, net, made }, w, n) {
  const s = new Surface(w, 26).rect(8, 0, w - 16, 1, 'i2'), x = amount(s, net, 4, n), text = t(rolls.length > 1 ? 'summary.rolls' : 'summary.roll', { n: rolls.length, sum: money(bet) });
  rolls.at(-1).forEach((value, i) => s.blit(tinyDie(value), 9 + i * 13, 7));
  small7.draw(s, small7.measure(text) < x - 44 ? text : money(bet), 40, 10, made || net > 0 ? 'n2' : 'i0');
  return s;
}

export const ROWS = { blackjack, roulette, baccarat, holdem, bandit, fortune, craps, oracle };
