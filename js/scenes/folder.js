/*
 * Teczka gracza: imię, liczby od pierwszego rozdania, pieczątki za kolejne dni, odznaki, bilans każdego stołu, rzeczy do poćwiczenia,
 * sprawdzian z uczciwości kasyna i kilka zdań o grze.
 */
import { medal } from '../art/badges.js';
import { COIN } from '../art/chips.js';
import { royal10, small7, tiny5 } from '../art/font.js';
import { sticker } from '../art/nametag.js';
import { INFO, curve, entry, proof, score, strip } from '../art/receipt.js';
import { field, rowName } from '../art/sheet.js';
import { pip } from '../art/suits.js';
import { seal } from '../art/ticket.js';
import { plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { seal as lock, unseal } from '../core/vault.js';
import { VERSION } from '../core/version.js';
import { brief, lasted, money, signed } from '../game/talk.js';
import { ALL, BADGES, EXTRA, GAMES, GOALS, PLAYED, SAMPLE, gameDay, neat, today } from '../game/ledger.js';
import { PREMIUM, PRIZES, whole } from '../game/guest.js';
import { DEALER, SHEET, decode } from '../game/blackjack/strategy.js';
import { TOTAL } from '../game/story.js';
import { BOOST } from '../game/ticket.js';
import { dayName, fill, find, forgetLines, t } from '../i18n/index.js';
import { DARKER } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { Papers } from './papers.js';

/** Klepsydra przy czasie gry. */
const SAND = Surface.from(`
nnnnnnn
.n...n.
.niiin.
..nin..
...n...
..n.n..
.n.i.n.
.niiin.
nnnnnnn`, { n: 'n2', i: 'g3' });
const TAG = 7; // góra naklejki z imieniem
const HEAD = 155; // tu kończy się karta z liczbami
const ROW = 6; // tyle odznak w rzędzie
const SPOTS = 4; // tyle pól do poćwiczenia naraz
const SUITS = ['spade', 'heart', 'club', 'diamond'];
const SITE = 'https://pejpero.com', CONTACT = `${SITE}/contact`;
/** Tusz z nazwą ruchu. Jasne kolory ze ściągi zginęłyby na papierze. */
const INK = { hit: 'e3', stand: 'r3', double: 'g1', split: 'b3' };
/** Tyle sekund przycisk czeka na potwierdzenie kasowania. */
const DOUBT = 6;

export class Folder extends Papers {
  get title() { return t('folder.title'); }

  enter() {
    const { ledger } = this.game.guest;
    Object.assign(this, { ledger, fresh: [...ledger.unseen], doubt: 0, found: null, patience: 4, told: false });
    this.chosen = this.fresh.at(-1) || this.next;
    ledger.see();
    audio.scene('summary');
    this.lay();
    this.clock.wait(560).then(() => this.reveal());
  }

  exit() { this.game.go('hall'); }

  /** Odznaka, do której najbliżej. */
  get next() {
    const far = (id) => { const [have, goal] = this.progress(id) || [0, 1]; return have / goal; };
    return BADGES.filter((id) => !this.ledger.badges[id]).sort((a, b) => far(b) - far(a))[0] || BADGES.at(-1);
  }

  /** Monety w portfelu razem z tymi, które leżą na stołach w przerwanych rozdaniach. */
  get wealth() { return this.game.guest.balance; }

  progress(id) { return this.ledger.progress(id, this.wealth, this.game.guest.bar); }

  async reveal() {
    this.stamped = this.age;
    audio.play('stamp');
    this.game.shake(3, 0.25);
    await this.clock.wait(420);
    if (this.scroll > 20) return;
    this.joker.enter();
    await this.clock.wait(260);
    const fresh = this.fresh.some((id) => id !== EXTRA);
    this.joker.quip({ topic: `folder.${fresh ? 'fresh' : this.game.guest.tester && Math.random() < 0.5 ? 'tester' : this.ledger.hands ? 'hello' : 'empty'}`, mood: fresh ? 'happy' : 'wink' });
  }

  explain() { this.joker.enter(); this.joker.quip({ topic: 'folder.hello', mood: 'smug' }); }

  /** Jak działają pieczątki. Najważniejsze zdanie idzie jako pierwsze. */
  tell() {
    this.joker.enter();
    this.joker.quip({ topic: 'folder.stamps', mood: 'smug', first: !this.told });
    this.told = true;
  }

  /* ---------- papier ---------- */

  /** Papier maluje się raz. Każda część podaje rysunek i miejsca do stuknięcia: { id, box, label, act, href, paint }. */
  write() {
    const { list: { w }, sheet } = this;
    this.front = this.numbers(sheet.w, sheet.h + 6);
    this.spots = [];
    let y = 6;
    const parts = [this.stamps, this.badges, this.tables, this.homework, this.fairness, this.keep, this.about].map((part) => {
      const { art, spots = [] } = part.call(this, w), at = y;
      this.spots.push(...spots.map((spot) => ({ ...spot, box: [spot.box[0], spot.box[1] + at, spot.box[2], spot.box[3]] })));
      y += art.h + 9;
      return [art, at];
    });
    this.paper = strip(w, y + 8);
    for (const [art, at] of parts) this.paper.blit(art, 0, at);
  }

  /**
   * Imię na naklejce, liczby od pierwszego rozdania, a na dole ogólny bilans i jego wykres od pierwszego dnia do dziś.
   * W poziomie ta kartka się nie przewija, więc na niskim oknie wiersze stoją ciaśniej, a wykres jest niższy. Inaczej wchodził pod panel.
   */
  numbers(w, h) {
    const { ledger } = this, { hands, decisions, accuracy, naturals, best, streak, since, net } = ledger, s = strip(w, h, { bottom: false });
    const foot = this.list ? Math.min(HEAD, this.sheet.h - 4) : HEAD, tight = foot < HEAD, step = tight ? 10 : 11, line = 54 + step * 4, wave = line + (tight ? 15 : 18);
    s.blit(this.nameTag(w - 17), 8, TAG);
    entry(s, 31, t('summary.hands'), money(hands));
    score(s, 9, 41, ledger);
    entry(s, 54, t('summary.right'), decisions ? `${Math.round(accuracy * 100)}%` : '-', accuracy >= 0.8 ? 'e3' : 'r3');
    entry(s, 54 + step, t('folder.naturals'), money(naturals));
    entry(s, 54 + step * 2, t('folder.best'), best ? signed(best, brief) : '-', best ? 'e3' : 'n2');
    entry(s, 54 + step * 3, t('folder.streak'), streak || '-');
    const sum = signed(net, brief), now = t('folder.now');
    s.rect(8, line, 111, 1, 'n3');
    small7.draw(s, t('folder.net'), 9, line + 5, 'n1');
    royal10.draw(s, sum, 118 - royal10.measure(sum), line + 3, net > 0 ? 'e3' : net < 0 ? 'r3' : 'n2');
    // klepsydra pod pieczęcią: ile już trwa ta gra
    const spent = lasted(ledger.time), wide = SAND.w + 4 + small7.measure(spent), left = Math.round(118 + (w - 118 - 8 - wide) / 2) + 2;
    s.blit(SAND, left, line + 4);
    small7.draw(s, spent, left + SAND.w + 4, line + 5, 'n2');
    curve(s, [...ledger.curve, net], 9, wave, w - 20, foot - 13 - wave);
    // na wykresie, bo tam niczego nie zasłania, a widać ją na każdym zrzucie księgi
    const { tester } = this.game.guest;
    if (tester) { const art = proof(tester); s.blit(art, Math.round((w - art.w) / 2), foot - 11 - art.h); }
    if (since) small7.draw(s, dayName(since), 9, foot - 10, 'i0');
    if (since) small7.draw(s, now, w - 11 - small7.measure(now), foot - 10, 'i0');
    return s;
  }

  nameTag(w, state) { return sticker(this.ledger.name, w, t('folder.nameless'), state); }

  /** Nagłówek części z linią do końca wiersza. mark: znaczek zaraz za nazwą. */
  header(s, name, more = '', mark = null) {
    let from = small7.draw(s, t(name), 9, 8, 'r2') + 3;
    if (mark) { s.blit(mark, from, 7); from += mark.w + 3; }
    const to = s.w - 9 - (more ? small7.measure(more) + 4 : 0);
    s.rect(from, 11, to - from, 1, 'i1');
    if (more) small7.draw(s, more, s.w - 9 - small7.measure(more), 8, 'n3');
  }

  /** Wiersze zdania jeden pod drugim. Zwraca y pod ostatnim. */
  text(s, lines, x, y, ink) {
    for (const line of lines) { small7.draw(s, line, x, y, ink); y += 10; }
    return y;
  }

  /** Karta stałego gościa: ile pieczątek już jest i co z dzisiejszą, żeby nikt nie musiał pamiętać, czy ją odebrał. */
  stamps(w) {
    const { ledger: { visits, visit }, game: { guest: { played } } } = this, all = PRIZES.length, today = visit === gameDay(), done = visits % all || (today ? all : 0);
    const state = today ? (done === all ? 'full' : 'in') : played ? 'wait' : 'none', text = t(`folder.stamps.${state}`), lines = small7.wrap(text, w - 18);
    const s = new Surface(w, 49 + lines.length * 10), count = `${done}/${all}`, pitch = Math.min(28, Math.floor((w - 16) / all)), left = Math.round((w - pitch * all + 1) / 2), font = pitch < 24 ? tiny5 : small7;
    this.header(s, 'visit.title', count, INFO[0]);
    PRIZES.forEach((prize, i) => {
      const x = left + i * pitch, mid = x + (pitch - 1) / 2, next = !today && i === done;
      s.panel(x, 20, pitch - 1, 24, next ? 'r3' : today && i === done - 1 ? 'e3' : 'i1', 1).rect(x + 1, 21, pitch - 3, 22, 'i4');
      if (i < done) { const art = seal(i); s.blit(art, Math.round(mid - art.w / 2), Math.round(32 - art.h / 2)); } else font.center(s, String(prize), mid, font === small7 ? 29 : 30, next ? 'r3' : 'i0');
    });
    this.text(s, lines, 9, 49, { in: 'e3', full: 'e3', wait: 'r3', none: 'n2' }[state]);
    const paint = (to, [x, y], { hot }) => { if (hot) to.blit(INFO[1], x + 6 + small7.measure(t('visit.title')), y + 3); };
    return { art: s, spots: [{ id: 'stamps', box: [6, 4, w - 12, 42], label: `${t('visit.title')}: ${count}. ${text}`, act: () => this.tell(), paint }] };
  }

  /** Odznaki, pod nimi karteczka z opisem tej wybranej, a osobno, przy monecie, zdanie o tym, co każda daje. */
  badges(w) {
    const { ledger: { badges, earned }, chosen } = this, pitch = Math.floor((w - 12) / ROW), left = Math.round((w - pitch * ROW) / 2) + Math.floor((pitch - 25) / 2), foot = 21 + (ALL.length / ROW) * 28 + 8;
    const [name, how] = this.badge(chosen), progress = this.progress(chosen), day = badges[chosen], arrow = left + (ALL.indexOf(chosen) % ROW) * pitch + 12;
    const gain = small7.wrap(t('folder.premium', { sum: PREMIUM, extra: BOOST * 100, now: Math.round(earned * BOOST * 100) }), w - 30), s = new Surface(w, foot + 45 + gain.length * 10);
    this.header(s, 'folder.badges', `${earned}/${ALL.length}`);
    const spots = ALL.map((id, i) => {
      const x = left + (i % ROW) * pitch, y = 21 + Math.floor(i / ROW) * 28;
      s.blit(medal(id, Boolean(badges[id])), x, y);
      if (id === chosen) for (const [cx, cy, dx, dy] of [[-1, -1, 1, 1], [25, -1, -1, 1], [-1, 25, 1, -1], [25, 25, -1, -1]]) s.rect(Math.min(x + cx, x + cx + dx * 4), y + cy, 5, 1, 'r3').rect(x + cx, Math.min(y + cy, y + cy + dy * 4), 1, 5, 'r3');
      return { id: `badge-${id}`, box: [x - 1, y - 1, Math.min(27, pitch), 27], label: this.describe(id), act: () => this.choose(id), paint: (screen, [at, top], state) => this.shine(screen, at, top, id, state) };
    });
    s.panel(5, foot - 5, w - 10, 42, 'i1', 2).panel(6, foot - 4, w - 12, 40, 'i4', 1);
    for (let i = 0; i < 5; i++) s.set(arrow - 4 + i, foot - 5 - i, 'i1').set(arrow + 4 - i, foot - 5 - i, 'i1').rect(arrow - 3 + i, foot - 5 - i, 7 - i * 2, 1, 'i4');
    small7.draw(s, name, 10, foot, day ? 'r3' : 'n2');
    const note = day ? dayName(day) : progress ? progress.map(money).join('/') : '';
    small7.draw(s, note, w - 10 - small7.measure(note), foot, 'i0');
    this.text(s, small7.wrap(how, w - 20), 10, foot + 12, 'n3');
    s.blit(COIN[0], 9, foot + 44);
    this.text(s, gain, 21, foot + 44, 'i0');
    return { art: s, spots };
  }

  /** [nazwa, za co]. Ostatnia odznaka zdradza się dopiero temu, kto ją ma. */
  badge(id) {
    const [name, how] = find(id === EXTRA && !this.ledger.badges[id] ? 'folder.secret' : `badges.${id}`);
    return [name, fill(how, { n: id === 'miracle' ? GOALS[id] * 100 : money(GOALS[id] || 0) })];
  }

  /** Odznaka słowami, dla czytnika ekranu. */
  describe(id) {
    const [name, how] = this.badge(id), day = this.ledger.badges[id];
    return `${name}. ${how} ${day ? dayName(day) : t('folder.lockedLabel')}`;
  }

  choose(id) {
    if (this.chosen !== id) { this.chosen = id; this.write(); }
    if (this.joker.here) this.joker.leave(); // dymek mógłby zasłonić opis
  }

  /** Najechana odznaka ma ramkę, a wokół nowej lecą iskry. */
  shine(s, x, y, id, { hot }) {
    if (hot) s.frame(x, y, 27, 27, 'r4');
    if (!this.fresh.includes(id)) return;
    const { time } = this.game;
    for (let i = 0; i < 4; i++) {
      const clock = time * 0.7 + i / 4, at = clock % 1, turn = i * 2.4 + Math.floor(clock), cx = Math.round(x + 13 + Math.cos(turn) * 13), cy = Math.round(y + 13 + Math.sin(turn) * 13);
      if (at > 0.6) continue;
      s.set(cx, cy, 'i4');
      if (at > 0.15 && at < 0.45) s.set(cx + 1, cy, 'g4').set(cx - 1, cy, 'g4').set(cx, cy + 1, 'g4').set(cx, cy - 1, 'g4');
    }
  }

  /** Ile rozdań i jaki bilans przy każdym stole. */
  tables(w) {
    const { games } = this.ledger, { sold } = this.game.guest, list = PLAYED.filter((game) => GAMES.includes(game) || games[game].hands), s = new Surface(w, 21 + (list.length + sold) * 12), right = w - 9, mid = right - 52;
    this.header(s, 'folder.tables');
    list.forEach((game, i) => {
      const { hands, net } = games[game], y = 21 + i * 12, text = hands ? signed(net, brief) : '-';
      entry(s, y, find(`games.${game}`), money(hands), hands ? 'n1' : 'i0', mid);
      small7.draw(s, text, right - small7.measure(text), y, net > 0 ? 'e3' : net < 0 ? 'r3' : 'i0');
    });
    // jedna transakcja, która nie była grą
    if (sold) { const y = 21 + list.length * 12, text = signed(TOTAL, brief); entry(s, y, t('cellar.soul.row'), '1', 'n1', mid); small7.draw(s, text, right - small7.measure(text), y, 'r3'); }
    return { art: s };
  }

  /** Pola ściągi, na których trafiają się błędy. */
  homework(w) {
    const { weak, decisions } = this.ledger, spots = weak.map((spot) => [SHEET[Math.floor(spot / 10)], spot % 10]).filter(([row]) => row).slice(0, SPOTS);
    const lines = small7.wrap(t(spots.length ? 'folder.drill' : decisions ? 'folder.clean' : 'folder.unknown'), w - 18), s = new Surface(w, 21 + spots.length * 13 + lines.length * 10);
    this.header(s, 'folder.homework');
    spots.forEach(([row, column], i) => {
      const y = 21 + i * 13, move = decode(row.codes[column]), x = small7.draw(s, t('folder.spot', { you: rowName(row), up: DEALER[column] }), 25, y, 'n2');
      s.blit(field(row.codes[column], 11, 11), 9, y - 2);
      small7.draw(s, find(`moves.${move}`)[0], x + 4, y, INK[move]);
    });
    this.text(s, lines, 9, 21 + spots.length * 13, spots.length ? 'i0' : decisions ? 'e3' : 'n2');
    return { art: s };
  }

  /** Ile czego było, a ile powinno być przy uczciwej talii. */
  fairness(w) {
    const { hands, fair, odd } = this.ledger, few = hands < SAMPLE, table = few ? 0 : 15 + fair.length * 12;
    const verdict = small7.wrap(few ? t('folder.few', { n: SAMPLE, left: SAMPLE - hands }) : t(odd ? 'folder.odd' : 'folder.calm'), w - 18), why = small7.wrap(t('folder.why'), w - 18);
    const s = new Surface(w, 21 + table + (verdict.length + why.length) * 10 + 3);
    this.header(s, 'folder.fair');
    if (!few) {
      const due = w - 9, was = due - small7.measure(t('folder.due')) - 9, put = (text, x, y, ink) => small7.draw(s, text, x - small7.measure(text), y, ink);
      put(t('folder.was'), was, 21, 'i0');
      put(t('folder.due'), due, 21, 'i0');
      fair.forEach(([name, count, should], i) => {
        const y = 33 + i * 12;
        entry(s, y, t(`folder.${name}`), money(count), 'n1', was);
        put(money(Math.round(should)), due, y, 'n4');
      });
    }
    this.text(s, why, 9, this.text(s, verdict, 9, 21 + table, few ? 'n2' : odd ? 'r3' : 'e3') + 3, 'i0');
    return { art: s };
  }

  /** Akapity: każdy z małym znakiem karcianym na początku. */
  notes(w, name, texts) {
    const parts = texts.map((text) => small7.wrap(text, w - 28)), s = new Surface(w, 18 + parts.reduce((sum, part) => sum + part.length * 10 + 3, 0));
    this.header(s, name);
    let y = 21;
    parts.forEach((part, i) => { s.blit(pip(SUITS[i % 4], i % 2 ? 'r3' : 'n3'), 9, y); y = this.text(s, part, 20, y, 'n2') + 3; });
    return s;
  }

  /** Zapis do pliku i z pliku. */
  keep(w) {
    const text = this.notes(w, 'folder.keep', find('folder.file')), s = new Surface(w, text.h + 49).blit(text, 0, 0), box = (i) => [9, text.h + 3 + i * 23, w - 18, 20], load = () => (this.found ? t('folder.swap', this.found) : t('folder.load'));
    this.label(s, box(0), t('folder.save'));
    this.label(s, box(1), t('folder.load'));
    return {
      art: s, spots: [
        { id: 'save', box: box(0), label: t('folder.save'), act: () => this.store(), paint: (screen, at, state) => this.label(screen, at, t('folder.save'), state) },
        { id: 'load', box: box(1), label: t('folder.load'), act: () => this.fetch(), paint: (screen, at, state) => this.label(screen, at, load(), { ...state, sure: Boolean(this.found) }) },
      ],
    };
  }

  /** Zapisuje całą grę w zapieczętowanym pliku. */
  store() {
    const { guest, files } = this.game, plain = guest.ledger.name?.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/[^a-z]/g, '');
    files.save(`${['candlelight', guest.tester && `tester-${guest.tester}`, plain !== guest.tester && plain, today()].filter(Boolean).join('-')}.candle`, lock(guest.pack()));
    audio.play('stamp');
    this.say('kept', 'happy');
  }

  /** Pierwsze stuknięcie pyta o plik, a drugie, już po sprawdzeniu, co w nim jest, wczytuje go. */
  fetch() {
    const { game, found } = this;
    if (!found) { game.files.open((bytes) => { if (this.laid && this.game.guest) this.inspect(unseal(bytes)); }); return; }
    if (this.doubt > DOUBT * 2 - 0.6) return;
    game.guest.unpack(found.data);
    game.house.renew();
    forgetLines();
    audio.play('ticket');
    game.go('hall');
  }

  /** Co jest w pliku. Zapis tego samego gościa sprzed ostatnich rozdań nie wchodzi, bo inaczej każdą przegraną dałoby się cofnąć. */
  inspect(data) {
    const state = this.game.guest.weigh(data);
    if (state !== 'good') { audio.play('push'); this.say(state, state === 'broken' ? 'shock' : 'smug'); return; }
    this.found = { data, sum: brief(whole(data.balance, 0)), who: neat(data.ledger?.name ?? '') || t('folder.nameless') };
    this.doubt = DOUBT * 2;
    this.say('found', 'wink', { who: this.found.who, sum: this.found.sum });
  }

  say(topic, mood, params = {}) { this.joker.enter(); this.joker.quip({ topic: `folder.${topic}`, mood, params }); }

  /** Co z monetami i prywatnością, odnośnik do autora, wstęp jeszcze raz i kasowanie zapisu. */
  about(w) {
    const text = this.notes(w, 'folder.about', find('folder.facts')), s = new Surface(w, text.h + 84).blit(text, 0, 0), box = (i) => [9, text.h + 3 + i * 23, w - 18, 20];
    small7.center(s, t('folder.version', { version: VERSION }), w / 2, text.h + 76, 'i0');
    this.label(s, box(0), t('folder.contact'));
    this.label(s, box(1), t('story.replay'));
    this.label(s, box(2), t('folder.reset'));
    return {
      art: s, spots: [
        { id: 'contact', box: box(0), label: t('folder.contact'), href: CONTACT, paint: (screen, at, state) => this.label(screen, at, t('folder.contact'), state) },
        { id: 'replay', box: box(1), label: t('story.replayLabel'), act: () => this.game.go('prologue', { replay: true }), paint: (screen, at, state) => this.label(screen, at, t('story.replay'), state) },
        { id: 'reset', box: box(2), label: t('folder.reset'), act: () => this.reset(), paint: (screen, at, state) => this.label(screen, at, t(this.wiping ? 'folder.sure' : 'folder.reset'), { ...state, sure: this.wiping }) },
      ],
    };
  }

  /** Przycisk wydrukowany na papierze. */
  label(s, [x, y, w, h], text, { hot = false, down = false, sure = false } = {}) {
    s.blit(plaque(w, h, { fill: sure ? 'r3' : 'n2', edge: hot || sure ? 'g4' : 'n0' }), x, y, { map: down ? DARKER : null });
    small7.center(s, text, x + w / 2, y + 7, hot || sure ? 'g5' : 'i4');
  }

  /** Czy czeka na potwierdzenie kasowania. */
  get wiping() { return this.doubt > 0 && !this.found; }

  /** Pierwsze stuknięcie pyta, drugie kasuje wszystko oprócz języka i dźwięku. */
  reset() {
    if (!this.wiping) {
      this.found = null;
      this.doubt = DOUBT;
      this.joker.enter();
      this.joker.quip({ topic: 'folder.sure', mood: 'shock' });
      return;
    }
    if (this.doubt > DOUBT - 0.6) return; // dwa szybkie stuknięcia to jeszcze nie decyzja
    this.game.guest.forget();
    this.game.house.renew();
    forgetLines();
    audio.play('puff');
    this.game.go('prologue');
  }

  /* ---------- klatka ---------- */

  update(dt) {
    super.update(dt);
    this.doubt = Math.max(0, this.doubt - dt);
    if (!this.doubt) this.found = null;
  }

  get buttons() { return [{ id: 'quit', ramp: 'n', label: t('ui.back'), spoken: t('ui.hallLabel'), act: () => this.exit(), keys: ['escape', 'enter', ' '] }]; }

  /** Dla czytnika ekranu. */
  get spoken() {
    const { ledger: { name, hands, earned, grade, time }, chosen, joker } = this;
    return [`${this.title}. ${name ? `${name}. ` : ''}${t('summary.hands')}: ${hands}. ${t('folder.timeLabel')}: ${lasted(time)}. ${find(`summary.ranks.${grade || 'none'}`)}. ${t('folder.badges')}: ${earned}/${ALL.length}. ${this.describe(chosen)}.`, joker.text?.replaceAll('*', '')].filter(Boolean).join(' ');
  }

  drawHead(s, x, y, clip, ui) {
    const { front, sheet: { w } } = this, tag = [x + 8, Math.round(y) + TAG, w - 17, 20];
    s.shadow(front, x + 3, y + 3, { clip }).blit(front, x, y, { clip });
    if (this.stamped) this.drawStamp(s, this.ledger.grade, x + 118 + Math.round((w - 170) / 2), y + 28, clip);
    if (this.reachable(tag, clip)) s.blit(this.nameTag(tag[2], ui.button('name', tag, t('folder.nameLabel'), () => this.game.go('hello', { back: 'folder' }), { slide: true })), tag[0], tag[1]);
  }

  drawPaper(s, ui, x, y, clip) {
    s.shadow(this.paper, x + 3, y + 3, { clip }).blit(this.paper, x, y, { clip });
    for (const { id, box: [left, top, w, h], label, act = null, href, paint } of this.spots) {
      const box = [x + left, Math.round(y + top), w, h];
      if (this.reachable(box, clip)) paint(s, box, ui.button(id, box, label, act, { href, slide: true }));
    }
  }
}
