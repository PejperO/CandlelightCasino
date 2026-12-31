/* Teksty po polsku i angielsku. Klucze to ścieżki, np. t('ui.deal'), a {nazwa} zamienia się na podaną wartość. */
import { store } from '../core/store.js';
import { en } from './en.js';
import { enBar } from './en-bar.js';
import { enCellar } from './en-cellar.js';
import { enCraps } from './en-craps.js';
import { enCredits } from './en-credits.js';
import { enGuests } from './en-guests.js';
import { enLuck } from './en-luck.js';
import { enOracle } from './en-oracle.js';
import { enStory } from './en-story.js';
import { enTables } from './en-tables.js';
import { enTower } from './en-tower.js';
import { pl } from './pl.js';
import { plBar } from './pl-bar.js';
import { plCellar } from './pl-cellar.js';
import { plCraps } from './pl-craps.js';
import { plCredits } from './pl-credits.js';
import { plGuests } from './pl-guests.js';
import { plLuck } from './pl-luck.js';
import { plOracle } from './pl-oracle.js';
import { plStory } from './pl-story.js';
import { plTables } from './pl-tables.js';
import { plTower } from './pl-tower.js';

/** Składa książki w jedną. Lista kwestii z późniejszej zastępuje całą listę z wcześniejszej. */
const merge = (base, more) => ({ ...base, ...Object.fromEntries(Object.entries(more).map(([key, value]) => [key, value && typeof value === 'object' && !Array.isArray(value) ? merge(base[key] || {}, value) : value])) });
export const BOOKS = { pl: [plTables, plLuck, plBar, plCraps, plGuests, plTower, plOracle, plStory, plCellar, plCredits].reduce(merge, pl), en: [enTables, enLuck, enBar, enCraps, enGuests, enTower, enOracle, enStory, enCellar, enCredits].reduce(merge, en) };
let lang = null;

/** Wybrany język, a za pierwszym razem język przeglądarki. */
export function language() {
  lang ||= store().get('lang') || (/^pl\b/i.test(globalThis.navigator?.language || 'pl') ? 'pl' : 'en');
  return lang;
}

export function setLanguage(next) {
  lang = next;
  store().set({ lang });
  if (globalThis.document) { document.documentElement.lang = next; document.title = t('ui.title'); }
}

export const find = (path, book = BOOKS[language()]) => path.split('.').reduce((node, key) => node?.[key], book);
export const fill = (text, params = {}) => text.replace(/\{(\w+)\}/g, (all, name) => params[name] ?? all);

export function t(path, params) {
  const text = find(path);
  if (typeof text !== 'string') throw new Error(`Brak tekstu: ${path}`);
  return fill(text, params);
}

const calendars = {};
/** Dzień z zapisu, np. '2026-12-29', po ludzku: 29 gru 2026. Formater powstaje raz, bo na telefonie to trwa. */
export const dayName = (day) => (calendars[language()] ||= new Intl.DateTimeFormat(language() === 'pl' ? 'pl' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })).format(new Date(`${day}T12:00`));

/** Numery kwestii, które już padły, osobno dla tematu i języka. Pamiętane między wizytami, bo kto wpada na pięć minut, słyszałby w kółko te same. */
const said = () => store('casino-said');

/** Tyle kwestii mija, zanim Bolec znowu użyje imienia. Częściej brzmiałby jak telemarketer. */
const PAUSE = 2;
let player = '', since = PAUSE;
const named = (line) => line.includes('{name}');

/** Jak Bolec ma się zwracać do gracza. Bez imienia kwestie, które go potrzebują, po prostu nie padają. */
export function address(name) { player = name || ''; }

/** Kwestia Bolca na temat. Żadna nie wraca, póki nie padną wszystkie. pick wybiera z numerów, które zostały. */
function tell(topic, params, pick) {
  const lines = find(`say.${topic}`), key = `${language()}.${topic}`;
  if (!Array.isArray(lines)) throw new Error(`Bolec nie ma tematu: ${topic}`);
  const open = [...lines.keys()].filter((i) => player || !named(lines[i]));
  let used = [said().get(key)].flat().filter((i) => open.includes(i));
  const left = () => open.filter((i) => !used.includes(i));
  if (!left().length) used = open.length > 1 ? used.slice(-1) : []; // nowa kolejka nie zaczyna się od tej, która padła przed chwilą
  const i = pick(left(), (n) => named(lines[n]));
  said().set({ [key]: [...used.filter((n) => n !== i), i] });
  since = named(lines[i]) ? 0 : since + 1;
  return fill(lines[i], { name: player, ...params });
}

/** Losowa kwestia z tematu. */
export const quip = (topic, params, random = Math.random) => tell(topic, params, (left, byName) => {
  const plain = left.filter((i) => !byName(i)), names = left.filter(byName);
  // gdy zwykłych zostało tylko tyle, ile trzeba na przerwy, pora na imię: inaczej na koniec zostałyby same kwestie z imieniem
  const list = since < PAUSE ? (plain.length ? plain : left) : names.length > 1 && plain.length <= PAUSE * (names.length - 1) ? names : left;
  return list[Math.floor(random() * list.length)];
});

/** Kwestia na pierwszy raz: ta z imieniem, a gdy go nie znamy, pierwsza z tematu. */
export const opener = (topic, params) => tell(topic, params, () => Math.max(0, player ? find(`say.${topic}`).findIndex(named) : 0));

/** Nowa kartoteka: Bolec zaczyna od początku. */
export function forgetLines() { said().data = {}; said().set({}); since = PAUSE; }
