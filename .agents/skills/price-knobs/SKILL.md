---
name: price-knobs
description: Check that the price distribution graph never reports min above max and keeps its knobs in order when parent price props or priceRanges change.
---

The graph's reported range must never have `min` above a defined `max`, and its two knobs must stay in order at least one bucket apart. A moved knob records bucket indexes, so it belongs only to the exact bucket edges and parent values it was moved against. Replacing `priceRanges` with different edges, even the same number of buckets, must not keep those indexes alive.

From the UI repository root, use Node 24.22.1 (`nvm use`). No browser is needed. Run:

```sh
node .agents/skills/price-knobs/check.mjs
```

This is a bounded model check. It runs the real `src/utils/price-range.js` resolvers (`calculateBoundaries`, `initialKnobs`, `restrictKnob`) with the knob drag and `reportRange` glue copied from `src/marko/lx-price-distribution-graph/index.marko`. It covers 57 bucket sets with up to 4 buckets (every 1 to 4 bucket set over edges 0, 10, 20, 30, 40 and the open end, plus the empty histogram), every valid parent `minValue`/`maxValue` pair from 0 to 45 with either side omitted, and every sequence of knob moves, parent echoes and bucket swaps. A knob move only fires when the range input's value actually changes. It explores 500,916 reachable states and 1,945,256 knob moves, checking range order on every emitted report and knob order on every state.

Expected output:

```text
57 bucket sets (up to 4 buckets), 47 values per parent side (omitted and 0-45): 500916 states, 1945256 knob moves. Range order and knob order passed.
```

A failure prints the exact starting edges and parent values and each action up to the violation. Reproduce that path in the price-distribution-graph story. If the range-order property fails, check whether the drag key includes the bucket edges and whether `reportRange` mixes a touched knob with a stale parent bound. If the knob-order property fails, check `initialKnobs` and `restrictKnob`. Add new edge values or bucket shapes to the matrices when the resolver changes.

To prove the check still catches the stale-index bug, on a scratch copy change both the tag's `baseKey` and `PINNED_BASE_KEY_LINE` in `check.mjs` from `boundaries.join(",")` back to `boundaries.length`. The check must fail after three actions with a range-order violation (a moved min knob reports an edge above the untouched parent max). Run `node .agents/skills/price-knobs/check.mjs --no-swap` and it must pass: without a bucket swap the stale indexes cannot occur. Restore the fix and rerun. If only the tag changes, the guard fails until `PINNED_BASE_KEY_LINE` is updated.

Coverage: `src/marko/lx-price-distribution-graph/index.marko` and `src/utils/price-range.js`. Compare changes to those files since the sync commit. Move the commit forward only after confirming the check still describes the implementation and rerunning it.

Last checked against `5727a28ad9647eda3f0efea56695f759336110e2`.
