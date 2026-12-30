/*
 * Goście przy stołach, po stronie graczy, więc zwykle tyłem do nas. Każdy popija, stawia żeton, cieszy się albo zwiesza głowę, a gdy
 * ktoś podejdzie, ogląda się przez ramię. Czasem ktoś przejdzie do innego stołu. Kliknięty odwraca się i coś powie, jak postacie
 * z dawnych gier: jedno zdanie i nic więcej, żadnych zadań ani liczników.
 */
import { Murmur } from './murmur.js';
import { Spring } from '../core/anim.js';
import { CHIPS } from '../art/chips.js';
import { MID, PATRON_H, PATRON_W, drawGaze, drawShoes, patronArt } from '../art/patrons.js';
import { illuminate } from '../art/room.js';
import { small7 } from '../art/font.js';
import { plaque } from '../art/ui.js';
import { dither } from '../gfx/surface.js';
import { quip, t } from '../i18n/index.js';

const between = (a, b) => a + Math.random() * (b - a);
/** Tyle trwa łyk i lot żetonu. */
const SIP = 1.5, FLIGHT = 0.42;
/** Tyle pikseli na sekundę, tyle kroków na sekundę i co ile sekund komuś zachce się przejść. */
const PACE = 27, STEPS = 4.4, STROLL = [11, 24];
/** Tyle sekund po ostatniej literce znika dymek, a co drugie zdanie jest własne, a nie ze wspólnej puli. */
const LINGER = 3.4, OWN = 0.45;

class Patron {
  /** dead: grał za długo. */
  constructor(kind, seat, dead = false) {
    Object.assign(this, { kind, dead, turned: 0, path: [], mood: 'calm', hold: 0, wait: 0, cheering: 0, heading: 0, inward: false, treated: false, time: between(0, 9), blinkAt: between(1, 5), next: between(2, 7), sip: 0, gone: false, chip: null, purse: 0 });
    this.stand(seat);
    this.here = 0; // od 0 do 1: wchodzi z cienia i w cień odchodzi
    this.nod = new Spring(0, { stiffness: 120, damping: 11 });
    this.gaze = new Spring(0, { stiffness: 90, damping: 14 });
  }

  /** Staje przy stole. flip: przy prawym rogu, więc rysunek jest odbity, facing: przodem, bo przy beczce nie ma krupiera. */
  stand({ x, foot, flip, facing = false }) { Object.assign(this, { x, foot, flip, facing, path: [] }); }

  /** Idzie na inne miejsce, punkt po punkcie. */
  walk(path, seat) { Object.assign(this, { path: [...path], goal: seat, sip: 0, turned: 0, purse: 0, chip: null }); }

  get walking() { return this.path.length > 0; }

  /** Nic teraz nie robi, więc może się przejść. */
  get free() { return !this.gone && !this.walking && this.here >= 1 && !(this.sip > 0 || this.wait > 0 || this.purse > 0 || this.chip || this.turned > 0); }

  stride(dt) {
    let left = PACE * dt;
    while (left > 0 && this.path.length) {
      const [[tx, ty]] = this.path, dx = tx - this.x, dy = ty - this.foot, far = Math.hypot(dx, dy), go = Math.min(left, far);
      if (far > 0) { this.x += (dx / far) * go; this.foot += (dy / far) * go; }
      if (Math.abs(dx) > 1) this.flip = dx > 0;
      this.heading = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
      this.inward = dy < -0.5 && !this.heading; // idzie w głąb sali, więc widać plecy
      left -= Math.max(go, 0.01);
      if (far <= go) this.path.shift();
    }
    if (!this.path.length) this.stand(this.goal);
  }

  feel(mood, seconds) { this.mood = mood; this.hold = seconds; }

  leave() { this.gone = true; }

  get away() { return this.gone && this.here <= 0; }

  /** Coś się z nim właśnie dzieje, więc klatki mają iść gęsto. */
  get busy() { return this.sip > 0 || this.cheering > 0 || this.wait > 0 || Boolean(this.chip) || this.walking || this.nod.moving || this.here !== Number(!this.gone); }

  /** Toast albo brawa. Po tamtej stronie z radości odskakuje im głowa. */
  cheer(delay = 0) { this.next = 6 + delay; this.wait = delay; }

  /** Ogląda się przez ramię na tyle sekund. */
  turn(seconds) { this.turned = Math.max(this.turned, seconds); }

