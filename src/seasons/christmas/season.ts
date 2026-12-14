import type { Season } from '../types';
import hero from './hero.png';
import Icon from './Icon.astro';
import css from './style.css?inline';

/** Christmas: evergreen with the brand's coral, snow in the hero, and the Christmas Set. */
const christmas: Season = {
  name: 'christmas',
  featuredSet: 'set-christmas',
  hero,
  icon: Icon,
  drift: true,
  css,
  words: {
    zh: {
      label: '聖誕節',
      bar: '聖誕禮盒登場，節慶限定。',
      barCta: '立即訂購',
      heroBody: '雪人、聖誕樹與麋鹿，裝成一盒禮物。純手工製作，節慶限定。',
      heroCta: '訂購聖誕禮盒',
      heroAlt: '聖誕禮盒',
    },
    en: {
      label: 'Christmas',
      bar: 'The Christmas Set is here for the holidays.',
      barCta: 'Order now',
      heroBody: 'A Snowman, a Christmas Tree and a Reindeer in one gift box. Handmade, and only for the holidays.',
      heroCta: 'Order the Christmas Set',
      heroAlt: 'Christmas Set',
    },
  },
};
export default christmas;
