import { expect, test } from "bun:test";
import type { Project } from "@/lib/catalog";
import { filterProjects, readFilters, writeFilters } from "@/lib/filter";

const project = (change: Partial<Project>) =>
  ({
    name: "Demo",
    section: "apps",
    description: "Does a thing.",
    bestFor: "People.",
    platforms: ["linux"],
    getIt: "download",
    demoUrl: null,
    license: "MIT",
    licenseLabel: null,
    tested: true,
    notes: null,
    url: "https://github.com/example/demo",
    ...change,
  }) as Project;
const all = [
  project({ name: "Alpha", description: "Reads soup." }),
  project({ name: "Soup", platforms: ["web"], getIt: "build" }),
  project({ name: "Gamma", license: "none", licenseLabel: "No licence", demoUrl: "https://example.com", section: "games" }),
];
const names = (query: string) =>
  filterProjects(all, readFilters(new URLSearchParams(query)), (id) => id).map((item) => item.name);

test("filters by each choice", () => {
  expect(names("")).toHaveLength(3);
  expect(names("on=web")).toEqual(["Soup"]);
  expect(names("ready=1")).toEqual(["Alpha", "Gamma"]);
  expect(names("licence=open")).toEqual(["Alpha", "Soup"]);
  expect(names("licence=none&demo=1&do=games")).toEqual(["Gamma"]);
});

test("puts matches in the name first, and needs every word", () => {
  expect(names("q=SOUP")).toEqual(["Soup", "Alpha"]);
  expect(names("q=soup+reads")).toEqual(["Alpha"]);
  expect(names("q=nothing")).toEqual([]);
});

test("the address keeps the filters", () => {
  const query = "q=a+b&do=apps&demo=1";
  expect(writeFilters(readFilters(new URLSearchParams(query)))).toBe(query);
});
