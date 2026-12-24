/**
 * Persistent memory store backed by localStorage.
 * Remembers Stella & Luna's needs, bond level, favorite habits, and last visit.
 */
const STORAGE_KEY = 'red-panda-life-memory-v1';

export class MemoryStore {
  constructor() {
    this.data = this._load();
  }

  _defaultState() {
    return {
      version: 1,
      lastVisit: Date.now(),
      bond: 28, // 0..100 shared bond
      stats: {
        pets: 0,
        kisses: 0,
        snacks: 0,
        games: 0,
        books: 0,
        drawings: 0,
        fruitHarvested: 2,
        bakedTreats: 0,
      },
      episodes: [],
      longTerm: {
        lastDinnerVenue: null,
        totalBites: 0,
        totalMakeUps: 0,
        visitedRooms: {},
      },
      pandas: {
        stella: {
          needs: { energy: 78, hunger: 72, affection: 82, fun: 68, comfort: 86 },
          lastActivity: 'cuddle',
        },
        luna: {
          needs: { energy: 84, hunger: 74, affection: 76, fun: 80, comfort: 78 },
          lastActivity: 'gaming',
        },
      },
    };
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this._defaultState();
      const parsed = JSON.parse(raw);
      const base = this._defaultState();
      return {
        ...base,
        ...parsed,
        stats: { ...base.stats, ...(parsed.stats || {}) },
        pandas: {
          stella: {
            ...base.pandas.stella,
            ...(parsed.pandas?.stella || {}),
            needs: { ...base.pandas.stella.needs, ...(parsed.pandas?.stella?.needs || {}) },
          },
          luna: {
            ...base.pandas.luna,
            ...(parsed.pandas?.luna || {}),
            needs: { ...base.pandas.luna.needs, ...(parsed.pandas?.luna?.needs || {}) },
          },
        },
      };
    } catch {
      return this._defaultState();
    }
  }

  getElapsedMinutesSinceLastVisit() {
    const ms = Math.max(0, Date.now() - (this.data.lastVisit || Date.now()));
    return ms / 60000;
  }

  save() {
    try {
      this.data.lastVisit = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  incrementStat(key, amount = 1) {
    if (this.data.stats[key] === undefined) this.data.stats[key] = 0;
    this.data.stats[key] += amount;
  }

  addBond(amount) {
    this.data.bond = Math.max(0, Math.min(100, (this.data.bond || 0) + amount));
  }

  reset() {
    this.data = this._defaultState();
    this.save();
  }
}
