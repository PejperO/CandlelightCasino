/*
 * To, co jest pod paleniskiem: te same gry, zimne świece i jeden gospodarz na wszystkie stoły. Pod myszą zapala się świeca,
 * a gospodarz staje za stołem, na który się patrzy. Z tego, który stał przy barze, zostały tu kości.
 */
import { Candles } from '../actors/candles.js';
import { Carousel } from '../actors/carousel.js';
import { DealerActor } from '../actors/dealer.js';
import { Company } from '../actors/patrons.js';
import { Sigil } from '../actors/sigil.js';
import { COLD, EBONY, altar, chain, drawHost, drawSkull, gloomy, masonry, mist, niche, portal, watch } from '../art/crypt.js';
import { royal10, small7 } from '../art/font.js';
import { flagstones, warmth } from '../art/hall/room.js';
import { BONES, ROBBER_H, ROBBER_W, drawStandWheel, robber, robberArm, robberEyes } from '../art/hall/stands.js';
import { drawPair } from '../art/tables/craps.js';
import { DEPTH, TABLE_H, drawWheel, gameTable } from '../art/hall/tables.js';
import { look } from '../art/look.js';
import { PATRONS } from '../art/patrons.js';
import { drawPurse } from '../art/purse.js';
import { illuminate } from '../art/room.js';
import { VAULTS } from '../art/styles.js';
import { button, drawWhisper, plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Clock } from '../core/anim.js';
import { crowd } from '../game/crowd.js';
import { EXTRA, GAMES } from '../game/ledger.js';
import { FEE } from '../game/seat.js';
import { money } from '../game/talk.js';
import { find, language, t } from '../i18n/index.js';
import { DARKER, LIGHTER, remap } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { corner } from './corner.js';
import { waiting } from './hall.js';
import { any } from './grim.js';

const BACK = ['baccarat', 'holdem'], ORDER = [...BACK, 'blackjack', 'roulette'];
/** Zasłony stołów w sali mają kolory chorągwi, a tu wszystkie są czarne i krwiste. */
const FADED = remap({ b1: 'n1', b2: 'n2', b3: 'n3', b4: 'n4' }), shroud = (cloth) => gloomy(cloth).map((to, from) => (FADED[from] === from ? to : FADED[from]));

export function cryptLayout({ w, h, safe }) {
  const left = safe.left, right = w - safe.right, tall = h - 216, room = right - left - 8, cx = Math.round((left + right) / 2);
  const floor = 86 + Math.round(tall * 0.42), rows = [floor - 3 + Math.round(tall * 0.12), h - 53 - Math.round(tall * 0.14)];
  const far = Math.min(140, Math.floor((room - 108) / 2)), near = Math.min(162, Math.floor((room - 72) / 2));
  const spread = Math.round(Math.min(room / 2 - far / 2, 58 + far / 2 + (room - 376) * 0.12)), beside = Math.round(Math.min(room / 2 - near / 2, 40 + near / 2));
  const tables = { baccarat: [cx - spread, rows[0], far], holdem: [cx + spread, rows[0], far], blackjack: [cx - beside, rows[1], near], roulette: [cx + beside, rows[1], near] };
  const r = 33 + Math.round(tall * 0.18), wheel = [right + 5, rows[0] - Math.round(r * 0.62), r];
  // goście przy rogach stołów, od strony graczy, a między rzędami chodzi się brzegiem i środkiem krypty
  const lane = rows[0] + TABLE_H + 8;
  const corner = (name, side, inset, by = null) => {
    const [mid, y, wide] = tables[name], x = Math.round(mid + side * (wide / 2 - inset)), foot = y + TABLE_H + 4;
    return { table: name, x, foot, flip: side > 0, way: by === null ? [[x, lane]] : [[by, foot], [by, lane]] };
  };
  const seats = [corner('blackjack', -1, 14, left - 4), corner('holdem', -1, 4), corner('roulette', 1, 14, right + 4), corner('baccarat', 1, 4)];
  const middle = Math.round((rows[0] + TABLE_H + rows[1]) / 2) + 1, reach = Math.min(26, Math.round((rows[1] - rows[0] - TABLE_H) / 2) + 2);
  return {
    w, h, left, right, floor, cx, hole: floor - 41, seats,
    stands: { bandit: { x: left + 5, y: rows[0] + 9 - ROBBER_H, w: ROBBER_W, h: ROBBER_H, cx: left + 21, top: rows[0] - 22 }, fortune: { x: right + 5 - r, y: wheel[1] - r, w: r, h: r * 2, cx: right - 20, top: rows[0] - 22, wheel }, craps: { x: cx - 48, y: floor - 12, w: 96, h: 24, cx, top: floor - 34 }, flames: { x: cx - 47, y: middle - reach, w: 94, h: reach * 2, cx, top: middle - reach - 30 } },
    tables: Object.fromEntries(Object.entries(tables).map(([name, [x, y, wide]]) => [name, { x: Math.round(x - wide / 2), y, w: wide, cx: x, top: y - 37 }])),
    candles: ORDER.map((name) => { const [x, y, wide] = tables[name]; return [Math.round(x + (x < cx ? 0.36 : -0.36) * wide) - 4, y - 8]; }),
    sigil: [cx, middle, 47, reach],
    altar: [cx - 48, floor - 12], leave: [cx - 33, h - 27 - Math.round(safe.bottom * 0.4), 66, 22], purse: [left + 4, safe.top + 4], icons: [right - 4, safe.top + 4],
  };
}