  /** Zerka na tego, kto podszedł. */
  glance() { if (this.turned <= 0) this.nod.speed = -25; this.turn(1.8); this.gaze.target = 0; this.feel('wide', 0.9); }

  update(dt, still) {
    this.time += dt;
    for (const spring of [this.nod, this.gaze]) spring.update(dt);
    this.here = Math.max(0, Math.min(1, this.here + (this.gone ? -dt : dt) * 1.6));
    this.turned -= dt;
    if (this.walking) this.stride(dt);
    if ((this.hold -= dt) < 0) { this.mood = 'calm'; if (this.nod.target > 0) this.nod.target = 0; }
    if ((this.blinkAt -= dt) < -0.14) this.blinkAt = between(2, 6);
    if (this.cheering > 0) this.cheering -= dt;
    if (this.sip > 0) this.sip = Math.max(0, this.sip - dt);
    if (this.wait > 0 && (this.wait -= dt) <= 0) { this.sip = this.dead || this.treated ? SIP : 0; this.cheering = SIP; this.turn(1.9); this.feel('happy', 2.4); this.nod.speed = this.dead ? -190 : -70; }
    if (this.chip && (this.chip.age += dt) > FLIGHT) {
      const { back } = this.chip;
      this.chip = null;
      if (!back) this.purse = between(1.4, 3); // żeton leży, teraz czeka się na wynik
      else this.feel('happy', 1.6);
    }
    if (this.purse > 0 && (this.purse -= dt) <= 0) {
      if (Math.random() < 0.46) { this.chip = { age: 0, back: true }; this.nod.speed = this.dead ? -150 : -50; }
      else { this.feel('sad', 2.4); this.nod.target = 2; }
    }
    if (still || this.gone || this.walking || (this.next -= dt) > 0) return;
    this.next = between(5, 12);
    const dice = Math.random();
    if (dice < 0.34 && (this.dead || this.treated)) this.sip = SIP;
    else if (dice < 0.66 && !this.purse) this.chip = { age: 0, back: false };
    else { this.turn(between(1.2, 2.4)); this.gaze.target = Math.round(between(-1.4, 1.4)); }
  }

  /** light: światło rzucone na rysunek, dark: nikogo nie widać. */
  draw(s, { light, dark }) {
    const { flip, dead, kind, sip, mood, facing, here, walking } = this, cx = Math.round(this.x), foot = Math.round(this.foot), x = cx - MID, beat = walking ? Math.sin(this.time * STEPS * Math.PI) : 0;
    const breath = walking ? 0 : Math.sin(this.time * 1.2) > 0.35 ? 1 : 0, top = foot - PATRON_H - (Math.abs(beat) > 0.55 ? 1 : 0), ahead = walking ? !this.inward : facing;
    const front = ahead || this.turned > 0, up = Math.round(this.nod.value) + breath, back = !(ahead || (front && !dead)), held = !walking || dead || this.treated;
    // toast idzie w górę, a zwykły łyk do ust
    const pose = `${back ? 'r' : 'f'}${this.cheering > 0 ? 2 : sip > 0 ? 1 : 0}`, grip = `${dead || this.treated ? 'cup' : 'hand'}-${pose}`;
    const put = (part, dy = 0) => {
      const art = light(patronArt(kind, part, dead), x, top, part);
      if (here >= 1) { s.blit(art, x, top + dy, { flipX: flip }); return; }
      for (let j = 0; j < art.h; j++) for (let i = 0; i < art.w; i++) { const c = art.px[j * art.w + (flip ? art.w - 1 - i : i)]; if (c && dither(i, j, here)) s.set(x + i, top + dy + j, c); }
    };
    // po ciemku zostają same oczy tych, którzy się akurat oglądają
    if (!dark && here >= 1) drawShoes(s, x, foot, Math.abs(beat) < 0.3 ? 0 : Math.sign(beat));
    // żywy odwraca się cały, a tamtym wystarczy sama głowa
    // od tyłu dłoń z kuflem jest za gościem, a od przodu przed nim
    if (!dark) {
      if (held && back && pose !== 'r2') put(grip);
      put(back ? 'cape' : 'body');
      if (held && back) put(`arm-${pose}`);
      put(front ? 'front' : 'rear', up);
      if (held && pose === 'r2') put(grip); // uniesiony kufel zasłania rondo i rogi
    }
    if (front && here >= 1) drawGaze(s, x, top + up, { kind, dead, flip, mood: this.blinkAt < 0 && mood !== 'happy' ? 'closed' : dark ? 'calm' : mood, look: walking ? this.heading : this.gaze.value });
    if (dark) return;
    if (held && !back) { put(`arm-${pose}`); put(grip); }
    // tym, którzy nie mają już żołądka, wino leci przez żebra
    if (dead && sip > 0 && sip < SIP * 0.62) for (let i = 0; i < 4; i++) { const fall = ((SIP * 0.62 - sip) * 34 + i * 7) % 26; s.set(x + MID + (i % 2 ? 1 : -1), top + 32 + fall, i % 2 ? 'r4' : 'r3'); }
    this.drawChip(s, cx, top);
  }

