import { DEPLOY_ENV } from 'astro:env/server';
import heroEveryday from '../assets/photos/hero-classic-trio.png';
import { settings } from '../content/settings';
import christmas from './christmas/season';
import cny from './cny/season';
import sharedCss from './season.css?inline';
import type { Season } from './types';

/** Every season the site knows. To add one, copy a season's folder (see README.md here). */
const SEASONS: Season[] = [christmas, cny];

/**
 * The season this build shows: `season` on cakeonstick.com, `devSeason` on the dev site and
 * on this computer, so the next season can be tried on dev while the live site stays as it is.
 */
const wanted = DEPLOY_ENV === 'production' ? settings.season : settings.devSeason;
const found = SEASONS.find((s) => s.name === wanted);
if (wanted !== 'none' && !found) {
  throw new Error(
    `src/content/settings.ts asks for the season "${wanted}", but there is none by that name ` +
      `(there are: ${SEASONS.map((s) => s.name).join(', ')}, or 'none').`,
  );
}

/** The season that is on, or null for the everyday site. */
export const season: Season | null = found ?? null;
/** The season's styles (the shared ones, then its own), put in the page only while it is on. */
export const seasonCss = season ? sharedCss + season.css : '';
/** The hero photo: the season's, or the classic set on white. */
export const heroPhoto = season?.hero ?? heroEveryday;