export class Crypt {
  constructor(game) {
    this.game = game;
    this.clock = new Clock();
    this.host = new DealerActor(drawHost);
    this.sigil = new Sigil();
    this.cards = new Carousel();
    this.company = new Company({ dead: true });
    this.candles = new Candles(ORDER.length, { single: true, map: COLD });
    this.warm = {};
    this.turn = this.spun = 0;
    this.time = 0;
    this.where = null; // za którym stołem stoi gospodarz, null: przy sarkofagu
    this.blink = 0;
  }

  get guest() { return this.game.guest; }

  get busy() { return true; }

  /** fall: ktoś dopiero spadł przez palenisko, więc światła zapalają się na jego oczach. */
  enter({ fall = false } = {}) {
    const { clock, candles, game: { house }, guest: { ledger, balance, story } } = this, known = ledger.badges[EXTRA], { name } = ledger;
    clock.clear();
    Object.assign(this, { whisper: '', where: null, lit: !fall, awake: !fall, glare: { i: -1, left: 0 }, next: 4, glow: fall ? 0 : 1 });
    candles.lit.fill(fall ? 0 : 1);
    this.gather(true);
    this.host.feel('calm', 0);
    audio.scene('crypt');
    if (balance < FEE && !house.held('deep')) {
      this.whisper = any(find('cellar.out'));
      this.host.feel('sharp', 9);
      clock.wait(1500).then(() => { audio.play('slam'); this.game.shake(6, 0.4); this.game.go('hall'); });
      return;
    }
    ledger.earn(EXTRA);
    (async () => {
      if (fall) {
        await clock.wait(700);
        this.awake = true;
        audio.play('toll');
        this.sigil.ignite();
        this.glow = 1;
        await clock.wait(1100);
        for (const i of [2, 3, 0, 1]) { candles.lit[i] = 1; audio.play('match'); await clock.wait(240); }
        this.lit = true;
        this.host.feel('wide', 0.8);
        await clock.wait(500);
      } else await clock.wait(600);
      // za pierwszym razem zna imię, którego nikt mu nie podał
      this.whisper = story.echo('devil') ? t('story.echo.devil') : fall ? (name && (!known || Math.random() < 0.3) ? `${name}.` : any(find('cellar.hello'))) : any(find('cellar.pick'));
      await clock.wait(2300);
      this.whisper = '';
    })();
  }

  leave() { this.clock.clear(); this.company.hush(); }

  /** Ci sami, którzy bywają na górze, tylko dużo później. */
  gather(now = false) { this.census = 20; this.company.invite(crowd(PATRONS, this.at.w >= 460 ? 4 : 3, { salt: 40 }), now); }

  exit() { this.game.go('hall'); }

  translated() { this.whisper = ''; this.company.hush(); }

  /* ---------- malowanie ---------- */

