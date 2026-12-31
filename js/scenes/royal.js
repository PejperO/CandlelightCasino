/*
 * Stół na wieży. Zasady, oceny i Bolec są te same co w sali, inne są stawki, krupier, sukno i widok za jego plecami.
 * Royal(Base) robi taki stół z każdego stołu z sali.
 */
import { DealerActor } from '../actors/dealer.js';
import { dealerOf } from '../art/dealer.js';
import { panel, shades, table } from '../art/room.js';
import { look } from '../art/look.js';
import { INKS, LINES, LOFTS } from '../art/styles.js';
import { arcade, clouds, drape, heavens } from '../art/tower.js';
import { Surface } from '../gfx/surface.js';
import { dyed } from './felt.js';

/** Kto prowadzi który stół. Dwór ma własnych ludzi. */
export const HEADS = { blackjack: 'circlet', roulette: 'turban', baccarat: 'tricorne', holdem: 'chaperon', oracle: 'veil' };
/** Numery żetonów na tacce: 500, 1000 i 5000. */
const TRAY = [3, 4, 5];

export const Royal = (Base) => class extends Base {
  constructor(game) {
    super(game);
    this.house = new DealerActor(dealerOf(HEADS[this.name]));
  }

  get floor() { return 'tower'; }

  /* ---------- sala ---------- */

  /** Komnata maluje się z suknem, które teraz tu leży. */
  build() { return {}; }

  get rooms() { const { screen, at, chamber } = this, id = look.loft; return chamber[id] ||= id === 'royal' ? this.paint(screen, at, LOFTS.royal) : dyed(this.paint(screen, at), id); }

  get pattern() { return look.loft; }

  get cloth() { return LINES[look.loft]; }

  /** Złota nić na granacie. */
  get ink() { return INKS[look.loft]; }

  /** cloth: kolor sukna pod światło, a bez niego zostaje zwykłe, gotowe do farbowania. */
  paint({ w, h }, at, cloth = null) {
    const { cx, arcY, sag, seam, panelY } = at, base = arcY + sag + 12, raw = new Surface(w, h), top = new Surface(w, h);
    raw.blit(heavens(w, base, { moon: [Math.round(w * 0.71), Math.round(base * 0.36), 9] }), 0, 0);
    raw.blit(clouds(w, 26, { seed: 4, far: true }), 0, base - 42).blit(clouds(w, 24, { seed: 9 }), 0, base - 31);
    raw.blit(arcade(w, base, { cx: at.host ?? cx, gap: 40, sill: 10 + Math.round(sag * 0.5) }).art, 0, 0).blit(drape(w), 0, -4);
    table(top, { arcY, sag, seam, bottom: panelY });
    raw.blit(top, 0, 0, { map: cloth });
    const lights = [
      ...at.candles.map(([x, y]) => ({ x: x + 14, y: y + 2, rx: 126, ry: 98, power: 0.84 })),
      { x: at.mid ?? cx, y: (at.dealerY + panelY) / 2, rx: w * 0.46, ry: (panelY - arcY) * 0.62, power: 0.68 }, { x: w * 0.71, y: 14, rx: 70, ry: 60, power: 0.4 },
    ];
    return shades(raw, lights, [[0.94, 0.33], [1, 0.34], [1.05, 0.35], [0.55, 0.22], [1.25, 0.46]], [0, 0, w, panelY], (room) => panel(room, panelY, h - panelY));
  }

  /* ---------- stawka ---------- */

  get tray() { return TRAY; }

  get highest() { return TRAY.at(-1); }

  get feast() { return 4000; }

  /** Uwagi o stawkach są tu inne, a o najniższej nie ma co żartować. */
  dare(topic, mood) { return topic === 'bets.min' ? false : super.dare(topic === 'bets.max' ? 'tower.max' : topic, mood); }

  /** Na wieży nikt nie drapie ratunkowych zdrapek. Komu brakuje na stawkę, tego Bolec odprowadza do sali, a od hold'ema, który
   * chce trzech stawek naraz, najpierw do tańszych stołów obok. */
  rescue() {
    if (this.leaving) return;
    this.leaving = true;
    this.open('busy');
    const near = this.guest.balance >= this.seat.min;
    this.speak({ topic: near ? 'tower.thin' : 'tower.broke', mood: 'sad' });
    this.clock.wait(3600).then(() => this.game.go(near ? 'tower' : 'hall'));
  }

  enter(options) { this.leaving = false; super.enter(options); }
};
