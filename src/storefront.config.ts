/*
 * Your storefront's look and settings, in one place.
 *
 * With nothing changed, the site already wears your brand: the name, logo
 * and colour you set in the ZevPOS dashboard. Change anything below to make
 * this site look different from your tills and receipts.
 */
export const storefront = {
  brand: {
    /**
     * Your main colour, like '#E4572E'. Buttons, the cover and highlights
     * use it; lighter and darker shades for dark mode and readable text are
     * worked out from it. Null uses the colour set in ZevPOS.
     */
    colour: null as string | null,

    /** Your logo, put in /public: '/logo.svg'. Null uses the logo in ZevPOS. */
    logo: null as string | null,

    /**
     * A wide picture across the top of the store, put in /public:
     * '/cover.jpg'. Null shows a band in your colour.
     */
    cover: null as string | null,

    /**
     * Shown for anything without a picture of its own. Null uses the one
     * drawn for your kind of business (public/fallback); or put your own in
     * /public and name it: '/default-picture.jpg'.
     */
    fallbackPicture: null as string | null,

    /** How round corners are, from 0 (square) to 1 (the default) and up. */
    roundness: 1,
  },

  /**
   * Take pickup orders at branches that take online orders (turned on in the
   * ZevPOS dashboard, on the branch). The key needs Orders read and write.
   * Set false for a menu to browse only.
   */
  ordering: true,

  /** Your country's dialling code, for when a customer types a local number. */
  dialCode: '+234',
};

/*
 * Fonts are set in src/app/fonts.ts, and the paper and ink colours for light
 * and dark mode at the top of src/app/globals.css.
 */
