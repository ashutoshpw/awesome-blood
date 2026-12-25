import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { LICENSE_LABELS, list, readProjects, ROOT, SECTIONS, visible } from "./catalog.ts";

/** What the weekly refresh found out about each project, by id. */
export type Activity = Record<string, { last_commit?: string; stars?: number; archived?: boolean }>;

const activityPath = resolve(ROOT, "data/activity.json");
const activity: Activity = existsSync(activityPath) ? JSON.parse(readFileSync(activityPath, "utf8")) : {};

const projects = visible(readProjects()).map((row) => ({
  id: row.id,
  name: row.name,
  section: row.section,
  best: row.tier === "best",
  description: row.description,
  bestFor: row.best_for || null,
  platforms: list(row.platforms),
  getIt: row.get_it,
  install: row.install || null,
  url: row.url,
  demoUrl: row.demo_url || null,
  license: row.license,
  licenseLabel: LICENSE_LABELS[row.license] ?? null,
  bloodVersion: row.blood_version || null,
  tested: row.tests === "yes",
  built: row.status === "built",
  lastVerified: row.last_verified,
  notes: row.risk_notes || null,
  lastCommit: activity[row.id]?.last_commit ?? null,
  stars: activity[row.id]?.stars ?? null,
  archived: activity[row.id]?.archived ?? false,
}));

const output = resolve(ROOT, "web/src/data/catalog.json");
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, `${JSON.stringify({ sections: SECTIONS, projects }, null, 2)}\n`);
