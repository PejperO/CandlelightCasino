/*
 * Przyciski gry to prawdziwe, przezroczyste <button> położone nad płótnem: działa klawiatura, czytnik ekranu
 * i dotyk, a wygląd rysuje scena. Scena woła button() w każdej klatce; niezawołane znikają.
 */

/** O tyle CSS px palec może się zsunąć z przycisku przed puszczeniem. */
const SLIP = 10;
/** Tyle ms po dotknięciu przeglądarka potrafi dosłać kliknięcie za ten sam palec. Zwykle to chwila, ale gdy akurat budzi się dźwięk, nawet sekunda. */
const ECHO = 3000;
/** Klawisz trzymany dłużej niż HOLD ms naciska od nowa przyciski, które na to pozwalają, ale nie częściej niż co AGAIN ms. */
const HOLD = 500, AGAIN = 220;

export class Hotspots {
  /**
   * on: { hover, down, press } wołane przy najechaniu, dotknięciu i zadziałaniu przycisku, a slide(event) przy dotknięciu
   * przycisku na przesuwanym papierze; fałsz znaczy, że to dotknięcie ma nic nie kliknąć. voice: element czytany na głos.
   */
  constructor(root, screen, voice, on = {}) {
    Object.assign(this, { root, screen, voice, on, spots: new Map(), enabled: true, finger: { at: -ECHO } });
    // ostatnie dotknięcie: czego, kiedy i czy już coś uruchomiło. Czas samego dotknięcia, a nie chwili, w której zajęta strona się nim zajęła
    const touch = ({ type, target, timeStamp }) => { this.finger = { target: type === 'pointerdown' ? target : this.finger.target, at: timeStamp, done: false }; };
    for (const type of ['pointerdown', 'pointerup']) addEventListener(type, touch, { capture: true, passive: true });
    addEventListener('keydown', (event) => {
      // ą i inne litery z prawym Altem to zwykłe pisanie, a nie skrót przeglądarki
      const letter = event.key.length === 1 && event.key > '~';
      if (!letter && (event.ctrlKey || event.metaKey || event.altKey)) return;
      const key = event.key.toLowerCase(), focused = root.contains(document.activeElement);
      // Enter i spacja na wybranym tabulatorem przycisku mają zadziałać na nim
      if (focused && (key === 'enter' || key === ' ')) return;
      if (!event.repeat) this.held = { key, next: event.timeStamp + HOLD };
      else if (this.held?.key !== key || event.timeStamp < this.held.next) return;
      for (const spot of this.spots.values()) {
        if (!spot.keys.includes(key) || spot.off) continue;
        // klawisz, który zaczął od innego przycisku, na przykład w poprzednim pokoju, trzeba najpierw puścić
        if (!spot.hold) this.held = null;
        if (event.repeat && !spot.hold) return;
        if (event.repeat) this.held.next = event.timeStamp + AGAIN;
        event.preventDefault();
        spot.flash = performance.now() + 110;
        this.press(spot);
        return;
      }
    });
  }

  /**
   * gliding: papier na ekranie właśnie jedzie. Dotknięcie i tak tylko go wtedy zatrzyma, więc przyciski, które na nim leżą, czekają tam,
   * gdzie były. Przestawianie ich w każdej klatce zabierało przeglądarce blisko jedną trzecią całej pracy.
   */
  begin(gliding = false) { this.gliding = gliding; for (const spot of this.spots.values()) spot.used = false; }

