/*
 * Szafa: co gracz kupił w sklepiku Bolca i czego teraz używa. Dodatki zmieniają tylko wygląd, nigdy karty ani szanse.
 */

/** Półki: co na nich leży i za ile monet. Pierwsza rzecz na każdej jest od początku. */
export const SHELVES = {
  cloth: { emerald: 0, burgundy: 500, leather: 900, navy: 1400, plum: 2200, damask: 9000, brocade: 25000, cosmos: 65000 },
  loft: { royal: 0, lilies: 15000, marble: 35000, dawn: 80000 },
  vault: { gloom: 0, webs: 13000, embers: 33000, runes: 66600 },
  back: { velvet: 0, navy: 300, paws: 800, harlequin: 1500, stars: 2500, peacock: 10000, stained: 22000, lake: 45000, aurora: 90000 },
  coat: { ginger: 0, black: 600, patches: 1200, siamese: 2000, queen: 5000, ghost: 16000, galaxy: 50000 },
  suit: { classic: 0, forest: 700, ember: 1300, royal: 2400, domino: 4000, sun: 20000, cosmos: 60000 },
};
/** Sukna na inne piętra. Widać je dopiero wtedy, gdy ktoś już tam był, a wszystkie są drogie, więc nie liczą się do zwykłej półki. */
export const ANNEX = ['loft', 'vault'];
/** Od tej ceny rzecz leży na górnej półce, za złotą kotarą. */
export const FINE = 9000;
/** Tyle monet zawsze zostaje w portfelu na grę. Bolec ma sklepik, a nie lombard. */
export const RESERVE = 100;
/** Na dzień dobry, bez żadnych zakupów. */
export const PLAIN = Object.fromEntries(Object.entries(SHELVES).map(([slot, shelf]) => [slot, Object.keys(shelf)[0]]));
const listed = (slot, id) => Object.hasOwn(SHELVES, slot) && Object.hasOwn(SHELVES[slot], id);

export class Wardrobe {
  constructor(store) {
    this.store = store;
    this.load();
  }

  load() {
    const { owned, worn, seen } = this.store.get('wardrobe') || {};
    this.owned = new Set([owned].flat().filter((name) => typeof name === 'string' && listed(...name.split('.'))));
    this.worn = { ...PLAIN };
    for (const slot of Object.keys(SHELVES)) if (listed(slot, worn?.[slot]) && this.has(slot, worn[slot])) this.worn[slot] = worn[slot];
    this.seen = Boolean(seen);
  }

  save() { this.store.set({ wardrobe: { owned: [...this.owned], worn: this.worn, seen: this.seen } }); }

  price(slot, id) { return SHELVES[slot][id]; }

  has(slot, id) { return !this.price(slot, id) || this.owned.has(`${slot}.${id}`); }

  /** Zakłada rzecz, którą gracz ma. */
  wear(slot, id) {
    if (!this.has(slot, id) || this.worn[slot] === id) return;
    this.worn[slot] = id;
    this.save();
  }

  /** Nowa rzecz z półki, od razu w użyciu. */
  add(slot, id) {
    this.owned.add(`${slot}.${id}`);
    this.wear(slot, id);
  }

  /** Gracz zajrzał do sklepiku. */
  see() { if (!this.seen) { this.seen = true; this.save(); } }

  /** Czy zwykła półka jest już cała wykupiona. */
  get basics() { return !this.wanted().some((price) => price < FINE); }

  /** Czy jest już coś z górnej półki. */
  get fancy() { return [...this.owned].some((name) => this.price(...name.split('.')) >= FINE); }

  /** Ceny wszystkiego, czego jeszcze nie ma na tych półkach. */
  wanted(slots = Object.keys(SHELVES)) { return slots.flatMap((slot) => Object.keys(SHELVES[slot]).filter((id) => !this.has(slot, id)).map((id) => SHELVES[slot][id])); }
}
