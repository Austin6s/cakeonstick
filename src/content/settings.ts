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
   * The season on cakeonstick.com: the name of a folder in src/seasons/ ('christmas',
   * 'cny'), or 'none' for the everyday site. A season changes the look, puts a bar across
   * the top and changes the hero (src/seasons/README.md).
   */
  season: 'none',
  /**
   * The season on the dev site (cakeonstick.com/dev/) and on this computer. Usually the
   * same as `season`; set it to the next season to try that on dev while the live site
   * stays as it is.
   */
  devSeason: 'cny',
  packagePrices: { p15: 'NT$2,250', p21: 'NT$2,950', p30: 'NT$4,100' },
};