  /** hold: trzymany klawisz naciska go raz za razem. href zamienia przycisk w odnośnik do innej strony. slide: leży na papierze, który można złapać i przesunąć także za ten przycisk. */
  button(id, [x, y, w, h], label, action, { off = false, keys = [], href = '', slide = false, hold = false } = {}) {
    let spot = this.spots.get(id);
    if (slide && this.gliding) return spot && !off ? { hot: spot.hot, down: spot.down } : { hot: false, down: false };
    if (!spot) {
      spot = { el: this.create(href), down: false, hot: false, flash: 0, box: '', slide };
      this.listen(spot);
      this.root.append(spot.el);
      this.spots.set(id, spot);
    }
    const { unit } = this.screen, box = [x, y, w, h].map((v) => `${Math.round(v * unit * 100) / 100}px`).join(' ');
    if (spot.box !== box) {
      spot.box = box;
      [spot.el.style.left, spot.el.style.top, spot.el.style.width, spot.el.style.height] = box.split(' ');
    }
    if (spot.label !== label) { spot.label = label; spot.el.setAttribute('aria-label', label); }
    if (spot.off !== off) { spot.off = off; spot.el.disabled = off; if (off) spot.hot = spot.down = false; }
    Object.assign(spot, { used: true, action, keys, hold });
    return { hot: !off && spot.hot, down: !off && (spot.down || spot.flash > performance.now()) };
  }

  create(href) {
    const el = document.createElement(href ? 'a' : 'button');
    if (href) Object.assign(el, { href, target: '_blank', rel: 'noopener' });
    else el.type = 'button';
    return el;
  }

  /**
   * Palec działa od razu przy puszczeniu, bo gdy dotykają dwa naraz, przeglądarka nie wysyła kliknięcia za żaden z nich.
   * Mysz, klawiatura, czytnik ekranu i odnośniki zostają przy zwykłym kliknięciu.
   */
  listen(spot) {
    const { el } = spot;
    el.addEventListener('pointerup', (event) => {
      if (event.pointerType === 'mouse' || el.href || !spot.down || !this.over(spot, event)) return;
      this.finger.done = true;
      this.press(spot);
    });
    el.addEventListener('click', (event) => {
      // ten palec już zadziałał albo dotknął czegoś innego, co zdążyło zniknąć; klawiatura klika bez detail
      const { target, at, done } = this.finger, echo = !el.href && event.detail && event.timeStamp - at < ECHO && (done || target !== el);
      if (event.detail && spot.slide && !this.over(spot, event)) event.preventDefault(); // papier pojechał za palcem, więc to nie stuknięcie
      else if (!echo) this.press(spot);
      // po kliknięciu fokus wraca do gry, żeby skróty z klawiatury działały dalej
      if (event.detail) el.blur();
    });
    el.addEventListener('pointerdown', (event) => {
      spot.down = true;
      if (spot.slide) spot.from = this.on.slide?.(event) === false ? [Infinity, 0] : [event.clientX, event.clientY];
      else this.on.down?.();
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(type, () => { spot.down = false; });
    el.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') { spot.hot = true; this.on.hover?.(); } });
    el.addEventListener('pointerleave', () => { spot.hot = false; });
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) this.on.hover?.(); });
    el.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  /** Czy palec puścił jeszcze nad przyciskiem. Przycisk na papierze jedzie razem z palcem, więc tam liczy się, czy palec stał w miejscu. */
  over({ el, slide, from }, { clientX, clientY }) {
    if (slide) return Math.hypot(clientX - from[0], clientY - from[1]) < SLIP;
    const { left, right, top, bottom } = el.getBoundingClientRect();
    return clientX > left - SLIP && clientX < right + SLIP && clientY > top - SLIP && clientY < bottom + SLIP;
  }

  press(spot) {
    if (!this.enabled || spot.off) return;
    this.on.press?.();
    spot.action?.();
  }

  end() {
    let lost = false;
    for (const [id, spot] of this.spots) {
      if (spot.used || (spot.slide && (spot.down || this.gliding))) continue; // usunięty spod palca przestałby prowadzić papier
      lost ||= spot.el === document.activeElement;
      spot.el.remove();
      this.spots.delete(id);
    }
    // gdy zniknął przycisk wybrany klawiaturą, wybór przechodzi na pierwszy dostępny
    if (lost) [...this.spots.values()].find((spot) => !spot.off)?.el.focus();
  }

  /** Stan gry dla czytnika ekranu. */
  announce(text) { if (this.voice.textContent !== text) this.voice.textContent = text; }
}
