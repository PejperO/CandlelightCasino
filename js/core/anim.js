/* Ruch: zegar z animacjami na obietnicach i sprężyny. */

export const ease = {
  linear: (t) => t,
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
};

/**
 * Każda scena ma własny zegar. Po clear() przerwane animacje już się nie kończą,
 * więc scenariusz czekający na nie po prostu znika razem ze sceną.
 */
export class Clock {
  constructor() { this.jobs = new Set(); this.time = 0; }

  get busy() { return this.jobs.size > 0; }

  run(ms, step, curve = ease.linear) {
    return new Promise((done) => this.jobs.add({ age: 0, length: ms / 1000, step, curve, done }));
  }

  wait(ms) { return this.run(ms, null); }

  update(dt) {
    this.time += dt;
    for (const job of [...this.jobs]) {
      job.age += dt;
      const t = Math.min(1, job.age / job.length);
      job.step?.(job.curve(t));
      if (t >= 1) { this.jobs.delete(job); job.done(); }
    }
  }

  clear() { this.jobs.clear(); }
}

/** Wartość, która dogania cel z lekkim przeskoczeniem. */
export class Spring {
  constructor(value = 0, { stiffness = 190, damping = 17 } = {}) {
    Object.assign(this, { value, target: value, speed: 0, stiffness, damping });
  }

  get moving() { return Math.abs(this.target - this.value) > 0.3 || Math.abs(this.speed) > 3; }

  jump(value) { this.value = this.target = value; this.speed = 0; return this; }

  update(dt) {
    for (let left = dt; left > 0; left -= 1 / 120) {
      const step = Math.min(left, 1 / 120);
      this.speed += ((this.target - this.value) * this.stiffness - this.speed * this.damping) * step;
      this.value += this.speed * step;
    }
    return this.value;
  }
}
