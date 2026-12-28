#!/usr/bin/env node
// Drives this repo's Storybooks the way a reader of the stories would: starts dev servers on
// free ports, renders one story in Chromium, runs a drive script, and keeps the evidence.
// Usage is in SKILL.md beside this file.
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, readlinkSync, writeFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { createServer } from "node:net";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const CONFIGS = { host: ".storybook", astro: ".storybook-astro", marko: ".storybook-marko" };
const RUN = process.env.VERIFY_RUN || "local";
// Keyed by checkout too, so two worktrees using the same VERIFY_RUN never share or reuse each other's servers.
const CHECKOUT = `${REPO.split("/").pop()}-${createHash("sha1").update(REPO).digest("hex").slice(0, 8)}`;
const DIR = join(process.env.VERIFY_ROOT || "/tmp/luxoticars-ui-verify", CHECKOUT, RUN);
// One file per Storybook, so concurrent `up`/`down` in one run never overwrite each other's entry.
const STATE = join(DIR, "state");
const EVIDENCE = join(DIR, "evidence");

const readState = () => {
  const state = {};
  for (const f of existsSync(STATE) ? readdirSync(STATE) : []) {
    // A concurrent `down` can remove a file between the listing and the read.
    try { if (f.endsWith(".json")) state[f.slice(0, -5)] = JSON.parse(readFileSync(join(STATE, f), "utf8")); } catch {}
  }
  return state;
};
const saveInstance = (name, entry) => (mkdirSync(STATE, { recursive: true }), writeFileSync(join(STATE, `${name}.json`), JSON.stringify(entry, null, 2)));
const dropInstance = (name) => rmSync(join(STATE, `${name}.json`), { force: true });
const rev = () => execFileSync("git", ["-C", REPO, "rev-parse", "--short", "HEAD"]).toString().trim();
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const die = (msg) => { console.error(msg); process.exit(1); };
const sbOf = (name) => (CONFIGS[name] ? name : die(`Unknown Storybook "${name}". Use one of: ${Object.keys(CONFIGS).join(", ")}`));
const instance = (name) => {
  const s = readState()[sbOf(name)] || die(`No ${name} instance in run "${RUN}". Run: node .agents/skills/verify/sb.mjs up ${name}`);
  return s.pid ? s : die(`${name} is still starting in run "${RUN}" (\`up\` pid ${s.reserving}).`);
};
const freePort = () => new Promise((ok) => { const s = createServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); }); });

async function index(port) {
  const res = await fetch(`http://127.0.0.1:${port}/index.json`);
  if (!res.ok) throw new Error(`index.json ${res.status}`);
  return Object.values((await res.json()).entries).filter((e) => e.type === "story");
}

// Ready means a story renders, not just that the port answers: the first iframe load compiles the stories.
async function waitReady(name, port, pid, log) {
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    if (!alive(pid)) die(`${name} Storybook exited during startup. Log: ${log}`);
    try { const stories = await index(port); if (stories.length) return stories; } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  die(`${name} Storybook not ready after 180s. Log: ${log}`);
}

