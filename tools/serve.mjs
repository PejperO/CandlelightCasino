/*
 * Serwer do pracy nad grą: node tools/serve.mjs [port] [--lan] [--live]
 * Z --lan stronę widać też z telefonu w tej samej sieci. Z --live podaje pliki tak jak GitHub Pages, do sprawdzania aktualizacji.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = normalize(join(fileURLToPath(import.meta.url), '../..'));
const args = process.argv.slice(2);
const lan = args.includes('--lan'), live = args.includes('--live');
const port = Number(args.find((a) => /^\d+$/.test(a))) || 8022;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
};

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = normalize(join(root, path.endsWith('/') ? path + 'index.html' : path));
    const hidden = file.slice(root.length).split(sep).some((part) => part.startsWith('.'));
    if (!file.startsWith(root) || hidden) throw new Error('poza projektem');
    let body = await readFile(file);
    // moduły z modulepreload Safari trzyma nawet po odświeżeniu, mimo no-store, więc nie byłoby widać zmian w kodzie
    if (extname(file) === '.html' && !live) body = body.toString().replaceAll('rel="modulepreload"', 'rel="module"');
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': live ? 'max-age=600' : 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Nie ma takiego pliku');
  }
}).on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error(`Port ${port} jest zajęty. Podaj inny, np. node tools/serve.mjs ${port + 1}${lan ? ' --lan' : ''}`);
  process.exit(1);
}).listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`http://localhost:${port}/`);
  if (lan) {
    for (const net of Object.values(networkInterfaces()).flat()) {
      if (net.family === 'IPv4' && !net.internal) console.log(`http://${net.address}:${port}/`);
    }
  }
});
