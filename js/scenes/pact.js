/*
 * Zdrapka gospodarza. Dostaje ją raz w życiu ktoś, komu przy jego stole skończyły się monety, i płaci tym, co mu zostało.
 * Zawsze daje dokładnie tyle, ile kosztują drzwi, bo gospodarz zna tę cenę i wie, kto po nich wraca.
 */
import { small7 } from '../art/font.js';
import { foil, paper } from '../art/ticket.js';
import { audio } from '../core/audio.js';
import { ease } from '../core/anim.js';
import { t } from '../i18n/index.js';
import { remap } from '../gfx/palette.js';
import { Surface } from '../gfx/surface.js';
import { Scratch } from './scratch.js';

/** Zamiast złota żar. */
const HOT = remap({ g0: 'r0', g1: 'r1', g2: 'r2', g3: 'r3', g4: 'r4', g5: 'r5' });
/** Tyle sekund umowa leży, zanim da się w nią stuknąć. Kto poganiał karty, nie sprzeda duszy przez przypadek. */
const PAUSE = 0.9;
/** Tyle sekund ucieka dusza. */
const FLIGHT = 1.5;
/** Rogi wyrastające zza karty. */
const HORN = Surface.from(`
...........kk
.........kkRk
.......kkRRk.
.....kkRRrk..
....kRRRrk...
...kRRRrk....
..kRRRrrk....
..kRRRrk.....
.kRRRrrk.....
.kRRRrrkk....
.kRRRRrrrkkkk
.kRRRRRrrrrrr
.kRRRRRRrrrrr`, { k: 'n0', r: 'r2', R: 'r3' });

export class Pact extends Scratch {
  /** done(czy podpisano) */
  constructor(table, done) {
    super(table, 'soul', () => done(true));
    Object.assign(this, { signed: 0, refuse: () => done(false) });
  }

  get reach() { return this.signed ? super.reach : 288; }

  /** Niżej niż zwykła, bo zza niej patrzy gospodarz. */
  resize(screen) { super.resize(screen); this.y = Math.min(this.table.at.panelY - this.h - 6, this.y + 14); }

  get head() { return t('cellar.soul.title'); }

  get note() { return t(`cellar.soul.${this.signed ? 'paid' : 'price'}`); }

  press(x, y) { if (this.signed) super.press(x, y); }

  drag(x, y) { if (this.signed) super.drag(x, y); }

  /** Podpis: dusza idzie do gospodarza od razu, a monety są w portfelu, zanim ktokolwiek zacznie drapać. */
  sign() {
    if (this.signed || this.age < PAUSE) return;
    this.signed = 0.001;
    this.table.guest.sell();
    this.table.whisper = t('cellar.soul.deal');
    this.table.house.feel('wide', 2.4);
    audio.play('toll');
    audio.play('charm');
    this.table.game.shake(2, 0.3);
    this.table.game.buzz([30, 60, 90]);
  }

  update(dt) {
    super.update(dt);
    if (this.signed) this.signed += dt;
    if (this.signed > FLIGHT + 0.8 && this.table.whisper) this.table.whisper = '';
  }

  get buttons() {
    if (this.signed) return super.buttons;
    return [
      { id: 'refuse', ramp: 'n', label: t('cellar.soul.refuse'), act: () => { if (this.age > PAUSE) this.refuse(); }, keys: ['q'] },
      { id: 'sign', ramp: 'r', label: t('cellar.soul.sign'), act: () => this.sign(), keys: ['enter'] },
    ];
  }

  back(x, y, s) {
    const base = paper(this.w, this.h, this.head, this.note, this.fields, 'n');
    s.blit(HORN, x + 34, y - 11).blit(HORN, x + this.w - 34 - HORN.w, y - 11, { flipX: true });
    s.shadow(base, x + 3, y + 5).blit(base, x, y);
  }

  cover(w, h, seed) { return (this.skin ||= {})[`${w}|${seed}`] ||= foil(w, h, seed).recolored(HOT); }

  hint(s, x, y) { if (this.signed) super.hint(s, x, y); else small7.center(s, t('cellar.soul.hint'), x, y, 'r5'); }

  paint(s, x, y) {
    super.paint(s, x, y);
    const u = this.signed / FLIGHT;
    if (!u || u >= 1) return;
    // dusza: jasny ognik, który wymyka się od strony gracza i ginie w oczach gospodarza
    const { at } = this.table, to = [at.host ?? at.cx, at.dealerTop + 21], from = [at.cx, at.panelY + 6], k = ease.inOut(u);
    for (let i = 0; i < 26; i++) {
      const v = Math.max(0, k - i * 0.012), px = from[0] + (to[0] - from[0]) * v + Math.sin(v * 9 + i * 0.15) * 26 * (1 - v), py = from[1] + (to[1] - from[1]) * v, r = Math.max(0, 4.4 - i * 0.18) * (1 - v * 0.45);
      s.ellipse(Math.round(px), Math.round(py), r, r, i < 3 ? 'i4' : i < 10 ? 'b4' : i < 18 ? 'b3' : 'b2');
    }
  }
}
