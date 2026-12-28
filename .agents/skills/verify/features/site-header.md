# Site header

The bar at the top of every page has the logo, the main links (desktop) or a "Menu" button (phone), and the "Advertise your car" call to action. With hide-on-scroll, it slides away while the reader scrolls down and returns as soon as they scroll up.

## Sub-features

- `menu-toggle`: the phone "Menu" button opens the "Main" links panel.
- `menu-close`: Escape, a tap outside, tabbing out, or following a link closes the panel. Escape keeps focus on the button.
- `hide-on-scroll`: scrolling down hides the bar and a small scroll up brings it back. It stays while the menu is open or the bar has focus.
- `always-visible`: with `hideOnScroll=false`, the bar never hides.
- Desktop vs phone entries: the consuming app picks `desktop` or `mobile` per request.

## How to get to it (user POV)

- Tap "Menu" on a phone-width page.
- Scroll the page with a wheel or touch.

## Driving it with sb.mjs

Preconditions:

- `up marko` and/or `up astro` is ready and `doctor` is `OK`.
- Marko story `components-site-header--mobile-scroll` or Astro story `components-siteheader--hide-on-scroll`. Both put the bar over a long scrolling page and import `hide-on-scroll.css`.

- **Menu and scroll.** Run `node .agents/skills/verify/sb.mjs drive marko components-site-header--mobile-scroll .agents/skills/verify/drives/site-header.mjs --width=390 --height=800` and the same with `astro components-siteheader--hide-on-scroll`. The drive clicks "Menu" and the navigation "Main" shows links. Escape hides the panel with focus on "Menu". Clicking the page moves focus away. A 900px wheel down moves the banner fully above the viewport, and a 120px wheel up brings it back.
- **Control.** Run the same drive against `marko components-site-header--hide-on-scroll-off` (it also works at 390px). It must FAIL at "bar still visible after scrolling down". If it passes, the drive is not measuring hiding.
- **Proof.** Use `01-menu-open`, `02-scrolled-down` and `03-scrolled-up` from the evidence folder.

## Gotchas

- A bar that holds focus never hides, by design. Move focus to the page before scrolling.
- Hiding is opt-in through `hide-on-scroll.css`. Stories outside the scroll set don't import it, so the bar never hides there.
- With `prefers-reduced-motion: reduce`, the bar never moves. Playwright's default does not reduce motion.
- Phone-width stories must be driven with `--width=390`. At the default 1280, the desktop links show and "Menu" may be hidden.
