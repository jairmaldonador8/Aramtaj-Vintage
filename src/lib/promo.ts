/**
 * Seasonal campaign + welcome offer (the "Aram Taj Circle").
 * PROPOSAL for the first draft (Jair, nov 2026). Aram confirms before launch:
 *  - the welcome code and percentage,
 *  - whether the Winter Season has real seasonal prices (no piece shows a
 *    discounted price yet: when Shopify is connected, `compareAtPrice` drives it).
 * There is no checkout: Aram applies the code by hand when the piece is claimed
 * on WhatsApp, and the code travels inside the prefilled message.
 */
export const promo = {
  /** Welcome offer for joining the Circle (email sign-up). */
  welcomeCode: "CIRCLE10",
  welcomePercent: 10,
  /** Seasonal campaign shown in the announcement bar and on the home page. */
  season: "winter" as const,
  /** Welcome pop-up: delay after the curtain lifts (first view of the session), and how long a dismissal is respected. */
  popupDelayMs: 1200,
  popupSnoozeDays: 7,
  /**
   * DEMO MODE (presentations to Aram): the welcome card opens on EVERY page load, ignoring
   * "already shown this session", the 7-day snooze and "already joined".
   * Set to false before launch so real visitors see it once per session.
   */
  showOnEveryLoad: false,
};

/** localStorage keys (per-viewer conveniences only; every read/write is try/catch'd). */
export const PROMO_STORAGE = {
  /** "1" once the visitor joined the Circle (then the code rides along in WhatsApp messages). */
  joined: "at_circle_joined",
  /** ISO date of the last dismissal of the welcome pop-up. */
  dismissedAt: "at_circle_dismissed_at",
  /** "1" once the Christmas card has opened by itself: it never auto-opens again in this browser. */
  shown: "at_circle_shown",
  /** Remembered name/city for the WhatsApp inquiry sheet. */
  inquiry: "at_inquiry_details",
};
