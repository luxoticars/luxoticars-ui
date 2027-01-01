# @luxoticars/ui

Accessible Luxoticars components for HTML, Astro, Marko and Tailwind CSS.

## Installation

This package is not published to npm. Install it straight from the Git repository:

```bash
npm install github:luxoticars/luxoticars-ui
# or
pnpm add github:luxoticars/luxoticars-ui
# or
yarn add luxoticars/luxoticars-ui
```

This adds a dependency named `@luxoticars/ui` to your `package.json`, so all imports below work unchanged:

```json
{
  "dependencies": {
    "@luxoticars/ui": "github:luxoticars/luxoticars-ui"
  }
}
```

### Pinning a version

Append a tag, branch or commit to lock the version you depend on:

```bash
npm install github:luxoticars/luxoticars-ui#v0.1.0
npm install github:luxoticars/luxoticars-ui#main
```

Without a suffix the default branch is used and `npm update` will pick up new commits.

Releases follow [semver](https://semver.org) and are tagged `vX.Y.Z`; see [CHANGELOG.md](./CHANGELOG.md) and the [GitHub Releases](https://github.com/luxoticars/luxoticars-ui/releases). Production sites should pin a tag. Installing `#semver:^1.2.0` also works and takes minor and patch updates only.

### Private repository access

If this repository is private, the machine running `npm install` needs Git access to it.
Use the SSH form and an SSH key that can read the repo:

```bash
npm install git+ssh://git@github.com/luxoticars/luxoticars-ui.git
```

In CI, a personal access token also works (prefer an environment variable so it isn’t written into shell history):

    npm install git+https://x-access-token:${GITHUB_TOKEN}@github.com/luxoticars/luxoticars-ui.git

## HTML API

String builders for contexts that render markup without Astro.

```js
import { createButton, createFooter, createLogo } from "@luxoticars/ui";

const button = createButton({ label: "Continue" });
const footer = createFooter({ siteTitle: "Luxoticars" });
const logo = createLogo({ siteTitle: "Luxoticars" });
```

The two builders get their styling from different places, and neither ships any:

- `createButton` writes Tailwind utility classes, so it is styled in an app that
  loads Tailwind and has the `@source` line below.
- `createFooter` and `createLogo` write plain class names styled by
  `@luxoticars/ui/styles/footer.css` and `@luxoticars/ui/styles/logo.css`, the
  same stylesheets `astro/Footer` and `astro/Logo` use. Import them once,
  anywhere in your CSS or JS bundle. No Tailwind needed:

  ```js
  import "@luxoticars/ui/styles/footer.css";
  import "@luxoticars/ui/styles/logo.css";
  ```

  A footer left with its built-in wordmark needs both, because that wordmark is
  `createLogo` — its own block, with its own stylesheet.

Each builder takes the same options as its Astro component and defaults to the
same content, so the two render identical markup. Everything except `logo` — the
string-builder stand-in for the component's `logo` slot — is HTML-escaped.

## Astro API

Astro components are imported by subpath. Both the extensionless and `.astro`
forms resolve to the same file:

```astro
---
import Footer from "@luxoticars/ui/astro/Footer";
import Button from "@luxoticars/ui/astro/ui/Button";
// same component, if you prefer the explicit form:
// import Footer from "@luxoticars/ui/astro/Footer.astro";
---
```

**Per-component props, slots and examples are not documented here.** They live in
Storybook, generated from each component's own types and JSDoc, so they cannot
drift from the code the way a hand-written table in this file does. Run
`npm run storybook`, or read the published build.

### Cards

`Card` (`@luxoticars/ui/astro/ui/Card`) is a slotted card. The
component imports the shared card stylesheet. Set `variant="background"` to place
its media behind the content with a fade, rather than above it. Callers still format text
with `@luxoticars/ui/utils/card` and put it in the slots.

For a car for rent, put `cardBadge(listing)` in the `badge` slot. `cardPrice`
adds the unit ("MYR 500 per day") and never shows a rental price without one.
`CardSkeleton` (`@luxoticars/ui/astro/ui/CardSkeleton`) is the loading state. It
is hidden from screen readers, so set `aria-busy="true"` on the list that holds
it and say that it is loading in text.

`ScrollingItemCards` (`@luxoticars/ui/astro/ui/ScrollingItemCards`) is a
horizontal scroller. Its stylesheet is
`@luxoticars/ui/styles/scrolling-item-cards.css`. The component installs
`initScrollingItemCards` from `@luxoticars/ui/scripts/scrolling-item-cards`.

Images in a card's media slot are the caller's contract. The default is
`loading="lazy"` and `decoding="async"`. The first visible card, or any LCP
image, may use `fetchpriority="high"` and eager loading. Decorative images use
`alt=""`. The components do not rewrite slotted `<img>` elements.

## Marko API

Marko 6 tags are discovered through the package's `marko.json`, so a Marko app
uses them with no import. Marko is an optional peer dependency (`marko@^6`):
install it in the app, not through this package.

```marko
lx-program-badge icon="top-rated-seller" text="Top rated seller"
```

Tags can also be imported by path, which is the way out if another installed
package exports a tag with the same name (Marko uses the first one it finds):

```marko
import ProgramBadge from "@luxoticars/ui/marko/lx-program-badge"

ProgramBadge icon="top-rated-seller"
```

A path import compiles and renders, but `@marko/type-check` cannot yet resolve
the types of a `.marko` file imported from a package subpath (it reports TS2307),
so a type-checked app should prefer the discovered tag.

As with the Astro components, props are documented in Storybook, not here. For
Marko tags the controls and their descriptions are written out beside the
stories, because `@storybook/marko` has no docgen; they mirror the JSDoc on each
tag's `Input`.

### Cards

`<lx-card>` is the Marko twin of `Card`. It imports the same
shared stylesheet. Callers still format text with
`@luxoticars/ui/utils/card` and put it in the slots. `@badge` and
`<lx-card-skeleton>` work as they do for the Astro card.

`<lx-scrolling-item-cards>` is the horizontal scroller. It uses
`@luxoticars/ui/styles/scrolling-item-cards.css` and installs
`initScrollingItemCards` from `@luxoticars/ui/scripts/scrolling-item-cards`.

The image-loading contract matches the Astro card: default `loading="lazy"` and
`decoding="async"`; the first visible or LCP image may use `fetchpriority="high"`
and eager loading; decorative images use `alt=""`. The tag does not rewrite
slotted `<img>` elements.

## Design tokens

Colour comes from one shared token table, `@luxoticars/ui/styles/tokens.css`. The
names are daisyUI's (`primary` / `primary-content`, `base-100..300`, `base-content`,
`error`, `success`, `warning`, `info`, `accent`, `neutral`) and the values are copied
from luxoticars-dash's `randomshark` themes, so a component renders identically in the
dash and on luxoticars.cc.

