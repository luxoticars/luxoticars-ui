import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createCard } from '../../../src/html/card.js';
import { SEASONS } from '../../../src/utils/season.js';

const cases = [];
for (const variant of ['default', 'background', 'compact']) {
  for (const surface of ['default', 'glass']) {
    for (const seam of [false, true]) {
      for (const pattern of ['none', 'plain', 'seasonal', ...SEASONS]) {
        cases.push({ variant, surface, seam, pattern });
      }
    }
  }
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const cards = cases.map((options, id) => createCard({
    ...options, href: `/listing/${id}`, listing: { id: String(id), title: 'Roadster', price: 50000, currency: 'MYR' },
  }));
  await page.setContent(cards.join(''));
  for (const file of ['tokens', 'card']) {
    await page.addStyleTag({ path: `src/styles/${file}.css` });
  }
  const roots = page.locator('article');
  assert.equal(await roots.count(), cases.length);
  for (const width of [320, 1023, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const theme of ['light', 'dark']) {
      await page.evaluate(value => { document.documentElement.dataset.theme = value; }, theme);
      const results = await roots.evaluateAll(elements => elements.map(card => ({
        position: getComputedStyle(card).position,
        patterns: card.querySelectorAll('svg[data-season]').length,
        glass: getComputedStyle(card).backdropFilter !== 'none',
        seam: getComputedStyle(card, '::after').backgroundImage !== 'none',
      })));
      results.forEach(({ position, patterns, glass, seam }, i) => {
        const label = JSON.stringify({ width, theme, ...cases[i] });
        assert.ok(['relative', 'static'].includes(position), `${label} left normal flow: ${position}`);
        assert.equal(glass, cases[i].surface === 'glass', `${label} glass filter`);
        assert.equal(seam, cases[i].seam, `${label} seam gradient`);
        assert.equal(patterns, Number(cases[i].pattern !== 'none'), `${label} pattern count`);
      });
    }
  }
  console.log(`${cases.length} card combinations passed at four widths in both themes.`);
} finally {
  await browser.close();
}
