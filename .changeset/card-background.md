---
"@luxoticars/ui": major
---

Rename `ListingCard` to `Card`, `createListingCard` to `createCard`, and `<lx-listing-card>` to `<lx-card>`. Update Astro imports, the `styles/card.css` and `utils/card` subpaths, and custom selectors from `listing-card` to `lx-card`. The default heading ID prefix is now `card`.

Use `variant="background"` to show the image behind the content. Omit it to keep the image above the content.
