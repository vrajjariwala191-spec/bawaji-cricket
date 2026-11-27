#!/usr/bin/env node
// Runs figma-diff.mjs for every block in figma-blocks.json (or the names given).
// Refs are expected at .qa/figma/<name>-<width>.png (get_screenshot at 1×).
//
//   node tools/qa/figma-check.mjs [--base http://localhost:3000] [--width 1440] [name …]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, f) => { const i = args.indexOf(`--${n}`); return i > -1 ? args.splice(i, 2)[1] : f; };
const base = opt("base", "http://localhost:3000");
const width = opt("width", "1440");
const only = args;
const blocks = JSON.parse(readFileSync(join(here, "figma-blocks.json"), "utf8"));

for (const b of blocks.filter((x) => (!only.length || only.includes(x.name)) && (!x.widths || x.widths.includes(Number(width))))) {
  const argv = [
    join(here, "figma-diff.mjs"),
    "--url", base + b.path,
    "--ref", `.qa/figma/${b.name}-${width}.png`,
    "--selector", b.selector ?? `[data-figma="${b.node}"]`,
    "--width", width,
    "--name", `${b.name}-${width}`,
  ];
  if (b.heights?.[width]) argv.push("--height", String(b.heights[width]));
  const ev = b.evalAt?.[width] ?? b.eval;
  if (ev) argv.push("--eval", ev);
  try {
    process.stdout.write(execFileSync("node", argv, { encoding: "utf8" }));
  } catch (e) {
    console.log(`${b.name}: FAILED — ${(e.stderr || e.message).toString().split("\n")[0]}`);
  }
}
