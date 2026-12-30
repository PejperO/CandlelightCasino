/*
 * Muzyka w tle, układana na bieżąco: przydymiony lounge w d-moll i trzask świec. Nic się nie zapętla co do nuty,
 * więc po godzinie nie męczy. Każda warstwa ma swoją głośność, a miejsce w grze decyduje, które słychać.
 * Głośnik telefonu nie gra basu, dlatego wszystko, co ważne, dzieje się powyżej 400 Hz.
 */
import { rand } from './synth.js';

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const BEAT = 60 / 74;
const SWING = 0.62; // druga ósemka lekko spóźniona
/** Tam, gdzie robi się poważnie, tempo spada prawie do tętna. */
const SLOW = 60 / 56;

/** Takt: [bas, jego kwinta, akord, dźwięki melodii]. W kolejnych akordach głosy schodzą o ton albo pół, jak pod palcami pianisty. */
const BARS = {
  Dm: [38, 45, [53, 60, 64, 69], [74, 76, 81, 84]],
  DmC: [36, 43, [53, 60, 64, 69], [76, 79, 81, 86]],
  Bb: [34, 41, [53, 60, 62, 69], [74, 77, 79, 81]],
  A7: [33, 40, [55, 61, 64, 70], [73, 76, 79, 82]],
  Gm: [31, 38, [53, 58, 62, 69], [74, 77, 79, 81]],
  C: [36, 43, [52, 58, 62, 69], [74, 76, 79, 81]],
  F: [41, 48, [52, 57, 60, 67], [72, 76, 79, 81]],
  BbLow: [34, 41, [50, 57, 60, 65], [72, 74, 77, 81]],
  Em: [40, 46, [50, 55, 58, 64], [74, 76, 79, 82]],
  A7Low: [33, 40, [49, 55, 58, 64], [73, 76, 79, 82]],
  DmLow: [38, 45, [48, 53, 57, 64], [74, 76, 79, 81]],
  DmBare: [38, 45, [50, 57, 62, 65], [69, 74, 77, 81]],
  Eb: [39, 46, [51, 55, 58, 63], [70, 75, 79, 82]],
  Dim: [37, 43, [52, 55, 58, 61], [73, 76, 79, 82]],
};
const FORM = ['Dm', 'DmC', 'Bb', 'A7', 'Dm', 'DmC', 'Bb', 'A7', 'Gm', 'C', 'F', 'BbLow', 'Em', 'A7Low', 'DmLow', 'A7'];
const GRIM = ['DmBare', 'DmBare', 'Eb', 'DmBare', 'Gm', 'Dim', 'Eb', 'A7Low'];
/** Rytmy w ósemkach taktu: melodii i akordów. Akord na ósmej ósemce to już akord z następnego taktu. */
const PHRASES = [[0, 3, 6], [1, 2, 5], [0, 5], [3, 4, 7], [2], [0, 2, 3], []];
const COMPS = [[0, 3], [0, 3], [0, 5], [0, 3, 7], [0, 3, 6], [2, 5]];
/** Elektryczne pianino: [który alikwot, jak głośno, jak długo]. */
const TINES = [[1, 1, 1], [2, 0.6, 0.7], [3, 0.26, 0.45], [4, 0.1, 0.25], [14, 0.03, 0.03]];

/** Głośność warstw w różnych miejscach gry. */
const PLACES = {
  gate: { keys: 0, pad: 0, bass: 0, bell: 0, brush: 0, fire: 1.6 },
  hall: { keys: 0.75, pad: 1, bass: 0.6, bell: 1, brush: 0, fire: 1 },
  table: { keys: 1, pad: 0.6, bass: 0.8, bell: 0.7, brush: 0.6, fire: 0.7 },
  lesson: { keys: 0.8, pad: 0.7, bass: 0.6, bell: 0.8, brush: 0.4, fire: 0.7 },
  summary: { keys: 0.8, pad: 0.9, bass: 0.6, bell: 0.8, brush: 0, fire: 0.8 },
  story: { keys: 0, pad: 0, bass: 0, bell: 0, brush: 0, fire: 0 },
  chamber: { keys: 0.3, pad: 0.7, bass: 0, bell: 0.55, brush: 0, fire: 1.3 },
  march: { keys: 1, pad: 0.8, bass: 0.9, bell: 1, brush: 0.7, fire: 0 },
  dark: { keys: 0, pad: 0.8, bass: 1, bell: 0.3, brush: 0, fire: 0 },
  tower: { keys: 0.55, pad: 1.3, bass: 0.5, bell: 1.5, brush: 0, fire: 0.25 },
  crypt: { keys: 0.45, pad: 1.5, bass: 1.1, bell: 0.75, brush: 0, fire: 1.1 },
};

