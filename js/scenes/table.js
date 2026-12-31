/*
 * Wspólne dla każdego stołu: portfel, zdrapki, karta stałego gościa, odznaki, Bolec z podpowiedziami i ściąga.
 * Samą grę prowadzą pliki z tables/. Fazy: bet (stawka, także zaraz po wyniku), busy (coś się dzieje), a dalej fazy danej gry.
 */
import { award, notice } from '../art/badges.js';
import { COIN, change } from '../art/chips.js';
import { royal10, small7 } from '../art/font.js';
import { look } from '../art/look.js';
import { WEAVES } from '../art/luxury.js';
import { pip } from '../art/suits.js';
import { GLASS_H, GLASS_W, glass } from '../art/tavern.js';
import { LOW, TICKET_ICON, ticketSlot, ticketStack } from '../art/ticket.js';
import { button } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { ease } from '../core/anim.js';
import { DRINKS } from '../game/bar/drinks.js';
import { GALA_PRIZE } from '../game/bar/galas.js';
import { LIST } from '../game/bar/quests.js';
import { PRIZES, TICKET_EVERY } from '../game/guest.js';
import { GAMES } from '../game/ledger.js';
import { welcome } from '../game/talk.js';
import { find, quip, t } from '../i18n/index.js';
import { C, DARKER, LIGHTER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { corner } from './corner.js';
import { Felt, dye } from './felt.js';
import { Scratch } from './scratch.js';
import { Visit } from './visit.js';

/** Tyle sekund wisi nad stołem nowa odznaka. */
const AWARD = 2.8;
/** Tyle ms z każdej klatki idzie na liczenie szans, zanim ktoś o nie zapyta. Policzone naraz zatrzymywały obraz akurat wtedy, gdy lecą karty. */
const THINK = 2;
/** Po tylu sekundach bez dotknięcia krupier przysypia. */
const DROWSY = 40;
const MUTE = { button: () => ({ hot: false, down: false }), announce() {} };

/**
 * Gra podaje: name, resume() (przerwane rozdanie wraca na stół), proceed() (gra czeka na ruch), advise() (rada przy bieżącym ruchu),
 * verdict() i cameo() (co powie Bolec po rozdaniu), reading() (ściąga), drawPrint() i drawPanel().
 */
export class Table extends Felt {
  constructor(game, options) {
    super(game, options);
    this.flying = new Set();
    this.plates = []; // tabliczki, które czekają na swoją kolej
    this.phase = 'bet';
    this.shown = 0;
    this.still = 0; // od ilu klatek na stole nic się nie dzieje
    this.idle = 0; // od ilu sekund nikt nie dotknął ekranu
    this.ticked = -Infinity;
    this.voice = '';
    this.skits.done = (name) => this.gossip(name);
  }

  /** Na którym piętrze stoi ten stół: '' to sala, 'tower' wieża, 'deep' ten drugi komplet. */
  get floor() { return ''; }

  get deep() { return this.floor === 'deep'; }

  get guest() { return this.game.guest; }

  get seat() { return this.game.seat(this.name, this.floor); }

  /** Czy Bolec ma teraz podpowiadać. */
  get hints() { return this.seat.hints; }

  get busy() { return super.busy || this.pop.moving || this.flying.size > 0 || Boolean(this.prize || this.paper?.busy || this.sheet?.moving); }

  enter({ graduate = false } = {}) {
    const { seat, guest } = this, met = guest.store.get('met') || [], first = (!this.floor || !GAMES.includes(this.name)) && !met.includes(this.name) && !graduate;
    this.settleDown();
    this.clean();
    this.candles.light();
    Object.assign(this, { paper: null, plates: [], sheet: null, tip: null, aside: false, keep: false, asked: 0, lost: false, hinted: false, joked: false, dared: new Set() });
    this.joker.vanish();
    this.open('bet');
    const hello = graduate ? { topic: 'welcome.graduate', mood: 'happy' } : welcome(seat, { first });
    this.warm();
    if (seat.playing) this.resume();
    this.arrange(true);
    this.stackUp();
    this.jolt = 0; // stosik już leżał, nikt go teraz nie dokłada
    if (guest.due && !seat.playing && !this.deep) { this.visit(); return; }
    if (seat.broke) { this.rescue(); return; }
    if (!this.hints && !first) { if (seat.playing) this.proceed(); return; }
    if (first) guest.store.set({ met: [...met, this.name] });
    this.clock.wait(450).then(() => {
      this.joker.enter();
      this.joker.quip({ ...hello, first });
      return this.clock.wait(seat.playing ? 2400 : 0);
    }).then(() => { if (seat.playing && this.phase === 'busy') this.proceed(); });
  }

  leave() { super.leave(); this.settleDown(); this.prize = null; }

  /** Przerywa animacje, które dotyczą tylko wyglądu, i pokazuje stan końcowy. */
  settleDown() {
    this.clock.clear();
    this.flying.clear();
    this.chips?.clear();
    this.pop.jump(0);
    this.seat.extra = null;
    this.shown = this.guest.balance;
  }

  /** Portfel bez tego, co dopiero dołoży albo zabierze napój. */
  get settled() { return this.guest.balance - (this.seat.extra?.sum ?? 0); }

  open(phase) {
    // palec, który stukał w poprzedni guzik albo poganiał karty, nie trafi przypadkiem w nowy
    this.guard = phase === 'bet' || this.hurry ? this.game.time + 0.35 : 0;
    this.phase = phase;
    this.hurry = false;
  }

  /** Muzyka gęstnieje z każdą wygraną z rzędu. */
  warm() { audio.scene('table', Math.max(0, Math.min(3, this.seat.session.streak - 1))); }

  /** Każde dotknięcie: budzi krupiera, a w trakcie rozdawania przyspiesza karty. */
  rush() {
    this.idle = 0;
    this.house.rouse();
    if (this.phase === 'busy' && !this.sheet?.open) this.hurry = true;
  }

  /** Wierzch stosiku, tu ląduje żeton. */
  get top() { const [x, y] = this.at.stack; return [x + 11, y - (this.heap.length + this.chips.size) * 4]; }

  /** Dokłada monety z portfela do stawki na stole. */
  async wager(amount) {
    const [bx, by] = this.at.hud;
    this.shown -= amount;
    this.pop.speed = -40;
    await this.toss(change(amount, this.highest)[0] ?? 0, [bx + 12, by + 10], this.top, 230);
    this.pot += amount;
  }

  async run(events) {
    for (const event of events) { await this.beat(event); await this.steps[event.type](this, event); }
    if (this.seat.playing) { await this.clock.wait(270); this.proceed(); }
  }

  /** Pauza przed zdarzeniem. Korzysta z niej samouczek. */
  beat() {}

  /** Ustawiona talia do testów; undefined to uczciwe tasowanie. */
  deck() { return this.game.rig?.(this.name); }

  /* ---------- podpowiedzi ---------- */

  /** Bolec przysiada się i podpowiada albo daje spokój i zagląda tylko od święta. */
  toggle() {
    const on = this.seat.toggle();
    this.asked = 0;
    this.quiet();
    if (on && this.deciding) this.advise();
    else this.speak({ topic: on ? 'hints.on' : 'hints.off', mood: on ? 'happy' : 'wink' });
  }

  /** Rada wraca w nowym języku, a reszta milknie. */
  translated() { this.joker.hush(); this.quiet(); if (this.hints && this.deciding) this.advise(); }

  /** Czy gra czeka teraz na ruch, przy którym jest co podpowiedzieć. */
  get deciding() { return this.phase !== 'bet' && this.phase !== 'busy'; }

  /** Rada dla tego, co leży na stole. */
  advise() {}

  /** Podpowiedzi znikają ze stołu. */
  quiet() { this.tip = null; for (const hand of this.piles) hand.note = ''; }

  /** Rada w dymku. Wraca do niego, gdy Bolec powie coś po drodze. */
  suggest({ topic, mood, params }) {
    this.tip = { text: quip(topic, params), mood };
    this.aside = false;
    this.joker.enter();
    this.joker.say(this.tip.text, this.tip.mood);
  }

  /** Mina Bolca zaraz po ruchu. */
  react(line) {
    if (line) this.joker.quip(line);
    else { this.joker.hush(); this.joker.mood = 'wink'; }
  }

  /* ---------- po rozdaniu ---------- */

  /** Co Bolec powie po rozdaniu. Bez podpowiedzi zwykle milczy. */
  comment() { return this.hints ? this.verdict() : this.cameo(); }

  verdict() { return null; }

  cameo() { return null; }

  /** Koniec rozdania: komentarz, muzyka i otwarty stół. */
  conclude() {
    const line = this.comment();
    if (line) this.speak(line);
    // po pierwszym błędzie Bolec raz pokaże, gdzie leży ściąga
    if (this.hints && (this.seat.worst ?? 'good') !== 'good' && !this.hinted && !this.guest.store.get('sheet')) this.lost = this.hinted = true;
    this.warm();
    this.keep = false;
    this.open('bet');
    this.asked = 0;
    this.ticked = this.game.time; // licznik do zdrapki właśnie się przesunął
    this.skits.count();
    this.announce();
  }

  /** Napój zadziałał albo zlecenie z baru jest gotowe: na każde z nich czeka tabliczka. */
  announce() {
    const { seat: { extra }, guest: { bar }, plates } = this;
    if (extra) plates.push({ art: notice(glass(extra.id), `glass-${extra.id}`, t('bar.title'), find(`bar.drinks.${extra.id}`)[0], extra.sum), extra });
    for (const id of bar.news.splice(0)) plates.push({ art: notice(QUEST, 'quest', t(id === 'gala' ? 'gala.ready' : 'bar.ready'), t('bar.reward', { sum: id === 'gala' ? GALA_PRIZE : LIST[id].prize })), quest: true });
  }

  /** Od takiej wygranej jest co świętować. */
  get feast() { return 400; }

  async payout(amount, coins, [sx, sy] = this.at.stack) {
    const from = this.shown, [bx, by] = this.at.hud;
    this.pot = 0;
    await Promise.all(Array.from({ length: coins }, async (_, i) => {
      await this.clock.wait(i * 55);
      const coin = { x: sx + 11, y: sy - 4, t: 0 }, bend = [sx + 60 + Math.random() * 50, (sy + by) / 2 - 10 + Math.random() * 30];
      this.flying.add(coin);
      await this.clock.run(430, (t) => {
        const u = 1 - t;
        coin.x = u * u * (sx + 11) + 2 * u * t * bend[0] + t * t * (bx + 9);
        coin.y = u * u * (sy - 4) + 2 * u * t * bend[1] + t * t * (by + 9);
        coin.t = t;
      });
      this.flying.delete(coin);
      this.shown = Math.round(from + (amount * (i + 1)) / coins);
      this.pop.speed = 60;
      audio.play('coin', i);
    }));
    this.shown = this.settled;
  }

  /** Po rozliczeniu: zdrapka na nowy start albo za wytrwałość. */
  reward() {
    const { seat, guest } = this;
    if (seat.broke) { this.clock.wait(500).then(() => this.rescue()); return; }
    if (guest.tickets > 0 && guest.played % TICKET_EVERY === 0) {
      audio.play('ticket');
      this.speak(guest.tickets > 1 ? { topic: 'ticket.stack', mood: 'happy', params: { n: guest.tickets } } : { topic: 'ticket.bonus', mood: 'happy', params: { n: TICKET_EVERY } });
    }
  }

  /** Pusty portfel: najpierw idą zdrapki z zapasu, a gdy ich nie ma, Bolec daje ratunkową. Każda następna tego samego dnia jest mniejsza. */
  rescue() {
    const { tickets, ledger: { fallen } } = this.guest;
    this.joker.enter();
    this.joker.quip({ topic: tickets ? 'ticket.reserve' : `ticket.${['rescue', 'again', 'scraps'][Math.min(2, fallen)]}`, mood: tickets || !fallen ? 'wink' : 'sad' });
    this.scratch(tickets ? 'bonus' : 'rescue');
  }

  scratch(kind) {
    if (this.paper) return;
    this.joker.enter();
    this.lay(new Scratch(this, kind, (sum, next) => {
      this.paper = null;
      this.guest.claim(kind, sum);
      if (next) { this.settleDown(); this.pop.speed = 90; audio.play('coin', 5); this.scratch(kind); return; }
      this.earned(sum, { topic: 'ticket.done', mood: 'happy', params: { total: sum } });
    }));
  }

  /** Karta stałego gościa, przy pierwszym siadaniu danego dnia. */
  visit() {
    const { ledger } = this.guest, { visit, visits } = ledger, away = visit ? (Date.now() - Date.parse(visit)) / 864e5 : 0, last = visits % PRIZES.length === PRIZES.length - 1;
    this.joker.enter();
    this.joker.quip({ topic: `visit.${!visits ? 'first' : last ? 'last' : away > 4 ? 'back' : 'next'}`, mood: last ? 'shock' : 'happy' });
    this.lay(new Visit(this, (field, sum) => {
      this.paper = null;
      this.earned(sum, { topic: last ? 'visit.full' : 'visit.done', mood: 'happy', params: { total: sum, next: PRIZES[(field + 1) % PRIZES.length] } });
    }));
  }

  lay(paper) { this.paper = paper; paper.resize(this.screen); }

  /** Monety z prezentu są już w portfelu, a teraz lecą do licznika. */
  earned(sum, line) {
    this.speak(line);
    this.payout(sum, 12).then(() => this.ante());
    this.open('bet');
  }

  /** Co jeszcze zrobić, gdy monety doleciały do portfela. */
  ante() {}

  /* ---------- odznaki ---------- */

  /** Czy przy tym stole kasyno płaci za odznaki. */
  get generous() { return true; }

  /**
   * Nowa odznaka zjeżdża z góry, gdy na stole nic się nie dzieje. Portfel wie o niej wcześniej, bo wyprzedza karty.
   * Premia jest w nim od razu, a monety lecą do licznika, gdy plakietka się schowa.
   */
  honour(dt) {
    const { generous, guest, joker, game: { guest: { ledger } } } = this;
    if (this.prize && (this.prize.age += dt) > AWARD) this.prize = null;
    // jedna pusta klatka to za mało: między dwoma krokami tej samej animacji zegar też przez chwilę nic nie ma
    this.still = this.phase !== 'bet' || this.clock.busy || this.paper ? 0 : this.still + 1;
    if (this.prize || this.still < 2) return;
    if (this.plates.length) { this.present(this.plates.shift()); return; }
    if (generous && this.shown < guest.balance) {
      this.payout(guest.balance - this.shown, 9, [this.at.cx - 11, this.at.hud[1] + 14]).then(() => this.ante());
    } else if (ledger.news.length) {
      const id = ledger.news.shift(), sum = generous && ledger.unpaid ? guest.premium(1) : 0;
      this.prize = { art: award(id, t('folder.earned'), find(`badges.${id}`)[0], sum), medal: true, age: 0 };
      audio.play('award');
      this.game.buzz([15, 40, 15]);
    } else if (generous && ledger.unpaid && !joker.talking && !(joker.speech && joker.quiet < 2)) {
      // odznaki sprzed wersji z premiami i te, których ten stół nie ogłaszał
      const total = guest.premium();
      this.speak({ topic: 'premium', mood: 'happy', params: { total } });
      this.payout(total, 12).then(() => this.ante());
    }
  }

  /** Pokazuje tabliczkę. Gdy napój coś dołożył, monety lecą prosto z niej, a gdy zabrał, schodzą z portfela. */
  present({ art, extra, quest }) {
    const { guest, at: { cx, hud: [hx, hy] } } = this;
    this.prize = { art, age: 0 };
    audio.play(quest ? 'award' : 'charm');
    if (!extra || !this.seat.extra) return;
    this.seat.extra = null;
    if (extra.sum > 0) { this.payout(extra.sum, 6, [cx - 11, hy + 14]).then(() => this.ante()); return; }
    this.shown = guest.balance;
    this.pop.speed = -60;
    this.toss(change(-extra.sum, this.highest)[0] ?? 0, [hx + 12, hy + 10], [cx, hy + 14], 380);
  }

  drawPrize(s) {
    if (!this.prize) return;
    const { art, age, medal } = this.prize, out = 1 - ease.out(Math.min(1, age / 0.3)) + ease.inOut(Math.max(0, (age - AWARD + 0.35) / 0.35));
    const x = Math.round(this.at.cx - art.w / 2), y = Math.round(this.at.hud[1] - 2 - out * (this.at.hud[1] + art.h));
    s.shadow(art, x + 2, y + 3).blit(art, x, y);
    // błysk przechodzi po medalu
    if (medal) for (let i = 0; i < 25; i++) for (let j = 0; j < 4; j++) { const px = x + 4 + Math.round((age - 0.3) * 60) - i + j, py = y + 3 + i; if (px >= x + 5 && px < x + 28 && Math.hypot(px - x - 16, py - y - 15) < 11) s.set(px, py, LIGHTER[s.get(px, py)]); }
  }

  /* ---------- życie sali ---------- */

  /** Scenki, które mogą się tu rozegrać: po kolei nazwy z actors/skits.js. */
  get acts() { return ['moth', 'mouse']; }

  /** Czy przy tym stole wolno się rozpraszać. */
  get playful() { return true; }

  /** W spokojnej chwili raz na kilkanaście rozdań rozgrywa się mała scenka, a krupier bez zajęcia przysypia. */
  amuse(dt) {
    const { phase, clock, paper, prize, game, skits, house } = this;
    this.idle += dt;
    if (!this.playful || game.calm || clock.busy || paper || prize || !['bet', 'play'].includes(phase)) return;
    skits.wait(dt);
    if (this.idle > DROWSY && !skits.busy) house.doze();
  }

  /** Z włączonymi podpowiedziami Bolec powie coś o scence, o ile nie ma teraz nic ważniejszego do powiedzenia. */
  gossip(name) {
    const { hints, phase, joker, paper, lost } = this;
    if (hints && phase === 'bet' && joker.here && !joker.talking && !paper && !lost) this.speak({ topic: `skit.${name}`, mood: 'wink' });
  }

  /* ---------- ściąga ---------- */

  /** Ściąga nad stołem, w każdej chwili. Dopóki leży, gra stoi. */
  study() {
    this.hurry = false;
    this.sheet = this.reading();
    this.guest.store.set({ sheet: true });
  }

  /** Ściąga wraca pod stół, a palec, który ją zamknął, nie trafia przypadkiem w przycisk pod spodem. */
  studied() {
    this.guard = Math.max(this.guard, this.game.time + 0.35);
    if (this.hints && this.phase !== 'busy' && (!this.joked || Math.random() < 0.25)) this.remark({ topic: 'sheet.back', mood: 'smug', first: !this.joked });
    this.joked = true;
  }

  /** Czy coś leży na wierzchu. Wstecz na telefonie najpierw to zamyka. */
  get covered() { return Boolean(this.sheet?.open); }

  /** Zamyka to, co leży na wierzchu. Zwraca, czy było co zamknąć. */
  fold() {
    if (!this.covered) return false;
    this.sheet.close();
    return true;
  }

  /* ---------- Bolec ---------- */

  speak(line) { this.joker.enter(); this.joker.quip(line); this.aside = false; }

  /** Uwaga o stawce, każda najwyżej raz na posiedzenie. */
  dare(topic, mood) {
    if (this.dared.has(topic)) return false;
    this.dared.add(topic);
    this.speak({ topic, mood });
    return true;
  }

  /** Wtrącenie: po chwili w dymku wraca rada, bo jest ważniejsza. */
  remark(line) { this.speak(line); this.aside = Boolean(this.tip) && this.phase !== 'busy'; }

  listen() {
    const { joker, hints, phase } = this;
    if (!joker.here || joker.talking || this.paper) return;
    if (this.lost && phase === 'bet' && joker.quiet > 2.2) {
      this.lost = false;
      this.speak({ topic: 'sheet.hint', mood: 'wink' });
      return;
    }
    if (this.aside && joker.quiet > 2.4) {
      this.aside = false;
      if (this.tip && phase !== 'busy') { joker.say(this.tip.text, this.tip.mood); joker.typed = joker.length; }
    }
    if (!hints) {
      if (!this.keep && !this.asks && joker.quiet > (phase === 'bet' ? 4.5 : 1.3)) joker.leave();
    } else if (joker.quiet > 16 && this.asked < 3 && phase !== 'busy') {
      this.asked++;
      this.remark({ topic: 'idle', mood: 'idle' });
    }
  }

  /** Czy ktoś przy stole czeka na odpowiedź i Bolec ma na ten temat zdanie w każdym trybie. */
  get asks() { return false; }

  /* ---------- klatka ---------- */

  resize(screen) { super.resize(screen); this.paper?.resize(screen); this.sheet?.resize(screen); }

  update(dt) {
    this.sheet?.update(dt);
    if (this.sheet?.open) {
      // ręka czeka w pół ruchu, a sala dalej żyje
      for (const it of [this.cat, this.candles, this.house, this.skits]) it.update(dt);
      return;
    }
    if (this.sheet && !this.sheet.moving) this.sheet = null;
    super.update(dt);
    for (const end = performance.now() + THINK; performance.now() < end && this.seat.think?.(););
    this.pop.update(dt);
    this.paper?.update(dt);
    this.honour(dt);
    this.amuse(dt);
    this.listen();
  }

  draw(s, ui) {
    const over = this.paper || this.sheet?.open ? MUTE : ui;
    ui.announce(this.sheet?.open ? this.sheet.spoken : this.spoken);
    this.drawRoom(s);
    this.drawPrint(s);
    this.drawSlot(s, over);
    this.drawCards(s);
    this.drawTicket(s, over);
    this.drawGlass(s, over);
    this.drawSums(s);
    this.drawJoker(s);
    this.drawPanel(s, over);
    this.drawHud(s, over);
    this.drawAir(s);
    for (const { x, y, t: at } of this.flying) s.blit(COIN[Math.floor(at * 12) % 4], x - 4, y - 4);
    this.paper?.draw(s, ui);
    this.sheet?.draw(s, ui);
    this.drawPrize(s);
  }

  /** Dla czytnika ekranu: co na stole i co mówi Bolec. */
  get spoken() { return [this.voice, this.joker.text?.replaceAll('*', '')].filter(Boolean).join(' '); }

  /** Kolor nadruku na suknie. */
  get ink() { return this.cloth?.[C.e4] ?? 'e4'; }

  /** Podmiana kolorów sukna albo null, gdy leży zwykłe, zielone. */
  get cloth() { return dye(); }

  /** Czy gra się tu bez stołu: bandyta stoi pod ścianą, a znak leży na posadzce. Sukna ze sklepiku nie mają tam czego przykryć. */
  get tableless() { return false; }

  /** Które sukno leży na tym stole. */
  get pattern() { return look.cloth; }

  /** Napis wyszyty na suknie. Na wzorze dostaje ciemną obwódkę, bo inaczej nie dałoby się go przeczytać. */
  sew(s, font, text, x, y, ink = this.ink) {
    if (this.pattern in WEAVES) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) font.center(s, text, x + a, y + b, 'n0');
    font.center(s, text, x, y, ink);
  }

  /** Podmiana kolorów drewna na tablicach i kole. */
  get wood() { return null; }

  /** Zasady nadrukowane na suknie, jak na prawdziwym stole. */
  drawPrint() {}

  /** Imię gracza wyszyte na suknie przed jego krzesłem, między dwoma znakami kart. */
  drawPlace(s, y, ink) {
    const { guest: { ledger: { name } }, at: { cx } } = this, room = 150;
    if (!name) return;
    const text = name.toUpperCase(), font = royal10.measure(text) <= room ? royal10 : small7, half = font.measure(text) / 2;
    this.sew(s, font, text, cx, y + (font === royal10 ? 0 : 2), ink);
    if (half * 2 + 26 <= room) s.blit(pip('spade', ink), Math.round(cx - half - 13), y + 2).blit(pip('heart', ink), Math.round(cx + half + 6), y + 2);
  }

  /** Napój z baru stoi obok licznika zdrapek, póki działa. */
  get glassAt() { const [x, y] = this.at.ticket; return [x + TICKET_ICON.w + 13, y]; }

  /** Stuknięcie przypomina, co ten napój robi. */
  drawGlass(s, ui) {
    const { guest: { bar }, glassAt: [gx, y], game: { time }, seat } = this, id = seat.brew ?? bar.drink?.id;
    if (!id || this.floor) return;
    const { left = 1 } = bar.drink ?? {}, on = Boolean(seat.brew) || bar.works(this.name), many = !DRINKS[id].keeps && left > 1, text = t('bar.left', { left });
    const state = ui.button('glass', [gx - 2, y - 3, GLASS_W + 4, GLASS_H + 6], t('bar.glassLabel', { name: find(`bar.drinks.${id}`)[0], left: text }), () => this.speak({ topic: `glass.${on ? id : 'idle'}`, mood: 'wink', params: { left: text } }), { keys: ['j'] });
    const art = glass(id), top = y - (state.hot ? 2 : 0) + (state.down ? 1 : 0);
    s.shadow(art, gx + 1, top + 2).blit(art, gx, top, { map: on ? null : DARKER });
    if (seat.brew) for (let i = 0; i < 3; i++) { const a = (time * 0.8 + i / 3) % 1; s.set(gx + 4 + i * 4, top + 4 - Math.round(a * 9), a < 0.6 ? 'g5' : 'g3'); }
    if (!many) return;
    s.panel(gx + GLASS_W - 6, top + GLASS_H - 8, 9, 11, 'n0', 2).panel(gx + GLASS_W - 5, top + GLASS_H - 7, 7, 9, 'n1', 1);
    small7.center(s, String(left), gx + GLASS_W - 1, top + GLASS_H - 6, 'g5');
  }

  /** Ile rozdań zostało do następnej zdrapki. */
  get toGo() { return TICKET_EVERY - (this.guest.played % TICKET_EVERY); }

  /**
   * Za ile rozdań będzie następna zdrapka. Dopóki żadnej nie ma, licznik zajmuje jej miejsce, a stuknięcie tłumaczy, o co chodzi.
   * Gdy jakaś już czeka, zostaje pod nią w niższej wersji, bo rozdania liczą się dalej także wtedy, gdy nikt nie drapie.
   */
  drawSlot(s, ui) {
    if (this.phase !== 'bet') return;
    const { toGo: left, guest: { tickets }, at: { ticket: [x, y] } } = this, low = tickets > 0;
    const state = low ? {} : ui.button('ticket-wait', this.ticketBox, t('ticket.wait', { left }), () => this.explain(left), { keys: ['z'] });
    const art = ticketSlot(t('ticket.in', { left }), this.progress, { low, fresh: this.game.time - this.ticked < 0.9 });
    s.blit(art, x - 1, y + (low ? TICKET_ICON.h - 1 : 0) - (state.hot ? 1 : 0) + (state.down ? 1 : 0));
  }

  explain(left) {
    this.speak({ topic: 'ticket.wait', mood: 'wink', params: { n: TICKET_EVERY, left }, first: !this.explained });
    this.explained = true;
  }

  get ticketBox() { const [x, y] = this.at.ticket; return [x - 3, y - 4, TICKET_ICON.w + 6, TICKET_ICON.h + 8 + (this.guest.tickets ? LOW - 1 : 0)]; }

  drawTicket(s, ui) {
    if (!this.guest.tickets || this.phase !== 'bet') return;
    const { tickets } = this.guest, [x, y] = this.at.ticket, [left, top, w, h] = this.ticketBox, stack = ticketStack(tickets), up = TICKET_ICON.h - stack.h;
    const state = ui.button('ticket', [left, top, Math.max(w, Math.min(42, stack.w + 3)), h], `${t('ticket.title')}: ${tickets}. ${t('ticket.wait', { left: this.toGo })}`, () => { this.settleDown(); this.joker.hush(); this.scratch('bonus'); }, { keys: ['z'] });
    const time = this.game.time % 2.4, tilt = time < 0.5 ? Math.sin(time * 38) * 6 : 0, art = tilt ? stack.rotated(tilt) : stack;
    s.shadow(art, x + 1, y + up + 2).blit(art, x, y + up - (state.hot ? 2 : 0) + (state.down ? 1 : 0));
  }

  drawHud(s, ui) {
    this.drawWallet(s, this.shown, this.progress);
    corner(s, ui, this.game, this.at.icons, { exit: () => this.exit(), exitLabel: this.exitLabel, ...this.help });
  }

  /** Jaka część drogi do następnej zdrapki już za nami. */
  get progress() { return (this.guest.played % TICKET_EVERY) / TICKET_EVERY; }

  /** Ściąga i przełącznik podpowiedzi w rogu. */
  get help() { return { sheet: () => this.study(), fresh: !this.guest.store.get('sheet'), hints: this.hints, toggle: () => this.toggle() }; }

  /** Czy przy wyjściu jest co podsumować. */
  get worthy() { return this.seat.session.count > 0 && !this.seat.playing; }

  get exitLabel() { return t(this.worthy ? 'ui.sumLabel' : this.floor ? 'tower.back' : 'ui.hallLabel'); }

  exit() { if (this.worthy) this.game.go('summary', { name: this.name, floor: this.floor }); else this.game.go(this.floor || 'hall'); }

  drawPanel() {}

  /** Miejsca na count przycisków ruchów w jednym rzędzie. */
  slots(count) {
    const { at } = this, w = Math.min(count === 2 ? 130 : 108, Math.floor((at.content - 21) / 4)), x0 = Math.round(at.cx - (w * count + 3 * (count - 1)) / 2);
    return Array.from({ length: count }, (_, i) => [x0 + i * (w + 3), at.panelY + 12, w, at.row]);
  }

  /** Przycisk ruchu: { id, ramp, key, label, sub, percent, best, off, act }. */
  drawMove(s, ui, box, { id, ramp, key, label, sub, percent = null, best = false, off = false, act }) {
    const name = percent === null ? `${label}, ${sub}` : `${t('ui.odds', { label, sub, percent })}${best ? `, ${t('ui.best')}` : ''}`;
    const state = ui.button(id, box, name, act, { off, keys: [key] });
    s.blit(button({ w: box[2], h: box[3], ramp, label, sub, percent, best, off, hint: this.game.hover ? key.toUpperCase() : '', ...state }), box[0], box[1]);
    if (best) this.crown(s, box);
  }

  /** Korona nad ruchem zgodnym ze strategią. */
  crown(s, [x, y, w]) { s.blit(CROWN, x + Math.round(w / 2) - 6, y - 6 - Math.round(Math.abs(Math.sin(this.game.time * 4)) * 2)); }

  /* ---------- dotyk ---------- */

  tap(x, y) {
    if (this.sheet?.open) { this.sheet.press(x, y); return; }
    if (this.paper) { this.paper.press(x, y); return; }
    const what = this.touch(x, y);
    if (what === 'cat') this.game.guest.ledger.pet();
    const chatty = this.hints && this.joker.here && this.phase !== 'busy';
    if (what === 'dealer') {
      this.whisper = t('dealer.silence');
      this.clock.wait(900).then(() => { this.whisper = this.question; });
    }
    if (what === 'joker') this.remark(this.joker.prodded('poke'));
    else if (chatty && ['cat', 'dealer', 'candle'].includes(what) && Math.random() < 0.6) this.remark({ topic: what, mood: 'wink' });
  }

  /** Pytanie krupiera, na które ktoś ma teraz odpowiedzieć. */
  get question() { return ''; }

  drag(x, y) { if (this.sheet?.open) this.sheet.point(x, y); else this.paper?.drag(x, y); }

  /** Mysz bez wciśniętego przycisku. */
  hover(x, y) { if (this.sheet?.open) this.sheet.point(x, y); }

  drop() { this.paper?.lift(); }
}

/** Kartka ze zleceniem przybita gwoździem. */
const QUEST = Surface.from(`
.....kkkkk........
.kkkkkRqRkkkkkkkk.
.kLLLLkRkLLLLLLIk.
.kLLLLLkLLLLLLLIk.
.kLiiiiiiiiiiLLIk.
.kLLLLLLLLLLLLLIk.
.kLiiiiiiiLLLEEIk.
.kLLLLLLLLLLEELIk.
.kLiiiiiEELEELLIk.
.kLLLLLLLEEELLLIk.
.kLiiiiiLLELLLLIk.
.kLLLLLLLLLLLIIIk.
.kIIIIIIIIIIIkkk..
.kkkkkkkkkkkkk....`, { k: 'n0', R: 'r3', q: 'r4', L: 'i4', I: 'i3', i: 'i1', E: 'e3' });

const CROWN = Surface.from(`
k...kk...k..
Wk.kWWk.kWk.
WWkWWWWkWWk.
WWWWYYWWWYk.
YYYYYYYYYYk.
kkkkkkkkkkk.`.replaceAll('\n', '\n.'), { k: 'n0', W: 'g4', Y: 'g3' }).outlined('n0');