  /** Żeton w drodze na stół albo z powrotem. */
  drawChip(s, cx, top) {
    if (!this.chip) return;
    const { age, back } = this.chip, t = Math.min(1, age / FLIGHT), u = back ? 1 - t : t, side = this.flip ? -1 : 1, { edge, light, spot } = CHIPS[this.kind.length % 3 + 1];
    const px = Math.round(cx + side * (10 + u * 12)), py = Math.round(top + 30 - u * 7 - Math.sin(t * Math.PI) * 11);
    s.rect(px - 3, py, 6, 3, 'n0').rect(px - 2, py, 4, 1, light).rect(px - 2, py + 1, 4, 1, edge).set(px, py + 1, spot);
  }
}

/** Całe towarzystwo jednej sali. */
export class Company {
  /** place: z której puli kwestii mówią. dead: szepczą, zamiast mówić. */
  constructor({ dead = false, place = dead ? 'crypt' : 'hall' } = {}) { Object.assign(this, { dead, place, murmur: new Murmur(112), speaker: null, here: new Map(), shades: new Map(), seats: [], stroll: between(4, 10), treated: false }); }

  /** seats: [{ table, x, foot, flip, facing, way }] z układu sali. way: punkty od miejsca do przejścia między rzędami stołów. */
  resize(seats) {
    this.seats = seats;
    this.shades.clear();
    for (const [seat, patron] of this.here) if (seats[seat]) patron.stand(seats[seat]); else this.here.delete(seat);
  }

  /** Kto ma teraz być w środku. now: od razu na miejscach, bez wchodzenia. */
  invite(list, now = false) {
    const { here, seats, dead } = this;
    for (const [seat, patron] of here) if (!list.some(({ kind }) => kind === patron.kind)) { if (now) here.delete(seat); else patron.leave(); }
    for (const { kind, want } of list) {
      if ([...here.values()].some((patron) => patron.kind === kind && !patron.gone)) continue;
      // ulubione miejsce, a jeśli zajęte, to następne wolne; najpierw przy stole, przy którym nikt jeszcze nie stoi
      const free = seats.map((_, i) => (want + i) % seats.length).filter((i) => !here.has(i)), lonely = (i) => ![...here.keys()].some((k) => seats[k].table === seats[i].table), seat = free.find(lonely) ?? free[0];
      if (seat === undefined) return;
      const patron = new Patron(kind, seats[seat], dead);
      if (now) patron.here = 1;
      here.set(seat, patron);
    }
  }

  get busy() { return this.murmur.talking || [...this.here.values()].some((patron) => patron.busy); }

  /** Kliknięty gość odwraca się i mówi jedno zdanie. */
  talk(patron) {
    const { place, treated } = this, mine = Math.random();
    this.speaker = patron;
    patron.sip = 0;
    patron.glance();
    patron.turn(4.2);
    patron.feel(mine < 0.4 ? 'happy' : 'calm', 2.6);
    this.murmur.say(quip(`guest.${place}.${treated && place === 'hall' && mine > 0.75 ? 'cheers' : mine < OWN ? patron.kind : 'any'}`));
  }

  hush() { this.speaker = null; this.murmur.hush(); }

  /** Pola do kliknięcia. Trzeba je stawiać na końcu, bo goście stoją przed stołami. onTalk: co jeszcze ma się stać, gdy ktoś się odezwie. */
  spots(ui, { h }, onTalk) {
    for (const patron of this.here.values()) {
      if (patron.gone || patron.here < 1) continue;
      const top = Math.round(patron.foot) - PATRON_H + 8, { hot } = ui.button(`patron-${patron.kind}`, [Math.round(patron.x) - 11, top, 23, Math.min(h, Math.round(patron.foot)) - top], t('guests.talk', { who: t(`guests.${patron.kind}`) }), () => { onTalk?.(); this.talk(patron); });
      if (hot && !patron.hot && !patron.walking && patron !== this.speaker) patron.glance();
      patron.hot = hot;
    }
  }