// Claim the name before spawning: the state file is created exclusively, so of two `up <sb>` in one
// run only one starts a server. Returns false when this run already has a live one.
function reserve(name) {
  mkdirSync(STATE, { recursive: true });
  const file = join(STATE, `${name}.json`);
  try {
    writeFileSync(file, JSON.stringify({ reserving: process.pid }), { flag: "wx" });
    return true;
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
  }
  const live = (s) => {
    if (s.pid && ours(s)) return true;
    if (s.reserving && alive(s.reserving)) die(`Another \`up ${name}\` (pid ${s.reserving}) is starting it in run "${RUN}". Wait for it, then run doctor.`);
    return false;
  };
  if (live(readState()[name] ?? {})) return false;
  // The entry is stale (a crashed `up` or a dead server). Take it over under a lock directory, which
  // only one process can create, and re-read it inside: a racing `up` may have claimed it meanwhile.
  const lock = `${file}.lock`;
  try { mkdirSync(lock); } catch (e) {
    if (e.code === "EEXIST") die(`Another \`up ${name}\` is claiming it in run "${RUN}". If none is running, remove ${lock}.`);
    throw e;
  }
  try {
    if (live(readState()[name] ?? {})) return false;
    writeFileSync(file, JSON.stringify({ reserving: process.pid }));
    return true;
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}

async function up(name) {
  sbOf(name);
  if (!reserve(name)) {
    const s = readState()[name];
    return console.log(`${name} already up: http://127.0.0.1:${s.port} (pid ${s.pid})`);
  }
  const port = Number(process.env.VERIFY_PORT) || (await freePort());
  mkdirSync(join(DIR, "logs"), { recursive: true });
  const log = join(DIR, "logs", `${name}.log`);
  const out = openSync(log, "a");
  const child = spawn(join(REPO, "node_modules/.bin/storybook"), ["dev", "-p", String(port), "-c", CONFIGS[name], "--ci", "--no-open", "--host", "127.0.0.1"], {
    cwd: REPO, detached: true, stdio: ["ignore", out, out], env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: "1" },
  });
  child.unref();
  saveInstance(name, { pid: child.pid, port, rev: rev(), repo: REPO, log, started: new Date().toISOString() });
  const stories = await waitReady(name, port, child.pid, log);
  await withStory(name, stories[0].id, async () => {}, { quiet: true }); // warm the first render
  console.log(`${name} ready: http://127.0.0.1:${port} (pid ${child.pid}, ${stories.length} stories, rev ${rev()})`);
}

// The pids listening on a TCP port: lsof where it exists, else Linux /proc (slim images ship no lsof).
// null means neither is available, so ownership cannot be checked.
function listeners(port) {
  try {
    return execFileSync("lsof", ["-nP", "-t", `-iTCP:${port}`, "-sTCP:LISTEN"]).toString().trim().split("\n").filter(Boolean).map(Number);
  } catch (e) {
    if (e.code !== "ENOENT") return []; // lsof ran and found no listener
  }
  if (process.platform !== "linux") return null;
  const hex = port.toString(16).toUpperCase().padStart(4, "0");
  const inodes = new Set();
  for (const table of ["/proc/net/tcp", "/proc/net/tcp6"]) {
    if (!existsSync(table)) continue;
    for (const row of readFileSync(table, "utf8").trim().split("\n").slice(1)) {
      const cols = row.trim().split(/\s+/);
      if (cols[1].endsWith(`:${hex}`) && cols[3] === "0A") inodes.add(`socket:[${cols[9]}]`); // 0A = LISTEN
    }
  }
  const pids = [];
  for (const pid of readdirSync("/proc").filter((d) => /^\d+$/.test(d))) {
    try { if (readdirSync(`/proc/${pid}/fd`).some((fd) => inodes.has(readlinkSync(`/proc/${pid}/fd/${fd}`)))) pids.push(Number(pid)); } catch {}
  }
  return pids;
}

function processGroup(pid) {
  try {
    if (process.platform === "linux") return Number(readFileSync(`/proc/${pid}/stat`, "utf8").split(") ").pop().split(" ")[2]);
    return Number(execFileSync("ps", ["-o", "pgid=", "-p", String(pid)]).toString().trim());
  } catch { return null; }
}

async function doctor() {
  const state = readState();
  const names = Object.keys(state);
  if (!names.length) die(`No instances in run "${RUN}" (${STATE}). Nothing to drive.`);
  let ok = true;
  for (const name of names) {
    const s = state[name];
    if (!s.pid) { console.log(`...  ${name} is still starting (\`up\` pid ${s.reserving})`); ok = false; continue; }
    const problems = [];
    if (!alive(s.pid)) problems.push(`pid ${s.pid} is not running`);
    const owner = listeners(s.port);
    const notes = [];
    if (owner === null) notes.push(`port ownership not checked: no lsof and no /proc on ${process.platform}`);
    else if (!owner.some((p) => processGroup(p) === s.pid)) problems.push(`port ${s.port} is not owned by this run's process group (listeners: ${owner.join(", ") || "none"})`);
    if (s.repo !== REPO) problems.push(`started from ${s.repo}, not ${REPO}`);
    if (s.rev !== rev()) problems.push(`started at ${s.rev}, checkout is now ${rev()} (source edits hot-reload; a new commit may need a restart)`);
    let count = 0;
    try { count = (await index(s.port)).length; } catch (e) { problems.push(`index.json: ${e.message}`); }
    ok &&= problems.length === 0;
    console.log(`${problems.length ? "BAD " : "OK  "} ${name} http://127.0.0.1:${s.port} pid ${s.pid} ${count} stories${[...problems, ...notes].map((p) => `\n     - ${p}`).join("")}`);
  }
  process.exit(ok ? 0 : 1);
}

