---
"@luxoticars/ui": minor
---

Make `href` optional on `Card`, `<lx-card>` and `createCard`. Without it the title is plain text and the card has no link. `createCard` no longer defaults `href` to `/m/{id}/`. An empty `href` still throws.