  resize(screen) {
    const { w, h } = screen, at = this.at = cryptLayout(screen), s = new Surface(w, h);
    this.screen = screen;
    masonry(s, 0, 0, w, at.floor);
    flagstones(s, at.floor, { seed: 13 });
    portal(s, at.cx, at.hole, 29);
    this.sigil.resize(...at.sigil);
    // nisze z czaszkami po obu stronach, od portalu na zewnątrz
    this.skulls = [];
    const high = Math.max(27, at.hole - 30), rows = at.floor - high > 62 ? 2 : 1;
    for (const side of [-1, 1]) {
      for (let x = 66; x < at.cx - at.left - 52; x += 37) for (let row = 0; row < rows; row++) this.skulls.push([at.cx + side * x - 9, high + 7 + row * 32]);
      for (const [dx, long] of [[46, 20], [83, 11], [121, 16]]) if (dx < at.cx - 10) chain(s, at.cx + side * dx, long + Math.round((h - 216) * 0.3));
    }
    for (const [x, y] of this.skulls) { niche(s, x - 4, y - 7); drawSkull(s, x, y); }
    for (const name of ORDER) { const { x, y, w: wide } = at.tables[name]; s.shadow(new Surface(wide, 7, 'n0').panel(0, 0, wide, 7, 'n0', 3), x + 3, y + TABLE_H - 5); }
    this.company.resize(at.seats);
    this.raw = s;
    this.backs = new Map();
    this.words = null;
  }

  write() {
    const words = language() + look.vault;
    if (this.words === words) return;
    this.words = words;
    const { at: { tables, altar: [ax, ay] } } = this;
    this.things = { craps: { x: ax, y: ay, art: altar() } };
    this.things.bandit = { x: this.at.stands.bandit.x, y: this.at.stands.bandit.y, art: robber(true) };
    for (const name of ORDER) { const { x, y, w } = tables[name]; this.things[name] = { x, y, art: gameTable(name, w - 2, find(`hall.${name}`)[0]).recolored(shroud(VAULTS[look.vault])) }; }
    this.shades = new Map();
    this.bright = {};
  }

  get mix() { return this.candles.lit.join('') + Number(this.lit); }

  get lamps() {
    const { at, candles } = this, list = at.candles.flatMap(([x, y], i) => (candles.lit[i] ? [{ x: x + 4, y: y + 4, rx: 100, ry: 62, power: 0.62 }] : []));
    const { bandit, fortune } = at.stands;
    if (this.lit) list.push({ x: bandit.cx + 8, y: bandit.y + 30, rx: 50, ry: 46, power: 0.85 }, { x: fortune.cx, y: fortune.wheel[1], rx: 60, ry: 50, power: 0.5 }, { x: at.cx, y: at.hole, rx: 96, ry: 78, power: 0.8 }, { x: at.cx, y: (at.floor + at.h) / 2, rx: 80, ry: 40, power: 0.3 });
    return list;
  }

  get back() {
    const { backs, mix } = this;
    if (!backs.has(mix)) backs.set(mix, illuminate(this.raw.copy(), this.lamps, { ambient: 0.05 }));
    return backs.get(mix);
  }

  put(s, name) {
    const { x, y, art } = this.things[name], key = `${name}|${this.mix}`, heat = this.warm[name] || 0;
    if (!this.shades.has(key)) this.shades.set(key, illuminate(art.copy(), this.lamps.map((lamp) => ({ ...lamp, x: lamp.x - x, y: lamp.y - y })), { ambient: 0.1 }));
    s.blit(this.shades.get(key), x, y);
    if (!heat) return;
    const glow = this.bright[name] ||= (() => { const out = art.copy(); for (let j = 0; j < out.h; j++) for (let i = 0; i < out.w; i++) if (dither(i, j, 0.25)) out.px[j * out.w + i] = LIGHTER[out.px[j * out.w + i]]; return out.outlined('r4'); })();
    for (let j = 0; j < glow.h; j++) for (let i = 0; i < glow.w; i++) if (glow.px[j * glow.w + i] && (heat >= 1 || dither(i, j, heat))) s.set(x - 1 + i, y - 1 + j, glow.px[j * glow.w + i]);
  }

  /* ---------- klatka ---------- */

