import { ImageResponse } from "next/og";
import { projects, sectionTitle } from "@/lib/catalog";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => ["home", ...projects.map(({ id }) => id)].map((id) => ({ file: `${id}.png` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const project = projects.find(({ id }) => `${id}.png` === file);
  const title = project?.name ?? "Good projects built with Blood";
  const text = project?.description ?? "Sorted by what you want to do.";

  // Share images can't read CSS variables. These are the dark theme's colours as hex.
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#110c0c",
        color: "#f7f4f4",
      }}
    >
      <div style={{ display: "flex", fontSize: 30, color: "#fc7770" }}>
        {project ? `Awesome Blood · ${sectionTitle(project.section)}` : "Awesome Blood"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 84, letterSpacing: -2, lineHeight: 1.05 }}>{title}</div>
        <div style={{ fontSize: 36, lineHeight: 1.35, color: "#b3a9a8" }}>{text}</div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
