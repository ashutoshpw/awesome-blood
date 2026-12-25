import type { Metadata } from "next";
import { Suspense } from "react";
import { Browse, Results } from "@/components/browse";
import { projects, sections } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Browse projects",
  description: "Search projects built with Blood by what they do, where they run and how you get them.",
  alternates: { canonical: "/browse" },
};

export default function BrowsePage() {
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Browse projects</h1>
      <Suspense fallback={<Results projects={projects} />}>
        <Browse projects={projects} sections={sections} />
      </Suspense>
    </div>
  );
}