  update(dt) {
    const { at } = this;
    this.time += dt;
    this.clock.update(dt);
    this.host.update(dt);
    this.candles.update(dt);
    this.company.update(dt, this.game.calm);
    if ((this.census -= dt) < 0) this.gather();
    if (this.hot !== this.noticed) { this.noticed = this.hot; if (this.hot) this.company.notice(this.hot); }
    const faced = at.tables[this.hot] ?? at.stands[this.hot];
    this.sigil.face(faced ? [faced.cx, faced.y + 20] : null);
    this.sigil.update(dt);
    if (this.lit) this.cards.update(dt, { awake: this.woken, count: this.sigil.flames, hot: this.near, calm: this.game.calm });
    this.turn += dt * (this.warm.roulette ? 1.2 : 0.2);
    this.spun -= dt * (0.04 + (this.warm.fortune || 0) * 0.7);
    this.blink = Math.max(0, this.blink - dt);
    for (const name of Object.keys(this.warm)) this.warm[name] = Math.max(0, Math.min(1, this.warm[name] + (this.hot === name ? dt : -dt) * 7));
    // gospodarz przenosi się w mgnieniu oka
    // sarkofag to jego własny stół, a znak leży tuż przed nim
    const goal = ['craps', 'flames'].includes(this.hot) ? null : ORDER.includes(this.hot) ? this.hot : this.where;
    if (goal !== this.where && !this.blink) { this.blink = 0.16; this.goal = goal; }
    if (this.blink && this.blink < 0.08 && this.goal !== undefined) { this.where = this.goal; this.goal = undefined; this.host.look(0, 1); }
    // co jakiś czas któraś z czaszek otwiera oczy
    const { glare } = this;
    glare.left -= dt;
    this.next -= dt;
    if (this.next < 0 && this.awake && glare.left <= 0) { this.next = 3 + Math.random() * 6; Object.assign(glare, { i: Math.floor(Math.random() * this.skulls.length), left: 1.1 + Math.random(), jaw: false, all: false }); }
  }

  draw(s, ui) {
    this.write();
    const { at, time, awake, lit, where, glare } = this;
    ui.announce(this.whisper);
    this.hot = null;
    s.px.set(this.back.px);
    if (glare.left > 0) for (const [i, spot] of this.skulls.entries()) if (glare.all || i === glare.i) drawSkull(s, ...spot, time, glare.jaw && Math.floor(time * 14 + i) % 2 ? 2 : 0);
    this.drawSigil(s, ui);
    if (lit) warmth(s, at.cx, at.hole, 34, 34, 0.18 + Math.sin(time * 1.7) * 0.08);
    if (!where && awake) this.drawKeeper(s, at.cx, at.hole - 20, at.altar[1] + 3);
    this.put(s, 'craps');
    this.drawStands(s, ui);
    const front = at.tables.blackjack.y + TABLE_H, crowd = (from, to) => this.company.draw(s, [from, to], { lamps: () => this.lamps, mix: this.mix, ambient: 0.44, dark: !lit });
    for (const name of BACK) this.drawTable(s, ui, name);
    // karty wiszą nad środkiem znaku, więc kto stoi bliżej, ten je zasłania
    crowd(0, at.sigil[1]);
    if (lit) this.drawCards(s);
    crowd(at.sigil[1], front);
    for (const name of ORDER) if (!BACK.includes(name)) this.drawTable(s, ui, name);
    crowd(front, Infinity);
    mist(s, at.floor + 26, time);
    if (lit) this.company.spots(ui, at);
    this.company.drawSpeech(s, at.left + 3, at.right - 3);
    this.drawLeave(s, ui);
    drawPurse(s, ...at.purse, this.guest.balance, { silver: Boolean(this.guest.tester) });
    corner(s, ui, this.game, at.icons, {});
    if (this.whisper) drawWhisper(s, this.whisper, where ? at.tables[where].cx : at.cx, where ? at.tables[where].top + 40 : at.floor + 14);
    else if (this.hot && lit) this.drawSign(s, this.hot);
  }

