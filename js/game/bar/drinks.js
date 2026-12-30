/*
 * Karta napojów. Każdy działa krótko, każdy najwyżej raz dziennie i tylko jeden naraz, więc żaden nie zamieni kasyna w bankomat.
 * Ceny są tak dobrane, że napój zwraca się przy stawkach od 250 do 450, a najwyższa to 500. Kto gra ostrożnie, płaci za wrażenia.
 * Wyjątkiem jest miód: dorzuca tyle samo do każdej wygranej, więc to napój dla tych, co stawiają po dziesięć.
 */

/**
 * price: ile monet, left: na ile rund starcza (0: nie działa w grze), games: przy których stołach, a bez tego przy każdym,
 * keeps: rundy się nie liczą, bo napój czeka na swoją chwilę, odds: zmienia szanse, więc takie rundy nie psują rachunku uczciwości.
 */
export const DRINKS = {
  dragon: { price: 80, left: 5 },
  mead: { price: 150, left: 8 },
  royal: { price: 150, left: 3, games: ['blackjack'], odds: true },
  moon: { price: 200, left: 1 },
  shield: { price: 250, left: 1, keeps: true },
  owl: { price: 300, left: 5, games: ['blackjack'], odds: true },
  echo: { price: 400, left: 1, keeps: true },
  clover: { price: 600, left: 1, odds: true },
  water: { price: 0, left: 0 },
  round: { price: 5000, left: 0 },
};
export const MENU = Object.keys(DRINKS);
/** Te naprawdę coś robią przy stole. */
export const MAGIC = MENU.filter((id) => DRINKS[id].left);
/** To może nalać barman, gdy leje na ślepo: wszystko, co działa przy każdym stole. */
export const BLIND = MAGIC.filter((id) => id !== 'moon' && !DRINKS[id].games);
/** Tyle najwyżej oddaje kufel z tarczą. */
export const COVER = 300;
/** Tyle najwyżej dokłada wino z echem. */
export const ECHO = 500;
/** Tyle do każdej wygranej dorzuca miód, wszystko jedno, za ile się gra. */
export const HONEY = 40;
/** O tyle smocza krew powiększa i wygraną, i przegraną. */
export const HEAT = 0.5;

/** Ile monet napój dokłada albo zabiera po rundzie z takim wynikiem. Portfel nigdy nie schodzi poniżej zera. */
export function aftertaste(id, net, balance) {
  if (id === 'shield') return net < 0 ? Math.min(COVER, -net) : 0;
  if (id === 'echo') return net > 0 ? Math.min(ECHO, net) : 0;
  if (id === 'mead') return net > 0 ? HONEY : 0;
  if (id === 'dragon') return net > 0 ? Math.floor(net * HEAT) : -Math.min(balance, Math.floor(-net * HEAT));
  return 0;
}
