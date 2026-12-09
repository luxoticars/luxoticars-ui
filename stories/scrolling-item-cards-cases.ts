/** Framework-free scroller story metadata and Show-code snippets. */

const cardSnippet = (
  id: string,
  title: string,
  price: string,
  image: "priority" | "lazy",
) => `<div class="scrolling-item-cards__item">
    <Card href="/m/${id}/" headingId="card-${id}" headingLevel={3}>
      <img slot="media" class="lx-card__image" src="/m/${id}/cover/" alt="" width="640" height="480" ${
        image === "priority"
          ? 'loading="eager" fetchpriority="high"'
          : 'loading="lazy"'
      } decoding="async" />
      <Fragment slot="title">${title}</Fragment>
      <Fragment slot="price">${price}</Fragment>
    </Card>
  </div>`;

export const scrollerSource = {
  SimilarCars: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
import SectionHead from "@luxoticars/ui/astro/SectionHead";
---
<ScrollingItemCards headingId="similar-cars">
  <SectionHead slot="title" title="Similar cars" headingId="similar-cars" linkHref="/search" linkLabel="View all" />
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
  ${cardSnippet("2", "Porsche 911", "MYR 890,000", "lazy")}
  ${cardSnippet("3", "BMW M4", "MYR 520,000", "lazy")}
  ${cardSnippet("4", "Mercedes-AMG GT", "MYR 780,000", "lazy")}
</ScrollingItemCards>`,
  Promo: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
---
<ScrollingItemCards label="Featured cars">
  <div slot="titleCard"><h2>This week's picks</h2></div>
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
  ${cardSnippet("2", "Porsche 911", "MYR 890,000", "lazy")}
</ScrollingItemCards>`,
  NoOverflow: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
---
<ScrollingItemCards label="One car">
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
</ScrollingItemCards>`,
  WithFooter: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
---
<ScrollingItemCards headingId="with-footer">
  <h2 id="with-footer" slot="title">Just listed</h2>
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
  ${cardSnippet("2", "Porsche 911", "MYR 890,000", "lazy")}
  <p slot="footer">Prices include taxes.</p>
</ScrollingItemCards>`,
  ControlsBottomEnd: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
---
<ScrollingItemCards headingId="similar-cars" controlsPlacement="bottom-end">
  <h2 id="similar-cars" slot="title">Similar cars</h2>
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
  ${cardSnippet("2", "Porsche 911", "MYR 890,000", "lazy")}
  ${cardSnippet("3", "BMW M4", "MYR 520,000", "lazy")}
</ScrollingItemCards>`,
  ControlsTopStart: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
---
<ScrollingItemCards headingId="similar-cars" controlsPlacement="top-start">
  <h2 id="similar-cars" slot="title">Similar cars</h2>
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
  ${cardSnippet("2", "Porsche 911", "MYR 890,000", "lazy")}
  ${cardSnippet("3", "BMW M4", "MYR 520,000", "lazy")}
</ScrollingItemCards>`,
  ControlsBottomCenter: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
---
<ScrollingItemCards headingId="similar-cars" controlsPlacement="bottom-center">
  <h2 id="similar-cars" slot="title">Similar cars</h2>
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
  ${cardSnippet("2", "Porsche 911", "MYR 890,000", "lazy")}
  ${cardSnippet("3", "BMW M4", "MYR 520,000", "lazy")}
</ScrollingItemCards>`,
  PageStep: `---
import ScrollingItemCards from "@luxoticars/ui/astro/ui/ScrollingItemCards";
import Card from "@luxoticars/ui/astro/ui/Card";
---
<ScrollingItemCards headingId="similar-cars" controlsPlacement="bottom-end" scrollStep="page">
  <h2 id="similar-cars" slot="title">Similar cars</h2>
  ${cardSnippet("1", "Range Rover Vogue", "MYR 450,000", "priority")}
  ${cardSnippet("2", "Porsche 911", "MYR 890,000", "lazy")}
  ${cardSnippet("3", "BMW M4", "MYR 520,000", "lazy")}
  ${cardSnippet("4", "Mercedes-AMG GT", "MYR 780,000", "lazy")}
</ScrollingItemCards>`,
} as const;
