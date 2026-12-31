/*
 * Dwa krótkie widoki ze środka historii, każdy raz w życiu: przez okno na schodach wieży i w płomieniach znaku na posadzce.
 * Nikt ich nie tłumaczy. Sens mają dopiero dla kogoś, kto widział zakończenie.
 */
import { Sigil } from '../../actors/sigil.js';
import { recede, watch } from '../../art/crypt.js';
import { TORCH, drawFire } from '../../art/castle.js';
import { drawLeaves, enliven, facade, leaf } from '../../art/hall/facade.js';
import { warmth } from '../../art/hall/room.js';
import { descend } from '../../art/story/chamber.js';
import { wanderer } from '../../art/story/coat.js';
import { drawStray, lookout } from '../../art/story/lookout.js';
import { snowfall } from '../../art/story/veil.js';
import { drawWhisper } from '../../art/ui.js';
import { audio } from '../../core/audio.js';
import { t } from '../../i18n/index.js';
import { Surface, dither } from '../../gfx/surface.js';
import { Film } from './film.js';

/** Dokąd prowadzi każdy z widoków. */
const NEXT = { climb: 'tower', sigil: 'deep-flames' };

export class Glimpse extends Film {
  async play({ part = 'sigil' } = {}) {
    Object.assign(this, { part, angle: 0, close: 0, u: 0.3, pose: 'left', open: 0, walker: null, eyes: false, whisper: '' });
    await this[part]();
    this.done();
  }

  done() { this.blow(0); this.game.cut(NEXT[this.part]); }

  skip() { this.done(); }

  /* ---------- scenariusz ---------- */

  /** Pół obrotu schodów w górę, okno, a za oknem ktoś idzie przez śnieg. Tam, gdzie stoi, nie widać nikogo innego. */
  async climb() {
    audio.scene('tower');
    this.cutTo('drawStairs');
    this.to('dark', 0, 500);
    this.clock.run(3000, (u) => { this.angle = -3.1 * u; }, (u) => u);
    for (let i = 0; i < 7; i++) { audio.play('tread', i); await this.wait(430); }
    await this.to('dark', 1, 260);
    this.cutTo('drawWindow');
    this.to('close', 1, 9000, (u) => u);
    this.blow(0.35);
    await this.to('dark', 0, 520);
    await this.wait(700);
    for (let i = 0; i < 7; i++) {
      this.pose = i % 2 ? 'left' : 'right';
      this.to('u', this.u + 0.045, 460, (u) => u);
      await this.wait(560 + i * 30);
    }
    // staje i patrzy prosto w to okno
    await this.wait(650);
    this.pose = 'up';
    audio.play('toll');
    await this.wait(2300);
    await this.to('dark', 1, 600);
  }

  /** W ogniu znaku widać wrota od strony dworu. Ktoś puka, a gospodarz już to wszystko widział. */
  async sigil() {
    audio.scene('crypt');
    void this.gate; // zamek powstaje teraz, gdy na ekranie jest jeszcze ciemno
    this.cutTo('drawFlames');
    this.sign.ignite();
    this.sign.hold(5);
    await this.to('dark', 0, 500);
    this.blow(0.5);
    this.walker = { pose: 'walk0', u: 0, sway: 0 };
    this.to('open', 1, 1300);
    await this.wait(900);
    const { walker } = this;
    for (let i = 0; i < 5; i++) {
      walker.pose = i % 2 ? 'walk0' : 'walk1';
      audio.play('snow', i);
      const from = walker.u;
      this.clock.run(420, (u) => { walker.u = from + u / 5; });
      walker.sway = i > 2 ? (i % 2 ? 2 : -2) : 0;
      await this.wait(480 + i * 30);
    }
    walker.sway = 0;
    await this.wait(350);
    walker.pose = 'knock';
    await this.knocks(this.w / 2, this.cy + 4, 540);
    walker.pose = 'walk0';
    await this.wait(700);
    this.eyes = true;
    this.blow(0.2);
    await this.wait(900);
    audio.play('toll');
    this.whisper = t('cellar.again');
    await this.wait(2300);
    this.whisper = '';
    await this.to('open', 0, 700);
    await this.to('dark', 1, 350);
  }

