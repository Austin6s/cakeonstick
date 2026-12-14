import type { ImageMetadata } from 'astro';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import type { Lang } from '../content/types';

/** A season's words, in one language. */
export interface SeasonWords {
  /** What the season is called. Screen readers announce the bar across the top by it. */
  label: string;
  /** The line in the bar across the top. */
  bar: string;
  /** The bar's button. */
  barCta: string;
  /** The hero's paragraph, under "Sweet & Sticky". */
  heroBody: string;
  /** The hero's first button. */
  heroCta: string;
  /** What the hero photo shows, for screen readers. */
  heroAlt: string;
}

/** Everything one season changes. Each season is a folder beside this file (README.md there). */
export interface Season {
  /** Its name in `season` / `devSeason` (src/content/settings.ts) and in its style.css. */
  name: string;
  /**
   * The gift set it promotes, by its id in the content files: the bar and the hero's first
   * button open that set's order dialog, and the shop marks its card. Leave it out when there
   * is no set for the season: the buttons then lead to the custom-order form.
   */
  featuredSet?: string;
  /** The hero photo: a tall picture (about 4:5), with its own background. */
  hero: ImageMetadata;
  /** A hairline drawing: in the bar, and drifting down the hero when `drift` is on. */
  icon: AstroComponentFactory;
  /** Whether the icon drifts down across the hero (snow at Christmas). */
  drift: boolean;
  /** Its stylesheet: its colours, and anything else only this season changes. */
  css: string;
  /** Its words, in both languages. */
  words: Record<Lang, SeasonWords>;
}
