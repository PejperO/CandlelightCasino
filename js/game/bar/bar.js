/* Bar w zamku: co gracz dziś wypił, zlecenia barmana i ile plotek już słyszał. Monety liczy gość (game/guest.js). */
import { GAMES, gameDay } from '../ledger.js';
import { secure } from '../deck.js';
import { BLIND, DRINKS, MAGIC, MENU, aftertaste } from './drinks.js';
import { LIST, advance, daily } from './quests.js';

const names = (list, known) => [...new Set([list].flat().filter((id) => known.includes(id)))];
const whole = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);

export class Bar {
  constructor(store) { this.store = store; this.load(); }

  load() {
    const saved = this.store.get('bar') || {}, { drink } = saved;
    this.day = typeof saved.day === 'string' ? saved.day : null;
    this.quests = [saved.quests].flat().filter((quest) => Object.hasOwn(LIST, quest?.id)).map(({ id, have, paid, seen }) => ({ id, have: Math.min(whole(have), LIST[id].goal), paid: Boolean(paid), seen: names(seen, GAMES) }));
    this.drunk = names(saved.drunk, MENU);
    this.tried = names(saved.tried, MENU);
    this.drink = MAGIC.includes(drink?.id) && whole(drink.left) ? { id: drink.id, left: Math.min(whole(drink.left), DRINKS[drink.id].left) } : null;
    // debt: monety za zlecenia z poprzednich dni, po które nikt nie przyszedł, done: ile zleceń już zapłaconych, told: ile plotek opowiedzianych
    for (const name of ['debt', 'done', 'told']) this[name] = whole(saved[name]);
    this.cheers = typeof saved.cheers === 'string' ? saved.cheers : null;
    this.news = []; // zlecenia, których stół jeszcze nie ogłosił
    this.wake();
  }

  save() {
    const { day, quests, drunk, tried, drink, debt, done, told, cheers } = this;
    this.store.set({ bar: { day, quests, drunk, tried, drink, debt, done, told, cheers } });
  }

  /** Nowy dzień: świeże zlecenia i pełna karta napojów. Zrobione i nieodebrane czekają jako zaległa zapłata. */
  wake(day = gameDay()) {
    if (this.day === day && this.quests.length === 3) return;
    for (const quest of this.quests) if (this.ready(quest)) { this.debt += LIST[quest.id].prize; this.done++; }
    Object.assign(this, { day, drunk: [], quests: daily(day).map((id) => ({ id, have: 0, paid: false, seen: [] })) });
  }

  /* ---------- napoje ---------- */

  /** Czy ten napój był już dziś zamówiony. */
  gone(id) { return this.drunk.includes(id); }

  /** Dlaczego nie można teraz zamówić: 'gone' (raz dziennie), 'busy' (coś już działa) albo null, gdy można. */
  refuse(id) { return id === 'water' ? null : this.gone(id) ? 'gone' : DRINKS[id].left && this.drink ? 'busy' : null; }

  /** Wypity. Woda zmywa to, co działało przed nią, a księżycówka okazuje się którymś z pozostałych. Zwraca, co naprawdę było w szkle. */
  swallow(id) {
    const real = id === 'moon' ? BLIND[secure(BLIND.length)] : id, { left } = DRINKS[real];
    if (id === 'water') this.drink = null; else this.drunk.push(id);
    if (left) this.drink = { id: real, left };
    if (id === 'round') this.cheers = this.day;
    for (const name of [id, real]) if (!this.tried.includes(name)) this.tried.push(name);
    this.save();
    return real;
  }

  /** Czy to, co gracz wypił, działa przy tym stole. */
  works(game) { const { drink } = this; return Boolean(drink) && (DRINKS[drink.id].games?.includes(game) ?? true); }

  /** Zaczyna się runda. Zwraca napój, który w niej działa, albo null. */
  pour(game) {
    if (!this.works(game)) return null;
    const { drink } = this;
    if (!DRINKS[drink.id].keeps && --drink.left <= 0) this.drink = null;
    this.save();
    return drink.id;
  }

  /** Ile monet dokłada albo zabiera napój z tej rundy. Zużyta tarcza znika. */
  taste(id, net, balance) {
    const sum = aftertaste(id, net, balance);
    if (sum && id === this.drink?.id && DRINKS[id].keeps) { this.drink = null; this.save(); }
    return sum;
  }

  /** Czy dziś cała sala pije na koszt gracza. */
  get treated() { return this.cheers === gameDay(); }

  /* ---------- zlecenia ---------- */

  ready({ id, have, paid }) { return !paid && have >= LIST[id].goal; }

  /** Ile zleceń czeka na zapłatę. */
  get waiting() { return this.quests.filter((quest) => this.ready(quest)).length + (this.debt ? 1 : 0); }

  /** Dolicza rozdanie do wszystkich zleceń. */
  note(game, record) {
    this.wake();
    for (const quest of this.quests) if (advance(quest, game, record)) this.news.push(quest.id);
    this.save();
  }

  /** Oddaje gotowe zlecenie. Zwraca, ile się za nie należy. */
  settle(quest) {
    if (!this.ready(quest)) return 0;
    quest.paid = true;
    this.done++;
    this.save();
    return LIST[quest.id].prize;
  }

  /** Zaległa zapłata za poprzednie dni. */
  back() { const { debt } = this; this.debt = 0; this.save(); return debt; }

  /** Czy dzisiejsza trójka jest już cała oddana. */
  get cleared() { return this.quests.every(({ paid }) => paid); }

  /* ---------- plotki ---------- */

  /** Barman opowiedział kolejną. Którą, o to dba i18n, bo pamięta, co już padło. */
  hear() { this.told++; this.save(); }
}