  drawSigil(s, ui) {
    const { sigil, at } = this, [cx, cy, rx, ry] = at.sigil;
    if (!this.glow) return;
    if (this.lit) {
      const label = this.woken ? t('cellar.sit', { game: t('games.flames'), min: money(FEE) }) : t('cellar.sigil');
      const { hot } = ui.button('sigil', [cx - rx + 8, cy - ry + 2, rx * 2 - 16, Math.min(ry * 2 - 6, at.tables.blackjack.y - 9 - cy + ry - 2)], label, () => this.touch());
      if (hot && this.woken) this.hot = 'flames';
      if (hot && !this.near) sigil.shimmer('ring');
      this.near = hot;
    }
    if (sigil.blaze > 0.05) warmth(s, cx, cy, rx * 1.3, ry * 1.6, sigil.blaze * 0.3);
    sigil.draw(s, this.lit ? 1 : 0.8);
  }

  drawCards(s) {
    const [cx, cy, , ry] = this.at.sigil;
    this.cards.draw(s, cx, cy);
    if (this.game.seat('flames', 'deep').playing) s.blit(waiting(Math.floor(this.time * 2) % 2), cx + 24, cy - ry - 6);
  }

  /** Czy znak już się obudził. Od tej pory to stół jak każdy inny. */
  get woken() { return this.guest.story.told.includes('sigil'); }

  /** Każde dotknięcie znaku zapala jeden płomień. Przy piątym budzi się cała ściana, w ogniu coś widać, a potem można przy nim grać. */
  touch() {
    if (this.woken) { this.sit('flames'); return; }
    const { sigil, clock } = this, full = sigil.light();
    audio.play('match');
    if (!full) return;
    audio.play('toll');
    this.game.shake(2, 0.35);
    this.host.feel('wide', 1.4);
    this.company.cheer();
    Object.assign(this.glare, { all: true, left: 1.8, jaw: true });
    clock.clear();
    clock.wait(250).then(() => audio.play('clack'));
    clock.wait(1500).then(() => { this.guest.story.once('sigil'); this.game.cut('glimpse', { part: 'sigil' }); });
  }

  /** Dopóki nie zapłonie portal, z gospodarza widać same oczy. */
  drawKeeper(s, cx, top, bottom) {
    this.host.paint = this.lit ? drawHost : (surface, x, y, { eyes, look, clip }) => watch(surface, x + 28, y + 19, { eyes, look, clip });
    if (this.blink) this.host.mood = 'closed';
    this.host.draw(s, cx, top, bottom);
    if (this.blink) this.host.mood = 'calm';
  }

  /** To, co nie jest stołem: szkielet zbója po lewej i koło z kości po prawej, za tylnymi stołami. */
  drawStands(s, ui) {
    const { at: { stands: { bandit, fortune, craps }, right }, time, warm, lit } = this, map = lit ? null : DARKER, seat = this.game.seat('fortune', 'deep');
    const place = (name, box) => {
      if (!lit) return;
      const state = ui.button(`deep-${name}`, box, t('cellar.sit', { game: t(`games.${name}`), min: money(this.game.seat(name, 'deep').entry) }), () => this.sit(name), { keys: [String(GAMES.indexOf(name) + 1)] });
      if (state.hot || state.down) this.hot = name;
      if (state.hot && !(name in warm)) warm[name] = 0;
    };
    place('bandit', [bandit.x, bandit.y, bandit.w + 8, this.at.tables.baccarat.y - 10 - bandit.y]);
    place('fortune', [fortune.x + 2, fortune.y + 2, right - fortune.x - 2, this.at.tables.holdem.y - 10 - fortune.y]);
    place('craps', [craps.x, craps.y - 10, craps.w, craps.h + 10]);
    drawPair(s, craps.cx, craps.y, time, warm.craps || 0, { skin: 'grave', half: 5, map });
    if (this.game.seat('craps', 'deep').playing) s.blit(waiting(Math.floor(time * 2) % 2), craps.x + craps.w - 14, craps.y - 12);
    robberArm(s, bandit.x, bandit.y, (warm.bandit || 0) > 0.5 ? Math.max(0, Math.sin(time * 4)) : 0, true, map);
    this.put(s, 'bandit');
    robberEyes(s, bandit.x, bandit.y, { wide: (warm.bandit || 0) > 0.5, wink: time % 9 > 8.8, deep: true });
    if (lit) warmth(s, bandit.cx, bandit.y + 34, 30, 34, 0.2);
    drawStandWheel(s, ...fortune.wheel, this.spun, { time, map: lit ? BONES : BONES.map((c) => DARKER[c]), lit: (warm.fortune || 0) > 0.5, blur: true });
    if (seat.playing) s.blit(waiting(Math.floor(time * 2) % 2), fortune.x - 6, fortune.y + 10);
  }

