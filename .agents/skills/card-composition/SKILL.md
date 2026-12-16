---
name: card-composition
description: Check that Card layout, glass, seam and pattern remain independent when editing the renderer, presentation options, artwork or CSS.
---

Card decoration must not pin cards to the screen or require another decoration. Otherwise listings can overlap, or a requested treatment can silently disappear.

From the UI repository root, use Node 24.22.1 (`nvm use`). Run `npm ci` and `npx playwright install chromium` once. The lockfile pins Playwright and its browser revision. Then run:

```sh
node .agents/skills/card-composition/check.mjs
```

This is a bounded browser check, not a proof about arbitrary CSS. It renders `createCard` for every combination of three layouts, two surfaces, seam on/off, and no pattern, plain, seasonal or each entry in `SEASONS`. Chromium checks both themes at 320, 1023, 1024 and 1440 CSS pixels wide by 800 high. It expects normal positioning, a backdrop filter only for glass, a top gradient only for seam, and one motif SVG exactly when requested.

The fixture is one linked listing without a photo, with normal transparency and no consumer styles. It checks computed styles and SVG presence, not pixel appearance, festival dates, other browsers or dashboard positioning. Run `npm test` and `npm run test:stories` for calendar and renderer coverage.

A failure prints the exact options, width and theme. Reproduce those in the Card story. Check whether the output actually left normal flow or lost a treatment. If a selector or rendering technique changed intentionally, update the probe to observe the same user promise. If the behavior broke, fix the renderer, not the assertion. Add new options to the matrix. On a scratch copy, force glass to `position: fixed`, remove its blur, remove the seam gradient and suppress background motifs separately. Each must fail its own assertion. Undo each mutation and rerun.

Coverage: `src/html/card.js` (`createCard`), `src/utils/card-presentation.js` (`cardPresentation`), `src/utils/season.js` (`SEASONS`), `src/utils/seasonal-pattern.js` (`seasonalPattern`), `src/styles/card.css` and `src/styles/tokens.css`. Compare changes to those files since the sync commit. Move the commit forward only after confirming that the check still describes the implementation and rerunning it.

Last checked against `86b616d9fa4a8402df959b4985627b497f682846`.