  translated() { if (this.whisper) this.whisper = t('cellar.again'); }

  /* ---------- obraz ---------- */

  layout() {
    const { w, h } = this;
    Object.assign(this, { cx: Math.round(w / 2), cy: Math.round(h * 0.54), rx: Math.round(Math.min(w * 0.33, h * 0.68)), ry: Math.round(h * 0.37) });
    this.sign ||= new Sigil({ tall: true });
    this.sign.resize(this.cx, this.cy, this.rx, this.ry);
  }

  update(dt) { super.update(dt); this.sign.update(dt); }

  drawStairs(s) {
    const { w, h, game, angle } = this, cache = this.once('stairs', () => ({ s: new Surface(w, h), at: -1 })), step = Math.floor(game.time * 30);
    if (cache.at !== step) { cache.at = step; descend(cache.s, angle, game.calm ? 0 : Math.round(Math.sin(this.shotTime * 14.3) * 1.6), game.time, true); }
    s.px.set(cache.s.px);
  }

  drawWindow(s) {
    const { w, h, time, close, game: { calm } } = this, out = this.once('window', () => lookout(w, h)), view = this.once('view', () => new Surface(w, h)), snow = this.once('snow', () => new Surface(w, h)), [x, y] = out.torch;
    view.px.set(out.art.px);
    drawStray(view, out, this.u, this.pose);
    if (!calm) {
      snowfall(snow.clear(), time, { dense: 1.3, wind: 22, speed: 30 });
      for (let i = 0; i < snow.px.length; i++) if (snow.px[i] && out.pane[i]) view.px[i] = snow.px[i];
    }
    view.blit(TORCH, x - 5, y);
    drawFire(view, x, y + 1, time, 2);
    warmth(view, x, y - 2, 30 + (Math.floor(time * 7) % 3), 30, 0.35);
    const [zx, zy] = out.way(0.62);
    recede(s, view, 1 + close * 0.5, zx, zy);
  }

  /** Zamek zimą i wrota, do których ktoś podchodzi. */
  get gate() { return this.once('gate', () => { const { w, h } = this, ground = h - Math.max(18, Math.round((h - 216) * 0.3) + 18); return { ground, view: facade(w, h, Math.round(w / 2), ground, { tale: true }), leaf: leaf(), s: new Surface(w, h) }; }); }

  drawFlames(s) {
    const { cx, cy, rx, ry, open, walker, game: { calm }, time, gate: { ground, view, leaf: wood, s: scene }, sign } = this;
    s.clear('n0');
    if (open > 0) {
      scene.px.set(view.art.px);
      enliven(scene, view, time, true);
      drawLeaves(scene, view, wood, 0, time);
      if (walker) { const { pose, u, sway } = walker, art = this.once(`w|${pose}`, () => wanderer(pose)); scene.blit(art, Math.round(cx - 70 + 56 * u), Math.round(ground + 26 - 21 * u) - art.h, sway ? { skew: sway } : undefined); }
      if (!calm) snowfall(scene, time, { dense: 2.2, wind: 40, speed: 56 });
      // widać tylko tyle, ile obejmuje krąg, a brzeg rozpływa się w ciemności
      const down = cy + Math.round(ry * 0.68) - ground;
      for (let y = cy - ry; y < Math.min(s.h, cy + ry); y++) for (let x = cx - rx; x < cx + rx; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry), from = y - down;
        if (d < 1 && from >= 0 && from < scene.h && dither(x, y, (open * 1.25 - d) * 4)) s.px[y * s.w + x] = scene.px[from * s.w + x];
      }
    }
    warmth(s, cx, cy, rx * 1.2, ry * 1.2, 0.12);
    sign.draw(s, 1);
    if (this.eyes) watch(s, cx - 9, Math.max(12, cy - ry - 22), { eyes: time % 3.7 < 0.12 ? 'closed' : 'calm', look: [0, 1] });
  }

  after(s, ui) {
    if (!this.whisper) return;
    ui.announce(this.whisper);
    drawWhisper(s, this.whisper, this.cx, Math.max(12, this.cy - this.ry - 22) + 10);
  }
}
