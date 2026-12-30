/* Bolec przy ruletce. Nie ma tu dobrych i złych ruchów, więc nie ocenia, tylko liczy szanse i obala mity. */
import { chat, money, oneOf, percent } from '../talk.js';
import { SPOTS, WHEEL, colorOf, outlook } from './wheel.js';

/** Co powiedzieć o żetonach, które leżą na stole. */
export function tip(bets) {
  const view = outlook(bets), kinds = Object.keys(bets).map((spot) => SPOTS[spot].kind), { covered, winning, best, cost, total } = view;
  const params = { n: covered, percent: percent(covered / WHEEL.length), best: money(best), total: money(total), cost: String(Math.max(1, Math.round(cost))), winning };
  const say = (topic, mood) => ({ topic: `roulette.tip.${topic}`, mood, params });
  if (best <= 0) return say('silly', 'shock');
  if (covered === 1) return say('single', 'wink');
  if (covered > 24) return say('blanket', 'smug');
  if (kinds.every((kind) => kind === 'even')) return say('even', 'idle');
  if (kinds.every((kind) => kind === 'dozen' || kind === 'column')) return say('dozen', 'idle');
  return say(winning < covered ? 'mixed' : 'few', 'wink');
}

/** Ten sam kolor pod rząd na końcu tablicy. */
export function run(board) {
  const color = colorOf(board.at(-1)), at = board.findLastIndex((n) => colorOf(n) !== color);
  return color === 'green' ? 0 : board.length - 1 - at;
}

const params = ({ session, last, board }) => ({ net: money(Math.abs(last.net)), streak: Math.abs(session.streak), number: last.number, n: session.count, run: run(board) });
const event = ({ last: { won, number, net, again, near } }) => {
  if (won.includes('n0')) return ['zero', 'shock'];
  if (won.includes(`n${number}`)) return [again ? 'again' : 'number', 'shock'];
  if (number === 0 && net < 0) return ['green', 'angry'];
  return near && net < 0 ? ['near', 'sad'] : null;
};

export function verdict(seat, random = Math.random) {
  const { session, last, board } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (big) return say(`roulette.${big[0]}`, big[1]);
  if (chat(session)) return say(chat(session), 'wink');
  if (run(board) >= 5 && random() < 0.6) return say('roulette.run', 'smug');
  if (last.net >= 400) return say('big', 'shock');
  if (last.net > 0) return session.streak >= 3 && random() < 0.5 ? say('streak.win', 'happy') : say('roulette.win', oneOf(['happy', 'wink'], random));
  if (last.net < 0 && last.pay) return say('roulette.partial', 'smug');
  if (last.net === 0) return say('roulette.even', 'idle');
  return session.streak <= -4 && random() < 0.5 ? say('streak.lose', 'sad') : say('roulette.lose', oneOf(['sad', 'idle'], random));
}

/** Bez podpowiedzi: tylko to, o czym warto opowiadać. */
export function cameo(seat) {
  const { session, last } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (big && big[0] !== 'green' && big[0] !== 'near') return say(`roulette.${big[0]}`, big[1]);
  if (last.net >= 1000) return say('wild.big', 'shock');
  if (last.net > 0 && session.streak >= 5 && session.streak % 3 === 2) return say('wild.streak', 'shock');
  if (last.net < 0 && session.streak <= -6 && session.streak % 3 === 0) return say('wild.slump', 'sad');
  return chat(session) ? say(chat(session), 'wink') : null;
}
