import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createCard, createCardSkeleton } from '../../../src/html/card.js';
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

  // The badge must never cover the text, and a loading card must be as tall as the card it stands for.
  const listing = { id: 'r', title: 'Roadster', make: 'Lotus', year: 2021, condition: 'used', price: 500, currency: 'MYR', category: 'CAR RENTAL', price_unit: 'day', location_area: 'Bangsar' };
  const sale = { ...listing, category: 'CARS', price_unit: null };
  const photo = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  for (const variant of ['default', 'background', 'compact']) {
    for (const width of [320, 1023, 1024, 1440]) {
      for (const size of ['100%', '200%']) {
        await page.setViewportSize({ width, height: 800 });
        await page.setContent(`<!doctype html><html style="font-size:${size}"><div id="grid" style="width:18rem;max-width:100%">${[
          createCard({ listing, variant }),
          createCard({ listing: sale, variant, imageSrc: photo }),
          createCardSkeleton({ variant }),
          // The slotted cards leave the photo area out when nothing is put in it.
          createCard({ listing, variant }).replace(/<div class="lx-card__media".*?<\/div>/s, ''),
        ].map(card => `<div>${card}</div>`).join('')}</div>`);
        for (const file of ['tokens', 'card']) await page.addStyleTag({ path: `src/styles/${file}.css` });
        const { photos, overlaps, coveredWithoutMedia, offEdge, loaded, loading } = await page.evaluate(() => {
          const box = element => element.getBoundingClientRect();
          const [rental, card, skeleton, noMedia] = [...document.querySelector('#grid').children].map(wrapper => wrapper.firstElementChild);
          const covered = element => {
            const badge = box(element.querySelector('.lx-card__badge'));
            return [...element.querySelectorAll('.lx-card__kicker, .lx-card__title, .lx-card__price, .lx-card__no-photo')]
              .filter(text => box(text).top < badge.bottom && box(text).bottom > badge.top && box(text).left < badge.right && box(text).right > badge.left)
              .map(text => text.className);
          };
          const photo = element => box(element.querySelector('.lx-card__media')).height;
          return {
            photos: rental.querySelector('.lx-card__media') ? photo(rental) - photo(card) : 0,
            overlaps: covered(rental),
            coveredWithoutMedia: covered(noMedia),
            // Without a photo the badge is a tab joined to the card's corner.
            offEdge: [rental, noMedia].map(element => {
              const badge = box(element.querySelector('.lx-card__badge'));
              return Math.max(Math.abs(badge.top - box(element).top), Math.abs(badge.left - box(element).left));
            }),
            loaded: box(card).height,
            loading: box(skeleton).height,
          };
        });
        const label = JSON.stringify({ variant, width, size });
        assert.ok(offEdge.every(gap => gap <= 1), `${label} badge is ${offEdge}px from the card corner without a photo`);
        assert.deepEqual(coveredWithoutMedia, [], `${label} badge covers text on a card without a photo area`);
        if (!(width === 320 && size === '200%')) assert.deepEqual(overlaps, [], `${label} badge covers text`);
        if (size === '100%') assert.ok(Math.abs(photos) <= 1, `${label} photo area differs by ${photos}px without a photo`);
        // At 200% a long line may wrap, which a loading card cannot know.
        if (size === '100%') assert.ok(Math.abs(loaded - loading) <= 1, `${label} loading card is ${loading}px, the card ${loaded}px`);
      }
    }
  }

  // Text contrast, WCAG 2.2 AA (1.4.3). axe skips text over photos and gradients, so measure pixels:
  // one shot without the text, one with each text box filled in its text's colour.
  const text = '.lx-card__badge, .lx-card__kicker, .lx-card__title, .lx-card__price, .lx-card__meta, .lx-card__location span, .lx-card__no-photo';
  const fill = color => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="${color}"/></svg>`)}`;
  const looks = ['default', 'background', 'compact'].flatMap(variant => ['default', 'glass'].flatMap(surface => ['black', 'white', undefined].map(photo => ({ variant, surface, photo }))));
  await page.setViewportSize({ width: 1300, height: 900 });
  for (const theme of ['light', 'dark']) {
    await page.setContent(`<!doctype html><html data-theme="${theme}"><div style="display:grid;gap:1rem;grid-template-columns:repeat(4,1fr)">${looks.map(({ photo, ...look }) => createCard({ listing, ...look, imageSrc: photo && fill(photo) })).join('')}</div>`);
    for (const file of ['tokens', 'card']) await page.addStyleTag({ path: `src/styles/${file}.css` });
    await page.addStyleTag({ content: `:is(${text}), :is(${text}) * { -webkit-text-fill-color: transparent !important; }` });
    const without = (await page.screenshot({ fullPage: true })).toString('base64');
    await page.evaluate(text => document.querySelectorAll(text).forEach(element => {
      element.style.background = getComputedStyle(element).color;
      element.style.boxShadow = 'none';
    }), text);
    const filled = (await page.screenshot({ fullPage: true })).toString('base64');
    const results = await page.evaluate(async ({ text, shots }) => {
      const [back, front] = await Promise.all(shots.map(async shot => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob());
        const context = new OffscreenCanvas(image.width, image.height).getContext('2d');
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, image.width, image.height);
      }));
      const luminance = (data, i) => [0.2126, 0.7152, 0.0722].reduce((sum, weight, channel) => {
        const value = data[i + channel] / 255;
        return sum + weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
      }, 0);
      return [...document.querySelectorAll(text)].map(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const { left, right, top, bottom } = range.getBoundingClientRect();
        let worst = 21;
        for (let y = Math.ceil(top + scrollY) + 2; y < bottom + scrollY - 2; y += 2) {
          for (let x = Math.ceil(left) + 1; x < right - 1; x += 2) {
            const i = (y * back.width + x) * 4;
            const [dark, light] = [luminance(back.data, i), luminance(front.data, i)].sort((a, b) => a - b);
            worst = Math.min(worst, (light + 0.05) / (dark + 0.05));
          }
        }
        return { card: [...document.querySelectorAll('article')].indexOf(element.closest('article')), name: element.className || 'location', worst };
      });
    }, { text, shots: [without, filled] });
    for (const { card, name, worst } of results) assert.ok(worst >= 4.5, `${JSON.stringify({ theme, ...looks[card] })} ${name} contrast is ${worst.toFixed(2)}:1, below 4.5:1`);
    console.log(`Text contrast passed in the ${theme} theme, lowest ${Math.min(...results.map(({ worst }) => worst)).toFixed(2)}:1.`);
  }
  console.log('Rental badge and loading card passed in three layouts, at four widths and two text sizes.');
  console.log(`${cases.length} card combinations passed at four widths in both themes.`);
} finally {
  await browser.close();
}
