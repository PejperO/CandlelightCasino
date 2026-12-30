/* Najprostszy syntezator: tony i szum z obwiednią. Grają na nim efekty (audio.js) i muzyka (music.js). */

export const rand = (from, to) => from + Math.random() * (to - from);

export class Synth {
  constructor(ctx, out) {
    this.ctx = ctx;
    this.out = out;
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noise = noise;
  }

  envelope(at, attack, decay, gain, out) {
    const g = this.ctx.createGain(), t = this.ctx.currentTime + at;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(out || this.out);
    return [g, t, t + attack + decay + 0.02];
  }

  /** Ton zjeżdżający z freq do to. cut: filtr zdejmujący ostrość, detune w centach. */
  tone(freq, { to = freq, type = 'triangle', at = 0, attack = 0.003, decay = 0.1, gain = 0.15, cut = 0, detune = 0, out = null } = {}) {
    const [g, start, stop] = this.envelope(at, attack, decay, gain, out), osc = this.ctx.createOscillator();
    osc.type = type;
    osc.detune.value = detune;
    osc.frequency.setValueAtTime(freq, start);
    if (to !== freq) osc.frequency.exponentialRampToValueAtTime(to, stop);
    if (cut) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cut;
      osc.connect(filter).connect(g);
    } else osc.connect(g);
    osc.start(start);
    osc.stop(stop);
  }

  /** Szum przepuszczony przez filtr. */
  hiss(freq, { to = freq, type = 'bandpass', q = 0.8, at = 0, attack = 0.002, decay = 0.05, gain = 0.15, out = null } = {}) {
    const [g, start, stop] = this.envelope(at, attack, decay, gain, out), src = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter();
    src.buffer = this.noise;
    src.loop = true;
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, start);
    if (to !== freq) filter.frequency.exponentialRampToValueAtTime(to, stop);
    src.connect(filter).connect(g);
    src.start(start, Math.random() * 0.5);
    src.stop(stop);
  }
}
