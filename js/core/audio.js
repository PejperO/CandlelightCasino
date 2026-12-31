/*
 * Dźwięki kasyna składane w locie z prostych tonów i szumu, bez żadnych plików.
 * Dwa wyłączniki: cały dźwięk i sama muzyka. Głośność obu z osobna siedzi w ustawieniach (prefs.js).
 */
import { Music } from './music.js';
import { LOUD, gain, prefs } from './prefs.js';
import { Synth, rand } from './synth.js';

const KEY = 'casino-sound';
/** Oba wyłączniki w zapisie to jedno słowo: [czy cokolwiek słychać, czy z muzyką]. */
const MODES = { all: [true, true], fx: [true, false], off: [false, true], none: [false, false] };
/** Pentatonika: kolejne stopnie zawsze brzmią razem dobrze. */
const SCALE = [0, 2, 4, 7, 9];
const note = (step, base = 523.25) => base * 2 ** ((SCALE[((step % 5) + 5) % 5] + 12 * Math.floor(step / 5)) / 12);

const MUSIC = 0.85, EFFECTS = 1.5;
/** Przy ważnych chwilach muzyka na moment schodzi na drugi plan: [do jakiej części, na ile sekund]. */
const DUCK = { peek: [0.3, 0.9], tension: [0.3, 0.9], ask: [0.4, 1], win: [0.45, 0.8], blackjack: [0.25, 1.9], jackpot: [0.12, 4.2], lose: [0.45, 0.8], bust: [0.45, 0.6], stamp: [0.4, 0.5], toll: [0.35, 1.2], slam: [0.05, 2.4], spin: [0.55, 4.6] };

/** Podłącza efekty i muzykę do kontekstu; osobno, żeby dało się je nagrać do bufora i zmierzyć (tools/loudness.js). */
export function rig(ctx) {
  const squash = ctx.createDynamicsCompressor(), effects = ctx.createGain(), quiet = ctx.createGain();
  // na końcu ogranicznik: pilnuje tylko najgłośniejszych chwil, żeby nic nie trzeszczało
  for (const [name, value] of Object.entries({ threshold: -9, knee: 6, ratio: 14, attack: 0.002, release: 0.14 })) squash[name].value = value;
  effects.gain.value = EFFECTS;
  quiet.gain.value = MUSIC;
  effects.connect(squash);
  quiet.connect(squash);
  squash.connect(ctx.destination);
  const synth = new Synth(ctx, effects);
  return { synth, effects, quiet, music: new Music(synth, quiet) };
}

class Sound {
  constructor() {
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch { /* bez dostępu do pamięci */ }
    [this.on, this.tunes] = Object.hasOwn(MODES, saved) ? MODES[saved] : MODES.all;
    this.place = 'gate';
    this.heat = 0;
  }

