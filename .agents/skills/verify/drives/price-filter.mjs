// Drive for Marko `controls-price-filter--default`. Run:
//   node .agents/skills/verify/sb.mjs drive marko controls-price-filter--default .agents/skills/verify/drives/price-filter.mjs
import assert from "node:assert/strict";

export default async function ({ page, root, step, shot, actions, until }) {
  const min = root.getByRole("textbox", { name: "Minimum budget value" });
  const max = root.getByRole("textbox", { name: "Maximum budget value" });
  const apply = root.getByRole("button", { name: "Apply budget filter" });
  const preset = (name) => root.getByRole("checkbox", { name });
  const maxKnob = root.getByRole("slider", { name: "Maximum price selection knob" });
  const reported = [];
  // Collects Storybook actions; a one-argument callback arrives as that argument, not wrapped in an array.
  const lastAction = (name) => until(async () => {
    reported.push(...(await actions()));
    const hit = reported.filter((a) => a.name === name);
    assert.ok(hit.length, `no ${name} action yet`);
    reported.length = 0;
    return hit.at(-1).args;
  });

  step("pick the $25.00 to $60.00 preset");
  await preset("$25.00 to $60.00").click();
  assert.deepEqual(await lastAction("selection-change"), { value: "25-60", url: undefined, selected: true });
  await until(async () => {
    assert.equal(await min.inputValue(), "25");
    assert.equal(await max.inputValue(), "60");
    assert.equal(await preset("Under $25.00").isChecked(), false);
  });
  await shot("01-preset");

  step("type an inverted range and leave the field");
  await min.fill("1000");
  await max.fill("500");
  await max.press("Tab");
  await root.getByRole("alert").getByText("Minimum budget cannot be greater than maximum budget").waitFor();
  await until(async () => assert.equal(await apply.isDisabled(), true));
  assert.deepEqual((await actions()).filter((a) => a.name === "price-range-change"), []);
  await shot("02-invalid");

  step("fix the range and apply");
  await min.fill("100");
  await min.press("Tab");
  await apply.click();
  assert.deepEqual(await lastAction("price-range-change"), [{ paramKey: "price_min", paramValue: 100 }, { paramKey: "price_max", paramValue: 500 }]);
  await until(async () => {
    assert.equal(await root.getByRole("alert").textContent(), "");
    assert.equal(await preset("$25.00 to $60.00").isChecked(), false);
  });
  await shot("03-applied");

  step("move the max knob one bucket right with the keyboard");
  const before = Number(await maxKnob.inputValue());
  await maxKnob.focus();
  await page.keyboard.press("ArrowRight");
  const params = await lastAction("price-range-change");
  assert.equal(params[0].paramValue, 100);
  assert.equal(params[1].paramValue, 600, "the next bucket edge above 500 in the fixture is 600");
  await until(async () => {
    assert.equal(Number(await maxKnob.inputValue()), before + 1);
    assert.equal(await max.inputValue(), String(params[1].paramValue));
  });
}
