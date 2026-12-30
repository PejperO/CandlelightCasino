/*
 * Niewidoczny Chrome z pustym profilem, sterowany przez DevTools. Dotyk, wcięcia na notch i praca bez sieci jak na telefonie.
 * Inna przeglądarka z tej rodziny: zmienna CHROME ze ścieżką do programu.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Page, sleep } from './page.mjs';

const PATHS = {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  linux: 'google-chrome',
};
const KEYS = { Enter: 13, Escape: 27, Tab: 9, ' ': 32 };

export class Chrome extends Page {
  static async launch({ w = 1440, h = 810, dpr = 1, touch = false } = {}) {
    const page = new Chrome(), dir = mkdtempSync(join(tmpdir(), 'casino-chrome-'));
    page.touch = touch;
    // poniżej 20% baterii Chrome sam zwalnia do 30 klatek, a mierzymy grę, nie ładowarkę
    writeFileSync(join(dir, 'Local State'), JSON.stringify({ performance_tuning: { battery_saver_mode: { state: 0 } } }));
    page.process = spawn(process.env.CHROME || PATHS[process.platform], [
      '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', 'about:blank',
    ], { stdio: 'ignore' });
    page.process.once('exit', () => {
      // procesy pomocnicze Chrome potrafią jeszcze chwilę pisać; resztę posprząta wtedy system
      try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch { /* katalog tymczasowy */ }
    });
    process.once('exit', () => page.process.kill());
    let port;
    for (let i = 0; !port; i++) {
      if (i > 150) throw new Error('Chrome nie wstał');
      await sleep(80);
      try { [port] = readFileSync(join(dir, 'DevToolsActivePort'), 'utf8').split('\n'); } catch { /* jeszcze się uruchamia */ }
    }
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    await page.connect(webSocketDebuggerUrl);
    await page.size(w, h, { dpr });
    if (touch) await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    return page;
  }

  async connect(address) {
    Object.assign(this, { socket: new WebSocket(address), waiting: new Map(), id: 0, lines: [] });
    await new Promise((done) => { this.socket.onopen = done; });
    this.socket.onmessage = ({ data }) => {
      const { id, error, result, method, params } = JSON.parse(data);
      if (id) {
        const [done, fail] = this.waiting.get(id);
        this.waiting.delete(id);
        if (error) fail(new Error(error.message)); else done(result);
      }
      if (method === 'Page.loadEventFired') this.loaded?.();
      if (method === 'Runtime.exceptionThrown') this.lines.push(`wyjątek ${params.exceptionDetails.exception?.description || params.exceptionDetails.text}`);
      if (method === 'Runtime.consoleAPICalled') this.lines.push(`${params.type} ${params.args.map((arg) => arg.value ?? arg.description).join(' ')}`);
      if (method === 'Log.entryAdded') this.lines.push(`${params.entry.level} ${params.entry.text} ${params.entry.url || ''}`);
    };
    for (const domain of ['Page', 'Runtime', 'Log']) await this.send(`${domain}.enable`);
  }

  send(method, params = {}) {
    return new Promise((done, fail) => {
      this.waiting.set(++this.id, [done, fail]);
      this.socket.send(JSON.stringify({ id: this.id, method, params }));
    });
  }

  async load(url) {
    const loaded = new Promise((done) => { this.loaded = done; });
    await this.send('Page.navigate', { url });
    await loaded;
  }

  async reload() {
    const loaded = new Promise((done) => { this.loaded = done; });
    await this.send('Page.reload');
    await loaded;
  }

  async eval(js) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', { expression: `(async () => (${js}))()`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  }

  /** safe: wcięcia na notch w CSS px, np. { top: 47, bottom: 34 }. angle: 90 albo 270, gdy telefon leży na boku. */
  async size(width, height, { dpr = 2, safe = {}, angle = 0 } = {}) {
    const type = { 0: 'portraitPrimary', 90: 'landscapePrimary', 270: 'landscapeSecondary' }[angle];
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: this.touch, screenWidth: width, screenHeight: height, screenOrientation: { type, angle } });
    await this.send('Emulation.setSafeAreaInsetsOverride', { insets: safe });
  }

  /** Cały gest: punkty po kolei, jeden palec albo lewy przycisk myszy. */
  async gesture(points, pause) {
    const finger = ([x, y]) => [{ x, y }], mouse = (type, [x, y]) => this.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
    if (this.touch) await this.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: finger(points[0]) });
    else { await mouse('mouseMoved', points[0]); await mouse('mousePressed', points[0]); }
    for (const point of points.slice(1)) {
      await sleep(pause);
      if (this.touch) await this.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: finger(point) }); else await mouse('mouseMoved', point);
    }
    await sleep(30);
    if (this.touch) await this.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await mouse('mouseReleased', points.at(-1));
  }

  tap(x, y) { return this.gesture([[x, y]]); }

  /** Mysz najeżdża, ale niczego nie klika. */
  move(x, y) { return this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' }); }

  wheel(x, y, by) { return this.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: by }); }

  /** Kilka palców w tej samej chwili, jak przy grze na dwa kciuki. */
  async together(...points) {
    await this.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    await sleep(40);
    await this.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  swipe(x1, y1, x2, y2, steps = 10) { return this.gesture(Array.from({ length: steps + 1 }, (_, i) => [x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps]), 10); }

  async key(key) {
    const code = { key, windowsVirtualKeyCode: KEYS[key] || key.toUpperCase().charCodeAt(0), text: key === 'Enter' ? '\r' : key.length === 1 ? key : undefined };
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...code });
    await sleep(30);
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...code });
  }

  /** Klawisz trzymany przez tyle ms, z powtórkami tak często, jak wysyła je system. */
  async hold(key, ms) {
    const code = { key, windowsVirtualKeyCode: KEYS[key] || key.toUpperCase().charCodeAt(0), text: key === 'Enter' ? '\r' : key };
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...code });
    for (const end = Date.now() + ms; Date.now() < end; await sleep(40)) await this.send('Input.dispatchKeyEvent', { type: 'keyDown', autoRepeat: true, ...code });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...code });
  }

  /** Chrome sterowany z zewnątrz nie ma przycisku Wstecz, więc cofa skrypt. */
  back() { return this.eval('history.back()'); }

  async shot(path) { writeFileSync(path, Buffer.from((await this.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); }

  async logs() { return this.lines; }

  close() { return new Promise((done) => { this.process.once('exit', done); this.process.kill(); }); }
}