  /** Przeglądarka pozwala grać dopiero po dotknięciu strony, a iPhone usypia dźwięk po każdym telefonie. */
  unlock() {
    if (!this.on || globalThis.document?.hidden) return;
    if (!this.ctx) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      // palec na ekranie to jeszcze nie zgoda, dopiero jego puszczenie
      if (!Context || globalThis.navigator?.userActivation?.isActive === false) return;
      // na iPhonie: nie przerywaj muzyki z innej aplikacji i słuchaj przełącznika wyciszenia
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* starszy system */ }
      this.ctx = new Context();
      Object.assign(this, rig(this.ctx));
      this.effects.gain.value = EFFECTS * gain(prefs.effects);
      this.quiet.gain.value = this.tunes ? this.hum : 0;
      this.music.set(this.place, this.heat);
      setInterval(() => this.tick(), 200);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().then(() => this.flush(), () => {});
    this.tick();
  }

  get mode() { return Object.keys(MODES).find((name) => MODES[name][0] === this.on && MODES[name][1] === this.tunes); }

  /** Czy słychać też muzykę. */
  get tuned() { return this.on && this.tunes; }

  /** Czy nic nie słychać, także wtedy, gdy oba suwaki stoją na zerze. */
  get silent() { return !this.on || (!this.tunes && !prefs.effects); }

  /** Głośność muzyki wprost dla wzmacniacza. */
  get hum() { return MUSIC * gain(prefs.music); }

  /** Co pokazuje suwak: music albo effects, od 0 do LOUD. */
  level(name) { return (name === 'music' ? this.tuned : this.on) ? prefs[name] : 0; }

  /** Przesuwa suwak. Podniesiony z zera włącza też to, co było wyciszone wyłącznikiem. */
  tune(name, level) {
    const { on } = this;
    if (name === 'music') { if (level) prefs.music = level; this.set(on || level > 0, level > 0); return; }
    prefs.effects = level;
    if (this.effects) this.effects.gain.setTargetAtTime(EFFECTS * gain(level), this.ctx.currentTime, 0.02);
    if (!on && level) this.set(true, false);
  }

  get live() { return this.on && this.ctx?.state === 'running'; }

  /** Miejsce w takcie albo null, gdy muzyka nie gra. */
  get beats() { return this.live && this.tunes && !this.severed ? this.music.beats : null; }

  tick() { if (this.live && this.tunes) this.music.tick(); }

  /** Pierwszy klik budzi dźwięk; to, co miało wtedy zagrać, gra chwilę później. */
  flush() {
    const { late } = this;
    this.late = null;
    this.tick();
    if (late && performance.now() - late.at < 350) this.play(late.name, late.value);
  }

  sleep() { this.ctx?.suspend().catch(() => {}); }

  /** Cały dźwięk. Po włączeniu muzyka wraca taka, jaka była. */
  toggle() {
    if (!this.silent) { this.set(false, this.tunes); return; }
    if (!this.tunes && !prefs.effects) this.tune('effects', LOUD);
    this.set(true, this.tunes);
  }

  set(on, tunes) {
    Object.assign(this, { on, tunes });
    try { localStorage.setItem(KEY, this.mode); } catch { /* tryb prywatny */ }
    if (!on) { this.sleep(); return; }
    this.unlock();
    this.fade(tunes ? this.hum : 0, 0.1);
  }

  /** Nowa głośność muzyki; kasuje powrót zaplanowany po wcześniejszym przyciszeniu. */
  fade(level, time) {
    if (!this.quiet) return;
    this.quiet.gain.cancelScheduledValues(this.ctx.currentTime);
    this.quiet.gain.setTargetAtTime(level, this.ctx.currentTime, time);
  }

  /** Muzyka urywa się w pół taktu. Wraca dopiero w następnym miejscu, w którym ma co grać. */
  cut() { this.fade(0, 0.012); this.scene('story'); this.severed = true; }

  /** Miejsce w grze i temperatura przy stole ustawiają warstwy muzyki. */
  scene(place, heat = 0) {
    if (this.severed && place !== 'story') { this.severed = false; this.fade(this.tunes ? this.hum : 0, 0.3); }
    this.place = place;
    this.heat = heat;
    this.music?.set(place, heat);
  }

  play(name, value) {
    if (!this.on || !this.ctx) return;
    if (this.ctx.state !== 'running') { this.late = { name, value, at: performance.now() }; return; }
    SOUNDS[name](this.synth, value);
    if (!DUCK[name] || !this.tunes || this.severed) return;
    const [level, hold] = DUCK[name];
    this.fade(this.hum * level, 0.04);
    this.quiet.gain.setTargetAtTime(this.hum, this.ctx.currentTime + hold, 0.4);
  }
}

