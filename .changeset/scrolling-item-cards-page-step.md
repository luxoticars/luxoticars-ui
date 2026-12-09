---
"@luxoticars/ui": minor
---

Add `scrollStep` to `ScrollingItemCards` and `<lx-scrolling-item-cards>`. With `scrollStep="page"`, Previous and Next move every whole card that fits the scroller, at least one. The default, `item`, still moves one card. Previous and Next now also re-sync when cards are added or removed, so replacing the cards at the same size no longer leaves them stale.
