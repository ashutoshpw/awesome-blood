import catalog from "@/data/catalog.json";

export const dynamic = "force-static";

export const GET = () => Response.json(catalog);
