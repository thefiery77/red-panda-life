/**
 * Calendar & Special Daily/Monthly Events for Stella & Luna:
 *  - Dec 31 / Jan 1: Capodanno (watercolor fireworks!)
 *  - Oct 31: Halloween (glowing pumpkins & cozy magic!)
 *  - Oct 24: Compleanno di Luna ♂
 *  - Sep 15: Compleanno di Stella ♀
 *  - Apr 25: Anniversario di Stella & Luna
 *  - 25th of every month: Regalo / sorpresa mensile
 *  - 11:11 every day: Special wish & kiss event!
 */
export class CalendarEvents {
  constructor(bus, timeSystem) {
    this.bus = bus;
    this.timeSystem = timeSystem;
    this._in1111Minute = false;
    this._lastMonthlyGiftKey = null;
    this._lastSpecialDayKey = null;
  }

  getActiveEvents() {
    const m = this.timeSystem.month;
    const d = this.timeSystem.day;
    const events = [];

    if ((m === 12 && d === 31) || (m === 1 && d === 1)) {
      events.push({ id: 'new-year', label: 'Capodanno 🎆', fireworks: true });
    }
    if (m === 10 && d === 31) {
      events.push({ id: 'halloween', label: 'Halloween 🎃', pumpkins: true });
    }
    if (m === 10 && d === 24) {
      events.push({ id: 'luna-birthday', label: 'Compleanno di Luna 🎂', celebrate: true });
    }
    if (m === 9 && d === 15) {
      events.push({ id: 'stella-birthday', label: 'Compleanno di Stella 🎂', celebrate: true });
    }
    if (m === 4 && d === 25) {
      events.push({ id: 'anniversary', label: 'Anniversario di Stella & Luna 💕', celebrate: true });
    }
    if (m === 12 && d === 25) {
      events.push({ id: 'christmas', label: 'Buon Natale & Mesiversario! 🎄🎁💕', celebrate: true });
    }
    if (d === 25 && m !== 4 && m !== 12) {
      events.push({ id: 'monthly-gift', label: 'Mesiversario · Sorpresa del 25! 🎁', gift: true });
    }
    return events;
  }

  getPrimaryBanner() {
    const events = this.getActiveEvents();
    return events.length > 0 ? events[0].label : null;
  }

  hasFireworks() {
    return this.getActiveEvents().some((e) => e.fireworks);
  }

  hasPumpkins() {
    return this.getActiveEvents().some((e) => e.pumpkins);
  }

  isBirthday() {
    return this.getActiveEvents().some((e) => e.id === 'stella-birthday' || e.id === 'luna-birthday');
  }

  update() {
    const m = this.timeSystem.month;
    const d = this.timeSystem.day;
    const dayKey = `${m}-${d}`;
    const totalMins = Math.round(((this.timeSystem.hour % 24) + 24) % 24 * 60) % (24 * 60);
    const hh = Math.floor(totalMins / 60);
    const mm = totalMins % 60;

    // 11:11 special daily wish & kiss! Starts right at 11:11, ends at 11:12 (or when leaving 11:11).
    const isNow1111 = hh === 11 && mm === 11;
    if (isNow1111 && !this._in1111Minute) {
      this._in1111Minute = true;
      this.bus.emit('event:1111:start', { label: '11:11 ✨ Si danno un bacino speciale!' });
    } else if (!isNow1111 && this._in1111Minute) {
      this._in1111Minute = false;
      this.bus.emit('event:1111:end', { hh, mm });
    }

    // 25th of every month surprise gift / mesiversario (Dec 25 & Apr 25 have their own special celebrations)!
    if (d === 25 && m !== 4 && m !== 12 && this._lastMonthlyGiftKey !== dayKey) {
      this._lastMonthlyGiftKey = dayKey;
      this.bus.emit('event:monthlyGift', { label: 'È il 25! Buon mesiversario a Stella & Luna 🎁💕' });
    }

    // Special calendar day greeting (birthdays / anniversary / Halloween / New Year)
    if (this._lastSpecialDayKey !== dayKey) {
      const ev = this.getActiveEvents().find((e) => e.celebrate || e.fireworks || e.pumpkins);
      if (ev) {
        this._lastSpecialDayKey = dayKey;
        this.bus.emit('event:specialDay', ev);
      }
    }
  }
}
