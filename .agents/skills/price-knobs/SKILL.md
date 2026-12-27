---
name: price-knobs
description: Check that the price distribution graph never reports min above max and keeps its knobs in order when parent price props or priceRanges change.
---

The graph's reported range must never have `min` above a defined `max`, and its two knobs must stay in order at least one bucket apart. A moved knob records bucket indexes, so it belongs only to the exact bucket edges and parent values it was moved against. Replacing `priceRanges` with different edges, even the same number of buckets, must not keep those indexes alive.

From the UI repository root, use Node 24.22.1 (`nvm use`). No browser is needed. Run:

```sh
node .agents/skills/price-knobs/check.mjs
```

This is a bounded model check. It runs the real `src/utils/price-range.js` resolvers (`calculateBoundaries`, `initialKnobs`, `restrictKnob`) with the knob drag, `move` and `reportRange` glue copied from `src/marko/lx-price-distribution-graph/index.marko`. Every tag line it copies is listed in `PINNED_LINES`; if any of them is no longer in the tag the check throws before exploring, so it cannot pass on a description of code that changed. It covers 57 bucket sets with up to 4 buckets (every 1 to 4 bucket set over edges 0, 10, 20, 30, 40 and the open end, plus the empty histogram), every valid parent `minValue`/`maxValue` pair from 0 to 45 with either side omitted, and every sequence of knob moves, parent echoes and bucket swaps. A key press or drag sets the range input to any other index. That fires `valueChange` (`move`), and for an arrow key Chromium also fires `change` (`reportRange`) on the re-rendered state, even when `restrictKnob` snaps the knob straight back against the other one. The model includes those snap-backs. It explores 500,916 reachable states and 2,721,736 knob moves, checking range order on every emitted report and knob order on every state.

Expected output:

```text
57 bucket sets (up to 4 buckets), 47 values per parent side (omitted and 0-45): 500916 states, 2721736 knob moves. Range order and knob order passed.
```

A failure prints the exact starting edges and parent values and each action up to the violation. Reproduce that path in the price-distribution-graph story. If the range-order property fails, check whether the drag key includes the bucket edges, whether `move` still ignores a knob that snaps back, and whether `reportRange` still reports nothing without a live drag; each of those mixes a touched knob with a parent bound outside the edges (#149, #151). If the knob-order property fails, check `initialKnobs` and `restrictKnob`. Add new edge values or bucket shapes to the matrices when the resolver changes.

Each of these, on a scratch copy, must fail; restore and rerun after each.

- Delete `if (!live) return` from the tag: the check throws that the line is missing. Delete it from `PINNED_LINES` too and drop `if (!dragCode) continue;` in the snap-back branch of the move loop: range order fails in one action (edges `[0, 10]`, minValue 11, push the min knob, `{ min: 11, max: 10 }`).
- Delete the `if (idx === …) return drag` line from the tag's `move`, from `PINNED_LINES`, and the snap-back branch from the move loop: range order fails in one action.
- Change only the tag's `reportRange` line: the check throws that the line is missing.

To prove the check still catches the stale-index bug, on a scratch copy change both the tag's `baseKey` and `PINNED_BASE_KEY_LINE` in `check.mjs` from `boundaries.join(",")` back to `boundaries.length`. The check must fail after three actions with a range-order violation (a moved min knob reports an edge above the untouched parent max). Run `node .agents/skills/price-knobs/check.mjs --no-swap` and it must pass: without a bucket swap the stale indexes cannot occur. Restore the fix and rerun. If only the tag changes, the guard fails until `PINNED_BASE_KEY_LINE` is updated.

Coverage: `src/marko/lx-price-distribution-graph/index.marko` and `src/utils/price-range.js`. Compare changes to those files since the sync commit. Move the commit forward only after confirming the check still describes the implementation and rerunning it.

Last checked against `6598f6ced9a09b4a13cc56cc6fb67d8b8b92f929`.
