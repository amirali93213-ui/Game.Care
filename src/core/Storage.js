// Persistent local storage with an in-memory fallback for private/restricted contexts.
export class Storage {
  constructor(key) { this.key = key; this.fallback = null; }
  read() {
    try {
      const raw = globalThis.localStorage?.getItem(this.key);
      if (raw) return JSON.parse(raw);
    } catch { /* use the in-memory copy below */ }
    return this.fallback;
  }
  write(value) {
    this.fallback = value;
    try { globalThis.localStorage?.setItem(this.key, JSON.stringify(value)); } catch { /* memory fallback */ }
  }
  clear() {
    this.fallback = null;
    try { globalThis.localStorage?.removeItem(this.key); } catch { /* memory fallback */ }
  }
}
