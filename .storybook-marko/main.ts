import type { StorybookConfig } from "@storybook/marko-vite";

/*
  The Marko Storybook. `npm run build-storybook` builds it into
  storybook-static/marko/, and the host Storybook composes it through `refs`
  (.storybook/main.ts), so the published site shows it beside the HTML, Skin
  and Astro stories in one sidebar.

  Each tag keeps its stories.ts beside its index.marko (under src/marko, one folder per tag);
  package.json#files leaves them out of the package. The data the price stories
  share lives in stories-marko/, outside src/.
  @storybook/marko-vite adds @marko/vite itself.
*/
export default {
  framework: "@storybook/marko-vite",
  stories: ["../src/marko/**/stories.ts", "../src/marko/**/*.stories.ts"],
  staticDirs: [{ from: "../stories/assets", to: "/story-assets" }],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
} satisfies StorybookConfig;
