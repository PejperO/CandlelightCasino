/* Czaszka na szuflerze drugiego stołu: w oczodołach pali się ogień, a szczęka kłapie przy tasowaniu i po stuknięciu. */
import { drawSkull } from '../art/cellar.js';
import { audio } from '../core/audio.js';
import { Shuffler } from './cat.js';

export class Skull extends Shuffler {
  get loving() { return false; }

  pet() {
    this.wake(0.5);
    this.hop.speed = 40;
    audio.play('clack');
  }

  draw(s, x, y) {
    this.drawBox(s, x, y);
    const chatter = this.rattle > 0 || this.awake > 0;
    drawSkull(s, x + 11, y - 14 - Math.max(0, Math.round(this.hop.value)), this.time, chatter && Math.floor(this.time * 14) % 2 ? 2 : 0);
  }
}
