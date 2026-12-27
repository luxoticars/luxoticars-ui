---
"@luxoticars/ui": patch
---

Fix `<lx-price-distribution-graph>` reporting a minimum above the maximum after `priceRanges` changes to different bucket edges with the same bucket count.

Fix `<lx-price-distribution-graph>` reporting a minimum above the maximum when an arrow key pushes a knob against the other and the parent's `minValue` or `maxValue` lies outside the bucket edges. A knob that snaps back is no longer a move: it is not marked as moved, and `onChange` fires only once a knob has moved since the parent last set the range.
