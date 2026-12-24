import { springSeason } from './spring.js';
import { summerSeason } from './summer.js';
import { autumnSeason } from './autumn.js';
import { winterSeason } from './winter.js';
import { decemberChristmasSeason } from './decemberChristmas.js';

export function registerDefaultSeasons(registry) {
  registry
    .registerSeason(springSeason)
    .registerSeason(summerSeason)
    .registerSeason(autumnSeason)
    .registerSeason(winterSeason)
    .registerSeason(decemberChristmasSeason);
}
