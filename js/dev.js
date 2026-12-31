/*
 * Skróty do testów, tylko na localhoście. W konsoli:
 *   dev.next('A♠ 10♥ K♦ 7♣')  następne rozdanie z tych kart, w kolejności rozdawania; w ruletce dev.next('17') to numer,
 *                             u bandyty dev.next('crown') to trzy korony w środku, a na kole dev.next('n5 x10') to pole i mnożnik herolda,
 *                             a w kościach dev.next('4-2', '7') to dwa kolejne rzuty: czwórka z dwójką i jakaś siódemka
 *   dev.go('roulette'), dev.go('summary', { name: 'holdem' }), dev.set({ balance: 5 }), dev.reset()
 *   dev.skit('mouse')         mała scenka przy stole od razu: coin, moth, hat albo mouse
 *   dev.offline(true) włącza pracę bez internetu, a dev.offline(false) ją sprząta
 * To samo z adresu: ?go=blackjack&deck=A♠,10♥,K♦,7♣&hints=1&balance=1000&bet=50&lang=en&name=Ola, a ?date=2026-12-31T23:50 przestawia zegar gry
 */
import { stacked as shoe } from './game/baccarat/round.js';
import { staged as reels } from './game/bandit/reels.js';
import { staged as dice } from './game/craps/dice.js';
import { stackedDeck } from './game/deck.js';
import { staged as flames } from './game/flames/flames.js';
import { staged as wheel } from './game/fortune/wheel.js';
import { staged } from './game/oracle/draw.js';
import { stacked as pack } from './game/holdem/round.js';
import { GAMES } from './game/ledger.js';
import { setLanguage } from './i18n/index.js';

/** Jak z tekstu zrobić wynik dla danej gry. */
const RIG = { blackjack: stackedDeck, roulette: Number, baccarat: shoe, holdem: pack, bandit: reels, fortune: wheel, craps: dice, oracle: staged, flames };

export function dev({ game, scenes, screen, ui, show, now }) {
  const queue = [], api = {
    game, scenes, screen, ui, show, now, queue,
    get scene() { return scenes[now()]; },
    next(...hands) { queue.push(...hands); return queue.length; },
    go(name, options) { game.change = null; show(name, options); },
    set({ balance, bet, played, tickets, key, name, hints }) {
      const { guest } = game;
      for (const [field, value] of Object.entries({ balance, played, tickets, key })) if (value !== undefined) guest[field] = value;
      if (name !== undefined) guest.ledger.rename(name);
      guest.save();
      for (const table of GAMES) {
        const seat = game.seat(table);
        if (bet !== undefined && 'bet' in seat) seat.bet = bet;
        if (hints !== undefined) seat.hints = hints;
        seat.save();
      }
      return guest.balance;
    },
    skit(name) { scenes[now()].skits.play(name); },
    reset() { for (const key of ['casino-save', 'casino-said']) localStorage.removeItem(key); location.reload(); },
    async offline(on) {
      if (on) { await navigator.serviceWorker.register('sw.js'); return (await navigator.serviceWorker.ready).active.state; }
      for (const worker of await navigator.serviceWorker.getRegistrations()) await worker.unregister();
      return caches.delete('candlelight');
    },
  };
  game.rig = (name) => { const hand = queue.shift(); return hand === undefined ? undefined : RIG[name.replace(/^\w+-/, '')](hand); };
  window.dev = api;
  const query = new URLSearchParams(location.search);
  if (query.has('date')) {
    const Real = Date, late = Real.now() - new Real(query.get('date').includes('T') ? query.get('date') : `${query.get('date')}T21:00`);
    globalThis.Date = class extends Real { constructor(...args) { super(...(args.length ? args : [Real.now() - late])); } static now() { return Real.now() - late; } };
  }
  if (query.has('lang')) setLanguage(query.get('lang'));
  if (query.has('deck')) for (const hand of query.getAll('deck')) api.next(hand.replaceAll(',', ' '));
  const number = (key) => (query.has(key) ? Number(query.get(key)) : undefined);
  api.set({ balance: number('balance'), bet: number('bet'), played: number('played'), tickets: number('tickets'), key: query.has('key') || undefined, name: query.get('name') ?? undefined, hints: query.has('hints') ? query.get('hints') !== '0' : undefined });
  const go = query.get('go');
  if (go) api.go(go);
}
