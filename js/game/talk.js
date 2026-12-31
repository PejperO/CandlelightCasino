/*
 * To, co Bolec mówi poza stołami, i to, co wspólne dla wszystkich gier: powitania zależne od dnia i godziny, słowa do paragonu
 * i zapis kwot. Rozmowy przy stołach mają osobne pliki: game/<gra>/coach.js.
 */
import { find, t } from '../i18n/index.js';
import { almanac } from './calendar.js';
import { EXTRA, GOALS } from './ledger.js';
import { TOTAL } from './story.js';

export const percent = (p) => Math.round(p * 100);
export const oneOf = (list, random = Math.random) => list[Math.floor(random() * list.length)];

/** Co tyle rozdań przy jednym siedzeniu Bolec zauważa, że miało być pięć minut, a po trzech razach radzi przerwę. */
const LONG = 40;
export const chat = ({ count }) => (count % LONG ? null : count < LONG * 3 ? 'session.long' : 'session.longer');

/** Pora dnia zmienia powitania: noc, godziny pracy albo zwykła chwila. */
export function daytime(date = new Date()) {
  const hour = date.getHours(), weekday = date.getDay() >= 1 && date.getDay() <= 5;
  if (hour >= 23 || hour < 5) return 'night';
  return weekday && hour >= 8 && hour < 16 ? 'work' : 'any';
}

const DAYS = { '1.1': 'newyear', '14.2': 'valentine', '2.3': 'blackjack', '1.4': 'fools', '31.10': 'halloween', '24.12': 'xmas', '25.12': 'xmas', '26.12': 'xmas', '31.12': 'eve' };
/** Dzień, na który Bolec ma osobne kwestie. */
export function occasion(date = new Date()) {
  const day = date.getDate();
  return DAYS[`${day}.${date.getMonth() + 1}`] || (day === 13 && date.getDay() === 5 ? 'friday13' : day === 21 ? 'twentyone' : null);
}

/** Imiona, na które Bolec ma osobną odpowiedź: cała obsługa kasyna, dawny znajomy i właściciel. */
const FAMOUS = { bolec: 'bolec', bolek: 'bolec', lolek: 'lolek', joker: 'joker', jocker: 'joker', talia: 'cat', shuffles: 'cat', krupier: 'dealer', dealer: 'dealer', pejpero: 'boss' };
/** Pierwsze słowa po tym, jak ktoś się przedstawi. */
export function greeting(name) {
  const known = FAMOUS[name.toLowerCase()];
  return known ? { topic: `hello.known.${known}`, mood: known === 'boss' ? 'shock' : 'smug' } : { topic: 'hello.nice', mood: 'happy' };
}

/** Tematy na powitanie, które pasują do dnia tygodnia i godziny. */
function moments(date = new Date()) {
  const time = daytime(date), hour = date.getHours(), day = date.getDay();
  return [
    time !== 'any' && time, hour >= 5 && hour < 9 && 'morning', day === 1 && 'monday', day === 5 && hour >= 15 && 'friday', (day === 6 || (day === 0 && hour < 18)) && 'weekend',
  ].filter(Boolean);
}

/**
 * Pierwsze słowa w sali. held: gra, w której czeka przerwane rozdanie, recent: ostatnie posiedzenie { count, net }, company: ilu gości
 * stoi w sali, toast: właśnie piją za gracza, gala: właśnie zaczyna się wydarzenie.
 */
export function hallQuip(guest, { first = false, held = null, recent = null, company = 0, toast = false, gala = false, date, random = Math.random } = {}) {
  const { balance } = guest, today = occasion(date), now = moments(date);
  if (first) return { topic: 'hall.first', mood: 'wink' };
  if (held) return { topic: 'hall.resume', mood: 'smug' };
  const { event } = guest.bar;
  if (event && (gala || random() < 0.12)) return { topic: event.ready ? 'hall.crown' : 'hall.gala', mood: 'happy', params: { party: find(`gala.list.${event.game}`)[0] } };
  if (toast && random() < 0.6) return { topic: 'hall.cheers', mood: 'happy' };
  if (guest.ledger.unseen.some((id) => id !== EXTRA) && random() < 0.5) return { topic: 'hall.badge', mood: 'happy' };
  if (today && random() < 0.5) return { topic: `hall.days.${today}`, mood: 'happy' };
  if (guest.tempted && random() < (guest.wardrobe.seen ? 0.12 : 0.6)) return { topic: 'hall.shop', mood: 'wink' };
  if (balance >= 5000 && random() < 0.3) return { topic: 'hall.rich', mood: 'shock', params: { balance: money(balance) } };
  if (balance <= 200 && random() < 0.5) return { topic: 'hall.poor', mood: 'sad' };
  if (recent?.count >= 5 && Math.abs(recent.net) >= 300 && random() < 0.4) return { topic: recent.net > 0 ? 'hall.won' : 'hall.lost', mood: recent.net > 0 ? 'happy' : 'wink', params: { net: money(Math.abs(recent.net)) } };
  if (company > 1 && random() < 0.15) return { topic: 'hall.guests', mood: 'wink' };
  const topic = now.length && random() < 0.5 ? oneOf(now, random) : random() < 0.2 ? `seasons.${almanac(date).season}` : 'any';
  return { topic: `hall.${topic}`, mood: oneOf(['wink', 'happy', 'smug'], random) };
}

