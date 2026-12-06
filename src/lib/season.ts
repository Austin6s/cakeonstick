import type { ImageMetadata } from 'astro';
import heroChristmas from '../assets/photos/hero-christmas.png';
import heroClassic from '../assets/photos/hero-classic-trio.png';
import { settings } from '../content/settings';
import christmasCss from '../styles/season-christmas.css?inline';

/**
 * What a season changes, switched by `season` in src/content/settings.ts:
 *  - the look: its stylesheet, put in the page only while the season is on;
 *  - the set it promotes: in the bar across the top, in the hero, and marked in the shop;
 *  - the hero photo: a picture of that set, framed by the season's stylesheet (the everyday
 *    hero is the classic set on white, with no frame). It is a tall picture, so the
 *    stylesheet also limits its height.
 * Its words are the `holiday…` texts in the content files.
 */
interface Season {
  name: string;
  /** The id of the gift set the season promotes. */
  featuredSet: string;
  hero: ImageMetadata;
  css: string;
}
const SEASONS: Record<string, Season> = {
  christmas: { name: 'christmas', featuredSet: 'set-christmas', hero: heroChristmas, css: christmasCss },
};

/** The season that is on, or null for the everyday site. */
export const season: Season | null = SEASONS[settings.season] ?? null;
/** The hero photo, and the set it shows (for its alt text). */
export const heroPhoto = season?.hero ?? heroClassic;
export const heroSetId = season?.featuredSet ?? 'set-classic';
