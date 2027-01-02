import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { readProjects, ROOT } from "./catalog.ts";
import type { Activity } from "./export.ts";

// Updates data/activity.json from GitHub, and reports repositories and demo pages that stopped answering.
const path = resolve(ROOT, "data/activity.json");
const previous: Activity = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("Set GITHUB_TOKEN");

// One query covers many repositories. Asking for each one on its own would pass GitHub's hourly limit for Actions.
const BATCH = 50;
const rows = readProjects();
const next: Activity = {};
const broken: string[] = [];

type Repo = {
  stargazerCount: number;
  isArchived: boolean;
  defaultBranchRef: { target: { committedDate: string } } | null;
} | null;

async function askGitHub(batch: { id: string; owner: string; name: string }[]): Promise<Repo[]> {
  const fields = "stargazerCount isArchived defaultBranchRef { target { ... on Commit { committedDate } } }";
  const query = batch.map(
    ({ owner, name }, i) => `r${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${fields} }`,
  );
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: `{ ${query.join("\n")} }` }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const { data, errors } = await response.json();
  // A missing repository is an error of its own, beside the data for the others.
  if (!data) throw new Error(errors?.[0]?.message ?? "GitHub sent no data");
  return batch.map((_, i) => data[`r${i}`]);
}

const repos = rows.flatMap((row) => {
  if (previous[row.id]) next[row.id] = previous[row.id];
  const [, owner, name] = row.url.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)$/) ?? [];
  return owner ? [{ id: row.id, owner, name }] : [];
});
for (let start = 0; start < repos.length; start += BATCH) {
  const batch = repos.slice(start, start + BATCH);
  const answers = await askGitHub(batch);
  answers.forEach((repo, i) => {
    const { id, owner, name } = batch[i];
    if (!repo?.defaultBranchRef) broken.push(`${id}: https://github.com/${owner}/${name}`);
    else {
      next[id] = {
        last_commit: repo.defaultBranchRef.target.committedDate.slice(0, 10),
        stars: repo.stargazerCount,
        ...(repo.isArchived && { archived: true }),
      };
    }
  });
}

await Promise.all(
  rows
    .filter((row) => row.demo_url)
    .map(async (row) => {
      try {
        const response = await fetch(row.demo_url, { signal: AbortSignal.timeout(20_000) });
        if (!response.ok) throw new Error(`answered ${response.status}`);
      } catch (error) {
        broken.push(`${row.id}: ${row.demo_url} (${(error as Error).message})`);
      }
    }),
);

const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(path, `${JSON.stringify(sorted, null, 2)}\n`);
// A link that is down is a warning, not a failure: the fresh data still goes online. The weekly link check in CI fails on it.
for (const link of broken) console.log(`::warning title=Didn't answer::${link}`);