**In a Tailwind app without daisyUI** (luxoticars-web), import the tokens and point
Tailwind at the package. The `@source` line is not optional: Tailwind v4 does not scan
`node_modules`, so without it every class in this package is treated as unused and
purged, and components render as unstyled text.

```css
/* src/styles/global.css */
@import "tailwindcss";
@import "@luxoticars/ui/styles/tokens.css";
@source "../../node_modules/@luxoticars/ui/src";
```

**In an app that already has daisyUI** (luxoticars-dash), do *not* import
`tokens.css` — daisyUI already emits the same token names and the two definitions
would fight. Keep the `@source` line.

Light is the base theme. Dark uses a deep charcoal canvas (`#1a1a1a`) and
applies under `prefers-color-scheme: dark`. Set `data-theme="light"` or
`data-theme="dark"` on `<html>` to pin a theme.

Two rules the values encode, worth knowing before you reach for a token:

- `primary` is the canonical brand cyan (`#25f4ee`). Use it for fills paired
  with `primary-content`, and use `accent` for text on the canvas.
- `-content` colours are calibrated against their solid fill. On a tinted background
  (`bg-error/10`) use the status colour itself as text, not `error-content`.
- Components may only use tokens **daisyUI also defines**, because the dash gets its
  tokens from daisyUI rather than from this file. A token that exists only here
  silently produces no utility there — that is how the focus ring went missing on the
  dash before it used `ring-accent`.

Besides colour, `tokens.css` sets the page frame: `--page-max` (80rem, padding
included) and `--page-gutter` (side padding). The header and footer read them, so a
site's own sections line up with both by using the same two values. Neither is a
daisyUI token, so components read them with a fallback (`var(--page-max, 80rem)`)
and still render in the dash.

`--lux-marque-accent` (also `--color-marque-accent`) is the brand cyan used by the
logo, header and footer. It is not a daisyUI token and does not change between
themes; each component keeps a literal fallback, which a test holds equal to it.

## Storybook

Storybook is where components are reviewed and where their documentation lives.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full development and testing guide.

```bash
npm install
npm run storybook        # host (HTML, Skin): http://localhost:6006
npm run storybook:astro  # Astro components: http://localhost:6008
npm run storybook:marko  # Marko tags: http://localhost:6007
npm run build-storybook  # static build of all three in storybook-static/
```

