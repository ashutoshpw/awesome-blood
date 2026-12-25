import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { readProjects, ROOT } from "./catalog.ts";
import type { Activity } from "./export.ts";

// Updates data/activity.json from GitHub, and reports repositories and demo pages that stopped answering.
const path = resolve(ROOT, "data/activity.json");
const previous: Activity = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
const token = process.env.GITHUB_TOKEN;
const headers = { accept: "application/vnd.github+json", ...(token && { authorization: `Bearer ${token}` }) };
const next: Activity = {};
const broken: string[] = [];

async function github(route: string) {
  const response = await fetch(`https://api.github.com/${route}`, { headers, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return response.json();
}

for (const row of readProjects()) {
  if (previous[row.id]) next[row.id] = previous[row.id];
  const repo = row.url.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)$/)?.[1];
  if (repo) {
    try {
      const [info, commits] = await Promise.all([github(`repos/${repo}`), github(`repos/${repo}/commits?per_page=1`)]);
      next[row.id] = {
        last_commit: commits[0].commit.committer.date.slice(0, 10),
        stars: info.stargazers_count,
        ...(info.archived && { archived: true }),
      };
    } catch (error) {
      broken.push(`${row.id}: ${row.url} (${(error as Error).message})`);
    }
  }
  if (row.demo_url) {
    try {
      const response = await fetch(row.demo_url, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`answered ${response.status}`);
    } catch (error) {
      broken.push(`${row.id}: ${row.demo_url} (${(error as Error).message})`);
    }
  }
}

const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(path, `${JSON.stringify(sorted, null, 2)}\n`);
if (broken.length > 0) {
  console.error(`Didn't answer:\n${broken.join("\n")}`);
  process.exitCode = 1;
}
