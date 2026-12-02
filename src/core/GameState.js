import { EventBus } from './EventBus.js';
import { Storage } from './Storage.js';
import { CONFIG } from '../config/game.config.js';
import { CARS } from '../data/cars.data.js';

const CURRENCY_KEYS = ['coins', 'diamonds'];

function normalizeAmounts(amounts) {
  if (!amounts || typeof amounts !== 'object' || Array.isArray(amounts)) return null;
  if (Object.keys(amounts).some(key => !CURRENCY_KEYS.includes(key))) return null;

  const normalized = {};
  for (const key of CURRENCY_KEYS) {
    const value = amounts[key] ?? 0;
    if (!Number.isSafeInteger(value) || value < 0) return null;
    normalized[key] = value;
  }
  return normalized;
}

function normalizeBalance(value, fallback = 0) {
  if (!Number.isFinite(value) || value < 0) return fallback;
  const whole = Math.floor(value);
  return Number.isSafeInteger(whole) ? whole : fallback;
}

export class GameState {
  constructor(storage = new Storage(), cars = CARS) {
    this.events = new EventBus();
    this.storage = storage;
    this.cars = cars;
    this.data = this.#load();
    this._previewCarId = this.data.selectedCarId;
  }

  #load() {
    try {
      const saved = JSON.parse(this.storage.read(CONFIG.storageKey) || 'null');
      const hasValidCoins = Number.isFinite(saved?.coins) && saved.coins >= 0;

      if (saved?.version === CONFIG.version && hasValidCoins) {
        const validCarIds = new Set(this.cars.map(car => car.id));
        const initialOwnedIds = this.cars.filter(car => car.initiallyOwned).map(car => car.id);
        const savedOwnedIds = Array.isArray(saved.ownedCarIds)
          ? saved.ownedCarIds.filter(id => typeof id === 'string' && validCarIds.has(id))
          : initialOwnedIds;
        const ownedCarIds = [...new Set([...initialOwnedIds, ...savedOwnedIds])];
        const selectedCarId = validCarIds.has(saved.selectedCarId)
          && ownedCarIds.includes(saved.selectedCarId)
          ? saved.selectedCarId
          : CONFIG.defaultCar;

        return {
          ...saved,
          version: CONFIG.version,
          selectedCarId,
          ownedCarIds,
          coins: normalizeBalance(saved.coins, CONFIG.initialCoins),
          diamonds: normalizeBalance(saved.diamonds),
          score: normalizeBalance(saved.score),
          processedRewardIds: Array.isArray(saved.processedRewardIds)
            ? [...new Set(saved.processedRewardIds.filter(id => typeof id === 'string').map(id => id.trim()).filter(Boolean))]
            : []
        };
      }
    } catch {
      // Start from defaults if storage is unreadable or contains invalid JSON.
    }

