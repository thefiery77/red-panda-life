import { PALETTE } from '../art/palette.js';

/**
 * Minimalist hand-drawn sketchbook corner HUD in Italian.
 * Keeps the watercolor world completely unobstructed while giving gentle controls:
 *  - Top-left: current season & activity note (plus subtle day/night clock)
 *  - Top-right: mute toggle & collapsible Settings/Seasons/Time drawer
 *  - Bottom-center: soft gentle interaction bar (Accarezza, Bocconcino, Bacino, Coccole, Gioco)
 */
export class Hud {
  constructor(root, { bus, seasonSystem, timeSystem, weatherSystem, calendarEvents, interactions, audio, setRoomOverride }) {
    this.root = root;
    this.bus = bus;
    this.seasonSystem = seasonSystem;
    this.timeSystem = timeSystem;
    this.weatherSystem = weatherSystem;
    this.calendarEvents = calendarEvents;
    this.interactions = interactions;
    this.audio = audio;
    this.setRoomOverride = setRoomOverride;
    this._panelOpen = false;
    this._toastTimer = null;

    this._render();
    this._bindEvents();
  }

  _render() {
    const seasons = this.seasonSystem.list();
    const current = this.seasonSystem.getCurrent();
    const snap = this.timeSystem.getSnapshot();

    this.root.innerHTML = `
      <div class="page-fade" id="page-fade"></div>
      <div class="hud-top-left">
        <div class="sketch-chip status-chip">
          <span class="season-icon" id="hud-season-icon">${current.icon}</span>
          <div class="status-text">
            <div class="season-title" id="hud-season-label">${current.label}</div>
            <div class="activity-label" id="hud-activity-label">Si stanno coccolando…</div>
            <div class="event-banner hidden" id="hud-event-banner"></div>
          </div>
          <span class="clock-badge" id="hud-clock">${snap.formatted}</span>
        </div>
      </div>

      <div class="hud-top-right">
        <button class="sketch-btn icon-btn" id="btn-audio" title="Suoni">🔊</button>
        <button class="sketch-btn icon-btn" id="btn-menu" title="Stagioni e Tempo">☰</button>
      </div>

      <div class="sketch-drawer hidden" id="hud-drawer">
        <div class="drawer-section">
          <div class="drawer-heading">Luogo</div>
          <div class="season-grid" id="room-buttons">
            <button class="sketch-pill active" data-room="auto">🕒 Auto</button>
            <button class="sketch-pill" data-room="christmas-house">🎄 Casa</button>
            <button class="sketch-pill" data-room="kitchen">☕ Cucina</button>
            <button class="sketch-pill" data-room="orchard-garden">🍎 Frutteto</button>
            <button class="sketch-pill" data-room="onsen">♨️ Onsen</button>
            <button class="sketch-pill" data-room="veranda">🌅 Veranda</button>
            <button class="sketch-pill" data-room="city">🌉 Città</button>
            <button class="sketch-pill" data-room="pizzeria">🍕 Pizzeria</button>
            <button class="sketch-pill" data-room="burgeria">🍔 Hamburgeria</button>
            <button class="sketch-pill" data-room="sushi">🍣 Sushi</button>
            <button class="sketch-pill" data-room="bedroom">🛏️ Camera</button>
            <button class="sketch-pill" data-room="outdoor">🌸 Prato</button>
          </div>
        </div>

        <div class="drawer-section">
          <div class="drawer-heading">Meteo <span id="drawer-weather">${this.weatherSystem ? this.weatherSystem.getLabelIt() : 'Sereno'}</span></div>
          <div class="season-grid" id="weather-buttons">
            <button class="sketch-pill active" data-weather="auto">Auto</button>
            <button class="sketch-pill" data-weather="clear">☀️ Sole</button>
            <button class="sketch-pill" data-weather="rain">🌧️ Pioggia</button>
            <button class="sketch-pill" data-weather="wind">🍃 Vento</button>
            <button class="sketch-pill" data-weather="fog">🌫️ Nebbia</button>
          </div>
        </div>

        <div class="drawer-section">
          <div class="drawer-heading">Stagione</div>
          <div class="season-grid" id="season-buttons">
            ${seasons
              .map(
                (s) => `
                <button class="sketch-pill ${s.id === current.id ? 'active' : ''}" data-season="${s.id}">
                  <span>${s.icon}</span> ${s.label}
                </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="drawer-section">
          <div class="drawer-heading">
            Ciclo Giorno / Notte <span id="drawer-phase">${snap.phaseLabel}</span>
          </div>
          <div class="mode-row">
            <button class="sketch-pill ${snap.mode === 'realtime' ? 'active' : ''}" data-time-mode="realtime">Reale</button>
            <button class="sketch-pill ${snap.mode === 'cycle' ? 'active' : ''}" data-time-mode="cycle">Ciclo</button>
            <button class="sketch-pill ${snap.mode === 'manual' ? 'active' : ''}" data-time-mode="manual">Manuale</button>
            <input type="time" id="time-custom" class="sketch-time-input" value="${snap.formatted}" title="Inserisci un orario personalizzato" />
          </div>
          <div class="date-row">
            <input type="number" id="date-day" class="sketch-date-day" min="1" max="31" value="${snap.day}" title="Giorno" />
            <select id="date-month" class="sketch-date-month" title="Mese">
              ${['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre']
                .map((mName, idx) => `<option value="${idx + 1}" ${idx + 1 === snap.month ? 'selected' : ''}>${mName}</option>`)
                .join('')}
            </select>
            <button class="sketch-pill" id="btn-today" title="Torna alla data e ora di oggi">Oggi</button>
          </div>
          <input type="range" id="time-slider" min="0" max="24" step="0.1" value="${snap.hour.toFixed(1)}" />
        </div>

        <div class="drawer-section" id="memory-section">
          <div class="drawer-heading">
            Stella & Luna <span id="hud-bond">🧡 Legame 28%</span>
          </div>
          <div id="panda-cards" class="panda-cards"></div>
          <div id="memory-stats" class="memory-stats"></div>
          <div id="episodic-log" class="episodic-log"></div>
        </div>

        <div class="drawer-tip">
          Stella & Luna vivono seguendo l'ora reale (di sera dormono in camera). Clicca sugli alberi del frutteto, sulla TV, sull'albero di Natale o sull'abat-jour!
        </div>
      </div>

      <div class="hud-toast hidden" id="hud-toast"></div>

      <div class="hud-bottom">
        <div class="sketch-toolbar">
          <button class="tool-btn active" data-tool="pet" title="Accarezza i panda o tocca gli oggetti">
            <span>✋</span><small>Carezza</small>
          </button>
          <button class="tool-btn" data-tool="snack" title="Clicca nel mondo per lanciare un bocconcino">
            <span>🍎</span><small>Spuntino</small>
          </button>
          <button class="tool-btn" id="btn-kiss" title="Invitali a darsi un bacino">
            <span>💋</span><small>Bacino</small>
          </button>
          <button class="tool-btn" id="btn-cuddle" title="Momento coccole">
            <span>🧡</span><small>Coccole</small>
          </button>
          <button class="tool-btn" id="btn-play" title="Chiama i panda a giocare">
            <span>✨</span><small>Gioca</small>
          </button>
        </div>
      </div>
    `;

    this.root.style.setProperty('--ink', PALETTE.ink);
    this.root.style.setProperty('--paper', PALETTE.paperLight);
  }

  _bindEvents() {
    const drawer = this.root.querySelector('#hud-drawer');
    const menuBtn = this.root.querySelector('#btn-menu');
    const audioBtn = this.root.querySelector('#btn-audio');
    const timeSlider = this.root.querySelector('#time-slider');
    const timeCustom = this.root.querySelector('#time-custom');
    const dateDay = this.root.querySelector('#date-day');
    const dateMonth = this.root.querySelector('#date-month');

    const applyCustomDate = () => {
      if (!dateDay || !dateMonth) return;
      const d = Math.max(1, Math.min(31, parseInt(dateDay.value, 10) || 1));
      const m = Math.max(1, Math.min(12, parseInt(dateMonth.value, 10) || 1));
      dateDay.value = String(d);
      this.seasonSystem.manualOverride = false;
      this.timeSystem.setDate(m, d);
      this.audio.playClickSoft();
    };
    if (dateDay) dateDay.addEventListener('change', applyCustomDate);
    if (dateMonth) dateMonth.addEventListener('change', applyCustomDate);

    const todayBtn = this.root.querySelector('#btn-today');
    if (todayBtn) {
      todayBtn.addEventListener('click', () => {
        const now = new Date();
        const m = now.getMonth() + 1;
        const d = now.getDate();
        if (dateDay) dateDay.value = String(d);
        if (dateMonth) dateMonth.value = String(m);
        this.seasonSystem.manualOverride = false;
        this.timeSystem.setDate(m, d);
        this.timeSystem.setMode('realtime');
        this._syncTimeModeButtons('realtime');
        if (timeCustom) timeCustom.value = this.timeSystem.getFormattedTime();
        if (timeSlider) timeSlider.value = this.timeSystem.hour.toFixed(1);
        this.audio.playClickSoft();
        this.showToast('Tornati a oggi! 📅');
      });
    }

    menuBtn.addEventListener('click', () => {
      this._panelOpen = !this._panelOpen;
      drawer.classList.toggle('hidden', !this._panelOpen);
      this.audio.playClickSoft();
    });

    audioBtn.addEventListener('click', () => {
      const nextMuted = !this.audio.muted;
      this.audio.setMuted(nextMuted);
      audioBtn.textContent = nextMuted ? '🔇' : '🔊';
    });

    this.root.querySelectorAll('[data-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.setRoomOverride) this.setRoomOverride(btn.dataset.room);
        this.root.querySelectorAll('[data-room]').forEach((b) => {
          b.classList.toggle('active', b.dataset.room === btn.dataset.room);
        });
        this.audio.playClickSoft();
      });
    });

    this.root.querySelectorAll('[data-weather]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.weatherSystem) this.weatherSystem.setMode(btn.dataset.weather);
        this.root.querySelectorAll('[data-weather]').forEach((b) => {
          b.classList.toggle('active', b.dataset.weather === btn.dataset.weather);
        });
        const wl = this.root.querySelector('#drawer-weather');
        if (wl && this.weatherSystem) wl.textContent = this.weatherSystem.getLabelIt();
        this.audio.playClickSoft();
      });
    });

    this.root.querySelectorAll('[data-season]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.seasonSystem.setSeason(btn.dataset.season, true);
        this.audio.playClickSoft();
      });
    });

    this.root.querySelectorAll('[data-time-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.timeMode === 'realtime') {
          this.seasonSystem.manualOverride = false;
        }
        this.timeSystem.setMode(btn.dataset.timeMode);
        if (btn.dataset.timeMode === 'realtime') {
          if (dateDay) dateDay.value = String(this.timeSystem.day);
          if (dateMonth) dateMonth.value = String(this.timeSystem.month);
          if (timeCustom) timeCustom.value = this.timeSystem.getFormattedTime();
          if (timeSlider) timeSlider.value = this.timeSystem.hour.toFixed(1);
        }
        this._syncTimeModeButtons(btn.dataset.timeMode);
        this.audio.playClickSoft();
      });
    });

    timeSlider.addEventListener('input', () => {
      this.timeSystem.setMode('manual');
      this._syncTimeModeButtons('manual');
      this.timeSystem.setHour(parseFloat(timeSlider.value));
      if (timeCustom) timeCustom.value = this.timeSystem.getFormattedTime();
    });

    if (timeCustom) {
      timeCustom.addEventListener('input', () => {
        if (!timeCustom.value) return;
        const [hh, mm] = timeCustom.value.split(':').map(Number);
        if (Number.isNaN(hh) || Number.isNaN(mm)) return;
        this.timeSystem.setMode('manual');
        this._syncTimeModeButtons('manual');
        const hour = hh + mm / 60;
        this.timeSystem.setHour(hour);
        timeSlider.value = hour.toFixed(2);
      });
    }

    this.root.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.interactions.setTool(btn.dataset.tool);
        this.audio.playClickSoft();
      });
    });

    this.root.querySelector('#btn-kiss').addEventListener('click', () => this.interactions.triggerKiss());
    this.root.querySelector('#btn-cuddle').addEventListener('click', () => this.interactions.triggerCuddle());
    this.root.querySelector('#btn-play').addEventListener('click', () => this.interactions.triggerPlay());

    this.bus.on('tool:changed', (toolId) => {
      this.root.querySelectorAll('[data-tool]').forEach((b) => {
        b.classList.toggle('active', b.dataset.tool === toolId);
      });
    });

    this.bus.on('date:changed', ({ month, day }) => {
      if (dateDay && document.activeElement !== dateDay) dateDay.value = String(day);
      if (dateMonth && document.activeElement !== dateMonth) dateMonth.value = String(month);
    });

    this.bus.on('season:changed', (season) => {
      this.root.querySelector('#hud-season-icon').textContent = season.icon;
      this.root.querySelector('#hud-season-label').textContent = season.label;
      this.root.querySelectorAll('[data-season]').forEach((b) => {
        b.classList.toggle('active', b.dataset.season === season.id);
      });
    });

    this.bus.on('activity:changed', ({ label }) => {
      const el = this.root.querySelector('#hud-activity-label');
      if (el) el.textContent = label;
    });

    this.bus.on('toast', (msg) => this.showToast(msg));
    this.bus.on('memory:updated', (payload) => this._renderMemory(payload));
  }

  _renderMemory({ bond, relationship, stats, episodes, pandas }) {
    const bondEl = this.root.querySelector('#hud-bond');
    if (bondEl) {
      const relText = relationship ? `${relationship.icon} ${relationship.label} · ` : '';
      bondEl.textContent = `${relText}🧡 ${bond}%`;
    }

    const cards = this.root.querySelector('#panda-cards');
    if (cards && pandas) {
      cards.innerHTML = pandas
        .map((p) => {
          const bar = (label, val, col) => `
            <div class="need-row">
              <span>${label}</span>
              <div class="need-track"><div class="need-fill" style="width:${Math.round(val)}%;background:${col}"></div></div>
            </div>`;
          return `
            <div class="panda-card">
              <div class="panda-card-head">
                <strong>${p.name} ${p.gender}</strong>
                <span class="mood-pill">${p.mood.icon} ${p.mood.label}</span>
              </div>
              <div class="panda-act">${p.activity || ''}</div>
              ${bar('Energia', p.needs.energy, '#8ea867')}
              ${bar('Fame', p.needs.hunger, '#df6027')}
              ${bar('Affetto', p.needs.affection, '#e46a64')}
              ${bar('Svago', p.needs.fun, '#6e97b8')}
            </div>`;
        })
        .join('');
    }

    const statsEl = this.root.querySelector('#memory-stats');
    if (statsEl && stats) {
      statsEl.textContent = `💋 ${stats.kisses} · ✋ ${stats.pets} · 🎮 ${stats.games} · 📖 ${stats.books} · ✏️ ${stats.drawings}`;
    }

    const logEl = this.root.querySelector('#episodic-log');
    if (logEl && Array.isArray(episodes)) {
      const meaningful = episodes.filter((e) => e.type !== 'visitRoom');
      logEl.innerHTML = meaningful.length > 0
        ? `<div class="ep-title">Ricordi recenti</div>` + meaningful.map((e) => `<div class="ep-item"><span>${e.time}</span> ${e.label}</div>`).join('')
        : '';
    }
  }

  _syncTimeModeButtons(mode) {
    this.root.querySelectorAll('[data-time-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.timeMode === mode);
    });
  }

  showToast(msg) {
    const el = this.root.querySelector('#hud-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.add('hidden'), 1800);
  }

  update(timeSnap) {
    const clock = this.root.querySelector('#hud-clock');
    if (clock) clock.textContent = timeSnap.formatted;
    const phase = this.root.querySelector('#drawer-phase');
    if (phase) phase.textContent = timeSnap.phaseLabel;
    const slider = this.root.querySelector('#time-slider');
    if (slider && timeSnap.mode !== 'manual') {
      slider.value = timeSnap.hour.toFixed(1);
    }
    const timeCustom = this.root.querySelector('#time-custom');
    if (timeCustom && timeSnap.mode !== 'manual' && document.activeElement !== timeCustom) {
      timeCustom.value = timeSnap.formatted;
    }
    const bannerEl = this.root.querySelector('#hud-event-banner');
    if (bannerEl && this.calendarEvents) {
      const banner = this.calendarEvents.getPrimaryBanner();
      if (banner) {
        bannerEl.textContent = banner;
        bannerEl.classList.remove('hidden');
      } else {
        bannerEl.classList.add('hidden');
      }
    }
  }
}
