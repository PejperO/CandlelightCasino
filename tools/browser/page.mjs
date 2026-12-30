/* To, co wspólne dla obu przeglądarek. Podklasa umie: load, eval, tap, swipe, back, size, shot, logs i close. */
export const sleep = (ms) => new Promise((done) => { setTimeout(done, ms); });

export class Page {
  /** Otwiera grę bez śladów po poprzednim sprawdzeniu i czeka, aż wstanie. */
  async open(url) {
    // sprzątanie na stronie bez gry, bo gra zapisuje się w każdej chwili
    await this.load(new URL('style.css', url).href);
    await this.eval("['blackjack-save', 'blackjack-said'].forEach((key) => localStorage.removeItem(key))");
    await this.load(url);
    await this.ready();
  }

  ready() { return this.until('!window.old && typeof dev === "object" && dev.ui.spots.size > 0'); }

  /** Wczytuje grę jeszcze raz, z tym samym zapisem. Stara strona przez chwilę dalej odpowiada, stąd znacznik. */
  async again() { await this.eval('window.old = true'); await this.reload(); await this.ready(); }

  async until(js, ms = 12000) {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(50)) if (await this.eval(js)) return;
    throw new Error(`nie doczekano się: ${js}`);
  }

  /** Czeka, aż kurtyna odsłoni tę scenę. */
  scene(name) { return this.until(`dev.now() === '${name}' && !dev.game.change`); }

  /** Środek przycisku na ekranie. */
  spot(id) { return this.eval(`(() => { const b = dev.ui.spots.get('${id}').el.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`); }

  /** Klika przycisk o nazwie ze sceny, gdy tylko zacznie działać. */
  async press(id) {
    await this.until(`!dev.game.change && dev.ui.spots.get('${id}')?.off === false && dev.game.time > (dev.scenes[dev.now()].guard || 0)`);
    await this.tap(...await this.spot(id));
    await sleep(60);
  }

  /** Wszystkie karty leżą, wynik jest rozliczony. */
  settled() { return this.until("dev.scenes.table.phase === 'bet' && !dev.scenes.table.clock.busy", 20000); }
}
