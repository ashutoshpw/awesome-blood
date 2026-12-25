import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { LICENSE_LABELS, list, PLATFORM_LABELS, readProjects, ROOT, SECTIONS, visible, type Row } from "./catalog.ts";

const START = "<!-- projects:start -->";
const END = "<!-- projects:end -->";

function entry(row: Row): string {
  const parts = [`- [${row.name}](${row.url}): ${row.description}`];
  if (row.tier === "best") parts.push(`*${row.best_for}*`);
  const platforms = list(row.platforms).map((platform) => PLATFORM_LABELS[platform]);
  if (platforms.length > 0) parts.push(`Runs on ${new Intl.ListFormat("en").format(platforms)}.`);
  if (row.demo_url) parts.push(`[Try it](${row.demo_url}).`);
  if (row.license in LICENSE_LABELS) parts.push(`**${LICENSE_LABELS[row.license]}.**`);
  if (row.tests === "no") parts.push("No tests.");
  return parts.join(" ");
}

const anchor = (title: string) => title.toLowerCase().replaceAll(/[^a-z0-9 -]/g, "").replaceAll(" ", "-");

export function renderProjects(rows: Row[]): string {
  const shown = visible(rows);
  if (shown.length === 0) return "The first projects are being checked. They will appear here soon.";

  const contents: string[] = [];
  const blocks: string[] = [];
  for (const section of SECTIONS) {
    const inSection = shown.filter((row) => row.section === section.id);
    if (inSection.length === 0) continue;
    const best = inSection.filter((row) => row.tier === "best");
    const others = inSection.filter((row) => row.tier !== "best");
    contents.push(`- [${section.title}](#${anchor(section.title)}) (${inSection.length})`);
    blocks.push(`## ${section.title}`, section.intro);
    if (best.length > 0) blocks.push("### Best picks", best.map(entry).join("\n"));
    if (best.length > 0 && others.length > 0) blocks.push("### More");
    if (others.length > 0) blocks.push(others.map(entry).join("\n"));
  }
  const total = `${shown.length} projects, ${shown.filter((row) => row.tier === "best").length} of them best picks.`;
  return [`## What do you want to do?`, total, contents.join("\n"), ...blocks].join("\n\n");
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