export const SOUNDS = {
  /** Moneta spada na sukno i odbija się coraz niżej. */
  clink(a) { for (const [at, gain] of [[0, 0.06], [0.26, 0.035], [0.44, 0.02]]) for (const f of [3136, 4699]) a.tone(f, { type: 'sine', at, decay: 0.09, gain }); },
  /** Mysz piszczy i już jej nie ma. */
  squeak(a) { for (const at of [0, 0.09]) a.tone(2300, { to: 3300, type: 'sine', at, decay: 0.05, gain: 0.035 }); },
  /** Najechanie: stonowany stuk o drewno. */
  hover(a) { a.tone(230, { to: 150, type: 'sine', decay: 0.045, gain: 0.13 }); a.hiss(1300, { type: 'lowpass', decay: 0.012, gain: 0.07 }); },
  /** Wciśnięcie, zaraz po nim click: razem brzmią jak prawdziwy przycisk. */
  press(a) { a.tone(300, { to: 210, decay: 0.03, gain: 0.1 }); a.tone(740, { to: 520, decay: 0.02, gain: 0.05 }); a.hiss(2400, { decay: 0.012, gain: 0.09 }); },
  click(a) { a.tone(560, { to: 380, decay: 0.05, gain: 0.16 }); a.hiss(4500, { type: 'highpass', decay: 0.015, gain: 0.06 }); },
  slide(a) { a.hiss(1700, { to: 5200, attack: 0.02, decay: 0.09, gain: 0.26 }); },
  land(a) { a.tone(180, { to: 80, type: 'sine', decay: 0.07, gain: 0.3 }); a.hiss(1300, { decay: 0.04, gain: 0.28 }); },
  flip(a) { a.hiss(2600, { type: 'highpass', decay: 0.025, gain: 0.18 }); a.tone(330, { to: 560, decay: 0.06, gain: 0.1 }); },
  chip(a) {
    for (const at of [0, rand(0.03, 0.05)]) {
      for (const f of [2637, 3951, 5613]) a.tone(f * rand(0.97, 1.03), { type: 'sine', at, decay: rand(0.05, 0.1), gain: 0.06 });
      a.hiss(6500, { type: 'highpass', at, decay: 0.012, gain: 0.1 });
    }
  },
  /** Dwa puknięcia kostkami palców w sukno: zostaję. */
  stand(a) { for (const at of [0, 0.095]) { a.tone(170, { to: 95, type: 'sine', at, decay: 0.06, gain: 0.28 }); a.tone(760, { to: 560, at, decay: 0.05, gain: 0.12 }); a.hiss(1500, { at, decay: 0.02, gain: 0.16 }); } },
  /** Kolejny stopień nabijania punktów. */
  count(a, step = 0) {
    a.tone(note(step), { type: 'square', decay: 0.12, gain: 0.07, cut: 2600 });
    a.tone(note(step) * 2, { decay: 0.16, gain: 0.07 });
  },
  coin(a, step = 0) {
    a.tone(note(step, 1046.5), { type: 'square', decay: 0.05, gain: 0.04, cut: 5000 });
    a.tone(note(step + 2, 1046.5), { at: 0.045, decay: 0.2, gain: 0.08 });
  },
  shuffle(a) { for (let i = 0; i < 13; i++) a.hiss(rand(2200, 3600), { at: i * 0.028 + rand(0, 0.008), decay: 0.022, gain: 0.2 }); },
  curtain(a) { a.hiss(260, { to: 1300, attack: 0.16, decay: 0.3, gain: 0.2, q: 0.5 }); },
  /** Dzwonek krupiera przed pytaniem o ubezpieczenie. */
  ask(a) { for (const [f, gain] of [[1318.5, 0.09], [1975.5, 0.05], [3322, 0.02]]) a.tone(f, { type: 'sine', decay: 0.9, gain }); a.tone(146.8, { at: 0.05, attack: 0.05, decay: 0.8, gain: 0.12 }); },
  /** Krupier zagląda pod kartę. */
  peek(a) { for (const [f, gain] of [[110, 0.08], [116.5, 0.08], [164.8, 0.08], [440, 0.05], [466.2, 0.05]]) a.tone(f, { attack: 0.22, decay: 0.5, gain, cut: 900 }); a.hiss(1500, { to: 3000, at: 0.1, attack: 0.05, decay: 0.08, gain: 0.08 }); },
  /** Karta po double leży zakryta. */
  tension(a) { a.tone(196, { to: 392, attack: 0.38, decay: 0.16, gain: 0.1, cut: 1400 }); a.hiss(500, { to: 3600, attack: 0.4, decay: 0.12, gain: 0.07 }); },
  /** Wygrana. Im dłuższa passa, tym wyżej. */
  win(a, streak = 0) {
    const lift = 2 ** (Math.min(7, Math.max(0, streak - 1)) / 12);
    [0, 1, 2, 3, 5].forEach((step, i) => {
      a.tone(note(step) * lift, { type: 'square', at: i * 0.075, decay: 0.16, gain: 0.07, cut: 3200 });
      a.tone(note(step) * 1.5 * lift, { at: i * 0.075, decay: 0.24, gain: 0.08 });
    });
  },
  blackjack(a) {
    const tune = [[392, 0], [523.25, 0.11], [659.25, 0.22], [783.99, 0.33], [659.25, 0.47], [783.99, 0.57], [1046.5, 0.7]];
    tune.forEach(([f, at], i) => {
      const last = i === tune.length - 1;
      a.tone(f, { type: 'square', at, decay: last ? 0.9 : 0.18, gain: 0.09, cut: 3400 });
      a.tone(f / 2, { type: 'triangle', at, decay: last ? 0.9 : 0.2, gain: 0.14 });
      if (last) for (const k of [1.25, 1.5, 2]) a.tone(f * k, { at, decay: 1, gain: 0.05 });
    });
    for (let i = 0; i < 22; i++) a.tone(note(Math.floor(rand(5, 15))), { type: 'sine', at: 0.75 + i * 0.045, decay: 0.16, gain: 0.035 });
  },
  /** Cała pula: dzwon na trwogę, fanfara na dwa głosy i deszcz monet. */
  jackpot(a) {
    for (let i = 0; i < 8; i++) for (const [f, gain] of [[1568, 0.06], [2093, 0.045]]) a.tone(f, { type: 'sine', at: i * 0.085, decay: 0.12, gain });
    const tune = [[523.25, 0.7], [659.25, 0.84], [783.99, 0.98], [1046.5, 1.12], [783.99, 1.34], [1046.5, 1.48], [1318.5, 1.66], [1568, 1.96]];
    tune.forEach(([f, at], i) => {
      const last = i === tune.length - 1, decay = last ? 1.4 : 0.2;
      a.tone(f, { type: 'square', at, decay, gain: 0.08, cut: 3400 });
      a.tone(f * 0.75, { type: 'square', at, decay, gain: 0.045, cut: 2600 });
      a.tone(f / 4, { type: 'triangle', at, decay: decay * 1.1, gain: 0.17 });
    });
    for (let i = 0; i < 46; i++) a.tone(note(Math.floor(rand(5, 16))), { type: 'sine', at: 1.9 + i * 0.05, decay: 0.15, gain: 0.034 });
  },
  push(a) { for (const at of [0, 0.13]) a.tone(392, { type: 'square', at, decay: 0.1, gain: 0.08, cut: 1800 }); },
  lose(a) { [329.6, 311.1, 293.7, 261.6].forEach((f, i) => a.tone(f, { to: i === 3 ? 196 : f, type: 'square', at: i * 0.13, decay: i === 3 ? 0.4 : 0.13, gain: 0.09, cut: 1800 })); },
  bust(a) { a.hiss(1400, { to: 90, type: 'lowpass', decay: 0.4, gain: 0.4 }); a.tone(260, { to: 48, type: 'sawtooth', decay: 0.42, gain: 0.13, cut: 900 }); },
  /** Głos Bolca: krótkie mruknięcie na literę. */
  voice(a, code = 0) { a.tone(250 + (code % 11) * 17, { to: 235 + (code % 7) * 24, type: 'square', decay: 0.045, gain: 0.09, cut: 1800 }); },
  /** Barman: niskie mruknięcie spod wąsów. */
  mumble(a, code = 0) { a.tone(150 + (code % 9) * 9, { to: 138 + (code % 5) * 14, type: 'sawtooth', decay: 0.07, gain: 0.1, cut: 900 }); a.tone(420 + (code % 7) * 30, { type: 'triangle', decay: 0.04, gain: 0.05 }); },
  /** Napój leje się do szkła: bąble coraz wyżej. */
  pour(a) { a.hiss(900, { to: 2200, attack: 0.05, decay: 0.55, gain: 0.12, q: 1.5 }); for (let i = 0; i < 11; i++) a.tone(300 + i * 42 + rand(0, 60), { to: 420 + i * 50, type: 'sine', at: i * 0.05, decay: 0.05, gain: 0.12 }); },
  /** Trzy łyki i szkło wraca na blat. */
  gulp(a) { for (const at of [0, 0.17, 0.34]) { a.tone(170, { to: 330, type: 'sine', at, attack: 0.02, decay: 0.09, gain: 0.19 }); a.tone(620, { to: 900, type: 'sine', at: at + 0.02, decay: 0.05, gain: 0.07 }); } a.hiss(1500, { at: 0.62, decay: 0.03, gain: 0.3 }); a.tone(1900, { type: 'sine', at: 0.62, decay: 0.22, gain: 0.07 }); },
  /** Goście stukają się kuflami i mruczą z uznaniem. */
  cheers(a, heads = 3) { for (let i = 0; i < Math.min(4, heads); i++) { const at = 0.2 + i * 0.17; for (const [f, gain] of [[2093, 0.05], [3322, 0.03]]) a.tone(f * rand(0.94, 1.06), { type: 'sine', at, decay: 0.2, gain }); a.hiss(2600, { at, q: 2, decay: 0.02, gain: 0.12 }); a.tone(rand(170, 230), { to: rand(230, 300), type: 'sawtooth', at: at + 0.06, attack: 0.05, decay: 0.24, gain: 0.07, cut: 900 }); } },
  /** Napój zadziałał: szklany dzwonek i iskry. */
  charm(a) { [4, 8, 11, 14].forEach((step, i) => a.tone(note(step), { type: 'sine', at: i * 0.06, decay: 0.4, gain: 0.07 })); a.hiss(5200, { attack: 0.02, decay: 0.2, gain: 0.07 }); },
  /** Palec wyjeżdżający na korbkę: terkot, gwizdek w górę i pyk. */
  crank(a) {
    for (let i = 0; i < 6; i++) a.hiss(2600, { at: i * 0.055, decay: 0.012, gain: 0.12 });
    a.tone(420, { to: 1250, type: 'sine', attack: 0.04, decay: 0.32, gain: 0.09 });
    a.tone(760, { to: 1100, at: 0.37, decay: 0.06, gain: 0.14 });
  },
  bells(a) { for (let i = 0; i < 6; i++) a.tone([3136, 3520, 4186, 4699][i % 4] * rand(0.98, 1.02), { type: 'sine', at: rand(0, 0.22), decay: 0.14, gain: 0.035 }); },
  purr(a) { for (let i = 0; i < 26; i++) for (const [f, gain] of [[150, 0.3], [700, 0.12]]) a.hiss(f, { at: i * 0.044, attack: 0.012, decay: 0.03, gain: gain * Math.sin(((i + 1) / 27) * Math.PI) }); },
  /** Zdmuchnięta i zapalona świeca. */
  puff(a) { a.hiss(900, { to: 220, attack: 0.03, decay: 0.24, gain: 0.26, q: 0.6 }); },
  match(a) { a.hiss(2600, { to: 6200, attack: 0.02, decay: 0.26, gain: 0.16 }); for (let i = 0; i < 5; i++) a.hiss(rand(2000, 5000), { at: 0.12 + i * 0.05, q: 2, decay: 0.01, gain: 0.1 }); },
  /** Nowa odznaka: medal brzęka o blat i rozbłyska. */
  award(a) {
    a.hiss(2100, { decay: 0.03, gain: 0.16 });
    [5, 7, 9, 12].forEach((step, i) => { a.tone(note(step), { type: 'triangle', at: i * 0.075, decay: i === 3 ? 0.6 : 0.16, gain: 0.1 }); a.tone(note(step + 5), { type: 'sine', at: i * 0.075, decay: 0.3, gain: 0.035 }); });
  },
  ticket(a) { for (let i = 0; i < 4; i++) a.hiss(rand(3000, 5200), { at: i * 0.05, decay: 0.035, gain: 0.14 }); [0, 2, 4].forEach((step, i) => a.tone(note(step + 5), { type: 'sine', at: 0.16 + i * 0.07, decay: 0.3, gain: 0.07 })); },
  scratch(a, amount = 20) { a.hiss(rand(2600, 4400), { q: 1.4, attack: 0.004, decay: rand(0.025, 0.05), gain: Math.min(0.2, 0.05 + amount * 0.002) }); },
  stamp(a) { a.tone(130, { to: 46, type: 'sine', decay: 0.2, gain: 0.55 }); a.hiss(600, { type: 'lowpass', decay: 0.07, gain: 0.28 }); a.hiss(1700, { decay: 0.06, gain: 0.34 }); a.tone(784, { at: 0.06, decay: 0.4, gain: 0.05 }); },
  /** Dzwon gdzieś pod podłogą. */
  toll(a) { for (const [f, gain, decay] of [[98, 0.1, 1.6], [196, 0.08, 1.5], [233, 0.06, 1.2], [392, 0.08, 1.2], [587, 0.09, 1.1], [831, 0.07, 0.8], [1175, 0.04, 0.5]]) a.tone(f, { type: 'sine', decay, gain }); a.hiss(900, { decay: 0.04, gain: 0.12 }); },
  /** Kłapnięcie szczęką. */
  clack(a) { for (const at of [0, 0.08, 0.16]) { a.tone(1150, { to: 820, at, decay: 0.03, gain: 0.12 }); a.hiss(2300, { at, q: 3, decay: 0.016, gain: 0.2 }); } },
  /** Wrota zamku: zasuwa, a potem długie skrzypienie zawiasów. */
  gate(a) {
    a.tone(110, { to: 52, type: 'sine', decay: 0.22, gain: 0.5 });
    a.hiss(900, { decay: 0.06, gain: 0.45 });
    a.tone(1450, { to: 900, at: 0.02, decay: 0.05, gain: 0.1 });
    for (let i = 0; i < 24; i++) {
      const u = i / 24, at = 0.14 + u * 0.95 + rand(0, 0.012);
      a.tone(rand(0.96, 1.04) * (190 + Math.sin(u * 5) * 90 + u * 150), { to: 160 + u * 190, type: 'sawtooth', at, decay: 0.05, gain: 0.05 + Math.sin(u * Math.PI) * 0.05, cut: 1500 });
      a.hiss(700 + u * 900, { at, q: 5, decay: 0.03, gain: 0.12 });
    }
  },
  /** Wejście do środka: ciepły podmuch i dzwoneczki sali. */
  rush(a) {
    a.hiss(300, { to: 2400, attack: 0.55, decay: 0.45, gain: 0.3, q: 0.5 });
    [0, 2, 4, 7, 9].forEach((step, i) => a.tone(note(step), { type: 'triangle', at: 0.42 + i * 0.075, decay: 0.7, gain: 0.07 }));
  },
  /** Kulka w ruletce: długi szum po rancie, coraz wolniejszy. value: ile sekund jedzie. */
  spin(a, long = 4) {
    a.hiss(2300, { to: 1100, attack: 0.08, decay: long * 0.95, gain: 0.13, q: 2.2 });
    a.hiss(480, { to: 260, attack: 0.1, decay: long, gain: 0.16, q: 1 });
    for (let t = 0.05, gap = 0.055; t < long * 0.8; t += gap, gap *= 1.035) a.hiss(3100, { at: t, q: 4, decay: 0.012, gain: 0.07 });
  },
  /** Kulka odbija się od przegródek. */
  hop(a, step = 0) { a.tone(rand(1500, 1900) - step * 130, { to: 1000, type: 'triangle', decay: 0.045, gain: 0.13 }); a.hiss(4200, { q: 3, decay: 0.014, gain: 0.2 }); },
  /** Kostki grzechoczą w dłoni. */
  rattle(a) { for (let i = 0; i < 6; i++) { a.tone(rand(1300, 2100), { to: 1000, type: 'triangle', at: i * 0.045 + rand(0, 0.012), decay: 0.025, gain: 0.1 }); a.hiss(rand(2600, 4200), { at: i * 0.045, q: 3, decay: 0.012, gain: 0.15 }); } },
  /** Kostka uderza o bandę i toczy się po suknie, za każdym razem ciszej. */
  knock(a, step = 1) { const gain = 1 / (1 + step * 0.35); a.tone(rand(820, 1050), { to: 480, type: 'triangle', decay: 0.05, gain: 0.24 * gain }); a.tone(210, { to: 100, type: 'sine', decay: 0.05, gain: 0.3 * gain }); a.hiss(2400, { q: 2, decay: 0.016, gain: 0.26 * gain }); },
  /** Ręka bandyty w dół: zapadka po zapadce, a na końcu sprężyna. */
  lever(a) {
    // zapadki najpierw idą wolno, a pod koniec coraz szybciej, tak jak sama dźwignia
    for (let i = 0; i < 7; i++) { const at = 0.29 * (i / 6.5) ** 0.55; a.hiss(2100 - i * 90, { at, q: 3, decay: 0.014, gain: 0.2 }); a.tone(420 - i * 28, { to: 300 - i * 20, at, decay: 0.02, gain: 0.08 }); }
    a.tone(150, { to: 62, type: 'sine', at: 0.3, decay: 0.14, gain: 0.4 });
    a.tone(300, { to: 640, type: 'triangle', at: 0.38, decay: 0.2, gain: 0.05 });
  },
  /** Bębny w ruchu: drewniany terkot. value: ile sekund. */
  reels(a, long = 1.5) {
    a.hiss(420, { to: 300, attack: 0.1, decay: long, gain: 0.26, q: 1 });
    for (let at = 0.04, i = 0; at < long; at += 0.052, i++) a.hiss(i % 3 ? 1500 : 2300, { at, q: 4, decay: 0.012, gain: 0.16 });
  },
  /** Bęben staje na zapadce, każdy następny pół tonu wyżej. */
  halt(a, i = 0) { a.tone(170 + i * 22, { to: 74, type: 'sine', decay: 0.1, gain: 0.42 }); a.hiss(1300, { decay: 0.03, gain: 0.24 }); a.tone(note(i * 2, 392), { type: 'triangle', at: 0.01, decay: 0.16, gain: 0.12 }); },
  /** Koryto zostało puste: głuche stuknięcie. */
  nothing(a) { a.tone(392, { to: 262, type: 'triangle', decay: 0.13, gain: 0.12 }); a.tone(294, { to: 196, type: 'triangle', at: 0.12, decay: 0.2, gain: 0.12 }); a.hiss(500, { type: 'lowpass', at: 0.12, decay: 0.05, gain: 0.12 }); },
  /** Trąbka herolda: trzy nuty i jedna długa. */
  herald(a) { [[392, 0, 0.09], [392, 0.12, 0.09], [523.25, 0.24, 0.1], [659.25, 0.37, 0.5]].forEach(([f, at, decay]) => { a.tone(f, { type: 'square', at, attack: 0.012, decay, gain: 0.085, cut: 2300 }); a.tone(f, { type: 'sawtooth', at, attack: 0.02, decay, gain: 0.045, cut: 1700 }); }); },
  /** Ktoś ciągnie za obręcz wielkiego koła. */
  heave(a) { a.tone(74, { to: 128, type: 'sine', attack: 0.05, decay: 0.4, gain: 0.2 }); a.hiss(620, { to: 1300, attack: 0.08, decay: 0.5, gain: 0.26, q: 1 }); a.tone(300, { to: 430, attack: 0.06, decay: 0.22, gain: 0.05, cut: 900 }); },
  /** Gwóźdź na obręczy trąca palec. value: od 0 do 1, jak szybko. */
  peg(a, fast = 0) { a.tone(780 + fast * 260, { to: 520, type: 'triangle', decay: 0.03, gain: 0.2 - fast * 0.09 }); a.hiss(2600, { q: 3, decay: 0.012, gain: 0.2 - fast * 0.08 }); },
  /** Dwa konie na raz. value: ile sekund. */
  gallop(a, long = 1) { for (let at = 0; at < long; at += 0.27) for (const [step, gain] of [[0, 0.3], [0.07, 0.24], [0.14, 0.34]]) { a.tone(rand(118, 140), { to: 58, type: 'sine', at: at + step, decay: 0.06, gain }); a.hiss(900, { at: at + step, q: 1.5, decay: 0.03, gain: gain * 0.6 }); } },
  /** Kopia idzie w drzazgi. */
  splinter(a) { a.tone(170, { to: 52, type: 'sine', decay: 0.2, gain: 0.5 }); a.hiss(1500, { decay: 0.16, gain: 0.42 }); for (let i = 0; i < 8; i++) a.hiss(rand(1700, 3600), { at: 0.03 + i * 0.035, q: 3, decay: 0.025, gain: 0.2 }); a.tone(1244, { type: 'sine', decay: 0.3, gain: 0.05 }); },
  /** Kopia ześlizguje się po tarczy. */
  parry(a) { for (const f of [988, 1480, 2217]) a.tone(f, { to: f * 0.97, type: 'sine', decay: 0.34, gain: 0.07 }); a.hiss(3600, { to: 1800, decay: 0.12, gain: 0.2 }); a.tone(120, { to: 70, type: 'sine', decay: 0.1, gain: 0.26 }); },
  /** Stare wieko. */
  creak(a) { for (let i = 0; i < 17; i++) a.tone(rand(210, 250) + i * 11, { to: 190 + i * 9, type: 'sawtooth', at: i * 0.047, decay: 0.035, gain: 0.08, cut: 2000 }); a.tone(96, { to: 50, type: 'sine', at: 0.82, decay: 0.16, gain: 0.34 }); },
  /** Smok wstał. */
  roar(a) { a.tone(92, { to: 41, type: 'sawtooth', attack: 0.06, decay: 1, gain: 0.23, cut: 700 }); a.tone(138, { to: 58, type: 'square', attack: 0.08, decay: 0.8, gain: 0.1, cut: 520 }); a.hiss(520, { to: 190, type: 'lowpass', attack: 0.05, decay: 1, gain: 0.36 }); a.hiss(1500, { to: 600, attack: 0.3, decay: 0.7, gain: 0.2 }); },
  /** Łapią za kołnierz. */
  grab(a) { a.tone(150, { to: 60, type: 'sine', decay: 0.14, gain: 0.45 }); a.hiss(1100, { to: 500, attack: 0.01, decay: 0.18, gain: 0.6 }); a.tone(620, { to: 320, decay: 0.09, gain: 0.24 }); },
  /** Ciężka brama: huk, echo i brzęk kołatki. */
  slam(a) {
    a.tone(92, { to: 34, type: 'sine', decay: 0.7, gain: 0.5 });
    a.tone(520, { to: 120, type: 'square', decay: 0.2, gain: 0.2, cut: 1600 });
    a.hiss(700, { to: 160, type: 'lowpass', decay: 0.5, gain: 0.5 });
    a.hiss(1500, { to: 700, decay: 0.24, gain: 0.6 });
    for (const at of [0.19, 0.36, 0.5]) for (const f of [1244, 1865, 2960]) a.tone(f, { type: 'sine', at, decay: 0.3, gain: 0.07 * (1 - at) });
  },
  /* ---------- scenki ---------- */
  /** Pięść w dębowe wrota. */
  pound(a) { a.tone(128, { to: 52, type: 'sine', decay: 0.2, gain: 0.5 }); a.tone(410, { to: 190, type: 'triangle', decay: 0.07, gain: 0.2 }); a.hiss(780, { q: 1.5, decay: 0.06, gain: 0.4 }); a.hiss(300, { type: 'lowpass', at: 0.05, decay: 0.2, gain: 0.16 }); },
  /** Podmuch wiatru. value: siła od 0 do 1. */
  wind(a, force = 1) { a.hiss(rand(260, 420), { to: rand(600, 900), attack: 1.3, decay: 2.6, gain: 0.2 * force, q: 1.6 }); a.hiss(rand(900, 1300), { to: rand(500, 800), at: rand(0.2, 1), attack: 0.9, decay: 1.6, gain: 0.07 * force, q: 6 }); },
  /** Krok w głębokim śniegu: chrupnięcie na dwa razy. */
  snow(a, step = 0) { const low = step % 2 ? 0.88 : 1; for (const [at, gain] of [[0, 0.24], [0.07, 0.15]]) for (let i = 0; i < 3; i++) a.hiss(rand(1500, 2600) * low, { at: at + i * 0.016, q: 1.4, attack: 0.006, decay: 0.045, gain }); a.hiss(420 * low, { type: 'lowpass', decay: 0.09, gain: 0.26 }); },
  /** Krok na kamiennym stopniu przykrytym dywanem. */
  tread(a, step = 0) { a.tone(step % 2 ? 118 : 132, { to: 62, type: 'sine', decay: 0.09, gain: 0.3 }); a.hiss(900, { decay: 0.03, gain: 0.13 }); },
  /** Dzwonki przy czapce, które odzywają się przy każdym kroku. force: od 0 do 1. */
  jingle(a, force = 1) { for (let i = 0; i < 4; i++) a.tone([3136, 3520, 4186, 4699][i] * rand(0.98, 1.02), { type: 'sine', at: rand(0, 0.12), decay: 0.12, gain: 0.034 * force }); },
  /** Czas cofa się: szum narasta, a kamienie trafiają na swoje miejsca, coraz gęściej. */
  rewind(a) {
    a.hiss(160, { to: 700, type: 'lowpass', attack: 6, decay: 0.7, gain: 0.3 });
    a.tone(52, { to: 104, type: 'sine', attack: 6, decay: 0.6, gain: 0.16 });
    for (let i = 0; i < 46; i++) { const at = 6.4 * (i / 46) ** 0.72 + rand(0, 0.08); a.tone(rand(130, 230), { to: rand(70, 110), type: 'sine', at, decay: 0.05, gain: 0.1 }); a.hiss(rand(900, 2400), { at, decay: 0.03, gain: 0.1 }); }
  },
  /** Ktoś pada w zaspę. */
  fall(a) { a.hiss(1600, { to: 300, attack: 0.02, decay: 0.4, gain: 0.34, q: 0.6 }); a.tone(96, { to: 38, type: 'sine', at: 0.04, decay: 0.3, gain: 0.46 }); },
  /** Coś ciężkiego jedzie po posadzce. */
  drag(a) { a.hiss(520, { to: 360, attack: 0.08, decay: 0.3, gain: 0.24, q: 1 }); for (let i = 0; i < 4; i++) a.hiss(rand(1100, 1700), { at: i * 0.07, q: 3, decay: 0.02, gain: 0.1 }); },
  /** Przewijany paragon terkocze o ząbki. */
  tick(a) { a.hiss(2200, { decay: 0.01, gain: 0.1 }); a.tone(620, { to: 480, type: 'sine', decay: 0.014, gain: 0.08 }); },
  /** Liczby w podsumowaniu wskakują jak na starej maszynie. */
  type(a) { a.hiss(3800, { type: 'highpass', decay: 0.012, gain: 0.08 }); a.tone(1250, { to: 900, decay: 0.014, gain: 0.05 }); },
};

export const audio = new Sound();
