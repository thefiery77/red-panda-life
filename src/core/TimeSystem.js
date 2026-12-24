/**
 * Time & Day/Night cycle system.
 * Supports real clock time, gentle fast-forward cycle, and manual hour scrubbing.
 */
export class TimeSystem {
  constructor(bus) {
    this.bus = bus;
    const now = new Date();
    this.hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    this.month = now.getMonth() + 1; // 1..12
    this.day = now.getDate();
    this.mode = 'realtime'; // Follows real clock time by default! ('realtime' | 'cycle' | 'manual')
    // In cycle mode, 1 full 24h day takes ~160 seconds (~0.15h per second)
    this.cycleSpeedHoursPerSec = 0.15;
    this._lastPhase = this.getPhase();
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'realtime') {
      const now = new Date();
      this.hour = now.getHours() + now.getMinutes() / 60;
      this.month = now.getMonth() + 1;
      this.day = now.getDate();
      this.bus.emit('date:changed', { month: this.month, day: this.day });
    }
    this.bus.emit('time:modeChanged', { mode, hour: this.hour });
  }

  setHour(hour) {
    this.hour = ((hour % 24) + 24) % 24;
    const phase = this.getPhase();
    if (phase !== this._lastPhase) {
      this._lastPhase = phase;
      this.bus.emit('time:phaseChanged', phase);
    }
    this.bus.emit('time:updated', this.getSnapshot());
  }

  setDate(month, day = 15) {
    this.month = month;
    this.day = day;
    this.bus.emit('date:changed', { month, day });
  }

  _advanceOneDay() {
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    this.day += 1;
    const maxDay = daysInMonth[(this.month - 1) % 12] || 30;
    if (this.day > maxDay) {
      this.day = 1;
      this.month = (this.month % 12) + 1;
    }
    this.bus.emit('date:changed', { month: this.month, day: this.day });
  }

  update(dt) {
    if (this.mode === 'realtime') {
      const now = new Date();
      this.hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    } else if (this.mode === 'cycle') {
      const nextHour = this.hour + dt * this.cycleSpeedHoursPerSec;
      if (nextHour >= 24) {
        this.hour = nextHour % 24;
        this._advanceOneDay();
      } else {
        this.hour = nextHour;
      }
    }

    const phase = this.getPhase();
    if (phase !== this._lastPhase) {
      this._lastPhase = phase;
      this.bus.emit('time:phaseChanged', phase);
    }
  }

  isBedtime() {
    return this.hour >= 21.5 || this.hour < 6.5;
  }

  getPhase() {
    const h = this.hour;
    if (h >= 5.5 && h < 8.5) return 'dawn';
    if (h >= 8.5 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }

  getPhaseLabelIt() {
    const map = {
      dawn: 'Alba',
      day: 'Giorno',
      dusk: 'Tramonto',
      night: 'Notte',
    };
    return map[this.getPhase()] || 'Giorno';
  }

  /**
   * 0 = deep night, 1 = bright midday. Smooth curve for lighting/sky tinting.
   */
  getDaylight() {
    const h = this.hour;
    if (h >= 9 && h <= 16.5) return 1;
    if (h >= 20.5 || h <= 5) return 0;
    if (h > 5 && h < 9) return (h - 5) / 4;
    return 1 - (h - 16.5) / 4;
  }

  /**
   * 0..1 sunset/dawn warmth factor.
   */
  getWarmth() {
    const h = this.hour;
    const dawnDist = Math.abs(h - 7.0);
    const duskDist = Math.abs(h - 18.2);
    const d = Math.min(dawnDist, duskDist);
    return Math.max(0, 1 - d / 2.2);
  }

  getFormattedTime() {
    const totalMins = Math.round(((this.hour % 24) + 24) % 24 * 60) % (24 * 60);
    const hh = Math.floor(totalMins / 60);
    const mm = totalMins % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  getSnapshot() {
    return {
      hour: this.hour,
      month: this.month,
      day: this.day,
      phase: this.getPhase(),
      phaseLabel: this.getPhaseLabelIt(),
      daylight: this.getDaylight(),
      warmth: this.getWarmth(),
      formatted: this.getFormattedTime(),
      mode: this.mode,
    };
  }
}
