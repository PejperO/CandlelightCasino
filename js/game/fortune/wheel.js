/*
 * Koło fortuny: 54 pola, pięć liczb i trzy przygody. Liczba płaci tyle do jednego, ile na niej stoi. Po zamknięciu zakładów herold
 * ogłasza jedno z ośmiu pól i mnożnik: jeśli koło stanie właśnie tam, wygrana rośnie tyle razy.
 */
import { secure } from '../deck.js';

/** Koło zgodnie z ruchem wskazówek zegara, od pola na górze. */
export const WHEEL = '5 2 D 1 10 2 8 1 V 2 1 5 1 2 1 J 1 2 8 1 5 2 V 1 10 2 1 5 1 D 2 1 8 1 2 J 1 5 1 2 10 1 V 2 1 5 1 8 2 1 J 1 2 1'
  .split(' ').map((mark) => ({ D: 'dragon', V: 'vault', J: 'joust' })[mark] || `n${mark}`);
/** Pola do obstawiania, w kolejności ze stołu. */
export const NUMBERS = ['n1', 'n2', 'n5', 'n8', 'n10'];
export const TRIALS = ['joust', 'vault', 'dragon'];
export const FIELDS = [...NUMBERS, ...TRIALS];

/** Mnożniki herolda: [ile razy, ile szans na sto]. */
export const BOOSTS = [[2, 30], [3, 25], [5, 25], [10, 14], [20, 6]];
/** Turniej: ile płacą kolejne liczby skruszonych kopii, od zera do trzech. Każde starcie to rzut monetą. */
export const JOUST = [3, 7, 12, 25];
/** Skarbiec: co leży w pięciu skrzyniach. */
export const VAULT = [5, 5, 8, 10, 25];
/** Smok: ile jest w worku po każdym sięgnięciu, a gdy smok się zbudzi, zostaje tyle, co wypadło po drodze. */
export const HOARD = [16, 25, 40, 65, 120, 250], SPILL = 5;
/** Szansa, że smok prześpi sięgnięcie po raz step. Dobrana tak, że dalsze sięganie średnio nic nie kosztuje i nic nie daje. */
export const calm = (step) => (HOARD[step] - SPILL) / (HOARD[step + 1] - SPILL);

const mean = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
/** Ile do jednego płaci pole, zanim odezwie się herold. W przygodach to średnia. */
export const PAYS = { n1: 1, n2: 2, n5: 5, n8: 8, n10: 10, joust: (JOUST[0] + 3 * JOUST[1] + 3 * JOUST[2] + JOUST[3]) / 8, vault: mean(VAULT), dragon: HOARD[0] };
export const count = (field) => WHEEL.filter((id) => id === field).length;
export const chance = (field) => count(field) / WHEEL.length;
/** Średni mnożnik na trafionym polu, razem z tymi rzutami, w których herold ogłosił inne. */
export const LIFT = 1 + (BOOSTS.reduce((sum, [times, share]) => sum + times * share, 0) / 100 - 1) / FIELDS.length;
/** Tyle z każdej monety na polu średnio wraca. */
export const back = (field) => chance(field) * (1 + PAYS[field] * LIFT);

/** Co ogłasza herold: { field, times }. */
export function herald(random = secure) {
  const field = FIELDS[random(FIELDS.length)];
  let left = random(100);
  return { field, times: BOOSTS.find(([, share]) => (left -= share) < 0)[0] };
}

/** Cały rzut: na którym polu stanie koło i co ogłosi herold. */
export const spin = (random = secure) => ({ stop: random(WHEEL.length), call: herald(random) });

/** Wynik do testów: 'dragon', 'n5' albo 'n5 x10', gdy herold ma ogłosić właśnie to pole. */
export const staged = (text) => { const [field, boost] = String(text).split(' x'); return { stop: WHEEL.indexOf(field), call: boost ? { field, times: Number(boost) } : { field: field === 'n1' ? 'n2' : 'n1', times: 2 } }; };

/** Co dają żetony, które leżą: covered pól trafionych, share szans, best najwyższy zwykły zysk, cost średnia strata. */
export function outlook(bets) {
  const on = Object.keys(bets), total = on.reduce((sum, field) => sum + bets[field], 0);
  return { share: on.reduce((sum, field) => sum + chance(field), 0), total, cost: on.reduce((sum, field) => sum + bets[field] * (1 - back(field)), 0) };
}

/* ---------- przygody ---------- */

/** Nowa przygoda, zapisywalna w każdej chwili. */
export function begin(kind, random = secure) {
  if (kind !== 'vault') return kind === 'joust' ? { kind, hits: [] } : { kind, step: 0 };
  const chests = [...VAULT];
  for (let i = chests.length - 1; i > 0; i--) { const j = random(i + 1); [chests[i], chests[j]] = [chests[j], chests[i]]; }
  return { kind, chests };
}

/**
 * Ruch w przygodzie. Turniej: wybrany rycerz, 0 albo 1. Skarbiec: numer skrzyni. Smok: 'more' albo 'leave'.
 * Zmienia trial i zwraca, ile do jednego płaci, albo null, gdy to jeszcze nie koniec.
 */
export function decide(trial, choice, random = secure) {
  if (trial.kind === 'joust') {
    trial.side = choice ? 1 : 0;
    trial.hits = JOUST.slice(1).map(() => random(2) === 1);
    return JOUST[trial.hits.filter(Boolean).length];
  }
  if (trial.kind === 'vault') { trial.pick = choice; return trial.chests[choice]; }
  if (choice === 'leave') return HOARD[trial.step];
  // szansa to ułamek liczb całkowitych, więc losuje się ją bez zaokrągleń
  if (random(HOARD[trial.step + 1] - SPILL) >= HOARD[trial.step] - SPILL) { trial.woke = true; return SPILL; }
  trial.step++;
  return trial.step === HOARD.length - 1 ? HOARD[trial.step] : null;
}

/** Czy przygodę z zapisu da się dokończyć. */
export function sound(trial) {
  if (trial?.kind === 'joust') return true;
  if (trial?.kind === 'vault') return Array.isArray(trial.chests) && [...trial.chests].sort((a, b) => a - b).join() === [...VAULT].sort((a, b) => a - b).join();
  return trial?.kind === 'dragon' && Number.isInteger(trial.step) && trial.step >= 0 && trial.step < HOARD.length - 1;
}
