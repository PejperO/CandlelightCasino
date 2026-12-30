/* Zapis w przeglądarce. Bez dostępu do pamięci (tryb prywatny) gra działa, tylko nic nie pamięta. */

const KEY = 'blackjack-save'; // inne gry na tej samej domenie mają swoje klucze

export class Store {
  constructor(storage, key = KEY) {
    Object.assign(this, { storage, key });
    this.read();
  }

  /** Czyta wszystko od nowa. Brak zapisu albo uszkodzony zapis to gra od zera. */
  read() {
    this.data = {};
    this.raw = null;
    try {
      this.raw = this.storage.getItem(this.key);
      const data = JSON.parse(this.raw);
      if (data && typeof data === 'object' && !Array.isArray(data)) this.data = data;
    } catch { /* bez dostępu albo uszkodzony */ }
  }

  /** Czy od ostatniego czytania i pisania zapisał tu ktoś inny, czyli gra otwarta w drugiej karcie. */
  get stale() { try { return this.storage.getItem(this.key) !== this.raw; } catch { return false; } }

  get(name, fallback) { return this.data[name] ?? fallback; }

  set(changes) {
    Object.assign(this.data, changes);
    const raw = JSON.stringify(this.data);
    try { this.storage.setItem(this.key, raw); this.raw = raw; } catch { /* brak miejsca albo tryb prywatny */ }
  }
}

/** Pamięć na czas otwartej strony: do testów i trybu prywatnego. */
export function memory() {
  const map = new Map();
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => { map.set(key, value); } };
}

const shared = new Map();
/** Wspólny zapis całej gry. Pod innym kluczem leży to, czego nie warto przepisywać przy każdym ruchu. */
export function store(key = KEY) {
  if (!shared.has(key)) {
    let storage;
    try { storage = globalThis.localStorage; } catch { /* zablokowana */ }
    shared.set(key, new Store(storage || memory(), key));
  }
  return shared.get(key);
}