export class Music {
  constructor(synth, out) {
    const { ctx } = synth;
    Object.assign(this, { synth, ctx, out, step: 0, next: 0, crackle: 0, place: 'gate', heat: 0, early: false });
    // pogłos sali: szum wygasający przez dwie sekundy
    const length = Math.floor(ctx.sampleRate * 2), room = ctx.createBuffer(2, length, ctx.sampleRate);
    for (const channel of [0, 1]) {
      const data = room.getChannelData(channel);
      for (let i = 0, last = 0; i < length; i++) { last += ((Math.random() * 2 - 1) - last) * 0.35; data[i] = last * (1 - i / length) ** 3; }
    }
    this.hall = ctx.createConvolver();
    this.hall.buffer = room;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    this.hall.connect(wet).connect(out);
    this.layers = {};
    for (const name of Object.keys(PLACES.hall)) {
      const gain = this.layers[name] = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(out);
      if (name !== 'bass' && name !== 'fire') gain.connect(this.hall);
    }
    // pianino lekko faluje, jak ze starego wzmacniacza, a dół zostawia kontrabasowi
    const sway = ctx.createOscillator(), depth = ctx.createGain(), thin = ctx.createBiquadFilter();
    this.tremolo = ctx.createGain();
    sway.frequency.value = 4.2;
    depth.gain.value = 0.15;
    thin.type = 'highpass';
    thin.frequency.value = 280;
    thin.Q.value = 0.5;
    sway.connect(depth).connect(this.tremolo.gain);
    this.tremolo.connect(thin).connect(this.layers.keys);
    sway.start();
    // cichy pomruk ognia
    const hum = ctx.createBufferSource(), low = ctx.createBiquadFilter(), soft = ctx.createGain();
    hum.buffer = synth.noise;
    hum.loop = true;
    low.type = 'lowpass';
    low.frequency.value = 240;
    soft.gain.value = 0.05;
    hum.connect(low).connect(soft).connect(this.layers.fire);
    hum.start();
    this.hum = hum;
    this.mix();
  }

  /** place: gdzie jest gracz, heat: od 0 do 3, rośnie z passą wygranych. */
  /** Która to ćwierćnuta, z ułamkiem. Dzięki temu coś na ekranie może iść równo z muzyką. */
  get beats() { const { step, next, ctx, grim } = this; return (step >> 1) + (step % 2 ? SWING : 0) - (next - ctx.currentTime) / (grim ? SLOW : BEAT); }

  set(place, heat = 0) {
    if (this.place === place && this.heat === heat) return;
    Object.assign(this, { place, heat });
    this.mix();
  }

