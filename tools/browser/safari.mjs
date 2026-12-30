/* Silnik Safari przez mały program w Swifcie. Tylko na Macu z narzędziami Xcode; program kompiluje się w chwilę. */
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { Page, sleep } from './page.mjs';

export class Safari extends Page {
  static async launch({ w = 390, h = 664 } = {}) {
    const page = new Safari(), dir = mkdtempSync(join(tmpdir(), 'blackjack-safari-')), program = join(dir, 'safari');
    process.once('exit', () => { page.process?.kill(); rmSync(dir, { recursive: true, force: true }); });
    execFileSync('swiftc', ['-O', fileURLToPath(new URL('safari.swift', import.meta.url)), '-o', program], { stdio: ['ignore', 'ignore', 'inherit'] });
    Object.assign(page, { waiting: new Map(), id: 0, process: spawn(program, [], { stdio: ['pipe', 'pipe', 'inherit'] }) });
    createInterface({ input: page.process.stdout }).on('line', (line) => {
      const { id, value } = JSON.parse(line);
      page.waiting.get(id)?.(value);
      page.waiting.delete(id);
    });
    await page.size(w, h);
    return page;
  }

  send(command, more = {}) {
    return new Promise((done) => {
      this.waiting.set(++this.id, done);
      this.process.stdin.write(`${JSON.stringify({ id: this.id, command, ...more })}\n`);
    });
  }

  load(url) { return this.send('load', { url }); }

  reload() { return this.send('reload'); }

  async eval(js) {
    const { value, error } = await this.send('eval', { js });
    if (error) throw new Error(error);
    return value;
  }

  size(w, h) { return this.send('size', { w, h }); }

  /** Po stuknięciu chwila spokoju: gdy zajrzymy na stronę, zanim dołoży wpis do historii, Wstecz ten wpis pominie i zamknie grę. */
  async tap(x, y) {
    for (const command of ['move', 'down', 'up']) { await this.send(command, { x, y }); await sleep(command === 'up' ? 250 : 30); }
  }

  async swipe(x1, y1, x2, y2, steps = 10) {
    await this.send('down', { x: x1, y: y1 });
    for (let i = 1; i <= steps; i++) { await sleep(10); await this.send('drag', { x: x1 + ((x2 - x1) * i) / steps, y: y1 + ((y2 - y1) * i) / steps }); }
    await this.send('up', { x: x2, y: y2 });
  }

  /** Prawdziwy przycisk Wstecz, razem z pomijaniem wpisów, które strona dodała sama. */
  back() { return this.send('back'); }

  shot(path) { return this.send('shot', { path }); }

  logs() { return this.send('logs'); }

  async close() { this.process.kill(); }
}
