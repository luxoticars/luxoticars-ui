// Drive for the "In A Form" menu button, the same for both renderers. Run either:
//   node .agents/skills/verify/sb.mjs drive marko components-lx-menu-button--in-a-form .agents/skills/verify/drives/menu-button.mjs
//   node .agents/skills/verify/sb.mjs drive astro components-menubutton--in-a-form .agents/skills/verify/drives/menu-button.mjs
import assert from "node:assert/strict";

export default async function ({ page, root, step, shot, until }) {
  const button = root.getByRole("button", { name: "Condition" });
  const menu = root.getByRole("menu", { name: "Condition" });
  const item = (name) => root.getByRole("menuitemcheckbox", { name });
  // What a surrounding <form> would submit: the enabled hidden inputs named "condition".
  const submitted = () => root.locator('input[type="hidden"][name="condition"]:not([disabled])').evaluateAll((els) => els.map((el) => el.value));

  step("start closed; note what a form would submit");
  if ((await button.getAttribute("aria-expanded")) === "true") await page.keyboard.press("Escape"); // an Astro story's play function leaves it open
  await until(async () => assert.equal(await button.getAttribute("aria-expanded"), "false"));
  const before = await submitted(); // ["used"] as the story is written; an Astro play function may have changed it
  const flip = (value) => (before.includes(value) ? "false" : "true");
  const after = ["new", "used", "recon"].filter((v) => (v === "recon" ? before.includes(v) : flip(v) === "true"));

  step("click the button: the menu opens with focus on the first item");
  await button.click();
  await menu.waitFor();
  await until(async () => assert.equal(await item("New").evaluate((el) => el === document.activeElement), true));
  await shot("01-open");

  step("Space toggles New; ArrowDown then Space toggles Used");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await until(async () => {
    assert.equal(await item("New").getAttribute("aria-checked"), flip("new"));
    assert.equal(await item("Used").getAttribute("aria-checked"), flip("used"));
  });
  await shot("02-toggled");

  step("Escape closes and returns focus to the button; a form would now submit the new choice");
  await page.keyboard.press("Escape");
  await until(async () => {
    assert.equal(await menu.isVisible(), false);
    assert.equal(await button.evaluate((el) => el === document.activeElement), true);
  });
  assert.deepEqual(await submitted(), after);
}
