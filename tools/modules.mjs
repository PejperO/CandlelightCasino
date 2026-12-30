/*
 * Lista modułów gry w index.html. Dzięki niej przeglądarka pobiera wszystkie naraz, zamiast odkrywać je po kolei,
 * a sw.js wie, co zapisać na czas bez internetu. Po dodaniu albo usunięciu pliku w js/:
 *   node tools/modules.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = normalize(join(fileURLToPath(import.meta.url), '../..')), page = join(root, 'index.html');

/** Wszystkie pliki, które wczytuje js/main.js, w kolejności odkrywania. */
export function modules() {
  const found = [join(root, 'js/main.js')];
  for (const file of found) {
    for (const [, path] of readFileSync(file, 'utf8').matchAll(/^(?:import|export) .*?from '(\.[^']+)';$/gm)) {
      const next = join(dirname(file), path);
      if (!found.includes(next)) found.push(next);
    }
  }
  return found.map((file) => relative(root, file));
}

const LINK = /<link rel="modulepreload" href="([^"]+)">\n/g;
/** Moduły wymienione teraz w index.html. */
export const listed = () => [...readFileSync(page, 'utf8').matchAll(LINK)].map(([, path]) => path);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = readFileSync(page, 'utf8'), block = modules().map((path) => `<link rel="modulepreload" href="${path}">\n`).join('');
  writeFileSync(page, html.replace(LINK, '').replace('</head>', `${block}</head>`));
  console.log(`index.html: ${modules().length} modułów`);
}