  /** Dymek nad głową tego, kto mówi. from i to: między czym ma się zmieścić w poziomie. */
  drawSpeech(s, from, to) {
    const { murmur, speaker, dead } = this;
    if (!speaker || !murmur.speech) return;
    const x = Math.round(speaker.x), top = Math.round(speaker.foot) - PATRON_H;
    if (dead) {
      const text = murmur.text.replaceAll('*', ''), w = small7.measure(text) + 16, left = Math.max(from, Math.min(to - w, x - Math.round(w / 2))), y = Math.max(24, top - 14);
      s.blit(plaque(w, 16, { fill: 'n0', edge: 'r2' }), left, y).poly([[x - 3, y + 15], [x + 3, y + 15], [x, y + 19]], 'r2').poly([[x - 2, y + 14], [x + 2, y + 14], [x, y + 17]], 'n0');
      small7.draw(s, text, left + 8, y + 4, 'r5');
      return;
    }
    const w = murmur.speech.width + 14, left = Math.max(from, Math.min(to - w, x - Math.round(w / 2)));
    murmur.draw(s, left, Math.max(top - 5, murmur.speech.height + 18), 'down', Math.max(12, Math.min(w - 12, x - left)));
  }

  get size() { return [...this.here.values()].filter(({ gone }) => !gone).length; }

  update(dt, still = false) {
    this.murmur.update(dt);
    if (this.speaker && (this.murmur.quiet > LINGER || this.speaker.gone)) this.hush();
    for (const [seat, patron] of this.here) { patron.treated = this.treated; patron.update(dt, still); if (patron.away) this.here.delete(seat); }
    if (still || (this.stroll -= dt) > 0) return;
    this.stroll = between(...STROLL);
    this.wander();
  }

  /** Ktoś, kto akurat nic nie robi, przechodzi na wolne miejsce. Zwraca, czy ktoś poszedł. */
  wander() {
    const { here, seats } = this, idle = [...here].filter(([, patron]) => patron.free), open = seats.map((_, i) => i).filter((i) => !here.has(i));
    if (!idle.length || !open.length || [...here.values()].some(({ walking }) => walking)) return false;
    const [from, patron] = idle[Math.floor(Math.random() * idle.length)], to = open[Math.floor(Math.random() * open.length)];
    here.delete(from);
    here.set(to, patron);
    patron.walk([...seats[from].way, ...[...seats[to].way].reverse(), [seats[to].x, seats[to].foot]], seats[to]);
    return true;
  }

  /** Wszyscy naraz, ale nie równo. */
  cheer() { let i = 0; for (const patron of this.here.values()) patron.cheer(0.2 + i++ * 0.17); }

  /** Ktoś podszedł do stołu, więc ci, którzy przy nim stoją, się oglądają. */
  notice(table) { for (const [seat, patron] of this.here) if (this.seats[seat].table === table && !patron.walking) patron.glance(); }

  /** Goście, którzy stoją na podłodze między from a to, od najdalszego. lamps i mix: światło w sali i jego znak rozpoznawczy. */
  draw(s, [from, to], { lamps, mix, ambient, dark = false }) {
    for (const patron of [...this.here.values()].filter(({ foot }) => foot >= from && foot < to).sort((a, b) => a.foot - b.foot)) {
      // światło liczy się co kilkanaście pikseli drogi, a nie w każdej klatce
      const light = (art, ax, ay, part) => {
        const qx = Math.round(ax / 14) * 14, qy = Math.round(ay / 14) * 14, key = `${patron.kind}|${part}|${patron.flip}|${qx}|${qy}|${mix}`;
        if (!this.shades.has(key)) { if (this.shades.size > 160) this.shades.clear(); this.shades.set(key, illuminate(art.copy(), lamps().map((lamp) => ({ ...lamp, x: patron.flip ? PATRON_W - 1 - (lamp.x - qx) : lamp.x - qx, y: lamp.y - qy })), { ambient })); }
        return this.shades.get(key);
      };
      patron.draw(s, { light, dark });
    }
  }
}
