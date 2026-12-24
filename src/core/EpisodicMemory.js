/**
 * Short-term & long-term episodic memory for Stella & Luna.
 * Remembers recent moments (bites, make-ups, dinners, fireworks, drawings) so
 * behaviors react naturally over time and never repeat the same evening venue twice.
 */
export class EpisodicMemory {
  constructor(memoryStore, timeSystem = null) {
    this.store = memoryStore;
    this.timeSystem = timeSystem;
    if (!this.store.data.episodes) this.store.data.episodes = [];
    if (!this.store.data.longTerm) {
      this.store.data.longTerm = {
        lastDinnerVenue: null,
        totalBites: 0,
        totalMakeUps: 0,
        visitedRooms: {},
      };
    }
  }

  remember(type, label, meta = {}) {
    const entry = {
      type,
      label,
      meta,
      ts: Date.now(),
      gameTime: this.timeSystem ? this.timeSystem.getFormattedTime() : null,
    };
    this.store.data.episodes.unshift(entry);
    if (this.store.data.episodes.length > 24) {
      this.store.data.episodes.length = 24;
    }

    const lt = this.store.data.longTerm;
    if (type === 'bite') lt.totalBites = (lt.totalBites || 0) + 1;
    if (type === 'makeUp') lt.totalMakeUps = (lt.totalMakeUps || 0) + 1;
    if (type === 'dinner' && meta.venue) lt.lastDinnerVenue = meta.venue;
    if (type === 'visitRoom' && meta.room) {
      lt.visitedRooms[meta.room] = (lt.visitedRooms[meta.room] || 0) + 1;
    }
    return entry;
  }

  getLast(type) {
    return this.store.data.episodes.find((e) => e.type === type) || null;
  }

  hasRecent(type, withinSeconds = 45) {
    const last = this.getLast(type);
    if (!last) return false;
    return (Date.now() - last.ts) / 1000 <= withinSeconds;
  }

  wasLastDinner(venueId) {
    return this.store.data.longTerm?.lastDinnerVenue === venueId;
  }

  getRecentList(limit = 4) {
    return this.store.data.episodes.slice(0, limit).map((e) => {
      if (e.gameTime) return { ...e, time: e.gameTime };
      const d = new Date(e.ts);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return { ...e, time: `${hh}:${mm}` };
    });
  }
}
