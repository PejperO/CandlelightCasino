/* Bar w zamku: co gracz dziś wypił, zlecenia barmana i ile plotek już słyszał. Monety liczy gość (game/guest.js). */
import { GAMES, gameDay } from '../ledger.js';
import { secure } from '../deck.js';
import { BLIND, DRINKS, MAGIC, MENU, aftertaste } from './drinks.js';
import { GALAS, GALA_PRIZE, LASTS, THEMES, dayNumber, themeOf, weekOf } from './galas.js';
import { LIST, advance, daily } from './quests.js';

const names = (list, known) => [...new Set([list].flat().filter((id) => known.includes(id)))];
const whole = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);

export class Bar {
  constructor(store) { this.store = store; this.load(); }

  load() {
    const saved = this.store.get('bar') || {}, { drink, gala } = saved;
    this.day = typeof saved.day === 'string' ? saved.day : null;
    this.quests = [saved.quests].flat().filter((quest) => Object.hasOwn(LIST, quest?.id)).map(({ id, have, paid, seen }) => ({ id, have: Math.min(whole(have), LIST[id].goal), paid: Boolean(paid), seen: names(seen, GAMES) }));
    this.drunk = names(saved.drunk, MENU);
    this.tried = names(saved.tried, MENU);
    this.drink = MAGIC.includes(drink?.id) && whole(drink.left) ? { id: drink.id, left: Math.min(whole(drink.left), DRINKS[drink.id].left) } : null;
    // debt: monety za zlecenia z poprzednich dni, po które nikt nie przyszedł, done: ile zleceń już zapłaconych, told: ile plotek opowiedzianych
    for (const name of ['debt', 'done', 'told']) this[name] = whole(saved[name]);
    this.cheers = typeof saved.cheers === 'string' ? saved.cheers : null;
    // week: tydzień, z którego jest wydarzenie, from: kiedy ruszyło, have: ile już jest, seen: czy ktoś o nim czytał
    this.gala = Number.isSafeInteger(gala?.week) && gala.week > 0 && Number.isFinite(dayNumber(gala.from)) ? { week: gala.week, from: gala.from, have: Math.min(whole(gala.have), GALAS[themeOf(gala.week)].goal), paid: Boolean(gala.paid), seen: Boolean(gala.seen) } : null;
    this.flags = names(saved.flags, THEMES); // proporce po zaliczonych wydarzeniach
    this.news = []; // zlecenia, których stół jeszcze nie ogłosił
    this.wake();
  }

  save() {
    const { day, quests, drunk, tried, drink, debt, done, told, cheers, gala, flags } = this;
    this.store.set({ bar: { day, quests, drunk, tried, drink, debt, done, told, cheers, gala, flags } });
  }

  /** Nowy dzień: świeże zlecenia i pełna karta napojów. Zrobione i nieodebrane czekają jako zaległa zapłata. */
  wake(day = gameDay()) {
    if (this.day === day && this.quests.length === 3) return;
    for (const quest of this.quests) if (this.ready(quest)) { this.debt += LIST[quest.id].prize; this.done++; }
    Object.assign(this, { day, drunk: [], quests: daily(day).map((id) => ({ id, have: 0, paid: false, seen: [] })) });
  }

  /* ---------- wydarzenie ---------- */

  /** Trwające wydarzenie: { game, goal, have, ready, left } albo null. Zrobione i nieodebrane czeka, choćby minął termin. */
  get event() {
    const { gala } = this;
    if (!gala || gala.paid) return null;
    const game = themeOf(gala.week), { goal } = GALAS[game], ready = gala.have >= goal, age = dayNumber(gameDay()) - dayNumber(gala.from), left = LASTS - age;
    return ready || (age >= 0 && left > 0) ? { game, goal, have: gala.have, ready, left: Math.max(1, left) } : null;
  }

  /** Ktoś wszedł do sali. Zwraca, czy właśnie teraz zaczyna się nowe wydarzenie. */
  herald(day = gameDay()) {
    if (this.event || this.gala?.week === weekOf(day)) return false;
    this.gala = { week: weekOf(day), from: day, have: 0, paid: false, seen: false };
    this.save();
    return true;
  }

  /** Oddaje zrobione wydarzenie. Zwraca, ile się za nie należy. */
  crown() {
    const { event } = this;
    if (!event?.ready) return 0;
    this.gala.paid = true;
    if (!this.flags.includes(event.game)) this.flags.push(event.game);
    this.save();
    return GALA_PRIZE;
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
  get waiting() { return this.quests.filter((quest) => this.ready(quest)).length + (this.debt ? 1 : 0) + (this.event?.ready ? 1 : 0); }

  /** Dolicza rozdanie do wszystkich zleceń. */
  note(game, record) {
    this.wake();
    for (const quest of this.quests) if (advance(quest, game, record)) this.news.push(quest.id);
    const { event } = this;
    if (event?.game === game && !event.ready) {
      this.gala.have = Math.min(event.goal, event.have + Number(GALAS[game].step(record)));
      if (this.event.ready) this.news.push('gala');
    }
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
