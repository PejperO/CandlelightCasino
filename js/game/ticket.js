/* Zdrapki od Bolca: dwie kwoty i mnożnik. Zawsze wygrywają, bo to prezent, a nie zakład. */
import { secure } from './deck.js';

/** Ratunkowa po bankructwie. Pierwsza danego dnia jest największa, każda następna mniejsza, ale na najniższe stawki starcza zawsze. */
export const HELP = [500, 300, 100];
/** Kombinacje warte dokładnie tyle, ile ma być. */
const RESCUE = {
  500: [[50, 50, 5], [200, 50, 2], [150, 100, 2], [80, 20, 5], [60, 40, 5], [30, 20, 10], [40, 10, 10]],
  300: [[50, 10, 5], [40, 20, 5], [20, 10, 10], [100, 50, 2], [90, 60, 2], [80, 20, 3], [70, 30, 3]],
  100: [[10, 10, 5], [15, 5, 5], [30, 20, 2], [40, 10, 2], [25, 25, 2], [5, 5, 10]],
};
/**
 * [wartość, waga]. Zwykła zdrapka bez żadnej odznaki daje od 240 do 6000 monet, średnio 622. To więcej, niż przez 21 rozdań zabiera
 * stół komuś, kto gra na czuja i zawsze za 500, więc portfel z czasem rośnie, a gry mogą zostać uczciwe (tools/economy.mjs).
 */
const COINS = [[60, 34], [80, 28], [100, 20], [150, 12], [300, 6]];
const TIMES = [[2, 50], [3, 30], [5, 15], [10, 5]];
/** Jedyna zdrapka, za którą się płaci, i jedyna, która zawsze daje tyle samo. */
export const SOUL = { kind: 'soul', fields: [666, 334, 10], total: 10000, extra: 0 };
/** O tyle każda odznaka z teczki powiększa zwykłą zdrapkę. */
export const BOOST = 0.03;

function pick(table, random) {
  let at = random(table.reduce((sum, [, weight]) => sum + weight, 0));
  return table.find(([, weight]) => (at -= weight) < 0)[0];
}

/** kind: 'rescue' albo 'bonus', fallen: które to już dziś bankructwo, licząc od zera, badges: ile gracz ma odznak. extra: o ile procent większa. */
export function ticket(kind, { fallen = 0, badges = 0, random = secure } = {}) {
  const extra = kind === 'bonus' ? Math.round(badges * BOOST * 100) : 0, list = RESCUE[HELP[Math.min(fallen, HELP.length - 1)]];
  const coin = () => Math.round((pick(COINS, random) * (1 + extra / 100)) / 10) * 10;
  const [a, b, times] = kind === 'rescue' ? list[random(list.length)] : [coin(), coin(), pick(TIMES, random)];
  return { kind, fields: [a, b, times], total: (a + b) * times, extra };
}
