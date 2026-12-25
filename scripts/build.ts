import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { list, PLATFORM_LABELS, readProjects, ROOT, SECTIONS, visible, type Row } from "./catalog.ts";

const START = "<!-- projects:start -->";
const END = "<!-- projects:end -->";

function entry(row: Row): string {
  const parts = [`- [${row.name}](${row.url}): ${row.description}`, `**For:** ${row.best_for}`];
  const platforms = list(row.platforms).map((platform) => PLATFORM_LABELS[platform]);
  parts.push(`**Runs on:** ${new Intl.ListFormat("en").format(platforms)}.`);
  if (row.demo_url) parts.push(`[Try it](${row.demo_url}).`);
  if (row.license === "none") parts.push("**No licence.**");
  return parts.join(" ");
}

export function renderProjects(rows: Row[]): string {
  const shown = visible(rows);
  if (shown.length === 0) return "The first projects are being checked. They will appear here soon.";

  const blocks: string[] = [];
  const best = shown.filter((row) => row.tier === "best");
  if (best.length > 0) blocks.push(`## Best picks\n\nWe built each of these and ran its tests.\n\n${best.map(entry).join("\n")}`);
  for (const section of SECTIONS) {
    const inSection = shown.filter((row) => row.section === section.id && row.tier !== "best");
    if (inSection.length > 0) blocks.push(`## ${section.title}\n\n${section.intro}\n\n${inSection.map(entry).join("\n")}`);
  }
  return blocks.join("\n\n");
}

export function renderReadme(current: string, rows: Row[]): string {
  const start = current.indexOf(START);
  const end = current.indexOf(END);
  if (start < 0 || end < start) throw new Error(`README.md needs ${START} and ${END}`);
  return `${current.slice(0, start + START.length)}\n\n${renderProjects(rows)}\n\n${current.slice(end)}`;
}

if (import.meta.main) {
  const path = resolve(ROOT, "README.md");
  const current = readFileSync(path, "utf8");
  const next = renderReadme(current, readProjects());
  if (!process.argv.includes("--check")) writeFileSync(path, next);
  else if (current !== next) {
    console.error("README.md is out of date. Run: bun run build");
    process.exit(1);
  }
}
