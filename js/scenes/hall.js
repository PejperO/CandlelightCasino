/*
 * Sala: bar, zbój z bębnami w piersi, kominek, cztery stoły z krupierami, pół koła fortuny i Bolec za ladą. Stąd idzie się wszędzie.
 * Każda rzecz pod myszą lekko się rozjaśnia i dostaje złoty kontur, a nad nią staje tabliczka.
 */
import { DealerActor } from '../actors/dealer.js';
import { Shuffler, catOf, hatOf } from '../actors/cat.js';
import { JokerActor } from '../actors/joker.js';
import { Company } from '../actors/patrons.js';
import { Weather } from '../actors/weather.js';
import { fullLogo } from '../art/brand.js';
import { TORCH, banner, drawFire, stones } from '../art/castle.js';
import { dealerOf, drawEyes } from '../art/dealer.js';
import { royal10, small7 } from '../art/font.js';
import { Particles } from '../art/fx.js';
import { BOOK, TRUNK, bar, booth, drawBarman } from '../art/hall/bar.js';
import { exitDoor } from '../art/hall/exit.js';
import { blaze, chandelier, flagstones, gothic, hearth, rug, shield, warmth } from '../art/hall/room.js';
import { BARREL_H, BARREL_W, barrel, drawPair } from '../art/tables/craps.js';
import { drawSack } from '../art/tables/trials.js';
import { COIN } from '../art/chips.js';
import { ROBBER_H, ROBBER_W, drawStandWheel, nameBoard, robber, robberArm, robberEyes } from '../art/hall/stands.js';
import { DEPTH, SLIM, TABLE_H, drawWheel, gameTable } from '../art/hall/tables.js';
import { PATRONS } from '../art/patrons.js';
import { feast, look } from '../art/look.js';
import { drawFlame } from '../art/props.js';
import { recede, watch } from '../art/crypt.js';
import { snowfall } from '../art/story/veil.js';
import { wreck } from '../art/story/wreck.js';
import { drawPurse } from '../art/purse.js';
import { illuminate } from '../art/room.js';
import { GARLAND, PUMPKIN, bulbs, drawBulbs, spruce } from '../art/seasons.js';
import { CLOTHS } from '../art/styles.js';
import { drawWhisper, plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { Clock } from '../core/anim.js';
import { capacity, crowd } from '../game/crowd.js';
import { TICKET_EVERY } from '../game/guest.js';
import { GAMES } from '../game/ledger.js';
import { FEE } from '../game/seat.js';
import { hallQuip, milestone, money } from '../game/talk.js';
import { find, language, t } from '../i18n/index.js';
import { bunting } from '../art/pennants.js';
import { stairway } from '../art/stairs.js';
import { DARKER, LIGHTER, SHIFT } from '../gfx/palette.js';
import { Surface, dither } from '../gfx/surface.js';
import { corner } from './corner.js';
import { exitSign, keySign } from './offer.js';

const SITE = 'https://pejpero.com';
const MUTE = { button: () => ({ hot: false, down: false }), announce() {} };
const HOUSE = { blackjack: dealerOf('hat'), roulette: dealerOf('helm'), baccarat: dealerOf('hood'), holdem: dealerOf('feather') };
/** Po ciemku z krupiera zostają same oczy. */
const onlyEyes = (s, x, y, { eyes, look: at, clip }) => drawEyes(s, x + 28, y + 20, { eyes, look: at, clip });
const BACK_ROW = ['baccarat', 'holdem'], TABLES = [...BACK_ROW, 'blackjack', 'roulette'];
/** Klawisz gry w sali: jej miejsce na liście gier. */
const keyOf = (name) => [String(GAMES.indexOf(name) + 1)];
/** Światła, które da się zgasić, każde z osobna. */
const LIGHTS = ['fire', 'left', 'right', 'ring'];

/** Miejsca wszystkich rzeczy w sali. Czyste liczby, więc test sprawdza je dla wielu ekranów. */
export function hallLayout({ w, h, safe }) {
  const left = safe.left, right = w - safe.right, desk = left + 116, tall = h - 216, wide = w - 384;
  const floor = 85 + Math.round(tall * 0.42), rows = [floor - 4 + Math.round(tall * 0.12), h - 51 - Math.round(tall * 0.16)];
  // zbój stoi między barem a stołami, a koło wystaje z prawej na dole, więc oba rzędy stołów mają swoje miejsce
  const shelf = Math.min(104, 84 + Math.round(wide * 0.2)), robber = left + shelf + 3, r = Math.min(74, Math.floor((h - rows[0] - TABLE_H + 5) / 2)), wheel = [right + 3, h - r - 1, r];
  const from = [robber + ROBBER_W + 2, desk + 3], room = [right - from[0] - 3, right + 3 - r - from[1] - 3];
  const near = Math.min(158, Math.floor((room[1] - 4) / 2)), far = Math.min(134, Math.floor((room[0] - 58) / 2)), cx = Math.round(from[0] + room[0] / 2), front = Math.round(from[1] + room[1] / 2);
  // tylny rząd rozsuwa się na boki, żeby między stołami było widać kominek
  // kręte schody mieszczą się między zbójem a krupierem od bakarata
  const spread = Math.round(Math.min(room[0] / 2 - far / 2, 52 + far / 2 + Math.max(0, room[0] - 268) * 0.12)), beside = Math.round(Math.min(room[1] / 2 - near / 2, 6 + near / 2));
  const tables = {
    baccarat: [cx - spread, rows[0], far], holdem: [cx + spread, rows[0], far], blackjack: [front - beside, rows[1], near], roulette: [front + beside, rows[1], near],
  };
  // goście stoją po stronie graczy, przy rogach stołów, tak żeby nie zasłaniać kart, nazw ani kotki, a chodzą przejściem między rzędami
  const lane = rows[0] + TABLE_H + 8, barrelY = floor + 27 + Math.round(tall * 0.2), half = near / 2, gap = Math.round((front + beside - half + front - beside + half) / 2);
  const corner = (name, side, inset, by = null) => {
    const [mid, y, wide] = tables[name], x = Math.round(mid + side * Math.max(44, wide / 2 - inset)), foot = y + TABLE_H + 4;
    return { table: name, x, foot, flip: side > 0, way: by === null ? [[x, lane]] : [[by, foot], [by, lane]] };
  };
  const seats = [corner('holdem', -1, -4), corner('blackjack', -1, 11, Math.round(front - beside - half) - 2), corner('baccarat', -1, 5), corner('blackjack', 1, 6, gap), { table: 'craps', x: cx - 36, foot: barrelY + BARREL_H + 2, flip: false, facing: true, way: [[cx - 36, lane]] }];
  const well = [robber + ROBBER_W - 4, tables.baccarat[0] - 21], turn = Math.min(20, Math.floor((well[1] - well[0] - 9) / 2)), spire = Math.round((well[0] + well[1]) / 2 - turn - 4.5);
  return {
    w, h, left, right, floor, cx, desk, safe: safe.bottom, seats,
    tables: Object.fromEntries(Object.entries(tables).map(([name, [x, y, wide]]) => [name, { x: Math.round(x - wide / 2), y, w: wide, cx: x, top: y - 37 }])),
    stands: { bandit: { x: robber, y: floor + 15 - ROBBER_H, w: ROBBER_W, h: ROBBER_H, cx: robber + 16, top: floor + 15 - ROBBER_H }, fortune: { x: right + 3 - r, y: wheel[1] - r, w: r, h: h - wheel[1] + r, cx: right - 40, top: wheel[1] - r + 4, wheel }, craps: { x: cx - 21, y: floor + 27 + Math.round(tall * 0.2), w: BARREL_W, h: BARREL_H, cx, top: floor + 20 + Math.round(tall * 0.2) } },
    bar: { x: left + 2, y: floor - 59, w: shelf, h: 80, counter: 54 }, hearth: [cx - 33, floor - 55],
    torches: [[robber + 9, floor + 15 - ROBBER_H - 22], [right - 16, floor - 56]], ring: [cx - 37, safe.top - 9 + Math.round(tall * 0.2)],
    joker: [left + 57, h - 45 - Math.round(safe.bottom * 0.4)], counter: h - 21 - Math.round(safe.bottom * 0.4), cat: [cx - 17, floor + 5 + Math.round(tall * 0.05)],
    bubble: { x: left + 5, bottom: h - 94 - Math.round(safe.bottom * 0.4), width: 106, tail: 'down', tailAt: 52 },
    purse: [left + 4, safe.top + 4], icons: [right - 4, safe.top + 4],
    exit: { y: floor - 14, h: 88 + Math.round(tall * 0.3), top: floor + 22 },
    tower: { x: spire, y: 0, r: turn, w: turn * 2 + 9, h: floor + 3, cx: spire + turn + 4 },
  };
}

/** Skąd ktoś czasem zagląda, gdy jest jasno, i jak długo patrzy. */
const PEEP = 2.6;
/** Od takiej wygranej przy jednym stole goście podnoszą kufle. */
const CHEER = 500;
/** Tyle trwa skok w palenisko. */
const SINK = 1.15;
/** Kiedy w czasie pierwszego upadku mignie to, co stoi tu naprawdę, i ile razy wolniej płynie wtedy czas. */
const FLASH = [0.36, 0.46], SLOW = 4.6;

export class Hall {
  constructor(game) {
    this.game = game;
    this.clock = new Clock();
    this.fx = new Particles();
    this.joker = new JokerActor({ tilt: 5 });
    this.dealers = Object.fromEntries(TABLES.map((name) => [name, new DealerActor(HOUSE[name])]));
    this.barman = new DealerActor(drawBarman);
    this.cat = new Shuffler();
    this.company = new Company();
    this.lit = Object.fromEntries(LIGHTS.map((name) => [name, true]));
    this.warm = {}; // jak mocno coś się teraz świeci pod myszą, od 0 do 1
    this.smoke = [];
    this.turn = this.spun = 0;
    this.time = 0;
    this.panes = [];
    this.skies = [new Weather(), new Weather()]; // pogoda za każdym z okien
    this.mouse = [0, 0];
  }

  get guest() { return this.game.guest; }

  get busy() { return this.clock.busy || Boolean(this.offer) || this.joker.busy || this.fx.busy || this.company.busy || Boolean(this.eyes || this.sink !== null) || this.skies.some((sky) => sky.busy); }

  get dark() { return !LIGHTS.some((name) => this.lit[name]); }

  /** quiet: tyle ms ktoś jeszcze wchodzi, fresh: prosto ze wstępu, więc najpierw należy się worek na dobry początek. */
  enter({ quiet = 0, fresh = false } = {}) {
    const { game: { house }, guest } = this, first = !guest.store.get('seen');
    guest.store.set({ seen: true });
    for (const name of LIGHTS) this.lit[name] = true;
    audio.scene('hall');
    this.clock.clear();
    this.joker.vanish();
    this.gather(true);
    // nowicjusz ma na początku dość wrażeń bez wydarzeń
    const toast = this.greet(quiet + 900), gala = guest.played >= TICKET_EVERY && guest.bar.herald();
    this.veil = quiet / 1000; // tyle sekund ktoś jeszcze wchodzi przez wrota
    Object.assign(this, { watch: 14 + Math.random() * 14, peep: 0, side: 0, eyes: null, sink: null, omen: null, whisper: '', sack: null, purse: fresh ? 0 : null });
    this.clock.wait(quiet + (first ? 500 : 350)).then(() => { this.joker.enter(); return this.clock.wait(420); })
      .then(() => (fresh ? this.endow() : null))
      .then(() => (this.recall() || this.reminisce(first || house.held()) ? null : this.joker.quip({ ...hallQuip(guest, { first, held: house.held(), recent: house.recent, company: this.company.size, toast, gala }), first })));
  }

  leave() { this.clock.clear(); this.joker.hush(); this.company.hush(); this.offer = null; }

  /** Kto właśnie wrócił zza drzwi, ten słyszy o tym raz. */
  recall() {
    const { guest } = this;
    if (!guest.story.recall()) return false;
    this.joker.say(guest.ledger.name ? `${guest.ledger.name}... ${t('story.back')}` : t('story.faceless'), 'wink');
    return true;
  }

  /** To, co Bolec mówi raz w życiu: pierwsze bankructwo, pierwsze dziesięć tysięcy i tak dalej. Nie wtedy, gdy ma coś pilniejszego. */
  reminisce(busy) {
    const id = busy ? null : milestone(this.guest);
    if (id) this.joker.say(t(`story.once.${id}`), { broke: 'sad', rich: 'shock' }[id] ?? 'wink');
    return Boolean(id);
  }

  /** Worek na ladę, a z niego monety, jedna po drugiej, do pustego portfela. W zapisie leżą tam od początku, więc nic nie zginie. */
  async endow() {
    const { clock, joker, guest: { balance }, at: { purse: [px, py] } } = this;
    this.sack = { age: 0, left: 2 };
    joker.say(t('story.bag'), 'smug');
    await clock.wait(180);
    audio.play('grab');
    await clock.wait(900);
    let step = 0;
    await clock.run(1500, (u) => {
      const now = Math.round((balance * u) / 50) * 50;
      if (now === this.purse) return;
      this.purse = now;
      this.sack.left = 2 - Math.floor(u * 2.5);
      audio.play('coin', step++ >> 1);
    });
    this.fx.sparks(px, py, 60, 20, 16);
    audio.play('charm');
    await clock.wait(1500);
    Object.assign(this, { sack: null, purse: null });
  }

  /** Worek i monety w locie. */
  drawEndow(s) {
    const { sack: { left }, purse, at, guest: { balance } } = this, [px, py] = at.purse, x = at.joker[0] + 26, y = at.counter + 2;
    drawSack(s, x, y, Math.max(0, left));
    if (!purse || purse >= balance) return;
    for (let i = 0; i < 7; i++) { const u = (this.time * 1.6 + i / 7) % 1, v = 1 - u; s.blit(COIN[Math.floor(this.time * 14 + i) % 4], x - 4 + (px + 6 - x) * u + Math.sin(u * Math.PI) * 26, y - 26 + (py - y + 32) * u - Math.sin(u * Math.PI) * 14 * v); }
  }

  /** Kto jest teraz w sali. now: od razu na miejscach, bo gracz dopiero wchodzi. */
  gather(now = false) {
    const { guest: { bar }, at: { w } } = this;
    this.census = 20;
    this.company.treated = bar.treated;
    this.company.invite(crowd(PATRONS, capacity(new Date().getHours(), (w >= 460) + bar.treated)), now);
  }

  /** Goście widzą, z czym się wraca: po dużej wygranej i po kolejce dla sali idą w górę kufle. */
  greet(wait) {
    const { game: { house }, guest: { bar }, company, clock } = this, { recent } = house, won = recent && !recent.hailed && recent.net >= CHEER;
    if (recent) recent.hailed = true;
    if (!won && !(bar.treated && !this.toasted)) return false;
    this.toasted = true;
    clock.wait(wait).then(() => { company.cheer(); audio.play('cheers', company.size); });
    return company.size > 0;
  }

  /* ---------- malowanie ---------- */

  resize(screen) {
    const { w, h } = screen, at = this.at = hallLayout(screen), s = new Surface(w, h), tall = h - 216;
    this.screen = screen;
    this.joker.setWidth(at.bubble.width);
    stones(s, 0, 0, w, at.floor, { seed: 9, tone: 3, block: [27, 14] });
    flagstones(s, at.floor);
    rug(s, at.desk + 2, Math.min(w + 30, at.right + 12), at.floor + 12, h - 7, { lean: 12 });
    // belka pod sufitem i okna między chorągwiami
    const hall = (name) => at.tables[name], [fx, fy] = at.hearth, hood = shield(), pane = 26 + Math.round(tall * 0.12), high = 50 + Math.round(tall * 0.3);
    this.panes = [];
    for (const side of [-1, 1]) {
      const spot = hall(side < 0 ? 'baccarat' : 'holdem'), flag = banner(side < 0 ? 'diamond' : 'club', 25, 46 + Math.round(tall * 0.25));
      const x = Math.round((at.cx + side * 34 + spot.cx - side * 14) / 2 - pane / 2);
      const { art: glazed, glass } = gothic(pane, high, { seed: side < 0 ? 3 : 8, moon: side < 0 ? null : [Math.round(pane * 0.73), Math.round(high * 0.6), 4], snow: feast.season === 'winter' });
      const box = [x, at.floor - high - 26 - Math.round(tall * 0.05), pane, high];
      s.blit(glazed, box[0], box[1]);
      this.skies[this.panes.length].resize(box, glass, [[high * 0.25, high * 0.6]], { dense: 2.4, seed: 17 + side });
      this.panes.push(box);
      s.shadow(flag, Math.round(spot.cx - flag.w / 2) + 2, -3).blit(flag, Math.round(spot.cx - flag.w / 2), -5);
    }
    if (fy > 62) s.shadow(hood, at.cx - 14 + 2, fy - 31 + 2).blit(hood, at.cx - 14, fy - 31);
    const { art, fire } = hearth();
    s.blit(art, fx, fy);
    at.fire = [fx + fire[0], fy + fire[1]];
    this.trim(s);
    for (const [x, y] of at.torches) s.shadow(TORCH, x + 1, y + 2).blit(TORCH, x, y);
    // cienie pod stołami
    for (const name of TABLES) { const { x, y, w: wide } = hall(name); s.shadow(new Surface(wide, 7, 'n0').panel(0, 0, wide, 7, 'n0', 3), x + 3, y + TABLE_H - 5); }
    const { bandit } = at.stands;
    s.shadow(new Surface(ROBBER_W, 6, 'n0').panel(0, 0, ROBBER_W, 6, 'n0', 3), bandit.x + 3, bandit.y + ROBBER_H - 4);
    const { craps } = at.stands;
    s.shadow(new Surface(BARREL_W, 7, 'n0').panel(0, 0, BARREL_W, 7, 'n0', 3), craps.x + 2, craps.y + BARREL_H - 7);
    this.raw = s;
    this.backs = new Map();
    this.company.resize(at.seats);
    this.words = null;
    this.write();
    this.wicks = chandelier();
  }

  /** Ozdoby na święta: gałązki na gzymsie, lampki nad barem i choinka przy kominku. */
  trim(s) {
    const { at } = this, [fx, fy] = at.hearth, { x, y, w } = at.bar;
    this.bulbs = feast.xmas ? bulbs([[x + 6, y + 1], [x + 6 + (w - 12) / 2, y + 1], [x + w - 6, y + 1]], 5, 9) : [];
    this.tree = feast.xmas ? { ...spruce(27, 42, { gifts: true }), x: fx - 31, y: fy + 16 } : null;
    this.pumpkins = feast.halloween ? [[fx - 7, fy - 5], [fx + 54, fy - 5], [fx - 22, fy + 41]] : [];
    if (feast.xmas) s.blit(GARLAND, fx - 1, fy + 8).blit(GARLAND, fx + 33, fy + 8, { flipX: true });
  }

  /** Napisy na meblach zależą od języka, więc te rysunki powstają od nowa po jego zmianie. */
  write() {
    const words = language() + look.cloth + this.guest.key + this.guest.story.coats;
    if (this.words === words) return;
    this.words = words;
    const { at } = this, dye = CLOTHS[look.cloth], things = {};
    for (const name of TABLES) {
      const { x, y, w } = at.tables[name], art = gameTable(name, w - 2, find(`hall.${name}`)[0]);
      things[name] = { x, y, art: dye ? art.recolored(dye) : art };
    }
    const { back, front } = bar(at.bar.w, at.bar.h, at.bar.counter, t('hall.open'));
    things.bar = { x: at.bar.x, y: at.bar.y + at.bar.counter, art: front };
    things.bandit = { x: at.stands.bandit.x, y: at.stands.bandit.y, art: robber() };
    things.craps = { x: at.stands.craps.x, y: at.stands.craps.y, art: barrel() };
    things.tower = { x: at.tower.x, y: 0, art: stairway({ r: at.tower.r, h: at.tower.h, open: this.guest.key }) };
    things.shelves = { x: at.bar.x, y: at.bar.y, art: back };
    const { art: door, beam } = exitDoor(at.exit.h, this.guest.story.coats, at.left);
    things.exit = { x: 0, y: at.exit.y, art: door };
    this.beam = beam;
    things.folder = { x: at.left + 3, y: at.counter - BOOK.h + 3, art: BOOK };
    things.shop = { x: at.desk - TRUNK.w - 5, y: at.counter - TRUNK.h + 3, art: TRUNK };
    things.booth = { x: 0, y: at.counter, art: booth(at.desk - 2, this.screen.h - at.counter) };
    if (this.tree) things.tree = this.tree;
    this.things = things;
    this.shades = new Map();
    this.bright = {};
  }

  /** Skąd teraz pada światło. */
  get lamps() {
    const { at, lit } = this, [fx, fy] = at.fire, [rx, ry] = at.ring, list = [];
    if (lit.fire) list.push({ x: fx, y: fy + 4, rx: 150, ry: 92, power: 0.66 });
    at.torches.forEach(([x, y], i) => { if (lit[['left', 'right'][i]]) list.push({ x: x + 5, y: y + 2, rx: 118, ry: 100, power: 0.5 }); });
    if (lit.ring) list.push({ x: rx + 37, y: ry + at.h * 0.68, rx: at.w * 0.72, ry: at.h * 0.8, power: 0.66 });
    // księżyc zagląda przez okna zawsze, ale widać to dopiero w ciemności
    list.push({ x: at.cx - 60, y: at.floor + 16, rx: 70, ry: 60, power: 0.3 }, { x: at.cx + 60, y: at.floor + 16, rx: 70, ry: 60, power: 0.3 });
    return list;
  }

  get mix() { return LIGHTS.map((name) => Number(this.lit[name])).join(''); }

  get ambient() { return this.dark ? 0.1 : 0.2; }

  get back() {
    const { backs, mix } = this;
    if (!backs.has(mix)) { if (backs.size > 5) backs.clear(); backs.set(mix, illuminate(this.raw.copy(), this.lamps, { ambient: this.ambient })); }
    return backs.get(mix);
  }

  /** Mebel w bieżącym świetle. */
  shade(name) {
    const { shades, mix } = this, key = `${name}|${mix}`;
    if (!shades.has(key)) {
      if (shades.size > 60) shades.clear();
      const { x, y, art } = this.things[name];
      // płaszcze przy drzwiach oświetla śnieg za progiem, nawet gdy w sali jest ciemno
      const snow = name === 'exit' ? [{ x: this.at.left + 14, y: y + art.h * 0.55, rx: 64, ry: 84, power: 0.62 }] : [];
      shades.set(key, illuminate(art.copy(), [...this.lamps, ...snow].map((lamp) => ({ ...lamp, x: lamp.x - x, y: lamp.y - y })), { ambient: this.ambient + (this.dark ? 0 : 0.16) }));
    }
    return shades.get(key);
  }

  /** Rysuje mebel, a pod myszą jaśniejszy i w złotym konturze. */
  put(s, name) {
    const { x, y, art } = this.things[name], heat = this.warm[name] || 0;
    s.blit(this.shade(name), x, y);
    if (!heat) return;
    const glow = this.bright[name] ||= (() => { const out = art.copy(); for (let j = 0; j < out.h; j++) for (let i = 0; i < out.w; i++) if (dither(i, j, 0.3)) out.px[j * out.w + i] = LIGHTER[out.px[j * out.w + i]]; return gild(out); })();
    if (heat >= 1) { s.blit(glow, x - 1, y - 1); return; }
    for (let j = 0; j < glow.h; j++) for (let i = 0; i < glow.w; i++) if (glow.px[j * glow.w + i] && dither(i, j, heat)) s.set(x - 1 + i, y - 1 + j, glow.px[j * glow.w + i]);
  }

  /* ---------- klatka ---------- */

  update(dt) {
    this.time += dt;
    this.veil = Math.max(0, this.veil - dt);
    this.clock.update(dt);
    this.fx.update(dt);
    this.offer?.update(dt);
    this.joker.update(dt);
    this.barman.update(dt);
    this.cat.update(dt);
    for (const dealer of Object.values(this.dealers)) dealer.update(dt);
    if (!this.game.calm) for (const sky of this.skies) sky.update(dt);
    this.turn += dt * (this.warm.roulette ? 1.5 : 0.35);
    this.spun += dt * (0.05 + (this.warm.fortune || 0) * 0.9);
    for (const name of Object.keys(this.warm)) this.warm[name] = Math.max(0, Math.min(1, this.warm[name] + (this.hot === name ? dt : -dt) * 8));
    for (const puff of this.smoke) puff.age += dt;
    this.smoke = this.smoke.filter((puff) => puff.age < 1.6);
    // dymek nie zasłania sali w nieskończoność
    if (this.joker.speech && !this.joker.talking && this.joker.quiet > 7) this.joker.hush();
    this.company.update(dt, this.game.calm || this.dark);
    if ((this.census -= dt) < 0) this.gather();
    this.look();
    this.haunt(dt);
  }

  /** Krupierzy wodzą oczami za myszą. */
  look() {
    const spot = this.hot && this.at.tables[this.hot]; // zbój i koło patrzą po swojemu
    if (!spot || this.gaze === this.hot) { this.gaze = spot ? this.gaze : null; return; }
    this.gaze = this.hot;
    this.dealers[this.hot].feel('wide', 0.5);
    this.dealers[this.hot].look(0, 1);
    this.company.notice(this.hot);
  }

  draw(s, screen) {
    this.write();
    const ui = this.sink === null && !this.offer ? screen : MUTE;
    const { at, time, lit, game } = this;
    ui.announce((this.company.murmur.text ?? this.joker.text)?.replaceAll('*', '') || '');
    this.hot = null;
    s.px.set(this.back.px);
    s.blit(this.beam, 0, at.exit.y);
    this.drawFire(s);
    if (!game.calm) for (const sky of this.skies) sky.draw(s);
    this.drawGuests(s);
    this.drawTrim(s);
    this.put(s, 'tower');
    this.drawBar(s, ui);
    this.drawExit(s, ui);
    this.drawBandit(s, ui);
    drawBulbs(s, this.bulbs, time, this.dark);
    this.drawHearth(s, ui);
    for (const name of BACK_ROW) this.drawTable(s, ui, name);
    this.pickStairs(ui); // po stołach, bo krupier od bakarata ma pole aż po schody
    this.drawCat(s);
    const near = at.stands.craps.y + BARREL_H, front = at.tables.blackjack.y + TABLE_H;
    this.drawPatrons(s, 0, near);
    this.drawBarrel(s, ui);
    this.drawPatrons(s, near, front);
    for (const name of TABLES) if (!BACK_ROW.includes(name)) this.drawTable(s, ui, name);
    this.drawPatrons(s, front, Infinity);
    this.drawFortune(s, ui);
    if (!this.dark) this.company.spots(ui, at, () => this.joker.hush());
    this.drawDesk(s, ui);
    this.drawLamp(s);
    this.fx.draw(s);
    const up = Math.min(40, Math.round(this.veil * 90)); // portfel i ikony zjeżdżają z góry
    drawPurse(s, at.purse[0], at.purse[1] - up, this.purse ?? this.guest.balance, { part: (this.guest.played % TICKET_EVERY) / TICKET_EVERY, silver: Boolean(this.guest.tester) });
    if (this.sack) this.drawEndow(s);
    corner(s, ui, game, [at.icons[0], at.icons[1] - up]);
    this.joker.drawSpeech(s, at.bubble, at.joker[1] - 40);
    if (this.joker.speech && this.joker.talking) this.company.hush(); // dwa dymki naraz to już tłok
    this.company.drawSpeech(s, at.left + 3, at.right - 3);
    if (this.hot) this.drawSign(s, this.hot);
    if (lit.fire) warmth(s, at.fire[0], at.fire[1] + 10, 46 + Math.floor(time * 7) % 3, 14, 0.35);
    if (this.whisper) drawWhisper(s, this.whisper, at.cx, at.floor + 6);
    if (this.sink !== null) this.drawSink(s);
    this.offer?.draw(s, screen);
  }

  /** Schody na wieżę, całe do kliknięcia, od stołu aż po sufit. Bez klucza zagradza je sznur, a za nim czeka propozycja. */
  pickStairs(ui) {
    const { x, w } = this.at.tower;
    if (!this.dark) this.spot(ui, 'tower', [x, 0, w, this.at.tables.baccarat.y], t('tower.gateLabel'), () => this.climb(), ['9']);
  }

  climb() {
    const { guest, joker, clock } = this;
    if (guest.key) { audio.play('chip'); this.ascend(); return; }
    audio.play('peek');
    joker.hush();
    this.offer = keySign(guest, {
      close: () => { this.fold(); if (!guest.worthy) { joker.enter(); joker.quip({ topic: 'tower.want', mood: 'wink' }); } },
      buy: () => {
        if (!guest.unlock()) return;
        this.fold();
        const { x, w, h } = this.at.tower;
        audio.play('award');
        this.fx.sparks(x, h - 24, w, 20, 30);
        clock.clear();
        joker.enter();
        joker.quip({ topic: 'tower.key', mood: 'shock' });
        clock.wait(3400).then(() => this.ascend());
      },
    });
  }

  /** Na wieżę. Za pierwszym razem idzie się tam po stopniach, obok okna. */
  ascend() { if (this.guest.story.once('climb')) this.game.go('glimpse', { part: 'climb' }); else this.game.go('tower'); }

  /** Drzwi na dwór. Dopóki ktoś nie widział zakończenia, tabliczka uprzedza, co za nimi jest. */
  depart() {
    const leave = () => { this.fold(); this.game.go('porch'); };
    audio.play('creak');
    if (this.guest.story.free) { leave(); return; }
    this.joker.hush();
    this.offer = exitSign({ close: () => this.fold(), leave });
  }

  get covered() { return Boolean(this.offer); }

  /** Chowa propozycję. Zwraca, czy było co schować. */
  fold() { const open = this.covered; this.offer = null; return open; }

  /** Pole do kliknięcia. Zwraca stan i pamięta, co jest pod myszą. */
  spot(ui, id, box, label, act, keys, name = id) {
    const state = ui.button(id, box, label, act, { keys });
    if (state.hot || state.down) this.hot = name;
    if (state.hot && !(name in this.warm)) this.warm[name] = 0;
    return state;
  }

  drawTable(s, ui, name) {
    const { at, time } = this, { x, y, w, cx, top } = at.tables[name], held = this.game.seat(name).playing;
    // stół do bakarata zachodzi za schody, więc ma dwa pola: krupiera z resztą blatu i sam lewy róg
    const enter = () => game_(this, name), from = name === 'baccarat' ? at.tower.x + at.tower.w + 1 : x + 2, rim = from - x - 3;
    this.spot(ui, name, [from, top + 4, x + w - 2 - from, y + TABLE_H - top - 6], this.labelOf(name, held), enter, keyOf(name));
    if (rim >= 10) this.spot(ui, `${name}-side`, [x + 2, y + 1, rim, TABLE_H - 3], this.labelOf(name, held), enter, [], name);
    this.dealers[name].paint = this.dark ? onlyEyes : HOUSE[name];
    this.dealers[name].draw(s, cx, top, y + 2);
    this.put(s, name);
    if (name === 'roulette') this.drawRoulette(s, x + (w < SLIM ? 24 : 28), y + Math.round(DEPTH / 2) + 1, w < SLIM ? 16 : 20);
    const half = Math.round(small7.measure(find(`hall.${name}`)[0]) / 2) + 7;
    this.deck(s, name, cx - half - 29, y + 33, 30);
    this.deck(s, name, cx + half - 1, y + 33, 30);
    // rozdanie, które ktoś zostawił w połowie, czeka na stole
    if (held) s.blit(waiting(Math.floor(time * 2) % 2), Math.round(cx + 24), top - 2 - Math.round(Math.abs(Math.sin(time * 3)) * 2));
  }

  /** Chorągiewki przy stole, przy którym trwa wydarzenie. */
  deck(s, name, x, y, w) { if (this.guest.bar.event?.game === name) s.blit(bunting(w), Math.round(x), Math.round(y), { map: this.dark ? SHIFT[-2] : null }); }

  /** Goście, których stopy są między tymi wysokościami. */
  drawPatrons(s, from, to) { this.company.draw(s, [from, to], { lamps: () => this.lamps, mix: this.mix, ambient: this.ambient + 0.12, dark: this.dark }); }

  /** Drzwi na dwór na lewej krawędzi. Zimne światło spod nich widać nawet wtedy, gdy w sali zgaszą wszystko. */
  drawExit(s, ui) {
    const { at: { left, exit: { top, y, h }, counter }, time } = this, bottom = Math.min(y + h, counter - BOOK.h - 4);
    this.spot(ui, 'exit', [left, top, 34, bottom - top], t('hall.exitLabel'), () => this.depart(), ['0']);
    this.put(s, 'exit');
    if (this.game.calm) return;
    for (let i = 0; i < 5; i++) { const u = (time * 0.16 + i * 0.21) % 1; s.set(left + 8 + u * (34 + i * 9) + Math.sin(time * 1.3 + i) * 3, y + h * (0.24 + (i % 3) * 0.12 + u * 0.55), u > 0.7 ? 'b4' : 'i4'); }
  }

  /** Zbój przy barze: pod myszą szerzej otwiera oczy i sam pociąga się za rękę. */
  drawBandit(s, ui) {
    const { at: { stands: { bandit: { x, y, w, h } } }, time, warm } = this, map = this.dark ? SHIFT[-2] : null, heat = warm.bandit || 0;
    this.spot(ui, 'bandit', [x, y, this.at.tower.x - x - 1, h], this.labelOf('bandit', false), () => game_(this, 'bandit'), keyOf('bandit'));
    robberArm(s, x, y, heat > 0.5 ? Math.max(0, Math.sin(time * 5)) : 0, false, map);
    this.put(s, 'bandit');
    this.deck(s, 'bandit', x + 1, y + h - 13, w - 4);
    robberEyes(s, x, y, { wide: heat > 0.5, wink: time % 7 > 6.75 });
  }

  /** Pół koła za krawędzią ekranu. Pod myszą się rozpędza. */
  drawFortune(s, ui) {
    const { at: { stands: { fortune: { x, y, w, h, wheel } }, right }, time, warm } = this, held = this.game.seat('fortune').playing, map = this.dark ? SHIFT[-2] : null, board = nameBoard(find('hall.fortune')[0]);
    this.spot(ui, 'fortune', [x + 3, y + 6, right - x - 3, h - 8], this.labelOf('fortune', held), () => game_(this, 'fortune'), keyOf('fortune'));
    drawStandWheel(s, ...wheel, this.spun, { time, map, lit: (warm.fortune || 0) > 0.5 });
    const bx = Math.min(right - board.w - 2, Math.round(x + w * 0.42)), by = this.at.h - board.h - 4 - Math.round(this.at.safe * 0.4);
    s.shadow(board, bx + 1, by + 2).blit(board, bx, by, { map });
    this.deck(s, 'fortune', bx, by - 7, board.w - 2);
    if (held) s.blit(waiting(Math.floor(time * 2) % 2), x + 2, y + 2 - Math.round(Math.abs(Math.sin(time * 3)) * 2));
  }

  /** Koło kręci się leniwie, a pod myszą szybciej. */
  drawRoulette(s, x, y, rx) {
    const wheel = this.wheel ||= new Surface(50, 30);
    drawWheel(wheel.clear(), 25, 14, this.turn, 1.2 - this.turn * 1.7, { rx, ry: rx / 2 + 0.5 });
    s.blit(wheel, x - 25, y - 14, { map: this.dark ? SHIFT[-2] : null });
  }

  /** Beczka do gry w kości przed kominkiem. Pod myszą kostki same podskakują. */
  drawBarrel(s, ui) {
    const { at: { stands: { craps: { x, y, w, h, cx } }, tables }, time, warm } = this, held = this.game.seat('craps').playing, map = this.dark ? SHIFT[-2] : null, board = nameBoard(find('hall.craps')[0]), heat = warm.craps || 0;
    this.spot(ui, 'craps', [x, y - 4, w, Math.min(h + 4, tables.roulette.top + 8 - y)], this.labelOf('craps', held), () => game_(this, 'craps'), keyOf('craps'));
    this.put(s, 'craps');
    s.shadow(board, Math.round(cx - board.w / 2) + 1, y + 21).blit(board, Math.round(cx - board.w / 2), y + 19, { map });
    this.deck(s, 'craps', x, y + 32, w - 2);
    drawPair(s, cx, y + 6, time, heat, { map });
    if (held) s.blit(waiting(Math.floor(time * 2) % 2), x + w - 4, y - 8 - Math.round(Math.abs(Math.sin(time * 3)) * 2));
  }

  labelOf(name, held) { return `${t('hall.enterLabel', { game: t(`games.${name}`) })}${held ? `, ${t('hall.held')}` : ''}`; }

  drawBar(s, ui) {
    const { x, y, w, h, counter } = this.at.bar;
    this.spot(ui, 'bar', [x, y, w, h], t('hall.barLabel'), () => this.game.go('bar'), ['8']);
    if (this.hot === 'bar') this.warm.shelves ??= 0;
    this.warm.shelves = this.warm.bar || 0;
    this.put(s, 'shelves');
    this.barman.paint = this.dark ? onlyEyes : (surface, bx, by, options) => drawBarman(surface, bx, by, { ...options, rub: (this.time * (this.hot === 'bar' ? 1.6 : 0.8)) % 1 });
    this.barman.draw(s, x + Math.round(w * 0.55), y + 2, y + counter + 2);
    this.put(s, 'bar');
    const { bar } = this.guest;
    // zapłata czeka, zaczęło się wydarzenie albo nikt tu jeszcze nie zajrzał
    if (bar.waiting || (bar.event && !bar.gala.seen) || !this.guest.ledger.knocks) dot(s, x + w - 14, y + counter - 9 - Math.round(Math.abs(Math.sin(this.time * 3)) * 1.4));
  }

  drawHearth(s, ui) {
    const { hearth: [x, y] } = this.at;
    const state = this.spot(ui, 'fire', [x + 6, y + 6, 54, 52], t('hall.fireLabel'), () => this.stoke(), ['f']);
    if (state.hot) this.warm.fire ??= 0;
  }

  drawFire(s) {
    const { at: { fire: [x, y], torches }, time, lit } = this;
    if (lit.fire) blaze(s, x, y + 1, time);
    torches.forEach(([tx, ty], i) => { if (lit[['left', 'right'][i]]) drawFire(s, tx + 5, ty + 1, time, i * 3); });
    for (const { x: px, y: py, age } of this.smoke) for (let i = 0; i < 5; i++) s.set(px + Math.sin(age * 4 + i) * 3, py - age * 18 - i * 3, age > 0.9 ? 'n3' : 'n5');
  }

  /** Choinka i dynie. Gdy ogień zgaśnie, gasną razem z nim. */
  drawTrim(s) {
    const { tree, pumpkins, time, lit } = this;
    if (tree) { this.put(s, 'tree'); drawBulbs(s, tree.lamps.map(([dx, dy, color]) => [tree.x + dx, tree.y + dy, color]), time, this.dark); }
    for (const [i, [x, y]] of pumpkins.entries()) { s.blit(PUMPKIN[!lit.fire ? 2 : Math.floor(time * 8 + i * 1.7) % 6 < 4 ? 0 : 1], x, y, { map: this.dark ? SHIFT[-2] : null }); if (lit.fire) warmth(s, x + 9, y + 11, 16, 12, 0.3); }
  }

  drawLamp(s) {
    const { at: { ring: [x, y] }, wicks: { art, wicks }, lit, time } = this;
    s.blit(art, x, y, { map: this.dark ? DARKER : null });
    if (lit.ring) wicks.forEach(([wx, wy], i) => drawFlame(s, x + wx, y + wy, time, i));
  }

  drawCat(s) {
    const [x, y] = this.at.cat, { cat } = this, frame = cat.awake > 0 ? 3 : cat.ear < 0 ? 2 : Math.sin(cat.time * 1.9) > 0.1 ? 1 : 0, art = catOf(frame), top = Math.round(y - Math.max(0, cat.hop.value)), [hat, hx, hy] = hatOf();
    s.shadow(art, x + 1, y + 2).blit(art, x, top, { map: this.dark ? SHIFT[-2] : null });
    if (hat) s.blit(hat, x + hx, top + hy, { map: this.dark ? SHIFT[-2] : null });
    const age = (cat.time * 0.45) % 1.6;
    if (cat.awake <= 0 && age < 1) small7.draw(s, 'z', x - 3 - Math.round(age * 4), y - 2 - Math.round(age * 9), age < 0.7 ? 'i2' : 'n5');
  }

  /** Bolec za ladą, a na niej księga gości i kufer ze sklepikiem. */
  drawDesk(s, ui) {
    const { at, guest } = this, [x, y] = at.joker, book = this.things.folder, trunk = this.things.shop, right = at.desk - 2;
    this.spot(ui, 'folder', [at.left, book.y - 6, book.x - at.left + BOOK.w + 4, at.counter - book.y + 8], t('folder.openLabel'), () => this.game.go('folder'), ['t']);
    this.spot(ui, 'shop', [trunk.x - 3, trunk.y - 6, right - trunk.x + 3, at.counter - trunk.y + 8], t('shop.openLabel'), () => this.game.go('shop'), ['b']);
    this.joker.draw(s, x, y, [-20, 96], { clip: [0, 0, s.w, at.counter + 3] });
    this.put(s, 'booth');
    this.drawSite(s, ui);
    this.put(s, 'folder');
    this.put(s, 'shop');
    const up = Math.round(Math.abs(Math.sin(this.time * 3)) * 1.4);
    if (guest.ledger.unseen.length) dot(s, book.x + BOOK.w - 5, book.y - 2 - up);
    if (guest.tempted && !guest.wardrobe.seen) dot(s, trunk.x + trunk.art.w - 5, trunk.y - 2 - up);
  }

  drawSite(s, ui) {
    const { at } = this, mark = SIGNATURE.calm, x = at.left + Math.round((at.desk - at.left - 2 - mark.w) / 2), y = at.counter + 6, state = ui.button('site', [x - 4, y - 1, mark.w + 8, 16], find('ui.site'), null, { href: SITE });
    s.shadow(mark, x + 1, y + 1).blit(state.hot || state.down ? SIGNATURE.hot : mark, x, y);
  }

  /** Tabliczka z nazwą i dopiskiem, nad tym, co jest pod myszą. */
  drawSign(s, name) {
    if (!this.game.hover || this.dark) return;
    const { at, things } = this, spot = at.tables[name] ?? at.stands[name], seat = spot && this.game.seat(name), held = seat?.playing, { event } = this.guest.bar;
    const [title, locked, open] = name === 'tower' ? find('tower.gate') : find(`hall.${name}`), note = name === 'tower' && this.guest.key ? open : locked, sub = held ? t('hall.held') : event?.game === name ? t(event.ready ? 'gala.done' : 'gala.sign', event) : note.replace('{min}', seat && money(seat.min)).replace('{max}', seat && money(seat.max)).replace('{pool}', money(seat?.pool?.shown ?? 0));
    const w = Math.max(royal10.measure(title), small7.measure(sub)) + 18, [cx, bottom] = spot ? [spot.cx, spot.top + 1] : name === 'tower' ? [at.tower.cx, at.tower.h - 26] : name === 'bar' ? [at.bar.x + at.bar.w / 2, at.bar.y + at.bar.counter + 34] : name === 'fire' ? [at.cx, at.hearth[1] + 6] : [things[name].x + things[name].art.w / 2, things[name].y - 5];
    const x = Math.round(Math.max(at.left + 3, Math.min(at.right - w - 3, cx - w / 2))), y = Math.max(3, Math.round(bottom - 28 + (1 - (this.warm[name] ?? 1)) * 5)), art = plaque(w, 28, { edge: 'g3' });
    s.shadow(art, x + 2, y + 3).blit(art, x, y);
    royal10.center(s, title, x + w / 2, y + 6, 'n0');
    royal10.center(s, title, x + w / 2, y + 5, 'g4');
    small7.center(s, sub, x + w / 2, y + 17, held || event?.game === name ? 'e5' : 'i2');
  }

  translated() { this.joker.enter(); this.joker.quip({ topic: 'hall.english', mood: 'wink' }); }

  /* ---------- światło i mrok ---------- */

  /** Gasi albo zapala jedno ze świateł. */
  flick(name, x, y) {
    const { lit } = this, was = this.dark;
    lit[name] = !lit[name];
    audio.play(lit[name] ? 'match' : 'puff');
    if (!lit[name]) this.smoke.push({ x, y, age: 0 });
    if (this.dark !== was) this.dim();
  }

  stoke() {
    if (this.dark && this.stir()) return;
    const [x, y] = this.at.fire;
    this.flick('fire', x, y - 8);
    if (!this.dark && !this.joker.talking && Math.random() < 0.6) { this.joker.enter(); this.joker.quip({ topic: 'fire', mood: 'wink' }); }
  }

  /** Zgasło ostatnie światło albo zapaliło się pierwsze. Po ciemku zostaje sam księżyc, a Bolec idzie po krzesiwo. */
  dim() {
    const { clock, joker, dark } = this;
    Object.assign(this, { watch: dark ? 3.2 : 20, peep: 0, eyes: null, whisper: '' });
    audio.scene(dark ? 'dark' : 'hall');
    clock.clear();
    joker.enter();
    joker.quip({ topic: dark ? 'hall.dark' : 'hall.light', mood: dark ? 'shock' : 'happy' });
    if (dark) clock.wait(2100).then(() => joker.leave());
  }

  /** Ktoś zagląda przez okno, a gdy w sali jest całkiem ciemno, patrzy z paleniska. */
  haunt(dt) {
    if (this.sink !== null) {
      const before = this.flash;
      this.sink += this.flash ? dt / SLOW : dt;
      if (this.flash && !before) { audio.cut(); audio.play('wind', 1); } else if (before && !this.flash) { audio.scene('crypt'); audio.play('rush'); this.omen = null; }
      if (this.sink > SINK) { this.sink = -Infinity; this.game.peek('crypt', { fall: true }); this.game.step('crypt'); }
      return;
    }
    this.peep = Math.max(0, this.peep - dt);
    this.watch -= dt;
    if (this.eyes) this.eyes.age += dt;
    if (this.watch > 0 || this.eyes) return;
    if (this.dark) { this.eyes = { age: 0, mood: 'calm' }; audio.play('peek'); }
    else { this.watch = 18 + Math.random() * 22; this.peep = PEEP; this.side = Math.random() < 0.5 ? 0 : 1; }
  }

  drawGuests(s) {
    const { eyes, peep, side, panes, mouse: [mx], at } = this;
    if (peep > 0) {
      const [x, y, w, h] = panes[side], half = Math.round(w / 2), blink = peep > PEEP - 0.12 || peep < 0.12 || (peep > 1.2 && peep < 1.32);
      for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if ((i / 9) ** 2 + (j / 10) ** 2 < 1) s.set(x + half + i, y + h * 0.62 + j, 'n0');
      watch(s, x + half - 9, Math.round(y + h * 0.58), { eyes: blink ? 'closed' : 'calm', look: [Math.max(-1, Math.min(1, (mx - x) / 90)), 0], clip: [x + 4, y, w - 8, h - 4] });
    }
    if (!eyes) return;
    const [x, y] = [at.cx, at.fire[1] - 15], shut = eyes.age < 0.15 || eyes.age % 4.3 < 0.12;
    watch(s, x - 9, y, { eyes: shut && eyes.mood === 'calm' ? 'closed' : this.hot === 'fire' && eyes.mood === 'calm' ? 'wide' : eyes.mood, look: [Math.max(-1, Math.min(1, (mx - x) / 70)), 1] });
  }

  /** Dotknięcie paleniska, z którego ktoś patrzy. Zwraca, czy to on ma teraz głos. */
  stir() {
    const { eyes, game: { house }, guest, clock } = this;
    if (!eyes || this.sink !== null) return this.sink !== null;
    if (guest.balance >= FEE || house.held('deep')) {
      this.sink = 0;
      this.omen = guest.story.once('fall') ? this.wreck() : null;
      clock.clear();
      this.joker.leave();
      audio.scene('crypt');
      audio.play('tension');
      audio.play('rush');
      return true;
    }
    eyes.mood = 'smile';
    this.whisper = `${money(FEE)}.`;
    audio.play('toll');
    clock.wait(1800).then(() => { this.whisper = ''; this.eyes = null; this.watch = 6; });
    return true;
  }

  get flash() { return Boolean(this.omen) && this.sink > FLASH[0] && this.sink < FLASH[1]; }

  /** Ta sama sala, tylko dużo później. */
  wreck() {
    const { things, raw, at } = this;
    return wreck({ wall: raw, floor: at.floor, standing: ['shelves', 'bar', 'tower', 'exit'].map((name) => things[name]), tables: [...BACK_ROW, 'craps', ...TABLES.filter((name) => !BACK_ROW.includes(name))].map((name) => things[name]) });
  }

  /** Skok w palenisko: sala rośnie i ciemnieje, aż zostanie sama czerń. */
  drawSink(s) {
    const u = Math.min(1, Math.max(0, this.sink === -Infinity ? 1 : this.sink / SINK)), dark = Math.max(0, (u - 0.45) / 0.45);
    recede(s, this.flash ? this.omen : s.copy(), Math.exp(u * u * 2.6), this.at.cx, this.at.fire[1] - 12);
    if (this.flash) { if (!this.game.calm) snowfall(s, this.time, { dense: 2, wind: 30, speed: 40 }); return; }
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (dither(x, y, dark)) s.set(x, y, 'n0');
  }

  hover(x, y) { this.mouse = [x, y]; }

  tap(x, y) {
    const { at } = this, [rx, ry] = at.ring, [cx, cy] = at.cat;
    const torch = at.torches.findIndex(([tx, ty]) => x > tx - 4 && x < tx + 15 && y > ty - 16 && y < ty + 18);
    const pane = this.peep > 0 && this.panes[this.side];
    if (this.sink !== null || this.offer) return;
    if (pane && x > pane[0] && x < pane[0] + pane[2] && y > pane[1] && y < pane[1] + pane[3]) this.spook();
    else if (torch >= 0) this.flick(['left', 'right'][torch], at.torches[torch][0] + 5, at.torches[torch][1] - 4);
    else if (x > rx - 2 && x < rx + 76 && y > ry + 8 && y < ry + 34) this.flick('ring', rx + 37, ry + 14);
    else if (x > cx - 2 && x < cx + 36 && y > cy - 4 && y < cy + 18) this.pet();
    else if (this.joker.hit(...at.joker, x, y)) { this.joker.poke(150); this.joker.quip(this.joker.prodded('hall.poke')); }
  }

  /** Ten za oknem nie lubi, gdy się go zauważa: znika, a z nim jedno ze świateł. */
  spook() {
    const { at, lit } = this, name = LIGHTS.findLast((id) => lit[id]), spots = { fire: [at.fire[0], at.fire[1] - 8], left: [at.torches[0][0] + 5, at.torches[0][1] - 4], right: [at.torches[1][0] + 5, at.torches[1][1] - 4], ring: [at.ring[0] + 37, at.ring[1] + 14] };
    this.peep = 0;
    if (name) this.flick(name, ...spots[name]);
  }

  pet() {
    const [x, y] = this.at.cat;
    this.cat.pet();
    this.guest.ledger.pet();
    this.fx.hearts(x + 12, y);
    if (!this.dark && !this.joker.talking && Math.random() < 0.6) { this.joker.enter(); this.joker.quip({ topic: 'cat', mood: 'wink' }); }
  }
}

const game_ = (hall, name) => { audio.play('chip'); hall.game.go(name); };

/** Złoty kontur dookoła rysunku. */
function gild(art) {
  const s = art.outlined('g4');
  // ciemny kontur mebla zostaje w środku, a złoto obiega go z zewnątrz
  return s;
}

const SIGNATURE = { calm: fullLogo({ frame: 'g2', ink: 'g4', word: 'i2' }), hot: fullLogo({ frame: 'g4', ink: 'g5', word: 'i4' }) };

/** Czerwona kropka: jest coś nowego. */
const dot = (s, x, y) => s.panel(x, y, 7, 7, 'n0', 2).panel(x + 1, y + 1, 5, 5, 'r4', 1).set(x + 2, y + 2, 'r5');

/** Klepsydra nad stołem, na którym czeka rozdanie. */
export const waiting = (() => {
  const frames = ['kWWWWWWWk\nk.IYYYI.k\nk.IIYII.k\n.k.IYI.k.\n..k.Y.k..\n.k..Y..k.\nk.I.Y.I.k\nk.IYYYI.k\nkWWWWWWWk', 'kWWWWWWWk\nk.I...I.k\nk.IYYYI.k\n.k.IYI.k.\n..k.Y.k..\n.k.IYI.k.\nk.IYYYI.k\nk.YYYYY.k\nkWWWWWWWk'].map((rows) => {
    const s = new Surface(17, 17).panel(0, 0, 17, 17, 'n0', 4).panel(1, 1, 15, 15, 'g3', 4).panel(2, 2, 13, 13, 'n1', 3);
    return s.blit(Surface.from(rows, { k: 'g2', W: 'g4', Y: 'g4', I: 'n3' }), 4, 4);
  });
  return (i) => frames[i];
})();
