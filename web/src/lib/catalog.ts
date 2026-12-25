import data from "@/data/catalog.json";

export type Section = { id: string; title: string; intro: string };

export type Project = {
  id: string;
  name: string;
  section: string;
  best: boolean;
  description: string;
  bestFor: string | null;
  platforms: string[];
  getIt: string;
  install: string | null;
  url: string;
  demoUrl: string | null;
  license: string;
  /** Set when the project has no open licence. */
  licenseLabel: string | null;
  bloodVersion: string | null;
  tested: boolean;
  built: boolean;
  lastVerified: string;
  notes: string | null;
  lastCommit: string | null;
  stars: number | null;
  archived: boolean;
};

const catalog = data as { sections: Section[]; projects: Project[] };

/** Best picks first, then by name. */
export const projects = catalog.projects.toSorted((a, b) => Number(b.best) - Number(a.best));
export const sections = catalog.sections.filter((section) => projects.some((project) => project.section === section.id));

export const sectionTitle = (id: string) => catalog.sections.find((section) => section.id === id)?.title ?? id;

export const PLATFORMS: Record<string, string> = {
  linux: "Linux",
  macos: "macOS",
  windows: "Windows",
  web: "Web",
  ios: "iOS",
  android: "Android",
  playdate: "Playdate",
};

export const GET_IT: Record<string, string> = {
  download: "Ready to download",
  package: "Package to add",
  browser: "Opens in the browser",
  build: "Build from source",
};

export const REPO = "https://github.com/ashutoshpw/awesome-blood";
export const SUGGEST = `${REPO}/issues/new?template=project-request.yml`;

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
