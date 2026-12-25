import type { MetadataRoute } from "next";
import { projects } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/browse", ...projects.map(({ id }) => `/projects/${id}`)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