  drawTable(s, ui, name) {
    const { at, time } = this, { x, y, w, cx, top } = at.tables[name], i = ORDER.indexOf(name), seat = this.game.seat(name, 'deep'), on = this.candles.lit[i];
    if (on) {
      const state = ui.button(`deep-${name}`, [x + 2, y - 8, w - 4, TABLE_H + 6], t('cellar.sit', { game: t(`games.${name}`), min: money(seat.entry) }), () => this.sit(name), { keys: [String(GAMES.indexOf(name) + 1)] });
      if (state.hot || state.down) this.hot = name;
      if (state.hot && !(name in this.warm)) this.warm[name] = 0;
    }
    if (this.where === name) this.drawKeeper(s, cx, top, y + 2);
    this.put(s, name);
    if (name === 'roulette') { const wheel = this.wheel ||= new Surface(50, 30); drawWheel(wheel.clear(), 25, 14, this.turn, 1.2 - this.turn * 1.7); s.blit(wheel.recolored(EBONY), x + 3, y + Math.round(DEPTH / 2) - 13, { map: on ? null : DARKER }); }
    if (on) { const [px, py] = at.candles[i]; warmth(s, px + 4, py + 2, 17, 13, 0.3); }
    this.candles.draw(s, at.candles.map((spot, k) => (k === i ? spot : [-99, -99])), on ? null : DARKER);
    if (seat.playing) s.blit(waiting(Math.floor(time * 2) % 2), Math.round(cx + 24), top - 2 - Math.round(Math.abs(Math.sin(time * 3)) * 2));
  }

  sit(name) {
    const seat = this.game.seat(name, 'deep');
    if (!seat.playing && seat.broke) {
      this.host.feel('smile', 1.6);
      this.company.cheer();
      this.whisper = any(find('cellar.short'));
      audio.play('push');
      this.clock.clear();
      this.clock.wait(1500).then(() => { this.whisper = ''; });
      return;
    }
    audio.play('chip');
    this.sigil.flare(0.8);
    this.game.go(`deep-${name}`);
  }

  drawLeave(s, ui) {
    const { at: { leave: [x, y, w, h] } } = this, state = ui.button('exit', [x, y, w, h], t('ui.hallLabel'), () => this.exit(), { keys: ['escape', 'q'] });
    if (this.lit) s.blit(button({ w, h, ramp: 'n', label: t('cellar.back'), small: true, ...state }), x, y);
  }

  drawSign(s, name) {
    if (!this.game.hover) return;
    const spot = this.at.tables[name] ?? this.at.stands[name], seat = this.game.seat(name, 'deep'), [title] = find(`hall.${name}`), sub = seat.playing ? t('hall.held') : t('cellar.from', { min: money(seat.entry) }), poor = seat.broke;
    const w = Math.max(royal10.measure(title), small7.measure(sub)) + 18, x = Math.round(Math.max(3, Math.min(this.at.w - w - 3, (name === 'bandit' ? spot.x + spot.w + 12 : name === 'fortune' ? spot.x - w - 8 : spot.cx - w / 2)))), y = Math.max(26, Math.round((name === 'craps' ? spot.y + 50 : name === 'flames' ? this.at.sigil[1] - 38 : this.at.stands[name] ? spot.y + 42 : spot.top) - 20 + (1 - (this.warm[name] ?? 1)) * 5)), art = plaque(w, 28, { fill: 'n0', edge: 'r2' });
    s.shadow(art, x + 2, y + 3).blit(art, x, y);
    royal10.center(s, title, x + w / 2, y + 5, 'r4');
    small7.center(s, sub, x + w / 2, y + 17, poor ? 'n5' : 'i2');
  }

  tap(x, y) {
    const i = this.skulls.findIndex(([sx, sy]) => x > sx - 3 && x < sx + 22 && y > sy - 5 && y < sy + 18);
    if (i < 0) return;
    Object.assign(this.glare, { i, left: 0.6, jaw: true, all: false });
    audio.play('clack');
  }
}
