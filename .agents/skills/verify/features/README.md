# @luxoticars/ui verification map

This directory is the maintained source for verifying what the components do for the person using a page built with them. Read this index before driving, then use the matching feature file as the recipe. The harness is `sb.mjs` in the parent directory, described in [../SKILL.md](../SKILL.md).

## Baseline preconditions

- Install Node 24.22.1, `npm ci`, and Chromium for Playwright (`npx playwright install chromium`).
- Set `export VERIFY_RUN=<name>` so this run's servers and evidence are separate from other runs.
- Start the Storybook that the feature names: `node .agents/skills/verify/sb.mjs up <host|astro|marko>`.
- Require `node .agents/skills/verify/sb.mjs doctor` to print `OK` for that Storybook.
- Never drive a server that this run did not start, including the user's own on ports 6006–6008.

## Driving conventions

- Each drive opens a fresh story iframe, so every recipe starts from the story's state after its play function has run.
- Use ARIA roles and accessible names over CSS classes or DOM position.
- Use real input: `click`, `page.keyboard.press`, `page.mouse.wheel`. Never dispatch synthetic events or call component code.
- Wait for state with `until`. Marko and Astro re-render after the event.
- Run the shipped drive first. Write a new drive only for a path that the map does not cover yet, then add it to the map.

## Proof and skip reporting

- A proof is the evidence folder that `drive` prints: screenshots and ARIA snapshots per step, plus `log.txt` with the steps, the Storybook actions and their arguments, and the result.
- Name the Storybook and the story id for every claim. A behaviour proven in Marko is not proven in Astro.
- Check the consumer-visible side effect too: callback arguments, hidden form inputs, `dialog.returnValue`.
- Report a story or entry point you could not drive, with the command and the reason. Do not report it as covered by another renderer.

## Feature entry contract

Each feature file starts with an H1 and one paragraph on the user-visible behaviour. Then come four H2s, in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with sb.mjs`, `Gotchas`.

## Features

- [Price filter](./price-filter.md) covers presets, typed min/max validation and submission, and the distribution graph's knobs (Marko).
- [Menu button](./menu-button.md) covers opening, roving focus, checking items, closing, and the values a form submits (Marko, Astro, Skin).
- [Dialog](./dialog.md) covers opening, initial focus, modal focus, Escape, and the returned choice (Astro, HTML).
- [Site header](./site-header.md) covers the phone menu and hide-on-scroll (Marko, Astro).

Not yet mapped: Card renderers (use `.agents/skills/card-composition/`), scrolling item cards, progress stepper, seller summary, program badge, footer, buttons.
