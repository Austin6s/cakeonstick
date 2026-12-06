/** Launch settings shared by both languages. */
export const settings = {
  instagramHandle: 'cakeonstick',
  lineId: '@544zacuj',
  /** The official add-friend link from LINE (the address inside the account's QR code). */
  lineAddUrl: 'https://line.me/R/ti/p/@544zacuj?ts=07242156&oat_content=url',
  contactEmail: 'cakeonstick2026@gmail.com',
  /** false shows "DM for pricing" in place of every price. */
  showPrices: true,
  /**
   * The season: 'christmas' or 'none'. A season changes the look, puts a bar across the
   * top and makes the hero promote the season's set (src/lib/season.ts). 'none' is the
   * everyday site, and no seasonal code reaches the visitor.
   */
  season: 'christmas' as 'christmas' | 'none',
  packagePrices: { p15: 'NT$2,250', p21: 'NT$2,950', p30: 'NT$4,100' },
};
