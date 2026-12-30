/* Bolec przy kole fortuny. Pola różnią się tym, ile oddają, więc tu akurat jest o czym mówić, zanim koło ruszy. */
import { chat, money, oneOf, percent } from '../talk.js';
import { FIELDS, HOARD, TRIALS, back, calm, outlook } from './wheel.js';

/** Co powiedzieć o żetonach, które leżą na polach. */
export function tip(bets) {
  const on = Object.keys(bets), { share, cost } = outlook(bets), only = on.length === 1 ? on[0] : null, params = { percent: percent(share), n: on.length, cost: String(Math.max(1, Math.round(cost))), back: only ? percent(back(only)) : 0 };
  const say = (topic, mood) => ({ topic: `fortune.tip.${topic}`, mood, params });
  if (on.length === FIELDS.length) return say('all', 'smug');
  if (only === 'n10') return say('ten', 'angry');
  if (only === 'n8') return say('eight', 'happy');
  if (on.every((field) => TRIALS.includes(field))) return say('trials', 'wink');
  if (on.every((field) => field === 'n1' || field === 'n2')) return say('small', 'idle');
  return say('mixed', 'wink');
}

/** Rada w przygodzie. W żadnej nie ma ruchu lepszego od drugiego i Bolec mówi to wprost. */
export function whisper(trial) {
  if (trial.kind !== 'dragon') return { topic: `fortune.${trial.kind}.ask`, mood: 'wink', params: {} };
  return { topic: `fortune.dragon.${trial.step ? 'deeper' : 'ask'}`, mood: trial.step > 2 ? 'shock' : 'smug', params: { percent: percent(calm(trial.step)), now: HOARD[trial.step], more: HOARD[trial.step + 1] } };
}

const params = ({ session, last }) => ({ net: money(Math.abs(last.net)), times: last.boost, prize: last.prize, n: session.count, streak: Math.abs(session.streak) });
const event = ({ last: { trial, field, boost, won, prize } }) => {
  if (trial?.kind === 'joust') return prize >= 25 ? ['joust.champion', 'shock'] : prize <= 3 ? ['joust.mud', 'sad'] : ['joust.done', 'happy'];
  if (trial?.kind === 'vault') return prize >= 25 ? ['vault.best', 'shock'] : prize <= 5 ? ['vault.worst', 'sad'] : ['vault.done', 'happy'];
  if (trial?.kind === 'dragon') return trial.woke ? ['dragon.woke', 'shock'] : prize >= HOARD.at(-1) ? ['dragon.all', 'shock'] : ['dragon.left', 'happy'];
  if (won.length && boost > 1) return ['boost', 'shock'];
  return !won.length && TRIALS.includes(field) ? ['missed', 'sad'] : null;
};

export function verdict(seat, random = Math.random) {
  const { session, last } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (big) return say(`fortune.${big[0]}`, big[1]);
  if (chat(session)) return say(chat(session), 'wink');
  if (last.net >= 400) return say('big', 'shock');
  if (last.net > 0) return session.streak >= 3 && random() < 0.5 ? say('streak.win', 'happy') : say('fortune.win', oneOf(['happy', 'wink'], random));
  if (last.net < 0 && last.pay) return say('fortune.partial', 'smug');
  if (last.net === 0) return say('fortune.even', 'idle');
  return session.streak <= -4 && random() < 0.5 ? say('streak.lose', 'sad') : say('fortune.lose', oneOf(['sad', 'idle'], random));
}

/** Bez podpowiedzi: tylko to, o czym warto opowiadać. */
export function cameo(seat) {
  const { session, last } = seat, big = event(seat), say = (topic, mood) => ({ topic, mood, params: params(seat) });
  if (big && big[0] !== 'missed') return say(`fortune.${big[0]}`, big[1]);
  if (last.net >= 1000) return say('wild.big', 'shock');
  if (last.net < 0 && session.streak <= -6 && session.streak % 3 === 0) return say('wild.slump', 'sad');
  return chat(session) ? say(chat(session), 'wink') : null;
}
