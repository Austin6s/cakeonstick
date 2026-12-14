import type { Season } from '../types';
import hero from './hero.png';
import Icon from './Icon.astro';
import css from './style.css?inline';

/**
 * Lunar New Year: a DRAFT, on the dev site only. Lucky red and gold, plum blossoms drifting
 * down the hero. There is no New Year set yet, so the buttons lead to the custom-order form;
 * the hero picture is a drawing standing in for a real photo; the words are a first draft.
 */
const cny: Season = {
  name: 'cny',
  hero,
  icon: Icon,
  drift: true,
  css,
  words: {
    zh: {
      label: '農曆新年',
      bar: '新春送禮，歡迎提早預訂。',
      barCta: '立即預訂',
      heroBody: '喜氣紅金，純手工製作。拜年伴手禮，甜甜蜜蜜過新年。',
      heroCta: '預訂新春禮物',
      heroAlt: '新春蛋糕棒示意圖（草稿）',
    },
    en: {
      label: 'Lunar New Year',
      bar: 'Lunar New Year gifts: order early.',
      barCta: 'Order now',
      heroBody: 'Handmade cakesicles in lucky red and gold, made for New Year visits.',
      heroCta: 'Order for New Year',
      heroAlt: 'Draft illustration of Lunar New Year cakesicles',
    },
  },
};
export default cny;
