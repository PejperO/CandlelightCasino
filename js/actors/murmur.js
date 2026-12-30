/* Dymek kogoś, kto nie jest Bolcem: literki wpadają po kolei, a głos jest niższy. Kto mówi i skąd, wie scena. */
import { drawBubble, layoutSpeech, speechLength } from '../art/ui.js';
import { audio } from '../core/audio.js';

export class Murmur {
  constructor(width = 110) { Object.assign(this, { width, speech: null, text: null, typed: 0, quiet: 0 }); }

  get talking() { return Boolean(this.speech) && this.typed < this.length; }

  say(text) {
    Object.assign(this, { text, typed: 0, quiet: 0 });
    this.setWidth(this.width);
  }

  setWidth(width) {
    this.width = width;
    if (!this.text) return;
    this.speech = layoutSpeech(this.text, width);
    this.length = speechLength(this.speech);
  }

  hush() { this.speech = this.text = null; }

  update(dt) {
    if (!this.speech) return;
    const before = Math.floor(this.typed);
    this.typed = Math.min(this.length, this.typed + dt * 44);
    if (this.talking) { if (Math.floor(this.typed) > before && Math.floor(this.typed) % 3 === 0) audio.play('mumble', this.text.charCodeAt(Math.floor(this.typed) % this.text.length)); } else this.quiet += dt;
  }

  /** (x, bottom): lewy dolny róg dymku, tail i tailAt jak w drawBubble. */
  draw(s, x, bottom, tail, tailAt) { if (this.speech) drawBubble(s, x, bottom - this.speech.height - 14, this.speech, { shown: Math.floor(this.typed), tail, tailAt }); }
}