/** Coś, co w tej grze zdarzyło się pierwszy raz i Bolec wspomina o tym raz na zawsze: klucz w story.once albo null. */
export function milestone({ balance, played, sold, ledger, story }) {
  const now = { cold: sold, crypt: ledger.badges[EXTRA], tower: story.told.includes('tower'), broke: ledger.fallen > 0, rich: !story.free && balance >= TOTAL, hundred: played >= 100, week: ledger.visits >= GOALS.guest };
  return Object.keys(now).find((id) => now[id] && story.once(`bolec-${id}`)) ?? null;
}

/** Pierwsze słowa przy stole. first: gracz siada do tej gry pierwszy raz w życiu, więc słyszy, o co w niej chodzi. */
export function welcome(seat, { first = false, date, random = Math.random } = {}) {
  const time = daytime(date);
  if (seat.playing) return { topic: 'welcome.resume', mood: 'wink' };
  if (first) return { topic: `${seat.game}.first`, mood: 'wink' };
  return { topic: time !== 'any' && random() < 0.4 ? `welcome.${time}` : random() < 0.6 && seat.game !== 'blackjack' ? `${seat.game}.hello` : 'welcome.any', mood: oneOf(['smug', 'wink', 'happy'], random) };
}

/** Słowa do paragonu. Tam, gdzie nie ma oceny, bo o wszystkim decyduje los, Bolec mówi o szczęściu. */
export function summaryQuip(session) {
  const { grade, net, decisions, count } = session, side = net > 0 ? 'Win' : 'Lose';
  if (count < 5) return { topic: 'summary.short', mood: 'idle' };
  if (!decisions) return { topic: `summary.${session.fortune}`, mood: { lucky: 'happy', unlucky: 'sad', even: 'wink' }[session.fortune] };
  if (!grade) return { topic: 'summary.short', mood: 'idle' };
  if (grade === 'S') return { topic: `summary.top${side}`, mood: net > 0 ? 'shock' : 'sad' };
  if (grade === 'A' || grade === 'B') return { topic: `summary.good${side}`, mood: net > 0 ? 'happy' : 'wink' };
  if (grade === 'C') return { topic: `summary.mid${side}`, mood: net > 0 ? 'smug' : 'idle' };
  return { topic: `summary.bad${side}`, mood: net > 0 ? 'shock' : 'angry' };
}

/** 12500 -> "12 500" */
export const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
/** To samo tam, gdzie jest ciasno: 1259000 -> "1,25M". Zaokrągla w dół, żeby nikt nie zobaczył monet, których nie ma. */
export function brief(n) {
  const text = String(n), units = find('units.steps'), step = Math.min(units.length, Math.floor((text.length - 1) / 3) - 1), cut = text.length - 3 * (step + 1);
  if (step < 1) return money(n);
  const rest = text.slice(cut, Math.max(cut, 3)).replace(/0+$/, '');
  return `${money(text.slice(0, cut))}${rest && t('units.point')}${rest}${units[step - 1]}`;
}
/** Zysk albo strata ze znakiem: "+1 250", "-50", "0". */
/** Czas gry: 1500 sekund -> "25m", 12000 -> "3h 20m", a od dziesięciu godzin same godziny. */
export function lasted(seconds) {
  const minutes = Math.floor(seconds / 60), hours = Math.floor(minutes / 60);
  return hours >= 10 ? `${money(hours)}h` : hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}
export const signed = (n, spell = money) => (n > 0 ? `+${spell(n)}` : n < 0 ? `-${spell(-n)}` : '0');
