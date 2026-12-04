import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/** AVIF and WebP versions of a photo at each width, never wider than the source. */
export async function responsiveSources(src: ImageMetadata, widths: number[], quality?: number) {
  const capped = [...new Set(widths.map((w) => Math.min(w, src.width)))].sort((a, b) => a - b);
  const largest = capped[capped.length - 1];
  const [avif, webp] = await Promise.all([
    getImage({ src, width: largest, widths: capped, format: 'avif', quality }),
    getImage({ src, width: largest, widths: capped, format: 'webp', quality }),
  ]);
  return { avif, webp };
}

/** The hero photo's sizes, shared by the page and by the preload link in the head. */
export const HERO = {
  widths: [480, 640, 960],
  // Beside the text from 768px (a little over half the container), most of the width below.
  sizes: '(min-width: 1280px) 590px, (min-width: 768px) 48vw, 80vw',
};
