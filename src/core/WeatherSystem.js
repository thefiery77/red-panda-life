/**
 * Dynamic weather system: 'clear' | 'rain' | 'wind' | 'fog'.
 * Supports 'auto' (shifts softly by hour & season) or manual selection.
 * Automatically notifies the engine so Stella & Luna stay cozy indoors when it rains!
 */
export class WeatherSystem {
  constructor(bus, timeSystem, seasonSystem) {
    this.bus = bus;
    this.timeSystem = timeSystem;
    this.seasonSystem = seasonSystem;
    this.mode = 'auto'; // 'auto' | 'clear' | 'rain' | 'wind' | 'fog'
    this.current = 'clear';
    this._timer = 28;
    this._computeAuto();
  }

  _computeAuto() {
    const h = this.timeSystem.hour;
    const season = this.seasonSystem.getCurrent();
    if (h >= 6 && h < 8.8) {
      this.current = 'fog';
      return;
    }
    if (season.id === 'autumn' && Math.random() < 0.45) {
      this.current = 'rain';
      return;
    }
    if (season.id === 'spring' && Math.random() < 0.28) {
      this.current = 'rain';
      return;
    }
    if (Math.random() < 0.22) {
      this.current = 'wind';
      return;
    }
    this.current = 'clear';
  }

  setMode(mode) {
    this.mode = mode;
    const prev = this.current;
    if (mode === 'auto') {
      this._computeAuto();
    } else {
      this.current = mode;
    }
    if (prev !== this.current) {
      this.bus.emit('weather:changed', { current: this.current, mode: this.mode });
    } else {
      this.bus.emit('weather:changed', { current: this.current, mode: this.mode });
    }
  }

  isRaining() {
    return this.current === 'rain';
  }

  getLabelIt() {
    const map = {
      clear: 'Sereno',
      rain: 'Pioggia leggera',
      wind: 'Vento',
      fog: 'Nebbia',
    };
    return map[this.current] || 'Sereno';
  }

  update(dt) {
    if (this.mode !== 'auto') return;
    this._timer -= dt;
    if (this._timer <= 0) {
      this._timer = 45 + Math.random() * 35;
      const prev = this.current;
      this._computeAuto();
      if (prev !== this.current) {
        this.bus.emit('weather:changed', { current: this.current, mode: this.mode });
      }
    }
  }
}
