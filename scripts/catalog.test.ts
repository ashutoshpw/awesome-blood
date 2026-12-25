import { expect, test } from "bun:test";
import { renderProjects, renderReadme } from "./build.ts";
import { HEADERS, parseProjects, type Row } from "./catalog.ts";
import { problems } from "./validate.ts";

const good: Row = {
  id: "demo",
  name: "Demo",
  section: "desktop",
  tier: "listed",
  description: "Does one thing.",
  best_for: "Testing.",
  platforms: "linux;macos",
  get_it: "download",
  install: "",
  url: "https://github.com/example/demo",
  demo_url: "",
  license: "MIT",
  blood_version: "0.0.23",
  tests: "yes",
  last_verified: "2026-12-25",
  status: "read",
  risk_notes: "",
};
const check = (change: Partial<Row>) => problems([{ ...good, ...change }], "2026-12-26");

test("reads quoted fields, commas and doubled quotes", () => {
  const values = HEADERS.map((header) => (header === "description" ? '"Says ""hi"", twice."' : good[header]));
  expect(parseProjects(`${HEADERS.join(",")}\n${values.join(",")}\n`)[0].description).toBe('Says "hi", twice.');
});

test("accepts a good project", () => expect(check({})).toEqual([]));

test("refuses bad values", () => {
  for (const change of [
    { section: "nope" },
    { platforms: "linux;amiga" },
    { url: "http://example.com" },
    { last_verified: "2026-02-31" },
    { last_verified: "2027-01-01" },
    { description: "Has a [link](https://example.com)." },
    { install: "curl -fsSL https://example.com/i.sh | sh" },
  ]) {
    expect(check(change)).toHaveLength(1);
  }
});

test("a best pick needs tests, a licence and a reader", () => {
  expect(check({ tier: "best", tests: "no", license: "none", best_for: "" })).toHaveLength(3);
  expect(check({ tier: "best" })).toEqual([]);
  expect(check({ license: "none", best_for: "", platforms: "" })).toEqual([]);
});

test("finds the same repository listed twice", () => {
  expect(problems([good, { ...good, id: "demo-2", url: `${good.url}/` }], "2026-12-26")).toEqual(["demo-2: duplicate url"]);
});

test("hides watched projects and puts best picks first", () => {
  const text = renderProjects([
    { ...good, name: "Listed one" },
    { ...good, name: "Watched one", tier: "watch" },
    { ...good, name: "Best one", tier: "best" },
  ]);
  expect(text).not.toContain("Watched one");
  expect(text.indexOf("Best one")).toBeLessThan(text.indexOf("Listed one"));
});

test("labels projects without an open licence", () => {
  expect(renderProjects([{ ...good, license: "none" }])).toContain("**No licence.**");
  expect(renderProjects([{ ...good, license: "not-open" }])).toContain("**Not open source.**");
});

test("building twice changes nothing", () => {
  const once = renderReadme("# T\n\n<!-- projects:start -->\n<!-- projects:end -->\n", [good]);
  expect(renderReadme(once, [good])).toBe(once);
});
