import { GET_IT, PLATFORMS, readProjects, SECTIONS, STATUSES, TIERS, list, type Row } from "./catalog.ts";

export function problems(rows: Row[], today = new Date().toISOString().slice(0, 10)): string[] {
  const found: string[] = [];
  const seen = { id: new Set<string>(), url: new Set<string>() };

  for (const row of rows) {
    const say = (message: string) => found.push(`${row.id || row.name || "(no id)"}: ${message}`);
    const oneOf = (field: keyof Row, allowed: readonly string[]) => {
      if (!allowed.includes(row[field])) say(`${field} must be one of ${allowed.join(", ")}`);
    };

    for (const field of ["id", "name", "description", "best_for", "platforms", "url", "license", "last_verified"] as const) {
      if (!row[field]) say(`${field} is required`);
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.id)) say("id must be lowercase words joined by hyphens");
    oneOf("section", SECTIONS.map((section) => section.id));
    oneOf("tier", TIERS);
    oneOf("get_it", GET_IT);
    oneOf("status", STATUSES);
    oneOf("tests", ["yes", "no"]);
    for (const platform of list(row.platforms)) {
      if (!(PLATFORMS as readonly string[]).includes(platform)) say(`unknown platform "${platform}"`);
    }

    for (const field of ["url", "demo_url"] as const) {
      if (row[field] && !/^https:\/\/[^\s()<>]+$/.test(row[field])) say(`${field} must be a plain https link`);
    }
    for (const field of ["description", "best_for", "risk_notes"] as const) {
      if (row[field] && !row[field].endsWith(".")) say(`${field} must end with a full stop`);
      if (/[<>[\]`|]/.test(row[field])) say(`${field} must be plain text, with no Markdown or HTML`);
    }
    if (row.description.length > 160) say("description must be 160 characters or fewer");
    if (row.blood_version && !/^\d+\.\d+\.\d+$/.test(row.blood_version)) say("blood_version must look like 0.0.23");
    if (row.get_it === "browser" && !row.demo_url) say("a browser project needs a demo_url");
    if (/\|\s*(ba|z)?sh\b|\biex\b/.test(row.install)) say("install must not pipe a download into a shell; link to the project instead");

    const date = new Date(`${row.last_verified}T00:00:00Z`);
    if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== row.last_verified) {
      say("last_verified must be a real date, as YYYY-MM-DD");
    } else if (row.last_verified > today) say("last_verified is in the future");

    if (row.tier === "best") {
      if (row.status !== "built") say("a best pick must be built first");
      if (row.tests !== "yes") say("a best pick needs tests");
      if (row.license === "none") say("a best pick needs an open licence");
    }

    const url = row.url.toLowerCase().replace(/(\.git)?\/?$/, "");
    if (seen.id.has(row.id)) say("duplicate id");
    if (seen.url.has(url)) say("duplicate url");
    seen.id.add(row.id);
    seen.url.add(url);
  }
  return found;
}

if (import.meta.main) {
  const rows = readProjects();
  const found = problems(rows);
  if (found.length > 0) {
    console.error(found.join("\n"));
    process.exit(1);
  }
  console.log(`${rows.length} projects are valid.`);
}
