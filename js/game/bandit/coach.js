/* Bolec przy bandycie. Tu nie ma czego doradzać, więc mówi wprost, ile maszyna oddaje, i obala mity o rozgrzanych bębnach. */
import { chat, money, oneOf, percent } from '../talk.js';
import { odds } from './reels.js';

const params = ({ session, last, back, pool }) => ({ pool: money(pool.shown), prize: money(last?.prize ?? 0), net: money(Math.abs(last.net)), times: last.times, lines: last.wins.length, n: session.count, streak: Math.abs(session.streak), percent: percent(back), hit: percent(odds().hit) });
const event = ({ last: { wins, times, prize } }) => {
  if (prize) return ['jackpot', 'shock'];
  if (wins.some(({ symbol }) => symbol === 'bolec')) return ['bolec', 'shock'];
  if (times >= 50) return ['crown', 'shock'];
  return wins.length > 2 ? ['lines', 'happy'] : null;
};

export function verdict(seat, random = Math.random) {
  const { session, last } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (big) return say(`bandit.${big[0]}`, big[1]);
  if (chat(session)) return say(chat(session), 'wink');
  if (last.net >= 400) return say('big', 'shock');
  if (last.net > 0) return session.streak >= 3 && random() < 0.5 ? say('streak.win', 'happy') : say('bandit.win', oneOf(['happy', 'wink'], random));
  if (last.net === 0) return say('bandit.even', 'idle');
  if (last.near && random() < 0.7) return say('bandit.near', 'sad');
  if (session.streak <= -4 && random() < 0.5) return say('bandit.dry', 'sad');
  if (random() < 0.12) return say(seat.back > 1 ? 'bandit.fat' : 'bandit.pool', 'smug');
  return random() < 0.3 ? say('bandit.truth', 'smug') : say('bandit.lose', oneOf(['sad', 'idle'], random));
}

/** Bez podpowiedzi: tylko to, o czym warto opowiadać. */
export function cameo(seat) {
  const { session, last } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (big) return say(`bandit.${big[0]}`, big[1]);
  if (last.net >= 1000) return say('wild.big', 'shock');
  if (last.net < 0 && session.streak <= -8 && session.streak % 4 === 0) return say('wild.slump', 'sad');
  return chat(session) ? say(chat(session), 'wink') : null;
}
