import { DEFAULT_ACTIVITIES } from './definitions.js';

export function registerDefaultActivities(registry) {
  DEFAULT_ACTIVITIES.forEach((a) => registry.registerActivity(a));
}
