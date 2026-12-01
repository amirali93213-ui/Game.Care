// Validated game progress with a defensive snapshot API.
export class GameState {
  constructor(storage, defaultCarId) {
    this.storage = storage;
    const saved = storage.read() || {};
    this.data = {
      score: this.#nonNegative(saved.score),
      coins: this.#nonNegative(saved.coins),
      carId: typeof saved.carId === 'string' ? saved.carId : defaultCarId,
      settings: { sound: saved.settings?.sound !== false, ...(saved.settings || {}) },
    };
  }
  #nonNegative(value) { const n = Number(value); return Number.isFinite(n) && n > 0 ? n : 0; }
  get snapshot() { return typeof structuredClone === 'function' ? structuredClone(this.data) : JSON.parse(JSON.stringify(this.data)); }
  save() { this.storage.write(this.data); }
  award(coins, score) { this.data.coins += this.#nonNegative(coins); this.data.score += this.#nonNegative(score); this.save(); }
  setCar(id) { if (typeof id !== 'string' || !id) return; this.data.carId = id; this.save(); }
  setSetting(key, value) { if (typeof key !== 'string' || !key) return; this.data.settings[key] = value; this.save(); }
  reset(defaultCarId) { this.data = { score: 0, coins: 0, carId: defaultCarId, settings: { sound: true } }; this.save(); }
}