There are three Storybooks, shown in one sidebar. The host (`.storybook/`)
holds the plain HTML builders (`HTML/*`) and the stylesheet-only Skin stories
(`Skin/*`) at the root of the sidebar. The Astro components
(`.storybook-astro/`) and the Marko tags (`.storybook-marko/`, stories beside
each tag under `src/marko/`) are Storybooks of their own, composed into the
host as the **Astro** and **Marko** refs, so the sidebar reads `HTML`, `Skin`,
`Astro → Components → …` and `Marko → Components → …`. In development start
`npm run storybook:astro` and `npm run storybook:marko` first, then
`npm run storybook`; the host reads its refs when it starts, so if the host was
started first, restart it. A ref whose server is not running shows "Oh no!
Something went wrong loading this Storybook." (or a loading placeholder that
never fills). `npm run build-storybook`
builds the host into `storybook-static/` and the refs into
`storybook-static/astro/` and `storybook-static/marko/`. The host's theme
toolbar does not reach composed refs; open the Astro or Marko Storybook on its
own (`/astro/` or `/marko/` on the published site, or port 6008 or 6007) to see
its stories in the light theme.

Astro components have no browser runtime, so they cannot render in a story on
their own. [`@storybook-astro/framework`](https://github.com/storybook-astro/storybook-astro)
bridges that with Astro's Container API: in dev it renders through middleware
over HMR, so args and the Controls panel drive a real Astro render; the static
build pre-renders each story ahead of time, which is why Controls are inert on
the published site.

Write a story with plain args. Slot content goes under the reserved `slots` key:

```ts
import Button from "../../src/astro/ui/Button.astro";

export default {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
};

export const Outline = {
  args: { variant: "outline", slots: { default: "Enquire now" } },
};
```

`tags: ["autodocs"]` is what generates a component's documentation page. The
props table and every description come from the component's own `Props` type and
frontmatter JSDoc, so documenting a prop means writing the JSDoc next to it —
not editing this file. That extraction needs `typescript` installed and a
`tsconfig.json` at the repo root; without them the build still succeeds and the
tables are silently empty.

Stories live in `stories/` rather than beside their components, because
`package.json#files` ships all of `src/` and co-located stories would land in
every consumer's `node_modules`. Which Storybook picks up a story is decided by
the globs in `.storybook/story-globs.ts`: HTML factory stories are named
`stories/create*.stories.ts`, Skin stories go in `stories/skin/`, and Astro
component stories go in `stories/ui/` (or are added to the Astro list).
`npm test` fails if a story file matches neither list, or both.

Storybook is a development-only concern. It is not part of the published package:
`files` limits the package to `src`, `marko.json` and the README, and installing this package
from Git pulls none of the Storybook dependencies.

### Published Storybook

`.github/workflows/storybook.yml` builds the Storybook and deploys it to GitHub
Pages when a release is published (and when the workflow is run by hand), at
[`https://ui.luxoticars.com.my`](https://ui.luxoticars.com.my). The site tracks
released versions, not every merge to `main`.

It uses the "GitHub Actions" Pages source rather than "Deploy from a branch", so
the build output never has to be committed. Enable it once under
**Settings → Pages → Build and deployment → Source: GitHub Actions**; until then
the deploy job fails.

The custom domain is configured in **Settings → Pages → Custom domain**, not by a
`CNAME` file (a file is ignored with the Actions source), and needs a DNS record
`ui  CNAME  luxoticars.github.io`. The build uses relative asset paths, so the same
output also works on a fork's preview at
`https://<your-user>.github.io/luxoticars-ui/`.

## Styling approach

Two conventions coexist, deliberately.

The footer predates the token table and is styled by `styles/footer.css`, which
reads design tokens as custom properties with literal fallbacks, so it renders in
an app with no Tailwind at all. That one stylesheet serves both APIs:
`Footer.astro` pulls it into its scoped `<style>` with an `@import`, which Astro
scopes exactly as it would inline rules, while `createFooter` has no build step
and leaves the import to the caller. One copy of the rules, so the two footers
cannot drift apart. `styles/logo.css` and the `logo` block work the same way, for
the wordmark both footers fall back to.

Class names in both are BEM — `footer`/`logo` as the block, `block__element` for every part, `block__element--modifier` for every variant — so a consuming app has a stable hook on every node.

The only tag-based selector is the focus ring for whatever fills the footer’s `logo` slot, since that slot can contain arbitrary markup.

Everything under `astro/ui/` ships Tailwind utility classes resolved against the
shared tokens. These are the design-system primitives; they assume Tailwind v4 and
the `@source` line above. `cn` (`clsx` + `tailwind-merge`) is exported as
`@luxoticars/ui/utils/cn` so a consumer can drop their own copy and keep a single
`tailwind-merge` in the bundle.

Tree-shaking: Astro components are reached one subpath at a time and there is no
barrel re-exporting them, so importing `Button` pulls in nothing else. Do not add an
`index.ts` that re-exports `.astro` files — that barrel is not shakeable and would
drag every component into every page's build graph.
