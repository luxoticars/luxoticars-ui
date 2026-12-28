# Menu button

A button labelled with a filter name, such as "Condition", opens a menu of choices. The user checks or picks items with mouse or keyboard and closes the menu. A surrounding form submits the checked values.

## Sub-features

- `menu-open` opens on click or on ArrowDown, with focus on the first enabled item.
- `menu-keys` covers ArrowDown/Up wrap, Home/End, typeahead letters, and skipped disabled items.
- `menu-check` toggles a `checkbox` item with Space or a click. A `radio` item picks one.
- `menu-close` closes on Escape and returns focus to the button. A click outside also closes it.
- `menu-form` adds an enabled hidden input named after the menu's `name` for each checked item.
- `menu-busy` sets `aria-busy`, shows a running ring, and announces a status (the Busy story).

## How to get to it (user POV)

- Click or tap the button.
- Tab to the button and press ArrowDown, Enter or Space.

## Driving it with sb.mjs

Preconditions:

- The renderer's Storybook is up (`up marko` and/or `up astro`) and `doctor` is `OK`.
- Marko story `components-lx-menu-button--in-a-form` has no play function and starts closed with Used checked. Astro story `components-menubutton--in-a-form` runs a play function first, which leaves the menu open and New checked as well.

- **Check and submit.** Run `node .agents/skills/verify/sb.mjs drive marko components-lx-menu-button--in-a-form .agents/skills/verify/drives/menu-button.mjs` and the same with `astro components-menubutton--in-a-form`. The drive reads what a form would submit, closes the menu if a play left it open, and clicks "Condition". The menu "Condition" opens with focus on "New". Space toggles New, and ArrowDown then Space toggles Used. Each `aria-checked` flips. Escape closes the menu and focus returns to the button. The enabled `input[type=hidden][name=condition]` values then match the toggled set.
- **Keyboard map, disabled items, radio, busy.** `npm run test:stories` covers these with synthetic events (`stories/menu-button-play.ts`). To prove them with real keys, write a drive against `--with-disabled-item`, `--radio` or `--busy`, and add it here.
- **Skin.** The host `Skin/menu-button` stories are CSS-only. Capture them with `drive host <id>` without a script, and compare the screenshots.
- **Proof.** Use `01-open` and `02-toggled` from the evidence folder, plus `log.txt`.

## Gotchas

- The Astro stories run a play function before the drive starts, so read the starting state and don't assume it.
- Unchecked items keep their hidden input but disable it, so select `:not([disabled])` to see what a form would submit.
- The Marko tag and the Astro component share `src/utils/menu-button.js`. A change there needs both renderers driven.
