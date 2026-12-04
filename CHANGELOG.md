# Changelog

What changed on cakeonstick.com, newest first. Versions follow `MAJOR.MINOR.PATCH`.

## Unreleased

## 1.2.1 - 2026-12-04

Housekeeping: nothing a visitor can see has changed.

### Removed

- 45 design values (shades, spacing, type sizes) that no part of the site used. The
  stylesheet each visitor downloads is about 1 KB smaller.
- An unused setting for photo compression.

### Fixed

- `package.json` now lists the image library (`sharp`) that `scripts/make-images.mjs`
  uses. It worked before only because Astro installs the same library for itself.
- Notes in the code and in `AGENTS.md` that had fallen behind: the site has its own
  domain, and the top of the page no longer matches the original prototype.

## 1.2.0 - 2026-12-04

### Added

- The version number is part of every deploy: production goes live when a version tag is
  pushed (not on a push to `main`), and each page says which version it is.
- A check that the English and Chinese pages say the same things: the same sets, pieces,
  prices and numbers.

### Changed

- The photo at the top of the page is the classic set on a white background (it was the
  three on pink). The top of the page is now light, with the photo beside the text, or
  above it on a phone.
- The browser-tab icon is the logo in black on white (it was a pink square).
- The Birthday package says "photo coming soon", like Baby Shower and Wedding: these are
  custom designs that have not been made yet.
- English: the classic Red Velvet is red velvet cake with a white chocolate coating (no
  "cream cheese"), as the Chinese already said.
- The image shown when the site's link is shared is the classic set.

### Fixed

- A faint grey box behind the logo in the header.

## 1.1.0 - 2026-12-04

### Added

- The gift box (box of 3), open and closed, as a picture at the end of the gift sets.
- A note under the photos: colors and details may look a little different from the photos.
- "Photo coming soon" on packages that have no photo yet (Baby Shower and Wedding).
- A third Gender Reveal photo.

### Changed

- What's in each set: every piece is now listed by its design, with its cake and coating
  (Classic, Birthday, Love, both Baby sets, You've Got a Friend).
- The chocolate flavor is now called Double Chocolate (雙重巧克力).
- Orders ship the following week (it said the following Wednesday), in the schedule line
  and the FAQ.
- The Chinese name of the Baby Shower package is now "Baby Shower" (it was 寶寶).
- Full-size photos replace the small previews for every set and package.

## 1.0.0 - 2026-11-17

The site as first launched at cakeonstick.com. Not tagged: versions start with 1.1.0.
