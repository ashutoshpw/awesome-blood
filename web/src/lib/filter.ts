import type { Project } from "@/lib/catalog";

/** Each key is also its name in the page address. */
export type Filters = {
  q: string;
  do: string;
  on: string;
  licence: string;
  best: boolean;
  demo: boolean;
  ready: boolean;
  tested: boolean;
};

export function readFilters(params: URLSearchParams): Filters {
  return {
    q: params.get("q") ?? "",
    do: params.get("do") ?? "",
    on: params.get("on") ?? "",
    licence: params.get("licence") ?? "",
    best: params.has("best"),
    demo: params.has("demo"),
    ready: params.has("ready"),
    tested: params.has("tested"),
  };
}

export function writeFilters(filters: Filters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value === true ? "1" : value);
  }
  return params.toString();
}

const searchText = (project: Project, sectionTitle: string) =>
  [project.name, project.description, project.bestFor, project.notes, sectionTitle, project.url].join(" ").toLowerCase();

export function filterProjects(projects: Project[], filters: Filters, sectionTitle: (id: string) => string): Project[] {
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = projects.filter((project) => {
    if (filters.do && project.section !== filters.do) return false;
    if (filters.on && !project.platforms.includes(filters.on)) return false;
    if (filters.licence && (filters.licence === "open" ? project.licenseLabel !== null : project.license !== filters.licence)) return false;
    if (filters.best && !project.best) return false;
    if (filters.demo && !project.demoUrl) return false;
    if (filters.ready && project.getIt === "build") return false;
    if (filters.tested && !project.tested) return false;
    if (words.length === 0) return true;
    const text = searchText(project, sectionTitle(project.section));
    return words.every((word) => text.includes(word));
  });
  if (words.length === 0) return found;
  const inName = (project: Project) => Number(words.every((word) => project.name.toLowerCase().includes(word)));
  return found.toSorted((a, b) => inName(b) - inName(a));
}
