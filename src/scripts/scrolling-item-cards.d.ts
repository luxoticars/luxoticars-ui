/**
 * Progressive enhancement for one `.scrolling-item-cards` root: show prev/next
 * when the active scrollport overflows, `scrollBy` one item (or the whole items
 * that fit, when the root has `data-scroll-step="page"`), enable/disable at
 * the ends. Replacing the items re-syncs the controls. Call once per root; further calls on the same root are no-ops.
 *
 * `ScrollingItemCards.astro` and `<lx-scrolling-item-cards>` install this
 * themselves.
 */
export declare function initScrollingItemCards(root: Element | null | undefined): void;