  mix() {
    const levels = PLACES[this.place];
    for (const [name, gain] of Object.entries(this.layers)) {
      const level = name === 'brush' && this.heat ? levels.brush + this.heat * 0.2 : levels[name];
      gain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.8);
    }
  }

  get grim() { return this.place === 'crypt' || this.place === 'dark'; }

  /** Dokłada nuty na najbliższe pół sekundy. Wołane kilka razy na sekundę. */
  tick(ahead = 0.6) {
    const now = this.ctx.currentTime;
    if (this.next < now) { this.next = now + 0.08; this.crackle = Math.max(this.crackle, now); }
    while (this.crackle < now + ahead) {
      this.pop(this.crackle - now);
      this.crackle += -Math.log(1 - Math.random()) * 0.21;
    }
    while (this.next < now + ahead) {
      this.play(this.step, this.next - now);
      this.next += (this.grim ? SLOW : BEAT) * (this.step % 2 ? 1 - SWING : SWING);
      this.step++;
    }
  }

  pop(at) {
    const big = Math.random() < 0.12;
    this.synth.hiss(rand(1100, 5200), { at, q: 2, attack: 0.001, decay: big ? rand(0.02, 0.05) : rand(0.004, 0.014), gain: big ? 0.22 : rand(0.05, 0.13), out: this.layers.fire });
  }

  /** Jedna ósemka. */
  play(step, at) {
    const { synth, layers, heat, grim } = this, beat = step % 8, bar = Math.floor(step / 8), length = (grim ? SLOW : BEAT) * 4, form = grim ? GRIM : FORM;
    const [root, fifth, chord, tune] = BARS[form[bar % form.length]], [coming, , ahead] = BARS[form[(bar + 1) % form.length]];
    if (beat === 0) {
      for (const note of chord) for (const detune of [-7, 6]) synth.tone(hz(note), { type: 'sawtooth', at, attack: 1.1, decay: length * 1.1, gain: 0.028, cut: 1100, detune, out: layers.pad });
      this.comp = pick(COMPS);
      // ta sama myśl wraca po dwóch taktach na nowym akordzie, dopiero potem przychodzi kolejna
      if (bar % 4 === 0) this.phrases = [0, 1].map(() => [pick(PHRASES), Math.floor(Math.random() * 4)]);
    }
    if (grim) this.pulse(beat, at);
    this.walk(beat, root, fifth, coming, at);
    if (this.comp.includes(beat) && !(beat === 0 && this.early)) this.strike(beat === 7 ? ahead : chord, at, beat === 0 ? 1 : 0.8);
    if (beat === 0 || beat === 7) this.early = beat === 7 && this.comp.includes(7);
    const [rhythm, start] = this.phrases[bar % 2], n = rhythm.indexOf(beat);
    if (n >= 0 && Math.random() < 0.9) this.bell(tune[(start + n * (bar % 4 < 2 ? 1 : 3)) % tune.length], at, 0.09);
    // miotełki: szurnięcie na dwa i na cztery, między nimi muśnięcia
    if (beat % 4 === 2) synth.hiss(3600, { q: 0.5, at, attack: 0.035, decay: 0.24, gain: 0.17, out: layers.brush });
    else if (beat % 2 === 0 || heat || Math.random() < 0.4) synth.hiss(6400, { type: 'highpass', at, attack: 0.003, decay: 0.05, gain: beat % 2 ? 0.06 : 0.09, out: layers.brush });
    // długa passa dokłada przebiegającą figurę
    if (heat > 2 && this.place === 'table') this.bell(chord[(step * 3) % 4] + 12, at, 0.04);
  }

  /** Bas: na raz i na trzy, a gdy passa trwa, idzie krokiem przez cały takt i sam prowadzi do następnego akordu. */
  walk(beat, root, fifth, coming, at) {
    const near = coming + (coming > root ? -1 : 1);
    if (beat === 0) this.pluck(root, at, 1.1);
    else if (this.heat > 1 && beat % 2 === 0) this.pluck([fifth, root + 12, near][beat / 2 - 1], at, 0.6);
    else if (beat === 4) this.pluck(Math.random() < 0.7 ? fifth : root + 12, at, 0.8);
    else if (beat === 7 && Math.random() < 0.3) this.pluck(near, at, 0.3);
  }

  /** Tętno: dwa uderzenia i cisza, a gdy passa trwa, częściej. Cichy stuk nad nim jest dla głośnika telefonu. */
  pulse(beat, at) {
    if (beat % (this.heat ? 4 : 8)) return;
    for (const [late, force] of [[0, 1], [0.26, 0.7]]) {
      this.synth.tone(74, { to: 44, type: 'sine', at: at + late, attack: 0.006, decay: 0.2, gain: 0.3 * force, out: this.layers.bass });
      this.synth.tone(430, { to: 190, type: 'triangle', at: at + late, attack: 0.004, decay: 0.06, gain: 0.07 * force, out: this.layers.bass });
    }
  }

  /** Kontrabas: głęboki ton i szarpnięcie struny o oktawę wyżej, bo tylko ono dociera przez głośnik telefonu. */
  pluck(note, at, decay) {
    const { synth, layers: { bass: out } } = this;
    synth.tone(hz(note), { type: 'triangle', at, attack: 0.012, decay, gain: 0.15, cut: 500, out });
    synth.tone(hz(note + 12), { type: 'sawtooth', at, attack: 0.008, decay: Math.min(0.5, decay), gain: 0.07, cut: 850, out });
  }

  /** Akord na pianinie, z palcami opadającymi minimalnie po kolei. */
  strike(chord, at, force) {
    chord.forEach((note, i) => {
      const gain = 0.042 * force * rand(0.85, 1.1), when = at + i * 0.007 + rand(0, 0.006);
      for (const [times, level, life] of TINES) this.synth.tone(hz(note) * times, { type: 'sine', at: when, attack: 0.004, decay: 4 * life, gain: gain * level, out: this.tremolo });
    });
  }

  /** Pozytywka: czysty ton i krótki dzwoneczek nad nim. */
  bell(note, at, gain) {
    const { synth, layers: { bell } } = this;
    synth.tone(hz(note), { type: 'sine', at, attack: 0.004, decay: 1.5, gain, out: bell });
    synth.tone(hz(note) * 3.01, { type: 'sine', at, attack: 0.002, decay: 0.28, gain: gain * 0.22, out: bell });
    synth.tone(hz(note), { type: 'triangle', at, attack: 0.004, decay: 0.35, gain: gain * 0.3, cut: 1800, out: bell });
  }
}
