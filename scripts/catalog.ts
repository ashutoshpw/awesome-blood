import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export const ROOT = resolve(import.meta.dirname, "..");
export const CSV_PATH = "data/projects.csv";

/** README and site sections, in reading order. Each is named for what a reader wants to do. */
export const SECTIONS = [
  { id: "desktop", title: "Use a desktop app", intro: "Everyday programs with a window." },
  { id: "ai", title: "Work with AI agents", intro: "Agents, tools that agents use, and running models." },
  { id: "terminal", title: "Work in the terminal", intro: "Command-line tools and terminal programs." },
  { id: "games", title: "Play a game", intro: "Games to play, many of them in the browser." },
  { id: "media", title: "Work with images, audio and video", intro: "Editors, players, converters and design tools." },
  { id: "webapps", title: "Run a web app or service", intro: "Sites to use and services to host yourself." },
  { id: "learn", title: "Learn Blood", intro: "Lessons, exercises and examples." },
  { id: "dev", title: "Manage code and projects", intro: "Git tools, editors, plugins and packaging." },
  { id: "web", title: "Build a web service or API", intro: "Frameworks, clients and protocols." },
  { id: "data", title: "Store and convert data", intro: "Databases, drivers and file formats." },
  { id: "network", title: "Network and stay secure", intro: "Networking tools, protocols and security." },
  { id: "interfaces", title: "Build a user interface", intro: "Libraries for windows, terminals and web pages." },
  { id: "mobile", title: "Build a mobile app", intro: "Blood on phones and tablets." },
  { id: "gamedev", title: "Make a game", intro: "Engines, bindings and modding tools." },
  { id: "libraries", title: "Add a library", intro: "General building blocks for Blood programs." },
  { id: "systems", title: "Work with hardware and operating systems", intro: "Kernels, emulators, drivers and devices." },
  { id: "science", title: "Do science, maths and finance", intro: "Research, simulation and number tools." },
] as const;

/** Licence values for projects that aren't open source, and the label readers see. */
export const LICENSE_LABELS: Record<string, string> = { none: "No licence", "not-open": "Not open source" };

export const TIERS = ["best", "listed", "watch"] as const;
export const PLATFORMS = ["linux", "macos", "windows", "web", "ios", "android", "playdate"] as const;
/** How a reader gets it: a ready download, a package to add, a page to open, or a build from source. */
export const GET_IT = ["download", "package", "browser", "build"] as const;
/** `built`: we compiled it and ran its tests. `read`: we read the code and README only. */
export const STATUSES = ["built", "read"] as const;

export const HEADERS = [
  "id",
  "name",
  "section",
  "tier",
  "description",
  "best_for",
  "platforms",
  "get_it",
  "install",
  "url",
  "demo_url",
  "license",
  "blood_version",
  "tests",
  "last_verified",
  "status",
  "risk_notes",
] as const;

export type Row = Record<(typeof HEADERS)[number], string>;

export const PLATFORM_LABELS: Record<string, string> = {
  linux: "Linux",
  macos: "macOS",
  windows: "Windows",
  web: "the web",
  ios: "iOS",
  android: "Android",
  playdate: "Playdate",
};

export function readProjects(path: string = resolve(ROOT, CSV_PATH)): Row[] {
  return parseProjects(readFileSync(path, "utf8"));
}

export function parseProjects(input: string): Row[] {
  const [headers, ...rows] = parseCsv(input);
  if (!headers || headers.join(",") !== HEADERS.join(",")) {
    throw new Error(`${CSV_PATH}: the header row must be ${HEADERS.join(",")}`);
  }
  return rows.map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error(`${CSV_PATH}: record ${index + 1} has ${values.length} fields; expected ${headers.length}`);
    }
    return Object.fromEntries(headers.map((header, i) => [header, values[i]])) as Row;
  });
}

export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const endRow = () => {
    row.push(field.trim());
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
    field = "";
  };

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char !== '"') field += char;
      else if (input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else quoted = false;
    } else if (char === '"' && field === "") quoted = true;
    else if (char === ",") {
      row.push(field.trim());
      field = "";
    } else if (char === "\n") endRow();
    else if (char !== "\r") field += char;
  }
  if (quoted) throw new Error("CSV contains an unterminated quoted field");
  if (field !== "" || row.length > 0) endRow();
  return rows;
}

export const list = (value: string): string[] => value.split(";").map((item) => item.trim()).filter(Boolean);

export const byName = (a: Row, b: Row): number => a.name.localeCompare(b.name, "en", { sensitivity: "base" });

/** Projects that readers see. Watched projects stay in the data only. */
export const visible = (rows: Row[]): Row[] => rows.filter((row) => row.tier !== "watch").sort(byName);
