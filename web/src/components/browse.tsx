"use client";

import { SearchXIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ProjectRow } from "@/components/project-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PLATFORMS, SUGGEST, sectionTitle, type Project, type Section } from "@/lib/catalog";
import { filterProjects, readFilters, writeFilters, type Filters } from "@/lib/filter";

const PAGE = 50;
const SWITCHES = [
  { key: "best", label: "Best picks only" },
  { key: "ready", label: "No building needed" },
  { key: "demo", label: "Has a live demo" },
  { key: "tested", label: "Has tests" },
] as const;

export function Results({ projects }: { projects: Project[] }) {
  const [shown, setShown] = useState(PAGE);
  return (
    <>
      <ul className="border-t">
        {projects.slice(0, shown).map((project) => (
          <ProjectRow key={project.id} project={project} />
        ))}
      </ul>
      {projects.length > shown && (
        <Button variant="outline" className="mt-6" onClick={() => setShown(shown + PAGE)}>
          Show more
        </Button>
      )}
    </>
  );
}

function Select(props: {
  id: string;
  label: string;
  all: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={props.id}>{props.label}</Label>
      <select
        id={props.id}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        className="h-9 w-full rounded-md border border-input bg-background px-2 text-base outline-offset-2 outline-ring focus-visible:outline-2 md:text-sm"
      >
        <option value="">{props.all}</option>
        {props.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Browse({ projects, sections }: { projects: Project[]; sections: Section[] }) {
  const params = useSearchParams();
  const filters = readFilters(new URLSearchParams(params));
  const found = filterProjects(projects, filters, sectionTitle);

  // Next keeps useSearchParams in step with the history API, so typing doesn't load a page.
  const set = (change: Partial<Filters>) => {
    const query = writeFilters({ ...filters, ...change });
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const clear = () => window.history.replaceState(null, "", window.location.pathname);

  const platforms = Object.keys(PLATFORMS).filter((id) => projects.some((project) => project.platforms.includes(id)));
  const licences = [...new Set(projects.map((project) => project.license))]
    .map((id) => ({ value: id, label: projects.find((project) => project.license === id)?.licenseLabel ?? id }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const active = params.size > 0;

  return (
    <div className="mt-6 grid gap-8 md:grid-cols-[14rem_1fr] md:gap-12">
      <form role="search" onSubmit={(event) => event.preventDefault()} className="grid content-start gap-5">
        <div className="grid gap-2">
          <Label htmlFor="q">Search</Label>
          <Input id="q" type="search" value={filters.q} onChange={(event) => set({ q: event.target.value })} />
        </div>
        <Select
          id="do"
          label="I want to"
          all="Do anything"
          value={filters.do}
          options={sections.map((section) => ({ value: section.id, label: section.title }))}
          onChange={(value) => set({ do: value })}
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-1 md:gap-5">
          <Select
            id="on"
            label="Runs on"
            all="Anything"
            value={filters.on}
            options={platforms.map((id) => ({ value: id, label: PLATFORMS[id] }))}
            onChange={(value) => set({ on: value })}
          />
          <Select
            id="licence"
            label="Licence"
            all="Any"
            value={filters.licence}
            options={[{ value: "open", label: "Any open licence" }, ...licences]}
            onChange={(value) => set({ licence: value })}
          />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 md:grid">
          {SWITCHES.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-2">
              <Checkbox id={key} checked={filters[key]} onCheckedChange={(checked) => set({ [key]: checked === true })} />
              <Label htmlFor={key} className="py-1 font-normal">
                {label}
              </Label>
            </div>
          ))}
        </div>
      </form>

      <section aria-label="Projects">
        <div className="flex h-9 items-center justify-between">
          <p role="status" className="text-sm text-muted-foreground">
            {found.length === 1 ? "1 project" : `${found.length.toLocaleString("en-US")} projects`}
          </p>
          {active && (
            <Button variant="ghost" size="sm" onClick={clear}>
              Clear filters
            </Button>
          )}
        </div>
        {found.length > 0 ? (
          <Results key={params.toString()} projects={found} />
        ) : (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon aria-hidden />
              </EmptyMedia>
              <EmptyTitle>No project fits</EmptyTitle>
              <EmptyDescription>Try fewer filters, or suggest a project that belongs here.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="flex-row justify-center">
              {active && <Button onClick={clear}>Clear filters</Button>}
              <Button variant="outline" asChild>
                <a href={SUGGEST}>Suggest a project</a>
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </section>
    </div>
  );
}