async function ids(name, grep = "") {
  for (const e of await index(instance(name).port)) if (`${e.id} ${e.title} ${e.name}`.toLowerCase().includes(grep.toLowerCase())) console.log(`${e.id}\t${e.title} / ${e.name}`);
}

async function withStory(name, id, fn, { quiet = false, width = 1280, height = 900, label = "" } = {}) {
  const { port } = instance(name);
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const out = join(EVIDENCE, `${name}--${id}`, `${new Date().toISOString().replace(/[:.]/g, "-")}${label ? `-${label}` : ""}`);
  const lines = [];
  const note = (l) => { lines.push(`${new Date().toISOString()} ${l}`); if (!quiet) console.log(l); };
  let failed = null;
  try {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(10_000);
    page.on("console", (m) => m.type() === "error" && note(`console.error: ${m.text()}`));
    const pageErrors = [];
    page.on("pageerror", (e) => { pageErrors.push(e.message); note(`pageerror: ${e.message}`); });
    // Storybook reports a failing play function on its channel, not in the render phase (that still
    // ends "finished"). Catch the channel as the preview creates it, before the play runs.
    await page.addInitScript(() => {
      const failures = (window.__verifyStoryErrors = []);
      let channel;
      Object.defineProperty(window, "__STORYBOOK_ADDONS_CHANNEL__", {
        configurable: true,
        get: () => channel,
        set: (value) => {
          channel = value;
          for (const event of ["playFunctionThrewException", "storyThrewException", "unhandledErrorsWhilePlaying", "storyErrored"])
            value.on(event, (e) => failures.push(`${event}: ${e?.message ?? e?.description ?? JSON.stringify(e)}`));
        },
      });
    });
    const url = `http://127.0.0.1:${port}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`;
    note(`open ${url} at ${width}x${height}`);
    await page.goto(url);
    const root = page.locator("#storybook-root");
    await root.locator(":scope > *").first().waitFor({ timeout: 60_000 });
    // The story's own play function runs on load and can open menus or type into fields. Start after it.
    const render = await page.waitForFunction(() => {
      const r = window.__STORYBOOK_PREVIEW__?.currentRender;
      return r && ["finished", "completed", "errored", "aborted"].includes(r.phase) && { phase: r.phase, play: !!r.story?.playFunction };
    }, null, { timeout: 60_000 }).then((h) => h.jsonValue());
    note(`story render ${render.phase}${render.play ? " (its play function ran first; the page starts in its end state)" : ""}`);
    // A story whose own play function failed is broken before the drive starts; never report it as a pass.
    const storyErrors = await page.evaluate(() => window.__verifyStoryErrors);
    for (const e of storyErrors) note(`story error ${e}`);
    if (!quiet && (storyErrors.length || !["finished", "completed"].includes(render.phase)))
      throw new Error(`the story itself failed before the drive (render ${render.phase}${storyErrors.length ? `, ${storyErrors[0]}` : ""})`);
    // Storybook actions (argTypes `action: ...`) are how a story reports its callbacks; record each one.
    await page.evaluate(() => {
      window.__verifyActions = [];
      window.__STORYBOOK_ADDONS_CHANNEL__?.on("storybook/actions/action-event", (e) => window.__verifyActions.push({ name: e.data.name, args: e.data.args }));
    });
    const actions = async () => {
      const list = await page.evaluate(() => window.__verifyActions.splice(0));
      for (const a of list) note(`action ${a.name} ${JSON.stringify(a.args)}`);
      return list;
    };
    if (!quiet) mkdirSync(out, { recursive: true });
    const shot = async (tag) => {
      if (quiet) return;
      await page.screenshot({ path: join(out, `${tag}.png`), fullPage: true });
      writeFileSync(join(out, `${tag}.aria.yml`), await root.ariaSnapshot());
      note(`evidence ${tag}.png ${tag}.aria.yml`);
    };
    await shot("00-before");
    // Marko and Astro islands re-render after the event that caused it; poll for the state, never read it once.
    const until = async (check, timeout = 5000) => {
      const end = Date.now() + timeout;
      for (;;) {
        try { return await check(); } catch (e) { if (Date.now() > end) throw e; }
        await page.waitForTimeout(50);
      }
    };
    await fn({ page, root, step: (l) => note(`step: ${l}`), shot, actions, until, out });
    await actions();
    await shot("99-after");
    // An uncaught error anywhere on the page (a timer, a handler the script never touched) fails the drive.
    if (!quiet && pageErrors.length) throw new Error(`uncaught page error: ${pageErrors[0]}`);
  } catch (e) {
    failed = e;
    note(`FAIL: ${e.message.split("\n")[0]}`);
  } finally {
    await browser.close();
    if (!quiet) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, "log.txt"), `${lines.join("\n")}\nresult: ${failed ? "FAIL" : "PASS"}\n`); console.log(`${failed ? "FAIL" : "PASS"} evidence: ${out}`); }
  }
  if (failed) { if (!quiet) console.error(failed.stack); process.exit(1); }
}

