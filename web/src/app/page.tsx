import { ArrowRightIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { ProjectRow } from "@/components/project-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { projects, sections } from "@/lib/catalog";

const NAMES_SHOWN = 3;
const PICKS = 6;
const DEMOS = 6;

export default function Home() {
  const best = projects.filter((project) => project.best);
  // One best pick from each of the first sections, so the start shows a range. The easiest to try comes first.
  const picks = sections
    .flatMap((section) => {
      const inSection = best.filter((project) => project.section === section.id);
      return (
        inSection.find((project) => project.demoUrl) ??
        inSection.find((project) => project.getIt === "download") ??
        inSection.slice(0, 1)
      );
    })
    .slice(0, PICKS);
  const demos = projects.filter((project) => project.demoUrl && !picks.includes(project));

  return (
    <>
      <section className="py-14 sm:py-20">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Good projects built with Blood
        </h1>
        <p className="mt-4 max-w-[60ch] text-lg text-pretty text-muted-foreground">
          Blood is Anomaly&rsquo;s new programming language. Here are {projects.length} apps, games and libraries made with
          it, sorted by what you want to do.
        </p>
        <form action="/browse" role="search" className="mt-8 flex max-w-xl gap-2">
          <Input
            type="search"
            name="q"
            aria-label="Search projects"
            placeholder="Search, like “terminal” or “HTML”"
            className="h-11 md:text-base"
          />
          <Button type="submit" className="h-11">
            <SearchIcon aria-hidden />
            Search
          </Button>
        </form>
      </section>

      {best.length > 0 && (
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight">Start with these</h2>
          <p className="mt-1 text-muted-foreground">Best picks: useful today, tested, and clear about their limits.</p>
          <ul className="mt-4 border-t">
            {picks.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/browse?best=1">See all {best.length} best picks</Link>
          </Button>
        </section>
      )}

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">What do you want to do?</h2>
        <ul className="mt-4 border-t">
          {sections.map((section) => {
            const inSection = projects.filter((project) => project.section === section.id);
            const names = inSection.slice(0, NAMES_SHOWN).map((project) => project.name);
            const more = inSection.length - names.length;
            return (
              <li key={section.id} className="border-b">
                <Link
                  href={`/browse?do=${section.id}`}
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-4 sm:grid-cols-[2fr_3fr_auto]"
                >
                  <span className="font-medium group-hover:text-primary">{section.title}</span>
                  <span className="col-start-1 text-sm text-muted-foreground sm:col-start-2">
                    {names.join(", ")}
                    {more > 0 && ` and ${more} more`}
                  </span>
                  <ArrowRightIcon
                    className="col-start-2 row-start-1 size-4 text-muted-foreground group-hover:text-primary sm:col-start-3"
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
        </ul>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/browse">See all {projects.length} projects</Link>
        </Button>
      </section>

      {demos.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-semibold tracking-tight">Try one now</h2>
          <p className="mt-1 text-muted-foreground">These run in your browser, with nothing to install.</p>
          <ul className="mt-4 border-t">
            {demos.slice(0, DEMOS).map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/browse?demo=1">See everything with a live demo</Link>
          </Button>
        </section>
      )}
    </>
  );
}
