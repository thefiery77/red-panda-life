/**
 * Central registry so new seasons, scenes, activities, and interaction tools
 * can be plugged in without modifying core engine code.
 */
export class ModuleRegistry {
  constructor() {
    this.seasons = new Map();
    this.scenes = new Map();
    this.activities = new Map();
    this.tools = new Map();
  }

  registerSeason(config) {
    this.seasons.set(config.id, config);
    return this;
  }

  getSeason(id) {
    return this.seasons.get(id);
  }

  listSeasons() {
    return Array.from(this.seasons.values());
  }

  registerScene(id, factory) {
    this.scenes.set(id, factory);
    return this;
  }

  createScene(id, ctx) {
    const factory = this.scenes.get(id);
    if (!factory) {
      throw new Error(`Scene "${id}" is not registered.`);
    }
    return factory(ctx);
  }

  registerActivity(activity) {
    this.activities.set(activity.id, activity);
    return this;
  }

  getActivity(id) {
    return this.activities.get(id);
  }

  listActivities() {
    return Array.from(this.activities.values());
  }

  registerTool(tool) {
    this.tools.set(tool.id, tool);
    return this;
  }

  getTool(id) {
    return this.tools.get(id);
  }

  listTools() {
    return Array.from(this.tools.values());
  }
}
