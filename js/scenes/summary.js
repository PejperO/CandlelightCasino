/*
 * Podsumowanie: paragon z kasyna. Liczby wskakują po kolei, na koniec spada pieczątka z oceną, a niżej
 * jest lista zagranych rąk z zaznaczonymi błędami.
 */
import { royal10, small7 } from '../art/font.js';
import { SHIELD, curve, entry, letterhead, miniHand, score, strip } from '../art/receipt.js';
import { plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { LABEL, signed, summaryQuip } from '../game/coach.js';
import { cards as parse, total } from '../game/deck.js';
import { find, t } from '../i18n/index.js';
import { Surface } from '../gfx/surface.js';
import { Papers } from './papers.js';

const HEAD = 143; // wysokość części z liczbami

export class Summary extends Papers {
  get title() { return t('summary.title'); }

  get head() { return HEAD; }

  enter({ school = false } = {}) {
    Object.assign(this, { school, session: this.game.seat.session, only: false, rows: 0 });
    audio.scene('summary');
    this.lay();
    this.clock.wait(500).then(() => this.reveal());
  }

  /** Do menu; następna gra to już nowa sesja. */
  exit() { this.game.seat.newSession(); this.game.go('menu'); }

  async reveal() {
    for (this.rows = 1; this.rows < 6; this.rows++) { audio.play('type'); await this.clock.wait(170); }
    this.drawn = this.age;
    await this.clock.wait(520);
    this.stamped = this.age;
    audio.play('stamp');
    this.game.shake(4, 0.3);
    this.game.buzz([25, 30, 50]);
    if (['S', 'A'].includes(this.session.grade)) { this.fx.confetti(this.sheet.x + this.sheet.w - 40, this.sheet.y + 46, 36); audio.play('win', 3); }
    await this.clock.wait(520);
    this.joker.enter();
    await this.clock.wait(260);
    if (this.scroll < 20) this.joker.quip(this.comment()); else this.joker.leave();
  }

  /** Dotknięcie w trakcie pokazuje wszystko od razu. */
  rush() { if (this.rows && !this.stamped) this.hurry = true; }

  get ready() { return Boolean(this.stamped); }

  comment() { return summaryQuip(this.session); }

  /* ---------- lista rąk ---------- */

  /** Lista rąk maluje się raz na osobnej powierzchni, a potem tylko się przesuwa. */
  write() {
    const { w } = this.list || this.sheet, top = 26;
    const records = (this.only ? this.session.mistakes : this.session.hands).slice().reverse(), parts = records.map((record) => this.entry(record, w));
    const body = parts.reduce((sum, part) => sum + part.h, 0) || 26;
    this.paper = strip(w, top + body + 14, { top: Boolean(this.list) });
    let y = top;
    for (const part of parts) { this.paper.blit(part, 0, y); y += part.h; }
    if (!parts.length) small7.center(this.paper, t('summary.none'), w / 2, y + 6, 'e3');
  }

  entry({ hands, dealer, net, notes, insurance }, w) {
    const rows = hands.length, wrong = notes.filter((note) => note.grade !== 'good');
    const lines = wrong.flatMap((note) => small7.wrap(note.move === 'insure' ? t('summary.insurance') : t('summary.better', { move: LABEL[note.move], sum: total(parse(note.cards)).sum, best: LABEL[note.best] }), w - 34));
    const s = new Surface(w, rows * 19 + lines.length * 10 + 7), right = w - 8, half = Math.floor((w - 60) / 2);
    s.rect(8, 0, w - 16, 1, 'i2');
    hands.forEach(({ cards }, i) => miniHand(s, parse(cards), 9, 4 + i * 19, half));
    const house = parse(dealer), y = 4 + ((rows - 1) * 19) / 2;
    miniHand(s, house, 9 + half + 10, y, half);
    small7.draw(s, ':', 9 + half + 3, y + 5, 'i0');
    const text = signed(net), ink = net > 0 ? 'e3' : net < 0 ? 'r3' : 'i0';
    small7.draw(s, text, right - small7.measure(text), y + 5, ink);
    if (insurance) s.blit(SHIELD, right - small7.measure(text) - 10, y + 5);
    lines.forEach((line, i) => {
      if (!i) s.rect(10, rows * 19 + 5, 5, 5, 'r4').rect(11, rows * 19 + 6, 3, 3, 'r3');
      small7.draw(s, line, 20, rows * 19 + 4 + i * 10, 'r2');
    });
    return s;
  }

  explain(topic) { this.joker.enter(); this.joker.quip({ topic: `summary.explain.${topic || 'rest'}`, mood: 'smug' }); }

  /** Co wyjaśnić po stuknięciu w tym miejscu paragonu. */
  what(x, y) {
    const { x: left, y: top, w } = this.sheet, row = y - top + (this.list ? 0 : this.scroll);
    if (this.clock.busy || x < left || x > left + w || y < top || row > HEAD) return null;
    return ['cost', 'luck'][Math.floor((row - 58) / 12)] || 'rest';
  }

  /* ---------- klatka ---------- */

  get buttons() {
    return [
      { id: 'quit', ramp: 'n', label: t('ui.menu'), spoken: t('ui.menuLabel'), act: () => this.exit(), keys: ['escape'] },
      { id: 'more', ramp: 'g', label: t('ui.more'), act: () => this.game.go('table', { school: this.school }), keys: ['enter', ' '] },
    ];
  }

  get spoken() {
    const { grade, right, decisions, net } = this.session;
    return `${this.title}. ${find(`summary.ranks.${grade || 'none'}`)}. ${t('summary.right')}: ${right}/${decisions}. ${t('summary.result')}: ${net}.`;
  }

  /** Górna część paragonu z liczbami. */
  drawHead(s, x, y, clip) {
    const { session, rows, age, sheet: { w, h } } = this, { net, decisions } = session, cost = Math.round(session.cost), luck = net + cost;
    const { name } = this.game.seat.ledger, p = letterhead(w, this.list ? Math.max(HEAD + 6, h + 6) : HEAD, name ? t('summary.guest', { name }) : undefined);
    const line = (n, ...more) => { if (rows > n) entry(p, 24 + n * 12, ...more); };
    line(0, t('summary.hands'), session.count);
    if (rows > 1) score(p, 9, 35, session);
    line(2, t('summary.right'), decisions ? `${session.right}/${decisions}` : '-', session.accuracy >= 0.8 ? 'e3' : 'r3');
    line(3, t('summary.cost'), cost ? signed(-cost) : '0', cost ? 'r3' : 'e3');
    line(4, t(luck < 0 ? 'summary.bad' : 'summary.luck'), signed(luck), luck < 0 ? 'r3' : 'e3');
    if (rows > 5) {
      const text = signed(net), ink = net > 0 ? 'e3' : net < 0 ? 'r3' : 'n2';
      p.rect(8, 84, 111, 1, 'n3');
      small7.draw(p, t('summary.result').toUpperCase(), 9, 90, 'n1');
      royal10.draw(p, text, 118 - royal10.measure(text), 88, ink);
      curve(p, session.curve, 9, 106, w - 20, 26, Math.min(1, (age - this.drawn) * 1.6));
    }
    s.shadow(p, x + 3, y + 3, { clip }).blit(p, x, y, { clip });
    if (this.stamped) this.drawStamp(s, session.grade, x + 118 + Math.round((w - 170) / 2), y + 24, clip);
  }

  drawPaper(s, ui, x, y, clip) {
    const { paper, only, session } = this, { w } = paper;
    s.shadow(paper, x + 3, y + 3, { clip }).blit(paper, x, y, { clip });
    const top = clip[1], bottom = top + clip[3];
    if (y + 6 < top || y + 22 > bottom) return;
    small7.draw(s, t('summary.you'), x + 9, y + 10, 'n1');
    small7.draw(s, t('summary.dealer'), x + 19 + Math.floor((w - 60) / 2), y + 10, 'n1');
    if (!session.mistakes.length) return;
    const label = t(only ? 'summary.all' : 'summary.wrong'), bw = small7.measure(label) + 10, box = [Math.round(x + w - bw - 7), Math.round(y + 6), bw, 15], reach = [box[0] - 3, box[1] - 4, bw + 6, 23];
    const state = this.reachable(reach, clip) ? ui.button('only', reach, label, () => { this.only = !this.only; this.write(); this.scroll = Math.min(this.scroll, this.limit); }, { keys: ['b'], slide: true }) : {};
    s.blit(plaque(bw, 15, { fill: state.hot || state.down ? 'r3' : only ? 'n2' : 'r2', edge: 'n0' }), box[0], box[1]);
    small7.draw(s, label, box[0] + 5, box[1] + 4, 'i4');
  }
}
