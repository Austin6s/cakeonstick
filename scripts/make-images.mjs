// Makes the images that are derived from the brand assets. Run by hand
// (`node scripts/make-images.mjs`) after the logo mark or a hero set's photo changes;
// the results are committed.
//
//   public/favicon-16.png, -32.png, -96.png   the browser-tab icon: the logo mark in black on
//                                             a white tile
//   public/apple-touch-icon.png               the home-screen icon: the mark in white on coral
//   public/og.jpg                             the link-preview image
//   src/assets/photos/hero-classic-trio.png   the hero photo: the classic set, cut close
//   src/assets/photos/hero-christmas-trio.png the hero photo while the Christmas season is on
import sharp from 'sharp';

const mark = 'src/assets/logo/logo-black-icon.png';
const classicSet = 'src/assets/photos/set-classic.png';
const christmasSet = 'src/assets/photos/set-christmas.png';
const coral = { r: 0xff, g: 0x5a, b: 0x56 };
const white = { r: 255, g: 255, b: 255 };
const black = { r: 0x11, g: 0x11, b: 0x11 }; // the logo's own black

// ---------- The logo mark at small sizes ----------
// The mark is a hairline drawing. Shrunk to a tab icon its lines are thinner than a pixel
// and it fades to nothing, so each icon is drawn with lines of a set width instead.
const WORK = 768; // the mark is prepared at this size, then scaled down

/** For every pixel of a WORK x WORK square holding the mark, the distance to its nearest line. */
async function distanceToLines() {
  const lines = await sharp(await sharp(mark).trim().extractChannel('alpha').toBuffer())
    .resize(WORK, WORK, { fit: 'contain', background: '#000' })
    .toColourspace('b-w')
    .raw()
    .toBuffer();
  const d = new Float32Array(WORK * WORK);
  for (let i = 0; i < d.length; i++) d[i] = lines[i] > 127 ? 0 : Infinity;
  // Two sweeps (down-right, then up-left), each taking the shortest way through a neighbour.
  const sweep = (start, end, step) => {
    for (let y = start; y !== end; y += step) {
      for (let x = start; x !== end; x += step) {
        const at = (dx, dy) => {
          const nx = x + dx * step;
          const ny = y + dy * step;
          return nx >= 0 && nx < WORK && ny >= 0 && ny < WORK ? d[ny * WORK + nx] : Infinity;
        };
        const i = y * WORK + x;
        d[i] = Math.min(d[i], at(-1, 0) + 1, at(0, -1) + 1, at(-1, -1) + Math.SQRT2, at(1, -1) + Math.SQRT2);
      }
    }
  };
  sweep(0, WORK, 1);
  sweep(WORK - 1, -1, -1);
  return d;
}
const distance = await distanceToLines();

/** The mark, `size` pixels square, in one colour on transparent, with lines `line` pixels wide. */
async function drawMark(size, line, colour) {
  const half = ((line / size) * WORK) / 2;
  const alpha = Buffer.alloc(WORK * WORK);
  for (let i = 0; i < alpha.length; i++) alpha[i] = Math.max(0, Math.min(255, Math.round((half - distance[i] + 0.5) * 255)));
  const drawn = await sharp({ create: { width: WORK, height: WORK, channels: 3, background: colour } })
    .joinChannel(alpha, { raw: { width: WORK, height: WORK, channels: 1 } })
    .png()
    .toBuffer();
  return sharp(drawn).resize(size, size).png().toBuffer();
}

// Browser tab: black on a white tile with rounded corners, so it reads on a light tab and
// on a dark one (a black mark with no tile behind it would vanish there). Line widths were
// chosen by eye at each size: thinner and the mark fades, wider and it turns into a blob.
for (const [size, line] of [[16, 1.0], [32, 1.5], [96, 3.4]]) {
  const edge = Math.max(1, Math.round(size * 0.07));
  const tile = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * 0.19}" fill="#fff"/></svg>`,
  );
  await sharp(tile)
    .composite([{ input: await drawMark(size - 2 * edge, line, black), gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(`public/favicon-${size}.png`);
}

// Home screen: phones do not keep transparency there, so the mark sits on a coral square.
const inner = 124;
await sharp({ create: { width: 180, height: 180, channels: 4, background: { ...coral, alpha: 1 } } })
  .composite([{ input: await drawMark(inner, 4, white), gravity: 'centre' }])
  .png({ compressionLevel: 9, palette: true })
  .toFile('public/apple-touch-icon.png');

// ---------- The hero photos and the link-preview image ----------
// A set photo is mostly white space around the three cakesicles. Its background is pure
// white, the same as the hero's, so a closer cut shows no edge on the page. Every cut is
// the same size, with the three in the middle, so the hero's layout does not change.
const cut = (photo, left, top) => sharp(photo).extract({ left, top, width: 960, height: 660 }).toBuffer();
const savePng = (image, file) => sharp(image).png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(file);
const trio = await cut(classicSet, 60, 420);
await savePng(trio, 'src/assets/photos/hero-classic-trio.png');
// The Christmas set: the hero photo while the season is on (src/lib/season.ts).
await savePng(await cut(christmasSet, 48, 383), 'src/assets/photos/hero-christmas-trio.png');

// Link preview (1200 x 630): the three in the middle.
await sharp({ create: { width: 1200, height: 630, channels: 3, background: white } })
  .composite([{ input: await sharp(trio).resize({ height: 540 }).toBuffer(), gravity: 'centre' }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile('public/og.jpg');

console.log('Wrote the tab icons, the home-screen icon, the link-preview image and the hero photos.');
