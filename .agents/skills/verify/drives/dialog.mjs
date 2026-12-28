// Drive for the Confirm dialog, the same for both renderers. Run either:
//   node .agents/skills/verify/sb.mjs drive astro components-dialog--confirm .agents/skills/verify/drives/dialog.mjs
//   node .agents/skills/verify/sb.mjs drive host html-createdialog--confirm .agents/skills/verify/drives/dialog.mjs
import assert from "node:assert/strict";

export default async function ({ page, root, step, shot, until }) {
  const trigger = root.getByRole("button", { name: "Delete listing" });
  const dialog = page.getByRole("alertdialog", { name: "Delete this listing?" });
  const focused = (locator) => locator.evaluate((el) => el === document.activeElement);

  step("click the trigger: a modal alertdialog opens with focus on the safe choice");
  await trigger.click();
  await dialog.waitFor();
  await until(async () => assert.equal(await focused(dialog.getByRole("button", { name: "Cancel" })), true));
  await shot("01-open");

  step("Tab never reaches the page behind the dialog");
  // A native modal <dialog> lets Tab pass to the browser's own UI (activeElement is <body>), then back in; that is not a leak.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    const where = await dialog.evaluate((d) => (d.contains(document.activeElement) ? "dialog" : document.activeElement === document.body ? "browser" : document.activeElement.outerHTML.slice(0, 80)));
    assert.ok(where === "dialog" || where === "browser", `Tab ${i + 1} reached the page: ${where}`);
  }

  step("Escape closes and returns focus to the trigger");
  await page.keyboard.press("Escape");
  await until(async () => {
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await focused(trigger), true);
  });

  step("reopen and choose Delete: the dialog closes, focus returns to the trigger, and its result is Delete's value");
  await trigger.click();
  const del = dialog.getByRole("button", { name: "Delete" });
  const handle = await dialog.elementHandle();
  await del.click();
  await until(async () => {
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await focused(trigger), true, "focus returns to the trigger after a choice");
  });
  const result = await handle.evaluate((d) => d.returnValue);
  step(`returnValue ${JSON.stringify(result)}`);
  assert.equal(result, "delete", "the page learns the choice through returnValue");
}
