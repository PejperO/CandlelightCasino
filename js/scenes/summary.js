/*
 * Podsumowanie: paragon z kasyna. Liczby wskakują po kolei, na koniec spada pieczątka, a obok jest lista rozdań. Tam, gdzie
 * grę da się ocenić, pieczątka ma literę, a błędy są zaznaczone. Ruletka i bakarat to czysty los, więc dostają tytuł za szczęście.
 */
import { royal10, small7 } from '../art/font.js';
import { crestMark } from '../art/castle.js';
import { curve, entry, letterhead, score, seal, strip } from '../art/receipt.js';
import { plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { money, signed, summaryQuip } from '../game/talk.js';
import { find, t } from '../i18n/index.js';
import { Papers } from './papers.js';
import { ROWS } from './rows.js';

const HEAD = 143; // tu kończą się liczby, a zaczyna wykres
/** Tusz pieczątki za szczęście. */
const FATES = { lucky: ['g1', 'g2'], unlucky: ['r3', 'r4'], even: ['b3', 'b4'] };
const CRESTS = { blackjack: 'spade', roulette: 'wheel', baccarat: 'diamond', holdem: 'club' };

export class Summary extends Papers {
  get title() { return t('summary.title'); }

  /** name: przy którym stole skończyło się posiedzenie. */
  enter({ name = this.name } = {}) {
    Object.assign(this, { name, session: this.game.seat(name).session, only: false, rows: 0 });
    audio.scene('summary');
    this.lay();
    this.clock.wait(500).then(() => this.reveal());
  }

  /** Czy w tej grze jest co oceniać. */
  get skilled() { return this.session.decisions > 0; }

  /** Do sali; następna gra to już nowe posiedzenie. */
  exit() { this.game.house.close(this.name); this.game.go('hall'); }

  async reveal() {
    for (this.rows = 1; this.rows < 6; this.rows++) { audio.play('type'); await this.clock.wait(170); }
    this.drawn = this.age;
    await this.clock.wait(520);
    this.stamped = this.age;
    audio.play('stamp');
    this.game.shake(4, 0.3);
    this.game.buzz([25, 30, 50]);
    if (this.skilled ? ['S', 'A'].includes(this.session.grade) : this.session.fortune === 'lucky' && this.session.count > 4) { this.fx.confetti(this.sheet.x + this.sheet.w - 40, this.sheet.y + 46, 36); audio.play('win', 3); }
    await this.clock.wait(520);
    this.joker.enter();
    await this.clock.wait(260);
    if (this.scroll < 20) this.joker.quip(this.comment()); else this.joker.leave();
  }

  /** Dotknięcie w trakcie pokazuje wszystko od razu. */
  rush() { if (this.rows && !this.stamped) this.hurry = true; }

  get ready() { return Boolean(this.stamped); }

  comment() { return summaryQuip(this.session); }

  /* ---------- lista rozdań ---------- */

  /** Lista maluje się raz na osobnej powierzchni, a potem tylko się przesuwa. */
  write() {
    const { w } = this.list, top = 26, draw = ROWS[this.name];
    const records = (this.only ? this.session.mistakes : this.session.hands).slice().reverse(), parts = records.map((record) => draw(record, w));
    const body = parts.reduce((sum, part) => sum + part.h, 0) || 26;
    this.paper = strip(w, top + body + 14);
    let y = top;
    for (const part of parts) { this.paper.blit(part, 0, y); y += part.h; }
    if (!parts.length) small7.center(this.paper, t('summary.none'), w / 2, y + 6, 'e3');
  }

  explain(topic) { this.joker.enter(); this.joker.quip({ topic: `summary.explain.${topic || 'rest'}`, mood: 'smug' }); }

  /** Co wyjaśnić po stuknięciu w tym miejscu paragonu. */
  what(x, y) {
    const { x: left, y: top, w } = this.sheet, row = y - top;
    if (this.clock.busy || x < left || x > left + w || y < top || row > HEAD) return null;
    return (this.skilled ? [null, 'cost', 'luck'] : [null, 'edge', 'luck'])[Math.floor((row - 46) / 12)] || 'rest';
  }

  /* ---------- klatka ---------- */

  get buttons() {
    return [
      { id: 'quit', ramp: 'n', label: t('ui.back'), spoken: t('ui.hallLabel'), act: () => this.exit(), keys: ['escape'] },
      { id: 'more', ramp: 'g', label: t('ui.more'), act: () => this.game.go(this.name), keys: ['enter', ' '] },
    ];
  }

  get spoken() {
    const { grade, right, decisions, net, fortune } = this.session, title = this.skilled ? `summary.ranks.${grade || 'none'}` : `summary.fate.${fortune}`;
    return [this.title, find(`games.${this.name}`), t(title), this.skilled ? `${t('summary.right')}: ${right}/${decisions}` : '', `${t('summary.result')}: ${net}`].filter(Boolean).join('. ');
  }

  /** Lewa karta z liczbami. */
  drawHead(s, x, y, clip) {
    const { session, rows, age, skilled, name, sheet: { w, h } } = this, { net, decisions, wagered } = session, due = Math.round(session.expected), cost = Math.round(session.cost), luck = net - due;
    const { name: guest } = this.game.guest.ledger, p = letterhead(w, h + 6, guest ? t('summary.guest', { name: guest }) : undefined);
    const line = (n, ...more) => { if (rows > n) entry(p, 24 + n * 12, ...more); };
    line(0, t('summary.hands'), session.count);
    if (rows > 1) score(p, 9, 35, session);
    if (skilled) {
      line(2, t('summary.right'), decisions ? `${session.right}/${decisions}` : '-', session.accuracy >= 0.8 ? 'e3' : 'r3');
      line(3, t('summary.cost'), cost ? signed(-cost) : '0', cost ? 'r3' : 'e3');
    } else {
      line(2, t('summary.wagered'), money(wagered));
      line(3, t('summary.edge'), signed(due), due < 0 ? 'r3' : 'n2');
    }
    line(4, t(luck < 0 ? 'summary.bad' : 'summary.luck'), signed(luck), luck < 0 ? 'r3' : 'e3');
    if (rows > 5) {
      const text = signed(net), ink = net > 0 ? 'e3' : net < 0 ? 'r3' : 'n2';
      p.rect(8, 84, 111, 1, 'n3');
      small7.draw(p, t('summary.result').toUpperCase(), 9, 90, 'n1');
      royal10.draw(p, text, 118 - royal10.measure(text), 88, ink);
      curve(p, session.curve, 9, 106, w - 20, 26, Math.min(1, (age - this.drawn) * 1.6));
    }
    s.shadow(p, x + 3, y + 3, { clip }).blit(p, x, y, { clip });
    const mid = x + 118 + Math.round((w - 170) / 2);
    if (this.stamped) { if (skilled) this.drawStamp(s, session.grade, mid, y + 24, clip); else this.drawFate(s, mid, y + 24, clip); }
  }

  /** Pieczątka ze znakiem stołu i tytułem za szczęście. */
  drawFate(s, x, y, clip) {
    const { name, session, age, stamped } = this, since = age - stamped, [ink, soft] = FATES[session.fortune], art = seal(CRESTS[name], ink, soft, crestMark);
    if (since < 0.07) s.blit(art.scale2x(), x - 26, y - 30, { clip }); else s.blit(art, x, y, { clip });
    if (since > 0.1) this.caption(s, t(`summary.fate.${session.fortune}`), x + art.w / 2, y + 53, ink, clip);
  }

  drawPaper(s, ui, x, y, clip) {
    const { paper, only, session, name } = this, { w } = paper;
    s.shadow(paper, x + 3, y + 3, { clip }).blit(paper, x, y, { clip });
    const top = clip[1], bottom = top + clip[3];
    if (y + 6 < top || y + 22 > bottom) return;
    small7.draw(s, find(`games.${name}`), x + 9, y + 10, 'n1');
    if (!session.mistakes.length) return;
    const label = t(only ? 'summary.all' : 'summary.wrong'), bw = small7.measure(label) + 10, box = [Math.round(x + w - bw - 7), Math.round(y + 6), bw, 15], reach = [box[0] - 3, box[1] - 4, bw + 6, 23];
    const state = this.reachable(reach, clip) ? ui.button('only', reach, label, () => { this.only = !this.only; this.write(); this.scroll = Math.min(this.scroll, this.limit); }, { keys: ['b'], slide: true }) : {};
    s.blit(plaque(bw, 15, { fill: state.hot || state.down ? 'r3' : only ? 'n2' : 'r2', edge: 'n0' }), box[0], box[1]);
    small7.draw(s, label, box[0] + 5, box[1] + 4, 'i4');
  }
}