async function drive(...args) {
  const [name, id, script] = args.filter((a) => !a.startsWith("--"));
  if (!id) die("usage: sb.mjs drive <sb> <story-id> [script.mjs] [--width=N --height=N --label=x]");
  const opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((f) => f.slice(2).split("=")));
  const fn = script ? (await import(pathToFileURL(resolve(script)).href)).default : async () => {};
  await withStory(name, id, fn, { width: Number(opt.width) || 1280, height: Number(opt.height) || 900, label: opt.label || "" });
}

// The group leader is still the `storybook dev` this run started on this port, not a reused pid.
function ours(s) {
  try {
    const args = process.platform === "linux"
      ? readFileSync(`/proc/${s.pid}/cmdline`, "utf8").split("\0").join(" ")
      : execFileSync("ps", ["-o", "args=", "-p", String(s.pid)]).toString();
    // The binary path pins this checkout; the port pins this server.
    return args.includes(join(REPO, "node_modules/.bin/storybook")) && args.includes(` -p ${s.port} `);
  } catch { return false; }
}

async function down(name) {
  for (const n of name ? [sbOf(name)] : Object.keys(readState())) {
    const s = readState()[n];
    if (!s) continue;
    if (!s.pid) { // only reserved: an `up` that is still starting, or one that crashed before spawning
      if (!alive(s.reserving)) dropInstance(n);
      else console.log(`${n}: an \`up\` (pid ${s.reserving}) is still starting it; run down again once it is ready`);
      continue;
    }
    if (!ours(s)) {
      console.log(`${n}: pid ${s.pid} is no longer this run's storybook dev on port ${s.port}; dropped the entry, signalled nothing`);
    } else {
      // The Astro Storybooks take a few seconds to exit on SIGTERM; wait, then force the group.
      const group = () => { try { process.kill(-s.pid, 0); return true; } catch { return false; } };
      try { process.kill(-s.pid, "SIGTERM"); } catch {}
      for (let i = 0; i < 100 && group(); i++) await new Promise((r) => setTimeout(r, 100));
      if (group() && ours(s)) { try { process.kill(-s.pid, "SIGKILL"); } catch {} }
      console.log(`stopped ${n} (process group ${s.pid})`);
    }
    dropInstance(n);
    rmSync(join(DIR, "logs", `${n}.log`), { force: true });
  }
  // Only this instance's files go: a concurrent `up` in the same run may be writing its own.
  console.log(`evidence kept: ${EVIDENCE}`);
}

const [cmd, ...args] = process.argv.slice(2);
const verbs = { up, doctor, ids, drive, down };
if (!verbs[cmd]) die("usage: sb.mjs up <host|astro|marko> | doctor | ids <sb> [grep] | drive <sb> <story-id> [script.mjs] [--width=N --height=N --label=x] | down [sb]");
await verbs[cmd](...args);
