/**
 * Season resolver mapped to calendar dates, with manual override support.
 * December automatically switches to the cozy Christmas-decorated house!
 */
export class SeasonSystem {
  constructor(bus, registry, timeSystem) {
    this.bus = bus;
    this.registry = registry;
    this.timeSystem = timeSystem;
    this.currentId = this.resolveSeasonForMonth(timeSystem.month);
    this.manualOverride = false;

    bus.on('date:changed', ({ month }) => {
      if (!this.manualOverride) {
        this.setSeason(this.resolveSeasonForMonth(month), false);
      }
    });
  }

  resolveSeasonForMonth(month) {
    // Check registered seasons for matching months (December Christmas takes priority)
    const seasons = this.registry.listSeasons();
    const special = seasons.find((s) => s.priority && s.months.includes(month));
    if (special) return special.id;
    const match = seasons.find((s) => s.months.includes(month));
    return match ? match.id : 'december-christmas';
  }

  getCurrent() {
    return this.registry.getSeason(this.currentId) || this.registry.listSeasons()[0];
  }

  setSeason(seasonId, isManual = true) {
    if (!this.registry.getSeason(seasonId)) return;
    if (this.currentId === seasonId && isManual === this.manualOverride) return;
    this.currentId = seasonId;
    this.manualOverride = isManual;
    this.bus.emit('season:changed', this.getCurrent());
  }

  list() {
    return this.registry.listSeasons();
  }
}
