import type { ImageMetadata } from 'astro';
import babyBoy from '../assets/photos/baby-boy-newborn.png';
import babyGirl from '../assets/photos/baby-girl-newborn.png';
import giftBoxClosed from '../assets/photos/gift-box-closed.png';
import giftBoxOpen from '../assets/photos/gift-box-open.png';
import loveSet from '../assets/photos/love-set.png';
import pkgGenderRevealInside from '../assets/photos/pkg-gender-reveal-inside.png';
import pkgGenderRevealPair from '../assets/photos/pkg-gender-reveal-pair.png';
import pkgGenderReveal from '../assets/photos/pkg-gender-reveal.png';
import pkgToyStory from '../assets/photos/pkg-toy-story.png';
import setBirthday from '../assets/photos/set-birthday.png';
import setChristmas from '../assets/photos/set-christmas.png';
import setClassic from '../assets/photos/set-classic.png';
import setFriend from '../assets/photos/set-friend.png';
import setSingleChocolate from '../assets/photos/set-single-chocolate.png';
import setSingleRedVelvet from '../assets/photos/set-single-redvelvet.png';
import setSingleVanilla from '../assets/photos/set-single-vanilla.png';

/**
 * Photos for each gift set and party package, by id, and for the gift box tile at the
 * end of the shop grid. One photo shows as a plain image, several as a carousel, none
 * as the "photo coming soon" state. To add a photo: put the file in src/assets/photos/,
 * import it here and list it under the id.
 */
export const photos: Record<string, ImageMetadata[]> = {
  'set-christmas': [setChristmas],
  'set-classic': [setClassic],
  'set-single': [setSingleChocolate, setSingleVanilla, setSingleRedVelvet],
  'set-birthday': [setBirthday],
  'set-love': [loveSet],
  'set-baby-girl': [babyGirl],
  'set-baby-boy': [babyBoy],
  'set-friend': [setFriend],
  'gift-box': [giftBoxOpen, giftBoxClosed],
  'pkg-toy-story': [pkgToyStory],
  'pkg-birthday': [],
  'pkg-baby-shower': [],
  'pkg-wedding': [],
  'pkg-gender-reveal': [pkgGenderReveal, pkgGenderRevealPair, pkgGenderRevealInside],
};
