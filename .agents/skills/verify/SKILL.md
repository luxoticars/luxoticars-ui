---
name: verify
description: Drive @luxoticars/ui components the way a user does, in a real Chromium against this repo's own Storybooks (HTML/Skin host, Astro, Marko), and keep screenshots, ARIA snapshots and callback logs as proof. Use after changing a component, its resolver in src/utils, its script in src/scripts or its CSS, before claiming the change works.
---

This package is a component library, so the user surface is a rendered component. There are three Storybooks, and each renders every story in isolation:

| Storybook | Config | Holds | Story ids look like |
|---|---|---|---|
| `host` | `.storybook` | HTML builders (`HTML/*`), stylesheet-only `Skin/*` | `html-createdialog--confirm` |
| `astro` | `.storybook-astro` | Astro components (`Components/*`) | `components-dialog--confirm` |
| `marko` | `.storybook-marko` | Marko tags (`Components/lx-*`, `Controls/*`) | `controls-price-filter--default` |

The helper `.agents/skills/verify/sb.mjs` starts dev servers on free ports, opens one story's iframe in Chromium, runs a drive script with real mouse and keyboard input, and writes evidence. Run every command from the repo root.

## Setup (once per checkout)

Use Node 24.22.1 (`nvm use`), then run `npm ci` and `npx playwright install chromium`. The helper imports `playwright` from `node_modules`.

## Launch

```sh
export VERIFY_RUN=my-change            # names this run; separate runs get separate servers and folders
node .agents/skills/verify/sb.mjs up marko    # and/or: up astro, up host
```

`up` prints `marko ready: http://127.0.0.1:<port> (pid …, <n> stories, rev …)` once `index.json` lists stories and a first story has rendered in Chromium. That takes about 5–10 s. Expect roughly 87 Marko, 127 Astro and 57 host stories. Each server is a `storybook dev` process in its own process group on a random free port (`VERIFY_PORT=<n>` fixes the port). Its log is `/tmp/luxoticars-ui-verify/<checkout>/$VERIFY_RUN/logs/<sb>.log`. Source edits hot-reload, so you can edit and drive again without restarting. `<checkout>` is the repo folder name plus a hash of its path (for example `luxoticars-ui-1a2b3c4d`), so worktrees never share servers or state. `up`, `down` and every `drive` print the full path. Within one run each Storybook starts once: a second `up` of the same one refuses while the first is starting and prints `already up` after it.

Never drive ports 6006, 6007 or 6008. Those belong to the user's own `npm run storybook*` sessions. Only drive what `up` started in your `VERIFY_RUN`.

## Doctor

```sh
node .agents/skills/verify/sb.mjs doctor
```

Each instance in the run gets `OK` or `BAD` with reasons. The checks are: the process is alive, the port is owned by this run's process group (read with `lsof`, or from `/proc` on Linux without `lsof`; where neither exists, `doctor` says ownership was not checked), the server was started from this checkout, the checkout is at the same commit (a new commit after `up` is only reported), and `index.json` answers. Exit code 0 means every instance is worth driving. Run it first whenever anything looks off.

## Drive

Find a story id (a case-insensitive substring match on id, title and name):

```sh
node .agents/skills/verify/sb.mjs ids marko price-filter
```

Render one story and run a drive script:

```sh
node .agents/skills/verify/sb.mjs drive <sb> <story-id> [script.mjs] [--width=390 --height=800] [--label=name]
```

Leave out the script to just capture the rendered story. A drive script default-exports `async ({ page, root, step, shot, actions, until }) => {}`:

- `page` is the Playwright page, and `root` is `#storybook-root`. Use roles and accessible names (`root.getByRole("button", { name: "Condition" })`), not classes or positions. A native modal `<dialog>` is in the top layer, so find it with `page.getByRole`.
- `step("…")` logs what the user does. `shot("01-name")` saves `01-name.png` and `01-name.aria.yml`.
- `actions()` returns and logs the Storybook actions fired since the last call. A story's callbacks are actions (argTypes `action: "…"`), so this is how you observe `onChange` and similar callbacks. A one-argument callback arrives as that argument, not wrapped in an array.
- `until(async () => { assert… })` retries for 5 s. Marko and Astro update the DOM after the event that caused the change, so wait for state with `until` and do not read it once.
- Any thrown error fails the drive (exit code 1). Locator calls time out after 10 s.
- An uncaught page error (`pageerror` in the log) fails the drive, even when the script's assertions pass.
- If the story's own play function fails, the drive fails before the script runs (`story error playFunctionThrewException: …` in the log). Storybook still ends that render as `finished`, so the helper listens for the failure on Storybook's channel.

The maintained drives are in `.agents/skills/verify/drives/`. The feature map lists which story each one targets: [features/README.md](features/README.md).

## Evidence

Each drive writes `/tmp/luxoticars-ui-verify/<checkout>/$VERIFY_RUN/evidence/<sb>--<story-id>/<timestamp>[-label]/`:

- `00-before.png` / `.aria.yml`: the story as loaded.
- `NN-*.png` / `.aria.yml`: the shots taken along the way.
- `99-after.*`: the final state.
- `log.txt`: the URL and viewport, every step, every action with its arguments, `console.error` and page errors, and `result: PASS|FAIL`.

What counts as proof:

- Drive the real user path: clicks, keys and wheel events through Playwright. Do not call a component's internals or dispatch synthetic events. The stories' own play functions already do that, and `npm run test:stories` runs them.
- Capture the action and the resulting state. Shoot after each meaningful step, not only at the end.
- Check the side effect a consuming app sees, not only what is on screen: the callback's arguments (`actions()`), the hidden inputs a form would submit, a dialog's `returnValue`.
- Prove each new assertion can fail. Run it once against a broken variant: a planted change in `src/` (hot-reloaded, then reverted) or a sibling story without the behaviour, such as `hide-on-scroll-off`.
- A component rendered in more than one Storybook is verified only in the renderers you drove. Say which ones.

## Cleanup

```sh
node .agents/skills/verify/sb.mjs down          # or: down marko
```

`down` sends SIGTERM to the process group that `up` started for each instance, recorded in `state/<sb>.json`. It first checks that the group leader is still that `storybook dev` (this checkout's `node_modules/.bin/storybook`) on that port; a stale entry is dropped without signalling anything. It waits up to 10 s for the group to exit, then sends SIGKILL. It never kills by name. It removes each stopped instance's `state/<sb>.json` and `logs/<sb>.log` (never the whole folders, which a concurrent `up` may be using) and keeps `evidence/`, then prints that folder's path. Run it after failed attempts too. Delete `/tmp/luxoticars-ui-verify/<checkout>/$VERIFY_RUN` yourself once the evidence is no longer needed.

## Gotchas

- **The story's play function runs first.** Many stories in all three Storybooks have play functions. The helper waits until the story finishes rendering (`story render finished` in the log, with a note when a play ran). So the page starts in the play's end state, which can be a menu left open or boxes already checked. Read the starting state before you assert changes. `drives/menu-button.mjs` shows how.
- The host Storybook's sidebar composes the others through `refs` pointing at `localhost:6007/6008`. The helper opens story iframes directly, so it never needs the refs.
- A new commit after `up` shows in `doctor` as a revision mismatch. Source edits hot-reload, but restart (`down` then `up`) after changes to `package.json`, `marko.json`, `.storybook*` or dependencies.
- `astro check` creates `.astro/`, which is not gitignored. This skill does not create it, and nothing here writes inside the repo.
- Card layout and decoration have their own bounded browser check: `.agents/skills/card-composition/`. The price graph's knob logic has an exhaustive check: `.agents/skills/price-knobs/`.
