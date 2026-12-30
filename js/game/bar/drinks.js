/*
 * Karta napojów. Każdy działa krótko, każdy najwyżej raz dziennie i tylko jeden naraz, więc żaden nie zamieni kasyna w bankomat.
 * Ceny są tak dobrane, że napój opłaca się temu, kto gra odważnie, a komuś, kto stawia po 10, zostaje smak.
 */

/**
 * price: ile monet, left: na ile rund starcza (0: nie działa w grze), games: przy których stołach, a bez tego przy każdym,
 * keeps: rundy się nie liczą, bo napój czeka na swoją chwilę, odds: zmienia szanse, więc takie rundy nie psują rachunku uczciwości.
 */
export const DRINKS = {
  royal: { price: 100, left: 3, games: ['blackjack'], odds: true },
  shield: { price: 150, left: 1, keeps: true },
  dragon: { price: 50, left: 5 },
  clover: { price: 400, left: 1, odds: true },
  water: { price: 0, left: 0 },
  round: { price: 5000, left: 0 },
};
export const MENU = Object.keys(DRINKS);
/** Te naprawdę coś robią przy stole. */
export const MAGIC = MENU.filter((id) => DRINKS[id].left);
/** Tyle najwyżej oddaje kufel z tarczą. */
export const COVER = 300;
/** O tyle smocza krew powiększa i wygraną, i przegraną. */
export const HEAT = 0.5;

/** Ile monet napój dokłada albo zabiera po rundzie z takim wynikiem. Portfel nigdy nie schodzi poniżej zera. */
export function aftertaste(id, net, balance) {
  if (id === 'shield') return net < 0 ? Math.min(COVER, -net) : 0;
  if (id === 'dragon') return net > 0 ? Math.floor(net * HEAT) : -Math.min(balance, Math.floor(-net * HEAT));
  return 0;
}