    return {
      version: CONFIG.version,
      selectedCarId: CONFIG.defaultCar,
      ownedCarIds: this.cars.filter(car => car.initiallyOwned).map(car => car.id),
      coins: CONFIG.initialCoins,
      diamonds: 0,
      score: 0,
      processedRewardIds: []
    };
  }

  get selectedCarId() { return this.data.selectedCarId; }
  get coins() { return this.data.coins; }
  get diamonds() { return this.data.diamonds; }
  get score() { return this.data.score; }
  get selectedCar() { return this.cars.find(car => car.id === this.selectedCarId) || this.cars[0]; }
  get ownedCarIds() { return [...this.data.ownedCarIds]; }
  get previewCarId() { return this._previewCarId ?? this.selectedCarId; }

  isCarOwned(id) {
    return this.data.ownedCarIds.includes(id);
  }

  subscribe(fn) {
    return this.events.on('change', fn);
  }

  selectCar(id) {
    if (!this.cars.some(item => item.id === id) || !this.isCarOwned(id)) return false;
    if (id === this.data.selectedCarId) return true;

    const nextData = { ...this.data, selectedCarId: id };
    if (!this.#save(nextData)) return false;
    this.data = nextData;
    this._previewCarId = id;
    this.events.emit('change', {
      type: 'car',
      selectedCarId: id,
      coins: this.coins,
      diamonds: this.diamonds,
      score: this.score
    });
    return true;
  }

  previewCar(id) {
    if (!this.cars.some(item => item.id === id)) return false;
    this._previewCarId = id;
    this.events.emit('change', {
      type: 'car-preview',
      carId: id,
      selectedCarId: this.selectedCarId,
      coins: this.coins,
      diamonds: this.diamonds,
      score: this.score
    });
    return true;
  }

  buyCar(id) {
    const car = this.cars.find(item => item.id === id);
    if (!car || this.isCarOwned(id) || !Number.isSafeInteger(car.price) || car.price <= 0) return false;
    if (!this.hasEnoughCurrency({ coins: car.price })) return false;

    const nextData = {
      ...this.data,
      coins: this.coins - car.price,
      ownedCarIds: [...this.data.ownedCarIds, id]
    };
    if (!this.#save(nextData)) return false;
    this.data = nextData;
    this.events.emit('change', {
      type: 'car-purchased',
      carId: id,
      price: car.price,
      selectedCarId: this.selectedCarId,
      coins: this.coins,
      diamonds: this.diamonds,
      score: this.score
    });
    return true;
  }

  hasEnoughCurrency(amounts) {
    const cost = normalizeAmounts(amounts);
    return Boolean(cost && CURRENCY_KEYS.every(key => this.data[key] >= cost[key]));
  }

  addCurrency(amounts) {
    const addition = normalizeAmounts(amounts);
    if (!addition || !CURRENCY_KEYS.some(key => addition[key] > 0)) return false;
    if (CURRENCY_KEYS.some(key => !Number.isSafeInteger(this.data[key] + addition[key]))) return false;

    for (const key of CURRENCY_KEYS) this.data[key] += addition[key];
    this.#publishCurrencyChange('currency-added', addition);
    return true;
  }

  grantRewardOnce(rewardId, amounts) {
    if (typeof rewardId !== 'string' || rewardId.trim().length === 0) return false;
    const addition = normalizeAmounts(amounts);
    if (!addition || !CURRENCY_KEYS.some(key => addition[key] > 0)) return false;
    const normalizedRewardId = rewardId.trim();
    if (this.data.processedRewardIds.includes(normalizedRewardId)) return false;
    if (CURRENCY_KEYS.some(key => !Number.isSafeInteger(this.data[key] + addition[key]))) return false;

    for (const key of CURRENCY_KEYS) this.data[key] += addition[key];
    this.data.processedRewardIds.push(normalizedRewardId);
    this.#publishCurrencyChange('reward-granted', addition, { rewardId: normalizedRewardId });
    return true;
  }

  spendCurrency(amounts) {
    const cost = normalizeAmounts(amounts);
    if (!cost || !CURRENCY_KEYS.some(key => cost[key] > 0) || !this.hasEnoughCurrency(cost)) return false;

    for (const key of CURRENCY_KEYS) this.data[key] -= cost[key];
    this.#publishCurrencyChange('currency-spent', cost);
    return true;
  }

  exchangeCurrency(costs, rewards) {
    const cost = normalizeAmounts(costs);
    const reward = normalizeAmounts(rewards);
    if (!cost || !reward) return false;
    if (!CURRENCY_KEYS.some(key => cost[key] > 0) || !CURRENCY_KEYS.some(key => reward[key] > 0)) return false;
    if (!this.hasEnoughCurrency(cost)) return false;

    const nextData = { ...this.data };
    for (const key of CURRENCY_KEYS) {
      const balance = this.data[key] - cost[key] + reward[key];
      if (!Number.isSafeInteger(balance) || balance < 0) return false;
      nextData[key] = balance;
    }

    if (!this.#save(nextData)) return false;
    this.data = nextData;
    this.#emitCurrencyChange('currency-exchanged', {
      coins: reward.coins - cost.coins,
      diamonds: reward.diamonds - cost.diamonds
    }, { cost: { ...cost }, reward: { ...reward } });
    return true;
  }

  #publishCurrencyChange(type, amounts, extra = {}) {
    this.#save();
    this.#emitCurrencyChange(type, amounts, extra);
  }

  #emitCurrencyChange(type, amounts, extra = {}) {
    this.events.emit('change', {
      type,
      ...extra,
      amounts: { ...amounts },
      selectedCarId: this.selectedCarId,
      coins: this.coins,
      diamonds: this.diamonds,
      score: this.score
    });
  }

  #save(data = this.data) {
    try {
      return this.storage.write(CONFIG.storageKey, JSON.stringify(data)) !== false;
    } catch {
      return false;
    }
  }
}
