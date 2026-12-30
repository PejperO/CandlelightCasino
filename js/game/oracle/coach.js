/* Bolec u wyroczni: ona widzi przyszłość, a on liczy wszystkie karty, których nie widać. */
import { chat, money, oneOf, percent } from '../talk.js';
import { ALL, DISGRACE, PAYS, read5 } from './draw.js';

/** Po co zostają te karty: gotowy układ, para, droga do koloru albo strita, wysokie karty czy nic. */
export function purpose(five, mask) {
  const kept = five.filter((_, i) => mask >> i & 1), now = read5(five), same = (key) => new Set(kept.map((card) => card[key])).size === 1;
  if (!mask) return 'none';
  if (mask === ALL) return 'ready';
  const twins = kept.some(({ rank }, i) => kept.findIndex((card) => card.rank === rank) !== i);
  if (twins) return kept.length > 2 ? 'strong' : now.low ? 'low' : 'pair';
  if (kept.length > 2 && same('suit')) return kept.length > 3 && !kept.every(({ rank }) => ['10', 'J', 'Q', 'K', 'A'].includes(rank)) ? 'flush' : 'royal';
  return kept.length > 3 ? 'straight' : 'high';
}

const MOODS = { ready: 'happy', strong: 'happy', pair: 'smug', low: 'wink', flush: 'wink', straight: 'wink', royal: 'shock', high: 'idle', none: 'sad' };
export function hint({ dealt }, { best, win }) {
  const why = purpose(dealt, best);
  return { topic: `oracle.hint.${why}`, mood: MOODS[why], params: { win: percent(win) } };
}

const say = (seat, topic, mood) => ({ topic, mood, params: { net: money(Math.abs(seat.round.net)), streak: Math.abs(seat.session.streak), n: seat.session.count, times: PAYS[seat.round.best.kind] } });

export function verdict(seat, random = Math.random) {
  const { round, session, worst, notes: [{ loss }] } = seat, { net, best: { kind }, kept } = round;
  if (net < 0 && loss >= DISGRACE) return say(seat, 'finger.move', 'rude');
  if (worst !== 'good') return say(seat, net > 0 ? 'oracle.lucky' : 'oracle.wrong', worst === 'blunder' ? 'angry' : 'smug');
  if (chat(session)) return say(seat, chat(session), 'wink');
  if (kind >= 6) return say(seat, 'oracle.monster', 'shock');
  if (net > 0 && !kept) return say(seat, 'oracle.ashes', 'shock');
  if (net > 0) return session.streak >= 3 && random() < 0.5 ? say(seat, 'streak.win', 'happy') : say(seat, 'oracle.win', oneOf(['happy', 'wink'], random));
  if (!net) return say(seat, 'oracle.push', 'idle');
  return session.streak <= -4 && random() < 0.5 ? say(seat, 'streak.lose', 'sad') : say(seat, 'oracle.lose', 'sad');
}

/** Bez podpowiedzi: tylko to, o czym warto opowiadać. */
export function cameo(seat) {
  const { round, session, notes: [{ loss }] } = seat, { net, best: { kind }, kept } = round;
  if (net < 0 && loss >= DISGRACE) return say(seat, 'finger.move', 'rude');
  if (kind >= 6) return say(seat, 'oracle.monster', 'shock');
  if (net > 0 && !kept) return say(seat, 'oracle.ashes', 'shock');
  if (net > 0 && session.streak >= 4 && session.streak % 3 === 1) return say(seat, 'wild.streak', 'shock');
  if (net < 0 && session.streak <= -6 && session.streak % 3 === 0) return say(seat, 'wild.slump', 'sad');
  return chat(session) ? say(seat, chat(session), 'wink') : null;
}
