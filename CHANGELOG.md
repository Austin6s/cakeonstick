# Changelog

What changed on cakeonstick.com, newest first. Versions follow `MAJOR.MINOR.PATCH`.

## Unreleased

### Added

- Seasons are kept as folders in `src/seasons/`, one per season, each with its colours,
  hero photo, icon and words in both languages, ready to switch on again or copy for a new
  one. The live site and the dev site each have their own season setting, so the next
  season can be tried on dev while the live site stays as it is.
- A draft Lunar New Year season, on the dev site only: lucky red and gold, plum blossoms
  drifting down the hero, and a drawing of New Year cakesicles in place of a photo.

## 1.4.4 - 2026-12-18

### Added

- A discreet Rohlfing Labs credit in the English and Chinese footers.

## 1.4.3 - 2026-12-14

### Changed

- The Christmas look is off: the page is back to the everyday look (no green bar, no snow,
  the classic set at the top). The Christmas Set is still in the shop, and the Christmas
  look is kept, ready to switch back on.

## 1.4.2 - 2026-12-07

### Changed

- The Birthday Set has a new photo (green: the 30, the balloon bear and the gift).

## 1.4.1 - 2026-12-06

### Changed

- The photo at the top of the page is now the studio picture of the three Christmas
  cakesicles (it was the set in its gift box). It is kept to 600px high beside the text,
  so the whole picture and the buttons fit on a laptop screen.

## 1.4.0 - 2026-12-06

### Added

- A Christmas season, switched on and off with one setting. While it is on: a green bar
  across the top announces the Christmas Set with an "Order now" button; the photo at the
  top of the page is the Christmas Set in its gift box, and the first button there orders
  it; light snow falls in that section (it stays still for visitors who ask for less
  motion); the Christmas Set has a green ring in the shop; and the tinted sections and the
  footer turn from blush and charcoal to snow and evergreen.

### Changed

- On a phone, the name "Cake on Stick" shows beside the logo at the top of the page.
  Before, only the logo did.
- The large logo above "Sweet & Sticky" is gone: the top of the page already shows it.

## 1.3.0 - 2026-12-06

### Added

- The Christmas Set (Snowman, Christmas Tree, Reindeer): first in the shop, with its photo
  and a "Holiday Edition" tag (節慶限定 in Chinese).
- A packaging note at the top of the party packages: they ship together in one mailer
  box, without the 3-piece gift boxes, which is why they cost less per piece than a set.

### Changed

- Prices. The Classic and Single Flavor sets are NT$420 (were NT$400). The themed sets are
  NT$500 (were NT$450). Party packages are NT$2,250, NT$2,950 and NT$4,100 for 15, 21 and
  30 pieces (were NT$2,200, NT$2,900 and NT$3,999).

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
