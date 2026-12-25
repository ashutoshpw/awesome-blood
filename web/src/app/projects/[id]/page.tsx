import { ArrowUpRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyCommand } from "@/components/copy-command";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, GET_IT, PLATFORMS, projects, REPO, sectionTitle } from "@/lib/catalog";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

const find = async ({ params }: Props) => {
  const { id } = await params;
  return projects.find((project) => project.id === id) ?? notFound();
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await find(props);
  return {
    title: project.name,
    description: project.description,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: { title: project.name, description: project.description, images: `/og/${project.id}.png` },
  };
}

export default async function ProjectPage(props: Props) {
  const project = await find(props);
  const related = projects.filter((other) => other.section === project.section && other.id !== project.id).slice(0, 5);

  const facts: [string, string][] = [
    ["Runs on", project.platforms.map((platform) => PLATFORMS[platform]).join(", ") || "Not stated"],
    ["How you get it", GET_IT[project.getIt]],
    ["Licence", project.licenseLabel ?? project.license],
    ["Blood version", project.bloodVersion ?? "Not stated"],
    ["Tests", project.tested ? "Yes" : "None"],
    ...(project.lastCommit ? [["Last commit", formatDate(project.lastCommit)] as [string, string]] : []),
    ...(project.stars !== null ? [["GitHub stars", project.stars.toLocaleString("en-US")] as [string, string]] : []),
  ];

  return (
    <article className="py-10">
      <p className="text-sm">
        <Link
          href={`/browse?do=${project.section}`}
          className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {sectionTitle(project.section)}
        </Link>
      </p>
      <h1 className="mt-3 flex flex-wrap items-center gap-3 text-4xl font-semibold tracking-tight">
        {project.name}
        {project.best && <Badge className="tracking-normal">Best pick</Badge>}
        {project.archived && <Badge variant="outline" className="tracking-normal">Archived</Badge>}
      </h1>
      <p className="mt-3 max-w-[60ch] text-lg text-pretty">{project.description}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        {project.demoUrl && (
          <Button asChild>
            <a href={project.demoUrl}>
              Try it in your browser
              <ArrowUpRightIcon aria-hidden />
            </a>
          </Button>
        )}
        <Button asChild variant={project.demoUrl ? "outline" : "default"}>
          <a href={project.url}>
            {project.getIt === "download" ? "Get it on GitHub" : "Open on GitHub"}
            <ArrowUpRightIcon aria-hidden />
          </a>
        </Button>
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-[1fr_18rem] md:gap-16">
        <div className="grid content-start gap-8">
          {project.bestFor && (
            <section>
              <h2 className="font-semibold">Who it&rsquo;s for</h2>
              <p className="mt-1 max-w-[65ch]">{project.bestFor}</p>
            </section>
          )}
          {project.install && (
            <section>
              <h2 className="mb-2 font-semibold">Start with</h2>
              <CopyCommand command={project.install} />
            </section>
          )}
          {(project.notes || project.licenseLabel) && (
            <section>
              <h2 className="font-semibold">Know before you use it</h2>
              {project.notes && <p className="mt-1 max-w-[65ch]">{project.notes}</p>}
              {project.licenseLabel && (
                <p className="mt-1 max-w-[65ch]">
                  {project.license === "none" ? "It has no licence" : "Its licence is not an open one"}, so ask the
                  author before you copy, change or share the code.
                </p>
              )}
            </section>
          )}
          <section>
            <h2 className="font-semibold">What we checked</h2>
            <p className="mt-1 max-w-[65ch]">
              {project.built
                ? "It was built for this list, and its tests ran"
                : "Its code was opened and reviewed, but nobody has built it for this list"}
              . Last checked on {formatDate(project.lastVerified)}.{" "}
              <a className="underline underline-offset-4" href={`${REPO}/blob/main/CONTRIBUTING.md#what-gets-in`}>
                How projects get in
              </a>
            </p>
          </section>
        </div>
        <dl className="grid content-start border-t text-sm">
          {facts.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-2 border-b py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight">More like this</h2>
          <ul className="mt-3 border-t">
            {related.map((other) => (
              <li key={other.id} className="border-b py-3">
                <Link href={`/projects/${other.id}`} className="font-medium hover:text-primary">
                  {other.name}
                </Link>
                <p className="text-sm text-muted-foreground">{other.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
