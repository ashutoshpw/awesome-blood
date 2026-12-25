import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { GET_IT, PLATFORMS, type Project } from "@/lib/catalog";

export function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="relative grid gap-1 border-b py-5 sm:grid-cols-[1fr_auto] sm:gap-x-8">
      <h3 className="flex flex-wrap items-center gap-2 font-medium">
        <Link href={`/projects/${project.id}`} className="after:absolute after:inset-0 hover:text-primary">
          {project.name}
        </Link>
        {project.best && <Badge>Best pick</Badge>}
        {project.licenseLabel && <Badge variant="outline">{project.licenseLabel}</Badge>}
      </h3>
      <p className="text-sm text-muted-foreground sm:text-right">{GET_IT[project.getIt]}</p>
      <p className="max-w-[65ch] text-pretty">{project.description}</p>
      <p className="text-sm text-muted-foreground sm:text-right">
        {project.platforms.map((platform) => PLATFORMS[platform]).join(", ")}
      </p>
      {project.demoUrl && (
        <a
          href={project.demoUrl}
          className="relative z-10 mt-1 w-fit text-sm font-medium text-primary underline underline-offset-4"
        >
          Try {project.name} in your browser
        </a>
      )}
    </li>
  );
}
