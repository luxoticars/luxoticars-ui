// Drive for the phone header over a scrolling page. Run at a phone width:
//   node .agents/skills/verify/sb.mjs drive marko components-site-header--mobile-scroll .agents/skills/verify/drives/site-header.mjs --width=390 --height=800
// Astro twin: node .agents/skills/verify/sb.mjs drive astro components-siteheader--hide-on-scroll .agents/skills/verify/drives/site-header.mjs --width=390 --height=800
import assert from "node:assert/strict";

export default async function ({ page, root, step, shot, until }) {
  const banner = root.getByRole("banner");
  const menuButton = banner.locator("summary[aria-label='Menu']");
  const panel = banner.getByRole("navigation", { name: "Main" });
  const shown = async () => banner.evaluate((el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top > -1; });

  step("open the menu: the Main links appear");
  await menuButton.click();
  await until(async () => assert.equal(await panel.isVisible(), true));
  assert.ok((await panel.getByRole("link").count()) > 0, "the menu has links");
  await shot("01-menu-open");

  step("Escape closes it and focus stays on the menu button");
  await page.keyboard.press("Escape");
  await until(async () => {
    assert.equal(await panel.isVisible(), false);
    assert.equal(await menuButton.evaluate((el) => el === document.activeElement), true);
  });
  await page.locator("main").click({ position: { x: 5, y: 5 } }); // move focus out: a focused bar never hides

  step("scroll down: the bar slides out of view");
  await page.mouse.move(195, 400);
  await page.mouse.wheel(0, 900);
  await until(async () => assert.equal(await shown(), false, "bar still visible after scrolling down"));
  await shot("02-scrolled-down");

  step("scroll up a little: the bar comes back");
  await page.mouse.wheel(0, -120);
  await until(async () => assert.equal(await shown(), true, "bar did not come back on scrolling up"));
  await shot("03-scrolled-up");
}
